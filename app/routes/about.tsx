import { Link } from "react-router";
import type { Route } from "./+types/about";

export const meta: Route.MetaFunction = () => [
  { title: "Sobre o App Recorder" },
  { name: "description", content: "Como funciona e qual a finalidade." },
];

export default function Sobre() {
  return (
    <main className="min-h-screen bg-blue-950 px-6 py-16 text-slate-100">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
            Sobre
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Como funciona o App Recorder
          </h1>
          <p className="mt-4 text-base text-slate-300 sm:text-lg">
            Esta página explica a finalidade do app e o fluxo básico de uso para
            gravar tela + câmera, configurar qualidade e baixar o resultado.
          </p>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
          <h2 className="text-lg font-semibold">Finalidade</h2>
          <p className="mt-3 text-sm text-slate-600">
            O App Recorder foi pensado para capturar sua tela e câmera ao mesmo
            tempo, criando um vídeo único para aulas, demonstrações de produto,
            tutoriais ou reviews rápidos.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
          <h2 className="text-lg font-semibold">Fluxo de uso</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-600">
            <li>
              Escolha microfone, resolução, FPS e bitrate no painel de
              configurações.
            </li>
            <li>
              Clique em “Preview” para abrir a câmera e a tela compartilhada
              antes de gravar.
            </li>
            <li>
              Confira o preview: a tela fica como vídeo principal e a câmera em
              um “picture-in-picture” (arraste para reposicionar).
            </li>
            <li>
              Inicie a gravação e acompanhe estatísticas (tempo, tamanho,
              resolução e FPS) em tempo real.
            </li>
            <li>
              Durante a gravação você pode usar “Pausar”, “Retomar” e “Trocar
              tela”.
            </li>
            <li>
              O vídeo aparece na lista de gravações com prévia e botão de
              download (formato WebM).
            </li>
          </ol>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
          <h2 className="text-lg font-semibold">Novas funcionalidades</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>
              Seleção de microfone por dropdown, com atualização automática
              quando dispositivos mudam.
            </li>
            <li>
              Configuração de qualidade antes de gravar: 720p/1080p, 30/60 FPS
              e bitrate (2.5, 5 e 8 Mbps).
            </li>
            <li>
              Botão “Preview” dedicado para validar enquadramento e áudio antes
              de iniciar.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
          <h2 className="text-lg font-semibold">Observações rápidas</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600">
            <li>
              As gravações ficam em memória enquanto a página está aberta. Ao
              recarregar, elas são perdidas.
            </li>
            <li>
              Você sempre pode baixar o arquivo gerado direto na lista de
              gravações.
            </li>
            <li>
              A disponibilidade de resolução, FPS e microfones depende do
              navegador e do sistema operacional.
            </li>
          </ul>
        </section>

        <div className="flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </main>
  );
}
