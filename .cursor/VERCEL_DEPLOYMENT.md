# Vercel Deployment Guide

## 🎯 Why Vercel is Great for This Project

✅ **Built for Next.js** - Made by the creators of Next.js  
✅ **Free Tier** - Very generous for personal projects  
✅ **Zero Configuration** - Automatic optimizations  
✅ **Global CDN** - Fast response times worldwide  
✅ **Automatic HTTPS** - SSL certificates included  
✅ **Easy Deployment** - Just connect GitHub repo  
✅ **Serverless Functions** - API routes work perfectly  
✅ **Preview Deployments** - Test before production  

---

## ⚠️ Still Need to Fix: Data Persistence

**Same Issue as Azure**: Vercel's file system is **read-only** in production. You cannot write files.

**Solutions for Vercel** (choose one):

### Option 1: Vercel KV (Redis) - Recommended ⭐
- **Free tier**: 256 MB storage, 30K commands/day
- **Perfect for**: JSON data storage
- **Easy integration**: Official Vercel package
- **Fast**: In-memory storage, very fast reads/writes

### Option 2: Vercel Postgres
- **Free tier**: 256 MB storage
- **Good for**: If you want SQL database
- **More complex**: Need to write SQL queries

### Option 3: Supabase (Free Tier)
- **Free tier**: 500 MB database, 2 GB bandwidth
- **Great alternative**: PostgreSQL with REST API
- **Easy to use**: Similar to Firebase

### Option 4: Keep Azure Blob Storage
- **Works on Vercel too**: Can use same code
- **Consistent**: Same solution for any platform

---

## 📋 Pre-Deployment Checklist

### Code Changes Required

- [ ] **Migrate data storage** (choose one option above)
- [ ] **Update API routes** to use chosen storage
- [ ] **Add environment variables** configuration
- [ ] **Test locally** with storage solution
- [ ] **Verify build** works correctly

### Vercel Setup

- [ ] Create Vercel account (free)
- [ ] Connect GitHub repository
- [ ] Configure environment variables
- [ ] Deploy!

---

## 🚀 Deployment Steps

### Step 1: Choose Storage Solution

**Recommended: Vercel KV (Redis)**

```bash
# Install Vercel KV
npm install @vercel/kv
```

### Step 2: Update Code for Vercel KV

#### Create `lib/vercel-kv.ts`:

```typescript
import { kv } from '@vercel/kv';

export async function getBlogPosts(): Promise<any[]> {
  try {
    const posts = await kv.get('blog:posts');
    return posts || [];
  } catch (error) {
    console.error('Error loading blog posts:', error);
    return [];
  }
}

export async function saveBlogPosts(posts: any[]): Promise<void> {
  await kv.set('blog:posts', posts);
}

export async function getAboutContent(): Promise<string> {
  try {
    const content = await kv.get('about:content');
    return content || '';
  } catch (error) {
    return '';
  }
}

export async function saveAboutContent(content: string): Promise<void> {
  await kv.set('about:content', content);
  await kv.set('about:lastUpdated', new Date().toISOString());
}

export async function getResumeLink(): Promise<string> {
  try {
    const link = await kv.get('resume:link');
    return link || '';
  } catch (error) {
    return '';
  }
}

export async function saveResumeLink(link: string): Promise<void> {
  await kv.set('resume:link', link);
  await kv.set('resume:lastUpdated', new Date().toISOString());
}

export async function getSocialLinks(): Promise<any> {
  try {
    const links = await kv.get('social:links');
    return links || { instagram: '', linkedin: '', x: '', email: '' };
  } catch (error) {
    return { instagram: '', linkedin: '', x: '', email: '' };
  }
}

export async function saveSocialLinks(links: any): Promise<void> {
  await kv.set('social:links', links);
  await kv.set('social:lastUpdated', new Date().toISOString());
}
```

#### Update `app/api/blog/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { validateSessionToken } from "@/lib/auth";
import { getBlogPosts, saveBlogPosts } from "@/lib/vercel-kv";
import type { BlogPost } from "@/data/blog";

// GET - Fetch all blog posts
export async function GET() {
  try {
    const posts = await getBlogPosts();
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Error loading blog posts:", error);
    return NextResponse.json({ posts: [] });
  }
}

// POST - Create new blog post
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const sessionToken = authHeader.substring(7);
    if (!validateSessionToken(sessionToken)) {
      return NextResponse.json(
        { error: "Invalid session" },
        { status: 401 }
      );
    }

    const post: BlogPost = await request.json();
    const posts = await getBlogPosts();
    posts.push(post);
    await saveBlogPosts(posts);

    return NextResponse.json({ success: true, post });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}

// PUT - Update blog post
export async function PUT(request: NextRequest) {
  // Similar implementation
}

// DELETE - Delete blog post
export async function DELETE(request: NextRequest) {
  // Similar implementation
}
```

### Step 3: Deploy to Vercel

#### Option A: Via Vercel Dashboard (Easiest)

1. Go to [vercel.com](https://vercel.com)
2. Sign up/login with GitHub
3. Click "Add New Project"
4. Import your GitHub repository
5. Vercel auto-detects Next.js settings
6. Add environment variables:
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
   - `KV_REST_API_URL` (from Vercel KV dashboard)
   - `KV_REST_API_TOKEN` (from Vercel KV dashboard)
7. Click "Deploy"

#### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables
vercel env add ADMIN_USERNAME
vercel env add ADMIN_PASSWORD
vercel env add KV_REST_API_URL
vercel env add KV_REST_API_TOKEN
```

---

## 🔧 Environment Variables Setup

### Required Variables in Vercel Dashboard:

1. **ADMIN_USERNAME** - Your admin username
2. **ADMIN_PASSWORD** - Your admin password
3. **KV_REST_API_URL** - From Vercel KV dashboard
4. **KV_REST_API_TOKEN** - From Vercel KV dashboard

### How to Get Vercel KV Credentials:

1. Go to Vercel Dashboard
2. Select your project
3. Go to "Storage" tab
4. Create new "KV Database"
5. Copy the `KV_REST_API_URL` and `KV_REST_API_TOKEN`

---

## ⚡ Performance Optimizations

Vercel automatically handles:
- ✅ Static page generation
- ✅ Image optimization
- ✅ Code splitting
- ✅ Edge caching
- ✅ Global CDN

### Additional Optimizations in `next.config.mjs`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel optimizations (already done)
  compress: true,
  poweredByHeader: false,
  
  // Enable ISR (Incremental Static Regeneration) for blog
  // This can be added to blog pages later
};

export default nextConfig;
```

---

## 💰 Vercel Free Tier Limits

**Hobby Plan (Free)**:
- ✅ Unlimited deployments
- ✅ 100 GB bandwidth/month
- ✅ Serverless functions: 100 GB-hours/month
- ✅ KV Storage: 256 MB, 30K commands/day
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Preview deployments

**For a personal website**: This is more than enough!

---

## 🔄 CI/CD (Automatic)

Vercel automatically:
- ✅ Deploys on every git push
- ✅ Creates preview deployments for PRs
- ✅ Runs builds automatically
- ✅ No configuration needed!

---

## 📊 Monitoring

Vercel provides:
- ✅ Analytics (basic on free tier)
- ✅ Function logs
- ✅ Performance metrics
- ✅ Error tracking

---

## 🔐 Security

Vercel handles:
- ✅ Automatic HTTPS
- ✅ DDoS protection
- ✅ Security headers
- ✅ Environment variables encryption

---

## 🆚 Vercel vs Azure Comparison

| Feature | Vercel | Azure |
|---------|--------|-------|
| **Setup Time** | 5 minutes | 2-4 hours |
| **Free Tier** | Very generous | Limited |
| **Next.js Support** | Native (best) | Good |
| **Deployment** | Automatic | Manual/CI setup |
| **CDN** | Global (automatic) | Configurable |
| **Cost** | Free for small sites | ~$15-30/month |
| **Learning Curve** | Easy | Moderate |
| **Storage** | Need external (KV/DB) | Need external (Blob) |

**Recommendation**: **Vercel is perfect for this project!**

---

## 📝 Migration Checklist

### Before Deployment:

- [ ] Install `@vercel/kv` package
- [ ] Create `lib/vercel-kv.ts` utility
- [ ] Update all API routes to use Vercel KV
- [ ] Test locally (can use local Redis or mock)
- [ ] Create Vercel account
- [ ] Create KV database in Vercel
- [ ] Set environment variables
- [ ] Deploy!

### After Deployment:

- [ ] Test all functionality
- [ ] Verify data persists
- [ ] Check performance
- [ ] Set up custom domain (optional)

---

## 🚀 Quick Start Commands

```bash
# Install Vercel KV
npm install @vercel/kv

# Install Vercel CLI (optional)
npm i -g vercel

# Deploy
vercel

# Or just push to GitHub and connect in Vercel dashboard
```

---

## 💡 Pro Tips

1. **Use Vercel KV** - It's the easiest and fastest option
2. **Preview Deployments** - Test changes before merging
3. **Environment Variables** - Set per environment (dev/prod)
4. **Analytics** - Enable to see traffic (free tier has basic)
5. **Custom Domain** - Add your domain for free (HTTPS included)

---

## 🆘 Troubleshooting

### Common Issues:

1. **"KV not found"** - Make sure KV database is created and env vars are set
2. **"Build failed"** - Check Node version (Vercel uses 18.x by default)
3. **"Environment variables missing"** - Set them in Vercel dashboard

### Useful Commands:

```bash
# View logs
vercel logs

# Check deployment status
vercel inspect

# Pull environment variables
vercel env pull
```

---

## ✅ Advantages of Vercel for This Project

1. **Zero Infrastructure Management** - No servers to manage
2. **Automatic Scaling** - Handles traffic spikes automatically
3. **Fast Global CDN** - Fast response times worldwide
4. **Easy Updates** - Just push to GitHub
5. **Free for Personal Use** - Perfect for your use case
6. **Built-in Analytics** - See your site's performance
7. **Preview Deployments** - Test before going live

---

## 🎯 Recommendation

**Deploy on Vercel!** It's:
- ✅ Faster to set up (minutes vs hours)
- ✅ Free for your use case
- ✅ Better Next.js integration
- ✅ Easier to maintain
- ✅ Perfect for personal websites

The only work needed is migrating data storage to Vercel KV (similar effort as Azure Blob Storage, but easier integration).

