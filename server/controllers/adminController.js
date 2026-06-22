const Category = require('../models/Category');
const MCQ = require('../models/MCQ');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');
const Class = require('../models/Class');

// @desc    Get all classes
// @route   GET /api/admin/classes
// @access  Private/Admin
const getClasses = async (req, res) => {
    try {
        const classes = await Class.findAll({
            attributes: ['id', 'name', 'code']
        });
        res.json(classes);
    } catch (error) {
        res.status(500);
        throw new Error('Error fetching classes: ' + error.message);
    }
};

// @desc    Create a category
// @route   POST /api/admin/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
    const { name, description } = req.body;

    const categoryExists = await Category.findOne({ where: { name } });

    if (categoryExists) {
        res.status(400);
        throw new Error('Category already exists');
    }

    const category = await Category.create({
        name,
        description,
    });

    res.status(201).json(category);
};

// @desc    Add a new MCQ
// @route   POST /api/admin/mcqs
// @access  Private/Admin
const addMCQ = async (req, res) => {
    const {
        question,
        chapter,
        options,
        correctAnswers,
        explanation,
        image,
        category,
        difficulty,
        examType,
        tags,
        timer,
        quizId // Optional: if adding directly to a quiz
    } = req.body;

    try {
        const mcq = await MCQ.create({
            question,
            chapter,
            options,
            correctAnswers,
            explanation,
            image,
            categoryId: category,
            difficulty,
            examType,
            tags,
            timer,
            createdBy: req.user.id,
        });

        // If quizId is provided, add this MCQ to the quiz
        if (quizId) {
            const quiz = await Quiz.findByPk(quizId);
            if (quiz) {
                let currentQuestions = quiz.questions || [];
                // Ensure it's an array
                if (typeof currentQuestions === 'string') {
                    try {
                        currentQuestions = JSON.parse(currentQuestions);
                    } catch (e) {
                        currentQuestions = [];
                    }
                }
                if (!Array.isArray(currentQuestions)) currentQuestions = [];

                currentQuestions.push(mcq.id);
                quiz.questions = currentQuestions;
                await quiz.save();
            }
        }

        res.status(201).json(mcq);
    } catch (error) {
        res.status(400);
        throw new Error('Invalid MCQ data: ' + error.message);
    }
};

// @desc    Update an MCQ
// @route   PUT /api/admin/mcqs/:id
// @access  Private/Admin
const updateMCQ = async (req, res) => {
    const mcq = await MCQ.findByPk(req.params.id);

    if (mcq) {
        mcq.question = req.body.question || mcq.question;
        mcq.chapter = req.body.chapter || mcq.chapter;
        mcq.options = req.body.options || mcq.options;
        mcq.correctAnswers = req.body.correctAnswers || mcq.correctAnswers;
        mcq.explanation = req.body.explanation || mcq.explanation;
        mcq.image = req.body.image || mcq.image;
        mcq.categoryId = req.body.category || mcq.categoryId;
        mcq.difficulty = req.body.difficulty || mcq.difficulty;
        mcq.tags = req.body.tags || mcq.tags;
        mcq.timer = req.body.timer || mcq.timer;

        const updatedMCQ = await mcq.save();
        res.json(updatedMCQ);
    } else {
        res.status(404);
        throw new Error('MCQ not found');
    }
};

// @desc    Delete an MCQ
// @route   DELETE /api/admin/mcqs/:id
// @access  Private/Admin
const deleteMCQ = async (req, res) => {
    const mcq = await MCQ.findByPk(req.params.id);

    if (mcq) {
        // Also remove from any quizzes that contain this MCQ
        // This is a bit expensive if we have many quizzes, but necessary for consistency
        // A better approach would be a many-to-many relationship table
        const quizzes = await Quiz.findAll();
        for (const quiz of quizzes) {
            let questions = quiz.questions || [];
            if (typeof questions === 'string') {
                try {
                    questions = JSON.parse(questions);
                } catch (e) {
                    questions = [];
                }
            }
            if (Array.isArray(questions) && questions.includes(mcq.id)) {
                quiz.questions = questions.filter(id => id !== mcq.id);
                await quiz.save();
            }
        }

        await mcq.destroy();
        res.json({ message: 'MCQ removed' });
    } else {
        res.status(404);
        throw new Error('MCQ not found');
    }
};

// @desc    Create a quiz
// @route   POST /api/admin/quizzes
// @access  Private/Admin
const createQuiz = async (req, res) => {
    const {
        title,
        description,
        thumbnailUrl,
        category,
        difficulty,
        numberQuestions,
        timeLimit,
        questions, // Array of question objects
        shuffleQuestions,
        shuffleOptions,
        status,
        visibility
    } = req.body;

    if (category) {
        const categoryExists = await Category.findByPk(category);
        if (!categoryExists) {
            res.status(400);
            throw new Error('Invalid category selected. Please choose a valid category.');
        }
    }

    const quiz = await Quiz.create({
        title,
        description,
        thumbnailUrl,
        categoryId: category,
        difficulty,
        numberQuestions: questions ? questions.length : numberQuestions,
        timeLimit,
        questions: [], // Will populate with IDs
        shuffleQuestions,
        shuffleOptions,
        status,
        visibility,
        createdBy: req.user.id,
    });

    if (questions && Array.isArray(questions)) {
        const mcqIds = [];
        for (const q of questions) {
            // Create MCQ for each question
            const mcq = await MCQ.create({
                question: q.question || q.text,
                options: q.options,
                correctAnswers: q.correctAnswers || [q.options[q.correct] || ''],
                explanation: q.explanation || '',
                image: q.image || null,
                categoryId: category, // Inherit quiz category
                difficulty: difficulty, // Inherit quiz difficulty
                createdBy: req.user.id,
                quizId: quiz.id, // Explicit link
                chapter: 'General' // Default chapter
            });
            mcqIds.push(mcq.id);
        }
        // Update quiz with list of IDs for backup/legacy
        quiz.questions = mcqIds;
        await quiz.save();
    }

    res.status(201).json(quiz);
};

// @desc    Get all quizzes (Admin)
// @route   GET /api/admin/quizzes
// @access  Private/Admin
const getQuizzes = async (req, res) => {
    const quizzes = await Quiz.findAll({
        include: [Category, { model: User, attributes: ['name', 'id'] }],
        order: [['createdAt', 'DESC']]
    });
    res.json(quizzes);
};

// @desc    Get single quiz (Admin) - Helper for Edit
const getQuizById = async (req, res) => {
    const quiz = await Quiz.findByPk(req.params.id, {
        include: [Category, { model: User, attributes: ['name', 'id'] }],
    });

    if (quiz) {
        // Fetch full questions
        const questions = await MCQ.findAll({ where: { quizId: quiz.id } });
        const quizData = quiz.toJSON();
        quizData.questions = questions; // Attach full objects
        res.json(quizData);
    } else {
        res.status(404);
        throw new Error('Quiz not found');
    }
};

// @desc    Update a quiz
// @route   PUT /api/admin/quizzes/:id
// @access  Private/Admin
const updateQuiz = async (req, res) => {
    const quiz = await Quiz.findByPk(req.params.id);

    if (quiz) {
        quiz.title = req.body.title || quiz.title;
        quiz.description = req.body.description || quiz.description;
        quiz.thumbnailUrl = req.body.thumbnailUrl || quiz.thumbnailUrl;

        if (req.body.category) {
            const categoryExists = await Category.findByPk(req.body.category);
            if (!categoryExists) {
                res.status(400);
                throw new Error('Invalid category selected. Please choose a valid category.');
            }
            quiz.categoryId = req.body.category;
        }

        quiz.difficulty = req.body.difficulty || quiz.difficulty;
        quiz.timeLimit = req.body.timeLimit || quiz.timeLimit;
        quiz.shuffleQuestions = req.body.shuffleQuestions !== undefined ? req.body.shuffleQuestions : quiz.shuffleQuestions;
        quiz.shuffleOptions = req.body.shuffleOptions !== undefined ? req.body.shuffleOptions : quiz.shuffleOptions;
        quiz.status = req.body.status || quiz.status;
        quiz.visibility = req.body.visibility !== undefined ? req.body.visibility : quiz.visibility;

        // Handle Questions Update
        if (req.body.questions && Array.isArray(req.body.questions)) {
            // Strategy: Delete old MCQs tied to this quiz (simple replacement)
            // or keep them if we want to preserve stats (but questions might change).
            // For "Edit Quiz" flow, replacement is usually expected if IDs aren't tracked carefully.
            // We will Wipe and Re-create to ensure 1-1 sync with Editor state.
            await MCQ.destroy({ where: { quizId: quiz.id } });

            const mcqIds = [];
            for (const q of req.body.questions) {
                const mcq = await MCQ.create({
                    question: q.question || q.text,
                    options: q.options,
                    correctAnswers: q.correctAnswers || [q.options[q.correct] || ''],
                    explanation: q.explanation || '',
                    image: q.image || null,
                    categoryId: quiz.categoryId,
                    difficulty: quiz.difficulty,
                    createdBy: req.user.id,
                    quizId: quiz.id,
                    chapter: 'General'
                });
                mcqIds.push(mcq.id);
            }
            quiz.questions = mcqIds;
            quiz.numberQuestions = mcqIds.length;
        }

        const updatedQuiz = await quiz.save();
        res.json(updatedQuiz);
    } else {
        res.status(404);
        throw new Error('Quiz not found');
    }
};

// @desc    Delete a quiz
// @route   DELETE /api/admin/quizzes/:id
// @access  Private/Admin
const deleteQuiz = async (req, res) => {
    const quiz = await Quiz.findByPk(req.params.id);

    if (quiz) {
        // Explicitly delete attempts first to ensure no foreign key issues
        await QuizAttempt.destroy({ where: { quizId: quiz.id } });

        await quiz.destroy();
        res.json({ message: 'Quiz removed successfully' });
    } else {
        res.status(404);
        throw new Error('Quiz not found');
    }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
    const totalUsers = await User.count({ where: { role: 'user' } });
    const totalQuizzes = await Quiz.count();
    const totalMCQs = await MCQ.count();
    const totalAttempts = await QuizAttempt.count();

    res.json({
        totalUsers,
        totalQuizzes,
        totalMCQs,
        totalAttempts,
    });
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    const users = await User.findAll({
        attributes: { exclude: ['password'] },
    });
    res.json(users);
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    const user = await User.findByPk(req.params.id);

    if (user) {
        await user.destroy();
        res.json({ message: 'User removed' });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
};

// @desc    Get MCQs by subject
// @route   GET /api/admin/subject-mcqs
// @access  Private/Admin
const getSubjectMCQs = async (req, res) => {
    const { subject, status } = req.query;
    try {
        const where = {};
        if (subject) {
            where.subject = subject;
        }
        if (status) {
            where.status = status;
        }

        const mcqs = await MCQ.findAll({
            where,
            order: [['createdAt', 'DESC']],
            include: [{ model: User, attributes: ['name'] }]
        });
        res.json(mcqs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject MCQs: ' + error.message });
    }
};

// @desc    Bulk upload MCQs for a specific subject
// @route   POST /api/admin/subject-mcqs/bulk
// @access  Private/Admin
const bulkUploadSubjectMCQs = async (req, res) => {
    const { subject, parentCategory, questions } = req.body;

    if (!subject || !questions || !Array.isArray(questions)) {
        return res.status(400).json({ message: 'Subject and questions array are required' });
    }

    try {
        const createdMcqs = await Promise.all(questions.map(q =>
            MCQ.create({
                question: q.question,
                options: q.options,
                correctAnswers: q.correctAnswers || [q.correctOption],
                explanation: q.explanation || '',
                subject,
                parentCategory,
                status: 'Approved', // Bulk uploaded by admin are auto-approved
                createdBy: req.user.id,
                difficulty: q.difficulty || 'medium',
                chapter: q.chapter || 'General'
            })
        ));

        res.status(201).json({
            message: `Successfully uploaded ${createdMcqs.length} MCQs`,
            count: createdMcqs.length
        });
    } catch (error) {
        res.status(400).json({ message: 'Error in bulk upload: ' + error.message });
    }
};

// @desc    Update MCQ status (Approve/Reject)
// @route   PATCH /api/admin/subject-mcqs/:id/status
// @access  Private/Admin
const updateMCQStatus = async (req, res) => {
    const { status, rejectionReason } = req.body;
    try {
        const mcq = await MCQ.findByPk(req.params.id);
        if (!mcq) {
            return res.status(404).json({ message: 'MCQ not found' });
        }

        mcq.status = status;
        if (status === 'Rejected') {
            mcq.rejectionReason = rejectionReason;
        } else {
            mcq.rejectionReason = null;
        }
        await mcq.save();
        res.json(mcq);
    } catch (error) {
        res.status(400).json({ message: 'Error updating status: ' + error.message });
    }
};

module.exports = {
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
};
