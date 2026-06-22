const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const IELTSQuestion = sequelize.define('IELTSQuestion', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('Reading', 'Listening', 'Writing', 'Speaking'),
        allowNull: false
    },
    audio_url: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    sample_answer: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    difficulty: {
        type: DataTypes.ENUM('Easy', 'Medium', 'Hard'),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('draft', 'published'),
        defaultValue: 'published'
    }
}, {
    tableName: 'ielts_questions',
    timestamps: true
});

module.exports = IELTSQuestion;
