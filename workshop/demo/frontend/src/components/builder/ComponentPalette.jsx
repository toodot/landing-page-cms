import React from 'react';
import { useDrag } from 'react-dnd';

const DraggableComponent = ({ type, label, onAdd }) => {
  const [{ isDragging }, drag, monitor] = useDrag({
    type: 'component',
    item: { type: type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  return (
    <div
      ref={drag}
      onClick={() => onAdd(type)}
      style={{
        padding: '0.5rem',
        margin: '0.25rem 0',
        border: '1px solid #ccc',
        borderRadius: '4px',
        cursor: 'move',
        opacity: isDragging ? 0.5 : 1,
        background: '#f9f9f9'
      }}
    >
      {label}
    </div>
  );
};

const ComponentPalette = ({ onAdd }) => {
  const components = [
    // Basic
    { type: 'Button', label: 'Button' },
    { type: 'Header', label: 'Header' },
    { type: 'Text', label: 'Text Block' },
    { type: 'Image', label: 'Image' },
    { type: 'Video', label: 'Video' },
    { type: 'Audio', label: 'Audio' },
    { type: 'IFrame', label: 'iFrame' },

    // Layout
    { type: 'Container', label: 'Container' },
    { type: 'Row', label: 'Row' },
    { type: 'Column', label: 'Column' },
    { type: 'Divider', label: 'Divider' },
    { type: 'Spacer', label: 'Spacer' },

    // Forms
    { type: 'FormBuilder', label: 'Form Builder' },
    { type: 'Input', label: 'Input' },
    { type: 'Textarea', label: 'Textarea' },
    { type: 'Select', label: 'Select' },
    { type: 'Checkbox', label: 'Checkbox' },
    { type: 'Radio', label: 'Radio' },
    { type: 'Switch', label: 'Switch' },

    // Display
    { type: 'Hero', label: 'Hero Section' },
    { type: 'Features', label: 'Features' },
    { type: 'CTA', label: 'Call to Action' },
    { type: 'Testimonial', label: 'Testimonial' },
    { type: 'Gallery', label: 'Gallery' },
    { type: 'Pricing', label: 'Pricing Table' },
    { type: 'Footer', label: 'Footer' },
    { type: 'Alert', label: 'Alert' },
    { type: 'Badge', label: 'Badge' },
    { type: 'Progress', label: 'Progress Bar' },
    { type: 'Table', label: 'Table' },

    // Navigation
    { type: 'Menu', label: 'Menu' },
    { type: 'Tabs', label: 'Tabs' },
    { type: 'Breadcrumb', label: 'Breadcrumb' },
    { type: 'Pagination', label: 'Pagination' },

    // Social
    { type: 'ShareButtons', label: 'Share Buttons' },
    { type: 'FollowButton', label: 'Follow Button' },

    // Interactive
    { type: 'Accordion', label: 'Accordion' },
    { type: 'Carousel', label: 'Carousel' },
    { type: 'Modal', label: 'Modal' },
    { type: 'Tooltip', label: 'Tooltip' },
    { type: 'Countdown', label: 'Countdown' },
    { type: 'Map', label: 'Map' },
    { type: 'Code', label: 'Code Block' },
    { type: 'Quote', label: 'Blockquote' },
  ];

  return (
    <div>
      {components.map(c => (
        <DraggableComponent key={c.type} type={c.type} label={c.label} onAdd={onAdd} />
      ))}
    </div>
  );
};

export default ComponentPalette;
