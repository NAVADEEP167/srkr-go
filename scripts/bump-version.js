// Run before every deploy that changes the app's files:  npm run bump
//
// Raises VERSION in service-worker.js by one and updates every "?v=" in
// index.html to match. Phones then download the new files instead of mixing
// old cached ones with the new page.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const swPath = path.join(root, "service-worker.js");
const pagePath = path.join(root, "index.html");

const sw = fs.readFileSync(swPath, "utf8");
const match = sw.match(/const VERSION = "(\d+)";/);
if (!match) throw new Error("VERSION not found in service-worker.js");

const oldVersion = match[1];
const newVersion = String(Number(oldVersion) + 1);

fs.writeFileSync(swPath, sw.replace(match[0], `const VERSION = "${newVersion}";`));

const page = fs.readFileSync(pagePath, "utf8");
const updated = page.split(`?v=${oldVersion}"`).join(`?v=${newVersion}"`);
fs.writeFileSync(pagePath, updated);

const count = page.split(`?v=${oldVersion}"`).length - 1;
console.log(`Version ${oldVersion} → ${newVersion} (${count} files in index.html)`);
