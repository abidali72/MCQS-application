const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Teacher = require('./Teacher');
const TeacherTest = require('./TeacherTest');
const TeacherStudent = require('./TeacherStudent');

const QuizAssignment = sequelize.define('QuizAssignment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    quizId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: TeacherTest,
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: TeacherStudent,
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Teacher,
            key: 'id'
        },
        onDelete: 'CASCADE'
    },
    assignedDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    dueDate: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pending', 'in_progress', 'completed'),
        defaultValue: 'pending'
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    answers: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Student submitted answers'
    },
    submittedAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
});

// Associations
TeacherTest.hasMany(QuizAssignment, { foreignKey: 'quizId', onDelete: 'CASCADE' });
QuizAssignment.belongsTo(TeacherTest, { foreignKey: 'quizId' });

TeacherStudent.hasMany(QuizAssignment, { foreignKey: 'studentId', onDelete: 'CASCADE' });
QuizAssignment.belongsTo(TeacherStudent, { foreignKey: 'studentId' });

Teacher.hasMany(QuizAssignment, { foreignKey: 'teacherId', onDelete: 'CASCADE' });
QuizAssignment.belongsTo(Teacher, { foreignKey: 'teacherId' });

module.exports = QuizAssignment;
