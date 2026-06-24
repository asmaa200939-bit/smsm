import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const imagesDir = path.join(projectRoot, 'images');
const outDir = path.join(projectRoot, 'assets', 'manifest');
const outFile = path.join(outDir, 'images.json');

function isImageFile(name) {
  const ext = path.extname(name).toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.avif'].includes(ext);
}

function readFilesSorted(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && isImageFile(e.name))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
  return files;
}

if (!fs.existsSync(imagesDir)) {
  console.error(`Missing images folder: ${imagesDir}`);
  process.exit(1);
}

const files = readFilesSorted(imagesDir);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ files }, null, 2), 'utf8');

console.log(`Wrote ${files.length} image file(s) to ${outFile}`);

