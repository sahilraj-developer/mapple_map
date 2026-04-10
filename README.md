# mappls-web-maps

A Next.js starter project integrated with Mappls web maps.

## Getting Started

1. Copy `.env.example` to `.env.local`.
2. Set your Mappls API key in `.env.local`:

```bash
NEXT_PUBLIC_MAPPLS_API_KEY=your_mappls_api_key_here
```

3. Install dependencies:

```bash
npm install
```

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the map.

## Mappls Integration

The app loads the Mappls web SDK dynamically and renders a client-side map in `src/components/MapplsMap.tsx`.

## Notes

- The API key is read from `NEXT_PUBLIC_MAPPLS_API_KEY`.
- If the key is missing, the app shows a message with setup instructions.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
