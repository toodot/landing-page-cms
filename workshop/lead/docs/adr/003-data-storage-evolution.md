# 003: Data Storage Evolution Strategy

**Status:** Accepted  
**Date:** 2026-03-27  
**Deciders:** Tech Lead, Database Team, DevOps  
**Consulted:** Backend Team  
**Informed:** All Tech Teams  

## Context

Our application data storage needs will evolve as we grow:

### Phase 1: Development/Prototyping
- Need quick iteration without database setup overhead
- Small datasets, single developer or small team
- No persistence requirements beyond restarts

### Phase 2: Early Production
- Need reliable persistence
- Simple queries, basic relationships
- Low to moderate traffic
- Single server deployment
- Need ACID transactions

### Phase 3: Scale/Growth
- High traffic, concurrent writes
- Need advanced features: replication, backups, connection pooling
- Potential horizontal scaling
- Complex queries, reporting needs
- High availability requirements

We need a migration path that:
- Minimizes code changes between phases
- Provides clear upgrade procedures
- Allows testing migrations in staging
- Supports rollback if needed
- Documents data integrity guarantees

## Decision

We will adopt a **three-phase data storage evolution**:

### Phase 1: JSON File Storage (mockData.json)
- **Technology:** File-based JSON
- **Use case:** Development, prototyping, local testing
- **Structure:** Domain-specific JSON files in `data/` directory
- **Code abstraction:** Repository pattern with `FileSystemRepository` implementation
- **When to upgrade:** Before first production deployment

### Phase 2: SQLite
- **Technology:** SQLite file-based database
- **Use case:** Early production, small deployments, embedded use
- **Structure:** Single `.db` file with relational schema
- **Migration:** fs-to-sqlite migration script; data transformation layer
- **Repository switch:** Replace FileSystemRepository with SQLiteRepository (same interface)
- **When to upgrade:** When concurrent writes or ACID needs exceed JSON file capabilities

### Phase 3: PostgreSQL
- **Technology:** PostgreSQL server
- **Use case:** Scale production, high concurrency, HA requirements
- **Structure:** Same schema as SQLite (with PostgreSQL-specific optimizations)
- **Migration:** sqlite-to-postgres migration; pg_dump/restore or custom ETL
- **Repository switch:** SQLiteRepository → PostgresRepository (same interface)
- **When to upgrade:** When SQLite becomes bottleneck (write contention, file size, connection limits)

**Common Pattern:** Repository abstraction ensures business logic stays unchanged across storage backends.

## Migration Strategy

### JSON → SQLite
1. Write migration script: `scripts/migrate-json-to-sqlite.js`
2. Create SQLite schema matching domain models
3. Transform JSON data → SQL INSERTs
4. Test on copy of production data in staging
5. Deploy: (a) deploy code with SQLite support (b) run migration (c) switch repo impl via config
6. Keep JSON files as backup for 30 days, then archive

### SQLite → PostgreSQL
1. Use `pgloader` or custom script for schema+data migration
2. Ensure indexes, constraints match SQLite schema
3. Test migration with large dataset in staging
4. Deploy: (a) provision PostgreSQL instance (b) migrate data (c) update config to use Postgres (d) verify (e) decommission SQLite after 30 days
5. Connection pooling via `pgbouncer` or application pool
6. Backup strategy: pg_dump daily + WAL archiving

**Rollback plan:** Keep old database files for 30 days; config allows switching back if needed.

## Consequences

### Positive
- **Incremental complexity:** Start simple, upgrade when needed
- **Code stability:** Repository abstraction isolates storage concerns
- **Testable:** Each phase can be tested independently
- **Low risk:** Rollback possible within 30-day window
- **Clear upgrade triggers:** Criteria defined for when to move to next phase
- **Minimal business logic changes:** All data transformation in migration scripts/repositories

### Negative
- **Migration effort required:** Each phase transition needs careful planning
- **Testing overhead:** Must test migrations with real data
- **Temporary duplication:** During transition, both old and new code paths exist
- **Schema drift risk:** Need to keep schemas in sync across backends
- **Operational complexity:** Multiple database technologies in play during transitions

## Alternatives Considered

1. **Start directly with PostgreSQL**
   - Rejected because: overkill for early stage, adds ops burden, local dev harder
   - Pros: consistent tech stack, no migrations needed

2. **Use ORM that abstracts storage** (Prisma, TypeORM)
   - Rejected because: ORMs add runtime overhead, may not support all DB-specific features
   - Considered but repository pattern gives more control; simpler to swap implementations

3. **JSON all the way** (no upgrade)
   - Rejected because: doesn't meet production persistence needs (concurrency, reliability)

4. **NoSQL (MongoDB) instead of relational**
   - Rejected because: relational model fits our domain relationships better
   - SQLite/PostgreSQL provide smooth migration path

5. **Cloud-managed DB from start** (RDS, Cloud SQL)
   - Rejected for cost reasons in early phase; vendor lock-in concerns
