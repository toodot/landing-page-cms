import React from 'react';

function TrashBin({ trash, onRestore }) {
  if (trash.length === 0) return null;

  return (
    <div className="trash-bin" style={{ backgroundColor: '#f8d7da', padding: '10px', margin: '10px', borderRadius: '4px' }}>
      <h4>Trash ({trash.length})</h4>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {trash.map((item, idx) => (
          <li key={idx} style={{ margin: '4px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{item.type} ({item.id})</span>
            <button onClick={() => onRestore(idx)}>Restore</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TrashBin;
