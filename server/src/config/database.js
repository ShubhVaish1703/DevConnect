const mongoose = require('mongoose')
const MONGO_URI = process.env.DATABASE_URL;

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Database connection established..")
    }
    catch (err) {
        console.error("Database connection failed: ", err);
    }
}

module.exports = connectDB;