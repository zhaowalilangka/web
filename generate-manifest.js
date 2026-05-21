const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(__dirname, 'images');
const OUTPUT = path.join(__dirname, 'images-manifest.json');
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

function autoCaption(filename) {
  const name = path.basename(filename, path.extname(filename));
  return name
    .replace(/[-_.]+/g, ' ')
    .trim()
    .split(' ')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function generate() {
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR);
    console.log('Created empty images/ directory');
  }

  const files = fs.readdirSync(IMAGES_DIR)
    .filter(f => ALLOWED_EXT.has(path.extname(f).toLowerCase()))
    .sort();

  if (files.length === 0) {
    console.log('No image files found in images/');
  }

  const images = files.map(f => ({
    id: path.basename(f, path.extname(f)).replace(/[^a-zA-Z0-9一-鿿-]/g, '-').toLowerCase(),
    src: `images/${f}`,
    caption: {
      title: null,
      sub: null,
      name: autoCaption(f),
      price: null,
    },
  }));

  const manifest = {
    generatedAt: new Date().toISOString(),
    total: images.length,
    images,
  };

  fs.writeFileSync(OUTPUT, JSON.stringify(manifest, null, 2));
  console.log(`Manifest written: ${images.length} images → ${OUTPUT}`);
}

generate();
