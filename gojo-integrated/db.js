require('dotenv').config()
const mysql = require('mysql2/promise')

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  port:               parseInt(process.env.DB_PORT || '3306'),
  database:           process.env.DB_NAME     || 'gojo_db',
  user:               process.env.DB_USER     || 'gojo_user',
  password:           process.env.DB_PASSWORD || 'gojo_pass_2024!',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
})

module.exports = pool
