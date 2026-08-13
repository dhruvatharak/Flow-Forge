const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedDatabase = require('./seed/seedData');

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect DB & Seed Initial Demo Data
connectDB().then(async () => {
  await seedDatabase();
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/workflows', require('./routes/workflows'));
app.use('/api/executions', require('./routes/executions'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai', require('./routes/ai'));
app.use('/api/audit', require('./routes/audit'));
app.use('/api/admin', require('./routes/admin'));

// Health Check Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'FlowForge API is running',
    timestamp: new Date(),
  });
});

app.get('/api', (req, res) => {
  res.json({
    name: 'FlowForge Low-Code Platform API',
    version: '1.0.0',
    status: 'Active & Operating',
    timestamp: new Date(),
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ message: 'API Endpoint Not Found' });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server Unhandled Error:', err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`⚡ FlowForge Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
