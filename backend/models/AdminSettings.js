const mongoose = require('mongoose');

const AdminSettingsSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    default: 'admin_config'
  },
  passkey: {
    type: String,
    required: true,
    default: 'admin123'
  }
}, { timestamps: true });

module.exports = mongoose.model('AdminSettings', AdminSettingsSchema);
