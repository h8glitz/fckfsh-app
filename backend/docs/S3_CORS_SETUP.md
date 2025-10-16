# S3 CORS Configuration Guide

## Problem
Frontend getting CORS error when loading files from S3:
```
Access to fetch at 'https://s3.cloud.ru/...' from origin 'https://asdajfjasdasldal.ru' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

## Solution: Configure CORS on S3 Bucket

### Method 1: Cloud.ru Web Console (Recommended)

1. Login to [Cloud.ru Console](https://console.cloud.ru)
2. Navigate to **Object Storage** → **Buckets**
3. Select your bucket (`project-files`)
4. Go to **Settings** → **CORS Configuration**
5. Add the CORS rule:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration>
    <CORSRule>
        <AllowedOrigin>https://asdajfjasdasldal.ru</AllowedOrigin>
        <AllowedOrigin>https://www.asdajfjasdasldal.ru</AllowedOrigin>
        <AllowedOrigin>http://localhost:5173</AllowedOrigin>
        <AllowedMethod>GET</AllowedMethod>
        <AllowedMethod>HEAD</AllowedMethod>
        <AllowedHeader>*</AllowedHeader>
        <MaxAgeSeconds>3600</MaxAgeSeconds>
        <ExposeHeader>ETag</ExposeHeader>
        <ExposeHeader>x-amz-request-id</ExposeHeader>
    </CORSRule>
</CORSConfiguration>
```

6. Save changes

### Method 2: AWS CLI (if supported by Cloud.ru)

If Cloud.ru supports AWS S3 CLI commands:

```bash
# Configure AWS CLI with Cloud.ru credentials
aws configure set aws_access_key_id "6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4:5d0198645fe68718bf6bf47d77a6d910"
aws configure set aws_secret_access_key "a07dba0bdaacbc72801452d58917af4a"
aws configure set region "ru-central-1"

# Apply CORS configuration
aws s3api put-bucket-cors \
  --bucket project-files \
  --cors-configuration file://config/s3-cors-policy.json \
  --endpoint-url https://s3.cloud.ru
```

### Method 3: Node.js Script

Run this script from backend directory:

```bash
cd backend
node scripts/setup-s3-cors.js
```

## Verify CORS Configuration

After applying CORS, verify it's working:

```bash
curl -X OPTIONS https://s3.cloud.ru/project-files/ \
  -H "Origin: https://asdajfjasdasldal.ru" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

Should return:
```
Access-Control-Allow-Origin: https://asdajfjasdasldal.ru
Access-Control-Allow-Methods: GET, HEAD
```

## Important Notes

1. **Multiple Buckets**: If you're using both `fckfsh` and `project-files` buckets, apply CORS to BOTH
2. **WWW vs Non-WWW**: Both are included in the config
3. **Development**: `localhost:5173` is included for local testing
4. **Cache**: Browsers cache CORS responses for `MaxAgeSeconds` (3600s = 1 hour)

## Troubleshooting

### Still getting CORS errors?

1. **Clear browser cache**: CORS responses are cached
2. **Check bucket name**: Ensure CORS is applied to the correct bucket
3. **Verify credentials**: Ensure your S3 credentials have permission to set CORS
4. **Check Cloud.ru docs**: Different S3 providers may have different CORS config formats

### Alternative: Use Backend Proxy

If CORS cannot be configured on S3, add a proxy endpoint in backend:

```javascript
// backend/routes/proxy.js
router.get('/proxy/s3/*', async (req, res) => {
  const s3Key = req.params[0];
  const url = await S3StorageService.getPresignedUrl(s3Key);
  const response = await axios.get(url, { responseType: 'stream' });
  response.data.pipe(res);
});
```

This bypasses CORS but adds server load.
