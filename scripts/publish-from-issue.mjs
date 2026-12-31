import fs from 'node:fs';
import path from 'node:path';

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function appendOutput(key, value) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) {
    console.log(`${key}=${value}`);
    return;
  }
  fs.appendFileSync(outputPath, `${key}=${value}\n`, 'utf8');
}

function yamlString(value) {
  return JSON.stringify(String(value));
}

function makeSlug(rawTitle, issueNumber) {
  const ascii = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return ascii.length >= 3 ? `${ascii}-${issueNumber}` : `issue-${issueNumber}`;
}

const author = process.env.ISSUE_AUTHOR || '';
const owner = process.env.REPO_OWNER || '';
if (!author || !owner || author !== owner) {
  fail('Unauthorized issue author; skipping publish.');
}

const issueNumber = Number.parseInt(process.env.ISSUE_NUMBER || '', 10);
if (!Number.isInteger(issueNumber) || issueNumber <= 0) {
  fail('Invalid ISSUE_NUMBER.');
}

const title = (process.env.ISSUE_TITLE || '').trim();
if (!title) {
  fail('Empty ISSUE_TITLE.');
}

const body = (process.env.ISSUE_BODY || '').replace(/\r\n/g, '\n').trim();
const createdAt = process.env.ISSUE_CREATED_AT || new Date().toISOString();
const dateStr = /^\d{4}-\d{2}-\d{2}/.test(createdAt)
  ? createdAt.slice(0, 10)
  : new Date().toISOString().slice(0, 10);

let labels = [];
try {
  const parsed = JSON.parse(process.env.ISSUE_LABELS_JSON || '[]');
  labels = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
} catch {
  fail('Invalid ISSUE_LABELS_JSON.');
}

const hasNote = labels.includes('note');
const hasArticle = labels.includes('article');
if (!hasNote && !hasArticle) {
  appendOutput('created', 'false');
  process.exit(0);
}

const kind = hasArticle ? 'article' : 'note';
const tags = labels
  .filter((label) => label !== 'article' && label !== 'note')
  .map((label) => label.trim())
  .filter(Boolean);

const slug = `${dateStr}-${makeSlug(title, issueNumber)}`;
const postsDir = path.resolve(process.cwd(), 'src/content/posts');
fs.mkdirSync(postsDir, { recursive: true });

const fileName = `${slug}.md`;
const filePath = path.join(postsDir, fileName);
if (fs.existsSync(filePath)) {
  appendOutput('created', 'false');
  console.log(`Post already exists: ${filePath}`);
  process.exit(0);
}

const relPath = path.posix.join('src/content/posts', fileName);
const tagLines = tags.length > 0 ? ['tags:', ...tags.map((t) => `  - ${yamlString(t)}`)] : ['tags: []'];

const frontmatter = [
  '---',
  `title: ${yamlString(title)}`,
  `date: ${dateStr}`,
  `kind: ${kind}`,
  ...tagLines,
  'draft: false',
  '---',
  '',
].join('\n');

const content = body ? `${frontmatter}${body}\n` : frontmatter;
fs.writeFileSync(filePath, content, 'utf8');

const siteUrl = (process.env.SITE_URL || 'https://shadowazrael.github.io').replace(/\/+$/, '');
const postUrl = `${siteUrl}/posts/${slug}/`;

appendOutput('created', 'true');
appendOutput('file_path', relPath);
appendOutput('post_url', postUrl);
console.log(`Generated ${relPath} -> ${postUrl}`);
