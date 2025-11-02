
const express = require('express');
const router = express.Router();
const Mechanic = require('../models/Mechanic');

router.post('/register', async (req, res) => {
    try {
        console.log('🛠️ Mechanic registration request received:', req.body);

        const { name, email, phone, businessName, city, services, address, latitude, longitude } = req.body;

       
        if (!name || !email || !phone || !businessName || !city || !services || services.length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: 'All fields are required for mechanic registration' 
            });
        }

    
        const existingMechanic = await Mechanic.findOne({ email: email.toLowerCase() });
        if (existingMechanic) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email already registered as mechanic. Please use a different email.' 
            });
        }

        const mechanic = new Mechanic({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            phone: phone.trim(),
            businessName: businessName.trim(),
            city: city.trim(),
            address: address ? address.trim() : '',
            services: services,
            isActive: true,
            isAvailable: true
        });

        if (latitude && longitude) {
            mechanic.latitude = parseFloat(latitude);
            mechanic.longitude = parseFloat(longitude);
        }

        await mechanic.save();

        console.log('✅ Mechanic registration successful:', {
            mechanicId: mechanic._id,
            email: mechanic.email,
            businessName: mechanic.businessName
        });

        res.status(201).json({
            success: true,
            message: 'Mechanic registration successful! Your profile is now live.',
            mechanic: {
                id: mechanic._id,
                name: mechanic.name,
                email: mechanic.email,
                phone: mechanic.phone,
                businessName: mechanic.businessName,
                city: mechanic.city
            }
        });

    } catch (error) {
        console.error('❌ Mechanic registration error:', error);
        
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                error: 'Email already exists. Please use a different email address.' 
            });
        }
        
        res.status(500).json({ 
            success: false, 
            error: 'Mechanic registration failed. Please try again.' 
        });
    }
});

module.exports = router;