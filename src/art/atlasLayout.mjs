// Pure layout for pixel-art atlases. Frames retain their logical size and names.
export function atlasLayout(names, width, height, columns, gutter = 1, limit = 4096) {
  if (!Array.isArray(names) || names.length === 0 || ![width,height,columns,limit].every(n=>Number.isSafeInteger(n)&&n>0) || !Number.isSafeInteger(gutter) || gutter<0) throw new RangeError('Invalid atlas dimensions');
  if (names.some(n=>typeof n!=='string'||!n.trim()||n==='__BASE') || new Set(names).size!==names.length) throw new Error('Invalid or duplicate atlas frame name');
  const strideX=width+gutter*2, strideY=height+gutter*2;
  const atlasWidth=Math.min(columns,names.length)*strideX, atlasHeight=Math.ceil(names.length/columns)*strideY;
  if (!Number.isSafeInteger(atlasWidth)||!Number.isSafeInteger(atlasHeight)||atlasWidth>limit||atlasHeight>limit) throw new RangeError('Atlas exceeds texture size budget');
  return {width:atlasWidth,height:atlasHeight,frames:names.map((name,i)=>({name,x:(i%columns)*strideX+gutter,y:Math.floor(i/columns)*strideY+gutter,width,height}))};
}

// Draw clipped, isolated cells. A failed painter cannot leave a partial atlas cached.
export function paintAtlas(textures,key,entries,width,height,columns,filter) {
  if (!Array.isArray(entries)||entries.some(e=>!Array.isArray(e)||typeof e[1]!=='function')) throw new TypeError('Invalid atlas painter');
  const layout=atlasLayout(entries.map(e=>e[0]),width,height,columns);
  if (textures.exists(key)) throw new Error('Atlas key already exists: '+key);
  const atlas=textures.createCanvas(key,layout.width,layout.height);
  if (!atlas) throw new Error('Cannot allocate atlas: '+key);
  try {
    for (const [i,f] of layout.frames.entries()) {
      const ctx=atlas.context;
      ctx.save();
      try {
        ctx.translate(f.x,f.y);ctx.beginPath();ctx.rect(0,0,f.width,f.height);ctx.clip();
        entries[i][1](ctx);
      } finally {ctx.restore();}
      if (!atlas.add(f.name,0,f.x,f.y,f.width,f.height)) throw new Error('Cannot register atlas frame: '+f.name);
    }
    atlas.refresh();atlas.setFilter(filter);
    return atlas;
  } catch (error) {
    textures.remove(key);
    throw error;
  }
}
