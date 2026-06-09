// Run once after db:init to hash and store the admin password
require('dotenv').config()
const bcrypt   = require('bcryptjs')
const mysql    = require('mysql2/promise')

;(async () => {
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 3306,
    database: process.env.DB_NAME     || 'gojo_db',
    user:     process.env.DB_USER     || 'gojo_user',
    password: process.env.DB_PASSWORD || 'gojo_pass_2024!',
  })

  const username = process.env.ADMIN_USERNAME || 'admin'
  const password = process.env.ADMIN_PASSWORD || 'gojo2024!'
  const hash     = await bcrypt.hash(password, 10)

  await conn.execute(
    `INSERT INTO admin_users (username, password_hash) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [username, hash]
  )

  console.log(`✔  Admin user '${username}' saved with hashed password.`)
  await conn.end()
})()
