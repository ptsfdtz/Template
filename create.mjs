import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
export const templates = new Map([
  ["react", ["React + Vite", ["package.json", "src/main.tsx"]]],
  ["vue", ["Vue + Vite", ["package.json", "src/main.ts"]]],
  ["nextjs", ["Next.js", ["package.json", "next.config.ts"]]],
  ["tauri/shadcn-ui", ["Tauri + shadcn/ui", ["package.json", "src-tauri/Cargo.toml"]]],
  ["wails", ["Wails", ["frontend/package.json", "go.mod", "wails.json"]]],
  ["monorepo", ["Vite + Go", ["client/package.json", "server/go.mod"]]],
]);

function git(args, env = {}) {
  return execFileSync("git", ["-C", root, ...args], {
    encoding: "utf8", env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

export function inspect(name) {
  if (!templates.has(name)) throw new Error("未知模板，请运行 node create.mjs --list");
  const [label, required] = templates.get(name);
  const refs = ["refs/remotes/origin/" + name, "refs/heads/" + name];
  const oid = refs.map((ref) => {
    try { return git(["rev-parse", "--verify", ref + "^{commit}"]); }
    catch { return ""; }
  }).find(Boolean);
  if (!oid) throw new Error("没有模板分支。请运行 git fetch origin refs/heads/" + name + ":refs/remotes/origin/" + name);
  const files = new Set(git(["ls-tree", "-r", "--name-only", oid]).split("\n"));
  const missing = required.filter((f) => !files.has(f));
  if (missing.length) throw new Error(label + " 缺少文件 " + missing.join(", "));
  return { oid, label, count: files.size };
}

export function create(name, target) {
  const { oid, label } = inspect(name);
  if (!target?.trim()) throw new Error("请指定一个新的目标目录。");
  const destination = resolve(target);
  if (existsSync(destination)) throw new Error("目录已存在，不会覆盖 " + basename(destination));
  // Keep the source branch, index, ignored files and uncommitted edits untouched.
  const stage = mkdtempSync(join(tmpdir(), "template-index-"));
  const env = { GIT_INDEX_FILE: join(stage, "index") };
  try {
    git(["-c", "core.sparseCheckout=false", "read-tree", oid], env);
    mkdirSync(destination);
    git(["-c", "core.sparseCheckout=false", "checkout-index", "--all",
      "--prefix=" + destination.replaceAll("\\", "/") + "/"], env);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return { oid, label, destination };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , name, target] = process.argv;
  try {
    if (!name || name === "--list") {
      for (const [branch, [label]] of templates) console.log(branch.padEnd(20) + label);
      console.log("\nnode create.mjs <模板名> <新目录>");
    } else if (name === "--check") {
      for (const branch of templates.keys()) {
        const { oid, count } = inspect(branch);
        console.log(branch, oid.slice(0, 8), count, "files");
      }
    } else {
      const { oid, label, destination } = create(name, target);
      console.log(label, oid.slice(0, 8), "→", destination);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
