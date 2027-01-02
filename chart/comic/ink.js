const story={"scenes":[{"c":1,"p":"Genesis City · Years ago","t":"The second bowl","lines":[["*",["The kitchen, from the height of a child in a chair. Feet swing above the lino. You turn the cereal box round."],null],["~",["A spoon scrapes the bottom of your bowl. A wave breaks."],null],["*",["Between two black bars, a bright blue eye opens. You lean close. Too close. The bars run together."],null],["You",["Mum?"],null],["*",["She bends down to look. The only thing moving is the clock."],null],["You",["There’s somebody in there. I keep eating in front of them."],null],["*",["Mum gets another bowl. She puts it on the far side of the box."],null],["You",["How did you know which side?"],null],["Mum",["You keep turning the picture away from me."],null],["*",["You hold up your spoon. Through a hundred bright windows, a young Tideclaw under a ledge considers this."],null],["*",["He turns a shell over and holds it up, the same way round."],null],["~",["A tap of porcelain. A scrape of card."],null],["*",["Years later, in the glass dome of Genesis Lab, a card slides under your hand. You know those stripes."],null]],"b":"start","f":"","k":1},{"c":1,"p":"Genesis Lab","t":"The wrong hand","lines":[["Lyra",["You’ve got a Rift Scanner. Now we need something to look through."],null],["You",["There was an eye in the barcode on my cereal box. I used to have breakfast with it."],null],["Lyra",["Did it ever come out?"],null],["*",["You shake your head."],null],["You",["Mum kept putting the bowl out, though."],null],["~",["Tap. Tap. Against the underside of your scanner."],null],["Lyra",["I like your mum."],null],["*",["A relay across the bay flashes. Two paws on the bench. Gold fringe. The corner of a cheese sandwich."],null],["Lyra",["So that’s where my lunch went."],null],["Lyra",["Meet Tide. Wild Tideclaw. I cut him out of a fishing net and gave him that scarf. He can undo it himself."],null],["You",["Is he yours?"],null],["Lyra",["He comes and goes. Mostly at lunchtime. Let me check that flash."],null],["*",["She takes the scanner. Tide watches your empty hand. Lyra switches the scanner to her other hand. His eyes never move."],null],["Lyra",["Interesting."],null],["*",["He slips behind your knees. On the bench, an old needle packet in Lyra’s handwriting. “Ask him later.”"],null]],"b":"bay","f":"Lyra","k":2},{"c":1,"p":"Genesis Lab","t":"The invitation","lines":[["*",["Lyra tilts the card. Between the bars, the white bench gives way to deep water."],null],["Lyra",["The keepers call it the Far Shore. A whole digital world. It was there long before we printed the first barcode."],null],["You",["Can they see us?"],null],["Lyra",["Well, somebody knows what you have for breakfast."],null],["*",["She turns the card over. First Hunt."],null],["Lyra",["I keep this channel open for Scanborn looking for a partner. You send an invitation. They answer."],null],[">",["Use Lyra’s free First Hunt barcode once. If you’ve already met your first partner, keep that introduction and continue."],null],["~",["A breath on the other side. A bright snap."],null],["*",["The flash clears. {first} is here. One new entry in your BornDex."],null],["*",["The Tideclaw in the gold scarf waves to your own Tideclaw. Two paws meet across the bench."],["firstTwin",1]],["You",["Just like that?"],null],["Lyra",["That was a yes. On a product scan you might find an item, or someone might come through fighting."],null],["You",["And if I win?"],null],["Lyra",["They still get to go. You can battle or run. Either way, a wild Scanborn stays wild."],null],["*",["Tide starts for the door. He holds it open with his foot."],null],["+",["Scan a product now if you like. Choose your team before crossing the plaza to Riven’s arena."],null]],"b":"bay","f":"first","k":3},{"c":1,"p":"Training Arena","t":"A fair fight","lines":[["*",["A silver-haired boy is trying to read your scanner upside down."],null],["Riven",["Dead quiet. How long have you had that?"],null],["You",["About a sandwich."],null],["Riven",["I’m Riven. Beat me and I’ll tune you in to the three city relays. You know how to Guard?"],null],["*",["You raise your fists. He gently lowers them."],null],["Riven",["Tell your partner. It softens the hit and builds Signal. Watch what the next move costs."],null],["You",["Why are you helping me?"],null],["Riven",["Well, if I beat you now, you’ll only say you didn’t know how to Guard."],null],[">",["Win the practice battle with Riven. If you lose, speak to him again when you’re ready."],null],["*",["He clips the two scanners together. Three orange lights appear on yours."],null],["Riven",["You won. I’d like to make a point about the rematch."],null],["*",["He walks backwards out into the plaza, explaining. You try twice to warn him about the lamp post."],null],["~",["A very small clang."],null],["Riven",["Healing Centre’s over there. Damage stays with you. As you can see."],null],[">",["Restore the three orange relays in any order. Follow the gold markers round Genesis City."],null]],"b":"station","f":"Riven","k":4},{"c":1,"p":"Sunwake Quay","t":"A wet sleeve","lines":[["~",["The last relay clears. Someone is shouting through it."],null],["Marina",["Across the bridge! The red awning!"],null],["*",["A parcel splits along its barcode. Cindercub tumbles over the counter. The market ropes catch fire behind it."],null],["*",["A woman in a knitted cap plunges a rescue jacket into a tub of ice. She throws it over the stallholder."],null],["Amara",["Crawl towards my whistle. You there, bucket!"],null],["*",["Riven seizes one. You catch a flash of turquoise stitching in the smoke."],null],["You",["There’s still somebody under the stall."],null],["*",["Cindercub backs into the hot ropes. Its own footprints burn."],null],[">",["Battle Cindercub to clear the stalls. The bucket line can now reach the ropes."],null],["*",["The stallholder comes out coughing. A torn cuff trails red thread. Cindercub bolts for the gap in the railings."],null],["Amara",["Commander Pell. Meridian rescue. Tell me who’s missing."],null],["Riven",["One little one. Four feet. Heading for the water."],null],["Amara",["Beck, down to the steps!"],null],["*",["The bucket line douses the ropes. Tide noses a scorched label clear of the tangle. A black star survives the fire."],null]],"b":"station","f":"Cindercub","k":5}]};
const shots=[["plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate"],["plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate","plate"],["plate","Lyra","You","Lyra","prop:barcode","Lyra","prop:scanner","prop:wave","first","Tide/first","You/first","Lyra","You","Lyra/You","Tide","prop:scanner"],["plate","Riven","You","Riven","You/Riven","Riven/partner","You","Riven","partner/Riven","prop:scanner","Riven","Riven","sky","Riven","prop:beacon"],["prop:radio","Marina","Cindercub","plate","Amara","Riven","You","Cindercub","partner/Cindercub","Cindercub","Amara","Riven","Amara","prop:star"]];
const FXBeds=[["coast",0.64],["room",0.75],["room",0.75],["room",0.75],["coast",0.64]];
const FXCues={"0.0":[[0,"rustle",0.4]],"0.1":[[0.1,"spoon",0.94],[0.73,"wave",0.9]],"0.2":[[0,"shell",0.65]],"0.4":[[0.25,"tick",0.66],[1.25,"tick",0.58]],"0.6":[[0,"bowl",0.92]],"0.9":[[0,"clink",0.4]],"0.10":[[0,"shell",0.89]],"0.11":[[0,"bowl",0.6],[0.45,"slide",0.7]],"0.12":[[0,"slide",0.77]],"1.0":[[0,"scanner",0.68]],"1.3":[[0,"rustle",0.37]],"1.5":[[0.14,"double",0.93]],"1.7":[[0,"call",0.63],[0.68,"rustle",0.54]],"1.12":[[0,"slide",0.64],[0.5,"scanner",0.5]],"1.14":[[0,"rustle",0.52]],"2.0":[[0,"wave",0.61],[0.33,"shell",0.52]],"2.4":[[0,"slide",0.78]],"2.6":[[0,"scanner",0.89]],"2.7":[[0,"breath",0.73],[0.53,"snap",0.9]],"2.8":[[0,"ping",0.79]],"2.9":[[0,"double",0.71]],"2.14":[[0,"latch",0.54]],"2.15":[[0,"scanner",0.46]],"3.0":[[0,"slide",0.57]],"3.4":[[0,"rustle",0.41]],"3.8":[[0,"wing",0.76],[0.32,"slam",0.69]],"3.9":[[0,"clink",0.7],[0.31,"signal",0.51],[0.57,"signal",0.51],[0.85,"signal",0.51]],"3.11":[[0,"feet",0.43]],"3.12":[[0,"clink",0.66]],"3.14":[[0,"scanner",0.57]],"4.0":[[0,"radio",0.7]],"4.2":[[0,"snap",0.88],[0.17,"Cindercub",0.81]],"4.3":[[0,"splash",0.79]],"4.5":[[0,"rustle",0.68]],"4.7":[[0,"hiss",0.97]],"4.8":[[0,"wing",0.86]],"4.9":[[0,"rustle",0.79]],"4.13":[[0,"splash",0.78],[0.32,"steam",0.69]]};
const partners={"Emberfang":1,"Blazetail":1,"Infernodrake":1,"Tideclaw":1,"Riptalon":1,"Abyssalord":1,"Voltrix":1,"Stormvex":1,"Thundermaw":1,"Mossback":1,"Briarhorn":1,"Elderbloom":1,"Terravex":1,"Cragclaw":1,"Tremormaw":1,"Frosthorn":1,"Glacierfang":1,"Frosttitan":1,"Gravolith":1,"Bouldrake":1,"Monolithorn":1,"Zephyris":1,"Gustrel":1,"Tempestalon":1,"Luminala":1,"Prismwing":1,"Solmystra":1,"Ferravex":1,"Gearmantis":1,"Steelarchon":1,"Virofang":1,"Venomcoil":1,"Scorpionyx":1,"Psionyx":1,"Nebuloom":1,"Astralume":1,"Cindercub":1,"Lavabastion":1,"Volcanox":1,"Cindergeist":1,"Mourveil":1,"Smokewraith":1,"Razorfinn":1,"Coralith":1,"Reefrazor":1,"Aquavelle":1,"Pearlora":1,"Tidalume":1,"Knockturn":1,"Rimebell":1,"Frillure":1,"Wreckhelm":1,"Hypnook":1,"Sicklecap":1,"Phantarc":1,"Spartant":1,"Ginkata":1,"Wickid":1,"Tundrum":1,"Maplance":1,"Galemur":1,"Solotl":1,"Brontide":1,"Spirlock":1,"Skirmusk":1,"Orcaldera":1,"Pangavolt":1};
const lengths={"coast":[9,0.1226,0.02239],"paper":[0.54,0.2748,0.04777],"spoon":[0.995,0.2762,0.05396],"wave":[2.28,0.3164,0.03848],"shell":[1.69,0.3982,0.04673],"tick":[0.169,0.219,0.02543],"rustle":[0.91,0.2586,0.04244],"bowl":[0.76,0.377,0.03701],"room":[9,0.0674,0.01585],"slide":[0.505,0.2592,0.04835],"scanner":[0.6,0.2846,0.03939],"double":[0.7,0.3982,0.04485],"call":[1.195,0.3751,0.06595],"breath":[0.85,0.2922,0.04305],"snap":[0.57,0.3584,0.04031],"ping":[0.57,0.1978,0.04578],"latch":[0.68,0.3205,0.04244],"wing":[0.96,0.3083,0.04223],"slam":[0.68,0.2695,0.04254],"clink":[0.89,0.3715,0.04501],"signal":[0.216,0.1863,0.04594],"feet":[2.14,0.2541,0.04292],"radio":[1.12,0.334,0.04742],"Cindercub":[1.2076,0.2485,0.06404],"splash":[1.28,0.3462,0.0491],"hiss":[0.97,0.3467,0.04222],"steam":[1.85,0.262,0.04327]};
const sounds={"coast":"coast.wav","paper":"paper.mp3","spoon":"spoon.mp3","wave":"wave.mp3","shell":"shell.mp3","tick":"tick.wav","rustle":"rustle.mp3","bowl":"bowl.mp3","room":"room.wav","slide":"slide.mp3","scanner":"scanner.mp3","double":"double.wav","call":"call.mp3","breath":"breath.mp3","snap":"snap.mp3","ping":"ping.mp3","latch":"latch.mp3","wing":"wing.mp3","slam":"slam.mp3","clink":"clink.mp3","signal":"signal.wav","feet":"feet.mp3","radio":"radio.mp3","Cindercub":"Cindercub.mp3","splash":"splash.mp3","hiss":"hiss.mp3","steam":"steam.mp3"};
const opening=2.75, ending=3.25, pages=['The second bowl','Years later','The wrong hand'];
const chapters=[
[3.5,[['Genesis City','Years ago. A spoon scrapes the bottom of your bowl. A wave breaks.']],[[0,'paper',.54],[.53,'spoon',1],[1.12,'wave',.99]]],
[2.75,[['You','Mum?']],[[.07,'shell',.69],[1.42,'tick',.68],[2.42,'tick',.54]]],
[4.25,[['You','There’s somebody in there. I keep eating in front of them.']],[[.1,'rustle',.38],[1.55,'tick',.4],[2.55,'tick',.35],[3.55,'tick',.3]]],
[5.75,[['You','How did you know which side?'],['Mum','You keep turning the picture away from me.']],[[.43,'bowl',1],[2.55,'rustle',.55]]],
[4.75,[['Through the barcode','You hold up your spoon. He turns a shell over and holds it up, the same way round.']],[[.2,'wave',.7],[.9,'shell',.98],[3.71,'bowl',.56]]],
[3.25,[['Genesis Lab','Years later. A card slides under your hand. You know those stripes.']],[[0,'paper',.72],[.39,'slide',1],[1.6,'scanner',.55]]],
[4.75,[['Lyra','You’ve got a Rift Scanner. Now we need something to look through.']],[[.35,'rustle',.66],[1.6,'scanner',.88]]],
[5,[['You','There was an eye in the barcode on my cereal box. I used to have breakfast with it.']],[[.14,'slide',.5],[1.7,'wave',.37]]],
[2.75,[['Lyra','Did it ever come out?']],[[.33,'rustle',.67]]],
[5.75,[['You','Mum kept putting the bowl out, though.'],['Lyra','I like your mum.']],[[.36,'rustle',.56],[2.67,'double',1],[3.76,'scanner',.41]]],
[4,[['Lyra','So that’s where my lunch went.']],[[0,'paper',.6],[.4,'call',.45],[1.64,'rustle',.77]]],
[7.75,[['Lyra','Meet Tide. Wild Tideclaw. I cut him out of a fishing net and gave him that scarf. He can undo it himself.'],['You','Is he yours?']],[[.18,'rustle',.7],[3.53,'wave',.46],[5.8,'rustle',.7]]],
[4.5,[['Lyra','He comes and goes. Mostly at lunchtime. Let me check that flash.']],[[.25,'rustle',.53],[2.79,'scanner',.82]]],
[3,[['The scanner','Lyra switches the scanner to her other hand. Tide watches your empty hand.']],[[.25,'slide',.7],[1.02,'shell',.47]]],
[5.25,[['Lyra','Interesting.'],['On the needle packet','Ask him later.']],[[.2,'wave',.64],[.9,'shell',.78],[3.29,'tick',.59],[4.27,'tick',.4]]]
];
const filmLength=opening+ending+chapters.reduce((n,s)=>n+s[0],0);

// One drawing routine for the standalone reader and the movie.
const INK='#081a2b',PAPER='#fff7df',SUN='#ffcf56',SEA='#61f8e6';
const cap=(n,m=0,M=1)=>Math.max(m,Math.min(M,n)), smooth=n=>(n=cap(n),n*n*(3-2*n)),arc=Math.PI*2;
const band=(a,b)=>[0,a,1024,a,1024,b,0,b];
const bounds=[
[band(0,425),[0,425,524,425,443,748,0,748],[524,425,1024,425,1024,748,443,748],band(748,1093),band(1093,1536)],
[band(0,425),band(425,792),[0,792,575,792,490,1158,0,1158],[575,792,1024,792,1024,1158,490,1158],band(1158,1536)],
[band(0,440),band(440,855),[0,855,536,855,425,1182,0,1182],[536,855,1024,855,1024,1182,425,1182],band(1182,1536)]
];
// Individual word balloons. Ink appears when each person speaks.
const balloons=[
[],[[112,515,65,73,.51]],
[[761,508,129,58,.3],[789,616,91,64,1.67]],
[[87,833,69,69,.34],[640,829,115,63,2.5]],
[],[],
[[122,516,79,72,.27],[117,694,90,81,1.64]],
[[110,899,93,91,.28],[108,1069,83,72,2.34]],
[[629,892,62,68,.35]],
[[94,1279,79,94,.27],[936,1273,65,69,3.16]],
[[361,117,87,83,.56]],
[[105,522,78,65,.24],[102,675,84,91,1.72],[108,802,64,39,4.26],[673,514,54,46,5.92]],
[[91,957,75,85,.27],[81,1096,67,57,2.61]],[],
[[686,1242,78,39,1.08]]
];
function path(c,a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath()}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,arc);c.fill()}
function label(c,text,x,y,size,col,align='left',ff='SignalComic',max=1000){c.fillStyle=col;c.font=size+'px '+ff;c.textAlign=align;c.fillText(text,x,y,max)}
function gradient(c,x,y,w,h,top,end){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,end);rect(c,x,y,w,h,g)}
function glint(c,x,y,r,a=1,col='#fffac2',theta=.18){
 if(a<=0)return;
 c.save();c.translate(x,y);c.rotate(theta);c.globalAlpha*=cap(a);c.globalCompositeOperation='screen';
 const g=c.createRadialGradient(0,0,0,0,0,r*1.65);g.addColorStop(0,col);g.addColorStop(.28,col+'79');g.addColorStop(1,col+'00');
 rect(c,-2*r,-2*r,r*4,r*4,g);c.fillStyle='white';c.beginPath();
 c.moveTo(0,r);c.quadraticCurveTo(r*.055,r*.07,r*.84,0);c.quadraticCurveTo(r*.04,-r*.04,0,-r);c.quadraticCurveTo(-r*.04,-r*.04,-r*.84,0);c.quadraticCurveTo(-r*.05,r*.04,0,r);c.fill();c.restore();
}
function bubbles(c,t,x,y,w,h,n,r=7){
 c.save();
 for(let i=0;i<n;i++){
 const p=(i*.618+t*(.1+.017*(i%7)))%1,z=(1-p)*h+y,v=x+w*(.12+.76*((i*.419)%1))+.05*w*Math.sin(p*6+i),sz=r*(.5+(i*1.41)%1)*(.55+p*.67);
 c.globalAlpha=.7*Math.sin(p*Math.PI);c.strokeStyle='#cffffe';c.lineWidth=1.75;c.beginPath();c.ellipse(v,z,sz,sz*.95,.3,0,arc);c.stroke();
 circle(c,v-.32*sz,z-.42*sz,sz*.26,'white')
 }
 c.restore()
}
function dust(c,t,x,y,w,h,n){
 c.save();
 for(let i=0;i<n;i++){
 let k=t*.68+i*3.6;
 c.globalAlpha=(.5+.44*Math.sin(k*2.16))*.88;
 circle(c,x+w*((i*.381)%1)+Math.cos(k)*11,y+h*((i*.719)%1)+Math.sin(k)*16,1.7+(i%4)*.67,'#fff7be')
 }
 c.restore();
}
function gleam(c,t,x,y,w,h,col='#fff5ae'){
 let x0=x+w*t;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 const q=c.createLinearGradient(x0-64,y,x0+64,y+39);
 q.addColorStop(0,col+'00');q.addColorStop(.52,col+'96');q.addColorStop(1,col+'00');
 c.globalCompositeOperation='screen';rect(c,x,y,w,h,q);c.restore();
}
function bar(c,x,y,w,h,col){
 let p=0,k=0;const v=[3,1,2,3,1,6,2,3,1,4,2,5,1,6,3,2,1,6,2,2,4,4,2,2];
 while(p<w){let s=v[(k++)%v.length];if(k%2)rect(c,x+p,y,s,h,col);p+=s}
}
function poster(n,assets,make){
 const q=make(1024,1536),c=q.getContext('2d');
 rect(c,0,0,1024,1536,'#142a46');
 if(n===0)c.drawImage(assets.cover,0,0,1024,1536);
 if(n===1)c.drawImage(assets.lyra,94,425,918,1063);
 if(n===2)c.drawImage(assets.tide,36,463,1045,1045);
 let im=c.getImageData(0,0,1024,1536),d=im.data;
 for(let j=0;j<d.length;j+=4){
  let lum=(.22*d[j]+.65*d[j+1]+.13*d[j+2])/255; const x=(j/4)%1024,y=Math.floor(j/4096);
  const a=(x+y)%15-7,b=(x-y+3000)%15-7;lum*=a*a+b*b<10? .66:1;
  d[j]=5+17*lum;d[j+1]=22+62*lum;d[j+2]=39+73*lum;
 }
 c.putImageData(im,0,0);
 gradient(c,0,1124,1024,412,'#021b3000','#031426ed');
 bar(c,56,1329,162,30,SUN);
 label(c,pages[n].toUpperCase(),50,1470,110,PAPER,'left','SignalComic',805);
 label(c,'0'+(n+1),976,1470,103,SEA,'right');
 return q;
}
function flash(c,t,x,y,size,col='#ffde42'){
 const k=smooth(t/.065)*(1-smooth((t-.095)/.23));
 if(!k)return;
 c.save();c.translate(x,y);c.scale(.6+k*.5,.6+k*.5);c.globalAlpha*=k;
 for(let j=0;j<9;j++){
  c.rotate(arc/9);c.beginPath();c.moveTo(size,0);c.lineTo(size*1.72,3);c.lineTo(size*1.8,-5);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=2;c.strokeStyle=INK;c.stroke();
 }c.restore()
}
function ripple(c,t,x,y,r){
 let p=cap(t/.68);if(p<=0||p>=1)return;c.save();c.strokeStyle='#c4ffff';c.lineWidth=4-3*p;c.globalAlpha*=1-p;
 c.beginPath();c.ellipse(x,y,r*p,r*p*.29,-.08,0,arc);c.stroke();c.restore();
}
function blink(c,t) {
 let v=(t+2.24)%4.4;if(v>.235)return;
 const p=smooth(v/.092)*(1-smooth((v-.112)/.123));
 c.save();c.translate(520,44);c.scale(.5,.5);
 function lid(left){
  c.save();c.beginPath();
  if(left){
   c.moveTo(88,188);c.quadraticCurveTo(153,171,213,229);c.quadraticCurveTo(220,287,135,278);c.quadraticCurveTo(105,268,102,200);
  }else{
   c.moveTo(307,226);c.quadraticCurveTo(354,138,466,133);c.lineTo(458,143);c.quadraticCurveTo(459,213,445,226);c.quadraticCurveTo(381,252,319,252);c.closePath()
  }
  c.clip();c.fillStyle=left?'#1bb4bf':'#0d8297';c.strokeStyle='#061425';c.lineWidth=10;
  c.beginPath();c.moveTo(0,30);c.lineTo(0,110);
  if(left){
   c.lineTo(83,183+94*p);c.quadraticCurveTo(143,166+139*p,224,221+45*p);
  }else{
   c.lineTo(285,256+2*p);c.quadraticCurveTo(352,140+130*p,473,131+88*p)
  }
  c.lineTo(510,49);c.closePath();c.fill();c.stroke();c.restore()
 }
 lid(true);lid(false);if(p>.76){c.globalAlpha=cap((p-.76)/.24);c.strokeStyle="#03192d";c.lineWidth=9;c.lineCap="round";c.beginPath();c.moveTo(116,227);c.quadraticCurveTo(161,245,200,228);c.moveTo(325,218);c.quadraticCurveTo(375,224,448,183);c.stroke()}
 c.restore();
}
function details(c,i,t,img){
 const pulse=(at,s=1.43)=>Math.pow(Math.max(0,Math.cos((t-at)*s)),6);
 switch(i){
 case 0:
  dust(c,t,15,54,558,314,11);bubbles(c,t,716,125,72,172,6,3.5);glint(c,414,361,32,pulse(1));glint(c,792,184,28,pulse(2.23),'#66fcff');
  for(let k=0;k<6;k++)glint(c,166+k*12,178+(k%3)*9,6,pulse(.2+k*.34,3));break;
 case 1:bubbles(c,t,195,446,80,286,13);bubbles(c,t,350,442,85,208,9,5);glint(c,311,537,44,pulse(.78),'#a2ffff');break;
 case 2:glint(c,758,604,14,pulse(2.54));dust(c,t,529,521,108,199,6);break;
 case 3:ripple(c,t-.44,609,1034,91);dust(c,t,336,777,152,159,9);glint(c,554,840,34,pulse(2.38));break;
 case 4:
  bubbles(c,t,408,1110,199,396,19);bubbles(c,t,935,1151,66,333,15,5);glint(c,221,1221,49,pulse(.73));glint(c,498,1272,44,pulse(1.34));glint(c,786,1292,17,pulse(2.36),'#a8ffff');dust(c,t,39,1149,151,234,9);break;
 case 5:gleam(c,(t-.48)*.79,344,297,344,80);glint(c,512,381,42,pulse(.82));glint(c,583,96,24,pulse(1.87));dust(c,t,92,34,813,256,18);break;
 case 6:
  c.save();c.translate(585,650);c.transform(1,-.06,-.47,1,0,0);
  for(let l=0;l<2;l++){const p=(t*.48+l/2)%1;c.strokeStyle='rgba(167,255,255,'+(.95*(1-p))+')';c.lineWidth=3;c.beginPath();c.ellipse(0,0,60*p,52*p,t,0,arc);c.stroke()}c.restore();
  glint(c,654,582,51,pulse(1.65),'#8af9ff');glint(c,367,445,19,pulse(2.72));break;
 case 7:gleam(c,(t-.55)*.71,321,1001,181,109);dust(c,t,227,881,172,247,6);break;
 case 8:glint(c,815,939,12,pulse(.62));dust(c,t,742,833,108,202,5);break;
 case 9:
  glint(c,530,1247,33,pulse(1.1));ripple(c,t-2.67,466,1425,103);ripple(c,t-2.956,485,1426,112);
  flash(c,t-2.67,381,1487,45);flash(c,t-2.956,597,1482,45);break;
 case 10:
  glint(c,457,187,44,pulse(.33));glint(c,775,325,22,pulse(1.84));flash(c,t-.37,537,45,52,SUN);dust(c,t,724,33,233,305,8);
  blink(c,t);break;
 case 11:glint(c,475,520,29,pulse(2.21));dust(c,t,273,569,265,161,9);glint(c,515,635,12,pulse(1.18));break;
 case 12:glint(c,310,1134,29,pulse(2.92),'#71faf8');glint(c,297,873,17,pulse(.83));break;
 case 13:flash(c,t-.33,678,933,28,'#fffde5');glint(c,815,984,15,pulse(1.1),'#7effff');break;
 case 14:
  dust(c,t,133,1258,200,120,9);glint(c,290,1386,31,pulse(.98));glint(c,857,1491,19,pulse(3.02));glint(c,901,1353,18,pulse(1.57),'#7cffff');break;
 }
}
const masks={
 640:[550,781,670,781,690,810,695,857,682,882,640,909,585,906,543,881,536,846,542,812],
 102:[45,592,157,588,174,613,175,692,153,739,131,754,69,754,34,714,29,652],
 1080:[52,754,150,754,163,800,155,839,49,839,41,800],
 81:[38,1050,123,1049,133,1086,130,1149,32,1149,28,1083],
 91:[68,871,116,871,148,896,164,935,159,1006,143,1017,26,1017,23,951,36,910],
 105:[61,463,134,463,173,535,171,562,42,563,34,505],
 94:[55,1190,125,1190,160,1241,165,1295,144,1359,47,1359,23,1302,32,1231],
 112:[61,492,159,492,164,530,59,530],
 686:[612,1218,761,1218,761,1259,612,1259]
};
function speak(c,img,ball,t){
 let [x,y,w,h,at]=ball;
 const p=cap((t-at)/.29);if(p===1)return;
 c.save();
 const poly=masks[(x===108&&y===802)?1080:x];
 if(poly)path(c,poly);else{c.beginPath();c.ellipse(x,y,w,h,0,0,arc)}
 c.clip();rect(c,x-180,y-160,360,330,'#fffefa');
 if(p===0&&at>.75){
  for(let m=0;m<3;m++)circle(c,x+(m-1)*17,y-3*Math.sin(7*t-m),4.5,'#264557')
 }
 if(p>0){
  const scale=1+Math.sin(p*Math.PI)*.031;
  c.globalAlpha*=smooth(p*1.45);c.translate(x,y);c.scale(scale,scale);c.drawImage(img,-x,-y,1024,1536)
 }
 c.restore()
}
function paint(c,assets,i,t,still=false,first=0){
 
 const n=Math.floor(i/5),k=i%5,img=assets.issues[n],m=assets.plates[n],p=bounds[n];
 
 if(still)t=20;
 c.drawImage(m,0,0,1024,1536);
 let u=smooth(t/.34);
 if(k>first){
  c.save();c.beginPath();
  for(let j=first;j<k;j++){
   const a=p[j];c.moveTo(a[0],a[1]);for(let b=2;b<a.length;b+=2)c.lineTo(a[b],a[b+1]);c.closePath();
  }
  c.clip();c.drawImage(img,0,0,1024,1536);const dim=k===4?.17*(1-smooth((t-1.1)/1.0)):.14;
  c.globalAlpha=dim;rect(c,0,0,1024,1536,INK);c.restore();
 }
 c.save();const a=p[k],x0=Math.min(a[0],a[6]),y=a[1],r=Math.max(a[2],a[4]),depth=a[5]-y;
 path(c,a);c.clip();
 if(u<1){
  const xx=x0-10+(r-x0+151)*u;
  path(c,[x0-2,y-1,xx,y-1,xx-135,y+depth+1,x0-2,y+depth+1]);c.clip()
 }
 c.drawImage(img,0,0,1024,1536);
 if(!still)details(c,i,t,img);
 for(const ball of balloons[i])speak(c,img,ball,t);
 if(u<1){
   let x=x0-10+(r-x0+151)*u;
   path(c,[x-20,y,x,y,x-135,y+depth,x-143,y+depth]);c.fillStyle='#ffdf86';c.fill()
 }
 c.restore();
}

function soundCue(sceneIndex,lineIndex){return FXCues[sceneIndex+'.'+lineIndex]||[]}
function bedCue(sceneIndex){return FXBeds[sceneIndex]||['room',0]}

const stageNames={'*':'Scene','~':'Sound','+':'Optional','>':'Seeker','?':'Choice','!':'Your turn'};
const sceneLabel=i=>story.scenes[i].p, two=n=>String(n).padStart(2,'0');
const openingRefs=[[[0,0],[0,1]],[[0,2],[0,3],[0,4]],[[0,5]],[[0,6],[0,7],[0,8]],[[0,9],[0,10],[0,11]],[[0,12]],[[1,0]],[[1,1]],[[1,2]],[[1,3],[1,4],[1,5],[1,6]],[[1,7],[1,8]],[[1,9],[1,10]],[[1,11]],[[1,12]],[[1,13],[1,14]]];
function val(st,k){return k==='firstTwin'?+(st.first==='Tideclaw'):k==='twin'?+(st.partner==='Tideclaw'):+st[k]}
function captionWords(st,text){return text.replaceAll("{first}",st.first)}
function panelSeconds(text,w,cues){
 const count=text.replace(/[–—…]/g,' ').trim().split(/\s+/).length;
 let seconds= Math.max(2.1, .99+count*.309+(w==='>'?.65:0));
 if(w==='~')seconds=Math.max(2.42,seconds*.88);
 if(w==='?')seconds=4.25;
 if(w==='!')seconds=4.1;
 for(const [at,n] of cues)seconds=Math.max(seconds,at+(lengths[n]?.[0]||0)+.05);
 return Math.ceil(seconds*10)/10
}
function createScene(i,st){
 const raw=story.scenes[i],out=[];
 if(i<2){
   for(let o=i?6:0;o<(i?15:6);o++){
    let [dur,notes,cues]=chapters[o],j=openingRefs[o][0][1];
    out.push({i,j,id:'opening'+o,refs:openingRefs[o],o,c:1,local:out.length,w:notes[0][0],label:notes[0][0],text:notes[0][1],dur,cues,bed:bedCue(i),key:'original'})
   }
 }else{
  raw.lines.forEach(([w,txt,tag],j)=>{
   if(tag&&val(st,tag[0])!==tag[1])return;
   const text=w==='?'?story.choices[txt[0]][0]:captionWords(st,txt.at(-1)),key=shots[i][j],label=stageNames[w]||w;
   let cues=soundCue(i,j),dur=panelSeconds(text,w,cues);
   if(j===0)dur+=.6;
   if(i===77&&j===11)dur+=2;
   out.push({i,j,c:raw.c,local:out.length,w,label,text,key,id:i+'.'+j,refs:[[i,j]],cues,bed:bedCue(i),dur,options:w==='?'?txt:null,knock:w==='!'?txt[0]:null})
  })
 }
 return out
}
function canPair(a){
 let best=1e5,q=-1;
 for(let k=0;k<a.length-1;k++){
  let x=a[k],y=a[k+1];if([x,y].some(b=>b.options||b.knock||b.text.length>54||b.key.includes('/'))) continue;
  let score=x.text.length+y.text.length+(k===0?19:0);
  if(score<best){q=k;best=score}
 }return q
}
function notesFor(b,t,st,film=false){
 if(b.o!=null){
  let n=b.o,pair=chapters[n][1],swap=({3:2.5,9:3.16,11:5.92,14:2.6})[n];
  if(n===9&&t>=2.55&&t<3.16)return ['Under the scanner','Tap. Tap.'];
  return pair[t>=swap?1:0];
 }
 if(b.options)return ['Choice',film?b.options[1+st[b.options[0]]]:b.text];
 if(b.knock&&film)return ['Your turn',b.text+(b.knock==='three'?' · Three knocks':' · The fourth knock')];
 return [b.w==='*'?sceneLabel(b.i):b.label,b.text]
}

const canvasColours=['#50ede8','#ffd16c','#57dbe5','#ff9161','#9cde68','#ffe75a','#b2efff','#a0e5fc','#ffbc81','#adfaf0','#99ccff','#ebb9ff','#7be6f8','#ff865f','#fac9de','#ffda76'];
const castRegular=["Amara"],spritePeople=["Marina","Riven","Lyra","Tide"];
function landscape(i){return i===3?"skyBrontide":"bay"}
function chooseArt(b,k,st){
 const q=b.i*11+b.j*17,word=b.text.toLowerCase();
 if(k==='plate')return 'frame'+b.i;
 if(k.startsWith('extra'))return 'frame'+k.slice(5);
 if(k==='sky')return landscape(b.i);
 if(k==='first')return st.first+(st.form?'+':'');
 if(k==='partner')return st.partner+(st.partnerForm?'+':'');
 if(k==='prop:letter'&&/paper (boat|bird)|fold/.test(word))return 'prop:fold';
 if(k==='prop:radio'&&/tape|reel|voice|record/.test(word))return 'prop:reel';
 const urgent=/!|runn?ing|hold on|quick|watch out|careful|going to|hurry|stop|flood|wrong|danger/;
 const sad=/sorry|hurt|alone|burn|cry|never |scared|promise|father|grandad|tear|lost|sorry|first time|couldn’t|went back|anyone|worry|leave|missed|sold|i was|again\./;
 const smile=/laugh|smil|meal|lunch|funny|thanks|cheese|sandwich|best of|you won|ready|good|thought you|lucky|nice|happy|mine|count me|come back|raised|bread|roll|your mum/;
 if(k==='You')return 'You_'+(sad.test(word)||b.i===64?3:urgent.test(word)?2:smile.test(word)?0:word.includes('?')?(q%2?4:1):[4,3,1,4,0][q%5]);
 if(k==='Tide'&&b.i===77&&b.j===4)return 'frame78';
 if(k==='Tide'&&b.i===76)return b.j%2?'lab':'Tide_3';
 if(k==='Tide')return sad.test(word)?'Tide_5':smile.test(word)?'Tide_1':b.i===64?'Tide_3':b.i>60?(q%2?'Tide_2':'Tide_0'):['Tide','Tide_0','Tide_4','Tide_2','Tide'][q%5];
 if(k==='Riven'){
  let ix=b.i===69?(b.j<13?0:1):[62,73,74].includes(b.i)?3:urgent.test(word)?2:smile.test(word)?0:sad.test(word)?3:[1,-1,4,1,4,0][q%6];
  return ix===-1?k:k+'_'+ix
 }
 if(k==='Lyra'){
  let ix=[49,26,64,70].includes(b.i)||sad.test(word)?2:b.i===76?3:urgent.test(word)?1:smile.test(word)?0:[0,-1,1,-1][q%4];
  return ix===-1?k:k+'_'+ix
 }
 return k
}
function comicKeys(b,st){return b.key.split("/").map(k=>chooseArt(b,k,st))}
function getArtKeys(rows,st){
 const k=new Set();
 for(const b of rows){
  if(b.o!=null)continue;
  k.add(landscape(b.i));for(let a of comicKeys(b,st))k.add(a)
 }
 return [...k];
}
function fitArt(c,img,x,y,w,h,xp=.5,yp=.5,z=1,flip=false){
 if(!img)throw Error('Missing art');
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();if(flip){c.translate(2*x+w,0);c.scale(-1,1)}
 const f=Math.max(w/img.width,h/img.height)*z;
 let sw=w/f,sh=h/f;
 c.drawImage(img,(img.width-sw)*xp,(img.height-sh)*yp,sw,sh,x,y,w,h);c.restore();
}
function panelArt(c,data,b,key,x,y,w,h,right,st){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 const tint=canvasColours[b.c-1],seed=13*b.j+7*b.i;
 const img=data[key],bg=data[landscape(b.i)];
 if(!img)throw Error('Art '+key+' at '+b.id);
 if(spritePeople.includes(key)||partners[key.replace('+','')]){
   fitArt(c,bg,x,y,w,h,.43,.45);
   const grad=c.createLinearGradient(x,y+h,x+w,y);
   grad.addColorStop(0,'#04213b99');grad.addColorStop(1,'#0b163900');rect(c,x,y,w,h,grad);
   // Original speed lines fan out behind duels.
   if(b.w==='>'||b.key.includes('/')){
    c.save();c.translate(x+w*.5,y+h*.44);
    for(let u=0;u<58;u++){
     c.rotate(.1084);const v=(Math.sin(u*4.13)*.07+.5)*Math.min(w,h);path(c,[v,0,w+h,-11-(u%4)*2,w+h,8]);
     c.fillStyle=u%3?'#fff6cf4e':'#061c304a';c.fill();
    }c.restore()
   }
   const human=spritePeople.includes(key);
   const size=human?(b.j%2?.93:1.05):(.92+(seed%3)*.07);
   const r=Math.min(w*(human?.87:.98)/img.width,h*(human?1.46:1.14)/img.height)*size;
   const a=img.width*r,d=img.height*r;
   let yy=y+(human?(d<h?h-d:h*.03):(h-d)*.51);
   c.translate(x+w/2,yy);if((!human&&!right)||(human&&right))c.scale(-1,1);
   c.shadowBlur=0;c.shadowColor='#0a1222';c.shadowOffsetX=5;c.shadowOffsetY=6;c.drawImage(img,-a/2,0,a,d);c.shadowColor='transparent'
 }else{
   const face=key.includes('_')||castRegular.includes(key),item=key.startsWith('prop:'),wide=key.startsWith('frame')||['lift','hatch','lab','pass','hug','kitchen','morning','endingSea'].includes(key);
   const z=wide?1:face?1.015+.032*(seed%4):item?1+.049*(seed%4):1;
   const f=key.startsWith('frame')?(key==='frame77'?.68:.39):key==='Voss'?.63:face?.32:.47;
   fitArt(c,img,x,y,w,h,.5,f,z,(key==='You_4'&&!right)||(!item&&!wide&&seed%3===0&&face));
   if(item&&seed%3!==0){c.globalCompositeOperation='soft-light';rect(c,x,y,w,h,seed%2?'#337cc638':'#ffaf2941');c.globalCompositeOperation='source-over'}
 }
 c.restore()
}
function linesAt(c,text,width,size,font){
 c.font=size+'px '+font;
 let lines=[],s='',max=0;
 for(let w of text.split(/\s+/)){
  let test=s?s+' '+w:w;
  if(s&&c.measureText(test).width>width){lines.push(s);s=w}else s=test;
 }lines.push(s);
 for(const line of lines)max=Math.max(max,c.measureText(line).width);
 return {lines,max}
}
const measures={min:100,small:[],count:0,missing:[]};
function letterBox(c,text,x,y,w,h,{font='SignalComic',align='center',size=43,upper=true,col=INK,minimum=25,key='' }={}){
 text=upper?text.toUpperCase():text;
 let q;
 for(;size>=minimum;size--){q=linesAt(c,text,w-4,size,font);if(q.lines.length*size*1.09<=h&&q.max<=w)break}
 if(size<minimum){
   if(measures.missing.length<20)measures.missing.push([key,size,w,h,text]);
   while(size>13){q=linesAt(c,text,w-4,size,font);if(q.lines.length*size*1.09<=h&&q.max<=w)break;size--}
 }
 measures.count++;measures.min=Math.min(measures.min,size);if(size<28&&measures.small.length<20)measures.small.push([key,size,text]);
 let yy=y+(h-q.lines.length*size*1.09)/2+size*.87;
 for(let l of q.lines){label(c,l,x+(align==='center'?w/2:0),yy,size,col,align,font,w);yy+=size*1.09}
}
function border(c,x,y,w,h,col=INK,n=7){c.strokeStyle=col;c.lineWidth=n;c.strokeRect(x+n/2,y+n/2,w-n,h-n)}
function capsule(c,x,y,w,h,r,tail){
 const tx=tail>0?x+w+40:x-40;
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
 if(tail>0){c.lineTo(x+w,y+h*.44);c.lineTo(tx,y+h*.43);c.lineTo(x+w,y+h*.66)}
 c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);
 if(tail<0){c.lineTo(x,y+h*.66);c.lineTo(tx,y+h*.43);c.lineTo(x,y+h*.44)}
 c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();c.fillStyle='#fffef8';c.fill();c.lineWidth=6;c.strokeStyle='#0b1520';c.stroke();
}
function tagBox(c,s,x,y,colour,center=false){
 const text=s.toUpperCase();c.font='27px SignalBold';
 const width=Math.min(395,c.measureText(text).width+35);
 if(center)x-=width*.5;
 c.save();c.translate(x,y);c.transform(1,0,-.07,1,0,0);
 rect(c,0,0,width,43,colour);border(c,0,0,width,43,INK,4);
 label(c,text,width/2,31,27,INK,'center','SignalBold',width-22);c.restore()
}
function layout(page){
 const first=page[0],p=page.length>4?canPair(page):-1;
 const rows=[];
 for(let j=0;j<page.length;j++){
  let key=page[j].key,dim=key==='plate'||key==='hatch'||key==='lift'||key==='extra78'||key==='extra79'||page[j].knock;
  rows.push({idx:j,weight:j===p?1.16:dim?1.26:page[j].text.length>90?1.15:page[j].text.length<33?.91:1,pair:j===p});
  if(j===p)j++
 }
 let y=first.scenePage===0?94:16,free=1520-y-10*(rows.length-1),sum=rows.reduce((a,r)=>a+r.weight,0),boxes=[];
 for(let {idx,weight,pair} of rows){
  let h=Math.round(weight/sum*free);
  const side=pair?(page[idx].text.length>page[idx+1].text.length?550:440):992;
  boxes.push([16,y,side,h]);if(pair)boxes.push([26+side,y,982-side,h]);
  y+=h+10
 }return boxes
}
function panel(c,d,b,box,st,layer,film=false){
 const [x,y,w,h]=box;let keys=comicKeys(b,st),a=keys[0],isText=!stageNames[b.w];
 const pair=keys.length===2,side=!!((b.i+b.j)%2),small=w<640;
 const isFrame=['plate','lab','hatch','lift','bay','hug'].includes(b.key)||a.startsWith('frame');
 const colour=canvasColours[b.c-1];
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 let phrase=b.text;
 if(b.options)phrase=film?'“'+b.options[1+st[b.options[0]]]+'”':b.options[1]+'   /   '+b.options[2];
 if(b.knock)phrase+=' · '+(b.knock==='three'?'Three knocks':'Fourth knock');
 let labelName=b.options?(film?'Your route':'Choose'):b.knock?'Knock':b.w==='>'?'Play':b.label;
 let letterOnly=layer===1,artOnly=layer===0;
 if(!small&&!pair&&!isFrame&&a!==landscape(b.i)&&b.w!=='~'&&!b.knock&&!b.options){
  // Inset profile, with a lettered balloon running out over the illustration.
  const wide=phrase.length>78?550:phrase.length>39?480:413;
  const bw=Math.min(w*.64,wide),xx=side?x+26:x+w-bw-26;
  let bh=Math.min(h-70,Math.max(142,87+Math.ceil(phrase.length/20)*35)),yy=y+.5*(h-bh)+9;
  if(!letterOnly){
    if(!isText){
     panelArt(c,d,b,a,x+(side?bw-8:0),y,w-bw+8,h,side,st);
     rect(c,x+(side?0:w-bw),y,bw,h,'#102a40');
     const over=side?x+bw:x+w-bw;
     path(c,[over-45,y,over+44,y,over-9,y+h,over-59,y+h]);c.fillStyle=INK;c.fill();
     c.fillStyle=colour;c.fillRect(over-5,y,5,h);
    }else{
     const xp=side?x+bw-20:x;
     fitArt(c,d[landscape(b.i)],x,y,w,h);
     rect(c,x,y,w,h,'#0e234b50');panelArt(c,d,b,a,xp,y,w-bw+20,h,side,st);
    }
  }
  if(!artOnly){
   if(isText){
    capsule(c,xx,yy,bw,bh,Math.min(65,bh/2),side?1:-1);tagBox(c,labelName,xx+bw/2,yy-23,colour,true);
    letterBox(c,phrase,xx+24,yy+27,bw-48,bh-42,{size:phrase.length<25?51:40,key:b.id});
   }else{
     const innerX=xx+(side?0:50),innerW=bw-(side?40:53),info=b.w==='*';
     if(!info)tagBox(c,labelName,innerX,y+22,SUN);
     letterBox(c,phrase,innerX,y+(info?17:68),innerW,h-(info?34:86),{font:info?'SignalBold':'SignalComic',size:info?34:39,upper:!info,align:'left',col:PAPER,key:b.id});
   }
  }
 }else{
   const textLen=phrase.length;
   let tH=small?(textLen>32?142:112):textLen>101?143:textLen>54?111:textLen>36?86:77;
   if(b.knock||b.options)tH=108;
   tH=Math.min(tH,h*.47);
   const artHeight=h-tH+14;
   if(!letterOnly){
    if(pair){
     for(let z=0;z<2;z++){
      const left=z?x+w*.48:x;
      c.save();path(c,z?[x+w*.55,y,x+w,y,x+w,y+artHeight,x+w*.45,y+artHeight]:[x,y,x+w*.55,y,x+w*.45,y+artHeight,x,y+artHeight]);c.clip();
      panelArt(c,d,b,keys[z],z?x+w*.45:x,y,w*.55,artHeight,z===1,st);
      c.restore()
     }
     path(c,[x+w*.544,y,x+w*.56,y,x+w*.457,y+artHeight,x+w*.44,y+artHeight]);c.fillStyle=PAPER;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();
    }else{
     if(isFrame&&w>2.45*artHeight&&h>285){
      const l=x+w*.22,win=w*.56;
      fitArt(c,d[a],x,y,w,artHeight,.5,.42);rect(c,x,y,w,artHeight,'#06182bb0');
      // Central key art has two narrow setting details either side.
      fitArt(c,d[a],l,y,win,artHeight,.5,a==='frame77'?.68:.39);
      for(const edge of [l,l+win]){
       rect(c,edge-5,y,10,artHeight,INK);rect(c,edge-2,y,4,artHeight,PAPER);
      }
     }else panelArt(c,d,b,a,x,y,w,artHeight,side,st)
    }
   }
   if(!artOnly){
    const dark=!isText&&b.w!=='*',tY=y+h-tH;
    rect(c,x,tY,w,tH,dark?INK:isText?'#fffefa':'#fff2cc');rect(c,x,tY,w,5,INK);
    if(isText){
      c.beginPath();const cx=x+w*(side?.66:.25);
      c.moveTo(cx-22,tY+6);c.lineTo(cx+11,tY-23);c.lineTo(cx+19,tY+6);c.fillStyle='#fffefa';c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke()
    }
    if(b.w!=='*')tagBox(c,labelName,x+19,y+17,dark?SUN:colour);
    letterBox(c,phrase,x+18,tY+9,w-36,tH-16,{font:isText||dark?'SignalComic':'SignalBold',upper:isText||dark,size:isText?39:dark?37:33,align:'center',col:dark?PAPER:INK,key:b.id});
   }
 }
 if(!artOnly)border(c,x,y,w,h,'#071623',7);
 c.restore();
}
function printPage(d,page,st,make,film=false){
 const first=page[0],n=first.c-1,boxes=layout(page);
 const layer=()=>make(1024,1536),under=layer(),art=layer(),text=layer(),cc=under.getContext('2d'),c=art.getContext('2d'),f=text.getContext('2d');
 const scene=story.scenes[first.i],bg=d[landscape(first.i)];
 fitArt(cc,bg,0,0,1024,1536);rect(cc,0,0,1024,1536,'#061b2cce');
 gradient(cc,0,890,1024,646,'#05132200','#021122ef');
 for(let y=0;y<1536;y+=14)for(let x=y%28?0:7;x<1024;x+=14)circle(cc,x,y,2.3,'#86d5da1a');
 const col=canvasColours[n];
 bar(cc,54,1295,136,26,col);label(cc,scene.t.toUpperCase(),48,1422,99,PAPER,'left','SignalComic',890);
 label(cc,'CH. '+two(first.c)+'   /   '+scene.p.toUpperCase(),54,1490,31,col,'left','SignalBold',881);
 rect(c,0,0,1024,1536,PAPER);
 if(!first.scenePage){
  rect(c,0,0,1024,82,INK);label(c,two(first.c)+'  /  '+scene.t.toUpperCase(),25,58,47,PAPER,'left','SignalComic',580);
  label(c,scene.p.toUpperCase(),1002,51,25,col,'right','SignalBold',379)
 }
 page.forEach((b,m)=>{panel(c,d,b,boxes[m],st,0,film);panel(f,d,b,boxes[m],st,1,film)});
 return {under,art,text,boxes,page}
}
function panelDraw(c,layout,m,t,still=false,all=false){
 const {page,boxes,art,text,under}=layout;
 const b=page[m];
 if(still)t=15;
 c.drawImage(under,0,0);const active=boxes[m],showTo=all?page.length:m;
 for(let k=0;k<showTo;k++){
  let [x,y,w,h]=boxes[k],top=k===0?0:y-5,bottom=k===page.length-1?1536:y+h+5,left=x===16?0:x-5,right=x+w===1008?1024:x+w+5;
  for(let l of [art,text])c.drawImage(l,left,top,right-left,bottom-top,left,top,right-left,bottom-top)
 }
 if(all)return;
 const [x,y,w,h]=active;
 c.save();const a=x===16?0:x-5,f=x+w===1008?1024:x+w+5,up=m?y-5:0,low=m===page.length-1?1536:y+h+5;
 c.beginPath();c.rect(a,up,f-a,low-up);c.clip();
 let u=smooth(t/.33),edge=a+(f-a+128)*u;
 if(u<1){path(c,[a,up,edge,up,edge-124,low,a,low]);c.clip()}
 c.drawImage(art,0,0);
 if(u<1){path(c,[edge-21,up,edge,up,edge-124,low,edge-142,low]);c.fillStyle=SUN;c.fill()}
 if(!still){
  c.save();c.beginPath();c.rect(x+7,y+7,w-14,h-14);c.clip();
  const r=(b.i*3+b.j)%4;
  if(b.w==='>'){
   const v=cap(1-t*1.38);if(v>0)flash(c,t-.26,x+w*.5,y+h*.44,85);
   glint(c,x+w*.48,y+h*.49,44,Math.pow(Math.max(0,Math.cos(t*1.8-1.1)),9),'#f5e0be')
  }else if(b.knock||b.w==='~'&&/knock|tap/i.test(b.text)){
   for(let j of [.31,.83,1.4,2.55])ripple(c,t-j,x+w*.6,y+h*.52,120)
  }else if([3,13].includes(b.c)||/wave|underwater|sea|through the bars/i.test(b.text)){bubbles(c,t,x+4,y+2,w*.96,h,10,5)}
  else if([6,7,11].includes(b.c)){
   for(let j=0;j<17;j++){
    const v=(t*(b.c===7?.2:.93)+j*.639)%1,sx=x+w*((.63+j*.371)%1)-v*19;
    if(b.c===7)circle(c,sx,y+v*h,2+j%3,'#ecfcff99');
    else {c.strokeStyle='#d1f5ff74';c.lineWidth=2;c.beginPath();c.moveTo(sx,y+v*h);c.lineTo(sx-6,y+v*h+17);c.stroke()}
   }
  }else dust(c,t,x,y,w,h,10);
  const j=.5+.5*Math.sin(t*2.1+r);
  if(!b.knock)glint(c,x+w*(r<2?.18:.78),y+h*.31,17,j*j*j,'#fff2cc');
  c.restore()
 }
 c.save();
 const p=smooth((t-.1)/.25);c.globalAlpha=p;
 if(p<1){let z=1-(1-p)*.055;c.translate(x+w/2,y+h/2);c.scale(z,z);c.translate(-x-w/2,-y-h/2)}
 c.drawImage(text,0,0);c.restore();c.restore()
}


export {story,chapters,partners,openingRefs,createScene,poster,printPage,panelDraw,paint,notesFor,getArtKeys,sounds,measures,balloons};
