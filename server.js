const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'bookings.json');

app.use(bodyParser.json());
app.use(require('cors')());
app.use(express.static(path.join(__dirname, 'public')));

// helper: load bookings
function loadBookings() {
  if (!fs.existsSync(DATA_FILE)) return [];
  const raw = fs.readFileSync(DATA_FILE);
  try { return JSON.parse(raw); } catch (e) { return []; }
}

// helper: save bookings
function saveBookings(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// Routes
app.get('/api/bookings', (req, res) => {
  res.json(loadBookings());
});

app.post('/api/bookings', (req, res) => {
  const { name, email, roomType, checkIn, checkOut } = req.body;
  if (!name || !email || !roomType || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const bookings = loadBookings();
  const newBooking = {
    id: uuidv4(),
    name, email, roomType, checkIn, checkOut,
    createdAt: new Date().toISOString()
  };
  bookings.push(newBooking);
  saveBookings(bookings);
  res.status(201).json(newBooking);
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => console.log(`Resort booking app running on port ${PORT}`));
