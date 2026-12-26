// A static, layered wave drawing for the right side of the masthead.
export function waves() {
  let seed = 1207;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const f = n => Number(n.toFixed(1));
  const strokes = [];
  const points = [];
  const {sin, cos, PI} = Math;
  const curves = [
    (x,t) => 149 + (48 + 43*t) * sin(2.42*PI*x - 1.6*t - 1.14) - 48*t + 19*sin(11*x+t*2),
    (x,t) => 175 + (38 + 28*t)*sin(2.95*PI*x + 1.1*t - 2.45) + 60*t + 20*cos(13.2*x+2*t) - x*92,
    (x,t) => 103 + 65*cos(5.2*x - 3.8*t + .42) + 40*sin(13*x - t) + 49*t
  ];
  for (const [layer, curve] of curves.entries()) {
    const n = [32, 29, 15][layer];
    for (let i=0; i<=n; ++i) {
      const t = i/n;
      let path = 'M0 ' + f(curve(0,t));
      for (let j=0; j<10; j++) {
        const a = j/10, b = (j+1)/10;
        const tangent = x => (curve(x+.0005,t)-curve(x-.0005,t))/.03;
        path += 'C' + [j*60+20, f(curve(a,t)+tangent(a)), j*60+40, f(curve(b,t)-tangent(b)), (j+1)*60, f(curve(b,t))].join(' ');
      }
      const color = ['#7bd7ff', '#85c5ff','#b3defc'][layer];
      const opacity = [0.23+0.38*t, 0.18+0.32*(1-t), 0.115][layer];
      strokes.push(`<path d="${path}" stroke="${color}" opacity="${opacity.toFixed(2)}"/>`);
      for (let k=0; k<6; k++) {
        const x = random();
        points.push([600*x, curve(x,t)+(random()-.5)*random()*38, .45+random()**3*1.35, .35+random()*.65]);
      }
    }
  }
  for (let i=0; i<270; i++) points.push([600*random(),250*random(),.35+random()**2*.95,.18+random()*.56]);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="250" viewBox="0 0 600 250" preserveAspectRatio="none">
  <g fill="none" stroke-width=".75">${strokes.join('\n')}</g>
  <g fill="#c2ebff">${points.map(([x,y,r,o]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(o)}"/>`).join('\n')}</g>
</svg>\n`;
}
