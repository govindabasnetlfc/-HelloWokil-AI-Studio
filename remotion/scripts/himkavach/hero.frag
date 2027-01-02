#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform int AA; 
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
// tapered capsule: returns distance, t along
vec2 cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float t=dot(pa,ba)/dot(ba,ba),c=sat(t);return vec2(length(pa-ba*c)-mix(r1,r2,c),t);}
// plate sleeve on a limb between t0..t1 with n overlapping lames
float sleeve(vec3 p,vec3 a,vec3 b,float r1,float r2,float t0,float t1,float n,float fl){
 vec2 c=cap(p,a,b,r1,r2);c.y-=.55*(p.z-mix(a.z,b.z,sat(c.y)));float tt=sat((c.y-t0)/(t1-t0));c.x-=.016*sin(3.14*pow(tt,.7))-.010*tt;float u=(c.y-t0)/(t1-t0);float L=length(b-a);
 float s=fract(sat(u)*n-1e-3);float d=c.x-fl*s;return smax(d,max(t0-c.y,c.y-t1)*L,.012);}
const vec3 SH=vec3(.265,1.5,-.01),EL=vec3(.405,1.215,-.03),WR=vec3(.455,.965,.07),HP=vec3(.115,.97,0.),KN=vec3(.165,.54,.035),AN=vec3(.205,.11,-.02);
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float peak(vec2 p){ // three-summit core, 2D
 p.x=abs(p.x);float c=max(dot(p-vec2(0,.052),normalize(vec2(1.25,1.))),-p.y-.03);
 float s=max(dot(vec2(abs(p.x-.045),p.y)-vec2(0,.016),normalize(vec2(1.1,1.))),-p.y-.03);return min(c,s);}
vec2 body(vec3 w){
 vec3 p=w; p.x=abs(p.x); vec3 q;
 // undersuit
 float d=ell(p-vec3(0,1.37,0),vec3(.235,.23,.145));
 d=smin(d,ell(p-vec3(0,1.13,0),vec3(.155,.17,.112)),.12);
 d=smin(d,ell(p-vec3(.05,.97,0),vec3(.14,.12,.12)),.08);
 d=smin(d,cap(p,vec3(0,1.52,-.01),vec3(0,1.7,0),.07,.06).x,.06);
 d=smin(d,cap(p,SH,EL,.083,.062).x,.05);
 d=smin(d,cap(p,EL,WR,.064,.042).x,.03);
 d=smin(d,cap(p,HP,KN,.112,.074).x,.05);
 d=smin(d,cap(p,KN,AN,.076,.046).x,.03);
 vec2 r=vec2(d,1);
 // cuirass
 float c=ell(p-vec3(0,1.385,.012),vec3(.262,.205,.17));
 c=smin(c,ell(p-vec3(.105,1.415,.075),vec3(.125,.10,.10)),.07);
 c=smax(c,-(p.y-1.245-.22*p.x),.02);
 c=smax(c,p.y-1.575+.25*p.x,.03);
 c=max(c,-(abs(p.x-.10-.35*(p.y-1.3))-.0035)*1.)<0.?c:c; 
 float vv=1.425-(p.y-.42*p.x);if(vv>0.)c-=.011*fract(vv/.05);
 r=U(r,vec2(c,2));
 // chest keel: ivory breastplate yoke
 float y=ell(p-vec3(0,1.40,.02),vec3(.262,.208,.186));
 float yk=max(p.x*.8+(1.345-p.y)*.62-.075-.0*p.y, p.y-1.535+.45*p.x);
 y=smax(y,yk,.014);y=max(y,-p.z); r=U(r,vec2(y,16));r=U(r,vec2(max(y-.005,-(yk+.014)),4));
 // core
 float pk=peak((p.xy-vec2(0,1.432))*.92);
 float cz=p.z-.198-.06*(1.43-p.y);
 r=U(r,vec2(max(pk-.013,abs(cz)-.016)-.003,4));
 r=U(r,vec2(max(pk+.001,abs(cz-.004)-.018),5));
 // collar
 q=p-vec3(0,1.585,-.012);float cl=abs(length(q.xz*vec2(1.,1.1))-.108-.25*q.y)-.009;cl=smax(cl,abs(q.y)-.035-.25*max(-q.z,0.),.008);r=U(r,vec2(cl,4));
 // abdomen lames
 {float u=(1.285-p.y)/.052;float s=fract(u);vec3 e=vec3(.172,.19,.128)+.014*s;float a=ell(p-vec3(0,1.14,.006),e);
  a=smax(a,max(p.y-1.285,1.03-p.y),.01);r=U(r,vec2(a,8));}
 // belt
 {q=p-vec3(0,1.025,.0);float b=length(q.xz/vec2(.182,.142))-1.;b*=.14;b=smax(b,abs(q.y+.06*q.x)-.026,.01);r=U(r,vec2(b,4));
  r=U(r,vec2(box(vec3(rt(.785)*(p.xy-vec2(0,1.02)),p.z-.145),vec3(.036,.036,.02),.006),3));}
 // tabard
 {float z=.152+.05*(1.-p.y)+.010*sin(p.x*48.)*(1.-p.y)*1.6;float b=box(vec3(p.x,p.y-.80+.25*p.x,p.z-z),vec3(.066+.02*(1.-p.y),.215,.007),.004);r=U(r,vec2(b*.8,9));}
 // tassets (hanging hip plates)
 for(int i=0;i<2;i++){float a=i==0?.62:1.35;q=p-vec3(0,1.,0);q.xz=rt(-a)*q.xz; // rotate so panel faces +z
  float yy=-q.y;q.z-=(i==0?.160:.196)+.26*yy;float s=fract(yy/.066);
  float b=box(vec3(q.x,q.y+.15+.12*abs(q.x),q.z-.014*s),vec3(.074+.10*yy*.5,.15,.011),.006);r=U(r,vec2(b*.8,10));}
 // pagoda pauldrons: three flared tiers
 for(int i=0;i<3;i++){float f=float(i);q=p-vec3(.285+.030*f,1.565-.058*f,-.01);q.xy=rt(-.42)*q.xy;
  float rr=length(q.xz*vec2(1.,.92));float R0=.088+.022*f;
  float up=.055*pow(sat(rr/R0),3.)*.55;             // upturned eave
  float t=ell(vec3(q.x,q.y-up+.02,q.z),vec3(R0+.012,.135,R0+.012));t=max(t,-(q.y-up));t=max(t,rr-R0);
  r=U(r,vec2(t*.75-.003,11.+f*.01));}
 // finial
 r=U(r,vec2(cap(p,vec3(.262,1.615,-.01),vec3(.245,1.672,-.01),.017,.004).x,4));
 // upper-arm, vambrace, elbow
 r=U(r,vec2(sleeve(p,SH,EL,.085,.070,.36,.86,4.,.011)*.8,2));
 r=U(r,vec2(ell(p-EL-vec3(.012,.0,-.028),vec3(.05,.062,.05)),4));
 r=U(r,vec2(sleeve(p,EL,WR,.078,.058,.14,.92,4.,.011)*.8,3));
 {vec2 c2=cap(p,EL,WR,.094,.072);r=U(r,vec2(smax(c2.x,(abs(c2.y-.9)-.05)*.27,.006),4));
  // forearm ridge fin
  q=p-mix(EL,WR,.45);q.xy=rt(-.2)*q.xy;q.x-=.082;r=U(r,vec2(box(q,vec3(.012,.105,.02),.01),4));}
 // fist
 {q=p-WR-vec3(.014,-.075,.028);float f=box(q,vec3(.036,.052,.046),.022);
  f=smax(f,-(length(vec2(q.z-.05,q.y+.02))-.0),.01);float g=1e3;
  for(int i=0;i<4;i++){float fi=float(i);vec3 k=q-vec3(.006,-.040+.0*fi,.040-.026*fi);g=min(g,ell(k,vec3(.040,.026,.0135)));}
  f=smin(f,g,.008);f=smin(f,cap(q,vec3(-.01,.03,.045),vec3(-.026,-.022,.05),.016,.013).x,.008);r=U(r,vec2(f,1.5));
  r=U(r,vec2(box(q-vec3(.036,.008,0),vec3(.009,.034,.036),.008),2));}
 // thigh, knee, greave, boot
 r=U(r,vec2(sleeve(p,HP,KN,.116,.086,.28,.84,5.,.011)*.8,2));
 {q=p-KN-vec3(0,.005,.062);q.xy=rt(.785)*q.xy;r=U(r,vec2(box(q,vec3(.046,.046,.03),.01),4));}
 r=U(r,vec2(sleeve(p,KN,AN,.078,.050,.06,.95,5.,.009)*.8,3));
 {q=p-mix(KN,AN,.52)-vec3(0,0,.088);q.yz=rt(.10)*q.yz;r=U(r,vec2(box(q,vec3(.010,.17,.022),.008),4));}
 {q=p-vec3(.215,.05,.055);q.xz=rt(-.22)*q.xz;float b=smin(ell(q,vec3(.055,.050,.155)),ell(q-vec3(0,.05,-.07),vec3(.054,.085,.066)),.04);b=smax(b,-(p.y-.008),.01);
  b+=.003*smoothstep(.005,0.,abs(abs(q.z-.05)-.03));r=U(r,vec2(b,2));}
 // helmet
 {q=(p-vec3(0,1.785,.005))*1.15;float h=ell(q,vec3(.108,.142,.128));
  h=smin(h,ell(q-vec3(0,-.055,.03),vec3(.085,.085,.095)),.04);r=U(r,vec2((h)*.87,12));
  // ivory lower mask, tapering to the chin
  float m=ell(q-vec3(0,-.05,.036),vec3(.088,.108,.112));m=smax(m,q.y+.030-.45*q.x,.006);m=smax(m,-(q.z-.02),.01);
  r=U(r,vec2((m)*.87,13));
  // brow plate
  float b=ell(q-vec3(0,.0,.004),vec3(.118,.15,.142));b=smax(b,max(.002+.45*q.x-q.y,q.y-.045-.75*q.x),.006);b=max(b,-(q.z+.03));r=U(r,vec2((b)*.87,4));
  // ridge crest: centre fin and swept side fins
  float f=length(q.yz-vec2(.0,-.03))-.185;f=max(f,-(q.y-.05));f=max(f,q.z*.95+q.y*.35-.118);f=max(f,abs(q.x)-.010);r=U(r,vec2((f-.002)*.87,14));
  vec3 k=q-vec3(.112,.055,-.02);k.xy=rt(.22)*k.xy;k.yz=rt(-.5)*k.yz;float g=max(box(k,vec3(.006,.085,.026),.004),dot(k.yz,normalize(vec2(.5,1.)))-.028);r=U(r,vec2((g)*.87,4));}
 // half cape
 if(w.z<.1){float dn=1.5-w.y;float z=-.165-.17*dn-.022*sin(w.x*26.+dn*2.)*sat(dn*1.6)-.5*w.x*w.x;
  float wd=.235+.20*dn;float b=max(max(abs(w.z-z)-.007,abs(w.x+.04*dn)-wd),max(w.y-1.53,.16+.05*sin(w.x*9.)-w.y));r=U(r,vec2(b*.6,6));}
 return r;}
float gnd(vec3 p){float g=fbm(p.xz*2.2)*.16+fbm(p.xz*9.)*.035-.13;g*=smoothstep(.15,.9,length(p.xz*vec2(1.,1.3)))*1.3;return (p.y-g)*.7;}
vec2 map(vec3 p){vec2 r=vec2(gnd(p),7);float bb=box(p-vec3(0,1.,0),vec3(.72,1.05,.62),0.);if(bb>.15)return U(r,vec2(bb,0));return U(r,body(p));}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e).x+k.yyx*map(p+k.yyx*e).x+k.yxy*map(p+k.yxy*e).x+k.xxx*map(p+k.xxx*e).x);}
float sh(vec3 p,vec3 l){float r=1.,t=.02;for(int i=0;i<36;i++){float d=map(p+l*t).x;r=min(r,10.*d/t);t+=clamp(d,.012,.14);if(r<.01||t>3.)break;}return sat(r);}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<6;i++){float h=.022*float(i);s+=(h-map(p+n*h).x)*k;k*=.75;}return sat(1.-4.2*s);}
vec3 env(vec3 d,float ro){ // studio-like reflections inside a burning dusk
 vec3 c=mix(vec3(.20,.10,.05),vec3(.05,.085,.11),smoothstep(-.1,.7,d.y));
 c=mix(c,vec3(.02,.016,.014),smoothstep(.05,-.25,d.y));float w=.06+ro*.5;
 c+=vec3(1.9,2.1,2.3)*smoothstep(w,-w*.3,abs(d.x-.62)-.13)*smoothstep(-.25,.3,d.y)*step(0.,d.z+.3);
 c+=vec3(.7,.95,1.1)*smoothstep(w,-w*.3,abs(d.x+.78)-.06)*smoothstep(-.3,.1,d.y);
 c+=vec3(3.4,1.35,.35)*smoothstep(.55+ro*.4,-.1,abs(d.y-.02))*smoothstep(.1,-.75,d.z);
 c+=vec3(1.3,1.35,1.3)*smoothstep(.72-w*.6,.95,d.y);return c;}
vec3 bg(vec2 u){ // u: screen, y up, ground ~ -.62
 float f=fbm(u*1.7+3.),f2=fbm(u*3.6-vec2(0,1.)+f*1.6);
 vec3 c=mix(vec3(.46,.20,.075),vec3(.055,.075,.085),smoothstep(-.75,.75,u.y+.35*(f-.5)));
 c*=.45+1.0*f2;c+=vec3(.95,.36,.08)*exp(-5.*length((u-vec2(-.34,-.36))*vec2(1.,1.4)))*1.1;
 c+=vec3(.85,.34,.09)*exp(-7.*length((u-vec2(.44,-.42))*vec2(1.,1.3)))*.9;
 for(int l=0;l<3;l++){float L=float(l);float s=6.5-L*1.5;float x=u.x*s+L*7.3+2.;float id=floor(x),fx=fract(x);
  float H=-.42+.95*h1(id+L*31.)*(1.-.22*L)*(.45+.9*abs(u.x))+.0; H+=.045*(ns(vec2(x*9.,L))-.5)+.05*step(.55,fx)*h1(id*3.7+L)-.06*step(fx,.2)*h1(id*9.1);
  float a=smoothstep(.006,-.006,u.y-H);vec3 bc=mix(vec3(.17,.085,.05),vec3(.014,.014,.016),(L+.3)/2.3);bc*=.7+.6*f2;
  vec2 g=vec2(fx*9.,u.y*s*9.);vec2 gi=floor(g),gf=fract(g);float win=step(.3,gf.x)*step(gf.x,.72)*step(.25,gf.y)*step(gf.y,.75);
  float hw=h2(gi+id*13.+L*5.);bc=mix(bc,bc*.45,win);bc+=win*step(.965,hw)*vec3(1.3,.5,.12)*.6;c=mix(c,bc,a);
  c=mix(c,vec3(.33,.155,.07)*(.5+f),.22*smoothstep(.1,-.6,u.y)*(1.-L*.25));}
 for(int k=0;k<4;k++){float K=float(k);vec2 b=vec2(-.50+.36*K+.06*h1(K),-.255-.02*h1(K+5.));if(k==1)b.x-=.05;vec2 v=u-b;
  float hh=max(v.y,0.);float wv=.10*(fbm(vec2(v.y*5.-K*3.,K*9.))-.45)*hh*3.;
  float pl=smoothstep(.035+.20*hh,.0,abs(v.x-wv-.16*hh))*step(0.,v.y)*smoothstep(.95,.1,hh);
  c=mix(c,vec3(.035,.032,.034)+vec3(.55,.19,.05)*exp(-hh*11.),pl*(.55+.6*fbm(u*9.+K)));
  float fl=v.y+.02-.11*fbm(vec2(v.x*22.+K*5.,K));c+=vec3(2.6,.85,.16)*smoothstep(.03,-.05,fl)*smoothstep(.07,.0,abs(v.x))*smoothstep(-.07,-.01,v.y);
  c+=vec3(.9,.32,.07)*exp(-60.*dot(v,v));}
 float sm=smoothstep(.45,.85,fbm(vec2(u.x*2.4+u.y*.8,u.y*1.5-2.)+f*.8));c=mix(c,vec3(.085,.08,.08)*(1.+f2),sm*.55);return c;}
vec3 shade(vec3 ro,vec3 rd,float t,float id,vec2 u){
 vec3 p=ro+rd*t;vec3 n=nor(p,.0009);vec3 al=vec3(.03);float me=0.,rg=.5;vec3 em=vec3(0);vec3 q=vec3(abs(p.x),p.yz);
 vec3 EM=vec3(.005,.082,.060),IV=vec3(.52,.465,.36),GO=vec3(.80,.50,.17);vec3 ICE=vec3(.35,1.5,1.25);
 if(id<1.2||abs(id-1.5)<.1){vec2 g=vec2(atan(n.z,n.x)*14.,p.y*85.);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);al=vec3(.022,.028,.028)*(1.-.6*smoothstep(.36,.5,max(f.x,f.y)));me=.6;rg=.42;}
 else if(id<2.5){al=EM;me=.92;rg=.24;if(n.y<-.66&&q.y>.3){al=GO;me=1.;}}
 else if(id<3.5){al=IV;me=.12;rg=.28;if(n.y<-.62&&q.y<1.3){al=GO;me=1.;}}
 else if(id<4.5){al=GO;me=1.;rg=.24;}
 else if(id<5.5){em=ICE*(1.1+.5*smoothstep(1.46,1.41,p.y));}
 else if(id<6.5){al=vec3(.018,.085,.058);rg=.85;float e=abs(p.x+.04*(1.5-p.y))-(.235+.20*(1.5-p.y));if(e>-.03){al=GO*.55;rg=.5;me=.5;}}
 else if(id<7.5){float f=fbm(p.xz*14.);al=mix(vec3(.035,.030,.027),vec3(.10,.082,.068),f);rg=mix(.35,.9,f);}
 else if(id<8.5){float s=fract((1.285-p.y)/.052);al=s>.80?GO:IV;me=s>.80?1.:.12;rg=.28;}
 else if(id<9.5){vec2 g=vec2(p.x/.022,p.y/.028);vec2 f=abs(fract(g)-.5);float k=abs(f.x+f.y-.5);float o2=step(.5,f.x+f.y);al=mix(vec3(.50,.045,.04)*.0+vec3(.55,.49,.38),EM*.9,o2);if(k<.07)al=GO*.8;if(f.x+f.y<.16)al=GO*.9;if(q.x>.055+.02*(1.-p.y)){al=GO*.8;me=.6;}rg=.75;}
 else if(id<10.5){float a=atan(q.x,p.z)>.95?1.:0.;float s=fract((1.-p.y)/.066);al=s>.82?GO:EM;me=.95;rg=.25;}
 else if(id<11.5){float f=floor((id-11.)*100.+.5);vec3 k=q-vec3(.285+.030*f,1.575-.062*f,-.01);k.xy=rt(-.42)*k.xy;float rr=length(k.xz*vec2(1.,.92))/(.088+.022*f);al=rr>.90?GO:EM;me=.95;rg=.22;float a=atan(k.z,k.x)*5.;if(rr<.9&&rr>.3&&abs(fract(a)-.5)<.035)al*=.25;}
 else if(id<12.5){al=EM;me=.92;rg=.2;vec3 k=(q-vec3(0,1.785,.005))*1.15;if(k.z>.03&&k.x<.092&&k.y<.02+.45*k.x&&k.y>-.05+.45*k.x){al=vec3(.004);rg=.1;me=0.;float v=abs(k.y+.016-.45*k.x);em=ICE*2.0*smoothstep(.0125,.008,v)*smoothstep(.092,.08,k.x);}}
 else if(id<13.5){al=vec3(.055,.065,.066);me=.95;rg=.27;vec3 k=(q-vec3(0,1.785,.005))*1.15;if(abs(k.x-.022+.20*(k.y+.09))<.0035)al=GO;}
 else if(id>15.5){al=vec3(.045,.055,.056);me=.95;rg=.3;}
 else {al=GO;me=1.;rg=.22;if(length((p.yz-vec2(1.785,.005))*1.15-vec2(0,-.03))<.172)al=EM;}
 if(id<6.||id>7.5){float w=fbm(p.xy*19.+p.z*13.);float sc=smoothstep(.66,.74,fbm(vec2(p.x*60.+p.y*14.,p.y*9.-p.z*30.)));rg=mix(rg,.55,.35*w);al*=1.-.28*sc*step(.1,me);al*=.86+.28*w;}
 float A=ao(p,n);vec3 v=-rd;vec3 F0=mix(vec3(.045),al,me);vec3 df=al*(1.-me);vec3 c=vec3(0);
 vec3 L[4];vec3 C[4];L[0]=normalize(vec3(.75,1.05,1.0));C[0]=vec3(2.9,2.85,2.7);L[1]=normalize(vec3(-.9,.35,-.75));C[1]=vec3(7.5,2.9,.8);L[2]=normalize(vec3(.95,.25,-.8));C[2]=vec3(5.,2.3,.9);L[3]=normalize(vec3(-.8,.5,.8));C[3]=vec3(.55,.85,1.);
 for(int i=0;i<4;i++){float nl=sat(dot(n,L[i]));if(nl<=0.)continue;float s=i<3?sh(p+n*.004,L[i]):1.;vec3 h=normalize(L[i]+v);float a=rg*rg,nh=sat(dot(n,h)),nv=sat(dot(n,v))+.02;float D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.));float k=a*.5+.06;float G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=F0+(1.-F0)*pow(1.-sat(dot(h,v)),5.);c+=(df/3.14159+min(D*G,14.)*F)*C[i]*nl*s;}
 vec3 rf=reflect(rd,n);vec3 F=F0+(max(vec3(1.-rg),F0)-F0)*pow(1.-sat(dot(n,v)),5.);float so=sat(pow(sat(dot(n,v))+A,2.)-1.+A);
 c+=env(rf,rg)*F*so*(id>6.9&&id<7.1?.35:1.05)+df*A*mix(vec3(.17,.11,.07),vec3(.20,.24,.27),.5+.5*n.y);
 // glow spill from the core and visor
 vec3 gp=vec3(0,1.44,.30)-p;float gd=dot(gp,gp);c+=(df+F0*.4)*ICE*.016*sat(dot(n,normalize(gp))*.7+.3)/(gd+.012)*A;
 c+=em;float fg=1.-exp(-max(t-6.6,0.)*.30);c=mix(c,bg(u)*.9,fg);return c;}
vec3 tm(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
void main(){vec3 tot=vec3(0);
 vec3 ro=vec3(1.45,.86,5.35),ta=vec3(.0,1.03,0);vec3 f=normalize(ta-ro),s=normalize(cross(f,vec3(0,1,0))),up=cross(s,f);
 for(int a=0;a<AA*AA;a++){vec2 j=(vec2(a%AA,a/AA)+.5)/float(AA);vec2 u=(gl_FragCoord.xy-.5+j-.5*R)/R.y*2.;
  vec3 rd=normalize(f*4.35+u.x*s+u.y*up);float t=3.6,id=-1.;
  for(int i=0;i<190;i++){vec2 h=map(ro+rd*t);if(h.x<.0006*t*.5){id=h.y;break;}t+=h.x*.8;if(t>16.)break;}
  vec3 c=id>.5?shade(ro,rd,t,id,u*.72):bg(u*.72);
  // drifting smoke at the feet, bloom of core and visor
  float mist=smoothstep(-.50,-1.05,u.y)*smoothstep(.35,.75,fbm(u*vec2(2.2,4.)+7.));c=mix(c,vec3(.24,.125,.07),mist*.5);
  for(int k=0;k<2;k++){vec3 g=(k==0?vec3(0,1.44,.2):vec3(0,1.79,.13))-ro;vec2 gs=vec2(dot(g,s),dot(g,up))/dot(g,f)*4.35;float dd=length((u-gs)*vec2(k==0?1.:.8,1.));c+=vec3(.25,1.,.85)*(.0010/(dd*dd+.012)*(k==0?1.:.45));}
  // embers
  for(int l=0;l<3;l++){float S=9.+6.*float(l);vec2 g=u*S+vec2(u.y*2.,float(l)*17.);vec2 gi=floor(g);vec2 e=vec2(h2(gi),h2(gi+9.3));if(h2(gi+4.4)>.90){vec2 q=(fract(g)-.2-.6*e);q=rt(.5+e.x)*q;q.y*=.35;c+=vec3(3.2,1.1,.22)*smoothstep(.035+.03*e.y,.0,length(q))*(.4+e.x);}}
  tot+=pow(tm(c*.95),vec3(1./2.2));}
 tot/=float(AA*AA);vec2 v=gl_FragCoord.xy/R-.5;tot*=1.-.55*dot(v,v)*1.3;tot+=(h2(gl_FragCoord.xy)-.5)*.018;o=vec4(tot,1);}
