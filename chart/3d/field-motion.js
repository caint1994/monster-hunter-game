// Genesis City • Seeker locomotion and short actions. All motion is local to the
// original character joints, so the world retains control of contact and facing.
(function(T){
  'use strict';
  const {sin,cos,PI,abs,max,min,hypot,acos,atan2}=Math,TAU=2*PI;
  const unit=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  const ramp=(x,a,b)=>{const f=unit((x-a)/(b-a));return f*f*(3-2*f)};
  const beat=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
  const cycle=x=>x-Math.floor(x);
  const durations=Object.freeze({inspect:2.6,interact:1.15,scan:2,collect:1.8,talk:2.4,
    win:2,loss:2.3,swim:3.8,heal:2.6,pet:2.3,brace:1.65,wave:2});
  const A=.301,B=.302,sole=.1145;

  // Foot targets travel backwards at a constant rate while planted. In the
  // air the knee folds first, then extends into the next heel strike.
  function stride(u,move,run){
    const contact=mix(.525,.336,run);
    const reach=mix(.65,.975,run)*contact,air=unit((u-contact)/(1-contact));
    const lift=sin(PI*air),roll=beat(u,0,.025,contact*.6,contact);
    const z=u<contact?mix(-reach,reach,u/contact):
      reach*(1-2*ramp(air,0,1))+.056*lift*cos(air*PI);
    const pitch=.145*(1-roll)*(1-ramp(u,0,.15))
      -.37*beat(u,contact*.65,contact+.025,contact+.034,contact+.18)
      +.145*ramp(air,.8,1)-lift*(.17+.39*run);
    const toe=pitch*move;
    const y=sole*cos(toe)+max(.0935*sin(toe),-.1725*sin(toe))+
      move*(lift*(.108+.103*run)+.053*run*beat(air,.02,.23,.37,.77));
    return {z:z*move,y,pitch:toe};
  }
  function solve(limb,hip,f,push,swim,actionPhase){
    const {leg,shin,foot,s}=limb,dy=hip-push-f.y,dz=f.z;
    const bend=acos(max(-1,min(1,(dy*dy+dz*dz-A*A-B*B)/(2*A*B))));
    const thigh=atan2(-dz,dy)+atan2(B*sin(bend),A+B*cos(bend));
    const kick=sin(actionPhase*TAU*3)*s;
    leg.rotation.set(mix(thigh,.12+.33*kick,swim),0,mix(0,s*.12,swim));
    shin.rotation.x=mix(-bend,-.39-.29*sin(actionPhase*TAU*3+.9)*s,swim);
    const ankle=mix(f.pitch-thigh+bend,-.73,swim);
    // Rotate around the actual ankle, rather than around the knee where the
    // original boot geometry was authored.
    foot.rotation.x=ankle;
    foot.position.set(0,B*(cos(ankle)-1),B*sin(ankle));
  }

  function accessories(root,rig){
    const {limbs,scanner}=rig,materials=new Set(),geometry=new Set();
    const roots=[];
    const group=parent=>{const g=new T.Group();parent.add(g);roots.push(g);return g};
    const wrist=limbs[1].wrist,device=group(wrist);
    const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(.5);
    function mesh(parent,geo,color,alpha=1){
      const material=new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha>=1,side:T.DoubleSide});
      const m=new T.Mesh(geo,material);parent.add(m);
      materials.add(material);geometry.add(geo);return m;
    }
    function part(parent,geo,color,x,y,z,w,h,d,alpha){
      const obj=mesh(parent,geo,color,alpha);
      obj.position.set(x,y,z);obj.scale.set(w,h,d);return obj;
    }
    const gold=0xffc34d,ice=0x88fbff,white=0xf5fffd,teal=0x0bceb9;
    if(!scanner){
      part(device,box,0x14253f,0,-.107,0,.19,.137,.17);
      part(device,box,ice,.101,-.107,0,.028,.102,.131);
      part(device,box,white,.119,-.107,0,.016,.073,.023);
    }
    const cast=group(root),ring=mesh(cast,new T.TorusGeometry(.27,.012,6,30),ice,.88);
    const target=part(cast,gem,white,0,0,0,.093,.093,.093);
    const positions=new Float32Array(9),fan=new T.BufferGeometry();
    fan.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
    const beam=mesh(cast,fan,0x34efea,.3);
    beam.frustumCulled=false;
    const rays=[-1,1].map(()=>part(cast,box,ice,0,0,0,.014,.014,1,.79));
    const line=part(cast,box,white,0,0,0,1,.015,.015,.93);
    const disc=group(wrist),shard=part(disc,gem,gold,0,-.361,0,.215,.244,.215);
    const shine=part(disc,gem,white,.024,-.401,.028,.141,.117,.143);
    const sparks=group(root),sparksList=[];
    for(let i=0;i<8;i++)sparksList.push(mesh(sparks,gem,i%2?gold:white,.91));
    const breath=group(root),bubbles=[];
    const bubble=new T.SphereGeometry(1,7,6);
    for(let i=0;i<6;i++)bubbles.push(mesh(breath,bubble,0x8beeff,.78));
    const medicine=group(root);
    part(medicine,box,0x5bffbe,0,0,0,.255,.083,.06);
    part(medicine,box,0x5bffbe,0,0,0,.083,.255,.06);
    const pulse=mesh(medicine,new T.TorusGeometry(.213,.013,5,25),0x9effdf,.86);
    const origin=new T.Vector3(),forward=new T.Vector3(0,0,1),axis=new T.Vector3();
    const show=(act,u,t,still,side,swim)=>{
      const scan=act==='scan',inspect=act==='inspect',pickup=act==='collect',heal=act==='heal';
      device.visible=!scanner&&(scan||inspect||heal);
      cast.visible=scan&&u>.211&&u<.85;
      if(cast.visible){
        const factor=beat(u,.211,.295,.78,.85);
        origin.set(.118,-.107,0);wrist.localToWorld(origin);root.worldToLocal(origin);
        const x=-.021,y=.958+.217*cos((u-.292)*TAU*2),z=-1.347,w=.368*factor;
        positions.set([origin.x,origin.y,origin.z,x-w,y,z,x+w,y,z]);
        fan.attributes.position.needsUpdate=true;
        beam.material.opacity=.31*factor;
        line.position.set(x,y,z);line.scale.x=w*2;
        rays.forEach((ray,i)=>{
          const end=x+(i?1:-1)*w;
          ray.position.set((origin.x+end)/2,(origin.y+y)/2,(origin.z+z)/2);
          ray.scale.set(.014*factor,.014*factor,hypot(end-origin.x,y-origin.y,z-origin.z));
          ray.quaternion.setFromUnitVectors(forward,axis.set(end-origin.x,y-origin.y,z-origin.z).normalize());
        });
        ring.position.set(x,1,z);ring.scale.setScalar(factor*(1+.1*cos(u*TAU*2)));
        ring.material.opacity=.88*factor;
        target.position.set(x,1,z);target.scale.setScalar(factor*.092);target.rotation.y=t*3.4;
      }
      disc.visible=pickup&&u>.401&&u<.864;
      if(disc.visible){
        disc.scale.setScalar(beat(u,.401,.482,.751,.864));
        shard.rotation.y=t*4.3;shine.rotation.y=-t*4.3;
      }
      const cheer=act==='win',flash=cheer?beat(u,.21,.31,.44,.65):
        pickup?beat(u,.519,.601,.657,.834):heal?beat(u,.28,.44,.573,.808):0;
      sparks.visible=flash>.001&&!still;
      if(sparks.visible){
        const launch=unit((u-(cheer?.21:pickup?.519:.28))/(cheer?.44:pickup?.315:.528));
        for(let i=0;i<sparksList.length;i++){
          const a=TAU*i/sparksList.length+.18*t,sp=sparksList[i],r=.32+.39*launch;
          sp.position.set(r*cos(a)+(heal?side*.59:0),(cheer?1.48:pickup?1.1:.44)+
            .59*launch+.175*sin(a)+(i%3)*.087,r*sin(a)-(heal?.45:.23));
          const k=.076*flash*(1+.33*sin(4*t+i*2.3));
          sp.scale.set(k,k*1.75,k);sp.rotation.z=.29*cos(a);
          sp.material.color.setHex(heal?(i%2?teal:white):i%2?gold:white);
        }
      }
      medicine.visible=heal&&u>.25&&u<.849;
      if(medicine.visible){
        medicine.scale.setScalar(beat(u,.25,.42,.69,.849));
        medicine.position.set(.65*side,.66+.362*ramp(u,.316,.777),-.664);
        medicine.rotation.y=-side*.39;
        pulse.scale.setScalar(.8+.32*ramp(u,.3,.741));
      }
      breath.visible=swim>.54&&!still;
      if(breath.visible){
        for(let i=0;i<bubbles.length;i++){
          const b=bubbles[i],age=cycle(t*.98+i/bubbles.length);
          b.position.set(.19*sin(5*age+i),.992+1.22*age,-.98+.81*age+.12*sin(i));
          b.scale.setScalar((.026+.017*(i%3))*sin(PI*age)*swim);
        }
      }
    };
    const dispose=()=>{roots.forEach(g=>g.removeFromParent());geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose())};
    return {show,dispose};
  }

  function install(root){
    const rig=root?.userData?.seekerRig;
    if(!rig)throw Error('The Seeker model needs the animated joints');
    const {hip,body,head,tail,limbs,eyes,lips}=rig;
    const fx=accessories(root,rig);
    let lastSpeed=0,brake=0,stopTime=10,ownPhase=0,dive=false;
    function update(input={}){
      const still=!!input.still,t=still?0:input.t||0,dt=min(.08,max(0,input.dt||0));
      const side=input.side<0?-1:1;
      let action=input.action||'idle',age=input.age||0;
      let duration=input.duration>0?input.duration:(durations[action]||2);
      const speed=unit(input.speed||0),turn=max(-1,min(1,input.turn||0));
      const rest=input.rest||0;
      if(!still&&action==='idle'&&speed<.03&&rest>4.25){
        const r=(rest-4.25)%12;
        if(r<durations.inspect){action='inspect';age=r;duration=durations.inspect}
        else if(r>7&&r<8.9){action='stretch';age=r-7;duration=1.9}
      }
      const u=still?.5:unit(age/duration);
      const w=action==='idle'?0:beat(u,0,.18,.784,1);
      const run=ramp(speed,.52,.96),move=ramp(speed,0,.44)*(1-w);
      const locomotion=still?0:move;
      if(lastSpeed>speed+.018&&speed<.5&&action==='idle'){
        if(stopTime>.36){brake=lastSpeed;stopTime=0}else brake=max(brake,lastSpeed)
      }
      stopTime+=dt;lastSpeed=speed;
      const stop=still?0:beat(stopTime,0,.061,.07,.31)*brake*(1-w);
      ownPhase+=speed*dt*11.5;
      const p=still?0:(Number.isFinite(input.phase)?input.phase:ownPhase);
      const shift=sin(p),step=cos(p),strideWeight=locomotion*(1-.08*run);
      const breath=sin(t*2.43),stillWeight=(1-locomotion)*(1-w);
      const gaze=.278*beat(t%10.7,1.38,1.96,2.68,3.2)-.233*beat(t%10.7,6.8,7.32,8.68,9.39);
      const offsets=limbs.map(({s})=>stride(cycle(p/TAU+(s<0?.5:0)),locomotion,run));
      let h=.704+.006*breath*stillWeight-.052*stop;
      h-=locomotion*(.032+.047*step*step);
      h+=run*locomotion*.111*step*step;
      let lean=(-.081-.139*run)*strideWeight+.009*breath*stillWeight+.094*stop;
      let roll=-.036*shift*strideWeight+.048*turn*locomotion;
      let twist=-.154*step*strideWeight+.038*sin(t*.937)*stillWeight+.167*turn;
      let nod=.092*strideWeight+.013*sin(2*p)*locomotion-.011*breath*stillWeight-.095*stop;
      let look=gaze*stillWeight+.102*step*strideWeight+.388*turn;
      let tilt=.024*sin(t*1.018)*stillWeight-.024*turn;
      let hipX=.027*shift*strideWeight+.018*sin(t*1.48)*stillWeight;
      let jump=0,swim=0,mouth=1,softEyes=0;
      let arms=limbs.map(({s})=>({a:-.14-(.564+.24*run)*step*s*strideWeight+.035*breath,
        b:.29+(.55+.435*run)*strideWeight-.148*step*s*strideWeight,
        out:s*(.18+.061*strideWeight+.034*stop),yaw:0,roll:0}));
      const arm=(s,a,b,out=.18,yaw=0,twist=0,strength=w)=>{
        const j=arms[+(s>0)];
        j.a=mix(j.a,a,strength);j.b=mix(j.b,b,strength);j.out=mix(j.out,out*s,strength);
        j.yaw=mix(j.yaw,yaw,strength);j.roll=mix(j.roll,twist,strength);
      };
      function kneel(s,k){
        h=mix(h,.379,k);
        for(let i=0;i<2;i++){
          const f=offsets[i],front=limbs[i].s===s;
          f.z=mix(f.z,front?-.37:.286,k);
          f.y=mix(f.y,front?sole:.212,k);
          f.pitch=mix(f.pitch,front?0:-.79,k);
          f.y=max(f.y,sole*cos(f.pitch)+max(.0935*sin(f.pitch),-.1725*sin(f.pitch)));
        }
      }
      switch(action){
        case 'inspect':{
          lean-=.094*w;nod-=.397*w;look-=.211*w;
          twist+=.174*w;tilt+=.052*w;
          arm(1,.58,1.54,.09,.61,-.35);
          const tap=beat(u,.27,.39,.44,.559)+beat(u,.54,.609,.682,.75);
          arm(-1,.065+.24*tap,1.236+.15*tap,.032,-.565-.16*tap);
          break
        }
        case 'stretch':
          lean+=.22*w;nod+=.215*w;roll+=.12*w*sin(u*TAU);
          for(const s of [-1,1])arm(s,.22,.34,2.4+.166*s*sin(u*TAU));
          softEyes=w;break;
        case 'interact':{
          const reach=beat(u,.181,.38,.566,.78);
          twist+=.251*w;lean-=.19*reach;nod-=.105*w;
          arm(1,.627+.766*reach,1.089-.925*reach,.041,.526);
          arm(-1,-.21-.392*reach,.289,.261);break
        }
        case 'scan':{
          const aim=beat(u,.137,.297,.734,.93);
          lean-=.061*w;twist+=.271*w;look-=.207*w;nod-=.217*(w-aim);
          arm(1,.429+1.007*aim,1.559-1.375*aim,.183,.079,-.263);
          arm(-1,.252,.701+.621*aim,.036,-.715);
          offsets[1].z-=.123*w;offsets[0].z+=.096*w;break
        }
        case 'collect':{
          const low=beat(u,.026,.28,.389,.63);
          kneel(-1,low);
          lean-=.629*low;nod+=.144*low-.252*w;twist+=.261*w;
          arm(1,.936+.383*low,1.605-.732*low,.058,.29);
          arm(-1,-.065+.341*low,.617,.298);
          look-=.212*w;break
        }
        case 'talk':{
          const point=beat(u,.062,.256,.306,.472),agree=beat(u,.391,.456,.485,.593)+beat(u,.594,.672,.69,.787);
          lean-=.045*w;look-=.123*side*w;nod-=.163*agree;
          arm(1,.123+.737*point,.753+.532*point,.335,-.119);
          arm(-1,.052+.23*agree,1.036+.37*agree,.209,-.405);
          mouth=1+w*(1.29+1.25*sin(37*u));break
        }
        case 'win':{
          const load=beat(u,.013,.094,.128,.207),land=beat(u,.352,.442,.453,.574);
          const lift=unit((u-.156)/.263);
          jump=.242*4*lift*(1-lift);
          h-=.099*load+.087*land;lean-=.219*load+.101*land;
          const fist=beat(u,.106,.226,.553,.823);
          twist+=w*.114;nod+=.189*fist;roll-=.103*fist;
          arm(1,.465+1.921*fist,1.08-.621*fist,.442+.231*fist);
          arm(-1,-.251-.427*fist,.982,.462+.235*fist);
          offsets[0].z+=jump*.72;offsets[0].y+=jump*.49;
          mouth+=w;break
        }
        case 'loss':
          h-=.073*w;lean-=.24*w;nod-=.327*w;roll-=.037*w;
          look-=.2*side*beat(u,.52,.688,.756,.977);softEyes=.731*w;
          mouth=1-2*w;arm(1,.064,.181,.174);arm(-1,.005,.194,.081);break;
        case 'swim':{
          swim=beat(u,0,.129,.849,1);
          h=mix(h,.719+.048*sin(u*TAU*2),swim)+.112*sin(PI*swim);
          lean=mix(lean,-.107,swim);
          roll+=swim*.083*sin(u*TAU*2);nod+=.788*swim;
          const stroke=cycle(2*u);
          for(const s of [-1,1]){
            const sweep=ramp(stroke,.12,.635)-ramp(stroke,.68,1);
            arm(s,.163+.686*beat(stroke,.575,.725,.784,.986),.102+.999*beat(stroke,.43,.723,.85,.999),
              2.844-2.391*sweep,0,0,swim);
          }
          break
        }
        case 'heal':
        case 'pet':{
          const heal=action==='heal',pat=sin(u*TAU*(heal?1:3));
          kneel(-side,w);twist-=side*.304*w;
          lean-=.315*w;nod-=.259*w;look-=side*.162*w;tilt+=side*.109*w;
          arm(side,1.649+.198*pat,.289+.108*pat,.154,.166*side);
          arm(-side,.56,.638,.091,-.457*side);
          break
        }
        case 'brace':
          h-=.135*w;lean-=.195*w;tilt-=.099*w;
          offsets[0].z-=.181*w;offsets[1].z+=.146*w;
          arm(-1,.886,1.533,.181,-.34);arm(1,.589,1.391,.43,.225);break;
        case 'wave':{
          lean+=.023*w;nod-=.117*beat(u,.16,.364,.385,.525);
          arm(1,.36,.58,2.262+.347*sin(u*TAU*3),-.16);
          arm(-1,-.198,.376,.251);break
        }
      }
      for(const f of offsets){
        h=min(h,f.y+Math.sqrt(max(.01,(A+B-.0003)**2-f.z*f.z)));
      }
      h+=jump;
      hip.position.set(hipX,h+.131*sin(PI*swim),0);
      hip.rotation.x=-1.233*swim;
      body.rotation.set(lean,twist,roll);
      head.rotation.set(nod,look,tilt);
      tail.rotation.set(-.114*locomotion+.12*sin(2*p-.47)*locomotion-.34*jump,
        .097*sin(t*2.37)+.131*step*locomotion-.21*turn,0);
      const blinkTime=t%7.3;
      const blink=still?0:beat(blinkTime,1.74,1.808,1.845,1.932)+beat(blinkTime,5.342,5.407,5.435,5.52);
      const eyeY=1-.884*max(blink,softEyes);
      eyes.scale.y=eyeY;eyes.position.y=-.04*(1-eyeY);
      lips.scale.y=mouth;lips.position.y=-.156*(1-mouth);
      for(let i=0;i<2;i++){
        const j=arms[i],limb=limbs[i];
        limb.arm.rotation.set(j.a,j.yaw,j.out);
        limb.wrist.rotation.set(j.b,j.roll,0);
        solve(limb,h,offsets[i],jump,swim,u);
      }
      if(dive!==(swim>.34)){dive=swim>.34;root.userData.setDiveGear?.(dive)}
      fx.show(action,u,t,still,side,swim);
    }
    function dispose(){
      fx.dispose();
      updateBase();
    }
    function updateBase(){
      root.userData.setDiveGear?.(false);hip.position.set(0,.72,0);hip.rotation.set(0,0,0);
      eyes.scale.y=lips.scale.y=1;eyes.position.y=lips.position.y=0;
      for(const {foot,wrist,leg} of limbs){
        foot.rotation.x=0;foot.position.set(0,0,0);
        wrist.rotation.set(0,0,0);leg.rotation.set(0,0,0);
      }
      root.userData.animate();
    }
    update();
    return {update,dispose};
  }
  window.GenSeekerMotion=Object.freeze({install,durations});
})(window.THREE);

;
// Scanborn • 3D companion performances. The field owns steering and positions.
// All offsets here are local to one partner, with -Z forward and +Y up.
(function(T){
'use strict';
const {sin,cos,PI,abs,min,max,hypot}=Math, TAU=2*PI;
const clamp=x=>min(1,max(0,x));
const ease=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
const hold=(a,b,c,d,t)=>ease(a,b,t)*(1-ease(c,d,t));
const arc=(a,b,t)=>{const k=clamp((t-a)/(b-a));return 4*k*(1-k)};
const fieldGuide={
 Emberfang:['Scent the breeze','ember'],Blazetail:['Tail flare','violet'],Infernodrake:['Spread and roar','ember'],
 Tideclaw:['Paw salute','foam'],Riptalon:['Surf the air','aqua'],Abyssalord:['Light the lure','violet'],
 Voltrix:['Static pounce','bolt'],Stormvex:['Kite loop','bolt'],Thundermaw:['Thunder growl','bolt'],
 Mossback:['Leaf shower','leaf'],Briarhorn:['Horn scrape','leaf'],Elderbloom:['Blossom dance','rose'],
 Terravex:['Trail kick','sand'],Cragclaw:['Double crusher','sand'],Tremormaw:['Stone tremor','sand'],
 Frosthorn:['Frosty sneeze','ice'],Glacierfang:['Snow stalk','ice'],Frosttitan:['Glacier stomp','ice'],
 Gravolith:['Boulder bow','violet'],Bouldrake:['Rocking scales','sand'],Monolithorn:['Crown charge','sand'],
 Zephyris:['Hopping fan','wind'],Gustrel:['Listening turn','wind'],Tempestalon:['Wind salute','wind'],
 Luminala:['Antler glow','sun'],Prismwing:['Prism flutter','prism'],Solmystra:['Sun meditation','sun'],
 Ferravex:['Shell rattle','steel'],Gearmantis:['Blade drill','steel'],Steelarchon:['Shield lock','steel'],
 Virofang:['Trace a scent','toxic'],Venomcoil:['Hood flourish','toxic'],Scorpionyx:['Stinger flick','violet'],
 Psionyx:['Thought chase','violet'],Nebuloom:['Cloud stretch','rose'],Astralume:['Star drift','prism'],
 Cindercub:['Molten mitts','ember'],Lavabastion:['Heat vent','ember'],Volcanox:['Steam snort','ember'],
 Cindergeist:['Cinder spiral','violet'],Mourveil:['Veil waltz','rose'],Smokewraith:['Smoke feint','violet'],
 Razorfinn:['Fin salute','foam'],Coralith:['Coral clap','aqua'],Reefrazor:['Reef sweep','aqua'],
 Aquavelle:['Tidal loop','aqua'],Pearlora:['Pearl fan','rose'],Tidalume:['Sea gallop','foam'],
 Lavathan:['Lava flourish','ember'],Krakenor:['Eight-arm wave','aqua'],Oaklord:['Canopy rustle','leaf'],Thundoraptor:['Lightning dash','bolt'],
 Knockturn:['Shadow boxing','violet'],Rimebell:['Frost chime','ice'],Frillure:['Petal flourish','rose'],
 Wreckhelm:['Anchor swing','aqua'],Hypnook:['Mesmerise','violet'],Sicklecap:['Scythe salute','ice'],
 Phantarc:['Storm dive','bolt'],Spartant:['Shield drill','steel'],Ginkata:['Twin fan cut','leaf'],Wickid:['Lantern orbit','sun'],
 Tundrum:['Ice drum solo','ice'],Maplance:['Autumn spin','copper'],Galemur:['Tail vault','wind'],Solotl:['Sun bath','sun'],
 Brontide:['Wave run','aqua'],Spirlock:['Memory turn','prism'],Skirmusk:['Tail warning','toxic'],Aureign:['Royal survey','sun'],
 Orcaldera:['Caldera dive','aqua'],Pangavolt:['Curl and roll','bolt']
};
const palette={
 ember:[0xff692c,0xffcb45,0xfff2ab],violet:[0x8253ff,0xea66fa,0xcfc6ff],foam:[0xbcffff,0xf9ffff,0x85f6ff],
 aqua:[0x238fff,0x3be9ff,0xa3ffff],bolt:[0xffac22,0xffe629,0xfffbd0],leaf:[0x7dd237,0xf7eca1,0xafe961],
 rose:[0xff7cb6,0xffebcb,0xf198c8],sand:[0x925247,0xedaf60,0xffda8d],ice:[0x5fceff,0xe1fffd,0x96f5ff],
 wind:[0x8bede1,0xfffffe,0xb9ebff],sun:[0xf7a330,0xffed83,0xfffbe9],prism:[0xff82d4,0x4fffe0,0xffef65],
 steel:[0x8caecb,0xffbd3f,0xfaffff],toxic:[0xa0ef52,0x66d77a,0xd7ff4e],copper:[0xff713a,0xf1c22f,0xffab50]
};
const describe=name=>fieldGuide[name]?.[0]||'Show off';
const memory=new WeakMap();

// The original mesh data is baked per joint. Test the lower bound of each
// joint first, then read the actual mesh only for possible floor contacts.
// Calculations stay in parent space, even with a rotated or scaled Seeker party.
function measure(frame){
 const entries=[];
 function add(o,parent){
  const joint={o,parent,matrix:new T.Matrix4()};
  entries.push(joint);
  if(o.isMesh){
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   joint.box=o.geometry.boundingBox;joint.xyz=o.geometry.attributes.position.array;
  }
  for(const child of o.children)add(child,joint.matrix)
 }
 add(frame,null);
 return function bounds(all){
  let low=Infinity,high=-Infinity;
  for(const {o,parent,matrix,box,xyz} of entries){
   if(o.matrixAutoUpdate)o.updateMatrix();
   if(parent)matrix.multiplyMatrices(parent,o.matrix);else matrix.copy(o.matrix);
   if(!box)continue;
   const m=matrix.elements,x=m[1],y=m[5],z=m[9],d=m[13];
   if(!all&&d+x*(x<0?box.max.x:box.min.x)+y*(y<0?box.max.y:box.min.y)+z*(z<0?box.max.z:box.min.z)>=low)continue;
   for(let i=0;i<xyz.length;i+=3){
    const a=x*xyz[i]+y*xyz[i+1]+z*xyz[i+2]+d;
    if(a<low)low=a;
    if(all&&a>high)high=a;
   }
  }
  return all?{low,high}:low
 }
}
function motes(host,colors){
 // One batched pass for a short shower, spray, petal trail or burst.
 const glow=new T.MeshBasicMaterial({toneMapped:false}),geo=new T.OctahedronGeometry(1);
 const flecks=new T.InstancedMesh(geo,glow,14),obj=new T.Object3D(),col=new T.Color();
 const ripple=new T.Mesh(new T.TorusGeometry(1,.022,4,38),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));
 flecks.instanceMatrix.setUsage(T.DynamicDrawUsage);flecks.frustumCulled=false;
 flecks.scale.setScalar(0);ripple.scale.setScalar(0);
 host.add(flecks,ripple);reset();
 function reset(){flecks.count=0;flecks.visible=ripple.visible=false}
 function gem(i,x,y,z,w,h,d,roll,c){
  if(w<.001||h<.001||d<.001||flecks.count>=14)return;
  const index=flecks.count++;
  obj.position.set(x,y,z);obj.rotation.set(i*.7,i*.59,roll);obj.scale.set(w,h,d);obj.updateMatrix();
  flecks.setMatrixAt(index,obj.matrix);flecks.setColorAt(index,col.setHex(c??colors[i%3]));
 }
 function ring(x,y,z,r,a,c=colors[1],up=true){
  if(a<=0||r<=0)return;
  ripple.visible=true;ripple.position.set(x,y,z);ripple.rotation.x=up?-PI/2:0;
  ripple.material.color.setHex(c);ripple.material.opacity=.74*a;ripple.scale.setScalar(r)
 }
 function shower(type,u,h,x0,y0,z0,arcSize=1,cols=colors){
  if(u<=0||u>=1)return;
  const spray=type==='splash',leaf=type==='petal',curl=type==='float',impact=type==='dust';
  for(let i=0;i<12;i++){
   const p=(u-(i%4)*.055)/.835;if(p<0||p>1)continue;
   const a=i*2.4+(leaf||curl?p*2.5:0),r=(leaf?.49:curl?.43:.16+.56*p)*arcSize*(1-.08*(i%3));
   let y=leaf?.27*sin(p*PI)-.84*p*p:curl?p*.76-.16:4*p*(1-p)*(impact?.18:spray?.46:.63)*(1-.11*(i%5));
   const k=(.032+.006*(i%4))*h*sin(p*PI)**.45;
   gem(i,x0+r*sin(a),max(.038,y0+y*arcSize),z0+r*cos(a),k*(leaf?.75:.55),k*(spray?1.87:1.35),k*(leaf?.29:.67),a+p*5,cols[i%3]);
  }
 }
 function commit(){
  if(!flecks.count)return;
  flecks.visible=true;flecks.scale.setScalar(1);flecks.instanceMatrix.needsUpdate=true;flecks.instanceColor.needsUpdate=true
 }
 function dispose(){host.remove(flecks,ripple);flecks.dispose();geo.dispose();glow.dispose();ripple.geometry.dispose();ripple.material.dispose()}
 return {gem,ring,shower,reset,commit,dispose}
}
function install(root,name,radiant){
 if(memory.has(root))return memory.get(root);
 const frame=new T.Group(),rig={body:[],head:[],arm:[],elbow:[],tail:[],wing:[],leg:[]},initial=[];
 const original=root.children.slice();
 for(const child of original)frame.add(child);
 root.add(frame);
 const updateRig=root.userData.animate;
 frame.traverse(o=>{
  if(o.fieldJoint)rig[o.fieldJoint].push(o);
  if(o.isGroup&&o!==frame)initial.push({o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()})
 });
 const body=rig.body[0],head=rig.head[0],fly=!!root.fieldHover;
 const legs=rig.leg,arms=rig.arm,wings=rig.wing,tails=rig.tail;
 const bounds=measure(frame),box=bounds(true),height=box.high-box.low;
 const hover=fly?max(.148,box.low):0;
 const id=Object.keys(fieldGuide).indexOf(name),seed=(id+1)*2.399963;
 let colors=palette[fieldGuide[name]?.[1]]||palette.prism;
 if(radiant)colors=[colors[1],0xe8fcff,colors[2]===0xfff2ab?0x67cbff:colors[0]];
 const offset={x:0,z:0,lift:0},center=new T.Vector3(),neutralBodyY=body?.scale.y;
 const fx=motes(root,colors);
 let disposed=false,rolling=false,rollAge=0,previous='idle',lastAge=0,orbitX=0,orbitZ=0;
 function update({t=0,dt=1/60,speed=0,phase=0,turn=0,action='idle',age=0,duration=2.4,still=false,rest=0,side=1,bond=.7,target}={}){
  if(disposed)return;
  if(still){t=age=rest=speed=phase=turn=0;action='idle';rolling=false}
  side=side<0?-1:1;
  const v=clamp(speed),run=ease(.53,.94,v),u=clamp(age/max(duration,.001));
  const fresh=action!==previous||age<lastAge;
  previous=action;lastAge=age;
  fx.reset();
  for(const {o,p,r,s} of initial){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)}
  const smooth=(a,b)=>ease(a,b,u),peak=(a,b,c,d)=>hold(a,b,c,d,u),jump=(a,b)=>arc(a,b,u);
  const pulse=peak(0,.19,.76,1),happy=action==='call'||action==='wave'||action==='win';
  const snooze=action==='sleep'?peak(0,.21,.83,1):0;
  const tired=action==='tired'||action==='loss'?pulse:0;
  const slow=max(tired*.56,snooze);
  const cheer=happy?pulse*(.4+.28*sin(TAU*u)**2):0;
  const clock=t;
  const gait=phase*(1+(id%4)*.035)+(v?.34*sin(seed):0);
  updateRig.call(root,clock,v*(.95-.52*snooze),gait,cheer);
  if(body)body.scale.y=neutralBodyY;
  let x=0,y=0,z=0,pitch=0,yaw=0,bank=0,look=0,nod=0,cant=0,swish=0,fan=0,raise=0,fold=0,bow=0,reach=0;
  const tail= (angle,pitch=0)=>tails.forEach((o,i)=>{o.rotation.y+=angle*(i%2?-.83:1);o.rotation.x+=pitch});
  const arm=(sign,up,sweep,out)=>{for(const o of arms)if(sign===0||Math.sign(o.position.x)===sign){
   const s=Math.sign(o.position.x);o.rotation.x+=up;o.rotation.y+=s*sweep;o.rotation.z+=s*out
  }};
  const wing=(angle,back=0)=>{for(const o of wings){const s=Math.sign(o.position.x);o.rotation.z+=s*angle;o.rotation.y+=s*back}};
  const bob=(f=1,p=0)=>sin(f*TAU*u+p);
  const vfx=(type,a,b,y0=0,z0=0,r=1,color=colors)=>fx.shower(type,(u-a)/(b-a),min(height,1.55),x,y0,z+z0,r,color);
  const wave=(a,b,y0=0,z0=0,size=1,color=colors[1],up=true)=>{
   const f=clamp((u-a)/(b-a));fx.ring(x,.043+y0,z+z0,(.12+.85*f)*size,sin(PI*f),color,up)
  };
  // Acceleration, banking and ear/head tracking are independent of the stride.
  const bend=max(-.9,min(.9,turn));
  if(!still){
   bank=.112*v*bend+.021*sin(gait*2)*run;
   pitch=-.073*run;
   look=bend*.32;
   if(fly){pitch-=.135*run;fan=.12*run*cos(t*7+seed)}
   else if(legs.length)y=.047*run*max(0,sin(gait*2))**2;
   if(!v&&action==='idle'&&rest>.6){
    const idle=(rest-.6+id*.89)%8,curious=hold(0,.44,1.28,1.72,idle)*(1-snooze),fidget=hold(3.8,4.13,5.12,5.48,idle)*(1-snooze);
    look-=side*.475*curious;nod+=.16*curious-.083*fidget;
    cant+=side*.14*curious;swish+=.24*fidget*sin(5*t);fan+=.14*fidget;
    if(name==='Knockturn')arm(side,.42*fidget,.29*fidget,.27*fidget);
    if(name==='Tideclaw')raise=.46*curious;
   }
  }
  if(slow>0){
   nod-=.49*slow;look+=.21*slow*side;cant+=.26*slow*side;
   bow=.26*slow;fold=.43*slow;swish+=.49*slow*side;
   pitch-=.089*slow;raise-=.15*slow;
   if(snooze){
    const blink=(t*.55+seed)%1;
    if(blink>0)fx.gem(0,.13*side,height*.76+.42*blink,-.28,.034*sin(PI*blink),.059*sin(PI*blink),.026*sin(PI*blink),-.6,0xdeefff)
   }
  }
  if(action==='alert'||action==='brace'){
   const ready=action==='brace';
   bow=(ready?.22:.09)*pulse;pitch-=(ready?.19:.11)*pulse;
   nod+=(ready?.17:.35)*pulse;
   fan+=(ready?.45:.26)*pulse;
   raise+=(ready?.64:.34)*pulse;
   if(ready){z-=.177*pulse;arm(0,0,.31*pulse,.13*pulse);tail(.08*pulse,-.36*pulse)}
   else{look+=.51*pulse*sin(9*u);cant+=.17*pulse*bob(2)}
  }else if(['inspect','scan','collect','interact','sniff'].includes(action)){
   const sniff=action==='sniff'||action==='collect';
   nod-=(sniff?.53:.23)*pulse;pitch-=(sniff?.23:.108)*pulse;
   look+=.37*pulse*sin(TAU*u);cant+=side*.105*pulse;
   nod+=.081*pulse*bob(sniff?4:2);
   swish+=.32*pulse*bob(2);bow=(sniff?.19:.073)*pulse;
   z-=.14*pulse;
   if(action==='scan'){fan=.29*pulse;nod+=.43*smooth(.48,.69)*(1-smooth(.72,1));look-=side*.25*pulse}
   if(action==='interact')raise=.46*pulse
  }else if(action==='pet'||action==='talk'){
   const pet=action==='pet',affection=.28+.72*clamp(bond);
   yaw-=side*(pet?.6:.32)*pulse;look-=side*.32*pulse;
   nod+=pulse*(pet?.26+.087*bob(2):.14*bob(2));cant-=side*(pet?.34:.19)*pulse;
   x+=side*(pet?.26*affection:.047)*pulse;swish+=.43*affection*bob(4)*pulse;
   if(pet){
    bow+=.16*pulse;fan+=.18*affection*bob(2)*pulse;raise=.28*pulse;
    for(let i=0;i<3;i++){
     const f=clamp((u-.13-.096*i)/.57),a=sin(PI*f)*affection;
     if(i>1&&affection<.73)continue;
     fx.gem(i,x+side*(.13+.139*i),height*(.81+.36*f)+hover,-.23,.062*a,.101*a,.051*a,side*.32,0xff7596)
    }
   }
  }else if(happy){
   const win=action==='win',r=jump(.14,.51)+(win?.78*jump(.53,.81):0);
   y+=(win?.36:.235)*r;nod+=.23*r;raise+=.56*r;fan+=.35*r;
   if(!win){look-=side*.29*pulse;cant-=side*.27*pulse;arm(side,.87*pulse,.06*pulse,.46*pulse*bob(3));reach=.52*pulse}
   else{yaw=.31*bob(2)*pulse;vfx('float',.22,.93,height*.55,0,1.08)}
   swish+=.42*pulse*bob(3)
  }else if(action==='swim'){
   pitch-=.37*pulse;bank+=.15*pulse*bob(2);nod+=.32*pulse;
   y+=pulse*(.158+.089*bob(2));swish+=.41*bob(3)*pulse;
   arm(0,.55*pulse*bob(2),0,.55*pulse);wing(.25*bob(2)*pulse);
   for(const l of legs)l.rotation.x+=Math.sign(l.position.x)*.66*pulse*bob(3);
   vfx('splash',0,1,.15,.29,.82,palette.foam)
  }else if(action==='heal'){
   bow+=.25*peak(0,.18,.38,.61);nod-=.38*peak(0,.17,.35,.6);nod+=.34*peak(.4,.67,.78,1);
   y+=.18*jump(.48,.78);fan+=.28*pulse;raise+=.51*jump(.46,.79);
   vfx('float',.19,.98,.064,0,1.44,[0x6cffb5,0xfaffc4,0x4ae4ff]);wave(.29,.91,.009,0,.95,0x7dffe7)
  }
  if(action==='guide'){
   // One partner offers a paw, the second answers half a beat later.
   const offer=peak(.12,.32,.57,.78);
   look-=side*.47*pulse;yaw-=side*.35*pulse;cant+=side*.19*bob(2)*pulse;
   nod+=.21*pulse*bob(2,.5);x+=side*.21*offer;arm(side,.81*offer,.12*offer,.16*offer);
   reach=.78*offer;swish=.46*bob(3)*pulse;fan=.21*offer
  }
  if(action==='trick'){
   // Wind-up, extension, follow-through. Each performance is normalised to
   // the field action clock, so a cutaway cannot leave a wing or claw extended.
   const a=peak(0,.19,.24,.39),b=peak(.21,.34,.53,.68),c=peak(.55,.69,.73,.95),
    d=peak(.05,.3,.66,.97),k=peak(.25,.38,.64,.86),p=bob(2),s=bob(3);
   const flap=n=>.38*d*bob(n),whirl=(j,o,m=1)=>TAU*m*ease(j,o,u);
   const beat=(pos,w=.088)=>hold(pos-w,pos,pos+.015,pos+w,u);
   const clap=(h,r)=>{raise=h;arm(0,0,r,-.31*h)};
   switch(name){
   case 'Emberfang':
    // Lower muzzle twice, then shake the full mane from nose to shoulders.
    pitch=-.47*b+.14*c;nod=-.47*b+.095*b*bob(7)+.34*c;look=.69*bob(5)*c;
    cant=.22*c*bob(4);fan=.34*b+flap(6)*c;z=-.18*b;vfx('float',.53,.97,height*.65,-.24,.86);break;
   case 'Blazetail':
    yaw=.71*a-.68*b+.31*c;swish=-.92*a+1.15*b-.61*c;tail(0,-.59*d);
    look=-yaw*.63;bow=.22*b;vfx('float',.22,.83,height*.38,.7,.79);break;
   case 'Infernodrake':
    bow=.22*a;pitch=-.24*a+.28*b;fan=.58*b+.26*c;wing(0,.32*b);nod=.33*b+.1*c;
    wave(.31,.83,height*.71,-1.1,.91,colors[0],false);vfx('float',.31,.89,height*.55,-1,.78);break;
   case 'Tideclaw':
    nod=.25*d;cant=-.27*c;swish=.47*s*d;reach=1.02*d;
    for(const o of legs)if(o.position.z<.03&&o.position.x>0)o.rotation.z+=.41*d*bob(3);
    vfx('splash',.48,.96,.024,-.41,.69);break;
   case 'Riptalon':
    bank=.58*p*d;y=.37*jump(.18,.69);pitch=.27*d*p;fan=flap(3);
    swish=.39*p*d;wave(.36,.92,.09,0,1.21);vfx('splash',.21,.95,.012,.25);break;
   case 'Abyssalord':
    look=.67*d*s;nod=.32*b-.18*c;cant=.31*p*d;bow=.12*d;
    fx.gem(0,-.49*look,height*.84+.16*b,-.76,.094*b,.133*b,.1*b,t);vfx('float',.46,.96,height*.67,-.71,.66);break;
   case 'Voltrix':
    bow=.37*a+.25*c;y=.46*jump(.25,.56)+.19*jump(.65,.86);swish=1.05*bob(2)*d;
    pitch=.23*p*d;z=-.33*b;wave(.53,.93,.01,-.22,.8);vfx('splash',.51,.92,.03,-.25);break;
   case 'Stormvex':
    y=.69*jump(.17,.82);bank=whirl(.24,.77);fan=flap(4);swish=.61*p*d;
    vfx('float',.29,.93,.64,.11);break;
   case 'Thundermaw':
    pitch=-.2*a+.18*k;nod=.42*k+.056*bob(8)*k;swish=.76*d*p;bow=.18*a;
    wave(.29,.89,.72,-1.02,.86,colors[0],false);vfx('float',.24,.84,.48,-.77,.82);break;
   case 'Mossback':
    bow=.25*a;bank=.21*bob(4)*b;look=-.25*c;swish=.43*bob(4)*b;vfx('petal',.3,.96,height*.93,.08);break;
   case 'Briarhorn':
    bow=.28*a+.27*b;nod=-.54*d+.46*c;pitch=-.19*b;look=-.31*a+.26*b;
    z=-.27*b;vfx('dust',.29,.85,.022,-.91,.87);break;
   case 'Elderbloom':
    raise=.69*b;bank=.17*s*d;yaw=whirl(.23,.72);y=.31*jump(.19,.77);vfx('petal',.18,.97,height*.93,0,1.35);break;
   case 'Terravex':
    yaw=.61*a-.75*b+.13*c;swish=-yaw*.65;reach=.59*b;y=.21*jump(.27,.51);
    vfx('dust',.34,.91,.027,.27,.93);break;
   case 'Cragclaw':
    arm(-1,.99*a-.19*b,.17*a,.42*a);arm(1,1.18*b-.23*c,.12*b,.52*b);
    pitch=-.19*beat(.35)-.26*beat(.69);wave(.32,.6,.012,-.43,.72);wave(.65,.98,0,-.4,1.1);vfx('dust',.63,1,.023,-.43);break;
   case 'Tremormaw':
    look=.49*abs(p)*d;pitch=-.14*d+.21*beat(.54);swish=.51*s*d;tail(0,-.71*b+.24*c);
    wave(.49,.98,0,0,1.45);vfx('dust',.45,.98,.017,.21,1.19);break;
   case 'Frosthorn':
    nod=.43*a-.62*beat(.4,.15)+.17*c;pitch=-.178*beat(.41,.16);bow=.18*b;
    vfx('splash',.35,.91,.51,-.93,.74);break;
   case 'Glacierfang':
    bow=.44*d;pitch=-.14*d;look=.72*bob(1)*d;swish=-.68*bob(1)*d;z=-.34*b;
    reach=.36*beat(.62,.16);vfx('dust',.45,.91,.012,-.43,.64);break;
   case 'Frosttitan':
    pitch=.21*b-.25*c;raise=1.05*b;reach=.76*b;y=.31*jump(.22,.62);
    bow=.28*c;wave(.61,.97,.012,-.03,1.23);vfx('splash',.59,.99,0,0,1.19);break;
   case 'Gravolith':
    bank=-.19*a+.18*b;pitch=-.44*k;nod=-.42*k;bow=.19*k;wave(.54,.9,.023,0,.78);break;
   case 'Bouldrake':
    bank=.18*d*bob(3);look=.19*bob(3)*d;swish=.35*bob(3)*d;bow=.15*a+.15*c;
    vfx('dust',.18,.91,.26,.22,.93);break;
   case 'Monolithorn':
    nod=-.55*b+.28*c;bow=.25*d;z=.19*a-.48*b;pitch=-.14*b;vfx('dust',.26,.83,.012,.37,1.3);break;
   case 'Zephyris':
    y=.26*jump(.1,.36)+.43*jump(.41,.82);fan=.58*d+.23*bob(3)*b;reach=.59*b;cant=-.34*c;
    vfx('float',.26,.86,.12,.27,.84);break;
   case 'Gustrel':
    look=1.42*a-1.45*b+.42*c;cant=.48*a-.48*b+.25*c;fan=.28*c;y=.082*k;break;
   case 'Tempestalon':
    wing(.65*b,-.47*b);bank=.33*a-.31*c;swish=.43*p*d;y=.58*jump(.15,.78);
    vfx('float',.26,.85,.059,0,1.3);break;
   case 'Luminala':
    nod=-.33*a+.48*b;reach=.49*b;cant=.18*c;vfx('float',.24,.87,height*.81,-.39,.77);break;
   case 'Prismwing':
    fan=flap(6)+.21*d;y=.29*d+.12*bob(2)*d;x=.34*d*bob(1);bank=.19*d*bob(2);
    vfx('petal',.18,.93,height*.85,0,1.12);break;
   case 'Solmystra':
    nod=-.22*a+.17*b;swish=.29*p*d;y=.38*d;raise=.63*b;
    wave(.24,.84,height*.66,0,.8);vfx('float',.18,.89,.49,0,1.22);break;
   case 'Ferravex':
    bank=.17*bob(6)*d;pitch=.23*a-.15*c;reach=.24*b;vfx('dust',.46,.91,.21,.21,.7);break;
   case 'Gearmantis':
    arm(-1,.89*beat(.29,.18),.65*b,.61*a);arm(1,1.09*beat(.58,.18),.69*c,.61*b);
    yaw=-.52*beat(.29,.17)+.67*beat(.58,.17);fan=.24*c;vfx('splash',.52,.88,.57,-.66,.61);break;
   case 'Steelarchon':
    bow=.16*k;clap(.74*k,.91*k);pitch=-.13*k;nod=.27*c;wave(.32,.76,.59,-.82,.71,colors[2],false);break;
   case 'Virofang':
    pitch=-.26*d;nod=-.53*d+.11*bob(6)*d;look=.65*s*d;swish=-.44*s*d;
    x=.21*d*p;vfx('float',.45,.91,.23,-.68,.43);break;
   case 'Venomcoil':
    if(tails[0]){tails[0].rotation.y+=.61*p*d;tails[0].rotation.x-=.29*b}
    if(tails[1])tails[1].rotation.y+=.55*bob(7)*d;
    look=.57*s*d;cant=.28*b;wave(.31,.86,.03,0,.99);break;
   case 'Scorpionyx':
    tail(.51*p*d,-.29*a+.83*beat(.52,.19));raise=.64*b;clap(.18*c,.53*k);
    nod=.22*c;vfx('float',.47,.95,.68,.08,.57);break;
   case 'Psionyx':
    nod=.37*d*sin(7*u);look=.75*d*cos(7*u);cant=.22*p*d;swish=.52*s*d;
    fx.gem(0,-.59*cos(7*u),.95+sin(7*u)*.4,-.89,.064*d,.12*d,.061*d,11*u);break;
   case 'Nebuloom':
    bow=.29*d;pitch=-.29*b+.09*c;reach=.53*b;swish=.54*p*d;nod=.35*c;
    vfx('float',.24,.92,.32,.38,.88);break;
   case 'Astralume':
    y=.36*jump(.15,.83);fan=.56*d;swish=.62*p*d;x=.41*d*bob(1);bank=-.39*d*bob(1);vfx('float',.22,.93,.52,.15);break;
   case 'Cindercub':
    arm(-1,.67*a+.89*c,.57*b,.51*a);arm(1,.61*b+.89*c,.57*a,.58*b);
    y=.2*jump(.47,.73);bank=.2*p*d;vfx('splash',.47,.91,.7,-.35);break;
   case 'Lavabastion':
    bow=.21*d;pitch=.17*b;nod=.25*b;swish=.42*s*d;vfx('float',.18,.98,height*.72,.17,.99);break;
   case 'Volcanox':
    nod=-.47*a+.35*b;look=.16*p*d;bow=.18*a+.19*c;vfx('float',.21,.91,.57,-.94,.65,palette.foam);break;
   case 'Cindergeist':
    yaw=whirl(.12,.82);pitch=.23*bob(2)*d;y=.32*d+.13*s*d;vfx('float',.13,.95,.26,0,1.14);break;
   case 'Mourveil':
    bank=.37*d*p;cant=-.31*s*d;yaw=whirl(.18,.83,-1);x=.36*bob(1)*d;y=.24*k;vfx('petal',.24,.97,height*.71,0,.93);break;
   case 'Smokewraith':
    x=-.45*a+.53*b-.19*c;y=.26*a+.17*c;bank=.34*a-.41*b;look=.35*b;
    vfx('dust',.18,.93,.06,.27,1.41,[0x505880,0xc4b1f4,0x88a6d4]);break;
   case 'Razorfinn':
    pitch=.27*b;nod=.29*b;wing(.52*d);swish=.63*p*d;y=.23*jump(.23,.57);
    vfx('splash',.24,.86,.026,.31,.77);break;
   case 'Coralith':
    clap(.66*b,.89*b);cant=.18*c;bow=.12*a;vfx('float',.26,.89,.59,-.39,.67);break;
   case 'Reefrazor':
    look=.87*bob(1)*d;yaw=.47*bob(1)*d;swish=-.61*bob(1)*d;wave(.26,.87,0,-.32,1.03);break;
   case 'Aquavelle':
    bank=-whirl(.18,.85);fan=.31*p*d;y=.63*jump(.09,.94);swish=.29*s*d;
    wave(.49,.96,0,0,1.16);vfx('splash',.49,.97,.05,0);break;
   case 'Pearlora':
    raise=.97*b;arm(0,0,.46*d,.31*d);swish=.46*p*d;nod=.16*c;
    fx.gem(0,0,height+.17*b,-.16,.1*d,.09*d,.12*d,t);vfx('float',.21,.89,height*.4,0,.85);break;
   case 'Tidalume':
    y=.28*jump(.11,.42)+.46*jump(.42,.84);pitch=.21*d*p;swish=.52*s*d;reach=.67*d;
    vfx('splash',.27,.91,0,.19,1.12);break;
   case 'Lavathan':
    raise=.85*b;nod=.39*b;tail(.73*p*d,-.31*k);yaw=.33*a-.26*c;
    vfx('float',.18,.93,.61,.1,1.2);break;
   case 'Krakenor':
    for(let i=0;i<arms.length;i++)arms[i].rotation.x+=.68*d*sin(i*PI/4-u*12.57);
    y=.24*k;bank=.13*p*d;wave(.17,.92,.008,0,1.25);break;
   case 'Oaklord':
    look=.28*bob(3)*d;bank=.114*p*d;raise=.78*d;arm(0,0,.28*b,.21*b);
    vfx('petal',.08,.99,height*.92,0,1.23);break;
   case 'Thundoraptor':
    pitch=-.31*d;swish=-.41*s*d;z=.24*a-.56*beat(.46,.16);reach=.58*b;nod=.36*c;
    vfx('splash',.37,.85,.039,.31,.82);break;
   case 'Knockturn':{
    // Slip to the outside, jab, cross, hook, return to guard.
    const jab=beat(.26,.105),cross=beat(.48,.103),hook=beat(.73,.16);
    yaw=-.43*jab+.52*cross-.74*hook;look=-yaw*.81;
    bow=.1*d+.2*beat(.59);bank=.22*beat(.59)-.15*hook;
    arm(-1,.16*d+1.04*jab+.74*hook,.08*d-.12*jab,.38*hook);
    arm(1,.16*d+1.13*cross,.09*d-.13*cross,.14*jab);
    for(const joint of rig.elbow){
     const left=joint.position.x<0;
     joint.rotation.x-=left?1.69*jab+1.19*hook:1.77*cross;
     if(left)joint.rotation.y-=.62*hook
    }
    z=-.15*(jab+cross);vfx('splash',.7,.95,.94,-.71,.43);break
   }
   case 'Rimebell':
    bank=.17*d*s;tail(0,.49*bob(3)*d);raise=.63*d;y=.24*b;
    for(let j=0;j<3;j++)wave(.17+.22*j,.45+.22*j,.164,0,.94+.19*j);
    vfx('petal',.32,.98,height*.74,0,1.1);break;
   case 'Frillure':
    arm(0,.16*d,.24*d,1.05*b);cant=.26*p*d;look=.49*b-.42*c;yaw=.21*s*d;
    vfx('petal',.23,.93,height*.82,0,1.26);break;
   case 'Wreckhelm':{
    // The chain and anchor are one weighted assembly. A short counterturn
    // of the helmet offsets its arc while the shoulder reels it home.
    const swing=-.83*a+1.38*b-.42*c+.14*d*bob(4);
    arm(1,swing,.64*b,.36*b+.19*c);arm(-1,.42*a,.11*d,.41*b);
    yaw=.37*b-.24*a;bank=.132*swing;look=-.8*yaw;bow=.18*c;
    vfx('splash',.48,.89,.14,-.52,.6);break
   }
   case 'Hypnook':
    look=.49*d*bob(2);cant=.68*bob(1)*d;swish=.63*bob(3)*d;
    wave(.13,.62,.76,-.67,.74,colors[1],false);wave(.55,.96,.76,-.67,.59,colors[0],false);break;
   case 'Sicklecap':
    arm(-1,.25*d+.97*a,.73*b,.29*c);arm(1,.25*d+.97*b,.73*a,.27*c);
    pitch=-.19*c;nod=.32*b;vfx('splash',.32,.77,.48,-.43,.79);break;
   case 'Phantarc':
    y=.48*a-.29*b+.11*c;pitch=.32*a-.64*b+.19*c;fan=.51*a-.37*b+.21*c;swish=.34*p*d;
    wave(.42,.94,.06,-.23,1.12);vfx('splash',.38,.89,.09,-.23);break;
   case 'Spartant':
    for(let i=0;i<arms.length;i++){
     const o=arms[i],sg=Math.sign(o.position.x);
     o.rotation.x+=(i%2?.89:.53)*b;o.rotation.z+=sg*(i%2?.12:.76)*a;o.rotation.y+=sg*(i%2?.51:.29)*c
    }
    nod=.12*a-.29*b;bow=.23*b;wave(.39,.73,.59,-.63,.67,colors[0],false);break;
   case 'Ginkata':
    arm(-1,1.13*a,.58*b,.71*a);arm(1,1.11*b,.72*c,.64*b);
    yaw=.55*a-.63*b;look=-.76*yaw;swish=.6*p*d;vfx('petal',.36,.97,.98,-.24,.94);break;
   case 'Wickid':{
    if(fresh){orbitX=target?.x??(side*1.08);orbitZ=target?.z??0}
    const radius=max(.1,hypot(orbitX,orbitZ)),r=min(1,2.32/radius);
    const q=whirl(.06,.94),dx=orbitX*r,dz=orbitZ*r;
    x=dx-dx*cos(q)-dz*sin(q);z=dz-dz*cos(q)+dx*sin(q);
    yaw=q+side*.55*d;bank=.25*d;y=.64*d+.09*s*d;tail(.33*s*d,.37*d);
    for(let i=0;i<12;i++){
     const f=ease(.06,.94,max(0,u-i*.015))*TAU,scale=.053*(1-i/14)*d;
     fx.gem(i,dx-dx*cos(f)-dz*sin(f),.33+y-.024*i,dz-dz*cos(f)+dx*sin(f),scale,scale*1.73,scale,t+i)
    }
    break
   }
   case 'Tundrum':
    for(let i=0;i<5;i++){
     const start=.17+i*.151,j=beat(start,.081);
     arm(i%2?-1:1,.52*d-.81*j,.48*j,.13*j);
     nod-=.16*j;bow+=.13*j;wave(start,start+.173,.46,-.52,i===4?.86:.48,colors[i%3],false)
    }
    vfx('splash',.74,.99,.42,-.52,.78);break;
   case 'Maplance':
    yaw=whirl(.1,.91);bank=.48*p*d;fan=flap(6);y=.21*b;
    vfx('petal',.11,.97,.96,0,1.28);break;
   case 'Galemur':
    bow=.27*a+.18*c;y=.62*jump(.21,.7);swish=.92*d*p;tail(0,.54*a-.71*b);
    bank=.37*bob(1)*d;raise=.72*b;vfx('dust',.67,.95,.023,.19,.89);break;
   case 'Solotl':
    nod=.46*b;bow=.12*a;swish=.44*p*d;cant=.15*c;wave(.21,.9,.06,0,.96);vfx('float',.15,.92,.44,0,.86);break;
   case 'Brontide':
    x=.31*d*bob(1);bank=.48*d*p;y=.37*jump(.11,.42)+.29*jump(.48,.81);fan=flap(3);
    vfx('splash',.09,.97,.07,.24,1.09);wave(.38,.83,.03,0,.94);break;
   case 'Spirlock':
    for(const o of tails)o.rotation.z+=whirl(.18,.73);
    nod=-.21*a+.38*c;look=.42*b;wave(.43,.89,.68,-.55,.74,colors[1],false);vfx('float',.46,.95,.32,0,.91);break;
   case 'Skirmusk':
    yaw=1.97*b;look=-.54*b;tail(.62*s*d,-.94*d);raise=.61*c;vfx('float',.37,.96,.54,.18,.89);break;
   case 'Aureign':
    bow=.14*a;reach=.52*b;wing(.61*b+.21*c,.44*b);look=.75*bob(1)*d;
    nod=.22*b;swish=.52*p*d;vfx('petal',.33,.94,height*.86,.27,1.15);break;
   case 'Orcaldera':
    wing(.33*p*d);pitch=-.52*a+.71*b-.14*c;tail(0,-.38*a+.49*b);
    y=-.25*a+.53*jump(.31,.74)-.18*c;z=-.29*d;
    wave(.08,.61,.06,0,1.14);wave(.58,.99,.045,0,1.23);vfx('splash',.32,.94,.05,-.17,1.39,palette.foam);break;
   case 'Pangavolt':
    bow=.23*a;wave(.71,.98,.016,0,.83);vfx('splash',.65,.98,.024,.21,.94);break
   }
  }
  if(name==='Pangavolt'){
   const trick=action==='trick';
   if(trick||still||action!=='idle'&&action!=='run')rolling=false;
   else if(!rolling&&v>.78){rolling=true;rollAge=0}
   if(rolling)rollAge+=min(.09,dt);
   const amount=trick?u:rolling?clamp(rollAge/.73):0;
   if(amount>0){
    const tuck=hold(0,.18,.82,1,amount);
    pitch-=TAU*(trick?2:1)*ease(.12,.87,amount);
    nod-=.93*tuck;raise=.78*tuck;fold+=1.02*tuck;arm(0,0,.52*tuck,-.34*tuck);
    tail(.68*tuck,-.45*tuck);for(const o of tails)o.rotation.z+=1.17*tuck;
    y+=.106*tuck;
    if(rolling&&amount===1)rolling=false
   }
  }
  if(head){head.rotation.x+=nod;head.rotation.y+=look;head.rotation.z+=cant}
  else{pitch+=.33*nod;yaw+=look*.55;bank+=cant*.42}
  if(body)body.rotation.x-=.084*bow;
  for(const o of legs){
   const front=o.position.z<(name==='Tideclaw'?.03:-.05),offer=(o.position.x*side>0&&front&&name!=='Emberfang');
   o.rotation.x+=(front?1:-1)*(1.32*bow+1.14*fold)+(offer?reach:0);
   o.rotation.z+=Math.sign(o.position.x)*(.27*bow+.11*fold);
  }
  arm(0,raise,.21*raise,.19*raise);wing(fan-.47*snooze,.34*snooze);
  tail(swish,.18*fold);
  frame.position.set(x,0,z);
  frame.rotation.set(pitch,yaw,bank,'YXZ');
  // Keep a tumble centred on the torso instead of swinging around the feet.
  if((name==='Pangavolt'&&(rolling||action==='trick'))||
     ((name==='Stormvex'||name==='Aquavelle')&&action==='trick')){
   center.set(0,box.low+height*.5,0).applyQuaternion(frame.quaternion);
   frame.position.x-=center.x;frame.position.z-=center.z
  }
  const minY=bounds(false);
  // Ground the lowest joint after rotation, including a fully folded shell.
  // Wings may clear the path, but a resting flyer settles just above the ground.
  const air=fly?max(0,hover+.063*sin(clock*3.27)+.038*run)*(1-.88*snooze):0;
  offset.x=x;offset.z=z;offset.lift=max(0,air+y);
  frame.position.y=offset.lift-minY;
  fx.commit()
 }
 function dispose(){
  if(disposed)return;
  disposed=true;fx.dispose();root.remove(frame);
  for(const o of original)root.add(o);
  for(const {o,p,r,s} of initial){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s)}
  memory.delete(root)
 }
 const api={update,dispose,height,offset};
 memory.set(root,api);return api
}
window.GenPartnerMotion={install,describe,height:root=>memory.get(root)?.height};
})(window.THREE);

;
// Festival bunting, fountain and garden springs in Genesis City.
// World space is shared between the camera tours and normal exploration.
(function(W){
'use strict';
W.GenBreeze=function(ctx){
 const {T,stage,state:s,hero,plaza,camera}=ctx;
 const {sin,cos,PI,min,max,abs,sqrt}=Math,TAU=2*PI;
 const clamp=x=>max(0,min(1,x)),fract=x=>x-Math.floor(x);
 function ease(t){t=clamp(t);return t*t*(3-2*t)}
 const shots=[
  {id:'fountain',name:'Crystal fountain',station:'Genesis Plaza',duration:6.6},
  {id:'falls',name:'Lily Falls',station:'Lily Pond',duration:7.6}
 ];
 const mint=0x8ff9ed,white=0xeeffff,ice=0xbffffc,blue=0x47c8ea,sea=0x21bfc9,glow=0xffdf7c;
 const fountain=plaza.trees.find(o=>o.x===22&&o.z===15.5),groves=plaza.trees.filter(o=>o.dx>.61&&o.dx<1.35&&o.h>2.62&&o.h/o.dx>3.8&&o.h/o.dx<4.1);
 // Heights of the original crowns vary. A small shear rooted at ground
 // level makes every crown swing with the same gust, keeping its trunk planted.
 for(const o of groves){o.obj.matrixAutoUpdate=false}
 function wind(x,z,t){const f=1.8*t-.58*x-.21*z;return .37+.55*sin(f)+.19*sin(2.32*f+z*.1)+.11*sin(5.2*t-.58*x)}
 const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const lambert=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const tint=new T.Color();
 let seed=195;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const group=()=>{let o=new T.Group();stage.add(o);return o};
 const pond=group(),spring=group();
 fountain.obj.add(spring);
 const shapeBall=new T.IcosahedronGeometry(1,0),rock=new T.DodecahedronGeometry(1,0);
 function stones(parent,draw){
  const p=[],n=[],c=[],matrix=new T.Matrix4(),v=new T.Vector3(),norm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler();
  function add(color,x,y,z,w,h,d,rx=0,ry=0,rz=0,geometry=shapeBall){
   const g=geometry.attributes;
   matrix.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(w,h,d));
   norm.getNormalMatrix(matrix);tint.setHex(color);
   for(let i=0;i<g.position.count;i++){
    v.fromBufferAttribute(g.position,i).applyMatrix4(matrix);p.push(v.x,v.y,v.z);
    v.fromBufferAttribute(g.normal,i).applyNormalMatrix(norm);n.push(v.x,v.y,v.z);
    c.push(tint.r,tint.g,tint.b)
   }
  }
  draw(add);
  const geo=new T.BufferGeometry();
  for(const [a,b] of [['position',p],['normal',n],['color',c]])geo.setAttribute(a,new T.Float32BufferAttribute(b,3));
  const m=new T.Mesh(geo,lambert);parent.add(m);return m
 }
 // Effects share vertex buffers. Initialisation builds the colours and a
 // fixed triangle count. Each following frame changes only the positions.
 function paint(parent,draw){
  const geo=new T.BufferGeometry();let P=[],C=[],i=0,first=true;
  function tri(color,ax,ay,az,bx,by,bz,cx,cy,cz){
    P[i++]=ax;P[i++]=ay;P[i++]=az;P[i++]=bx;P[i++]=by;P[i++]=bz;P[i++]=cx;P[i++]=cy;P[i++]=cz;
    if(first){tint.setHex(color);for(let j=0;j<3;j++)C.push(tint.r,tint.g,tint.b)}
  }
  function dot(c,x,y,z,r,h=r,d=r,tilt=0){
    const dy=cos(tilt)*h,dx=sin(tilt)*h;
    tri(c,x-r,y,z,x+dx,y+dy,z,x,y,z+d);tri(c,x+r,y,z,x+dx,y+dy,z,x,y,z+d);
    tri(c,x-r,y,z,x-dx,y-dy,z,x,y,z+d);tri(c,x+r,y,z,x-dx,y-dy,z,x,y,z+d);
    tri(c,x-r,y,z,x+dx,y+dy,z,x,y,z-d);tri(c,x+r,y,z,x+dx,y+dy,z,x,y,z-d);
    tri(c,x-r,y,z,x-dx,y-dy,z,x,y,z-d);tri(c,x+r,y,z,x-dx,y-dy,z,x,y,z-d)
  }
  function ring(c,x,y,z,w,d,r,n=16,start=0,arc=TAU){
    let a=start;
    for(let j=0;j<n;j++){
     const b=start+arc*(j+1)/n,k=cos(a),l=sin(a),m=cos(b),o=sin(b);
     tri(c,x+w*k,y,z+d*l,x+w*m,y,z+d*o,x+(w+r)*k,y,z+(d+r)*l);
     tri(c,x+(w+r)*k,y,z+(d+r)*l,x+w*m,y,z+d*o,x+(w+r)*m,y,z+(d+r)*o);
     a=b
    }
  }
  draw(tri,dot,ring,0);first=false;P=new Float32Array(P);
  const attr=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(C,3));C=null;
  geo.computeBoundingSphere();geo.boundingSphere.radius+=2;
  const mesh=new T.Mesh(geo,flat);parent.add(mesh);
  return t=>{i=0;draw(tri,dot,ring,t);attr.needsUpdate=true}
 }
 // Garden beds. The camellias open from tight buds, folding the outer
 // petals back from the centre on an offset rhythm as a gust passes.
 function bed(parent,centres){
  const stems=[];
  for(const [x,y,z,count] of centres)for(let i=0;i<count;i++){
   const angle=2.4*i,r=.16*sqrt(i+.4);
   stems.push([x+r*cos(angle),y,z+r*sin(angle)*.69,.25+.21*rand(),rand()*6.28,[0xff6478,0xffbc43,0xff9dbe,0xfffaf2][i%4]])
  }
  stones(parent,add=>{
   for(const [x,y,z,h,a] of stems){
    for(let m=-1;m<=1;m+=2)add(m>0?0x41ae69:0x75cb63,x+m*.064,y+.102,z,.082,.162,.081,.28*cos(a),a,m*.67)
   }
  });
  return paint(parent,(tri,dot,ring,t)=>{
   for(const [x,y,z,h,q,color] of stems){
    const sway=wind(x,z,t)*h*.24;
    const a=x+sway,b=y+h,d=z+.25*sway;
    tri(0x327e5e,x-.018,y,z,x+.018,y,z,a,b,d);
    const open=.17+.83*ease(.51+.63*sin(t*1.36+q));
    for(let j=0;j<5;j++){
      const f=q+TAU*j/5,r=.112*open,w=.055*(.35+.65*open);
      const px=a+r*cos(f),py=b+.129-.101*open-.06*open*sin(f),pz=d+r*sin(f);
      const cx=(px+a)*.5,cy=(py+b)*.5+.021,cz=(pz+d)*.5;
      const dx=w*sin(f),dz=w*cos(f);
      tri(color,a,b,d,cx+dx,cy,cz-dz,cx-dx,cy,cz+dz);
      tri(color,px,py,pz,cx+dx,cy,cz-dz,cx-dx,cy,cz+dz)
    }
    dot(0xffdd5e,a,b+.035,d+.012,.043,.048,.041)
   }
  })
 }
 const petals=bed(spring,[[20.42,.025,15.46,6],[23.58,.025,15.46,6]]);
 const crystal=new T.Mesh(new T.OctahedronGeometry(.64),new T.MeshLambertMaterial({color:0x19e4ef,emissive:0x077a93,flatShading:true}));
 crystal.scale.set(.582,1.201,.426);spring.add(crystal);
 const spray=paint(spring,(tri,dot,ring,t)=>{
  const y0=1.223,base=.528;
  for(let j=0;j<8;j++){
   const f=TAU*j/8,a=sin(f),b=cos(f),h=.29+.106*sin(t*3.22+f*2)+.044*cos(t*4.1+j);
   // Parabolic jets leave the upper rim and strike inside the lower bowl.
   const radius=u=>.59+.508*u;
   const level=u=>y0+4*h*u*(1-u)-(y0-base)*u*u;
   let prev=.0;
   for(let k=1;k<=10;k++){
    const u=k*.1,r=radius(prev),r1=radius(u),y=level(prev),v=level(u);
    const x=22+r*a,z=15.5+r*b*.732,X=22+r1*a,Z=15.5+r1*b*.732;
    const w=.041-.021*u+.005*cos(t*8-k),dx=w*b,dz=w*a;
    tri(j%2?blue:0x53ddd8,x-dx,y,z+dz,X-dx,v,Z+dz,X+dx,v,Z-dz);
    tri(ice,x-dx,y,z+dz,x+dx,y,z-dz,X+dx,v,Z-dz);
    tri(blue,x-w*a,y+.021,z-w*b,X-w*a,v+.021,Z-w*b,X+w*a,v-.021,Z+w*b);
    tri(mint,x-w*a,y+.021,z-w*b,x+w*a,y-.021,z+w*b,X+w*a,v-.021,Z+w*b);
    prev=u
   }
   for(let m=0;m<3;m++){
    const u=fract(1.27*t+m/3+j*.249),r=radius(u);
    dot(white,22+r*a,level(u)+.016,15.5+r*b*.732,.025,.039,.02);
    const k=fract(2.26*t+m/3+j*.178),p=radius(1)+.113*k;
    dot(m===1?mint:white,22+p*a+b*k*.072,base+.58*k*(1-k),15.5+p*b*.732-a*k*.069,.024*(1-k),.039*(1-k))
   }
   const k=fract(1.7*t+j*.36);
   ring(white,22+1.099*a,base+.006,15.5+.801*b,.035+.15*k,.026+.111*k,.023*(1-k),10);
  }
  for(let j=0;j<16;j++){
   const a=j*2.4+t*.8,k=fract(.44*t+j*.413);
   dot(j%3?white:glow,22+(.3+.39*k)*sin(a),1.12+1.68*k,15.5+(.25+.27*k)*cos(a),.023*sin(k*PI),.045*sin(k*PI))
  }
 });
 const pennants=[];
 // The line anchors are retained from the city mesh. Cloth displacement
 // increases toward each loose tip. The leading edge stays pinned to the line.
 for(const [x,z,across,length,h,n,festival] of [[45,15,0,2.93,4.62,7,0],[37,27,0,2.93,4.62,7,0],[56,9,1,2.01,4.16,7,0],[22,14.32,1,7.05,3.95,13,1]]){
  const anchor=group(),sag=u=>h-(festival?.472:.245)*(1-(2*u/length)**2);
  if(festival){
   for(const k of [-1,1]){
    const pole=new T.Mesh(new T.CylinderGeometry(.038,.057,h,6),new T.MeshLambertMaterial({color:0x805039}));
    pole.position.set(x+k*length*.5,h*.5,z);anchor.add(pole);
    const cap=new T.Mesh(new T.OctahedronGeometry(.119),new T.MeshLambertMaterial({color:glow}));cap.position.set(pole.position.x,h+.06,z);anchor.add(cap)
   }
  }
  const cloth=paint(anchor,(tri,dot,ring,t)=>{
   for(let j=0;j<n;j++){
    const a=(j/n-.5)*length,b=((j+1)/n-.5)*length;
    const c=[0x1ba9a3,0xffc049,0xf06a4e,0xfff5ce][j%4];
    if(festival){
     tri(0x704437,x+a,sag(a),z,x+b,sag(b),z,x+a,sag(a)+.017,z);
     tri(0x704437,x+b,sag(b),z,x+a,sag(a)+.017,z,x+b,sag(b)+.017,z)
    }
    let X,Y,Z,U,V,Q;
    for(let k=0;k<=5;k++){
     const u=k/5,d=wind(x+j*.285,z,t),p=sin(t*6.2-j*.6-u*3.9);
     const w=(.115*d+.051*p)*u,shift=(.08+.131*d+.046*p)*u;
     const l=a+.04+(.5*(b-a)-.04)*u,r=b-.04-(.5*(b-a)-.04)*u;
     const dy=(festival?.463:.39)*u-.155*u*(d*.8+p*.25)**2;
     const ax=x+(across?l+w:shift),az=z+(across?shift:l+w),ay=sag(a)+(sag(b)-sag(a))*(l-a)/(b-a)-dy;
     const bx=x+(across?r+w:shift),bz=z+(across?shift:r+w),by=sag(a)+(sag(b)-sag(a))*(r-a)/(b-a)-dy;
     if(k){tri(c,X,Y,Z,U,V,Q,ax,ay,az);tri(c,ax,ay,az,bx,by,bz,U,V,Q)}
     X=ax;Y=ay;Z=az;U=bx;V=by;Q=bz
    }
   }
  });
  pennants.push({anchor,x,z,cloth})
 }


 // The pond spring flows out of a moss-covered basalt ledge on the north shore.
 stones(pond,add=>{
  const hues=[0x506680,0x587185,0x829790,0x779497,0x637690];
  const chunks=[
   [5.65,.24,10.12,1.94,1.92,.88],[4.4,.59,10.06,1.2,1.92,.93],[6.56,.58,9.89,1.23,2.29,.88],
   [3.61,.25,10.42,.92,1.52,.91],[7.54,.42,10.21,1.02,1.81,.8],
   [4.04,.15,11.02,.8,1.32,.82],[7.16,.09,10.98,.87,1.48,.87],
   [3.25,-.16,11.35,.77,.99,.77],[7.92,-.11,11.25,.79,.93,.77],
   [4.43,-.24,11.6,.67,.73,.61],[6.91,-.22,11.37,.57,.79,.82],
   [2.89,-.45,12,.76,.87,.67],[8.35,-.48,11.94,.79,.91,.89],
   [5.5,.45,10.15,1.61,1.61,.95]
  ];
  for(let j=0;j<chunks.length;j++){
   const [x,y,z,w,h,d]=chunks[j];
   add(hues[j%hues.length],x,y,z,w,h,d,0,j*.7,0,rock);
   if(j!==0&&j!==13){
    add(j%2?0x64ae53:0x46a95e,x,y+.821*h,z,w*.861,.22*h,d*.85,0,j*.7,0,rock);
    for(let k=0;k<4;k++){
     const a=j*.7+k*1.1;
     add(k%2?0x91cb45:0x2c8551,x+w*.55*cos(a),y+.81*h,z+d*.43+.105*sin(a),.21,.23,.23,.23,j,.22);
    }
   }
  }
  for(let j=0;j<18;j++){
   const k=j*2.4,a=j%2===0?3.1:8.08,b=12.3+.72*sin(k);
   add(j%3?0x53797d:0x81a9a0,a+.46*cos(k),-.42,b,.35*rand()+.17,.26*rand()+.09,.19+.11*rand(),0,k,0,rock)
  }
  for(let j=0;j<31;j++){
   const a=j%2?3.1:8.04,b=12.08+.6*sin(j*2.34),x=a+.48*cos(j*2.34);
   add(j%2?0x4ba465:0x9dcf51,x,-.072,b,.046,.51*rand()+.33,.046,.02,j,.35*sin(j));
   if(j%4===2)add(0xc87829,x,.28,b,.055,.15,.052,.06,j,.16)
  }
 });
 const wild=bed(pond,[[3.73,1.21,11.25,6],[4.28,2.34,10.32,8],[6.56,2.63,10.18,7],[7.96,.80,11.48,7],[4.36,.433,11.77,4],[7.04,.54,11.57,5]]);
 // Water splits into sheets as it clears the ledge. Highlights and droplets
 // follow the same quadratic fall, then spread into rings on the pond.
 const cascade=paint(pond,(tri,dot,ring,t)=>{
  const x0=5.54,base=-.409,h=2.55,end=11.95;
  for(let j=0;j<17;j++){
   const a=(j-8)/8,w=.59+.033*sin(4*t+a*6),x=x0+a*w;
   const side=abs(a)>.78;
   const crest=(side?2.01:2.15)+.044*sin(t*3.85+7*a)+.054*a;
   const drift=.101*sin(j*4.21);
   const z0=10.34+.06*cos(j*4.21);
   let px=x-.039,py=crest,pz=z0,pw=.05;
   const ink=[0x27a4c8,0x39c8d9,0x86edec,0x44d0de,0x69e0e1,0x47c4e4][j%6];
   for(let m=1;m<=10;m++){
    const u=m/10,dx=.021*sin(5*t+a*4-4*u);
    const X=x-.04+a*.225*u+dx,Y=crest-(crest-base)*u*u;
    const Z=z0+(end+drift-z0)*u+.017*sin(t*4+u*6),W=.06+.031*u;
    tri(ink,px-pw,py,pz,px+pw,py,pz,X-W,Y,Z);
    tri(ink,px+pw,py,pz,X-W,Y,Z,X+W,Y,Z);
    px=X;py=Y;pz=Z;pw=W
   }
   for(let j2=0;j2<2;j2++){
    const u=fract((t*(.97+.21*sin(j))+j*.135)+.5*j2),mark=.045+.059*u;
    const X=x-.04+a*.225*u,Y=crest-(crest-base)*u*u,Z=z0+(end+drift-z0)*u+.054;
    const dz=(end+drift-z0)*mark,dy=-2*(crest-base)*u*mark;
    const col=j%3?ice:white;
    tri(col,X-.024,Y+.036,Z,X+.024,Y+.036,Z,X,Y+dy+.036,Z+dz);
    tri(col,X-.024,Y+.036,Z,X+.024,Y+.036,Z,X,Y-dy+.036,Z-dz)
   }
   const r=fract(2*t+j*.244),k=fract(2.21*t+j*.615);
   dot(j%3===1?white:mint,x+a*.24,base+.05+.034*sin(t*5+j),end+drift,.175,.151,.18);
   dot(white,x+a*.224+.15*sin(j+1),base+.068+.162*sin(PI*r),end+drift+.087,.064,.066,.065);
   dot(white,x+a*.26+.115*k*sin(j*7),base+.87*k*(1-k),end+drift+.57*k,.033*(1-k),.084*(1-k))
  }
  for(let j=0;j<6;j++){
   const u=fract(j/6+t*.58);
   ring(j%3?ice:mint,x0-.03,base+.006,end-.114,.64+1.45*u,.31+1.65*u,.031*(1-u),24,.11+.12*cos(j+4*t),PI*.89)
  }
  for(let i=0;i<21;i++){
   const u=fract(.66*t+i*.62),v=i*2.4;
   dot(i%2?ice:white,5.53+1.055*cos(v)+u*.41,-.33+u*1.63,12.14+.58*sin(v),.029*sin(PI*u),.043*sin(PI*u))
  }
 });
 function floaters(parent,x,z,n,extent){
  return paint(parent,(tri,dot,ring,t)=>{
   for(let i=0;i<n;i++){
    const u=fract(.132*t+.618*i),a=2.4*i;
    const X=x+extent*(u-.5)+.245*sin(a+2*t);
    const Y=.21+3.11*(1-u)+.236*cos(a+1.7*t),Z=z+1.52*sin(a)+.52*cos(3*u+a);
    const r=.049*sin(PI*u);
    dot(i%4===0?white:i%3?0xff91ab:0xfdd983,X,Y,Z,r,.57*r,.72*r,a+t*4)
   }
  })
 }
 const pondPetals=floaters(pond,5.75,12.4,17,6.1);
 const plazaPetals=floaters(spring,22,15.8,15,6.6);
 const jetPos=new T.Vector3(22,1.12,15.5),fallsPos=new T.Vector3(5.54,.67,11.4),gemPos=new T.Vector3(22,2.24,15.5);
 function reset(){
   if(!['fountain','falls'].includes(s.action))return;
   hero.pose(false);for(const o of ctx.pair)o.pose(false);
   s.yaw=s.action==='falls'?-.11:.04;
   s.pitch=s.action==='falls'?.248:.215
 }
 function update(){
  const a=s.action,t=s.reduced?0:s.time;
  const plazaShot=a==='fountain',pondShot=a==='falls';
  const x=plazaShot?22:pondShot?5.6:s.camX,z=plazaShot?15.5:pondShot?12:s.camZ;
  const near=(i,j,d)=>(i-x)**2+(j-z)**2<d*d;
  pond.visible=a!=='ferry'&&near(6,12,24);spring.visible=a!=='ferry'&&near(22,15.5,24);
  if(spring.visible){
   crystal.position.set(22,2.242+.105*sin(t*2.35),15.5);
   crystal.rotation.y=t*1.07;crystal.rotation.z=.115*sin(t*1.55);
   spray(t);petals(t);plazaPetals(t)
  }
  if(pond.visible&&near(6,12,14)){cascade(t);wild(t);pondPetals(t)}
  for(const {anchor,x:i,z:j,cloth} of pennants){
   anchor.visible=a!=='ferry'&&near(i,j,22);
   if(anchor.visible)cloth(t)
  }
  if(a!=='ferry')for(const o of groves){
   if(!near(o.x,o.z,23))continue;
   const d=wind(o.x,o.z,t);
   o.obj.matrix.makeShear(0,0,d*.046,d*.013+.009*cos(2.3*t-o.x),0,0);
   o.obj.matrixWorldNeedsUpdate=true
  }
  if(plazaShot)s.beat=s.age<3.3?'Crystal fountain':'Festival breeze';
  if(pondShot)s.beat=s.age<3.75?'Lily Falls':'Ripples in the pond'
 }
 function view(){
  const u=s.reduced?.5:ease(s.age/s.duration);
  if(s.action==='falls'){
   const tall=clamp((1-camera.aspect)*1.8);
   ctx.frame(5.55+.27*u,.8-.2*u+tall*(.46-.26*u),12.04+.52*u-tall*(.65-.60*u),4.9+.45*u,5.04+1.38*u-tall*(.57+.57*u),s.yaw+(.41-.27*tall)*(u-.5)+.071*tall,s.pitch+.115*u+.13*tall)
  }else{
   ctx.frame(22,1.48+.09*u,15.5,4.54+.49*u,4.83+.43*u,s.yaw+.66*(u-.5),s.pitch+.17*(1-u))
  }
 }
 function pick(ray){
  if(fountain.obj.visible&&(ray.distanceToPoint(jetPos)<.96||ray.distanceToPoint(gemPos)<.53)&&hero.z>15.5&&Math.hypot(hero.x-22,hero.z-15.5)<9)return 'fountain';
  if(pond.visible&&ray.distanceToPoint(fallsPos)<1.32&&Math.hypot(hero.x-5.54,hero.z-11.4)<10)return 'falls'
 }
 return {shots,update,reset,view,pick}
};
})(window);

;
// Genesis coast and Lily Pond. The shoreline and wildlife share the scene clock.
(function(W){
'use strict';
const {PI,cos,sin,abs,max,min,atan2}=Math,TAU=2*PI;
const clamp=v=>min(1,max(v,0)),smooth=v=>clamp(v)**2*(3-2*clamp(v)),fract=v=>v-Math.floor(v);
W.GenWildlife=function(ctx){
 const {T,stage,state:s,hero,frame,plaza}=ctx;
 const seaLevel=-.46, ink=0x193653,white=0xfff9ea,teal=0x207491;
 const geo={ball:new T.SphereGeometry(1,10,7),gem:new T.OctahedronGeometry(1),ring:new T.TorusGeometry(1,.027,4,36)};
 const mats=new Map();
 function mat(color,basic=false){
  const id=color+(basic?0x1000000:0);
  if(!mats.has(id))mats.set(id,basic?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshLambertMaterial({color,side:T.DoubleSide,flatShading:true}));
  return mats.get(id)
 }
 function g(parent,x=0,y=0,z=0){const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
 function solid(parent,color,x,y,z,w,h,d,geometry=geo.ball,basic=false){
  const o=new T.Mesh(geometry,mat(color,basic));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function fan(parent,color,points){
  const a=[];for(let j=2;j<points.length;j++)a.push(...points[0],...points[j-1],...points[j]);
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(a,3));mesh.computeVertexNormals();
  return solid(parent,color,0,0,0,1,1,1,mesh)
 }
 function bloom(root){
  const position=root.position.clone();root.position.set(0,0,0);
  const o=plaza.batch(root);root.clear();root.add(o);root.position.copy(position)
 }
 // Wings have separate roots and wrists so the tips trail the downstroke.
 function gull(){
  const root=g(stage),body=g(root);
  solid(body,white,0,0,0,.28,.102,.108);solid(body,white,.213,.066,0,.108,.115,.098);
  solid(body,0xffb326,.344,.05,0,.118,.038,.045,geo.gem);
  fan(body,white,[[-.15,.026,-.041],[-.47,.083,-.105],[-.46,.08,.105],[-.15,.026,.041]]);
  const wings=[];
  for(const i of [-1,1]){
   solid(body,ink,.26,.102,.08*i,.02,.019,.016);
   const wing=g(root,0,.046,.055*i),tip=g(wing,.062,.068,.393*i);
   fan(wing,white,[[.097,0,0],[.154,.07,.39*i],[-.12,.063,.41*i],[-.2,-.005,.11*i],[-.13,0,0]]);
   fan(tip,0xcedde9,[[.097,0,-.009*i],[-.056,.018,.386*i],[-.223,-.014,.27*i],[-.183,0,0]]);
   fan(tip,ink,[[-.022,.013,.302*i],[-.21,.02,.526*i],[-.223,-.014,.27*i]]);
   wings.push({i,wing,tip})
  }
  bloom(body);
  return {root,fly(t,weight){
   for(const {i,wing,tip} of wings){
    wing.rotation.x=-i*(.088+.53*weight*sin(7.65*t));
    tip.rotation.x=-i*(-.17+.45*weight*sin(7.65*t-.86))
   }
  }}
 }
 const gulls=Array.from({length:4},gull);
 function butterfly(color,i){
  const root=g(stage),wings=[];
  solid(root,ink,0,0,0,.018,.017,.092);
  for(const d of [-1,1]){
   const wing=g(root);wings.push({wing,d});
   for(const [x,z,r] of [[.083,-.047,.101],[.067,.06,.062]]){
    solid(wing,ink,x*d,0,z,r,.014,r*.86);
    solid(wing,color,x*d,.001,z,r*.84,.018,r*.70);
    solid(wing,0xfff3be,(x+.043)*d,.013,z-.02,.017,.008,.015);
   }
   bloom(wing)
  }
  root.scale.setScalar(1.03+.13*i);
  return {root,fly(t){for(const {wing,d} of wings)wing.rotation.z=d*(.51+sin(t*19+i)*.72)}}
 }
 const wings=[0xffb431,0x46daf5,0xff7667,0xffb431,0x42d2fd,0xff7e34].map(butterfly);
 // A continuous tapered back with a light ventral strip, a hinged tail and paired flukes.
 function swimmer(porpoise,shade,size){
  const root=g(stage),back=g(root),tail=g(root,-.35,0,0),fin=porpoise?0x164f71:shade;
  const loops=porpoise?[[-.41,0,.143,.116],[-.18,.012,.219,.192],[.12,.018,.246,.206],[.37,.027,.213,.178],[.51,.017,.157,.149],[.581,-.015,.077,.093],[.789,-.032,.042,.052],[.838,-.031,.012,.023]]:
    [[-.42,0,.07,.05],[-.18,.014,.18,.129],[.15,.01,.213,.157],[.36,.01,.124,.112],[.453,.006,.028,.045]];
  function loft(base,points,light){
   for(let j=0;j<points.length-1;j++){
    const o=([x,y,h,w],i)=>[x,y+sin(TAU*i/12)*h,cos(TAU*i/12)*w];
    for(let i=0;i<12;i++)fan(base,i>=7&&i<=10?light:i>=5&&i<=6||i===11?(porpoise?0x54b6cb:0xffcca2):shade,
      [o(points[j],i),o(points[j+1],i),o(points[j+1],i+1),o(points[j],i+1)])
   }
  }
  loft(back,loops,0xfff5d7);
  loft(tail,[[-.555,.05,.038,.06],[-.421,.016,.067,.063],[-.18,0,.118,.103],[0,0,.157,.134]],0xe6ede2);
  fan(back,fin,[[.088,.214,0],[-.097,.39,0],[-.22,.43,0],[-.15,.30,0],[-.196,.192,0]]);
  for(const i of [-1,1]){
   const x=porpoise?.397:.305;
   solid(back,ink,x,.068,(porpoise?.163:.12)*i,.038,.038,.037);
   solid(back,white,x+.011,.081,(porpoise?.192:.146)*i,.012,.011,.012);
   fan(back,fin,[[.25,-.03,.154*i],[.022,-.182,.431*i],[-.114,-.21,.474*i],[.018,-.051,.143*i]]);
   if(porpoise)fan(tail,fin,[[-.43,.044,0],[-.51,.077,.185*i],[-.71,.072,.335*i],[-.657,.028,.123*i],[-.557,.04,0]]);
   else{
    fan(tail,fin,[[-.42,0,0],[-.68,.236*i,0],[-.65,.075*i,.013],[-.598,0,0]]);
    solid(back,white,-.047,.027,.128*i,.105,.16,.032)
   }
  }
  bloom(back);bloom(tail);root.scale.setScalar(size);
  return {root,tail,porpoise,size}
 }
 const dolphins=[swimmer(true,0x2381a4,1.15),swimmer(true,0x345f92,.82)];
 const carp=[swimmer(false,0xf7771e,.74),swimmer(false,0xeb382f,.57),swimmer(false,0xf6b219,.49)];
 // Waves are shallow ribbons that rise, curl and disappear into the sand.
 const wake=g(stage);
 const crests=Array.from({length:9},(_,i)=>{
  const geo=new T.BufferGeometry(),steps=24;
  const a=new T.Float32BufferAttribute(new Float32Array(3*(steps+1)*4),3),colors=[],idx=[];
  for(let j=0;j<=steps;j++){
   for(const hex of [0x38c5d6,0xcffbf0,0x8be8e6,0x94e5dd])colors.push(...new T.Color(hex).toArray());
   if(j!==steps)for(let p=4*j;p<4*j+3;p++)idx.push(p,p+1,p+4,p+4,p+1,p+5)
  }
  geo.setAttribute('position',a);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);
  const obj=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  obj.frustumCulled=false;wake.add(obj);return {obj,a,i,steps}
 });
 const sparkG=new T.OctahedronGeometry(1),spark=new T.InstancedMesh(sparkG,mat(0xdefff7,true),185);
 spark.frustumCulled=false;stage.add(spark);
 const dummy=new T.Object3D();
 function glint(x,y,z,w,h,d){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();spark.setMatrixAt(spark.count++,dummy.matrix)
 }
 const circles=Array.from({length:8},()=>{const r=solid(stage,0xb4fcff,0,0,0,1,1,1,geo.ring,true);r.rotation.x=-PI*.5;return r});
 let used=0;
 function burst(x,z,p,factor){
  if(p<=0||p>=1||used>=circles.length)return;
  const ring=circles[used++],radius=(.14+1.03*p)*factor;
  ring.visible=true;ring.position.set(x,-.43,z);ring.scale.set(radius,radius,min(1,(1-p)*2)*factor);
  for(let i=0;i<10;i++){
   const m=i*2.4,q=clamp(p*1.65),h=4*q*(1-q)*factor,radius=(.14+.39*q)*factor;
   if(h>0)glint(x+radius*cos(m),seaLevel+h*(.26+.19*cos(m*5)),z+radius*sin(m),h*.03,h*.089,h*.03)
  }
 }
 function breach(animal,phase,x,y,z,distance,height,sign,clock){
  const {root,tail,size,porpoise}=animal;
  const p=clamp(phase),air=4*p*(1-p),rise=atan2(4*height*(1-2*p),distance);
  root.visible=phase>-.11&&phase<1.11;
  if(root.visible){
   root.position.set(x+sign*distance*(phase-.5),y+height*4*phase*(1-phase),z);
   root.rotation.order='YXZ';root.rotation.set(.065*sin(clock*5),sign<0?PI:0,rise);
   if(porpoise)tail.rotation.z=.25*air+.15*sin(9*clock);
   else tail.rotation.y=.52*sin(13*clock)
  }
  burst(x-sign*distance*.405,z,(phase-.095)*1.9,size);
  burst(x+sign*distance*.405,z,(phase-.9)*1.51,size)
 }
 function update(dt){
  const ferry=s.action==='ferry',coast=s.action==='coast',pond=s.action==='falls',square=s.action==='fountain';
  const sea=coast||s.action==='swim'||s.action==='idle'&&hero.z>25;
  const lake=pond||s.action==='idle'&&hero.x<12&&hero.z<21;
  const t=s.reduced?1.24:s.time,age=s.reduced?1.24:s.age;
  if(coast){
   s.beat=age<1.1?'Gulls over South Beach':age<4.39?'Dolphins in the shallows':'Riding the swell';
  }
  used=0;for(const r of circles)r.visible=false;
  spark.count=0;
  wake.visible=sea||ferry;
  const channel=ferry?96+smooth((age-5)/8.5)*19.5:30.9;
  if(wake.visible){
   for(const {i,a,steps} of crests){
    const q=fract(.315*t+i*.324),x0=channel+((i%3)-1)*4.91;
    const z0=ferry?87-((i/3)|0)*4.7-q*3:37.8-((i/3)|0)*1.66-1.48*q;
    const amp=sin(PI*q)**1.4;
    for(let j=0;j<=steps;j++){
     const k=j/steps,br=sin(k*PI)**.65*amp,x=x0+6.5*(k-.5);
     const z=z0+.121*sin(2.38*x+t)+.14*cos(1.11*x+.94*t)+.6*(k-.5)**2;
     const lift=br*(.104+.028*sin(t*2.88+j*.72+i));
     a.setXYZ(4*j,x,-.463,z+1.6*lift);a.setXYZ(4*j+1,x,-.462+.85*lift,z);
     a.setXYZ(4*j+2,x,-.462+lift,z-.38*lift);a.setXYZ(4*j+3,x,-.465,z-1.65*lift)
    }
    a.needsUpdate=true
   }
   for(let j=0;j<67;j++){
    const x=channel+9.6*cos(19*j+2),z=(ferry?81:35)+sin(j*6.58)*5.25;
    const k=max(0,sin(2.32*t+j*8.54))**4;
    if(k>.04)glint(x+.19*cos(t*2.12+j),-.443,z,k*(.08+.22*fract(2.91*j)),k*.024,k*.026)
   }
  }
  for(const [i,{root,fly}] of wings.entries()){
   const near=i<3;
   root.visible=near?lake:!ferry&&!coast&&!pond&&s.action!=='swim';
   if(!root.visible)continue;
   const m=t*(1.33+.102*i)+i*1.68;
   root.position.set((near?[3.95,7.51,6.52][i]:[20.39,23.58,22.12][i-3])+.58*cos(m),
     (near?.43:.81)+.27*sin(1.58*m)+.21*cos(m*1.83+i)+(i===5?.94:0),
     (near?12.28:15.76)+.52*sin(m));
   root.rotation.y=-m+PI;root.rotation.z=.22*cos(m);fly(t*.97+i)
  }
  for(const [i,{root,fly}] of gulls.entries()){
   root.visible=sea||ferry;
   if(!root.visible)continue;
   const q=coast?age:ferry?age:t, k=fract(q*.115+i*.244+.19);
   const x=channel+((i%2?-1:1)*(k-.5))*14.5,z=(ferry?76.3:33.2)-i*.48+.36*cos(5*k+i);
   root.position.set(x, (ferry?2.8:1.62)+.34*sin(5.8*k+i)+.32*(i%3)-.89*sin(PI*k)**2,z);
   root.rotation.y=(i%2?PI:0)+.18*sin(5*k+i);root.rotation.x=.24*cos(3.75*k+i);
   root.rotation.z=.085*sin(8*k);fly(q+.73*i,s.reduced?0:.16+.84*max(0,cos(4.6*k+i*2)))
  }
  for(const [i,obj] of carp.entries()){
   const q=pond?age:t;
   if(!lake||s.reduced){obj.root.visible=false;continue}
   const phase=((q+8.2-i*2.02-.48)%8.2)/1.03;
   breach(obj,phase,5.58+i*.35,-.644,13.08+.51*i,1.83,.75-.086*i,i%2?-1:1,q)
  }
  for(const [i,obj] of dolphins.entries()){
   if(!(ferry||coast||sea)||s.reduced){obj.root.visible=false;continue}
   const q=ferry?age-7.21:coast?age-.29:(t%8),phase=(q-.5-1.1*i)/2.15;
   const center=ferry?102.77+3.92*i:29.67+1.68*i;
   if(coast&&age>=4.39)
    breach(obj,(age-4.55-.83*i)/1.85,31.4+i*1.3,-.86,35.25+.55*i,4.8,1.52-.3*i,1,age);
   else breach(obj,phase,center,-.88,(ferry?81.85:35.56)+i*.63,5.16,1.84-.31*i,1,q);
  }
  spark.visible=spark.count>0;if(spark.visible)spark.instanceMatrix.needsUpdate=true
 }
 return {
  shots:[{id:'coast',station:'South Beach',name:'Coastal wildlife',duration:7.48}],
  reset(){
    if(s.action!=='coast')return;
    s.yaw=-.34;s.pitch=.45;
    hero.pose(false);for(const o of ctx.pair)o.pose(false)
  },update,
  view(){
   const k=s.reduced?.48:s.age/7.48;
   frame(29.08+3.83*k,.39,35.27,4.48,7.6,s.yaw+.37*k,s.pitch+.032*sin(k*PI))
  },
  pick(ray){
   const hit=ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),.46),new T.Vector3());
   return hit&&hit.x>24&&hit.x<38&&hit.z>33&&hit.z<40?'coast':null
  }
 }
};
})(window);
;
// Field animation controller. Chart entities retain ownership of their tiles,
// movement, interaction reach, checkpoints and battle state.
(function(W){
'use strict';
const T=W.THREE,{sin,cos,PI,exp,min,max,hypot,atan2,abs}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x)),ease=(a,b,x)=>{const f=clamp((x-a)/(b-a));return f*f*(3-2*f)};
const beat=(a,b,c,d,x)=>ease(a,b,x)*(1-ease(c,d,x)),delta=(a,b)=>atan2(sin(b-a),cos(b-a));
const moves=Object.freeze({
 idle:['Explore',0],walk:['Walk and turn',4.35],run:['Sprint and stop',3.65],look:['Look around',3.2],wave:['Wave',2],
 inspect:['Check scanner',2.6],scan:['Scan relay',2],collect:['Pick up',1.8],switch:['Activate switch',1.65],interact:['Use terminal',1.2],
 talk:['Conversation',2.4],guide:['Meet Tideclaw',3.2],pet:['Bond',2.55],call:['Call partner',1.9],trick:['Partner signature',3.4],
 alert:['Notice danger',2.15],brace:['Brace',1.85],sniff:['Investigate',2.8],swim:['Swimming',4.5],heal:['Heal partner',2.7],
 tired:['Low health',3.8],sleep:['Rest',5.2],win:['Celebrate',2.35],loss:['Defeat',2.5]
});
const heroAction={call:'wave',guide:'talk',trick:'idle',alert:'brace',sleep:'idle',tired:'idle',sniff:'idle',look:'idle',walk:'idle',run:'idle',switch:'interact'};
const petAction={look:'alert',walk:'idle',run:'idle',switch:'interact'};
const heights=new Map(),bindings=new Map();
let action='idle',since=null,duration=0,loop=false,world,lastT=-1,lastDanger=-10,wasClose=false,hadDialogue=false;
let flags={moving:false,speed:0,action:'idle',age:0,progress:0};
function play(name,options={}){
 if(!Object.hasOwn(moves,name))return false;
 action=name;since=null;duration=moves[name][1];loop=!!options?.loop;
 return true
}
// A relay panel floats into place on the same side as the scanner hand. The
// button depresses against the fingertip and the three status lamps charge.
function props(obj){
 const root=new T.Group(),panel=new T.Group(),bits=[],geo=new T.BoxGeometry(),chip=new T.TetrahedronGeometry(.5),mats=new Map();
 obj.add(root);root.add(panel);
 function block(parent,g,c,x,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c}));
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const navy=0x0f2c48,mint=0x75ffe7,amber=0xffc039;
 block(panel,geo,navy,0,0,0,.506,.472,.054);
 block(panel,geo,0x295577,0,0,.035,.469,.421,.02);
 for(const s of [-1,1])block(panel,geo,mint,.238*s,0,.039,.023,.17,.021);
 const key=block(panel,geo,amber,0,0,.103,.189,.189,.124);
 key.rotation.z=PI/4;
 block(panel,geo,mint,0,-.175,.054,.245,.018,.021);
 const lamps=[-1,0,1].map(i=>block(panel,geo,navy,i*.081,.175,.054,.056,.023,.02));
 // Keep the switch state readable even when looking towards the Seeker.
 block(panel,geo,0x295577,0,0,-.034,.467,.426,.02);
 const back=block(panel,geo,amber,0,0,-.048,.206,.206,.016);
 block(panel,geo,navy,0,0,-.063,.096,.096,.014).rotation.z=PI/4;
 for(const side of [-1,1])block(panel,geo,mint,0,.178*side,-.047,.285,.024,.021);
 const dust=new T.Group();root.add(dust);
 for(let i=0;i<7;i++)bits.push(block(dust,chip,i%3?0xffe3ab:0xfff0d0,0,0,0,1,1,1));
 panel.position.set(.109,.94,-.73);panel.visible=dust.visible=false;
 function update(id,u,phase,speed,still,brake){
  const alpha=beat(.003,.169,.796,.995,u);
  panel.visible=!still&&id==='switch'&&alpha>.001;
  if(panel.visible){
   const push=beat(.284,.386,.6,.733,u),ready=ease(.32,.39,u);
   panel.scale.setScalar(alpha);
   key.position.z=.106-.061*push;
   key.rotation.z=PI*(.25+.5*ease(.34,.614,u));
   key.material=mats.get(ready>.5?mint:amber);
   back.rotation.z=key.rotation.z;back.material=key.material;
   lamps.forEach((lamp,i)=>{lamp.material=mats.get(u>.361+i*.085?mint:navy)})
  }
  const amount=max(ease(.63,1,speed),brake);
  dust.visible=!still&&amount>.009;
  if(dust.visible){
   for(let i=0;i<bits.length;i++){
    const m=bits[i],p=(phase/PI*.62+.153*i)%1;
    const k=.088*amount*sin(p*PI)*(1-i*.055);
    m.position.set((i%2?1:-1)*(.14+.07*p),.083+.215*4*p*(1-p),.18+p*(i%2?.55:.87));
    m.rotation.set(7*p+i,5*p,.26);m.scale.set(k,k,k*(1+1.24*speed))
   }
  }
 }
 return {update,dispose(){root.removeFromParent();geo.dispose();chip.dispose();for(const m of mats.values())m.dispose()}}
}
function release(key){
 const b=bindings.get(key);if(!b)return;
 b.effects?.dispose();b.animation.dispose();
 b.fxFrame?.removeFromParent();
 b.obj.scale.copy(b.initial);bindings.delete(key)
}
function attach(key,entity,name,rad=false){
 let s=bindings.get(key);
 if(s&&s.obj===entity?.obj)return s;
 release(key);
 if(!entity?.obj)return null;
 const obj=entity.obj,hero=key==='hero',initial=obj.scale.clone();
 // put() already applied the scene clock. Return to neutral before caching
 // local transforms, otherwise first-frame strides alter the size reference.
 if(!hero)obj.userData.animate?.(0,0,0,0);
 const start=obj.children.length;
 const animation=hero?W.GenSeekerMotion.install(obj):W.GenPartnerMotion.install(obj,name,rad);
 let fxFrame;
 if(hero){
  fxFrame=new T.Group();
  for(const child of obj.children.slice(start))fxFrame.add(child);
  obj.add(fxFrame)
 }
 if(!hero){
  if(!rad)heights.set(name,animation.height);
  if(rad&&!heights.has(name)){
   const ref=W.GenPartners.make(name,false),refAnim=W.GenPartnerMotion.install(ref,name,false);
   heights.set(name,refAnim.height);refAnim.dispose();W.GenPartners.drop(ref)
  }
  const scale=key==='guide'?.646:.767*(rad?1.2*heights.get(name)/animation.height:1);
  obj.scale.setScalar(scale);
  entity.shadow.scale.set(scale*.438,scale*.329,1)
 }
 s={obj,initial,entity,animation,effects:hero?props(obj):null,fxFrame,key,
    speed:0,turn:0,yaw:obj.rotation.y,phase:0,rest:0,braking:1,lag:0,trail:[],ready:false,look:0};
 bindings.set(key,s);
 return s
}
// Delay the partner along the route actually taken, keeping every corner.
// A short burst of extra stride catches the lead when the player stops.
function follow(s,x,z,dt,running,moving){
 const trail=s.trail;
 let segment=0;
 if(trail.length){
  segment=hypot(x-trail[0].x,z-trail[0].z);
  if(segment>1.65){trail.length=0;s.lag=0;segment=0}
 }
 if(segment>.00001||!trail.length)trail.unshift({x,z,len:segment});
 const old=s.lag;
 s.lag+=((moving?(running?.48:.245):0)-s.lag)*(1-exp(-dt*(moving?8:17)));
 if(s.lag<.002)s.lag=0;
 s.lag=min(old+segment,s.lag);
 let d=s.lag;
 for(let i=0;i<trail.length-1;i++){
  const a=trail[i],b=trail[i+1];
  if(a.len>=d){
   const f=d/a.len;
   x=a.x+f*(b.x-a.x);z=a.z+f*(b.z-a.z);
   trail.length=i+2;break
  }
  d-=a.len
 }
 if(!s.lag)trail.length=1;
 s.obj.position.x=x;s.obj.position.z=z;
 return old-s.lag
}
function track(s,dt,reduced,running,moving,demo,age,u){
 const {obj,key}=s;
 if(!obj.visible){s.ready=false;return}
 let x=obj.position.x,z=obj.position.z;
 if(!s.ready||hypot(x-s.x,z-s.z)>2){
  s.x=x;s.z=z;s.trail.length=0;s.speed=s.turn=s.rest=s.phase=s.lag=s.look=0;
  s.yaw=obj.rotation.y;s.ready=true;s.braking=1
 }
 let extra=0;
 if(key!=='hero'&&!reduced&&!demo){
  extra=follow(s,x,z,dt,running,moving);x=obj.position.x;z=obj.position.z
 }else{s.lag=0;s.trail.length=0}
 const dist=hypot(x-s.x,z-s.z),gait=demo==='run'||demo==='walk';
 const run=demo==='run'||!gait&&running;
 const playSpeed=gait?(run?1:.48)*beat(0,.095,.731,.886,u)*(demo==='walk'?ease(0,.064,abs(u-.47)):1):0;
 const target=gait?playSpeed:moving||dist>.005?min(1,(run?1:.48)+max(0,extra)*4):0;
 const prev=s.speed;
 const y=obj.rotation.y;
 if(dt>0){
  s.speed+=((reduced?0:target)-s.speed)*(1-exp(-dt*(target>.02?19:25)));
  if(s.speed<.003)s.speed=0;
  if(target===0&&prev>.72)s.braking=0;else s.braking+=dt;
  const forward=delta(s.yaw,y);
  const glance=gait?(demo==='run'?.34*sin(u*TAU):2*beat(.385,.54,.63,.94,u)):0;
  s.turn+=(max(-1,min(1,forward/(dt*5.4)))-s.turn)*(1-exp(-dt*12));
  s.look=glance;
  s.phase+=(gait?dt*playSpeed*5:dist)*TAU/((1.30+.65*ease(.52,.95,s.speed))*obj.scale.x);
  s.rest=s.speed>.01||moving||demo?0:s.rest+dt
 }
 s.x=x;s.z=z;s.yaw=y
}
function face(s,other){
 if(!other?.obj.visible)return {x:0,z:-1};
 const dx=other.x-s.x,dz=other.z-s.z,c=cos(s.yaw),f=sin(s.yaw);
 return {x:(dx*c-dz*f)/s.obj.scale.x,z:(dx*f+dz*c)/s.obj.scale.x}
}
function pose(s,other,at,dt,still,id,age,dur,dive){
 if(!s?.obj.visible||!s.ready)return;
 const {obj,animation,key,speed,phase,rest}=s,hero=key==='hero';
 const target=face(s,other),side=target.x<0?-1:1;
 const u=clamp(age/max(.01,dur)),blend=beat(0,.24,.75,1,u);
 let act=(hero?heroAction[id]:petAction[id])||id;
 if(hero&&speed>.15&&id==='alert')act='idle';
 if(!hero&&id==='idle'&&rest>13.5){
  const zz=(rest-13.5)%20;
  if(zz<6){age=zz;dur=6;act='sleep'}
 }
 if(key==='guide'&&id==='guide'){age=max(0,age-.33);dur=max(.1,dur-.33)}
 animation.update({t:at,dt,speed,phase,turn:s.turn,action:still?'idle':act,age,duration:dur,still,rest,side,bond:.9,target});
 const facing=still?0:s.look;
 if(hero){
  const {hip,body,head}=obj.userData.seekerRig;
  hip.rotation.y=facing;s.fxFrame.rotation.y=0;
  if(id==='look'&&!still){
   const sideLook=beat(.03,.22,.343,.51,u)-beat(.461,.63,.81,.977,u);
   body.rotation.y+=.414*sideLook;head.rotation.y+=.63*sideLook;
   head.rotation.z+=.064*sideLook;head.rotation.x+=.115*blend
  }
  if(['pet','heal','call','trick','guide'].includes(id)&&other?.obj.visible&&!still){
   const glance=atan2(-target.x,-target.z);
   const yaw=id==='heal'?glance+side*.68:id==='pet'?glance+side*.39:glance*.85;
   hip.rotation.y+=yaw*blend;
   head.rotation.y+=(glance-yaw)*blend;
   if(id==='heal')s.fxFrame.rotation.y=yaw*blend
  }
  obj.userData.setDiveGear?.(dive||act==='swim'&&blend>.22&&!still);
  s.effects.update(id,u,phase,speed,still,beat(0,.06,.101,.31,s.braking))
 }else{
  const pivot=obj.children[0];
  const added=id==='pet'?.68:id==='guide'?.42:id==='call'?.21:0;
  const turnTo=['pet','heal','call','guide'].includes(id)&&!still?(atan2(-target.x,-target.z)*.93+side*added)*blend:0;
  pivot.rotation.y+=facing+turnTo;
  const {x,z,lift}=animation.offset,c=cos(s.yaw),f=sin(s.yaw);
  const shadow=s.entity.shadow,scale=obj.scale.x;
  shadow.position.x=s.x+scale*(x*c+z*f);shadow.position.z=s.z+scale*(z*c-x*f);
  const k=scale*(1-min(.32,max(0,lift)*.27));shadow.scale.set(.438*k,.329*k,1)
 }
}
function checkDanger(actors,player,t){
 let close=false,near=false;
 for(const [id,v] of actors){
  if(!v.obj.visible||typeof id!=='string'||!id.startsWith('wild-'))continue;
  const d=hypot(v.obj.position.x-player.position.x,v.obj.position.z-player.position.z);
  if(d<2.75)close=true;
  if(d<3.4)near=true
 }
 if(close&&!wasClose&&t-lastDanger>4&&action==='idle'){play('alert');lastDanger=t}
 wasClose=close||near&&wasClose
}
function update({actors,buddy,lead,rad,scene,t,reduced=false,running=false,moving=false,dialogue=false,dive=false}){
 const swapped=scene!==world||t<lastT;
 if(swapped){
  for(const s of bindings.values())s.ready=false;
  if(since!==null)play('idle');
  hadDialogue=false;wasClose=false;lastDanger=-10;world=scene
 }
 const dt=swapped?0:min(.12,max(0,t-lastT));lastT=t;
 const me=attach('hero',actors.get('me'));
 if(!me)return;
 const ally=attach('buddy',lead&&buddy?actors.get(buddy):null,lead,rad);
 const guide=attach('guide',actors.get('guidepet'),'Tideclaw');
 if(!reduced&&!dialogue)checkDanger(actors,me.obj,t);
 if(dialogue&&!hadDialogue&&action==='idle')play('talk');
 hadDialogue=dialogue;
 if(since===null)since=t;
 if(duration&&t-since>=duration){
  if(loop)since+=duration*Math.floor((t-since)/duration);
  else{play('idle');since=t}
 }
 const age=t-since,u=duration?clamp(age/duration):0;
 const demo=['walk','run'].includes(action)&&!moving&&!reduced?action:'';
 const id=reduced?'idle':moving&&!['idle','alert','brace','call','win'].includes(action)?'idle':action;
 for(const s of bindings.values())track(s,dt,reduced,running,moving,demo,age,u);
 const primary=ally?.obj.visible?ally:guide;
 pose(me,id==='guide'&&guide?.obj.visible?guide:primary,t,dt,reduced,id,age,duration,dive);
 pose(ally,id==='guide'&&guide?.obj.visible?guide:me,t,dt,reduced,id,age,duration,dive);
 pose(guide,id==='guide'&&ally?.obj.visible?ally:me,t,dt,reduced,id,age,duration,dive);
 flags={moving,speed:me.speed,action:id,age,progress:u};
 return flags
}
function reset(){
 for(const key of [...bindings.keys()])release(key);
 world=undefined;lastT=-1;hadDialogue=wasClose=false;play('idle')
}
W.FieldMotion=Object.freeze({moves,play,current:()=>action,state:()=>flags,update,reset});
})(window);

;
// Render-only movement. The chart remains the sole authority over occupied
// tiles, interactive objects, resident routes, encounters and quest progress.
((W)=>{
'use strict';
const {PI,abs,cos,sin,max,min,floor,hypot,atan2,exp}=Math,TAU=2*PI;
const unit=v=>max(0,min(1,v)),smooth=(a,b,v)=>{const u=unit((v-a)/(b-a));return u*u*(3-2*u)};
const pulse=(u,a,b,c,d)=>smooth(a,b,u)*(1-smooth(c,d,u));
const fract=v=>v-floor(v);
const mix=(a,b,k)=>a+(b-a)*k;
const cast=new WeakMap(),animals=new WeakMap(),sites=new WeakMap(),drafts=new WeakMap();
function seedOf(name){let n=7;for(const c of name)n=(31*n+c.charCodeAt(0))%997;return n/997}
function people(ctx,id,obj){
 const {x,z,t,reduced,modal}=ctx,rig=obj.userData.seekerRig;
 const u=obj.position.x,v=obj.position.z,d=hypot(u-x,v-z);
 let a=cast.get(obj);
 if(!a){
  if(d>11)return;
  a={motion:W.GenSeekerMotion.install(obj),phase:0,t,atX:u,atZ:v,attention:0,close:false,
   moving:0,seed:seedOf(rig.role||id),speaking:0,work:0};
  cast.set(obj,a)
 }
 const step=hypot(u-a.atX,v-a.atZ),dt=min(.09,max(0,t-a.t));
 const reset=step>1.8||t<a.t||t-a.t>.46;
 a.atX=u;a.atZ=v;a.t=t;
 if(reset){a.close=false;a.attention=a.moving=a.phase=a.speaking=0}
 const near=d<(a.close?3.85:3.22);
 a.close=near;
 a.attention=near?a.attention+dt:0;
 if(!reset&&dt>0&&step<.87)a.phase+=step*TAU/1.21;
 a.moving=mix(a.moving,step>.0005&&!reset?min(.66,.23+.122*step/max(.001,dt)):0,1-exp(-20*dt));
 const speak=modal?.type==='dialogue'&&(modal.who===rig.role||id.endsWith('-'+modal.who)||d<1.7);
 a.speaking=speak?a.speaking+dt:0;
 const offset=t+13.1*a.seed,cycle=offset%8.4,armed=rig.limbs[1].grip;
 const job=rig.activity||(/(merchant|vendor|clerk|stall|porter|baker|smith|keeper|medic|captain|engineer|nurse|repair|miner|warden)/i.test(rig.role)?'counter':'');
 let action='idle',age=0,duration=2;
 if(!reduced){
  if(speak){action='talk';age=a.speaking%2.32;duration=2.32}
  else if(near&&a.attention<1.87){action='wave';age=a.attention;duration=1.87}
  else if(near&&a.attention>2.68&&a.attention<4.98){action='talk';age=a.attention-2.68;duration=2.3}
  else if(!near&&a.moving<.07&&cycle<2.4){action=job?'interact':a.seed<.32?'stretch':'talk';age=cycle;duration=2.4}
 }
 a.motion.update({action,t:offset,dt,age,duration,speed:a.moving,phase:a.phase,still:reduced});
 const left=rig.limbs[0],right=rig.limbs[1];
 if(armed){
  // Fishing rods, carry pails and large tools stay cradled on their authored
  // arm. Guests holding these wave with the other hand.
  if(action==='wave'){
   left.arm.rotation.set(right.arm.rotation.x,-right.arm.rotation.y,-right.arm.rotation.z);
   left.wrist.rotation.set(right.wrist.rotation.x,-right.wrist.rotation.y,-right.wrist.rotation.z)
  }
  const shift=action==='interact'?.125*sin(age*6.1):0;
  right.arm.rotation.set(armed.arm+shift,0,armed.out);
  right.wrist.rotation.set(armed.bend-shift*.72,0,0)
 }
 if(job==='study'||job==='mail'||job==='ledger'){
  const reach=reduced||near||a.moving>.06?0:pulse(cycle,.14,.51,1.94,2.39);
  left.arm.rotation.set(.45+.27*reach,0,-.165);
  left.wrist.rotation.set(1.02+.174*reach,-.199,0);
  rig.head.rotation.x-=.32*reach;
  if(reach){
   const tap=reach*(.5+.5*cos(11*cycle));
   right.arm.rotation.set(mix(right.arm.rotation.x,.533+.26*tap,reach),.44*reach,.15);
   right.wrist.rotation.set(mix(right.wrist.rotation.x,1.342-.379*tap,reach),.77*reach,-.24*reach)
  }
 }
 if(job==='tool'){
  const k=action==='interact'?pulse(age,0,.42,1.96,2.36):0;
  const hammer=sin(3.78*age)**2;
  right.arm.rotation.set(.16+.45*k,0,.25);right.wrist.rotation.set(.46+1.29*k*hammer,0,0);
  rig.head.rotation.x-=.15*k*(1-hammer);
  rig.body.rotation.x-=.151*k*(1-hammer)
 }
 if(near&&!reduced&&!speak)rig.head.rotation.x-=.127*pulse(a.attention,.1,.27,.33,.61);
 a.action=action;
}
function approach({T,t,x,z,stage,reduced,modal,scene},id,a){
 const {obj,shadow}=a,p=obj.position,u=p.x,v=p.z;
 const dx=u-x,dz=v-z,d=hypot(dx,dz),k=seedOf(id),ux=d>.001?dx/d:0,uz=d>.001?dz/d:1;
 let q=animals.get(obj);
 if(!q){
  const marks=new T.Group(),geo=new T.OctahedronGeometry(1),mat=new T.MeshBasicMaterial({color:0xffdc6f});
  for(let i=-1;i<=1;i++){
   const shard=new T.Mesh(geo,mat);
   shard.position.set(i*.12,.137-.06*abs(i),0);shard.rotation.z=-.57*i;shard.scale.set(.036,i?.085:.126,.046);marks.add(shard)
  }
  marks.name='Attention';
  // Parent to the shadow so scene and visibility teardown are automatic.
  shadow.add(marks);
  q={marks,clock:t,last:u,lastZ:v,seen:false,age:0,offset:0,dir:obj.rotation.y,turn:0,scene,phase:0,speed:0};
  animals.set(obj,q)
 }
 const walk=hypot(u-q.last,v-q.lastZ),dt=min(.095,max(0,t-q.clock));
 if(scene!==q.scene||walk>1.45||t<q.clock||t-q.clock>.5){
  q.seen=false;q.offset=q.speed=q.turn=0;q.dir=obj.rotation.y;q.scene=scene
 }
 q.last=u;q.lastZ=v;q.clock=t;
 const seen=d<(q.seen?6.6:5.7);
 if(!seen)q.age=0;else if(!modal)q.age+=dt;
 q.seen=seen;
 const time=q.age,spook=1-smooth(1.2,2.45,d),curious=smooth(.46,1.45,time)*(1-smooth(2.65,3.37,time));
 const shy=/Gustrel|Glacierfang|Razorfinn|Zephyris/.test(id);
 const approach=(shy?.26:.405)*curious;
 const target=seen&&!reduced&&!modal?mix(-approach,.394,spook):0;
 const previous=q.offset;
 q.offset=reduced?0:mix(previous,target,1-exp(-dt*(target>previous?11:7)));
 if(!reduced){
  const change=abs(previous-q.offset);
  if(walk<1)q.phase+=(walk+change)*TAU/1.28;
  q.speed=mix(q.speed,min(1,(walk+change)/max(.01,dt)*.37),1-exp(-dt*15));
  // Ease the direction towards the player. Retain the native route yaw on
  // departure and always reset position from the chart's interpolated tile.
  q.turn=mix(q.turn,seen?1:0,1-exp(-dt*7));
  const angle=atan2(ux,uz)+(shy?.51:.19)*spook;
  q.dir+=atan2(sin(angle-q.dir),cos(angle-q.dir))*(1-exp(-dt*8));
  obj.rotation.y+=q.turn*atan2(sin(q.dir-obj.rotation.y),cos(q.dir-obj.rotation.y));
  const leap=pulse(time,.014,.154,.172,.408),jump=(shy?.295:.182)*leap;
  obj.userData.animate?.(t+5*k,q.speed,q.phase,.92*pulse(time,.02,.206,.33,.67));
  p.x+=ux*q.offset;p.z+=uz*q.offset;
  p.y+=jump;
  shadow.position.x=p.x;shadow.position.z=p.z;
 }
 const mark=!reduced&&seen&&!modal?pulse(time,.045,.19,.48,.79):0;
 q.marks.visible=mark>.01;
 // In the shadow's local space +Z is world up.
 if(q.marks.visible){
  q.marks.position.set(0,0,1.69+.22*sin(time*4.1));
  q.marks.rotation.set(PI/2,0,0);q.marks.scale.set(2.36*mark,mark,3.1*mark)
 }
 q.action=!seen?'roam':time<.46?'notice':spook>.31?'retreat':curious>.06?'approach':'watch';
}
function machines({T,townRoot,trees,batch}){
 const owner=(x,z)=>trees.find(o=>o.obj.parent===townRoot&&o.x===x&&o.z===z)?.obj;
 const simple=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const material=new Map(),box=new T.BoxGeometry(),oct=new T.OctahedronGeometry(1),gem=new T.IcosahedronGeometry(1,0);
 const navy=0x133d55,teal=0x128291,gold=0xffb737,ice=0xacf8ff,cream=0xfff7df;
 function piece(root,geometry,c,x,y,z,w=1,h=1,d=1){
  if(!material.has(c))material.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
  const m=new T.Mesh(geometry,material.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m
 }
 function bake(parent,x,y,z,fn,flat=false){
  if(!parent)return null;
  const g=new T.Group();fn(g);
  const o=batch(g);if(flat)o.material=simple;
  parent.add(o);o.position.set(x,y,z);return o
 }
 // A pair of counter-rotating turbine wheels on top of Genesis Lab.
 const lab=owner(17,12),wheels=[];
 if(lab)for(const sign of [-1,1]){
  const x=17+sign*2.56,z=13.13;
  bake(lab,x,3.95,z,o=>{
   piece(o,box,navy,0,-.39,0,.123,.91,.129);
   piece(o,box,cream,0,-.28,0,.177,.47,.174);
   piece(o,new T.TorusGeometry(.485,.048,5,24),teal,0,0,0);
   piece(o,new T.TorusGeometry(.47,.021,4,24),gold,0,0,.045)
  });
  wheels.push([sign,bake(lab,x,3.95,z+.04,o=>{
   for(let i=0;i<6;i++){
    const a=TAU*i/6;
    piece(o,box,i%2?ice:cream,.277*cos(a),.277*sin(a),0,.324,.122,.047).rotation.set(.42,0,a+.21,'ZYX')
   }
   piece(o,gem,gold,0,0,.061,.142,.142,.129);
   piece(o,oct,ice,0,0,.175,.053,.053,.077)
  })])
 }
 const beam=bake(owner(33,12),33,7.97,12,o=>{
  for(const s of [-1,1]){
   piece(o,box,0xfffbca,0,0,.86*s,.36,.92,.072);
   for(let i=0;i<6;i++)piece(o,oct,0xffe47a,0,0,s*(1.06+i*.19),.095-.01*i,.287-.045*i,.152)
  }
 },true);
 const chimney=owner(16,24.5),cafe=owner(62,10.5);
 const plumes=[];
 for(const [building,x,y,z,r] of [[chimney,17.244,4.511,23.827,1],[cafe,61.924,4.12,12.303,.44]]){
  if(!building)continue;
  const rows=[];
  for(let i=0;i<6;i++){
   const o=bake(building,0,0,0,g=>{
    piece(g,gem,i%2?0xfff5d9:0xe9f2fc,0,0,0,.82,.76,.987);
    piece(g,gem,0xc3d8eb,.64,-.13,-.15,.77,.53,.77)
   });
   rows.push(o)
  }
  plumes.push({x,y,z,r,rows});
 }
 return function update(t,x,z){
  for(const [sign,w] of wheels)w.rotation.z=sign*(t*1.846+.51*sin(1.84*t));
  if(beam)beam.rotation.y=t*1.48;
  for(const plume of plumes){
   const {rows,r}=plume;
   for(const [i,m] of rows.entries()){
    m.visible=hypot(x-plume.x,z-plume.z)<22;if(!m.visible)continue;
    const p=fract(.332*t+i/6),f=r*.37*sin(PI*p)**.69;
    m.position.set(plume.x+r*(1.663*p*p+.161*p*cos(5*t+i)),plume.y+.053+r*p*2.87,plume.z+.36*r*p*sin(3*p+t));
    m.scale.set(f,f*(.74+.35*p),f);m.rotation.y=1.74*p+.67*i
   }
  }
 }
}
// Genesis is streamed out and rebuilt on long trips. Bind the pool, wildlife,
// sails and machinery to the actual fountain instance for that map generation.
function genesis(ctx){
 const {T,trees,townRoot,batch,cam,x,z,t,reduced}=ctx;
 const fountain=trees.find(o=>o.x===22&&o.z===15.5&&o.obj.parent===townRoot);
 if(!fountain)return;
 let set=sites.get(fountain.obj);
 if(!set){
  const local=trees.filter(o=>o.obj.parent===townRoot);
  const plaza={trees:local,batch},state={time:t,age:t,action:'idle',camX:x,camZ:z,reduced};
  const hero={x,z},info={T,state,stage:townRoot,plaza,hero,camera:cam};
  const springs=W.GenBreeze(info),wild=W.GenWildlife(info);
  set={springs,wild,state,hero,update:machines(ctx)};
  sites.set(fountain.obj,set)
 }
 Object.assign(set.state,{time:t,age:t,camX:x,camZ:z,reduced});
 set.hero.x=x;set.hero.z=z;set.springs.update();set.wild.update();set.update(t,x,z)
}
// Wind at the water's edge carries over between the palms of Tidal Coast,
// Brinebell and Coral Steps. The mesh vertices are already in map space, so
// shearing from the base moves the crowns while leaving the trunks planted.
function grove({activeScene,trees,t,x,z,reduced}){
 for(const row of trees){
  if(row.id!==activeScene||!row.obj.userData.breeze||abs(row.x-x)>25||abs(row.z-z)>25)continue;
  const gust=1.8*t-.58*row.x-.21*row.z;
  const k=reduced?0:.038+.053*sin(gust)+.022*sin(2.32*gust+row.z*.1);
  row.obj.matrixAutoUpdate=false;
  row.obj.matrix.makeShear(0,0,k,.49*k,0,0);
  row.obj.matrixWorldNeedsUpdate=true
 }
}
// A single reusable mesh for local petals, snowflakes and embers. Wrapping
// around the player keeps each particle moving independently of the camera.
const seasons={
 ember:0,emberdeep:0,cinderCut:0,cinderfallRift:0,foundryRun:0,
 pass:1,auroraSpine:1,icefall:1,
 wood:2,fernway:2,coast:2,cove:2,
 wellspring:3,moonpetalWay:3,dawnAscent:3,awakening:3
};
const tones=[[0xffde75,0xff9d42,0xffe8be],[0xf9ffff,0xaff9ff,0xd3edff],
 [0xbbe275,0xffca68,0x9dd658],[0xffc4e5,0xffebbf,0xff90ad]];
function weather({T,stage,activeScene,outside,reduced,t,x,z}){
 let gust=drafts.get(stage);
 const type=seasons[activeScene];
 if(type==null||!outside||reduced){
  if(gust)gust.mesh.visible=false;
  return
 }
 const n=36;
 if(!gust){
  const geo=new T.BufferGeometry(),size=n*6*3;
  const pos=new T.BufferAttribute(new Float32Array(size),3).setUsage(T.DynamicDrawUsage);
  const col=new T.BufferAttribute(new Float32Array(size),3);
  geo.setAttribute('position',pos);geo.setAttribute('color',col);
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.name='Local breeze';mesh.frustumCulled=false;stage.add(mesh);
  gust={mesh,pos,col};drafts.set(stage,gust)
 }
 const {mesh,pos,col}=gust;
 mesh.visible=true;
 if(gust.type!==type){
  gust.type=type;
  const colors=tones[type].map(c=>new T.Color(c));
  for(let i=0;i<n;i++){
   const c=colors[i%3];
   for(let k=0;k<6;k++)col.setXYZ(i*6+k,c.r,c.g,c.b)
  }
  col.needsUpdate=true
 }
 const wrap=v=>22*(fract(v/22+.5)-.5);
 for(let i=0;i<n;i++){
  const p=fract(t*(type===0?.31:.134)+i*.62571),a=t*1.923+i*2.7;
  const dx=wrap(i*3.049+.61*sin(a)+p*4.67-x),dz=wrap(i*1.737+.47*cos(a)-z);
  const X=x+dx,Z=z+dz,Y=.17+(type===0?p:1-p)*4.29;
  const scale=pulse(p,0,.19,.81,1)*(1-smooth(7,10.7,max(abs(dx),abs(dz))));
  const r=(type<2?.033:.064)*scale,w=r*(type===0?1.8:.684);
  const bx=r*cos(a),bz=r*sin(a),h=w*sin(a*2.2),k=i*6;
  pos.setXYZ(k,X-bx,Y-h,Z-bz);pos.setXYZ(k+1,X+bz*.54,Y+w,Z-bx*.54);pos.setXYZ(k+2,X+bx,Y+h,Z+bz);
  pos.setXYZ(k+3,X-bx,Y-h,Z-bz);pos.setXYZ(k+4,X-bz*.54,Y-w,Z+bx*.54);pos.setXYZ(k+5,X+bx,Y+h,Z+bz)
 }
 pos.needsUpdate=true;mesh.geometry.computeBoundingSphere()
}
W.phaseTown=function(ctx){
 const {actors,scene}=ctx;
 if(scene==='city')genesis(ctx);
 if(scene==='coast'||scene==='cove'||ctx.activeScene==='coralSteps')grove(ctx);
 weather(ctx);
 for(const [id,a] of actors){
  if(!a.obj.visible||id==='me')continue;
  if(a.obj.userData.seekerRig?.role)people(ctx,id,a.obj);
  else if(id.startsWith('wild-'))approach(ctx,id,a)
 }
}
})(window);
