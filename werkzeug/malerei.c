// Malt Wolken und Laubbüschel aus Tupfen. Ausgabe: rohe RGBA-Bilder. R,G = Normale (x,y), B = Tonwert, A = Deckung
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static unsigned s0=1; static float R(void){s0+=0x6D2B79F5;unsigned t=s0;t=(t^(t>>15))*(1|t);t^=t+(t^(t>>7))*(61|t);return ((t^(t>>14))>>0)/4294967296.f;}
#define K(v,a,b) ((v)<(a)?(a):(v)>(b)?(b):(v))
typedef struct{float x,y,z,r;}Ku;
static int W,H; static float *Z,*NX,*NY,*T,*A;
static float *o; // Ergebnis
static void dab(float cx,float cy,float L,float B,float w,const float*c,float al){float co=cosf(w),si=sinf(w);int q=(int)(L+B)+2;for(int j=K((int)cy-q,0,H);j<K((int)cy+q,0,H);j++)for(int i=K((int)cx-q,0,W);i<K((int)cx+q,0,W);i++){float dx=i-cx,dy=j-cy,u=(dx*co+dy*si)/L,v=(-dx*si+dy*co)/B,e=u*u*u*u+v*v;if(e>1)continue;float b=.7f+.3f*sinf(v*9+cx);float m=al*K((1-e)*3,0,1)*b;float*p=o+(i+j*W)*4;for(int a=0;a<3;a++)p[a]+=(c[a]-p[a])*m;p[3]+=(1-p[3])*m;}}
static int cmp(const void*a,const void*b){float x=((Ku*)a)->z,y=((Ku*)b)->z;return x<y?-1:x>y;}
static void wolke(int n,float*bild,int BW,int ox,int oy,int breit){
  Ku*k=malloc(sizeof(Ku)*60000);int m=0;float cx=W/2.f,bo=H*.80f;int tu=breit?6+n%3:3+n%3;
  for(int t=0;t<tu;t++){float u=tu>1?(t+.5f)/tu-.5f:0,hh=(1-powf(fabsf(u)*2,1.6f))*(.55f+.45f*R());if(t==(tu/2+n%2)%tu)hh=1;float x=cx+u*W*(breit?.78f:.56f),top=H*(breit?.38f:.55f)*hh;float y=0,r=H*(breit?.10f:.135f)*(.8f+.4f*R());while(y<top){float q=1-y/top*.55f;k[m++]=(Ku){x+(R()-.5f)*r*1.1f,bo-y-r*.25f,(R()-.5f)*r,r*q*(.85f+.3f*R())};y+=r*q*.62f;}}
  int a=0,e=m;for(int st=0;st<4;st++){int per=st==0?16:st==1?9:st==2?5:3;float f=st==0?.52f:st==1?.46f:.44f;int e2=e;for(int i=a;i<e2&&m<58000;i++)for(int j=0;j<per;j++){float th=R()*6.283f,z=R()*1.25f-.25f,q=sqrtf(fmaxf(0,1-z*z));float nx=cosf(th)*q,ny=sinf(th)*q;if(ny>.35f)ny*=.35f;float r=k[i].r;float rr=r*f*(.6f+.7f*R());k[m++]=(Ku){k[i].x+nx*r*.92f,fminf(k[i].y+ny*r*.92f,bo-rr*.2f),k[i].z+z*r*.92f,rr};}a=e2;e=m;}
  for(int i=0;i<W*H;i++){Z[i]=-1e9;A[i]=0;NX[i]=NY[i]=0;}
  for(int i=0;i<m;i++){Ku q=k[i];for(int y=K((int)(q.y-q.r),0,H);y<K((int)(q.y+q.r)+1,0,H);y++)for(int x=K((int)(q.x-q.r),0,W);x<K((int)(q.x+q.r)+1,0,W);x++){float dx=(x-q.x)/q.r,dy=(y-q.y)/q.r,d=dx*dx+dy*dy;if(d>1)continue;float zz=q.z+sqrtf(1-d)*q.r;int g=x+y*W;if(zz>Z[g]){Z[g]=zz;NX[g]=dx;NY[g]=-dy;A[g]=1;}}}
  // grobe Form gibt die Licht- und Schattenmassen, feine Kugeln die Ränder
  float*bn=calloc(W*H*3,4);{int r=26;float*t1=calloc(W*H*4,4),*sum=calloc((W+1)*4,4);for(int y=0;y<H;y++){for(int x=0;x<W;x++){int g=x+y*W;float z=A[g]?Z[g]:0;float v[4]={NX[g]*A[g],NY[g]*A[g],z*A[g],A[g]};for(int c=0;c<4;c++)sum[(x+1)*4+c]=sum[x*4+c]+v[c];}for(int x=0;x<W;x++){int l=K(x-r,0,W),h=K(x+r+1,0,W);for(int c=0;c<4;c++)t1[(x+y*W)*4+c]=sum[h*4+c]-sum[l*4+c];}}float*s2=calloc((H+1)*4,4);for(int x=0;x<W;x++){for(int y=0;y<H;y++)for(int c=0;c<4;c++)s2[(y+1)*4+c]=s2[y*4+c]+t1[(x+y*W)*4+c];for(int y=0;y<H;y++){int l=K(y-r,0,H),h=K(y+r+1,0,H);float v[4];for(int c=0;c<4;c++)v[c]=s2[h*4+c]-s2[l*4+c];float w=fmaxf(v[3],1);int g=(x+y*W)*3;bn[g]=v[0]/w;bn[g+1]=v[1]/w;bn[g+2]=v[2]/w;}}free(t1);free(sum);free(s2);}
  o=calloc(W*H*4,4);for(int i=0;i<W*H;i++){o[i*4]=o[i*4+1]=.5f;o[i*4+2]=.5f;}
  for(int g=0;g<4;g++){int za=g==0?5000:g==1?16000:g==2?34000:30000;float L=g==0?20:g==1?11:g==2?6:3.4f;for(int i=0;i<za;i++){int x=R()*W,y=R()*H,q=x+y*W;if(!A[q])continue;float nx=NX[q]*.50f+bn[q*3]*1.65f,ny=NY[q]*.50f+bn[q*3+1]*1.65f+.05f,l=sqrtf(nx*nx+ny*ny);if(l>1){nx/=l;ny/=l;}float ho=K((bo-y)/(H*.6f),0,1);float tief=K((Z[q]-bn[q*3+2])/60.f*.5f+.5f,0,1);float c[3]={nx*.5f+.5f,ny*.5f+.5f,K(.16f+.40f*ho+.44f*tief+(R()-.5f)*.10f,0,1)};float w=atan2f(NX[q],NY[q])+ (R()-.5f)*.7f;{int ex=cosf(w)*L*1.1f,ey=sinf(w)*L*1.1f;if(x+ex<0||x-ex<0||x+ex>=W||x-ex>=W||y+ey<0||y-ey<0||y+ey>=H||y-ey>=H||!A[x+ex+(y+ey)*W]||!A[x-ex+(y-ey)*W])if(L>3.5f)continue;}dab(x+(R()-.5f)*3,y+(R()-.5f)*3,L*(.7f+.6f*R()),L*.42f*(.7f+.6f*R()),w,c,g==0?.95f:.8f);}}
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*p=o+(x+y*W)*4;float un=K((bo+H*.05f-y)/(H*.13f),0,1);un=un*un*(3-2*un);float ra=K(fminf(x,W-1-x)/18.f,0,1)*K(fminf(y,H-1-y)/8.f,0,1);float*q=bild+((x+ox)+(y+oy)*BW)*4;for(int c=0;c<3;c++)q[c]=p[c];q[3]=p[3]*un*ra;}
  free(o);free(k);free(bn);
}
static void blattform(float*b,int BW,int ox,int oy,int N,int art,int n){ // art 0 Laub, 1 Nadel, 2 rundes Kleinlaub, 3 Blüten
  W=H=N;o=calloc(N*N*4,4);for(int i=0;i<N*N;i++)o[i*4]=o[i*4+1]=o[i*4+2]=.5f;s0=n*977+art*31+5;int za=art==1?900:art==2?1150:820;
  for(int i=0;i<za;i++){float g=(float)i/za,z=g*1.7f-.7f;if(z>1)z=1;float th=R()*6.283f,q=sqrtf(fmaxf(0,1-z*z*(z>0?1:.2f)))*(.55f+.45f*sqrtf(R()));float nx=cosf(th)*q,ny=sinf(th)*q;float x=N*.5f+nx*N*.37f,y=N*.5f-ny*N*.36f;float ton=.30f+.42f*g+.16f*ny+(R()-.5f)*.22f;float c[3]={nx*.5f+.5f,ny*.5f+.5f,K(ton,0,1)};float w=atan2f(-ny,nx)+(R()-.5f)*(art==1?.9f:2.0f);if(art==1){w=-1.57f+nx*1.0f+(R()-.5f)*1.0f;dab(x,y,N*(.050f+.03f*R()),N*.0075f*(1+R()*.6f),w,c,.95f);}else if(art==0)dab(x,y,N*(.034f+.022f*R()),N*(.014f+.008f*R()),w,c,.95f);else if(art==2)dab(x,y,N*(.024f+.012f*R()),N*(.013f+.007f*R()),w,c,.95f);else dab(x,y,N*(.026f+.014f*R()),N*(.020f+.010f*R()),w,c,.92f);}
  for(int y=0;y<N;y++)for(int x=0;x<N;x++)memcpy(b+((x+ox)+(y+oy)*BW)*4,o+(x+y*N)*4,16);free(o);
}
static void raus(const char*n,float*b,int w,int h){unsigned char*u=malloc(w*h*4);for(int i=0;i<w*h*4;i++)u[i]=K(b[i],0,1)*255+.5f;FILE*f=fopen(n,"wb");fwrite(u,1,w*h*4,f);fclose(f);free(u);}
int main(){int BW=2048,BH=2048;float*b=calloc(BW*BH*4,4);for(int i=0;i<BW*BH;i++)b[i*4]=b[i*4+1]=b[i*4+2]=.5f;W=1024;H=682;int n=W*H;Z=malloc(n*4);NX=malloc(n*4);NY=malloc(n*4);T=malloc(n*4);A=malloc(n*4);
  for(int i=0;i<6;i++){W=1024;H=682;s0=1234+i*7717;wolke(i,b,BW,(i%2)*1024,(i/2)*682,i>=3);}raus("/tmp/wolken.raw",b,BW,BH);
  float*c=calloc(2048*1024*4,4);for(int a=0;a<2;a++)for(int v=0;v<4;v++)blattform(c,2048,v*512,a*512,512,a,v+1);raus("/tmp/laub.raw",c,2048,1024);
  float*d=calloc(1024*512*4,4);for(int v=0;v<2;v++)blattform(d,1024,v*512,0,512,v?3:2,v+9);raus("/tmp/laub2.raw",d,1024,512);return 0;}
