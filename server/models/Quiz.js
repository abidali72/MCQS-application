const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');

const Quiz = sequelize.define('Quiz', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    difficulty: {
        type: DataTypes.ENUM('easy', 'medium', 'hard'),
        defaultValue: 'medium',
    },
    numberQuestions: {
        type: DataTypes.INTEGER,
        defaultValue: 10,
    },
    timeLimit: {
        type: DataTypes.INTEGER, // in minutes
        defaultValue: 10,
    },
    questions: {
        type: DataTypes.JSON, // Store array of MCQ IDs
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    thumbnailUrl: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    status: {
        type: DataTypes.ENUM('published', 'draft'),
        defaultValue: 'draft',
    },
    visibility: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
    shuffleQuestions: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
    shuffleOptions: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
}, {
    timestamps: true,
});

// Associations
Quiz.belongsTo(User, { foreignKey: 'createdBy' });
Quiz.belongsTo(Category, { foreignKey: 'categoryId' });



module.exports = Quiz;
