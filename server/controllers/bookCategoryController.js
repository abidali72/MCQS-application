const { BookCategory } = require('../models/associations');
const fs = require('fs');
const path = require('path');

// @desc    Get all categories
// @route   GET /api/book-categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const categories = await BookCategory.findAll();
        res.json(categories);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a category
// @route   POST /api/book-categories
// @access  Private/Admin
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        let image = '';
        if (req.file) {
            image = `/uploads/${req.file.filename}`;
        }

        const category = await BookCategory.create({
            name,
            description,
            image
        });

        res.status(201).json(category);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a category
// @route   PUT /api/book-categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        const category = await BookCategory.findByPk(req.params.id);

        if (category) {
            category.name = name || category.name;
            category.description = description || category.description;

            if (req.file) {
                category.image = `/uploads/${req.file.filename}`;
            }

            const updatedCategory = await category.save();
            res.json(updatedCategory);
        } else {
            res.status(404).json({ message: 'Category not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a category
// @route   DELETE /api/book-categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
    try {
        const category = await BookCategory.findByPk(req.params.id);

        if (category) {
            await category.destroy();
            res.json({ message: 'Category removed' });
        } else {
            res.status(404).json({ message: 'Category not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
