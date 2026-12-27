// Der gemalte Stil: gemeinsame Werte, Farbstimmungen und Licht für alle Oberflächen
import * as THREE from 'three';
const C = (r = 0, g = 0, b = 0) => ({ value: new THREE.Color(r, g, b) }), V4 = (a, b, c, d) => ({ value: new THREE.Vector4(a, b, c, d) });
export const LICHTER = 8, TAKTE = 4;
export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.5, .7, .3).normalize() }, uSunCol: C(), uShade: C(), uAmb: C(), uRim: C(), uFog: C(), uFogSun: C(), uFogHi: C(), uFogP: V4(60, 700, 6, .05), uFam: C(), uFamK: { value: .2 },
  uSky1: C(), uSky2: C(), uSky3: C(), uStars: { value: 0 }, uWind: { value: 1 }, uHero: { value: new THREE.Vector3() }, uMaehen: { value: new THREE.Vector4(-78, 316, 10.5, 0) }, uAurora: { value: 0 },
  uStroke: { value: null }, uStrokeV: { value: null }, uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowOn: { value: 1 },
  uHoehe: { value: null }, uNormal: { value: null }, uMaske: { value: null }, uBoden: { value: null }, uWelt: V4(-512, -512, 1 / 1024, 1025),
  uL: { value: Array.from({ length: LICHTER }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLC: { value: Array.from({ length: LICHTER }, () => new THREE.Color(0, 0, 0)) },
  uTakt: { value: Array.from({ length: TAKTE }, () => new THREE.Vector4(0, 0, 1, 0)) }, uTick: { value: 0 }, uSpiegel: { value: null }, uSpiegelM: { value: new THREE.Matrix4() }, uSpiegelAn: { value: 0 }, uClip: V4(0, 1, 0, 1e6), uPuls: V4(0, 0, 0, 0), uWolkS: { value: 1 },
};
// Höhen und Karten der Welt im Shader
export const KARTE = /* glsl */`
uniform highp sampler2D uHoehe;uniform sampler2D uNormal,uMaske,uBoden;uniform vec4 uWelt;
float hoch(vec2 p){vec2 q=clamp(p-uWelt.xy,vec2(0.),vec2(uWelt.w-1.001));ivec2 i=ivec2(q);vec2 f=fract(q);float a=texelFetch(uHoehe,i,0).r,b=texelFetch(uHoehe,i+ivec2(1,0),0).r,c=texelFetch(uHoehe,i+ivec2(0,1),0).r,d=texelFetch(uHoehe,i+ivec2(1,1),0).r;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec2 kuv(vec2 p){return (p-uWelt.xy)*uWelt.z;}
`;
// Wind: freie Böen. Im Takt eines Metronoms kippt alles nur steif hin und her.
export const WIND = /* glsl */`uniform float uWind,uTick;uniform vec4 uTakt[${TAKTE}];
float imTakt(vec2 p){float k=0.;for(int i=0;i<${TAKTE};i++)k=max(k,uTakt[i].w*smoothstep(uTakt[i].z,uTakt[i].z*.82,distance(p,uTakt[i].xy)));return k;}
vec4 wehen(vec3 w){float t=uTime;float boe=sin(w.x*.045+w.z*.032-t*.9)*.5+.5;boe*=boe;float a=sin(w.x*.35+w.z*.22-t*1.7)*.35+.35*sin(w.x*.9-w.z*.7-t*2.9)*.5+boe*1.25+.18;float k=imTakt(w.xz);float s=uTick*.9;return vec4(mix(vec3(a,0.,a*.45)*uWind,vec3(s,0.,0.),k),mix(boe,.25,k));}
`;
export const LICHT = /* glsl */`
uniform float uTime,uFamK,uShadowOn,uWolkS;uniform vec3 uSun,uSunCol,uShade,uAmb,uRim,uFog,uFogSun,uFogHi,uFam;uniform vec4 uFogP,uClip,uPuls;
uniform sampler2D uStroke,uStrokeV;uniform highp sampler2DShadow uShadow;uniform mat4 uShadowM;uniform vec4 uL[${LICHTER}];uniform vec3 uLC[${LICHTER}];
vec3 gSch=vec3(1.);
vec3 nrm(vec3 v){return v*inversesqrt(max(dot(v,v),1e-7));}
float schatten(vec3 w,vec3 n,float br){
  float wo=mix(1.,.38+.62*smoothstep(.40,.56,texture2D(uStroke,w.xz*.00115+vec2(uTime*.0011,uTime*.0004)).r*.7+.3*texture2D(uStroke,w.xz*.0043+uTime*.001).r),uWolkS);
  vec4 p=uShadowM*vec4(w+n*.10,1.);vec3 q=p.xyz*.5+.5;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.||uShadowOn<.01)return wo;
  float s=0.;vec2 o=(vec2(br,fract(br*7.3))-.5)*.0022;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*.0013+o;s+=texture(uShadow,vec3(q.xy+d,q.z-.0014));}
  vec2 e=min(q.xy,1.-q.xy);return min(wo,mix(1.,s*.25,uShadowOn*smoothstep(.01,.12,min(e.x,e.y))));
}
vec3 striche(vec3 w,vec3 n,float s){vec3 a=n*n;a*=a;a/=max(a.x+a.y+a.z,1e-4);return texture2D(uStroke,w.xz*s).rgb*a.y+texture2D(uStrokeV,vec2(w.x,-w.y)*s).rgb*a.z+texture2D(uStrokeV,vec2(w.z,-w.y)*s).rgb*a.x;}
vec3 lichter(vec3 a,vec3 n,vec3 w,float k,vec3 c){vec3 lz=vec3(0.);for(int i=0;i<${LICHTER};i++){vec3 d=uL[i].xyz-w;float r=uL[i].w,q=length(d);if(q>r)continue;float f=1.-q/r;f*=f;f*=.45+.55*max(0.,dot(n,d/max(q,.01)));f=mix(f,smoothstep(.02,.5,f+k*.22)*.8,.55);lz+=uLC[i]*f;}
  if(uPuls.w>.001){float q=distance(w.xz,uPuls.xy);lz+=vec3(1.5,1.1,.5)*uPuls.w*smoothstep(1.6,.0,abs(q-uPuls.z)+k*1.2);}
  lz=lz/(1.+max(lz.r,max(lz.g,lz.b))*.55);return c+(a*.92+.05)*lz*(1.05-.55*clamp(dot(c,vec3(.333)),0.,1.));}
vec3 malen(vec3 alb,vec3 n,vec3 w,vec3 st,float ao,float rimK){
  vec3 V=normalize(cameraPosition-w);float nl=dot(n,uSun),k=st.r-.5,sh=schatten(w,n,st.b);
  float l=smoothstep(-.10,.34,nl+k*.55)*smoothstep(.12,.78,sh+k*.34),hi=smoothstep(.60,.94,nl*sh+k*.5);
  vec3 a=alb*(1.+k*.34);a=mix(a,a*vec3(1.1,.96,1.06),(st.g-.5)*1.1);
  float lu=dot(a,vec3(.33,.45,.22));vec3 dark=mix(a,vec3(lu),.22)*uShade*gSch*1.04+uAmb*(.62+.45*n.y)*(.7+.9*lu);dark*=mix(vec3(.64,.60,.84),vec3(1.),ao);dark=max(vec3(0.),mix(vec3(dot(dark,vec3(.3,.45,.25))),dark,1.15));
  vec3 c=mix(dark,a*uSunCol,l*mix(.72,1.,ao));c+=a*uSunCol*hi*.20;
  float fr=clamp(1.-dot(n,V),0.,1.);fr*=fr*fr;c+=uRim*fr*rimK*(.35+.65*l)*(.7+.6*st.r);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*uFam*1.9,uFamK);
  return lichter(a,n,w,k,c);
}
vec3 luft(vec3 c,vec3 w){
  vec3 D=w-cameraPosition;float d=length(D);D/=max(d,.01);
  float f=1.-exp(-pow(max(d-uFogP.x,0.)/uFogP.y,1.25));float su=pow(clamp(dot(normalize(D+vec3(0.,-D.y*.7,0.)),normalize(vec3(uSun.x,uSun.y*.25,uSun.z))),0.,1.),5.);
  vec3 fc=mix(uFog,uFogSun,su);
  float m=clamp((uFogP.z-w.y)*uFogP.w,0.,1.)*smoothstep(14.,150.,d);
  c=mix(c,mix(uFogHi,fc,.35),m*.85);return mix(c,fc,clamp(f,0.,.985));
}
void schnitt(vec3 w){if(dot(w,uClip.xyz)+uClip.w<0.)discard;}
`;
export function mat(o) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...(o.u || {}) }, vertexShader: o.v, fragmentShader: o.f, side: o.side ?? THREE.FrontSide, transparent: !!o.trans, depthWrite: o.dw ?? true, depthTest: o.dt ?? true, blending: o.blend ?? THREE.NormalBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, defines: o.def || {} }); }
// ---------- Farbstimmungen ----------
const T = (o) => ({ rim: [.46, .41, .34], stars: 0, fp: [50, 620, 7, .06], famK: .13, strahl: .5, warm: 0, wolk: .8, aurora: 0, ...o });
export const STIMMUNG = {
  morgen: T({ sun: [1.12, .98, .80], shade: [.53, .50, .75], amb: [.12, .11, .18], fog: [.90, .82, .84], fogSun: [1.06, .94, .74], fogHi: [.88, .82, .88], fam: [.62, .55, .56], famK: .16, sky: [[.42, .62, .76], [.78, .84, .83], [1.02, .91, .72]], dir: [-.62, .42, -.66], strahl: .55, warm: .3, fp: [36, 430, 12, .06] }),
  tag: T({ sun: [1.13, 1.05, .90], shade: [.52, .54, .80], amb: [.12, .125, .19], fog: [.76, .83, .92], fogSun: [.98, .95, .86], fogHi: [.82, .86, .94], fam: [.56, .56, .54], famK: .07, sky: [[.26, .52, .80], [.56, .77, .92], [.92, .93, .88]], dir: [-.42, .82, -.38], strahl: .25, warm: 0, fp: [80, 900, 5, .04] }),
  gold: T({ sun: [1.18, .98, .70], shade: [.54, .48, .74], amb: [.125, .105, .175], rim: [.56, .43, .27], fog: [.90, .78, .76], fogSun: [1.12, .92, .58], fogHi: [.88, .76, .80], fam: [.62, .53, .47], famK: .18, sky: [[.34, .57, .75], [.80, .80, .72], [1.06, .84, .52]], dir: [.66, .36, -.66], strahl: .62, warm: .5, fp: [44, 520, 9, .06] }),
  daemmer: T({ sun: [1.04, .75, .70], shade: [.44, .39, .68], amb: [.105, .085, .19], rim: [.52, .36, .40], fog: [.62, .53, .72], fogSun: [1.0, .68, .58], fogHi: [.58, .51, .72], fam: [.50, .43, .60], famK: .28, sky: [[.25, .29, .54], [.53, .48, .70], [1.0, .68, .58]], stars: .35, dir: [.74, .30, -.60], strahl: .5, warm: 1, wolk: .4, fp: [34, 420, 9, .07] }),
  nacht: T({ sun: [.56, .60, 1.0], shade: [.24, .25, .50], amb: [.065, .065, .145], rim: [.32, .34, .60], fog: [.31, .31, .56], fogSun: [.50, .48, .76], fogHi: [.36, .35, .60], fam: [.36, .36, .62], famK: .36, sky: [[.075, .095, .235], [.20, .22, .45], [.52, .42, .60]], stars: 1, dir: [-.44, .62, -.65], strahl: .35, warm: 1, wolk: .4, fp: [34, 430, 9, .07] }),
};
// Gebiete färben die Tageszeit um: Faktoren auf Sonne, Schatten, Nebel, Himmel
export const GEBIETSFARBE = {
  wiese: { sun: [1, 1, 1], shade: [1, 1, 1], fog: [1, 1, 1], nebel: 1 }, wald: { sun: [.90, 1.0, .92], shade: [.84, .98, 1.02], fog: [.80, .95, .95], nebel: .42, fam: [.44, .56, .54], famK: .10, boden: 8 },
  kueste: { sun: [1.03, 1.01, .98], shade: [.98, 1.06, 1.04], fog: [.98, 1.04, 1.04], nebel: 1.3 }, schlucht: { sun: [1.05, .98, .92], shade: [.94, .97, 1.02], fog: [1.08, .92, .84], nebel: .9, fam: [.70, .50, .42], famK: .08 },
  moor: { sun: [.84, .92, .96], shade: [.86, .98, 1.02], fog: [.74, .86, .92], nebel: .26, fam: [.42, .52, .56], famK: .22, boden: 11 }, grat: { sun: [.96, .99, 1.08], shade: [.92, 1.0, 1.12], fog: [.94, 1.0, 1.08], nebel: .7, fam: [.56, .60, .74], famK: .10 }, wolken: { sun: [1.06, .98, .94], shade: [1.05, .95, 1.06], fog: [1.06, .94, 1.0], nebel: 1.1 },
};
export const S = JSON.parse(JSON.stringify(STIMMUNG.gold));
export function mischeP(a, b, t) { const o = {}; for (const k in a) { const x = a[k], y = b[k] ?? x; o[k] = Array.isArray(x) ? x.map((v, i) => (Array.isArray(v) ? v.map((q, j) => q + (y[i][j] - q) * t) : v + (y[i] - v) * t)) : x + (y - x) * t; } return o; }
export function faerbe(p, gew) { const o = JSON.parse(JSON.stringify(p)), f = { sun: [0, 0, 0], shade: [0, 0, 0], fog: [0, 0, 0], nebel: 0, famK: 0, boden: 0, fam: [0, 0, 0] }; for (const k in gew) { const g = GEBIETSFARBE[k], w = gew[k]; for (const q of ['sun', 'shade', 'fog']) for (let i = 0; i < 3; i++) f[q][i] += g[q][i] * w; f.nebel += Math.log(g.nebel) * w; f.famK += (g.famK || 0) * w; f.boden += (g.boden || 0) * w; for (let i = 0; i < 3; i++) f.fam[i] += (g.fam ? g.fam[i] : p.fam[i]) * w; } const m = (a, b) => a.map((v, i) => v * b[i]); o.sun = m(o.sun, f.sun); o.shade = m(o.shade, f.shade); o.amb = m(o.amb, f.shade); o.fog = m(o.fog, f.fog); o.fogSun = m(o.fogSun, f.fog.map((v) => (v + 1) / 2)); o.fogHi = m(o.fogHi, f.fog); o.sky = [m(o.sky[0], f.fog.map((v) => (v + 3) / 4)), m(o.sky[1], f.fog.map((v) => (v + 1) / 2)), m(o.sky[2], f.fog.map((v) => (v + 2) / 3))]; const n = Math.exp(f.nebel); o.fp = [o.fp[0] * Math.min(1, n * 1.4), o.fp[1] * n, o.fp[2] + f.boden, o.fp[3]]; o.famK = Math.min(.5, o.famK + f.famK); o.fam = o.fam.map((v, i) => (v + f.fam[i]) / 2); return o; }
export function setzeStimmung(p) { Object.assign(S, p); const s = (u, a) => u.value.setRGB(a[0], a[1], a[2]); s(U.uSunCol, p.sun); s(U.uShade, p.shade); s(U.uAmb, p.amb); s(U.uRim, p.rim); s(U.uFog, p.fog); s(U.uFogSun, p.fogSun); s(U.uFogHi, p.fogHi); s(U.uFam, p.fam); U.uFamK.value = p.famK; s(U.uSky1, p.sky[0]); s(U.uSky2, p.sky[1]); s(U.uSky3, p.sky[2]); U.uStars.value = p.stars; U.uAurora.value = p.aurora; U.uSun.value.set(...p.dir).normalize(); U.uFogP.value.set(...p.fp); U.uWolkS.value = p.wolk; }
