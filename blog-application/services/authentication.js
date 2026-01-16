const JWT = require("jsonwebtoken");

const secret = process.env.JWT_SECRET || "Suraj17";

function createToken(user) {
    const payload = {
        _id: user._id,
        email: user.email,
        profileImageUrl: user.profileImageUrl,
        role: user.role
    };
    return JWT.sign(payload, secret, { expiresIn: '24h' });
}

function validateToken(token) {
    try {
        if (!token) return null;
        return JWT.verify(token, secret);
    } catch (error) {
        console.error('Token validation failed:', error.message);
        return null;
    }
}

module.exports = { createToken, validateToken };