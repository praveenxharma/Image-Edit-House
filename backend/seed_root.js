const bcrypt = require('bcrypt');
const User = require('./models/User');

const seedRootAdmin = async () => {
    try {
        const rootUser = await User.findOne({ isRoot: true });
        if (!rootUser) {
            const username = process.env.ROOT_ADMIN_USERNAME || 'root';
            const email = process.env.ROOT_ADMIN_EMAIL || 'root@admin.com';
            const password = process.env.ROOT_ADMIN_PASSWORD || 'rootpassword';

            const hashedPassword = await bcrypt.hash(password, 10);
            await User.create({
                username: username,
                email: email,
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
    }
};

module.exports = seedRootAdmin;
