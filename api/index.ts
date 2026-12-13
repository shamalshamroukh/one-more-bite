import app from "../artifacts/api-server/src/app";

type AppRequest = Parameters<typeof app>[0];
type AppResponse = Parameters<typeof app>[1];

export default function handler(req: AppRequest, res: AppResponse) {
  const rewrittenUrl = new URL(req.url || "/", "https://vercel.internal");
  const apiPath = rewrittenUrl.searchParams.get("__vercel_api_path");

  if (apiPath !== null) {
    rewrittenUrl.searchParams.delete("__vercel_api_path");
    const path = apiPath.replace(/^\/+/, "");
    req.url = `/api/${path}${rewrittenUrl.search}`;
  }

  return app(req, res);
}
