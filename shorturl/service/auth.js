const jwt = require("jsonwebtoken");
const secret = process.env.JWT_SECRET || "suraj123";

function setUser(user) {
    // Convert Mongoose document to plain object if needed
    const userObj = user.toObject ? user.toObject() : user;
    
    return jwt.sign(
        {
            _id: userObj._id.toString(),
            email: userObj.email,
            role : userObj.role

        },
        secret,
        { expiresIn: '1h' }
    );
}

function getUser(token) {
    if (!token) return null;
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        console.error('JWT verification failed:', error);
        return null;
    }
}

module.exports = {
    setUser,
    getUser
}