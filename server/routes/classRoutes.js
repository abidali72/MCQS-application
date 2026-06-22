const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware'); // Assuming this middleware exists
const classController = require('../controllers/classController');

router.post('/join', protect, classController.joinClass);
router.get('/my-classes', protect, classController.getMyClasses);

module.exports = router;
