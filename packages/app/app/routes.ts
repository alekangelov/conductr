import { index, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("/about", "routes/about.tsx"),
  route("/settings", "routes/settings.tsx"),
] satisfies RouteConfig;
