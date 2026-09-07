import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const data = JSON.parse(readFileSync('assets/content.json', 'utf8'));
assert.equal(data.projects.length, 18);
assert.equal(data.photos.length, 30);
assert.equal(new Set(data.projects.map(project => project.repo)).size, 18);
assert.deepEqual(Object.keys(data.copy.zh).sort(), Object.keys(data.copy.en).sort());
assert(Number.isFinite(Date.parse(data.retrievedAt)));
const sorted = [...data.projects].sort((a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt) || a.repo.localeCompare(b.repo));
assert.deepEqual(sorted.slice(0, 3).map(project => project.repo), ['KeySight-Oscilloscope-Automation-Software', 'manga-loader-skill', 'ecg_sqi_fusion']);
for (const project of data.projects) {
  assert(Number.isInteger(project.stars) && project.stars >= 0);
  assert.equal(new URL(project.url).origin, 'https://github.com');
  assert.equal(new URL(project.url).pathname, `/Sanssssssssssssssss/${project.repo}`);
  assert(existsSync(`assets/icons/lucide/${project.media.icon}.svg`));
  for (const language of ['zh', 'en']) {
    assert(project[language].title && project[language].summary && project[language].context);
    assert(Array.isArray(project[language].features));
    if (project.media.image) assert(project.media[language].alt && project.media[language].caption);
  }
  for (const path of [project.media.image, project.media.thumbnail].filter(Boolean)) assert(existsSync(path));
}
for (const photo of data.photos) {
  assert(existsSync(photo.src) && photo.width > 0 && photo.height > 0);
  assert(photo.alt.zh && photo.alt.en);
  assert.equal(photo.title.zh, '');
  assert.equal(photo.title.en, '');
}
for (const file of ['index.html', 'project.html']) {
  const html = readFileSync(file, 'utf8');
  for (const [, path] of html.matchAll(/(?:src|href)="((?:assets\/)[^"?]+)"/g)) assert(existsSync(path), `Missing ${path}`);
  assert(!/onclick=|role="link"|fonts.googleapis.com/.test(html));
}
assert(!/api.github.com|innerHTML\s*=\s*.*readme|new Date\(/.test(readFileSync('script.js', 'utf8')));
console.log('PASS: 18 bilingual projects, verified star order, 30 photographs, local media, valid links and reviewed-content boundary.');
