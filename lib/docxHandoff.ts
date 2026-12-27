/** One-use client-side handoff. No document bytes in URLs, no upload. */
export function editorDraftKey(): string {
  const token = typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("converted");
  return token && /^[a-f0-9-]{36}$/.test(token) ? "converted-" + token : "current";
}
function db(): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open("docx-editor", 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains("drafts")) req.result.createObjectStore("drafts"); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function storeConvertedWord(name:string,data:ArrayBuffer):Promise<string> {
  const token=crypto.randomUUID();
  const database=await db();
  try {
    await new Promise<void>((resolve,reject)=>{
      const tx=database.transaction("drafts","readwrite");
      tx.objectStore("drafts").put({name,data,createdAt:Date.now()}, "transfer-"+token);
      tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error);
    });
  } finally { database.close(); }
  return token;
}
export async function takeConvertedWord():Promise<{name:string;data:ArrayBuffer}|null> {
  const key=editorDraftKey();
  if(key==="current")return null;
  const database=await db();
  try {
    return await new Promise((resolve,reject)=>{
      const tx=database.transaction("drafts","readonly");
      const store=tx.objectStore("drafts");
      const storageKey="transfer-"+key.slice("converted-".length);
      let value:{name:string;data:ArrayBuffer}|null=null;
      const req=store.get(storageKey);
      req.onsuccess=()=>{
        const item=req.result;
        if(item?.data instanceof ArrayBuffer && typeof item.name==="string" && Date.now()-item.createdAt<86400000) value=item;
      };
      tx.oncomplete=()=>resolve(value); tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error);
    });
  } finally { database.close(); }
}

export async function clearConvertedWord():Promise<void>{
  const key=editorDraftKey();
  if(key==="current")return;
  const database=await db();
  try{
    await new Promise<void>((resolve,reject)=>{
      const tx=database.transaction("drafts","readwrite");
      tx.objectStore("drafts").delete("transfer-"+key.slice("converted-".length));
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
    });
  }finally{database.close();}
}
