require('dotenv').config();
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