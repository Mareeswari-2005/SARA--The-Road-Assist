require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

async function debugDatabase() {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        console.log('📝 Connection URL:', MONGODB_URI);
        
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        
        console.log('✅ Connected to MongoDB Atlas');
        
        // Check if collections exist
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('\n📋 Available Collections:');
        collections.forEach(collection => {
            console.log(`   - ${collection.name}`);
        });
        
        // Check users collection
        const User = require('./models/User');
        const users = await User.find();
        console.log(`\n👥 Total Users: ${users.length}`);
        users.forEach(user => {
            console.log(`   - ${user.name} (${user.email}) - Role: ${user.role}`);
        });
        
        // Check mechanics collection
        try {
            const Mechanic = require('./models/Mechanic');
            const mechanics = await Mechanic.find().populate('userId');
            console.log(`\n🛠️ Total Mechanics: ${mechanics.length}`);
            mechanics.forEach(mechanic => {
                console.log(`   - ${mechanic.businessName} (${mechanic.city}) - Services: ${mechanic.services.join(', ')}`);
            });
        } catch (error) {
            console.log('\n❌ Mechanics collection error:', error.message);
        }
        
        // Test search query
        console.log('\n🔍 Testing Search Queries:');
        
        // Test 1: Find all active mechanics
        try {
            const Mechanic = require('./models/Mechanic');
            const allMechanics = await Mechanic.find({ 
                isActive: true,
                isAvailable: true 
            }).populate('userId');
            console.log(`   Active Mechanics: ${allMechanics.length}`);
        } catch (error) {
            console.log('   Search test failed:', error.message);
        }
        
    } catch (error) {
        console.error('❌ Debug error:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

debugDatabase();