import fs from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";

const archivePath = "site-source.tar.gz";
if (!fs.existsSync(archivePath)) throw new Error(`Missing ${archivePath}`);
const tar = gunzipSync(fs.readFileSync(archivePath));
const output = path.resolve("dist");
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

let offset = 0;
let written = 0;
while (offset + 512 <= tar.length) {
  const header = tar.subarray(offset, offset + 512);
  if (header.every(byte => byte === 0)) break;
  const field = (start, end) => header.subarray(start, end).toString("utf8").replace(/\0.*$/s, "");
  const name = field(0, 100);
  const prefix = field(345, 500);
  const relative = path.posix.normalize(prefix ? `${prefix}/${name}` : name);
  const sizeText = field(124, 136).trim();
  const size = sizeText ? Number.parseInt(sizeText, 8) : 0;
  const type = field(156, 157);
  const dataStart = offset + 512;
  if (!Number.isSafeInteger(size) || size < 0 || dataStart + size > tar.length) {
    throw new Error(`Invalid archive entry: ${relative}`);
  }
  if ((type === "" || type === "0") && relative !== "." &&
      !relative.startsWith("../") && !path.posix.isAbsolute(relative)) {
    const destination = path.resolve(output, relative);
    if (!destination.startsWith(output + path.sep)) throw new Error(`Unsafe path: ${relative}`);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, tar.subarray(dataStart, dataStart + size));
    written++;
  }
  offset = dataStart + Math.ceil(size / 512) * 512;
}
if (!fs.existsSync(path.join(output, "index.html"))) {
  throw new Error("Project archive does not contain index.html");
}
console.log(`Unpacked ${written} static app files into dist/`);
