const express = require('express');
const router = express.Router();
const {
    createQuiz,
    getQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    getQuizStart,
    addMcqToQuiz
} = require('../controllers/quizController');
const { protect, teacher } = require('../middleware/authMiddleware');

// Public/Shared routes (protected by auth, but role logic inside controller)
router.route('/')
    .post(protect, createQuiz) // Teacher or Admin
    .get(protect, getQuizzes); // Teacher, Admin, Student

router.route('/:id')
    .get(protect, getQuizById)
    .put(protect, updateQuiz) // Teacher (owner) or Admin
    .delete(protect, deleteQuiz); // Teacher (owner) or Admin

router.get('/:id/start', protect, getQuizStart);
router.post('/:id/questions', protect, addMcqToQuiz);

module.exports = router;
