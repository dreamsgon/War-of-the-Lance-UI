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
   dice.addSystem({id,name:name+" · Sculpted",group});
   for(const type of ["d4","d6","d8","d10","d100","d12","d20"]){
    dice.addDicePreset({type,system:id,modelFile:path+"-"+type+".glb"});
   }
  }catch(e){console.error("War of the Lance | Unable to load "+name,e)}
 }));
});
