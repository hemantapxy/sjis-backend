const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { login, getProfile, uploadProfilePicture } = require('../controllers/authController');
const upload = require('../middleware/uploadMiddleware');

router.post('/login', login);
router.get('/profile', auth, getProfile);
router.post('/upload-profile-picture', auth, upload.single('profilePicture'), uploadProfilePicture);

module.exports = router;
