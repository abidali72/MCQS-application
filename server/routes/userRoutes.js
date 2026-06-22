const express = require('express');
const router = express.Router();
const {
    getUserProfile,
    updateUserProfile,
    startQuiz,
    submitQuiz,
    getHistory,
    getAttemptDetails,
    generateQuiz,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router
    .route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);
router.get('/quiz/start/:quizId', protect, startQuiz);
router.post('/quiz/generate', protect, generateQuiz);
router.post('/quiz/submit/:quizId', protect, submitQuiz);
router.get('/history', protect, getHistory);
router.get('/history/:attemptId', protect, getAttemptDetails);

module.exports = router;
