# App Recorder (`app-recorder`)

Aplicação web em **React 19 + React Router 8 + TypeScript** para gravação simultânea de **tela + câmera (Picture-in-Picture arrastável) + áudio (sistema e microfone)** diretamente no navegador, com envio automático para a nuvem e biblioteca de vídeos processados.

---

## Integração com o Backend (`api-recorder`)

- **Repositório da API (`api-recorder`):** [https://github.com/Aureo-Bueno/api-recorder](https://github.com/Aureo-Bueno/api-recorder)

O `app-recorder` integra-se diretamente ao backend **Java 25 + Spring Boot 4.2 + S3/SQS (LocalStack) + FFmpeg + PostgreSQL**:

```text
app-recorder (:3000)
   │ 1) Finaliza a gravação no navegador (gera Blob WebM via MediaRecorder)
   │ 2) POST /api/recordings (envia metadados e recebe Presigned PUT URL)
   │ 3) PUT direto do Blob WebM no S3 (LocalStack :4566)
   │ 4) POST /api/recordings/{id}/complete (enfileira no SQS)
   ▼
api-recorder + worker (:8080)
   │ Worker consome a fila SQS, extrai metadados com ffprobe,
   │ converte para MP4 (H.264 + AAC) e gera thumbnail JPEG com ffmpeg
   ▼
Biblioteca de vídeos (/recordings)
   └── Faz polling automático até o status READY, exibe o player MP4 com thumbnail,
       permite baixar o vídeo MP4 e excluir gravações (S3 + banco)
```

### Configuração da URL da API

A URL base do backend é configurada pela variável de ambiente `VITE_API_BASE_URL` (veja `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## Funcionalidades

- **Captura combinada (Tela + Câmera PiP):** composição em tempo real via `<canvas>` com a tela compartilhada ao fundo e a câmera sobreposta em *Picture-in-Picture* (arrastável livremente com o mouse/touch dentro da área de preview).
- **Mixagem de Áudio (Web Audio API):** combina automaticamente o áudio da aba/tela compartilhada com o áudio do microfone selecionado via `AudioContext`.
- **Configuração de Qualidade e Dispositivos:**
  - **Microfone:** seleção dinâmica com atualização automática ao conectar/desconectar dispositivos (`devicechange`).
  - **Resolução:** `1280x720 (720p)` ou `1920x1080 (1080p)`.
  - **Taxa de quadros (FPS):** `30` ou `60` FPS.
  - **Bitrate:** `2.5 Mbps`, `5 Mbps` ou `8 Mbps`.
- **Controles em tempo real:**
  - **Preview:** abre e valida o enquadramento da tela e da câmera antes de iniciar a gravação.
  - **Start / Stop Recording:** inicia e finaliza a captura acompanhando estatísticas em tempo real (tempo decorrido, tamanho acumulado, resolução e FPS).
  - **Pause / Resume:** pausa e retoma a gravação preservando a contagem exata de tempo.
  - **Trocar tela:** permite alternar a janela/aba compartilhada sem interromper a gravação em andamento.
- **Sincronização automática com o Backend:** assim que a gravação para, o vídeo fica disponível imediatamente para preview/download local (`.webm`) e é enviado em background para a API, exibindo badges de status (**Enviando...**, **Salvo na nuvem** ou **Erro no envio** com botão **Tentar novamente**).
- **Biblioteca de Vídeos Gravados (`/recordings`):** listagem paginada das gravações persistidas no backend, com atualização automática de status (`PENDING_UPLOAD`, `QUEUED`, `PROCESSING`, `READY`, `FAILED`), player de vídeo MP4 com thumbnail, download do MP4 e exclusão.

---

## Stack Tecnológica

- **Framework / Roteamento:** React 19 + React Router 8 (SSR + Prerender)
- **Linguagem:** TypeScript 7
- **Build Tool:** Vite 8
- **Estilização:** Tailwind CSS 4
- **Testes E2E (BDD):** Cypress 16 + Cucumber (`@badeball/cypress-cucumber-preprocessor`)
- **Padronização de Commits:** Husky + Commitlint (`@commitlint/config-conventional`)
- **Containerização:** Docker multi-stage (Node 24 Alpine) + Docker Compose

---

## Estrutura do Projeto

```text
app-recorder/
├── app/
│   ├── root.tsx                                 # Layout raiz, meta tags, links de fontes e redirecionamento HTTPS em produção
│   ├── routes.ts                                # Definição das rotas (/, /about, /recordings)
│   ├── app.css                                  # Estilos globais e importação do Tailwind CSS
│   ├── routes/
│   │   ├── _index.tsx                           # Rota principal (/) com o gravador
│   │   ├── recordings.tsx                       # Rota da biblioteca de vídeos gravados (/recordings)
│   │   └── about.tsx                            # Rota explicativa sobre o funcionamento do app (/about)
│   ├── welcome/
│   │   └── welcome.tsx                          # Wrapper da home com o RecordingProvider
│   ├── components/
│   │   ├── WelcomeContent.tsx                   # Cabeçalho, botões de navegação, painel de controles e preview PiP
│   │   ├── recording-controls/
│   │   │   └── index.tsx                        # Seletores (microfone, resolução, FPS, bitrate) e botões de ação
│   │   ├── recording-stats/
│   │   │   └── index.tsx                        # Cards de estatísticas em tempo real (Tempo, Tamanho, Resolução, FPS)
│   │   └── recordings/
│   │       └── index.tsx                        # Lista de gravações da sessão atual com status de upload e retry
│   ├── context/
│   │   └── recording/
│   │       ├── recording-context.tsx            # Estado global de gravação, canvas loop, Web Audio mix e upload automático
│   │       ├── types.ts                         # Tipagens do contexto de gravação e estados de sincronização
│   │       ├── use-recording.ts                 # Hook customizado useRecording()
│   │       └── index.tsx                        # Barrel export do contexto
│   └── lib/
│       └── api/
│           ├── types.ts                         # Tipos espelhados dos DTOs da API (Recording, PageResponse, etc.)
│           ├── client.ts                        # Cliente HTTP (createRecording, uploadToPresignedUrl, complete, get, list, delete)
│           └── index.ts                         # Barrel export do cliente da API
├── cypress/
│   ├── e2e/
│   │   ├── home_layout.feature                  # Cenário BDD da tela inicial
│   │   ├── home_layout.steps.ts                 # Steps Cypress da tela inicial
│   │   ├── about_page.feature                   # Cenário BDD da página "Como funciona"
│   │   └── about_page.steps.ts                  # Steps Cypress da página "Como funciona"
│   └── support/
│       └── e2e.ts                               # Configuração de suporte do Cypress
├── scripts/
│   └── run-cypress-e2e.sh                       # Script que sobe o servidor local e executa a suíte Cypress Headless
├── Dockerfile                                   # Build multi-stage para produção (porta 3000)
├── docker-compose.yml                           # Subida rápida do container na porta 3000
├── react-router.config.ts                       # Configuração de SSR, prerender e splitRouteModules
├── vite.config.ts                               # Configuração do Vite + Tailwind CSS
├── tsconfig.json                                # Configuração do TypeScript
└── package.json                                 # Dependências e scripts
```

---

## Rotas da Aplicação

| Rota | Página | Descrição |
|---|---|---|
| `/` | Gravador (Home) | Seleção de microfone/qualidade, preview ao vivo (tela + câmera PiP), gravação e envio automático ao backend |
| `/recordings` | Meus Vídeos Gravados | Biblioteca de vídeos salvos no backend com status em tempo real, player MP4, thumbnail, download e exclusão |
| `/about` | Como funciona | Explicação detalhada sobre a finalidade e o passo a passo de uso |

---

## Como Executar Localmente

### Opção 1: Via Docker Compose (Recomendado)

```bash
docker compose up -d --build
```

A aplicação ficará disponível em `http://localhost:3000`.

> Para utilizar o envio para a nuvem e a tela `/recordings`, certifique-se de que o container do [`api-recorder`](https://github.com/Aureo-Bueno/api-recorder) também esteja rodando na porta `8080` (e o LocalStack na porta `4566`).

### Opção 2: Ambiente de Desenvolvimento (Node / Yarn)

1. Instale as dependências:

```bash
yarn install
```

2. Copie o arquivo de variáveis de ambiente (opcional):

```bash
cp .env.example .env
```

3. Inicie o servidor de desenvolvimento:

```bash
yarn dev
```

### Build de Produção e Typecheck

```bash
# Validar tipagem e rotas do React Router
yarn typecheck

# Gerar build de produção (client + server SSR)
yarn build

# Servir a build gerada
yarn start
```

---

## Testes E2E (Cypress + Cucumber BDD)

O projeto possui testes E2E em formato Gherkin (`.feature`) em `cypress/e2e/`:

```bash
# Executa typecheck + sobe servidor de teste automaticamente + roda Cypress headless
yarn test

# Ou apenas a suíte E2E automatizada
yarn test:e2e

# Abrir interface interativa do Cypress
yarn cy:open
```
