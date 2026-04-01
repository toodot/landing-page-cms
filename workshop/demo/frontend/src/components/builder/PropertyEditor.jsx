import React from 'react';

const PropertyEditor = ({ component, onChange, onDelete }) => {
  if (!component) return <p>Select a component to edit properties.</p>;

  const { type, content, style = {} } = component;

  const handleContentChange = (key, value) => {
    onChange({ content: { ...content, [key]: value } });
  };

  const handleStyleChange = (key, value) => {
    onChange({ style: { ...style, [key]: value } });
  };

  const renderContentInput = (label, key, placeholder = '', type = 'text') => {
    const val = content[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type={type} value={val} onChange={(e) => handleContentChange(key, e.target.value)} placeholder={placeholder} style={{ width: '100%' }} />
      </div>
    );
  };

  const renderContentNumber = (label, key, defaultValue = '') => {
    const val = content[key] ?? defaultValue;
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type="number" value={val} onChange={(e) => handleContentChange(key, e.target.value === '' ? '' : Number(e.target.value))} placeholder={defaultValue} style={{ width: '100%' }} />
      </div>
    );
  };

  const renderContentTextarea = (label, key, placeholder = '', rows = 3) => {
    const val = content[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <textarea value={val} onChange={(e) => handleContentChange(key, e.target.value)} placeholder={placeholder} rows={rows} style={{ width: '100%' }} />
      </div>
    );
  };

  const renderContentJSON = (label, key, placeholder = '[]') => {
    const val = JSON.stringify(content[key] || [], null, 2);
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label} (JSON)</label>
        <textarea value={val} onChange={(e) => {
          try { handleContentChange(key, JSON.parse(e.target.value)); } catch { /* ignore */ }
        }} placeholder={placeholder} style={{ width: '100%', height: '80px' }} />
      </div>
    );
  };

  const renderContentSelect = (label, key, options, defaultValue = '') => {
    const val = content[key] || defaultValue;
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <select value={val} onChange={(e) => handleContentChange(key, e.target.value)} style={{ width: '100%' }}>
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    );
  };

  const renderContentCheckbox = (label, key) => {
    const val = !!content[key];
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>
          <input type="checkbox" checked={val} onChange={(e) => handleContentChange(key, e.target.checked)} /> {label}
        </label>
      </div>
    );
  };

  const renderFields = () => {
    switch (type) {
      case 'Button':
        return (
          <>
            {renderContentInput('Text', 'text')}
            {renderContentInput('Link', 'link')}
            {renderContentSelect('Target Page', 'targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}
          </>
        );
      case 'Header':
        return (
          <>
            {renderContentInput('Text', 'text')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Level</label>
              <select value={content.level || 'h2'} onChange={(e) => handleContentChange('level', e.target.value)} style={{ width: '100%' }}>
                <option value="h1">H1</option>
                <option value="h2">H2</option>
                <option value="h3">H3</option>
                <option value="h4">H4</option>
              </select>
            </div>
          </>
        );
      case 'Text':
        return renderContentTextarea('Text', 'text');
      case 'Image':
        return (
          <>
            {renderContentInput('Source URL', 'src')}
            {renderContentInput('Alt text', 'alt')}
          </>
        );
      case 'Hero':
        return (
          <>
            {renderContentInput('Headline', 'headline')}
            {renderContentInput('Subheadline', 'subheadline')}
            {renderContentInput('CTA Text', 'cta.text')}
            {renderContentInput('CTA Link', 'cta.link')}
            {renderContentSelect('CTA Target Page', 'cta.targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}
          </>
        );
      case 'Features':
        return (
          <>
            {renderContentInput('Title', 'title')}
            {renderContentJSON('Items', 'items')}
            {renderContentNumber('Columns', 'gridColumns', '3')}
          </>
        );
      case 'CTA':
        return (
          <>
            {renderContentInput('Title', 'title')}
            {renderContentInput('Text', 'text')}
            {renderContentInput('Button Text', 'buttonText')}
            {renderContentInput('Button Link', 'buttonLink')}
            {renderContentSelect('Button Target Page', 'targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}
          </>
        );
      case 'Testimonial':
        return (
          <>
            {renderContentTextarea('Quote', 'quote')}
            {renderContentInput('Author Name', 'name')}
            {renderContentInput('Author Role', 'role')}
            {renderContentInput('Avatar URL', 'avatar')}
            {renderContentNumber('Rating (1-5)', 'rating', '', '5')}
          </>
        );
      case 'Gallery':
        return renderContentJSON('Images (JSON array of {src, alt})', 'images');
      case 'Pricing':
        return (
          <>
            {renderContentInput('Title', 'title')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Currency</label>
              <select value={content.currency || '$'} onChange={(e) => handleContentChange('currency', e.target.value)} style={{ width: '100%' }}>
                <option value="$">$</option>
                <option value="€">€</option>
                <option value="£">£</option>
                <option value="฿">฿</option>
                <option value="¥">¥</option>
              </select>
            </div>
            {renderContentNumber('Monthly Price', 'priceMonthly', '', '0')}
            {renderContentNumber('Yearly Price', 'priceYearly', '', '0')}
            {renderContentInput('Monthly Period', 'periodMonthly', '/mo')}
            {renderContentInput('Yearly Period', 'periodYearly', '/yr')}
            {renderContentCheckbox('Popular (highlight)', 'popular')}
            {renderContentJSON('Features (array of {text, included})', 'features')}
            {renderContentInput('Button Text', 'buttonText', 'Get Started')}
            {renderContentSelect('Button Target Page', 'targetPage', [{value: '', label: 'None'}].concat(component.pages ? component.pages.map(p => ({value: p.id, label: p.name})) : []))}
          </>
        );
      case 'FormBuilder':
        return renderContentJSON('Fields (JSON array)', 'fields');
      case 'Footer':
        return (
          <>
            {renderContentInput('Text', 'text')}
            {renderContentJSON('Links (JSON array of {text, href})', 'links')}
          </>
        );
      case 'Video':
        return (
          <>
            {renderContentInput('Source URL (mp4)', 'src')}
            {renderContentInput('Poster URL', 'poster')}
            {renderContentCheckbox('Autoplay', 'autoplay')}
            {renderContentCheckbox('Controls', 'controls')}
            {renderContentCheckbox('Loop', 'loop')}
          </>
        );
      case 'Audio':
        return (
          <>
            {renderContentInput('Source URL (mp3)', 'src')}
            {renderContentCheckbox('Autoplay', 'autoplay')}
            {renderContentCheckbox('Controls', 'controls')}
            {renderContentCheckbox('Loop', 'loop')}
          </>
        );
      case 'IFrame':
        return (
          <>
            {renderContentInput('Source URL', 'src')}
            {renderContentInput('Width (px or %)', 'width', '100%')}
            {renderContentInput('Height (px)', 'height', '400')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Allow fullscreen</label>
              <input type="checkbox" checked={!!content.allowFullscreen} onChange={(e) => handleContentChange('allowFullscreen', e.target.checked)} />
            </div>
          </>
        );
      case 'Container':
        return (
          <>
            {renderContentInput('Max Width (px or %)', 'maxWidth', '1200px')}
            {renderContentCheckbox('Centered', 'centered')}
            {renderContentInput('Padding (px)', 'padding', '0')}
          </>
        );
      case 'Row':
        return (
          <>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Direction</label>
              <select value={content.direction || 'row'} onChange={(e) => handleContentChange('direction', e.target.value)} style={{ width: '100%' }}>
                <option value="row">Horizontal</option>
                <option value="column">Vertical</option>
              </select>
            </div>
            {renderContentInput('Gap (px)', 'gap', '10')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Justify Content</label>
              <select value={content.justify || 'flex-start'} onChange={(e) => handleContentChange('justify', e.target.value)} style={{ width: '100%' }}>
                <option value="flex-start">Start</option>
                <option value="center">Center</option>
                <option value="flex-end">End</option>
                <option value="space-between">Space Between</option>
                <option value="space-around">Space Around</option>
              </select>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Align Items</label>
              <select value={content.align || 'stretch'} onChange={(e) => handleContentChange('align', e.target.value)} style={{ width: '100%' }}>
                <option value="stretch">Stretch</option>
                <option value="flex-start">Start</option>
                <option value="center">Center</option>
                <option value="flex-end">End</option>
              </select>
            </div>
          </>
        );
      case 'Column':
        return (
          <>
            {renderContentInput('Width (%, px, fr)', 'width', 'auto')}
            {renderContentInput('Flex Grow', 'grow', '0', 'number')}
            {renderContentInput('Flex Shrink', 'shrink', '1', 'number')}
          </>
        );
      case 'Divider':
        return (
          <>
            {renderContentInput('Thickness (px)', 'thickness', '1')}
            {renderContentInput('Color', 'color', '#ddd')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Style</label>
              <select value={content.style || 'solid'} onChange={(e) => handleContentChange('style', e.target.value)} style={{ width: '100%' }}>
                <option value="solid">Solid</option>
                <option value="dashed">Dashed</option>
                <option value="dotted">Dotted</option>
              </select>
            </div>
          </>
        );
      case 'Spacer':
        return (
          <>
            {renderContentInput('Height (px)', 'height', '20')}
            {renderContentInput('Width (%, px)', 'width', '100%')}
          </>
        );
      case 'Modal':
        return (
          <>
            {renderContentInput('Title', 'title')}
            {renderContentTextarea('Content', 'content')}
            {renderContentCheckbox('Show Cancel Button', 'showCancel')}
            {renderContentInput('Confirm Button Text', 'confirmText', 'OK')}
            {renderContentInput('Cancel Button Text', 'cancelText', 'Cancel')}
          </>
        );
      case 'Map':
        return (
          <>
            {renderContentInput('Latitude', 'lat', '0')}
            {renderContentInput('Longitude', 'lng', '0')}
            {renderContentInput('Zoom (1-20)', 'zoom', '10')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Provider</label>
              <select value={content.provider || 'google'} onChange={(e) => handleContentChange('provider', e.target.value)} style={{ width: '100%' }}>
                <option value="google">Google Maps</option>
                <option value="openstreetmap">OpenStreetMap</option>
              </select>
            </div>
          </>
        );
      case 'Carousel':
        return (
          <>
            {renderContentJSON('Slides (array of {src, alt, title, description})', 'slides')}
            {renderContentCheckbox('Autoplay', 'autoplay')}
            {renderContentInput('Interval (ms)', 'interval', '3000')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Arrows</label>
              <select value={content.showArrows === false ? 'none' : (content.showArrows === 'dots' ? 'dots' : 'arrows')} onChange={(e) => {
                const val = e.target.value;
                if (val === 'none') handleContentChange('showArrows', false);
                else if (val === 'dots') handleContentChange('showArrows', 'dots');
                else handleContentChange('showArrows', true);
              }} style={{ width: '100%' }}>
                <option value="arrows">Arrows</option>
                <option value="dots">Dots</option>
                <option value="none">None</option>
              </select>
            </div>
          </>
        );
      case 'Alert':
        return (
          <>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Type</label>
              <select value={content.type || 'info'} onChange={(e) => handleContentChange('type', e.target.value)} style={{ width: '100%' }}>
                <option value="success">Success</option>
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="danger">Danger</option>
              </select>
            </div>
            {renderContentTextarea('Message', 'message')}
            {renderContentCheckbox('Dismissible', 'dismissible')}
          </>
        );
      case 'Badge':
        return (
          <>
            {renderContentInput('Text', 'text')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Color</label>
              <select value={content.color || 'secondary'} onChange={(e) => handleContentChange('color', e.target.value)} style={{ width: '100%' }}>
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
              </select>
            </div>
            {renderContentCheckbox('Pill shape', 'pill')}
          </>
        );
      case 'Progress':
        return (
          <>
            {renderContentNumber('Percent (0-100)', 'percent', '0')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Color</label>
              <input type="color" value={content.color || '#0070f3'} onChange={(e) => handleContentChange('color', e.target.value)} />
            </div>
            {renderContentCheckbox('Striped', 'striped')}
            {renderContentCheckbox('Animated', 'animated')}
          </>
        );
      case 'Table':
        return (
          <>
            {renderContentJSON('Columns (array of strings)', 'columns')}
            {renderContentJSON('Rows (array of arrays)', 'rows')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Striped</label>
              <input type="checkbox" checked={!!content.striped} onChange={(e) => handleContentChange('striped', e.target.checked)} />
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Hover</label>
              <input type="checkbox" checked={!!content.hover} onChange={(e) => handleContentChange('hover', e.target.checked)} />
            </div>
          </>
        );
      case 'Menu':
        return (
          <>
            {renderContentJSON('Items (array of {label, link, children?})', 'items')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Orientation</label>
              <select value={content.orientation || 'horizontal'} onChange={(e) => handleContentChange('orientation', e.target.value)} style={{ width: '100%' }}>
                <option value="horizontal">Horizontal</option>
                <option value="vertical">Vertical</option>
              </select>
            </div>
            {renderContentCheckbox('Collapse on mobile', 'collapseOnMobile')}
          </>
        );
      case 'Tabs':
        return (
          <>
            {renderContentJSON('Tabs (array of {label, content})', 'tabs')}
            {renderContentInput('Active tab index', 'activeTab', '0', 'number')}
          </>
        );
      case 'Breadcrumb':
        return (
          <>
            {renderContentJSON('Items (array of {label, link})', 'items')}
            {renderContentInput('Separator', 'separator', '/')}
          </>
        );
      case 'Pagination':
        return (
          <>
            {renderContentInput('Total items', 'totalItems', '0', 'number')}
            {renderContentInput('Items per page', 'itemsPerPage', '10', 'number')}
            {renderContentInput('Current page', 'currentPage', '1', 'number')}
          </>
        );
      case 'ShareButtons':
        return (
          <>
            {renderContentJSON('Platforms (array of strings)', 'platforms')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Size</label>
              <select value={content.size || 'small'} onChange={(e) => handleContentChange('size', e.target.value)} style={{ width: '100%' }}>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Shape</label>
              <select value={content.shape || 'square'} onChange={(e) => handleContentChange('shape', e.target.value)} style={{ width: '100%' }}>
                <option value="square">Square</option>
                <option value="round">Round</option>
              </select>
            </div>
          </>
        );
      case 'FollowButton':
        return (
          <>
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Platform</label>
              <select value={content.platform || 'facebook'} onChange={(e) => handleContentChange('platform', e.target.value)} style={{ width: '100%' }}>
                <option value="facebook">Facebook</option>
                <option value="twitter">Twitter</option>
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="linkedin">LinkedIn</option>
              </select>
            </div>
            {renderContentInput('Username', 'username')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Size</label>
              <select value={content.size || 'medium'} onChange={(e) => handleContentChange('size', e.target.value)} style={{ width: '100%' }}>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </>
        );
      case 'Accordion':
        return (
          <>
            {renderContentInput('Title', 'title')}
            {renderContentTextarea('Content', 'content')}
            {renderContentCheckbox('Expanded', 'expanded')}
          </>
        );
      case 'Tooltip':
        return (
          <>
            {renderContentInput('Text (trigger)', 'text')}
            {renderContentInput('Tooltip text', 'tooltip')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Position</label>
              <select value={content.position || 'top'} onChange={(e) => handleContentChange('position', e.target.value)} style={{ width: '100%' }}>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
          </>
        );
      case 'Countdown':
        return (
          <>
            {renderContentInput('Target date (ISO)', 'targetDate', new Date().toISOString())}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Format</label>
              <select value={content.format || 'digital'} onChange={(e) => handleContentChange('format', e.target.value)} style={{ width: '100%' }}>
                <option value="digital">Digital (d h m s)</option>
                <option value="date">Date only</option>
              </select>
            </div>
            {renderContentInput('Size (px)', 'size', '24')}
            {renderContentInput('Color', 'color', '#000000')}
          </>
        );
      case 'Code':
        return (
          <>
            {renderContentTextarea('Code', 'code', '// code', 10)}
            {renderContentInput('Language', 'language', 'javascript')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Theme</label>
              <select value={content.theme || 'light'} onChange={(e) => handleContentChange('theme', e.target.value)} style={{ width: '100%' }}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            {renderContentCheckbox('Show line numbers', 'showLineNumbers')}
            {renderContentCheckbox('Wrap lines', 'wrapLines')}
          </>
        );
      case 'Quote':
        return (
          <>
            {renderContentTextarea('Quote text', 'text')}
            {renderContentInput('Author', 'author')}
            {renderContentInput('Image URL', 'image')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Position</label>
              <select value={content.position || 'left'} onChange={(e) => handleContentChange('position', e.target.value)} style={{ width: '100%' }}>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="center">Center</option>
              </select>
            </div>
          </>
        );
      case 'Toggle':
        return (
          <>
            {renderContentInput('Label', 'label')}
            <div style={{ marginBottom: '0.5rem' }}>
              <label>Checked (initial state)</label>
              <input type="checkbox" checked={!!content.checked} onChange={(e) => handleContentChange('checked', e.target.checked)} />
            </div>
            {renderStyleInput('Active Color', 'activeColor', 'color', '#6366f1')}
            {renderStyleInput('Inactive Color', 'inactiveColor', 'color', '#cbd5e1')}
            {renderStyleInput('Size', 'size', 'number', '24')}
          </>
        );
      default:
        return <p>No editable fields for this component.</p>;
    }
  };

  const renderStyleInput = (label, key, type = 'text', placeholder = '') => {
    const val = style[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type={type} value={val} onChange={(e) => handleStyleChange(key, e.target.value)} placeholder={placeholder} style={{ width: '100%' }} />
      </div>
    );
  };

  const pxToNumber = (val) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const num = parseFloat(val);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  const widthVal = style.width ? (typeof style.width === 'number' ? style.width : parseFloat(style.width) || 100) : 100;
  const heightVal = style.height ? (typeof style.height === 'number' ? parseFloat(style.height) : 50) : 50;

  return (
    <div style={{ padding: '1rem', border: '1px solid #eee', borderRadius: '4px', maxHeight: '70vh', overflowY: 'auto' }}>
      <h4>{type} Properties</h4>
      {renderFields()}

      <div style={{ marginTop: '1rem' }}>
        <h5>Size & Position</h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <div>
            <label>Width (px)</label>
            <input type="number" value={widthVal} onChange={(e) => handleStyleChange('width', `${e.target.value}px`)} style={{ width: '100%' }} min={1} />
          </div>
          <div>
            <label>Height (px)</label>
            <input type="number" value={heightVal} onChange={(e) => handleStyleChange('height', `${e.target.value}px`)} style={{ width: '100%' }} min={1} />
          </div>
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Position</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div>
              <label>left</label>
              <input type="number" value={pxToNumber(style.left)} onChange={(e) => handleStyleChange('left', `${e.target.value}px`)} style={{ width: '100%' }} />
            </div>
            <div>
              <label>top</label>
              <input type="number" value={pxToNumber(style.top)} onChange={(e) => handleStyleChange('top', `${e.target.value}px`)} style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h5>Spacing</h5>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {['marginTop', 'marginRight', 'marginBottom', 'marginLeft'].map((prop) => {
            const val = pxToNumber(style[prop]);
            return (
              <div key={prop}>
                <label>{prop.replace('margin', 'Margin')}</label>
                <input type="number" value={val} onChange={(e) => handleStyleChange(prop, `${e.target.value}px`)} style={{ width: '100%' }} />
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: '0.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].map((prop) => {
            const val = pxToNumber(style[prop]);
            return (
              <div key={prop}>
                <label>{prop.replace('padding', 'Padding')}</label>
                <input type="number" value={val} onChange={(e) => handleStyleChange(prop, `${e.target.value}px`)} style={{ width: '100%' }} />
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h5>Border & Shape</h5>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Border Color</label>
          <input type="color" value={style.borderColor || '#000000'} onChange={(e) => handleStyleChange('borderColor', e.target.value)} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Border Width (px)</label>
          <input type="number" value={parseFloat(style.borderWidth) || 0} onChange={(e) => handleStyleChange('borderWidth', `${e.target.value}px`)} style={{ width: '100%' }} min={0} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Border Style</label>
          <select value={style.borderStyle || 'solid'} onChange={(e) => handleStyleChange('borderStyle', e.target.value)} style={{ width: '100%' }}>
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
            <option value="none">None</option>
          </select>
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Border Radius (px)</label>
          <input type="number" value={pxToNumber(style.borderRadius)} onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)} style={{ width: '100%' }} min={0} />
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <h5>Typography</h5>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Color</label>
          <input type="color" value={style.color || '#000000'} onChange={(e) => handleStyleChange('color', e.target.value)} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Background</label>
          <input type="color" value={style.backgroundColor || '#ffffff'} onChange={(e) => handleStyleChange('backgroundColor', e.target.value)} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Font Size (px)</label>
          <input type="number" value={parseFloat(style.fontSize) || 16} onChange={(e) => handleStyleChange('fontSize', `${e.target.value}px`)} style={{ width: '100%' }} min={1} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Line Height</label>
          <input type="number" value={parseFloat(style.lineHeight) || 1.5} onChange={(e) => handleStyleChange('lineHeight', parseFloat(e.target.value))} style={{ width: '100%' }} min={0.5} max={3} step={0.1} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Text Align</label>
          <select value={style.textAlign || 'left'} onChange={(e) => handleStyleChange('textAlign', e.target.value)} style={{ width: '100%' }}>
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
            <option value="justify">Justify</option>
          </select>
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Text Transform</label>
          <select value={style.textTransform || 'none'} onChange={(e) => handleStyleChange('textTransform', e.target.value)} style={{ width: '100%' }}>
            <option value="none">None</option>
            <option value="uppercase">Uppercase</option>
            <option value="lowercase">Lowercase</option>
            <option value="capitalize">Capitalize</option>
          </select>
        </div>
      </div>

      <div style={{ marginTop: '1rem' }}>
        <button onClick={onDelete} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '0.5rem 1rem', cursor: 'pointer', width: '100%' }}>
          Delete Component
        </button>
      </div>
    </div>
  );
};

export default PropertyEditor;
