---
description: Deploy the project to Vercel production
argument-hint: [optional commit message before deploy]
---

You are deploying the LinkedInWrites project to Vercel.
Follow these steps in exact order:

## Pre-deploy checks
1. Run `git status` — if there are uncommitted changes,
   run `git add .` and `git commit -m "$ARGUMENTS"` first.
   If no commit message was provided, ask me for one before committing.

2. Run `npm run build` locally and check for errors.
   If build fails, stop immediately and show me the exact error.
   Do not deploy a broken build.

## Deploy
3. Run `vercel --prod` to deploy to production.
4. Wait for the deployment to complete.
5. Show me the production URL from the output.

## Post-deploy verification
6. Tell me to open the URL and test these flows manually:
   - Sign up / login
   - Complete persona onboarding
   - Generate a post
   - Save a post
   - View dashboard

## Final step
7. Run `git push` to sync the latest commit to GitHub as well.

After all steps complete, summarise:
- Build status
- Production URL
- Any warnings from the Vercel output
- Git push status