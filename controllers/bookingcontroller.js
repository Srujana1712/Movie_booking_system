const db = require('../db');

const bookTickets = (req, res) => {
  const { user_id, show_id, seat_number } = req.body;

  db.query(
    'INSERT INTO bookings (user_id, show_id, seat_number) VALUES (?, ?, ?)',
    [user_id, show_id, seat_number],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Booking failed' });
      res.json({ message: 'Booking successful', booking_id: result.insertId });
    }
  );
};

module.exports = { bookTickets };
