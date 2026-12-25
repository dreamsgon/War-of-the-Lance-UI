const id="adnd2e-lance-ui";
const packs={encounters:"Scenes",cast:"Cast",guide:"Room keys",tools:"GM tools"};
const guides=[
 ["dragonlance-adventures","Dragonlance Adventures","M12 2l3 6-3 11L9 8zM8 10L2 7l4 7 5 3m5-7 6-3-4 7-5 3M12 18v4"],
 ["classic-folio","Fiend Folio","M4 4l5 5h6l5-5-2 10-6 6-6-6zM8 12l2 1m6-1-2 1"],
 ["classic-mm1","Monster Manual I","book"],
 ["classic-mm2","Monster Manual II","book"],
 ["classic-mm2-extra","Monster Manual II Supplement","book"],
 ["lost-mythologies","Lost Mythologies","M2 9l10-6 10 6zM3 21h18M5 18h14M7 11v5m5-5v5m5-5v5"],
 ["manual-planes","Manual of the Planes","M12 2l9 10-9 10-9-10zM12 7l4 5-4 5-4-5z"],
 ["monster-cards","Monster Cards","M7 6h12v15H7zM4 17L2 5l12-3M13 10l2 3-2 3-2-3z"],
 ["planescape","Planescape","M12 3a9 9 0 1 0 .1 0M16 8l-2 6-6 2 2-6z"]
];
function toggleDesk(){
 if(!game.user.isGM)return false;
 game.settings.set(id,"showPanel",!game.settings.get(id,"showPanel"));
 return true;
}
Hooks.once("init",()=>{
 game.settings.register(id,"showPanel",{name:"Show War of the Lance GM panel",hint:"GM only. Toggle with Alt+Shift+L or rebind in Configure Controls.",scope:"client",config:true,type:Boolean,default:true,onChange:mount});
 game.keybindings.register(id,"toggleDesk",{name:"Toggle War of the Lance GM panel",restricted:true,editable:[{key:"KeyL",modifiers:["Alt","Shift"]}],onDown:toggleDesk});
 game.settings.register(id,"style",{name:"War of the Lance appearance",scope:"client",config:true,type:String,choices:{night:"Night watch",day:"Parchment",off:"Foundry default"},default:"night",onChange:mount});
});
function mount(){
 if(game.system.id!=="adnd2e")return;
 controller.abort();controller=new AbortController(); document.querySelector("#lance-desk")?.remove();
 const mode=game.settings.get(id,"style");
 document.body.dataset.lance=mode;
 if(mode==="off"||!game.user.isGM||!game.settings.get(id,"showPanel"))return;
 const host=document.createElement("aside");
 host.id="lance-desk";
 host.setAttribute("aria-label","War of the Lance GM controls");
 host.innerHTML=`<div class="l-head"><span class="l-moons" aria-hidden="true"><i></i><i></i><i></i></span><strong title="Drag to move · Double-click to reset">War of the Lance</strong><button data-theme title="Switch palette" aria-label="Switch palette">◐</button><button data-fold title="Collapse or expand" aria-label="Collapse or expand">−</button><button data-hide title="Hide panel · Alt+Shift+L to restore" aria-label="Hide panel">×</button></div><div class="l-body"><div class="l-rule">DRAGONLANCE CLASSICS</div><nav></nav><section hidden><input type="search" placeholder="Search this book…" aria-label="Filter compendium"><div class="l-list"></div></section></div>`;
 document.body.append(host);
 const q=s=>host.querySelector(s), body=q(".l-body"), panel=q("section"), filter=q("input"), list=q(".l-list");
 const key=id+"."+game.world.id;
 const save=()=>localStorage.setItem(key,JSON.stringify([host.offsetLeft,host.offsetTop,body.hidden]));
 function place(x,y){
 host.style.left=Math.max(0,Math.min(x,innerWidth-host.offsetWidth))+"px";
 host.style.top=Math.max(0,Math.min(y,innerHeight-host.offsetHeight))+"px";
 }
 function fold(v){body.hidden=v;q("[data-fold]").textContent=v?"+":"−";q("[data-fold]").setAttribute("aria-expanded",String(!v))}
 let state;
 try{state=JSON.parse(localStorage.getItem(key))}catch{}
 if(state){fold(state[2]);place(...state)}else{fold(innerWidth<1000);place(115,115)}
 q("[data-fold]").onclick=()=>{fold(!body.hidden);place(host.offsetLeft,host.offsetTop);save()};
 q("[data-hide]").onclick=toggleDesk;
 q("[data-theme]").onclick=()=>game.settings.set(id,"style",mode==="night"?"day":"night");
 const handle=q("strong");
 handle.onpointerdown=e=>{
  if(e.button!==0)return;
  handle.setPointerCapture(e.pointerId);
  const dx=e.clientX-host.offsetLeft,dy=e.clientY-host.offsetTop;
  handle.onpointermove=v=>place(v.clientX-dx,v.clientY-dy);
  handle.onlostpointercapture=()=>{handle.onpointermove=null;save()};
 };
 handle.ondblclick=()=>{place(115,115);save()};
 const resize=()=>place(host.offsetLeft,host.offsetTop);
 window.addEventListener("resize",resize,{signal:controller.signal});
 const books=document.createElement("details");
 books.className="l-guides";
 books.open=localStorage.getItem(key+".guides")!=="closed";
 books.innerHTML='<summary class="l-rule">Field guides<span aria-hidden="true">›</span></summary>';
 const book="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14";
 for(const [slug,title,art] of guides){
  const mod=game.modules.get("adnd2e-"+slug);
  if(!mod?.active)continue;
  const button=document.createElement("button");
  button.type="button";
  button.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${art==="book"?book:art}"/></svg><span>${title}</span>`;
  button.onclick=()=>{
   if(typeof mod.api?.openGuide==="function")mod.api.openGuide();
   else ui.notifications.warn(title+" is not ready. Check the module in Manage Modules.");
  };
  books.append(button);
 }
 if(books.childElementCount>1){
  body.append(books);
  books.ontoggle=()=>{localStorage.setItem(key+".guides",books.open?"open":"closed");resize()};
  resize();
 }
 let selected="";
 for(const [name,label] of Object.entries(packs)){
  const b=document.createElement("button");b.textContent=label;q("nav").append(b);
  b.onclick=async()=>{
   selected=selected===name?"":name;
   for(const el of q("nav").children)el.setAttribute("aria-pressed",String(selected!==""&&el===b));
   panel.hidden=!selected;if(!selected)return;
   filter.value="";filter.oninput=null;list.textContent="Loading…";
   try{
    const pack=game.packs.get("adnd2e-lanceclassics."+name);
    if(!pack)throw Error("Enable Dragonlance Classics (DLC1 DLC2 DLC3) in Manage Modules.");
    const index=await pack.getIndex();
    if(selected!==name)return;
    const docs=Array.from(index.values()).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
    const render=()=>{
     list.replaceChildren();
     for(const doc of docs){
      if(!doc.name.toLowerCase().includes(filter.value.toLowerCase()))continue;
      const row=document.createElement("button");row.textContent=doc.name;
      row.onclick=async()=>{try{const d=await pack.getDocument(doc._id);d.sheet.render(true)}catch(e){ui.notifications.warn(e.message)}};
      list.append(row);
     }
     if(!list.children.length)list.textContent="No matching entries";
     list.scrollTop=0;resize();
    };
    filter.oninput=render;render();filter.focus();
   }catch(e){list.textContent=e.message;resize()}
  };
 }
}
let controller=new AbortController();
Hooks.once("ready",mount);


