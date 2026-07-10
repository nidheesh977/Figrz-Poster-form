const mongoose = require('mongoose');

const StaticCategorySchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  bullet: { type: String, required: true },
  events: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('StaticCategory', StaticCategorySchema);
