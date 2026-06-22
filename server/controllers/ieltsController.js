const { IELTSQuestion } = require('../models/associations');
const fs = require('fs');
const path = require('path');

// @desc    Get all IELTS questions
// @route   GET /api/ielts/questions
// @access  Public (or Protected depending on valid usage)
const getQuestions = async (req, res) => {
    try {
        const { type } = req.query;
        const whereClause = type ? { type } : {};

        // Ensure only published questions are shown to users unless admin? 
        // Requirement says "Questions added by Admin must Appear instantly on the User IELTS page"
        // We'll filter by status='published' by default for public API if we separate them, 
        // but for now let's assume this endpoint is for both or we filter based on query.

        const questions = await IELTSQuestion.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(questions);
    } catch (error) {
        console.error('Error fetching IELTS questions:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a new IELTS question
// @route   POST /api/ielts/questions
// @access  Admin
const createQuestion = async (req, res) => {
    try {
        const { title, content, type, sample_answer, difficulty, status } = req.body;
        let audio_url = null;

        if (req.file) {
            audio_url = `/uploads/${req.file.filename}`;
        }

        const question = await IELTSQuestion.create({
            title,
            content,
            type,
            audio_url: audio_url || null,
            sample_answer: sample_answer || null,
            difficulty,
            status: status || 'published'
        });

        res.status(201).json(question);
    } catch (error) {
        console.error('Error creating IELTS question:', error);
        res.status(500).json({ message: error.message, error: error.toString() });
    }
};

// @desc    Update an IELTS question
// @route   PUT /api/ielts/questions/:id
// @access  Admin
const updateQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, type, sample_answer, difficulty, status } = req.body;

        const question = await IELTSQuestion.findByPk(id);

        if (!question) {
            return res.status(404).json({ message: 'Question not found' });
        }

        let audio_url = question.audio_url;
        if (req.file) {
            // Optional: delete old audio file
            if (audio_url) {
                const oldPath = path.join(__dirname, '../../public', audio_url);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            audio_url = `/uploads/${req.file.filename}`;
        }

        question.title = title || question.title;
        question.content = content || question.content;
        question.type = type || question.type;
        question.sample_answer = sample_answer !== undefined ? (sample_answer || null) : question.sample_answer;
        question.difficulty = difficulty || question.difficulty;
        question.status = status || question.status;
        question.audio_url = audio_url;

        await question.save();

        res.status(200).json(question);
    } catch (error) {
        console.error('Error updating IELTS question:', error);
        res.status(500).json({ message: error.message, error: error.toString() });
    }
};

// @desc    Delete an IELTS question
// @route   DELETE /api/ielts/questions/:id
// @access  Admin
const deleteQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const question = await IELTSQuestion.findByPk(id);

        if (!question) {
            return res.status(404).json({ message: 'Question not found' });
        }

        if (question.audio_url) {
            const filePath = path.join(__dirname, '../../public', question.audio_url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }

        await question.destroy();

        res.status(200).json({ message: 'Question deleted' });
    } catch (error) {
        console.error('Error deleting IELTS question:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getQuestions,
    createQuestion,
    updateQuestion,
    deleteQuestion
};
