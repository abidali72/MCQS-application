const Course = require('../models/Course');
const CourseEnrollment = require('../models/CourseEnrollment');
const CoursePayment = require('../models/CoursePayment');
const User = require('../models/User');
const { createPaymentIntent, verifyPaymentIntent } = require('../utils/stripe');

// Helper to safely parse JSON fields
const parseCourseJSON = (course) => {
    const c = course.toJSON ? course.toJSON() : course;

    // Parse whatYouWillLearn
    if (typeof c.whatYouWillLearn === 'string') {
        try {
            c.whatYouWillLearn = JSON.parse(c.whatYouWillLearn);
        } catch (e) {
            c.whatYouWillLearn = [];
        }
    } else if (!Array.isArray(c.whatYouWillLearn)) {
        c.whatYouWillLearn = [];
    }

    // Parse syllabus
    if (typeof c.syllabus === 'string') {
        try {
            c.syllabus = JSON.parse(c.syllabus);
        } catch (e) {
            c.syllabus = [];
        }
    } else if (!Array.isArray(c.syllabus)) {
        c.syllabus = [];
    }

    return c;
};

// Get all courses with optional filters
exports.getAllCourses = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, level, status, search, isFree } = req.query;

        const whereClause = {};

        if (category) whereClause.category = category;
        if (level) whereClause.level = level;
        if (status) whereClause.status = status;
        if (isFree !== undefined) whereClause.isFree = isFree === 'true';

        if (minPrice !== undefined || maxPrice !== undefined) {
            whereClause.price = {};
            if (minPrice !== undefined) whereClause.price.$gte = parseFloat(minPrice);
            if (maxPrice !== undefined) whereClause.price.$lte = parseFloat(maxPrice);
        }

        if (search) {
            whereClause.$or = [
                { title: { $like: `%${search}%` } },
                { description: { $like: `%${search}%` } },
                { instructorName: { $like: `%${search}%` } },
            ];
        }

        const courses = await Course.findAll({
            where: whereClause,
            order: [['createdAt', 'DESC']],
            include: [{
                model: User,
                as: 'creator',
                attributes: ['id', 'name', 'email'],
            }],
        });

        const parsedCourses = courses.map(course => parseCourseJSON(course));
        res.json(parsedCourses);
    } catch (error) {
        console.error('Get courses error:', error);
        res.status(500).json({ message: 'Error fetching courses', error: error.message });
    }
};

// Get single course by ID
exports.getCourseById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;

        const course = await Course.findByPk(id, {
            include: [{
                model: User,
                as: 'creator',
                attributes: ['id', 'name', 'email'],
            }],
        });

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if user is enrolled (if authenticated)
        let enrollment = null;
        if (userId) {
            enrollment = await CourseEnrollment.findOne({
                where: { userId, courseId: id },
            });
        }

        const parsedCourse = parseCourseJSON(course);

        res.json({
            ...parsedCourse,
            isEnrolled: !!enrollment,
            enrollmentStatus: enrollment?.status || null,
            progress: enrollment?.progress || 0,
        });
    } catch (error) {
        console.error('Get course error:', error);
        res.status(500).json({ message: 'Error fetching course', error: error.message });
    }
};

// Create new course (Admin only)
exports.createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            image,
            video,
            price,
            category,
            enrollmentLimit,
            isFree,
            instructorName,
            duration,
            level,
            syllabus,
            requirements,
            whatYouWillLearn,
            status,
        } = req.body;

        const course = await Course.create({
            title,
            description,
            image: image || '',
            video: video || '',
            price: isFree ? 0 : (parseFloat(price) || 0),
            category,
            enrollmentLimit: enrollmentLimit || null,
            isFree: isFree || false,
            instructorName: instructorName || '',
            duration: parseInt(duration) || 0,
            level: level || 'beginner',
            syllabus: syllabus || [],
            requirements: requirements || '',
            whatYouWillLearn: whatYouWillLearn || [],
            status: status || 'active',
            createdBy: req.user.id,
        });

        res.status(201).json(course);
    } catch (error) {
        console.error('Create course error:', error);
        res.status(500).json({ message: 'Error creating course', error: error.message });
    }
};

// Update course (Admin only)
exports.updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // If course is set to free, ensure price is 0
        if (updateData.isFree === true || updateData.isFree === 'true') {
            updateData.price = 0;
            updateData.isFree = true;
        }

        // Sanitize numeric fields
        if (updateData.price !== undefined) updateData.price = parseFloat(updateData.price) || 0;
        if (updateData.duration !== undefined) updateData.duration = parseInt(updateData.duration) || 0;
        if (updateData.enrollmentLimit !== undefined) updateData.enrollmentLimit = updateData.enrollmentLimit ? parseInt(updateData.enrollmentLimit) : null;

        // Ensure JSON fields are handled correctly (sometimes sent as strings from multipart forms)
        if (updateData.syllabus === '') updateData.syllabus = [];
        if (updateData.whatYouWillLearn === '') updateData.whatYouWillLearn = [];

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        await course.update(updateData);

        res.json(course);
    } catch (error) {
        console.error('Update course error:', error);
        res.status(500).json({ message: 'Error updating course', error: error.message });
    }
};

// Delete course (Admin only)
exports.deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Check if there are active enrollments
        const enrollmentCount = await CourseEnrollment.count({
            where: { courseId: id, status: 'active' },
        });

        if (enrollmentCount > 0) {
            return res.status(400).json({
                message: `Cannot delete course with ${enrollmentCount} active enrollments. Archive it instead.`,
            });
        }

        await course.destroy();

        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        console.error('Delete course error:', error);
        res.status(500).json({ message: 'Error deleting course', error: error.message });
    }
};

// Get enrolled users for a course (Admin only)
exports.getEnrolledUsers = async (req, res) => {
    try {
        const { id } = req.params;

        const enrollments = await CourseEnrollment.findAll({
            where: { courseId: id },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'profileImage'],
                },
                {
                    model: CoursePayment,
                    as: 'payment',
                    attributes: ['id', 'amount', 'paymentStatus', 'paidAt'],
                },
            ],
            order: [['enrolledAt', 'DESC']],
        });

        res.json(enrollments);
    } catch (error) {
        console.error('Get enrolled users error:', error);
        res.status(500).json({ message: 'Error fetching enrolled users', error: error.message });
    }
};

// Enroll in free course
exports.enrollInCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        if (!course.isFree && course.price > 0) {
            return res.status(400).json({ message: 'This is a paid course. Please use the purchase endpoint.' });
        }

        // Check enrollment limit
        if (course.enrollmentLimit && course.currentEnrollments >= course.enrollmentLimit) {
            return res.status(400).json({ message: 'Course enrollment limit reached' });
        }

        // Check if already enrolled
        const existing = await CourseEnrollment.findOne({
            where: { userId, courseId: id },
        });

        if (existing) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        // Create enrollment
        const enrollment = await CourseEnrollment.create({
            userId,
            courseId: id,
            status: 'active',
            enrolledAt: new Date(),
        });

        // Increment enrollment count
        await course.increment('currentEnrollments');

        res.status(201).json({
            message: 'Successfully enrolled in course',
            enrollment,
        });
    } catch (error) {
        console.error('Enroll in course error:', error);
        res.status(500).json({ message: 'Error enrolling in course', error: error.message });
    }
};

// Purchase paid course
exports.purchaseCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        if (course.isFree || course.price === 0) {
            return res.status(400).json({ message: 'This is a free course. Use the enroll endpoint.' });
        }

        // Check enrollment limit
        if (course.enrollmentLimit && course.currentEnrollments >= course.enrollmentLimit) {
            return res.status(400).json({ message: 'Course enrollment limit reached' });
        }

        // Check if already enrolled
        const existing = await CourseEnrollment.findOne({
            where: { userId, courseId: id },
        });

        if (existing) {
            return res.status(400).json({ message: 'Already enrolled in this course' });
        }

        // Check if using mock payment (for testing/demo)
        if (req.body.paymentMethod === 'mock') {
            const payment = await CoursePayment.create({
                userId,
                courseId: id,
                amount: course.price,
                currency: 'USD',
                paymentMethod: 'mock',
                paymentStatus: 'completed',
                transactionId: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
                paidAt: new Date(),
            });

            // Create enrollment immediately for mock payment
            await CourseEnrollment.create({
                userId,
                courseId: id,
                status: 'active',
                paymentId: payment.id,
                enrolledAt: new Date(),
            });

            await course.increment('currentEnrollments');

            return res.status(201).json({
                message: 'Course purchased successfully (Mock)',
                paymentId: payment.id,
                amount: course.price,
                isMock: true
            });
        }

        // Create payment intent with Stripe
        const paymentIntent = await createPaymentIntent(
            course.price,
            'usd',
            {
                courseId: course.id,
                userId: userId,
                courseName: course.title,
            }
        );

        // Create pending payment record
        const payment = await CoursePayment.create({
            userId,
            courseId: id,
            amount: course.price,
            currency: 'USD',
            paymentMethod: 'stripe',
            paymentStatus: 'pending',
            paymentIntentId: paymentIntent.id,
            paymentData: { clientSecret: paymentIntent.client_secret },
        });

        res.status(201).json({
            clientSecret: paymentIntent.client_secret,
            paymentId: payment.id,
            amount: course.price,
        });
    } catch (error) {
        console.error('Purchase course error:', error);
        res.status(500).json({ message: 'Error processing purchase', error: error.message });
    }
};

// Verify payment and create enrollment
exports.verifyPayment = async (req, res) => {
    try {
        const { paymentIntentId, paymentId } = req.body;
        const userId = req.user.id;

        // Verify payment with Stripe
        const paymentIntent = await verifyPaymentIntent(paymentIntentId);

        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({
                message: 'Payment not completed',
                status: paymentIntent.status,
            });
        }

        // Get payment record
        const payment = await CoursePayment.findByPk(paymentId);

        if (!payment || payment.userId !== userId) {
            return res.status(404).json({ message: 'Payment record not found' });
        }

        if (payment.paymentStatus === 'completed') {
            return res.status(400).json({ message: 'Payment already processed' });
        }

        // Update payment status
        await payment.update({
            paymentStatus: 'completed',
            transactionId: paymentIntent.id,
            paidAt: new Date(),
        });

        // Create enrollment
        const enrollment = await CourseEnrollment.create({
            userId,
            courseId: payment.courseId,
            status: 'active',
            paymentId: payment.id,
            enrolledAt: new Date(),
        });

        // Increment enrollment count
        const course = await Course.findByPk(payment.courseId);
        await course.increment('currentEnrollments');

        res.json({
            message: 'Payment verified and enrollment created',
            enrollment,
        });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: 'Error verifying payment', error: error.message });
    }
};

// Get user's enrolled courses
exports.getMyCourses = async (req, res) => {
    try {
        const userId = req.user.id;

        const enrollments = await CourseEnrollment.findAll({
            where: { userId },
            include: [{
                model: Course,
                as: 'course',
            }],
            order: [['lastAccessedAt', 'DESC'], ['enrolledAt', 'DESC']],
        });

        res.json(enrollments);
    } catch (error) {
        console.error('Get my courses error:', error);
        res.status(500).json({ message: 'Error fetching enrolled courses', error: error.message });
    }
};

// Get course content (enrollment required)
exports.getCourseContent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Check enrollment
        const enrollment = await CourseEnrollment.findOne({
            where: { userId, courseId: id, status: 'active' },
        });

        if (!enrollment && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You must be enrolled to access this content' });
        }

        const course = await Course.findByPk(id);

        if (!course) {
            return res.status(404).json({ message: 'Course not found' });
        }

        // Update last accessed time
        if (enrollment) {
            await enrollment.update({ lastAccessedAt: new Date() });
        }

        res.json({
            course,
            enrollment,
        });
    } catch (error) {
        console.error('Get course content error:', error);
        res.status(500).json({ message: 'Error fetching course content', error: error.message });
    }
};

// Update course progress
exports.updateProgress = async (req, res) => {
    try {
        const { id } = req.params;
        const { progress } = req.body;
        const userId = req.user.id;

        const enrollment = await CourseEnrollment.findOne({
            where: { userId, courseId: id },
        });

        if (!enrollment) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        await enrollment.update({
            progress: Math.min(100, Math.max(0, parseInt(progress))),
            status: progress >= 100 ? 'completed' : 'active',
        });

        res.json(enrollment);
    } catch (error) {
        console.error('Update progress error:', error);
        res.status(500).json({ message: 'Error updating progress', error: error.message });
    }
};
