
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const rich = JSON.parse(readFileSync('scripts/rich-templates.json','utf8'));
function ensureDir(p){ try{ mkdirSync(p,{recursive:true}); }catch{} }
function addDeps(pkgPath,deps){ if(!deps?.length) return; const pkg=JSON.parse(readFileSync(pkgPath,'utf8')); pkg.dependencies ||= {}; for(const d of deps) pkg.dependencies[d] ||= '*'; writeFileSync(pkgPath, JSON.stringify(pkg,null,2)); }
function stubFor(slug){ const parts=slug.split('/'); const name=parts.join('-'); const file=`src/modules/${slug}/module.ts`; ensureDir(dirname(file)); writeFileSync(file, `import type { Express } from 'express'; export const name='${name}'; export async function register(app:Express){ app.get('/v1/${parts[0]}/${parts[1]}/ping', (_req,res)=>res.json({ok:true,feature:'${slug}'})); }`); }
function applyRich(slug){ const def=rich[slug]; for(const [dst,src] of Object.entries(def.files)){ ensureDir(dirname(dst)); writeFileSync(dst, readFileSync(src,'utf8')); } addDeps('package.json', def.deps); }
const slug=process.argv[2]; if(!slug){ console.error('Usage: node scripts/scaffold.mjs <slug>'); process.exit(1); }
if(rich[slug]) applyRich(slug); else stubFor(slug);
console.log(`Scaffolded: ${slug}`);
