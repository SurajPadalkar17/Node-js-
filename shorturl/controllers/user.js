const User = require("../models/user");
const { setUser } = require("../service/auth");
const { v4: uuidv4 } = require('uuid');
async function handleUserSingup(req, res) {
    const { name, email, password } = req.body;
    
    // Input validation
    if (!name || !email || !password) {
        return res.status(400).send('All fields are required');
    }

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).send('User already exists with this email');
        }

        // Create new user
        await User.create({
            name,
            email,
            password // Note: In production, make sure to hash the password before saving
        });
        
        return res.redirect('/'); // Redirect to home after successful signup
    } catch (error) {
        console.error('Error in user signup:', error);
        return res.status(500).send('Error creating user');
    }
}

async function handleUserLogin(req, res) {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email, password });
        if (!user) {
            return res.render("login", {
                error: "Invalid email or password"
            });
        }
        
        // Create token and set cookie
        const token = setUser(user);
        res.cookie("token", token, { 
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });
        
        return res.redirect("/");
    } catch (error) {
        console.error('Login error:', error);
        return res.render("login", {
            error: "An error occurred during login"
        });
    }
}

module.exports = {
    handleUserSingup,
    handleUserLogin
};