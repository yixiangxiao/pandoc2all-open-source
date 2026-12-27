/** 渲染 JSON-LD 结构化数据（服务端组件用） */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify 输出不含用户输入（全部来自本地字典），无 XSS 注入面；
      // 仍然替换 </ 防止字典文案意外闭合 script 标签
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
