const express = require('express');
const router = express.Router();
const {
    createCategory,
    addMCQ,
    updateMCQ,
    deleteMCQ,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    getQuizzes,
    getDashboardStats,
    getUsers,
    deleteUser,
    getClasses,
    getQuizById,
    getSubjectMCQs,
    bulkUploadSubjectMCQs,
    updateMCQStatus
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/categories', protect, admin, createCategory);
router.post('/mcqs', protect, admin, addMCQ);
router.route('/mcqs/:id').put(protect, admin, updateMCQ).delete(protect, admin, deleteMCQ);
router.route('/quizzes').post(protect, admin, createQuiz).get(protect, admin, getQuizzes);
router.route('/quizzes/:id').put(protect, admin, updateQuiz).delete(protect, admin, deleteQuiz).get(protect, admin, getQuizById);
router.get('/dashboard/stats', protect, admin, getDashboardStats);
router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/get-classes', protect, admin, getClasses);

// Subject-wise MCQ management
router.get('/subject-mcqs', protect, admin, getSubjectMCQs);
router.post('/subject-mcqs/bulk', protect, admin, bulkUploadSubjectMCQs);
router.patch('/subject-mcqs/:id/status', protect, admin, updateMCQStatus);

module.exports = router;
