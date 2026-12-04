import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),
  route("about", "routes/about.tsx"),
  route("recordings", "routes/recordings.tsx"),
] satisfies RouteConfig;
