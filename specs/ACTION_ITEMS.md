# 🎯 Action Items - FCK FASHION Project

**Дата**: 16 октября 2025  
**Приоритеты**: 🔴 Критично | 🟠 Высокий | 🟡 Средний | 🟢 Низкий

---

## 🔴 P0: Критично (выполнить немедленно)

### 1. Ротация Credentials

**Проблема**: Credentials (DB password, S3 keys, Telegram bot token) находятся в Git репозитории.

**Риск**: 🔴 Критичный - компрометация всей системы

**Action Items**:
- [ ] Немедленно ротировать все credentials:
  - [ ] PostgreSQL password
  - [ ] S3 access/secret keys
  - [ ] Telegram bot token
  - [ ] JWT secret
- [ ] Удалить `.env` из Git истории:
  ```bash
  git filter-branch --force --index-filter \
    "git rm --cached --ignore-unmatch backend/.env" \
    --prune-empty --tag-name-filter cat -- --all
  ```
- [ ] Добавить `.env` в `.gitignore` (если ещё не добавлено)
- [ ] Создать `.env.example` с placeholder значениями
- [ ] Документировать процесс настройки environment variables

**Ответственный**: DevOps Lead  
**Срок**: Сегодня (16 октября 2025)  
**Время**: 2 часа

---

### 2. Базовые Security Measures

**Проблема**: Отсутствуют критичные security механизмы

**Риск**: 🔴 Высокий - DDoS атаки, злоупотребления API

**Action Items**:
- [ ] Добавить rate limiting:
  ```javascript
  const rateLimit = require('express-rate-limit');
  
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  });
  
  app.use('/api/', limiter);
  ```
- [ ] Добавить Helmet.js для security headers:
  ```javascript
  const helmet = require('helmet');
  app.use(helmet());
  ```
- [ ] Валидация всех user inputs:
  - [ ] Установить `express-validator`
  - [ ] Добавить валидацию в критичные endpoints

**Ответственный**: Backend Lead  
**Срок**: 17-18 октября 2025  
**Время**: 4 часа

---

### 3. Critical Path Tests

**Проблема**: Test coverage < 20%, критичные пути не покрыты

**Риск**: 🔴 Критичный - баги в production

**Action Items**:
- [ ] Написать integration тесты для критичных сценариев:
  - [ ] Auth: Telegram login (`tests/integration/auth.test.js`)
  - [ ] Brand: Create brand (`tests/integration/brand.test.js`)
  - [ ] Shop: Purchase item (`tests/integration/shop.test.js`)
  - [ ] Show: Participate in show (`tests/integration/show.test.js`)
  - [ ] File: S3 upload (`tests/integration/file-upload.test.js`)
- [ ] Setup test database:
  ```javascript
  // tests/setup.js
  beforeAll(async () => {
    await sequelize.sync({ force: true });
  });
  ```
- [ ] CI check: Tests must pass before merge

**Ответственный**: QA Lead + Backend Devs  
**Срок**: 21-25 октября 2025  
**Время**: 3 дня (24 часа)

---

## 🟠 P1: Высокий приоритет (1-2 недели)

### 4. CI/CD Pipeline

**Проблема**: Нет автоматизации тестирования и деплоя

**Action Items**:
- [ ] Создать GitHub Actions workflow:
  ```yaml
  # .github/workflows/ci.yml
  name: CI
  on: [push, pull_request]
  
  jobs:
    test-backend:
      runs-on: ubuntu-latest
      services:
        postgres:
          image: postgres:14
          env:
            POSTGRES_DB: fckfsh_test
            POSTGRES_PASSWORD: test
      steps:
        - uses: actions/checkout@v3
        - uses: actions/setup-node@v3
          with:
            node-version: '20'
        - name: Install dependencies
          working-directory: ./backend
          run: npm ci
        - name: Run tests
          working-directory: ./backend
          run: npm test
        - name: Run linter
          working-directory: ./backend
          run: npm run lint
    
    test-frontend:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v3
        - uses: actions/setup-node@v3
        - name: Install dependencies
          working-directory: ./frontend
          run: npm ci
        - name: Run tests
          working-directory: ./frontend
          run: npm test
        - name: Build
          working-directory: ./frontend
          run: npm run build
  ```
- [ ] Setup staging environment
- [ ] Automated deployment на staging after merge

**Ответственный**: DevOps Lead  
**Срок**: 28 октября - 1 ноября 2025  
**Время**: 5 дней

---

### 5. API Documentation

**Проблема**: Нет документации API для разработчиков

**Action Items**:
- [ ] Установить Swagger/OpenAPI:
  ```bash
  npm install swagger-ui-express swagger-jsdoc
  ```
- [ ] Добавить JSDoc комментарии к endpoints:
  ```javascript
  /**
   * @swagger
   * /api/brands:
   *   get:
   *     summary: Get all brands
   *     tags: [Brand]
   *     responses:
   *       200:
   *         description: List of brands
   */
  router.get('/brands', brandController.getAll);
  ```
- [ ] Настроить Swagger UI:
  ```javascript
  const swaggerUi = require('swagger-ui-express');
  const swaggerSpec = require('./swagger.json');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  ```
- [ ] Создать Postman collection

**Ответственный**: Backend Lead  
**Срок**: 25-28 октября 2025  
**Время**: 3 дня

---

### 6. Structured Logging

**Проблема**: Console.log везде, нет централизованного логирования

**Action Items**:
- [ ] Установить Winston:
  ```bash
  npm install winston
  ```
- [ ] Настроить logger:
  ```javascript
  const winston = require('winston');
  
  const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
    transports: [
      new winston.transports.File({ filename: 'error.log', level: 'error' }),
      new winston.transports.File({ filename: 'combined.log' })
    ]
  });
  
  if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
      format: winston.format.simple()
    }));
  }
  ```
- [ ] Заменить все `console.log` на `logger.info/error/warn`
- [ ] Добавить request ID для трейсинга

**Ответственный**: Backend Team  
**Срок**: 1-4 ноября 2025  
**Время**: 2 дня

---

### 7. Complete TODO Items

**Проблема**: 70+ TODO комментариев в коде

**Action Items**:
- [ ] Создать GitHub Issues для каждого TODO:
  ```bash
  # Script для автоматизации
  grep -r "TODO" backend/ frontend/ | awk '{print $0}' > todos.txt
  ```
- [ ] Приоритизировать:
  - 🔴 Security-related TODOs
  - 🟠 Functionality TODOs
  - 🟡 Optimization TODOs
  - 🟢 Nice-to-have TODOs
- [ ] Распределить по спринтам
- [ ] Завершить критичные TODO (security, auth)

**Ответственный**: Tech Lead  
**Срок**: 21-25 октября 2025  
**Время**: 2 дня (создание issues) + ongoing (имплементация)

---

## 🟡 P2: Средний приоритет (1-2 месяца)

### 8. Docker Containerization

**Action Items**:
- [ ] Создать `Dockerfile` для backend:
  ```dockerfile
  FROM node:20-alpine
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci --only=production
  COPY . .
  EXPOSE 5000
  CMD ["node", "server.js"]
  ```
- [ ] Создать `Dockerfile` для frontend:
  ```dockerfile
  FROM node:20-alpine AS builder
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci
  COPY . .
  RUN npm run build
  
  FROM nginx:alpine
  COPY --from=builder /app/dist /usr/share/nginx/html
  COPY nginx.conf /etc/nginx/nginx.conf
  EXPOSE 80
  CMD ["nginx", "-g", "daemon off;"]
  ```
- [ ] Создать `docker-compose.yml`:
  ```yaml
  version: '3.8'
  services:
    backend:
      build: ./backend
      ports:
        - "5000:5000"
      depends_on:
        - postgres
        - redis
      environment:
        - NODE_ENV=production
        - DATABASE_URL=postgresql://user:pass@postgres:5432/fckfsh
    
    frontend:
      build: ./frontend
      ports:
        - "80:80"
      depends_on:
        - backend
    
    postgres:
      image: postgres:14-alpine
      volumes:
        - postgres_data:/var/lib/postgresql/data
      environment:
        - POSTGRES_DB=fckfsh
        - POSTGRES_PASSWORD=${DB_PASSWORD}
    
    redis:
      image: redis:7-alpine
      ports:
        - "6379:6379"
  
  volumes:
    postgres_data:
  ```

**Ответственный**: DevOps Lead  
**Срок**: Ноябрь 2025  
**Время**: 1 неделя

---

### 9. Redis Caching Layer

**Action Items**:
- [ ] Установить Redis client:
  ```bash
  npm install redis
  ```
- [ ] Создать cache service:
  ```javascript
  const redis = require('redis');
  const client = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  });
  
  class CacheService {
    static async get(key) {
      return await client.get(key);
    }
    
    static async set(key, value, ttl = 3600) {
      return await client.setEx(key, ttl, JSON.stringify(value));
    }
    
    static async del(key) {
      return await client.del(key);
    }
  }
  ```
- [ ] Добавить кэширование для:
  - [ ] User profiles (TTL: 1 hour)
  - [ ] Brand listings (TTL: 5 minutes)
  - [ ] Shop items (TTL: 10 minutes)
  - [ ] News feed (TTL: 2 minutes)
- [ ] Cache invalidation при updates

**Ответственный**: Backend Senior Dev  
**Срок**: Ноябрь 2025  
**Время**: 1 неделя

---

### 10. Database Optimization

**Action Items**:
- [ ] Добавить индексы:
  ```sql
  CREATE INDEX idx_users_username ON users(username);
  CREATE INDEX idx_brands_creatorId ON brands(creatorId);
  CREATE INDEX idx_brand_members_userId ON brand_members(userId);
  CREATE INDEX idx_brand_members_brandId ON brand_members(brandId);
  CREATE INDEX idx_user_items_userId ON user_items(userId);
  CREATE INDEX idx_trades_fromUser ON trades(fromUser);
  CREATE INDEX idx_trades_toUser ON trades(toUser);
  CREATE INDEX idx_news_createdAt ON news(createdAt DESC);
  ```
- [ ] Fix N+1 queries:
  ```javascript
  // Before (N+1)
  const brands = await Brand.findAll();
  for (let brand of brands) {
    const members = await BrandMember.findAll({ where: { brandId: brand.id } });
  }
  
  // After (optimized)
  const brands = await Brand.findAll({
    include: [{ model: BrandMember }]
  });
  ```
- [ ] Analyze slow queries:
  ```sql
  EXPLAIN ANALYZE SELECT * FROM news WHERE createdAt > NOW() - INTERVAL '1 week';
  ```
- [ ] Connection pool tuning:
  ```javascript
  const sequelize = new Sequelize({
    pool: {
      max: 20,
      min: 5,
      acquire: 30000,
      idle: 10000
    }
  });
  ```

**Ответственный**: Database Admin  
**Срок**: Декабрь 2025  
**Время**: 2 недели

---

### 11. Frontend Testing

**Action Items**:
- [ ] Setup Vitest для unit тестов:
  ```typescript
  // example.test.ts
  import { render, screen } from '@testing-library/react';
  import { BrandCard } from '@/entities/brand/ui/BrandCard';
  
  describe('BrandCard', () => {
    it('renders brand name', () => {
      render(<BrandCard brand={{ id: 1, name: 'Test Brand' }} />);
      expect(screen.getByText('Test Brand')).toBeInTheDocument();
    });
  });
  ```
- [ ] Добавить E2E тесты (Playwright):
  ```typescript
  // e2e/auth.spec.ts
  test('user can login via Telegram', async ({ page }) => {
    await page.goto('/');
    await page.click('button[data-testid="telegram-login"]');
    await expect(page).toHaveURL('/main');
  });
  ```
- [ ] Visual regression tests (Percy.io / Chromatic)
- [ ] Target: 60% coverage

**Ответственный**: Frontend Team  
**Срок**: Ноябрь-Декабрь 2025  
**Время**: 3 недели

---

### 12. Error Tracking

**Action Items**:
- [ ] Интегрировать Sentry:
  ```javascript
  // Backend
  const Sentry = require('@sentry/node');
  Sentry.init({ dsn: process.env.SENTRY_DSN });
  
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.errorHandler());
  
  // Frontend
  import * as Sentry from '@sentry/react';
  Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN });
  ```
- [ ] Configure error alerting
- [ ] Setup Slack notifications для критичных ошибок

**Ответственный**: DevOps + Leads  
**Срок**: Ноябрь 2025  
**Время**: 2 дня

---

## 🟢 P3: Низкий приоритет (backlog)

### 13. Monitoring & Observability

- [ ] Prometheus + Grafana для метрик
- [ ] Health check endpoint
- [ ] Performance metrics (response time, throughput)
- [ ] Database metrics (connections, query time)
- [ ] Custom dashboards

**Срок**: Q1 2026

---

### 14. TypeScript Migration (Frontend)

- [ ] Конвертировать все `.jsx` в `.tsx`
- [ ] Strict TypeScript config
- [ ] Remove all `any` types
- [ ] Type-safe API clients

**Срок**: Q1 2026

---

### 15. Performance Optimization

- [ ] Bundle size analysis
- [ ] Code splitting optimization
- [ ] Lazy load Babylon.js
- [ ] Image optimization (WebP, lazy loading)
- [ ] Service Worker для offline support

**Срок**: Q1-Q2 2026

---

### 16. Advanced Features

- [ ] WebSocket для real-time notifications (не только trade)
- [ ] Push notifications
- [ ] Advanced analytics dashboard
- [ ] A/B testing framework
- [ ] Feature flags system

**Срок**: Q2 2026

---

## 📅 Timeline Summary

```
October 2025:
Week 3 (16-20): 🔴 P0 items (security, critical tests)
Week 4 (21-27): 🟠 P1 items (CI/CD, docs, logging)

November 2025:
Week 1-2: 🟡 P2 items (Docker, Redis, DB optimization)
Week 3-4: 🟡 P2 items (Frontend tests, error tracking)

December 2025:
Week 1-2: 🟡 P2 finalization
Week 3-4: Buffer time, bug fixes

Q1 2026:
🟢 P3 items (monitoring, TS migration, performance)
```

---

## 🎯 Success Metrics

### Security
- [ ] No credentials in Git ✅
- [ ] Rate limiting active ✅
- [ ] Security headers configured ✅
- [ ] All inputs validated ✅

### Testing
- [ ] Backend test coverage > 70% ✅
- [ ] Frontend test coverage > 60% ✅
- [ ] Critical paths tested ✅
- [ ] CI/CD running tests ✅

### DevOps
- [ ] Docker containerization ✅
- [ ] CI/CD pipeline active ✅
- [ ] Staging environment ✅
- [ ] Monitoring setup ✅

### Code Quality
- [ ] All TODO resolved or ticketed ✅
- [ ] API documentation complete ✅
- [ ] Structured logging ✅
- [ ] No console.log in production ✅

### Performance
- [ ] Redis caching ✅
- [ ] Database indexed ✅
- [ ] N+1 queries fixed ✅
- [ ] API response < 100ms ✅

---

## 📞 Responsibility Matrix

| Task | Owner | Support |
|------|-------|---------|
| Security (P0) | DevOps Lead | Backend Team |
| Testing (P0) | QA Lead | All Devs |
| CI/CD (P1) | DevOps Lead | Tech Lead |
| API Docs (P1) | Backend Lead | Backend Team |
| Logging (P1) | Backend Team | - |
| TODO Items (P1) | Tech Lead | All Devs |
| Docker (P2) | DevOps Lead | - |
| Redis (P2) | Backend Senior | Backend Team |
| DB Optimization (P2) | DBA / Backend Lead | - |
| Frontend Tests (P2) | Frontend Team | QA |
| Monitoring (P3) | DevOps Lead | - |

---

## 🚨 Blockers & Dependencies

### Current Blockers:
1. ❌ No staging environment → блокирует CI/CD testing
2. ❌ No secrets management → блокирует production deployment
3. ❌ Low test coverage → блокирует confident deploys

### Immediate Actions to Unblock:
1. Setup staging server (DevOps, 1 day)
2. Configure secrets management (DevOps, 0.5 day)
3. Write critical tests (QA + Backend, 3 days)

---

## 📊 Progress Tracking

**Weekly Standup Topics**:
- Security items progress
- Test coverage metrics
- CI/CD status
- Blocker resolution

**Bi-weekly Sprint Review**:
- Demo completed features
- Review test results
- Update roadmap

**Monthly Retrospective**:
- What went well?
- What can improve?
- Action items for next month

---

**Last Updated**: 16 октября 2025  
**Next Review**: 23 октября 2025 (weekly check-in)

