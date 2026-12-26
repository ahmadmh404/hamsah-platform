import { serve } from "@hono/node-server";
import { assertServerEnv } from "./env";
import app from "./index";

assertServerEnv();

const port = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});

export default app;
