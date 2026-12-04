import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/recordings";
import {
  deleteRecording,
  getRecording,
  listRecordings,
  type Recording,
  type RecordingStatus,
} from "../lib/api";

export const meta: Route.MetaFunction = () => [
  { title: "Meus Vídeos Gravados — App Recorder" },
  {
    name: "description",
    content: "Assista, baixe e gerencie os vídeos gravados e processados.",
  },
];

const formatDuration = (ms: number | null): string => {
  if (ms === null || ms < 0) return "—";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      seconds,
    ).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const formatSize = (bytes: number): string => {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
};

const statusBadge = (status: RecordingStatus) => {
  switch (status) {
    case "READY":
      return {
        label: "Pronto (MP4)",
        className: "bg-emerald-100 text-emerald-800 border-emerald-200",
      };
    case "PROCESSING":
      return {
        label: "Processando vídeo...",
        className: "bg-amber-100 text-amber-800 border-amber-200",
      };
    case "QUEUED":
      return {
        label: "Na fila",
        className: "bg-blue-100 text-blue-800 border-blue-200",
      };
    case "PENDING_UPLOAD":
      return {
        label: "Enviando...",
        className: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "FAILED":
      return {
        label: "Falhou",
        className: "bg-red-100 text-red-800 border-red-200",
      };
  }
};

export default function RecordedVideosPage() {
  const [items, setItems] = useState<Recording[]>([]);
  const [page, setPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingIds, setDeletingIds] = useState<Record<string, boolean>>({});

  const loadRecordings = useCallback(
    async (targetPage: number, silent = false) => {
      if (!silent) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError(null);

      try {
        const summaryPage = await listRecordings(targetPage, 12);
        const detailed = await Promise.all(
          summaryPage.content.map((summary) => getRecording(summary.id)),
        );
        setItems(detailed);
        setTotalPages(summaryPage.totalPages);
        setTotalElements(summaryPage.totalElements);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os vídeos gravados.";
        setError(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadRecordings(page);
  }, [page, loadRecordings]);

  const hasActiveProcessing = items.some(
    (item) =>
      item.status === "PENDING_UPLOAD" ||
      item.status === "QUEUED" ||
      item.status === "PROCESSING",
  );

  useEffect(() => {
    if (!hasActiveProcessing) return;
    const interval = window.setInterval(() => {
      void loadRecordings(page, true);
    }, 3000);
    return () => {
      window.clearInterval(interval);
    };
  }, [hasActiveProcessing, page, loadRecordings]);

  const handleDelete = async (id: string) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await deleteRecording(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setTotalElements((prev) => Math.max(0, prev - 1));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao excluir gravação.";
      setError(message);
    } finally {
      setDeletingIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="rounded-3xl border border-blue-800/70 bg-blue-900/50 px-5 py-8 text-center shadow-lg shadow-black/20 backdrop-blur sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-200">
            Biblioteca
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-4xl">
            Meus Vídeos Gravados
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Vídeos enviados ao servidor, transcodificados em MP4 (H.264) com
            thumbnail gerada automaticamente.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
            >
              ← Voltar para gravador
            </Link>
            <button
              type="button"
              onClick={() => {
                void loadRecordings(page, true);
              }}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center rounded-full border border-blue-400/50 bg-blue-800/60 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700/70 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Atualizando..." : "Atualizar lista"}
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-2xl border border-red-400/50 bg-red-950/70 p-4 text-sm text-red-100">
            <p className="font-semibold">Erro ao comunicar com o servidor</p>
            <p className="mt-1 text-xs text-red-200">{error}</p>
          </div>
        )}

        <section className="rounded-3xl border border-blue-800/70 bg-blue-900/40 p-4 shadow-lg shadow-black/15 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold sm:text-xl">
              Gravações salvas ({totalElements})
            </h2>
            {hasActiveProcessing && (
              <span className="rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
                Atualizando status automaticamente...
              </span>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-300">
              Carregando vídeos gravados...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-blue-950/50 px-6 py-12 text-center">
              <p className="text-base font-semibold text-slate-200">
                Nenhum vídeo gravado ainda.
              </p>
              <p className="mt-2 text-sm text-slate-400">
                Volte para a tela inicial, inicie uma gravação e ela aparecerá
                aqui automaticamente assim que parar de gravar.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center justify-center rounded-full bg-blue-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-400"
              >
                Gravar primeiro vídeo
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {items.map((rec) => {
                const badge = statusBadge(rec.status);
                const isDeleting = Boolean(deletingIds[rec.id]);
                const downloadName = rec.originalFilename.replace(
                  /\.webm$/i,
                  ".mp4",
                );

                return (
                  <article
                    key={rec.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/20 bg-white/90 p-4 text-slate-900 shadow-sm"
                  >
                    <div>
                      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3
                            className="font-semibold text-slate-900 break-all"
                            title={rec.originalFilename}
                          >
                            {rec.originalFilename}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {new Date(rec.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-700">
                        <span>Duração: {formatDuration(rec.durationMs)}</span>
                        <span>Tamanho: {formatSize(rec.sizeBytes)}</span>
                        <span>
                          Res:{" "}
                          {rec.width && rec.height
                            ? `${rec.width}x${rec.height}`
                            : "—"}
                        </span>
                        <span>FPS: {rec.fps ?? "—"}</span>
                      </div>

                      {rec.status === "READY" && rec.videoUrl ? (
                        <video
                          src={rec.videoUrl}
                          poster={rec.thumbnailUrl ?? undefined}
                          controls
                          preload="metadata"
                          className="aspect-video w-full rounded-xl bg-black"
                        />
                      ) : rec.status === "FAILED" ? (
                        <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-red-950/90 p-4 text-center text-red-100">
                          <p className="text-sm font-semibold">
                            Falha no processamento do vídeo
                          </p>
                          {rec.errorMessage && (
                            <p className="mt-1 line-clamp-3 text-xs text-red-200">
                              {rec.errorMessage}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-slate-900 p-4 text-center text-slate-200">
                          <p className="text-sm font-semibold">
                            {rec.status === "PROCESSING"
                              ? "Convertendo para MP4 e gerando thumbnail..."
                              : "Aguardando processamento no worker..."}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            O player ficará disponível automaticamente assim que
                            concluir.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2">
                      <div className="flex flex-wrap gap-2">
                        {rec.status === "READY" && rec.videoUrl && (
                          <a
                            href={rec.videoUrl}
                            download={downloadName}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-blue-500"
                          >
                            Baixar MP4
                          </a>
                        )}
                        {rec.status === "READY" && rec.thumbnailUrl && (
                          <a
                            href={rec.thumbnailUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                          >
                            Ver Thumbnail
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          void handleDelete(rec.id);
                        }}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isDeleting ? "Excluindo..." : "Excluir"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 0 || loading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-white/20 bg-blue-950/60 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="text-xs font-semibold text-slate-200">
                Página {page + 1} de {totalPages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-white/20 bg-blue-950/60 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Próxima
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
