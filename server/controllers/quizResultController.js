const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');

// @desc    Save quiz attempt
// @route   POST /api/results
// @access  Student
const saveAttempt = async (req, res) => {
    try {
        const { quizId, score, totalQuestions, correctCount, wrongCount, timeTaken, answers } = req.body;

        const attempt = await QuizAttempt.create({
            userId: req.user.id,
            quizId,
            score,
            totalQuestions,
            correctCount,
            wrongCount,
            timeTaken,
            answers,
        });

        res.status(201).json(attempt);
    } catch (error) {
        console.error('Error saving attempt:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get results for a teacher's students
// @route   GET /api/results/teacher
// @access  Teacher
const getTeacherResults = async (req, res) => {
    try {
        // Find all quizzes created by this teacher
        const teacherQuizzes = await Quiz.findAll({
            where: { createdBy: req.user.id },
            attributes: ['id', 'title'],
        });

        const quizIds = teacherQuizzes.map(q => q.id);

        // Find attempts for these quizzes
        const results = await QuizAttempt.findAll({
            where: { quizId: quizIds },
            include: [
                {
                    model: User,
                    attributes: ['name', 'email'],
                    include: [{ model: StudentProfile, attributes: ['rollNumber'] }]
                },
                { model: Quiz, attributes: ['title', 'numberQuestions'] }
            ],
            order: [['createdAt', 'DESC']],
        });

        res.json(results);
    } catch (error) {
        console.error('Error fetching teacher results:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my results (Student)
// @route   GET /api/results/my-results
// @access  Student
const getMyResults = async (req, res) => {
    try {
        const results = await QuizAttempt.findAll({
            where: { userId: req.user.id },
            include: [{ model: Quiz, attributes: ['title'] }],
            order: [['createdAt', 'DESC']],
        });
        res.json(results);
    } catch (error) {
        console.error('Error fetching my results:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    saveAttempt,
    getTeacherResults,
    getMyResults,
};
