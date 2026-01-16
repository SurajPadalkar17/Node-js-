const mongoose = require("mongoose");

async function connectMongoDB() {
    return mongoose.connect("mongodb://127.0.0.1:27017/Youtubeapp");

}

mongoose
  .connect("mongodb://127.0.0.1:27017/Youtubeapp")
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });


module.exports = {
    connectMongoDB,
}