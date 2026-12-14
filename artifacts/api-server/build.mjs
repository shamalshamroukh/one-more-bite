import { builtinModules, createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as esbuild } from "esbuild";
import esbuildPluginPino from "esbuild-plugin-pino";
import { rm } from "node:fs/promises";

// Plugins (e.g. 'esbuild-plugin-pino') may use `require` to resolve dependencies
globalThis.require = createRequire(import.meta.url);

const artifactDir = path.dirname(fileURLToPath(import.meta.url));
const isVercelBuild = process.argv.includes("--vercel");
const workspaceDir = path.resolve(artifactDir, "../..");
const nodeBuiltins = new Set(
  builtinModules.flatMap((name) => [name, `node:${name}`]),
);
// pg-native accelerates an opt-in pg client; supports-color only decorates debug output.
const optionalRuntimePackages = new Set(["pg-native", "supports-color"]);

async function buildAll() {
  const outputDir = isVercelBuild
    ? path.resolve(artifactDir, "dist/vercel")
    : path.resolve(artifactDir, "dist");
  const entryPoint = path.resolve(
    artifactDir,
    isVercelBuild ? "src/serverless.ts" : "src/index.ts",
  );
  await rm(outputDir, { recursive: true, force: true });

  const result = await esbuild({
    entryPoints: [entryPoint],
    platform: "node",
    bundle: true,
    format: "esm",
    outdir: outputDir,
    outExtension: { ".js": ".mjs" },
    metafile: isVercelBuild,
    ...(isVercelBuild
      ? { define: { "process.env.NODE_ENV": '"production"' } }
      : {}),
    logLevel: "info",
    // Some packages may not be bundleable, so we externalize them, we can add more here as needed.
    // Some of the packages below may not be imported or installed, but we're adding them in case they are in the future.
    // Examples of unbundleable packages:
    // - uses native modules and loads them dynamically (e.g. sharp)
    // - use path traversal to read files (e.g. @google-cloud/secret-manager loads sibling .proto files)
    external: [
      "*.node",
      "sharp",
      "better-sqlite3",
      "sqlite3",
      "canvas",
      "bcrypt",
      "argon2",
      "fsevents",
      "re2",
      "farmhash",
      "xxhash-addon",
      "bufferutil",
      "utf-8-validate",
      "ssh2",
      "cpu-features",
      "dtrace-provider",
      "isolated-vm",
      "lightningcss",
      "pg-native",
      "oracledb",
      "mongodb-client-encryption",
      "nodemailer",
      "handlebars",
      "knex",
      "typeorm",
      "protobufjs",
      "onnxruntime-node",
      "@tensorflow/*",
      "@prisma/client",
      "@mikro-orm/*",
      "@grpc/*",
      "@swc/*",
      "@aws-sdk/*",
      "@azure/*",
      "@opentelemetry/*",
      "@google-cloud/*",
      "@google/*",
      "googleapis",
      "firebase-admin",
      "@parcel/watcher",
      "@sentry/profiling-node",
      "@tree-sitter/*",
      "aws-sdk",
      "classic-level",
      "dd-trace",
      "ffi-napi",
      "grpc",
      "hiredis",
      "kerberos",
      "leveldown",
      "miniflare",
      "mysql2",
      "newrelic",
      "odbc",
      "piscina",
      "realm",
      "ref-napi",
      "rocksdb",
      "sass-embedded",
      "sequelize",
      "serialport",
      "snappy",
      "tinypool",
      "usb",
      "workerd",
      "wrangler",
      "zeromq",
      "zeromq-prebuilt",
      "playwright",
      "puppeteer",
      "puppeteer-core",
      "electron",
    ],
    sourcemap: isVercelBuild ? false : "linked",
    plugins: [
      // pino relies on workers to handle logging, instead of externalizing it we use a plugin to handle it
      esbuildPluginPino({
        transports: isVercelBuild ? [] : ["pino-pretty"],
      }),
    ],
    // Make sure packages that are cjs only (e.g. express) but are bundled continue to work in our esm output file
    banner: {
      js: `import { createRequire as __bannerCrReq } from 'node:module';
import __bannerPath from 'node:path';
import __bannerUrl from 'node:url';

globalThis.require = __bannerCrReq(import.meta.url);
globalThis.__filename = __bannerUrl.fileURLToPath(import.meta.url);
globalThis.__dirname = __bannerPath.dirname(globalThis.__filename);
    `,
    },
  });

  if (isVercelBuild) {
    const serverlessOutput = Object.entries(result.metafile.outputs).find(
      ([outputPath, output]) =>
        path.resolve(outputPath).startsWith(outputDir) &&
        output.entryPoint !== undefined &&
        path.resolve(output.entryPoint) === entryPoint,
    );
    if (!serverlessOutput) {
      throw new Error("The Vercel serverless entrypoint was not emitted.");
    }

    const externalPackages = [
      ...new Set(
        Object.values(result.metafile.outputs).flatMap((output) =>
          output.imports
            .filter(
              (item) =>
                item.external &&
                !nodeBuiltins.has(item.path) &&
                !optionalRuntimePackages.has(item.path),
            )
            .map((item) => item.path),
        ),
      ),
    ];
    if (externalPackages.length > 0) {
      throw new Error(
        `Vercel bundle has external runtime packages: ${externalPackages.join(", ")}`,
      );
    }

    const optionalImports = [
      ...new Set(
        Object.values(result.metafile.outputs).flatMap((output) =>
          output.imports
            .filter(
              (item) =>
                item.external && optionalRuntimePackages.has(item.path),
            )
            .map((item) => item.path),
        ),
      ),
    ];
    console.log(
      `Vercel serverless bundle generated at ${path.relative(workspaceDir, serverlessOutput[0])}; required npm imports are bundled.` +
        (optionalImports.length
          ? ` Optional guarded imports remain external: ${optionalImports.join(", ")}.`
          : ""),
    );
  }
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
