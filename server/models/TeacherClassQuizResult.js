const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeacherClassQuizResult = sequelize.define('TeacherClassQuizResult', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    classCode: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    answers: {
        type: DataTypes.JSON, // Stores answers as JSON e.g. { "questionId": "selectedAnswer" }
        allowNull: false,
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    submittedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
}, {
    tableName: 'teacher_class_quiz_results',
    timestamps: true,
});

module.exports = TeacherClassQuizResult;
