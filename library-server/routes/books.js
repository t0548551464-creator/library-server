const express = require('express');
const {
  getAllBooks,
  getBookById,
  getBooksByCategory,
  addBook,
  updateBook,
  borrowBook,
  returnBook,
  deleteBook,
  uploadBookImage,
} = require('../controllers/books.controller');
const { checkAuth, checkAdminOrSameUser } = require('../middlewares/auth.middleware');
const validateBody = require('../validate');
const upload = require('../upload');
const { addBookSchema, updateBookSchema } = require('../validations');

const router = express.Router();

router.get('/', getAllBooks);
router.get('/category/:category', getBooksByCategory); // חייב להיות לפני /:id
router.get('/:id', getBookById);
router.post('/', validateBody(addBookSchema), addBook);
router.put('/:id', validateBody(updateBookSchema), updateBook);
router.patch('/:id', validateBody(updateBookSchema), updateBook);
router.patch('/:id/borrow', checkAuth, checkAdminOrSameUser, borrowBook);
router.patch('/:id/return', returnBook);
router.post('/:id/image', upload.single('image'), uploadBookImage);
router.delete('/:id', deleteBook);

module.exports = router;