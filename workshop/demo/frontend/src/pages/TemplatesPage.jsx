import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const TemplatesPage = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [priceRange, setPriceRange] = useState('');
  const [minRating, setMinRating] = useState(0);

  const token = localStorage.getItem('token');

  const categories = [
    '', 'business', 'portfolio', 'saas', 'e-commerce', 'blog', 'landing', 'event', 'charity', 'course', 'restaurant'
  ];

  const priceRanges = [
    { label: 'All Prices', value: '' },
    { label: 'Under $30', value: '0-30' },
    { label: '$30 - $50', value: '30-50' },
    { label: '$50 - $100', value: '50-100' },
    { label: '$100+', value: '100-' }
  ];

  const ratingOptions = [
    { label: 'All Ratings', value: 0 },
    { label: '4+ Stars', value: 4 },
    { label: '3+ Stars', value: 3 },
    { label: '2+ Stars', value: 2 }
  ];

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        let url = 'http://localhost:5000/api/templates';
        if (category) {
          url += `?category=${category}`;
        }
        const res = await axios.get(url);
        let data = res.data.templates || [];

        // Filters
        if (search) {
          const lower = search.toLowerCase();
          data = data.filter(t => 
            t.name.toLowerCase().includes(lower) || 
            t.description?.toLowerCase().includes(lower) ||
            t.tags?.some(tag => tag.toLowerCase().includes(lower))
          );
        }

        if (priceRange) {
          const [min, max] = priceRange.split('-').map(Number);
          data = data.filter(t => {
            if (max) {
              return t.price >= min && t.price <= max;
            } else {
              return t.price >= min;
            }
          });
        }

        if (minRating > 0) {
          data = data.filter(t => t.rating >= minRating);
        }

        // Sort
        if (sortBy === 'newest') {
          data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sortBy === 'name') {
          data.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortBy === 'price-low') {
          data.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-high') {
          data.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'rating') {
          data.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === 'popular') {
          data.sort((a, b) => (b.sales || 0) - (a.sales || 0));
        }

        setTemplates(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load templates');
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, [category, search, sortBy, priceRange, minRating]);

  const importTemplate = async (file) => {
    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await axios.post(
        'http://localhost:5000/api/templates/import',
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Imported successfully!');
      const res = await axios.get('http://localhost:5000/api/templates');
      setTemplates(res.data.templates);
    } catch (err) {
      alert('Import failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setImporting(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) importTemplate(file);
    e.target.value = '';
  };

  const getThumbnail = (t) => {
    if (t.seo?.ogImage) return t.seo.ogImage;
    const text = encodeURIComponent(t.name.substring(0, 20));
    return `https://placehold.co/300x200?text=${text}`;
  };

  const openPublicPage = (slug) => {
    window.open(`/page/${slug}`, '_blank');
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const stars = [];
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i}>★</span>);
    }
    if (hasHalf) {
      stars.push(<span key="half">½</span>);
    }
    return <span style={{ color: '#ffc107' }}>{stars}</span>;
  };

  return (
    <div style={{ padding: '2rem' }}>
      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #0070f3, #6a11cb)',
        color: 'white',
        padding: '3rem 2rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '2.5rem' }}>Template Marketplace</h1>
        <p style={{ margin: 0, fontSize: '1.2rem', opacity: 0.9 }}>150+ beautiful, responsive templates for your next project</p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <input
          type="text"
          placeholder="Search templates..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: '1 1 250px', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'All Categories'}
            </option>
          ))}
        </select>
        <select
          value={priceRange}
          onChange={(e) => setPriceRange(e.target.value)}
          style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
        >
          {priceRanges.map(range => (
            <option key={range.value} value={range.value}>{range.label}</option>
          ))}
        </select>
        <select
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
        >
          {ratingOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{ padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem' }}
        >
          <option value="newest">Newest</option>
          <option value="name">Name A-Z</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
          <option value="popular">Most Popular</option>
        </select>

        <div style={{ marginLeft: 'auto' }}>
          <label style={{ marginRight: '0.5rem' }}>Import JSON:</label>
          <input type="file" accept=".json" onChange={handleFileChange} disabled={importing || !token} />
          {importing && <span> Importing...</span>}
          {!token && <small> (login required)</small>}
        </div>
      </div>

      {loading ? (
        <p>Loading templates...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : templates.length === 0 ? (
        <p>No templates match your criteria.</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {templates.map(t => (
            <div key={t._id} style={{
              border: '1px solid #e0e0e0',
              borderRadius: '12px',
              overflow: 'hidden',
              background: '#fff',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              transition: 'transform 0.2s, box-shadow 0.2s',
              display: 'flex',
              flexDirection: 'column',
              ':hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 16px rgba(0,0,0,0.12)'
              }
            }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.12)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; }}>
              {/* Thumbnail with overlay */}
              <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                <img
                  src={getThumbnail(t)}
                  alt={t.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.target.src = `https://placehold.co/300x200?text=No+Image`; }}
                />
                <div style={{
                  position: 'absolute',
                  top: '0.5rem',
                  right: '0.5rem',
                  background: 'rgba(40, 167, 69, 0.9)',
                  color: 'white',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 'bold'
                }}>
                  ${t.price || 49}
                </div>
              </div>

              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', lineHeight: 1.3 }}>{t.name}</h3>

                {/* Rating & Sales */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  {renderStars(t.rating || 4.5)}
                  <span style={{ marginLeft: '0.5rem', color: '#666' }}>{(t.rating || 4.5).toFixed(1)}</span>
                  <span style={{ marginLeft: '0.5rem', color: '#999' }}>|</span>
                  <span style={{ marginLeft: '0.5rem', color: '#666' }}>{(t.sales || 0).toLocaleString()} sales</span>
                </div>

                <p style={{ margin: '0 0 1rem 0', color: '#555', fontSize: '0.95rem', lineHeight: 1.5, flex: 1 }}>
                  {t.description || 'No description provided.'}
                </p>

                {/* Tags */}
                {t.tags && t.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.75rem' }}>
                    {t.tags.slice(0, 3).map((tag, idx) => (
                      <span key={idx} style={{ 
                        background: '#e9ecef', 
                        color: '#495057', 
                        padding: '0.2rem 0.5rem', 
                        borderRadius: '4px', 
                        fontSize: '0.75rem' 
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '1rem' }}>
                  <span><strong>Pages:</strong> {t.pages ? t.pages.length : 1}</span>
                  <span style={{ marginLeft: '1rem' }}><strong>Category:</strong> {t.category || 'General'}</span>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                  <Link
                    to={`/templates/${t._id}`}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: '#0070f3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      textAlign: 'center',
                      textDecoration: 'none',
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => openPublicPage(t.slug)}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    Preview
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TemplatesPage;
