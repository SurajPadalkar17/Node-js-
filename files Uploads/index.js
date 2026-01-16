const express = require("express");
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const app = express();

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from the 'uploads' directory
app.use('/uploads', express.static(uploadsDir));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        // Keep original filename
        cb(null, file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: (req, file, cb) => {
        // Accept all file types
        cb(null, true);
    }
});

// Handle file upload
app.post("/upload", upload.single('profilefile'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    res.redirect('/');
});

// Get list of uploaded files
function getUploadedFiles() {
    return new Promise((resolve, reject) => {
        fs.readdir(uploadsDir, (err, files) => {
            if (err) {
                if (err.code === 'ENOENT') {
                    return resolve([]);
                }
                return reject(err);
            }
            // Filter out directories and hidden files
            const validFiles = files.filter(file => {
                const filePath = path.join(uploadsDir, file);
                return fs.statSync(filePath).isFile() && !file.startsWith('.');
            });
            resolve(validFiles);
        });
    });
}

// Home route - show uploaded files
app.get("/", async (req, res) => {
    try {
        const files = await getUploadedFiles();
        res.render('home', { files });
    } catch (err) {
        console.error('Error reading uploads directory:', err);
        res.status(500).send('Error reading uploads directory');
    }
});

// Start the server
app.listen(8000, () => {
    console.log("Server is running on http://localhost:8000");
});