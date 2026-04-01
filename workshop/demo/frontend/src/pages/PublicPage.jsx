import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const PublicPage = () => {
  const { templateSlug, pageSlug } = useParams();
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        // Correct URL: /api/public/:templateSlug/page/:pageSlug
        const url = pageSlug 
          ? `/api/public/${templateSlug}/page/${pageSlug}`
          : `/api/public/${templateSlug}`;
        const res = await axios.get(url, {
          responseType: 'text' // get raw HTML
        });
        setHtml(res.data);
      } catch (err) {
        console.error('Error fetching page:', err);
        setError('Page not found');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [templateSlug, pageSlug]);

  if (loading) return <div style={{ padding: '2rem' }}>Loading page...</div>;
  if (error) return <div style={{ padding: '2rem' }}><p>{error}</p><Link to="/">Back to home</Link></div>;

  // Inject HTML directly (includes full HTML document)
  // Use iframe sandbox or dangerous innerHTML. For simplicity in prototype:
  return (
    <div 
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'auto' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default PublicPage;
