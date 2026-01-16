const express = require("express");
const mongoose = require("mongoose");
const {connectMongoDB} = require("./connection");
const app = express();
const PORT = 8000;
const userRouter = require("./routes/user");

/* =========================
   MIDDLEWARE
========================= */
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

/* =========================
   MONGODB CONNECTION
========================= */
// mongoose
//   .connect("mongodb://127.0.0.1:27017/Youtubeapp")
//   .then(() => {
//     console.log("MongoDB connected successfully");
//   })
//   .catch((err) => {
//     console.error("MongoDB connection error:", err);
//   });

/* =========================
   ROUTES

========================= */
app.use("/api/users", userRouter);

/* =========================
   SERVER START
========================= */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
