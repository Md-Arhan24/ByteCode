const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      // NEW: not required for Google users
      required: [function () { return !this.googleId; }, 'Password is required'],
      minlength: 8,
      select: false, // never returned unless explicitly requested
    },
    // NEW: sparse lets many users have no googleId
    googleId: { type: String, unique: true, sparse: true },
    // NEW
    avatar: { type: String },
    streak: {
      curr_streak: { type: Number, default: 0 },
      longest_streak: { type: Number, default: 0 },
      lastActivityDate: { type: Date, default: null },
    },
    customeQuote:{
      type:String,
      trim:true,
      maxlenght:200,
      default:"Small steps every day lead to big result"
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// used in the login controller to compare the typed password with the saved hash
userSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) return false; // NEW: Google-only accounts have no password
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);