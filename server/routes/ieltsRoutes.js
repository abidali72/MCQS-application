const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getQuestions, createQuestion, updateQuestion, deleteQuestion } = require('../controllers/ieltsController');
const { protect, admin } = require('../middleware/authMiddleware');

const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for audio uploads
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);
    },
    filename(req, file, cb) {
        cb(null, `ielts-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const checkFileType = (file, cb) => {
    const filetypes = /mp3|wav|ogg|m4a/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb(new Error('Audio files only!'));
    }
};

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

// Middleware wrapper to handle multer errors
const uploadMiddleware = (req, res, next) => {
    const uploadSingle = upload.single('audio');
    uploadSingle(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
};

// Routes
router.get('/questions', getQuestions);
router.post('/questions', protect, admin, uploadMiddleware, createQuestion);
router.put('/questions/:id', protect, admin, uploadMiddleware, updateQuestion);
router.delete('/questions/:id', protect, admin, deleteQuestion);

module.exports = router;
