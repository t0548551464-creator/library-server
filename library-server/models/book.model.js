const mongoose = require('mongoose');

// רשימת הקטגוריות המותרות
const CATEGORIES = ['עיון', 'ילדים', 'היסטוריה', 'מדע'];

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
  },
  { _id: false },
);

// השאלה אחת בהיסטוריה של הספר
const borrowSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { _id: false },
);

const bookSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 20, unique: true },
    price: { type: Number, required: true, min: 0 },
    categories: { type: [{ type: String, enum: CATEGORIES }], default: [] },
    supplier: { type: supplierSchema },
    image: { type: String },

    isBorrowed: { type: Boolean, default: false },
    borrows: { type: [borrowSchema], default: [] },
  },
  {
    versionKey: false,
    toJSON: {
      // הלקוח מקבל id במקום _id
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

module.exports = mongoose.model('Book', bookSchema);
module.exports.CATEGORIES = CATEGORIES;