This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## 🚀 Backend API Integration Status

**Current Phase**: Organisation Management & Document Upload (25% Complete - 4/16 tasks done)

### ⚡ Quick Start (5 minutes)
```bash
npm run setup:api              # Create API routes
npm run dev                    # Start dev server
# Visit http://localhost:3000/onboarding
```

### 📚 Documentation
- **[START HERE: DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)** - Complete index & guide
- [EXECUTIVE_SUMMARY.md](./EXECUTIVE_SUMMARY.md) - High-level overview
- [QUICK_START.md](./QUICK_START.md) - 5-minute setup
- [INTEGRATION_GUIDE.md](./INTEGRATION_GUIDE.md) - API reference
- [ONBOARDING_CODE_REPLACEMENT.md](./ONBOARDING_CODE_REPLACEMENT.md) - Exact code to copy
- [IMPLEMENTATION_CHECKLIST.md](./IMPLEMENTATION_CHECKLIST.md) - All tasks detailed
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) - Progress metrics

### ✅ What's Completed
- Organisation APIs (create, join with invite code)
- Services layer updated to call real APIs
- MongoDB models enhanced
- Complete setup automation

### 🎯 Next Steps
1. Run `npm run setup:api`
2. Update `src/app/onboarding/page.js` (use code from ONBOARDING_CODE_REPLACEMENT.md)
3. Test organisation creation and joining
4. Proceed to Phase 2: Evidence Hub

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
