"use strict";
const test=require("node:test");const assert=require("node:assert/strict");const projects=require("../projects.js");const get=id=>projects.find(p=>p.id===id);
test("reorder point and order quantity are calculated",()=>{const r=get("reorder").run({daily:12,lead:5,safety:20,onHand:51,incoming:10,coverage:7});assert.equal(r.rows[1][1],"80");assert.equal(r.rows[2][1],"164");assert.equal(r.rows[3][1],"103");});
test("reorder planner rejects invalid demand and negative inventory",()=>{assert.throws(()=>get("reorder").run({daily:0,lead:5,safety:0,onHand:0,incoming:0,coverage:0}));assert.throws(()=>get("reorder").run({daily:1,lead:-1,safety:0,onHand:0,incoming:0,coverage:0}));});
test("ABC analyzer ranks annual consumption value and rejects empty value",()=>{const r=get("abc").run({items:"A,10,10\nB,5,10"});assert.equal(r.rows.length,2);assert.equal(r.rows[0][0],"A");assert.throws(()=>get("abc").run({items:"A,0,0"}));assert.throws(()=>get("abc").run({items:"A,-1,10"}));});
