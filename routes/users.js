
const express = require('express');
const router = express.Router();
const User = require('../models/User');


router.post('/register', async (req, res) => {
    try {
        console.log('📝 User registration request received:', req.body);

        const { name, email, phone } = req.body;

    
        if (!name || !email || !phone) {
            return res.status(400).json({ 
                success: false, 
                error: 'Name, email, and phone are required fields' 
            });
        }

    
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email already registered. Please use a different email.' 
            });
        }

        
        const user = new User({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim()
        });

        await user.save();

        console.log('✅ User registration successful:', {
            userId: user._id,
            email: user.email
        });

        res.status(201).json({
            success: true,
            message: 'User registration successful! Welcome to SARA.',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone
            }
        });

    } catch (error) {
        console.error('❌ User registration error:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email already exists. Please use a different email address.' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            error: 'Registration failed. Please try again.' 
        });
    }
});

module.exports = router;