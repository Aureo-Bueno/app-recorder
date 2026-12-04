import { isIP } from "node:net";
import {
  isRouteErrorResponse,
  Links,
  Link,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [];

export function loader({ request }: Route.LoaderArgs) {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }

  const url = new URL(request.url);
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);
  if (localHosts.has(hostname) || hostname.endsWith(".localhost") || isIP(hostname)) {
    return null;
  }

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const protocol = forwardedProto ?? url.protocol.replace(":", "");

  if (protocol === "http") {
    url.protocol = "https:";
    return redirect(url.toString(), 301);
  }

  return null;
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const isRouteError = isRouteErrorResponse(error);
  const status = isRouteError ? error.status : 500;
  const isNotFound = status === 404;

  let message = isNotFound ? "Page not found" : "Something went wrong";
  let details = isNotFound
    ? "The page you are looking for doesn’t exist or was moved."
    : "We couldn’t load this page. Please try again.";
  let stack: string | undefined;

  if (isRouteError) {
    if (!isNotFound) {
      details = error.statusText || details;
    }
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="motion-safe:animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-500 shadow-sm backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-400">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400/80 dark:bg-emerald-300/80" />
          Error {status}
        </div>
        <h1 className="motion-safe:animate-fade-in-up-delay mt-6 text-5xl font-black tracking-tight sm:text-6xl">
          {message}
        </h1>
        <p className="motion-safe:animate-fade-in-up-delay-2 mt-4 max-w-xl text-base text-slate-600 sm:text-lg dark:text-slate-300">
          {details}
        </p>
        <div className="motion-safe:animate-fade-in-up-delay-2 mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            Back to home
          </Link>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center justify-center rounded-full border border-slate-300/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white/70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/70"
          >
            Try again
          </button>
        </div>
        {stack && (
          <details className="motion-safe:animate-fade-in-up-delay-2 mt-10 w-full max-w-2xl rounded-2xl border border-slate-200/80 bg-white/70 p-5 text-left text-sm text-slate-600 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-300">
            <summary className="cursor-pointer select-none text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              Debug details
            </summary>
            <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-xl bg-slate-950/95 p-4 text-xs text-slate-100">
              <code>{stack}</code>
            </pre>
          </details>
        )}
      </div>
    </main>
  );
}
