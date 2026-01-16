const { validateToken } = require('../services/authentication');
const User = require('../models/user');

// This is a higher-order function that takes a cookie name and returns a middleware function
function checkforauthenticationCookie(cookieName) {
    // Return the actual middleware function
    return function(req, res, next) {
        // Store the original next function
        const originalNext = next;
        
        // Override next to ensure it's only called once
        let nextCalled = false;
        next = function() {
            if (!nextCalled) {
                nextCalled = true;
                return originalNext.apply(this, arguments);
            }
        };

        // Get the token from cookies
        const tokenCookieValue = req.cookies ? req.cookies[cookieName] : null;
        
        // If no token, move to next middleware
        if (!tokenCookieValue) {
            console.log('No token found in cookies');
            return next();
        }

        // Process the token asynchronously
        (async () => {
            try {
                const userPayload = validateToken(tokenCookieValue);
                
                if (!userPayload) {
                    console.log('Invalid or expired token');
                    res.clearCookie(cookieName);
                    return next();
                }

                // Get the full user data from the database
                const user = await User.findById(userPayload._id).select('-password -salt -__v');
                
                if (!user) {
                    console.log('User not found in database');
                    res.clearCookie(cookieName);
                    return next();
                }

                // Set user in request and locals for template access
                req.user = user.toObject();
                res.locals.user = {
                    _id: user._id,
                    fullname: user.fullname,
                    email: user.email,
                    profileImageUrl: user.profileImageUrl || '/images/avatar.jpg',
                    role: user.role
                };
                
                // Also set in session if using session-based auth
                if (req.session) {
                    req.session.user = res.locals.user;
                }
                
                console.log('User authenticated:', user.email);
                
            } catch (error) {
                console.error('Authentication error:', error);
                // Clear invalid token and session on error
                res.clearCookie(cookieName);
                if (req.session) {
                    delete req.session.user;
                }
            } finally {
                // Ensure next is called even if there was an error
                if (!nextCalled) {
                    next();
                }
            }
        })();
    };
}

module.exports = checkforauthenticationCookie;