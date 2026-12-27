<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 项目维护规则：主仓与公开对应源码仓

后续所有任务须遵守 README-SOURCE.md 中「Maintainer rule: keep the two repositories matched / 双仓一致维护规则」。每轮共享运行功能、六语言、依赖/许可、运行资产和合成测试按审阅差分同步两仓、独立验收；主站私有运营资料、密钥、站点具体广告/验证配置不得复制。提交推送及发布前先查远端、保护用户改动，明确授权后先公开对应源码新标签并核验，再部署主站；每轮报告两仓状态。
