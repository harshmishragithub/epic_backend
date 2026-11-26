require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const servicesRoutes = require('./routes/servicesRoutes');
const bookingsRoutes = require('./routes/bookingsRoutes');
const profileRoutes = require('./routes/profileRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Health & root endpoints
const healthResponse = (req, res) => {
  res.status(200).json({ status: 'ok', service: 'epic-info-api' });
};

app.get('/', healthResponse);
app.get('/health', healthResponse);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/allservices', servicesRoutes);
app.use('/api/services', servicesRoutes);
app.use('/bookings', bookingsRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/payment', paymentRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`EpicInfo API server running on port ${PORT}`);
});

module.exports = app;
