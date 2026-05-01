const db = require('../db');

const registerUser = (req, res) => {
  const { name, email, password } = req.body;
  db.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, password],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Registration failed' });
      res.json({ message: 'User registered successfully' });
    }
  );
};

const loginUser = (req, res) => {
  const { email, password } = req.body;
  db.query(
    'SELECT * FROM users WHERE email = ? AND password = ?',
    [email, password],
    (err, results) => {
      if (err || results.length === 0)
        return res.status(401).json({ error: 'Invalid credentials' });
      res.json({ message: 'Login successful', user: results[0] });
    }
  );
};

module.exports = { registerUser, loginUser };
