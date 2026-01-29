// backend/src/config/db.js
const mongoose = require("mongoose");

function connectDB() {
  const uri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/nexus_connect";

  if (!uri) {
    console.error("MONGO_URI is not defined in environment variables");
    process.exit(1);
  }

  mongoose
    .connect(uri) // no extra options needed in Mongoose 9+
    .then(() => {
      console.log("MongoDB connected");
    })
    .catch(err => {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
}

module.exports = { connectDB };
