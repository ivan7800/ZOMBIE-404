import type Phaser from "phaser";

type Point = { x: number; y: number };
type Glow = Point & { radius: number; color: string; power: number };
type Beam = Glow & { edge: Point[] };
type Frame = {
  tint: string;
  shade: number;
  haze: number;
  glows: Glow[];
  beam?: Beam;
  fog?: number;
  wind?: number;
  reduced?: boolean;
  vignette?: number;
};

export class SceneLighting {
  private canvas = document.createElement("canvas");
  private ctx = this.canvas.getContext("2d");
  private lastFrame = -Infinity;
  private lastLevel = "";
  invalidate() { this.lastFrame = -Infinity; }

  constructor(parent: HTMLElement) {
    this.canvas.className = "scene-lighting";
    this.canvas.setAttribute("aria-hidden", "true");
    parent.append(this.canvas);
  }

  destroy() {
    this.canvas.remove();
  }

  draw(
    camera: Phaser.Cameras.Scene2D.Camera,
    frame: Frame,
    level: string,
    now: number,
  ) {
    const ctx = this.ctx;
    this.canvas.hidden = level === "off";
    if (!ctx || this.canvas.hidden || !camera.width || !camera.height) return;
    const scale = Math.min(
      1,
      (level === "soft" ? 320 : 560) / Math.max(camera.width, camera.height),
    );
    const width = Math.ceil(camera.width * scale);
    const height = Math.ceil(camera.height * scale);
    const resized =
      width !== this.canvas.width || height !== this.canvas.height;
    if (!resized && level === this.lastLevel && now >= this.lastFrame && now - this.lastFrame < 25) return;
    this.lastFrame = now;
    this.lastLevel = level;
    if (resized) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    const zoom = camera.zoom * scale;
    const centerX = camera.width / 2;
    const centerY = camera.height / 2;
    const project = (point: Point) => ({
      x: (point.x - camera.scrollX - centerX) * zoom + centerX * scale,
      y: (point.y - camera.scrollY - centerY) * zoom + centerY * scale,
    });
    const soft = level === "soft" ? 0.58 : 1;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = frame.shade * soft;
    ctx.fillStyle = frame.tint;
    ctx.fillRect(0, 0, width, height);

    // Grade edges before cutting local lights; lamps and torches remain readable.
    const vignette=Math.max(0,Math.min(.12,frame.vignette??0))*soft;
    if(vignette>0){
      const edge=ctx.createRadialGradient(width*.5,height*.48,Math.min(width,height)*.24,width*.5,height*.48,Math.hypot(width,height)*.5);
      edge.addColorStop(0,"#070d1600");edge.addColorStop(.6,"#070d1620");edge.addColorStop(1,"#070d16");
      ctx.globalAlpha=vignette;ctx.fillStyle=edge;ctx.fillRect(0,0,width,height);
    }
    const lights = frame.beam ? [...frame.glows, frame.beam] : frame.glows;
    for (const light of lights) {
      const p = project(light);
      const radius = light.radius * zoom;
      if (
        p.x + radius < 0 ||
        p.y + radius < 0 ||
        p.x - radius > width ||
        p.y - radius > height
      )
        continue;
      ctx.save();
      if (light === frame.beam && frame.beam.edge.length) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        for (const edge of frame.beam.edge) {
          const q = project(edge);
          ctx.lineTo(q.x, q.y);
        }
        ctx.closePath();
        ctx.clip();
      }
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = light.power;
      const cut = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      cut.addColorStop(0, "#fff");
      cut.addColorStop(0.23, "#fff");
      cut.addColorStop(0.65, "#ffffff66");
      cut.addColorStop(1, "#fff0");
      ctx.fillStyle = cut;
      ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.16 * light.power * soft;
      const tint = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      tint.addColorStop(0, light.color);
      tint.addColorStop(1, light.color + "00");
      ctx.fillStyle = tint;
      ctx.fillRect(p.x - radius, p.y - radius, radius * 2, radius * 2);
      if (light === frame.beam && level === "full") {
        // The beam stays clipped to its obstacle-limited polygon.
        ctx.globalAlpha = 0.10 * light.power;
        const dust = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
        dust.addColorStop(0,"#fff2ca00");
        dust.addColorStop(0.28,"#fff2ca88");
        dust.addColorStop(1,"#fff2ca00");
        ctx.fillStyle=dust;
        ctx.fillRect(p.x-radius,p.y-radius,radius*2,radius*2);
      }
      ctx.restore();
    }

    // Low-frequency ground fog, not a full-screen opaque wash. A fixed
    // phase is used for reduced motion; no lightning or rapid flashes.
    const fog = Math.max(0,Math.min(1,frame.fog ?? 0));
    if(fog>0.02) {
      const t=frame.reduced?0:now/1000;
      const count=level==="soft"?2:5;
      for(let i=0;i<count;i++){
        const span=width*1.35;
        const speed=4+(frame.wind??0)*9;
        const x=((i*width/count+t*speed)%span+span)%span-width*0.175;
        const y=height*(0.39+(i%3)*0.20);
        const rx=width*(0.28+(i%2)*0.13);
        const ry=height*(0.12+(i%2)*0.07);
        if(rx<=0||ry<=0)continue;
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(1,ry/rx);
        const mist=ctx.createRadialGradient(0,0,0,0,0,rx);
        mist.addColorStop(0,"#b8cbcb99");
        mist.addColorStop(0.48,"#a4bbbc55");
        mist.addColorStop(1,"#a4bbbc00");
        ctx.globalAlpha=fog*soft*0.18;
        ctx.fillStyle=mist;
        ctx.fillRect(-rx,-rx,rx*2,rx*2);
        ctx.restore();
      }
    }

    ctx.globalAlpha = frame.haze * soft;
    const haze = ctx.createLinearGradient(0, 0, 0, height);
    haze.addColorStop(0, "#a5bcbd00");
    haze.addColorStop(0.68, "#a5bcbd00");
    haze.addColorStop(1, "#a5bcbd");
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
}
