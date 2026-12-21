// Worker personalizado para añadir un cron diario al handler de OpenNext.
// El archivo `.open-next/worker.js` se genera al ejecutar el build de Cloudflare.
import { default as handler } from "./.open-next/worker.js";

const worker = {
  fetch: handler.fetch,

  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(
      Promise.resolve(
        handler.fetch(new Request("https://atls.internal/api/health"), env, ctx),
      ).then(() => undefined),
    );
  },
};

export default worker;
