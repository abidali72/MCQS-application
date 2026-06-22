const express = require('express');
const router = express.Router();
const {
    createFeedback,
    getAllFeedback,
    updateFeedbackStatus,
    deleteFeedback
} = require('../controllers/feedbackController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public route
router.post('/', createFeedback);

// Admin routes
router.get('/', protect, admin, getAllFeedback);
router.put('/:id/status', protect, admin, updateFeedbackStatus);
router.delete('/:id', protect, admin, deleteFeedback);

module.exports = router;
