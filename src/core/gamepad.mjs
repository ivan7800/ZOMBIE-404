// W3C standard layout only. Unknown mappings are intentionally ignored.
const ACTIONS = Object.freeze({0:"interact",1:"vehicle",2:"reload",3:"weapon",5:"attack",6:"charge",7:"shoot",8:"notebook",9:"pause",10:"heal",11:"lamp"});
const pressed = (pad, i) => !!pad.buttons?.[i] && (pad.buttons[i].pressed || pad.buttons[i].value >= 0.6);
export function padFrame(pad, previous = []) {
  if (!pad || pad.connected === false || pad.mapping !== "standard")
    return { connected:false, buttons:[], held:[], actions:[], menu:[] };
  const buttons = Array.from({length:16}, (_,i)=>pressed(pad,i));
  const edge = i => buttons[i] && !previous[i];
  const axis = i => Number.isFinite(pad.axes?.[i]) ? pad.axes[i] : 0;
  const x = axis(0), y = axis(1), held = [];
  if (buttons[12] || y < -0.35) held.push("up");
  if (buttons[13] || y > 0.35) held.push("down");
  if (buttons[14] || x < -0.35) held.push("left");
  if (buttons[15] || x > 0.35) held.push("right");
  if (buttons[4]) held.push("sprint");
  const actions = Object.entries(ACTIONS).filter(([i])=>edge(Number(i))).map(([,a])=>a);
  const menu = [[12,"previous"],[13,"next"],[14,"left"],[15,"right"],[0,"confirm"],[1,"back"],[9,"back"]].filter(([i])=>edge(i)).map(([,a])=>a);
  return {connected:true,buttons,held,actions,menu};
}
