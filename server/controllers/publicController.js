const MCQ = require('../models/MCQ');
const Quiz = require('../models/Quiz');
const Category = require('../models/Category');
const User = require('../models/User');
const { Op } = require('sequelize');

// @desc    Search and filter MCQs
// @route   GET /api/public/mcqs/search
// @access  Public
const searchMCQs = async (req, res) => {
    const { keyword, category, difficulty, tags } = req.query;

    let where = {};

    if (keyword) {
        where.question = { [Op.like]: `%${keyword}%` };
    }

    if (category) {
        where.categoryId = category;
    }

    if (difficulty) {
        where.difficulty = difficulty;
    }

    // Tags search in JSON array - this might be tricky in MySQL depending on version
    // For simple string match in JSON string:
    if (tags) {
        // This is a basic implementation. For robust JSON array search, use JSON functions
        // where.tags = { [Op.like]: `%${tags}%` }; 
    }

    const mcqs = await MCQ.findAll({
        where,
        include: [Category]
    });
    res.json(mcqs);
};

// @desc    Get quizzes with filters
// @route   GET /api/public/quizzes
// @access  Public
const getQuizzes = async (req, res) => {
    const { category, difficulty } = req.query;

    let where = {};

    if (category) {
        where.categoryId = category;
    }

    if (difficulty) {
        where.difficulty = difficulty;
    }

    const quizzes = await Quiz.findAll({
        where,
        include: [
            Category,
            { model: User, attributes: ['name', 'id'] } // Include author info
        ],
        order: [['createdAt', 'DESC']]
    });
    res.json(quizzes);
};

// @desc    Get all categories
// @route   GET /api/public/categories
// @access  Public
const getCategories = async (req, res) => {
    const categories = await Category.findAll({
        order: [['name', 'ASC']]
    });
    res.json(categories);
};

// @desc    Get MCQs by subject name (User facing)
// @route   GET /api/public/subject-mcqs/:subject
// @access  Public
const getSubjectMCQs = async (req, res) => {
    const { subject } = req.params;
    try {
        const mcqs = await MCQ.findAll({
            where: {
                subject: subject,
                status: 'Approved' // Only show approved MCQs to users
            },
            order: [['createdAt', 'DESC']],
            include: [{ model: User, attributes: ['name'] }]
        });
        res.json(mcqs);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject MCQs: ' + error.message });
    }
};

module.exports = {
    searchMCQs,
    getQuizzes,
    getCategories,
    getSubjectMCQs
};
