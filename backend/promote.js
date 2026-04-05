const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const promoteUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        
        // Find the user by email (pass as argument)
        const email = process.argv[2];
        
        if (!email) {
            console.error('Please provide an email address: node promote.js <email>');
            process.exit(1);
        }

        const user = await User.findOne({ email });

        if (!user) {
            console.error(`User with email ${email} not found.`);
            process.exit(1);
        }

        // Use updateOne to bypass the pre-save bcrypt hook
        await User.updateOne({ email }, { $set: { role: 'admin' } });

        console.log(`Success! User ${email} has been promoted to Admin.`);
        process.exit(0);
    } catch (err) {
        console.error('Promotion failed:', err);
        process.exit(1);
    }
};

promoteUser();
