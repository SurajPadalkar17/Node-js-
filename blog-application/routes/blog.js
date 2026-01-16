const { Router } = require("express");
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Blog = require('../models/blog');

const router = Router();

// Create uploads directory if it doesn't exist
const uploadDir = path.resolve('./public/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'blog-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
        }
    }
});

// Show add blog form
router.get("/add", (req, res) => {
    if (!req.user) {
        req.session.returnTo = '/blog/add'; // Store the intended URL
        return res.redirect('/user/signin');
    }
    return res.render("addBlog", { 
        user: req.user,
        error: null
    });
});

// Handle blog post submission
router.post("/add", upload.single('coverImage'), async (req, res) => {
    try {
        if (!req.user) {
            return res.redirect('/user/signin');
        }

        const { title, body } = req.body;
        
        if (!req.file) {
            return res.status(400).render("addBlog", {
                user: req.user,
                error: "Please upload a cover image"
            });
        }

        // Create the blog with the correct image path
        const imagePath = req.file.filename.startsWith('public/') ? 
            req.file.filename.replace('public', '') : 
            `/uploads/${req.file.filename}`;
            
        const blog = await Blog.create({
            title,
            body,
            coverImageURL: imagePath,
            createdBy: req.user._id
        });
        
        console.log('Image path saved as:', imagePath);

        console.log('New blog created:', blog);
        return res.redirect("/blog/myblog");
    } catch (error) {
        console.error('Error creating blog post:', error);
        return res.status(500).render("addBlog", {
            user: req.user,
            error: error.message || "Error creating blog post. Please try again."
        });
    }
});

// Get all blogs for the logged-in user
router.get("/myblog", async (req, res) => {
    try {
        if (!req.user) {
            req.session.returnTo = '/blog/myblog';
            return res.redirect('/user/signin');
        }

        const blogs = await Blog.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
        
        res.render('myblog', { 
            user: req.user,
            blogs: blogs
        });
    } catch (error) {
        console.error('Error fetching blogs:', error);
        res.status(500).render('myblog', { 
            user: req.user,
            blogs: [],
            error: 'Error loading your blogs. Please try again.'
        });
    }
});

// Delete a blog post
router.delete('/:id', async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }

        const blog = await Blog.findById(req.params.id);
        
        if (!blog) {
            return res.status(404).json({ message: 'Blog post not found' });
        }

        // Check if the user is the author of the blog post
        if (blog.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        // Delete the blog post
        await Blog.findByIdAndDelete(req.params.id);
        
        // Delete the associated image file if it exists
        if (blog.coverImageURL && !blog.coverImageURL.startsWith('http')) {
            const fs = require('fs');
            const path = require('path');
            const imagePath = path.join(__dirname, '..', 'public', blog.coverImageURL);
            
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        }

        res.status(200).json({ message: 'Blog post deleted successfully' });
    } catch (error) {
        console.error('Error deleting blog post:', error);
        res.status(500).json({ 
            message: 'Error deleting blog post',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;