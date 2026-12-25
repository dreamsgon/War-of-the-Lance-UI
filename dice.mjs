import sets from "./sets.mjs";
const group="War of the Lance";
const base="modules/adnd2e-lance-ui/dice/";
Hooks.once("diceSoNiceReady",async dice=>{
 await Promise.all(sets.map(async set=>{
  const {id:key,name,...colors}=set;
  const id="krynn-"+key;
  const path=base+key;
  try {
   await dice.addTexture(id,{name:group+" · "+name,composite:"source-over",source:path+".webp",bump:path+"-relief.webp"});
   await dice.addColorset({...colors,name:id,description:name,category:group,texture:id,outline:colors.edge});
   dice.addSystem({id,name:name+" · Crest d20",group});
   const labels=Array.from({length:20},(_,i)=>String(i+1));
   for(const n of [1,20]) labels[n-1]=path+"-"+n+".webp";
   dice.addDicePreset({system:id,type:"d20",labels,colorset:id,labelScale:0.89});
  }catch(e){console.error("War of the Lance | Unable to load "+name,e)}
 }));
});
