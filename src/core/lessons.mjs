const controls = {
  keyboard:{move:'WASD o flechas',use:'E',bag:'Tab',lamp:'L',hit:'Espacio',aim:'mueve el ratón',shoot:'clic',heal:'F',reload:'T',map:'Tab → Mapa'},
  pad:{move:'stick izquierdo',use:'A',bag:'Vista',lamp:'stick derecho pulsado',hit:'RB',aim:'stick derecho',shoot:'RT',heal:'stick izquierdo pulsado',reload:'X',map:'Vista → Mapa'},
  touch:{move:'flechas táctiles',use:'Usar',bag:'Cuaderno',lamp:'Linterna',hit:'Golpear',aim:'toca el objetivo',shoot:'Disparar',heal:'Vendar',reload:'Recargar',map:'Cuaderno → Mapa'}
};
export function lesson(s,input,atBase,nearThreat, binding) {
  const c={...(controls[input] ?? controls.keyboard)};
  if(input==="keyboard" && binding) {
    c.use=binding("interact");c.move=[binding("up"),binding("left"),binding("down"),binding("right")].join("")+" o flechas";
    c.hit=binding("attack");c.heal=binding("heal");c.lamp=binding("lamp");c.reload=binding("reload");
  }
  const seen=new Set(s.lessons);
  const active=s.community.survivors[s.community.active];
  if(s.mode!=='campaign') return '';
  if((active.hp<75 || active.bleed>0) && !seen.has('heal')) return 'Estás herido. Busca cobertura y usa '+c.heal+' si llevas una venda.';
  if(nearThreat && !seen.has('fight')) return 'Hay movimiento cerca. '+c.aim+' para orientar el disparo ('+c.shoot+'). A corta distancia usa '+c.hit+'.';
  if(active.loaded===0 && !seen.has('reload')) return 'Cargador vacío. Usa '+c.reload+' con cartuchos en la mochila.';
  if(atBase && !s.briefing && s.stage===0) return 'Pau te espera junto a la radio. Pulsa '+c.use+' para hablar. También puedes salir directamente.';
  if(!seen.has('move')) return 'Camina con '+c.move+'. La cámara seguirá tus pasos.';
  if(!seen.has('bag') && atBase) return 'Abre '+c.bag+' para ver qué llevas antes de salir.';
  if(s.stage===0 && !seen.has('map')) return 'Sigue los rombos hacia la gasolinera. Consulta el camino en '+c.map+'.';
  if(s.stage===0 && !seen.has('lamp')) return 'Con '+c.lamp+' puedes apagar la linterna. Caminar despacio hace menos ruido que correr.';
  if(s.stage===0) return 'En la gasolinera, usa '+c.use+' junto al transmisor. Su señal puede dar con el desaparecido.';
  if(s.stage===1 && !seen.has('loot')) return 'Busca un bidón en el taller. Acércate a la caja señalada y usa '+c.use+'.';
  if(atBase && !seen.has('base')) return 'Usa '+c.use+' en Can Lluc para revisar las instalaciones y preparar el regreso.';
  return '';
}
