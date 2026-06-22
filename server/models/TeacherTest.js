const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Teacher = require('./Teacher');

const TeacherTest = sequelize.define('TeacherTest', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: false
    },
    className: {
        type: DataTypes.STRING,
        allowNull: false
    },
    testDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    totalMarks: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    questions: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Array of question objects with options and correct answers'
    },
    instructions: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Quiz instructions for students'
    },
    duration: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 60,
        comment: 'Quiz duration in minutes'
    },
    isPublished: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Whether quiz is published and available for assignment'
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
    accessCode: {
        type: DataTypes.STRING(10),
        allowNull: true,
        unique: true,
        comment: 'Unique access code for private quizzes'
    },
    isPrivate: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Whether quiz is private and requires access code'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        comment: 'Whether quiz is currently active for student access'
    }
}, {
    hooks: {
        beforeCreate: async (test) => {
            // Auto-generate access code for private quizzes
            if (test.isPrivate && !test.accessCode) {
                const { generateUniqueCode } = require('../utils/codeGenerator');
                test.accessCode = await generateUniqueCode();
            }
        }
    }
});

Teacher.hasMany(TeacherTest, { foreignKey: 'teacherId', onDelete: 'CASCADE' });
TeacherTest.belongsTo(Teacher, { foreignKey: 'teacherId' });

module.exports = TeacherTest;
