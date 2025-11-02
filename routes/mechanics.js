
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


router.get('/', async (req, res) => {
    try {
        console.log('🔍 Search request received:', req.query);
        
        const { q, service, city, page = 1, limit = 20 } = req.query;
        

        let query = { 
            isActive: true,
            isAvailable: true
        };

        
        if (q && q.trim() !== '') {
            const searchTerm = q.trim();
            query.$or = [
                { businessName: { $regex: searchTerm, $options: 'i' } },
                { name: { $regex: searchTerm, $options: 'i' } },
                { city: { $regex: searchTerm, $options: 'i' } },
                { address: { $regex: searchTerm, $options: 'i' } },
                { services: { $in: [new RegExp(searchTerm, 'i')] } }
            ];
        }

        
        if (service && service.trim() !== '') {
            query.services = service.trim();
        }


        if (city && city.trim() !== '') {
            query.city = { $regex: city.trim(), $options: 'i' };
        }

        
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        
        const mechanics = await Mechanic.find(query)
            .select('-__v -updatedAt')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum)
            .lean();


        const totalMechanics = await Mechanic.countDocuments(query);
        const totalPages = Math.ceil(totalMechanics / limitNum);

        console.log(`✅ Found ${mechanics.length} mechanics`);

        res.json({
            success: true,
            mechanics: mechanics,
            count: mechanics.length,
            total: totalMechanics,
            pagination: {
                page: pageNum,
                limit: limitNum,
                totalPages,
                hasNext: pageNum < totalPages,
                hasPrev: pageNum > 1
            }
        });

    } catch (error) {
        console.error('❌ Search error:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Search failed',
            details: error.message
        });
    }
});


router.get('/all', async (req, res) => {
    try {
        console.log('📋 Fetching all mechanics...');
        
        const mechanics = await Mechanic.find({})
            .select('-__v -updatedAt')
            .sort({ createdAt: -1 })
            .lean();

        console.log(`✅ Found ${mechanics.length} total mechanics`);

        res.json({
            success: true,
            mechanics: mechanics,
            count: mechanics.length
        });

    } catch (error) {
        console.error('❌ Error fetching all mechanics:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to fetch mechanics'
        });
    }
});

module.exports = router;