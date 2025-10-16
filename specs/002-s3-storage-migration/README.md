# Feature 002: S3 Object Storage Migration

## 📋 Overview

Migration from local file storage to Cloud.ru S3-compatible object storage for all platform files (avatars, logos, news images, 3D models).

## 📁 Files in this Directory

- `spec.md` - Feature specification (business requirements)
- `.env.s3-credentials` - S3 credentials for implementation ⚠️ **NOT COMMITTED TO GIT**
- `README.md` - This file

## 🔐 Security Notice

**S3 Credentials are stored in `.env.s3-credentials`**

⚠️ **IMPORTANT**: This file contains sensitive credentials and is:
- ✅ Listed in `.gitignore` (not committed to repository)
- ✅ For implementation phase only
- ✅ Will be moved to `backend/.env` during deployment

**Never commit credentials to git!**

## 🚀 Next Steps

1. **Review Specification**: Read `spec.md` to understand requirements
2. **Clarify Open Questions**: Resolve the 3 clarifications marked in spec
3. **Run Planning**: Execute `/plan` command to create technical implementation plan
4. **Implement**: Follow the generated tasks to migrate to S3

## 📊 Current Status

- [x] Feature branch created: `002-s3-storage-migration`
- [x] Specification written
- [x] Credentials secured
- [ ] Clarifications resolved
- [ ] Technical plan created
- [ ] Implementation started

## 🔗 Related Documentation

- Constitution: Principle V (Security by Design) - No secrets in code
- Main README: Project setup and configuration
- Database Structure: File path references that need updating

## 📝 Clarifications Needed

Before planning phase, resolve:

1. **Storage Outage Fallback**: What happens when S3 is unavailable?
   - Option A: Retry with exponential backoff
   - Option B: Temporary local cache with sync when available
   - Option C: Fail immediately with error message

2. **Migration Failure Recovery**: How to handle mid-migration failures?
   - Option A: Checkpoint-based resume (track progress)
   - Option B: Full rollback and retry
   - Option C: Manual intervention required

3. **Local File Retention**: How long to keep local files after migration?
   - Option A: 7 days verification period, then delete
   - Option B: 30 days backup period, then archive
   - Option C: Keep indefinitely as backup

4. **Storage Budget**: What are the cost limits?
   - Current storage usage: **44.5 MB** (70 files)
     - `/items/images/`: 35 files (PNG, WEBP)
     - `/items/models/`: 35 files (GLB 3D models)
     - `/avatars/`: 0 files
     - `/logos/`: 0 files
     - `/news/`: 0 files
   - Expected growth rate: ~1GB per month (estimated)
   - Budget allocation: [DEFINE - typical S3 costs ~$0.02/GB/month]

## 🎯 Success Criteria

Migration is successful when:
- ✅ All files transferred to S3
- ✅ All URLs working
- ✅ No data loss (checksum verified)
- ✅ Performance equal or better
- ✅ Local storage deprecated
- ✅ Monitoring in place

