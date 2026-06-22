const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassQuiz = sequelize.define('ClassQuiz', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    classCode: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    questionText: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    options: {
        type: DataTypes.JSON, // Stores options as a JSON array e.g. ["Option A", "Option B", ...]
        allowNull: false,
    },
    correctAnswer: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    tableName: 'class_quizzes',
    timestamps: true,
});

module.exports = ClassQuiz;
