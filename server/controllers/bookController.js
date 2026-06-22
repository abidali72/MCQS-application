const { Book } = require('../models/associations');
const fs = require('fs');
const path = require('path');

// @desc    Get all books
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
    try {
        const books = await Book.findAll();
        res.json(books);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single book
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (book) {
            res.json(book);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res) => {
    try {
        const { title, author, price, discountPrice, category, categoryId, stock, description } = req.body;

        let coverImage = '';
        let previewPdf = '';

        if (req.files) {
            if (req.files.coverImage) {
                coverImage = `/uploads/${req.files.coverImage[0].filename}`;
            }
            if (req.files.previewPdf) {
                previewPdf = `/uploads/${req.files.previewPdf[0].filename}`;
            }
        }

        const book = await Book.create({
            title,
            author,
            price: parseFloat(price),
            discountPrice: discountPrice ? parseFloat(discountPrice) : null,
            category: category || null,
            categoryId: categoryId ? parseInt(categoryId) : null,
            stock: parseInt(stock),
            description,
            coverImage: coverImage || '', // Ensure string
            previewPdf: previewPdf || null
        });

        res.status(201).json(book);
    } catch (error) {
        console.error('Create Book Error:', error);
        res.status(500).json({ message: error.message, error: error.toString() });
    }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
    try {
        const { title, author, price, discountPrice, category, categoryId, stock, description } = req.body;

        const book = await Book.findByPk(req.params.id);

        if (book) {
            book.title = title || book.title;
            book.author = author || book.author;
            book.price = price ? parseFloat(price) : book.price;
            book.discountPrice = discountPrice === '' ? null : (discountPrice ? parseFloat(discountPrice) : book.discountPrice);
            book.category = category || book.category;
            book.categoryId = categoryId === '' ? null : (categoryId ? parseInt(categoryId) : book.categoryId);
            book.stock = stock ? parseInt(stock) : book.stock;
            book.description = description || book.description;

            if (req.files) {
                if (req.files.coverImage) {
                    book.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
                }
                if (req.files.previewPdf) {
                    book.previewPdf = `/uploads/${req.files.previewPdf[0].filename}`;
                }
            }

            const updatedBook = await book.save();
            res.json(updatedBook);
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        console.error('Update Book Error:', error);
        res.status(500).json({ message: error.message, error: error.toString() });
    }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);

        if (book) {
            await book.destroy();
            res.json({ message: 'Book removed' });
        } else {
            res.status(404).json({ message: 'Book not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook
};
