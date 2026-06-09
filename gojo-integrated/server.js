require('dotenv').config()
const express   = require('express')
const cors      = require('cors')
const helmet    = require('helmet')
const session   = require('express-session')
const ratelimit = require('express-rate-limit')
const path      = require('path')

const services  = require('./routes/services')
const portfolio = require('./routes/portfolio')
const bookings  = require('./routes/bookings')
const admin     = require('./routes/admin')
const auth      = require('./routes/auth')
const content   = require('./routes/content')

const app  = express()
const PORT = process.env.PORT || 3000

// ── security headers ──────────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc:   ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc:    ["'self'", "https://fonts.gstatic.com"],
      imgSrc:     ["'self'", "data:", "https://images.unsplash.com", "https:"],
      scriptSrc:  ["'self'", "'unsafe-inline'"],
    }
  }
}))

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*', credentials: true }))
app.use(express.json())

// ── sessions ──────────────────────────────────────────────────────────────────
app.set('trust proxy', 1);
app.use(session({
  secret:            process.env.SESSION_SECRET || 'gojo-secret-change-me',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    maxAge:   8 * 60 * 60 * 1000
  }
}))

// ── static files ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')))

// ── rate limiting ─────────────────────────────────────────────────────────────
const limiter = ratelimit({
  windowMs: 15 * 60 * 1000,
  max:      100,
  message:  { error: 'Too many requests, please try again later.' }
})
app.use('/api/', limiter)

// ── routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      auth)
app.use('/api/services',  services)
app.use('/api/portfolio', portfolio)
app.use('/api/bookings',  bookings)
app.use('/api/admin',     admin)
app.use('/api/content',   content)

// ── health ────────────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// ── SPA fallback ──────────────────────────────────────────────────────────────
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')))
app.get('*',      (req, res) => res.sendFile(path.join(__dirname, 'public', 'main.html')))

// ── global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong on our end.' })
})

app.listen(PORT, () => console.log(`✔  Gojo running → http://localhost:${PORT}`))
module.exports = app
