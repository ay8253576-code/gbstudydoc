# gbstudydoc (GB STUDY)

Full-stack learning portal built with React, TypeScript, Tailwind CSS, Express, and Vite.

## Stack

- Frontend: React 19, TypeScript, Tailwind CSS v4, HLS.js, Lucide Icons
- Backend: Node.js, Express, TypeScript (tsx)
- Build Tool: Vite

## Getting Started

```bash
npm install
npm run dev
```

The app runs on `http://localhost:3000`.

## Production Build

```bash
npm run build
NODE_ENV=production npm start
```

## Project Structure

```text
gbstudydoc/
├── api/           # Express API routes & media proxy
├── public/        # Static assets & icons
├── src/
│   ├── components/
│   ├── lib/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── server.ts      # Dev/prod Express + Vite entry point
├── index.html
└── package.json
```
