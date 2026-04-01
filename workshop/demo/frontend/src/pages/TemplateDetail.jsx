import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const TemplateDetail = () => {
  const { id } = useParams();
  const [template, setTemplate] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllReviews, setShowAllReviews] = useState(false);

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const res = await axios.get(`/api/templates/${id}`);
        setTemplate(res.data.template);

        // Fetch related templates (same category, different)
        if (res.data.template.category) {
          const relatedRes = await axios.get(`/api/templates?category=${res.data.template.category}`);
          const relatedTemplates = relatedRes.data.templates
            .filter(t => t._id !== id)
            .slice(0, 4);
          setRelated(relatedTemplates);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load template');
      } finally {
        setLoading(false);
      }
    };
    fetchTemplate();
  }, [id]);

  const isOwner = template && userId && template.userId && template.userId.toString() === userId.toString();

  const handleBuy = () => {
    alert('Demo mode – Purchase flow not implemented. Contact admin for licensing.');
  };

  const openPublicPage = (slug, pageSlug) => {
    const url = pageSlug ? `/page/${slug}/${pageSlug}` : `/page/${slug}`;
    window.open(url, '_blank');
  };

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let stars = [];
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i}>★</span>);
    }
    if (hasHalf) stars.push(<span key="half">½</span>);
    return <span style={{ color: '#ffc107', fontSize: '1.2rem' }}>{stars}</span>;
  };

  // Generate fake reviews if none
  const generateFakeReviews = (count) => {
    const reviews = [];
    const names = ['Alice', 'Bob', 'Charlie', 'Diana', 'Ethan', 'Fiona', 'George', 'Hanna'];
    const comments = [
      'Amazing template! Easy to customize.',
      'Great support and clean code.',
      'Exactly what I needed for my startup.',
      'Beautiful design, fast loading.',
      'Highly recommended for professionals.'
    ];
    for (let i = 0; i < count; i++) {
      reviews.push({
        name: names[Math.floor(Math.random() * names.length)],
        rating: parseFloat((Math.random() * 1 + 4).toFixed(1)),
        comment: comments[Math.floor(Math.random() * comments.length)],
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
      });
    }
    return reviews.sort((a,b) => new Date(b.date) - new Date(a.date));
  };

  if (loading) return <p>Loading template...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!template) return <p>Template not found.</p>;

  // Reviews – only compute after template is loaded
  const reviews = (template.reviews || 0) > 0 ? generateFakeReviews(Math.min(template.reviews, 20)) : [];

  // Gallery images: use page-specific placeholders
  const galleryImages = template.pages?.map((page, idx) => ({
    slug: page.slug,
    name: page.name,
    img: `https://placehold.co/1200x630?text=${encodeURIComponent(page.name)}`
  })) || [];

  const currentImg = galleryImages[0] || { img: `https://placehold.co/1200x630?text=${encodeURIComponent(template.name)}` };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Breadcrumb */}
      <nav style={{ marginBottom: '1rem' }}>
        <Link to="/templates">Templates Marketplace</Link> / <span>{template.name}</span>
      </nav>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        {/* Main content */}
        <div style={{ flex: '3 1 600px' }}>
          {/* Gallery */}
          <div style={{ marginBottom: '2rem' }}>
            <img
              src={currentImg.img}
              alt={template.name}
              style={{ width: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', overflowX: 'auto' }}>
              {galleryImages.map((img, idx) => (
                <img
                  key={img.slug}
                  src={img.img}
                  alt={img.name}
                  style={{ width: '80px', height: '60px', objectFit: 'cover', cursor: 'pointer', border: idx===0 ? '2px solid #0070f3' : '2px solid transparent', borderRadius: '4px' }}
                  onClick={() => { /* in real app, set currentImg */ }}
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <section style={{ marginBottom: '2rem' }}>
            <h2>Template Description</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.7, color: '#444' }}>
              {template.description}
            </p>
          </section>

          {/* Features Checklist */}
          <section style={{ marginBottom: '2rem' }}>
            <h2>What's Included</h2>
            <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.75rem' }}>
              {[
                `📄 ${template.pages?.length || 1} Responsive Page${template.pages?.length !== 1 ? 's' : ''}`,
                '🧩 35+ Component Types',
                '🎨 Full CSS Customization',
                '📱 Mobile-Friendly',
                '⚡ Fast Loading',
                '🔍 SEO Optimized',
                '📤 Export to JSON',
                '🔄 Lifetime Updates',
                '💬 6 Months Support',
                '📚 Detailed Documentation'
              ].map((item, i) => (
                <li key={i} style={{ background: '#f8f9fa', padding: '0.75rem', borderRadius: '6px' }}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Pages Overview */}
          <section style={{ marginBottom: '2rem' }}>
            <h2>Pages</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {template.pages?.map(page => (
                <div key={page.id} style={{ border: '1px solid #e0e0e0', borderRadius: '8px', padding: '1rem', background: '#fafafa' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{page.name}</h4>
                  <p style={{ fontSize: '0.9rem', color: '#666' }}>{page.components?.length || 0} components</p>
                  {/* <Link
                    to={`/page/${template.slug}/${page.slug}`}
                    target="_blank"
                    style={{ color: '#0070f3', textDecoration: 'none', fontSize: '0.9rem' }}
                  >
                    Preview →
                  </Link> Disabled for MVP */}
                </div>
              ))}
            </div>
          </section>

          {/* Customer Reviews */}
          {reviews.length > 0 && (
            <section style={{ marginBottom: '2rem' }}>
              <h2>Customer Reviews ({template.reviews})</h2>
              <div>
                {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review, idx) => (
                  <div key={idx} style={{ borderBottom: '1px solid #eee', padding: '1rem 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>{review.name}</strong>
                      <span style={{ color: '#ffc107' }}>{renderStars(review.rating)}</span>
                    </div>
                    <p style={{ margin: 0, color: '#555' }}>"{review.comment}"</p>
                    <small style={{ color: '#999' }}> • {review.date}</small>
                  </div>
                ))}
              </div>
              {reviews.length > 3 && (
                <button onClick={() => setShowAllReviews(!showAllReviews)} style={{ marginTop: '1rem', background: 'none', border: 'none', color: '#0070f3', cursor: 'pointer' }}>
                  {showAllReviews ? 'Show Less' : 'Show All Reviews'}
                </button>
              )}
            </section>
          )}

          {/* FAQ */}
          <section>
            <h2>FAQ</h2>
            <div style={{ marginTop: '1rem' }}>
              {[
                { q: 'What do I get after purchase?', a: 'You will receive a ZIP file containing JSON export, all assets, and documentation.' },
                { q: 'Can I use this for multiple projects?', a: 'Yes, the license allows unlimited personal and commercial projects.' },
                { q: 'Is support included?', a: '6 months of support is included. Extensions available.' },
                { q: 'How do I import the template?', a: 'Use the Import JSON feature in the builder after logging in.' }
              ].map((faq, idx) => (
                <div key={idx} style={{ marginBottom: '1rem' }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{faq.q}</h4>
                  <p style={{ margin: 0, color: '#555' }}>{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div style={{ flex: '1 1 300px' }}>
          <div style={{ position: 'sticky', top: '2rem' }}>
            {/* Price Card */}
            <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              <div style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>${template.price || 49}</span>
                <span style={{ color: '#666', marginLeft: '0.5rem' }}>One-time payment</span>
              </div>

              <button
                onClick={handleBuy}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  marginBottom: '0.5rem'
                }}
              >
                Buy Now
              </button>

              {isOwner && (
                <Link
                  to={`/builder?templateId=${template._id}`}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '1rem',
                    background: '#0070f3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '1.1rem',
                    textAlign: 'center',
                    textDecoration: 'none',
                    marginBottom: '0.5rem'
                  }}
                >
                  Edit in Builder
                </Link>
              )}

              <div style={{ fontSize: '0.95rem', color: '#333', marginTop: '1rem', lineHeight: 1.8 }}>
                <p><strong>Author:</strong> {template.author || 'Official'}</p>
                <p><strong>Category:</strong> {template.category}</p>
                <p><strong>Created:</strong> {new Date(template.createdAt).toLocaleDateString()}</p>
                <p><strong>Last Update:</strong> {new Date(template.updatedAt).toLocaleDateString()}</p>
                <p><strong>Rating:</strong> {renderStars(template.rating || 4.5)} {(template.rating || 4.5).toFixed(1)} ({template.reviews || 0} reviews)</p>
              </div>
            </div>

            {/* Tags */}
            {template.tags && template.tags.length > 0 && (
              <div style={{ marginTop: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', background: '#fff' }}>
                <h4 style={{ margin: '0 0 1rem 0' }}>Tags</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {template.tags.map((tag, i) => (
                    <span key={i} style={{ background: '#e9ecef', color: '#495057', padding: '0.3rem 0.6rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Related Templates */}
            {related.length > 0 && (
              <div style={{ marginTop: '1.5rem', border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', background: '#fff' }}>
                <h4 style={{ margin: '0 0 1rem 0' }}>Related Templates</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {related.map(t => (
                    <Link key={t._id} to={`/templates/${t._id}`} style={{ display: 'flex', gap: '0.75rem', textDecoration: 'none', color: 'inherit' }}>
                      <img src={getThumbnail(t)} alt={t.name} style={{ width: '60px', height: '45px', objectFit: 'cover', borderRadius: '4px' }} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{t.name}</div>
                        <div style={{ fontSize: '0.85rem', color: '#666' }}>${t.price || 49} • {t.pages?.length || 1} pages</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateDetail;

function getThumbnail(t) {
  if (t.seo?.ogImage) return t.seo.ogImage;
  const text = encodeURIComponent(t.name.substring(0, 20));
  return `https://placehold.co/300x200?text=${text}`;
}
