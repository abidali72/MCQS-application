const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const Teacher = sequelize.define('Teacher', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    subject: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    hooks: {
        beforeCreate: async (teacher) => {
            if (teacher.password) {
                const salt = await bcrypt.genSalt(10);
                teacher.password = await bcrypt.hash(teacher.password, salt);
            }
        },
        beforeUpdate: async (teacher) => {
            if (teacher.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                teacher.password = await bcrypt.hash(teacher.password, salt);
            }
        }
    }
});

Teacher.prototype.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = Teacher;
