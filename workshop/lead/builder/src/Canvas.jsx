import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import CanvasComponent from './CanvasComponent';

function Canvas({ components, selectedId, onDrop, onSelect }) {
  const canvasRef = useRef(null);

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ['PALETTE_ITEM', 'CANVAS_COMPONENT'],
    drop: (item, monitor) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const offset = monitor.getClientOffset();
      const x = offset.clientX - rect.left;
      const y = offset.clientY - rect.top;
      if (item.existingId) {
        onDrop({ ...item, existingId: item.id }, x, y);
      } else {
        onDrop(item, x, y);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }));

  drop(canvasRef);

  const borderColor = selectedId ? '#007bff' : canDrop ? '#28a745' : isOver ? '#dc3545' : '#ced4da';

  return (
    <div
      ref={canvasRef}
      className="canvas"
      style={{
        border: `2px dashed ${borderColor}`,
        minHeight: '500px',
        position: 'relative',
        overflow: 'auto',
        backgroundColor: '#f9f9f9',
        flex: 1,
        margin: '10px',
      }}
    >
      {components.map((comp) => (
        <CanvasComponent
          key={comp.id}
          component={comp}
          isSelected={selectedId === comp.id}
          onSelect={() => onSelect(comp.id)}
        />
      ))}
    </div>
  );
}

export default Canvas;
