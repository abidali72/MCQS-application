const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TeacherProfile = sequelize.define('TeacherProfile', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: {
            model: 'Users',
            key: 'id',
        },
    },
    teacherUniqueId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    timestamps: true,
});

module.exports = TeacherProfile;
