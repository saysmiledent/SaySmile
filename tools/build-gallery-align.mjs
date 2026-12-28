import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const js=(await fs.readFile(new URL('src/lib/gallery-alignment.mjs',root),'utf8')).replace(/^export /gm,'');
const template=await fs.readFile(new URL('tools/gallery-align.template.html',root),'utf8');
if(!template.includes('/*__GALLERY_ALIGNMENT_MODULE__*/'))throw Error('Missing algorithm placeholder');
const output=template.replace('/*__GALLERY_ALIGNMENT_MODULE__*/',()=>js);
const path=process.argv[2]||new URL('tools/gallery-align.html',root);
await fs.writeFile(path,output);
console.log('Standalone local-only gallery alignment tool generated.');
