import React from 'react';

function PropertyPanel({ component, onChange }) {
  if (!component) {
    return (
      <aside className="properties">
        <h3>Properties</h3>
        <p>Select a component to edit</p>
      </aside>
    );
  }

  const handleChange = (key, value) => {
    onChange(key, value);
  };

  const renderFields = () => {
    switch (component.type) {
      case 'button':
        return (
          <>
            <div>
              <label>Text</label>
              <input
                type="text"
                value={component.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label>Background Color</label>
              <input
                type="color"
                value={component.backgroundColor || '#000000'}
                onChange={(e) => handleChange('backgroundColor', e.target.value)}
              />
            </div>
            <div>
              <label>Text Color</label>
              <input
                type="color"
                value={component.color || '#ffffff'}
                onChange={(e) => handleChange('color', e.target.value)}
              />
            </div>
          </>
        );
      case 'text':
        return (
          <>
            <div>
              <label>Text</label>
              <textarea
                value={component.text || ''}
                onChange={(e) => handleChange('text', e.target.value)}
                style={{ width: '100%', height: '60px' }}
              />
            </div>
            <div>
              <label>Font Size</label>
              <input
                type="number"
                value={component.fontSize || 16}
                onChange={(e) => handleChange('fontSize', parseInt(e.target.value) || 16)}
                min={8}
                max={72}
              />
            </div>
            <div>
              <label>Color</label>
              <input
                type="color"
                value={component.color || '#000000'}
                onChange={(e) => handleChange('color', e.target.value)}
              />
            </div>
          </>
        );
      case 'image':
        return (
          <>
            <div>
              <label>Image URL</label>
              <input
                type="text"
                value={component.src || ''}
                onChange={(e) => handleChange('src', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label>Alt Text</label>
              <input
                type="text"
                value={component.alt || ''}
                onChange={(e) => handleChange('alt', e.target.value)}
                style={{ width: '100%' }}
              />
            </div>
          </>
        );
      case 'input':
        return (
          <div>
            <label>Placeholder</label>
            <input
              type="text"
              value={component.placeholder || ''}
              onChange={(e) => handleChange('placeholder', e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        );
      default:
        return <div>No editable properties</div>;
    }
  };

  return (
    <aside className="properties">
      <h3>Properties</h3>
      <div className="prop-fields">
        {renderFields()}
      </div>
      <div style={{ marginTop: '10px' }}>
        <strong>Position:</strong> ({Math.round(component.x)}, {Math.round(component.y)})
      </div>
    </aside>
  );
}

export default PropertyPanel;
