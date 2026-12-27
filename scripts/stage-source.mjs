import fs from "node:fs";
import path from "node:path";
const root=fs.realpathSync(".");
const archive=path.join(root,".source-release","pandoc2all-open-source.tar.gz");
const dest=path.join(root,"out","source");
if(!fs.existsSync(archive)||!fs.existsSync(path.join(root,"out","open-source","index.html")))throw new Error("Build and corresponding source package must exist before staging.");
fs.mkdirSync(dest,{recursive:true});
for(const suffix of ["",".sha256"])fs.copyFileSync(archive+suffix,path.join(dest,"pandoc2all-open-source.tar.gz"+suffix));
console.log("Local audited source archive staged for validation at /source/pandoc2all-open-source.tar.gz");
