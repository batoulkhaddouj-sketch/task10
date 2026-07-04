const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  filename: String,
  path: String,
  url: String, // سيستخدم للروابط السحابية
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Image', imageSchema);