const express = require('express');
const router = express.Router();
const AdminSettings = require('../models/AdminSettings');
const Submission = require('../models/Submission');
const BusinessCategory = require('../models/BusinessCategory');
const StaticCategory = require('../models/StaticCategory');
const BusinessSpecificDay = require('../models/BusinessSpecificDay');

// Middleware to authenticate admin requests using the passkey
const adminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: 'Authorization header is missing' });
    }
    const token = authHeader.replace('Bearer ', '').trim();
    const adminSettings = await AdminSettings.findOne({ key: 'admin_config' });
    if (!adminSettings || adminSettings.passkey !== token) {
      return res.status(401).json({ success: false, message: 'Invalid passkey' });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server authentication error' });
  }
};

// @route   POST /api/admin/login
// @desc    Verify admin passkey
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { passkey } = req.body;
    if (!passkey) {
      return res.status(400).json({ success: false, message: 'Passkey is required' });
    }
    const adminSettings = await AdminSettings.findOne({ key: 'admin_config' });
    if (!adminSettings || adminSettings.passkey !== passkey.trim()) {
      return res.status(401).json({ success: false, message: 'Invalid passkey' });
    }
    res.json({ success: true, message: 'Authenticated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/change-passkey
// @desc    Change admin passkey
// @access  Private
router.post('/change-passkey', adminAuth, async (req, res) => {
  try {
    const { newPasskey } = req.body;
    if (!newPasskey || newPasskey.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'New passkey cannot be empty' });
    }
    
    let adminSettings = await AdminSettings.findOne({ key: 'admin_config' });
    if (!adminSettings) {
      adminSettings = new AdminSettings({ key: 'admin_config' });
    }
    
    adminSettings.passkey = newPasskey.trim();
    await adminSettings.save();
    
    res.json({ success: true, message: 'Passkey changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/submissions
// @desc    Get all submissions
// @access  Private
router.get('/submissions', adminAuth, async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 });
    res.json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/admin/submissions/:id
// @desc    Delete a submission
// @access  Private
router.delete('/submissions/:id', adminAuth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }
    await submission.deleteOne();
    res.json({ success: true, message: 'Submission deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/config
// @desc    Get raw config documents
// @access  Private
router.get('/config', adminAuth, async (req, res) => {
  try {
    const [bizCats, staticCats, specificDays] = await Promise.all([
      BusinessCategory.find({}),
      StaticCategory.find({}),
      BusinessSpecificDay.find({})
    ]);
    res.json({
      success: true,
      data: {
        businessCategories: bizCats,
        staticCategories: staticCats,
        businessSpecificDays: specificDays
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/business-category
// @desc    Create a business category
// @access  Private
router.post('/business-category', adminAuth, async (req, res) => {
  try {
    const { id, label } = req.body;
    if (!id || !label) {
      return res.status(400).json({ success: false, message: 'ID and Label are required' });
    }
    
    // Check if ID already exists
    const existing = await BusinessCategory.findOne({ id });
    if (existing) {
      return res.status(400).json({ success: false, message: `Category with ID ${id} already exists` });
    }
    
    const newCat = new BusinessCategory({ id, label });
    await newCat.save();
    
    // Also initialize an empty array in BusinessSpecificDay for this category
    const existingSpecific = await BusinessSpecificDay.findOne({ businessCategory: id });
    if (!existingSpecific) {
      await BusinessSpecificDay.create({ businessCategory: id, events: [] });
    }
    
    res.status(201).json({ success: true, data: newCat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/business-category/:id
// @desc    Update a business category
// @access  Private
router.put('/business-category/:id', adminAuth, async (req, res) => {
  try {
    const { label } = req.body;
    if (!label) {
      return res.status(400).json({ success: false, message: 'Label is required' });
    }
    
    const cat = await BusinessCategory.findOne({ id: req.params.id });
    if (!cat) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    
    cat.label = label;
    await cat.save();
    
    res.json({ success: true, data: cat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/admin/business-category/:id
// @desc    Delete a business category
// @access  Private
router.delete('/business-category/:id', adminAuth, async (req, res) => {
  try {
    const cat = await BusinessCategory.findOne({ id: req.params.id });
    if (!cat) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    
    await cat.deleteOne();
    
    // Clean up associated business specific day
    await BusinessSpecificDay.deleteOne({ businessCategory: req.params.id });
    
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/static-category/:key
// @desc    Update static category events
// @access  Private
router.put('/static-category/:key', adminAuth, async (req, res) => {
  try {
    const { title, bullet, events } = req.body;
    if (!title || !bullet || !Array.isArray(events)) {
      return res.status(400).json({ success: false, message: 'Title, Bullet and Events (array) are required' });
    }
    
    const cat = await StaticCategory.findOne({ key: req.params.key });
    if (!cat) {
      return res.status(404).json({ success: false, message: 'Static category not found' });
    }
    
    cat.title = title;
    cat.bullet = bullet;
    cat.events = events;
    await cat.save();
    
    res.json({ success: true, data: cat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/business-specific-day/:businessCategory
// @desc    Update business specific day events
// @access  Private
router.put('/business-specific-day/:businessCategory', adminAuth, async (req, res) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events)) {
      return res.status(400).json({ success: false, message: 'Events must be an array' });
    }
    
    let specificDay = await BusinessSpecificDay.findOne({ businessCategory: req.params.businessCategory });
    if (!specificDay) {
      // If it doesn't exist, create it
      specificDay = new BusinessSpecificDay({
        businessCategory: req.params.businessCategory,
        events: events
      });
    } else {
      specificDay.events = events;
    }
    
    await specificDay.save();
    res.json({ success: true, data: specificDay });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
