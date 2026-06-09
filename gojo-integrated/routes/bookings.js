const express = require('express')
const router  = express.Router()
const db      = require('../db')

function validate_booking(body) {
  const errors = []
  const { full_name, email, message } = body
  if (!full_name || full_name.trim().length < 2) errors.push('Full name is required.')
  if (!email || !email.includes('@'))            errors.push('A valid email is required.')
  if (!message || message.trim().length < 10)    errors.push('Please write a short message (at least 10 characters).')
  return errors
}

// POST /api/bookings — public: submit a booking request
router.post('/', async (req, res) => {
  const { full_name, email, phone, event_date, message } = req.body
  const errors = validate_booking(req.body)
  if (errors.length) return res.status(400).json({ errors })

  let parsed_date = null
  if (event_date) {
    parsed_date = new Date(event_date)
    if (isNaN(parsed_date.getTime())) return res.status(400).json({ errors: ['Event date is not valid.'] })
    if (parsed_date < new Date())     return res.status(400).json({ errors: ['Event date must be in the future.'] })
    parsed_date = parsed_date.toISOString().slice(0, 10)  // MySQL DATE format
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO bookings (full_name, email, phone, event_date, message) VALUES (?, ?, ?, ?, ?)',
      [full_name.trim(), email.trim().toLowerCase(), phone?.trim() || null, parsed_date, message.trim()]
    )
    const [[row]] = await db.execute('SELECT submitted_at FROM bookings WHERE id = ?', [result.insertId])

    res.status(201).json({
      message:      'Booking request received. We will be in touch within 24 hours.',
      booking_id:   result.insertId,
      submitted_at: row.submitted_at
    })
  } catch (err) {
    console.error('booking save error:', err)
    res.status(500).json({ error: 'Could not save your request. Please try again.' })
  }
})

module.exports = router
