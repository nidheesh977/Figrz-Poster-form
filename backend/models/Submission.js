const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  businessName: {
    type: String,
    required: [true, 'Business Name is required'],
    trim: true,
  },
  ownerName: {
    type: String,
    required: [true, 'Owner/Contact Person Name is required'],
    trim: true,
  },
  whatsappNumber: {
    type: String,
    required: [true, 'WhatsApp Number is required'],
    trim: true,
  },
  businessLocation: {
    type: String,
    required: [true, 'Business Location is required'],
    trim: true,
  },
  businessCategory: {
    type: String,
    required: [true, 'Business Category is required'],
    trim: true,
  },
  logoUrl: {
    type: String,
    default: '',
  },
  selectedPackage: {
    type: String,
    required: [true, 'Selected Package is required'],
    enum: ['Basic', 'Standard', 'Premium'],
  },
  totalEventsSelected: {
    type: Number,
    required: true,
    default: 0,
  },
  selectedEvents: {
    type: Map,
    of: [String],
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Submission', SubmissionSchema);
