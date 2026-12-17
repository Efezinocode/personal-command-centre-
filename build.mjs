import fs from "node:fs";
import path from "node:path";

const output = path.resolve("dist");
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of ["index.html", "sw.js", "manifest.webmanifest"]) {
  if (!fs.existsSync(file)) throw new Error("Missing required file: " + file);
  fs.copyFileSync(file, path.join(output, file));
}
console.log("Built Personal Command Centre with background notification assets into dist/");
