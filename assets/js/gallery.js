/*
  Static-friendly image gallery.

  Limitation: Browsers cannot list local filesystem folders.
  So we use a pre-generated manifest generated at build time by scan-images.mjs,
  or we fall back to an embedded manifest if available.
*/

const PAGE = Number(window.__GALLERY_PAGE__ || 1);
const PER_PAGE = Number(window.__GALLERY_PER_PAGE__ || 12);

function normalizeName(name) {
  return decodeURIComponent(name).replace(/^.*[\\/]/, '');
}

function toItem(baseUrl, file) {
  const safeName = normalizeName(file);
  const encoded = encodeURIComponent(file);
  return {
    src: `${baseUrl}/${encoded}`,
    name: safeName,
    alt: safeName.replace(/\.[a-zA-Z0-9]+$/, '')
  };
}

function render(items) {
  const root = document.querySelector('[data-gallery-root]');
  if (!root) return;
  root.innerHTML = '';

  if (!items.length) {
    const el = document.createElement('div');
    el.className = 'empty';
    el.textContent = 'No images found in /images.';
    root.appendChild(el);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const it of items) {
    const card = document.createElement('article');
    card.className = 'card';

    const img = document.createElement('img');
    img.className = 'card__img';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = it.src;
    img.alt = it.alt;

    const meta = document.createElement('div');
    meta.className = 'card__meta';

    const name = document.createElement('div');
    name.className = 'card__name';
    name.title = it.name;
    name.textContent = it.name;

    meta.appendChild(name);
    card.appendChild(img);
    card.appendChild(meta);
    frag.appendChild(card);
  }
  root.appendChild(frag);
}

function setFooterYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

async function loadManifest() {
  // Prefer generated manifest file.
  const manifestUrl = './assets/manifest/images.json';
  try {
    const res = await fetch(manifestUrl, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.files)) return data.files;
    }
  } catch {
    // ignore
  }

  // Fallback: embedded manifest injected by build.
  if (window.__IMAGE_FILES__ && Array.isArray(window.__IMAGE_FILES__)) return window.__IMAGE_FILES__;

  return [];
}

async function main() {
  setFooterYear();

  const files = await loadManifest();

  // Pagination
  const total = files.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(Math.max(1, PAGE), totalPages);

  const start = (page - 1) * PER_PAGE;
  const end = start + PER_PAGE;
  const pageFiles = files.slice(start, end);

  const baseUrl = './images';
  const items = pageFiles.map((f) => toItem(baseUrl, f));

  render(items);
}

main();

