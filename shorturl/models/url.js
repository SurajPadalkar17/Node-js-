// Import mongoose ODM for MongoDB
const mongoose = require('mongoose');

// Define URL schema with validation rules
const urlSchema = new mongoose.Schema({
    // Unique short ID for the URL (auto-generated)
    shortId: {
        type: String,
        required: true,
        unique: true,  // Ensures no duplicate short URLs
    },
    // Original long URL to redirect to
    redirectURL: {
        type: String,
        required: true,  // Must provide a URL
    },
    // Array to track each visit with timestamps
    VisitHistory: [{
        timestamp: { type: Number }  // Unix timestamp of visit
    }],
    
}, {
    timestamps: true  // Auto-adds createdAt and updatedAt fields
});

// Create 'babies' collection (MongoDB will pluralize 'baby')
const URL = mongoose.model('baby', urlSchema);

// Export the model for use in other files
module.exports = URL;