// Materialien: Boden, Gras, Laub, Dinge und Figuren, Wasser, Himmel, Wolken
import * as THREE from 'three'; import { mat, LICHT, KARTE, WIND } from './stil.js';
const VT = 'varying vec3 vW,vN,vC;';
export const boden = () => mat({
  v: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec3 vW;${LICHT}${KARTE}
  void main(){schnitt(vW);vec2 uv=kuv(vW.xz);vec4 nt=texture2D(uNormal,uv);vec3 n=nrm(nt.xyz*2.-1.);vec4 m=texture2D(uMaske,uv);float d=distance(cameraPosition,vW);
   vec3 c=texture2D(uBoden,uv).rgb;float steil=smoothstep(.80,.62,n.y);
   vec3 s1=texture2D(uStroke,vW.xz*.11).rgb,s2=texture2D(uStroke,vW.xz*.37+.3).rgb,s3=texture2D(uStroke,vW.xz*.019).rgb;float nah=smoothstep(90.,12.,d);vec3 st=mix(s3,s1,.35+.35*nah);st=mix(st,s2,.38*nah);
   if(steil>.01){vec3 a=striche(vW,n,.075),b=striche(vW+7.,n,.24);vec3 r=mix(a,b,.35*nah+.1);float lage=texture2D(uStrokeV,vec2(vW.x+vW.z,vW.y*1.8)*.045).g;c=mix(c,c*mix(.74,1.26,smoothstep(.3,.7,r.r*.6+lage*.4)),steil);st=mix(st,r,steil);n=nrm(n+vec3((r.r-.5)*.5,0.,(r.g-.5)*.5)*steil);}
   float gr=m.r;gSch=mix(vec3(1.),vec3(.76,1.0,1.09),gr*(1.-steil));c*=mix(1.,.84+.30*smoothstep(.35,.7,s1.g),gr);c*=1.-.16*nah*gr;c=mix(c,c*vec3(1.08,1.04,.90),smoothstep(.5,.7,s3.g)*.6*gr);
   float weg=m.g;c*=1.+(s2.r-.5)*.25*weg*nah;
   vec3 o=malen(c,n,vW,st,mix(.6,1.,m.a),.12);gl_FragColor=vec4(luft(o,vW),1.);}` });
// Gras lebt ganz auf der Grafikkarte: ein Teppich, der mit der Kamera mitwandert und sich seine Höhe aus der Karte holt
export const halm = (o) => mat({ side: THREE.DoubleSide, u: { uTeppich: { value: new THREE.Vector4(o.L, o.innen, o.aussen, o.gr) } }, def: o.blume ? { BLUME: 1 } : {},
  v: `attribute vec4 iP;attribute float hoch0;attribute vec3 bl;${VT}varying float vH,vB;uniform vec4 uTeppich,uMaehen;uniform vec3 uHero;uniform float uTime;${KARTE}${WIND}uniform sampler2D uStroke;
  void main(){float L=uTeppich.x;vec2 b=iP.xy*L;vec2 p=b+floor((cameraPosition.xz-b)/L+.5)*L;float d=distance(p,cameraPosition.xz);vec2 uv=kuv(p);vec4 m=texture2D(uMaske,uv);float fl=texture2D(uStroke,p*.021).g;
   float g=smoothstep(.10,.75,m.r*(.55+.9*fl)-iP.w*.30);float rand=smoothstep(uTeppich.z,uTeppich.z*.80,d)*smoothstep(uTeppich.y*.86,uTeppich.y,d+.01)*smoothstep(.6,2.3,d);
   #ifdef BLUME
   float wo=smoothstep(.56,.64,texture2D(uStroke,p*.0075+.21).r*.6+texture2D(uStroke,p*.03).g*.4);g=step(.02,g*wo*m.r-iP.w*.25);
   #endif
   float s=uTeppich.w*(.62+.7*fract(iP.z*7.31))*g*rand*(1.-uMaehen.w*.80*smoothstep(uMaehen.z,uMaehen.z*.72,distance(p,uMaehen.xy)+(fl-.5)*3.));if(uv.x<.002||uv.y<.002||uv.x>.998||uv.y>.998)s=0.;
   if(s<.04){gl_Position=vec4(2.,2.,2.,1.);return;}
   float h=hoch(p),a=iP.z*6.2832,c=cos(a),si=sin(a);vec3 q=position*s;q=vec3(q.x*c-q.z*si,q.y,q.x*si+q.z*c);vec3 w=vec3(p.x,h-.05,p.y)+q;
   vec4 wi=wehen(w);float k=hoch0*hoch0;w.xz+=wi.xz*k*s*.42;w.y-=dot(wi.xz,wi.xz)*k*s*.07;
   vec2 e=w.xz-uHero.xz;float r=length(e);float dr=smoothstep(.9,.12,r)*step(abs(w.y-uHero.y),1.4);w.xz+=e/max(r,.02)*dr*.45*hoch0;w.y-=dr*.30*hoch0*s;
   #ifdef BLUME
   float zu=imTakt(p);w=mix(w,vec3(p.x,h+.25*hoch0,p.y)+q*vec3(.35,.8,.35),zu);
   #endif
   vW=w;vH=hoch0;vB=wi.w;vN=normalize(texture2D(uNormal,uv).xyz*2.-1.+vec3(wi.x*.22,0.,wi.z*.22)+normal*.18);vC=texture2D(uBoden,uv).rgb;
   #ifdef BLUME
   float t=fract(iP.w*17.3+floor(texture2D(uStroke,p*.011).r*5.)*.37);vec3 f=t<.3?vec3(1.05,.98,.98):t<.5?vec3(1.05,.82,.42):t<.72?vec3(.98,.66,.80):t<.9?vec3(.72,.68,1.06):vec3(1.05,.56,.46);vC=mix(vC*vec3(.72,.85,.6),f,bl.x);
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `${VT}varying float vH,vB;${LICHT}void main(){schnitt(vW);gSch=vec3(.74,1.0,1.09);vec3 n=nrm(vN),st=texture2D(uStroke,vW.xz*.13).rgb;
   #ifdef BLUME
   vec3 c=vC;vec3 o=malen(c,n,vW,st,.95,.2);
   #else
   vec3 c=vC*mix(vec3(.80,.86,.88),vec3(1.24,1.20,1.0),vH);c*=1.+vB*vH*.24;vec3 o=malen(c,n,vW,st,.74+.26*vH,.22);
   vec3 V=normalize(vW-cameraPosition);float g=pow(clamp(dot(V,uSun),0.,1.),3.);o+=vC*uSunCol*g*vH*.55*uShadowOn;
   #endif
   gl_FragColor=vec4(luft(o,vW),.03);}` });
// Laubkarten: Büschel mit gemalten Normalen, zur Kamera gedreht. iA = Ort+Größe des Baums, iB = Drehung + Farbe
export const laub = (karte, tiefe) => mat({ side: THREE.DoubleSide, u: { uKarte: { value: karte } }, def: tiefe ? { TIEFE: 1 } : {},
  v: `attribute vec4 iA,iB,aZ;attribute vec3 aK,aN;${VT}varying vec2 vQ;varying float vAO,vS;uniform float uTime;${WIND}
  void main(){float c=cos(iB.x),s=sin(iB.x);vec3 k=vec3(aK.x*c+aK.z*s,aK.y,-aK.x*s+aK.z*c)*iA.w;vec3 n=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c);vec3 z=iA.xyz+k;vec4 wi=wehen(z);float hk=clamp(k.y*.12,0.,1.);z.xz+=wi.xz*hk*.30;
   float a=aZ.z+wi.x*.10;vec2 q=position.xy;vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a))*aZ.x*iA.w;vec3 Re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
   float nahe=smoothstep(.8,3.2,distance(cameraPosition,z));vec3 w=z+(Re*r.x+O*r.y)*mix(.05,1.,nahe);w+=n*aZ.x*iA.w*.12;vW=w;vN=n;vS=sin(a);vC=iB.yzw;vAO=aZ.w;vec2 e=step(0.,position.xy);vQ=vec2((e.x+mod(aZ.y,4.))*.25,1.-((1.-e.y)+floor(aZ.y/4.))/3.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec2 vQ;varying float vAO,vS;${VT}${LICHT}uniform sampler2D uKarte;uniform vec3 uHero;
  void main(){vec4 t=texture2D(uKarte,vQ);if(t.a<.42)discard;
   #ifdef TIEFE
   gl_FragColor=vec4(1.);
   #else
   schnitt(vW);{vec3 zh=uHero+vec3(0.,1.05,0.)-cameraPosition;float zl=dot(zh,zh);if(zl<150.){float zt=clamp(dot(vW-cameraPosition,zh)/zl,0.,1.),zq=distance(vW,cameraPosition+zh*zt);if(zt<.93&&zq<.35+.95*zt+(texture2D(uStroke,vQ*3.).r-.5)*.9)discard;}if(distance(vW,cameraPosition)<.9)discard;}vec2 q=t.rg*2.-1.;vec3 Re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),O=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 n=nrm(vN*1.15+(Re*q.x+O*q.y)*.34);gSch=mix(mix(vec3(.72,.86,1.40),vec3(.92,.86,1.02),smoothstep(.40,.65,vC.b)),vec3(.66,.97,1.12),smoothstep(-.06,.05,min(vC.g-vC.r,vC.g-vC.b)));
   vec3 st=vec3(t.b,texture2D(uStroke,vW.xz*.05+vW.y*.04).g,t.b);vec3 c=vC*(.80+.50*t.b);vec3 o=malen(c,n,vW,st,.55+.45*vAO,.35);float g=pow(clamp(dot(normalize(vW-cameraPosition),uSun),0.,1.),4.);o+=vC*uSunCol*g*.38*vAO;gl_FragColor=vec4(luft(o,vW),.15);
   #endif
  }` });
// Stämme und feste Dinge aus der Pflanzenliste (gleiche Instanzwerte wie Laub)
export const stamm = (o = {}) => mat({ def: o.tiefe ? { TIEFE: 1 } : {}, side: o.doppelt ? THREE.DoubleSide : THREE.FrontSide,
  v: `attribute vec3 color;attribute vec4 iA,iB;${VT}varying float vG;uniform float uTime;${o.weich ? WIND : ''}void main(){float c=cos(iB.x),s=sin(iB.x);vec3 p=position*iA.w;vec3 w=iA.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);${o.weich ? 'vec4 wi=wehen(w);float hh=clamp(position.y,0.,3.);w.xz+=wi.xz*hh*hh*.10*iA.w;' : ''}vW=w;vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);vC=color*mix(vec3(1.),iB.yzw,${o.ton ?? 0}.);vG=${o.weich ? 'clamp(position.y*.6,0.,1.)' : '1.'};gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: o.tiefe ? 'void main(){gl_FragColor=vec4(1.);}' : `${VT}varying float vG;${LICHT}void main(){schnitt(vW);vec3 n=nrm(vN);${o.doppelt ? 'if(!gl_FrontFacing)n=-n;n=nrm(n+vec3(0.,.8,0.));' : ''}vec3 st=mix(striche(vW,n,.22),striche(vW+3.1,n,.7),.4);vec3 c=vC;float gl2=max(max(c.r,max(c.g,c.b))-1.12,0.);vec3 o=malen(min(c,vec3(1.12)),n,vW,st,(.65+.35*smoothstep(-.6,.5,n.y))*(.6+.4*vG),.7);o=mix(o,c,clamp(gl2*3.,0.,1.)*.8);gl_FragColor=vec4(luft(o,vW),1.);}` });
// Dinge und Figuren
const SK = `\n#include <skinning_pars_vertex>\n`, SKB = `vec3 transformed=position;vec3 objectNormal=normal;
   #ifdef USE_SKINNING
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   #endif
`;
// Bewegung kleiner Wesen im Shader: uTanz = (Stauchung, Neigung x, Neigung z, Flattern), aT = wie stark ein Teil flattert
const TANZ = `uniform vec4 uTanz;attribute vec2 aT;void tanzen(inout vec3 p,inout vec3 n){float f=uTanz.w*aT.x;if(aT.x>.001){float a=f*(p.x<0.?1.:-1.);float ca=cos(a),sa=sin(a);vec2 q=vec2(p.x,p.y-aT.y);q=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);p.xy=q+vec2(0.,aT.y);n.xy=vec2(n.x*ca-n.y*sa,n.x*sa+n.y*ca);}float s=uTanz.x;p.y*=s;p.xz*=1./sqrt(max(s,.3));p.xz+=uTanz.yz*p.y*p.y;}
`;
export const ding = (o = {}) => mat({ side: o.side, def: { ...(o.figur ? { FIGUR: 1 } : {}), ...(o.slots ? { SLOTS: 1 } : {}), ...(o.tanz ? { TANZ: 1 } : {}) }, trans: o.trans, u: { uTon: { value: new THREE.Color(1, 1, 1) }, uGlut: { value: 0 }, uGlutF: { value: new THREE.Color(1.5, 1.2, .7) }, uWarm: { value: 1 }, uSlot: { value: Array.from({ length: 8 }, () => new THREE.Color(1, 1, 1)) }, uTanz: { value: new THREE.Vector4(1, 0, 0, 0) }, uSchiller: { value: new THREE.Vector4(0, 0, 0, 0) }, uAlpha: { value: 1 } },
  v: `attribute vec3 color;${VT}varying vec3 vL;${SK}
   #ifdef SLOTS
   attribute float aS;uniform vec3 uSlot[8];
   #endif
   #ifdef TANZ
   ${TANZ}
   #endif
   void main(){${SKB}
   #ifdef TANZ
   tanzen(transformed,objectNormal);
   #endif
   vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   w=modelMatrix*w;vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*n);vC=color;
   #ifdef SLOTS
   int s=int(aS+.5);if(s>0)vC=color*uSlot[s-1]*1.0;
   #endif
   gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: o.tiefe ? 'void main(){gl_FragColor=vec4(1.);}' : `${VT}varying vec3 vL;${LICHT}uniform vec3 uTon,uGlutF;uniform float uGlut,uWarm,uAlpha;uniform vec4 uSchiller;
  void main(){schnitt(vW);if(uAlpha<.99){ivec2 b=ivec2(gl_FragCoord.xy)&3;int k=b.x+b.y*4;if(float((k*7+(b.y&1)*5)&15)/16.+.03>uAlpha)discard;}vec3 n=nrm(vN);
   #ifdef FIGUR
   vec3 st=mix(vec3(.5),striche(vL*2.6,n,.35),.50);
   #else
   vec3 st=mix(striche(vW,n,.16),striche(vW+3.1,n,.46),.45);
   #endif
   vec3 c=vC*uTon;
   if(uSchiller.x>0.){vec3 V=normalize(cameraPosition-vW);float fr=dot(n,V);if(uSchiller.x<1.5){c=mix(c,vec3(1.10,.84,.36)*(.55+.75*dot(c,vec3(.33))),.78);}else if(uSchiller.x<2.5){c=mix(c,vec3(.74,.82,1.10)*(.6+.7*dot(c,vec3(.33))),.80);}else{vec3 r=.62+.38*cos(6.283*(vec3(0.,.33,.67)+fr*.8+vL.y*.9+uTime*.10));c=mix(c,r*(.6+.7*dot(c,vec3(.33))),.80);}}
   float gl2=max(max(c.r,max(c.g,c.b))-1.12,0.);vec3 o=malen(min(c,vec3(1.1)),n,vW,st,.72+.28*smoothstep(-.6,.5,n.y),1.);o=mix(o,c*(1.0+uWarm*.3),clamp(gl2*3.,0.,1.)*(.4+.6*uWarm));
   o=mix(o,uGlutF,uGlut*(.55+.45*smoothstep(.0,.8,1.-dot(n,normalize(cameraPosition-vW)))));gl_FragColor=vec4(luft(o,vW),1.);}` });
export const tusche = (dick = .012, o = {}) => mat({ def: { ...(o.tanz ? { TANZ: 1 } : {}) }, side: THREE.BackSide, u: { uDick: { value: dick }, uTanz: { value: new THREE.Vector4(1, 0, 0, 0) }, uAlpha: { value: 1 } },
  v: `uniform float uDick;varying vec3 vW;${SK}
   #ifdef TANZ
   ${TANZ}
   #endif
   void main(){${SKB}
   #ifdef TANZ
   tanzen(transformed,objectNormal);
   #endif
   vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
   #endif
   w=modelMatrix*w;n=normalize(mat3(modelMatrix)*n);float d=distance(cameraPosition,w.xyz);w.xyz+=n*uDick*(.45+.10*d)*(.75+.5*sin(position.x*9.+position.y*7.))*smoothstep(60.,30.,d);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec3 vW;${LICHT}uniform float uAlpha;void main(){schnitt(vW);if(uAlpha<.99)discard;gl_FragColor=vec4(luft(mix(vec3(.21,.12,.27),uShade*.45,.35),vW),1.);}` });
export const auge = (o = {}) => mat({ def: o.tanz ? { TANZ: 1 } : {}, u: { uLid: { value: 0 }, uIris: { value: new THREE.Color(.45, .25, .2) }, uHaut: { value: new THREE.Color(.95, .8, .7) }, uTanz: { value: new THREE.Vector4(1, 0, 0, 0) }, uAlpha: { value: 1 } },
  v: `attribute vec2 aE;varying vec2 vE;varying vec3 vW,vN;${SK}
   #ifdef TANZ
   ${TANZ}
   #endif
   void main(){${SKB}
   #ifdef TANZ
   tanzen(transformed,objectNormal);
   #endif
   vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vE=aE;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vE;varying vec3 vW,vN;${LICHT}uniform float uLid,uAlpha;uniform vec3 uIris,uHaut;
  void main(){schnitt(vW);if(uAlpha<.99)discard;vec2 e=vE;vec3 dunkel=vec3(.10,.06,.15);vec3 c=mix(dunkel,uIris,smoothstep(.15,-.85,e.y)*smoothstep(1.,.6,length(e))*.85);
   c=mix(c,vec3(1.),smoothstep(.34,.26,length((e-vec2(-.30,.36))*vec2(1.,.9))));c=mix(c,vec3(.95,.93,1.),smoothstep(.17,.11,length(e-vec2(.32,-.36)))*.85);
   float l=smoothstep(.04,-.04,e.y-(1.05-2.1*max(uLid,0.)));if(uLid<-.01){l=smoothstep(.20,.12,abs(e.y-(.34-e.x*e.x*.95)))*smoothstep(1.02,.90,abs(e.x));c=dunkel;}vec3 h=malen(uHaut,nrm(vN),vW,vec3(.5),1.,.3);c=mix(h,c*(.55+.45*dot(uSunCol,vec3(.33))),l);gl_FragColor=vec4(luft(c,vW),1.);}` });
export const wasser = (o = {}) => mat({ trans: true, u: { uFluss: { value: o.fluss ? 1 : 0 }, uTief: { value: new THREE.Color(...(o.tief || [.22, .40, .56])) }, uFlach: { value: new THREE.Color(...(o.flach || [.42, .62, .62])) } },
  v: `attribute vec2 aFl;varying vec2 vF;varying vec3 vW;varying vec4 vS;uniform mat4 uSpiegelM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vF=aFl;vS=uSpiegelM*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vF;varying vec3 vW;varying vec4 vS;${LICHT}${KARTE}uniform vec3 uSky1,uSky2,uSky3,uTief,uFlach;uniform sampler2D uSpiegel;uniform float uSpiegelAn,uFluss;
  void main(){schnitt(vW);vec3 D=vW-cameraPosition;float d=length(D);vec3 V=-D/d;float t=uTime;float tief=vW.y-hoch(vW.xz);
   vec2 q=vW.xz;vec2 sc=mix(vec2(.035,.12),vec2(.05,.05),uFluss);vec2 fl=vF;float ph=fract(t*.22),ph2=fract(t*.22+.5),m=abs(ph*2.-1.);
   vec2 a=q*sc-fl*ph*.42,b=q*sc-fl*ph2*.42+.37;vec3 s=mix(texture2D(uStroke,a).rgb,texture2D(uStroke,b).rgb,m),s2=mix(texture2D(uStroke,a*2.7+.2).rgb,texture2D(uStroke,b*2.7+.2).rgb,m);
   float fern=smoothstep(8.,160.,d);vec2 we=(vec2(s.r,s2.g)-.5)*mix(1.,.35,fern);vec3 n=normalize(vec3(we.x*.22,1.,we.y*.22));
   vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 him=mix(uSky3,uSky2,smoothstep(.0,.16,R.y));him=mix(him,uSky1,smoothstep(.12,.65,R.y));
   vec2 uv=vS.xy/vS.w*.5+.5;uv+=vec2(we.x*.018,we.y*.05)*mix(1.,.5,fern);vec4 sp=texture2D(uSpiegel,clamp(uv,vec2(.002),vec2(.998)));him=mix(him,sp.rgb,uSpiegelAn*smoothstep(.0,.025,sp.a));
   float fr=.10+.90*pow(1.-clamp(dot(V,n),0.,1.),3.2);float sh=schatten(vW,vec3(0.,1.,0.),s.b);
   vec3 k=mix(uFlach,uTief,smoothstep(.1,2.6,tief+(s.g-.5)*.8));k=k*(uShade*.75+uSunCol*.42*sh)+uSky1*.06;
   vec3 c=mix(k,him,clamp(fr,0.,.94));c=mix(c,him*1.05+.02,smoothstep(.56,.66,s.r)*.32);c*=1.-smoothstep(.44,.30,s.r)*.18;
   vec3 H=normalize(V+uSun);float gz=clamp(dot(n,H),0.,1.),gl=pow(gz,70.)*smoothstep(.56,.70,s2.r*.55+s.g*.45)*1.15+pow(gz,900.)*.8+smoothstep(.70,.78,s2.r*.6+s.b*.4)*pow(clamp(dot(normalize(vec3(R.x,0.,R.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.,1.),10.)*.9;c+=uSunCol*gl*sh*.9;
   float sch=smoothstep(.20,.05,tief+(s.r-.5)*.34)+smoothstep(.03,.0,abs(tief-.42-.10*sin(t*.9+q.x*.6)+(s2.r-.5)*.35))*.55;c=mix(c,mix(uFog,vec3(1.),.45)*(.5+.5*sh),clamp(sch,0.,1.)*.75);
   c=lichter(vec3(.7),n,vW,s2.r-.5,c);gl_FragColor=vec4(luft(c,vW),smoothstep(-.02,.10,tief)*mix(.72,.97,smoothstep(.0,1.4,tief+fr)));}` });
export const wasserfall = () => mat({ trans: true, side: THREE.DoubleSide,
  v: `varying vec2 vQ;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vQ=uv;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vQ;varying vec3 vW;${LICHT}uniform vec3 uSky1;void main(){schnitt(vW);float s=texture2D(uStrokeV,vec2(vQ.x*.7,-vW.y*.05+uTime*.55)).r,s2=texture2D(uStrokeV,vec2(vQ.x*1.6+.3,-vW.y*.09+uTime*.85)).g;vec3 c=mix(uShade*vec3(.85,1.02,1.18)+uSky1*.2,mix(uFog,vec3(1.05),.6),smoothstep(.36,.60,s*.6+s2*.4+(1.-vQ.y)*.10));c*=.55+.45*dot(uSunCol,vec3(.36));float r=min(vQ.x,1.-vQ.x);float a=smoothstep(.0,.12,r+(s-.5)*.22);a*=1.-smoothstep(.75,1.,1.-vQ.y)*.4;gl_FragColor=vec4(luft(c,vW),a*.94);}` });
export const himmel = () => mat({ side: THREE.BackSide, dw: false,
  v: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  f: `varying vec3 vD;uniform float uTime,uStars,uAurora;uniform vec3 uSky1,uSky2,uSky3,uSun,uSunCol,uFog,uFogSun;uniform sampler2D uStroke,uStrokeV;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.2)))*43758.5);}
  void main(){vec3 d=normalize(vD);float y=d.y,az=atan(d.x,d.z);vec2 q=vec2(az,y);float s=texture2D(uStroke,vec2(az*.4775,y*2.1)).r;vec3 S=normalize(uSun);vec3 Sf=normalize(vec3(S.x,S.y*.25,S.z));float su=pow(clamp(dot(normalize(vec3(d.x,d.y*.4,d.z)),Sf),0.,1.),3.);
   vec3 c=mix(uSky3,uSky2,smoothstep(-.02,.26,y+(s-.5)*.05));c=mix(c,uSky1,smoothstep(.16,.78,y+(s-.5)*.10));c=mix(c,mix(c,uFogSun,.55),su*smoothstep(.55,.0,y));
   // Zirren: lange, gezogene Pinselstriche
   vec2 z=d.xz/(y*1.6+.22);float ci=texture2D(uStroke,vec2(z.x*.055+uTime*.0012,z.y*.24+z.x*.05)).r*.62+texture2D(uStroke,vec2(z.x*.13+uTime*.0018,z.y*.62)).g*.38;float ck=smoothstep(.57,.70,ci)*smoothstep(.05,.24,y)*smoothstep(1.05,.45,y);c=mix(c,mix(mix(uSky2,vec3(1.),.45),uSunCol*.92,.35),ck*.50*(1.-uStars*.55));
   c=mix(c,mix(uFog,uFogSun,su),smoothstep(.055,-.03,y));
   float sd=dot(d,S);float mo=uStars;c+=uSunCol*(pow(clamp(sd,1e-4,1.),220.)*.55+pow(clamp(sd,1e-4,1.),22.)*.20)*(1.-mo*.55);float ra=.99925-mo*.00035;float sch=smoothstep(ra-.00022,ra+.00012,sd+(s-.5)*.00012);c=mix(c,mix(vec3(1.35,1.28,1.08),vec3(1.12,1.10,1.02)*(.86+.22*texture2D(uStroke,d.xy*6.).r),step(.5,mo)),sch);
   vec2 g=vec2(az*30.,y*40.),i=floor(g),f=fract(g)-.5;float r=h(i);if(r>.80&&uStars>.02){vec2 o=(vec2(h(i+3.),h(i+7.))-.5)*.7;float gr=.03+.055*h(i+1.)*h(i+5.);c+=vec3(1.,.97,.92)*smoothstep(gr,.0,length((f-o)*vec2(max(.25,sqrt(1.-y*y)),1.)))*uStars*(.55+.45*sin(uTime*1.6+r*90.))*smoothstep(.04,.35,y);}
   if(uAurora>.01){float w=az*2.+sin(az*3.+uTime*.12)*.5;float v=texture2D(uStrokeV,vec2(w*.10+uTime*.004,.3)).r;float ba=.30+.13*sin(w*1.7+uTime*.1)+.07*sin(w*4.1);float k=smoothstep(ba-.02,ba+.05,y)*exp(-max(y-ba,0.)*4.6)*(.45+1.1*v);c+=mix(vec3(.25,.95,.66),vec3(.62,.42,1.),clamp((y-ba)*3.4,0.,1.))*k*uAurora*.75;}
   gl_FragColor=vec4(c,1.);}` });
// Aufgetürmte Wolken: gemalte Bilder mit Normalen, damit das Licht der Tageszeit folgt
export const wolke = (karte) => mat({ trans: true, dw: false, side: THREE.DoubleSide, u: { uKarte: { value: karte }, uDeckung: { value: 1 } },
  v: `attribute vec4 iA,iB;varying vec2 vQ;varying vec3 vW;varying float vF,vA;uniform float uTime;void main(){float a=iA.x+uTime*iB.w*.00035;vec3 z=vec3(sin(a)*iA.y,iA.z,cos(a)*iA.y);vec3 Re=vec3(cos(a),0.,-sin(a));vec2 p=position.xy;vec3 w=z+Re*p.x*iA.w*1.5*iB.y+vec3(0.,1.,0.)*(p.y+.5)*iA.w;w.xz+=cameraPosition.xz*.94;w.y+=cameraPosition.y*.72;vW=w;vF=iB.y;float k=iB.x;vQ=vec2((p.x+.5+mod(k,2.))*.5,1.-((.5-p.y)+floor(k/2.))*.33301);vA=iB.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec2 vQ;varying vec3 vW;varying float vF,vA;uniform sampler2D uKarte,uStroke;uniform vec3 uSun,uSunCol,uShade,uAmb,uFog,uFogSun,uSky1,uSky2,uRim;uniform float uStars,uDeckung;
  void main(){vec4 t=texture2D(uKarte,vQ);if(t.a<.02)discard;vec2 n=(t.rg*2.-1.)*vec2(vF,1.);vec3 D=normalize(vW-cameraPosition);vec3 Re=normalize(vec3(-D.z,0.,D.x));vec3 S=normalize(uSun);float vor=dot(D,S);vec3 N=normalize(Re*n.x+vec3(0.,1.,0.)*n.y-D*sqrt(max(.05,1.-dot(n,n))));
   float l=dot(N,normalize(S+vec3(0.,.35,0.)));l=mix(l,(dot(vec2(n.x,n.y),normalize(vec2(dot(Re,S),S.y+.35)))+.15),.45);float k=t.b-.5;float a=smoothstep(-.34,.56,l+k*.75),hi=smoothstep(.55,.95,l+k*.7);
   vec3 sch=mix(uShade*1.02+uAmb*1.6,uSky2,.38);vec3 li=mix(uSunCol,vec3(dot(uSunCol,vec3(.36,.36,.28))),.42)*.94+uFogSun*.08;vec3 c=mix(sch,li,a);c=mix(c,mix(li,vec3(1.15,1.12,1.04)*max(uSunCol.r,max(uSunCol.g,uSunCol.b)),.7),hi*.55);
   float kante=1.-smoothstep(.15,.75,sqrt(max(0.,1.-dot(n,n))));c+=uSunCol*kante*pow(clamp(vor,0.,1.),6.)*.55;
   float su=pow(clamp(vor,0.,1.),3.);c=mix(c,mix(uFog,uFogSun,su),vA*.62);gl_FragColor=vec4(c,smoothstep(.12,.70,t.a)*uDeckung);}` });
// Ferne Bergketten hinter dem Rand der Welt
export const ferne = () => mat({ v: `attribute float aH;varying vec3 vW;varying float vH;void main(){vec3 p=position;p.xz+=cameraPosition.xz*.55;vW=p;vH=aH;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, side: THREE.DoubleSide,
  f: `varying vec3 vW;varying float vH;uniform vec3 uShade,uFog,uFogSun,uFogHi,uSun,uSunCol,uSky2;uniform sampler2D uStrokeV,uStroke;void main(){vec3 D=normalize(vW-cameraPosition);float a=atan(D.x,D.z);float s=texture2D(uStrokeV,vec2(a*3.2,vW.y*.0065)).r;float su=pow(clamp(dot(normalize(vec3(D.x,0.,D.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.,1.),4.);vec3 f=mix(uFog,uFogSun,su);vec3 c=mix(uShade*1.05,uSky2,.42);c=mix(c,c*1.18+uSunCol*.10,smoothstep(.45,.65,s)*smoothstep(.2,.9,vH));c=mix(f,c,mix(.10,.72,smoothstep(.05,.95,vH)));gl_FragColor=vec4(c,1.);}` });
// Punkte: Glühwürmchen, Pollen, Funken, Blätter. iP Ort, iQ Farbe+Größe, iR Art/Alpha
export const punkte = () => mat({ trans: true, dw: false, u: { uPx: { value: 700 } }, blend: THREE.CustomBlending, v: `attribute vec4 iC;attribute vec2 iR;varying vec4 vC;varying vec2 vR;varying float vSq;uniform float uPx;void main(){vec4 p=viewMatrix*vec4(position,1.);vC=iC;vR=iR;vSq=1.;gl_Position=projectionMatrix*p;if(iR.y>=4.){vec3 d=cameraPosition-position;vSq=max(.07,abs(d.y)/length(d));vC.a*=smoothstep(2.,6.5,-p.z);vec2 h=normalize(d.xz);vec4 g=projectionMatrix*viewMatrix*vec4(position+vec3(h.x,.08,h.y)*vec3(iR.x*.75,1.,iR.x*.75),1.);gl_Position.z=g.z/g.w*gl_Position.w;}gl_PointSize=clamp(iR.x*uPx/max(.1,-p.z),1.5,240.);}`,
  f: `varying vec4 vC;varying vec2 vR;varying float vSq;uniform sampler2D uStroke;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a;float art=floor(vR.y);if(art<.5){a=exp(-r*r*5.)*1.1-.02;a+=smoothstep(.30,.12,r)*.9;}else if(art<1.5){float w=fract(vR.y)*6.283;vec2 p=vec2(q.x*cos(w)-q.y*sin(w),q.x*sin(w)+q.y*cos(w));a=smoothstep(1.,.75,length(p*vec2(1.25,2.6))+(texture2D(uStroke,p*.2).r-.5)*.6);}else if(art<2.5){a=smoothstep(.12,.0,abs(r-.82))*.9;}else if(art>3.5){vec2 p=vec2(q.x,q.y/vSq);float d=length(p);if(d>1.)discard;float n=texture2D(uStroke,p*.23+fract(vR.y)*7.).r;a=smoothstep(.20,.0,abs(d-.78))*(.25+.95*smoothstep(.34,.62,n));}else{a=smoothstep(1.,.3,r+(texture2D(uStroke,q*.16+fract(vR.y)).r-.5)*.9)*.8;}a=clamp(a,0.,1.)*vC.a;if(a<.01)discard;float add=art<.5||art>1.5&&art<2.5?0.:1.;gl_FragColor=vec4(vC.rgb*a,a*add);}` });

// Wolkenmeer: eine wogende Decke aus gemalten Haufenwolken
export const wolkenmeer = () => mat({ v: `varying vec3 vW,vN;varying float vH;uniform float uTime;
float hz(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}
float bausch(vec2 p,float d){float a=rz(p*.011+uTime*.006),b=rz(p*.027-uTime*.004+7.),c=rz(p*.071+uTime*.012+3.);float k=1.-abs(b*2.-1.);float g=1.-abs(c*2.-1.);return a*22.+k*k*9.*(1.-smoothstep(500.,1600.,d))+g*g*3.4*(1.-smoothstep(120.,420.,d))-22.;}
void main(){vec3 w=(modelMatrix*vec4(position,1.)).xyz;float d=distance(w.xz,cameraPosition.xz);float e=max(1.2,d*.02);float h=bausch(w.xz,d),hx=bausch(w.xz+vec2(e,0.),d),hz2=bausch(w.xz+vec2(0.,e),d);w.y+=h;vH=h;vN=normalize(vec3((h-hx)/e,.55,(h-hz2)/e));vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `varying vec3 vW,vN;varying float vH;uniform vec3 uSun,uSunCol,uShade,uAmb,uFog,uFogSun,uFogHi,uSky2;uniform sampler2D uStroke;
  void main(){vec3 D=normalize(vW-cameraPosition),N=normalize(vN);float d=distance(vW,cameraPosition);vec2 q=vW.xz*.016;float s=texture2D(uStroke,q).r*.6+texture2D(uStroke,vW.xz*.061).r*.4-.5;s*=1.-smoothstep(300.,1200.,d)*.7;vec3 S=normalize(uSun+vec3(0.,.22,0.));float l=dot(N,S)*1.15-.12+s*.55+vH*.012;float a=smoothstep(.05,.62,l),hi=smoothstep(.62,.95,l);
   vec3 sch=mix(uShade*1.05+uAmb*1.5,uSky2,.42);vec3 li=mix(uSunCol,vec3(dot(uSunCol,vec3(.36,.36,.28))),.32)*.96+uFogSun*.06;vec3 c=mix(sch,li,a);c=mix(c,li*1.08,hi*.6);float su=pow(clamp(dot(D,normalize(vec3(uSun.x,uSun.y*.2,uSun.z))),0.,1.),4.);c+=uSunCol*pow(clamp(dot(D,normalize(uSun)),0.,1.),8.)*(1.-a)*.25;float f=1.-exp(-pow(d/1500.,1.3));c=mix(c,mix(uFogHi,uFogSun,su),clamp(f,0.,.96));gl_FragColor=vec4(c,.02);}` });

// Regen: gemalte Striche in einem Kasten um die Kamera
export const regen = () => mat({ trans: true, dw: false, side: THREE.DoubleSide, u: { uRegen: { value: 0 } }, v: `attribute vec3 iP;varying float vA;varying vec2 vU;uniform float uTime,uRegen;void main(){vec3 B=vec3(34.,18.,34.),w=iP*B;w.y-=uTime*(13.+iP.x*5.);w.x+=uTime*2.2;vec3 c=cameraPosition;vec3 q=mod(w-c+B*.5,B)-B*.5+c;vec3 V=normalize(q-c),R=normalize(cross(V,vec3(0.,1.,0.)));vec3 d=normalize(vec3(.15,-1.,0.));vec3 p=q+R*position.x*.016+d*position.y*(.5+iP.z*.5);vU=position.xy;float e=distance(q,c);vA=uRegen*smoothstep(1.2,3.5,e)*(1.-smoothstep(11.,17.,e))*step(iP.y,uRegen+.05);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  f: `varying float vA;varying vec2 vU;uniform vec3 uFog,uSunCol,uFogHi;void main(){float a=vA*(1.-abs(vU.x))*smoothstep(0.,.35,vU.y)*(1.-smoothstep(.7,1.,vU.y))*.55;gl_FragColor=vec4(mix(uFogHi,vec3(1.,.98,1.05),.55)*a,a*.5);}` });
// Regenbogen: ein breiter Pinselzug aus sieben Farben
export const regenbogen = () => mat({ trans: true, dw: false, dt: true, side: THREE.DoubleSide, u: { uBogen: { value: 0 } }, v: `varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);w.xz+=cameraPosition.xz;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `varying vec2 vU;varying vec3 vW;uniform float uBogen;uniform sampler2D uStroke;void main(){float s=texture2D(uStroke,vec2(vU.x*3.,vU.y*.5)).r-.5,b=clamp(vU.y+s*.05,0.,.999)*6.;float i=floor(b),f=smoothstep(.25,.75,fract(b)+s*.7);vec3 C[7];C[0]=vec3(.72,.56,.95);C[1]=vec3(.50,.62,.98);C[2]=vec3(.48,.84,.90);C[3]=vec3(.62,.88,.56);C[4]=vec3(1.,.90,.50);C[5]=vec3(1.,.70,.46);C[6]=vec3(.98,.52,.54);int k=int(i);vec3 a=C[0],d=C[1];for(int q=0;q<6;q++){if(q==k){a=C[q];d=C[q+1];}}float e=smoothstep(0.,.14,vU.y)*(1.-smoothstep(.86,1.,vU.y))*smoothstep(0.,.12,vU.x)*(1.-smoothstep(.88,1.,vU.x));float al=e*uBogen*(.50+s*.35);gl_FragColor=vec4(mix(a,d,f)*al,al*.75);}` });

export const schwarm = () => mat({ side: THREE.DoubleSide, v: `attribute vec4 iA,iB;varying vec3 vW;uniform float uTime;void main(){float a=iB.x*6.283+uTime*iB.w;vec3 c=vec3(iA.x+sin(a)*iA.w,iA.y+sin(uTime*.4+iB.y)*2.,iA.z+cos(a)*iA.w);vec3 f=vec3(cos(a),0.,-sin(a)),r=vec3(f.z,0.,-f.x);float g=.35+.65*smoothstep(-.3,.5,sin(uTime*.5+iB.y));float fl=sin(uTime*9.*iB.z+iB.y)*g;vec3 p=position*iB.z*.62;vec3 w=c+r*p.x+f*p.z+vec3(0.,abs(p.x)*(.25+fl*.75),0.);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  f: `${LICHT}varying vec3 vW;void main(){schnitt(vW);vec3 c=mix(uShade*.75,uSunCol*.9,.35);gl_FragColor=vec4(luft(c,vW),.05);}` });
