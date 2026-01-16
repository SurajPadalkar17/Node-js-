const express = require('express');
const PATH = require('path')
const cookieParser = require("cookie-parser");
const { connectMongo } = require("./connect");
const { restrictTO, checkforAuthentication } = require("./middleware/auth");
const app = express();
const PORT = 8000;
const URL = require('./models/url')

//all Routes 
const staticRoute = require("./routes/staticroute");
const urlRoute = require("./routes/url");
const userRoute = require("./routes/user");
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

//set Ejs 
app.set("view engine", "ejs");
app.set('views', PATH.resolve('./views'))


// Apply authentication middleware to all routes
app.use(checkforAuthentication);

// Routes
app.use("/url", restrictTO(["NORMAL", "ADMIN"]), urlRoute);
app.use("/", staticRoute);
app.use("/user", userRoute);
// Connect to MongoDB
connectMongo('mongodb://127.0.0.1:27017/ShortUrl')
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));


app.get('/test', async (req, res) => {
    try {
        const urls = await URL.find({});
        return res.render('home', { urls });
    } catch (error) {
        console.error('Error fetching URLs:', error);
        return res.status(500).send('Error loading the page');
    }
});


app.get('/:shortId', async (req, res) => {
    const shortId = req.params.shortId;
    const entry = await URL.findOneAndUpdate(
        {
            shortId,
        },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now()
                }
            },
        }
    );

    if (!entry) {
        return res.status(404).send('URL not found');
    }

    res.redirect(entry.redirectURL);
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
