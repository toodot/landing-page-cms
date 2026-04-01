import React from 'react';
import { useDrag } from 'react-dnd';

const ITEMS = [
  { type: 'button', label: 'Button', defaultProps: { text: 'Click me', backgroundColor: '#007bff', color: '#fff' } },
  { type: 'text', label: 'Text', defaultProps: { text: 'Text block', fontSize: 16, color: '#000' } },
  { type: 'image', label: 'Image', defaultProps: { src: 'https://via.placeholder.com/150', alt: 'Image' } },
  { type: 'input', label: 'Input', defaultProps: { placeholder: 'Enter text...' } },
];

function DraggableItem({ type, label, defaultProps }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'PALETTE_ITEM',
    item: { type, defaultProps },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      style={{ opacity: isDragging ? 0.5 : 1, cursor: 'move', padding: '8px', border: '1px solid #ccc', margin: '4px', borderRadius: '4px' }}
    >
      {label}
    </div>
  );
}

function ComponentPalette() {
  return (
    <aside className="palette">
      <h3>Components</h3>
      {ITEMS.map((item) => (
        <DraggableItem key={item.type} {...item} />
      ))}
    </aside>
  );
}

export default ComponentPalette;
export { ITEMS };
