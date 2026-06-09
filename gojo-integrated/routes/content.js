const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET /api/content — public: return all site content as key→value map
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT section_key, value FROM site_content')
    const map = {}
    rows.forEach(r => { map[r.section_key] = r.value })
    res.json(map)
  } catch (err) {
    console.error('content fetch error:', err)
    res.status(500).json({ error: 'Could not load content.' })
  }
})

module.exports = router
