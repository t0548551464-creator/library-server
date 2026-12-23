const multer = require('multer');
const path = require('path');
const fs = require('fs');

// יוצר את תיקיית התמונות אם היא לא קיימת
fs.mkdirSync('public/images', { recursive: true });

// איפה לשמור ואיך לקרוא לקובץ
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images');
  },
  filename: (req, file, cb) => {
    const fileName = `${req.params.id}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, fileName);
  }
});

// רק תמונות
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    const err = new Error('אפשר להעלות רק קבצי תמונה');
    err.status = 400;
    cb(err);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 1024 * 1024 } // 1MB
});

module.exports = upload;