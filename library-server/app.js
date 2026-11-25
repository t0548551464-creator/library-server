const express = require('express');
const app = express();

const validateBody = require('./validate');
const upload = require('./upload');
const { addBookSchema, updateBookSchema, addUserSchema, updateUserSchema } = require('./validations');

app.use(express.json());

// תיקייה סטטית לתמונות
app.use(express.static('public'));

let { books, users } = require('./db');

// בדיקה שהשרת עובד
app.get('/', (req, res) => {
  res.send('Server is running: http://localhost:5000/books');
});

// קבלת כל הספרים וסינון
app.get('/books', (req, res) => {
  let result = [...books];

  if (req.query.title) {
    result = result.filter(b => b.title.includes(req.query.title));
  }

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  res.json(result.slice(startIndex, endIndex));
});

// חיפוש ספר לפי הקוד
app.get('/books/:id', (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));

  if (!book) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }
  res.json(book);
});

// הוספת ספר חדש
app.post('/books', validateBody(addBookSchema), (req, res) => {
  const newBook = {
    id: books.length + 1,
    title: req.body.title,
    category: req.body.category,
    price: req.body.price,
    isBorrowed: false,
    borrowHistory: []
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// עדכון פרטי ספר לפי ID
app.put('/books/:id', validateBody(updateBookSchema), (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));

  if (!book) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }

  Object.assign(book, req.body);
  res.json(book);
});

// השאלת ספר
app.post('/books/:id/borrow', (req, res) => {
  const { customerId } = req.body;
  const book = books.find(b => b.id === parseInt(req.params.id));

  if (!book) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }
  if (book.isBorrowed) {
    return res.status(400).json({ message: "הספר כבר מושאל" });
  }

  book.isBorrowed = true;
  book.borrowHistory.push({
    borrowDate: new Date().toISOString(),
    customerId: customerId
  });

  res.json(book);
});

// החזרת ספר
app.post('/books/:id/return', (req, res) => {
  const book = books.find(b => b.id === parseInt(req.params.id));

  if (!book) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }

  book.isBorrowed = false;
  res.json(book);
});

// מחיקת ספר
app.delete('/books/:id', (req, res) => {
  const index = books.findIndex(b => b.id === parseInt(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }

  books.splice(index, 1);
  res.json({ message: "הספר נמחק בהצלחה" });
});

// העלאת תמונה לספר
app.post('/books/:id/image', (req, res, next) => {
  const book = books.find(b => b.id === parseInt(req.params.id));
  if (!book) {
    return res.status(404).json({ message: "הספר לא נמצא" });
  }
  req.book = book;
  next();
}, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "לא נשלח קובץ" });
  }
  req.book.image = `/images/${req.file.filename}`;
  res.json(req.book);
});

// קבלת כל המשתמשים
app.get('/users', (req, res) => {
  res.json(users);
});

// הוספת משתמש
app.post('/users', validateBody(addUserSchema), (req, res) => {
  const newUser = { id: users.length + 1, ...req.body };
  users.push(newUser);
  res.status(201).json(newUser);
});

// עדכון משתמש
app.put('/users/:id', validateBody(updateUserSchema), (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));

  if (!user) {
    return res.status(404).json({ message: "המשתמש לא נמצא" });
  }

  Object.assign(user, req.body);
  res.json(user);
});

// טיפול בשגיאות - חייב להיות אחרי כל הנתיבים
app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ errors: ['גודל הקובץ חייב להיות עד 1MB'] });
  }
  res.status(err.status || 500).json({ errors: err.errors || [err.message] });
});

// הפעלת השרת
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});