#!/usr/bin/env node
/**
 * IndexNow 批量推送脚本
 *
 * 用法：
 *   node scripts/submit-indexnow.mjs            # 从线上 sitemap.xml 拉取 URL 推送
 *   node scripts/submit-indexnow.mjs --local    # 从本地 out/sitemap.xml 读取
 *   node scripts/submit-indexnow.mjs --dry-run  # 只打印不实际提交
 *
 * 端点说明（任选一个，所有参与 IndexNow 协议的搜索引擎都会收到通知）：
 *   - https://api.indexnow.org/indexnow  官方统一入口（默认）
 *   - https://www.bing.com/indexnow     Bing 专属
 *   - https://yandex.com/indexnow       Yandex 专属
 *
 * 提交成功返回 HTTP 200，Key 文件无法访问返回 422。
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ===== 配置区 =====
// Private local configuration is optional; externally supplied environment variables take precedence.
if (typeof process.loadEnvFile === "function") {
  try { process.loadEnvFile(".env.local"); } catch (error) { if (error?.code !== "ENOENT") throw error; }
}
const INDEXNOW_KEY = process.env.INDEXNOW_KEY?.trim() ?? "";
if (!/^[A-Za-z0-9-]{8,128}$/.test(INDEXNOW_KEY)) throw new Error("Set INDEXNOW_KEY in your private deployment environment before using IndexNow.");
const SITE_HOST =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "") ??
  "wordtomarkdown.com";
const KEY_LOCATION = `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`;
const ENDPOINT = process.env.INDEXNOW_ENDPOINT ?? "https://api.indexnow.org/indexnow";
const SITEMAP_URL = `https://${SITE_HOST}/sitemap.xml`;
const LOCAL_SITEMAP = resolve(ROOT, "out/sitemap.xml");
const BATCH_SIZE = 10000; // IndexNow 单次最多 10000 条
// ==================

const args = new Set(process.argv.slice(2));
const useLocal = args.has("--local");
const dryRun = args.has("--dry-run");

/**
 * 解析 sitemap.xml，返回所有 <loc> URL 列表
 */
function parseSitemap(xml) {
  const urls = [];
  // 用简单正则解析，避免依赖外部 XML 库
  const re = /<loc>([^<]+)<\/loc>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    urls.push(m[1].trim());
  }
  return urls;
}

async function fetchSitemapUrls() {
  if (useLocal) {
    if (!existsSync(LOCAL_SITEMAP)) {
      throw new Error(`本地 sitemap 不存在：${LOCAL_SITEMAP}\n请先 npm run build 生成 out/sitemap.xml`);
    }
    console.log(`[1/3] 读取本地 sitemap: ${LOCAL_SITEMAP}`);
    return readFileSync(LOCAL_SITEMAP, "utf-8");
  }
  console.log(`[1/3] 拉取线上 sitemap: ${SITEMAP_URL}`);
  const resp = await fetch(SITEMAP_URL, { redirect: "follow" });
  if (!resp.ok) {
    throw new Error(`拉取 sitemap 失败：HTTP ${resp.status} ${resp.statusText}`);
  }
  return resp.text();
}

async function submitBatch(urls) {
  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  if (dryRun) {
    console.log("\n[3/3] dry-run 模式，不实际提交");
    console.log("Payload:");
    console.log(JSON.stringify(payload, null, 2));
    return { status: 200, ok: true, dryRun: true };
  }

  console.log(`\n[3/3] POST ${ENDPOINT}`);
  console.log(`       提交 ${urls.length} 条 URL`);
  console.log(`       Key Location: ${KEY_LOCATION}`);

  const resp = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  const result = {
    status: resp.status,
    statusText: resp.statusText,
    ok: resp.ok,
  };

  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    result.body = body;
    result.advice = diagnoseError(resp.status);
  }

  return result;
}

function diagnoseError(status) {
  switch (status) {
    case 400:
      return "请求格式错误，检查 JSON 结构";
    case 403:
      return "Key 无效或与提交的 host 不匹配";
    case 422:
      return `Key 文件访问不到，请确认 https://${SITE_HOST}/${INDEXNOW_KEY}.txt 可公开访问且内容为 Key 本身`;
    case 429:
      return "请求过于频繁被限流，稍后再试";
    default:
      return "未知错误，参考 IndexNow 官方文档";
  }
}

async function main() {
  console.log("========================================");
  console.log(" IndexNow 批量推送");
  console.log("========================================");
  console.log(`Host:       ${SITE_HOST}`);
  console.log("IndexNow key: configured");
  console.log(`Endpoint:   ${ENDPOINT}`);
  console.log(`Mode:       ${useLocal ? "local sitemap" : "remote sitemap"}${dryRun ? " + dry-run" : ""}`);
  console.log("");

  // 1. 获取 sitemap
  const xml = await fetchSitemapUrls();
  const urls = parseSitemap(xml);
  console.log(`[2/3] 解析到 ${urls.length} 个 URL`);

  if (urls.length === 0) {
    throw new Error("sitemap 中未找到任何 URL");
  }

  // 2. 分批提交
  const batches = [];
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    batches.push(urls.slice(i, i + BATCH_SIZE));
  }

  const results = [];
  for (let i = 0; i < batches.length; i++) {
    if (batches.length > 1) {
      console.log(`\n--- 批次 ${i + 1}/${batches.length} ---`);
    }
    const result = await submitBatch(batches[i]);
    results.push(result);
  }

  // 3. 汇总
  console.log("\n========================================");
  console.log(" 提交结果");
  console.log("========================================");
  for (const r of results) {
    if (r.ok) {
      console.log(`✓ HTTP ${r.status}${r.dryRun ? " (dry-run)" : ""} — 提交成功`);
    } else {
      console.log(`✗ HTTP ${r.status} ${r.statusText}`);
      if (r.body) console.log(`  Body: ${r.body}`);
      if (r.advice) console.log(`  建议: ${r.advice}`);
    }
  }

  if (results.every((r) => r.ok)) {
    console.log(`\n✓ 全部成功，共推送 ${urls.length} 条 URL`);
    console.log(`  Bing/Yandex 等搜索引擎将很快开始爬取`);
    process.exit(0);
  } else {
    console.log(`\n✗ 存在失败项，请按建议修复后重试`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("\n✗ 执行失败：", err.message);
  process.exit(1);
});
