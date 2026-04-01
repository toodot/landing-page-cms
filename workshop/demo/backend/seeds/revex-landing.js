const mongoose = require('mongoose');
const Template = require('../models/Template');

const revealTemplate = {
  name: 'Revex Landing',
  slug: 'revex-landing',
  description: 'A Revex-inspired landing page with hero, features, testimonials, pricing toggle, and footer. Features modern gradient styles, interactive pricing toggle, and scroll animations.',
  category: 'Landing',
  tags: ['Revex', 'Landing', 'Modern', 'Premium'],
  isPremium: false,
  featured: true,
  seo: {
    ogImage: 'https://placehold.co/1200x630?text=Revex+Landing',
    title: 'Revex Landing',
    description: 'Build your dream landing page with Revex design'
  },
  pages: [
    {
      id: 'page-1',
      name: 'Home',
      slug: 'home',
      components: [
        {
          id: 'hero-1',
          type: 'Hero',
          content: {
            headline: 'Build Your Dream Landing Page',
            subheadline: 'Revex-inspired design. Beautiful, responsive, fast.',
            cta: { text: 'Get Started', link: '#' }
          },
          style: {
            left: 64,
            top: 64,
            width: 1072,
            color: '#1e293b',
            fontSize: '48px',
            textAlign: 'center',
            backgroundColor: '#f8fafc',
            padding: '64px 0'
          }
        },
        {
          id: 'features-1',
          type: 'Features',
          content: {
            title: 'Why Choose Revex',
            items: [
              { title: 'Modern Design', description: 'Clean, contemporary aesthetics that convert' },
              { title: 'Responsive', description: 'Looks perfect on all devices' },
              { title: 'Fast Performance', description: 'Optimized for speed and SEO' },
              { title: 'Easy Customize', description: 'Intuitive builder and flexible options' }
            ],
            gridColumns: 4
          },
          style: {
            left: 64,
            top: 300,
            width: 1072,
            color: '#1e293b'
          }
        },
        {
          id: 'testimonial-1',
          type: 'Testimonial',
          content: {
            quote: 'This is the best landing page builder I\'ve ever used. It saved me countless hours!',
            name: 'Sarah Johnson',
            role: 'Marketing Director',
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            rating: 5
          },
          style: {
            left: 64,
            top: 600,
            width: 1072,
            textAlign: 'center'
          }
        },
        {
          id: 'pricing-toggle',
          type: 'Toggle',
          content: {
            label: 'Monthly / Yearly',
            checked: false,
            activeColor: '#6366f1',
            inactiveColor: '#cbd5e1',
            size: 24
          },
          style: {
            left: 560,
            top: 800,
            width: 120,
            height: 40
          }
        },
        {
          id: 'pricing-starter',
          type: 'Pricing',
          content: {
            title: 'Starter',
            priceMonthly: 29,
            priceYearly: 299,
            periodMonthly: '/mo',
            periodYearly: '/yr',
            currency: '$',
            popular: false,
            features: [
              { text: '1 Project', included: true },
              { text: 'Basic Analytics', included: true },
              { text: 'Email Support', included: false },
              { text: 'Custom Domain', included: false }
            ],
            buttonText: 'Get Started',
            targetPage: ''
          },
          style: {
            left: 64,
            top: 870,
            width: 300,
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }
        },
        {
          id: 'pricing-pro',
          type: 'Pricing',
          content: {
            title: 'Pro',
            priceMonthly: 79,
            priceYearly: 799,
            periodMonthly: '/mo',
            periodYearly: '/yr',
            currency: '$',
            popular: true,
            features: [
              { text: '10 Projects', included: true },
              { text: 'Advanced Analytics', included: true },
              { text: 'Priority Support', included: true },
              { text: 'Custom Domain', included: true },
              { text: 'Team Collaboration', included: true }
            ],
            buttonText: 'Get Started',
            targetPage: ''
          },
          style: {
            left: 413,
            top: 870,
            width: 300,
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            color: '#ffffff',
            border: '1px solid transparent',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center',
            boxShadow: '0 8px 30px rgba(99,102,241,0.2)'
          }
        },
        {
          id: 'pricing-enterprise',
          type: 'Pricing',
          content: {
            title: 'Enterprise',
            priceMonthly: 199,
            priceYearly: 1999,
            periodMonthly: '/mo',
            periodYearly: '/yr',
            currency: '$',
            popular: false,
            features: [
              { text: 'Unlimited Projects', included: true },
              { text: 'Enterprise Analytics', included: true },
              { text: '24/7 Phone Support', included: true },
              { text: 'Custom Domain', included: true },
              { text: 'SLA Guarantee', included: true }
            ],
            buttonText: 'Contact Sales',
            targetPage: ''
          },
          style: {
            left: 762,
            top: 870,
            width: 300,
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '1.5rem',
            textAlign: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }
        },
        {
          id: 'cta-1',
          type: 'CTA',
          content: {
            title: 'Ready to Get Started?',
            text: 'Join thousands of happy customers.',
            buttonText: 'Start Free Trial',
            buttonLink: '#'
          },
          style: {
            left: 64,
            top: 1300,
            width: 1072,
            textAlign: 'center',
            padding: '64px 0'
          }
        },
        {
          id: 'footer-1',
          type: 'Footer',
          content: {
            text: '© 2024 Revex Landing. All rights reserved.',
            links: [
              { text: 'Privacy', href: '#' },
              { text: 'Terms', href: '#' },
              { text: 'Contact', href: '#' }
            ]
          },
          style: {
            left: 64,
            top: 1500,
            width: 1072,
            textAlign: 'center',
            padding: '32px 0',
            borderTop: '1px solid #e5e7eb'
          }
        }
      ]
    }
  ],
  css: `
    .revex-btn {
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(99,102,241,0.3);
      cursor: pointer;
    }
    .revex-card-popular {
      border: 2px solid #6366f1 !important;
      transform: scale(1.05);
    }
  `,
  js: `
    document.addEventListener('DOMContentLoaded', function() {
      const toggle = document.querySelector('[data-toggle="pricing"]');
      if (toggle) {
        toggle.addEventListener('change', function() {
          window.isYearlyToggle = this.checked;
          document.querySelectorAll('[data-pricing-card]').forEach(card => {
            const isYearly = window.isYearlyToggle;
            const priceMonthly = parseFloat(card.dataset.priceMonthly);
            const priceYearly = parseFloat(card.dataset.priceYearly);
            const period = isYearly ? card.dataset.periodYearly : card.dataset.periodMonthly;
            const price = isYearly ? priceYearly : priceMonthly;
            card.querySelector('.price').textContent = card.dataset.currency + price + ' ' + period;
          });
        });
      }
    });
  `
};

module.exports = revealTemplate;
