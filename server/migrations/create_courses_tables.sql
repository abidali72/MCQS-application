-- Course Management System Database Schema
-- Run this script to create all course-related tables

USE muka_mcq_app;

-- Courses Table
CREATE TABLE IF NOT EXISTS Courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    image VARCHAR(255) DEFAULT '',
    video VARCHAR(255) DEFAULT '',
    price DECIMAL(10, 2) DEFAULT 0.00 NOT NULL,
    category VARCHAR(255) NOT NULL,
    enrollmentLimit INT DEFAULT NULL,
    currentEnrollments INT DEFAULT 0,
    status ENUM('active', 'draft', 'archived') DEFAULT 'active',
    isFree BOOLEAN DEFAULT FALSE,
    instructorName VARCHAR(255) DEFAULT '',
    duration INT DEFAULT 0 COMMENT 'Duration in hours',
    level ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
    syllabus JSON DEFAULT NULL,
    requirements TEXT DEFAULT '',
    whatYouWillLearn JSON DEFAULT NULL,
    createdBy INT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (createdBy) REFERENCES Users(id) ON DELETE SET NULL,
    INDEX idx_category (category),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_isFree (isFree)
);

-- CoursePayments Table
CREATE TABLE IF NOT EXISTS CoursePayments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    courseId INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    paymentMethod ENUM('stripe', 'paypal', 'mock') DEFAULT 'stripe',
    paymentStatus ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    transactionId VARCHAR(255),
    paymentIntentId VARCHAR(255) COMMENT 'Stripe Payment Intent ID',
    paymentData JSON DEFAULT NULL COMMENT 'Additional payment gateway response data',
    paidAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (courseId) REFERENCES Courses(id) ON DELETE CASCADE,
    INDEX idx_user (userId),
    INDEX idx_course (courseId),
    INDEX idx_status (paymentStatus)
);

-- CourseEnrollments Table
CREATE TABLE IF NOT EXISTS CourseEnrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    courseId INT NOT NULL,
    enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'completed', 'suspended') DEFAULT 'active',
    progress INT DEFAULT 0 COMMENT 'Progress percentage (0-100)',
    paymentId INT,
    lastAccessedAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (courseId) REFERENCES Courses(id) ON DELETE CASCADE,
    FOREIGN KEY (paymentId) REFERENCES CoursePayments(id) ON DELETE SET NULL,
    UNIQUE KEY unique_enrollment (userId, courseId),
    INDEX idx_user (userId),
    INDEX idx_course (courseId),
    INDEX idx_status (status)
);
