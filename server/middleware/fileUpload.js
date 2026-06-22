const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../../public/uploads/courses');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Use the same upload directory for now
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        // Add prefix based on route if possible, or just default to course-
        const prefix = req.baseUrl && req.baseUrl.includes('announcement') ? 'announcement-' : 'course-';
        cb(null, prefix + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for images and videos
const fileFilter = (req, file, cb) => {
    const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
    const allowedVideoTypes = /mp4|avi|mov|wmv|flv|mkv/;

    const extname = path.extname(file.originalname).toLowerCase();
    const mimetype = file.mimetype;

    if (file.fieldname === 'image') {
        if (allowedImageTypes.test(extname) && mimetype.startsWith('image/')) {
            return cb(null, true);
        } else {
            return cb(new Error('Only image files are allowed for course images'), false);
        }
    }

    if (file.fieldname === 'video') {
        if (allowedVideoTypes.test(extname) && mimetype.startsWith('video/')) {
            return cb(null, true);
        } else {
            return cb(new Error('Only video files are allowed for course videos'), false);
        }
    }

    // Allow image uploads for announcements which also use 'image' fieldname
    if (allowedImageTypes.test(extname) && mimetype.startsWith('image/')) {
        return cb(null, true);
    }

    cb(new Error('Unexpected field or file type'), false);
};

// Create multer upload instance
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024, // 100MB max file size
    }
});

// Middleware for handling course media uploads
const uploadCourseMedia = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 }
]);

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'File size too large. Maximum 100MB allowed.' });
        }
        return res.status(400).json({ message: err.message });
    } else if (err) {
        return res.status(400).json({ message: err.message });
    }
    next();
};

module.exports = {
    upload,
    uploadCourseMedia,
    handleUploadError,
};
