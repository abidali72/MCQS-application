const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');
const Teacher = require('./Teacher');

const TeacherStudent = sequelize.define('TeacherStudent', {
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
    rollNumber: {
        type: DataTypes.STRING,
        allowNull: true
    },
    className: {
        type: DataTypes.STRING,
        allowNull: false
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Teacher,
            key: 'id'
        },
        onDelete: 'CASCADE'
    }
}, {
    hooks: {
        beforeCreate: async (student) => {
            if (student.password) {
                const salt = await bcrypt.genSalt(10);
                student.password = await bcrypt.hash(student.password, salt);
            }
        },
        beforeUpdate: async (student) => {
            if (student.changed('password')) {
                const salt = await bcrypt.genSalt(10);
                student.password = await bcrypt.hash(student.password, salt);
            }
        }
    }
});

// Password matching method
TeacherStudent.prototype.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Associations
Teacher.hasMany(TeacherStudent, { foreignKey: 'teacherId', onDelete: 'CASCADE' });
TeacherStudent.belongsTo(Teacher, { foreignKey: 'teacherId' });

module.exports = TeacherStudent;
