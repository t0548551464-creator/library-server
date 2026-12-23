// מוסיף לכל בקשה את התאריך הנוכחי
const addCurrentDate = (req, res, next) => {
  req.currentDate = new Date();
  next();
};

// מדפיס את התאריך, רק בבקשות GET
const printDateOnGet = (req, res, next) => {
  if (req.method === 'GET') {
    console.log('GET request at:', req.currentDate.toLocaleString('he-IL'));
  }
  next();
};

// מגיעים לכאן רק אם אף ניתוב לא התאים
const notFound = (req, res, next) => {
  const error = new Error(`Route ${req.method} ${req.originalUrl} not found`);
  error.status = 404;
  next(error);
};

// טיפול כללי בשגיאות
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.errors && Array.isArray(err.errors) ? err.errors : err.message;

  if (err.name === 'ValidationError') status = 400; // בדיקת תקינות של mongoose
  if (err.name === 'CastError') status = 400;       // קוד לא תקין
  if (err.code === 11000) {
    status = 409;
    message = 'הערך כבר קיים במערכת';
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'גודל הקובץ חייב להיות עד 1MB';
  }

  res.status(status).json({ error: message, type: 'server error' });
};

module.exports = { addCurrentDate, printDateOnGet, notFound, errorHandler };
