const express = require('express');
const router = express.Router();
const Template = require('../models/Template');
const { protect, restrictTo } = require('../middleware/auth');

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

// POST /api/templates - create template (authenticated, superadmin only)
router.post('/', protect, restrictTo('superadmin', 'admin'), async (req, res) => {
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

// PUT /api/templates/:id - update template (authenticated, superadmin only)
router.put('/:id', protect, restrictTo('superadmin', 'admin'), async (req, res) => {
  try {
    const template = await Template.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, template });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to update template' });
  }
});

// DELETE /api/templates/:id - delete template (authenticated, superadmin only)
router.delete('/:id', protect, restrictTo('superadmin', 'admin'), async (req, res) => {
  try {
    const template = await Template.findByIdAndDelete(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/templates/:id/preview - server-side preview (returns HTML) - public
router.get('/:id/preview', async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    const { name, seo, components, css, js } = template;
    const componentsHTML = components.map(comp => renderComponent(comp)).join('\n    ');
    const cssContent = css || '/* Basic Reset */ * { box-sizing: border-box; margin: 0; padding: 0; } body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }';
    const jsContent = js || '';
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${seo?.title || name}</title>
  <meta name="description" content="${seo?.description || ''}">
  ${seo?.ogImage ? `<meta property="og:image" content="${seo.ogImage}">` : ''}
  <style>${cssContent}</style>
</head>
<body>
  <div id="app">
    ${componentsHTML}
  </div>
  <script>${jsContent}</script>
</body>
</html>`;
    res.set('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Error generating preview:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Helper function to render component to HTML (similar to frontend)
function renderComponent(comp) {
  const { type, content, style } = comp;
  const styleStr = style ? ' style="' + Object.entries(style).map(([k, v]) => k + ':' + v).join(';') + '"' : '';
  switch (type) {
    case 'header':
      return `<header${styleStr}>\n    <div class="container">\n      <h1>${content.title || ''}</h1>\n      <nav>${renderNav(content.navItems)}</nav>\n    </div>\n  </header>`;
    case 'hero':
      return `<section class="hero"${styleStr}>\n    <div class="container">\n      <h2>${content.headline || ''}</h2>\n      <p>${content.subheadline || ''}</p>\n      ${content.cta ? `<a href="${content.cta.link || '#'}" class="btn">${content.cta.text || 'Click'}</a>` : ''}\n    </div>\n  </section>`;
    case 'features':
      const items = content.items || [];
      const itemsHTML = items.map(i => `
        <div class="feature">
          <h3>${i.title || ''}</h3>
          <p>${i.description || ''}</p>
        </div>`).join('\n        ');
      return `<section class="features"${styleStr}>\n    <div class="container">\n      <h2>${content.title || 'Features'}</h2>\n      <div class="features-grid">\n${itemsHTML}\n      </div>\n    </div>\n  </section>`;
    case 'testimonial':
      return `<section class="testimonial"${styleStr}>\n    <div class="container">\n      <blockquote>"${content.quote || ''}"</blockquote>\n      <cite>— ${content.author || ''}</cite>\n    </div>\n  </section>`;
    case 'gallery':
      const imgs = content.images || [];
      const imgsHTML = imgs.map(img => {
        const styleAttr = style ? ' style="' + Object.entries(style).map(([k,v]) => k + ':' + v).join(';') + '"' : '';
        return `<img src="${img.src || img}" alt="${img.alt || ''}"${styleAttr}>`;
      }).join('\n    ');
      return `<section class="gallery"${styleStr}>\n    <div class="container">\n      <div class="gallery-grid">\n${imgsHTML}\n      </div>\n    </div>\n  </section>`;
    case 'cta':
      return `<section class="cta"${styleStr}>\n    <div class="container">\n      <h2>${content.title || ''}</h2>\n      <p>${content.text || ''}</p>\n      <a href="${content.buttonLink || '#'}" class="btn">${content.buttonText || 'Get Started'}</a>\n    </div>\n  </section>`;
    case 'form':
      return `<section class="contact-form"${styleStr}>\n    <div class="container">\n      <form>\n        ${content.fields ? content.fields.map(f => `
        <div class="form-group">
          <label for="${f.name}">${f.label || f.name}</label>
          <input type="${f.type || 'text'}" id="${f.name}" name="${f.name}" placeholder="${f.placeholder || ''}">
        </div>`).join('\n        ') : ''}
        <button type="submit">${content.submitText || 'Submit'}</button>\n      </form>\n    </div>\n  </section>`;
    case 'footer':
      return `<footer${styleStr}>\n    <div class="container">\n      <p>${content.text || ''}</p>\n      ${content.links ? '<div class="footer-links">' + content.links.map(l => `<a href="${l.href}">${l.text}</a>`).join(' | ') + '</div>' : ''}\n    </div>\n  </footer>`;
    case 'text':
      return `<div class="text-block"${styleStr}>\n    <p>${content.text || ''}</p>\n  </div>`;
    case 'image':
      return `<img src="${content.src || ''}" alt="${content.alt || ''}"${styleStr}>`;
    case 'button':
      return `<a href="${content.link || '#'}" class="btn"${styleStr}>${content.text || 'Button'}</a>`;
    default:
      return `<div>Unknown component type: ${type}</div>`;
  }
}

function renderNav(items) {
  if (!items || !items.length) return '';
  return '<ul>' + items.map(item => `<li><a href="${item.href}">${item.label}</a></li>`).join('') + '</ul>';
}

module.exports = router;