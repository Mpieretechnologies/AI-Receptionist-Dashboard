# AI Receptionist Dashboard

Demo admin for clinics, salons, and real estate: **AI chat** (OpenAI), **WhatsApp** placeholders, **leads**, **appointments**, and **analytics**. Stack: **Next.js**, **Firebase** (client bootstrap), **OpenAI** (server route).

Copy `.env.example` to `.env.local` and set at least `OPENAI_API_KEY` for the chat page.

### Firebase ([`ai-receptionist-37e11`](https://console.firebase.google.com/project/ai-receptionist-37e11/overview))

1. Open **Project settings** (gear) → **Your apps** → add a **Web** app if you do not have one.
2. Copy **`apiKey`**, **`messagingSenderId`**, **`appId`**, and optionally **`measurementId`** into `.env.local` as `NEXT_PUBLIC_FIREBASE_*`.
3. `NEXT_PUBLIC_FIREBASE_PROJECT_ID` defaults to `ai-receptionist-37e11`; `authDomain` and `storageBucket` default from that ID unless you override them.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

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

Main UI lives under `src/app/(dashboard)/`. The chat API is `src/app/api/chat/route.ts`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# AI-Receptionist-Dashboard
