# 004: State Management for Extension UI

**Status:** Accepted  
**Date:** 2026-03-27  
**Deciders:** Tech Lead, Frontend Team  
**Consulted:** Extension Developers  
**Informed:** UI/UX Team  

## Context

We are building a browser extension UI (React-based) that needs state management for:
- Extension configuration settings
- UI preferences (theme, layout)
- Session state (authenticated user, tokens)
- Feature flags and runtime toggles
- Cached data from API calls
- Form states and temporary UI state

The extension environment poses special constraints:
- Content scripts run in isolated worlds
- Background script needs to communicate with popup/options pages
- Storage may be async (chrome.storage)
- Need to persist some state across extension reloads
- Bundle size matters (extension size limits)

We considered:
- **React Context alone:** Too boilerplate-heavy for deep state; re-render issues
- **Redux:** Mature, but verbose; needs many packages (redux, react-redux, redux-thunk, redux-persist); bundle size ~10KB gzipped
- **Zustand:** Minimal API, small bundle (~2KB gzipped), built-in middleware support
- **Jotai:** Atomic state model; good for derived state but more complex mental model
- **Recoil:** experimental, Facebook-internal heritage, not actively developed

## Decision

We will use **Zustand** for global state management in the extension UI.

**Implementation Pattern:**

```typescript
// src/store/useAuthStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token, user) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'auth-storage' } // persisted to chrome.storage.local
  )
);

// src/store/useConfigStore.ts
interface ConfigState {
  apiUrl: string;
  theme: 'light' | 'dark';
  notificationsEnabled: boolean;
  setApiUrl: (url: string) => void;
  toggleTheme: () => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  apiUrl: 'https://api.example.com',
  theme: 'light',
  notificationsEnabled: true,
  setApiUrl: (url) => set({ apiUrl: url }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
```

**Guidelines:**
- One store per domain concern (auth, config, UI state, cache)
- Use `persist` middleware for chrome.storage sync (only for essential state)
- Keep state serializable (no functions, DOM nodes)
- Use selectors to avoid unnecessary re-renders
- Background script communicates via `chrome.runtime.sendMessage`; local stores update based on messages

**Directory Structure:**

```
src/
├── stores/
│   ├── useAuthStore.ts
│   ├── useConfigStore.ts
│   ├── useUICacheStore.ts
│   └── index.ts (barrel export)
├── components/
├── pages/
└── utils/
```

## Consequences

### Positive
- **Minimal boilerplate:** Much less than Redux; no actions, reducers, thunks needed
- **Small bundle size:** Critical for extension size constraints
- **TypeScript friendly:** Full type inference out of the box
- **Persist middleware built-in:** Easy chrome.storage integration
- **No provider wrapping needed:** Can call `useStore()` anywhere
- **Good devtools:** Suspend/resume, state inspection
- **Async actions supported:** Can have async logic directly in setters

### Negative
- **Less structure:** Freedom can lead to inconsistent patterns if not disciplined
- **No built-in action logging:** Unlike Redux DevTools (but zustand devtools exists)
- **Single store per module:** Might grow large if not split by concern
- **Limited community ecosystem:** Smaller than Redux ecosystem

## Alternatives Considered

1. **Redux Toolkit**
   - Pros: Very mature, huge ecosystem, excellent devtools, predictable
   - Cons: Verbose (slices, actions, reducers); bundle size larger; requires more boilerplate
   - Rejected because bundle size and complexity overkill for extension UI

2. **React Context + useReducer**
   - Pros: Built-in, no dependencies
   - Cons: Boilerplate for each context; provider hell; re-render performance issues with deep trees
   - Rejected because doesn't scale well for multiple domains

3. **Jotai**
   - Pros: Atomic model, great for derived/computed state; minimal
   - Cons: Different mental model (atoms); less familiar to team
   - Considered but Zustand simpler to adopt; Jotai as future option if atomic needs arise

4. **Recoil**
   - Pros: Facebook-developed, good for derived state
   - Cons: Experimental status; slower development; larger bundle
   - Rejected due to uncertainty

5. **MobX**
   - Pros: Reactive, less boilerplate than Redux
   - Cons: Magic behavior (decorators/transpilation); learning curve; not as TS-friendly
   - Rejected because team prefers explicit over implicit

6. **No state management (lift state up only)**
   - Rejected because: won't work for cross-component, cross-page state in extension
