const mongoose = require('mongoose');

// הכתובת מגיעה מקובץ .env, ואם היא חסרה - מסד מקומי במחשב
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library-server';

// יצירת פונקציית התחברות למסד הנתונים
const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB successfully!');
    } catch (err) {
        console.error('Failed to connect to MongoDB:', err.message);
    }
};

// ייצוא הפונקציה כדי שנוכל להשתמש בה בקובץ הראשי
module.exports = connectDB;