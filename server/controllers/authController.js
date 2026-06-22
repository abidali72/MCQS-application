const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

console.log('AUTH CONTROLLER LOADED');

// Generate JWT
const generateToken = (id) => {
    console.log('GENERATE TOKEN CALLED');
    const secret = process.env.JWT_SECRET || 'fallback_secret';
    console.log('Secret:', secret);
    return jwt.sign({ id }, secret, {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const userExists = await User.findOne({ where: { email } });

        if (userExists) {
            res.status(400);
            throw new Error('User already exists');
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
            });
        } else {
            res.status(400);
            throw new Error('Invalid user data');
        }
    } catch (error) {
        console.error('Error in registerUser:', error);
        res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password, secretCode } = req.body;
        console.log('LOGIN USER CALLED', email);

        // Allow login with email or username
        const user = await User.findOne({
            where: {
                [require('sequelize').Op.or]: [
                    { email: email },
                    { username: email }
                ]
            }
        });

        if (user && (await user.matchPassword(password))) {
            // Check for admin login
            if (user.role === 'admin') {
                if (!secretCode || secretCode !== user.secretCode) {
                    res.status(401);
                    throw new Error('Invalid secret code');
                }
            }

            res.json({
                _id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user.id),
            });
        } else {
            res.status(401);
            throw new Error('Invalid email or password');
        }
    } catch (error) {
        console.error('Error in loginUser:', error);
        res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ message: error.message });
    }
};


// @desc    Login with Google
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
    try {
        const { idToken } = req.body;

        console.log('Received Google Login Request');

        if (!idToken) {
            res.status(400);
            throw new Error('Google ID Token is required');
        }

        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { name, email, picture, sub: googleId } = payload;

        console.log('Google Verified User:', email);

        // Check if user exists
        let user = await User.findOne({ where: { email } });

        if (user) {
            // Update profile picture if missing
            if (!user.profileImage) {
                user.profileImage = picture;
                await user.save();
            }
        } else {
            // Create new user
            // Generate a random password since they use Google to login
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

            user = await User.create({
                name,
                email,
                password: randomPassword,
                profileImage: picture,
                role: 'user', // Default role
                username: email.split('@')[0], // Generate username from email
            });
        }

        res.json({
            _id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            profileImage: user.profileImage,
            token: generateToken(user.id),
        });

    } catch (error) {
        console.error('Error in googleLogin:', error);
        res.status(401).json({ message: 'Google authentication failed: ' + error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    googleLogin,
};
