const { Router } = require("express");
const User = require("../models/user");

const router = Router();

// Sign In Page
router.get("/signin", (req, res) => {
    res.render("signin", { error: null });
});

// Sign Up Page
router.get("/signup", (req, res) => {
    res.render("signup", { error: null });
});

router.post("/signin", async (req, res, next) => {
    const { email, password } = req.body;
    
    try {
        const { user, token } = await User.matchPassword(email, password);
        
        // Set token as HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        
        // Get the full user data without sensitive information
        const userData = {
            _id: user._id,
            email: user.email,
            fullname: user.fullname,
            role: user.role,
            profileImageUrl: user.profileImageUrl || '/images/avatar.jpg'
        };
        
        // Set user in session and locals
        req.session.user = userData;
        res.locals.user = userData;
        
        // Check for returnTo in session (set by requireAuth middleware)
        const returnTo = req.session.returnTo || '/';
        delete req.session.returnTo; // Clear the stored URL
        
        return res.redirect(returnTo);
    } catch (error) {
        console.error('Sign in error:', error);
        return res.render("signin", { 
            error: error.message || "Invalid email or password",
            email: email
        });
    }
});

// Handle Sign Up
router.post("/signup", async (req, res, next) => {
    const { fullname, email, password } = req.body;
    
    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render("signup", { 
                error: "Email already in use",
                fullname,
                email
            });
        }
        
        // Create new user
        const newUser = new User({
            fullname,
            email,
            password
        });
        
        await newUser.save();
        
        // Generate and save token for the new user
        const token = await newUser.generateAuthToken();
        
        // Set token as HTTP-only cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 1 day
        });
        
        // Set user in session (optional)
        req.session.user = {
            id: newUser._id,
            email: newUser.email,
            fullname: newUser.fullname
        };
        
        return res.redirect("/");
        
    } catch (error) {
        console.error('Signup error:', error);
        return res.render("signup", { 
            error: error.message || "Error creating account",
            fullname,
            email
        });
    }
});

// Logout route (GET)
router.get("/logout", (req, res) => {
    // Clear the token cookie
    res.clearCookie('token');
    
    // Destroy the session
    req.session.destroy(err => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.redirect('/');
        }
        res.redirect('/user/signin');
    });
});

// Logout route (POST)
router.post("/logout", (req, res) => {
    // Clear the token cookie
    res.clearCookie('token');
    
    // Destroy the session
    req.session.destroy(err => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.redirect('/');
        }
        res.redirect('/user/signin');
    });
});

module.exports = router;
