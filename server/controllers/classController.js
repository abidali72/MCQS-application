const Class = require('../models/Class');
const ClassEnrollment = require('../models/ClassEnrollment');
const User = require('../models/User');

exports.joinClass = async (req, res) => {
    try {
        const { code } = req.body;
        const userId = req.user.id; // Assuming auth middleware adds user to req

        if (!code) {
            return res.status(400).json({ message: 'Class code is required' });
        }

        // Find the class by code
        const classToJoin = await Class.findOne({ where: { code } });

        if (!classToJoin) {
            return res.status(404).json({ message: 'Invalid class code' });
        }

        // Check if user is already enrolled
        const existingEnrollment = await ClassEnrollment.findOne({
            where: {
                userId,
                classId: classToJoin.id,
            },
        });

        if (existingEnrollment) {
            return res.status(400).json({ message: 'You are already enrolled in this class' });
        }

        // Create enrollment
        await ClassEnrollment.create({
            userId,
            classId: classToJoin.id,
        });

        res.status(200).json({
            message: 'Successfully joined the class',
            class: classToJoin,
        });
    } catch (error) {
        console.error('Error joining class:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMyClasses = async (req, res) => {
    try {
        const userId = req.user.id;

        const enrollments = await ClassEnrollment.findAll({
            where: { userId },
            include: [{ model: Class }]
        });

        const classes = enrollments.map(enrollment => enrollment.Class);

        res.json(classes);
    } catch (error) {
        console.error('Error fetching my classes:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
