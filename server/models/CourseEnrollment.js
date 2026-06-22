const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CourseEnrollment = sequelize.define('CourseEnrollment', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Users',
            key: 'id',
        },
    },
    courseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'Courses',
            key: 'id',
        },
    },
    enrolledAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
    },
    status: {
        type: DataTypes.ENUM('active', 'completed', 'suspended'),
        defaultValue: 'active',
    },
    progress: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: 'Progress percentage (0-100)',
    },
    paymentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: 'CoursePayments',
            key: 'id',
        },
    },
    lastAccessedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['userId', 'courseId'],
        },
    ],
});

const User = require('./User');
const Course = require('./Course');
const CoursePayment = require('./CoursePayment');

CourseEnrollment.belongsTo(User, { as: 'user', foreignKey: 'userId' });
CourseEnrollment.belongsTo(Course, { as: 'course', foreignKey: 'courseId' });
CourseEnrollment.belongsTo(CoursePayment, { as: 'payment', foreignKey: 'paymentId' });

module.exports = CourseEnrollment;
