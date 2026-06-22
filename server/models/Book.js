const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    author: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    discountPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    category: {
        type: DataTypes.STRING,
        allowNull: true, // Made nullable to support switching to relation
    },
    categoryId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    coverImage: {
        type: DataTypes.STRING, // Path to image
        allowNull: false,
    },
    previewPdf: {
        type: DataTypes.STRING, // Path to PDF
        allowNull: true,
    }
}, {
    timestamps: true,
});

module.exports = Book;
