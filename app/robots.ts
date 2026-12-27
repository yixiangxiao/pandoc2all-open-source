import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// output:export 下元数据路由必须显式静态化
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
      // AI 爬虫：允许抓取但设置 crawl-delay，平衡 AI 搜索曝光与服务器负载
      {
        userAgent: "GPTBot",
        allow: "/",
        crawlDelay: 10,
      },
      {
        userAgent: "ChatGPT-User",
        allow: "/",
        crawlDelay: 10,
      },
      {
        userAgent: "Google-Extended",
        allow: "/",
        crawlDelay: 10,
      },
      {
        userAgent: "CCBot",
        allow: "/",
        crawlDelay: 10,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
