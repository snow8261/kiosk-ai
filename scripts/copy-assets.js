const fs = require("fs");
const path = require("path");

const distRoot = path.join(__dirname, "..", "dist");
const rendererSrc = path.join(__dirname, "..", "app", "renderer");
const rendererDist = path.join(distRoot, "renderer");

const copyFile = (source, target) => {
  if (!fs.existsSync(source)) {
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
};

copyFile(path.join(rendererSrc, "index.html"), path.join(rendererDist, "index.html"));
copyFile(path.join(rendererSrc, "styles.css"), path.join(rendererDist, "styles.css"));

if (fs.existsSync(path.join(__dirname, "..", "assets"))) {
  fs.mkdirSync(path.join(distRoot, "assets"), { recursive: true });
  fs.cpSync(path.join(__dirname, "..", "assets"), path.join(distRoot, "assets"), { recursive: true });
}
