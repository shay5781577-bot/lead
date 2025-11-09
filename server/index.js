const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const leadsRoutes = require('./routes/leads');
const statsRoutes = require('./routes/stats');
const productsRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/leads', leadsRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/products', productsRoutes);

// Initialize database first, then start server
db.init();

// Wait a bit for database to initialize
setTimeout(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}, 500);

