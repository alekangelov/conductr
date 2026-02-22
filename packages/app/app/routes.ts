import { index, type RouteConfig, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("/about", "routes/about.tsx"),
  route("/settings", "routes/settings.tsx"),
  route("/crews", "routes/crews/index.tsx"),
  route("/crews/:id", "routes/crews/$id.tsx"),
] satisfies RouteConfig;
