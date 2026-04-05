const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

// Route Imports
const authRoutes = require('./routes/authRoutes');
const scanRoutes = require('./routes/scanRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const osintRoutes = require('./routes/osintRoutes');
const threatRoutes = require('./routes/threatRoutes');
const reportRoutes = require('./routes/reportRoutes');
const cybercrimeRoutes = require('./routes/cybercrimeRoutes');
const phishingRoutes = require('./routes/phishingRoutes');
const iotRoutes = require('./routes/iotRoutes');
const alertRoutes = require('./routes/alertRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const nodemcuRoutes = require('./iot/nodemcu/nodemcuRoutes');
const userRoutes = require('./routes/userRoutes');
const threatMapRoutes = require('./routes/threatMapRoutes');
const simulationRoutes = require('./routes/simulationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security Middleware
const helmet = require('helmet');
const { generalLimiter, iotLimiter } = require('./middleware/rateLimiters');
app.use(helmet());
app.use(generalLimiter);

// Connect DB then start autoscan
connectDB().then(() => {
    const autoScanService = require('./services/autoScanService');
    autoScanService.start();
}).catch((err) => {
    console.error('[DB] Connection failed:', err.message);
});

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'online', message: 'CyberRecon Mission Control API is active', port: PORT });
});

// Main Routes
app.use('/api/auth', authRoutes);
app.use('/api', authRoutes); // backward compat
app.use('/api/scan', scanRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/device', deviceRoutes); // backward compat
app.use('/api/osint', osintRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/report', reportRoutes);
app.use('/api', iotLimiter, iotRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/nodemcu', nodemcuRoutes);
app.use('/api/users', userRoutes);
app.use('/api/threat-map', threatMapRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/cybercrime', cybercrimeRoutes);
app.use('/api/phishing', phishingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use((req, res, next) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler — catches all unhandled async errors (no more 500 crashes)
app.use((err, req, res, next) => {
    console.error('[SERVER ERROR]', err.stack || err.message);
    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({
        message: err.message || 'An unexpected server error occurred',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

app.listen(PORT, () => {
    console.log(`\n🛡️  Mission Control running on port ${PORT}`);
    console.log(`   API: http://localhost:${PORT}/api`);
    console.log(`   Health: http://localhost:${PORT}/\n`);
});
