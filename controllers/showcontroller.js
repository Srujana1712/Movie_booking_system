const db = require('../db');

const getShowsByMovie = (req, res) => {
  const { movieId } = req.params;
  db.query(
    `SELECT shows.*, theaters.name AS theater_name, screens.name AS screen_name
     FROM shows
     JOIN theaters ON shows.theater_id = theaters.id
     JOIN screens ON shows.screen_id = screens.id
     WHERE shows.movie_id = ?`,
    [movieId],
    (err, results) => {
      if (err) return res.status(500).json({ error: 'Error fetching shows' });
      res.json(results);
    }
  );
};

module.exports = { getShowsByMovie };
