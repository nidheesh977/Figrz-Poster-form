const mongoose = require('mongoose');

const BusinessSpecificDaySchema = new mongoose.Schema({
  businessCategory: { type: String, required: true, unique: true },
  events: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('BusinessSpecificDay', BusinessSpecificDaySchema);
