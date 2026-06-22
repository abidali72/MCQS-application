const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CoursePayment = sequelize.define('CoursePayment', {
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
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    currency: {
        type: DataTypes.STRING(3),
        defaultValue: 'USD',
    },
    paymentMethod: {
        type: DataTypes.ENUM('stripe', 'paypal', 'mock'),
        defaultValue: 'stripe',
    },
    paymentStatus: {
        type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
        defaultValue: 'pending',
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    paymentIntentId: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'Stripe Payment Intent ID',
    },
    paymentData: {
        type: DataTypes.JSON,
        defaultValue: {},
        comment: 'Additional payment gateway response data',
    },
    paidAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
}, {
    timestamps: true,
});

const User = require('./User');
const Course = require('./Course');

CoursePayment.belongsTo(User, { as: 'user', foreignKey: 'userId' });
CoursePayment.belongsTo(Course, { as: 'course', foreignKey: 'courseId' });

module.exports = CoursePayment;
