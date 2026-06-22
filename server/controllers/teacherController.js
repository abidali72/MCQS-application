const User = require('../models/User');
const TeacherProfile = require('../models/TeacherProfile');
const StudentProfile = require('../models/StudentProfile');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const ClassQuiz = require('../models/ClassQuiz');
const Class = require('../models/Class');
const TeacherClassQuizResult = require('../models/TeacherClassQuizResult');
const bcrypt = require('bcryptjs');

// @desc    Get quiz for a class
// @route   GET /api/teachers/get-quiz/:classCode
// @access  Teacher
const getClassQuiz = async (req, res) => {
    try {
        const { classCode } = req.params;
        const quiz = await ClassQuiz.findAll({
            where: { classCode },
            attributes: ['id', 'classCode', 'questionText', 'options', 'correctAnswer'] // Sending correctAnswer for now, user might want to hide it but requested flow implies standard quiz fetch
        });

        // Hide correct answer if strictly needed, but usually frontend needs it for immediate feedback or we check on backend. 
        // Prompt says "Display confirmation message after quiz submission", implying validation happens on backend or after submit.
        // I will keep it simple and filter out correctAnswer if I was building a secure exam, but for this "Teacher Quiz" I'll leave it or remove it.
        // Let's remove correctAnswer from the response to be safe, unless needed for validation on client (not recommended).
        // Actually, let's keep it secure:
        const sanitizedQuiz = quiz.map(q => ({
            id: q.id,
            classCode: q.classCode,
            questionText: q.questionText,
            options: q.options,
            // correctAnswer omitted
        }));

        res.json(sanitizedQuiz);
    } catch (error) {
        console.error('Error fetching class quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit quiz results
// @route   POST /api/teachers/submit-quiz
// @access  Teacher
const submitClassQuiz = async (req, res) => {
    try {
        // Find the class to get the correct teacherId
        const classEntry = await Class.findOne({ where: { code: classCode } });
        if (!classEntry) {
            res.status(404);
            throw new Error('Class not found');
        }

        const studentId = req.user.id;
        const teacherId = classEntry.teacherId; // Owner of the class

        // Calculate score
        const questions = await ClassQuiz.findAll({ where: { classCode } });
        let score = 0;

        questions.forEach(q => {
            if (answers[q.id] === q.correctAnswer) {
                score++;
            }
        });

        const result = await TeacherClassQuizResult.create({
            teacherId,
            studentId,
            classCode,
            answers,
            score,
        });

        res.status(201).json({ message: 'Quiz submitted successfully', score, result });
    } catch (error) {
        console.error('Error submitting quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new teacher
// @route   POST /api/teachers
// @access  Admin
const createTeacher = async (req, res) => {
    try {
        const { name, email, password, subject, teacherUniqueId } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            res.status(400);
            throw new Error('User already exists');
        }

        // Create User
        const user = await User.create({
            name,
            email,
            password,
            role: 'teacher',
        });

        // Create Teacher Profile
        const teacherProfile = await TeacherProfile.create({
            userId: user.id,
            teacherUniqueId,
            subject,
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            teacherProfile,
        });
    } catch (error) {
        console.error('Error creating teacher:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Admin
const getTeachers = async (req, res) => {
    try {
        const teachers = await User.findAll({
            where: { role: 'teacher' },
            include: [{ model: TeacherProfile }],
            attributes: { exclude: ['password'] },
        });
        res.json(teachers);
    } catch (error) {
        console.error('Error fetching teachers:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get teacher stats (for admin reports)
// @route   GET /api/teachers/stats
// @access  Admin
const getTeacherStats = async (req, res) => {
    try {
        const teachers = await User.findAll({
            where: { role: 'teacher' },
            include: [
                { model: TeacherProfile },
            ],
            attributes: { exclude: ['password'] },
        });

        const stats = await Promise.all(teachers.map(async (teacher) => {
            const quizzes = await Quiz.count({ where: { createdBy: teacher.id } });
            // Count students assigned to this teacher
            const students = await StudentProfile.count({ where: { teacherId: teacher.id } });

            return {
                ...teacher.toJSON(),
                quizCount: quizzes,
                studentCount: students,
            };
        }));

        res.json(stats);
    } catch (error) {
        console.error('Error fetching teacher stats:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create/Update quiz for a class (Upload Quiz)
// @route   POST /api/teachers/create-quiz
// @access  Teacher, Admin
const createClassQuiz = async (req, res) => {
    try {
        const { classCode, questions } = req.body;

        if (!classCode || !questions || !Array.isArray(questions)) {
            res.status(400);
            throw new Error('Please provide classCode and an array of questions');
        }

        // Create or find Class to ensure it appears in lists
        const [classEntry, created] = await Class.findOrCreate({
            where: { code: classCode },
            defaults: {
                name: classCode,
                code: classCode,
                teacherId: req.user.id
            }
        });

        // Optional: query to update if exists but different name? No need for now.

        // Optional: clear existing quiz for this class to "set" the new quiz
        // If we want to append, we wouldn't delete. But "Upload Quiz" usually means "Here is THE quiz".
        await ClassQuiz.destroy({ where: { classCode } });

        const newQuestions = questions.map(q => ({
            classCode,
            questionText: q.questionText || q.text || q.question, // Flexibility
            options: q.options,
            correctAnswer: q.correctAnswer || q.correct // Ensure flexibility in naming
        }));

        const createdQuestions = await ClassQuiz.bulkCreate(newQuestions);

        res.status(201).json({ message: 'Quiz uploaded successfully', count: createdQuestions.length });
    } catch (error) {
        console.error('Error creating class quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all active class quizzes (for Teacher Dashboard)
// @route   GET /api/teachers/all-quizzes
// @access  Teacher, Admin
const getAllClassQuizzes = async (req, res) => {
    try {
        // Fetch all classes first
        const classes = await Class.findAll();

        // For each class, count questions to see if quiz exists
        // Optimally we'd use grouping but Sequelize simple count is easier here
        const quizzes = [];
        for (const cls of classes) {
            const count = await ClassQuiz.count({ where: { classCode: cls.code } });
            if (count > 0) {
                quizzes.push({
                    id: cls.id,
                    classCode: cls.code,
                    className: cls.name,
                    questionCount: count,
                    createdAt: cls.createdAt
                });
            }
        }
        res.json(quizzes);
    } catch (error) {
        console.error('Error fetching class quizzes:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get quiz results for a teacher
// @route   GET /api/teachers/:teacherId/quiz-results
// @access  Admin, Teacher
const getTeacherClassQuizResults = async (req, res) => {
    try {
        const { teacherId } = req.params;
        const results = await TeacherClassQuizResult.findAll({
            where: { teacherId },
            include: [
                { model: User, as: 'student', attributes: ['name', 'email'] }, // Assuming association alias
                // We might need to add association in associations.js
            ],
            order: [['createdAt', 'DESC']]
        });

        // Enhance results with student info manually if association fails or for safety
        // But better to fix association. I'll add alias 'student' in associations.js next.

        res.json(results);
    } catch (error) {
        console.error('Error fetching teacher quiz results:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createTeacher,
    getTeachers,
    getTeacherStats,
    getClassQuiz,
    submitClassQuiz,
    createClassQuiz,
    getAllClassQuizzes,
    getTeacherClassQuizResults
};
