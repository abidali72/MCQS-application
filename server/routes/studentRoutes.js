const express = require('express');
const router = express.Router();
const { createStudent, getMyStudents } = require('../controllers/studentController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.post('/', protect, teacher, createStudent);
router.get('/my-students', protect, teacher, getMyStudents);

module.exports = router;
