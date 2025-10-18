# GitHub Repository Secrets Configuration

**Task**: T055 - Configure GitHub Repository Secrets  
**Date**: 2025-10-16  
**Status**: ✅ Documented

## Overview

This document describes how to configure GitHub repository secrets required for the CI/CD pipeline.

## Required Secrets

The following secrets must be configured in GitHub repository settings for the CI/CD pipeline to function correctly.

### 1. Backend Test Database

**Secret Name**: `DATABASE_URL`

**Purpose**: PostgreSQL connection string for backend tests in CI

**Value Format**:
```
postgresql://postgres:postgres@localhost:5432/fckfsh_test
```

**Note**: The CI workflow uses a PostgreSQL service container, so this secret is optional. If not set, the workflow uses the default value above.

---

### 2. JWT Secret

**Secret Name**: `JWT_SECRET`

**Purpose**: Secret key for JWT token generation/validation in tests

**Value Format**: 64-character cryptographically secure string

**Example** (DO NOT USE THIS VALUE):
```
test-jwt-secret-for-ci-only-32-chars-long-and-should-be-replaced-with-real-value
```

**How to Generate**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Note**: If not set, the workflow uses a fallback test value. For production builds, always set a secure value.

---

### 3. S3 Access Key ID

**Secret Name**: `S3_ACCESS_KEY_ID`

**Purpose**: Cloud.ru S3 access key for file storage tests

**Value Format**: Alphanumeric string (provided by Cloud.ru)

**Note**: For CI tests that don't require S3, this can be omitted. The workflow provides a fallback `test-access-key` value.

---

### 4. S3 Secret Access Key

**Secret Name**: `S3_SECRET_ACCESS_KEY`

**Purpose**: Cloud.ru S3 secret key for file storage tests

**Value Format**: Alphanumeric string (provided by Cloud.ru)

**Note**: For CI tests that don't require S3, this can be omitted. The workflow provides a fallback `test-secret-key` value.

---

### 5. Sentry DSN (Backend)

**Secret Name**: `SENTRY_DSN`

**Purpose**: Sentry Data Source Name for error tracking in CI builds

**Value Format**: Full Sentry DSN URL

**Example**:
```
https://f19fc3838b4823a1109283c7149aeb6c@o4510198485417984.ingest.de.sentry.io/4510198505603152
```

**How to Get**:
1. Go to Sentry dashboard: https://sentry.io
2. Select your project
3. Navigate to Settings > Client Keys (DSN)
4. Copy the DSN value

**Note**: Optional for CI. If omitted, Sentry error tracking will be disabled in CI runs.

---

### 6. Sentry DSN (Frontend)

**Secret Name**: `VITE_SENTRY_DSN`

**Purpose**: Sentry Data Source Name for frontend error tracking in CI builds

**Value**: Same as `SENTRY_DSN` above

**Note**: Optional for CI. If omitted, Sentry error tracking will be disabled in frontend builds.

---

## How to Configure Secrets in GitHub

### Step 1: Navigate to Repository Settings

1. Go to your GitHub repository
2. Click on **Settings** tab
3. In the left sidebar, expand **Secrets and variables**
4. Click on **Actions**

### Step 2: Add Each Secret

For each secret listed above:

1. Click **New repository secret**
2. Enter the **Name** exactly as shown above (case-sensitive)
3. Enter the **Value** (the actual secret value)
4. Click **Add secret**

### Step 3: Verify Secrets

After adding all secrets, you should see them listed on the Secrets page. You cannot view secret values after creation, but you can update or delete them.

---

## Security Best Practices

### ✅ DO

- Use separate secrets for production and CI/CD
- Rotate secrets regularly (every 90 days)
- Use GitHub organization secrets for shared secrets across multiple repositories
- Use environment-specific secrets (production, staging, development)
- Document when secrets were created/rotated
- Limit secret access using GitHub environment protection rules

### ❌ DON'T

- Commit secrets to the repository (even in `.env` files)
- Share secrets via email, chat, or other insecure channels
- Use production secrets in CI/CD pipelines
- Hardcode secrets in workflow files
- Log secret values in CI output

---

## Secret Rotation

Secrets should be rotated regularly. See `backend/scripts/credential-rotation-guide.md` for detailed instructions on:

- Generating new credentials
- Updating secrets in GitHub
- Testing with new credentials
- Revoking old credentials

---

## Troubleshooting

### Tests Fail Due to Missing Secrets

**Symptom**: CI pipeline fails with authentication errors

**Solution**:
1. Check that all required secrets are configured
2. Verify secret names match exactly (case-sensitive)
3. Check secret values are correct and not expired
4. Review CI logs for specific error messages

### Cannot Add Secret

**Symptom**: "Secret name already exists" error

**Solution**:
1. Delete the existing secret
2. Add the new secret with the same name

### Secret Not Available in Workflow

**Symptom**: Secret shows as empty in workflow

**Solution**:
1. Verify secret is added at repository level (not organization)
2. Check workflow has correct syntax: `${{ secrets.SECRET_NAME }}`
3. Ensure workflow runs have proper permissions

---

## Additional Resources

- [GitHub Actions Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [GitHub Actions Security Hardening](https://docs.github.com/en/actions/security-guides/security-hardening-for-github-actions)
- Project-specific: `backend/scripts/credential-rotation-guide.md`

---

## Checklist

Before marking T055 as complete:

- [ ] Navigate to GitHub repository settings
- [ ] Add all required secrets (at minimum: `JWT_SECRET`, `SENTRY_DSN`)
- [ ] Verify secrets are listed in Actions secrets page
- [ ] Test CI pipeline runs with configured secrets
- [ ] Document any project-specific secrets not listed here
- [ ] Set up secret rotation reminders (90-day intervals)

---

**Last Updated**: 2025-10-16  
**Next Review**: 2025-11-15 (30 days)


