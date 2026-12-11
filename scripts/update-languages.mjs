#!/usr/bin/env node
// Writes the >1% language breakdown (ordered most to least used) for each public non-fork
// repository on a GitHub profile to a JSON file that the portfolio reads.
// Usage: node scripts/update-languages.mjs [output-path]   (default: data/languages.json)
// Uses GH_TOKEN / GITHUB_TOKEN with GitHub GraphQL (1 request per 100 repos).
import fs from "node:fs";
import path from "node:path";

const login = process.env.PINNED_LOGIN || "wyn-cmd";
const out = process.argv[2] || "data/languages.json";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const MIN_PCT = 2;

let blacklist = new Set();
try {
  const bl = JSON.parse(fs.readFileSync("data/blacklist.json", "utf8"));
  if (Array.isArray(bl.blacklist)) {
    blacklist = new Set(bl.blacklist.map((s) => String(s).toLowerCase()));
  }
} catch {}

if (!token) {
  console.error("GH_TOKEN or GITHUB_TOKEN is required to query GitHub GraphQL.");
  process.exit(1);
}

const query = `query($login: String!, $cursor: String) {
  user(login: $login) {
    repositories(first: 100, after: $cursor, privacy: PUBLIC, ownerAffiliations: OWNER, isFork: false) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          totalSize
          edges { size node { name } }
        }
      }
    }
  }
}`;

const result = {};
let cursor = null;

for (;;) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "portfolio-update-languages",
    },
    body: JSON.stringify({ query, variables: { login, cursor } }),
  });
  if (!res.ok) {
    console.error(`GitHub GraphQL error: ${res.status} ${res.statusText}`);
    process.exit(1);
  }
  const json = await res.json();
  if (json.errors) {
    console.error("GitHub GraphQL errors:", JSON.stringify(json.errors));
    process.exit(1);
  }
  const repos = json.data?.user?.repositories;
  if (!repos) break;

  for (const repo of repos.nodes || []) {
    if (!repo || !repo.name || blacklist.has(repo.name.toLowerCase())) continue;
    const total = repo.languages?.totalSize || 0;
    if (!total) continue;
    const langs = (repo.languages.edges || [])
      .filter((e) => e && e.node && e.node.name && e.node.name.toLowerCase() !== "other" && (e.size * 100) / total > MIN_PCT)
      .map((e) => e.node.name);
    if (langs.length > 0) {
      result[repo.name] = langs;
    }
  }

  if (!repos.pageInfo?.hasNextPage) break;
  cursor = repos.pageInfo.endCursor;
}

const keys = Object.keys(result).sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
if (keys.length === 0) {
  console.error("No repository languages returned; leaving the file unchanged.");
  process.exit(0);
}

const sorted = {};
for (const k of keys) sorted[k] = result[k];

const next = JSON.stringify({ minPercent: MIN_PCT, repos: sorted }, null, 2) + "\n";
if (fs.existsSync(out) && fs.readFileSync(out, "utf8") === next) {
  console.log(`unchanged: ${keys.length} repos`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, next);
console.log(`updated: ${keys.length} repos`);
