// ─── icon map ───────────────────────────────────────────────────────────────
const icon_shapes = ['square', 'diamond', 'circle']

function pad(n) {
  return String(n).padStart(2, '0')
}

// ─── site content — populate dynamic text from DB ───────────────────────────

async function load_site_content() {
  try {
    const res = await fetch('/api/content')
    if (!res.ok) return
    const c = await res.json()

    // Hero
    if (c.hero_eyebrow)  set_text('.hero-eyebrow', c.hero_eyebrow)
    if (c.hero_headline) {
      const h1 = document.querySelector('.hero-content h1')
      if (h1) h1.innerHTML = c.hero_headline.replace(' ', '<br><em>') + '</em>'
    }
    if (c.hero_subtext)  set_text('.hero-content p', c.hero_subtext)
    if (c.hero_cta)      set_text('.hero-content .cta-btn', c.hero_cta)

    // Booking section — matches main.html: #booking .section-title / .booking-sub
    if (c.book_heading) set_text('#booking .section-title', c.book_heading)
    if (c.book_subtext) set_text('#booking .booking-sub',   c.book_subtext)

    // Footer / about
    if (c.about_tagline)   set_text('.footer-brand p', c.about_tagline)
    if (c.contact_address) {
      const addr = document.querySelector('.footer-section address')
      if (addr) addr.innerHTML = c.contact_address.replace(/,\s*/g, '<br>')
    }
    if (c.contact_phone) {
      const tel = document.querySelector('a[href^="tel:"]')
      if (tel) { tel.href = 'tel:' + c.contact_phone.replace(/\s/g, ''); tel.textContent = c.contact_phone }
    }
    if (c.contact_email) {
      const mail = document.querySelector('a[href^="mailto:"]')
      if (mail) { mail.href = 'mailto:' + c.contact_email; mail.textContent = c.contact_email }
    }
  } catch (err) {
    console.warn('site content api unavailable, showing static content')
  }
}

function set_text(selector, text) {
  const el = document.querySelector(selector)
  if (el) el.textContent = text
}

// ─── services ───────────────────────────────────────────────────────────────

async function load_services() {
  const grid = document.querySelector('.service-grid')
  if (!grid) return

  try {
    const res = await fetch('/api/services')
    if (!res.ok) throw new Error('bad response')
    const services = await res.json()

    if (!services.length) return  // keep static fallback

    // Match main.html card structure: .svc-num / .svc-icon
    grid.innerHTML = services.map((svc, i) => {
      const shape = svc.icon_type || icon_shapes[i % icon_shapes.length]
      return `
        <article class="service-card">
          <div class="svc-num">${pad(i + 1)}</div>
          <div class="svc-icon ${shape}"></div>
          <h3>${svc.title}</h3>
          <p>${svc.description}</p>
        </article>
      `
    }).join('')
  } catch (err) {
    console.warn('services api unavailable, showing static content')
  }
}

// ─── portfolio ──────────────────────────────────────────────────────────────

async function load_portfolio() {
  const gallery = document.querySelector('.gallery')
  if (!gallery) return

  try {
    const res = await fetch('/api/portfolio')
    if (!res.ok) throw new Error('bad response')
    const items = await res.json()

    if (!items.length) return  // keep static fallback

    // Match main.html gallery structure: .gallery-item / .gallery-caption
    gallery.innerHTML = items.map((item, i) => `
      <div class="gallery-item reveal delay-${(i % 3) + 1}">
        <img src="${item.image_url}" alt="${item.alt_text || item.title}" loading="lazy">
        <div class="gallery-caption">
          <h3>${item.title}</h3>
          <p>${item.category}</p>
        </div>
      </div>
    `).join('')
  } catch (err) {
    console.warn('portfolio api unavailable, showing static content')
  }
}

// ─── booking form ────────────────────────────────────────────────────────────

function show_form_message(text, is_error) {
  const form = document.getElementById('booking-form')
  if (!form) return
  const old = form.querySelector('.form-msg')
  if (old) old.remove()

  const msg = document.createElement('p')
  msg.className = 'form-msg'
  msg.textContent = text
  msg.style.cssText = `
    margin-top: 1.25rem;
    font-size: .85rem;
    font-weight: 400;
    letter-spacing: .4px;
    color: ${is_error ? '#a0392b' : '#4a7c59'};
    padding: .85rem 1.1rem;
    background: ${is_error ? 'rgba(160,57,43,.07)' : 'rgba(74,124,89,.07)'};
    border-left: 2px solid ${is_error ? '#a0392b' : '#4a7c59'};
    font-family: 'Jost', sans-serif;
  `
  const note = form.querySelector('.form-note')
  if (note) note.before(msg)
  else form.appendChild(msg)
}

function wire_booking_form() {
  const form = document.getElementById('booking-form')   // matches main.html id
  if (!form) return

  form.addEventListener('submit', async (e) => {
    e.preventDefault()

    const btn = form.querySelector('button[type="submit"]')
    const orig_html = btn.innerHTML
    btn.disabled = true
    btn.innerHTML = 'Sending…'

    const payload = {
      full_name:  form.querySelector('#name').value.trim(),
      email:      form.querySelector('#email').value.trim(),
      phone:      form.querySelector('#phone').value.trim(),
      event_date: form.querySelector('#date').value || null,
      message:    form.querySelector('#message').value.trim(),  // matches id="message" in main.html
    }

    try {
      const res  = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'content-type': 'application/json' },
        body:    JSON.stringify(payload),
      })
      const data = await res.json()

      if (res.ok) {
        show_form_message(data.message || "Your request was received — we'll be in touch soon.", false)
        form.reset()
      } else {
        const errors = data.errors || [data.error] || ['Something went wrong, please try again.']
        show_form_message(errors.join(' '), true)
      }
    } catch (err) {
      show_form_message('Could not reach the server. Please check your connection and try again.', true)
    } finally {
      btn.disabled = false
      btn.innerHTML = orig_html
    }
  })
}

// ─── init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  load_site_content()
  load_services()
  load_portfolio()
  wire_booking_form()
})
