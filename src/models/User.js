'use strict';

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  displayName: { type: String, required: true, trim: true },
  role: { type: String, enum: ['writer', 'editor', 'admin'], default: 'writer' },
  bio: { type: String, maxlength: 500 },
  avatarUrl: String,
  socialLinks: {
    twitter: String,
    linkedin: String,
    website: String,
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.toSafeObject = function () {
  const { passwordHash, __v, ...safe } = this.toObject();
  return safe;
};

module.exports = mongoose.model('User', userSchema);
