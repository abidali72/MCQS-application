const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const sequelize = require('./config/database');

// Trigger restart
// Load env vars
dotenv.config();
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'Yes' : 'No');
if (!process.env.JWT_SECRET) console.log('Current directory:', process.cwd());

const app = express();

require('./models/associations');


// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('public/uploads')); // Serve uploaded files
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Routes
console.log('Requiring authRoutes...');
console.log('Resolved path:', require.resolve('./routes/authRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
console.log('Required authRoutes.');
app.use('/api/user', require('./routes/userRoutes'));
app.use('/api/submissions', require('./routes/mcqSubmissionRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/results', require('./routes/quizResultRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/teachers', require('./routes/teacherRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/classes', require('./routes/classRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/books', require('./routes/bookRoutes'));
app.use('/api/book-categories', require('./routes/bookCategoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));


// Error handling middleware
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});


const PORT = process.env.PORT || 5000;

// Connect to database and start server
// Connect to database and start server
sequelize.sync() // alter: true removed to prevent "Too many keys" error
    .then(() => {
        console.log('MySQL Connected');
        app.listen(PORT, () => {
            console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Error connecting to database:', err);
    });
