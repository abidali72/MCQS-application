const express = require('express');
const router = express.Router();
const { searchMCQs, getQuizzes, getCategories, getSubjectMCQs } = require('../controllers/publicController');

router.get('/mcqs/search', searchMCQs);
router.get('/quizzes', getQuizzes);
router.get('/categories', getCategories);
router.get('/subject-mcqs/:subject', getSubjectMCQs);

module.exports = router;
