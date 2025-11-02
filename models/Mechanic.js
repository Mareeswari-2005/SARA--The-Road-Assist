
const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: [true, 'Name is required'],
        trim: true
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    phone: { 
        type: String, 
        required: [true, 'Phone number is required'],
        trim: true
    },
    businessName: { 
        type: String,
        required: [true, 'Business name is required'],
        trim: true
    },
    city: { 
        type: String,
        required: [true, 'City is required'],
        trim: true
    },
    address: { 
        type: String,
        trim: true
    },
    services: [{ 
        type: String,
        required: true
    }],
    latitude: { 
        type: Number 
    },
    longitude: { 
        type: Number 
    },
    experience: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    isActive: { 
        type: Boolean, 
        default: true 
    }
}, {
    timestamps: true
});


mechanicSchema.index({ city: 1, services: 1 });
mechanicSchema.index({ isActive: 1, isAvailable: 1 });
mechanicSchema.index({ businessName: 'text', city: 'text', address: 'text' });

module.exports = mongoose.model('Mechanic', mechanicSchema);