const mongoose = require('mongoose');
const Book = require('../models/book.model');
const User = require('../models/user.model');

const MAX_BOOKS = 3;    // כמה ספרים מותר למשתמש להחזיק בבת אחת
const BORROW_DAYS = 14; // לכמה ימים משאילים ספר

const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const EDITABLE_FIELDS = ['name', 'price', 'categories', 'supplier'];

const pickEditable = (body = {}) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) data[field] = body[field];
  });
  return data;
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAllBooks = async (req, res, next) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const { name } = req.query;

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
    return next(httpError(400, 'page and limit must be positive whole numbers'));
  }

  const filter = typeof name === 'string' && name.trim() !== ''
    ? { name: { $regex: escapeRegex(name.trim()), $options: 'i' } }
    : {};

  try {
    const [books, totalItems] = await Promise.all([
      Book.find(filter).skip((page - 1) * limit).limit(limit),
      Book.countDocuments(filter),
    ]);

    res.json({
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      books,
    });
  } catch (error) {
    next(error);
  }
};

const getBookById = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(httpError(400, `"${id}" is not a valid book code`));
  }

  try {
    const book = await Book.findById(id);
    if (!book) {
      return next(httpError(404, `Book ${id} not found`));
    }
    res.json(book);
  } catch (error) {
    next(error);
  }
};

const addBook = async (req, res, next) => {
  try {
    const book = await Book.create(pickEditable(req.body));
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(httpError(400, `"${id}" is not a valid book code`));
  }

  const body = req.body || {};
  const blockedFields = Object.keys(body).filter((field) => !EDITABLE_FIELDS.includes(field));
  if (blockedFields.length > 0) {
    return next(httpError(400, `These fields cannot be updated here: ${blockedFields.join(', ')}`));
  }

  const updates = pickEditable(body);
  let update;

  if (req.method === 'PUT') {
    const missing = ['name', 'price'].filter((field) => updates[field] === undefined);
    if (missing.length > 0) {
      return next(httpError(400, `PUT needs all the book details. Missing: ${missing.join(', ')}`));
    }
    update = { $set: { categories: [], ...updates } };
    if (updates.supplier === undefined) {
      update.$unset = { supplier: 1 };
    }
  } else {
    if (Object.keys(updates).length === 0) {
      return next(httpError(400, 'Send at least one field to update'));
    }
    update = { $set: updates };
  }

  try {
    const book = await Book.findByIdAndUpdate(id, update, { returnDocument: 'after', runValidators: true });
    if (!book) {
      return next(httpError(404, `Book ${id} not found`));
    }
    res.json(book);
  } catch (error) {
    next(error);
  }
};

const getBooksByCategory = async (req, res, next) => {
  try {
    const books = await Book.find({ categories: req.params.category });
    res.json(books);
  } catch (error) {
    next(error);
  }
};

// מסיר ספר מרשימת הספרים של מי שמחזיק בו כרגע
const removeFromUser = async (bookId) => {
  const user = await User.findOne({ 'borrowedBooks.bookId': bookId });
  if (!user) return;
  user.borrowedBooks = user.borrowedBooks.filter((b) => !b.bookId.equals(bookId));
  await user.save();
};

const borrowBook = async (req, res, next) => {
  const { id } = req.params;
  const { userId } = req.body || {};

  if (!mongoose.isValidObjectId(id)) {
    return next(httpError(400, `"${id}" is not a valid book code`));
  }
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return next(httpError(400, 'A valid userId is required'));
  }

  try {
    // 1. האם המשתמש קיים, והאם מותר לו עוד ספר
    const user = await User.findById(userId);
    if (!user) {
      return next(httpError(404, `User ${userId} not found`));
    }
    if (user.borrowedBooks.length >= MAX_BOOKS) {
      return next(httpError(409, `A user can borrow up to ${MAX_BOOKS} books`));
    }

    // 2. סימון הספר כמושאל - רק אם הוא פנוי - והוספה להיסטוריה
    const book = await Book.findOneAndUpdate(
      { _id: id, isBorrowed: false },
      {
        $set: { isBorrowed: true },
        $push: { borrows: { date: new Date(), userId } },
      },
      { returnDocument: 'after' }
    );

    if (!book) {
      const exists = await Book.exists({ _id: id });
      if (!exists) {
        return next(httpError(404, `Book ${id} not found`));
      }
      return next(httpError(409, `Book ${id} is already borrowed`));
    }

    // 3. הוספת הספר לרשימה של המשתמש
    const returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + BORROW_DAYS);
    await User.updateOne(
      { _id: userId },
      { $push: { borrowedBooks: { bookId: book._id, name: book.name, returnDate } } }
    );

    res.json(book);
  } catch (error) {
    next(error);
  }
};

const returnBook = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(httpError(400, `"${id}" is not a valid book code`));
  }

  try {
    const book = await Book.findOneAndUpdate(
      { _id: id, isBorrowed: true },
      { $set: { isBorrowed: false } },
      { returnDocument: 'after' }
    );

    if (!book) {
      const exists = await Book.exists({ _id: id });
      if (!exists) {
        return next(httpError(404, `Book ${id} not found`));
      }
      return next(httpError(409, `Book ${id} is not borrowed`));
    }

    // הסרת הספר מהרשימה של מי שהחזיק בו. ההיסטוריה בספר נשארת
    await removeFromUser(book._id);

    res.json(book);
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(httpError(400, `"${id}" is not a valid book code`));
  }

  try {
    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return next(httpError(404, `Book ${id} not found`));
    }

    await removeFromUser(book._id);

    res.json({ message: `Book ${id} deleted`, book });
  } catch (error) {
    next(error);
  }
};

const uploadBookImage = async (req, res, next) => {
  if (!req.file) {
    return next(httpError(400, 'לא נשלח קובץ'));
  }

  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: { image: `/images/${req.file.filename}` } },
      { returnDocument: 'after' }
    );
    if (!book) {
      return next(httpError(404, `Book ${req.params.id} not found`));
    }
    res.json(book);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBooks,
  getBookById,
  getBooksByCategory,
  addBook,
  updateBook,
  borrowBook,
  returnBook,
  deleteBook,
  uploadBookImage,
};