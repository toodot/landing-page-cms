import React from 'react';
import { useDrop, useDrag } from 'react-dnd';

const DroppableCanvas = ({
  components,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onAdd
}) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'component',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      if (offset) {
        const canvasRect = document.getElementById('builder-canvas')?.getBoundingClientRect();
        if (canvasRect) {
          const x = offset.x - canvasRect.left;
          const y = offset.y - canvasRect.top;
          onAdd(item.type, x, y);
        }
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div style={{ width: '200px', borderRight: '1px solid #ddd', padding: '1rem', overflowY: 'auto' }}>
        <h3>Components</h3>
        {/* ComponentPalette 这里应该被传下来, 暂时用占位 */}
        <div>Palette placeholder</div>
      </div>

      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <div
          id="builder-canvas"
          ref={drop}
          style={{
            minHeight: '80vh',
            border: isOver ? '4px dashed #0070f3' : '2px dashed #ccc',
            borderRadius: '8px',
            padding: '1rem',
            background: isOver ? '#e6f7ff' : '#fafafa',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.2s ease',
            boxShadow: isOver ? '0 0 20px rgba(0,112,243,0.3)' : 'none',
          }}
        >
          {components.length === 0 && !isOver ? (
            <p style={{ color: '#999', textAlign: 'center', marginTop: '2rem', fontSize: '1.2rem' }}>
              Drag components here to start building
            </p>
          ) : isOver ? (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: '1.5rem',
              color: '#0070f3',
              fontWeight: 'bold',
              pointerEvents: 'none',
              opacity: 0.8,
            }}>
              Drop component here
            </div>
          ) : null}
          {components.map(comp => (
            <CanvasComponent
              key={comp.id}
              component={comp}
              isSelected={comp.id === selectedId}
              onSelect={() => onSelect(comp.id)}
              onUpdate={onUpdate}
              onDelete={() => onDelete(comp.id)}
            />
          ))}
        </div>
      </div>

      <div style={{ width: '250px', borderLeft: '1px solid #ddd', padding: '1rem', overflowY: 'auto' }}>
        <h3>Properties</h3>
        {/* PropertyEditor 这里应该被传下来 */}
        <div>Properties placeholder</div>
      </div>
    </div>
  );
};

const CanvasComponent = ({ component, isSelected, onSelect, onUpdate, onDelete }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'canvas-component',
    item: { id: component.id, type: component.type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  });

  const [resizing, setResizing] = React.useState(null);

  const handleMouseDown = (e) => {
    if (e.target.classList.contains('resize-handle')) return;
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const initialLeft = typeof component.style?.left === 'number' ? component.style.left : parseFloat(component.style?.left) || 0;
    const initialTop = typeof component.style?.top === 'number' ? component.style.top : parseFloat(component.style?.top) || 0;

    const onMouseMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      onUpdate({
        style: {
          ...component.style,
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
    const startWidth = component.style?.width || 100;
    const startHeight = component.style?.height || 50;
    const startLeft = component.style?.left || 0;
    const startTop = component.style?.top || 0;

    const onMouseMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      let newWidth = startWidth;
      let newHeight = startHeight;
      let newLeft = startLeft;
      let newTop = startTop;

      switch (direction) {
        case 'se':
          newWidth = startWidth + dx;
          newHeight = startHeight + dy;
          break;
        case 'sw':
          newWidth = startWidth - dx;
          newHeight = startHeight + dy;
          newLeft = startLeft + dx;
          break;
        case 'ne':
          newWidth = startWidth + dx;
          newHeight = startHeight - dy;
          newTop = startTop + dy;
          break;
        case 'nw':
          newWidth = startWidth - dx;
          newHeight = startHeight - dy;
          newLeft = startLeft + dx;
          newTop = startTop + dy;
          break;
      }

      if (newWidth < 20) newWidth = 20;
      if (newHeight < 20) newHeight = 20;

      onUpdate({
        style: {
          ...component.style,
          width: newWidth,
          height: newHeight,
          left: newLeft,
          top: newTop,
        }
      });
    };

    const onMouseUp = () => {
      setResizing(null);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    setResizing(direction);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const renderPreview = () => {
    const { type, content, style } = component;
    const combinedStyle = {
      ...style,
      position: 'absolute',
      left: (style?.left || 0),
      top: (style?.top || 0),
      width: style?.width || 'auto',
      height: style?.height || 'auto',
      cursor: 'move',
      boxSizing: 'border-box',
    };
    switch (type) {
      case 'Button':
        return (
          <button
            style={combinedStyle}
            onClick={(e) => e.stopPropagation()}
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
        return <img src={content.src} alt={content.alt} style={combinedStyle} />;
      case 'Hero':
        return (
          <section style={combinedStyle}>
            <h2>{content.headline}</h2>
            <p>{content.subheadline}</p>
            {content.cta && <a href={content.cta.link}>{content.cta.text}</a>}
          </section>
        );
      case 'Features':
        return (
          <section style={combinedStyle}>
            <h2>{content.title}</h2>
            {content.items?.map((item, idx) => (
              <div key={idx}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </section>
        );
      case 'CTA':
        return (
          <section style={combinedStyle}>
            <h2>{content.title}</h2>
            <p>{content.text}</p>
            <a href={content.buttonLink}>{content.buttonText}</a>
          </section>
        );
      case 'Testimonial':
        return (
          <blockquote style={combinedStyle}>
            <p>"{content.quote}"</p>
            <footer>— {content.author}</footer>
          </blockquote>
        );
      case 'Gallery':
        return (
          <div style={combinedStyle}>
            {content.images?.map((img, i) => (
              <img key={i} src={img.src} alt={img.alt} style={{ width: '100px', height: '100px', objectFit: 'cover', margin: '2px' }} />
            ))}
          </div>
        );
      case 'Pricing':
        return (
          <div style={{ ...combinedStyle, border: '1px solid #ddd', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
            <h3>{content.title}</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{content.price} <small>{content.period}</small></div>
            <ul>
              {content.features?.map((f, i) => <li key={i}>{f}</li>)}
            </ul>
            <a href="#">{content.buttonText || 'Choose'}</a>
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
      default:
        return <div style={combinedStyle}>Unknown: {type}</div>;
    }
  };

  return (
    <div
      ref={drag}
      onMouseDown={handleMouseDown}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
      style={{
        position: 'absolute',
        left: component.style?.left || 0,
        top: component.style?.top || 0,
        width: component.style?.width || 'auto',
        height: component.style?.height || 'auto',
        border: isSelected ? '2px solid #0070f3' : '1px dashed transparent',
        padding: '0.5rem',
        background: isDragging ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.9)',
        cursor: 'move',
        zIndex: isSelected ? 10 : 1,
        userSelect: 'none',
        minWidth: '50px',
        minHeight: '30px',
        boxSizing: 'border-box',
      }}
      title="Drag to move"
    >
      {renderPreview()}
      {isSelected && (
        <>
          <div className="resize-handle nw" onMouseDown={(e) => handleResizeStart(e, 'nw')} />
          <div className="resize-handle ne" onMouseDown={(e) => handleResizeStart(e, 'ne')} />
          <div className="resize-handle se" onMouseDown={(e) => handleResizeStart(e, 'se')} />
          <div className="resize-handle sw" onMouseDown={(e) => handleResizeStart(e, 'sw')} />
        </>
      )}
    </div>
  );
};

export default DroppableCanvas;