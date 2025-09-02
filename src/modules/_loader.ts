
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Express } from 'express';
export type ModuleExport = { name: string; enabled?: (env: NodeJS.ProcessEnv) => boolean; register: (app: Express) => Promise<void> | void; };
export async function loadModules(app: Express) {
  const root = join(process.cwd(), 'src', 'modules'); const files: string[] = [];
  function walk(dir: string){ for(const e of readdirSync(dir)){ const full = join(dir,e); const st = statSync(full); if(st.isDirectory()) walk(full); else if(e==='module.ts'||e==='module.js') files.push(full); } }
  try { walk(root); } catch {}
  files.sort();
  for (const m of files) { const mod = (await import(m)) as ModuleExport; if (!mod.enabled || mod.enabled(process.env)) { await mod.register(app); console.log(`[modules] loaded: ${mod.name}`); } }
}
