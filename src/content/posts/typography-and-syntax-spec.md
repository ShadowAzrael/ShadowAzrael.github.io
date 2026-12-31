---
title: "排版与语法规范"
date: 2026-12-31
kind: article
tags:
  - 规范
  - Markdown
  - Obsidian
summary: "覆盖标题层级、代码块、表格、引用、Obsidian Callouts、任务列表与图片样式的渲染基准。"
---

本文作为博客唯一示例长文，用于核验深浅双主题下的排版层级、代码高亮、交互控件与图文比例。

## 标题与正文层级

正文行宽限制在 `68ch` 内，字号 `1.04rem`，行高 `1.82`。中英文混排时保持清晰对比度，避免装饰性特效影响阅读。

### 行内样式与链接

支持**加粗**、*斜体*、~~删除线~~、`行内代码` 以及外部链接 [Astro 文档](https://docs.astro.build)。

> 状态机设计优先保证转移条件可验证、检查点可恢复、副作用操作幂等。

## Obsidian Callouts

> [!note] 适用范围
> 本地 Obsidian 直接编辑 `src/content/posts/*.md`；移动端通过带 `article` 或 `note` 标签的 GitHub Issue 自动发布。

> [!tip] 快捷键
> 按下 `⌘K` 或 `Ctrl+K` 可呼出液态玻璃命令面板，支持标题、标签与正文检索。

> [!warning] Frontmatter 约束
> `title` 与 `date` 为必填字段，`kind` 仅接受 `article` 或 `note`。

> [!caution] 发布权限
> `issue-publish.yml` 仅处理仓库所有者的 Issue，其余账号提交的 Issue 不会触发写入。

## 代码高亮与复制

代码块支持深浅双主题切换与右上角一键复制：

```typescript
interface CheckpointState {
  threadId: string;
  step: number;
  approved: boolean;
}

export function canResume(state: CheckpointState): boolean {
  return state.threadId.length > 0 && state.step >= 0 && state.approved;
}
```

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class ToolCall:
    name: str
    trace_id: str

def audit_line(call: ToolCall) -> str:
    return f"[{call.trace_id}] invoke {call.name}"
```

## 表格

| 字段 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 必填 | 文章或短文标题 |
| `date` | `YYYY-MM-DD` | 必填 | 发布日期 |
| `kind` | `article \| note` | `article` | 体裁分类 |
| `tags` | `string[]` | `[]` | 归档与检索标签 |
| `summary` | `string` | 可选 | 列表摘要 |
| `draft` | `boolean` | `false` | 设为 `true` 时不发布 |

## 列表与任务清单

有序步骤：

1. 在 Obsidian 中打开 `src/content/posts/`。
2. 使用 `_templates/` 中的模板新建文件。
3. 提交并推送至 `main` 分支，等待 Actions 自动部署。

核验清单：

- [x] 深色与浅色双主题切换无闪烁
- [x] 代码块双主题高亮与复制反馈
- [x] 桌面端右侧目录随滚动高亮
- [x] `⌘K` 命令面板键盘导航

## 图片展示

![ELS Qan[T] 视觉横幅](/images/els-qant-banner.jpg)
