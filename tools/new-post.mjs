#!/usr/bin/env node
/**
 * Bilingual blog post generator for kfolio.
 * Usage:
 *   node tools/new-post.mjs                 (interactive mode)
 *   node tools/new-post.mjs my-slug         (quick template mode)
 *   node tools/new-post.mjs my-slug "Заголовок" "Title"
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalizeSlug(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeYaml(value) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function formatTags(rawTags) {
  const tags = rawTags
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const list = tags.length > 0 ? tags : ['Engineering', 'Notes'];
  return `[${list.map((t) => `"${escapeYaml(t)}"`).join(', ')}]`;
}

function buildTemplate({ lang, title, description, pubDate, tagsYaml, draft }) {
  const heading = lang === 'uk' ? title : title;
  const body =
    lang === 'uk'
      ? `## Контекст\n\nОпишіть задачу або проблему, яку вирішуєте.\n\n## Реалізація\n\n\`\`\`bash\n# Додайте команди або фрагменти коду\n\`\`\`\n\n## Висновки\n\n- Ключовий інсайт 1\n- Ключовий інсайт 2\n`
      : `## Context\n\nDescribe the problem or experiment.\n\n## Implementation\n\n\`\`\`bash\n# Add commands or code snippets here\n\`\`\`\n\n## Takeaways\n\n- Key takeaway 1\n- Key takeaway 2\n`;

  return [
    '---',
    `title: "${escapeYaml(heading)}"`,
    `description: "${escapeYaml(description)}"`,
    `pubDate: ${pubDate}`,
    `lang: "${lang}"`,
    `tags: ${tagsYaml}`,
    `author: "${lang === 'uk' ? 'Ярослав Килюшик' : 'Yaroslav Kyliushyk'}"`,
    `draft: ${draft}`,
    '---',
    '',
    `# ${heading}`,
    '',
    body,
  ].join('\n');
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  let rawSlug = args[0] ?? '';
  let titleUk = args[1] ?? '';
  let titleEn = args[2] ?? '';
  let rawTags = args[3] ?? '';
  let draft = true;

  if (!rawSlug) {
    const rl = readline.createInterface({ input, output });
    try {
      rawSlug = await rl.question('Slug (e.g. homelab-nixos-setup): ');
      titleUk = await rl.question('Title (UK): ');
      titleEn = await rl.question('Title (EN): ');
      rawTags = await rl.question('Tags (comma-separated, default: Engineering, Notes): ');
      const draftAns = await rl.question('Create as draft? [Y/n]: ');
      draft = !/^n(o)?$/i.test(draftAns.trim());
    } finally {
      rl.close();
    }
  }

  const slug = normalizeSlug(rawSlug);
  if (!slug || !SLUG_RE.test(slug)) {
    console.error(`Error: invalid slug "${rawSlug}". Use lowercase ASCII letters, digits, and hyphens.`);
    process.exit(1);
  }

  const ukTitle = titleUk.trim() || `Нотатка: ${slug}`;
  const enTitle = titleEn.trim() || `Note: ${slug}`;
  const ukDesc = `Короткий опис статті "${ukTitle}".`;
  const enDesc = `Short summary for "${enTitle}".`;
  const pubDate = new Date().toISOString().slice(0, 10);
  const tagsYaml = formatTags(rawTags);

  const ukFile = path.join(BLOG_DIR, 'uk', `${slug}.md`);
  const enFile = path.join(BLOG_DIR, 'en', `${slug}.md`);

  if ((await exists(ukFile)) || (await exists(enFile))) {
    console.error(`Error: post "${slug}" already exists in src/content/blog/.`);
    process.exit(1);
  }

  await fs.mkdir(path.dirname(ukFile), { recursive: true });
  await fs.mkdir(path.dirname(enFile), { recursive: true });

  await fs.writeFile(
    ukFile,
    buildTemplate({ lang: 'uk', title: ukTitle, description: ukDesc, pubDate, tagsYaml, draft }),
    'utf8'
  );
  await fs.writeFile(
    enFile,
    buildTemplate({ lang: 'en', title: enTitle, description: enDesc, pubDate, tagsYaml, draft }),
    'utf8'
  );

  console.log('Created bilingual blog post:');
  console.log(`  UK: ${path.relative(ROOT, ukFile)}`);
  console.log(`  EN: ${path.relative(ROOT, enFile)}`);
  console.log(`Status: ${draft ? 'draft: true (visible in `just dev`, hidden in `just build`)' : 'published'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
