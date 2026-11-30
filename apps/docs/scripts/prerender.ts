// Runs after `vp build` and the SSR build of src/entry-server.tsx: writes every page as static HTML plus the crawler files.
import {readFile, rm, writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const server = fileURLToPath(new URL("../dist-server/", import.meta.url));

// The SSR bundle is plain JS without declarations; its shape is the source module's.
const {prerender} = (await import(`${server}entry-server.js`)) as typeof import("../src/entry-server");
const template = await readFile(`${dist}index.html`, "utf8");
const files = prerender(template);
await Promise.all(files.map(({file, contents}) => writeFile(`${dist}${file}`, contents)));
await rm(server, {recursive: true, force: true});
console.log(`prerendered ${files.length} files into dist/`);
