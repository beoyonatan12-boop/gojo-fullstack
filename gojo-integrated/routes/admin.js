const express = require('express')
const router  = express.Router()
const db      = require('../db')

// ── auth middleware ───────────────────────────────────────────────────────────
function require_auth(req, res, next) {
  if (req.session && req.session.admin_id) return next()
  res.status(401).json({ error: 'Unauthorized. Please log in.' })
}

router.use(require_auth)

// ════════════════════════════════ BOOKINGS ═══════════════════════════════════

router.get('/bookings', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, full_name, email, phone, event_date, message, status, submitted_at FROM bookings ORDER BY submitted_at DESC'
    )
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not load bookings.' })
  }
})

router.patch('/bookings/:id/status', async (req, res) => {
  const id      = parseInt(req.params.id)
  const { status } = req.body
  const allowed = ['pending', 'confirmed', 'rejected']

  if (isNaN(id))                 return res.status(400).json({ error: 'Invalid id.' })
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status.' })

  try {
    const [result] = await db.execute(
      'UPDATE bookings SET status = ? WHERE id = ?', [status, id]
    )
    if (!result.affectedRows) return res.status(404).json({ error: 'Booking not found.' })
    res.json({ id, status })
  } catch (err) {
    res.status(500).json({ error: 'Could not update status.' })
  }
})

router.delete('/bookings/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  try {
    const [result] = await db.execute('DELETE FROM bookings WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ error: 'Booking not found.' })
    res.json({ deleted: true, id })
  } catch (err) {
    res.status(500).json({ error: 'Could not delete booking.' })
  }
})

// ════════════════════════════════ SERVICES ═══════════════════════════════════

router.get('/services', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, title, description, icon_type, sort_order, is_active FROM services ORDER BY sort_order ASC'
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Could not load services.' })
  }
})

router.post('/services', async (req, res) => {
  const { title, description, icon_type, sort_order } = req.body
  if (!title || !description) return res.status(400).json({ error: 'Title and description are required.' })

  try {
    const [result] = await db.execute(
      'INSERT INTO services (title, description, icon_type, sort_order) VALUES (?, ?, ?, ?)',
      [title.trim(), description.trim(), icon_type || 'square', sort_order || 0]
    )
    const [[row]] = await db.execute('SELECT * FROM services WHERE id = ?', [result.insertId])
    res.status(201).json(row)
  } catch (err) {
    res.status(500).json({ error: 'Could not create service.' })
  }
})

router.patch('/services/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  const { title, description, icon_type, sort_order, is_active } = req.body

  try {
    const parts = [], params = []
    if (title       !== undefined) { parts.push('title = ?');       params.push(title) }
    if (description !== undefined) { parts.push('description = ?'); params.push(description) }
    if (icon_type   !== undefined) { parts.push('icon_type = ?');   params.push(icon_type) }
    if (sort_order  !== undefined) { parts.push('sort_order = ?');  params.push(sort_order) }
    if (is_active   !== undefined) { parts.push('is_active = ?');   params.push(is_active ? 1 : 0) }
    if (!parts.length) return res.status(400).json({ error: 'Nothing to update.' })

    params.push(id)
    const [result] = await db.execute(`UPDATE services SET ${parts.join(', ')} WHERE id = ?`, params)
    if (!result.affectedRows) return res.status(404).json({ error: 'Service not found.' })

    const [[row]] = await db.execute('SELECT * FROM services WHERE id = ?', [id])
    res.json(row)
  } catch (err) {
    res.status(500).json({ error: 'Could not update service.' })
  }
})

router.delete('/services/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  try {
    const [result] = await db.execute('DELETE FROM services WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ error: 'Service not found.' })
    res.json({ deleted: true, id })
  } catch (err) {
    res.status(500).json({ error: 'Could not delete service.' })
  }
})

// ════════════════════════════════ PORTFOLIO ══════════════════════════════════

router.get('/portfolio', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, title, category, image_url, alt_text, sort_order, is_active FROM portfolio_items ORDER BY sort_order ASC'
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Could not load portfolio.' })
  }
})

router.post('/portfolio', async (req, res) => {
  const { title, category, image_url, alt_text, sort_order } = req.body
  if (!title || !image_url) return res.status(400).json({ error: 'Title and image_url are required.' })

  try {
    const [result] = await db.execute(
      'INSERT INTO portfolio_items (title, category, image_url, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)',
      [title.trim(), category || '', image_url.trim(), alt_text || '', sort_order || 0]
    )
    const [[row]] = await db.execute('SELECT * FROM portfolio_items WHERE id = ?', [result.insertId])
    res.status(201).json(row)
  } catch (err) {
    res.status(500).json({ error: 'Could not create portfolio item.' })
  }
})

router.patch('/portfolio/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  const { title, category, image_url, alt_text, sort_order, is_active } = req.body

  try {
    const parts = [], params = []
    if (title      !== undefined) { parts.push('title = ?');      params.push(title) }
    if (category   !== undefined) { parts.push('category = ?');   params.push(category) }
    if (image_url  !== undefined) { parts.push('image_url = ?');  params.push(image_url) }
    if (alt_text   !== undefined) { parts.push('alt_text = ?');   params.push(alt_text) }
    if (sort_order !== undefined) { parts.push('sort_order = ?'); params.push(sort_order) }
    if (is_active  !== undefined) { parts.push('is_active = ?');  params.push(is_active ? 1 : 0) }
    if (!parts.length) return res.status(400).json({ error: 'Nothing to update.' })

    params.push(id)
    const [result] = await db.execute(`UPDATE portfolio_items SET ${parts.join(', ')} WHERE id = ?`, params)
    if (!result.affectedRows) return res.status(404).json({ error: 'Item not found.' })

    const [[row]] = await db.execute('SELECT * FROM portfolio_items WHERE id = ?', [id])
    res.json(row)
  } catch (err) {
    res.status(500).json({ error: 'Could not update item.' })
  }
})

router.delete('/portfolio/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  try {
    const [result] = await db.execute('DELETE FROM portfolio_items WHERE id = ?', [id])
    if (!result.affectedRows) return res.status(404).json({ error: 'Item not found.' })
    res.json({ deleted: true, id })
  } catch (err) {
    res.status(500).json({ error: 'Could not delete item.' })
  }
})

// ════════════════════════════════ SITE CONTENT ═══════════════════════════════

// GET all editable site content sections
router.get('/content', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, section_key, label, value, updated_at FROM site_content ORDER BY id ASC'
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: 'Could not load site content.' })
  }
})

// PATCH a single site content entry by section_key
router.patch('/content/:key', async (req, res) => {
  const { key } = req.params
  const { value } = req.body

  if (!value && value !== '') return res.status(400).json({ error: 'value is required.' })

  try {
    const [result] = await db.execute(
      'UPDATE site_content SET value = ? WHERE section_key = ?', [value, key]
    )
    if (!result.affectedRows) return res.status(404).json({ error: 'Content key not found.' })
    const [[row]] = await db.execute('SELECT * FROM site_content WHERE section_key = ?', [key])
    res.json(row)
  } catch (err) {
    res.status(500).json({ error: 'Could not update content.' })
  }
})

module.exports = router
