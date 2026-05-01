const db = require('../db');

const getScreensByTheater = (req, res) => {
  const { theaterId } = req.params;
  db.query(
    'SELECT * FROM screens WHERE theater_id = ?',
    [theaterId],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(results);
    }
  );
};

module.exports = { getScreensByTheater };
