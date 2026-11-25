const Joi = require('joi');

const categories = ['עיון', 'ילדים', 'היסטוריה', 'מדע'];

// הוספת ספר
const addBookSchema = Joi.object({
  title: Joi.string().min(2).max(100).required(),
  category: Joi.string().valid(...categories).required(),
  price: Joi.number().positive().max(1000).default(80)
});

// עדכון ספר - לפחות שדה אחד
const updateBookSchema = Joi.object({
  title: Joi.string().min(2).max(100),
  category: Joi.string().valid(...categories),
  price: Joi.number().positive().max(1000)
}).min(1);

// הוספת משתמש
const addUserSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().pattern(/^05\d{8}$/).required()
});

// עדכון משתמש
const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  email: Joi.string().email(),
  phone: Joi.string().pattern(/^05\d{8}$/)
}).min(1);

module.exports = { addBookSchema, updateBookSchema, addUserSchema, updateUserSchema };