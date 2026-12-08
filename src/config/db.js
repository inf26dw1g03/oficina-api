const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'oficina_user',
  password: process.env.DB_PASSWORD || 'oficina_password',
  database: process.env.DB_NAME || 'oficina_db',
  port: process.env.DB_PORT || 3306,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool; 