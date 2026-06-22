const express = require('express');
const router = express.Router();
const { saveAttempt, getTeacherResults, getMyResults } = require('../controllers/quizResultController');
const { protect, teacher } = require('../middleware/authMiddleware');

router.post('/', protect, saveAttempt);
router.get('/teacher', protect, teacher, getTeacherResults);
router.get('/my-results', protect, getMyResults);

module.exports = router;
