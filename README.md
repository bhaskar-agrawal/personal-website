# Personal Website

A minimalistic personal website built with Next.js, featuring a portfolio, resume, and blog with year/month filtering.

## Features

- **About**: Editable about section on home page (protected)
- **Portfolio**: Showcase your projects organized by year
- **Resume**: Google Drive link to your resume
- **Blog**: Publish blog posts with year and month filtering
- **Authentication**: Secure editing access for bhaskarag.123@gmail.com only
- **Minimalistic Design**: Clean, simple, and easy to navigate

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env.local` file in the root directory:
```bash
ADMIN_USERNAME=bhaskar
ADMIN_PASSWORD=your-secure-password-here
```
Replace `your-secure-password-here` with a strong password. The username defaults to "bhaskar" if not set.

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Customization

### Update Your Information

1. **Navigation**: Edit `components/Navigation.tsx` to change the site name
2. **About Section**: 
   - View: Home page (public)
   - Edit: Go to `/about/edit` and login with `bhaskarag.123@gmail.com` + your token
3. **Portfolio**: Add your projects in `data/projects.ts`
4. **Resume**: Update Google Drive link in `data/resume.ts`
5. **Blog**: Add blog posts in `data/blog.ts`

### Adding Blog Posts

To add a new blog post, add an entry to the `blogPosts` array in `data/blog.ts`:

```typescript
{
  id: "unique-id",
  title: "Your Post Title",
  excerpt: "A brief excerpt that appears in the blog list",
  content: `Your full blog post content here.
  
You can use markdown-like formatting:
- **Bold text**
- *Italic text*
- Lists
- Code blocks`,
  date: "2024-03-15", // YYYY-MM-DD format
  year: 2024,
  month: 3,
  monthName: "March",
}
```

## Build for Production

```bash
npm run build
npm start
```

## Authentication

Only the admin user can edit content. All credential validation happens server-side for security.

To edit:

1. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env.local`
2. Visit `/admin` or any edit page (`/about/edit`, `/resume/edit`, etc.)
3. Login with your username and password

**Security Features:**
- All credential validation happens on the server (never on client)
- Session tokens expire after 24 hours
- Secure password comparison to prevent timing attacks

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS

