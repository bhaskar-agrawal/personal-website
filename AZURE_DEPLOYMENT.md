# Azure Deployment Guide

## 🚨 Critical Issues to Fix Before Deployment

### 1. **Data Persistence (HIGH PRIORITY)**
**Problem**: Currently using JSON files on the file system. In Azure App Service, the file system is ephemeral and data will be lost on:
- App restarts
- Scaling events
- Deployment updates
- Instance replacements

**Solutions** (choose one):

#### Option A: Azure Blob Storage (Recommended for simplicity)
- Migrate JSON files to Azure Blob Storage
- Use `@azure/storage-blob` SDK
- Files persist across deployments
- Fast read/write operations
- Cost-effective for small data

#### Option B: Azure Cosmos DB (Better for scalability)
- Migrate to NoSQL database
- Better for future growth
- Built-in high availability
- More complex migration

#### Option C: Azure App Service Persistent Storage (Simplest)
- Use Azure Files mount
- Minimal code changes
- Good for single-instance deployments
- Not ideal for multi-instance scaling

### 2. **Environment Variables**
- Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in Azure App Service Configuration
- Never commit credentials to git

### 3. **Build Configuration**
- Ensure Next.js builds correctly for production
- Optimize bundle size
- Enable static generation where possible

---

## 📋 Pre-Deployment Checklist

### Code Changes Required

- [ ] **Migrate data storage from file system to Azure Blob Storage or Cosmos DB**
- [ ] **Update API routes to use Azure storage instead of file system**
- [ ] **Add error handling for storage operations**
- [ ] **Add retry logic for transient failures**
- [ ] **Update Next.js config for production optimizations**
- [ ] **Add health check endpoint**
- [ ] **Configure caching headers**
- [ ] **Set up logging/monitoring**

### Azure Resources to Create

- [ ] Azure App Service (or Static Web Apps)
- [ ] Azure Blob Storage Account (for data persistence)
- [ ] Application Insights (for monitoring)
- [ ] Azure Key Vault (optional, for secrets management)

---

## 🚀 Deployment Steps

### Step 1: Create Azure Resources

```bash
# Login to Azure
az login

# Create resource group
az group create --name personal-website-rg --location eastus

# Create storage account (for data persistence)
az storage account create \
  --name personalwebsite{unique-id} \
  --resource-group personal-website-rg \
  --location eastus \
  --sku Standard_LRS

# Create App Service plan
az appservice plan create \
  --name personal-website-plan \
  --resource-group personal-website-rg \
  --sku B1 \
  --is-linux

# Create Web App
az webapp create \
  --name personal-website-{unique-id} \
  --resource-group personal-website-rg \
  --plan personal-website-plan \
  --runtime "NODE:20-lts"
```

### Step 2: Configure Environment Variables

```bash
# Set environment variables in Azure App Service
az webapp config appsettings set \
  --name personal-website-{unique-id} \
  --resource-group personal-website-rg \
  --settings \
    ADMIN_USERNAME=bhaskar \
    ADMIN_PASSWORD="your-secure-password-here" \
    NODE_ENV=production
```

### Step 3: Configure Build Settings

```bash
# Set build command
az webapp config set \
  --name personal-website-{unique-id} \
  --resource-group personal-website-rg \
  --startup-file "npm start"

# Configure Node version
az webapp config appsettings set \
  --name personal-website-{unique-id} \
  --resource-group personal-website-rg \
  --settings \
    WEBSITE_NODE_DEFAULT_VERSION=20-lts
```

### Step 4: Deploy Application

#### Option A: Using Azure CLI
```bash
# Build locally
npm run build

# Deploy using Azure CLI
az webapp deploy \
  --name personal-website-{unique-id} \
  --resource-group personal-website-rg \
  --type zip \
  --src-path ./deploy.zip
```

#### Option B: Using GitHub Actions (Recommended)
- See `.github/workflows/azure-deploy.yml` below

---

## 🔧 Required Code Changes

### 1. Update package.json

Add Azure Storage dependency:
```json
{
  "dependencies": {
    "@azure/storage-blob": "^12.17.0"
  }
}
```

### 2. Create Azure Storage Utility

Create `lib/azure-storage.ts`:
```typescript
import { BlobServiceClient } from "@azure/storage-blob";

const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = "website-data";

let blobServiceClient: BlobServiceClient | null = null;

export async function getBlobClient() {
  if (!connectionString) {
    throw new Error("AZURE_STORAGE_CONNECTION_STRING not set");
  }
  
  if (!blobServiceClient) {
    blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
  }
  
  return blobServiceClient;
}

export async function readBlob(blobName: string): Promise<string> {
  const client = await getBlobClient();
  const containerClient = client.getContainerClient(containerName);
  const blobClient = containerClient.getBlobClient(blobName);
  
  const downloadResponse = await blobClient.download();
  const content = await streamToString(downloadResponse.readableStreamBody!);
  return content;
}

export async function writeBlob(blobName: string, content: string): Promise<void> {
  const client = await getBlobClient();
  const containerClient = client.getContainerClient(containerName);
  const blobClient = containerClient.getBlobClient(blobName);
  
  await blobClient.upload(content, content.length, {
    blobHTTPHeaders: { blobContentType: "application/json" },
  });
}

async function streamToString(readableStream: NodeJS.ReadableStream): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    readableStream.on("data", (data) => {
      chunks.push(data.toString());
    });
    readableStream.on("end", () => {
      resolve(chunks.join(""));
    });
    readableStream.on("error", reject);
  });
}
```

### 3. Update API Routes

Example for `app/api/blog/route.ts`:
```typescript
import { readBlob, writeBlob } from "@/lib/azure-storage";

const BLOG_FILE = "blog.json";

async function loadBlogPosts(): Promise<BlogPost[]> {
  try {
    const content = await readBlob(BLOG_FILE);
    return JSON.parse(content);
  } catch (error) {
    // If blob doesn't exist, return empty array
    if (error.code === "BlobNotFound") {
      return [];
    }
    throw error;
  }
}

async function saveBlogPosts(posts: BlogPost[]): Promise<void> {
  await writeBlob(BLOG_FILE, JSON.stringify(posts, null, 2));
}
```

---

## ⚡ Performance Optimizations

### 1. Update next.config.mjs

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable static generation where possible
  output: 'standalone', // For better Azure deployment
  
  // Optimize images
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  
  // Compression
  compress: true,
  
  // Headers for caching
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

### 2. Add Health Check Endpoint

Create `app/api/health/route.ts`:
```typescript
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
}
```

### 3. Enable Application Insights

Add to `app/layout.tsx`:
```typescript
// Add monitoring
if (process.env.NEXT_PUBLIC_APPINSIGHTS_KEY) {
  // Initialize Application Insights
}
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/azure-deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]
  workflow_dispatch:

env:
  AZURE_WEBAPP_NAME: personal-website-{unique-id}
  NODE_VERSION: '20.x'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Node.js
      uses: actions/setup-node@v3
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build application
      run: npm run build
      env:
        ADMIN_USERNAME: ${{ secrets.ADMIN_USERNAME }}
        ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
    
    - name: Deploy to Azure Web App
      uses: azure/webapps-deploy@v2
      with:
        app-name: ${{ env.AZURE_WEBAPP_NAME }}
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: .
```

---

## 📊 Monitoring & High Availability

### 1. Application Insights

```bash
# Create Application Insights
az monitor app-insights component create \
  --app personal-website-insights \
  --location eastus \
  --resource-group personal-website-rg

# Get instrumentation key
az monitor app-insights component show \
  --app personal-website-insights \
  --resource-group personal-website-rg \
  --query instrumentationKey
```

### 2. Enable Auto-Scaling

```bash
# Configure auto-scaling
az monitor autoscale create \
  --name personal-website-autoscale \
  --resource-group personal-website-rg \
  --resource /subscriptions/{sub-id}/resourceGroups/personal-website-rg/providers/Microsoft.Web/serverfarms/personal-website-plan \
  --min-count 1 \
  --max-count 3 \
  --count 1
```

### 3. Health Checks

Configure in Azure Portal:
- Path: `/api/health`
- Interval: 30 seconds
- Unhealthy threshold: 3

---

## 🔐 Security Best Practices

1. **Use Azure Key Vault** for sensitive credentials
2. **Enable HTTPS only** in App Service settings
3. **Configure CORS** if needed
4. **Set up WAF** (Web Application Firewall) for production
5. **Regular security updates** for dependencies

---

## 💰 Cost Optimization

- **App Service Plan**: Start with B1 (Basic), scale up as needed
- **Storage**: Standard LRS is sufficient for small data
- **Monitoring**: Application Insights has free tier (5GB/month)
- **Estimated Monthly Cost**: ~$15-30 for basic setup

---

## 📝 Post-Deployment Checklist

- [ ] Verify environment variables are set correctly
- [ ] Test authentication flow
- [ ] Verify data persistence (create/edit blog post, check it persists)
- [ ] Test all API endpoints
- [ ] Check Application Insights is logging
- [ ] Verify HTTPS is enabled
- [ ] Test health check endpoint
- [ ] Monitor performance metrics
- [ ] Set up alerts for errors

---

## 🆘 Troubleshooting

### Common Issues

1. **Data not persisting**: Check Azure Storage connection string
2. **Build failures**: Verify Node version matches (20.x)
3. **Slow response times**: Enable caching, check App Service plan tier
4. **Authentication errors**: Verify environment variables in Azure Portal

### Useful Commands

```bash
# View logs
az webapp log tail --name personal-website-{unique-id} --resource-group personal-website-rg

# Restart app
az webapp restart --name personal-website-{unique-id} --resource-group personal-website-rg

# Check app settings
az webapp config appsettings list --name personal-website-{unique-id} --resource-group personal-website-rg
```

---

## 📚 Next Steps

1. **Implement Azure Blob Storage migration** (highest priority)
2. **Set up CI/CD pipeline**
3. **Configure monitoring and alerts**
4. **Optimize for performance**
5. **Set up backup strategy for data**

