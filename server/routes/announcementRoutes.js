const express = require('express');
const router = express.Router();
const {
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getAllAnnouncements,
    getActiveAnnouncements
} = require('../controllers/announcementController');

const { protect, admin } = require('../middleware/authMiddleware');

const { upload } = require('../middleware/fileUpload');

// Admin routes FIRST (more specific)
router.route('/admin')
    .get(protect, admin, getAllAnnouncements);

router.route('/:id')
    .put(protect, admin, upload.single('image'), updateAnnouncement)
    .delete(protect, admin, deleteAnnouncement);

// Root route for both public GET and admin POST
router.route('/')
    .get(getActiveAnnouncements)
    .post(protect, admin, upload.single('image'), createAnnouncement);

module.exports = router;
