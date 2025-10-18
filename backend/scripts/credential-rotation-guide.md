# P0 Credential Rotation Guide

**Purpose**: Step-by-step guide for rotating all application credentials  
**Schedule**: Every 90 days (P0 Critical requirement)  
**Related Tasks**: T018-T023 (Phase 3.3)  
**Last Updated**: 2025-10-16

---

## ⚠️ Pre-Rotation Checklist

Before starting credential rotation:

- [ ] Coordinate with team (credential rotation will cause temporary downtime)
- [ ] Schedule maintenance window (30-60 minutes recommended)
- [ ] Backup current `.env` file (DO NOT commit backup)
- [ ] Ensure you have access to all external services (Cloud.ru, Telegram, DB)
- [ ] Review current credential rotation log

---

## 🔐 T018: Database Password Rotation

### Step 1: Generate New Password
```bash
cd backend
node scripts/generate-credentials.js
# Copy the DB_PASSWORD value
```

### Step 2: Update PostgreSQL Password
```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Change password for application user
ALTER USER postgres PASSWORD 'NEW_PASSWORD_FROM_STEP_1';

# Exit
\q
```

### Step 3: Update .env File
```bash
# Edit backend/.env (DO NOT COMMIT)
DB_PASSWORD=NEW_PASSWORD_FROM_STEP_1
DATABASE_URL=postgresql://postgres:NEW_PASSWORD_FROM_STEP_1@localhost:5432/fckfsh_db
```

### Step 4: Test Database Connection
```bash
# Test connection
psql -U postgres -d fckfsh_db
# Should connect successfully

# Or test via application
npm run test:db-connection
```

### Step 5: Document Rotation
```
# Add to internal credential log (NOT in Git):
DB_PASSWORD rotated on: 2025-10-16
Next rotation due: 2026-01-14 (90 days)
```

---

## ☁️ T019: S3 Credentials Rotation

### Step 1: Generate New S3 Access Keys

1. Navigate to Cloud.ru console: https://cloud.ru/console
2. Go to: **Object Storage** → **Access Keys**
3. Click: **Create Access Key**
4. Copy **Access Key ID** and **Secret Access Key** (shown only once!)
5. Save to secure location temporarily

### Step 2: Update .env File
```bash
# Edit backend/.env (DO NOT COMMIT)
S3_ACCESS_KEY_ID=NEW_ACCESS_KEY_ID_FROM_CLOUD_RU
S3_SECRET_ACCESS_KEY=NEW_SECRET_ACCESS_KEY_FROM_CLOUD_RU
```

### Step 3: Test S3 Upload
```bash
cd backend
# Test file upload
node scripts/check-file-in-s3.js

# Or run integration test
npm run test:s3-upload
```

### Step 4: Delete Old Access Key

⚠️ **ONLY after confirming new credentials work!**

1. Return to Cloud.ru console → Access Keys
2. Find old access key (check creation date)
3. Click **Delete** on old key
4. Confirm deletion

### Step 5: Document Rotation
```
# Add to internal credential log:
S3 credentials rotated on: 2025-10-16
Old Access Key ID: <REDACTED_OLD_KEY> (deleted)
Next rotation due: 2026-01-14 (90 days)
```

---

## 📱 T020: Telegram Bot Token Rotation

### Step 1: Generate New Bot Token

1. Open Telegram and find @BotFather: https://t.me/BotFather
2. Send command: `/token`
3. Select your bot from the list
4. BotFather will ask for confirmation - send `/revoke`
5. Copy the new token (looks like: `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`)

### Step 2: Update .env File
```bash
# Edit backend/.env (DO NOT COMMIT)
TELEGRAM_BOT_TOKEN=NEW_TOKEN_FROM_BOTFATHER
```

### Step 3: Test Telegram Webhook
```bash
# Test bot API connection
curl -X POST https://api.telegram.org/botNEW_TOKEN/getMe

# Should return: {"ok":true,"result":{"id":...,"is_bot":true,...}}

# Restart server to apply new token
npm run dev
```

### Step 4: Update Webhook (if using webhooks)
```bash
# Set webhook with new token
curl -X POST https://api.telegram.org/botNEW_TOKEN/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url":"https://your-domain.com/api/telegram/webhook"}'
```

### Step 5: Document Rotation
```
# Add to internal credential log:
TELEGRAM_BOT_TOKEN rotated on: 2025-10-16
Old token revoked via @BotFather
Next rotation due: Only if compromised (no schedule)
```

---

## 🔑 T021: JWT Secret Rotation

⚠️ **WARNING**: This will invalidate ALL existing user sessions!  
Users will need to log in again.

### Step 1: Generate New JWT Secret
```bash
cd backend
node scripts/generate-credentials.js
# Copy the JWT_SECRET value (128 chars hex)
```

### Step 2: Notify Users (Optional but Recommended)
```
Send notification via Telegram bot:
"Scheduled maintenance in 5 minutes. You may need to log in again."
```

### Step 3: Update .env File
```bash
# Edit backend/.env (DO NOT COMMIT)
JWT_SECRET=NEW_128_CHAR_HEX_SECRET_FROM_STEP_1
```

### Step 4: Restart Application
```bash
# Restart server (this invalidates all existing tokens)
npm run dev

# Or in production:
pm2 restart fckfsh-backend
```

### Step 5: Test JWT Generation
```bash
# Test login endpoint
curl -X POST http://localhost:5000/api/auth/telegram-login \
  -H "Content-Type: application/json" \
  -d '{"telegramId":123456789}'

# Should return new JWT token
```

### Step 6: Document Rotation
```
# Add to internal credential log:
JWT_SECRET rotated on: 2025-10-16
All user sessions invalidated
Next rotation due: 2026-01-14 (90 days)
```

---

## 🗑️ T022: Remove Old Credentials from Git History

⚠️ **DESTRUCTIVE OPERATION** - Coordinate with entire team!

### Option A: Using git-filter-repo (Recommended)

```bash
# Install git-filter-repo
pip install git-filter-repo

# Backup repository first!
cd ..
cp -r fckfsh-app fckfsh-app-backup

# Remove .env files from entire Git history
cd fckfsh-app
git filter-repo --path backend/.env --invert-paths
git filter-repo --path backend/.env.local --invert-paths
git filter-repo --path .env --invert-paths

# Verify .env files removed from history
git log --all --full-history -- backend/.env
# Should return nothing

# Force push to remote (coordinate with team!)
git push origin --force --all
git push origin --force --tags
```

### Option B: Using BFG Repo-Cleaner

```bash
# Download BFG: https://rtyley.github.io/bfg-repo-cleaner/
# Or via brew: brew install bfg

# Backup repository first!
cd ..
cp -r fckfsh-app fckfsh-app-backup

# Remove .env files
cd fckfsh-app
bfg --delete-files .env
bfg --delete-files .env.local

# Clean up
git reflog expire --expire=now --all
git gc --prune=now --aggressive

# Force push (coordinate with team!)
git push origin --force --all
```

### Post-Cleanup Verification

```bash
# Verify no credentials in history
git log --all --full-history --source --pretty=format:'%H %s' -- backend/.env

# Check all team members have re-cloned
# Each team member must:
git clone https://github.com/your-org/fckfsh-app.git fckfsh-app-clean
cd fckfsh-app-clean
# Manually create .env with new credentials
```

---

## ✅ T023: Update .env.example

Already completed - see `backend/.env.example`

### Verify .env.example is Safe
```bash
# Check no actual credentials
cat backend/.env.example | grep -E "(PASSWORD|SECRET|TOKEN|KEY)" | grep -v "YOUR_"

# Should only show placeholder values like:
# DB_PASSWORD=YOUR_STRONG_DATABASE_PASSWORD_HERE
# JWT_SECRET=YOUR_64_CHAR_HEX_JWT_SECRET_HERE
```

### Commit .env.example
```bash
git add backend/.env.example
git commit -m "docs: update .env.example with all required variables (P0 T023)"
git push origin 005-backend-c
```

---

## 📊 Post-Rotation Checklist

After completing ALL rotation steps:

- [ ] All credentials updated in backend/.env
- [ ] All credentials tested individually
- [ ] Application restarted successfully
- [ ] No errors in server logs
- [ ] Users can authenticate successfully
- [ ] S3 uploads working
- [ ] Telegram bot responding
- [ ] Database queries executing
- [ ] Old credentials deleted/revoked from external services
- [ ] Git history cleaned (if applicable)
- [ ] `.env.example` updated and committed
- [ ] Internal credential rotation log updated (NOT in Git)
- [ ] Team notified of completion
- [ ] Next rotation date scheduled (90 days)

---

## 🆘 Rollback Procedure

If something goes wrong during rotation:

### Database Password Rollback
```bash
psql -U postgres
ALTER USER postgres PASSWORD 'OLD_PASSWORD_FROM_BACKUP';
# Update .env with old password
# Restart server
```

### S3 Credentials Rollback
```bash
# Use old Access Key (if not deleted yet)
# Update .env with old S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY
# Restart server
```

### JWT Secret Rollback
```bash
# Update .env with old JWT_SECRET
# Restart server
# Note: Sessions created with new secret will be invalid
```

### Telegram Bot Token Rollback
```bash
# Cannot rollback after revoke!
# Must generate new token with @BotFather
```

---

## 📅 Credential Rotation Schedule

Set calendar reminders for:

- **Every 90 days**: DB Password, S3 Credentials, JWT Secret
- **On compromise**: Telegram Bot Token (no schedule)
- **Annually**: Review and audit all credentials

**Next scheduled rotation**: 2026-01-14 (90 days from 2025-10-16)

---

## 📝 Notes

- Keep internal credential rotation log (NOT in Git) with dates
- Test credentials in development before production
- Coordinate with team for production rotations
- Monitor error rates after rotation
- Document any issues encountered for future rotations

