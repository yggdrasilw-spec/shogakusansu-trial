// Run only in the integration worktree, after merging the other lanes' manifest.
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const manifest=new URL('../docs/manifest.json',import.meta.url);
const m=JSON.parse(fs.readFileSync(manifest));
for(const file of ['engine.mjs','batches.mjs','ui.mjs','correct-feedback.mjs','style.css','reviewed-choices.mjs','contrast-items.mjs','refutation-items.mjs','diagram-data.mjs','diagram-svg.mjs']){
  const name='checkup/'+file;
  const b=fs.readFileSync(new URL(name,manifest));
  assert.ok(b.equals(fs.readFileSync(new URL(name,import.meta.url))),name+' differs from prototype');
  m.files[name]={bytes:b.length,sha256:sha(b)};
}
m.files=Object.fromEntries(Object.entries(m.files).sort(([a],[b])=>a<b?-1:a>b?1:0));
m.artifact_sha256=sha(JSON.stringify(m.files)+'\n');
fs.writeFileSync(manifest,JSON.stringify(m)+'\n');
console.log(m.artifact_sha256);
