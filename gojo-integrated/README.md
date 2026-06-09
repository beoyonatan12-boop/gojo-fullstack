# Gojo Wedding Planner — Fullstack App

**Stack:** Node.js · Express · MySQL · HTML/CSS/JS (vanilla frontend)

---

## ✅ What was integrated / fixed

| Area | Change |
|------|--------|
| **Database** | Migrated from PostgreSQL (`pg`) to **MySQL** (`mysql2`) |
| **Authentication** | Replaced raw API-key header with proper **session-based login** (username + password, bcrypt hashed) |
| **Bugs fixed** | `express.Router()` casing, `isNaN`/`isnan` references, `toLowerCase()` casing, broken `new Date()` comparisons |
| **Admin ↔ User** | Admin dashboard reads all user bookings live from DB; user form POSTs to same DB |
| **Routes** | New `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` endpoints |
| **Admin page** | Login now uses **username + password** (not a bare key); session persists across page reloads |

---

## 🚀 Local setup

### 1. Install MySQL and create the database

```bash
# macOS
brew install mysql && brew services start mysql

# Ubuntu/Debian
sudo apt install mysql-server && sudo systemctl start mysql

# Run the schema (creates DB, user, tables, seed data)
mysql -u root -p < schema.sql
```

### 2. Install Node dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env — at minimum set DB_PASSWORD and SESSION_SECRET
```

### 4. Seed the admin account

```bash
npm run db:seed
# Creates: username=admin  password=gojo2024!
```

### 5. Start the server

```bash
npm start          # production
npm run dev        # development (auto-restart)
```

Open **http://localhost:3000** — user site  
Open **http://localhost:3000/admin** — admin dashboard

---

## 🔐 Admin Login

| Field | Default value |
|-------|---------------|
| **URL** | `http://localhost:3000/admin` |
| **Username** | `admin` |
| **Password** | `gojo2024!` |

> ⚠️ Change `ADMIN_PASSWORD` in `.env` before going live, then re-run `npm run db:seed`.

---

## 🌐 How to host publicly

### Option A — Railway (easiest, free tier)

1. Push your project to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Add a **MySQL** plugin inside Railway
4. Set environment variables in Railway dashboard (copy from `.env.example`)
5. Railway gives you a public URL automatically

### Option B — Render

1. Push to GitHub
2. [render.com](https://render.com) → New Web Service → connect repo
3. Build command: `npm install`  Start command: `npm start`
4. Add a Render **MySQL** database, copy the connection string into env vars
5. Free tier spins down after inactivity; paid keeps it always-on

### Option C — VPS (DigitalOcean / Hetzner / Linode)

```bash
# On your server
sudo apt update && sudo apt install -y nodejs npm mysql-server nginx

# Clone repo, install, configure .env
git clone <your-repo> && cd gojo-fullstack
npm install
mysql -u root -p < schema.sql
npm run db:seed
cp .env.example .env && nano .env

# Run with PM2 (keeps it alive)
npm install -g pm2
pm2 start server.js --name gojo
pm2 save && pm2 startup

# Nginx reverse proxy config
# /etc/nginx/sites-available/gojo:
server {
    listen 80;
    server_name yourdomain.com;
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

sudo ln -s /etc/nginx/sites-available/gojo /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Add HTTPS (free)
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 📡 API Reference

### Public endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/services` | List active services |
| GET | `/api/portfolio` | List active portfolio items |
| POST | `/api/bookings` | Submit booking request |

### Auth endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | `{ username, password }` → sets session cookie |
| POST | `/api/auth/logout` | Destroys session |
| GET | `/api/auth/me` | Check if logged in |

### Admin endpoints (session required)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/admin/bookings` | All bookings |
| PATCH | `/api/admin/bookings/:id/status` | Update status |
| DELETE | `/api/admin/bookings/:id` | Delete booking |
| GET/POST/PATCH/DELETE | `/api/admin/services/:id?` | Manage services |
| GET/POST/PATCH/DELETE | `/api/admin/portfolio/:id?` | Manage portfolio |

---

## 📁 Project structure

```
gojo-fullstack/
├── server.js              # Express app entry point
├── db.js                  # MySQL2 connection pool
├── package.json
├── schema.sql             # DB schema + seed data (MySQL)
├── .env.example           # Environment variable template
├── scripts/
│   └── seed-admin.js      # Hashes & stores admin password
├── routes/
│   ├── auth.js            # Login / logout / session check
│   ├── services.js        # Public services API
│   ├── portfolio.js       # Public portfolio API
│   ├── bookings.js        # Public booking form API
│   └── admin.js           # Protected admin CRUD
└── public/
    ├── main.html          # User-facing website (unchanged)
    ├── admin.html         # Admin dashboard (session login)
    ├── app.js             # Frontend JS (fetches from API)
    └── *.css              # Stylesheets (unchanged)
```
