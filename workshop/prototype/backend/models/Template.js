const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  content: { type: mongoose.Schema.Types.Mixed, default: {} },
  style: { type: mongoose.Schema.Types.Mixed, default: {} },
  props: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

const seoSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  canonical: { type: String, default: '' }
}, { _id: false });

const templateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'other' },
  seo: { type: seoSchema, default: {} },
  components: [componentSchema],
  css: { type: String, default: '' },
  js: { type: String, default: '' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true } // optional ownership
}, { timestamps: true });

module.exports = mongoose.model('Template', templateSchema);