require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./database');
const seedRootAdmin = require('./seed_root');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect Database
connectDB().then(() => {
    seedRootAdmin();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/tasks', require('./routes/tasks'));
app.use('/gallery', require('./routes/gallery'));
app.use('/work', require('./routes/work'));

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
