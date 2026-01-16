const express = require('express');
const { restrictTO } = require('../middleware/auth');
const URL = require('../models/url');

const router = express.Router();

router.get('/', (req, res) => {
    res.render('home');
});

router.get('/admin/url', restrictTO(["ADMIN"]), async (req, res) => {
    try {
        const allurls = await URL.find({});
        return res.render("home", {
            urls: allurls
        });
    } catch (error) {
        console.error('Error fetching URLs:', error);
        return res.status(500).send('Error fetching URLs');
    }
});

router.get("/signup", (req, res) => {
    return res.render("signup");
});

router.get("/login", (req, res) => {
    return res.render("login");
});



module.exports = router;
 