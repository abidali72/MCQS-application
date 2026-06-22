const User = require('../models/User');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const MCQ = require('../models/MCQ');
const Category = require('../models/Category');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

// @desc    Get user profile
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res) => {
    const user = await User.findByPk(req.user.id);

    if (user) {
        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage,
            coverPhoto: user.coverPhoto,
            bio: user.bio,
            username: user.username,
            socialLinks: user.socialLinks,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
};

// @desc    Update user profile
// @route   PUT /api/user/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    const user = await User.findByPk(req.user.id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.profileImage = req.body.profileImage || user.profileImage;
        user.coverPhoto = req.body.coverPhoto || user.coverPhoto;
        user.bio = req.body.bio || user.bio;
        user.username = req.body.username || user.username;
        user.socialLinks = req.body.socialLinks || user.socialLinks;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            token: req.headers.authorization.split(' ')[1],
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
};

// @desc    Start a quiz (Get quiz details and questions)
// @route   GET /api/user/quiz/start/:quizId
// @access  Private
const startQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findByPk(req.params.quizId);

        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }

        let questions = [];

        // 1. Try to find questions directly associated with this quiz via foreign key (Best Practice)
        // This expects MCQs to have 'quizId' column
        const linkedMcqs = await MCQ.findAll({
            where: { quizId: quiz.id },
            attributes: ['id', 'question', 'options', 'correctAnswers']
        });

        if (linkedMcqs.length > 0) {
            questions = linkedMcqs;
        }
        // 2. If no direct link, check if quiz has specific question IDs stored in 'questions' column
        else if (quiz.questions) {
            let questionIds = quiz.questions;

            // Handle if stored as JSON string
            if (typeof questionIds === 'string') {
                try {
                    questionIds = JSON.parse(questionIds);
                } catch (e) {
                    console.error('Error parsing quiz questions JSON:', e);
                    questionIds = [];
                }
            }

            if (Array.isArray(questionIds) && questionIds.length > 0) {
                // If IDs are objects (e.g. from NoSQL migration), extract ID
                const ids = questionIds.map(q => (typeof q === 'object' ? q.id : q));

                questions = await MCQ.findAll({
                    where: { id: ids },
                    attributes: ['id', 'question', 'options', 'correctAnswers']
                });
            }
        }

        // 3. Fallback: If still no questions, try fetching from the Category
        if (questions.length === 0 && quiz.categoryId) {
            console.log(`No direct questions found for Quiz ${quiz.id}. Falling back to Category ${quiz.categoryId}`);
            questions = await MCQ.findAll({
                where: { categoryId: quiz.categoryId },
                limit: quiz.numberQuestions || 10,
                order: sequelize.random(),
                attributes: ['id', 'question', 'options', 'correctAnswers']
            });
        }

        // 4. Shuffle if enabled
        if (quiz.shuffleQuestions) {
            questions = questions.sort(() => Math.random() - 0.5);
        }

        // Data Normalization helper
        const safeParseJSON = (data, fallback = []) => {
            if (Array.isArray(data)) return data;
            if (typeof data === 'string') {
                try { return JSON.parse(data); } catch (e) { return fallback; }
            }
            return fallback;
        };

        // Normalize questions for frontend
        const normalizedQuestions = questions.map(q => {
            const qObj = q.toJSON ? q.toJSON() : q; // Handle Sequelize instance

            // Ensure options and answers are arrays
            let options = safeParseJSON(qObj.options);
            let correctAnswers = safeParseJSON(qObj.correctAnswers);

            // Shuffle options if enabled
            if (quiz.shuffleOptions && options.length > 0) {
                options = options.sort(() => Math.random() - 0.5);
            }

            return {
                ...qObj,
                options,
                correctAnswers
            };
        });

        res.json({
            quiz: {
                id: quiz.id,
                title: quiz.title,
                timeLimit: quiz.timeLimit,
                description: quiz.description,
                difficulty: quiz.difficulty
            },
            questions: normalizedQuestions
        });

    } catch (error) {
        console.error('Error in startQuiz:', error);
        res.status(500).json({ message: 'Server error starting quiz', error: error.message });
    }
};

// @desc    Generate a practice quiz
// @route   POST /api/user/quiz/generate
// @access  Private
const generateQuiz = async (req, res) => {
    const { subject, chapter, count = 10 } = req.body;

    const whereClause = {};

    // Filter by Chapter if provided
    if (chapter) {
        whereClause.chapter = chapter;
    }

    // Filter by Subject (Exam Type or Category)
    if (subject) {
        const lowerSubject = subject.toLowerCase();

        // Check if it's a known exam type
        if (['mdcat', 'ecat', 'late', 'general'].includes(lowerSubject)) {
            whereClause.examType = lowerSubject;
        } else {
            // Otherwise, try to find a category with this name
            const category = await Category.findOne({
                where: {
                    name: { [Op.like]: subject } // Case-insensitive-ish match depending on DB collation, or exact match
                }
            });

            if (category) {
                whereClause.categoryId = category.id;
            } else {
                // If subject provided but not found as examType or Category, 
                // we might want to return empty or ignore. 
                // For now, let's try to match examType as fallback or just log it.
                console.log(`Subject '${subject}' not found as ExamType or Category.`);
                // Optional: return empty if strict filtering is desired
                // return res.json([]); 
            }
        }
    }

    try {
        const questions = await MCQ.findAll({
            where: whereClause,
            order: sequelize.random(), // Randomize
            limit: parseInt(count),
            attributes: { exclude: ['correctAnswers', 'explanation'] }
        });

        res.json(questions);
    } catch (error) {
        console.error('Error generating quiz:', error);
        res.status(500).json({ message: 'Server error generating quiz' });
    }
};

// @desc    Submit a quiz
// @route   POST /api/user/quiz/submit/:quizId
// @access  Private
const submitQuiz = async (req, res) => {
    const { userAnswers, timeTaken, subject, chapter } = req.body;
    const quizId = req.params.quizId !== 'practice' ? req.params.quizId : null;

    let quiz = null;
    let questions = [];

    if (quizId) {
        quiz = await Quiz.findByPk(quizId);
        if (!quiz) {
            res.status(404);
            throw new Error('Quiz not found');
        }

        // Check if questions are embedded or referenced
        const storedQuestions = quiz.questions || [];
        if (Array.isArray(storedQuestions) && storedQuestions.length > 0 && typeof storedQuestions[0] === 'object') {
            // Embedded questions
            questions = storedQuestions;
        } else {
            // Referenced questions (IDs)
            questions = await MCQ.findAll({
                where: {
                    id: storedQuestions
                }
            });
        }
    } else {
        // Practice quiz - fetch questions by IDs in userAnswers
        const questionIds = userAnswers.map(a => a.questionId);
        questions = await MCQ.findAll({
            where: {
                id: questionIds
            }
        });
    }

    let score = 0;
    let correctCount = 0;
    let wrongCount = 0;
    const processedAnswers = [];

    // Calculate score
    for (const answer of userAnswers) {
        const question = questions.find(
            (q) => q.id.toString() === answer.questionId.toString()
        );

        if (question) {
            // Check if selected options match correct answers
            const isCorrect =
                question.correctAnswers.length === answer.selectedOptions.length &&
                question.correctAnswers.every((val) =>
                    answer.selectedOptions.includes(val)
                );

            if (isCorrect) {
                score += 1; // Or whatever points per question
                correctCount++;
            } else {
                wrongCount++;
            }

            processedAnswers.push({
                questionId: question.id,
                selectedOptions: answer.selectedOptions,
                isCorrect,
            });
        }
    }

    const attempt = await QuizAttempt.create({
        userId: req.user.id,
        quizId: quizId,
        subject: subject || (quiz ? quiz.title : 'General'), // Fallback
        chapter: chapter || 'Mixed',
        answers: processedAnswers,
        score,
        totalQuestions: questions.length,
        correctCount,
        wrongCount,
        timeTaken: timeTaken || 0,
    });

    res.status(201).json(attempt);
};

// @desc    Get user quiz history
// @route   GET /api/user/history
// @access  Private
const getHistory = async (req, res) => {
    try {
        // Fetch public quiz attempts
        const publicHistory = await QuizAttempt.findAll({
            where: { userId: req.user.id },
            include: [{ model: Quiz, include: [Category] }],
            order: [['completedAt', 'DESC']],
        });

        // Fetch private quiz results (TeacherResult)
        // Note: studentId is stored as string in TeacherResult
        const TeacherResult = require('../models/TeacherResult');
        const TeacherTest = require('../models/TeacherTest');

        const privateHistory = await TeacherResult.findAll({
            where: { studentId: req.user.id.toString() },
            include: [{
                model: TeacherTest,
                attributes: ['title', 'subject', 'totalMarks', 'testDate']
            }],
            order: [['createdAt', 'DESC']],
        });

        // Normalize and merge results
        const normalizedPublic = publicHistory.map(attempt => ({
            id: attempt.id,
            type: 'public',
            quizId: attempt.quizId,
            subject: attempt.subject,
            chapter: attempt.chapter,
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            correctCount: attempt.correctCount,
            wrongCount: attempt.wrongCount,
            timeTaken: attempt.timeTaken,
            createdAt: attempt.completedAt,
            title: attempt.Quiz?.title || attempt.subject
        }));

        const normalizedPrivate = privateHistory.map(result => ({
            id: result.id,
            type: 'private',
            quizId: result.testId,
            subject: result.TeacherTest?.subject || 'Private Quiz',
            chapter: 'Classroom',
            score: result.obtainedMarks,
            totalQuestions: result.totalMarks, // Assuming 1 mark per question roughly, or just show marks
            correctCount: result.obtainedMarks, // Approximation if marks = 1
            wrongCount: result.totalMarks - result.obtainedMarks,
            timeTaken: 0, // Not tracked for private quizzes yet
            createdAt: result.createdAt,
            title: result.TeacherTest?.title || 'Private Quiz'
        }));

        const combinedHistory = [...normalizedPublic, ...normalizedPrivate].sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        res.json(combinedHistory);
    } catch (error) {
        console.error('Error in getHistory:', error);
        res.status(500).json({ message: 'Error fetching history', error: error.message });
    }
};

// @desc    Get specific attempt details
// @route   GET /api/user/history/:attemptId
// @access  Private
const getAttemptDetails = async (req, res) => {
    const attempt = await QuizAttempt.findByPk(req.params.attemptId, {
        include: [Quiz]
    });

    if (attempt && attempt.userId === req.user.id) {
        res.json(attempt);
    } else {
        res.status(404);
        throw new Error('Attempt not found or not authorized');
    }
};

module.exports = {
    getUserProfile,
    updateUserProfile,
    startQuiz,
    generateQuiz,
    submitQuiz,
    getHistory,
    getAttemptDetails,
};
