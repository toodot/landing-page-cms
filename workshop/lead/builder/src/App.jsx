import React, { useState, useEffect, useCallback } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import ComponentPalette from './ComponentPalette';
import Canvas from './Canvas';
import PropertyPanel from './PropertyPanel';
import TrashBin from './TrashBin';
import './App.css';

const STORAGE_KEY = 'landing-page-builder';
const AUTO_SAVE_DEBOUNCE = 1000;

function App() {
  const [components, setComponents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [trash, setTrash] = useState([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { components: savedComps, trash: savedTrash } = JSON.parse(saved);
        setComponents(savedComps || []);
        setTrash(savedTrash || []);
      } catch (e) {
        console.error('Failed to load saved data', e);
      }
    }
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      const data = { components, trash };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }, AUTO_SAVE_DEBOUNCE);
    return () => clearTimeout(timer);
  }, [components, trash]);

  const handleDrop = useCallback((item, x, y) => {
    if (item.existingId) {
      // Moving existing component
      setComponents(comps =>
        comps.map(c => (c.id === item.existingId ? { ...c, x, y } : c))
      );
    } else {
      // New component from palette
      const newComp = {
        id: Date.now().toString(),
        type: item.type,
        x,
        y,
        ...item.defaultProps,
      };
      setComponents(comps => [...comps, newComp]);
    }
  }, []);

  const selectComponent = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    const toDelete = components.find(c => c.id === selectedId);
    if (toDelete) {
      setTrash(t => [...t, toDelete]);
      setComponents(comps => comps.filter(c => c.id !== selectedId));
      setSelectedId(null);
    }
  }, [selectedId, components]);

  const restoreFromTrash = useCallback((index) => {
    const item = trash[index];
    if (item) {
      setComponents(comps => [...comps, item]);
      setTrash(t => t.filter((_, i) => i !== index));
    }
  }, [trash]);

  const updateProp = useCallback((key, value) => {
    if (!selectedId) return;
    setComponents(comps =>
      comps.map(c =>
        c.id === selectedId ? { ...c, [key]: value } : c
      )
    );
  }, [selectedId]);

  const exportJSON = () => {
    const data = JSON.stringify(components, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'landing-page-template.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (Array.isArray(imported)) {
          // Simple validation: check for required fields
          const valid = imported.every(
            c => c.id && c.type && typeof c.x === 'number' && typeof c.y === 'number'
          );
          if (valid) {
            setComponents(imported);
          } else {
            alert('Invalid template format');
          }
        } else {
          alert('Template must be an array');
        }
      } catch (err) {
        alert('Failed to parse JSON');
      }
    };
    reader.readAsText(file);
  };

  const selectedComponent = components.find(c => c.id === selectedId);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="app">
        <header>
          <h1>Landing Page Builder</h1>
          <div className="actions">
            <button onClick={exportJSON}>Export JSON</button>
            <label className="import-btn">
              Import JSON
              <input type="file" accept=".json" onChange={importJSON} hidden />
            </label>
            <button onClick={deleteSelected} disabled={!selectedId}>
              Delete
            </button>
          </div>
        </header>
        <div className="main">
          <ComponentPalette />
          <Canvas
            components={components}
            selectedId={selectedId}
            onDrop={handleDrop}
            onSelect={selectComponent}
          />
          <PropertyPanel
            component={selectedComponent}
            onChange={updateProp}
          />
        </div>
        <TrashBin trash={trash} onRestore={restoreFromTrash} />
      </div>
    </DndProvider>
  );
}

export default App;
