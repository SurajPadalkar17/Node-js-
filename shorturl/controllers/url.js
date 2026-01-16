const { nanoid } = require('nanoid');
const URL = require('../models/url');

// Generate a new short URL
async function handleGenerateShortURL(req, res) {
    try {
        console.log('Request body:', req.body); // Log the incoming request
        const body = req.body;
        if (!body.url) return res.status(400).json({ error: 'url is required' });

        const shortID = nanoid(8);
        console.log('Generated short ID:', shortID);

        const newURL = await URL.create({
            shortId: shortID,
            redirectURL: body.url,
            visitHistory: [],
        });

        console.log('Created URL document:', newURL);
        return res.render("Home",
            { id: shortID });
    } catch (error) {
        console.error('Error in handleGenerateShortURL:', error);
        return res.status(500).json({
            error: 'Failed to create short URL',
            details: error.message
        });
    }
}

// Get all URLs
async function handleGetAllURLs(req, res) {
    try {
        const allURLs = await URL.find({});
        return res.json(allURLs);
    } catch (error) {
        console.error('Error fetching URLs:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

module.exports = {
    handleGenerateShortURL,
    handleGetAllURLs
};