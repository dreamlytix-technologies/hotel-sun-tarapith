export const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

/**
 * One scene function gives the colour of any point above the river; the river is that same scene
 * mirrored, bent by ripples and tinted. Units: pixels / canvas height, origin bottom left.
 */
export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uAlt, uHorizon, uTempleX, uTempleH, uTara;
uniform vec2 uSun;
uniform sampler2D uPaint, uLamps;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(hash(vec2(i, 3.)), hash(vec2(i + 1., 3.)), f); }

vec3 keys(vec3 night, vec3 dusk, vec3 gold, vec3 day){
  vec3 c = mix(night, dusk, smoothstep(-15., -5., uAlt));
  c = mix(c, gold, smoothstep(-5., 3., uAlt));
  return mix(c, day, smoothstep(5., 22., uAlt));
}

vec3 sky(vec2 p){
  float h = clamp((p.y - uHorizon) / (1. - uHorizon), 0., 1.);
  vec3 top  = keys(vec3(.016,.035,.105), vec3(.045,.085,.25), vec3(.07,.22,.48), vec3(.03,.29,.60));
  vec3 mid  = keys(vec3(.025,.075,.19),  vec3(.19,.17,.40),   vec3(.33,.42,.62), vec3(.10,.44,.74));
  vec3 low  = keys(vec3(.05,.13,.28),    vec3(.78,.30,.22),   vec3(.99,.66,.28), vec3(.62,.84,.92));
  float near = exp(-pow((p.x - uSun.x) * 1.5, 2.));
  low = mix(low, mid, (1. - near) * .55 * (1. - smoothstep(8., 24., uAlt)) * smoothstep(-15., -5., uAlt));
  vec3 c = mix(low, mid, smoothstep(0., .42, h));
  c = mix(c, top, smoothstep(.3, .95, h));

  float night = 1. - smoothstep(-13., -4., uAlt);
  vec2 g = p * 78.; vec2 id = floor(g); float r = hash(id);
  vec2 o = fract(g) - .5 - (vec2(hash(id + 7.), hash(id + 13.)) - .5) * .7;
  float tw = .65 + .35 * sin(uTime * (1. + r * 2.) + r * 60.);
  c += night * step(.83, r) * smoothstep(.09 * r, 0., length(o)) * tw * vec3(.85,.92,1.) * smoothstep(.04,.3,h);

  // Tara: one bright eight-pointed star above the tower
  vec2 s = p - vec2(uTempleX - .14, mix(uHorizon, 1., uTara));
  float d = length(s);
  float rays = exp(-abs(s.x) * 420.) * exp(-abs(s.y) * 38.) + exp(-abs(s.y) * 420.) * exp(-abs(s.x) * 38.);
  vec2 q = vec2(s.x + s.y, s.x - s.y) * .7071;
  rays += .5 * (exp(-abs(q.x) * 520.) * exp(-abs(q.y) * 75.) + exp(-abs(q.y) * 520.) * exp(-abs(q.x) * 75.));
  c += night * (rays + .5 * exp(-d * 60.) + smoothstep(.006, .003, d)) * vec3(1., .95, .82) * (.9 + .1 * sin(uTime * 1.3));

  // Sun
  float ds = length(p - uSun);
  float up = smoothstep(-9., 1., uAlt), hi = smoothstep(2., 24., uAlt);
  vec3 sc = mix(vec3(1., .40, .13), vec3(1., .93, .66), hi);
  c += up * sc * (exp(-ds * mix(5.5, 8., hi)) * mix(.42, .22, hi) + exp(-ds * 22.) * .28);
  c = mix(c, mix(vec3(1., .56, .16), vec3(1., .97, .80), hi), smoothstep(.047, .0445, ds) * smoothstep(-3., -1., uAlt));
  return c;
}

vec3 scene(vec2 p){
  vec3 c = sky(p);
  float y = p.y - uHorizon;
  vec3 light = keys(vec3(.10,.14,.27), vec3(.36,.26,.36), vec3(.98,.74,.55), vec3(1.0,1.0,.98));
  // Two tree lines on the flood plain
  float far = .045 + .035 * noise(p.x * 9.) + .012 * noise(p.x * 42.);
  c = mix(c, mix(vec3(.17,.36,.34) * light, c, .32), smoothstep(far, far - .004, y));
  float nearT = .018 + .03 * noise(p.x * 14. + 40.) + .014 * noise(p.x * 70.);
  c = mix(c, vec3(.05,.21,.15) * light, smoothstep(nearT, nearT - .003, y));

  // Temple
  vec2 t = vec2((p.x - uTempleX) / uTempleH + .5, y / uTempleH);
  if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
    vec4 b = texture2D(uPaint, t);
    float side = clamp((uTempleX - uSun.x) * 1.2, -.22, .22);
    vec3 lit = b.rgb * light * (1. + side * (.5 - t.x) * 2.);
    float evening = 1. - smoothstep(-3., 7., uAlt);
    vec4 lamp = texture2D(uLamps, t);
    lit += evening * b.rgb * vec3(1., .66, .42) * (.62 - .34 * t.y); // floodlit from the ground
    // Canvas textures arrive premultiplied
    c = c * (1. - b.a) + lit;
    c = mix(c, lamp.rgb / max(lamp.a, .001), lamp.a * evening * (.92 + .08 * sin(uTime * 7.)));
  }
  // Stone edge of the ghat
  c = mix(c, vec3(.80,.77,.70) * light, smoothstep(.0105, .0095, y));
  return c;
}

void main(){
  vec2 p = gl_FragCoord.xy / uRes.y;
  vec3 c;
  if (p.y >= uHorizon) c = scene(p);
  else {
    float d = (uHorizon - p.y);
    float k = d / uHorizon;
    float wave = sin(p.y * 260. / (k + .35) + uTime * 1.5) * .5 + sin(p.y * 140. + p.x * 24. - uTime) * .5;
    vec2 m = vec2(p.x + wave * .0045 * (.3 + k * 2.4), uHorizon + d * 1.12 + wave * .004 * k);
    vec3 deep = keys(vec3(.01,.035,.08), vec3(.05,.07,.16), vec3(.10,.20,.28), vec3(.03,.25,.36));
    c = mix(scene(m), deep, .30 + .5 * k);
    // Lamps floating on the river after sunset
    float evening = 1. - smoothstep(-7., 1., uAlt);
    vec2 g = vec2(p.x * 9. + uTime * .03, pow(k, .6) * 5.);
    vec2 id = floor(g); float r = hash(id + 91.);
    vec2 o = fract(g) - vec2(.3 + r * .4, .5 + .1 * sin(uTime + r * 9.)); o.x *= .62;
    float f = .8 + .2 * sin(uTime * 8. + r * 50.);
    c += evening * step(.60, r) * f * (vec3(1.,.62,.22) * exp(-length(o) * 15.) * .6 + vec3(1.,.9,.6) * smoothstep(.06,.02,length(o)));
  }
  gl_FragColor = vec4(c, 1.);
}`;
