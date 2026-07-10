const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const Submission = require('../models/Submission');

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.svg'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, and SVG are allowed.'));
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// @route   POST /api/submissions
// @desc    Submit business details and events
// @access  Public
router.post('/', upload.single('logo'), async (req, res) => {
  try {
    const {
      businessName,
      ownerName,
      whatsappNumber,
      businessLocation,
      businessCategory,
      selectedPackage,
      totalEventsSelected,
      selectedEvents
    } = req.body;

    // Parse selectedEvents if sent as JSON string (common in multipart form-data)
    let parsedSelectedEvents = {};
    if (selectedEvents) {
      try {
        parsedSelectedEvents = typeof selectedEvents === 'string' ? JSON.parse(selectedEvents) : selectedEvents;
      } catch (err) {
        console.error("Error parsing selectedEvents:", err);
      }
    }

    const logoUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const newSubmission = new Submission({
      businessName,
      ownerName,
      whatsappNumber,
      businessLocation,
      businessCategory,
      logoUrl,
      selectedPackage,
      totalEventsSelected: parseInt(totalEventsSelected || 0, 10),
      selectedEvents: parsedSelectedEvents
    });

    await newSubmission.save();

    // Send notifications (Nodemailer)
    try {
      await sendNotificationEmails(newSubmission);
    } catch (mailError) {
      console.error('Failed to send notification email:', mailError.message);
      // Don't crash request if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Submission received successfully!',
      data: newSubmission
    });
  } catch (error) {
    console.error('Submission Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server Error'
    });
  }
});

// Helper function to send email notification
async function sendNotificationEmails(submission) {
  // Create reusable transporter object
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // Check if SMTP details are placeholder or empty
  if (!process.env.SMTP_USER || process.env.SMTP_USER.includes('placeholder')) {
    console.log('SMTP settings are not configured. Skipping email dispatch. Simulation output below:');
    console.log(`Notification sent to: ${process.env.NOTIFICATION_EMAIL || 'info@figrzz.com'}`);
    console.log(`Submittor details: Business: ${submission.businessName}, Owner: ${submission.ownerName}`);
    return;
  }

  // Format events list for email body
  let eventsText = '';
  if (submission.selectedEvents) {
    for (let [category, events] of submission.selectedEvents.entries()) {
      if (events && events.length > 0) {
        eventsText += `\n- ${category}:\n  * ${events.join('\n  * ')}\n`;
      }
    }
  }

  const mailOptions = {
    from: `"Figrzz Web Form" <${process.env.SMTP_USER}>`,
    to: process.env.NOTIFICATION_EMAIL || 'info@figrzz.com',
    subject: `New Poster Calendar Booking: ${submission.businessName}`,
    text: `
      A new Poster Calendar booking has been submitted.

      Business Details:
      ----------------
      Business Name: ${submission.businessName}
      Owner/Contact: ${submission.ownerName}
      WhatsApp: ${submission.whatsappNumber}
      Location: ${submission.businessLocation}
      Category: ${submission.businessCategory}
      Logo Path: ${submission.logoUrl ? `http://localhost:5000${submission.logoUrl}` : 'No Logo Uploaded'}

      Package Details:
      ----------------
      Package: ${submission.selectedPackage}
      Total Events: ${submission.totalEventsSelected}
      
      Selected Events:
      ----------------
      ${eventsText || 'No events selected'}
    `,
  };

  await transporter.sendMail(mailOptions);
}

// GET config (business categories, static categories, specific days)
router.get('/config', async (req, res) => {
  try {
    const BusinessCategory = require('../models/BusinessCategory');
    const StaticCategory = require('../models/StaticCategory');
    const BusinessSpecificDay = require('../models/BusinessSpecificDay');

    const [bizCats, staticCats, specificDays] = await Promise.all([
      BusinessCategory.find({}),
      StaticCategory.find({}),
      BusinessSpecificDay.find({})
    ]);

    // Construct format expected by the frontend
    const businessCategories = bizCats.map(bc => ({ id: bc.id, label: bc.label }));

    const staticCategories = {};
    staticCats.forEach(sc => {
      staticCategories[sc.key] = {
        title: sc.title,
        bullet: sc.bullet,
        events: sc.events
      };
    });

    const businessSpecificDays = {};
    specificDays.forEach(sd => {
      businessSpecificDays[sd.businessCategory] = sd.events;
    });

    res.json({
      success: true,
      data: {
        businessCategories,
        staticCategories,
        businessSpecificDays
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// GET all submissions (for admin view/testing)
router.get('/', async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
