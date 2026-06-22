const TeacherTest = require('../models/TeacherTest');

/**
 * Generate a random alphanumeric code
 * Excludes ambiguous characters: 0, O, 1, I, l
 * @param {number} length - Length of the code (default: 6)
 * @returns {string} - Random alphanumeric code
 */
const generateCode = (length = 6) => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluded: 0, O, 1, I
    let code = '';
    for (let i = 0; i < length; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

/**
 * Generate a unique quiz access code
 * Checks database for uniqueness and retries if collision occurs
 * @param {number} length - Length of the code (default: 6)
 * @param {number} maxAttempts - Maximum retry attempts (default: 10)
 * @returns {Promise<string>} - Unique access code
 */
const generateUniqueCode = async (length = 6, maxAttempts = 10) => {
    let attempts = 0;

    while (attempts < maxAttempts) {
        const code = generateCode(length);

        // Check if code already exists in database
        const existingTest = await TeacherTest.findOne({
            where: { accessCode: code }
        });

        if (!existingTest) {
            return code;
        }

        attempts++;
    }

    throw new Error('Failed to generate unique access code after maximum attempts');
};

/**
 * Validate access code format
 * @param {string} code - Access code to validate
 * @returns {boolean} - True if valid format
 */
const validateCodeFormat = (code) => {
    if (!code || typeof code !== 'string') {
        return false;
    }

    // Must be 6 characters, alphanumeric
    const regex = /^[A-Z0-9]{6}$/i;
    return regex.test(code);
};

module.exports = {
    generateUniqueCode,
    validateCodeFormat,
    generateCode
};
