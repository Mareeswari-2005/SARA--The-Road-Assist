require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function migrateDatabase() {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ Connected to MongoDB Atlas');
        
        const User = require('./models/User');
        const Mechanic = require('./models/Mechanic');
        
        // Find all existing mechanics in users collection
        const mechanicUsers = await User.find({ 
            role: 'mechanic',
            isActive: true
        });
        
        console.log(`📦 Found ${mechanicUsers.length} mechanics to migrate`);
        
        for (const user of mechanicUsers) {
            // Check if mechanic profile already exists
            const existingMechanic = await Mechanic.findOne({ userId: user._id });
            if (!existingMechanic) {
                // Create mechanic profile for each mechanic user
                const mechanicData = {
                    userId: user._id,
                    businessName: user.businessName || user.name + "'s Auto Service",
                    city: user.city || 'Unknown',
                    address: user.address || '',
                    services: user.services || ['general'],
                    latitude: user.latitude,
                    longitude: user.longitude,
                    isActive: true,
                    isAvailable: true
                };
                
                const mechanic = new Mechanic(mechanicData);
                await mechanic.save();
                
                console.log(`✅ Migrated: ${user.name} -> ${mechanic.businessName}`);
            } else {
                console.log(`ℹ️  Already exists: ${user.name}`);
            }
        }
        
        console.log('✅ Database migration completed successfully!');
        
    } catch (error) {
        console.error('❌ Migration error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

migrateDatabase();