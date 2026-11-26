const { v4: uuidv4 } = require('uuid');
const { bookings } = require('../data/store');

const sanitizeBooking = ({ userId, ...rest }) => rest;

const getAllBookings = (req, res) => {
  if (req.user) {
    const userBookings = bookings.filter((b) => b.userId === req.user.id);
    return res.status(200).json(userBookings.map(sanitizeBooking));
  }
  return res.status(200).json(bookings.map(sanitizeBooking));
};

const createBooking = (req, res) => {
  const { title, category, date, time, price, address, notes, status } = req.body || {};

  const missing = [];
  if (!title || typeof title !== 'string' || !title.trim()) missing.push('title');
  if (!date || typeof date !== 'string' || !date.trim()) missing.push('date');
  if (!time || typeof time !== 'string' || !time.trim()) missing.push('time');
  if (!address || typeof address !== 'string' || !address.trim()) missing.push('address');

  if (missing.length > 0) {
    return res.status(400).json({
      message: `Missing required fields: ${missing.join(', ')}`,
    });
  }

  const newBooking = {
    id: uuidv4(),
    ...(req.user ? { userId: req.user.id } : {}),
    title: title.trim(),
    category: typeof category === 'string' && category.trim() ? category.trim() : 'General',
    date: date.trim(),
    time: time.trim(),
    price: typeof price === 'string' && price.trim() ? price.trim() : '₹0',
    address: address.trim(),
    notes: typeof notes === 'string' ? notes.trim() : '',
    status: typeof status === 'string' && status.trim() ? status.trim() : 'Upcoming',
  };

  bookings.push(newBooking);
  return res.status(201).json(sanitizeBooking(newBooking));
};

const updateBooking = (req, res) => {
  const index = bookings.findIndex((b) => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  const allowedFields = ['title', 'category', 'date', 'time', 'price', 'address', 'notes', 'status'];
  const updates = req.body || {};
  const current = bookings[index];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      current[field] = typeof updates[field] === 'string' ? updates[field].trim() : updates[field];
    }
  }

  return res.status(200).json(sanitizeBooking(current));
};

const deleteBooking = (req, res) => {
  const index = bookings.findIndex((b) => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Booking not found' });
  }

  bookings.splice(index, 1);
  return res.status(200).json({ message: 'Booking deleted' });
};

module.exports = {
  getAllBookings,
  createBooking,
  updateBooking,
  deleteBooking,
};
