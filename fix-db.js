// fix-db.js
require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function fixDatabase() {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ Connected to MongoDB Atlas');
        
        // Get models
        const User = require('./models/User');
        const Mechanic = require('./models/Mechanic');
        
        // Drop both collections
        console.log('🔄 Resetting collections...');
        
        await mongoose.connection.db.dropCollection('users').catch(err => {
            console.log('ℹ️  Users collection might not exist yet, continuing...');
        });
        
        await mongoose.connection.db.dropCollection('mechanics').catch(err => {
            console.log('ℹ️  Mechanics collection might not exist yet, continuing...');
        });
        
        console.log('✅ Collections dropped');
        
        // Create test data
        console.log('📝 Creating test data...');
        
        // Create test user
        const testUser = new User({
            name: 'Test User',
            email: 'test@example.com',
            phone: '1234567890'
        });
        await testUser.save();
        
        // Create test mechanic
        const testMechanic = new Mechanic({
            name: 'Test Mechanic',
            email: 'mechanic@example.com',
            phone: '9876543210',
            businessName: 'Test Auto Care',
            city: 'Chennai',
            address: '123 Test Road',
            services: ['flat_tire', 'battery'],
            isActive: true,
            isAvailable: true
        });
        await testMechanic.save();
        
        console.log('✅ Test data created');
        
        // Verify counts
        const userCount = await User.countDocuments();
        const mechanicCount = await Mechanic.countDocuments();
        
        console.log(`📊 Final counts: ${userCount} users, ${mechanicCount} mechanics`);
        console.log('✅ Database fixed successfully!');
        
    } catch (error) {
        console.error('❌ Error fixing database:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

fixDatabase();