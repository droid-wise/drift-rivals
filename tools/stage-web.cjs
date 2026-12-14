const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const output = path.join(root, 'dist', 'hosting');
const files = ['index.html', 'styles.css', 'game.js', 'online.js', 'firebase-web.json', 'maps/sample-hills.glb'];

for (const file of files) {
  const target = path.join(output, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(root, file), target);
}
