const express = require("express");
const User = require("../models/user");

const router = express.Router();

/* ---------- CREATE USER ---------- */
router.post("/", async (req, res) => {
  try {
    const { first_name, last_name, email, gender , jobTitle } = req.body;

    if (!first_name || !last_name || !email || !gender || !jobTitle) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.create({
      first_name,
      last_name,
      email,
      jobTitle,
    });

    return res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/* ---------- GET ALL USERS ---------- */
router.get("/", async (req, res) => {
  const users = await User.find();
  return res.json(users);
});

/* ---------- GET USER BY ID ---------- */
router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json(user);
});

/* ---------- UPDATE USER ---------- */
router.put("/:id", async (req, res) => {
  const updatedUser = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  if (!updatedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({
    message: "User updated successfully",
    user: updatedUser,
  });
});

/* ---------- DELETE USER ---------- */
router.delete("/:id", async (req, res) => {
  const deletedUser = await User.findByIdAndDelete(req.params.id);

  if (!deletedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({
    message: "User deleted successfully",
  });
});


module.exports = router;