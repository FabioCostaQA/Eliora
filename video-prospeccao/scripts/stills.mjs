// Gera prévias (JPG) de alguns frames. Uso: node scripts/stills.mjs <comp> <saida> <frames...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, out, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
for (const f of frames) {
  await renderStill({ composition, serveUrl, frame: Number(f), output: `${out}/${comp}-${f}.jpg`, imageFormat: "jpeg", scale: 0.5, browserExecutable });
  console.log("frame", f);
}
