const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET /api/portfolio — public: active items, optional ?category=
router.get('/', async (req, res) => {
  const { category } = req.query

  try {
    let rows
    if (category) {
      ;[rows] = await db.execute(
        'SELECT id, title, category, image_url, alt_text FROM portfolio_items WHERE is_active = 1 AND LOWER(category) = LOWER(?) ORDER BY sort_order ASC',
        [category]
      )
    } else {
      ;[rows] = await db.execute(
        'SELECT id, title, category, image_url, alt_text FROM portfolio_items WHERE is_active = 1 ORDER BY sort_order ASC'
      )
    }
    res.json(rows)
  } catch (err) {
    console.error('portfolio fetch error:', err)
    res.status(500).json({ error: 'Could not load portfolio.' })
  }
})

// GET /api/portfolio/:id — public: single active item
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid id.' })

  try {
    const [rows] = await db.execute(
      'SELECT id, title, category, image_url, alt_text FROM portfolio_items WHERE id = ? AND is_active = 1',
      [id]
    )
    if (!rows.length) return res.status(404).json({ error: 'Item not found.' })
    res.json(rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Could not load item.' })
  }
})

module.exports = router
