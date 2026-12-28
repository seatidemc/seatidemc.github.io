#!/usr/bin/env node
/**
 * 从模组 jar 中读取 fabric.mod.json，并通过 Modrinth API
 * 拉取模组信息与图标，生成 src/constant/data/mods.json 与 public/icons/*。
 *
 * 模组真源默认为远端服务器目录 mc@seatidepre:/home/mc/server/mods，
 * 通过 ssh + tar 流式拉取其中的 *.jar；也可以把 MODS_DIR 指向本地目录。
 *
 * 用法:
 *   npm run fetch-mods
 *   MODS_DIR=/path/to/mods npm run fetch-mods
 *   MODS_DIR=user@host:/path/to/mods npm run fetch-mods
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_MODS_SOURCE = "mc@seatidepre:/home/mc/server/mods";
const MODS_SOURCE = process.env.MODS_DIR ?? DEFAULT_MODS_SOURCE;
const DATA_FILE = path.join(ROOT, "src/constant/data/mods.json");
const ICONS_DIR = path.join(ROOT, "public/icons");
const API = "https://api.modrinth.com/v2";
const UA = "seatide-pre-website/0.1.0 (static server showcase page)";
const MCMOD_SEARCH = "https://search.mcmod.cn/s";
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function request(url, init = {}, { retries = 4, timeout = 30000 } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": UA, ...(init.headers ?? {}) },
        signal: AbortSignal.timeout(timeout),
      });
      if (res.status === 404) return { notFound: true };
      if (res.status === 429) {
        const wait = Number(res.headers.get("retry-after") ?? 5) * 1000;
        await sleep(wait);
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return { data: await res.json() };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(1500 * attempt);
    }
  }
  throw new Error(`Request failed: ${url} (${lastErr?.message ?? lastErr})`);
}

async function downloadBinary(url, dest) {
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await writeFile(dest, buf);
      return true;
    } catch (err) {
      lastErr = err;
      if (attempt < 4) await sleep(1500 * attempt);
    }
  }
  console.warn(`  ! icon download failed: ${url} (${lastErr?.message ?? lastErr})`);
  return false;
}

function normalize(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function safeName(s) {
  return String(s).replace(/[^a-zA-Z0-9_-]/g, "_");
}

function readJar(jarPath) {
  const buf = new Uint8Array(jarPath.bytes);
  let meta = null;
  try {
    const files = unzipSync(buf, {
      filter: (f) => f.name === "fabric.mod.json",
    });
    if (files["fabric.mod.json"]) {
      meta = JSON.parse(Buffer.from(files["fabric.mod.json"]).toString("utf8"));
    }
  } catch {
    return null;
  }
  if (!meta) return null;

  let iconBytes = null;
  let iconExt = "png";
  if (typeof meta.icon === "string" && meta.icon.endsWith(".png")) {
    try {
      const files = unzipSync(buf, { filter: (f) => f.name === meta.icon });
      if (files[meta.icon]) iconBytes = Buffer.from(files[meta.icon]);
    } catch {
      /* ignore missing icon */
    }
  }

  const authors = (meta.authors ?? []).map((a) =>
    typeof a === "string" ? a : a?.name,
  ).filter(Boolean);

  return {
    id: meta.id,
    name: meta.name ?? meta.id,
    version: meta.version ?? "",
    description: meta.description ?? "",
    authors,
    contact: meta.contact ?? {},
    license: meta.license ?? null,
    iconBytes,
    iconExt,
    sha1: createHash("sha1").update(jarPath.bytes).digest("hex"),
    jar: path.basename(jarPath.file),
  };
}

function modrinthSlugFromContact(contact) {
  for (const value of Object.values(contact)) {
    if (typeof value !== "string") continue;
    const m = value.match(/modrinth\.com\/mod\/([^/?#]+)/i);
    if (m) return m[1];
  }
  return null;
}

function projectToInfo(p) {
  return {
    slug: p.slug,
    projectId: p.id,
    url: `https://modrinth.com/mod/${p.slug}`,
    title: p.title,
    description: p.description,
    downloads: p.downloads,
    followers: p.followers,
    categories: p.categories ?? [],
    license: p.license?.id ?? null,
    sourceUrl: p.source_url ?? null,
    issuesUrl: p.issues_url ?? null,
    iconUrl: p.icon_url ?? null,
  };
}

// ---- mcmod.cn 中文译名 ----

function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function stripTags(s) {
  return decodeEntities(s.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function normalizeName(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function hasCJK(s) {
  return /[㐀-鿿]/.test(s);
}

const mcmodCache = new Map();

async function mcmodSearch(query) {
  if (mcmodCache.has(query)) return mcmodCache.get(query);
  const url = `${MCMOD_SEARCH}?${new URLSearchParams({
    key: query,
    site: "0",
    filter: "0",
    mold: "0",
  })}`;
  const results = [];
  // mcmod 偶尔会返回空结果页，重试一次
  for (let attempt = 0; attempt < 2 && results.length === 0; attempt++) {
    if (attempt > 0) await sleep(1500);
    let html = "";
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": BROWSER_UA, "Accept-Language": "zh-CN,zh;q=0.9" },
        signal: AbortSignal.timeout(25000),
      });
      if (res.ok) html = await res.text();
    } catch {
      continue;
    }
    for (const block of html.split('<div class="result-item">').slice(1)) {
      const m = block.match(
        /<div class="head">[\s\S]*?<a\s+target="_blank"\s+href="(https:\/\/www\.mcmod\.cn\/class\/(\d+)\.html)">([\s\S]*?)<\/a>/,
      );
      if (!m) continue;
      results.push({
        url: `https://www.mcmod.cn/class/${m[2]}.html`,
        title: stripTags(m[3]),
      });
    }
  }
  mcmodCache.set(query, results);
  await sleep(600);
  return results;
}

/** 将 " [FD] 农夫乐事 (Farmer'sDelight)" 解析为 { zh: "农夫乐事", en: "Farmer'sDelight" } */
function parseMcmodTitle(title) {
  const cleaned = title.replace(/^\[[^\]]+\]\s*/, "").trim();
  const m = cleaned.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  if (!m) return { zh: cleaned, en: cleaned };
  return { zh: m[1].trim(), en: m[2].trim() };
}

function mcmodTitleMatches(title, aliases) {
  const { en } = parseMcmodTitle(title);
  const parts = [en, ...en.split("/").map((p) => p.trim())];
  return parts.some((p) => p && aliases.has(normalizeName(p)));
}

function mcmodQueries(names) {
  const out = [];
  for (const raw of names) {
    if (!raw) continue;
    const q = String(raw)
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/[^\p{L}\p{N}\s'\-:&.+!]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (q && !out.includes(q)) out.push(q);
  }
  return out;
}

async function lookupMcmod(mod) {
  const slug = mod.links.modrinth?.split("/").pop() ?? "";
  const aliases = new Set(
    [mod.jarName, mod.name, mod.name.replace(/\[[^\]]*\]/g, " "), mod.id, slug]
      .map(normalizeName)
      .filter(Boolean),
  );
  const queries = mcmodQueries([mod.jarName, mod.name, mod.id]);
  // 兜底：用最长的单词再搜一次（长标题搜索偶尔返回空）
  const token = String(mod.name)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 3)
    .sort((a, b) => b.length - a.length)[0];
  if (token) queries.push(token);

  for (const q of queries) {
    const results = await mcmodSearch(q);
    const hit = results.find((r) => mcmodTitleMatches(r.title, aliases));
    if (hit) {
      const { zh } = parseMcmodTitle(hit.title);
      return {
        nameZh: hasCJK(zh) ? zh : null,
        mcmodUrl: hit.url,
      };
    }
  }
  return { nameZh: null, mcmodUrl: null };
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

/** 解析 "user@host:/path" 或 "host:/path" 形式的远端目录；本地路径返回 null。 */
function parseRemoteSpec(spec) {
  const m = /^([^\s/:]+):(\/.+)$/.exec(spec);
  return m ? { target: m[1], dir: m[2] } : null;
}

function shellQuote(s) {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

/** 通过 ssh + tar 把远端目录下的 *.jar 拉到本地临时目录。 */
async function syncRemoteJars({ target, dir }) {
  console.log(`Syncing jars from remote: ${target}:${dir}`);
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "seatide-mods-"));
  try {
    await new Promise((resolve, reject) => {
      const remoteCmd = `cd ${shellQuote(dir)} && tar -cf - -- *.jar`;
      const ssh = spawn("ssh", [target, remoteCmd], {
        stdio: ["ignore", "pipe", "inherit"],
      });
      const tar = spawn("tar", ["-xf", "-", "-C", tmpDir], {
        stdio: ["pipe", "inherit", "inherit"],
      });

      let sshCode = null;
      let tarCode = null;
      let spawnError = null;
      const maybeDone = () => {
        if (spawnError) return reject(spawnError);
        if (sshCode === null || tarCode === null) return;
        if (sshCode !== 0) {
          return reject(new Error(`ssh exited with code ${sshCode} (${target})`));
        }
        if (tarCode !== 0) {
          return reject(new Error(`tar exited with code ${tarCode}`));
        }
        resolve();
      };

      ssh.on("error", (err) => {
        spawnError = err;
        maybeDone();
      });
      tar.on("error", (err) => {
        spawnError = err;
        maybeDone();
      });
      ssh.on("close", (code) => {
        sshCode = code ?? 1;
        maybeDone();
      });
      tar.on("close", (code) => {
        tarCode = code ?? 1;
        maybeDone();
      });
      ssh.stdout.pipe(tar.stdin);
      // ssh 提前退出时 tar 的 stdin 会关闭，这里忽略 EPIPE，以 ssh 的错误为准
      tar.stdin.on("error", () => {});
    });
    return tmpDir;
  } catch (err) {
    await rm(tmpDir, { recursive: true, force: true });
    throw err;
  }
}

async function buildMods(modsDir, sourceLabel) {
  console.log(`Reading jars from: ${sourceLabel}`);
  const entries = await readdir(modsDir);
  const jars = entries.filter((f) => f.endsWith(".jar")).sort();
  if (jars.length === 0) throw new Error(`No .jar files in ${sourceLabel}`);

  const parsed = [];
  for (const file of jars) {
    const bytes = await readFile(path.join(modsDir, file));
    const info = readJar({ file, bytes });
    if (!info) {
      console.warn(`  ! no fabric.mod.json in ${file}, skipped`);
      continue;
    }
    parsed.push(info);
  }
  console.log(`Parsed ${parsed.length} mods, looking up on Modrinth by SHA1...`);

  // 1. Exact version lookup by hash
  const hashResult = await request(`${API}/version_files`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      hashes: parsed.map((m) => m.sha1),
      algorithm: "sha1",
    }),
  });
  const versionsByHash = hashResult.data ?? {};
  console.log(
    `  ${Object.keys(versionsByHash).length}/${parsed.length} matched by hash`,
  );

  // 2. Fallback: Modrinth link in contact, then exact title search
  const projectIdByMod = new Map();
  for (const m of parsed) {
    const v = versionsByHash[m.sha1];
    if (v) projectIdByMod.set(m.id, v.project_id);
  }

  const unmatched = parsed.filter((m) => !projectIdByMod.has(m.id));
  await mapLimit(unmatched, 3, async (m) => {
    const slug = modrinthSlugFromContact(m.contact) ?? m.id;
    const direct = await request(`${API}/project/${encodeURIComponent(slug)}`).catch(
      () => ({ notFound: true }),
    );
    if (direct.data) {
      projectIdByMod.set(m.id, direct.data.id);
      return;
    }
    // Exact title search, restricted to mods that support 1.20.1 + Fabric
    const q = new URLSearchParams({
      query: m.name,
      limit: "10",
      facets: JSON.stringify([
        ["project_type:mod"],
        ["versions:1.20.1"],
        ["categories:fabric"],
      ]),
    });
    const res = await request(`${API}/search?${q}`).catch(() => ({}));
    const hits = res.data?.hits ?? [];
    const wanted = normalize(m.name);
    const hit = hits.find(
      (h) => normalize(h.title) === wanted || normalize(h.slug) === normalize(m.id),
    );
    if (hit) projectIdByMod.set(m.id, hit.project_id);
  });

  const projectIds = [...new Set(projectIdByMod.values())];
  console.log(`Fetching ${projectIds.length} Modrinth projects...`);

  // 3. Project details
  const projects = new Map();
  await mapLimit(projectIds, 4, async (pid) => {
    const res = await request(`${API}/project/${pid}`).catch((err) => {
      console.warn(`  ! project ${pid}: ${err.message}`);
      return {};
    });
    if (res.data) projects.set(pid, projectToInfo(res.data));
  });

  // 4. Icons + final data
  await rm(ICONS_DIR, { recursive: true, force: true });
  await mkdir(ICONS_DIR, { recursive: true });
  await mkdir(path.dirname(DATA_FILE), { recursive: true });

  const mods = await mapLimit(parsed, 4, async (m) => {
    const pid = projectIdByMod.get(m.id);
    const project = pid ? projects.get(pid) : null;
    let icon = null;

    if (project?.iconUrl) {
      const urlExt = path.extname(new URL(project.iconUrl).pathname).toLowerCase();
      const ext = [".png", ".webp", ".jpg", ".jpeg", ".gif"].includes(urlExt)
        ? urlExt
        : ".png";
      const filename = `${safeName(m.id)}${ext}`;
      const ok = await downloadBinary(project.iconUrl, path.join(ICONS_DIR, filename));
      if (ok) icon = `/icons/${filename}`;
    }
    if (!icon && m.iconBytes) {
      const filename = `${safeName(m.id)}.${m.iconExt}`;
      await writeFile(path.join(ICONS_DIR, filename), m.iconBytes);
      icon = `/icons/${filename}`;
    }

    const contact = m.contact ?? {};
    return {
      id: m.id,
      name: project?.title ?? m.name,
      jarName: m.name,
      nameZh: null,
      mcmodUrl: null,
      version: m.version,
      description: project?.description || m.description || "",
      authors: m.authors,
      license: project?.license ?? m.license ?? null,
      icon,
      jar: m.jar,
      links: {
        modrinth: project?.url ?? null,
        source:
          project?.sourceUrl ??
          contact.sources ??
          contact.source ??
          contact.repo ??
          null,
        issues: project?.issuesUrl ?? contact.issues ?? null,
      },
      downloads: project?.downloads ?? null,
      categories: project?.categories ?? [],
    };
  });

  // 5. 中文译名（MC百科）
  console.log(`Looking up Chinese names on mcmod.cn (${mods.length} mods)...`);
  let mcmodDone = 0;
  for (const mod of mods) {
    const { nameZh, mcmodUrl } = await lookupMcmod(mod);
    mod.nameZh = nameZh;
    mod.mcmodUrl = mcmodUrl;
    mcmodDone++;
    if (mcmodDone % 10 === 0) console.log(`  ${mcmodDone}/${mods.length}`);
  }
  const withZh = mods.filter((m) => m.nameZh).length;
  console.log(`  ${withZh}/${mods.length} have Chinese names`);

  mods.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

  const withModrinth = mods.filter((m) => m.links.modrinth).length;
  const withIcon = mods.filter((m) => m.icon).length;
  const out = {
    generatedAt: new Date().toISOString(),
    mods,
  };
  await writeFile(DATA_FILE, JSON.stringify(out, null, 2) + "\n");
  console.log(
    `Done: ${mods.length} mods (${withModrinth} on Modrinth, ${withIcon} icons) -> ${path.relative(ROOT, DATA_FILE)}`,
  );
}

async function main() {
  const remote = parseRemoteSpec(MODS_SOURCE);
  if (!remote) {
    await buildMods(MODS_SOURCE, MODS_SOURCE);
    return;
  }
  const tmpDir = await syncRemoteJars(remote);
  try {
    await buildMods(tmpDir, MODS_SOURCE);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
