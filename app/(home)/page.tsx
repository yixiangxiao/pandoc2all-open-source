import { redirect } from "next/navigation";

/**
 * 根路径 `/`：重定向到默认语言 `/en/`。
 * 静态导出（output: export）下，next.config 的 redirects 不会生成静态 HTML 跳转，
 * 因此这里用 server component 的 redirect() —— 构建时 Next 会为 `/` 生成
 * 指向 /en/ 的重定向 HTML/JSON。
 */
export default function Home() {
  redirect("/en/");
}
