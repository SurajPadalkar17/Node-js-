const { Schema, model } = require("mongoose");
const bcrypt = require('bcryptjs');
const { createToken } = require("../services/authentication");

const userSchema = new Schema({
    fullname: {
        type: String,
        required: [true, 'Full name is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true
    },
    salt: {
        type: String
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters long']
    },
    profileImageUrl: {
        type: String,
        default: "/images/avatar.jpg"
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    token:{
        type: String,
        default: null
    }

}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
    const user = this;
    
    // Only hash the password if it has been modified (or is new)
    if (!user.isModified('password')) {
        if (typeof next === 'function') {
            return next();
        }
        return;
    }
    
    try {
        // Generate salt and hash
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        user.salt = salt;
        if (typeof next === 'function') {
            return next();
        }
    } catch (error) {
        if (typeof next === 'function') {
            return next(error);
        }
        throw error;
    }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw error;
    }
};

// Method to generate and save auth token
userSchema.methods.generateAuthToken = async function() {
    const token = createToken(this);
    this.token = token;
    await this.save();
    return token;
};

userSchema.static("matchPassword", async function (email, password) {
    const user = await this.findOne({ email });
    if (!user) throw new Error("User not found");
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Incorrect password");
    
    // Generate and save token
    const token = await user.generateAuthToken();
    
    // Return both user data and token
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.salt;
    
    return { user: userObj, token };
});
const User = model("User", userSchema);

module.exports = User;