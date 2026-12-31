export async function onRequest(context) {
  const url = new URL(context.request.url);
  const target = new URL("https://s3c6-proxy.ops-64b.workers.dev" + url.pathname + url.search);
  const init = {
    method: context.request.method,
    headers: {
      "Content-Type": context.request.headers.get("content-type") || "application/json",
      "Accept": context.request.headers.get("accept") || "application/json",
      "Origin": url.origin,
      "Referer": context.request.headers.get("referer") || (url.origin + "/")
    }
  };
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    init.body = await context.request.text();
  }
  const resp = await fetch(target.toString(), init);
  const headers = new Headers(resp.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  return new Response(resp.body, { status: resp.status, headers });
}