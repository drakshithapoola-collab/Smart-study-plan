
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  profilePhoto: user.profilePhoto || '',
});

const reply = (res, code, user) =>
  res.status(code).json({
    token: jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    ),
    user: publicUser(user),
  });

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};

  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' ||
    typeof password !== 'string' || password.length < 6
  ) {
    return res.status(400).json({
      message: 'Name, email and a password of 6+ characters are required',
    });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: await bcrypt.hash(password, 10),
  });

  reply(res, 201, user);
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      message: 'Email and password are required',
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select('+password');

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({
      message: 'Invalid email or password',
    });
  }

  reply(res, 200, user);
};

// Get logged-in user's profile
exports.getProfile = async (req, res) => {
  const user = await User.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({ user: publicUser(user) });
};

// Update name, email and profile photo
exports.updateProfile = async (req, res) => {
  const { name, email, profilePhoto } = req.body || {};

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'Name is required' });
  }

  if (
    typeof email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(email.trim())
  ) {
    return res.status(400).json({ message: 'Enter a valid email' });
  }

  if (
    profilePhoto !== undefined &&
    (typeof profilePhoto !== 'string' || profilePhoto.length > 2_000_000)
  ) {
    return res.status(400).json({ message: 'Invalid or oversized profile photo' });
  }

  const user = await User.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: user._id },
  });

  if (existing) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  user.name = name.trim();
  user.email = normalizedEmail;

  if (profilePhoto !== undefined) {
    user.profilePhoto = profilePhoto;
  }

  await user.save();

  res.json({
    message: 'Profile updated successfully',
    user: publicUser(user),
  });
};

// Change password securely
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};

  if (
    typeof currentPassword !== 'string' ||
    typeof newPassword !== 'string' ||
    newPassword.length < 6
  ) {
    return res.status(400).json({
      message: 'Enter your current password and a new password of 6+ characters',
    });
  }

  const user = await User.findById(req.userId).select('+password');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({ message: 'Password changed successfully' });
};

