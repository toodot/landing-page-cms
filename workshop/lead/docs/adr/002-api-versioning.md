# 002: API Versioning Strategy

**Status:** Accepted  
**Date:** 2026-03-27  
**Deciders:** Tech Lead, Backend Team, API Consumers  
**Consulted:** Frontend Team, DevOps  
**Informed:** API Client Teams  

## Context

Our API will evolve over time. We need a versioning strategy that:
- Allows backward compatibility for existing clients
- Enables breaking changes when necessary
- Communicates version clearly in URLs and documentation
- Avoids confusion like having both `/api` and `/api_new` simultaneously
- Supports gradual migration for clients

Initial implementation used `/api_new` for v2 while keeping `/api` for v1, leading to:
- Unclear version semantics
- Duplicate routing logic
- Confusion about which endpoint to use
- Difficulty deprecating old endpoints

## Decision

We will use **URL path versioning** with the pattern `/api/v{version}/` (e.g., `/api/v1/`, `/api/v2/`).

**Implementation Rules:**
1. **Current stable version:** `/api/v1/` (all v1 endpoints)
2. **Next version under development:** `/api/v2/` (in parallel during transition)
3. **Deprecated versions:** Remain functional for at least 6 months with `Deprecation` headers
4. **Default redirect:** After 6 months, `/api/` redirects to latest stable version `/api/v1/`
5. **Version is mandatory:** No endpoints without version prefix (except health checks, docs)
6. **Version in OpenAPI:** Each version has its own OpenAPI spec at `/api/v{version}/swagger.json`

**Example Route Structure:**
```
/api/v1/facebook/pages        (v1)
/api/v2/facebook/pages        (v2 with breaking changes)
 /api/health                  (versionless, stable)
 /api/docs                    (versioned docs)
```

## Consequences

### Positive
- **Clear and explicit:** Version is visible in URL, easy to understand
- **Cache-friendly:** Different versions can be cached independently
- **Simple routing:** Easy to route to correct version in code
- **Documentation clarity:** Separate docs per version
- **Client control:** Clients explicitly choose version; no silent upgrades
- **Standard practice:** Widely adopted pattern (GitHub, Stripe, etc.)

### Negative
- **URL churn:** Breaking changes require new URL paths
- **Code duplication risk:** Logic may be duplicated across versions if not careful
- **Migration burden:** Clients must update URLs; requires communication
- **Routing complexity:** Multiple version routes to maintain simultaneously

## Alternatives Considered

1. **Header-based versioning** (`Accept: application/vnd.api.v2+json`)
   - Rejected because URLs are more discoverable and easier to test/debug
   - Harder for non-technical users to understand
   - Browser/curl less straightforward

2. **Query parameter versioning** (`/api?version=2`)
   - Rejected because:
     - Cache key confusion (same URL, different content)
     - Less SEO/discoverability friendly
     - Easy to forget version parameter

3. **Content negotiation via Accept header**
   - Rejected for same reasons as header-based; also requires custom media types

4. **No versioning, just evolve in place**
   - Rejected because breaking changes would immediately break all clients
   - No backward compatibility guarantees

5. **/api_new pattern** (current)
   - Rejected because:
     - Unclear what "new" means (beta? stable?)
     - No semantic versioning
     - Hard to deprecate gracefully
     - Leads to "version sprawl" with multiple active versions
