import {mkdir,writeFile,rename,readFile} from "node:fs/promises";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {photos} from "./content.mjs";
import {photoUrl} from "./render.mjs";
const dir=join(dirname(fileURLToPath(import.meta.url)),"media");await mkdir(dir,{recursive:true});
const manifest=[];
for(const [key,p] of Object.entries(photos)){
 for(const w of [640,1280,1920]){
  const url=photoUrl(p,w),path=join(dir,key+"-"+w+".jpg");
  const res=await fetch(url,{signal:AbortSignal.timeout(35000),headers:{"User-Agent":"OneRoofSiteBuild/1.0"}});
  if(!res.ok||!res.headers.get("content-type")?.startsWith("image/jpeg"))throw Error("Photo download failed: "+key+" "+w+" "+res.status);
  const bytes=Buffer.from(await res.arrayBuffer());
  if(bytes.length<5000||bytes.length>5000000||bytes[0]!==255||bytes[1]!==216)throw Error("Invalid JPEG: "+key+" "+w);
  await writeFile(path+".tmp",bytes);await rename(path+".tmp",path);
  manifest.push({file:key+"-"+w+".jpg",author:p.credit,source:p.source,sha256:createHash("sha256").update(bytes).digest("hex"),size:bytes.length});
 }
}
await writeFile(join(dir,"manifest.json"),JSON.stringify(manifest,null,2));console.log("Validated "+manifest.length+" image variants.");
