const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { users } = require('../data/store');
const { generateToken } = require('../middleware/authMiddleware');

const formatUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
});

const register = async (req, res) => {
  const { email, password, name } = req.body || {};

  if (!email || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({ message: 'Valid email is required' });
  }
  if (!password || typeof password !== 'string' || password.length < 4) {
    return res.status(400).json({ message: 'Password must be at least 4 characters' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists with this email' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userName =
    typeof name === 'string' && name.trim() ? name.trim() : normalizedEmail.split('@')[0];

  const newUser = {
    id: uuidv4(),
    name: userName,
    email: normalizedEmail,
    password: hashedPassword,
    addresses: [
      { id: '1', label: 'Home', address: '204, Green Park Residency, Sector 14' },
    ],
    notifications: {
      bookingUpdates: true,
      serviceReminders: true,
      promotionalOffers: false,
    },
  };

  users.push(newUser);
  const token = generateToken(newUser);

  return res.status(201).json({
    token,
    user: formatUser(newUser),
  });
};

const login = async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = generateToken(user);

  return res.status(200).json({
    token,
    user: formatUser(user),
  });
};

module.exports = {
  register,
  login,
};
