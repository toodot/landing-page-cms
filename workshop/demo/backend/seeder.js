const mongoose = require('mongoose');
const User = require('./models/User');
const Template = require('./models/Template');
const connectDB = require('./config/database');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Create super admin if not exists
    const superAdminData = {
      email: 'admin@example.com',
      password: 'admin123',
      name: 'Super Admin',
      role: 'superadmin',
      emailVerified: true
    };

    let admin = await User.findOne({ email: superAdminData.email });
    if (!admin) {
      admin = await User.create(superAdminData);
      console.log('✅ Super admin created:', admin.email);
      console.log('🔑 Password:', superAdminData.password);
    } else {
      console.log('👾 Super admin already exists:', admin.email);
    }

    // Create sample templates if none exist
    const existingTemplates = await Template.countDocuments();
    if (existingTemplates === 0) {
      const templates = [
        {
          name: 'Business Landing Page',
          description: 'Professional business template with hero, features, testimonials, and contact form',
          category: 'business',
          seo: {
            title: 'Business Landing Page',
            description: 'A professional business landing page template',
            ogImage: '',
            canonical: ''
          },
          components: [
            {
              id: 'header_1',
              type: 'header',
              content: {
                title: 'Acme Corp',
                navItems: [
                  { label: 'Home', href: '#home' },
                  { label: 'Features', href: '#features' },
                  { label: 'Contact', href: '#contact' }
                ]
              },
              style: { backgroundColor: '#333', color: '#fff', padding: '1rem' }
            },
            {
              id: 'hero_1',
              type: 'hero',
              content: {
                headline: 'Build Your Business With Us',
                subheadline: 'We provide the tools and expertise to help you succeed.',
                cta: { text: 'Get Started', link: '#contact' }
              },
              style: { padding: '4rem 2rem', textAlign: 'center', background: '#f5f5f5' }
            },
            {
              id: 'features_1',
              type: 'features',
              content: {
                title: 'Why Choose Us',
                items: [
                  { title: 'Expert Team', description: 'Experienced professionals dedicated to your success.' },
                  { title: 'Proven Results', description: 'Track record of delivering high-quality solutions.' },
                  { title: '24/7 Support', description: 'Round-the-clock support whenever you need it.' }
                ]
              },
              style: { padding: '2rem' }
            },
            {
              id: 'form_1',
              type: 'form',
              content: {
                fields: [
                  { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Your name' },
                  { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
                  { name: 'message', label: 'Message', type: 'textarea', placeholder: 'How can we help?' }
                ],
                submitText: 'Send Message'
              },
              style: { padding: '2rem', background: '#fff' }
            },
            {
              id: 'footer_1',
              type: 'footer',
              content: {
                text: '© 2025 Acme Corp. All rights reserved.',
                links: [
                  { text: 'Privacy', href: '/privacy' },
                  { text: 'Terms', href: '/terms' }
                ]
              },
              style: { background: '#333', color: '#fff', padding: '1rem', textAlign: 'center' }
            }
          ],
          css: 'body { margin: 0; font-family: sans-serif; } .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; } .btn { display: inline-block; padding: 0.75rem 1.5rem; background: #007BFF; color: #fff; text-decoration: none; border-radius: 4px; } .btn:hover { background: #0056b3; }',
          js: ''
        },
        {
          name: 'Portfolio Showcase',
          description: 'Creative portfolio template with gallery and testimonials',
          category: 'portfolio',
          seo: {
            title: 'Portfolio Showcase',
            description: 'A creative portfolio template for designers and artists',
            ogImage: '',
            canonical: ''
          },
          components: [
            {
              id: 'header_2',
              type: 'header',
              content: {
                title: 'Jane Designer',
                navItems: [
                  { label: 'Work', href: '#work' },
                  { label: 'About', href: '#about' },
                  { label: 'Contact', href: '#contact' }
                ]
              },
              style: { backgroundColor: '#000', color: '#fff', padding: '1rem' }
            },
            {
              id: 'hero_2',
              type: 'hero',
              content: {
                headline: 'Visual Designer & Artist',
                subheadline: 'Creating beautiful experiences through color and form.',
                cta: { text: 'View Work', link: '#work' }
              },
              style: { padding: '4rem 2rem', textAlign: 'center', background: '#111', color: '#fff' }
            },
            {
              id: 'gallery_1',
              type: 'gallery',
              content: {
                images: [
                  { src: 'https://via.placeholder.com/400x300?text=Project+1', alt: 'Project 1' },
                  { src: 'https://via.placeholder.com/400x300?text=Project+2', alt: 'Project 2' },
                  { src: 'https://via.placeholder.com/400x300?text=Project+3', alt: 'Project 3' }
                ]
              },
              style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', padding: '2rem' }
            },
            {
              id: 'testimonial_1',
              type: 'testimonial',
              content: {
                quote: 'Jane transformed our brand identity completely. Highly recommended!',
                author: 'Happy Client'
              },
              style: { padding: '2rem', background: '#f9f9f9', fontStyle: 'italic' }
            },
            {
              id: 'footer_2',
              type: 'footer',
              content: {
                text: '© 2025 Jane Designer. All rights reserved.',
                links: [
                  { text: 'Instagram', href: 'https://instagram.com' },
                  { text: 'Behance', href: 'https://behance.net' }
                ]
              },
              style: { background: '#000', color: '#fff', padding: '1rem', textAlign: 'center' }
            }
          ],
          css: 'body { margin: 0; font-family: "Helvetica Neue", Arial, sans-serif; } .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; }',
          js: ''
        },
        {
          name: 'Ecommerce Storefront',
          description: 'Modern ecommerce template with product showcase and CTA',
          category: 'ecommerce',
          seo: {
            title: 'Ecommerce Storefront',
            description: 'Modern ecommerce template for online stores',
            ogImage: '',
            canonical: ''
          },
          components: [
            {
              id: 'header_3',
              type: 'header',
              content: {
                title: 'ShopEasy',
                navItems: [
                  { label: 'Products', href: '#products' },
                  { label: 'About', href: '#about' },
                  { label: 'Contact', href: '#contact' }
                ]
              },
              style: { backgroundColor: '#fff', color: '#333', padding: '1rem', borderBottom: '1px solid #eee' }
            },
            {
              id: 'hero_3',
              type: 'hero',
              content: {
                headline: 'New Season Arrivals',
                subheadline: 'Discover the latest trends in fashion and lifestyle.',
                cta: { text: 'Shop Now', link: '#products' }
              },
              style: { padding: '4rem 2rem', textAlign: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: '#fff' }
            },
            {
              id: 'features_2',
              type: 'features',
              content: {
                title: 'Why Shop With Us',
                items: [
                  { title: 'Free Shipping', description: 'On all orders over $50' },
                  { title: 'Easy Returns', description: '30-day return policy' },
                  { title: 'Secure Payment', description: '100% secure checkout' }
                ]
              },
              style: { padding: '2rem', background: '#f9f9f9' }
            },
            {
              id: 'cta_1',
              type: 'cta',
              content: {
                title: 'Limited Time Offer',
                text: 'Get 20% off on your first purchase. Use code WELCOME20.',
                buttonText: 'Claim Offer',
                buttonLink: '#products'
              },
              style: { padding: '2rem', textAlign: 'center', background: '#ff6b6b', color: '#fff' }
            },
            {
              id: 'footer_3',
              type: 'footer',
              content: {
                text: '© 2025 ShopEasy. All rights reserved.',
                links: [
                  { text: 'Privacy', href: '/privacy' },
                  { text: 'Terms', href: '/terms' },
                  { text: 'Contact', href: '/contact' }
                ]
              },
              style: { background: '#333', color: '#fff', padding: '1rem', textAlign: 'center' }
            }
          ],
          css: 'body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; } .container { max-width: 1200px; margin: 0 auto; padding: 0 1rem; } .btn { display: inline-block; padding: 0.75rem 1.5rem; background: #fff; color: #764ba2; text-decoration: none; border-radius: 4px; font-weight: bold; }',
          js: ''
        }
      ];

      for (const tpl of templates) {
        await Template.create(tpl);
      }
      console.log('✅ Sample templates created:', templates.length);
    } else {
      console.log(`👾 ${existingTemplates} templates already exist`);
    }

    console.log('✅ Database seeding complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
