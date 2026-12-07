// Original 1998 vehicle and supply sprites, using the existing 64px atlas anchor.
export const FIELD_VEHICLES=Object.freeze(['ambulancia','furgon','autobus']);
export const SUPPLY_KINDS=Object.freeze(['food','fuel','materials','medicine','ammo','med']);
const ink='#1c2727', rubber='#222725', glass='#32494b';
function shadow(p,w){p.poly('#111819aa',[[32-w,49],[31,44],[32+w,49],[35,54]]);}
function project(direction){
 const angle=direction*Math.PI/4,c=Math.cos(angle),s=Math.sin(angle);
 return (a,b,h=0)=>{const x=a*c-b*s,y=a*s+b*c;return [32+Math.round((x-y)*16),48+Math.round((x+y)*8)-h];};
}
export function paintVehicle(p,direction,wreck=false){
 if(!Number.isInteger(direction)||direction<0||direction>7||typeof wreck!=='boolean')throw new RangeError('Invalid vehicle frame');
 const point=project(direction),body=wreck?['#563d31','#916347','#ae8962']:['#304d49','#64887e','#a6b8a0'];
 const poly=(color,coords)=>p.poly(color,coords.map(c=>point(...c)));
 const line=(color,a,b)=>p.line(color,...point(...a),...point(...b));
 const box=(color,a,b,h,w=1,size=1)=>{const [x,y]=point(a,b,h);p.box(color,x,y,w,size);};
 const plane=(color,a,b,w,h)=>poly(color,[[a,-w,h],[a,w,h],[b,w,h],[b,-w,h]]);
 shadow(p,15);
 for(const a of [-.43,.43])for(const b of [-.35,.35]){box(rubber,a,b,0,4,4);box('#777b70',a,b,-1,2,2);}
 plane(ink,.7,-.7,.35,1);
 for(const side of [-.35,.35])poly(body[0],[[.66,side,2],[-.66,side,2],[-.66,side,5],[.66,side,5]]);
 plane(body[1],.66,-.66,.35,5);
 // Four cabin faces, a sloping windscreen and period hatchback roof.
 poly(glass,[[.32,-.29,5],[.32,.29,5],[.12,.25,9],[.12,-.25,9]]);
 poly('#293e40',[[-.49,-.29,5],[-.49,.29,5],[-.35,.25,9],[-.35,-.25,9]]);
 for(const b of [-1,1]){
  poly('#263a3c',[[.32,b*.29,5],[-.49,b*.29,5],[-.35,b*.25,9],[.12,b*.25,9]]);
  line('#6c8882',[-.35,b*.25,8],[.12,b*.25,8]);line(body[0],[-.11,b*.28,5],[-.11,b*.26,8]);
  line(body[2],[.52,b*.34,5],[-.55,b*.34,5]);line(ink,[-.12,b*.35,2],[-.12,b*.35,5]);
  box('#c1bb95',-.2,b*.35,4,2);box(body[0],.25,b*.37,6,2);
 }
 plane(body[2],.12,-.35,.25,9);line(wreck?'#765540':'#d0d5b3',[.1,-.23,9],[-.33,-.23,9]);
 line('#82938b',[.3,-.25,6],[.3,.25,6]);line(ink,[.69,-.29,2],[.69,.29,2]);
 line('#575e53',[-.69,-.29,2],[-.69,.29,2]);
 for(const b of [-.24,.24]){box(wreck?'#73674a':'#d6bd82',.65,b,4,2);box('#a34c3d',-.65,b,4,2);}
 box('#c7bd98',-.69,0,3,2);
 if(wreck){for(const [a,b] of [[.49,.12],[.57,-.2],[-.43,.18],[-.12,-.17]])box('#593b2e',a,b,a<-.35||a>.35?5:9,2);line('#b4a180',[.21,-.19,7],[.29,.15,6]);line('#48504b',[.3,.15,6],[.24,.18,7]);}
}
export function paintFieldVehicle(p,id,used){
 if(!FIELD_VEHICLES.includes(id)||typeof used!=='boolean')throw new RangeError('Invalid field vehicle');
 const bus=id==='autobus',med=id==='ambulancia',w=bus?17:15,d=bus?7:6,h=bus?10:9;
 const colors=med?['#465954','#83968b','#b0bcaa','#d1d0b1']:bus?['#49382e','#8e6243','#b49560','#d4b37b']:['#35433e','#53665e','#83988b','#a8b4a0'];
 shadow(p,bus?19:18);
 for(const [x,y] of [[32-w+2,46],[28,49],[32+w-6,43]]){p.box(rubber,x,y,5,5);p.box('#818478',x+1,y+1,2,2);}
 p.slab(32,48,w,d,h,colors);
 const y=48-h;
 p.poly(glass,[[32-w+2,y-d+2],[32-w+8,y-d+5],[32-w+8,y-d+9],[32-w+2,y-d+6]]);
 p.line('#8ea6a1',32-w+3,y-d+3,32-w+7,y-d+5);
 if(bus){for(let i=0;i<4;i++){const x=33+i*3,yy=y-Math.floor((x-32)*d/w);p.box(glass,x,yy+1,2,4);p.box('#94a59b',x,yy+1,2);}p.line('#c9aa73',33,y+7,47,y+1,2);}
 else{p.line(med?'#a65343':'#c3a36a',33,y+6,44,y+2,2);if(med){p.box('#b34e40',37,y+1,2,5);p.box('#b34e40',35,y+3,6);p.box('#6a929e',26,y-d-3,6,2);p.box('#b2c8c0',27,y-d-3,3);}else{p.box(glass,36,y,6,3);p.box('#9daea4',36,y,4);}}
 p.line(colors[3],32-w+1,y-d,31,y-1);p.box('#a65740',32+w-3,41,2,2);p.box('#c3b487',32-w+2,43,3);
 for(const [x,yy] of [[21,43],[34,44],[40,41]])p.box('#786247',x,yy,2);
 // Open hatch and empty case versus supplies beside the unsearched vehicle.
 if(used){p.poly(ink,[[18,36],[23,38],[23,46],[18,44]]);p.line(colors[1],17,37,17,45);p.box('#6b604b',19,48,3);}
 else {p.slab(43,51,3,2,3,['#3d392d','#776244','#9e8659','#c0a475']);p.box(med?'#a95141':'#d1b478',42,45,2);}
}
export function paintSupply(p,kind,used){
 if(!SUPPLY_KINDS.includes(kind)||typeof used!=='boolean')throw new RangeError('Invalid supply frame');
 const med=kind==='med'||kind==='medicine',fuel=kind==='fuel',ammo=kind==='ammo';
 const ramp=med?['#394c46','#708379','#a4afa0','#d3c9ad']:fuel?['#442c27','#85493a','#ad7050','#d1a26d']:ammo?['#383f32','#555e40','#81835b','#a5aa7d']:['#40372c','#766047','#9e8256','#c5a573'];
 shadow(p,7);p.slab(32,49,6,3,used?2:5,ramp);
 if(used){p.poly(ink,[[27,45],[32,42],[37,45],[32,47]]);p.line(ramp[2],27,45,32,47);p.line(ramp[3],32,47,37,45);return;}
 p.line(ramp[0],27,42,32,45);p.line(ramp[0],32,45,37,42);p.box('#2e342a',31,46,2);
 if(med){p.box('#bf5c4a',31,40,2,4);p.box('#bf5c4a',29,41,6);}
 else if(fuel){p.box(ink,29,39,4,2);p.box(ramp[3],30,39,2);p.box('#d1bd81',33,42,2);}
 else if(ammo){for(let i=0;i<3;i++)p.box('#d0b474',29+i*2,42+i%2,1,2);}
 else if(kind==='materials'){p.line('#b8b2a1',28,42,34,44);p.box('#d2c1a0',34,43,2);}
 else {p.box('#c6bc85',30,41,4,2);p.box('#827749',31,41,2);}
}
