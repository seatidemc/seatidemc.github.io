#!/usr/bin/env node
/**
 * 通过 HTTP HEAD 请求下载地址，读取文件大小（Content-Length），
 * 生成 src/constant/data/downloads.json，供 /constant 页面在按钮上显示大小。
 *
 * 用法:
 *   npm run fetch-downloads
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_FILE = path.join(ROOT, "src/constant/config.json");
const OUT_FILE = path.join(ROOT, "src/constant/data/downloads.json");

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function headSize(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: "HEAD",
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const len = Number(res.headers.get("content-length"));
      if (!Number.isFinite(len) || len <= 0) {
        throw new Error("missing Content-Length");
      }
      const lastModified = res.headers.get("last-modified");
      return { size: len, lastModified };
    } catch (err) {
      if (attempt < 3) await sleep(1000 * attempt);
      else {
        console.warn(`  ! ${url}: ${err.message}`);
        return null;
      }
    }
  }
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_FILE, "utf8"));
  const targets = {
    mrpack: config.mrpackUrl,
    modpack: config.modpackUrl,
  };
  const out = {};
  for (const [key, url] of Object.entries(targets)) {
    const info = await headSize(url);
    out[key] = info;
    console.log(
      info
        ? `${key}: ${info.size} bytes (${(info.size / 1048576).toFixed(1)} MiB)`
        : `${key}: unavailable`,
    );
  }
  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(out, null, 2) + "\n");
  console.log(`-> ${path.relative(ROOT, OUT_FILE)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
