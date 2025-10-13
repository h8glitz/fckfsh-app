# Research: FCKFSH FSD Migration & Testing Infrastructure

**Feature**: 001-fckfsh-fck-fashion  
**Phase**: 0 - Outline & Research  
**Date**: 2025-10-01  
**Focus**: Frontend FSD migration strategy + Testing setup

---

## R1: FSD Migration Strategy

### Decision: Incremental Feature-by-Feature Migration

**Rationale:**
- Maintains app functionality during migration (zero downtime requirement)
- Enables parallel work (different features can be migrated independently)
- Reduces merge conflict risks
- Allows testing each feature migration before proceeding

**Migration Order (Priority):**
1. **features/news** (Priority 1 - High traffic, self-contained)
2. **features/exchange** (Priority 1 - Business critical, complex state)
3. **features/shows** (Priority 2 - Partially migrated, finish remaining)
4. **features/brand** (Priority 2 - Large feature, many components)
5. **pages/admin** (Priority 3 - Admin-only, lower risk)
6. **features/wardrobe** (Priority 3 - Check if still used)

**Implementation Pattern Per Feature:**
```
1. Create feature structure:
   features/<name>/
   ├── api/          # API calls (from shared/api or services)
   ├── model/        # Business logic, hooks, types (TypeScript)
   │   ├── types.ts
   │   ├── use<Feature>.ts
   │   └── <feature>Store.ts (if Zustand needed)
   ├── ui/           # React components (TypeScript)
   │   ├── <Feature>Page.tsx
   │   ├── <Feature>Card.tsx
   │   └── <Feature>List.tsx
   └── index.ts      # Barrel export

2. Convert components JSX → TSX
3. Extract business logic → custom hooks
4. Replace context with Zustand stores (if needed)
5. Update imports in App.jsx/router
6. Test feature functionality
7. Delete legacy component files
8. Commit with descriptive message
```

**Alternatives Considered:**
- **Big Bang Migration:** Rejected - too risky, would break app during migration
- **Parallel Codebase:** Rejected - maintenance nightmare, doubles effort
- **Gradual Component Conversion:** Rejected - doesn't enforce FSD structure

**References:**
- Feature-Sliced Design documentation: https://feature-sliced.design/
- Existing migrated features: `features/auth/`, `features/games/`, `features/shop/`
- Migration status: `frontend/MIGRATION_PLAN.md`

---

## R2: Testing Framework Setup

### Decision: Vitest + React Testing Library (Frontend), Jest + Supertest (Backend)

**Rationale:**

**Frontend: Vitest**
- ✅ Native Vite integration (project already uses Vite 6.3)
- ✅ Fast HMR for test development
- ✅ Compatible with Jest API (easy transition)
- ✅ Better ESM support than Jest
- ✅ Built-in TypeScript support

**Frontend: React Testing Library**
- ✅ Constitutional requirement (specified in Principle IV)
- ✅ User-centric testing (tests behavior, not implementation)
- ✅ Works seamlessly with Vitest
- ✅ Industry standard for React testing

**Backend: Jest + Supertest**
- ✅ Constitutional requirement (specified in Principle IV)
- ✅ Jest mature for Node.js testing
- ✅ Supertest for HTTP assertion testing
- ✅ Good Sequelize mocking support

**Test Structure:**
```
frontend/tests/
├── unit/                    # Component unit tests
│   ├── NewsCard.test.tsx
│   └── ShopItem.test.tsx
├── integration/             # Feature integration tests
│   ├── news-flow.test.tsx
│   └── trade-flow.test.tsx
└── setup.ts                 # Test configuration

backend/tests/
├── unit/                    # Service/utility unit tests
│   ├── brandService.test.js
│   └── jwtHelper.test.js
├── integration/             # API integration tests
│   ├── auth.test.js
│   ├── brands.test.js
│   └── news.test.js
├── contract/                # API contract tests
│   ├── GET-api-users.test.js
│   └── POST-api-brands.test.js
└── setup.js                 # Test configuration + DB
```

**TDD Workflow (Constitutional Requirement):**
1. Write failing test
2. Run test → RED
3. Implement minimal code
4. Run test → GREEN
5. Refactor with passing tests

**Coverage Targets (from Constitution):**
- Backend: ≥70% lines, ≥80% services
- Frontend: ≥60% lines, 100% critical paths

**Configuration Files Needed:**
```javascript
// frontend/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      lines: 60,
      statements: 60,
      functions: 60,
      branches: 60,
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

// backend/jest.config.js
module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'services/**/*.js',
    'utils/**/*.js',
    'middlewares/**/*.js',
  ],
  coverageThreshold: {
    global: {
      lines: 70,
      statements: 70,
      functions: 80,
      branches: 70,
    },
  },
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
}
```

**Dependencies to Install:**
```json
// frontend/package.json (devDependencies)
{
  "vitest": "^1.0.0",
  "@vitest/ui": "^1.0.0",
  "@testing-library/react": "^14.0.0",
  "@testing-library/jest-dom": "^6.1.0",
  "@testing-library/user-event": "^14.5.0",
  "jsdom": "^23.0.0"
}

// backend/package.json (devDependencies)
{
  "jest": "^29.7.0",
  "supertest": "^6.3.0",
  "@types/jest": "^29.5.0"
}
```

**Alternatives Considered:**
- **Jest for Frontend:** Rejected - slower than Vitest with Vite, requires additional config
- **Cypress:** Deferred - E2E testing is Phase 2, focus on unit/integration first
- **Mocha/Chai:** Rejected - less TypeScript support, Jest/Vitest more modern

**References:**
- Vitest docs: https://vitest.dev/
- React Testing Library: https://testing-library.com/react
- Jest docs: https://jestjs.io/
- Supertest: https://github.com/ladjs/supertest

---

## R3: TypeScript Migration Patterns

### Decision: Type-First Migration (Complete typing per component during FSD migration)

**Rationale:**
- Constitutional requirement (Principle III): all new code must be TypeScript
- FSD migration provides natural refactoring opportunity
- Prevents partial typing debt accumulation
- Improves IDE support immediately

**Migration Pattern:**

**1. Component Conversion (JSX → TSX):**
```typescript
// BEFORE: components/NewsComponents/NewsCard.jsx
import React from 'react';

export default function NewsCard({ news, onLike, onComment }) {
  // Implementation
}

// AFTER: features/news/ui/NewsCard.tsx
import React from 'react';
import { News } from '../model/types';

interface NewsCardProps {
  news: News;
  onLike: (newsId: number) => void;
  onComment: (newsId: number) => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({ 
  news, 
  onLike, 
  onComment 
}) => {
  // Implementation with types
}
```

**2. Type Definitions (model/types.ts):**
```typescript
// features/news/model/types.ts

export interface News {
  id: number;
  title: string;
  content: string;
  image: string | null;
  category: string;
  source: string;
  sourceUrl: string;
  views: number;
  likes: number;
  publicationDate: string;
  createdBy?: number;
  brandId?: number;
}

export interface NewsComment {
  id: number;
  newsId: number;
  userId: number;
  content: string;
  parentId: number | null;
  createdAt: string;
  user?: User;
  replies?: NewsComment[];
}

export interface NewsFilters {
  category?: string;
  search?: string;
  brandId?: number;
}
```

**3. Custom Hooks with Types:**
```typescript
// features/news/model/useNews.ts
import { useState, useEffect } from 'react';
import { News, NewsFilters } from './types';
import { newsApi } from '../api/newsApi';

export const useNews = (filters?: NewsFilters) => {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const data = await newsApi.getAll(filters);
        setNews(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNews();
  }, [filters]);

  return { news, loading, error };
};
```

**4. API Client with Types:**
```typescript
// features/news/api/newsApi.ts
import { apiClient } from '@/shared/api/apiClient';
import { News, NewsComment, NewsFilters } from '../model/types';

export const newsApi = {
  async getAll(filters?: NewsFilters): Promise<News[]> {
    const response = await apiClient.get<News[]>('/api/news', { params: filters });
    return response.data;
  },

  async getById(id: number): Promise<News> {
    const response = await apiClient.get<News>(`/api/news/${id}`);
    return response.data;
  },

  async like(newsId: number): Promise<void> {
    await apiClient.post(`/api/news/${newsId}/like`);
  },

  async comment(newsId: number, content: string, parentId?: number): Promise<NewsComment> {
    const response = await apiClient.post<NewsComment>(`/api/news/${newsId}/comments`, {
      content,
      parentId,
    });
    return response.data;
  },
};
```

**TypeScript Configuration (Already exists):**
```json
// frontend/tsconfig.json (existing - strict mode enabled)
{
  "compilerOptions": {
    "strict": true,              // ✅ Constitutional requirement
    "noUnusedLocals": true,      // ✅ Constitutional requirement
    "noUnusedParameters": true,  // ✅ Constitutional requirement
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "paths": {                   // ✅ FSD layer aliases configured
      "@/*": ["src/*"],
      "@/shared/*": ["src/shared/*"],
      "@/entities/*": ["src/entities/*"],
      "@/features/*": ["src/features/*"],
      "@/widgets/*": ["src/widgets/*"],
      "@/pages/*": ["src/pages/*"],
      "@/app/*": ["src/app/*"]
    }
  }
}
```

**No `any` Types Policy:**
- Use `unknown` if type truly unknown, then narrow with type guards
- Use explicit type assertions with justification comments
- Prefer union types over `any`

**Alternatives Considered:**
- **Gradual Typing (incremental any → typed):** Rejected - accumulates type debt
- **JSDoc types instead of TypeScript:** Rejected - not constitutional, no compile-time checks
- **.d.ts files for legacy code:** Rejected - doesn't migrate code, just papers over it

**References:**
- TypeScript Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- React TypeScript Cheatsheet: https://react-typescript-cheatsheet.netlify.app/
- Existing migrated types: `features/games/model/gameTypes.ts`

---

## R4: Legacy Context Removal Strategy

### Decision: Direct Replacement with Zustand Stores + FSD features

**Context Mapping:**

| Legacy Context | Replacement | Status |
|----------------|-------------|--------|
| `SettingsContextMigration.jsx` | `features/app-settings` | ✅ Migrated |
| `ModelContextMigration.jsx` | `features/3d-models` | ✅ Migrated |
| `DataContextMigration.jsx` | `features/data-cache` | ✅ Migrated |
| Other contexts in `/context` | Migrate to respective features | ⏳ TODO |

**Removal Steps:**
1. ✅ Verify replacement features are functional
2. ✅ Update all imports in components (replace context imports with feature imports)
3. ✅ Remove context provider wrappers from App.jsx
4. ✅ Delete legacy context files
5. ✅ Update documentation (MIGRATION_PLAN.md)

**Zustand Pattern (for stateful features):**
```typescript
// features/news/model/newsStore.ts (example if needed)
import { create } from 'zustand';
import { News, NewsFilters } from './types';

interface NewsState {
  news: News[];
  filters: NewsFilters;
  selectedNews: News | null;
  setNews: (news: News[]) => void;
  setFilters: (filters: NewsFilters) => void;
  selectNews: (news: News | null) => void;
}

export const useNewsStore = create<NewsState>((set) => ({
  news: [],
  filters: {},
  selectedNews: null,
  setNews: (news) => set({ news }),
  setFilters: (filters) => set({ filters }),
  selectNews: (selectedNews) => set({ selectedNews }),
}));
```

**When to Use Zustand vs Local State:**
- **Zustand:** Cross-feature state, persisted state, complex global state
- **Local State:** Component-specific, ephemeral, simple toggle states

**App.jsx Cleanup:**
```jsx
// BEFORE (current state with legacy contexts)
import { SettingsProvider } from './context/SettingsContextMigration';
import { ModelProvider } from './context/ModelContextMigration';
import { DataProvider } from './context/DataContextMigration';

function App() {
  return (
    <SettingsProvider>
      <ModelProvider>
        <DataProvider>
          {/* App content */}
        </DataProvider>
      </ModelProvider>
    </SettingsProvider>
  );
}

// AFTER (clean, no legacy contexts)
function App() {
  return (
    <AppProviders>  {/* Only Telegram and i18n providers remain */}
      {/* App content with FSD features */}
    </AppProviders>
  );
}
```

**Alternatives Considered:**
- **Keep contexts alongside FSD:** Rejected - violates FSD principles, creates confusion
- **Gradual context deprecation:** Rejected - partial state creates bugs
- **Redux instead of Zustand:** Rejected - Zustand already in use (5.0.8), less boilerplate

---

## R5: API Contract Documentation

### Decision: OpenAPI 3.0 Schemas + Contract Tests

**Rationale:**
- Constitutional requirement (Principle VII): API documentation missing
- OpenAPI is industry standard
- Contract tests ensure spec accuracy
- Can generate TypeScript types from schemas

**Implementation Strategy:**

**1. Generate OpenAPI Schema (Manual initially, automate later):**
```yaml
# specs/001-fckfsh-fck-fashion/contracts/news-api.yaml
openapi: 3.0.0
info:
  title: FCKFSH News API
  version: 1.0.0
paths:
  /api/news:
    get:
      summary: Get all news articles
      parameters:
        - name: category
          in: query
          schema:
            type: string
        - name: search
          in: query
          schema:
            type: string
      responses:
        '200':
          description: List of news articles
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/News'
  /api/news/{id}:
    get:
      summary: Get news by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: News article
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/News'
        '404':
          description: News not found
components:
  schemas:
    News:
      type: object
      required: [id, title, content]
      properties:
        id:
          type: integer
        title:
          type: string
        content:
          type: string
        image:
          type: string
          nullable: true
        category:
          type: string
        views:
          type: integer
        likes:
          type: integer
```

**2. Contract Tests (Backend):**
```javascript
// backend/tests/contract/news-api.test.js
const request = require('supertest');
const app = require('../../server');

describe('News API Contract Tests', () => {
  describe('GET /api/news', () => {
    it('should return array of news with correct schema', async () => {
      const response = await request(app)
        .get('/api/news')
        .expect(200)
        .expect('Content-Type', /json/);

      expect(Array.isArray(response.body)).toBe(true);
      
      if (response.body.length > 0) {
        const news = response.body[0];
        expect(news).toHaveProperty('id');
        expect(news).toHaveProperty('title');
        expect(news).toHaveProperty('content');
        expect(typeof news.id).toBe('number');
        expect(typeof news.title).toBe('string');
        expect(typeof news.content).toBe('string');
      }
    });
  });

  describe('GET /api/news/:id', () => {
    it('should return single news object with correct schema', async () => {
      // Test implementation
    });

    it('should return 404 for non-existent news', async () => {
      const response = await request(app)
        .get('/api/news/999999')
        .expect(404);
    });
  });
});
```

**3. Documentation Generation:**
- Store OpenAPI schemas in `specs/001-fckfsh-fck-fashion/contracts/`
- One file per resource: `news-api.yaml`, `brands-api.yaml`, `shop-api.yaml`, etc.
- Future: Use Swagger UI for interactive docs (deferred to Phase 2)

**Coverage Priority (Phase 1):**
1. Auth endpoints (`/api/auth`)
2. User endpoints (`/api/users`)
3. News endpoints (`/api/news`)
4. Brands endpoints (`/api/brands`)
5. Shop endpoints (`/api/shop`)
6. Trade endpoints (`/api/trade`)
7. Shows endpoints (`/api/shows`)
8. Games endpoints (`/api/games`)

**Alternatives Considered:**
- **Swagger JSDoc comments:** Rejected - maintenance burden, easy to get out of sync
- **TypeScript-first (tRPC):** Rejected - requires backend rewrite, too disruptive
- **GraphQL:** Rejected - REST API already established, no migration plan

**References:**
- OpenAPI Specification: https://swagger.io/specification/
- Existing endpoints: See `backend/routes/*.js` files

---

## Summary: Research Outcomes

| Topic | Decision | Rationale | Output |
|-------|----------|-----------|--------|
| **FSD Migration** | Incremental, feature-by-feature | Zero downtime, parallel work | Migration order defined |
| **Testing** | Vitest (FE) + Jest (BE) | Vite native, constitutional req | Test structure planned |
| **TypeScript** | Type-first during migration | Clean slate, no debt | Patterns documented |
| **Contexts** | Replace with Zustand/features | FSD compliance | Removal steps clear |
| **API Docs** | OpenAPI 3.0 + contract tests | Industry standard | Schema structure defined |

**All NEEDS CLARIFICATION resolved in Phase 0.**

**Next Phase:** Phase 1 - Design & Contracts (data-model.md, contracts/, quickstart.md)

---

**Research Complete** | 2025-10-01

