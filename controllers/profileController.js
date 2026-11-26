const { users } = require('../data/store');

const formatProfile = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  addresses: user.addresses || [],
  notifications: user.notifications || {
    bookingUpdates: true,
    serviceReminders: true,
    promotionalOffers: false,
  },
});

const getProfile = (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.status(200).json(formatProfile(user));
};

const updateProfile = (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const { name, email, addresses, notifications } = req.body || {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }
    user.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: 'Email must be a non-empty string' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = users.find(
      (u) => u.id !== user.id && u.email.toLowerCase() === normalizedEmail
    );
    if (duplicate) {
      return res.status(400).json({ message: 'Email is already in use' });
    }
    user.email = normalizedEmail;
  }

  if (addresses !== undefined) {
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ message: 'Addresses must be an array' });
    }
    user.addresses = addresses;
  }

  if (notifications !== undefined) {
    if (typeof notifications !== 'object' || notifications === null || Array.isArray(notifications)) {
      return res.status(400).json({ message: 'Notifications must be an object' });
    }
    user.notifications = {
      ...(user.notifications || {
        bookingUpdates: true,
        serviceReminders: true,
        promotionalOffers: false,
      }),
      ...notifications,
    };
  }

  return res.status(200).json(formatProfile(user));
};

module.exports = {
  getProfile,
  updateProfile,
};
