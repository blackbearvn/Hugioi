'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ts=require('typescript');
function load(file){
  const env={exports:{},Headers,Request,TextDecoder,Uint8Array,require:name=>{
    if(name==='./game.bundle.mjs')return require('../server/errors.js');
    throw Error('Unexpected dependency '+name);
  }};
  const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(code,env);return env.exports;
}
test('Edge router nhận đúng prefix/phương thức cho giao du chính thức',()=>{
  const {routeOf}=load('supabase/functions/api/http.ts');
  for(const prefix of ['','/api','/api/v1','/functions/v1/api'])for(const domain of ['partner','arena','sect']){
    assert.equal(routeOf('GET',prefix+'/social/'+domain)?.name,domain);
    assert.equal(routeOf('POST',prefix+'/social/'+domain)?.name,domain==='sect'?undefined:domain);
    assert.equal(routeOf('PUT',prefix+'/social/'+domain),null);
  }
});
test('Edge quota áp hạn mức giao du cho từng tài khoản và hồi lại theo thời gian',()=>{
  const {createEdgeRateLimiter}=load('supabase/functions/api/api-rate-limit.ts');
  let now=0;const limiter=createEdgeRateLimiter({clock:()=>now});
  for(let i=0;i<12;i++)assert.equal(limiter.take('a',['partner','arena','sect'][i%3]).ok,true);
  assert.equal(limiter.take('a','partner').ok,false);
  assert.equal(limiter.take('b','partner').ok,true);
  now+=2000;assert.equal(limiter.take('a','arena').ok,true);
});
