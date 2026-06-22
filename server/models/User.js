const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: DataTypes.ENUM('user', 'admin', 'teacher', 'student'),
        defaultValue: 'user',
    },
    profileImage: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    coverPhoto: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    bio: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    username: {
        type: DataTypes.STRING,
    },
    twitter: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    facebook: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    linkedin: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    instagram: {
        type: DataTypes.STRING,
        defaultValue: '',
    },
    secretCode: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    timestamps: true,
    hooks: {
        beforeSave: async (user) => {
            if (user.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);
            }
        },
    },
});

User.prototype.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = User;
