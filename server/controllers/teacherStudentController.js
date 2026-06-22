const TeacherStudent = require('../models/TeacherStudent');
const Teacher = require('../models/Teacher');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Get all students for a teacher
// @route   GET /api/teachers/students
// @access  Private/Teacher
const getStudents = async (req, res) => {
    try {
        const students = await TeacherStudent.findAll({
            where: { teacherId: req.teacher.id },
            attributes: { exclude: ['password'] },
            order: [['className', 'ASC'], ['name', 'ASC']]
        });
        res.json(students);
    } catch (error) {
        console.error('Error in getStudents:', error);
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

// @desc    Create a student
// @route   POST /api/teachers/students
// @access  Private/Teacher
const createStudent = async (req, res) => {
    try {
        const { name, email, password, rollNumber, className } = req.body;

        // Check if student with email already exists
        const studentExists = await TeacherStudent.findOne({ where: { email } });

        if (studentExists) {
            return res.status(400).json({ message: 'Student with this email already exists' });
        }

        // Create student belonging to this teacher
        const student = await TeacherStudent.create({
            name,
            email,
            password,
            rollNumber,
            className,
            teacherId: req.teacher.id
        });

        res.status(201).json({
            id: student.id,
            name: student.name,
            email: student.email,
            rollNumber: student.rollNumber,
            className: student.className,
            teacherId: student.teacherId
        });
    } catch (error) {
        console.error('Error in createStudent:', error);
        res.status(500).json({ message: 'Error creating student', error: error.message });
    }
};

// @desc    Update a student
// @route   PUT /api/teachers/students/:id
// @access  Private/Teacher
const updateStudent = async (req, res) => {
    try {
        const student = await TeacherStudent.findByPk(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Verify student belongs to this teacher
        if (student.teacherId !== req.teacher.id) {
            return res.status(403).json({ message: 'Not authorized to update this student' });
        }

        // Update student info
        student.name = req.body.name || student.name;
        student.email = req.body.email || student.email;
        student.rollNumber = req.body.rollNumber || student.rollNumber;
        student.className = req.body.className || student.className;

        if (req.body.password) {
            student.password = req.body.password;
        }

        const updatedStudent = await student.save();

        res.json({
            id: updatedStudent.id,
            name: updatedStudent.name,
            email: updatedStudent.email,
            rollNumber: updatedStudent.rollNumber,
            className: updatedStudent.className,
            teacherId: updatedStudent.teacherId
        });
    } catch (error) {
        console.error('Error in updateStudent:', error);
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

// @desc    Delete a student
// @route   DELETE /api/teachers/students/:id
// @access  Private/Teacher
const deleteStudent = async (req, res) => {
    try {
        const student = await TeacherStudent.findByPk(req.params.id);

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Verify student belongs to this teacher
        if (student.teacherId !== req.teacher.id) {
            return res.status(403).json({ message: 'Not authorized to delete this student' });
        }

        await student.destroy();
        res.json({ message: 'Student removed successfully' });
    } catch (error) {
        console.error('Error in deleteStudent:', error);
        res.status(500).json({ message: 'Error deleting student', error: error.message });
    }
};

// @desc    Get single student details
// @route   GET /api/teachers/students/:id
// @access  Private/Teacher
const getStudentById = async (req, res) => {
    try {
        const student = await TeacherStudent.findByPk(req.params.id, {
            attributes: { exclude: ['password'] }
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Verify student belongs to this teacher
        if (student.teacherId !== req.teacher.id) {
            return res.status(403).json({ message: 'Not authorized to view this student' });
        }

        res.json(student);
    } catch (error) {
        console.error('Error in getStudentById:', error);
        res.status(500).json({ message: 'Error fetching student', error: error.message });
    }
};

module.exports = {
    getStudents,
    createStudent,
    updateStudent,
    deleteStudent,
    getStudentById
};
