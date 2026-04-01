import React from 'react';
import { useDrop } from 'react-dnd';
import ComponentPalette from './ComponentPalette';
import CanvasComponent from './CanvasComponent';
import PropertyEditor from './PropertyEditor';

const BuilderCanvas = ({
  components,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
  onAdd,
  onNavigateToPage,
  pages = []
}) => {
  const [{ isOver, canDrop }, drop] = useDrop({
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
      canDrop: monitor.canDrop(),
    }),
  });

  const handleCanvasClick = (e) => {
    if (e.target === e.currentTarget) onSelect(null);
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Left: Palette */}
      <div style={{ width: '200px', borderRight: '1px solid #ddd', padding: '1rem', overflowY: 'auto' }}>
        <h3>Components</h3>
        <ComponentPalette onAdd={onAdd} />
      </div>

      {/* Center: Canvas */}
      <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <div
          id="builder-canvas"
          ref={drop}
          onClick={handleCanvasClick}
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
              Drop to add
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
              onNavigateToPage={onNavigateToPage}
              pages={pages}
            />
          ))}
        </div>
      </div>

      {/* Right: Properties */}
      <div style={{ width: '250px', borderLeft: '1px solid #ddd', padding: '1rem', overflowY: 'auto' }}>
        <h3>Properties</h3>
        {selectedId ? (
          <PropertyEditor
            component={components.find(c => c.id === selectedId)}
            pages={pages}
            onChange={(updates) => onUpdate(selectedId, updates)}
            onDelete={() => onDelete(selectedId)}
          />
        ) : (
          <p>Select a component to edit its properties.</p>
        )}
      </div>
    </div>
  );
};

export default BuilderCanvas;
