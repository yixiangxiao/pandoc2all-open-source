import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The public ads.txt is deployment-specific data, not part of the reusable source.
// Keep existing deployments working even if their original bootstrap was hard-coded.
// Never pick an arbitrary account from multiple sellers, and respect explicit settings.
function existingPublicPublisher(): string | undefined {
  try {
    const ads = readFileSync(join(process.cwd(), "public", "ads.txt"), "utf8");
    const publishers = new Set<string>();
    for (const line of ads.split(/\r?\n/)) {
      const match = line.match(/^\s*google\.com\s*,\s*(pub-\d+)\s*,\s*DIRECT(?:\s*,|\s*$)/i);
      if (match) publishers.add(`ca-${match[1]}`);
    }
    if (publishers.size === 1) return [...publishers][0];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return undefined;
}

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || existingPublicPublisher();

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_ADSENSE_CLIENT: adsenseClient || "" },
  // 纯静态导出：可部署到 Vercel / Netlify / GitHub Pages / 任意静态托管
  output: "export",
  // 静态导出不支持 next/image 优化服务
  images: {
    unoptimized: true,
  },
  // trailingSlash 让每个路由输出 /path/index.html，兼容所有静态托管
  trailingSlash: true,
  // 关闭左下角开发指示器（仅 dev 可见，生产本就不出现）
  devIndicators: false,
  // 缓存策略：wasm 二进制不可变（58MB，首次下载后 Cached）
  // 注：output:export 下 headers() 仅在支持的平台（Vercel/Netlify）生效；
  // GitHub Pages 等平台需在部署侧配置。但加了总比没加好。
  async headers() {
    return [
      {
        source: "/pandoc.wasm",
        headers: [
          {
            key: "Cache-Control",
            value: "public, immutable, max-age=31536000",
          },
          { key: "Content-Type", value: "application/wasm" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        // PDF 引擎二进制（pdf-inspector Rust→WASM，~6MB，同样不可变）
        source: "/pdf-inspector.wasm",
        headers: [
          {
            key: "Cache-Control",
            value: "public, immutable, max-age=31536000",
          },
          { key: "Content-Type", value: "application/wasm" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;