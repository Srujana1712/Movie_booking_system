const db = require('../db');

const getAllTheaters = (req, res) => {
  db.query('SELECT * FROM theaters', (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results);
  });
};

module.exports = { getAllTheaters };
