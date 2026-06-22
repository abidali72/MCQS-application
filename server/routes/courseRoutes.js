const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);

// Admin routes
router.post('/', protect, admin, courseController.createCourse);
router.put('/:id', protect, admin, courseController.updateCourse);
router.delete('/:id', protect, admin, courseController.deleteCourse);
router.get('/:id/enrollments', protect, admin, courseController.getEnrolledUsers);

// User routes (authentication required)
router.post('/:id/enroll', protect, courseController.enrollInCourse);
router.post('/:id/purchase', protect, courseController.purchaseCourse);
router.post('/payment/verify', protect, courseController.verifyPayment);
router.get('/my/courses', protect, courseController.getMyCourses);
router.get('/:id/content', protect, courseController.getCourseContent);
router.put('/:id/progress', protect, courseController.updateProgress);

module.exports = router;
