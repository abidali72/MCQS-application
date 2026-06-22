const express = require('express');
const router = express.Router();
const {
    createTeacher,
    getTeachers,
    getTeacherStats,
    getClassQuiz,
    submitClassQuiz,
    createClassQuiz,
    getAllClassQuizzes,
    getTeacherClassQuizResults
} = require('../controllers/teacherController');

const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, admin, createTeacher);
router.get('/', protect, admin, getTeachers);
router.get('/stats', protect, admin, getTeacherStats);

// Quiz Routes
router.post('/create-quiz', protect, createClassQuiz); // Teacher or Admin can assign quiz
router.get('/all-quizzes', protect, getAllClassQuizzes); // New validation route
router.get('/:teacherId/quiz-results', protect, getTeacherClassQuizResults);
router.get('/get-quiz/:classCode', protect, getClassQuiz);
router.post('/submit-quiz', protect, submitClassQuiz);

module.exports = router;
