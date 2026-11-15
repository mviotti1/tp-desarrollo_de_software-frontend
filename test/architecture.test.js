import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src/", import.meta.url));
async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const lists = await Promise.all(
    entries.map((entry) =>
      entry.isDirectory()
        ? sourceFiles(join(directory, entry.name))
        : /\.[jt]sx?$/.test(entry.name)
          ? [join(directory, entry.name)]
          : [],
    ),
  );
  return lists.flat();
}

test("capas: shared independiente, HTTP encapsulado y servicios/adaptadores sin UI", async () => {
  const files = await sourceFiles(root);
  const violations = [];
  for (const file of files) {
    const name = relative(root, file).replaceAll("\\", "/");
    const source = await readFile(file, "utf8");
    const imports = [
      ...source.matchAll(
        /(?:\bfrom\s*|\bimport\s*|\bimport\s*\()(["'])([^"']+)\1/g,
      ),
    ].map((match) => match[2]);
    for (const specifier of imports) {
      const target = specifier.startsWith(".")
        ? relative(root, resolve(dirname(file), specifier)).replaceAll(
            "\\",
            "/",
          )
        : specifier;
      const check = (condition, message) => {
        if (condition) violations.push(`${name}: ${message} (${specifier})`);
      };
      check(
        name.startsWith("shared/") && /^(features|app)\//.test(target),
        "shared depende de aplicación/feature",
      );
      check(
        !name.includes("/services/") &&
          !name.startsWith("shared/api/") &&
          (target === "axios" || target === "shared/api/httpClient.js"),
        "transporte fuera de services/api",
      );
      check(
        name.includes("/services/") &&
          (/^(react|react-router-dom)$/.test(target) ||
            /\/(components|pages|hooks)\//.test(target)),
        "servicio depende de UI",
      );
      check(
        name.includes("/adapters/") &&
          (/^(react|axios|react-router-dom)$/.test(target) ||
            /\/(services|components|pages|hooks|api)\//.test(target)),
        "adapter depende de efectos/UI",
      );
    }
  }
  assert.deepEqual(violations, []);
});
