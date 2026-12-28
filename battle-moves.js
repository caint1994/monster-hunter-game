// Cosmetic only. Each call owns its drawing surface and never advances the turn.
(() => {
  const styles = {
    bite:/bite|fang|nip|snap|nibble|maul/,
    shield:/guard$|aegis|fortify|shield|brace|firewall|sanctuary|citadel|bastion|dominion|fortress$|wall/,
    heal:/heal|renewal|reconstruct|reboot|starfall shift/,
    buff:/amplify|focus|accelerate|battery/,
    debuff:/jam|disrupt|expose|slow|lock|silence|requiem/,
    split:/breaker|split|magnetic break|rupture|fault|quake|gravity trap|mine/,
    roots:/root|twig|bramble|overgrowth|canopy|forest|thorn charge/,
    slash:/slash|claw|scratch|swipe|rend|talon|cleave|cut|razor|sweep|lash|whip|arc$|sawtooth/,
    clamp:/pinch|pincer|vice|clamp|grapple/,
    lance:/lance|sting|dart|thread|peck|jab|skyline blitz/,
    lightning:/lightning|thunderstorm|volt spark|arc flash|static bolt/,
    storm:/storm|tempest|blizzard|rain$|dust|spray|mist|veil|puff|grit/,
    vortex:/cyclone|spiral|vortex|wheel|maelstrom|spin|undertow|eclipse|collapse|gravity/,
    beam:/prism wing|ray|sunbeam|beacon|jet|torrent|solar flare/,
    rain:/barrage|volley|fall|shard field|cascade/,
    drain:/drain|siphon/,
    wave:/wave|tide|tidal|tsunami|surge|roar|howl|pulse|ripple|current|clear|signal tap|ocean crush/,
    slam:/slam|hammer|smash|crush|crash|bash|impact|dive|eruption|cataclysm|heavy attack/,
    bolt:/spark|shot|bolt|drop|bubble|lantern|spring/,
    burst:/solar blaze|burst|blast|nova|flare|heat|dawn|resurrection|flicker|elemental strike/,
    dash:/rush|hunt|ambush|charge|stampede|pounce|strike|fist|paw|bump|roll|tap|attack/
  };
  const colors = {
    fire:'#ff751f',water:'#29ccff',electric:'#ffda32',leaf:'#83ef51',earth:'#ec994f',
    frost:'#8ceaff',metal:'#b9d4f8',toxic:'#b9fa36',psychic:'#eb87ff',light:'#ffef93',
    wind:'#63ffdc',shadow:'#a68aff',undead:'#b990ff',insect:'#c1ef62',warrior:'#ff866c'
  };
  const palettes = [
    [/glacier|ice |frost|snow|polar|frozen|whiteout|blizzard/,'frost'],
    [/ember|blaz|flame|fire|magma|volcan|lava|inferno|cinder|coal|eruption|heat|caldera/,'fire'],
    [/lightning|thunder|electric|storm|static|volt|spark pounce|spark talon/,'electric'],
    [/fin snap|reef|aqua|bubble|pearl|ocean|tidal|tide|foam|brine|abyss|water|rain$|coral|trench/,'water'],
    [/root|bramble|thorn|briar|moss|forest|seed|nature|canopy|growth|twig|oak/,'leaf'],
    [/rock|stone|boulder|shale|quake|seismic|sand|earth|tremor|fault/,'earth'],
    [/toxi|venom|scorpion|poison|viper/,'toxic'],[/steel|iron|metal|gear|magnet/,'metal'],
    [/prism|light |sun|solar|dawn|radiant/,'light'],[/cyclone|wind|gust|gale/,'wind'],
    [/nebula|cosmic|gravity|rift|dream|astral|star/,'psychic'],[/ash |wraith|smoke|ghost|phantom|soul|eclipse/,'undead']
  ];
function thunderChannel(g,x,y,X,Y,seed,w,color='#ffdc45',alpha=1){
 if(alpha<.02)return;
 g.save();g.globalAlpha*=Math.min(1,alpha);g.lineCap='butt';g.lineJoin='miter';
 const random=k=>{const v=Math.sin(k*127.1+seed*71.73)*43758.5453;return v-Math.floor(v)};
 const route=(x,y,X,Y,k)=>{const dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1,n=Math.max(3,Math.min(13,Math.ceil(l/17))),ps=[[x,y]];
 for(let j=1;j<n;j++){const p=(j+(random(k+j)-.5)*.55)/n,z=(random(k+j*31)-.5)*Math.min(l*.38,55)*Math.sin(p*Math.PI);ps.push([x+dx*p-dy/l*z,y+dy*p+dx/l*z])}ps.push([X,Y]);return ps};
 const draw=(ps,q)=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(const [width,c] of [[q*5,'#237bff44'],[q*2.7,color],[q*.8,'#fffdeb']]){g.lineWidth=width;g.strokeStyle=c;g.stroke()}};
 const ps=route(x,y,X,Y,1),dx=X-x,dy=Y-y,l=Math.hypot(dx,dy)||1;draw(ps,w);
 for(let j=2;j<ps.length-1;j+=3){const [sx,sy]=ps[j],sign=j%4===0?1:-1,r=(.10+random(j+201)*.16)*l;draw(route(sx,sy,sx+dx/l*r*.5-dy/l*r*sign,sy+dy/l*r*.5+dx/l*r*sign,j*43),w*.43)}
 g.restore();
}
  function recipe(title,element){
    const name=title.toLowerCase();
    const specific={
      'thunder barrage':'rain','storm arc':'lightning','thunder nova':'burst','spark talon':'slash',
      'flash strike':'dash','solar cataclysm':'burst','frozen tempest':'storm','shard field':'rain',
      'signal battery':'buff','lightning surge':'lightning','sunbeam nova':'beam','seismic wave':'split',
      'soul drain':'drain','earth siphon':'drain','gravity ripple':'wave','arc flash':'arcFlash',
      'glacier crush':'slam','primal quake':'split','ocean crush':'slam','bramble burst':'roots',
      'thunderhead dive':'slam','crown of lightning':'stormCrown','lightning roar':'lightningRoar','flywheel slash':'slash',
      'volt spark':'spark','static spring':'spring',
      'abyssal crush':'bite','trench eclipse':'eclipse','ocean maelstrom':'whirlpool',
      'fin snap':'slash','bubble jet':'bubbles','fire spark':'bolt','volcanic guard':'slam','ash lock':'debuff','starfall shift':'heal',
      'frost nip':'bite','storm silence':'debuff','rainbow ray':'beam','firewall':'shield',
      'hoarfrost stampede':'dash','signal jam':'debuff','ash veil':'storm','spark pounce':'dash'
    };
    const type=specific[name]||Object.keys(styles).find(k=>styles[k].test(name))||'impact';
    const hue=type==='eclipse'?'shadow':palettes.find(([re])=>re.test(name))?.[1]||element;
    const color=type==='heal'?'#63ffb6':type==='shield'?'#76dcff':type==='debuff'?'#ff78cb':colors[hue]||'#80dcff';
    return {type,color,name,thunder: /^(electric|thunder)$/i.test(element||'')||/thunder|lightning|volt|static|arc flash|arc pursuit|storm arc|spark talon|spark pounce/i.test(name)};
  }

  function paint(g,fx,t,dx,dy){
    const {type,color:C,name}=fx, W='#fffbed', ink='#261736', tau=Math.PI*2;
    const {sin,cos,sqrt}=Math, unit=x=>Math.max(0,Math.min(1,x));
    const p=unit(t/.44), a=unit((t-.44)/.56), rise=1-(1-p)**3;
    const seed=[...name].reduce((v,c)=>v+c.charCodeAt(0),0);
    const tint=i=>/rainbow|prism|mirage/.test(name)?'hsl('+((i*48+t*120)%360)+' 98% 67%)':C;
    const local=(x,y,r,draw,s=1,h=s)=>{
      g.save();g.translate(x,y);g.rotate(r);g.scale(s,h);draw();g.restore();
    };
    const fade=(v,fn)=>{g.save();g.globalAlpha*=unit(v);fn();g.restore()};
    const path=(d,fill,stroke,w=1)=>{
      const shape=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(shape)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(shape)}
    };
    const grad=(x,y,...colors)=>{
      const f=g.createLinearGradient(-x,-y,x,y);
      colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
    };
    function halo(x,y,r,c){
      const f=g.createRadialGradient(x,y,0,x,y,r);
      f.addColorStop(0,c);f.addColorStop(1,'transparent');
      g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);
    }
    function arc(r,h,c,w,start=0,length=tau){
      g.beginPath();g.ellipse(0,0,r,h,0,start,start+length);
      g.strokeStyle=c;g.lineWidth=w;g.stroke();
    }
    function glint(x,y,r,c=W){
      local(x,y,t,()=>path('M-1 0 Q0 -.08 0 -1 Q.09 0 1 0 Q0 .09 0 1 Q-.1 0 -1 0',c),r);
    }
    function crystal(size,c){
      local(0,0,0,()=>{
        path('M0 -1 L.36 -.25 .18 .52 0 1 -.35 .1Z',c,ink,.035);
        path('M0 -1 L.12 -.19 0 1 -.35 .1Z',grad(.3,0,c,W));
        path('M0 -1 L.36 -.25 .12 -.19Z',W);
        path('M.12 -.19 L.36 -.25 0 1Z','#25245e70');
      },size);
    }
    // Orbiting, engraved rings for support moves and summoning circles.
    function seal(r,ratio){
      local(0,0,0,()=>{
        arc(r,r,C,1.6);arc(r*.86,r*.86,W,.7);
        for(let j=0;j<12;j++){
          const b=t*3+j*tau/12;
          arc(r*.94,r*.94,tint(j),2,b,.32);
          local(cos(b)*r,sin(b)*r,b,()=>path('M-4 0L0 -2 5 0 0 2Z',W,C));
        }
      },1,ratio);
    }
    const support=['heal','buff','debuff','shield'].includes(type);
    g.save();g.lineJoin='round';g.lineCap='round';
    g.globalAlpha=unit(t*14)*(1-a*a);
    fade(.52,()=>halo(0,0,86,C));
    // Keep the contact frame aligned with the game's damage label.
    fade(1-a*1.85,()=>{
      if(fx.thunder){
        const physical=['slash','dash','slam','bite','clamp','lance'].includes(type), support=['heal','buff','debuff','shield'].includes(type);
        const pow=unit((p-.18)*2.2), hit=unit((p-.55)*3.1), phase=Math.floor(t*12);
        if(support){for(let j=0;j<3;j++){const ang=j*tau/3+t*2;thunderChannel(g,cos(ang)*47,sin(ang)*47,cos(ang+1)*47,sin(ang+1)*47,phase+j,1.3,'#ffdc45',pow*.7)}}
        else if(physical){thunderChannel(g,-28,-65,0,0,phase,2,'#ffdc45',hit*.85)}
        else {
          if(name.includes('barrage')||name.includes('nova')) {
            for(let j=-1;j<=1;j++)thunderChannel(g,j*34,-95,j*19,10,phase+j,2.3,'#ffdc45',hit);
          }else{thunderChannel(g,dx,dy-14,dx*(1-rise),dy*(1-rise),phase,2.8,'#ffdc45',pow);thunderChannel(g,-27,-78,0,0,phase+7,2.1,'#ffdc45',hit);}
          return;
        }
      }
      switch(type){
        case 'bubbles':{
          for(let i=0;i<25;i++){
            const f=unit((t-.011*i)/.39);
            if(f<=0||f>=1)continue;
            const r=4+6*sin(i)**2;
            local(dx*(1-f)*.83,dy*(1-f)-29*(1-f)+sin(i*17)*17*f,0,()=>{
              g.beginPath();g.arc(0,0,r,0,tau);
              g.fillStyle='#41ccff66';g.fill();g.lineWidth=1.3;g.strokeStyle=C;g.stroke();
              g.beginPath();g.arc(-r*.3,-r*.35,r*.22,0,tau);g.fillStyle=W;g.fill();
            });
          }
          break;
        }
        case 'lightningRoar':
        case 'stormCrown':{
          const crown=type==='stormCrown',z=unit((p-.65)/.35);
          const mouth=dx-Math.sign(dx)*36,my=dy-20;
          function discharge(x,y,X,Y,phase){
            let route='M'+x+' '+y;
            for(let j=1;j<=15;j++){
              const u=j/15,amp=sin(Math.PI*u)*7;
              route+=' L'+(x+(X-x)*u+amp*sin(phase+17*j+t*90))+' '+(y+(Y-y)*u+amp*cos(14*j-t*113));
            }
            path(route,null,'#206bff88',7);path(route,null,'#32caff',3.6);path(route,null,W,1.4);
          }
          if(crown){
            const x=dx*(1-z),y=dy*(1-z)-60-10*sin(Math.PI*z);
            if(p>.51&&p<1)discharge(dx,dy-35,x,y+7,2);
            if(p>.96)for(const j of [-1,0,1])discharge(x+j*17,y+8,26*j,46,j);
            local(x,y,0,()=>{
              halo(0,0,37,'#388cff');
              path('M-26 -10 L-12 0 0 -17 12 0 26 -10 19 11 -19 11Z',grad(0,15,'#4edaff','#103689'),'#ffe27a',2);
              path('M-19 7H19',null,W,1.5);
              for(const j of [-1,0,1])glint(j*26,j?-10:-17,7);
            },unit((p-.2)*4));
          }else{
            for(let j=0;j<5;j++){
              const f=unit((t-.27-.024*j)/.17);
              if(f>0&&f<1)local(mouth*(1-f),my*(1-f),0,()=>arc(4+17*f,7+42*f,'#73eaff',2));
            }
            if(z>0)for(const j of [-1,1])discharge(mouth,my,mouth*(1-z),my*(1-z)+j*21*z,j);
            glint(mouth,my,12*rise);
          }
          break;
        }
        case 'arcFlash':{
          const reach=unit((p-.69)/.31),origin=dx*.8;
          for(let j=-1;j<=1;j++){
            let route='M'+origin+' '+dy;
            for(let k=1;k<=24;k++){
              const f=reach*k/24;
              const y=dy*(1-f)+sin(f*Math.PI)*(j*29+6*sin(t*69+k*17+j*8));
              route+=' L'+origin*(1-f)+' '+y;
            }
            path(route,null,'#c8f634',j?3:6);path(route,null,W,j?1:2);
          }
          halo(origin,dy,23*rise,'#dafa53');glint(origin,dy,16*rise);
          if(a>0)glint(0,0,44*(1-a));break;
        }
        case 'spark':{
          const z=unit((p-.52)/.48),x=dx*.78*(1-z),y=dy*(1-z)-17*sin(z*Math.PI);
          for(let j=0;j<3;j++){
            let route='M'+x+' '+y;
            for(let k=1;k<=10;k++){
              const f=k/10;
              route+=' L'+(x+(dx*.78-x)*f)+' '+(y+(dy-y)*f+sin(f*Math.PI)*sin(t*61+k*17+j*5)*11);
            }
            path(route,null,C,3);path(route,null,W,1);
          }
          halo(x,y,24,C);glint(x,y,19);break;
        }
        case 'spring':{
          const z=unit((p-.57)/.43);
          for(let j=0;j<39;j++){
            const f=j/39;
            if(f>z)break;
            local(dx*(1-f),dy*(1-f)-62*4*f*(1-f),0,()=>arc(11,4,j%5?C:W,1.2));
          }
          glint(dx*(1-z),dy*(1-z)-62*4*z*(1-z),20);break;
        }
        case 'whirlpool':
          for(let j=0;j<8;j++){
            const f=(t*3+j/8)%1,r=(24+52*f)*rise;
            local(0,51-104*f,0,()=>{
              fade(sin(Math.PI*f),()=>{
                arc(r,.33*r,C,6,16*t+j,5);
                arc(r,.33*r,W,1.5,16*t+j,5);
                glint(r*cos(16*t+j),r*.33*sin(16*t+j),4);
              });
            });
          }break;
        case 'eclipse':
          local(0,-17,0,()=>{
            halo(0,0,74,'#c88bff');
            g.beginPath();g.arc(0,0,41,0,tau);g.fillStyle='#dfacff';g.fill();
            g.beginPath();g.arc(-60*(1-p)-2,0,41,0,tau);g.fillStyle='#170d31';g.fill();
            for(let j=0;j<6;j++)arc(46,46,W,1,t*5+j*tau/6,.69);
          },rise);
          for(let j=-3;j<=3;j++)local(j*19,62,0,()=>{
            path('M-9 0 Q-18 -32 6 -65 Q-1 -26 9 0Z','#30165b','#c892ff',1.3);
          },1,rise*(.81+.19*sin(18*t+j)));
          break;
        case 'bite':{
          const gap=39+7*sin(p*Math.PI)-32*unit((p-.65)/.35)**3+18*a;
          local(0,0,dx>0?.105:-.105,()=>{
            for(const s of [-1,1])local(0,-gap*s,0,()=>{
              for(let k=-3;k<=3;k++)local(k*15,k*k*1.2,k*.1,()=>{
                const h=24+6*sin(t*23+k*6.9);
                path('M-9 4 Q-13 -9 0 -'+h+' Q-3 -6 10 1Z',grad(0,9,C+'00',C,W));
              });
              path('M-64 18 Q-56 -14 0 -15 Q54 -15 64 18 Q0 -3 -64 18Z',grad(0,13,C,ink,'#901d42'),W,1.4);
              for(const j of [-4,4,-2,2,-1,1,0,-3,3]){
                const fang=Math.abs(j)===3;
                local(j*13+(s<0?5:0),j*j*.83-6,j*.07,()=>{
                  path('M-8 0 Q-2 -5 8 0 Q8 13 -3 26 Q-2 16 -8 0Z',grad(7,0,'#704367',C,'#ffe5bd',W,'#9186ae'),ink,1);
                  path('M-5 1 Q0 -2 5 1 L2 4Z',W);
                  path('M5 3 Q5 11 -1 20 L2 6Z',W);
                  if(fang)glint(4,5,6);
                },fang?1.23:.89,fang?(s>0?1.54:1.14):.64);
              }
            },1,s);
          });break;
        }
        case 'slash':case 'dash':{
          const dash=type==='dash';
          local(dash?dx*(1-p*p):0,dash?dy*(1-p*p):0,dash?Math.atan2(-dy,-dx)-.8:0,()=>{
            for(let i=-1;i<=1;i++){
              const q=unit((p-.13*(i+1))*1.6);
              local(17*i,0,-.08*i,()=>{
                path('M-53 -59 Q-44 10 56 57 Q-14 8 -53 -59',grad(40,40,ink,tint(i+2),W),C,1);
                path('M-53 -59 Q-34 10 56 57 Q-25 6 -53 -59',W);
                path('M-53 -35 Q-29 20 32 53',null,C,1);
                glint(55,56,8);
              },q);
            }
          },!dash&&dx>0?-1:1,1);break;
        }
        case 'lance':case 'bolt':case 'beam':case 'drain':{
          const drain=type==='drain',beam=type==='beam'||drain;
          const distance=Math.hypot(dx,dy),r=Math.atan2(-dy,-dx);
          local(dx,dy,r,()=>{
            local(0,0,0,()=>seal(24*rise,.46),.58,2);
            const x=distance*p*p;
            for(let i=-3;i<=3;i++){
              const y=i*(beam?3:2),w=sin(i*2+t*(drain?-25:25))*20;
              path('M0 '+y+' Q'+x*.5+' '+(y+w)+' '+x+' '+y,null,tint(i+3),beam?4:1.2);
            }
            if(beam)path('M0 0H'+x,null,W,5);
            local(x,0,0,()=>{
              halo(0,0,32,C);
              if(type==='lance'){
                for(let i of [-1,1,0])local(i?-36:-14,i*10,Math.PI/2+i*.22,()=>crystal(i?19:38,C));
              }else{
                arc(14,14,W,2);halo(0,0,16,W);glint(0,0,26);
                for(let j=0;j<3;j++)arc(21,21,tint(j),3,j*2+t*12,1.4);
              }
            });
            for(let j=0;j<12;j++){
              const u=(j/12+t*1.7)%1;
              glint(x*(drain?1-u:u),sin(j*4+t*6)*18,2+j%5);
            }
          });break;
        }
        case 'shield':
          local(0,0,0,()=>{
            const shell='M0 -51 L44 -34 Q47 26 0 55 Q-47 26 -44 -34Z';
            path(shell,grad(19,37,'#213899ce',C+'44','#154798bb'),W,2);
            local(0,0,0,()=>path(shell,null,C,4),.89);
            path('M0 -43L36 -29 0 44Z','#ffffff42');
            for(let i of [-1,1])local(0,0,0,()=>{
              for(let j=0;j<3;j++)local(0,j*7,0,()=>path('M5 -6 L33 -20 Q28 -9 6 0Z',grad(27,0,C,W),ink,.7));
            },i,1);
            crystal(21,C);glint(0,-10,14);
            glint(-36+72*t,-32,10);
          },rise);break;
        case 'heal':case 'buff':case 'debuff':
          local(0,39,0,()=>seal(56*rise,.28));
          for(let i=0;i<10;i++){
            const angle=i*2.4+t*5, d=type==='debuff'?-1:1;
            const y=d*(45-96*((t+i*.73)%1)),x=48*cos(angle);
            local(x,y,0,()=>{
              if(type==='heal')path('M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z',C,W);
              else path('M-10 4L0 -6 10 4 0 0Z',C,W);
              glint(6,-5,5);
            },.8+.3*sin(angle),d);
          }break;
        case 'roots':
          for(let i=-2;i<=2;i++)local(i*19,45,i*.09,()=>{
            const d='M0 0 C-34 -35 29 -64 0 -98 Q41 -72 0 -21 L11 0Z';
            path(d,grad(12,0,ink,'#196341',C),ink,2);
            for(let j=0;j<5;j++)local(7+10*sin(j*1.4-2),-12-j*16,j*.16,()=>{
              path('M0 0 Q0 -16 20 -17 Q14 -1 0 0',grad(10,0,ink,C),ink);
              path('M0 0L15 -13',null,W,.8);
            },j%2?1:-1,1);
          },1,rise);break;
        case 'split':case 'lightning':{
          const bolt=type==='lightning';
          for(let i=-1;i<=1;i++)local(i*21,bolt?-79:45,i*.25,()=>{
            let d='M0 0';
            for(let j=1;j<=12;j++){
              const x=sin(j*45+i+Math.floor(t*16))*11,y=j*9;
              d+=' L'+x+' '+y;
              if(j%3===1)path('M'+x+' '+y+' l17 7 -5 5 16 15',null,C,2);
            }
            path(d,null,bolt?C+'68':ink,11);path(d,null,C,5);path(d,null,W,1.8);
          },1,(bolt?1:-1)*rise);
          break;
        }
        case 'wave':case 'vortex':
          for(let j=0;j<5;j++){
            const wave=type==='wave',u=(t+j*.2)%1;
            const radius=wave?16+u*58:28+j*10;
            local(wave?dx*(1-p*p):0,wave?dy*(1-p*p):37-j*17,wave?.22:0,()=>{
              local(0,0,t*9+j,()=>{
                path('M-1 0 A1 1 0 1 1 .7 .71 Q1 -.36 .26 -.63 Q-.54 -1 -1 0Z',grad(1,0,C+'00',C,W));
                arc(.97,.97,W,.018,3.8,2.85);
                for(let k=0;k<6;k++)glint(cos(k)*.96,sin(k)*.96,.08);
              });
            },radius,wave?radius*.92:radius*.36);
          }break;
        case 'rain':case 'storm':
          for(let k=0;k<21;k++){
            const y=((t*1.7+k*.37)%1-.5)*138,x=sin(k*4)*52-y*.28;
            local(x,y,.27,()=>{
              if(type==='rain')crystal(9+k%9,tint(k));
              else if(/snow|blizzard|frozen/.test(name)){
                for(let j=0;j<6;j++)local(0,0,j*tau/6+t*7,()=>path('M0 0V-9M-3 -7L0 -4 3 -7',null,W,1.2));
              }else path('M0 0L-3 -5 0 -34 2 -6Z',grad(0,19,C+'00',W));
            });
          }break;
        case 'clamp':
          for(const s of [-1,1])local(s*(42*(1-p**3)+a*18),0,0,()=>{
            path('M0 -48 Q78 -37 49 25 L0 48 25 16 13 8 31 0 17 -9 26 -20Z',grad(26,18,ink,C,W),ink,2);
            path('M7 -43 Q58 -28 47 18 L40 -12Z',W);
          },s,1);break;
        case 'slam':case 'burst':default:
          local(0,type==='slam'?26-90*(1-p*p):0,t*3,()=>{
            for(let i=0;i<11;i++)local(0,0,i*tau/11,()=>{
              path('M0 0 Q-27 -36 11 -54 Q-3 -39 12 -29 L18 -39 Q24 -16 0 0',grad(0,42,C+'00',C,W));
              path('M0 -7 Q-9 -26 3 -40 L4 -22 10 -26Z',W);
            },rise*(.8+.2*sin(i*11+t*21)));
            halo(0,0,40,W);
          });break;
      }
    });
    if(type==='eclipse'&&a>0){
      // Draw stolen Signal back toward the attacking angler's light.
      for(let j=0;j<14;j++){
        const f=unit(a*1.65-.048*j);
        if(f<=0||f>=1)continue;
        const x=(dx-Math.sign(dx)*41)*f,y=(dy-28)*f-(22+18*sin(j*7))*sin(Math.PI*f);
        halo(x,y,7,'#bd69ff');glint(x,y,4);
      }
    }
    if(type==='spring'&&a>0){
      for(let j=0;j<3;j++){
        const f=unit(a*1.7-j*.26);
        if(f>0&&f<1)local(dx,dy+32-88*f,0,()=>path('M-13 8L0 0 13 8',null,C,3));
      }
    }
    if(a>0&&!support){
      const r=sqrt(a)*71;
      fade((1-a)**2,()=>{
        halo(0,0,60,W);
        arc(r,r*.83,C,3);arc(r*.9,r*.75,W,1);
        for(let j=0;j<26;j++){
          const angle=j*2.4+seed,z=r*(.59+.51*sin(j*19)**2);
          local(cos(angle)*z,sin(angle)*z+28*a*a,angle+Math.PI/2,()=>{
            if(/ice |frost|glacier|shard/.test(name))crystal(4+j%9,C);
            else if(type==='split'||type==='slam'){
              path('M-5 0L-2 -7 5 -3 4 4 -2 6Z',grad(3,4,C,ink),ink);
              path('M-5 0L-2 -7 5 -3Z',C);
            }else{
              path('M0 -14 L2 0 0 7 -2 0Z',tint(j));
              glint(0,0,3+j%6);
            }
          },1-a);
        }
      });
    }
    g.restore();
  }
  const active=new WeakMap();
  function play(target,source,title,element){
    if(!target||!title||document.hidden||(document.documentElement?.classList?.contains?.('scanborn-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches))return;
    try{
      if(window.ScanbornStills?.move(target,source,title))return true;
      const anchor=target.querySelector?.('.creature-artwork')||target;
      const box=anchor.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const center=r=>[r.left+r.width/2,r.top+r.height/2];
      const [x,y]=center(box);
      const origin=source?.querySelector?.('.creature-artwork')||source;
      const [ox,oy]=origin?.offsetWidth?center(origin.getBoundingClientRect()):[x,y];
      const scale=Math.min(1.6,box.width/150,Math.max(.46,box.height/108));
      const pad=104*scale,left=Math.min(x,ox)-pad,top=Math.min(y,oy)-pad;
      const w=Math.abs(ox-x)+2*pad,h=Math.abs(oy-y)+2*pad;
      const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
      if(!g)return;
      const enhanced=window.ScanbornStills?.overlay?.(g,source,target,title);
      const actor=source!==target && origin.querySelector?.('img')?.alt;
      const custom=actor==="Emberfang" ? window.EmberfangRig?.effect :
                   actor==="Thundoraptor" ? window.scanbornMoves?.thundoraptor :
                   actor==="Oaklord" ? window.scanbornMoves?.oaklord :
                   actor==="Krakenor" ? window.scanbornMoves?.krakenor :
                   actor==="Lavathan" ? window.scanbornMoves?.lavathan :
                   actor==="Tidalume" ? window.scanbornMoves?.tidalume :
                   actor==="Pearlora" ? window.scanbornMoves?.pearlora :
                   actor==="Aquavelle" ? window.scanbornMoves?.aquavelle :
                   actor==="Reefrazor" ? window.scanbornMoves?.reefrazor :
                   actor==="Coralith" ? window.scanbornMoves?.coralith :
                   actor==="Razorfinn" ? window.scanbornMoves?.razorfinn :
                   actor==="Smokewraith" ? window.scanbornMoves?.smokewraith :
                   actor==="Mourveil" ? window.scanbornMoves?.mourveil :
                   actor==="Cindergeist" ? window.scanbornMoves?.cindergeist :
                   actor==="Astralume" ? window.scanbornMoves?.astralume :
                   actor==="Nebuloom" ? window.scanbornMoves?.nebuloom :
                   actor==="Psionyx" ? window.scanbornMoves?.psionyx :
                   actor==="Venomcoil" ? window.scanbornMoves?.venomcoil :
                   actor==="Virofang" ? window.scanbornMoves?.virofang :
                   actor==="Scorpionyx" ? window.scanbornMoves?.scorpionyx :
                   actor==="Steelarchon" ? window.scanbornMoves?.steelarchon :
                   actor==="Gearmantis" ? window.scanbornMoves?.gearmantis :
                   actor==="Ferravex" ? window.scanbornMoves?.ferravex :
                   actor==="Solmystra" ? window.scanbornMoves?.solmystra :
                   actor==="Prismwing" ? window.scanbornMoves?.prismwing :
                   actor==="Luminala" ? window.scanbornMoves?.luminala :
                   actor==="Tempestalon" ? window.scanbornMoves?.tempestalon :
                   actor==="Gustrel" ? window.scanbornMoves?.gustrel :
                   actor==="Zephyris" ? window.scanbornMoves?.zephyris :
        actor==="Monolithorn" ? window.scanbornMoves?.monolithorn :
        actor==="Bouldrake" ? window.scanbornMoves?.bouldrake :
        actor==="Gravolith" ? window.scanbornMoves?.gravolith :
        actor==="Frosttitan" ? window.scanbornMoves?.frosttitan :
        actor==='Glacierfang' ? window.scanbornMoves?.glacierfang :
        actor==='Frosthorn' ? window.scanbornMoves?.frosthorn :
        actor==='Tremormaw' ? window.scanbornMoves?.tremormaw :
        actor==='Cragclaw' ? window.scanbornMoves?.cragclaw :
        actor==='Terravex' ? window.scanbornMoves?.terravex :
        actor==='Elderbloom' ? window.scanbornMoves?.elderbloom : null;
      const fx=recipe(title,element),density=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.ceil(w*density);canvas.height=Math.ceil(h*density);
      Object.assign(canvas.style,{position:'fixed',left:left+'px',top:top+'px',width:w+'px',height:h+'px',
        maxWidth:'none',pointerEvents:'none',zIndex:'1000',background:'transparent',margin:'0',padding:'0'});
      canvas.setAttribute('aria-hidden','true');
      canvas.dataset.move=title;
      active.get(target)?.();
      (target.closest('dialog[open]')||document.body).append(canvas);
      const start=performance.now(),duration=780;
      let frame;
      function stop(){
        cancelAnimationFrame(frame);canvas.remove();active.delete(target);
        window.removeEventListener('scroll',stop,true);
        window.removeEventListener('resize',stop);
      }
      active.set(target,stop);
      window.addEventListener('scroll',stop,true);
      window.addEventListener('resize',stop);
      function draw(now){
        const t=Math.max(0,(now-start)/duration);
        if(t>=1||!target.offsetWidth||!canvas.isConnected||document.hidden)return stop();
        try{
          g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
          g.setTransform(scale*density,0,0,scale*density,(x-left)*density,(y-top)*density);
          const dx=(ox-x)/scale,dy=(oy-y)/scale;
          if(!enhanced?.(t,dx,dy)&&!custom?.(g,title,t,dx,dy,source,scale))paint(g,fx,t,dx,dy);
          frame=requestAnimationFrame(draw);
        }catch{stop()}
      }
      frame=requestAnimationFrame(draw);
      return true;
    }catch{return false}
  }
  window.scanbornMoves={play};
})();

