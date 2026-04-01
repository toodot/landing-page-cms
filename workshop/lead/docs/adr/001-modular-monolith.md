# 001: Modular Monolith Architecture

**Status:** Accepted  
**Date:** 2026-03-27  
**Deciders:** Tech Lead, System Architects  
**Consulted:** Backend Team, Frontend Team  
**Informed:** All Tech Teams  

## Context

The application started as a monolithic codebase with mixed concerns, making it difficult to:
- Scale development across multiple teams
- Isolate domain logic for testing and maintenance
- Add new features without impacting existing functionality
- Deploy updates selectively

We need a clear separation of concerns while maintaining a single deployable unit (monolith) to avoid the complexity of distributed systems at our current scale.

## Decision

We will adopt a **Modular Monolith** architecture with clear domain boundaries:

```
src/
├── domains/
│   ├── facebook/           # Facebook integration domain
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── index.ts
│   ├── tools/              # Tool management domain
│   │   ├── api/
│   │   ├── models/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── index.ts
│   └── shared/             # Cross-cutting concerns
│       ├── config/
│       ├── utils/
│       ├── types/
│       ├── middleware/
│       └── index.ts
├── app.ts                  # Application entry point
├── server.ts               # Server configuration
└── index.ts               # Root barrel export
```

**Key Principles:**
1. **Domain Isolation:** Each domain is a self-contained module with its own models, services, repositories, and API routes.
2. **Shared Kernel:** Common utilities, types, and configuration live in `domains/shared/`.
3. **Dependency Rule:** Domains can depend on `shared`, but not on other domains. Domain-to-domain communication goes through well-defined interfaces.
4. **Single Build Output:** All modules compile into a single deployable artifact.
5. **Database Schema:** Shared database with domain-specific tables; clear ownership per domain.

## Consequences

### Positive
- **Clear boundaries:** Teams can work independently within their domains
- **Easy to understand:** Developers can locate code by business capability
- **Simple deployment:** Still a single monolith, no service discovery needed
- **Refactoring-friendly:** Internal changes within a domain don't affect others
- **Testability:** Each domain can be tested in isolation
- **Gradual evolution:** Can extract domains to microservices later if needed

### Negative
- **Still a monolith:** All domains share the same runtime and database
- **Careful dependency management required:** Risk of circular dependencies if not disciplined
- **Initial overhead:** Requires upfront thought about domain boundaries
- **Database coupling:** Shared database can become a bottleneck (mitigated by schema ownership rules)

## Alternatives Considered

1. **Layered Architecture (controllers/services/repositories)**
   - Rejected because it leads to "big ball of mud" where all layers become coupled
   - Doesn't enforce domain boundaries

2. **Full Microservices**
   - Rejected due to premature optimization; adds complexity in networking, deployment, monitoring
   - Not justified at our current scale and team size

3. **Feature-based structure (by feature, not domain)**
   - Considered but domains align better with business capabilities and team structure
   - Features may span multiple domains; domains provide better long-term organization

4. **Hexagonal/Clean Architecture**
   -ports and adapters provide good testability but add abstraction layers
   - May be overkill; modular monolith gives similar benefits with less ceremony
