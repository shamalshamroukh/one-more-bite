import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors({origin:true}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  if (process.env.VERCEL !== "1") {
    next();
    return;
  }

  const requestUrl = new URL(req.url, "https://vercel.internal");
  const apiPath = requestUrl.searchParams.get("__vercel_api_path");
  if (apiPath !== null) {
    requestUrl.searchParams.delete("__vercel_api_path");
    req.url = `/api/${apiPath.replace(/^\/+/, "")}${requestUrl.search}`;
  }
  next();
});

app.use("/api", router);

export default app;
