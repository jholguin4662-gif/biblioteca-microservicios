// Importar las herramientas necesarias.
const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

// Cargar las variables del archivo .env.
dotenv.config({
    path: path.resolve(__dirname, '../../.env')
});

// Configurar la conexión con PostgreSQL.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Exportar la conexión para utilizarla en otros archivos.
module.exports = pool;