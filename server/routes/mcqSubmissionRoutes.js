const express = require('express');
const router = express.Router();
const {
    submitMCQ,
    getMySubmissions,
    updateSubmission,
    deleteSubmission
} = require('../controllers/mcqSubmissionController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, submitMCQ)
    .get(protect, getMySubmissions);

router.route('/:id')
    .put(protect, updateSubmission)
    .delete(protect, deleteSubmission);

module.exports = router;
