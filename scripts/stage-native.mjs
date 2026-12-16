// Stage bundled web assets without depending on a live website.
import {cp,mkdir,rm,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),dest=new URL('native-web/',root);
await rm(dest,{recursive:true,force:true});await mkdir(dest,{recursive:true});
await cp(new URL('app/v04/',root),new URL('app/v04/',dest),{recursive:true,filter:src=>!src.endsWith('.test.mjs')});
for(const path of ['privacy.html','site.css','fairness-site.css','assets','apple-touch-icon.png'])await cp(new URL(path,root),new URL(path,dest),{recursive:true});
await writeFile(new URL('index.html',dest),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rheo</title><script>location.replace("./app/v04/?tab=trust")</script><a href="./app/v04/?tab=trust">Open Rheo</a></html>');
