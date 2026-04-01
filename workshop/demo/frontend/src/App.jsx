import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Hero from '../components/Hero.jsx';
import Features from '../components/Features.jsx';
import CTA from '../components/CTA.jsx';
import Footer from '../components/Footer.jsx';
import SignupPage from './pages/SignupPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BuilderPage from './pages/BuilderPage.jsx';
import TemplatesPage from './pages/TemplatesPage.jsx';
import TemplateDetail from './pages/TemplateDetail.jsx';
// import PublicPage from './pages/PublicPage.jsx'; // Disabled for MVP demo (not implemented)
import AdminDashboard from './pages/AdminDashboard.jsx';
import './index.css';

const App = () => {
  return (
    <BrowserRouter>
      <div>
        <Header logo="Landing CMS" />
        <Routes>
          <Route path="/" element={
            <>
              <Hero
                title="Build Landing Pages Fast"
                subtitle="Drag & drop builder with 50+ components"
                ctaText="Get Started"
                ctaLink="/signup"
              />
              <Features
                title="Why Choose Us"
                items={[
                  { title: 'Easy to Use', description: 'Intuitive drag-and-drop interface' },
                  { title: 'Responsive', description: 'Templates work on all devices' },
                  { title: 'SEO Ready', description: 'Built-in meta tags and optimization' }
                ]}
              />
              <CTA
                title="Ready to start?"
                text="Sign up now and build your landing page in minutes."
                buttonText="Sign Up"
                buttonLink="/signup"
              />
            </>
          } />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/builder" element={<BuilderPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/:id" element={<TemplateDetail />} />
          <Route path="/admin" element={<AdminDashboard />} />
          {/* <Route path="/page/:templateSlug/:pageSlug?" element={<PublicPage />} /> Disabled for MVP */}
        </Routes>
        <Footer text="© 2024 Landing Page CMS" />
      </div>
    </BrowserRouter>
  );
};

export default App;
