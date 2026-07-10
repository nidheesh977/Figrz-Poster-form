const mongoose = require('mongoose');

const BusinessCategorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  label: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('BusinessCategory', BusinessCategorySchema);
