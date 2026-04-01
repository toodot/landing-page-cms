const express = require('express');
const router = express.Router();
const Template = require('../models/Template');

// GET /api/public/:templateSlug - Render first page of template
router.get('/:templateSlug', async (req, res) => {
  try {
    const { templateSlug } = req.params;
    const template = await Template.findOne({ slug: templateSlug });
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    const html = renderTemplate(template, 0);
    res.set('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Error rendering public template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/public/:templateSlug/:pageSlug - Render specific page of template
router.get('/:templateSlug/:pageSlug', async (req, res) => {
  try {
    const { templateSlug, pageSlug } = req.params;
    const template = await Template.findOne({ slug: templateSlug });
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }
    let pageIndex = 0;
    if (pageSlug && template.pages && template.pages.length) {
      const page = template.pages.find(p => p.slug === pageSlug);
      if (page) {
        pageIndex = template.pages.indexOf(page);
      }
    }
    const html = renderTemplate(template, pageIndex);
    res.set('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Error rendering public template:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

function renderTemplate(template, pageIndex = 0) {
  const { name, pages, css, js } = template;
  const page = pages && pages[pageIndex] || { components: [], name };
  const pageName = page.name || name;

  const getPageLink = (pageId) => {
    if (!pageId || !Array.isArray(template.pages)) return '#';
    const target = template.pages.find(p => p.id === pageId);
    if (target) {
      return `/api/public/${template.slug}/${target.slug}`;
    }
    return '#';
  };

  const renderComp = (comp) => {
    const style = comp.style ? Object.entries(comp.style).map(([k, v]) => `${k}:${v}`).join(';') : '';
    const attrs = comp.props ? Object.entries(comp.props).map(([k, v]) => `${k}="${v}"`).join(' ') : '';
    switch (comp.type) {
      case 'Button':
        const btnText = comp.content.text || '';
        if (comp.content.targetPage) {
          const href = getPageLink(comp.content.targetPage);
          return `<a href="${href}" style="${style}" ${attrs}>${btnText}</a>`;
        }
        if (comp.content.link) {
          return `<a href="${comp.content.link}" style="${style}" ${attrs}>${btnText}</a>`;
        }
        return `<button style="${style}" ${attrs}>${btnText}</button>`;

      case 'Header':
        const Tag = comp.content.level || 'h2';
        return `<${Tag} style="${style}" ${attrs}>${comp.content.text || ''}</${Tag}>`;

      case 'Text':
        return `<p style="${style}" ${attrs}>${comp.content.text || ''}</p>`;

      case 'Image':
        return `<img src="${comp.content.src || ''}" alt="${comp.content.alt || ''}" style="${style}" ${attrs} />`;

      case 'Hero':
        let ctaLink = comp.content.cta?.link || '#';
        if (comp.content.cta?.targetPage) {
          ctaLink = getPageLink(comp.content.cta.targetPage);
        }
        return `<section style="${style}" ${attrs}><h2>${comp.content.headline || ''}</h2><p>${comp.content.subheadline || ''}</p>${comp.content.cta ? `<a href="${ctaLink}">${comp.content.cta.text || ''}</a>` : ''}</section>`;

      case 'Features':
        const items = (comp.content.items || []).map(item => `<div><h3>${item.title || ''}</h3><p>${item.description || ''}</p></div>`).join('');
        return `<section style="${style}" ${attrs}><h2>${comp.content.title || ''}</h2>${items}</section>`;

      case 'Testimonial':
        const avatarImg = comp.content.avatar ? `<img src="${comp.content.avatar}" alt="${comp.content.name}" style="width:48px;height:48px;border-radius:50%;vertical-align:middle;margin-right:0.5rem" />` : '';
        return `<blockquote style="${style}" ${attrs}><p>"${comp.content.quote || ''}"</p><footer>${avatarImg}<strong>${comp.content.name || ''}</strong>${comp.content.role ? ' - ' + comp.content.role : ''}${comp.content.rating ? ' ★'.repeat(Math.floor(comp.content.rating)) : ''}</footer></blockquote>`;

      case 'Gallery':
        const imgs = (comp.content.images || []).map(img => `<img src="${img.src || ''}" alt="${img.alt || ''}" style="width:100px;height:100px;object-fit:cover;margin:2px;" />`).join('');
        return `<div style="${style}" ${attrs}>${imgs}</div>`;

      case 'Pricing':
        const isYearly = window.__isYearlyToggle || false;
        const price = isYearly ? (comp.content.priceYearly || comp.content.priceMonthly) : (comp.content.priceMonthly || comp.content.priceYearly);
        const period = isYearly ? (comp.content.periodYearly || '/yr') : (comp.content.periodMonthly || '/mo');
        const features = comp.content.features || [];
        const featuresList = features.map(f => `<li>${f.included ? '✓' : '✗'} ${f.text}</li>`).join('');
        const popularClass = comp.content.popular ? 'popular' : '';
        return `<div data-pricing-card="true" data-price-monthly="${comp.content.priceMonthly || 0}" data-price-yearly="${comp.content.priceYearly || 0}" data-period-monthly="${comp.content.periodMonthly || '/mo'}" data-period-yearly="${comp.content.periodYearly || '/yr'}" data-currency="${comp.content.currency || '$'}" class="pricing-card ${popularClass}" style="${style}; border:1px solid #e5e7eb; border-radius:12px; padding:1.5rem; text-align:center; ${comp.content.popular ? 'background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%); color:#fff;' : 'background:#fff; color:#1e293b;'} box-shadow:0 4px 20px rgba(0,0,0,0.08); position:relative;">
          ${comp.content.popular ? '<span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);background:#fbbf24;color:#000;padding:0.25rem 0.75rem;border-radius:999px;font-size:0.75rem;font-weight:bold;">MOST POPULAR</span>' : ''}
          <h3 style="margin:0 0 0.5rem 0">${comp.content.title || ''}</h3>
          <div class="price" style="font-size:2.5rem;font-weight:bold;margin-bottom:1rem;">${comp.content.currency || '$'}${price}<small style="font-size:1rem;font-weight:normal;"> ${period}</small></div>
          <ul style="list-style:none;padding:0;margin-bottom:1.5rem;text-align:left;">${featuresList}</ul>
          <button data-pricing-button="true" style="width:100%;padding:0.75rem 1.5rem;background:${comp.content.popular ? '#fff' : '#6366f1'};color:${comp.content.popular ? '#6366f1' : '#fff'};border:none;border-radius:8px;cursor:pointer;font-weight:bold;">${comp.content.buttonText || ''}</button>
        </div>`;

      case 'CTA':
        return `<section style="${style}" ${attrs}><h2>${comp.content.title || ''}</h2><p>${comp.content.text || ''}</p>${comp.content.buttonText ? `<button class="revex-btn">${comp.content.buttonText}</button>` : ''}</section>`;

      case 'FormBuilder':
        const fields = (comp.content.fields || []).map(f => `<div><label>${f.label || f.name}</label><input type="${f.type || 'text'}" name="${f.name || ''}" style="width:100%" /></div>`).join('');
        return `<form style="${style}" ${attrs} onsubmit="event.preventDefault()">${fields}<button type="submit">${comp.content.submitText || 'Submit'}</button></form>`;

      case 'Footer':
        return `<footer style="${style}" ${attrs}><p>${comp.content.text || ''}</p>${comp.content.links ? '<ul style="display:flex;gap:1rem;flex-wrap:wrap;padding:0;">' + comp.content.links.map(l => `<li><a href="${l.href}">${l.text}</a></li>`).join('') + '</ul>' : ''}</footer>`;

      case 'Toggle':
        return `<div style="${style}" ${attrs}><input type="checkbox" data-toggle="pricing" id="pricetoggle" ${comp.content.checked ? 'checked' : ''} style="width:${comp.content.size || 24}px;height:${comp.content.size || 24}px;accent-color:${comp.content.activeColor || '#6366f1'}" /> <label for="pricetoggle" style="margin-left:0.5rem;font-size:14px;">${comp.content.label || ''}</label></div>`;

      case 'Video':
        return `<video src="${comp.content.src || ''}" poster="${comp.content.poster || ''}" controls${comp.content.autoplay ? ' autoplay' : ''}${comp.content.loop ? ' loop' : ''} style="${style};object-fit:cover" ${attrs}></video>`;

      case 'Audio':
        return `<audio src="${comp.content.src || ''}" controls${comp.content.autoplay ? ' autoplay' : ''}${comp.content.loop ? ' loop' : ''} style="${style};width:100%" ${attrs}></audio>`;

      case 'IFrame':
        return `<iframe src="${comp.content.src || ''}" style="${style};border:0" ${comp.content.allowFullscreen ? 'allowfullscreen' : ''} ${attrs}></iframe>`;

      case 'Container':
        return `<div style="${style};max-width:${comp.content.maxWidth || '1200px'};margin:${comp.content.centered ? '0 auto' : '0'};padding:${comp.content.padding || 0}px;box-sizing:border-box" ${attrs}>Container</div>`;

      case 'Row':
        return `<div style="${style};display:flex;flex-direction:${comp.content.direction || 'row'};justify-content:${comp.content.justify || 'flex-start'};align-items:${comp.content.align || 'stretch'};gap:${(comp.content.gap || 16)}px;flex-wrap:wrap;box-sizing:border-box" ${attrs}>Row</div>`;

      case 'Column':
        return `<div style="${style};flex:${comp.content.grow || 0} ${comp.content.shrink || 1} ${comp.content.width || 'auto'};box-sizing:border-box;min-width:0" ${attrs}>Column</div>`;

      case 'Divider':
        return `<hr style="${style};border:none;border-top:${comp.content.thickness || 1}px ${comp.content.style || 'solid'} ${comp.content.color || '#ddd'};width:100%;height:0" ${attrs} />`;

      case 'Spacer':
        return `<div style="${style};width:${comp.content.width || '100%'}" ${attrs}></div>`;

      case 'Modal':
        return `<div style="${style};background:#fff;border:1px solid #ddd;border-radius:8px;padding:1rem;box-shadow:0 4px 20px rgba(0,0,0,0.2)" ${attrs}><h3>${comp.content.title}</h3><p>${comp.content.content}</p><div style="display:flex;gap:0.5rem;margin-top:1rem;"><button>${comp.content.confirmText || 'OK'}</button>${comp.content.showCancel ? `<button>${comp.content.cancelText || 'Cancel'}</button>` : ''}</div></div>`;

      case 'Map':
        const mapSrc = comp.content.provider === 'openstreetmap'
          ? `https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(comp.content.lng)-0.01},${parseFloat(comp.content.lat)-0.01},${parseFloat(comp.content.lng)+0.01},${parseFloat(comp.content.lat)+0.01}&layer=mapnik`
          : `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.3059353029!2d${comp.content.lng}!3d${comp.content.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0x0!2z${comp.content.lat}${comp.content.lng}!5e0`;
        return `<iframe src="${mapSrc}" style="${style};width:${comp.content.width || '100%'};height:${comp.content.height || '400px'};border:0" loading="lazy" title="Map" ${attrs}></iframe>`;

      case 'Carousel':
        const slides = comp.content.slides || [];
        // Simple static carousel: show first slide only, no JS
        const slide = slides[0] || {};
        return `<div style="${style};position:relative;overflow:hidden"><img src="${slide.image || slide.src || ''}" alt="${slide.caption || slide.alt || ''}" style="width:100%;height:auto" /><div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.5);color:#fff;padding:0.5rem">${slide.caption || slide.title || ''}</div></div>`;

      case 'Alert':
        const colorMap = { success: '#d1fae5', info: '#dbeafe', warning: '#fef3c7', danger: '#fee2e2' };
        const textColorMap = { success: '#065f46', info: '#1e40af', warning: '#92400e', danger: '#991b1b' };
        return `<div style="${style};background:${colorMap[comp.content.type] || colorMap.info};color:${textColorMap[comp.content.type] || textColorMap.info};padding:1rem;border-radius:8px;border:1px solid #fde68a" ${attrs}><strong>${(comp.content.type || 'INFO').toUpperCase()}</strong>: ${comp.content.message}<button style="float:right;background:transparent;border:none;cursor:pointer;" onclick="this.parentElement.style.display='none'">✕</button></div>`;

      case 'Badge':
        const badgeColors = { primary: '#6366f1', secondary: '#64748b', success: '#10b981', danger: '#ef4444', warning: '#f59e0b' };
        return `<span style="${style};background:${badgeColors[comp.content.color] || badgeColors.secondary};color:#fff;padding:0.25rem 0.75rem;border-radius:${comp.content.pill ? '999px' : '4px'};font-size:0.875rem;font-weight:bold;display:inline-block" ${attrs}>${comp.content.text}</span>`;

      case 'Progress':
        return `<div style="${style};background:#e5e7eb;border-radius:999px;overflow:hidden"><div style="width:${comp.content.percent || 0}%;background:${comp.content.color || '#6366f1'};height:100%;border-radius:inherit;transition:width 0.3s ease"></div></div>`;

      case 'Table':
        const cols = comp.content.columns || [];
        const rows = comp.content.rows || [];
        let html = '<table style="width:100%;border-collapse:collapse"><thead><tr>';
        cols.forEach(c => html += `<th style="border:1px solid #ddd;padding:0.5rem;background:#f8fafc">${c}</th>`);
        html += '</tr></thead><tbody>';
        rows.forEach((row, i) => {
          html += '<tr' + (comp.content.striped && i%2 ? ' style="background:#f8fafc"' : '') + '>';
          row.forEach(cell => html += `<td style="border:1px solid #eee;padding:0.5rem">${cell}</td>`);
          html += '</tr>';
        });
        html += '</tbody></table>';
        return `<div style="${style}" ${attrs}>${html}</div>`;

      default:
        return `<div style="${style}" ${attrs}>Unknown component: ${comp.type}</div>`;
    }
  };

  // Inject global script and component-specific JS
  const head = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { margin: 0; padding: 0; font-family: 'Inter', sans-serif; color: #1e293b; background: #f8fafc; }
    * { box-sizing: border-box; }
    a { color: inherit; text-decoration: none; }
    button { cursor: pointer; }
    .revex-btn { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; border: none; padding: 12px 24px; border-radius: 8px; box-shadow: 0 4px 12px rgba(99,102,241,0.3); }
    @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
    .fade-in-up { animation: fadeInUp 0.6s ease-out forwards; opacity: 0; }
  </style>
  <style>${css || ''}</style>
</head>
<body>
  <div id="app" style="position:relative;min-height:100vh">
  `;

  const body = page.components.map(comp => {
    const posStyle = `position:${comp.style?.position || 'absolute'};left:${comp.style?.left || 0}px;top:${comp.style?.top || 0}px;width:${comp.style?.width || 'auto'};height:${comp.style?.height || 'auto'}`;
    const wrapperStyle = posStyle + (comp.style?.color ? `;color:${comp.style.color}` : '') + (comp.style?.backgroundColor ? `;background:${comp.style.backgroundColor}` : '') + (comp.style?.fontSize ? `;font-size:${comp.style.fontSize}` : '');
    return `<div style="${wrapperStyle}">${renderComp(comp)}</div>`;
  }).join('\n    ');

  const foot = `
  </div>
  <script>
    // Pricing toggle script
    document.addEventListener('DOMContentLoaded', function() {
      const toggle = document.querySelector('[data-toggle="pricing"]');
      if (toggle) {
        window.__isYearlyToggle = toggle.checked;
        toggle.addEventListener('change', function() {
          window.__isYearlyToggle = this.checked;
          document.querySelectorAll('[data-pricing-card]').forEach(card => {
            const isYearly = window.__isYearlyToggle;
            const priceMonthly = parseFloat(card.dataset.priceMonthly);
            const priceYearly = parseFloat(card.dataset.priceYearly);
            const period = isYearly ? card.dataset.periodYearly : card.dataset.periodMonthly;
            const price = isYearly ? priceYearly : priceMonthly;
            const currency = card.dataset.currency || '$';
            card.querySelector('.price').textContent = currency + price + ' ' + period;
          });
        });
      }
    });
  </script>
  <script>${js || ''}</script>
</body>
</html>`;

  return head + body + foot;
}

module.exports = router;
