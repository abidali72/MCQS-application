const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Announcement = require('./Announcement');

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'id'
        }
    },
    type: {
        type: DataTypes.ENUM('announcement', 'system'),
        defaultValue: 'announcement'
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    referenceId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'ID of the related object (e.g., Announcement ID)'
    }
}, {
    tableName: 'Notifications',
    timestamps: true
});

// Associations
User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

// Optional: Link to Announcement if type is announcement
Notification.belongsTo(Announcement, { foreignKey: 'referenceId', constraints: false });

module.exports = Notification;
