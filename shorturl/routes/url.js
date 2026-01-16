const express = require('express');
const router = express.Router();
const {
    handleGenerateShortURL,
    handleGetAllURLs
} = require('../controllers/url');

// GET / - Get all URLs
router.get('/', handleGetAllURLs);

// POST / - Create a new short URL
router.post('/', handleGenerateShortURL);

module.exports = router;