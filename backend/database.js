const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const connStr = 'mongodb+srv://praveen:praveen@cluster0.y92vamr.mongodb.net/?appName=Cluster0';
        await mongoose.connect(connStr);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
        process.exit(1);
    }
};

module.exports = connectDB;
