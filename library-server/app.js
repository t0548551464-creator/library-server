require('dotenv').config(); // חייב להיות בשורה הראשונה
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const booksRouter = require('./routes/books');
const usersRouter = require('./routes/users');
const { addCurrentDate, printDateOnGet, notFound, errorHandler } = require('./middlewares/custom.middleware');

const app = express();
connectDB();

// פעולות שרצות לפני כל בקשה
app.use(cors());
if ((process.env.NODE_ENV || 'development') === 'development') {
  app.use(morgan('dev'));
}
app.use(express.json());
app.use(express.static('public'));
app.use(addCurrentDate);
app.use(printDateOnGet);

// ניתובים
app.all('/', (req, res) => {
  res.send('Library server is running');
});
app.use('/books', booksRouter);
app.use('/users', usersRouter);

// שגיאות - תמיד בסוף
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});