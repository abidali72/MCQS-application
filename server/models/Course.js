const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Course = sequelize.define('Course', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    image: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    video: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00,
        allowNull: false,
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    enrollmentLimit: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    currentEnrollments: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    status: {
        type: DataTypes.ENUM('active', 'draft', 'archived'),
        defaultValue: 'active',
    },
    isFree: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    instructorName: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    duration: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: 'Duration in hours',
    },
    level: {
        type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
        defaultValue: 'beginner',
    },
    syllabus: {
        type: DataTypes.JSON,
        defaultValue: [],
    },
    requirements: {
        type: DataTypes.TEXT,
        defaultValue: '',
    },
    whatYouWillLearn: {
        type: DataTypes.JSON,
        defaultValue: [],
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'Users',
            key: 'id',
        },
    },
}, {
    timestamps: true,
});

const User = require('./User');

Course.belongsTo(User, { as: 'creator', foreignKey: 'createdBy' });
// Course.hasMany(require('./CourseEnrollment'), { foreignKey: 'courseId', as: 'enrollments' });
// Course.hasMany(require('./CoursePayment'), { foreignKey: 'courseId', as: 'payments' });

module.exports = Course;
