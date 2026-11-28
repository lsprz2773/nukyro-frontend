This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Nukyro

- `npm run dev`: start the dev server.
- `npm test`: run the unit and component tests (Vitest, jsdom, Testing Library).
- `npm run e2e`: run the end-to-end tests (Playwright, desktop 1440 and mobile 390).
- `npm run lint` / `npm run typecheck` / `npm run build`.

Views are built from the Figma file (page "Vistas · Rediseño C2" and "Vistas · Móvil"); progress
is tracked in [`docs/figma`](docs/figma). With `NUKYRO_PREVIEW_ENABLED=true`,
[`/design-system`](http://localhost:3000/design-system) shows the tokens and base components, and
views with several states can open one with `?state=<name>`.

Copy `.env.example` to `.env` before running the app.

The animated mascot lives in [`src/lib/nukyo`](src/lib/nukyo/README.md); its
test page is [`/playground`](http://localhost:3000/playground).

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
