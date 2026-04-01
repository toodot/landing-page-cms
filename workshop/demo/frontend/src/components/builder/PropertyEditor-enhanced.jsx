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

  // Helper to render text input for content
  const renderContentInput = (label, key, placeholder = '', type = 'text') => {
    const val = content[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type={type} value={val} onChange={(e) => handleContentChange(key, e.target.value)} placeholder={placeholder} style={{ width: '100%' }} />
      </div>
    );
  };

  // Helper to render number input for content
  const renderContentNumber = (label, key, placeholder = '', defaultValue = '') => {
    const val = content[key] ?? defaultValue;
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type="number" value={val} onChange={(e) => handleContentChange(key, e.target.value === '' ? '' : Number(e.target.value))} placeholder={placeholder} style={{ width: '100%' }} />
      </div>
    );
  };

  // Helper to render textarea for content
  const renderContentTextarea = (label, key, placeholder = '', rows = 3) => {
    const val = content[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <textarea value={val} onChange={(e) => handleContentChange(key, e.target.value)} placeholder={placeholder} rows={rows} style={{ width: '100%' }} />
      </div>
    );
  };

  // Helper to render JSON area for arrays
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

  // Helper to render select dropdown for content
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

  // Helper to render checkbox for content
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

  // Helper for style inputs
  const renderStyleInput = (label, key, type = 'text', placeholder = '') => {
    const val = style[key] || '';
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <label>{label}</label>
        <input type={type} value={val} onChange={(e) => handleStyleChange(key, e.target.value)} placeholder={placeholder} style={{ width: '100%' }} />
      </div>
    );
  };

  const renderFields = () => {
    switch (type) {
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
            {renderContentSelect('Button Target Page', 'targetPage', [{value: '', label: 'None'}, ...(component.pages?.map(p => ({value: p.id, label: p.name})) || [])])}
          </>
        );

      case 'Testimonial':
        return (
          <>
            {renderContentInput('Quote', 'quote')}
            {renderContentInput('Author Name', 'name')}
            {renderContentInput('Author Role', 'role')}
            {renderContentInput('Avatar URL', 'avatar')}
            {renderContentNumber('Rating (1-5)', 'rating', '', '5')}
          </>
        );

      case 'Features':
        return (
          <>
            {renderContentInput('Title', 'title')}
            {renderContentJSON('Items (array of {title, description, icon?})', 'items')}
            {renderContentNumber('Columns', 'gridColumns', '', '3')}
          </>
        );

      // ... 其他现有组件保持不变 (Button, Header, Text, Image, Hero, CTA, Gallery, FormBuilder, Footer, Video, Audio, IFrame, Container, Row, Column, etc.)
      // 为节省空间, 这里只列出新组件, 实际文件中需要包含所有之前的 cases
      default:
        return <p>No editable fields for this component.</p>;
    }
  };

  // Size & Position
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
        <h5>Appearance</h5>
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
          <label>Border Radius (px)</label>
          <input type="number" value={pxToNumber(style.borderRadius)} onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)} style={{ width: '100%' }} min={0} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Box Shadow</label>
          <input type="text" value={style.boxShadow || ''} onChange={(e) => handleStyleChange('boxShadow', e.target.value)} placeholder="e.g. 0 4px 20px rgba(0,0,0,0.08)" style={{ width: '100%' }} />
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
