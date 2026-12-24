// Importar Pool para gestionar las conexiones con PostgreSQL.
const { Pool } = require('pg');

// Importar dotenv para cargar las variables de entorno.
const dotenv = require('dotenv');

// Importar path para construir la ruta del archivo .env.
const path = require('path');

// Cargar las variables de entorno desde la carpeta del microservicio.
dotenv.config({
    path: path.resolve(__dirname, '../../.env')
});

// Crear el grupo de conexiones con PostgreSQL.
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Exportar la conexión para utilizarla en otros archivos.
module.exports = pool;