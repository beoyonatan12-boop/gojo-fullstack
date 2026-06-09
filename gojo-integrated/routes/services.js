const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET /api/services — public: only active services
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, title, description, icon_type FROM services WHERE is_active = 1 ORDER BY sort_order ASC'
    )
    res.json(rows)
  } catch (err) {
    console.error('services fetch error:', err)
    res.status(500).json({ error: 'Could not load services.' })
  }
})

// GET /api/services/:id — public: single active service
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  try {
    const [rows] = await db.execute(
      'SELECT id, title, description, icon_type FROM services WHERE id = ? AND is_active = 1',
      [id]
    )
    if (!rows.length) return res.status(404).json({ error: 'Service not found.' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Could not load service.' })
  }
})

module.exports = router
