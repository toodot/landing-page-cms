import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import BuilderCanvas from '../components/builder/BuilderCanvas';
import PropertyEditor from '../components/builder/PropertyEditor';

const BuilderPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [pages, setPages] = useState([
    { id: 'page-1', name: 'Home', components: [] }
  ]);
  const [currentPageId, setCurrentPageId] = useState('page-1');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  // Load template from query param ?templateId=...
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const templateId = searchParams.get('templateId');
    if (templateId) {
      axios.get(`/api/templates/${templateId}`)
        .then(res => {
          const template = res.data.template;
          if (template && template.pages && template.pages.length) {
            setPages(template.pages);
            setCurrentPageId(template.pages[0].id);
          }
        })
        .catch(err => {
          console.error('Failed to load template', err);
          setMessage('Failed to load template');
        });
    }
  }, [location.search]);

  const currentPage = pages.find(p => p.id === currentPageId) || pages[0];
  const currentComponents = currentPage?.components || [];

  const addPage = () => {
    const newPage = {
      id: `page-${Date.now()}`,
      name: `Page ${pages.length + 1}`,
      components: []
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
  };

  const removePage = (pageId) => {
    if (pages.length <= 1) {
      setMessage('Cannot delete the only page');
      return;
    }
    const newPages = pages.filter(p => p.id !== pageId);
    setPages(newPages);
    if (currentPageId === pageId) {
      setCurrentPageId(newPages[0].id);
    }
  };

  const updatePageName = (pageId, name) => {
    setPages(pages.map(p => p.id === pageId ? { ...p, name } : p));
  };

  const getDefaultContent = (type) => {
    switch (type) {
      case 'Button':
        return { text: 'Button', link: '#' };
      case 'Header':
        return { text: 'Header', level: 'h2' };
      case 'Text':
        return { text: 'Text content' };
      case 'Image':
        return { src: 'https://via.placeholder.com/300x200', alt: 'Placeholder' };
      case 'Features':
        return { title: 'Features', items: [{ title: 'Feature', description: 'Desc' }], gridColumns: 3 };
      case 'Hero':
        return { headline: 'Hero Headline', subheadline: 'Subheadline', cta: { text: 'Click', link: '#' } };
      case 'Testimonial':
        return { quote: 'Testimonial quote', name: 'Author', role: 'CEO', avatar: 'https://via.placeholder.com/48', rating: 5 };
      case 'CTA':
        return { title: 'Call to Action', text: 'Get started', buttonText: 'Get Started', buttonLink: '#' };
      case 'Gallery':
        return { images: [{ src: 'https://via.placeholder.com/300x200', alt: 'img' }] };
      case 'Pricing':
        return {
          title: 'Plan',
          priceMonthly: 29,
          priceYearly: 299,
          periodMonthly: '/mo',
          periodYearly: '/yr',
          currency: '$',
          popular: false,
          features: [
            { text: 'Feature', included: true }
          ],
          buttonText: 'Get Started',
          targetPage: ''
        };
      case 'FormBuilder':
        return { fields: [{ name: 'email', type: 'email', label: 'Email' }], submitText: 'Submit' };
      case 'Footer':
        return { text: 'Footer text', links: [{ text: 'Link', href: '#' }] };
      case 'Toggle':
        return { label: 'Toggle', checked: false, activeColor: '#6366f1', inactiveColor: '#cbd5e1', size: 24 };
      case 'Video':
        return { src: '', poster: '', autoplay: false, controls: true, loop: false };
      case 'Audio':
        return { src: '', autoplay: false, controls: true, loop: false };
      case 'IFrame':
        return { src: '', width: '100%', height: '400', allowFullscreen: true };
      case 'Container':
        return { maxWidth: '1200px', centered: true, padding: 0 };
      case 'Row':
        return { direction: 'row', gap: 16, justify: 'flex-start', align: 'stretch' };
      case 'Column':
        return { width: 'auto', grow: 0, shrink: 1 };
      case 'Divider':
        return { thickness: 1, color: '#ddd', style: 'solid' };
      case 'Spacer':
        return { height: 20, width: '100%' };
      case 'Modal':
        return { title: 'Modal Title', content: 'Modal content', showCancel: true, confirmText: 'OK', cancelText: 'Cancel' };
      case 'Map':
        return { lat: '13.7563', lng: '100.5018', zoom: 10, provider: 'google' };
      case 'Carousel':
        return { slides: [{ image: 'https://via.placeholder.com/800x400', caption: 'Slide 1' }], autoplay: true, interval: 3000, showArrows: true };
      case 'Alert':
        return { type: 'info', message: 'Alert message', dismissible: true };
      case 'Badge':
        return { text: 'Badge', color: 'secondary', pill: false };
      case 'Progress':
        return { percent: 0, color: '#0070f3', striped: false, animated: false };
      case 'Table':
        return { columns: ['Col1', 'Col2'], rows: [['A', 'B']], striped: false, hover: false };
      case 'Menu':
        return { items: [{ label: 'Home', link: '#' }], orientation: 'horizontal', collapseOnMobile: false };
      case 'Tabs':
        return { tabs: [{ label: 'Tab 1', content: 'Content 1' }], activeTab: 0 };
      case 'Breadcrumb':
        return { items: [{ label: 'Home', link: '#' }], separator: '/' };
      case 'Pagination':
        return { totalItems: 0, itemsPerPage: 10, currentPage: 1 };
      case 'ShareButtons':
        return { platforms: ['facebook', 'twitter'], size: 'small', shape: 'square' };
      case 'FollowButton':
        return { platform: 'facebook', username: '', size: 'medium' };
      case 'Accordion':
        return { title: 'Accordion Title', content: 'Content', expanded: false };
      case 'Tooltip':
        return { text: 'Hover me', tooltip: 'Tooltip text', position: 'top' };
      case 'Countdown':
        return { targetDate: new Date().toISOString(), format: 'digital', size: 24, color: '#000000' };
      case 'Code':
        return { code: '// code', language: 'javascript', theme: 'light', showLineNumbers: false, wrapLines: false };
      case 'Quote':
        return { text: 'Quote text', author: 'Author', image: '', position: 'left' };
      case 'Subtitle':
        return { text: 'Subtitle' };
      case 'Lead':
        return { text: 'Lead paragraph' };
      case 'Small':
        return { text: 'Small text' };
      case 'Uppercase':
        return { text: 'UPPERCASE' };
      case 'Highlight':
        return { text: 'Highlighted text' };
      default:
        return {};
    }
  };

  const addComponent = (type, x = 50, y = 50) => {
    const newComp = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type),
      style: { position: 'absolute', left: x, top: y }
    };
    setPages(pages.map(p => {
      if (p.id === currentPageId) {
        return { ...p, components: [...p.components, newComp] };
      }
      return p;
    }));
  };

  const updateComponent = (id, updates) => {
    setPages(pages.map(p => {
      if (p.id === currentPageId) {
        return {
          ...p,
          components: p.components.map(c => c.id === id ? { ...c, ...updates } : c)
        };
      }
      return p;
    }));
  };

  const deleteComponent = (id) => {
    setPages(pages.map(p => {
      if (p.id === currentPageId) {
        return { ...p, components: p.components.filter(c => c.id !== id) };
      }
      return p;
    }));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const selectComponent = (id) => {
    setSelectedId(id);
  };

  const navigateToPage = (pageId) => {
    setCurrentPageId(pageId);
  };

  const saveTemplate = async () => {
    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMessage('Not authenticated');
        navigate('/login');
        return;
      }
      const res = await axios.post('/api/templates', {
        name: `Multi-page Template`,
        description: 'Created with multi-page builder',
        pages: pages,
        css: '',
        js: ''
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(`Saved! Template ID: ${res.data.template?._id || res.data._id}`);
    } catch (err) {
      setMessage('Save failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  // Generate palette items list
  const componentTypes = [
    'Button', 'Header', 'Text', 'Image', 'Hero', 'Features', 'Testimonial', 'Pricing', 'CTA', 'Gallery',
    'FormBuilder', 'Footer', 'Toggle', 'Video', 'Audio', 'IFrame', 'Container', 'Row', 'Column',
    'Divider', 'Spacer', 'Modal', 'Map', 'Carousel', 'Alert', 'Badge', 'Progress', 'Table',
    'Menu', 'Tabs', 'Breadcrumb', 'Pagination', 'ShareButtons', 'FollowButton', 'Accordion',
    'Tooltip', 'Countdown', 'Code', 'Quote', 'Subtitle', 'Lead', 'Small', 'Uppercase', 'Highlight'
  ];

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '0.5rem 1rem', background: '#f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Builder</h2>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button onClick={addPage} style={{ padding: '0.5rem 1rem', borderRadius: '4px', border: '1px solid #ccc', background: 'white', cursor: 'pointer' }}>
            + Add Page
          </button>
          <button onClick={() => navigate('/templates')} style={{ padding: '0.5rem 1rem' }}>
            View Templates
          </button>
        </div>
      </div>

      {/* Page Tabs */}
      <div style={{ padding: '0.5rem 1rem', background: '#e0e0e0', display: 'flex', gap: '0.25rem' }}>
        {pages.map(page => (
          <div
            key={page.id}
            onClick={() => setCurrentPageId(page.id)}
            style={{
              padding: '0.5rem 1rem',
              background: page.id === currentPageId ? '#0070f3' : '#f0f0f0',
              color: page.id === currentPageId ? 'white' : 'black',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <input
              type="text"
              value={page.name}
              onChange={(e) => updatePageName(page.id, e.target.value)}
              onClick={(e) => e.stopPropagation()}
              style={{
                border: 'none',
                background: 'transparent',
                color: page.id === currentPageId ? 'white' : 'black',
                width: '80px',
                fontSize: 'inherit'
              }}
            />
            {pages.length > 1 && (
              <span
                onClick={(e) => { e.stopPropagation(); removePage(page.id); }}
                style={{ fontWeight: 'bold', cursor: 'pointer' }}
              >
                ×
              </span>
            )}
          </div>
        ))}
      </div>

      {message && <p style={{ padding: '0.5rem 1rem', margin: 0, background: message.includes('fail') ? '#f8d7da' : '#d4edda' }}>{message}</p>}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Palette */}
        <div style={{ width: '200px', padding: '1rem', borderRight: '1px solid #ddd', overflowY: 'auto' }}>
          <h4 style={{ margin: '0 0 1rem 0' }}>Components</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap' }}>
            {componentTypes.map(type => (
              <div
                key={type}
                draggable
                onDragStart={(e) => e.dataTransfer.setData('componentType', type)}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  margin: '0.25rem',
                  cursor: 'grab',
                  background: '#fff'
                }}
              >
                {type}
              </div>
            ))}
          </div>
        </div>

        {/* Canvas */}
        <div style={{ flex: 1, position: 'relative', overflow: 'auto', background: '#f9f9f9' }} id="builder-canvas"
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('componentType');
            if (type) {
              const rect = e.target.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              addComponent(type, x, y);
            }
          }}
          onDragOver={(e) => e.preventDefault()}
        >
          <BuilderCanvas
            components={currentComponents}
            selectedId={selectedId}
            onSelect={selectComponent}
            onUpdate={updateComponent}
            onDelete={deleteComponent}
            onAdd={addComponent}
            onNavigateToPage={navigateToPage}
            pages={pages}
          />
        </div>

        {/* Property Editor */}
        <div style={{ width: '300px', borderLeft: '1px solid #ddd', overflowY: 'auto' }}>
          <PropertyEditor
            component={currentComponents.find(c => c.id === selectedId) || null}
            onChange={(updates) => updateComponent(selectedId, updates)}
            onDelete={() => { if (selectedId) deleteComponent(selectedId); }}
            pages={pages}
          />
        </div>
      </div>
    </div>
  );
};

export default BuilderPage;
