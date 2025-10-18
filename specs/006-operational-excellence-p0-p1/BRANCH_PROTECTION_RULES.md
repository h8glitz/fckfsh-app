# GitHub Branch Protection Rules Configuration

**Task**: T057 - Configure Branch Protection Rules  
**Date**: 2025-10-16  
**Status**: ⚠️ Manual Configuration Required

## Overview

Branch protection rules enforce code quality standards by requiring status checks and reviews before merging code into protected branches (`main` and `dev`).

## Required Status Checks

The CI/CD pipeline defines two required status checks that MUST pass before merging:

1. **`test-backend`** - Backend linting, tests, and coverage
2. **`test-frontend`** - Frontend linting, tests, and build verification

These jobs are defined in `.github/workflows/ci.yml` and run automatically on every push and pull request.

## Step-by-Step Configuration

### Prerequisites

- Repository admin access
- CI/CD workflow must be set up (`.github/workflows/ci.yml` exists)
- At least one successful CI run to register status checks

### Step 1: Navigate to Branch Protection Settings

1. Go to your GitHub repository
2. Click on **Settings** tab
3. In the left sidebar, click **Branches**
4. Under "Branch protection rules", click **Add rule** or **Add branch protection rule**

### Step 2: Configure Protection for `main` Branch

#### Basic Settings

1. **Branch name pattern**: `main`
2. Enable the following options:

#### Require Pull Request Reviews

- ✅ **Require a pull request before merging**
  - Required number of approvals before merging: **1**
  - ✅ **Dismiss stale pull request approvals when new commits are pushed**
  - ✅ **Require review from Code Owners** (optional, if `CODEOWNERS` file exists)
  - ⚠️ **Require approval of the most recent reviewable push** (recommended)

**Why?**  
Ensures at least one team member reviews code before merging, reducing bugs and improving code quality.

#### Require Status Checks

- ✅ **Require status checks to pass before merging**
  - ✅ **Require branches to be up to date before merging**
  - Status checks that are required:
    - ✅ `test-backend`
    - ✅ `test-frontend`

**Why?**  
Prevents merging broken code. All tests must pass before code reaches `main`.

**Note**: Status checks will only appear in the list after they run at least once. Push a commit or create a PR to trigger the CI pipeline first.

#### Other Settings

- ✅ **Require conversation resolution before merging** (optional but recommended)
- ✅ **Require linear history** (optional - forces squash or rebase merges)
- ⚠️ **Do not allow bypassing the above settings** (recommended for strict enforcement)
- ❌ **Allow force pushes** - Keep DISABLED for `main`
- ❌ **Allow deletions** - Keep DISABLED for `main`

### Step 3: Configure Protection for `dev` Branch

Repeat Step 2 with the following changes:

1. **Branch name pattern**: `dev`
2. Use the **same settings** as `main` branch
3. Optionally, you can relax some rules for `dev`:
   - Require 0 approvals instead of 1 (for faster iteration)
   - Disable "Require linear history"

### Step 4: Verify Configuration

After setting up protection rules:

1. Create a test branch:
   ```bash
   git checkout -b test/branch-protection
   ```

2. Make a trivial change:
   ```bash
   echo "# Test" >> README.md
   git add README.md
   git commit -m "test: verify branch protection"
   git push origin test/branch-protection
   ```

3. Create a pull request targeting `main` or `dev`

4. Verify the following:
   - ✅ CI pipeline runs automatically
   - ✅ "Merge" button is disabled until checks pass
   - ✅ "Merge" button requires at least 1 approval (if configured)
   - ✅ Status checks show `test-backend` and `test-frontend`

5. After verification, close and delete the test PR

## Advanced Configuration (Optional)

### Code Owners (CODEOWNERS)

Create a `.github/CODEOWNERS` file to automatically request reviews from specific team members:

```bash
# Backend code
/backend/ @backend-team @tech-lead

# Frontend code
/frontend/ @frontend-team @tech-lead

# CI/CD configuration
/.github/workflows/ @devops-team @tech-lead

# Database migrations
/backend/migrations/ @backend-team @dba

# Environment configuration
*.env.example @tech-lead @devops-team

# Documentation
*.md @tech-lead
```

**Benefits**:
- Automatically assigns reviewers based on changed files
- Ensures domain experts review relevant code
- Distributes review load across team

### Required Reviewers by Team

If your organization uses GitHub Teams:

1. In branch protection settings
2. Under "Require pull request reviews"
3. Enable "Require review from Code Owners"
4. Code Owners defined in `CODEOWNERS` will be automatically requested

### Restrict Push Access

For stricter control:

1. In branch protection settings
2. Enable "Restrict who can push to matching branches"
3. Add teams or individuals who can push (e.g., `@admin-team`)

**Note**: This prevents even admins from pushing directly without a PR.

## Troubleshooting

### Status Checks Not Appearing

**Symptom**: `test-backend` and `test-frontend` don't show up in the status check list

**Solution**:
1. Push a commit to trigger the CI pipeline
2. Wait for the workflow to complete (at least once)
3. Refresh the branch protection settings page
4. The status checks should now appear

### Cannot Merge Despite Passing Tests

**Symptom**: All tests pass but "Merge" button is still disabled

**Possible Causes**:
1. **Branch is out of date**: Rebase or merge `main` into your branch
2. **Conversations not resolved**: Resolve all PR comments
3. **Missing approvals**: Get required number of reviews
4. **Required status checks not configured**: Add `test-backend` and `test-frontend` to required checks

### Accidentally Locked Out of `main`

**Symptom**: Cannot push to `main` even as admin

**Solution**:
1. Go to branch protection settings
2. Temporarily disable "Do not allow bypassing the above settings"
3. Make your changes
4. Re-enable the setting

**Prevention**: Always use feature branches and PRs, even as admin.

### CI Workflow Renamed

**Symptom**: Status checks fail because workflow job names changed

**Solution**:
1. Update required status checks in branch protection to match new job names
2. Job names are defined in `.github/workflows/ci.yml` under `jobs:`

## Security Considerations

### ✅ Best Practices

- Enable "Require status checks to pass before merging"
- Require at least 1 approval for `main` branch
- Disable force pushes and deletions for `main` and `dev`
- Use "Do not allow bypassing" to enforce rules even for admins
- Enable "Dismiss stale reviews" to ensure reviews are current

### ⚠️ Avoid

- Allowing force pushes to protected branches (risk of data loss)
- Allowing branch deletion (risk of accidental deletion)
- Bypassing rules frequently (undermines protection)
- Zero required approvals for `main` (no peer review)

## Monitoring Compliance

### Check Protection Status

```bash
# List protected branches (requires GitHub CLI)
gh api repos/:owner/:repo/branches --jq '.[] | select(.protected==true) | {name, protected}'

# Get protection details for main
gh api repos/:owner/:repo/branches/main/protection
```

### Audit Protection Changes

1. Go to repository **Settings** → **Branches**
2. Check "Branch protection rules"
3. View audit log: **Settings** → **Audit log**
4. Filter by "branch protection" events

## Rollback Plan

If branch protection causes issues:

1. **Temporarily disable protection**:
   - Go to branch protection settings
   - Click on the rule
   - Scroll to bottom and click "Delete rule"

2. **Merge critical fixes**:
   - Push directly to `main` (protection disabled)

3. **Re-enable protection**:
   - Recreate the branch protection rule with the same settings

**Warning**: Only do this in emergencies. All team members should be notified.

## Checklist

Before marking T057 as complete:

- [ ] Navigate to GitHub repository → Settings → Branches
- [ ] Create branch protection rule for `main` branch
  - [ ] Require pull request reviews (1 approval)
  - [ ] Require status checks: `test-backend`, `test-frontend`
  - [ ] Dismiss stale reviews
  - [ ] Disable force pushes
  - [ ] Disable deletions
- [ ] Create branch protection rule for `dev` branch (same settings or relaxed)
- [ ] Test protection by creating a test PR
- [ ] Verify "Merge" button is disabled until checks pass
- [ ] Verify at least 1 approval is required
- [ ] Document any project-specific customizations
- [ ] Notify team members of new protection rules

## Additional Resources

- [GitHub Branch Protection Documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Code Owners Documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
- [GitHub Status Checks Documentation](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/about-status-checks)

---

**Last Updated**: 2025-10-16  
**Configuration Status**: ⚠️ Manual setup required in GitHub Settings


