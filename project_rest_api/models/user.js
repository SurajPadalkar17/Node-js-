const mongoose = require("mongoose");


/* =========================
   SCHEMA & MODEL
========================= */
const userSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
    },
    last_name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    gender : {
        type: String,
    },
    jobTitle: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);


module.exports = User;  