const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const TeacherProfile = require('../models/TeacherProfile');
const bcrypt = require('bcryptjs');

// @desc    Create a new student (assigned to teacher)
// @route   POST /api/students
// @access  Teacher, Admin
const createStudent = async (req, res) => {
    try {
        const { name, email, password, rollNumber, classSection, teacherId } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            res.status(400);
            throw new Error('User already exists');
        }

        // Create User
        const user = await User.create({
            name,
            email,
            password: password || 'student123', // Default password if not provided
            role: 'student',
        });

        // Create Student Profile
        const studentProfile = await StudentProfile.create({
            userId: user.id,
            teacherId: teacherId || req.user.id, // If admin creates, must provide teacherId. If teacher creates, use their ID.
            rollNumber,
            classSection,
        });

        res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            studentProfile,
        });
    } catch (error) {
        console.error('Error creating student:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get students for a teacher
// @route   GET /api/students/my-students
// @access  Teacher
const getMyStudents = async (req, res) => {
    try {
        const students = await User.findAll({
            where: { role: 'student' },
            include: [{
                model: StudentProfile,
                where: { teacherId: req.user.id }
            }],
            attributes: { exclude: ['password'] },
        });
        res.json(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createStudent,
    getMyStudents,
};
