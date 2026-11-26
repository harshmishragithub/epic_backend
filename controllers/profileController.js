const { profile } = require('../data/store');

const getProfile = (req, res) => {
  return res.status(200).json(profile);
};

const updateProfile = (req, res) => {
  const { name, email, addresses, notifications } = req.body || {};

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }
    profile.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: 'Email must be a non-empty string' });
    }
    profile.email = email.trim().toLowerCase();
  }

  if (addresses !== undefined) {
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ message: 'Addresses must be an array' });
    }
    profile.addresses = addresses;
  }

  if (notifications !== undefined) {
    if (typeof notifications !== 'object' || notifications === null || Array.isArray(notifications)) {
      return res.status(400).json({ message: 'Notifications must be an object' });
    }
    profile.notifications = {
      ...profile.notifications,
      ...notifications,
    };
  }

  return res.status(200).json(profile);
};

module.exports = {
  getProfile,
  updateProfile,
};
