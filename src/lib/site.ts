export interface NavItem {
  label: string;
  href: string;
}

export interface OssRecord {
  repo: string;
  repoUrl: string;
  prNumber: string;
  prUrl: string;
  summary: string;
  status: string;
}

export const SITE = {
  title: 'ShadowAzrael',
  subtitle: 'GNT-0000/ELS',
  description: 'AI Agent 工程实践与技术笔记：状态编排、工具协议、检索评测与隔离沙箱。',
  url: 'https://shadowazrael.github.io',
  githubUrl: 'https://github.com/ShadowAzrael',
  repoUrl: 'https://github.com/ShadowAzrael/ShadowAzrael.github.io',
  issuesNewUrl: 'https://github.com/ShadowAzrael/ShadowAzrael.github.io/issues/new',
  author: 'ShadowAzrael',
  lang: 'zh-CN',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: '首页', href: '/' },
  { label: '归档', href: '/archive' },
  { label: '关于', href: '/about' },
];

export const FOCUS_AREAS = [
  {
    code: '01',
    name: '状态编排',
    detail: 'LangGraph 状态机、检查点持久化、人工审批中断与断点恢复。',
  },
  {
    code: '02',
    name: '工具协议',
    detail: 'OpenAI Responses API、Dify 官方插件扩展与 FastMCP 服务端。',
  },
  {
    code: '03',
    name: '检索记忆',
    detail: '向量与 Neo4j 图谱混合检索、召回评测基准与会话记忆优化。',
  },
  {
    code: '04',
    name: '安全沙箱',
    detail: '输入规范化、提示注入拦截、确定性校验与 Wasmtime 隔离执行。',
  },
] as const;

export const OSS_RECORDS: readonly OssRecord[] = [
  {
    repo: 'langgenius/dify-official-plugins',
    repoUrl: 'https://github.com/langgenius/dify-official-plugins',
    prNumber: '#4435',
    prUrl: 'https://github.com/langgenius/dify-official-plugins/pull/4435',
    summary: '为 openai_api_compatible 插件新增 OpenAI Responses API 的 Web Search 来源配置。',
    status: '已合并',
  },
  {
    repo: 'tommy0103/obelisk',
    repoUrl: 'https://github.com/tommy0103/obelisk',
    prNumber: '#368',
    prUrl: 'https://github.com/tommy0103/obelisk/pull/368',
    summary: '优化 Agent Skill 记忆召回策略，首轮跳过已知空记忆查询。',
    status: '已合并',
  },
];
