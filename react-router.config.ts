import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // Generate static HTML for key routes to improve first response.
  prerender: {
    paths: ["/", "/about"],
    unstable_concurrency: 2,
  },
  // Avoid extra runtime manifest fetches for tiny apps.
  routeDiscovery: {
    mode: "initial",
  },
  future: {
    // Improves route-level code splitting in newer React Router pipeline.
    v8_splitRouteModules: true,
  },
} satisfies Config;
