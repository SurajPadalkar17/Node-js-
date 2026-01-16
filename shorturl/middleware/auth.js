const { getUser } = require("../service/auth");

function checkforAuthentication(req, res, next) {
    // Check for token in cookies
    let token = req.cookies?.token;
    
    // If no token in cookies, check Authorization header
    if (!token) {
        const authHeader = req.headers["authorization"];
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }
    }

    if (token) {
        const user = getUser(token);
        if (user) {
            req.user = user;
            return next();
        }
    }
    
    // No valid token found, but we still call next() to allow public routes
    // The restrictTO middleware will handle the redirect to login if needed
    req.user = null;
    return next();
}

function restrictTO (roles) {
    return function(req, res, next){
        if(!req.user) 
            return res.redirect("/login");

        if(!roles.includes ( req.user.role)) 
            return res.end("UnAthorized");

        return next();
    };
}

module.exports = {
    checkforAuthentication,
    restrictTO
}