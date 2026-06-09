const express  = require('express')
const bcrypt   = require('bcryptjs')
const router   = express.Router()
const db       = require('../db')

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: 'Username and password required.' })

  try {
    const [rows] = await db.execute(
      'SELECT id, username, password_hash FROM admin_users WHERE username = ? LIMIT 1',
      [username.trim().toLowerCase()]
    )
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials.' })

    const user  = rows[0]
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) return res.status(401).json({ error: 'Invalid credentials.' })

    req.session.admin_id       = user.id
    req.session.admin_username = user.username
    res.json({ ok: true, username: user.username })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Login failed.' })
  }
})

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }))
})

// GET /api/auth/me
router.get('/me', (req, res) => {
  if (req.session.admin_id) {
    res.json({ authenticated: true, username: req.session.admin_username })
  } else {
    res.status(401).json({ authenticated: false })
  }
})

module.exports = router
