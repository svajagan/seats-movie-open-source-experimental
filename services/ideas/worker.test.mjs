import test from "node:test";
import assert from "node:assert/strict";
import worker, { trusted } from "./worker.mjs";
const origin = "https://svajagan.github.io";
const valid = {name:"Maya",text:"Help us find three adjacent seats.",consent:true};
let stored = "";
const env = {BUCKET:{head:async()=>null,get:async()=>stored ? {etag:"a", json:()=>JSON.parse(stored)}:null,
  put:async (_,data) => { stored=data; return {}; }}};
const send = (input, from=origin) => worker.fetch(new Request("https://example.org/ideas", {
  method:"POST",headers:{Origin:from,"CF-Connecting-IP":"192.0.2.3"},body:JSON.stringify(input)
}),env);
test("rejects invalid origin, PII, markup, honeypot, missing consent and oversized text",async()=>{
  assert.equal((await send(valid,"https://example.org")).status,403);
  for (const edit of [{name:"@user"},{text:"message abc@example.com"},{text:"https://spam.test"}, {text:"<script>alert(1)"},{text:"a".repeat(4200)},{website:"robot"},{consent:false}])
    assert.equal((await send({...valid,...edit})).status,400);
  assert.equal(stored,"");
});
test("accepts public credit, limits repeat requests and protects the queue",async()=>{
  assert.equal((await send(valid)).status,202);
  assert.equal((await send(valid)).status,409);
  assert.equal((await send({...valid,text:"Try larger seat controls."})).status,429);
  assert.ok(!stored.includes("192.0.2.3"));
  for(const path of ["/queue","/ack"]) assert.equal((await worker.fetch(new Request("https://example.org"+path),env)).status,401);
});
test("only the pinned GitHub workflow can read submissions",async()=>{
  const pair = await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"}, true, ["sign","verify"]);
  const jwk = await crypto.subtle.exportKey("jwk",pair.publicKey);
  const keys = async()=>Response.json({keys:[{...jwk,kid:"test"}]});
  const enc = x=>Buffer.from(JSON.stringify(x)).toString("base64url");
  const now = Math.floor(Date.now()/1000);
  const repo="svajagan/seats-movie-open-source-experimental";
  const base={aud:"seats-ideas-1485095049",iss:"https://token.actions.githubusercontent.com",repository_id:"1485095049",repository:repo,ref:"refs/heads/main",event_name:"schedule",workflow_ref:repo+"/.github/workflows/ideas.yml@refs/heads/main",nbf:now-5,exp:now+300};
  for (const edit of [{},{exp:now-1},{repository:"other"},{event_name:"pull_request"},{workflow_ref:"other"},{aud:"other"}]){
    const body=enc({alg:"RS256",kid:"test"})+"."+enc({...base,...edit});
    const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,Buffer.from(body));
    assert.equal(await trusted(body+"."+Buffer.from(sig).toString("base64url"),keys),!Object.keys(edit).length);
  }
});

test("a submission reaches the importer with its public credit and leaves the queue after acknowledgement", async t => {
  const { publish } = await import("../../scripts/publish-ideas.mjs");
  const bucket = {
    get: async () => bucket.data ? {etag:"v1",json:()=>JSON.parse(bucket.data)} : null,
    put: async (key, data) => { bucket.data=data; return {}; }
  };
  const submit = await worker.fetch(new Request("https://example.org/ideas", {
    method:"POST", headers:{Origin:origin}, body:JSON.stringify(valid)
  }),{BUCKET:bucket});
  assert.equal(submit.status,202);
  const receipt=await submit.json();
  const pair=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:2048,
    publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
  const jwk=await crypto.subtle.exportKey("jwk",pair.publicKey);
  const encode=value=>Buffer.from(JSON.stringify(value)).toString("base64url");
  const now=Math.floor(Date.now()/1000);
  const repo="svajagan/seats-movie-open-source-experimental";
  const body=encode({alg:"RS256",kid:"test"})+"."+encode({
    aud:"seats-ideas-1485095049",iss:"https://token.actions.githubusercontent.com",repository_id:"1485095049",
    repository:repo,ref:"refs/heads/main",event_name:"schedule",nbf:now-1,exp:now+300,
    workflow_ref:repo+"/.github/workflows/ideas.yml@refs/heads/main"
  });
  const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",pair.privateKey,Buffer.from(body));
  const identity=body+"."+Buffer.from(signature).toString("base64url");
  t.mock.method(globalThis, "fetch", async (url,options)=>{
    assert.equal(url,"https://token.actions.githubusercontent.com/.well-known/jwks");
    assert.equal(options.redirect,"manual");
    return Response.json({keys:[{...jwk,kid:"test"}]});
  });
  const delivered=[];
  async function request(url, token, data) {
    if (url.startsWith("https://api.github.com/")) {
      assert.equal(token,"fixture");
      if (!data) return [];
      delivered.push(data);
      return {number:1};
    }
    const response=await worker.fetch(new Request(url,{method:data?"POST":"GET",
      headers:{Authorization:"Bearer "+token},body:data?JSON.stringify(data):undefined}),{BUCKET:bucket});
    assert.equal(response.status,200);
    return response.json();
  }
  const queue=()=>request("https://example.org/queue",identity);
  await publish(await queue(), request, "fixture", identity);
  assert.equal(delivered.length,1);
  assert.ok(delivered[0].title.includes(valid.name));
  assert.ok(delivered[0].body.includes(valid.text));
  assert.ok(delivered[0].body.includes(receipt.id));
  assert.deepEqual(await queue(),[]);
});
