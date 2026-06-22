const MCQ = require('../models/MCQ');
const User = require('../models/User');

// @desc    Submit a new MCQ
// @route   POST /api/submissions
// @access  Private
const submitMCQ = async (req, res) => {
    try {
        const {
            question,
            options,
            correctAnswers,
            explanation,
            subject,
            examType,
            difficulty,
            chapter
        } = req.body;

        if (!question || !options || !correctAnswers) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const mcq = await MCQ.create({
            question,
            options,
            correctAnswers,
            explanation,
            subject,
            examType,
            difficulty: difficulty || 'medium',
            chapter: chapter || 'General',
            status: 'Pending',
            createdBy: req.user.id
        });

        res.status(201).json(mcq);
    } catch (error) {
        console.error('Error submitting MCQ:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current user's submissions
// @route   GET /api/submissions/my
// @access  Private
const getMySubmissions = async (req, res) => {
    try {
        const submissions = await MCQ.findAll({
            where: { createdBy: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        res.json(submissions);
    } catch (error) {
        console.error('Error fetching submissions:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a pending submission
// @route   PUT /api/submissions/:id
// @access  Private (Owner)
const updateSubmission = async (req, res) => {
    try {
        const mcq = await MCQ.findByPk(req.params.id);

        if (!mcq) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        if (mcq.createdBy !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (mcq.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending submissions can be edited' });
        }

        const updatedMCQ = await mcq.update(req.body);
        res.json(updatedMCQ);
    } catch (error) {
        console.error('Error updating submission:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a pending submission
// @route   DELETE /api/submissions/:id
// @access  Private (Owner)
const deleteSubmission = async (req, res) => {
    try {
        const mcq = await MCQ.findByPk(req.params.id);

        if (!mcq) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        if (mcq.createdBy !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (mcq.status !== 'Pending') {
            return res.status(400).json({ message: 'Only pending submissions can be deleted' });
        }

        await mcq.destroy();
        res.json({ message: 'Submission deleted' });
    } catch (error) {
        console.error('Error deleting submission:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitMCQ,
    getMySubmissions,
    updateSubmission,
    deleteSubmission
};
