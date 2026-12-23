const Joi = require('joi');
const { CATEGORIES } = require('./models/book.model');

const phone = Joi.string().pattern(/^0(5\d|7\d|[23489])-?\d{7}$/);

const supplier = Joi.object({
  name: Joi.string(),
  phone: Joi.string(),
  email: Joi.string().email(),
});

// הוספת ספר
const addBookSchema = Joi.object({
  name: Joi.string().min(2).max(20).required(),
  price: Joi.number().positive().max(1000).default(80),
  categories: Joi.array().items(Joi.string().valid(...CATEGORIES)),
  supplier,
});

// עדכון ספר - לפחות שדה אחד
const updateBookSchema = Joi.object({
  name: Joi.string().min(2).max(20),
  price: Joi.number().positive().max(1000),
  categories: Joi.array().items(Joi.string().valid(...CATEGORIES)),
  supplier,
}).min(1);

// הרשמת משתמש
const addUserSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(4).required(),
  phone: phone.required(),
  role: Joi.string().valid('user', 'admin'),
});

// עדכון משתמש - לפחות שדה אחד
const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  email: Joi.string().email(),
  password: Joi.string().min(4),
  phone,
}).min(1);

module.exports = { addBookSchema, updateBookSchema, addUserSchema, updateUserSchema };