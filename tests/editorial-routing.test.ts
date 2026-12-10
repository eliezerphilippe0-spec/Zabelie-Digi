import test from "node:test";
import assert from "node:assert/strict";
import { editorialLangFromPath, editorialLanguagePath } from "../lib/editorial-routing";
import { metaLangue } from "../lib/langue-url";
test("seules les pages éditoriales publiques reçoivent une URL traduite",()=>{
  assert.equal(editorialLanguagePath("/aide","ht"),"/ht/aide");
  assert.equal(editorialLanguagePath("/en/recharges","es"),"/es/recharges");
  for(const path of ["/admin","/api/checkout","/en/admin","/mes-achats","/en/aide/secret"]) {
    assert.equal(editorialLanguagePath(path,"ht"),null);
    assert.equal(editorialLangFromPath(path),undefined);
  }
  assert.equal(editorialLangFromPath("/ht/aide"),"ht");
  assert.equal(editorialLangFromPath("/zz/aide"),undefined);
  // /en/aide reste servie, mais n'est ni canonique ni annoncée (lib/langue-url.ts).
  const en=metaLangue("/aide","en");
  assert.equal(en.alternates.canonical,"/fr/aide");
  assert.deepEqual(en.robots,{index:false,follow:true});
  assert.deepEqual(Object.keys(en.alternates.languages).sort(),["fr","ht","x-default"]);
  assert.equal(en.alternates.languages["x-default"],"/fr/aide");
  const ht=metaLangue("/aide","ht");
  assert.equal(ht.alternates.canonical,"/ht/aide");
  assert.equal(ht.robots,undefined);
});
