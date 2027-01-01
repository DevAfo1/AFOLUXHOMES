// Builds public/logo/afolux-logo.jpg from the base64 source parts in public/logo/src/.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "public", "logo", "src");
const outFile = path.join(root, "public", "logo", "afolux-logo.jpg");

const parts = readdirSync(srcDir)
  .filter((f) => /^afolux-logo\.part\d+\.txt$/.test(f))
  .sort();

if (parts.length === 0) {
  console.error("No logo source parts found in public/logo/src");
  process.exit(1);
}

const b64 = parts
  .map((f) => readFileSync(path.join(srcDir, f), "utf8").split("\n").slice(1).join("").replace(/\s+/g, ""))
  .join("");

const buf = Buffer.from(b64, "base64");
if (buf.length < 1000 || buf[0] !== 0xff || buf[1] !== 0xd8) {
  console.error("Logo parts did not decode to a JPEG");
  process.exit(1);
}
writeFileSync(outFile, buf);
console.log(`Built afolux-logo.jpg (${buf.length} bytes) from ${parts.length} parts`);
