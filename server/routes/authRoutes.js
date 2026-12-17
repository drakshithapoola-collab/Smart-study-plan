
const router = require('express').Router();

const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/authController');

const auth = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);

// Protected profile routes
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/change-password', auth, changePassword);

module.exports = router;
