// Keep the reviewed English shell usable if the local catalog cannot load.
const englishShell = {
  "skipToContent": "Skip to content",
  "primaryNavigation": "Main navigation",
  "navWork": "Work",
  "navPhotography": "Photography",
  "navAbout": "About",
  "languageNavigation": "Language selection",
  "intro": "I work on hardware-software systems, engineering tools, and applied AI.",
  "workTitle": "Projects",
  "loadingProjects": "Loading projects…",
  "viewAllProjects": "All projects",
  "photographyTitle": "Photography",
  "viewAllPhotos": "All photography",
  "portraitAlt": "Photograph of Chang Xu",
  "aboutTitle": "About",
  "aboutBody": "My projects span FPGA image processing, UDP image reception, desktop automation, and tools for RAG and AI agents.",
  "education": "University of Cambridge · MPhil in Data Intensive Science",
  "contactTitle": "Contact",
  "wechatLabel": "WeChat",
  "home": "Home",
  "photoDialog": "Photograph viewer",
  "previousPhoto": "Previous photograph",
  "nextPhoto": "Next photograph",
  "close": "Close",
  "backToProjects": "Back to projects",
  "loadingProject": "Loading project…",
  "sendEmail": "Send an email",
  "metaDescription": "A portfolio by Chang Xu: hardware-software systems, engineering tools, applied AI, and photography."
};
const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'zh';
const home = `index.html?lang=${lang}`;
const isDetail = Boolean(document.querySelector('#project-detail'));
let copy;

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const format = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');
const icon = name => `<img class="icon" src="assets/icons/lucide/${name}.svg" width="18" height="18" alt="">`;
const projectURL = project => `project.html?project=${encodeURIComponent(project.repo)}&lang=${lang}`;
const stars = project => `<span class="stars" aria-label="${escapeHTML(format(copy.starCount, { count: project.stars }))}">${icon('star')}${project.stars}</span>`;

function localize() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelector('meta[name="description"]').content = copy.metaDescription;
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = copy[node.dataset.i18n]; });
  document.querySelectorAll('[data-label]').forEach(node => {
    node.setAttribute('aria-label', copy[node.dataset.label]);
    if (node.hasAttribute('title')) node.title = copy[node.dataset.label];
  });
  document.querySelectorAll('[data-alt]').forEach(node => { node.alt = copy[node.dataset.alt]; });
  document.querySelectorAll('[data-home]').forEach(node => { node.href = home; });
  document.querySelectorAll('[data-section]').forEach(node => { node.href = `${isDetail ? home : ''}#${node.dataset.section}`; });
  document.querySelectorAll('[data-language]').forEach(node => {
    const target = new URL(location.href);
    target.searchParams.set('lang', node.dataset.language);
    node.href = target.href;
    node.setAttribute('aria-current', String(node.dataset.language === lang));
  });
}

function projectMedia(project, full = false) {
  const content = project[lang];
  const media = project.media;
  const image = full ? media.image : media.thumbnail;
  const isIcon = !image;
  const alt = isIcon ? '' : media[lang].alt;
  const attributes = `class="project-image${isIcon ? ' is-icon' : ''}" style="--media-bg:${media.color}"`;
  const inner = `<img src="${escapeHTML(image || `assets/icons/lucide/${media.icon}.svg`)}" alt="${escapeHTML(alt)}" width="${isIcon ? 120 : media.width}" height="${isIcon ? 120 : media.height}" ${full ? '' : 'loading="lazy"'}>`;
  if (full) return image
    ? `<a ${attributes} href="${escapeHTML(image)}" target="_blank" rel="noopener" title="${escapeHTML(copy.viewFullImage)}" aria-label="${escapeHTML(copy.viewFullImage)}">${inner}</a><figcaption class="detail-caption">${escapeHTML(media[lang].caption)}</figcaption>`
    : `<div ${attributes}>${inner}</div>`;
  return `<a ${attributes} href="${projectURL(project)}" aria-label="${escapeHTML(format(copy.projectLinkLabel, { name: content.title }))}" tabindex="-1">${inner}</a>`;
}

function projectCard(project, index) {
  const text = project[lang];
  const title = `<h3><a href="${projectURL(project)}">${escapeHTML(text.title)}</a></h3>`;
  const stack = escapeHTML(project.tags.join(' / '));
  if (index < 2) return `<article class="project" data-repo="${escapeHTML(project.repo)}" data-stars="${project.stars}">
    ${projectMedia(project)}<div class="project-copy"><div class="project-heading">${title}${stars(project)}</div><p class="project-summary">${escapeHTML(text.summary)}</p><div class="project-foot"><span class="project-stack">${stack}</span><a href="${escapeHTML(project.url)}" aria-label="${escapeHTML(format(copy.sourceLinkLabel, { name: text.title }))}">GitHub${icon('arrow-up-right')}</a></div></div></article>`;
  return `<article class="project project-row" data-repo="${escapeHTML(project.repo)}" data-stars="${project.stars}" ${index >= 8 ? 'hidden' : ''}>
    ${projectMedia(project)}<div class="project-copy"><div class="project-heading">${title}</div><p class="project-summary">${escapeHTML(text.summary)}</p><span class="project-stack">${stack}</span></div><div class="row-end">${stars(project)}<a href="${escapeHTML(project.url)}" title="${escapeHTML(copy.viewOnGithub)}" aria-label="${escapeHTML(format(copy.sourceLinkLabel, { name: text.title }))}">${icon('arrow-up-right')}</a></div></article>`;
}

function expandButton(id, items, initialCount, more, fewer) {
  const button = document.getElementById(id);
  if (items.length <= initialCount) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    items.forEach((node, index) => { node.hidden = !expanded && index >= initialCount; });
    button.setAttribute('aria-expanded', String(expanded));
    button.querySelector('span').textContent = expanded ? fewer : more;
    // Keep the triggering control in view when collapsing a long collection.
    if (!expanded) button.scrollIntoView({ block: 'nearest' });
  });
}

function renderHome(data) {
  document.getElementById('star-snapshot').textContent = format(copy.starSnapshot, { date: data.retrievedAt.slice(0, 10) });
  document.getElementById('featured-projects').innerHTML = data.projects.slice(0, 2).map(projectCard).join('');
  document.getElementById('project-index').innerHTML = data.projects.slice(2).map((project, index) => projectCard(project, index + 2)).join('');
  expandButton('more-projects', [...document.querySelectorAll('.project-row')], 6, copy.viewAllProjects, copy.viewFewerProjects);
  document.getElementById('skills').innerHTML = [...copy.skills, ...copy.technologies].map(skill => `<li>${escapeHTML(skill)}</li>`).join('');
  document.getElementById('photo-count').textContent = format(copy.photosCount, { count: data.photos.length });
  document.getElementById('photo-grid').innerHTML = data.photos.map((photo, index) => `<button class="photo-tile" type="button" data-photo="${index}" ${index >= 3 ? 'hidden' : ''} aria-label="${escapeHTML(format(copy.openPhoto, { title: photo.alt[lang] }))}"><img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.alt[lang])}" width="${photo.width}" height="${photo.height}" loading="lazy"></button>`).join('');
  expandButton('more-photos', [...document.querySelectorAll('.photo-tile')], 3, copy.viewAllPhotos, copy.viewFewerPhotos);
  setupLightbox(data.photos);
}

function setupLightbox(photos) {
  const dialog = document.getElementById('photo-dialog');
  const image = document.getElementById('dialog-image');
  let current = 0;
  let opener;
  const show = index => {
    current = (index + photos.length) % photos.length;
    const photo = photos[current];
    image.src = photo.src;
    image.alt = photo.alt[lang];
    image.width = photo.width;
    image.height = photo.height;
    document.getElementById('dialog-position').textContent = format(copy.photoPosition, { current: current + 1, total: photos.length });
  };
  document.getElementById('photo-grid').addEventListener('click', event => {
    const button = event.target.closest('[data-photo]');
    if (!button) return;
    opener = button;
    show(Number(button.dataset.photo));
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    document.getElementById('photo-close').focus();
  });
  document.getElementById('photo-close').addEventListener('click', () => dialog.close());
  document.getElementById('photo-prev').addEventListener('click', () => show(current - 1));
  document.getElementById('photo-next').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; opener?.focus({ preventScroll: true }); });
}

function renderDetail(data) {
  const project = data.projects.find(item => item.repo === params.get('project'));
  const target = document.getElementById('project-detail');
  if (!project) {
    target.innerHTML = `<div class="detail-header"><h1>${escapeHTML(copy.projectNotFound)}</h1><p>${escapeHTML(copy.projectNotFoundBody)}</p></div>`;
    document.title = `${copy.projectNotFound} | Chang Xu`;
    return;
  }
  const text = project[lang];
  document.title = `${text.title} | Chang Xu`;
  document.querySelector('meta[name="description"]').content = text.summary;
  target.innerHTML = `<div class="detail-header"><h1>${escapeHTML(text.title)}</h1><p>${escapeHTML(text.summary)}</p><div class="detail-meta">${stars(project)}<span class="project-stack">${escapeHTML(project.tags.join(' / '))}</span><a class="text-link" href="${escapeHTML(project.url)}">${escapeHTML(copy.viewSource)}${icon('arrow-up-right')}</a></div></div>
    <figure>${projectMedia(project, true)}</figure><div class="detail-body"><h2>${escapeHTML(copy.projectOverview)}</h2><p>${escapeHTML(text.context)}</p>${text.features.length ? `<h2>${escapeHTML(copy.projectFeatures)}</h2><ul>${text.features.map(feature => `<li>${escapeHTML(feature)}</li>`).join('')}</ul>` : ''}<div class="detail-bottom"><a class="text-link" href="${home}#work">${icon('arrow-left')}${escapeHTML(copy.backToProjects)}</a><a class="text-link" href="${escapeHTML(project.url)}#readme">${escapeHTML(copy.viewReadme)}${icon('arrow-up-right')}</a></div><p class="detail-caption">${escapeHTML(format(copy.starSnapshot, { date: data.retrievedAt.slice(0, 10) }))}</p></div>`;
}

async function initialize() {
  const status = document.getElementById('project-status');
  try {
    const response = await fetch('assets/content.json');
    if (!response.ok) throw new Error(`Content response: ${response.status}`);
    const data = await response.json();
    copy = data.copy[lang];
    localize();
    // A reviewed, local snapshot keeps ordering and copy stable without a live API.
    data.projects.sort((a, b) => b.stars - a.stars || b.updatedAt.localeCompare(a.updatedAt) || a.repo.localeCompare(b.repo));
    if (isDetail) renderDetail(data); else renderHome(data);
    status.hidden = true;
  } catch (error) {
    console.error(error);
    if (!copy && lang === 'en') { copy = englishShell; localize(); }
    if (!isDetail) document.getElementById('photo-grid').textContent = lang === 'en' ? 'Photographs are temporarily unavailable.' : '暂时无法加载摄影作品。';
    status.textContent = lang === 'en' ? 'Projects are temporarily unavailable.' : '暂时无法加载项目。';
    const retry = document.createElement('button');
    retry.className = 'more-button';
    retry.textContent = lang === 'en' ? 'Try again' : '重试';
    retry.type = 'button';
    retry.addEventListener('click', () => location.reload());
    status.append(retry);
    if (isDetail) {
      const heading = document.createElement('h1');
      heading.textContent = lang === 'en' ? 'This project is temporarily unavailable.' : '暂时无法加载这个项目。';
      document.getElementById('project-detail').append(heading);
    }
  }
}
initialize();
