const mongoose = require('mongoose');

const componentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  content: { type: mongoose.Schema.Types.Mixed, default: {} },
  style: { type: mongoose.Schema.Types.Mixed, default: {} },
  props: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

const pageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true, lowercase: true, trim: true },
  components: [componentSchema]
}, { _id: false });

const seoSchema = new mongoose.Schema({
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  ogImage: { type: String, default: '' },
  canonical: { type: String, default: '' }
}, { _id: false });

const templateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'other' },
  seo: { type: seoSchema, default: {} },
  pages: [pageSchema],
  css: { type: String, default: '' },
  js: { type: String, default: '' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  // Marketplace fields
  price: { type: Number, default: 49 },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  reviews: { type: Number, default: 0 },
  sales: { type: Number, default: 0 },
  author: { type: String, default: 'Official' },
  tags: [{ type: String }]
}, { timestamps: true });

// Auto-generate slug from name if not provided
templateSchema.pre('validate', async function () {
  if (this.isModified('name') || !this.slug) {
    const baseSlug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u00a1-\uffff\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50);
    let slug = baseSlug;
    // Check for uniqueness and append number if needed
    let counter = 1;
    while (await this.constructor.findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter++}`;
    }
    this.slug = slug;
  }
  // Ensure each page has a slug
  if (this.pages && Array.isArray(this.pages)) {
    this.pages.forEach(page => {
      if (!page.slug) {
        const basePageSlug = (page.name || 'page')
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\u00a1-\uffff\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-');
        page.slug = basePageSlug;
      }
    });
  }
});

module.exports = mongoose.model('Template', templateSchema);
