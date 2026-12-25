interface Env {
  API_ORIGIN: string;
}

export default {
  // Only /api/* reaches this Worker; wrangler.jsonc sends the rest to static assets.
  fetch(request: Request, env: Env): Promise<Response> {
    const { pathname, search } = new URL(request.url);
    const headers = new Headers(request.headers);
    // The backend answers 403 to a POST whose origin is missing from its CORS list.
    headers.delete("Origin");
    // The captcha rate limit is per IP and would otherwise count all visitors as one.
    const clientIp = request.headers.get("CF-Connecting-IP");
    if (clientIp) headers.set("X-Forwarded-For", clientIp);

    return fetch(`${env.API_ORIGIN}${pathname}${search}`, {
      method: request.method,
      headers,
      body: request.body,
      redirect: "manual",
    });
  },
};
