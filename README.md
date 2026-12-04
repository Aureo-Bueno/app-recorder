# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Backend API (`api-recorder`)

Este frontend integra-se ao serviço de backend **[`api-recorder`](https://github.com/Aureo-Bueno/api-recorder)** (Java 25 + Spring Boot 4.2 + S3/SQS LocalStack + FFmpeg + PostgreSQL):

- **Repositório da API:** [https://github.com/Aureo-Bueno/api-recorder](https://github.com/Aureo-Bueno/api-recorder)
- Ao finalizar uma gravação na tela inicial (`/`), o vídeo WebM é enviado automaticamente para o S3 via Presigned URL e enfileirado no SQS para transcodificação em MP4 (H.264) e geração de thumbnail.
- Na tela **Meus vídeos gravados** (`/recordings`), é possível acompanhar o status do processamento em tempo real, assistir aos vídeos processados, baixar o arquivo MP4 e excluir gravações.
- Configure a URL da API via variável `VITE_API_BASE_URL` (padrão `http://localhost:8080/api`, veja `.env.example`).

## Getting Started

### Installation

Install the dependencies:

```bash
yarn
```

### Development

Start the development server with HMR:

```bash
yarn run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
yarn run build
```

## E2E Tests (Cypress + BDD)

This project is configured with:

- Cypress `15.11.0`
- `@badeball/cypress-cucumber-preprocessor` (Gherkin `.feature`)

Run the app first on `http://localhost:3000`, then execute Cypress:

```bash
# terminal 1
yarn run dev --port 3000

# terminal 2
yarn run cy:open
# or
yarn run cy:run
```

BDD features live in:

```bash
cypress/e2e/**/*.feature
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
