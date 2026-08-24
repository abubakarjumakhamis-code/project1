const fs = require('fs');
const path = require('path');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'tourism.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Could not open database', err);
    process.exit(1);
  }
});

function initDatabase() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      duration TEXT NOT NULL,
      price TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      destination TEXT NOT NULL,
      travel_date TEXT NOT NULL,
      guests INTEGER NOT NULL,
      message TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    db.get('SELECT COUNT(*) AS count FROM packages', (err, row) => {
      if (err) {
        console.error(err);
        return;
      }
      if (row.count === 0) {
        const stmt = db.prepare(`INSERT INTO packages (title, description, duration, price) VALUES (?, ?, ?, ?)`);
        stmt.run('Zanzibar Beach Escape', 'Relax on white sand beaches, enjoy sunset dhow cruises, and explore Stone Town.', '5 days', 'USD 550');
        stmt.run('Wildlife Safari Adventure', 'Discover national parks, guided game drives and cultural village visits.', '7 days', 'USD 980');
        stmt.run('Island Culture Tour', 'Visit historic sites, local markets, and authentic coastal villages.', '4 days', 'USD 420');
        stmt.finalize();
      }
    });
  });
}

initDatabase();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname)));

app.get('/api/packages', (req, res) => {
  db.all('SELECT * FROM packages', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load packages.' });
    res.json(rows);
  });
});

app.post('/api/inquiry', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const stmt = db.prepare('INSERT INTO inquiries (name, email, message) VALUES (?, ?, ?)');
  stmt.run(name, email, message, function (err) {
    if (err) return res.status(500).json({ error: 'Could not save inquiry.' });
    res.json({ success: true, inquiryId: this.lastID });
  });
  stmt.finalize();
});

app.post('/api/booking', (req, res) => {
  const { name, email, destination, travelDate, guests, message } = req.body;
  if (!name || !email || !destination || !travelDate || !guests) {
    return res.status(400).json({ error: 'All booking fields except message are required.' });
  }
  const stmt = db.prepare('INSERT INTO bookings (name, email, destination, travel_date, guests, message) VALUES (?, ?, ?, ?, ?, ?)');
  stmt.run(name, email, destination, travelDate, guests, message || '', function (err) {
    if (err) return res.status(500).json({ error: 'Could not save booking.' });
    res.json({ success: true, bookingId: this.lastID });
  });
  stmt.finalize();
});

app.get('/api/inquiries', (req, res) => {
  db.all('SELECT * FROM inquiries ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load inquiries.' });
    res.json(rows);
  });
});

app.get('/api/bookings', (req, res) => {
  db.all('SELECT * FROM bookings ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to load bookings.' });
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
