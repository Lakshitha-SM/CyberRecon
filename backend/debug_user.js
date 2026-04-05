const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const debugUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = process.argv[2];
        
        if (!email) {
            console.error('Email required');
            process.exit(1);
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
        } else {
            console.log('User found:');
            console.log('ID:', user._id);
            console.log('Role:', user.role);
            console.log('Hashed Password:', user.password);
            
            const isMatch = await user.matchPassword('password123');
            console.log('Match with "password123":', isMatch);
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

debugUser();
