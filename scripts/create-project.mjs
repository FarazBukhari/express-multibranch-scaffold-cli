
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import inquirer from 'inquirer';
const root = process.cwd();
const branches = JSON.parse(fs.readFileSync(path.join(root,'scaffold/branches.json'),'utf8'));
const rich = JSON.parse(fs.readFileSync(path.join(root,'scripts/rich-templates.json'),'utf8'));
const depMap = JSON.parse(fs.readFileSync(path.join(root,'scripts/deps-map.json'),'utf8'));
function copy(src,dst){ const st=fs.statSync(src); if(st.isDirectory()){ fs.mkdirSync(dst,{recursive:true}); for(const e of fs.readdirSync(src)) copy(path.join(src,e), path.join(dst,e)); } else { fs.mkdirSync(path.dirname(dst),{recursive:true}); fs.copyFileSync(src,dst); } }
function writeFile(dst,content){ fs.mkdirSync(path.dirname(dst),{recursive:true}); fs.writeFileSync(dst,content); }
function addDeps(pkgPath,deps,devDeps=[]){ const pkg=JSON.parse(fs.readFileSync(pkgPath,'utf8')); pkg.dependencies ||= {}; pkg.devDependencies ||= {}; for(const d of deps) pkg.dependencies[d] ||= '*'; for(const d of devDeps) pkg.devDependencies[d] ||= '*'; fs.writeFileSync(pkgPath, JSON.stringify(pkg,null,2)); }
function stub(slug,dest){ const parts=slug.split('/'); const name=parts.join('-'); const file=path.join(dest,`src/modules/${slug}/module.ts`); writeFile(file, `import type { Express } from 'express'; export const name='${name}'; export async function register(app:Express){ app.get('/v1/${parts[0]}/${parts[1]}/ping', (_req,res)=>res.json({ok:true,feature:'${slug}'})); }`); }
function ensureBaseline(dest){ for(const f of ['package.json','tsconfig.json','.eslintrc.cjs','.prettierrc','.gitignore','.env.example','src/server.ts','src/modules/_loader.ts','src/modules/core/health/module.ts']) copy(path.join(root,f), path.join(dest,f)); }
function pm(){ return (spawnSync('pnpm',['--version'],{stdio:'ignore'}).status===0)?'pnpm':(spawnSync('npm',['--version'],{stdio:'ignore'}).status===0?'npm':null); }
(async ()=>{
  const { name } = await inquirer.prompt([{type:'input',name:'name',message:'Project directory name:',default:'my-express-app'}]);
  const dest = path.resolve(process.cwd(), name);
  if(fs.existsSync(dest) && fs.readdirSync(dest).length){ console.error('Destination not empty.'); process.exit(1); }
  fs.mkdirSync(dest,{recursive:true});
  const { chosen } = await inquirer.prompt([{type:'checkbox',name:'chosen',message:'Select features (space to toggle):',loop:false,pageSize:20,choices: branches.map(b=>({name:b,value:b,checked:['stack/express','db/mongodb-mongoose','auth/local-jwt','api/rest-openapi'].includes(b)}))}]);
  if(!chosen.includes('stack/express')) chosen.unshift('stack/express');
  ensureBaseline(dest);
  for(const slug of chosen){ if(slug==='stack/express') continue; if(rich[slug]){ for(const [dst,src] of Object.entries(rich[slug].files)){ copy(path.join(root,src), path.join(dest,dst)); } } else { stub(slug,dest); } const deps = depMap[slug] || []; const dev=[]; if(['db/postgres-prisma','db/mysql-prisma'].includes(slug)) dev.push('prisma'); if(slug==='runtime/pm2') dev.push('pm2'); if(slug==='security/dependency-audit') dev.push('audit-ci'); addDeps(path.join(dest,'package.json'), deps, dev); }
  addDeps(path.join(dest,'package.json'), ['express','dotenv','pino','pino-http'], ['typescript','tsx','@types/express','@types/node']);
  writeFile(path.join(dest,'README.md'), `# ${name}\n\nSelected features:\n${chosen.map(s=>'- '+s).join('\n')}\n\n## Run\n\n\`\`\`bash\npnpm install\ncp .env.example .env\npnpm dev\n\`\`\`\n`);
  const manager = pm(); if(manager){ console.log('Installing with', manager); spawnSync(manager,['install'],{stdio:'inherit',cwd:dest}); } else { console.log('No package manager found, skip install.'); }
  spawnSync('git',['init','-b','main'],{stdio:'inherit',cwd:dest}); spawnSync('git',['add','.'],{stdio:'inherit',cwd:dest}); spawnSync('git',['commit','-m','chore: initial project from scaffold'],{stdio:'inherit',cwd:dest});
  const { push } = await inquirer.prompt([{type:'confirm',name:'push',message:'Push to GitHub now?',default:false}]);
  if(push){ const { url } = await inquirer.prompt([{type:'input',name:'url',message:'Git remote URL (ssh/https):'}]); if(url?.trim()){ spawnSync('git',['remote','add','origin',url.trim()],{stdio:'inherit',cwd:dest}); spawnSync('git',['push','-u','origin','main'],{stdio:'inherit',cwd:dest}); } }
  console.log('\nAll set! Next steps:');
  console.log(`cd ${name} && cp .env.example .env && ${manager||'pnpm'} dev`);
})();
