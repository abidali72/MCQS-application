const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Announcement = sequelize.define('Announcement', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    imageUrl: {
        type: DataTypes.STRING(500),
        allowNull: true
    },
    publishDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    priority: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        comment: 'Higher priority announcements appear first'
    },
    createdBy: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'id'
        }
    }
}, {
    tableName: 'Announcements',
    timestamps: true
});

// Associations
User.hasMany(Announcement, { foreignKey: 'createdBy' });
Announcement.belongsTo(User, { foreignKey: 'createdBy' });

module.exports = Announcement;
