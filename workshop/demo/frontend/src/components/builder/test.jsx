      {/* ... 以上代码保持不变 ... */}

      {/* TEXT OPTIONS */}
      <div style={{ marginTop: '1rem', borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
        <h5>Text Options</h5>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Line Height</label>
          <input type="number" step="0.1" value={parseFloat(style.lineHeight) || 1.5} onChange={(e) => handleStyleChange('lineHeight', parseFloat(e.target.value))} style={{ width: '100%' }} min={0.5} max={3} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Letter Spacing (px)</label>
          <input type="number" value={parseFloat(style.letterSpacing) || 0} onChange={(e) => handleStyleChange('letterSpacing', parseFloat(e.target.value))} style={{ width: '100%' }} min={-10} max={20} step={1} />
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

      {/* HOVER EFFECTS */}
      <div style={{ marginTop: '1rem', borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
        <h5>Hover Effects</h5>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Transition Duration (s)</label>
          <input type="number" step="0.1" value={parseFloat(style.transitionDuration) || 0.3} onChange={(e) => handleStyleChange('transitionDuration', parseFloat(e.target.value) || 0)} style={{ width: '100%' }} min={0} max={5} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Hover Color</label>
          <input type="color" value={style.hoverColor || style.color || '#000000'} onChange={(e) => handleStyleChange('hoverColor', e.target.value)} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Hover Background</label>
          <input type="color" value={style.hoverBackground || style.backgroundColor || '#ffffff'} onChange={(e) => handleStyleChange('hoverBackground', e.target.value)} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Hover Scale</label>
          <input type="number" step="0.05" value={parseFloat(style.hoverScale) || 1} onChange={(e) => handleStyleChange('hoverScale', parseFloat(e.target.value))} style={{ width: '100%' }} min={0.8} max={1.5} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Hover Box Shadow</label>
          <input type="text" value={style.hoverBoxShadow || ''} onChange={(e) => handleStyleChange('hoverBoxShadow', e.target.value)} placeholder="e.g. 0 4px 8px rgba(0,0,0,0.2)" style={{ width: '100%' }} />
        </div>
      </div>

      {/* SCROLL ANIMATIONS */}
      <div style={{ marginTop: '1rem', borderTop: '1px solid #ddd', paddingTop: '1rem' }}>
        <h5>Scroll Animation</h5>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Animation</label>
          <select value={style.animation || 'none'} onChange={(e) => handleStyleChange('animation', e.target.value)} style={{ width: '100%' }}>
            <option value="none">None</option>
            <option value="fadeIn">Fade In</option>
            <option value="fadeInUp">Fade In Up</option>
            <option value="fadeInDown">Fade In Down</option>
            <option value="zoomIn">Zoom In</option>
            <option value="slideInLeft">Slide In Left</option>
            <option value="slideInRight">Slide In Right</option>
            <option value="bounce">Bounce</option>
          </select>
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Duration (s)</label>
          <input type="number" value={parseFloat(style.animationDuration) || 1} onChange={(e) => handleStyleChange('animationDuration', parseFloat(e.target.value) || 1)} style={{ width: '100%' }} min={0.1} max={10} step={0.1} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Delay (s)</label>
          <input type="number" value={parseFloat(style.animationDelay) || 0} onChange={(e) => handleStyleChange('animationDelay', parseFloat(e.target.value) || 0)} style={{ width: '100%' }} min={0} max={10} step={0.1} />
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Iteration Count</label>
          <select value={style.animationIterationCount || '1'} onChange={(e) => handleStyleChange('animationIterationCount', e.target.value)} style={{ width: '100%' }}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="infinite">Infinite</option>
          </select>
        </div>
        <div style={{ marginBottom: '0.5rem' }}>
          <label>Threshold (0-1)</label>
          <input type="number" value={parseFloat(style.animationThreshold) || 0.1} onChange={(e) => handleStyleChange('animationThreshold', parseFloat(e.target.value) || 0.1)} style={{ width: '100%' }} min={0} max={1} step={0.1} />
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