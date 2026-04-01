require('dotenv').config();
const mongoose = require('mongoose');
const { generateTemplates } = require('./templateGenerator');
const Template = require('../models/Template');

async function run() {
  try {
    // Simple connection – no deprecated options
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/landing_page';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected to', mongoURI);

    const shouldClear = true;
    if (shouldClear) {
      const count = await Template.deleteMany({});
      console.log(`🧹 Cleared ${count.deletedCount} existing templates`);
    }

    const count = 150;
    const templates = generateTemplates(count);
    await Template.insertMany(templates);
    console.log(`✅ Inserted ${templates.length} templates`);

    const categories = {};
    templates.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + 1;
    });
    console.log('📊 Categories:', categories);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding templates:', error);
    process.exit(1);
  }
}

run();
