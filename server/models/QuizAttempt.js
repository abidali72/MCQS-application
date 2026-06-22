const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Quiz = require('./Quiz');

const QuizAttempt = sequelize.define('QuizAttempt', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    quizId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    chapter: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    score: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    totalQuestions: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    correctCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    wrongCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    timeTaken: {
        type: DataTypes.INTEGER, // in seconds
        defaultValue: 0,
    },
    answers: {
        type: DataTypes.JSON, // Store user answers
    },
    completedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
}, {
    timestamps: true,
});

// Associations
QuizAttempt.belongsTo(User, { foreignKey: 'userId' });
QuizAttempt.belongsTo(Quiz, { foreignKey: 'quizId' });

module.exports = QuizAttempt;
