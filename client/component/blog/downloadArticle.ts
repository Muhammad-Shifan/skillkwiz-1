import type { BlogPost } from './blogData';

export type DownloadFormat = 'txt' | 'md';

export function sanitizeFilename(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function formatArticleContent(
  post: BlogPost,
  format: DownloadFormat = 'txt'
): string {
  const lines: string[] = [];

  if (format === 'md') {
    lines.push(`# ${post.title}`);
    lines.push('');
    lines.push(`**${post.kicker}**`);
    lines.push(`*By ${post.author} | ${post.date} | ${post.readTime}*`);
    lines.push('');
    lines.push(`> ${post.summary}`);
    lines.push('');

    for (const section of post.sections) {
      lines.push(`## ${section.heading}`);
      lines.push('');
      for (const paragraph of section.paragraphs) {
        lines.push(paragraph);
        lines.push('');
      }
      if (section.bullets && section.bullets.length > 0) {
        for (const bullet of section.bullets) {
          lines.push(`- ${bullet}`);
        }
        lines.push('');
      }
    }

    lines.push('---');
    lines.push('Published by SkillKwiz (https://skillkwiz.com)');
  } else {
    lines.push(post.title.toUpperCase());
    lines.push('='.repeat(Math.min(post.title.length, 72)));
    lines.push('');
    lines.push(`Topic: ${post.kicker}`);
    lines.push(`Author: ${post.author}`);
    lines.push(`Date: ${post.date} | ${post.readTime}`);
    lines.push('');
    lines.push('SUMMARY');
    lines.push('-------');
    lines.push(post.summary);
    lines.push('');

    for (const section of post.sections) {
      lines.push(section.heading.toUpperCase());
      lines.push('-'.repeat(Math.min(section.heading.length, 72)));
      for (const paragraph of section.paragraphs) {
        lines.push(paragraph);
        lines.push('');
      }
      if (section.bullets && section.bullets.length > 0) {
        for (const bullet of section.bullets) {
          lines.push(`  * ${bullet}`);
        }
        lines.push('');
      }
    }

    lines.push('----------------------------------------');
    lines.push('Published by SkillKwiz | info@skillkwiz.com');
  }

  return lines.join('\n').trim() + '\n';
}

export function downloadBlogPost(
  post: BlogPost,
  format: DownloadFormat = 'txt'
): void {
  const content = formatArticleContent(post, format);
  if (!content || content.trim().length === 0) {
    return;
  }

  const baseName = sanitizeFilename(post.downloadName || post.title) || 'SkillKwiz_Article';
  const filename = `${baseName}.${format}`;
  const mimeType =
    format === 'md'
      ? 'text/markdown;charset=utf-8'
      : 'text/plain;charset=utf-8';

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
