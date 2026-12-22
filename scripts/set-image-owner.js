// Puts your Docker Hub username (and an optional tag) into the Kubernetes files.
//   node scripts/set-image-owner.js myusername
//   node scripts/set-image-owner.js myusername sometag
const fs = require('node:fs');
const path = require('node:path');

const [owner, tag = 'latest'] = process.argv.slice(2);
if (!owner || !/^[a-z0-9_-]{2,40}$/.test(owner)) {
  console.error('Usage: node scripts/set-image-owner.js <dockerhub-username> [tag]');
  console.error('Docker Hub usernames are lowercase, with no spaces.');
  process.exit(1);
}

const folder = path.join(__dirname, '..', 'k8s');
for (const file of fs.readdirSync(folder)) {
  const fullPath = path.join(folder, file);
  const before = fs.readFileSync(fullPath, 'utf8');
  const after = before.replace(/image: \S+\/labtrack-(\w+):\S+/g, `image: ${owner}/labtrack-$1:${tag}`);
  if (after !== before) {
    fs.writeFileSync(fullPath, after);
    console.log(`Updated k8s/${file}`);
  }
}
