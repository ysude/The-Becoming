import { expect, it } from "vitest";
import { runInNewContext } from "node:vm";
// The generated worker is shared with the production build.
// @ts-expect-error JavaScript build module intentionally has no declaration file.
import { workerSource } from "../scripts/service-worker.mjs";
function offlineWorker(cached?: Response) {
  let handler: (event: unknown) => void = () => {};
  runInNewContext(workerSource("becoming-shell-test", ["/index.html"]), {
    URL,
    Response,
    self: {
      location: { origin: "https://example.test" },
      addEventListener: (type: string, callback: typeof handler) => {
        if (type === "fetch") handler = callback;
      },
    },
    caches: { match: async () => cached },
    fetch: async () => {
      throw new Error("offline");
    },
  });
  return new Promise<Response>((resolve) =>
    handler({
      request: {
        url: "https://example.test/",
        method: "GET",
        mode: "navigate",
        redirect: "manual",
      },
      respondWith: resolve,
    }),
  );
}
it("serves cached Cloudflare redirect content as a fresh offline navigation response", async () => {
  const cached = new Response("<html>offline shell</html>", {
    headers: { "Content-Type": "text/html" },
  });
  Object.defineProperty(cached, "redirected", { value: true });
  const response = await offlineWorker(cached);
  expect(response.redirected).toBe(false);
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("text/html");
  expect(await response.text()).toContain("offline shell");
});
it("returns a network error when no offline shell has been cached", async () => {
  expect((await offlineWorker()).type).toBe("error");
});
