# Algeria Coding Academy

**Official website:** https://algeria-academy.vercel.app/

Algeria Coding Academy is an Algeria-based digital learning platform focused on programming, web development, Python, and practical digital skills. The public academy website is available in Arabic and is designed for learners who want to start from the basics and build their technical skills step by step.

**الموقع الرسمي:** [Algeria Coding Academy](https://algeria-academy.vercel.app/)

أكاديمية الجزائر للبرمجة منصة تعليمية رقمية تهدف إلى تسهيل تعلم البرمجة وتطوير الويب وPython والمهارات الرقمية، مع تجربة استخدام مناسبة للمتعلمين في الجزائر والعالم العربي.

## Explore the academy

- [Home — Algeria Coding Academy](https://algeria-academy.vercel.app/)
- [Programming courses](https://algeria-academy.vercel.app/courses)
- [Academy features](https://algeria-academy.vercel.app/features)
- [About the academy](https://algeria-academy.vercel.app/about)
- [Privacy policy](https://algeria-academy.vercel.app/privacy)

## Learning topics

- Programming fundamentals and problem solving
- Web development concepts and technologies
- Python programming
- Digital skills and practical learning paths

## Current project foundation

- Responsive public academy website.
- Supabase authentication using the public publishable key.
- Published course listing.
- Admin-only course management starter (create, edit, publish/unpublish, delete) guarded by the authenticated profile role and Supabase RLS.
- Official academy mark at `public/logo.svg`.
- Build-time static SEO landing content for public routes, alongside the interactive React application.

## Setup

1. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and publishable key.
2. Run `npm install` then `npm run dev`.
3. Deploy the project to Vercel with the same environment variables.

Never put a Supabase service-role key, NardoPay API key, or webhook signing secret in browser variables. Keep provider secrets in Supabase Edge Function secrets.

## Important

This repository is a clean, organized application foundation. It does not claim that every academy module is complete or production-verified yet. Payment fulfillment, private video access, quizzes, certificates, support, forum, live sessions, coupons, audit reporting and full visual page-builder workflows must be integrated and tested against the existing Supabase schema before launch.
