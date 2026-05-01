const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc    Register a new admin user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ error: "User already exists" });
        }

        // 2. Hash the password (Scramble it)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Save the new user
        const user = await User.create({
            email,
            password: hashedPassword
        });

        res.status(201).json({ message: "Admin registered successfully!" });
    } catch (error) {
        res.status(500).json({ error: "Server error during registration" });
    }
};

// @desc    Login & Get Token
// @route   POST /api/auth/login
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find the user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "Invalid credentials" });
        }

        // 2. Compare the typed password with the scrambled one in the DB
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid credentials" });
        }

        // 3. Create the VIP Wristband (JWT)
        const token = jwt.sign(
            { id: user._id, role: user.role }, // The data we want to hide inside the token
            process.env.JWT_SECRET,            // The secret signature
            { expiresIn: '1d' }                // Wristband expires in 1 day
        );

        res.status(200).json({
            message: "Login successful",
            token,
            email: user.email
        });

    } catch (error) {
        res.status(500).json({ error: "Server error during login" });
    }
};