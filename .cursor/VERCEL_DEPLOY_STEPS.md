# Vercel Deployment Steps

## ⚠️ Important: Environment Variables

**DO NOT push `.env.local` to git!** It's already in `.gitignore` and should stay private.

### How Environment Variables Work:

1. **Local Development** (`.env.local`):
   - Stays on your machine
   - Never committed to git
   - Used when running `npm run dev` locally

2. **Vercel Production**:
   - Set in Vercel Dashboard (not in code)
   - Encrypted and secure
   - Different values per environment (production, preview)

---

## 🚀 Deployment Steps

### Step 1: Complete Code Migration (Do This First!)

We need to migrate from file system to Vercel KV. This is required before deployment.

### Step 2: Push Code to GitHub

```bash
# Make sure .env.local is NOT committed (it's in .gitignore)
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### Step 3: Deploy to Vercel

#### Option A: Via Vercel Dashboard (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Sign up/Login with GitHub
3. Click **"Add New Project"**
4. Import your GitHub repository
5. Vercel auto-detects Next.js
6. **Add Environment Variables** (see below)
7. Click **"Deploy"**

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (first time - will ask questions)
vercel

# For production deployment
vercel --prod
```

---

## 🔐 Setting Environment Variables in Vercel

### Method 1: Vercel Dashboard (Recommended)

1. Go to your project in Vercel Dashboard
2. Click **"Settings"** → **"Environment Variables"**
3. Add each variable:

   **Required Variables:**
   ```
   ADMIN_USERNAME = bhaskar
   ADMIN_PASSWORD = your-secure-password-here
   KV_REST_API_URL = (from Vercel KV dashboard)
   KV_REST_API_TOKEN = (from Vercel KV dashboard)
   ```

4. Select environments: **Production**, **Preview**, **Development**
5. Click **"Save"**

### Method 2: Vercel CLI

```bash
# Add environment variables
vercel env add ADMIN_USERNAME
vercel env add ADMIN_PASSWORD
vercel env add KV_REST_API_URL
vercel env add KV_REST_API_TOKEN

# Pull env vars to local (optional, for testing)
vercel env pull .env.local
```

---

## 📋 Environment Variables Checklist

### Before First Deployment:

- [ ] Create Vercel KV database (in Vercel Dashboard → Storage)
- [ ] Get `KV_REST_API_URL` from KV dashboard
- [ ] Get `KV_REST_API_TOKEN` from KV dashboard
- [ ] Set `ADMIN_USERNAME` in Vercel
- [ ] Set `ADMIN_PASSWORD` in Vercel
- [ ] Set `KV_REST_API_URL` in Vercel
- [ ] Set `KV_REST_API_TOKEN` in Vercel

### Variables Needed:

| Variable | Where to Get | Example |
|----------|-------------|---------|
| `ADMIN_USERNAME` | Your choice | `bhaskar` |
| `ADMIN_PASSWORD` | Your choice | `your-password` |
| `KV_REST_API_URL` | Vercel KV Dashboard | `https://...redis.vercel-storage.com` |
| `KV_REST_API_TOKEN` | Vercel KV Dashboard | `AXr...` |

---

## 🔄 How Vercel Uses Environment Variables

1. **During Build**: Vercel injects env vars into build process
2. **At Runtime**: Available as `process.env.VARIABLE_NAME`
3. **Security**: Never exposed to client-side code (server-only)
4. **Per Environment**: Can have different values for prod/preview/dev

---

## ✅ Verification

After deployment:

1. Check Vercel Dashboard → **"Deployments"** → See build logs
2. Visit your deployed site
3. Test login functionality
4. Verify data persists (create a blog post, refresh, check it's still there)

---

## 🆘 Troubleshooting

### "Environment variable not found"
- Check variable name matches exactly (case-sensitive)
- Make sure it's set for the correct environment (Production/Preview)
- Redeploy after adding new variables

### "KV connection failed"
- Verify `KV_REST_API_URL` and `KV_REST_API_TOKEN` are correct
- Check KV database is created in Vercel
- Make sure KV database is in same region as your app

### Build fails
- Check build logs in Vercel Dashboard
- Verify all dependencies are in `package.json`
- Check Node version (Vercel uses 18.x by default)

---

## 📝 Quick Reference

```bash
# Deploy to Vercel
vercel

# Deploy to production
vercel --prod

# View environment variables
vercel env ls

# Add environment variable
vercel env add VARIABLE_NAME

# Pull env vars locally (creates .env.local)
vercel env pull
```

---

## ⚠️ Important Notes

1. **Never commit `.env.local`** - It's in `.gitignore` for a reason
2. **Set variables in Vercel Dashboard** - Not in code
3. **Different values per environment** - Production vs Preview can have different values
4. **Redeploy after adding variables** - Changes take effect on next deployment
5. **Keep secrets secure** - Don't share environment variables publicly

