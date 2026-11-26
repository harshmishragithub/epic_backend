const express = require('express');
const {
  getAllBookings,
  createBooking,
  updateBooking,
  deleteBooking,
} = require('../controllers/bookingsController');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getAllBookings);
router.post('/', optionalAuth, createBooking);
router.put('/:id', optionalAuth, updateBooking);
router.delete('/:id', optionalAuth, deleteBooking);

module.exports = router;
