import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const generatedDirectory = path.resolve(
  scriptDirectory,
  "../api-zod/src/generated",
);

async function visit(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(entryPath);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".ts")) continue;

    const source = await readFile(entryPath, "utf8");
    const updated = await addRuntimeExtensions(source, path.dirname(entryPath));
    if (updated !== source) await writeFile(entryPath, updated);
  }
}

async function addRuntimeExtensions(source, containingDirectory) {
  const specifierPattern = /(\bfrom\s+)(["'])(\.{1,2}\/[^"']+)\2/g;
  const replacements = [];

  for (const match of source.matchAll(specifierPattern)) {
    const specifier = match[3];
    if (path.extname(specifier)) continue;

    const sourcePath = path.resolve(containingDirectory, specifier);
    const candidates = [
      `${sourcePath}.ts`,
      path.join(sourcePath, "index.ts"),
    ];
    let resolvedPath;
    for (const candidate of candidates) {
      try {
        if ((await stat(candidate)).isFile()) {
          resolvedPath = candidate;
          break;
        }
      } catch {
        // Continue checking the remaining source-file candidates.
      }
    }
    if (!resolvedPath) continue;

    const suffix = resolvedPath === candidates[0] ? ".js" : "/index.js";
    replacements.push({
      start: match.index + match[1].length + 1,
      end: match.index + match[1].length + 1 + specifier.length,
      value: `${specifier}${suffix}`,
    });
  }

  let updated = source;
  for (const replacement of replacements.reverse()) {
    updated =
      updated.slice(0, replacement.start) +
      replacement.value +
      updated.slice(replacement.end);
  }
  return updated;
}

await visit(generatedDirectory);
