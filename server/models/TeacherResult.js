const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Teacher = require('./Teacher');
const TeacherTest = require('./TeacherTest');

const TeacherResult = sequelize.define('TeacherResult', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: DataTypes.STRING,
        allowNull: false
    },
    studentName: {
        type: DataTypes.STRING,
        allowNull: true
    },
    studentRollNumber: {
        type: DataTypes.STRING,
        allowNull: true
    },
    obtainedMarks: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    totalMarks: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    testId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: TeacherTest,
            key: 'id'
        }
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Teacher,
            key: 'id'
        }
    }
});

TeacherTest.hasMany(TeacherResult, { foreignKey: 'testId' });
TeacherResult.belongsTo(TeacherTest, { foreignKey: 'testId' });

Teacher.hasMany(TeacherResult, { foreignKey: 'teacherId' });
TeacherResult.belongsTo(Teacher, { foreignKey: 'teacherId' });

module.exports = TeacherResult;
