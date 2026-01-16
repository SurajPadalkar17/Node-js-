const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const app = express();
const userRoutes = require('./routes/user');
const blogRoutes = require('./routes/blog');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const checkforauthenticationCookie = require('./middleware/authentication');
// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/blog-app');
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1); // Exit process with failure
  }
};

// Connect to MongoDB
connectDB();

// Session configuration
const sessionConfig = {
  secret: 'your-secret-key', // Change this to a random string in production
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: 'mongodb://127.0.0.1:27017/blog-app',
    collectionName: 'sessions',
    ttl: 24 * 60 * 60 // 1 day in seconds
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 1 day in milliseconds
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
};

app.use(session(sessionConfig));

// Parse URL-encoded bodies (as sent by HTML forms)
app.use(express.urlencoded({ extended: true }));
// Parse JSON bodies (as sent by API clients)
app.use(express.json());
app.use(cookieParser());

// Initialize authentication middleware
const authMiddleware = checkforauthenticationCookie('token');
app.use(authMiddleware);

// Make user data available to all templates
app.use((req, res, next) => {
  // Set user in locals for all templates
  res.locals.user = req.user || (req.session && req.session.user) || null;
  next();
});

// Set up view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Log view engine and views directory
console.log('View engine:', app.get('view engine'));
console.log('Views directory:', path.join(__dirname, 'views'));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, path) => {
        // Set proper cache control for static files
        res.set('Cache-Control', 'public, max-age=31536000');
    }
}));

// Serve uploaded files with proper caching
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads'), {
    setHeaders: (res, path) => {
        res.set('Cache-Control', 'public, max-age=31536000');
    }
}));

// Routes
app.get('/', (req, res, next) => {
  try {
    console.log('Rendering home page...');
    // Pass both user and title to the template
    res.render('home', { 
      title: 'Home',
      user: req.user || req.session.user || null
    });
  } catch (err) {
    console.error('Error in route handler:', err);
    next(err);
  }
});

// User routes
app.use('/user', userRoutes);
app.use('/blog', blogRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).send("Sorry, can't find that!");
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error stack:', err.stack);
  res.status(500).send(`
    <h1>Something broke!</h1>
    <pre>${err.message}</pre>
    <pre>${err.stack}</pre>
  `);
});

// Load environment variables
require('dotenv').config();

// ... (other middleware and route configurations)

// Set port from environment variable or default to 8000
const PORT = process.env.PORT || 8000;
const HOST = '0.0.0.0';

// Start the server
const server = app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
  console.log('Environment:', process.env.NODE_ENV || 'development');
  console.log('MongoDB connected successfully');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

