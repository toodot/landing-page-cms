const express = require('express');
const router = express.Router();
const Template = require('../models/Template');
const { protect } = require('../middleware/auth');

// GET /api/templates - list all templates (public, with optional category filter)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const query = {};
    if (category) {
      query.category = category;
    }
    const templates = await Template.find(query).sort({ createdAt: -1 });
    res.json({ success: true, templates });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/templates/:id - get single template (public)
router.get('/:id', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/templates - create template (authenticated)
router.post('/', protect, async (req, res) => {
  try {
    const templateData = req.body;
    // Attach userId if logged in
    if (req.user) {
      templateData.userId = req.user._id;
    }
    const template = await Template.create(templateData);
    res.status(201).json({ success: true, template });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to create template' });
  }
});

// PUT /api/templates/:id - update template (authenticated, author only)
router.put('/:id', protect, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    // Only allow author or admin to update
    if (template.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this template' });
    }
    const updatedTemplate = await Template.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json({ success: true, template: updatedTemplate });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to update template' });
  }
});

// DELETE /api/templates/:id - delete template (authenticated, author only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    // Only allow author or admin to delete
    if (template.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this template' });
    }
    await template.deleteOne();
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/templates/:id/export - download template JSON (authenticated, author only)
router.get('/:id/export', protect, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    // Only allow author or admin to export
    if (template.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to export this template' });
    }
    res.set('Content-Type', 'application/json');
    res.set('Content-Disposition', `attachment; filename="${template.slug}.json"`);
    res.send(JSON.stringify(template, null, 2));
  } catch (error) {
    console.error('Error exporting template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/templates/import - import template JSON (authenticated)
router.post('/import', protect, async (req, res) => {
  try {
    const { name, slug, description, pages, css, js } = req.body;
    if (!name || !pages || !Array.isArray(pages)) {
      return res.status(400).json({ success: false, message: 'Invalid template data' });
    }
    // Generate slug if not provided
    const finalSlug = slug || (name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-') + '-' + Date.now());
    const template = await Template.create({
      name,
      slug: finalSlug,
      description: description || '',
      pages,
      css: css || '',
      js: js || '',
      userId: req.user._id
    });
    res.status(201).json({ success: true, template });
  } catch (error) {
    console.error('Error importing template:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to import template' });
  }
});

module.exports = router;
