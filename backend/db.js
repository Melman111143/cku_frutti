require('dotenv').config();

/*
    NOTA: Nombres clave de la base de datos
    - `DB_NAME` (en .env): nombre de la base de datos (p. ej. 'frutas').
    Las referencias a tablas y columnas (p. ej. 'manzana' y 'variedades')
    suelen aparecer en las rutas/consultas (por ejemplo en
    backend/routes/variedades.js). Si en el futuro cambian los nombres
    de la tabla o de la columna, edite las variables de entorno o
    busque en `backend/routes` las consultas SQL que usan esos nombres.
*/
const sql = require('mssql');

const config = {
    server: process.env.DB_SERVER || '::1',  // IPv6 localhost by default
    port: parseInt(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ SQL Server conectado');
        return pool;
    })
    .catch(err => {
        console.error('❌ Error SQL:', err.message);
        return null;
    });

module.exports = { poolPromise, sql };