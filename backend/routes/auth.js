const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { poolPromise } = require('../db');

/*
  Rutas de autenticación.
  Comprueban/crean usuarios en la base de datos. Los nombres de tabla/columna
  se configuran mediante variables de entorno para permitir cambios futuros
  sin tocar el código.

  Variables de entorno usadas (con valores por defecto):
  - DB_SCHEMA (default: dbo)
  - USER_TABLE (default: users)
  - USER_COL_USERNAME (default: username)
  - USER_COL_EMAIL (default: email)
  - USER_COL_PASSWORD_HASH (default: password_hash)
  - USER_COL_SALT (default: salt)

  NOTA: Asegúrate de tener la tabla de usuarios con al menos las columnas necesarias.
*/

const DB_SCHEMA = process.env.DB_SCHEMA || 'dbo';
const USER_TABLE = process.env.USER_TABLE || 'users';
const USER_COL_USERNAME = process.env.USER_COL_USERNAME || 'username';
const USER_COL_EMAIL = process.env.USER_COL_EMAIL || 'email';
const USER_COL_PASSWORD_HASH = process.env.USER_COL_PASSWORD_HASH || 'password_hash';
const USER_COL_SALT = process.env.USER_COL_SALT || 'salt';

const genSalt = () => crypto.randomBytes(16).toString('hex');
const hashPassword = (password, salt) => {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
};

// Register: crear cuenta
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ success: false, error: 'Faltan campos' });

    const pool = await poolPromise;
    if (!pool) return res.status(503).json({ success: false, error: 'Base de datos no disponible' });

    const checkQ = `SELECT TOP 1 * FROM [${DB_SCHEMA}].[${USER_TABLE}] WHERE [${USER_COL_USERNAME}] = @username OR [${USER_COL_EMAIL}] = @email`;
    const existing = await pool.request().input('username', username).input('email', email).query(checkQ);
    if (existing.recordset && existing.recordset.length > 0) {
      return res.status(409).json({ success: false, error: 'Usuario o email ya registrado' });
    }

    const salt = genSalt();
    const hash = hashPassword(password, salt);

    const insQ = `INSERT INTO [${DB_SCHEMA}].[${USER_TABLE}] ([${USER_COL_USERNAME}], [${USER_COL_EMAIL}], [${USER_COL_PASSWORD_HASH}], [${USER_COL_SALT}]) VALUES (@username, @email, @hash, @salt)`;
    await pool.request().input('username', username).input('email', email).input('hash', hash).input('salt', salt).query(insQ);

    return res.json({ success: true, message: 'Usuario creado' });
  } catch (err) {
    console.error('Auth register error:', err);
    return res.status(500).json({ success: false, error: 'Error al registrar usuario', message: err.message });
  }
});

// Login: verificar credenciales
router.post('/login', async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) return res.status(400).json({ success: false, error: 'Faltan campos' });

    const pool = await poolPromise;
    if (!pool) return res.status(503).json({ success: false, error: 'Base de datos no disponible' });

    const q = `SELECT TOP 1 * FROM [${DB_SCHEMA}].[${USER_TABLE}] WHERE [${USER_COL_USERNAME}] = @u OR [${USER_COL_EMAIL}] = @u`;
    const result = await pool.request().input('u', usernameOrEmail).query(q);
    if (!result.recordset || result.recordset.length === 0) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

    const user = result.recordset[0];
    const salt = user[USER_COL_SALT];
    const storedHash = user[USER_COL_PASSWORD_HASH];
    const computed = hashPassword(password, salt);

    const match = crypto.timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(computed, 'hex'));
    if (!match) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

    // Excluir campos sensibles en la respuesta
    const safeUser = { ...user };
    delete safeUser[USER_COL_PASSWORD_HASH];
    delete safeUser[USER_COL_SALT];

    return res.json({ success: true, data: safeUser });
  } catch (err) {
    console.error('Auth login error:', err);
    return res.status(500).json({ success: false, error: 'Error en login', message: err.message });
  }
});

module.exports = router;
