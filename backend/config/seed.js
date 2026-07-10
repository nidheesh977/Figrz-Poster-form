const BusinessCategory = require('../models/BusinessCategory');
const StaticCategory = require('../models/StaticCategory');
const BusinessSpecificDay = require('../models/BusinessSpecificDay');
const AdminSettings = require('../models/AdminSettings');

const BUSINESS_CATEGORIES = [
  { id: 'healthcare', label: 'Healthcare / Clinic / Pharmacy' },
  { id: 'gym', label: 'Gym / Fitness' },
  { id: 'tourism', label: 'Tourism / Resort / Photography / Events' },
  { id: 'restaurant', label: 'Restaurant / Café' },
  { id: 'retail', label: 'Retail / Supermarket' },
  { id: 'textile', label: 'Textile / Fashion / Jewellery / Salon / Beauty' },
  { id: 'school', label: 'School / College / Academy / Tuition' },
  { id: 'construction', label: 'Construction / Hardware' },
  { id: 'tea', label: 'Tea / Organic / Agriculture' },
  { id: 'electronics', label: 'Electronics / Mobile' },
  { id: 'pet', label: 'Pet / Veterinary' },
  { id: 'finance', label: 'Finance / Tax / CA' }
];

const STATIC_CATEGORIES = {
  majorFestivals: {
    title: 'Major Indian Festivals',
    bullet: '🎉',
    events: [
      'New Year', 'Pongal', 'Ramzan / Eid al-Fitr', 'Easter', 'Vishu',
      'Bakrid / Eid al-Adha', 'Muharram', 'Onam', 'Deepavali', 'Christmas'
    ]
  },
  regionalFestivals: {
    title: 'Regional Festivals',
    bullet: '🌾',
    events: [
      'Mattu Pongal', 'Kaanum Pongal', 'Thaipusam', 'Tamil New Year / Puthandu',
      'Aadi Perukku', 'Vinayagar Chaturthi', 'Saraswati Pooja', 'Ayudha Pooja',
      'Karthigai Deepam', 'Kannada Rajyotsava', 'Kerala Piravi', 'Maha Shivaratri',
      'Holi', 'Krishna Janmashtami', 'Navratri', 'Milad-un-Nabi', 'Good Friday', 'Akshaya Tritiya'
    ]
  },
  nationalCelebrations: {
    title: 'National Celebrations',
    bullet: '🇮🇳',
    events: [
      'Republic Day', 'Independence Day', 'Gandhi Jayanti', 'Labour Day',
      'Teachers\' Day', 'Children\'s Day'
    ]
  },
  universalDays: {
    title: 'Universal Special Days',
    bullet: '🌍',
    events: [
      'Women\'s Day', 'Mother\'s Day', 'Father\'s Day', 'Environment Day',
      'Yoga Day', 'Friendship Day'
    ]
  }
};

const BUSINESS_SPECIFIC_DAYS = {
  healthcare: [
    'World Health Day — April 7', 'National Doctors\' Day — July 1', 'International Nurses Day — May 12',
    'World Cancer Day — February 4', 'World Kidney Day — Second Thursday of March', 'World Tuberculosis Day — March 24',
    'World Oral Health Day — March 20', 'World Malaria Day — April 25', 'World Immunization Week — April 24–30',
    'World No Tobacco Day — May 31', 'World Blood Donor Day — June 14', 'World Hepatitis Day — July 28',
    'World Patient Safety Day — September 17', 'World Physiotherapy Day — September 8', 'World Pharmacist Day — September 25',
    'World Heart Day — September 29', 'World Alzheimer\'s Day — September 21', 'Breast Cancer Awareness Month — October',
    'World Mental Health Day — October 10', 'World Stroke Day — October 29', 'World Diabetes Day — November 14',
    'World AIDS Day — December 1', 'World Antibiotic Awareness Week — November 18–24'
  ],
  gym: [
    'World Health Day — April 7', 'World Physical Activity Day — April 6', 'National Sports Day — August 29',
    'World Heart Day — September 29', 'World Mental Health Day — October 10', 'National Nutrition Week — September 1–7',
    'World Obesity Day — March 4', 'World No Tobacco Day — May 31', 'World Diabetes Day — November 14',
    'International Self-Care Day — July 24', 'World Meditation Day — May 21', 'World No Alcohol Day — October 2',
    'World Spine Day — October 16', 'World Sleep Day — Third Friday of March'
  ],
  tourism: [
    'World Tourism Day — September 27', 'World Wildlife Day — March 3', 'World Heritage Day — April 18',
    'World Migratory Bird Day — Second Saturday of May', 'World Bee Day — May 20', 'World Bicycle Day — June 3',
    'World Rainforest Day — June 22', 'International Tiger Day — July 29', 'World Nature Conservation Day — July 28',
    'World Elephant Day — August 12', 'World Photography Day — August 19', 'World Forest Day — March 21',
    'International Mountain Day — December 11', 'World Ecotourism Day — May 26', 'World Animal Day — October 4',
    'World Art Day — April 15', 'World Music Day — June 21', 'World Film / Cinema Day — October 16'
  ],
  restaurant: [
    'World Milk Day — June 1', 'World Chocolate Day — July 7', 'World Ice Cream Day — Third Sunday of July',
    'World Vegan Day — November 1', 'World Vegetarian Day — October 1', 'International Coffee Day — October 1',
    'World Pasta Day — October 25', 'World Sandwich Day — November 3', 'World Bread Day — October 16',
    'International Cake Day — November 26', 'World Egg Day — Second Friday of October', 'World Baking Day — May 17',
    'International Pizza Day — February 9', 'World Burger Day — May 28', 'International Tea Day — May 21',
    'World Street Food Day — June 9', 'World Soup Day — February 4'
  ],
  retail: [
    'World Consumer Rights Day — March 15', 'Back-to-School Season — June / July', 'National MSMEs Day — June 27',
    'World Quality Day — Second Thursday of November', 'World Savings Day — October 31', 'World Standardization Day — October 14',
    'National Handloom Day — August 7'
  ],
  textile: [
    'World Cotton Day — October 7', 'National Handloom Day — August 7', 'World Sewing Day — April 25',
    'International Jewellery Day — June 19', 'Wedding Season — November to February', 'World Beauty Day — September 9',
    'International Self-Care Day — July 24', 'World Hair Day — October 1', 'National Lipstick Day — July 29',
    'International Hairdresser Day — July 1', 'Bridal Season — November to March', 'Akshaya Tritiya — April / May',
    'Dhanteras — Before Diwali'
  ],
  school: [
    'National Science Day — February 28', 'National Youth Day — January 12', 'World Book Day — April 23',
    'National Technology Day — May 11', 'National Mathematics Day — December 22', 'International Literacy Day — September 8',
    'World Students\' Day — October 15', 'National Education Day — November 11', 'World Statistics Day — October 20',
    'Admission Open Season — March / April', 'Exam Motivation Season — February / March', 'Graduation / Result Season — May / June'
  ],
  construction: [
    'Engineers\' Day — September 15', 'Vishwakarma Puja — September 17', 'National Safety Day — March 4',
    'World Habitat Day — First Monday of October', 'World Architecture Day — First Monday of October', 'World Standards Day — October 14',
    'World Green Building Day — September', 'National Road Safety Week — January 11–17'
  ],
  tea: [
    'International Tea Day — May 21', 'World Soil Day — December 5', 'World Bee Day — May 20',
    'World Biodiversity Day — May 22', 'World Forest Day — March 21', 'World Water Day — March 22',
    'Farmers\' Day / Kisan Diwas — December 23', 'World Vegan Day — November 1', 'World Vegetarian Day — October 1',
    'International Day of Plant Health — May 12', 'World Organic Day — September', 'Tea Harvest Season — Nilgiris Specific',
    'Monsoon Planting Season — June / July'
  ],
  electronics: [
    'National Technology Day — May 11', 'World Computer Literacy Day — December 2', 'World Telecommunications Day — May 17',
    'Safer Internet Day — Second Tuesday of February', 'World IP Day — April 26', 'International E-Waste Day — October 14',
    'World Innovation Day — April 21', 'Back-to-School Tech Season — June / July', 'New Year Gadget Season — December / January'
  ],
  pet: [
    'World Veterinary Day — Last Saturday of April', 'World Animal Day — October 4', 'International Dog Day — August 26',
    'International Cat Day — August 8', 'World Rabies Day — September 28', 'World Zoonoses Day — July 6',
    'World Parrot Day — May 31', 'National Pet Day — April 11', 'World Elephant Day — August 12',
    'World Turtle Day — May 23', 'International Homeless Animals Day — Third Saturday of August'
  ],
  finance: [
    'New Financial Year — April 1', 'Income Tax Filing Season — July', 'Financial Literacy Week — February / March (RBI)',
    'CA Day / Chartered Accountants Day — July 1', 'MSME Day — June 27', 'World Savings Day — October 31',
    'Insurance Awareness Day — June 28', 'World Consumer Rights Day — March 15', 'Global Money Week — March',
    'World Investor Week — October'
  ]
};

const seedDatabase = async () => {
  try {
    // 1. Seed Business Categories
    const bizCount = await BusinessCategory.countDocuments();
    if (bizCount === 0) {
      console.log('Seeding Business Categories to MongoDB...');
      await BusinessCategory.insertMany(BUSINESS_CATEGORIES);
      console.log('Business Categories successfully seeded!');
    }

    // 2. Seed Static Categories
    const staticCount = await StaticCategory.countDocuments();
    if (staticCount === 0) {
      console.log('Seeding Static Categories to MongoDB...');
      const staticData = Object.keys(STATIC_CATEGORIES).map(key => ({
        key,
        title: STATIC_CATEGORIES[key].title,
        bullet: STATIC_CATEGORIES[key].bullet,
        events: STATIC_CATEGORIES[key].events
      }));
      await StaticCategory.insertMany(staticData);
      console.log('Static Categories successfully seeded!');
    }

    // 3. Seed Business Specific Days
    const specificCount = await BusinessSpecificDay.countDocuments();
    if (specificCount === 0) {
      console.log('Seeding Business Specific Days to MongoDB...');
      const specificData = Object.keys(BUSINESS_SPECIFIC_DAYS).map(businessCategory => ({
        businessCategory,
        events: BUSINESS_SPECIFIC_DAYS[businessCategory]
      }));
      await BusinessSpecificDay.insertMany(specificData);
      console.log('Business Specific Days successfully seeded!');
    }

    // 4. Seed Admin Settings
    const adminCount = await AdminSettings.countDocuments();
    if (adminCount === 0) {
      console.log('Seeding Default Admin Settings to MongoDB...');
      await AdminSettings.create({
        key: 'admin_config',
        passkey: 'admin123'
      });
      console.log('Default Admin Settings successfully seeded!');
    }

  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
};

module.exports = seedDatabase;
