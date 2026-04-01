import React, { useRef } from 'react';
import { useDrag } from 'react-dnd';

function CanvasComponent({ component, isSelected, onSelect }) {
  const ref = useRef(null);

  const [{ isDragging }, drag, dragPreview] = useDrag(() => ({
    type: 'CANVAS_COMPONENT',
    item: { id: component.id, existingId: component.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  drag(dragPreview);

  const style = {
    position: 'absolute',
    left: component.x,
    top: component.y,
    opacity: isDragging ? 0.5 : 1,
    border: isSelected ? '2px solid #007bff' : '1px solid transparent',
    cursor: 'move',
    padding: '4px',
    backgroundColor: '#fff',
    borderRadius: '4px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  };

  const renderContent = () => {
    switch (component.type) {
      case 'button':
        return (
          <button
            style={{
              backgroundColor: component.backgroundColor,
              color: component.color,
              border: 'none',
              padding: '8px 12px',
              cursor: 'pointer',
            }}
          >
            {component.text}
          </button>
        );
      case 'text':
        return (
          <p
            style={{
              fontSize: component.fontSize,
              color: component.color,
              margin: 0,
            }}
          >
            {component.text}
          </p>
        );
      case 'image':
        return (
          <img
            src={component.src}
            alt={component.alt}
            style={{ width: '150px', height: 'auto' }}
            draggable={false}
          />
        );
      case 'input':
        return (
          <input
            type="text"
            placeholder={component.placeholder}
            style={{ padding: '4px', border: '1px solid #ccc', borderRadius: '2px' }}
            readOnly
          />
        );
      default:
        return <div>Unknown</div>;
    }
  };

  return (
    <div ref={drag} style={style} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {renderContent()}
    </div>
  );
}

export default CanvasComponent;
