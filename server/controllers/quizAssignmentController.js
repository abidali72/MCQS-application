const QuizAssignment = require('../models/QuizAssignment');
const TeacherStudent = require('../models/TeacherStudent');

// @desc    Publish/unpublish a quiz
// @route   POST /api/teachers/tests/:id/publish
// @access  Private/Teacher
const publishQuiz = async (req, res) => {
    try {
        const test = await TeacherTest.findOne({
            where: {
                id: req.params.id,
                teacherId: req.teacher.id
            }
        });

        if (!test) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        test.isPublished = req.body.isPublished !== undefined ? req.body.isPublished : !test.isPublished;
        await test.save();

        res.json({
            message: `Quiz ${test.isPublished ? 'published' : 'unpublished'} successfully`,
            quiz: test
        });
    } catch (error) {
        console.error('Error in publishQuiz:', error);
        res.status(500).json({ message: 'Error publishing quiz', error: error.message });
    }
};

// @desc    Assign quiz to students
// @route   POST /api/teachers/tests/:id/assign
// @access  Private/Teacher
const assignQuiz = async (req, res) => {
    try {
        const { studentIds, dueDate } = req.body;

        // Verify quiz exists and belongs to teacher
        const quiz = await TeacherTest.findOne({
            where: {
                id: req.params.id,
                teacherId: req.teacher.id
            }
        });

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        if (!quiz.isPublished) {
            return res.status(400).json({ message: 'Quiz must be published before assigning' });
        }

        if (!Array.isArray(studentIds) || studentIds.length === 0) {
            return res.status(400).json({ message: 'Please provide student IDs' });
        }

        // Verify all students belong to this teacher
        const students = await TeacherStudent.findAll({
            where: {
                id: studentIds,
                teacherId: req.teacher.id
            }
        });

        if (students.length !== studentIds.length) {
            return res.status(403).json({ message: 'Some students do not belong to you' });
        }

        // Create assignments
        const assignments = await Promise.all(
            studentIds.map(studentId =>
                QuizAssignment.findOrCreate({
                    where: {
                        quizId: quiz.id,
                        studentId: studentId
                    },
                    defaults: {
                        quizId: quiz.id,
                        studentId: studentId,
                        teacherId: req.teacher.id,
                        dueDate: dueDate || null,
                        status: 'pending'
                    }
                })
            )
        );

        const newAssignments = assignments.filter(([assignment, created]) => created).length;

        res.json({
            message: `Quiz assigned to ${newAssignments} student(s)`,
            totalAssignments: studentIds.length,
            newAssignments
        });
    } catch (error) {
        console.error('Error in assignQuiz:', error);
        res.status(500).json({ message: 'Error assigning quiz', error: error.message });
    }
};

// @desc    Get quiz assignments
// @route   GET /api/teachers/tests/:id/assignments
// @access  Private/Teacher
const getQuizAssignments = async (req, res) => {
    try {
        // Verify quiz belongs to teacher
        const quiz = await TeacherTest.findOne({
            where: {
                id: req.params.id,
                teacherId: req.teacher.id
            }
        });

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        // Get assignments with student info
        const assignments = await QuizAssignment.findAll({
            where: { quizId: req.params.id },
            include: [
                {
                    model: TeacherStudent,
                    attributes: ['id', 'name', 'email', 'rollNumber', 'className']
                }
            ],
            order: [['assignedDate', 'DESC']]
        });

        res.json({
            quiz: {
                id: quiz.id,
                title: quiz.title,
                subject: quiz.subject,
                totalMarks: quiz.totalMarks
            },
            assignments
        });
    } catch (error) {
        console.error('Error in getQuizAssignments:', error);
        res.status(500).json({ message: 'Error fetching assignments', error: error.message });
    }
};

module.exports = {
    publishQuiz,
    assignQuiz,
    getQuizAssignments
};
