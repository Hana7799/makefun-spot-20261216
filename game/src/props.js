// Procedurally painted props — no assets, every silhouette drawn in code.
// Each prop carries an asymmetric notch so a mirrored copy reads at a glance,
// and a small label tag so a relabelled copy is fair to spot.
export const PALETTE = ['#e4572e','#f2a541','#f7d154','#7fb069','#2a9d8f','#4361ee','#7209b7','#ef476f','#ffd166','#06d6a0','#118ab2','#e8b34b','#c1666b','#84a98c'];
const INK = '#241a2e';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function poly(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2);}
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);}
// Draw one prop centred at (0,0), roughly inside a 56x56 box scaled by s.
// o: {color, pattern:'stripes'|'dots'|null, label, dressed, glow, halo, shadow, seed}
export function drawProp(c, kind, s, o){
  const col = o.color, alt = PALETTE[(o.seed*7+3)%PALETTE.length];
  c.save(); c.scale(s,s); c.lineWidth = 2.4; c.strokeStyle = INK; c.lineJoin='round';
  if (o.shadow){ c.save(); c.fillStyle='rgba(20,10,40,.45)'; poly(c,[[-16,24],[18,24],[74,44],[30,46]]); c.fill(); c.restore(); }
  if (o.glow){ const g=c.createRadialGradient(0,0,4,0,0,52); g.addColorStop(0,'rgba(255,230,140,.95)'); g.addColorStop(1,'rgba(255,230,140,0)'); c.fillStyle=g; circ(c,0,0,52); c.fill(); }
  const F=(fill)=>{c.fillStyle=fill;c.fill();c.stroke();};
  const body=()=>{ // main silhouette per kind; returns after painting
    switch(kind){
      case 'house': rr(c,-20,-2,40,26,2);F(col); poly(c,[[-25,-2],[0,-26],[25,-2]]);F(alt); rr(c,-6,8,12,16,2);F('#fff3d6'); circ(c,13,-12,4);F('#fff3d6'); break;
      case 'tree': rr(c,-4,4,8,22,2);F('#7a4a2b'); circ(c,0,-12,19);F(col); circ(c,-15,0,12);F(col); circ(c,15,-2,13);F(col); circ(c,7,-16,3.4);F('#ef476f'); circ(c,-9,-6,3);F('#ffd166'); break;
      case 'lamp': poly(c,[[-13,-24],[13,-24],[8,-6],[-8,-6]]);F(col); rr(c,-2.5,-6,5,26,2);F(INK); rr(c,-12,20,24,5,2);F(alt); circ(c,0,-15,5);F('#fff6c9'); break;
      case 'boat': poly(c,[[-26,8],[26,8],[16,24],[-16,24]]);F(col); rr(c,-2,-26,4,34,1);F('#7a4a2b'); poly(c,[[-3,-25],[-3,4],[-21,4]]);F('#fff3d6'); poly(c,[[-3,-25],[17,4],[-3,4]]);F(alt); break;
      case 'clock': circ(c,0,-4,22);F('#fff8e7'); circ(c,0,-4,22);c.stroke(); c.beginPath();c.moveTo(0,-4);c.lineTo(0,-19);c.moveTo(0,-4);c.lineTo(11,2);c.lineWidth=3.4;c.stroke(); circ(c,0,-4,3);F(col); rr(c,-12,18,24,6,2);F(alt); break;
      case 'chair': rr(c,-16,-26,9,34,3);F(col); rr(c,-16,4,34,8,3);F(col); rr(c,-14,12,6,14,2);F(alt); rr(c,10,12,6,14,2);F(alt); circ(c,-11,-19,3.4);F('#fff3d6'); break;
      case 'table': rr(c,-27,-8,54,8,3);F(col); rr(c,-22,0,6,24,2);F(alt); rr(c,16,0,6,24,2);F(alt); circ(c,8,-15,7);F('#ef476f'); break;
      case 'book': rr(c,-17,-24,34,48,3);F(col); rr(c,-17,-24,8,48,3);F(alt); rr(c,-4,-14,15,4,2);F('#fff3d6'); rr(c,-4,-5,15,4,2);F('#fff3d6'); poly(c,[ [10,24],[16,24],[16,8],[13,13],[10,8] ]);F('#ffd166'); break;
      case 'bottle': rr(c,-11,-6,22,32,6);F(col); rr(c,-5,-24,10,20,3);F(col); rr(c,-6,-28,12,6,2);F(alt); rr(c,-7,4,14,12,2);F('#fff3d6'); break;
      case 'key': circ(c,-12,-8,13);c.lineWidth=6;c.strokeStyle=col;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; c.beginPath();c.moveTo(-3,1);c.lineTo(24,22);c.lineWidth=7;c.strokeStyle=col;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; poly(c,[[14,12],[24,10],[20,20]]);F(col); poly(c,[[20,18],[28,17],[24,25]]);F(col); break;
      case 'hat': ell(c,0,14,28,8);F(col); poly(c,[[-16,14],[-12,-18],[14,-20],[17,14]]);F(col); rr(c,-15,4,31,7,2);F(alt); circ(c,15,-14,5);F('#ef476f'); break;
      case 'shoe': poly(c,[[-24,16],[-24,-8],[-8,-8],[4,4],[24,10],[26,16]]);F(col); rr(c,-25,16,52,7,3);F('#fff3d6'); c.beginPath();c.moveTo(-14,-2);c.lineTo(-4,2);c.moveTo(-10,-6);c.lineTo(0,-2);c.stroke(); break;
      case 'umbrella': c.beginPath();c.arc(0,2,27,Math.PI,0);c.quadraticCurveTo(18,-6,9,2);c.quadraticCurveTo(0,-6,-9,2);c.quadraticCurveTo(-18,-6,-27,2);c.closePath();F(col); c.beginPath();c.moveTo(0,-25);c.lineTo(0,18);c.quadraticCurveTo(0,27,9,24);c.lineWidth=4;c.stroke(); break;
      case 'teapot': ell(c,-2,6,22,17);F(col); poly(c,[[16,-2],[30,-12],[28,4],[17,10]]);F(col); c.beginPath();c.arc(-24,4,9,-1.2,1.4);c.lineWidth=5;c.strokeStyle=alt;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; rr(c,-10,-16,16,7,3);F(alt); circ(c,-2,-19,4);F('#ffd166'); break;
      case 'cup': poly(c,[[-17,-14],[17,-14],[13,18],[-13,18]]);F(col); c.beginPath();c.arc(21,0,9,-1.2,1.2);c.lineWidth=5;c.strokeStyle=alt;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; ell(c,0,-14,17,5);F('#6b3a2a'); break;
      case 'flower': rr(c,-2,-2,5,28,2);F('#2a7a4a'); ell(c,-11,12,10,5);F('#7fb069'); for(let i=0;i<6;i++){const a=i*Math.PI/3; ell(c,Math.cos(a)*13,-14+Math.sin(a)*13,9,9);F(col);} circ(c,0,-14,8);F('#ffd166'); break;
      case 'mushroom': rr(c,-8,2,16,24,5);F('#fff3d6'); c.beginPath();c.arc(0,4,26,Math.PI,0);c.closePath();F(col); circ(c,-12,-8,4.4);F('#fff');circ(c,9,-14,5);F('#fff');circ(c,16,-3,3.4);F('#fff'); break;
      case 'cat': ell(c,0,12,19,14);F(col); circ(c,-4,-10,15);F(col); poly(c,[[-17,-18],[-15,-32],[-4,-22]]);F(col); poly(c,[[9,-22],[15,-33],[16,-17]]);F(col); circ(c,-9,-12,2.6);F(INK);circ(c,3,-12,2.6);F(INK); poly(c,[[16,16],[30,2],[33,8],[20,24]]);F(alt); break;
      case 'dog': ell(c,2,10,22,14);F(col); circ(c,-17,-6,13);F(col); ell(c,-26,-14,6,12);F(alt); circ(c,-21,-8,2.6);F(INK); circ(c,-30,-2,3.4);F(INK); poly(c,[[22,4],[34,-10],[37,-4],[26,12]]);F(col); rr(c,-14,20,7,10,2);F(col);rr(c,12,20,7,10,2);F(col); break;
      case 'bird': ell(c,0,4,20,15);F(col); circ(c,15,-10,11);F(col); poly(c,[[25,-12],[38,-8],[25,-4]]);F('#f2a541'); circ(c,18,-13,2.6);F(INK); ell(c,-4,4,12,8);F(alt); poly(c,[[-18,0],[-34,-8],[-30,8]]);F(alt); break;
      case 'fish': ell(c,-2,0,24,14);F(col); poly(c,[[18,0],[34,-14],[34,14]]);F(alt); circ(c,-14,-3,3);F('#fff'); circ(c,-14,-3,1.6);F(INK); c.beginPath();c.arc(2,0,12,-1,1);c.stroke(); break;
      case 'butterfly': ell(c,-15,-10,15,11);F(col); ell(c,15,-10,15,11);F(col); ell(c,-13,10,12,9);F(alt); ell(c,13,10,12,9);F(alt); ell(c,0,0,5,20);F(INK); circ(c,-16,-11,4);F('#fff3d6');circ(c,16,-11,4);F('#fff3d6'); break;
      case 'star': {const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:27;p.push([Math.cos(a)*r,Math.sin(a)*r]);} poly(c,p);F(col); circ(c,4,-4,3);F('#fff3d6'); break;}
      case 'moon': c.beginPath();c.arc(0,0,24,0.6,5.7);c.quadraticCurveTo(-4,0,10,-22);c.closePath();F(col); circ(c,16,-16,5);F('#ffd166'); break;
      case 'sun': for(let i=0;i<8;i++){const a=i*Math.PI/4; poly(c,[[Math.cos(a)*20,Math.sin(a)*20],[Math.cos(a+0.24)*33,Math.sin(a+0.24)*33],[Math.cos(a+0.48)*20,Math.sin(a+0.48)*20]]);F(alt);} circ(c,0,0,20);F(col); circ(c,-6,-3,2.6);F(INK);circ(c,7,-3,2.6);F(INK); c.beginPath();c.arc(0,3,8,0.2,Math.PI-0.2);c.stroke(); break;
      case 'cloud': ell(c,0,6,27,15);F('#f4f6fb'); circ(c,-14,-4,14);F('#f4f6fb'); circ(c,8,-10,17);F('#ffffff'); circ(c,14,2,3);F(col); break;
      case 'mountain': poly(c,[[-30,24],[-6,-26],[8,2],[16,-12],[32,24]]);F(col); poly(c,[[-13,-12],[-6,-26],[1,-12],[-4,-16],[-8,-11]]);F('#fff'); break;
      case 'bridge': c.beginPath();c.arc(0,22,30,Math.PI,0);c.lineTo(30,26);c.lineTo(-30,26);c.closePath();F(col); c.beginPath();c.arc(0,24,16,Math.PI,0);c.closePath();F('#bfe3ef'); rr(c,-32,-14,6,18,2);F(alt);rr(c,26,-14,6,18,2);F(alt); break;
      case 'tower': poly(c,[[-15,26],[-11,-14],[11,-14],[15,26]]);F(col); poly(c,[[-16,-14],[0,-30],[16,-14]]);F(alt); rr(c,-6,-6,12,16,5);F('#fff3d6'); break;
      case 'windmill': poly(c,[[-14,26],[-8,-8],[8,-8],[14,26]]);F('#fff3d6'); for(let i=0;i<4;i++){c.save();c.translate(0,-14);c.rotate(i*Math.PI/2+0.5);poly(c,[[0,0],[7,-26],[15,-24],[4,0]]);F(col);c.restore();} circ(c,0,-14,4);F(alt); rr(c,-6,12,12,14,2);F(alt); break;
      case 'car': rr(c,-28,2,56,16,6);F(col); poly(c,[[-18,2],[-10,-14],[14,-14],[24,2]]);F(col); rr(c,-8,-11,10,10,2);F('#bfe3ef');rr(c,5,-11,10,10,2);F('#bfe3ef'); circ(c,-16,19,8);F(INK);circ(c,17,19,8);F(INK);circ(c,-16,19,3.4);F('#ddd');circ(c,17,19,3.4);F('#ddd'); break;
      case 'bicycle': circ(c,-18,14,13);c.lineWidth=3.4;c.stroke(); circ(c,20,14,13);c.stroke(); c.beginPath();c.moveTo(-18,14);c.lineTo(-4,-8);c.lineTo(14,-6);c.lineTo(20,14);c.moveTo(-4,-8);c.lineTo(2,14);c.lineTo(-18,14);c.strokeStyle=col;c.lineWidth=4;c.stroke();c.strokeStyle=INK;c.lineWidth=2.4; rr(c,-12,-13,14,5,2);F(alt); break;
      case 'train': rr(c,-26,-16,44,30,5);F(col); rr(c,18,-4,12,18,3);F(alt); rr(c,-20,-10,12,11,2);F('#bfe3ef');rr(c,-4,-10,12,11,2);F('#bfe3ef'); rr(c,-30,16,62,6,3);F(INK); circ(c,-16,25,6);F(INK);circ(c,12,25,6);F(INK); break;
      case 'plane': poly(c,[[-32,6],[18,-4],[32,-10],[26,4],[8,8],[14,20],[4,20],[-4,9],[-24,14]]);F(col); poly(c,[[-2,-2],[8,-20],[16,-19],[10,-3]]);F(alt); circ(c,14,-2,3);F('#fff');circ(c,4,0,3);F('#fff'); break;
      case 'rocket': ell(c,0,-4,14,26);F('#f4f6fb'); poly(c,[[-13,-16],[0,-34],[13,-16]]);F(col); circ(c,0,-8,7);F('#118ab2'); poly(c,[[-12,10],[-26,26],[-10,24]]);F(col); poly(c,[[12,10],[26,26],[10,24]]);F(col); poly(c,[[-6,22],[0,36],[6,22]]);F('#f2a541'); break;
      case 'balloon': ell(c,0,-12,21,24);F(col); c.beginPath();c.moveTo(-12,-32);c.quadraticCurveTo(0,-6,-6,10);c.moveTo(12,-32);c.quadraticCurveTo(0,-6,6,10);c.stroke(); rr(c,-9,16,18,12,2);F('#a9743f'); break;
      case 'kite': poly(c,[[0,-30],[20,-4],[0,26],[-20,-4]]);F(col); poly(c,[[0,-30],[20,-4],[0,-4]]);F(alt); c.beginPath();c.moveTo(0,26);c.quadraticCurveTo(12,36,2,44);c.stroke(); break;
      case 'guitar': ell(c,-8,10,19,17);F(col); ell(c,4,-2,14,13);F(col); circ(c,-2,3,7);F(INK); c.save();c.translate(10,-8);c.rotate(-0.7);rr(c,-4,-30,8,32,2);F('#7a4a2b');c.restore(); break;
      case 'drum': ell(c,0,-14,24,9);F('#fff3d6'); poly(c,[[-24,-14],[24,-14],[20,20],[-20,20]]);F(col); ell(c,0,20,20,7);F(alt); c.beginPath();c.moveTo(-18,-26);c.lineTo(-4,-14);c.moveTo(20,-28);c.lineTo(6,-14);c.lineWidth=4;c.stroke(); break;
      case 'bell': c.beginPath();c.moveTo(-18,16);c.quadraticCurveTo(-16,-16,0,-20);c.quadraticCurveTo(16,-16,18,16);c.lineTo(22,22);c.lineTo(-22,22);c.closePath();F(col); circ(c,0,-24,5);F(alt); circ(c,0,27,6);F(alt); break;
      case 'candle': rr(c,-9,-6,18,32,3);F('#fff3d6'); ell(c,0,-18,7,12);F('#f7d154'); ell(c,0,-15,3.4,7);F('#f28c28'); rr(c,-16,24,32,5,2);F(col); break;
      case 'lantern': rr(c,-16,-18,32,42,8);F(col); rr(c,-10,-12,20,30,6);F('#ffe9a8'); rr(c,-12,-26,24,8,3);F(alt); circ(c,0,3,7);F('#f7d154'); break;
      case 'mirror': ell(c,0,-8,18,24);F('#cfe8f5'); ell(c,0,-8,18,24);c.stroke(); c.beginPath();c.moveTo(-9,-20);c.lineTo(4,4);c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.strokeStyle=INK;c.lineWidth=2.4; rr(c,-4,15,8,14,3);F(col); break;
      case 'door': rr(c,-17,-28,34,56,4);F(col); rr(c,-11,-20,22,18,3);F(alt); rr(c,-11,4,22,18,3);F(alt); circ(c,11,0,3.6);F('#ffd166'); break;
      case 'window': rr(c,-20,-24,40,48,3);F('#bfe3ef'); c.beginPath();c.moveTo(0,-24);c.lineTo(0,24);c.moveTo(-20,0);c.lineTo(20,0);c.lineWidth=4;c.strokeStyle=col;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; poly(c,[[-20,-24],[-4,-24],[-20,-2]]);F('rgba(255,255,255,.65)'); break;
      case 'sign': rr(c,-3,-2,6,28,2);F('#7a4a2b'); poly(c,[[-24,-24],[16,-24],[27,-13],[16,-2],[-24,-2]]);F(col); circ(c,-16,-13,3.4);F('#fff3d6'); break;
      case 'barrel': poly(c,[[-17,-24],[17,-24],[22,0],[17,26],[-17,26],[-22,0]]);F(col); rr(c,-20,-14,40,6,2);F(alt); rr(c,-20,12,40,6,2);F(alt); break;
      case 'crate': rr(c,-24,-22,48,46,3);F(col); c.beginPath();c.moveTo(-24,-22);c.lineTo(24,24);c.moveTo(24,-22);c.lineTo(-24,24);c.lineWidth=5;c.strokeStyle=alt;c.stroke();c.lineWidth=2.4;c.strokeStyle=INK; rr(c,-24,-22,48,46,3);c.stroke(); break;
      case 'jewel': poly(c,[[-22,-12],[-10,-24],[12,-24],[24,-12],[0,28]]);F(col); poly(c,[[-22,-12],[24,-12],[0,28]]);F(alt); poly(c,[[-10,-24],[0,-12],[12,-24]]);F('#ffffff88'); break;
      case 'crown': poly(c,[[-26,18],[-26,-14],[-10,2],[0,-24],[11,2],[26,-14],[26,18]]);F('#f2c94c'); rr(c,-26,18,52,8,2);F(col); circ(c,0,6,5);F('#ef476f');circ(c,-15,10,4);F('#4361ee');circ(c,15,10,4);F('#2a9d8f'); break;
      case 'sword': c.save();c.rotate(0.7); poly(c,[[-5,-34],[0,-44],[5,-34],[5,12],[-5,12]]);F('#dfe6f2'); rr(c,-16,12,32,7,3);F('#e8b34b'); rr(c,-4,19,8,14,3);F(col); circ(c,0,37,6);F('#ef476f'); c.restore(); break;
      case 'shield': c.beginPath();c.moveTo(-22,-24);c.lineTo(22,-24);c.lineTo(22,2);c.quadraticCurveTo(22,22,0,30);c.quadraticCurveTo(-22,22,-22,2);c.closePath();F(col); poly(c,[[0,-24],[22,-24],[22,2],[0,30]]);F(alt); circ(c,0,-4,8);F('#ffd166'); break;
      case 'potion': ell(c,0,8,20,19);F(col); rr(c,-6,-22,12,16,3);F(col); rr(c,-8,-28,16,8,2);F('#a9743f'); circ(c,-7,4,4);F('#ffffffaa');circ(c,7,13,3);F('#ffffffaa'); break;
      case 'scroll': rr(c,-22,-16,44,34,4);F('#fff3d6'); ell(c,-22,1,7,17);F(alt); ell(c,22,1,7,17);F(alt); rr(c,-12,-8,24,4,2);F(col);rr(c,-12,1,18,4,2);F(col); circ(c,9,11,5);F('#ef476f'); break;
      case 'telescope': c.save();c.rotate(-0.55); rr(c,-34,-9,62,18,7);F(col); rr(c,22,-12,12,24,4);F(alt); rr(c,-40,-6,10,12,3);F(alt); c.restore(); c.beginPath();c.moveTo(0,6);c.lineTo(-16,28);c.moveTo(0,6);c.lineTo(16,28);c.moveTo(0,6);c.lineTo(0,28);c.lineWidth=4.4;c.stroke(); break;
      case 'anchor': circ(c,0,-24,7);c.lineWidth=5;c.strokeStyle=col;c.stroke(); c.beginPath();c.moveTo(0,-17);c.lineTo(0,24);c.moveTo(-16,-8);c.lineTo(16,-8);c.lineWidth=6;c.stroke(); c.beginPath();c.arc(0,2,24,0.25,Math.PI-0.25);c.stroke(); poly(c,[[-26,12],[-14,10],[-20,24]]);F(col); poly(c,[[26,12],[14,10],[20,24]]);F(col); c.lineWidth=2.4;c.strokeStyle=INK; break;
      case 'lighthouse': poly(c,[[-13,28],[-8,-16],[8,-16],[13,28]]);F('#fff3d6'); poly(c,[[-11,6],[11,6],[12,18],[-12,18]]);F(col); poly(c,[[-9,-8],[9,-8],[10,2],[-10,2]]);F(col); rr(c,-10,-28,20,13,3);F('#ffe9a8'); poly(c,[[-13,-28],[0,-38],[13,-28]]);F(alt); break;
      case 'gear': { for(let i=0;i<8;i++){const a=i*Math.PI/4; c.save();c.rotate(a);rr(c,-5,-30,10,13,2);F(col);c.restore();} circ(c,0,0,21);F(col); circ(c,0,0,9);F('#fff3d6'); circ(c,0,0,4);F(alt); break; }
      case 'planet': circ(c,0,0,19);F(col); c.save();c.rotate(-0.32);ell(c,0,0,33,9);c.lineWidth=5;c.strokeStyle=alt;c.stroke();c.restore(); circ(c,-7,-6,4.4);F('#ffffff88'); circ(c,8,7,3.2);F('#ffffff66'); break;
      case 'rope': circ(c,0,2,20);c.lineWidth=7;c.strokeStyle=col;c.stroke(); circ(c,0,2,11);c.strokeStyle=alt;c.stroke(); c.beginPath();c.moveTo(16,14);c.quadraticCurveTo(30,24,24,34);c.lineWidth=6;c.strokeStyle=col;c.stroke(); c.lineWidth=2.4;c.strokeStyle=INK; break;
      default: circ(c,0,0,20);F(col); circ(c,7,-7,5);F(alt);
    }
  };
  body();
  if (o.pattern){ // colourblind-safe pattern overlay for recoloured props
    c.save(); c.beginPath(); c.arc(0,0,27,0,Math.PI*2); c.clip();
    c.strokeStyle='rgba(20,16,40,.75)'; c.fillStyle='rgba(20,16,40,.75)'; c.lineWidth=3.4;
    if (o.pattern==='stripes'){ for(let x=-30;x<34;x+=9){c.beginPath();c.moveTo(x,30);c.lineTo(x+22,-30);c.stroke();} }
    else { for(let y=-22;y<26;y+=11) for(let x=-22;x<26;x+=11){ circ(c,x+((y/11)%2?5:0),y,2.7); c.fill(); } }
    c.restore();
  }
  if (o.dressed){ // bow tie + tiny top hat
    poly(c,[[-16,20],[0,27],[-16,34]]);F('#ef476f'); poly(c,[[16,20],[0,27],[16,34]]);F('#ef476f'); circ(c,0,27,4.4);F('#ffd166');
    c.save(); c.translate(12,-30); c.rotate(0.24); rr(c,-13,6,26,5,2);F(INK); rr(c,-8,-12,16,19,2);F(INK); rr(c,-8,1,16,5,1);F('#ef476f'); c.restore();
  }
  if (o.label){ // paper tag, bottom-right — the relabelled tell. The tag is
    // measured to the words, so a label always reads whole, never truncated.
    c.save(); c.translate(15,28); c.rotate(-0.06);
    c.font='bold 8.5px Georgia,serif';
    const tw = Math.ceil(c.measureText(o.label).width) + 10;
    rr(c,-tw/2,-8,tw,16,3); c.fillStyle='#fff8e7'; c.fill(); c.stroke();
    c.fillStyle=INK; c.textAlign='center'; c.textBaseline='middle';
    c.fillText(o.label,0,0.5); c.restore();
  }
  // asymmetric notch: a gold stud upper-right, so mirroring is visible
  circ(c,24,-24,3.6); c.fillStyle='#ffd166'; c.fill(); c.stroke();
  if (o.halo){ c.save(); c.strokeStyle='#ffd700'; c.lineWidth=5; c.shadowColor='#ffd700'; c.shadowBlur=12;
    c.beginPath(); c.ellipse(0,-40,20,6.5,0,0,Math.PI*2); c.stroke(); c.restore(); }
  c.restore();
}
