#!/usr/bin/env python3
import json
from datetime import datetime, timedelta

# Sprint start: March 30, 2026 19:30 ICT
sprint_start = datetime(2026, 3, 30, 19, 30)

# Helper to calculate due time (add hours to sprint start)
def due_hours(offset):
    dt = sprint_start + timedelta(hours=offset)
    return dt.strftime('%Y-%m-%dT%H:%M:%S+07:00')

crew_tasks = {
    "Alpha": {
        "lead": "DevA1",
        "color": "red",
        "tasks": [
            {"name": "MongoDB connection + User schema", "due": due_hours(6), "list": "Backlog"},
            {"name": "Registration API (email + password)", "due": due_hours(7.5), "list": "Backlog"},
            {"name": "Login API (JWT)", "due": due_hours(9), "list": "Backlog"},
            {"name": "Protected routes middleware", "due": due_hours(10), "list": "Backlog"},
            {"name": "Rate limiting (Redis)", "due": due_hours(11), "list": "Backlog"},
            {"name": "Seed superadmin user", "due": due_hours(12), "list": "Backlog"},
            {"name": "Google OAuth integration", "due": due_hours(18), "list": "Backlog"},
            {"name": "Email verification (optional)", "due": due_hours(19), "list": "Backlog"},
            {"name": "Password reset flow", "due": due_hours(20), "list": "Backlog"},
            {"name": "User profile page", "due": due_hours(21), "list": "Backlog"},
            {"name": "Payment integration (Stripe checkout)", "due": due_hours(24), "list": "Backlog"},
            {"name": "Webhook handler", "due": due_hours(25), "list": "Backlog"},
            {"name": "Subscription management", "due": due_hours(26), "list": "Backlog"},
            {"name": "Payment error handling", "due": due_hours(34), "list": "Backlog"},
            {"name": "Email templates (welcome, reset, invoice)", "due": due_hours(36), "list": "Backlog"},
            {"name": "API rate limiting fine-tune", "due": due_hours(37), "list": "Backlog"},
        ]
    },
    "Beta": {
        "lead": "DevB1",
        "color": "green",
        "tasks": [
            {"name": "Component library scaffolding", "due": due_hours(6), "list": "Backlog"},
            {"name": "Button component", "due": due_hours(6.5), "list": "Backlog"},
            {"name": "Input component", "due": due_hours(7), "list": "Backlog"},
            {"name": "Card component", "due": due_hours(7.5), "list": "Backlog"},
            {"name": "Modal component", "due": due_hours(8), "list": "Backlog"},
            {"name": "Alert component", "due": due_hours(8.5), "list": "Backlog"},
            {"name": "Badge component", "due": due_hours(9), "list": "Backlog"},
            {"name": "Container layout", "due": due_hours(10), "list": "Backlog"},
            {"name": "Grid layout", "due": due_hours(10.5), "list": "Backlog"},
            {"name": "Flex layout", "due": due_hours(11), "list": "Backlog"},
            {"name": "Section layout", "due": due_hours(11.5), "list": "Backlog"},
            {"name": "Header component (responsive, navigation)", "due": due_hours(12), "list": "Backlog"},
            {"name": "Footer component", "due": due_hours(13), "list": "Backlog"},
            {"name": "Hero section (text, image, video backgrounds)", "due": due_hours(14), "list": "Backlog"},
            {"name": "Features & Benefits grid", "due": due_hours(15), "list": "Backlog"},
            {"name": "Testimonials carousel", "due": due_hours(16), "list": "Backlog"},
            {"name": "Pricing tables (tiered, toggle)", "due": due_hours(17), "list": "Backlog"},
            {"name": "Contact forms (recaptcha, validation)", "due": due_hours(18), "list": "Backlog"},
            {"name": "CTA variants", "due": due_hours(19), "list": "Backlog"},
            {"name": "Gallery & Portfolio grid (filter, lightbox)", "due": due_hours(20), "list": "Backlog"},
            {"name": "Newsletter signup (Mailchimp/convertkit)", "due": due_hours(21), "list": "Backlog"},
            {"name": "Countdown timer (event launch)", "due": due_hours(22), "list": "Backlog"},
            {"name": "Video embed component (YouTube, Vimeo)", "due": due_hours(23), "list": "Backlog"},
            {"name": "Accordion & Tabs", "due": due_hours(24), "list": "Backlog"},
            {"name": "Map integration (Google Maps)", "due": due_hours(25), "list": "Backlog"},
            {"name": "Stats & Metrics display", "due": due_hours(26), "list": "Backlog"},
            {"name": "Blog post components (list, grid, single)", "due": due_hours(27), "list": "Backlog"},
            {"name": "Social media share buttons", "due": due_hours(28), "list": "Backlog"},
            {"name": "Progress bars & loading indicators", "due": due_hours(29), "list": "Backlog"},
            {"name": "File upload preview", "due": due_hours(30), "list": "Backlog"},
            {"name": "Date picker (advanced)", "due": due_hours(32), "list": "Backlog"},
            {"name": "Color picker (advanced)", "due": due_hours(33), "list": "Backlog"},
            {"name": "Rich text editor (advanced)", "due": due_hours(34), "list": "Backlog"},
            {"name": "Component theming (CSS variables)", "due": due_hours(36), "list": "Backlog"},
            {"name": "Accessibility (ARIA)", "due": due_hours(37), "list": "Backlog"},
            {"name": "Component documentation (Storybook)", "due": due_hours(38), "list": "Backlog"},
        ]
    },
    "Gamma": {
        "lead": "DevG1",
        "color": "blue",
        "tasks": [
            {"name": "Canvas setup with react-dnd backend", "due": due_hours(8), "list": "Backlog"},
            {"name": "Component palette sidebar (draggable items)", "due": due_hours(10), "list": "Backlog"},
            {"name": "Drop zones + selection", "due": due_hours(11), "list": "Backlog"},
            {"name": "Property panel (text, color, image)", "due": due_hours(12), "list": "Backlog"},
            {"name": "Save to MongoDB", "due": due_hours(13), "list": "Backlog"},
            {"name": "Responsive preview toggle", "due": due_hours(14), "list": "Backlog"},
            {"name": "Undo/Redo with state history", "due": due_hours(16), "list": "Backlog"},
            {"name": "Template cloning & duplication", "due": due_hours(17), "list": "Backlog"},
            {"name": "Load page state from MongoDB", "due": due_hours(18), "list": "Backlog"},
            {"name": "Export to static HTML/CSS/JS", "due": due_hours(19), "list": "Backlog"},
            {"name": "Drag-and-drop validation (snap-to-grid, alignment)", "due": due_hours(20), "list": "Backlog"},
            {"name": "Real-time collaboration (optional stretch)", "due": due_hours(24), "list": "Backlog"},
            {"name": "Property panel advanced (all component props)", "due": due_hours(32), "list": "Backlog"},
            {"name": "Undo/redo full implementation", "due": due_hours(33), "list": "Backlog"},
            {"name": "Template cloning", "due": due_hours(34), "list": "Backlog"},
            {"name": "Builder performance optimization", "due": due_hours(35), "list": "Backlog"},
            {"name": "Real-time preview improvements", "due": due_hours(36), "list": "Backlog"},
            {"name": "Export template JSON", "due": due_hours(37), "list": "Backlog"},
            {"name": "Builder UX polish (tooltips, loading, errors)", "due": due_hours(38), "list": "Backlog"},
            {"name": "Save/load reliability (edge cases)", "due": due_hours(39), "list": "Backlog"},
            {"name": "Undo/redo edge cases", "due": due_hours(40), "list": "Backlog"},
        ]
    },
    "Delta": {
        "lead": "DevD1",
        "color": "purple",
        "tasks": [
            {"name": "Template schema + CRUD API", "due": due_hours(1.5), "list": "Backlog"},
            {"name": "Business template: Corporate", "due": due_hours(4), "list": "Backlog"},
            {"name": "Business template: Agency", "due": due_hours(5), "list": "Backlog"},
            {"name": "Business template: SaaS", "due": due_hours(6), "list": "Backlog"},
            {"name": "Business template: Consulting", "due": due_hours(7), "list": "Backlog"},
            {"name": "Business templates total 5", "due": due_hours(8), "list": "Backlog"},
            {"name": "Business templates total 10", "due": due_hours(10), "list": "Backlog"},
            {"name": "Business templates total 15", "due": due_hours(12), "list": "Backlog"},
            {"name": "Portfolio template: Creative", "due": due_hours(14), "list": "Backlog"},
            {"name": "Portfolio template: Photography", "due": due_hours(15), "list": "Backlog"},
            {"name": "Portfolio template: Designer", "due": due_hours(16), "list": "Backlog"},
            {"name": "Portfolio template: Developer", "due": due_hours(17), "list": "Backlog"},
            {"name": "Portfolio templates total 8", "due": due_hours(18), "list": "Backlog"},
            {"name": "Portfolio templates total 12", "due": due_hours(20), "list": "Backlog"},
            {"name": "Portfolio templates total 15", "due": due_hours(22), "list": "Backlog"},
            {"name": "Ecommerce template: Store", "due": due_hours(23), "list": "Backlog"},
            {"name": "Ecommerce template: Product", "due": due_hours(24), "list": "Backlog"},
            {"name": "Ecommerce template: Cart", "due": due_hours(25), "list": "Backlog"},
            {"name": "Ecommerce template: Checkout", "due": due_hours(26), "list": "Backlog"},
            {"name": "Ecommerce templates total 7", "due": due_hours(28), "list": "Backlog"},
            {"name": "Ecommerce templates total 12", "due": due_hours(30), "list": "Backlog"},
            {"name": "Ecommerce templates total 15", "due": due_hours(32), "list": "Backlog"},
            {"name": "Template preview generation", "due": due_hours(1.5), "list": "Backlog"},
            {"name": "Categorization + search", "due": due_hours(2), "list": "Backlog"},
            {"name": "Responsive testing across all templates", "due": due_hours(36), "list": "Backlog"},
            {"name": "SEO basics: meta tags, Open Graph, structured data", "due": due_hours(38), "list": "Backlog"},
            {"name": "Template preview generation (screenshots)", "due": due_hours(40), "list": "Backlog"},
            {"name": "Template import/export", "due": due_hours(41), "list": "Backlog"},
            {"name": "Template SEO optimization", "due": due_hours(46), "list": "Backlog"},
            {"name": "Template performance (image sizes, code)", "due": due_hours(47), "list": "Backlog"},
            {"name": "Template accessibility checks", "due": due_hours(48), "list": "Backlog"},
        ]
    },
    "Epsilon": {
        "lead": "DevE1",
        "color": "red",
        "tasks": [
            {"name": "Dashboard layout + routing", "due": due_hours(8.5), "list": "Backlog"},
            {"name": "User management (list, view) - superadmin only", "due": due_hours(10), "list": "Backlog"},
            {"name": "Page management (list own pages, CRUD)", "due": due_hours(13), "list": "Backlog"},
            {"name": "Settings page (basic)", "due": due_hours(14), "list": "Backlog"},
            {"name": "Audit log (basic)", "due": due_hours(15), "list": "Backlog"},
            {"name": "User management CRUD (edit, ban, roles)", "due": due_hours(18), "list": "Backlog"},
            {"name": "Template management (approve, edit, delete, feature)", "due": due_hours(20), "list": "Backlog"},
            {"name": "Page management (settings, SEO, custom domain)", "due": due_hours(22), "list": "Backlog"},
            {"name": "Analytics dashboard (charts, stats)", "due": due_hours(25), "list": "Backlog"},
            {"name": "Export to HTML/PDF", "due": due_hours(27), "list": "Backlog"},
            {"name": "Settings (OAuth, SMTP, payment keys)", "due": due_hours(28), "list": "Backlog"},
            {"name": "Audit log complete (with impersonation tracking)", "due": due_hours(30), "list": "Backlog"},
            {"name": "Impersonation feature (superadmin)", "due": due_hours(32), "list": "Backlog"},
            {"name": "Analytics accuracy verification", "due": due_hours(46), "list": "Backlog"},
            {"name": "Export quality (HTML validation, PDF)", "due": due_hours(47), "list": "Backlog"},
            {"name": "Settings security (encrypt stored keys)", "due": due_hours(48), "list": "Backlog"},
            {"name": "Audit log completeness", "due": due_hours(49), "list": "Backlog"},
        ]
    },
    "TechTeam1": {
        "lead": "TechTeam1 Lead",
        "color": "orange",
        "tasks": [
            {"name": "Windows Server 2025 VPS provisioning", "due": due_hours(8.5), "list": "Backlog"},
            {"name": "Install Node.js, Docker (MongoDB+Redis)", "due": due_hours(10.5), "list": "Backlog"},
            {"name": "Configure IIS + ARR + URL Rewrite", "due": due_hours(12.5), "list": "Backlog"},
            {"name": "SSL via Let's Encrypt", "due": due_hours(13.5), "list": "Backlog"},
            {"name": "PM2-windows-startup", "due": due_hours(14), "list": "Backlog"},
            {"name": "CI/CD pipeline (GitHub Actions)", "due": due_hours(15.5), "list": "Backlog"},
            {"name": "Test deployment on Windows VM", "due": due_hours(27.5), "list": "Backlog"},
            {"name": "Write deployment scripts (PowerShell)", "due": due_hours(29.5), "list": "Backlog"},
            {"name": "CI/CD finalize (auto-deploy)", "due": due_hours(31.5), "list": "Backlog"},
            {"name": "Monitoring setup (PM2 monit, alerts)", "due": due_hours(33.5), "list": "Backlog"},
            {"name": "Load balancer config (if needed)", "due": due_hours(34.5), "list": "Backlog"},
            {"name": "Final Windows deployment dry-run (staging)", "due": due_hours(36.5), "list": "Backlog"},
            {"name": "Production deployment plan final", "due": due_hours(37.5), "list": "Backlog"},
            {"name": "Monitoring alerts configured (Telegram/Slack)", "due": due_hours(39.5), "list": "Backlog"},
            {"name": "Failover plan (backup VPS)", "due": due_hours(40.5), "list": "Backlog"},
        ]
    },
    "TechTeam2": {
        "lead": "TechTeam2 Lead",
        "color": "orange",
        "tasks": [
            {"name": "MongoDB indexes", "due": due_hours(8.5), "list": "Backlog"},
            {"name": "Redis cache strategy", "due": due_hours(9.5), "list": "Backlog"},
            {"name": "Connection pooling", "due": due_hours(10), "list": "Backlog"},
            {"name": "Backup script", "due": due_hours(10.5), "list": "Backlog"},
            {"name": "MongoDB optimization (indexes, aggregation)", "due": due_hours(26), "list": "Backlog"},
            {"name": "Redis caching implementation", "due": due_hours(28), "list": "Backlog"},
            {"name": "Performance tuning (queries)", "due": due_hours(30), "list": "Backlog"},
            {"name": "Backup/restore testing", "due": due_hours(31), "list": "Backlog"},
            {"name": "Database backup test (restore from backup)", "due": due_hours(46.5), "list": "Backlog"},
            {"name": "Query performance profiling", "due": due_hours(47.5), "list": "Backlog"},
            {"name": "Redis cache hit rate optimization", "due": due_hours(48.5), "list": "Backlog"},
        ]
    },
    "TechTeam3": {
        "lead": "TechTeam3 Lead",
        "color": "orange",
        "tasks": [
            {"name": "Jest + React Testing Library setup", "due": due_hours(8.5), "list": "Backlog"},
            {"name": "Playwright E2E test framework", "due": due_hours(9.5), "list": "Backlog"},
            {"name": "Cross-browser testing matrix", "due": due_hours(12.5), "list": "Backlog"},
            {"name": "Accessibility audits (WCAG 2.1)", "due": due_hours(14.5), "list": "Backlog"},
            {"name": "Security scanning (OWASP ZAP, dependency audit)", "due": due_hours(16.5), "list": "Backlog"},
            {"name": "Coverage reports & integration into CI", "due": due_hours(17.5), "list": "Backlog"},
            {"name": "Write core E2E tests (register, create, edit, publish)", "due": due_hours(24), "list": "Backlog"},
            {"name": "Cross-browser testing (Chrome, Firefox, Safari, Edge)", "due": due_hours(27), "list": "Backlog"},
            {"name": "Mobile responsiveness final", "due": due_hours(29), "list": "Backlog"},
            {"name": "Accessibility audit (WCAG 2.1 AA)", "due": due_hours(31), "list": "Backlog"},
            {"name": "Security scan (npm audit, XSS scan)", "due": due_hours(33), "list": "Backlog"},
            {"name": "Full regression suite (all E2E tests)", "due": due_hours(42.5), "list": "Backlog"},
            {"name": "Fix any regression failures", "due": due_hours(44.5), "list": "Backlog"},
            {"name": "Final accessibility report (WCAG AA compliance)", "due": due_hours(45.5), "list": "Backlog"},
            {"name": "Final security scan (Snyk, npm audit)", "due": due_hours(46.5), "list": "Backlog"},
        ]
    }
}

# Merge with existing support tasks
with open('missing_trello_tasks.json', 'r', encoding='utf-8') as f:
    existing = json.load(f)

# Add crews to existing data
all_crews = {**existing['crews'], **crew_tasks}

data = {"crews": all_crews}

with open('all_trello_tasks.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Generated tasks: {len(all_crews)} crews")
total_tasks = sum(len(c['tasks']) for c in all_crews.values())
print(f"Total tasks: {total_tasks}")

# Also print as python dict for embedding
print("\n# Copy this into create_trello_setup.py if needed:")
print("crew_tasks =", json.dumps(crew_tasks, ensure_ascii=False, indent=2))
