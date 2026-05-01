const express = require("express");
const app = express();
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

// Middleware
app.use(cors({
  origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'srujana',
  database: 'movie_booking'
});

db.connect(err => {
  if (err) {
    console.error('Database connection error:', err);
    throw err;
  }
  console.log('✅ Connected to MySQL');

  // Create bookings table with correct structure
  const createBookingsTable = `
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      movie VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL,
      showtime VARCHAR(50) NOT NULL,
      screen VARCHAR(50) NOT NULL,
      seats TEXT NOT NULL,
      total_price DECIMAL(10,2) NOT NULL,
      payment_method VARCHAR(50) NOT NULL,
      user_email VARCHAR(255),
      booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(20) DEFAULT 'confirmed'
    )
  `;
  
  db.query(createBookingsTable, (err) => {
    if (err) {
      console.error('Error creating bookings table:', err);
      return;
    }
    console.log('✅ Bookings table ready');
  });

  // Create users table if it doesn't exist
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.query(createUsersTable, (err) => {
    if (err) {
      console.error('Error creating users table:', err);
      return;
    }
    console.log('✅ Users table ready');
  });
});

// Serve homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'homepage.html'));
});

// Get all movies
app.get('/api/movies', (req, res) => {
  const sql = 'SELECT * FROM movies';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('❌ Error fetching movies:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    console.log('Movies fetched:', results);
    const movies = results.map(movie => ({
      id: movie.id,
      name: movie.title || movie.name,
      image: movie.image_url || movie.image,
      rating: movie.rating || 4.5
    }));
    console.log('Processed movies:', movies);
    res.json(movies);
  });
});

// Create movies table if it doesn't exist
const createMoviesTable = `
  CREATE TABLE IF NOT EXISTS movies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    rating DECIMAL(3,1) DEFAULT 4.5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`;

db.query(createMoviesTable, (err) => {
  if (err) {
    console.error('Error creating movies table:', err);
    return;
  }
  console.log('✅ Movies table ready');
  
  // Insert sample movies if table is empty
  db.query('SELECT COUNT(*) as count FROM movies', (err, results) => {
    if (err) {
      console.error('Error checking movies count:', err);
      return;
    }
    
    if (results[0].count === 0) {
      const sampleMovies = [
        { title: 'Hi Nanna', image_url: 'nani.jpg', rating: 4.8 },
        { title: 'Animal', image_url: 'hit3.jpg', rating: 4.7 },
        { title: 'Salaar', image_url: 'sarkeet.jpg', rating: 4.9 },
        { title: 'Dunki', image_url: 'retro.jpg', rating: 4.6 },
        { title: 'Aquaman', image_url: 'thenewavengers.jpg', rating: 4.5 }
      ];
      
      const insertQuery = 'INSERT INTO movies (title, image_url, rating) VALUES ?';
      const values = sampleMovies.map(movie => [movie.title, movie.image_url, movie.rating]);
      
      db.query(insertQuery, [values], (err) => {
        if (err) {
          console.error('Error inserting sample movies:', err);
          return;
        }
        console.log('✅ Sample movies inserted');
      });
    }
  });
});

// POST /api/bookings
app.post("/api/bookings", (req, res) => {
  try {
    console.log("Received booking request:", req.body);

    const {
      movie,
      location,
      showtime,
      screen,
      selectedSeats,
      totalPrice,
      paymentMethod
    } = req.body;

    if (!movie || !location || !showtime || !screen || !selectedSeats || !selectedSeats.length) {
      console.log("Missing required fields:", { movie, location, showtime, screen, selectedSeats });
      return res.status(400).json({ error: "Missing required booking details" });
    }

    const seats = selectedSeats.join(", ");
    const userEmail = req.body.user?.email || 'guest@example.com';

    const insertBookingQuery = `
      INSERT INTO bookings 
      (movie, location, showtime, screen, seats, total_price, payment_method, user_email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      movie,
      location,
      showtime,
      screen,
      seats,
      totalPrice,
      paymentMethod,
      userEmail
    ];

    console.log("Executing booking query with values:", values);

    db.query(insertBookingQuery, values, (err, result) => {
      if (err) {
        console.error("❌ Booking insert error:", err);
        return res.status(500).json({ error: "Database error while saving booking" });
      }

      console.log("✅ Booking successful with ID:", result.insertId);
      res.status(200).json({ 
        bookingId: result.insertId,
        message: "Booking successful"
      });
    });
  } catch (error) {
    console.error("Unexpected error in booking endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// User routes
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  
  console.log('Received registration request:', { name, email });
  
  if (!name || !email || !password) {
    console.log('Missing required fields');
    return res.status(400).json({ error: 'All fields are required' });
  }

  // First check if user already exists
  db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
    if (err) {
      console.error('Error checking existing user:', err);
      return res.status(500).json({ error: 'Registration failed', details: err.message });
    }

    if (results.length > 0) {
      console.log('User already exists with email:', email);
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // If user doesn't exist, create new user
    db.query(
      'INSERT INTO users (full_name, email, password) VALUES (?, ?, ?)',
      [name, email, password],
      (err, result) => {
        if (err) {
          console.error('Registration error:', err);
          return res.status(500).json({ error: 'Registration failed', details: err.message });
        }
        console.log('User registered successfully:', result);
        res.json({ message: 'User registered successfully' });
      }
    );
  });
});

// Login endpoint
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  
  console.log('Received login request for email:', email);

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.query(
    'SELECT id, full_name, email FROM users WHERE email = ? AND password = ?',
    [email, password],
    (err, results) => {
      if (err) {
        console.error('Login error:', err);
        return res.status(500).json({ error: 'Login failed', details: err.message });
      }

      if (results.length === 0) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const user = results[0];
      console.log('User logged in successfully:', user.email);
      res.json({ 
        message: 'Login successful',
        user: {
          id: user.id,
          name: user.full_name,
          email: user.email
        }
      });
    }
  );
});

// Start server
app.listen(3000, () => {
  console.log('🚀 Server running at http://localhost:3000');
});
