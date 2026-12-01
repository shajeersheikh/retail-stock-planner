"use strict";

// Round away float noise (1.1*50 = 55.00000000000001) before taking the ceiling.
const ceil = value => Math.ceil(Number(value.toFixed(6)));

const quantity = (key, label, value, extra = {}) => ({key, label, value, type: "number", min: 0, step: "any", ...extra});
const area = (key, label, value, hint) => ({key, label, value, hint, type: "textarea"});
const choice = (key, label, value, options) => ({key, label, value, options, type: "select"});
const money = value => value.toLocaleString("en-PK", {style:"currency", currency:"PKR", maximumFractionDigits:2});
const number = value => new Intl.NumberFormat("en", {maximumFractionDigits:2}).format(value);
const date = value => value.toISOString().slice(0,10);

function lines(text, columns) {
  const records = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (!records.length) throw Error("Enter at least one row.");
  return records.map((line, index) => {
    const fields = line.split(",").map(value => value.trim());
    if (fields.length !== columns || fields.some(value => value === "")) throw Error("Check the values in row " + (index + 1) + ".");
    return fields;
  });
}

function amount(text) {
  const value = Number(text);
  if (!Number.isFinite(value) || value < 0) throw Error("Use valid, nonnegative amounts.");
  return value;
}

function parseDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw Error("Use a date in YYYY-MM-DD format.");
  const value = new Date(text + "T00:00:00Z");
  if (!Number.isFinite(+value) || date(value) !== text) throw Error("Enter a valid calendar date.");
  return value;
}

const projects = [
  {
    id:"reorder",group:"Retail",title:"Stock Reorder Planner",
    description:"Calculate the reorder point and suggested purchase quantity using average demand, lead time and a safety-stock buffer.",
    fields:[quantity("daily","Average daily demand",12),quantity("lead","Supplier lead time (days)",5),quantity("safety","Safety stock",20),quantity("onHand","Stock on hand",51),quantity("incoming","Incoming purchase quantity",10),quantity("coverage","Additional coverage after lead time (days)",7)],
    run({daily,lead,safety,onHand,incoming,coverage}){
      if (![daily,lead,safety,onHand,incoming,coverage].every(value => Number.isFinite(value) && value >= 0)) throw Error("Enter valid, non-negative inventory values.");
      if (daily <= 0) throw Error("Average daily demand must be greater than zero.");
      const reorderPoint = ceil(daily*lead+safety);
      const position = onHand+incoming;
      const target = ceil(daily*(lead+coverage)+safety);
      const order = position <= reorderPoint ? Math.max(0,target-position) : 0;
      return {headers:["Metric","Units"],rows:[["Inventory position",number(position)],["Reorder point",number(reorderPoint)],["Target level",number(target)],["Suggested order",number(order)]]};
    }
  },
  {
    id:"abc",group:"Retail",title:"ABC Inventory Analyzer",
    description:"Rank SKUs by annual consumption value. Items that cross a cutoff stay in the class they started in. Default cutoffs are 80% for A and 95% for B.",
    fields:[area("items","SKU activity","RICE-5KG,800,1400\nOIL-1L,500,490\nSOAP,900,80\nTEA,230,250\nSALT,160,70","SKU, annual quantity, unit cost (PKR).")],
    run({items}){
      const parsed = lines(items,3);
      const seen = new Set();
      for (const [sku] of parsed) {
        const key = sku.toLowerCase();
        if (seen.has(key)) throw Error("Duplicate SKU: "+sku+".");
        seen.add(key);
      }
      const records = parsed.map(([sku,volume,cost])=>[sku,amount(volume)*amount(cost)]).sort((left,right)=>right[1]-left[1]);
      const total = records.reduce((sum,row)=>sum+row[1],0);
      if (!total) throw Error("At least one SKU must have positive annual value.");
      let cumulative=0;
      return {headers:["SKU","Annual value","Cumulative","Class"],rows:records.map(([sku,value])=>{
        const previous = cumulative/total;
        const tier = previous < 0.8 ? "A" : previous < 0.95 ? "B" : "C";
        cumulative += value;
        return [sku,money(value),number(100*cumulative/total)+"%",tier];
      })};
    }
  }
  ,{
    id:"slow-movers",group:"Retail",title:"Slow-Moving Stock Review",
    description:"Screen SKUs by days of stock cover and estimated inventory value to highlight items that may need replenishment or review.",
    fields:[area("items","SKU stock snapshot","RICE-5KG,40,2,1400\nOIL-1L,18,1.5,490\nSEASONAL,25,0,220","SKU, quantity on hand, average daily demand, unit cost (PKR). Use 0 demand when there has been no recent movement."),quantity("threshold","Slow-moving threshold (days)",30,{min:1})],
    run({items,threshold}){
      if(!Number.isFinite(threshold)||threshold<=0) throw Error("Slow-moving threshold must be greater than zero days.");
      const records=lines(items,4).map(([sku,stock,demand,cost],index)=>{
        const quantity=amount(stock),daily=amount(demand),unitCost=amount(cost);
        return {sku,quantity,daily,unitCost,index};
      });
      const seen=new Set();
      for(const item of records){
        const key=item.sku.toLowerCase();
        if(seen.has(key)) throw Error("Duplicate SKU: "+item.sku+".");
        seen.add(key);
      }
      const rows=records.map(item=>{
        const cover=item.daily===0?null:item.quantity/item.daily;
        const status=item.daily===0?"No recent demand":cover>threshold?"Review slow-moving stock":"Within threshold";
        return [item.sku,cover===null?"No demand":number(cover)+" days",money(item.quantity*item.unitCost),status];
      });
      return {headers:["SKU","Days of cover","Estimated stock value","Review status"],rows};
    }
  }

];

if (typeof module !== "undefined") module.exports = projects;
