// config/db.js

const mongoose = require('mongoose'); // Using Mongoose as a standard ORM

// To use Mongoose, you need to install it:
// npm install mongoose

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected successfully!');
    } catch (err) {
        console.error('MongoDB connection FAILED:', err.message);
        // Exit process with failure
        process.exit(1); 
    }
};

module.exports = { connectDB };