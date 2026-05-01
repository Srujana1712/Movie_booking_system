// controllers/movieController.js
const db = require('../db');

const getAllMovies = (req, res) => {
  const query = 'SELECT id, name, rating, image FROM movies';
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching movies:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
};

module.exports = { getAllMovies };
