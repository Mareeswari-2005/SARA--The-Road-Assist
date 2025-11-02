
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');


const mechanicRoutes = require('./routes/mechanics');
const userRoutes = require('./routes/users');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));


const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔗 Connecting to MongoDB Atlas...');

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(async () => {
    console.log('✅ Connected to MongoDB Atlas successfully!');
    

    const User = require('./models/User');
    const Mechanic = require('./models/Mechanic');
    
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalMechanics = await Mechanic.countDocuments({ isActive: true });
    
    console.log('📊 Current Database Status:');
    console.log(`   Users: ${totalUsers}`);
    console.log(`   Mechanics: ${totalMechanics}`);
    
    if (totalMechanics === 0) {
        console.log('💡 No mechanics found. They will appear when mechanics register.');
    }
})
.catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
});

app.use('/api/mechanics', mechanicRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/mechanics', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'mechanics.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/api/test', async (req, res) => {
    try {
        const User = require('./models/User');
        const Mechanic = require('./models/Mechanic');
        
        const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
        const totalUsers = await User.countDocuments({ isActive: true });
        const totalMechanics = await Mechanic.countDocuments({ isActive: true });
        
        res.json({ 
            success: true, 
            message: 'SARA API is running!',
            database: {
                status: dbStatus,
                totalUsers: totalUsers,
                totalMechanics: totalMechanics
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.json({ 
            success: false, 
            message: 'API error',
            error: error.message 
        });
    }
});


app.listen(PORT, () => {
    console.log(`\n🚀 SARA Server running on port ${PORT}`);
    console.log(`📍 Access the app: http://localhost:${PORT}`);
    console.log(`🔗 API Test: http://localhost:${PORT}/api/test`);
    console.log(`📊 Stats API: http://localhost:${PORT}/api/stats`);
});