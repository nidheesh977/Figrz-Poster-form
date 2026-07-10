import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getDb } from './db';
import { sendNotificationEmails } from './email';
import {
  BUSINESS_CATEGORIES,
  STATIC_CATEGORIES,
  BUSINESS_SPECIFIC_DAYS
} from './seedData';

const app = new Hono();

// Enable CORS
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
  credentials: true,
}));

// Auth Middleware
const adminAuth = async (c, next) => {
  try {
    const authHeader = c.req.header('authorization');
    if (!authHeader) {
      return c.json({ success: false, message: 'Authorization header is missing' }, 401);
    }
    const token = authHeader.replace('Bearer ', '').trim();

    const db = getDb(c.env);
    const adminSettings = await db.collection('adminsettings').findOne({ key: 'admin_config' });
    const expectedPasskey = adminSettings ? adminSettings.passkey : 'admin123';

    if (token !== expectedPasskey) {
      return c.json({ success: false, message: 'Invalid passkey' }, 401);
    }

    await next();
  } catch (error) {
    console.error('Authentication Error:', error);
    return c.json({ success: false, message: 'Server authentication error' }, 500);
  }
};

// Health Check
app.get('/', (c) => {
  return c.json({ status: 'ok', message: 'Figrzz Poster Calendar API is running on Cloudflare Workers' });
});

// Serve static logo files from R2
app.get('/uploads/:filename', async (c) => {
  const filename = c.req.param('filename');
  try {
    const object = await c.env.LOGOS_BUCKET.get(filename);
    if (!object) {
      return c.text('File not found', 404);
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000');

    return new Response(object.body, { headers });
  } catch (err) {
    console.error('Error fetching file from R2:', err);
    return c.text('Error retrieving file', 500);
  }
});

/* ==========================================================================
   PUBLIC SUBMISSION ROUTES
   ========================================================================== */

// @route   POST /api/submissions
// @desc    Submit business details and events (with file upload to R2)
app.post('/api/submissions', async (c) => {
  try {
    const body = await c.req.parseBody();
    const {
      businessName,
      ownerName,
      whatsappNumber,
      businessLocation,
      businessCategory,
      selectedPackage,
      totalEventsSelected,
      selectedEvents
    } = body;

    let parsedSelectedEvents = {};
    if (selectedEvents) {
      try {
        parsedSelectedEvents = typeof selectedEvents === 'string'
          ? JSON.parse(selectedEvents)
          : selectedEvents;
      } catch (err) {
        console.error("Error parsing selectedEvents:", err);
      }
    }

    // Handle logo file upload to R2
    const logoFile = body['logo'];
    let logoUrl = '';

    if (logoFile && typeof logoFile !== 'string' && logoFile.size > 0) {
      const ext = logoFile.name.substring(logoFile.name.lastIndexOf('.')) || '.png';
      const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

      await c.env.LOGOS_BUCKET.put(uniqueFilename, logoFile.stream(), {
        httpMetadata: {
          contentType: logoFile.type
        }
      });
      logoUrl = `/uploads/${uniqueFilename}`;
    }

    const newSubmission = {
      businessName,
      ownerName,
      whatsappNumber,
      businessLocation,
      businessCategory,
      logoUrl,
      selectedPackage,
      totalEventsSelected: parseInt(totalEventsSelected || 0, 10),
      selectedEvents: parsedSelectedEvents,
      createdAt: new Date().toISOString()
    };

    const db = getDb(c.env);
    const result = await db.collection('submissions').insertOne(newSubmission);
    newSubmission._id = result.insertedId;

    // Send notifications (Resend HTTP or simulated log)
    try {
      await sendNotificationEmails(c.env, newSubmission);
    } catch (mailError) {
      console.error('Failed to send notification email:', mailError.message);
    }

    return c.json({
      success: true,
      message: 'Submission received successfully!',
      data: newSubmission
    }, 201);
  } catch (error) {
    console.error('Submission Error:', error);
    return c.json({
      success: false,
      message: error.message || 'Server Error'
    }, 500);
  }
});

// @route   GET /api/submissions/config
// @desc    Get configuration (business categories, static categories, specific days)
app.get('/api/submissions/config', async (c) => {
  try {
    const db = getDb(c.env);
    const [bizCats, staticCats, specificDays] = await Promise.all([
      db.collection('businesscategories').find({}),
      db.collection('staticcategories').find({}),
      db.collection('businessspecificdays').find({})
    ]);

    // Format business categories for the frontend
    const businessCategories = bizCats.map(bc => ({ id: bc.id, label: bc.label }));

    // Format static categories
    const staticCategories = {};
    staticCats.forEach(sc => {
      staticCategories[sc.key] = {
        title: sc.title,
        bullet: sc.bullet,
        events: sc.events
      };
    });

    // Format business specific days
    const businessSpecificDays = {};
    specificDays.forEach(sd => {
      businessSpecificDays[sd.businessCategory] = sd.events;
    });

    return c.json({
      success: true,
      data: {
        businessCategories,
        staticCategories,
        businessSpecificDays
      }
    });
  } catch (error) {
    console.error('Config Fetch Error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   GET /api/submissions
// @desc    Get all submissions (public endpoint from original route)
app.get('/api/submissions', async (c) => {
  try {
    const db = getDb(c.env);
    const submissions = await db.collection('submissions').find({}, { createdAt: -1 });
    return c.json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

/* ==========================================================================
   ADMIN ROUTES (PROTECTED)
   ========================================================================== */

// @route   POST /api/admin/login
// @desc    Verify admin passkey
app.post('/api/admin/login', async (c) => {
  try {
    const { passkey } = await c.req.json();
    if (!passkey) {
      return c.json({ success: false, message: 'Passkey is required' }, 400);
    }

    const db = getDb(c.env);
    const adminSettings = await db.collection('adminsettings').findOne({ key: 'admin_config' });
    const expectedPasskey = adminSettings ? adminSettings.passkey : 'admin123';

    if (expectedPasskey !== passkey.trim()) {
      return c.json({ success: false, message: 'Invalid passkey' }, 401);
    }

    return c.json({ success: true, message: 'Authenticated successfully' });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   POST /api/admin/change-passkey
// @desc    Change admin passkey
app.post('/api/admin/change-passkey', adminAuth, async (c) => {
  try {
    const { newPasskey } = await c.req.json();
    if (!newPasskey || newPasskey.trim().length === 0) {
      return c.json({ success: false, message: 'New passkey cannot be empty' }, 400);
    }

    const db = getDb(c.env);
    await db.collection('adminsettings').updateOne(
      { key: 'admin_config' },
      { $set: { passkey: newPasskey.trim() } },
      true // Upsert if not found
    );

    return c.json({ success: true, message: 'Passkey changed successfully' });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   GET /api/admin/submissions
// @desc    Get all submissions
app.get('/api/admin/submissions', adminAuth, async (c) => {
  try {
    const db = getDb(c.env);
    const submissions = await db.collection('submissions').find({}, { createdAt: -1 });
    return c.json({ success: true, data: submissions });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   DELETE /api/admin/submissions/:id
// @desc    Delete a submission (and its R2 logo)
app.delete('/api/admin/submissions/:id', adminAuth, async (c) => {
  try {
    const id = c.req.param('id');
    const db = getDb(c.env);

    // Fetch submission to get logo URL
    const submission = await db.collection('submissions').findOne({ _id: id });
    if (!submission) {
      return c.json({ success: false, message: 'Submission not found' }, 404);
    }

    // Delete associated logo from R2 if exists
    if (submission.logoUrl && submission.logoUrl.startsWith('/uploads/')) {
      const filename = submission.logoUrl.replace('/uploads/', '');
      try {
        await c.env.LOGOS_BUCKET.delete(filename);
      } catch (r2Err) {
        console.error(`Failed to delete logo file ${filename} from R2:`, r2Err);
      }
    }

    await db.collection('submissions').deleteOne({ _id: id });
    return c.json({ success: true, message: 'Submission deleted successfully' });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   GET /api/admin/config
// @desc    Get raw config documents for admin editing
app.get('/api/admin/config', adminAuth, async (c) => {
  try {
    const db = getDb(c.env);
    const [bizCats, staticCats, specificDays] = await Promise.all([
      db.collection('businesscategories').find({}),
      db.collection('staticcategories').find({}),
      db.collection('businessspecificdays').find({})
    ]);
    return c.json({
      success: true,
      data: {
        businessCategories: bizCats,
        staticCategories: staticCats,
        businessSpecificDays: specificDays
      }
    });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   POST /api/admin/business-category
// @desc    Create a business category
app.post('/api/admin/business-category', adminAuth, async (c) => {
  try {
    const { id, label } = await c.req.json();
    if (!id || !label) {
      return c.json({ success: false, message: 'ID and Label are required' }, 400);
    }

    const db = getDb(c.env);
    const existing = await db.collection('businesscategories').findOne({ id });
    if (existing) {
      return c.json({ success: false, message: `Category with ID ${id} already exists` }, 400);
    }

    const newCat = { id, label };
    await db.collection('businesscategories').insertOne(newCat);

    // Initialize business specific day
    const existingSpecific = await db.collection('businessspecificdays').findOne({ businessCategory: id });
    if (!existingSpecific) {
      await db.collection('businessspecificdays').insertOne({ businessCategory: id, events: [] });
    }

    return c.json({ success: true, data: newCat }, 201);
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   PUT /api/admin/business-category/:id
// @desc    Update a business category
app.put('/api/admin/business-category/:id', adminAuth, async (c) => {
  try {
    const id = c.req.param('id');
    const { label } = await c.req.json();
    if (!label) {
      return c.json({ success: false, message: 'Label is required' }, 400);
    }

    const db = getDb(c.env);
    const cat = await db.collection('businesscategories').findOne({ id });
    if (!cat) {
      return c.json({ success: false, message: 'Category not found' }, 404);
    }

    await db.collection('businesscategories').updateOne(
      { id },
      { $set: { label } }
    );
    cat.label = label;

    return c.json({ success: true, data: cat });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   DELETE /api/admin/business-category/:id
// @desc    Delete a business category
app.delete('/api/admin/business-category/:id', adminAuth, async (c) => {
  try {
    const id = c.req.param('id');
    const db = getDb(c.env);

    const cat = await db.collection('businesscategories').findOne({ id });
    if (!cat) {
      return c.json({ success: false, message: 'Category not found' }, 404);
    }

    await db.collection('businesscategories').deleteOne({ id });
    await db.collection('businessspecificdays').deleteOne({ businessCategory: id });

    return c.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   PUT /api/admin/static-category/:key
// @desc    Update static category events
app.put('/api/admin/static-category/:key', adminAuth, async (c) => {
  try {
    const key = c.req.param('key');
    const { title, bullet, events } = await c.req.json();
    if (!title || !bullet || !Array.isArray(events)) {
      return c.json({ success: false, message: 'Title, Bullet and Events (array) are required' }, 400);
    }

    const db = getDb(c.env);
    const cat = await db.collection('staticcategories').findOne({ key });
    if (!cat) {
      return c.json({ success: false, message: 'Static category not found' }, 404);
    }

    await db.collection('staticcategories').updateOne(
      { key },
      { $set: { title, bullet, events } }
    );
    cat.title = title;
    cat.bullet = bullet;
    cat.events = events;

    return c.json({ success: true, data: cat });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// @route   PUT /api/admin/business-specific-day/:businessCategory
// @desc    Update business specific day events
app.put('/api/admin/business-specific-day/:businessCategory', adminAuth, async (c) => {
  try {
    const businessCategory = c.req.param('businessCategory');
    const { events } = await c.req.json();
    if (!Array.isArray(events)) {
      return c.json({ success: false, message: 'Events must be an array' }, 400);
    }

    const db = getDb(c.env);
    await db.collection('businessspecificdays').updateOne(
      { businessCategory },
      { $set: { events } },
      true // Upsert if not found
    );

    return c.json({ success: true, data: { businessCategory, events } });
  } catch (error) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

/* ==========================================================================
   ON-DEMAND SEEDING ROUTE
   ========================================================================== */

// @route   POST /api/admin/seed
// @desc    Seed database with default categories if they are empty
app.post('/api/admin/seed', async (c) => {
  try {
    const db = getDb(c.env);

    // 1. Seed Business Categories
    const bizCount = await db.collection('businesscategories').countDocuments();
    let bizSeeded = false;
    if (bizCount === 0) {
      await db.collection('businesscategories').insertMany(BUSINESS_CATEGORIES);
      bizSeeded = true;
    }

    // 2. Seed Static Categories
    const staticCount = await db.collection('staticcategories').countDocuments();
    let staticSeeded = false;
    if (staticCount === 0) {
      const staticData = Object.keys(STATIC_CATEGORIES).map(key => ({
        key,
        title: STATIC_CATEGORIES[key].title,
        bullet: STATIC_CATEGORIES[key].bullet,
        events: STATIC_CATEGORIES[key].events
      }));
      await db.collection('staticcategories').insertMany(staticData);
      staticSeeded = true;
    }

    // 3. Seed Business Specific Days
    const specificCount = await db.collection('businessspecificdays').countDocuments();
    let specificSeeded = false;
    if (specificCount === 0) {
      const specificData = Object.keys(BUSINESS_SPECIFIC_DAYS).map(businessCategory => ({
        businessCategory,
        events: BUSINESS_SPECIFIC_DAYS[businessCategory]
      }));
      await db.collection('businessspecificdays').insertMany(specificData);
      specificSeeded = true;
    }

    // 4. Seed Admin Settings
    const adminCount = await db.collection('adminsettings').countDocuments();
    let adminSeeded = false;
    if (adminCount === 0) {
      await db.collection('adminsettings').insertOne({
        key: 'admin_config',
        passkey: 'admin123'
      });
      adminSeeded = true;
    }

    return c.json({
      success: true,
      message: 'Seeding check completed.',
      seeded: {
        businessCategories: bizSeeded,
        staticCategories: staticSeeded,
        businessSpecificDays: specificSeeded,
        adminSettings: adminSeeded
      }
    });
  } catch (error) {
    console.error('Seeding Error:', error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

export default app;
