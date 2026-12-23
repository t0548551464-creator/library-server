const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// מספר טלפון ישראלי: נייד או קווי, עם מקף או בלי
const PHONE_REGEX = /^0(5\d|7\d|[23489])-?\d{7}$/;

// ספר אחד שנמצא כרגע אצל המשתמש
const borrowedBookSchema = new mongoose.Schema(
  {
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    name: { type: String, required: true },
    returnDate: { type: Date, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, match: [PHONE_REGEX, 'מספר הטלפון אינו תקין'] },
    password: { type: String, required: true, minlength: 4 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    registrationDate: { type: Date, default: Date.now },
    borrowedBooks: { type: [borrowedBookSchema], default: [] },
  },
  {
    versionKey: false,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.password;
        return ret;
      },
    },
    toObject: {
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.password;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.statics.checkPassword = async function (plainPassword, hashedPassword) {
  return await bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = mongoose.model('User', userSchema);