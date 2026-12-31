# ShadowAzrael Blog

线上地址：https://shadowazrael.github.io

技术栈：Astro 5 · TypeScript · 原生 CSS Liquid Glass · GitHub Pages

## 本地开发

```bash
pnpm install
pnpm dev
pnpm build
```

## Obsidian 写作

1. 将本仓库目录作为 Obsidian Vault 打开（`.obsidian/` 已加入 `.gitignore`）。
2. 在 Obsidian 模板设置中将模板目录指向 `src/content/_templates`。
3. 长文使用 `article.md`，短文使用 `note.md`，文件保存至 `src/content/posts/`。
4. 推送至 `main` 分支后，GitHub Actions 自动构建并部署。

## 手机 / 网页发布（GitHub Issues）

1. 在仓库新建 Issue（仅限仓库所有者 `ShadowAzrael` 触发）。
2. 添加标签 `article`（长文）或 `note`（短文），其余标签自动同步为文章 `tags`。
3. 提交后，`issue-publish.yml` 自动生成 Markdown、提交至 `src/content/posts/`、回复线上链接并关闭 Issue。
