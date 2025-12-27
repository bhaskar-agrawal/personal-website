# Deployment TODO - Priority Order

## 🔴 CRITICAL - Must Fix Before Deployment

### 1. Data Persistence Migration
**Status**: ❌ Not Started  
**Priority**: CRITICAL  
**Estimated Time**: 4-6 hours

**Tasks**:
- [ ] Install `@azure/storage-blob` package
- [ ] Create `lib/azure-storage.ts` utility
- [ ] Update `app/api/blog/route.ts` to use Azure Blob Storage
- [ ] Update `app/api/about/route.ts` to use Azure Blob Storage
- [ ] Update `app/api/resume/route.ts` to use Azure Blob Storage
- [ ] Update `app/api/connect/route.ts` to use Azure Blob Storage
- [ ] Add fallback logic for local development (use file system)
- [ ] Test all CRUD operations with Azure Storage
- [ ] Create initial data blobs in Azure Storage

**Why Critical**: 
- Current file system storage will lose data on every deployment/restart
- Azure App Service file system is ephemeral
- Without this, all blog posts, about content, etc. will be lost

---

## 🟡 HIGH PRIORITY - Required for Production

### 2. Environment Variables Setup
**Status**: ⚠️ Partially Done (local only)  
**Priority**: HIGH  
**Estimated Time**: 30 minutes

**Tasks**:
- [ ] Document all required environment variables
- [ ] Create Azure App Service configuration script
- [ ] Set up Azure Key Vault (optional but recommended)
- [ ] Document how to set secrets in Azure Portal
- [ ] Add validation for missing env vars on startup

**Required Variables**:
- `ADMIN_USERNAME` (already used)
- `ADMIN_PASSWORD` (already used)
- `AZURE_STORAGE_CONNECTION_STRING` (new - for blob storage)
- `NODE_ENV=production` (new)

---

### 3. Build & Deployment Configuration
**Status**: ⚠️ Basic setup exists  
**Priority**: HIGH  
**Estimated Time**: 1-2 hours

**Tasks**:
- [ ] Update `next.config.mjs` with production optimizations
- [ ] Add standalone output mode for Azure
- [ ] Configure caching headers
- [ ] Add compression settings
- [ ] Create deployment script/CI pipeline
- [ ] Test production build locally
- [ ] Verify build works in Azure environment

---

### 4. Health Check & Monitoring
**Status**: ❌ Not Started  
**Priority**: HIGH  
**Estimated Time**: 1 hour

**Tasks**:
- [ ] Create `/api/health` endpoint
- [ ] Configure Azure App Service health checks
- [ ] Set up Application Insights
- [ ] Add basic error logging
- [ ] Configure alerts for critical errors

---

## 🟢 MEDIUM PRIORITY - Performance & Reliability

### 5. Performance Optimizations
**Status**: ❌ Not Started  
**Priority**: MEDIUM  
**Estimated Time**: 2-3 hours

**Tasks**:
- [ ] Enable static generation for blog posts where possible
- [ ] Add image optimization (if images are added later)
- [ ] Implement caching strategy
- [ ] Optimize bundle size
- [ ] Add lazy loading for components
- [ ] Configure CDN (Azure Front Door or CDN)

---

### 6. CI/CD Pipeline
**Status**: ❌ Not Started  
**Priority**: MEDIUM  
**Estimated Time**: 2-3 hours

**Tasks**:
- [ ] Create GitHub Actions workflow
- [ ] Set up Azure deployment credentials
- [ ] Configure automated testing (if tests exist)
- [ ] Set up staging environment (optional)
- [ ] Configure deployment approvals (optional)

---

### 7. Security Hardening
**Status**: ⚠️ Basic auth implemented  
**Priority**: MEDIUM  
**Estimated Time**: 1-2 hours

**Tasks**:
- [ ] Enable HTTPS only in Azure
- [ ] Configure security headers
- [ ] Set up rate limiting (optional)
- [ ] Review and update dependencies
- [ ] Add security scanning to CI/CD

---

## 🔵 LOW PRIORITY - Nice to Have

### 8. Backup Strategy
**Status**: ❌ Not Started  
**Priority**: LOW  
**Estimated Time**: 1 hour

**Tasks**:
- [ ] Set up automated backups for Azure Blob Storage
- [ ] Document restore procedure
- [ ] Test backup/restore process

---

### 9. Documentation
**Status**: ⚠️ Partial  
**Priority**: LOW  
**Estimated Time**: 1 hour

**Tasks**:
- [ ] Update README with deployment instructions
- [ ] Document Azure resource setup
- [ ] Create runbook for common issues
- [ ] Document environment variables

---

## 📊 Summary

### Immediate Action Required (Before First Deployment)
1. ✅ Data Persistence Migration (CRITICAL)
2. ✅ Environment Variables Setup (HIGH)
3. ✅ Build Configuration (HIGH)
4. ✅ Health Check (HIGH)

**Estimated Total Time**: 6-9 hours

### Can Deploy After Above (But Should Add Soon)
5. Performance Optimizations
6. CI/CD Pipeline
7. Security Hardening

### Can Add Later
8. Backup Strategy
9. Additional Documentation

---

## 🚀 Quick Start Deployment (Minimal Viable)

If you need to deploy quickly for testing, minimum requirements:

1. **Fix data persistence** (use Azure Blob Storage)
2. **Set environment variables** in Azure Portal
3. **Deploy manually** using Azure CLI or Portal
4. **Test basic functionality**

Then iterate on the other items.

---

## 📝 Notes

- All file system operations must be replaced with Azure Storage
- Test thoroughly in a staging environment before production
- Monitor costs - Azure App Service can get expensive if not configured properly
- Start with Basic tier (B1) and scale up as needed

