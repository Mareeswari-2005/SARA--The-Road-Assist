
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Mechanic = require('../models/Mechanic');


router.get('/', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ isActive: true });
        const totalMechanics = await Mechanic.countDocuments({ isActive: true });
        const availableMechanics = await Mechanic.countDocuments({ 
            isActive: true, 
            isAvailable: true 
        });
        
        res.json({
            success: true,
            data: {
                totalUsers,
                totalMechanics,
                availableMechanics,
                totalRegistrations: totalUsers + totalMechanics
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch statistics' 
        });
    }
});

module.exports = router;