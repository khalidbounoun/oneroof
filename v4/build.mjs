import {mkdir,writeFile,readFile,cp,rm,access} from "node:fs/promises";
import {join,dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {pages,photos,company} from "./content.mjs";
import {render} from "./render.mjs";
const root=dirname(fileURLToPath(import.meta.url));
const prod=process.argv.includes("--production");
const local=prod||process.argv.includes("--local-photos");
const out=join(root,"dist");
if(prod){
 const missing=["email","phone","registeredName","legalForm","registeredOffice","rc","ice"].filter(k=>!company[k]);
 if(missing.length||!company.contentApproved||!company.photosApproved||!company.assets.length)throw Error("Release blocked: confirm company data, editorial content, photo rights and at least one real asset before production. Missing: "+missing.join(", "));
}
if(local)for(const key of Object.keys(photos))for(const w of [640,1280,1920])await access(join(root,"media",key+"-"+w+".jpg"));
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
await cp(join(root,"assets"),join(out,"assets"),{recursive:true});
if(local)await cp(join(root,"media"),join(out,"assets","photos"),{recursive:true});
if(company.assets.length){await cp(join(root,"owned-assets"),join(out,"owned-assets"),{recursive:true});}
for(const p of pages){
 const folder=join(out,p.slug);await mkdir(folder,{recursive:true});
 await writeFile(join(folder,"index.html"),render(p,{local,prod,profile:company}));
}
await writeFile(join(out,"robots.txt"),prod?"User-agent: *\nAllow: /\nSitemap: "+company.domain+"/sitemap.xml\n":"User-agent: *\nDisallow: /\n");
if(prod){await writeFile(join(out,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>"<url><loc>"+company.domain+"/"+(p.slug?p.slug+"/":"")+"</loc></url>").join("")+"</urlset>");}
await writeFile(join(out,".htaccess"),"Options -Indexes\nDirectoryIndex index.html\n<IfModule mod_headers.c>\nHeader always set X-Content-Type-Options nosniff\nHeader always set Referrer-Policy strict-origin-when-cross-origin\nHeader always set X-Frame-Options SAMEORIGIN\n</IfModule>\n");
console.log("Built "+pages.length+" pages to "+out+" ("+(prod?"production":"preview")+")");
