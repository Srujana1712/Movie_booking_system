const db = require('../db');

const makePayment = (req, res) => {
  const { booking_id, amount, payment_method } = req.body;

  db.query(
    'INSERT INTO payments (booking_id, amount, payment_method) VALUES (?, ?, ?)',
    [booking_id, amount, payment_method],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Payment failed' });
      res.json({ message: 'Payment successful' });
    }
  );
};

module.exports = { makePayment };
