import React, { useState, useEffect } from 'react';
import { useDrag } from 'react-dnd';

const CanvasComponent = ({ component, isSelected, onSelect, onUpdate, onDelete, onNavigateToPage, pages = [] }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'canvas-component',
    item: { id: component.id, type: component.type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const { content, style } = component;
  const parseLength = (val) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const num = parseFloat(val);
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  const handleMouseDown = (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initialLeft = parseLength(style?.left);
    const initialTop = parseLength(style?.top);

    const onMouseMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      onUpdate(component.id, {
        style: {
          ...style,
          left: initialLeft + dx,
          top: initialTop + dy,
          position: 'absolute'
        }
      });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleResizeStart = (e, direction) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initialWidth = parseLength(style?.width) || 100;
    const initialHeight = parseLength(style?.height) || 50;
    const initialLeft = parseLength(style?.left) || 0;
    const initialTop = parseLength(style?.top) || 0;

    const onMouseMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      let newWidth = initialWidth;
      let newHeight = initialHeight;
      let newLeft = initialLeft;
      let newTop = initialTop;

      switch (direction) {
        case 'se':
          newWidth = initialWidth + dx;
          newHeight = initialHeight + dy;
          break;
        case 'sw':
          newWidth = initialWidth - dx;
          newHeight = initialHeight + dy;
          newLeft = initialLeft + dx;
          break;
        case 'ne':
          newWidth = initialWidth + dx;
          newHeight = initialHeight - dy;
          newTop = initialTop + dy;
          break;
        case 'nw':
          newWidth = initialWidth - dx;
          newHeight = initialHeight - dy;
          newLeft = initialLeft + dx;
          newTop = initialTop + dy;
          break;
      }

      if (newWidth < 20) newWidth = 20;
      if (newHeight < 20) newHeight = 20;

      onUpdate(component.id, {
        style: {
          ...style,
          width: newWidth,
          height: newHeight,
          left: newLeft,
          top: newTop,
        }
      });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const renderPreview = () => {
    const { type } = component;
    const left = parseLength(style?.left);
    const top = parseLength(style?.top);
    const width = style?.width || 'auto';
    const height = style?.height || 'auto';
    const combinedStyle = {
      ...style,
      position: 'absolute',
      left,
      top,
      width,
      height,
      minWidth: 20,
      minHeight: 20,
      boxSizing: 'border-box',
    };

    switch (type) {
      case 'Button':
        return (
          <button
            style={combinedStyle}
            onClick={(e) => {
              e.stopPropagation();
              if (content.targetPage && onNavigateToPage) {
                onNavigateToPage(content.targetPage);
              } else if (content.link) {
                window.open(content.link, '_blank');
              }
            }}
          >
            {content.text}
          </button>
        );
      case 'Header':
        const Tag = content.level || 'h2';
        return <Tag style={combinedStyle}>{content.text}</Tag>;
      case 'Text':
        return <p style={combinedStyle}>{content.text}</p>;
      case 'Image':
        return <img src={content.src} alt={content.alt} style={{ ...combinedStyle, objectFit: 'cover' }} />;
      case 'Hero':
        return (
          <section style={combinedStyle}>
            <h2>{content.headline}</h2>
            <p>{content.subheadline}</p>
            {content.cta && (
              content.targetPage ? (
                <button onClick={() => onNavigateToPage(content.targetPage)}>{content.cta.text}</button>
              ) : (
                <a href={content.cta.link}>{content.cta.text}</a>
              )
            )}
          </section>
        );
      case 'Features':
        const gridCols = parseInt(content.gridColumns) || 3;
        const items = content.items || [];
        return (
          <section style={combinedStyle}>
            <h2 style={{ marginBottom: '1rem' }}>{content.title}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${gridCols}, 1fr)`, gap: '1rem' }}>
              {items.map((item, idx) => (
                <div key={idx} style={{ border: '1px solid #eee', padding: '1rem', borderRadius: '8px' }}>
                  {item.icon && <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{item.icon}</div>}
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{item.title}</h4>
                  <p style={{ margin: 0, color: '#666' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </section>
        );
      case 'Testimonial':
        return (
          <blockquote style={combinedStyle}>
            <p>"{content.quote}"</p>
            <footer>
              {content.avatar && <img src={content.avatar} alt={content.name} style={{ width: '48px', height: '48px', borderRadius: '50%', marginRight: '0.5rem', verticalAlign: 'middle' }} />}
              <strong>{content.name}</strong> {content.role && <span style={{ color: '#666' }}> - {content.role}</span>}
              {content.rating && <span style={{ color: '#ffc107', marginLeft: '0.5rem' }}>{'★'.repeat(Math.floor(content.rating))}</span>}
            </footer>
          </blockquote>
        );
      case 'CTA':
        return (
          <section style={combinedStyle}>
            <h2>{content.title}</h2>
            <p>{content.text}</p>
            {content.targetPage ? (
              <button onClick={() => onNavigateToPage(content.targetPage)}>{content.buttonText}</button>
            ) : (
              <a href="#">{content.buttonText}</a>
            )}
          </section>
        );
      case 'Gallery':
        return (
          <div style={combinedStyle}>
            {content.images?.map((img, i) => (
              <img key={i} src={img.src} alt={img.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ))}
          </div>
        );
      case 'Pricing':
        const isYearly = window.isYearlyToggle || false;
        const priceMonthly = parseFloat(content.priceMonthly) || 0;
        const priceYearly = parseFloat(content.priceYearly) || 0;
        const price = isYearly ? priceYearly : priceMonthly;
        const period = isYearly ? (content.periodYearly || '/yr') : (content.periodMonthly || '/mo');
        const features = content.features || [];

        return (
          <div
            data-pricing-card="true"
            data-price-monthly={content.priceMonthly || 0}
            data-price-yearly={content.priceYearly || 0}
            data-period-monthly={content.periodMonthly || '/mo'}
            data-period-yearly={content.periodYearly || '/yr'}
            data-currency={content.currency || '$'}
            style={{
              ...combinedStyle,
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '1.5rem',
              textAlign: 'center',
              background: content.popular ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)' : '#ffffff',
              color: content.popular ? '#ffffff' : '#1e293b',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              position: 'relative'
            }}
          >
            {content.popular && <span style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', background: '#fbbf24', color: '#000', padding: '0.25rem 0.75rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 'bold' }}>MOST POPULAR</span>}
            <h3 style={{ margin: '0 0 0.5rem 0' }}>{content.title}</h3>
            <div className="price" style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
              {content.currency || '$'}{price}
              <small style={{ fontSize: '1rem', fontWeight: 'normal' }}> {period}</small>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, marginBottom: '1.5rem', textAlign: 'left' }}>
              {features.map((f, i) => (
                <li key={i} style={{ marginBottom: '0.5rem', color: content.popular ? '#f1f5f9' : '#1e293b', display: 'flex', alignItems: 'center' }}>
                  <span style={{ color: content.popular ? '#4ade80' : '#10b981', marginRight: '0.5rem', fontWeight: 'bold' }}>{f.included ? '✓' : '✗'}</span>
                  <span>{f.text}</span>
                </li>
              ))}
            </ul>
            <button
              data-pricing-button="true"
              style={{
                width: '100%',
                padding: '0.75rem 1.5rem',
                background: content.popular ? '#ffffff' : '#6366f1',
                color: content.popular ? '#6366f1' : '#ffffff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              {content.buttonText}
            </button>
          </div>
        );
      case 'FormBuilder':
        return (
          <form style={combinedStyle} onSubmit={(e) => e.preventDefault()}>
            {content.fields?.map((field, i) => (
              <div key={i} style={{ marginBottom: '0.5rem' }}>
                <label>{field.label || field.name}</label>
                <input type={field.type} name={field.name} style={{ width: '100%' }} />
              </div>
            ))}
            <button type="submit">{content.submitText || 'Submit'}</button>
          </form>
        );
      case 'Footer':
        return (
          <footer style={combinedStyle}>
            <p>{content.text}</p>
            {content.links && (
              <ul style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', padding: 0 }}>
                {content.links.map((link, i) => (
                  <li key={i}><a href={link.href}>{link.text}</a></li>
                ))}
              </ul>
            )}
          </footer>
        );
      case 'Video':
        return (
          <video src={content.src} poster={content.poster} controls autoPlay={content.autoplay} loop={content.loop} style={{ ...combinedStyle, objectFit: 'cover' }} />
        );
      case 'Audio':
        return (
          <audio src={content.src} controls autoPlay={content.autoplay} loop={content.loop} style={{ ...combinedStyle, width: '100%' }} />
        );
      case 'IFrame':
        return (
          <iframe src={content.src} style={{ ...combinedStyle, border: 0 }} allowFullScreen={content.allowFullscreen} />
        );
      case 'Container':
        return (
          <div style={{
            ...combinedStyle,
            maxWidth: content.maxWidth || '1200px',
            margin: content.centered ? '0 auto' : '0',
            padding: `${content.padding || 0}px`,
            boxSizing: 'border-box'
          }}>
            <p style={{ color: '#999', fontSize: '0.875rem' }}>Container</p>
          </div>
        );
      case 'Row':
        return (
          <div style={{
            ...combinedStyle,
            display: 'flex',
            flexDirection: content.direction || 'row',
            justifyContent: content.justify || 'flex-start',
            alignItems: content.align || 'stretch',
            gap: `${content.gap || 16}px`,
            flexWrap: 'wrap',
            boxSizing: 'border-box'
          }}>
            <p style={{ color: '#999', fontSize: '0.875rem', width: '100%' }}>Row (children positioned manually)</p>
          </div>
        );
      case 'Column':
        return (
          <div style={{
            ...combinedStyle,
            flex: `${content.grow || 0} ${content.shrink || 1} ${content.width || 'auto'}`,
            boxSizing: 'border-box',
            minWidth: 0
          }}>
            <p style={{ color: '#999', fontSize: '0.875rem' }}>Column</p>
          </div>
        );
      case 'Divider':
        return (
          <hr style={{
            ...combinedStyle,
            border: 'none',
            borderTop: `${content.thickness || 1}px ${content.style || 'solid'} ${content.color || '#ddd'}`,
            width: '100%',
            height: 0
          }} />
        );
      case 'Spacer':
        return (
          <div style={{
            ...combinedStyle,
            width: content.width || '100%'
          }} />
        );
      case 'Modal':
        return (
          <div style={{ ...combinedStyle, background: '#fff', border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
            <h3>{content.title}</h3>
            <p>{content.content}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button onClick={() => { /* close logic */ }}>{content.confirmText || 'OK'}</button>
              {content.showCancel && <button onClick={() => { /* cancel */ }}>{content.cancelText || 'Cancel'}</button>}
            </div>
          </div>
        );
      case 'Map':
        const mapSrc = content.provider === 'openstreetmap'
          ? `https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(content.lng)-0.01},${parseFloat(content.lat)-0.01},${parseFloat(content.lng)+0.01},${parseFloat(content.lat)+0.01}&layer=mapnik`
          : `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.3059353029!2d${content.lng}!3d${content.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0x0!2z${content.lat}${content.lng}!5e0`;
        return (
          <iframe
            src={mapSrc}
            style={{ ...combinedStyle, width: content.width || '100%', height: content.height || '400px', border: 0 }}
            loading="lazy"
            title="Map"
          />
        );
      case 'Carousel':
        const slides = content.slides || [];
        const [current, setCurrent] = useState(0);
        const next = () => setCurrent((c) => (c + 1) % slides.length);
        const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
        useEffect(() => {
          if (content.autoplay) {
            const timer = setInterval(next, content.interval || 3000);
            return () => clearInterval(timer);
          }
        }, [content.autoplay, content.interval, current]);
        return (
          <div style={{ ...combinedStyle, position: 'relative', overflow: 'hidden' }}>
            {slides.map((slide, idx) => (
              <div key={idx} style={{ display: idx === current ? 'block' : 'none' }}>
                <img src={slide.image || slide.src} alt={slide.caption || slide.alt} style={{ width: '100%', height: 'auto' }} />
                {(slide.caption || slide.title) && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', color: '#fff', padding: '0.5rem' }}>{slide.caption || slide.title}</div>}
              </div>
            ))}
            {content.showArrows !== false && (
              <>
                <button onClick={prev} style={{ position: 'absolute', left: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}>‹</button>
                <button onClick={next} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}>›</button>
              </>
            )}
            {content.showArrows === 'dots' && (
              <div style={{ position: 'absolute', bottom: '0.5rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.25rem' }}>
                {slides.map((_, idx) => (
                  <button key={idx} onClick={() => setCurrent(idx)} style={{ width: '8px', height: '8px', borderRadius: '50%', border: 'none', background: idx === current ? '#6366f1' : '#ccc', cursor: 'pointer' }} />
                ))}
              </div>
            )}
          </div>
        );
      case 'Alert':
        const alertColors = { success: '#d1fae5', info: '#dbeafe', warning: '#fef3c7', danger: '#fee2e2' };
        const alertTextColors = { success: '#065f46', info: '#1e40af', warning: '#92400e', danger: '#991b1b' };
        return (
          <div style={{ ...combinedStyle, background: alertColors[content.type] || alertColors.info, color: alertTextColors[content.type] || alertTextColors.info, padding: '1rem', borderRadius: '8px', border: '1px solid #fde68a' }}>
            <strong>{content.type?.toUpperCase()}</strong>: {content.message}
            {content.dismissible && <button onClick={() => onDelete(component.id)} style={{ float: 'right', background: 'transparent', border: 'none', cursor: 'pointer' }}>✕</button>}
          </div>
        );
      case 'Badge':
        return (
          <span style={{
            ...combinedStyle,
            background: { primary: '#6366f1', secondary: '#64748b', success: '#10b981', danger: '#ef4444', warning: '#f59e0b' }[content.color] || '#64748b',
            color: '#ffffff',
            padding: '0.25rem 0.75rem',
            borderRadius: content.pill ? '999px' : '4px',
            fontSize: '0.875rem',
            fontWeight: 'bold',
            display: 'inline-block'
          }}>
            {content.text}
          </span>
        );
      case 'Progress':
        return (
          <div style={{ ...combinedStyle, background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${parseFloat(content.percent) || 0}%`, background: content.color || '#6366f1', height: '100%', borderRadius: 'inherit', transition: 'width 0.3s ease' }} />
          </div>
        );
      case 'Table':
        const cols = content.columns || [];
        const rows = content.rows || [];
        return (
          <div style={combinedStyle}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {cols.map((c, i) => <th key={i} style={{ border: '1px solid #ddd', padding: '0.5rem', background: '#f8fafc' }}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} style={{ background: (content.striped && i % 2) ? '#f8fafc' : 'inherit' }}>
                    {row.map((cell, j) => (
                      <td key={j} style={{ border: '1px solid #eee', padding: '0.5rem' }}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'Toggle':
        return (
          <div style={{ ...combinedStyle, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="checkbox"
              data-toggle="pricing"
              checked={!!content.checked}
              onChange={(e) => onUpdate(component.id, { content: { ...content, checked: e.target.checked } })}
              style={{
                width: content.size || 24,
                height: content.size || 24,
                accentColor: content.activeColor || '#6366f1'
              }}
            />
            <span style={{ fontSize: '14px' }}>{content.label}</span>
          </div>
        );
      default:
        return <div style={combinedStyle}>Unknown: {type}</div>;
    }
  };

  const renderResizeHandles = () => {
    if (!isSelected) return null;
    const size = 12;
    const half = size / 2;
    const baseStyle = {
      position: 'absolute',
      width: size,
      height: size,
      background: '#0070f3',
      border: '2px solid white',
      borderRadius: '2px',
      zIndex: 9999,
      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
    };

    return (
      <>
        <div className="resize-handle nw" onMouseDown={(e) => handleResizeStart(e, 'nw')} style={{ ...baseStyle, top: -half, left: -half, cursor: 'nw-resize' }} />
        <div className="resize-handle ne" onMouseDown={(e) => handleResizeStart(e, 'ne')} style={{ ...baseStyle, top: -half, right: -half, cursor: 'ne-resize' }} />
        <div className="resize-handle se" onMouseDown={(e) => handleResizeStart(e, 'se')} style={{ ...baseStyle, bottom: -half, right: -half, cursor: 'se-resize' }} />
        <div className="resize-handle sw" onMouseDown={(e) => handleResizeStart(e, 'sw')} style={{ ...baseStyle, bottom: -half, left: -half, cursor: 'sw-resize' }} />
      </>
    );
  };

  return (
    <div
      ref={drag}
      onMouseDown={handleMouseDown}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      style={{
        position: 'absolute',
        left: parseLength(style?.left),
        top: parseLength(style?.top),
        width: style?.width || 'auto',
        height: style?.height || 'auto',
        border: isSelected ? '2px solid #0070f3' : '1px dashed transparent',
        padding: '0.5rem',
        boxSizing: 'border-box',
        cursor: 'move',
        userSelect: 'none',
        minWidth: 20,
        minHeight: 20,
      }}
      title="Drag to move, drag corner to resize"
    >
      {renderPreview()}
      {renderResizeHandles()}
    </div>
  );
};

export default CanvasComponent;
