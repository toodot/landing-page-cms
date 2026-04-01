# Knowledge Base — Tech Department

## Tech Stack
- Backend: Node.js 20 + TypeScript
- Frontend: React 18 + Next.js 14
- Database: PostgreSQL 15 + Redis 7
- Infrastructure: AWS + Kubernetes
- CI/CD: GitHub Actions

## Coding Standards
- ESLint + Prettier (enforce via CI)
- Test coverage: > 80%
- PR ต้องมี review ก่อน merge
- Conventional Commits

## Security Policies
- ห้าม commit secret/credential
- ทุก API ต้องมี authentication
- HTTPS only
- Dependency update: ทุกสัปดาห์

## Deployment Rules
- ห้าม deploy production หลัง 16.00 วันศุกร์
- ต้องมี rollback plan ก่อน deploy
- Staging ต้องผ่านก่อน production เสมอ

## SLA
- API p99: < 500ms
- Uptime: 99.9%
- Incident response: < 15 นาที