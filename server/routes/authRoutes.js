const express = require('express');
const router = express.Router();
console.log('DEBUG: authRoutes.js LOADED');
const { registerUser, loginUser, googleLogin } = require('../controllers/authController');
const {
    validateRegister,
    validateLogin,
    handleValidationErrors,
} = require('../utils/validators');

router.post(
    '/register',
    validateRegister,
    handleValidationErrors,
    registerUser
);
router.post('/login', validateLogin, handleValidationErrors, loginUser);
router.post('/google', googleLogin);

module.exports = router;
