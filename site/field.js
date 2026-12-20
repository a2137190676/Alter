/* One vertex cloud, five configurations. Distances are in wing half-spans.
   Wing veins and filaments have a shared parameterization with individual depth. */
(() => {
  const canvas = document.querySelector('#matter');
  const gl = canvas.getContext('webgl', { alpha:true, antialias:false, powerPreference:'low-power', premultipliedAlpha:true });
  if (!gl) return;
  const vert = `
    precision highp float;
    attribute vec4 wing;
    attribute vec4 grain;
    attribute vec4 thread;
    uniform vec4 frame;
    uniform vec4 state;
    uniform vec3 touch;
    uniform vec3 dye;
    uniform vec2 accent;
    uniform vec2 logo;
    varying vec4 pigment;
    mat2 rotate(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
    const float tau=6.28318530718;
    void main() {
      float time=state.x, scroll=state.y, phone=state.z, intro=state.w;
      vec2 screen=frame.xy;
      float w=frame.z, dpi=frame.w;
      float r=grain.x, u=grain.y, v=grain.z, id=grain.w;
      float x=abs(wing.x), side=sign(wing.x), sparkle=thread.w;
      float blend=smoothstep(.04,.96,fract(scroll));
      float phaseIndex=floor(scroll)+blend;
      float t0=min(phaseIndex,1.);
      // Alternate the vortex and the rosette behind the full screenshots.
      float t1=(1.-abs(mod(phaseIndex,2.)-1.))*(1.-smoothstep(7.,8.,phaseIndex));
      float t2=max(0.,1.-min(abs(phaseIndex-1.),abs(phaseIndex-8.)));
      float t3=max(0.,phaseIndex-9.);
      float cut=sin(3.14159265*blend);
      vec3 p=wing.xyz;
      float shimmer=.5+.5*cos(time*1.1 + 8.*u + 5.*v + r*.5);
      float wave=sin(x*4.7-time*1.48+3.4*p.y);
      float opening=.24+.295*sin(time*1.12-.8) + .13*wave + side*touch.x*.19;
      float angle=opening+.78*(1.-intro)+t0*1.48;
      p.xz=rotate(side*angle)*p.xz;
      p.yz=rotate(-touch.y*.19+.055*sin(time*.8)+.035*wave)*p.yz;
      p.y+=.028*wave*x+.03*sin(time*.87)+.015*touch.y;
      p.y*=1.+phone*.64;
      p.xy=rotate(-.055*touch.x+sin(.51*time)*.022)*p.xy;
      p.x+=.027*touch.x;
      p.z+=.04*sin(time+id*22.)*sparkle;
      p.y+=.045*sin(r*27.+time*.5)*sparkle;
      float start=1.-intro;
      p.xy*=1.+start*.28;
      p+=vec3(cos(r*32.),sin(17.*r),r-.5)*start*start*(.6+x);
      vec3 a=p*w;
      float k=min(screen.x, screen.y);
      float base=mix(min(screen.x*.38,screen.y*.59),k*.54,phone);
      float radius=(.48+u*.44+.09*sin(id*24.+time+v*6.));
      float phase=tau*(v*1.02+.1*id)+side*(time*.24+u*1.2);
      float vortex=cos(phase*3.+id*1.5+time*.4);
      vec3 ring=vec3(cos(phase)*radius, sin(phase)*radius,
        .15*vortex+.22*sin(u*13.+time*.5));
      ring.xy=rotate(.3*sin(time*.25))*ring.xy;
      ring.yz=rotate(.54+.24*sin(time*.34))*ring.yz;
      ring.xz=rotate(.16*cos(time*.44))*ring.xz;
      ring.xy=rotate(.55)*ring.xy;
      ring*=base;
      ring.xy+=vec2(mix(.206*screen.x,0.,phone),mix(0.,-.06*screen.y,phone));
      a=mix(a,ring,t0);
      float fp=tau*v*side+.24*time;
      float lobes=.72+.15*sin(fp*9.-time*2.7+.95*u);
      float rad=(.47+.62*u)*lobes*(.9+.08*cos(id*12.));
      vec3 flower=vec3(cos(fp)*rad,sin(fp)*rad,.23*cos(fp*9.-time*2.7+u*3.)*rad);
      flower.yz=rotate(.4*sin(time*.6))*flower.yz;
      flower.xz=rotate(.4*cos(time*.62))*flower.xz;
      flower*=base;
      flower.xy+=vec2(mix(-.214*screen.x,0.,phone),mix(0.,-.18*screen.y,phone));
      a=mix(a,flower,t1);
      vec3 stream=vec3((v*2.-1.)*screen.x*.64,side*(.33+.13*sin(6.*v+time+id*1.9)+.09*u)*screen.y,base*.18*sin(v*7.+time));
      stream.xy=rotate(-.12+.05*touch.x)*stream.xy;
      a=mix(a,stream,t2);
      vec3 ink=vec3(thread.xy*logo.y,.06*k*sin(thread.z+time));
      ink.y+=logo.x;
      ink.xy+=vec2(cos(r*36.+time),sin(r*30.+time))*(2.+.012*k*shimmer)*(sparkle+.24);
      a=mix(a,ink,t3);
      float spill=sin(r*67.+id);
      float plume=(.2+r*.95)*cut*cut;
      a.xy=rotate(cut*.6*side)*a.xy;
      a.xy+=vec2(cos(r*33.+time*.6),sin(r*33.+time*.6))*plume*k*.36;
      a.z+=plume*k*.98*(.7+spill*.6);
      float lens=1./max(.36,1.-a.z/max(w*3.65,720.));
      vec2 pos=a.xy*lens;
      vec2 delta=pos-touch.xy*screen*.5;
      float dist=length(delta);
      float brush=exp(-dist*dist/(k*k*.018))*touch.z;
      float pulse=exp(-pow(abs(dist/k-accent.x*.76)*12.,2.))*(1.-accent.x);
      pos+=delta*brush*(.24+.16*cos(dist*.04-time*3.))+delta*clamp(pulse,0.,1.)*.34;
      gl_Position=vec4(2.*pos/screen,0.,1.);
      float heat=0.;
      float mark=thread.z;
      vec3 lilac=mix(vec3(.24,.18,1.),vec3(.68,.42,1.),shimmer);
      lilac=mix(lilac,vec3(.78,.78,1.),smoothstep(.37,.99,mark));
      vec3 ember=mix(vec3(1.,.276,.098),vec3(1.,.71,.42),shimmer*.91);
      vec3 col=mix(lilac,ember,smoothstep(.15,.83,heat+max(-mark,0.)));
      col=mix(col,vec3(.33,.31,.8),t0*.43);
      col=mix(col,dye*(.72+shimmer*.55),t1*.91);
      col=mix(col,lilac,t2);
      col=mix(col,vec3(1.,.54,.29)+vec3(0.,.15,.2)*shimmer,t3);
      float scale=mix(1.,.8+.28*shimmer,t0)*(1.-.52*t2+.87*t3);
      float focus=smoothstep(0.,.46,x);
      float filament=(.65+shimmer*.6)*(.18+.82*focus);
      float breath=.64+.36*sin(time*2.2-v*12.+u*4.);
      float light=wing.w*filament*scale;
      float dust=sparkle*(.4+.6*sin(r*130.+time*1.4));
      light*=mix(.9+breath*.36,1.+dust,step(.1,sparkle));
      light*=1.-.7*max(0.,1.-abs(phaseIndex-1.));
      light+=brush*.24+cut*.06+pulse*.54;
      float size=(1.36+smoothstep(.5,1.,r)*.95+sparkle*(.45+r*r*1.35))*dpi*lens;
      if(r<.061){size*=7.;light*=.047;}
      light*=mix(1.,.26,t3);
      light*=mix(1.,.27+.73*smoothstep(-.05,.08,-pos.y/screen.y),phone*(t1-t2));
      light*=mix(1.,.62+.38*smoothstep(.04,.18,abs(pos.x)/screen.x),phone*(1.-t0));
      light*=mix(1.,.72+shimmer*.5,t0);
      gl_PointSize=clamp(size*accent.y,1.,27.);
      pigment=vec4(col,light*mix(1.82,.8,phone));
    }`;
  const frag=`
    precision mediump float;
    varying vec4 pigment;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float f=max(0.,1.-dot(p,p));
      gl_FragColor=vec4(pigment.rgb,f*f*pigment.a);
    }`;
  function shader(type, source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const uniforms=Object.fromEntries(['frame','state','touch','dye','accent','logo'].map(n=>[n,gl.getUniformLocation(prog,n)]));
  const rnd=(()=>{
    let seed=34172;
    return ()=>((seed=seed*16807%2147483647)/2147483647);
  })();
  const {sin,cos,PI,pow}=Math;
  const touchScreen=matchMedia('(pointer:coarse)').matches;
  const count=touchScreen?94000:245000;
  const data=new Float32Array(count*12);
  const sq=x=>x*x;

  function bezier(a,b,c,d,k) {
    const z=1-k;
    return a*z*z*z + 3*b*z*z*k + 3*c*z*k*k + d*k*k*k;
  }
  // Sample the hand-lettered Alt mark by arc length.
  const signature=document.querySelector('#signature-line');
  const total=signature.getTotalLength();
  const ink=Array.from({length:2200},(_,i)=>{
    const p=signature.getPointAtLength(i/2199*total);
    return [(p.x-70)/70,(46-p.y)/70];
  });
  const upper=[
    [.70,.45,.82,.502,.935,.567,1.02,.54],
    [1.02,.54,.986,.412,.95,.295,.88,.188],
    [.88,.188,.805,.061,.793,.0,.68,-.041],
    [.68,-.041,.59,-.085,.50,-.072,.42,-.071]
  ];
  const lower=[
    [.69,-.023,.72,-.081,.707,-.16,.64,-.226],
    [.64,-.226,.587,-.30,.51,-.359,.454,-.394],
    [.454,-.394,.389,-.427,.325,-.455,.29,-.47],
    [.29,-.47,.202,-.463,.16,-.334,.11,-.246]
  ];
  const path=(p,q,axis)=>bezier(p[axis],p[axis+2],p[axis+4],p[axis+6],q);
  function position(u,v,top) {
    const seg=Math.min(3,Math.max(0,Math.floor(u*4)));
    const p=(top?upper:lower)[seg];
    const q=u*4-seg;
    const curve=sin(v*PI);
    const fluting=sin(PI*14*u);
    const edge=(.012*sin(u*PI*32)+.01*fluting+.006*cos(43*u))*(top?.55:1.)*Math.min(1,u*2);
    const tail=top?0:Math.exp(-sq((u-.718)*46));
    const x=path(p,q,0)+edge+(top?.028*sin(PI*u):.08*tail);
    const y=path(p,q,1)+edge*.6-.187*tail;
    const c=curve*(top?.13-.18*u:-.021+.102*u);
    return [
      .018+x*v+.036*curve*sin(5*u+.15)+c*.12,
      y*v+c + .042*curve*sin(u*5.)+.018*fluting*curve,
      .052*fluting*v+.05*sin(10*u+v*5)*curve+.084*sin(v*3.-u*4.)];
  }
  const normal=()=>rnd()+rnd()+rnd()-1.5;
  for(let i=0;i<count;i+=2){
    const roll=rnd(),top=rnd()<.635;
    const dust=roll<.13, edge=roll>.913, fibre=roll>.33 && !edge;
    const segs=top?79:64;
    let u=rnd(),v=Math.sqrt(rnd());
    let strand=Math.floor(u*segs);
    const phase=sin(strand*33.9);
    rnd();
    let bright=.115;
    if(fibre){
      u=(strand+.5+.14*phase)/segs;
      u+=.0012*normal()+.004*sin(v*13.+strand*.6)*v;
      v=.06+.94*rnd();
      bright=.15+.22*sq(phase)+.10*sin(v*13.+strand);
      if(strand%6===0) {
        u+=.006*sin(v*6.+phase);
        bright*=1.8;
      }
    }
    if(edge) {
      v=1.-.11*pow(rnd(),2);
      bright=.16+rnd()*.15;
    }
    if(dust) {v+=.16*normal();u+=normal()*.07;bright=.45*rnd();}
    const r=rnd(), n=rnd();
    const [x,y,z]=position(u,v,top);
    const highlights=sin(14*u+9*v+.7*sin(23*u));
    const mask=.42+.66*sq(sin(v*6.3+2.6*u))+.49*sq(highlights);
    bright*=mask;
    const fire=top ? (u>.31&&u<.66 && v>.98-.17*sq(highlights)) || u<.011 :
      (u>.3&&u<.78&&v>.84+.13*sin(14*u));
    const tone=fire?-.83-.13*sin(20*u):.5+.47*sin(u*42.+v*11.);
    const noise=dust?.225*pow(rnd(),3):fibre?.001:.006;
    for(let d=0;d<2;d++){
      const index=(i+d)*12;
      const tail=dust?pow(rnd(),3)*.10:.008*rnd();
      const direction=rnd()*PI*2;
      const sign=d?1:-1;
      const [ix,iy]=ink[Math.floor(rnd()*ink.length)];
      const spread=tail+(dust?.14*pow(rnd(),2):.002);
      data.set([
        (x+noise*normal())*sign, y+noise*normal(), z+noise*normal()*1.5, bright,
        r,u,v,n,
        ix+spread*cos(direction),iy+spread*sin(direction),tone,dust?rnd():0
      ],index);
    }
  }
  const buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  ['wing','grain','thread'].forEach((name,i)=>{
    const loc=gl.getAttribLocation(prog,name);
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,48,16*i);
    gl.enableVertexAttribArray(loc);
  });
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
  gl.clearColor(0,0,0,0);
  let width,height,dpr,narrow;
  function size(w,h){
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1.65,2000/w);
    if(width===w && height===h && dpr===scale)return;
    width=w; height=h; dpr=scale;
    narrow=width<760?1:0;
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform4f(uniforms.frame,width,height,Math.min(width*(narrow?.485:.421),height*.636),dpr);
  }
  function paint(time,scroll,x,y,pressure,opening,tone,pulse,offset,radius) {
    if(!width||!height) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(uniforms.state,time,scroll,narrow,opening);
    gl.uniform3f(uniforms.touch,x,y,pressure);
    gl.uniform3fv(uniforms.dye,tone);
    gl.uniform2f(uniforms.accent,pulse,1);
    gl.uniform2f(uniforms.logo,offset,radius);
    gl.drawArrays(gl.POINTS,0,count);
  }
  canvas.addEventListener('webglcontextlost',()=>{
    canvas.classList.remove('lit');
    document.documentElement.classList.add('no-gl');
  });
  window.alterField={paint,size};
})();
