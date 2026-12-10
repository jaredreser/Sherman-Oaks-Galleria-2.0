// Use the document's ID index without retaining stale nodes when a panel is
// rebuilt. Keep the original HUD-root scope, including its exclusion of itself.
export function createHudLookup(root){
 const doc=root.ownerDocument;
 return id=>{
  const node=doc.getElementById(id);
  return node&&node!==root&&root.contains(node)?node:null;
 };
}

// Nearby actions are still evaluated on every movement update. Only redundant
// DOM writes are skipped, so text, button eligibility and focus remain current.
export function setHudProperty(node,name,value){
 if(node[name]!==value)node[name]=value;
}
export function setHudAttribute(node,name,value){
 if(node.getAttribute(name)!==value)node.setAttribute(name,value);
}
