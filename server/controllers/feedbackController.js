const Feedback = require('../models/Feedback');

// @desc    Submit new feedback
// @route   POST /api/feedback
// @access  Public
const createFeedback = async (req, res) => {
    try {
        const { name, email, subject, message, rating } = req.body;

        if (!subject || !message || !rating) {
            res.status(400);
            throw new Error('Please provide subject, message, and rating');
        }

        const feedback = await Feedback.create({
            name,
            email,
            subject,
            message,
            rating
        });

        res.status(201).json(feedback);
    } catch (error) {
        console.error('Error submitting feedback:', error);
        res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
    }
};

// @desc    Get all feedback
// @route   GET /api/admin/feedback
// @access  Private/Admin
const getAllFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findAll({
            order: [['created_at', 'DESC']]
        });
        res.json(feedback);
    } catch (error) {
        console.error('Error fetching feedback:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update feedback status
// @route   PUT /api/admin/feedback/:id/status
// @access  Private/Admin
const updateFeedbackStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const feedback = await Feedback.findByPk(req.params.id);

        if (!feedback) {
            res.status(404);
            throw new Error('Feedback not found');
        }

        feedback.status = status;
        await feedback.save();

        res.json(feedback);
    } catch (error) {
        console.error('Error updating feedback:', error);
        res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
    }
};

// @desc    Delete feedback
// @route   DELETE /api/admin/feedback/:id
// @access  Private/Admin
const deleteFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.findByPk(req.params.id);

        if (!feedback) {
            res.status(404);
            throw new Error('Feedback not found');
        }

        await feedback.destroy();
        res.json({ message: 'Feedback removed' });
    } catch (error) {
        console.error('Error deleting feedback:', error);
        res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
    }
};

module.exports = {
    createFeedback,
    getAllFeedback,
    updateFeedbackStatus,
    deleteFeedback
};
