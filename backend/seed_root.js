const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/image-edit-house')
    .then(async () => {
        try {
            const rootUser = await User.findOne({ isRoot: true });
            if (!rootUser) {
                const hashedPassword = await bcrypt.hash('rootpassword', 10);
                await User.create({
                    username: 'root',
                    email: 'root@admin.com',
                    password: hashedPassword,
                    role: 'admin',
                    isRoot: true
                });
                console.log('Root admin created');
            } else {
                console.log('Root admin already exists');
            }
        } catch (error) {
            console.error('Error seeding root:', error);
        } finally {
            process.exit();
        }
    })
    .catch(err => {
        console.error('Database connection error:', err);
        process.exit(1);
    });
