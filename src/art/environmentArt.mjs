// Original outdoor sprites; all coordinates use the legacy 64px frame and ground anchor.
export const ENVIRONMENT_FRAMES = Object.freeze(['tree:0','tree:1','tree:2','scrub:0','scrub:1','scrub:2','scrub:3','lamp','barrier','rubble']);
const palettes=[['#20342b','#304a35','#465d3d','#63734a','#84905c'],['#332f24','#51432d','#755937','#9b7748','#bb985e'],['#172f2d','#28463b','#3b5a47','#526c50','#718764']];
function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n;};}
function shadow(p,w,y=49){p.poly('#111819aa',[[32-w,y],[31,y-5],[32+w,y],[35,y+5]]);}
function cluster(p,cx,cy,rx,ry,pal,random){
  // Irregular, overlapping foliage masses, with light from upper left.
  for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){
    const q=(x/rx)**2+(y/ry)**2;
    if(q>1||q>.81&&random(5)===0)continue;
    const light=(x/rx+y/ry)*.5,edge=q>.72;
    const shade=edge?0:Math.max(1,Math.min(4,2+Math.round(-light*2)+(random(7)===0?1:0)));
    p.box(pal[shade],cx+x,cy+y);
  }
}
function tree(p,v){
  const random=rng(317+v*857),pal=palettes[v];
  shadow(p,11);p.line('#302c24',32,48,31,20,3);p.line('#776044',33,46,32,23);
  for(const [x,y] of [[24,28],[39,27],[25,37],[39,35]]){p.line('#43392c',32,43,x,y,2);p.line('#756044',32,41,x,y);}
  for(let i=0;i<11;i++){const x=23+random(19),y=47+random(4);p.box(['#544b34','#8a7047','#9c8155'][random(3)],x,y);}
  // Holm oak, autumn oak and pine; all keep a narrow trunk at the old foot.
  const crowns=[[[25,28,8,7],[37,29,8,7],[31,22,10,8],[23,19,6,6],[38,18,7,6],[31,14,7,6]],[[26,33,7,6],[38,30,7,7],[25,22,8,7],[39,20,7,7],[31,15,7,8]],[[32,34,11,5],[31,28,10,5],[33,22,8,5],[31,17,6,5],[32,11,4,5]]][v];
  for(const [x,y,rx,ry] of crowns)cluster(p,x,y,rx,ry,pal,random);
}
function scrub(p,v){
  const random=rng(193+v*983),pal=v===2?palettes[1]:palettes[v===3?2:0];shadow(p,8);
  for(let i=0;i<15;i++){
    const x=23+random(18),y=46+random(4),h=2+random(v===3?8:5),lean=random(5)-2;
    p.line(pal[0],x,y,x+lean,y-h,2);p.line(pal[2],x,y-1,x+lean,y-h);
    p.box(pal[3],x+lean,y-h);if(i%3===0)p.box(v===2?'#b18c52':'#a39561',x+lean,y-h-1);
  }
  if(v===0||v===3){cluster(p,29,44,5,3,pal,random);cluster(p,35,43,5,4,pal,random);}
  if(v===1){for(let i=0;i<5;i++)p.box('#b3aa7a',26+random(12),42+random(5),2);}
  for(let i=0;i<7;i++)p.box('#776044',24+random(16),49+random(2));
}
function lamp(p){
  shadow(p,5);p.slab(32,49,3,2,2,['#343b37','#4d5148','#72786b','#a1a18a']);
  p.line('#293737',31,47,31,23,3);p.line('#8b9484',32,46,32,23);
  p.line('#46544f',32,23,38,21,2);p.poly('#52635b',[[35,21],[40,20],[43,22],[38,24]]);
  p.line('#b8ae86',37,24,41,23,2);p.box('#e2bd77',38,24,3);p.box('#986746',31,42,2,3);
}
function barrier(p){
  shadow(p,10);for(const [x,y] of [[25,48],[38,53]]){p.line('#302d27',x,y,x,y-11,3);p.line('#8b7b57',x+1,y-1,x+1,y-10);}
  p.poly('#403c32',[[21,36],[42,46],[42,50],[21,40]]);
  p.line('#a09677',21,36,42,46);for(let i=0;i<5;i++){const x=22+i*4,y=37+i*2;p.line(i%2?'#9c533b':'#c6b78a',x,y,x+2,y+2,2);}
  p.box('#352e25',25,39);p.box('#352e25',38,45);p.line('#64573d',21,40,41,50);
}
function rubble(p){
  shadow(p,8);const rock=['#373c36','#55574b','#747668','#999781'];
  for(const [x,y,w,d,h] of [[27,50,5,3,3],[35,49,4,2,4],[32,53,4,2,2],[39,48,3,2,2],[24,47,3,2,2]])p.slab(x,y,w,d,h,rock);
  p.line('#79503a',26,48,30,50);p.line('#a2a292',34,48,38,46);p.box('#646c48',29,50,2);
}
export function paintEnvironment(p,frame){
  if(!ENVIRONMENT_FRAMES.includes(frame))throw new RangeError('Unknown environment frame');
  if(frame.startsWith('tree:'))return tree(p,Number(frame.at(-1)));
  if(frame.startsWith('scrub:'))return scrub(p,Number(frame.at(-1)));
  if(frame==='lamp')return lamp(p);if(frame==='barrier')return barrier(p);return rubble(p);
}
// Details on existing field encounter sprites; state markers remain visible.
export function paintCampDetails(p,id,used){
  if(!['elisenda','miquel'].includes(id)||typeof used!=='boolean')throw new RangeError('Unknown camp');
  p.box('#433c2e',23,46,3,2);p.line('#9a8b61',23,46,25,46);
  p.box('#55574a',35,47,4,2);p.box('#8e9479',35,47,3);
  if(used){p.line('#574c38',27,45,33,48);p.box(id==='elisenda'?'#9c9780':'#8d7954',29,46,2);return;}
  if(id==='elisenda'){p.box('#d0c6a9',25,43,4,3);p.box('#9b4e3e',26,43,1,3);p.box('#9b4e3e',25,44,3);}
  else{p.line('#858d7e',25,43,29,45);p.box('#b09b69',24,42,2,2);p.box('#594535',30,45,2);}
}
