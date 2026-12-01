"use strict";
const test=require("node:test");const assert=require("node:assert/strict");const projects=require("../projects.js");const get=id=>projects.find(p=>p.id===id);
test("reorder point and order quantity are calculated",()=>{const r=get("reorder").run({daily:12,lead:5,safety:20,onHand:51,incoming:10,coverage:7});assert.equal(r.rows[1][1],"80");assert.equal(r.rows[2][1],"164");assert.equal(r.rows[3][1],"103");});
test("reorder planner rejects invalid demand and negative inventory",()=>{assert.throws(()=>get("reorder").run({daily:0,lead:5,safety:0,onHand:0,incoming:0,coverage:0}));assert.throws(()=>get("reorder").run({daily:1,lead:-1,safety:0,onHand:0,incoming:0,coverage:0}));});
test("ABC analyzer ranks annual consumption value and rejects empty value",()=>{const r=get("abc").run({items:"A,10,10\nB,5,10"});assert.equal(r.rows.length,2);assert.equal(r.rows[0][0],"A");assert.throws(()=>get("abc").run({items:"A,0,0"}));assert.throws(()=>get("abc").run({items:"A,-1,10"}));});

test("slow-mover review calculates cover and flags no-demand stock",()=>{const r=get("slow-movers").run({items:"RICE,40,2,100\nSEASONAL,25,0,220",threshold:15});assert.equal(r.rows[0][1],"20 days");assert.equal(r.rows[0][3],"Review slow-moving stock");assert.equal(r.rows[1][1],"No demand");assert.equal(r.rows[1][3],"No recent demand");});
test("slow-mover review validates threshold, duplicate SKUs and numeric inputs",()=>{assert.throws(()=>get("slow-movers").run({items:"A,10,2,5",threshold:0}),/threshold/);assert.throws(()=>get("slow-movers").run({items:"A,10,2,5\na,5,1,3",threshold:30}),/Duplicate SKU/);assert.throws(()=>get("slow-movers").run({items:"A,-1,2,5",threshold:30}));});

test("reorder planner is not thrown off by floating-point noise (1.1 x 50 is 55, not 56)",()=>{
  const r=get("reorder").run({daily:1.1,lead:50,safety:0,onHand:0,incoming:0,coverage:0});
  assert.equal(r.rows[1][1],"55");
  assert.equal(r.rows[2][1],"55");
});
test("ABC analyzer rejects duplicate SKUs, case-insensitively",()=>{
  assert.throws(()=>get("abc").run({items:"A,5,5\na,1,1"}),/Duplicate SKU/);
});
test("ABC analyzer keeps documented class boundaries",()=>{
  const r=get("abc").run({items:"A,80,1\nB,15,1\nC,5,1"});
  assert.deepEqual(r.rows.map(row=>row[3]),["A","B","C"]);
});
