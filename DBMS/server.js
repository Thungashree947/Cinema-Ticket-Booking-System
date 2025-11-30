const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Connect to your existing MySQL database
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',     // update with your MySQL username
  password: 'thunga', // update with your MySQL password
  database: 'project'   // update with your database name
});

connection.connect(err => {
  if (err) {
    console.error('Database connection failed:', err.stack);
    return;
  }
  console.log('Connected to database.');
});

// API to get all movies
app.get('/api/movies', (req, res) => {
  connection.query('SELECT * FROM movies', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// API to get screenings for a movie
app.get('/api/screenings/:movieId', (req, res) => {
  const movieId = req.params.movieId;
  connection.query('SELECT * FROM screenings WHERE movie_id = ?', [movieId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// API to get booked seats for a screening
app.get('/api/bookings/:screeningId', (req, res) => {
  const screeningId = req.params.screeningId;
  connection.query('SELECT seat_number FROM bookings WHERE screening_id = ?', [screeningId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// API to book a seat
app.post('/api/book', (req, res) => {
  const { screening_id, seat_number, customer_name, customer_email } = req.body;

  // Check if seat is already booked
  const checkSeatQuery = 'SELECT * FROM bookings WHERE screening_id = ? AND seat_number = ?';
  connection.query(checkSeatQuery, [screening_id, seat_number], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length > 0) {
      return res.status(400).json({ error: 'Seat already booked' });
    }

    // Insert new booking
    const insertBookingQuery = `
      INSERT INTO bookings (screening_id, seat_number, customer_name, customer_email)
      VALUES (?, ?, ?, ?)`;
    connection.query(insertBookingQuery, [screening_id, seat_number, customer_name, customer_email], (err, results) => {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: 'Seat booked successfully' });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});