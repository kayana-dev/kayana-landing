#!/usr/bin/env node
// Every locale in src/messages must have the same keys and no empty values.

import { readFileSync, readdirSync } from "node:fs";

const DIR = new URL("../src/messages/", import.meta.url);

const flatten = (value, path = "") =>
  typeof value === "object"
    ? Object.entries(value).flatMap(([key, child]) => flatten(child, path ? `${path}.${key}` : key))
    : [[path, value]];

const locales = readdirSync(DIR)
  .filter((file) => file.endsWith(".json"))
  .map((file) => [file, new Map(flatten(JSON.parse(readFileSync(new URL(file, DIR), "utf8"))))]);

const keys = new Set(locales.flatMap(([, messages]) => [...messages.keys()]));
const problems = locales.flatMap(([file, messages]) =>
  [...keys]
    .filter((key) => !String(messages.get(key) ?? "").trim())
    .map((key) => `${file}: ${key} is ${messages.has(key) ? "empty" : "missing"}`),
);

if (problems.length > 0) {
  console.error(`✗ ${problems.length} message problem(s):\n\n${problems.join("\n")}`);
  process.exit(1);
}

console.log(`✓ ${keys.size} messages present in ${locales.length} locales`);
