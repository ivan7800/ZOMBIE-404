// Original interior props: preserve the 64px atlas, logical foot and existing frame IDs.
export const INTERIOR_FIXTURES = Object.freeze({
  "fabrica": [
    "press",
    "workbench",
    "motor"
  ],
  "refugio_oculto": [
    "cot",
    "supplies",
    "table"
  ],
  "casa": [
    "sofa",
    "tv",
    "table"
  ],
  "masoveria": [
    "table",
    "cupboard",
    "supplies"
  ],
  "tunel": [
    "pipes",
    "motor",
    "supplies"
  ],
  "hospital": [
    "hospitalbed",
    "medical",
    "monitor"
  ],
  "estacion": [
    "bench",
    "tickets",
    "luggage"
  ],
  "cementerio": [
    "altar",
    "cupboard",
    "bench"
  ],
  "farmacia": [
    "medical",
    "pharmacy",
    "counter"
  ],
  "mercado": [
    "counter",
    "produce",
    "shelves"
  ],
  "taller": [
    "workbench",
    "car",
    "tools"
  ],
  "central": [
    "console",
    "rack",
    "motor"
  ],
  "laboratorio": [
    "lab",
    "monitor",
    "centrifuge"
  ],
  "repetidor": [
    "rack",
    "radio",
    "console"
  ],
  "evacuacion": [
    "luggage",
    "radio",
    "cot"
  ]
});
const PALETTES = {
  "wood": [
    "#403329",
    "#65513b",
    "#92744e",
    "#bda27a"
  ],
  "steel": [
    "#303b3b",
    "#4b5c59",
    "#788980",
    "#b0b6a1"
  ],
  "cloth": [
    "#39463b",
    "#596a54",
    "#849075",
    "#b0af88"
  ],
  "medical": [
    "#435552",
    "#70827b",
    "#a9b5a4",
    "#d0d1b3"
  ],
  "electronic": [
    "#292d30",
    "#424a48",
    "#636e65",
    "#9a9c83"
  ],
  "rust": [
    "#482f29",
    "#7c5039",
    "#a67950",
    "#c4a372"
  ]
};
export function paintInteriorFixture(p,site,variant){
 if(!Object.hasOwn(INTERIOR_FIXTURES,site)||!Number.isInteger(variant)||variant<0||variant>2)throw new RangeError("Invalid interior fixture");
 const kind=INTERIOR_FIXTURES[site][variant];
 if(kind==="car")return false;
 const {wood,steel,cloth,medical,electronic,rust}=PALETTES;
 const dark="#232a27",paper="#c0b38b",red="#ad5848",green="#86b69b";
 const seed=Object.keys(INTERIOR_FIXTURES).indexOf(site);
 const accent=["#9c7854","#7b927b","#a48e62"][variant];
 const slab=(x,y,w,d,h,pal)=>p.slab(x,y,w,d,h,pal);
 const box=(c,x,y,w=1,h=1)=>p.box(c,x,y,w,h);
 const line=(c,x,y,X,Y,size=1)=>p.line(c,x,y,X,Y,size);
 const poly=(c,pts)=>p.poly(c,pts);
 const leg=(x,y,h)=>{line(dark,x,y,x,y-h,2);line(steel[2],x+1,y-1,x+1,y-h);};
 const shelf=(y,pal)=>{line(pal[0],22,y,32,y+5,2);line(pal[3],22,y-1,32,y+4);};
 const goods=(y,medicalGoods=false)=>{for(let i=0;i<4;i++){const x=23+i*2,yy=y+Math.floor(i/2);if((seed+i+variant)%5===0)continue;box(medicalGoods?["#c7c5a5",green,"#9f6250"][i%3]:[accent,"#a69b71","#7c8971"][i%3],x,yy,2,3);box(dark,x,yy+1,2);}};
 const screen=(x,y)=>{box(dark,x,y,8,6);box("#4c6b62",x+1,y+1,6,4);line("#a1b29a",x+2,y+2,x+5,y+2);box(green,x+6,y+4);};
 const tabletop=(pal=wood)=>{leg(23,45,11);leg(39,45,11);leg(32,50,11);slab(32,39,11,5,2,pal);};
 const bed=(pal)=>{leg(22,45,7);leg(40,45,7);leg(32,50,7);slab(32,44,12,6,2,steel);slab(32,41,11,5,3,pal);poly("#c5c2a4",[[21,32],[25,30],[31,33],[27,35]]);line(pal[1],28,36,35,39);line(pal[3],29,35,36,38);};
 const cabinet=(pal=wood)=>{slab(32,49,10,5,14,pal);for(let i=0;i<3;i++){shelf(35+i*4,pal);goods(32+i*4,pal===medical);}line(pal[0],32,35,32,49);line(pal[3],33,37,41,33);box(pal[3],35,42,2);};
 poly("#111819aa",[[18,49],[31,42],[46,49],[33,55]]);
 switch(kind){
 case "hospitalbed":case "cot":
  bed(kind==="hospitalbed"?medical:cloth);
  if(kind==="hospitalbed"){line(steel[3],42,46,42,26);line(steel[2],39,27,45,27);box("#9eb6a5",39,28,2,5);line("#869f91",40,33,38,38);}
  else{poly(accent,[[27,35],[35,31],[42,35],[34,40]]);line(wood[0],29,36,35,39);}
  break;
 case "sofa":
  slab(32,49,12,5,4,wood);slab(32,45,11,5,4,cloth);slab(25,41,5,3,7,cloth);slab(36,38,5,2,7,cloth);line(cloth[0],31,35,31,42);box(cloth[3],28,36,3,2);line(cloth[0],26,40,31,42);line(cloth[3],34,40,38,38);box(wood[0],39,45,2,2);break;
 case "tv":
  slab(32,49,10,5,9,wood);slab(32,39,8,4,7,electronic);screen(25,28);box(steel[3],35,33,2);line(steel[2],31,23,26,18);line(steel[2],31,23,36,18);break;
 case "table":case "workbench":case "lab":case "counter":case "tools":
  tabletop(kind==="table"?wood:kind==="lab"?medical:steel);
  if(kind==="table"){poly(paper,[[23,33],[28,31],[32,33],[27,35]]);box(accent,34,32,3,3);box("#6e5a40",34,32,2);}
  else if(kind==="lab"){for(let i=0;i<3;i++){box("#537f78",24+i*3,29+i%2,2,5);box(medical[3],24+i*3,28+i%2,2);}slab(38,35,3,2,4,medical);box(dark,37,29,3,2);}
  else if(kind==="counter"){slab(37,36,4,2,4,electronic);box(green,35,29,4,2);poly(paper,[[24,33],[28,31],[32,33],[28,35]]);}
  else{line(steel[3],23,33,30,36,2);box(rust[2],31,33,3,2);line(rust[3],34,33,39,35,2);box(dark,38,35,3,2);if(kind==="tools"){slab(27,34,4,2,3,rust);line(steel[3],25,29,29,29);}}
  break;
 case "cupboard":case "medical":case "pharmacy":case "shelves":case "produce":case "supplies":
  cabinet(kind==="medical"||kind==="pharmacy"?medical:kind==="shelves"?steel:wood);
  if(kind==="medical"){box(paper,35,38,5,4);box(red,37,38,1,4);box(red,36,39,3,1);}
  if(kind==="pharmacy"){box(medical[3],34,33,7,3);box(green,37,33,1,3);box(green,36,34,3);}
  if(kind==="produce"){for(let i=0;i<5;i++)box(["#a57d45","#848e4f","#bd9960"][i%3],23+i*2,40+Math.floor(i/2),2,2);}
  if(kind==="supplies"){slab(41,49,4,2,4,rust);box(paper,39,42,3,2);}
  if(kind==="cupboard"){line(wood[1],22,35,22,44,2);box(wood[3],28,40,2);}
  break;
 case "press":case "motor":case "centrifuge":case "pipes":
  slab(32,49,11,5,6,steel);
  if(kind==="press"){leg(24,41,13);leg(39,41,13);slab(32,29,10,5,3,rust);line(steel[2],32,28,32,38,3);box(red,37,35,3,2);}
  else if(kind==="motor"){slab(32,42,8,4,7,rust);for(let i=0;i<4;i++)line(dark,25+i*3,33+i,25+i*3,38+i);box(steel[3],35,32,4,3);line(dark,38,39,43,43,2);}
  else if(kind==="centrifuge"){slab(32,42,7,4,5,medical);poly("#465e5b",[[25,31],[32,27],[39,31],[32,35]]);line("#a1b4a9",26,31,32,28);box(green,31,31,2,2);box(red,37,35,2);box(dark,33,38,4,2);box(green,34,38,2);line(medical[3],26,35,29,37);}
  else{for(let i=0;i<3;i++){line(steel[1],22+i*5,42,22+i*5,29,3);line(steel[3],23+i*5,41,23+i*5,30);line(steel[2],22+i*5,29,29+i*5,32,2);}box(red,30,32,4,2);}
  break;
 case "monitor":case "rack":case "radio":case "console":case "tickets":
  slab(32,49,10,5,kind==="rack"?15:9,electronic);
  if(kind==="rack"){for(let i=0;i<4;i++){line(dark,23,30+i*4,32,34+i*4,2);box(i%2?green:red,25,32+i*4,2);box(steel[2],29,33+i*4,2);}}
  else if(kind==="radio"){slab(32,39,7,4,4,steel);box(dark,26,33,7,3);box(green,27,33,4);line(steel[3],38,32,38,18);line(steel[2],38,18,42,17);box(red,35,35,2);}
  else{screen(24,29);poly(steel[2],[[24,37],[30,34],[37,38],[31,41]]);for(let i=0;i<4;i++)box(dark,26+i*2,37+i%2);if(kind==="monitor"){line(steel[2],40,46,40,28,2);box(green,37,27,5,3);}if(kind==="tickets")box(paper,35,39,4,2);}
  break;
 case "bench":
  leg(21,46,8);leg(41,46,8);slab(32,42,12,5,2,wood);line(wood[2],20,32,41,42,4);line(wood[3],20,32,41,42);line(dark,21,36,21,42,2);line(dark,40,44,40,48,2);break;
 case "altar":
  slab(32,49,11,5,10,wood);slab(32,39,12,6,2,medical);poly(paper,[[25,32],[31,29],[37,32],[31,35]]);line("#8f7650",31,30,31,35);for(const x of [22,39]){box("#b3a078",x,30,2,5);box("#e4bd7e",x,29);}
  break;
 case "luggage":
  slab(30,49,8,4,5,wood);slab(36,43,6,3,5,rust);line(wood[3],28,37,33,39);line(steel[3],28,45,28,48);box(paper,35,36,3,2);line(wood[0],25,41,33,45);box(steel[3],30,42,2,2);line(rust[3],36,39,40,37);box(dark,36,36,2,1);break;
 default: throw new Error("Unmapped fixture "+kind);
 }
 // Location-specific small wear/label, safely within the common footprint.
 box(accent,31+seed%3,46,2);box("#333b32",33+seed%3,47);
 return true;
}
