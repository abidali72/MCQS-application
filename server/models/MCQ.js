const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
// Quiz will be required inside association to avoid circular dependency if possible, or just string reference

const MCQ = sequelize.define('MCQ', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    question: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    chapter: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    options: {
        type: DataTypes.JSON, // Store as JSON array
        allowNull: false,
    },
    correctAnswers: {
        type: DataTypes.JSON, // Store as JSON array
        allowNull: false,
    },
    explanation: {
        type: DataTypes.TEXT,
    },
    image: {
        type: DataTypes.STRING,
    },
    difficulty: {
        type: DataTypes.ENUM('easy', 'medium', 'hard'),
        defaultValue: 'medium',
    },
    examType: {
        type: DataTypes.STRING,
        defaultValue: 'general',
    },
    rejectionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    tags: {
        type: DataTypes.JSON, // Store as JSON array
    },
    timer: {
        type: DataTypes.INTEGER,
        defaultValue: 60,
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    parentCategory: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
        defaultValue: 'Pending',
    },
    quizId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Allow null for general MCQs not linked to a specific quiz
        references: {
            model: 'Quizzes', // Table name
            key: 'id',
        },
    },
}, {
    timestamps: true,
    indexes: [
        {
            fields: ['subject']
        },
        {
            fields: ['status']
        }
    ]
});

// Associations
MCQ.belongsTo(User, { foreignKey: 'createdBy' });
MCQ.belongsTo(Category, { foreignKey: 'categoryId' });
// Circular dependency is tricky with require. Using string 'Quiz' if model is defined elsewhere, but here we might need to handle it carefully.
// Standard Sequelize way:



module.exports = MCQ;
