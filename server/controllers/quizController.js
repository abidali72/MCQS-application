const Quiz = require('../models/Quiz');
const Category = require('../models/Category');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const QuizAttempt = require('../models/QuizAttempt');
const MCQ = require('../models/MCQ');


// @desc    Create a quiz
// @route   POST /api/quizzes
// @access  Teacher, Admin
const createQuiz = async (req, res) => {
    try {
        const {
            title,
            description,
            thumbnailUrl,
            category,
            difficulty,
            numberQuestions,
            timeLimit,
            questions,
            shuffleQuestions,
            shuffleOptions,
            status,
            visibility
        } = req.body;

        if (category) {
            const categoryExists = await Category.findByPk(category);
            if (!categoryExists) {
                res.status(400);
                throw new Error('Invalid category selected.');
            }
        }

        const quiz = await Quiz.create({
            title,
            description,
            thumbnailUrl,
            categoryId: category,
            difficulty,
            numberQuestions,
            timeLimit,
            questions,
            shuffleQuestions,
            shuffleOptions,
            status,
            visibility,
            createdBy: req.user.id, // Set creator to logged-in user (Admin or Teacher)
        });

        res.status(201).json(quiz);
    } catch (error) {
        console.error('Error creating quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get quizzes
// @route   GET /api/quizzes
// @access  Teacher, Admin, Student
const getQuizzes = async (req, res) => {
    try {
        let whereClause = {};

        // If Teacher, only show their quizzes
        if (req.user.role === 'teacher') {
            whereClause = { createdBy: req.user.id };
        }
        // If Student, only show quizzes from their assigned teacher
        else if (req.user.role === 'student') {
            const studentProfile = await StudentProfile.findOne({ where: { userId: req.user.id } });
            if (studentProfile) {
                whereClause = { createdBy: studentProfile.teacherId, status: 'published' };
            } else {
                // If no profile (shouldn't happen for valid students), return empty or public quizzes
                whereClause = { status: 'published' };
            }
        }
        // Admin sees all (empty whereClause)

        const quizzes = await Quiz.findAll({
            where: whereClause,
            include: [Category, { model: User, attributes: ['name', 'id'] }],
            order: [['createdAt', 'DESC']]
        });

        res.json(quizzes);
    } catch (error) {
        console.error('Error fetching quizzes:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single quiz
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id, {
            include: [Category, { model: User, attributes: ['name', 'id'] }],
        });

        if (quiz) {
            // Fetch questions for this quiz
            // Similar logic to startQuiz but for editing purposes
            let questions = [];

            // 1. Fetch by FK
            const linkedMcqs = await MCQ.findAll({
                where: { quizId: quiz.id },
                attributes: ['id', 'question', 'options', 'correctAnswers'] // No 'type'
            });
            questions = [...linkedMcqs];

            // 2. Fetch by JSON IDs if needed
            if (quiz.questions && typeof quiz.questions === 'string') {
                try {
                    const ids = JSON.parse(quiz.questions);
                    if (Array.isArray(ids) && ids.length > 0) {
                        // Filter out duplicates
                        const existingIds = new Set(questions.map(q => q.id));
                        const newIds = ids.filter(id => !existingIds.has(id));

                        if (newIds.length > 0) {
                            const extraMcqs = await MCQ.findAll({
                                where: { id: newIds },
                                attributes: ['id', 'question', 'options', 'correctAnswers']
                            });
                            questions = [...questions, ...extraMcqs];
                        }
                    }
                } catch (e) { console.error('Error parsing questions JSON:', e); }
            } else if (Array.isArray(quiz.questions)) {
                // Handle if already array
                const ids = quiz.questions;
                const existingIds = new Set(questions.map(q => q.id));
                const newIds = ids.filter(id => !existingIds.has(id));

                if (newIds.length > 0) {
                    const extraMcqs = await MCQ.findAll({
                        where: { id: newIds },
                        attributes: ['id', 'question', 'options', 'correctAnswers']
                    });
                    questions = [...questions, ...extraMcqs];
                }
            }

            // Normalization helper
            const safeParseJSON = (data, fallback = []) => {
                if (Array.isArray(data)) return data;
                if (typeof data === 'string') {
                    try { return JSON.parse(data); } catch (e) { return fallback; }
                }
                return fallback;
            };

            // Process questions for response
            const processedQuestions = questions.map(q => {
                const qObj = q.toJSON ? q.toJSON() : q;
                return {
                    ...qObj,
                    options: safeParseJSON(qObj.options, ['', '', '', '']),
                    correctAnswers: safeParseJSON(qObj.correctAnswers, [])
                };
            });

            // Return quiz with the ACTUAL questions array, not just IDs
            const quizData = quiz.toJSON();
            quizData.questions = processedQuestions;

            res.json(quizData);
        } else {
            res.status(404);
            throw new Error('Quiz not found');
        }
    } catch (error) {
        console.error('Error fetching quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Teacher (owner), Admin
const updateQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id);

        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }

        // Check ownership if teacher
        if (req.user.role === 'teacher' && quiz.createdBy !== req.user.id) {
            res.status(403);
            throw new Error('Not authorized to update this quiz');
        }

        const updatedQuiz = await quiz.update(req.body);
        res.json(updatedQuiz);
    } catch (error) {
        console.error('Error updating quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Teacher (owner), Admin
const deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id);

        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }

        // Check ownership if teacher
        if (req.user.role === 'teacher' && quiz.createdBy !== req.user.id) {
            res.status(403);
            throw new Error('Not authorized to delete this quiz');
        }

        await QuizAttempt.destroy({ where: { quizId: quiz.id } });
        await quiz.destroy();

        res.json({ message: 'Quiz removed' });
    } catch (error) {
        console.error('Error deleting quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Start quiz - get details and questions
// @route   GET /api/quizzes/:id/start
// @access  Teacher, Admin, Student
const getQuizStart = async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.id, {
            attributes: ['id', 'title', 'timeLimit', 'numberQuestions', 'questions']
        });

        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }

        // Fetch questions
        let mcqs = [];

        // 1. Fetch by foreign key relationship (New way)
        const linkedMcqs = await MCQ.findAll({
            where: { quizId: quiz.id },
            attributes: ['id', 'question', 'options', 'correctAnswers']
        });
        mcqs = [...linkedMcqs];

        // 2. Fallback: Fetch by JSON list (Old way)
        if (quiz.questions && Array.isArray(quiz.questions) && quiz.questions.length > 0) {
            const jsonIds = quiz.questions;
            // Filter out IDs we already found linked by FK
            const existingIds = new Set(mcqs.map(m => m.id));
            const newIds = jsonIds.filter(id => !existingIds.has(id));

            if (newIds.length > 0) {
                const jsonMcqs = await MCQ.findAll({
                    where: { id: newIds },
                    attributes: ['id', 'question', 'options', 'correctAnswers']
                });
                mcqs = [...mcqs, ...jsonMcqs];
            }
        }

        // Format questions to match User Requirement strictly (optionA, optionB, etc.) and keep array for compatibility
        const formattedQuestions = mcqs.map(q => {
            const opts = q.options || [];
            // Handle correct answer (DB stores array, frontend wants string)
            let correctAns = '';
            // If correctAnswers is array (e.g. from JSON), take first element
            if (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) {
                correctAns = q.correctAnswers[0];
            }
            // If it's just a string
            else if (typeof q.correctAnswers === 'string') {
                correctAns = q.correctAnswers;
            }
            // Legacy: if stored as index (number) in q.correct
            else if (q.correct !== undefined && typeof q.correct === 'number') {
                correctAns = opts[q.correct];
            }

            return {
                id: q.id,
                question: q.question,
                options: opts, // Keep options array for compatibility
                optionA: opts[0] || '',
                optionB: opts[1] || '',
                optionC: opts[2] || '',
                optionD: opts[3] || '',
                correctAnswer: correctAns
            };
        });

        res.json({
            quizId: quiz.id,
            title: quiz.title,
            timeLimit: quiz.timeLimit,
            questions: formattedQuestions
        });

    } catch (error) {
        console.error('Error starting quiz:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add MCQ to quiz
// @route   POST /api/quizzes/:id/questions
// @access  Teacher, Admin
const addMcqToQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const quiz = await Quiz.findByPk(id);

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const mcq = await MCQ.create({
            ...req.body,
            quizId: id,
            createdBy: req.user.id
        });

        res.status(201).json(mcq);
    } catch (error) {
        console.error('Error adding MCQ:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createQuiz,
    getQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz,
    getQuizStart,
    addMcqToQuiz
};
