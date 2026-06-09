-- ============================================================
--  Gojo Wedding Planner — MySQL Schema  (v3 — fixed)
--  Run as root: mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS gojo_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gojo_db;

-- ── tables ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS services (
  id          INT           NOT NULL AUTO_INCREMENT,
  title       VARCHAR(100)  NOT NULL,
  description TEXT          NOT NULL,
  icon_type   VARCHAR(50)   NOT NULL DEFAULT 'square',
  sort_order  INT           NOT NULL DEFAULT 0,
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portfolio_items (
  id          INT           NOT NULL AUTO_INCREMENT,
  title       VARCHAR(150)  NOT NULL,
  category    VARCHAR(100)  NOT NULL DEFAULT '',
  image_url   TEXT          NOT NULL,
  alt_text    VARCHAR(200)  NOT NULL DEFAULT '',
  sort_order  INT           NOT NULL DEFAULT 0,
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookings (
  id           INT           NOT NULL AUTO_INCREMENT,
  full_name    VARCHAR(150)  NOT NULL,
  email        VARCHAR(254)  NOT NULL,
  phone        VARCHAR(30)       NULL DEFAULT NULL,
  event_date   DATE              NULL DEFAULT NULL,
  message      TEXT          NOT NULL,
  status       VARCHAR(30)   NOT NULL DEFAULT 'pending',
  submitted_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── site_content: editable homepage text & contact info ─────
CREATE TABLE IF NOT EXISTS site_content (
  id          INT           NOT NULL AUTO_INCREMENT,
  section_key VARCHAR(80)   NOT NULL,
  label       VARCHAR(120)  NOT NULL,
  value       TEXT          NOT NULL,
  updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_key (section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_users (
  id            INT           NOT NULL AUTO_INCREMENT,
  username      VARCHAR(80)   NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── seed services ────────────────────────────────────────────

INSERT INTO services (id, title, description, icon_type, sort_order) VALUES
  (1, 'Full Planning',
      'We handle everything from start to finish, ensuring a seamless and elevated experience from the first consultation to the final farewell.',
      'square', 1),
  (2, 'Styling & Design',
      'High-contrast, modern aesthetics tailored specifically to your unique vision — where every detail becomes a deliberate expression of you.',
      'diamond', 2),
  (3, 'Coordination',
      'Flawless, stress-free execution so you can simply be present, fully alive to every moment of your most important day.',
      'circle', 3)
ON DUPLICATE KEY UPDATE id = id;

-- ── seed portfolio ───────────────────────────────────────────

INSERT INTO portfolio_items (id, title, category, image_url, alt_text, sort_order) VALUES
  (1, 'Garden Ceremony',    'Full Planning',
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80',
      'Outdoor wedding ceremony in a garden', 1),
  (2, 'Intimate Reception', 'Styling & Design',
      'https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=800&q=80',
      'Elegant indoor reception setting', 2),
  (3, 'Floral Elegance',    'Coordination',
      'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
      'Beautiful floral wedding arrangements', 3)
ON DUPLICATE KEY UPDATE id = id;

-- ── seed site content ─────────────────────────────────────────

INSERT INTO site_content (section_key, label, value) VALUES
  ('hero_eyebrow',    'Hero — Eyebrow Text',      'Wedding & Event Planning'),
  ('hero_headline',   'Hero — Headline',           'Unforgettable Elegance'),
  ('hero_subtext',    'Hero — Subtext',            'Exclusive wedding planning and minimalist event design crafted for those who seek the extraordinary.'),
  ('hero_cta',        'Hero — Button Text',        'Book Your Day'),
  ('book_heading',    'Booking — Heading',         "Let''s Talk"),
  ('book_subtext',    'Booking — Subtext',         'Tell us about your vision, and let''s bring it to life together with intention and grace.'),
  ('about_tagline',   'Footer — Brand Tagline',    'Crafting unforgettable moments with intention, elegance, and love.'),
  ('contact_address', 'Contact — Address',         '123 Blossom Avenue, Garden District, Suite 4, Addis Ababa, Ethiopia'),
  ('contact_phone',   'Contact — Phone',           '+251 (91) 123-4567'),
  ('contact_email',   'Contact — Email',           'hello@gojo.com')
ON DUPLICATE KEY UPDATE section_key = section_key;

-- ── DB user ───────────────────────────────────────────────────

CREATE USER IF NOT EXISTS 'gojo_user'@'localhost' IDENTIFIED BY 'gojo_pass_2024!';
GRANT ALL PRIVILEGES ON gojo_db.* TO 'gojo_user'@'localhost';
FLUSH PRIVILEGES;

-- NOTE: Admin password is set by running: npm run db:seed
-- Default credentials → username: admin   password: gojo2024!
