import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
const root=fs.realpathSync(".");
const scope=JSON.parse(fs.readFileSync(path.join(root,"SOURCE_SCOPE.json"),"utf8"));
const paths=scope.paths;
if(!Array.isArray(paths)||paths.length<100||new Set(paths).size!==paths.length) throw new Error("Invalid source scope");
const publicOperatorConfig=n=>n==="public/ads.txt"||/^public\/[^/]+\.txt$/i.test(n)||n==="public/univer-test/render-check.png";
function valid(n){return typeof n==="string"&&!path.isAbsolute(n)&&!n.split("/").includes("..")&&!n.startsWith(".git/")&&n!==".git"&&!n.startsWith("node_modules/")&&!n.startsWith(".next/")&&!n.startsWith("out/")&&!n.startsWith(".source-release/")&&(!n.startsWith(".env")||n===".env.example")&&!publicOperatorConfig(n)}
const names=new Set(paths);
for(const d of ["app","components","lib","i18n","types","public"]){
  for(const name of fs.readdirSync(path.join(root,d),{recursive:true})){
    const n=d+"/"+name.replaceAll("\\","/");
    if(fs.statSync(path.join(root,n)).isFile()&&!publicOperatorConfig(n)&&!names.has(n))throw new Error("New runtime source must be reviewed and added to SOURCE_SCOPE.json: "+n);
  }
}
const release=path.join(root,".source-release");fs.mkdirSync(release,{recursive:true});
const realRelease=fs.realpathSync(release);
if(!realRelease.startsWith(root+path.sep)||fs.lstatSync(release).isSymbolicLink())throw new Error("Unsafe release directory");
const stage=fs.mkdtempSync(path.join(release,"pack-"));
const result=[];
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
try{
  for(const n of paths){
    if(!valid(n))throw new Error("Forbidden path in public source scope");
    const from=path.resolve(root,n);
    if(!from.startsWith(root+path.sep)||fs.lstatSync(from).isSymbolicLink()||!fs.realpathSync(from).startsWith(root+path.sep)||!fs.statSync(from).isFile())throw new Error("Invalid source file: "+n);
    const b=fs.readFileSync(from);
    if(/^(?:app|components|lib|i18n|scripts|types)\//.test(n)||n===".env.example"){
      const text=b.toString("utf8");
      if(/(?:ca-)?pub-[0-9]{8,}|-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})|\bAKIA[0-9A-Z]{16}\b|\bsk-(?:proj-|live-)?[a-zA-Z0-9_-]{20,}|\bAIza[0-9A-Za-z_-]{30,}\b/.test(text))throw new Error("Review possible site/account identifier or credential: "+n);
    }
    const to=path.resolve(stage,n);
    if(!to.startsWith(stage+path.sep))throw new Error("Unsafe staging path");
    fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,b);
    result.push({path:n,bytes:b.length,sha256:sha(b)});
  }
  fs.writeFileSync(path.join(stage,"SOURCE_RELEASE_MANIFEST.json"),JSON.stringify({sourceBase:JSON.parse(fs.readFileSync(path.join(root,"SOURCE-BASE.json"),"utf8")).sourceBase,generatedAt:new Date().toISOString(),fileCount:result.length,files:result},null,2)+"\n");
  const archive=path.join(release,"pandoc2all-open-source.tar.gz");
  const r=spawnSync("tar",["-czf",archive,"-C",stage,"."],{stdio:"inherit"});
  if(r.status!==0)throw new Error("tar failed: "+(r.error?.message||r.status));
  const digest=sha(fs.readFileSync(archive));fs.writeFileSync(archive+".sha256",digest+"  pandoc2all-open-source.tar.gz\n");
  console.log("Source package: "+result.length+" reviewed files, "+fs.statSync(archive).size+" bytes, SHA256 "+digest);
}finally{
  const resolved=fs.realpathSync(stage);
  if(path.dirname(resolved)!==realRelease||!path.basename(resolved).startsWith("pack-"))throw new Error("Staging directory failed containment check");
  fs.rmSync(resolved,{recursive:true,force:true});
}
