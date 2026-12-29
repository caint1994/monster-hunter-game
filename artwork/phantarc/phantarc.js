// Scanborn • Phantarc. This sampler paints either side and never applies damage.
(() => {
'use strict';
const anchors=[[{"heart":[0.5,-2.2],"eyes":[-42.2,44.7],"nose":[-115.3,80],"far":[5.7,-148],"tip":[179.1,-91.6],"base":[148.2,-114.6],"near":[149.7,138.8],"width":371.49,"bounds":[-119,-154,182,142]},{"heart":[0.4,-2.2],"eyes":[-39.8,46.9],"nose":[-111,86],"far":[-7.9,-150.1],"tip":[175.6,-96.1],"base":[144.3,-118.5],"near":[157.9,110.1],"width":358.15,"bounds":[-121,-154,175,117]},{"heart":[0.3,-2.3],"eyes":[-37.3,48.9],"nose":[-106.4,91.6],"far":[-25.6,-151],"tip":[172.7,-98],"base":[141.4,-120.5],"near":[150.4,64],"width":352.72,"bounds":[-122,-153,173,101]},{"heart":[0.6,-2.2],"eyes":[-44.5,42.4],"nose":[-119.4,73.9],"far":[21.4,-140.4],"tip":[182.4,-87],"base":[151.9,-110.5],"near":[133.9,149.8],"width":371.98,"bounds":[-123,-149,182,152]},{"heart":[0.7,-2.2],"eyes":[-46.7,40],"nose":[-123.1,67.5],"far":[34.3,-134.5],"tip":[185,-84.6],"base":[154.5,-108.2],"near":[123.9,166.1],"width":376.92,"bounds":[-126,-147,185,168]},{"heart":[0.9,-2.1],"eyes":[-50.6,34.9],"nose":[-129.5,54.3],"far":[67.1,-87.7],"tip":[194.6,-42.4],"base":[171.2,-73],"near":[112.8,89.9],"width":397.67,"bounds":[-132,-103,195,97]},{"heart":[1.1,-2],"eyes":[-53.5,30.4],"nose":[-133.7,42.8],"far":[69.8,-98.9],"tip":[197.5,-25.3],"base":[176.9,-57.8],"near":[109.1,124.5],"width":404.59,"bounds":[-136,-119,199,127]},{"heart":[0.3,-2.3],"eyes":[-39,47.5],"nose":[-109.5,87.9],"far":[-17.9,-154.7],"tip":[166.4,-117.7],"base":[132,-135],"near":[149.1,144.8],"width":379.39,"bounds":[-126,-159,186,148]},{"heart":[0,-2.3],"eyes":[-31.1,53.1],"nose":[-94.4,103.9],"far":[-9.9,-135.4],"tip":[162.3,-111.4],"base":[129.6,-131.6],"near":[160.3,101.6],"width":364.08,"bounds":[-119,-139,178,110]},{"heart":[1,-2.1],"eyes":[-51.2,34.1],"nose":[-130.4,52],"far":[65,-95.7],"tip":[195.2,-46.5],"base":[170.8,-76.3],"near":[116.9,85.4],"width":398.66,"bounds":[-133,-110,196,94]},{"heart":[0,-2.3],"eyes":[-31.1,53.1],"nose":[-94.4,103.9],"far":[-62.3,-152],"tip":[167,-97.1],"base":[136.5,-120.6],"near":[138.5,139.3],"width":387.3,"bounds":[-134,-153,190,142]},{"heart":[0.3,-2.3],"eyes":[-39,47.5],"nose":[-109.5,87.9],"far":[1.4,-136.3],"tip":[175.3,-94.4],"base":[144.5,-117.3],"near":[117.7,21.4],"width":357.66,"bounds":[-113,-138,175,99]},{"heart":[1.1,-2],"eyes":[-52.9,31.3],"nose":[-132.9,45.1],"far":[12.5,-167.9],"tip":[195.6,-61.2],"base":[167.8,-87.8],"near":[61.4,183.2],"width":398.66,"bounds":[-135,-172,196,185]},{"heart":[0.7,-2.2],"eyes":[-46.7,40],"nose":[-123.1,67.5],"far":[70.6,-48.9],"tip":[185.6,-82.2],"base":[155.5,-106.3],"near":[81.5,21.5],"width":378.4,"bounds":[-126,-114,185,90]},{"heart":[1.4,-1.8],"eyes":[-57.9,20.7],"nose":[-139.1,18.9],"far":[86.6,-51],"tip":[203.8,-27.8],"base":[180.5,-58.3],"near":[76.2,82.3],"width":415.95,"bounds":[-141,-79,204,86]},{"heart":[-0.6,-2.2],"eyes":[-17.3,59],"nose":[-66.4,123.7],"far":[24.5,-87.5],"tip":[105.2,-175],"base":[66.8,-176.8],"near":[90.9,-23.2],"width":378.9,"bounds":[-96,-186,105,128]},{"heart":[1.4,-1.8],"eyes":[-56.8,23.7],"nose":[-137.9,26.2],"far":[71.9,-113.4],"tip":[200.9,-50.9],"base":[173.5,-77.9],"near":[95.9,131.1],"width":409.53,"bounds":[-140,-131,201,133]},{"heart":[0.8,-2.1],"eyes":[-47.4,39.2],"nose":[-124.2,65.4],"far":[45.9,-118.3],"near":[127.2,117.7],"tip":[168.4,-87.9],"base":[131.8,-110.7],"width":347.78,"bounds":[-127,-130,170,122]},{"heart":[0.9,-2.1],"eyes":[-50.6,34.9],"nose":[-129.5,54.3],"far":[69.3,-81.8],"near":[114.9,79.5],"tip":[-25.6,-131.4],"base":[15.4,-144.7],"width":310.73,"bounds":[-132,-150,152,89]},{"heart":[0.6,-2.2],"eyes":[-44.5,42.4],"nose":[-119.4,73.9],"far":[47.7,-107.1],"near":[133.6,91.9],"tip":[-132.6,-90],"base":[-95.3,-111.6],"width":331.97,"bounds":[-133,-147,162,100]},{"heart":[0.2,-2.3],"eyes":[-36.5,49.5],"nose":[-104.7,93.5],"far":[-20.2,-149.6],"near":[142.8,137.6],"tip":[-190.8,-14.8],"base":[-149.4,-26.7],"width":389.27,"bounds":[-191,-153,185,141]},{"heart":[0,-2.3],"eyes":[-32,52.5],"nose":[-96.2,102.3],"far":[-46.8,-151],"near":[150.3,128.5],"tip":[-176.2,68.5],"base":[-145.7,38],"width":380.87,"bounds":[-176,-153,187,132]},{"heart":[0.4,-2.2],"eyes":[-40.7,46.2],"nose":[-112.5,84],"far":[18.4,-131.3],"near":[142.8,95.1],"tip":[-83.8,-75.5],"base":[-79.3,-118.3],"width":341.35,"bounds":[-116,-149,167,103]},{"heart":[0.9,-2.1],"eyes":[-49.4,36.7],"nose":[-127.5,58.8],"far":[-0.6,-162.3],"tip":[188.2,-81.3],"base":[157.7,-104.8],"near":[73.2,148.5],"width":383.34,"bounds":[-130,-165,188,149]},{"heart":[-0.3,-2.3],"eyes":[-24.4,56.5],"nose":[-81,114.7],"far":[0,-118.3],"tip":[153.9,-116.7],"base":[120.8,-136.4],"near":[157.3,31.7],"width":326.53,"bounds":[-110,-144,160,120]},{"heart":[-0.3,-2.3],"eyes":[-24.4,56.5],"nose":[-81,114.7],"far":[27.7,-91.9],"tip":[146.3,-132.6],"base":[111.1,-148],"near":[100.7,-8.9],"width":319.12,"bounds":[-100,-156,146,120]},{"heart":[-0.7,-2.2],"eyes":[-13.2,60.1],"nose":[-57.7,128],"far":[30.5,-77.5],"tip":[130.1,-141.8],"base":[94.1,-155.4],"near":[54.8,-36.3],"width":333.94,"bounds":[-91,-163,130,132]},{"heart":[1.3,-1.9],"eyes":[-56.3,24.6],"nose":[-137.4,28.6],"far":[50.7,-147.2],"tip":[201.2,-44.4],"base":[175.3,-72.8],"near":[97.4,153.8],"width":410.02,"bounds":[-139,-159,201,155]},{"heart":[0.8,-2.1],"eyes":[-48.7,37.5],"nose":[-126.4,61],"far":[28.8,-145.2],"tip":[186.7,-84.6],"base":[155.8,-107.6],"near":[112.7,174.6],"width":380.38,"bounds":[-129,-156,186,176]},{"heart":[-0.2,-2.3],"eyes":[-27.3,55.1],"nose":[-86.9,110.3],"far":[11.2,-112.2],"tip":[149.6,-131.4],"base":[114.4,-146.8],"near":[134.3,20.6],"width":316.65,"bounds":[-104,-155,149,116]},{"heart":[0.7,-2.2],"eyes":[-46,40.9],"nose":[-121.9,69.7],"far":[44.9,-112.1],"near":[121.6,80.2],"tip":[-167.4,-47.6],"base":[-124.3,-47.6],"width":342.34,"bounds":[-167,-119,156,91]},{"heart":[0.3,-2.3],"eyes":[-38.2,48.2],"nose":[-107.9,89.8],"far":[16.1,-130.2],"near":[156.4,95.7],"tip":[-198.9,11.5],"base":[-156.3,4.7],"width":405.08,"bounds":[-199,-136,170,105]},{"heart":[0.1,-2.3],"eyes":[-34.7,50.8],"nose":[-101.4,97.1],"far":[8.4,-129.1],"near":[143.3,117.6],"tip":[-178.9,84.2],"base":[-144,58.8],"width":369.02,"bounds":[-179,-133,181,122]},{"heart":[1.1,-2],"eyes":[-52.4,32.3],"nose":[-132.1,47.4],"far":[47.9,-130.8],"near":[113.3,120.6],"tip":[-170.2,-100.1],"base":[-143.6,-66.1],"width":349.26,"bounds":[-171,-141,166,124]},{"heart":[0.6,-2.2],"eyes":[-44.5,42.4],"nose":[-119.4,73.9],"far":[6.1,-152.5],"tip":[174.9,-108.3],"base":[141.1,-126.7],"near":[123.8,169],"width":374.95,"bounds":[-123,-159,184,171]}],[{"heart":[1.7,8.6],"eyes":[-50.6,47.4],"nose":[-109.7,71.6],"far":[26.4,-150.2],"tip":[29.4,-51.6],"base":[86,-136.1],"near":[167.2,63],"width":371.98,"bounds":[-120,-158,182,144]},{"heart":[2.2,8.5],"eyes":[-48.1,50],"nose":[-105.8,77.3],"far":[12.4,-153.9],"tip":[27.6,-53.9],"base":[82.6,-139.3],"near":[166.1,33.7],"width":373.46,"bounds":[-117,-160,183,121]},{"heart":[2.6,8.4],"eyes":[-45.4,52.5],"nose":[-101.6,82.7],"far":[-6.3,-156.8],"tip":[26,-56.5],"base":[81.1,-141.9],"near":[149,-9.5],"width":339.87,"bounds":[-114,-163,166,98]},{"heart":[1.3,8.7],"eyes":[-53,44.7],"nose":[-113.3,65.8],"far":[42.3,-141.2],"tip":[31.1,-49.3],"base":[89.1,-132.7],"near":[160.1,77.9],"width":353.7,"bounds":[-123,-153,173,151]},{"heart":[0.8,8.8],"eyes":[-55.3,41.9],"nose":[-116.6,59.8],"far":[55.4,-133.7],"tip":[32.2,-46.5],"base":[90.2,-129.9],"near":[155.7,95.6],"width":354.2,"bounds":[-125,-151,173,163]},{"heart":[-0.1,8.8],"eyes":[-59.4,35.9],"nose":[-122.2,47.3],"far":[87.8,-83.8],"tip":[41.7,-45.4],"base":[119.3,-111],"near":[136.2,23.4],"width":381.37,"bounds":[-130,-129,187,101]},{"heart":[-0.9,8.8],"eyes":[-62.3,30.5],"nose":[-125.8,36.4],"far":[90.2,-93.5],"tip":[45.5,-41.6],"base":[128.5,-100.2],"near":[140,58.3],"width":389.77,"bounds":[-133,-117,191,126]},{"heart":[2.3,8.5],"eyes":[-47.2,50.8],"nose":[-104.4,79.1],"far":[2.3,-159.1],"tip":[23.2,-50.9],"base":[64.3,-143.9],"near":[169.5,70.3],"width":375.44,"bounds":[-119,-167,184,149]},{"heart":[3.6,8],"eyes":[-38.7,57.6],"nose":[-90.7,94.5],"far":[10.1,-141.7],"tip":[20.2,-60.6],"base":[69.2,-149.6],"near":[169.5,27.8],"width":378.9,"bounds":[-113,-171,186,117]},{"heart":[-0.3,8.8],"eyes":[-60,34.8],"nose":[-123,45.1],"far":[85.7,-91.8],"tip":[40.8,-44],"base":[116.1,-112.2],"near":[136.1,16.5],"width":379.89,"bounds":[-130,-130,186,99]},{"heart":[3.6,8],"eyes":[-38.7,57.6],"nose":[-90.7,94.5],"far":[-44.2,-160.6],"tip":[22.9,-63],"base":[81,-146.5],"near":[167.6,72.6],"width":367.04,"bounds":[-122,-167,180,144]},{"heart":[2.3,8.5],"eyes":[-47.2,50.8],"nose":[-104.4,79.1],"far":[21,-141.2],"tip":[27.5,-55.2],"base":[84.1,-139.6],"near":[112.1,-47.7],"width":343.82,"bounds":[-116,-161,168,96]},{"heart":[-0.7,8.8],"eyes":[-61.7,31.6],"nose":[-125.2,38.6],"far":[32.3,-167.1],"tip":[37.7,-38.9],"base":[104.1,-115.9],"near":[116.8,136.1],"width":370.5,"bounds":[-132,-173,182,176]},{"heart":[0.8,8.8],"eyes":[-55.3,41.9],"nose":[-116.6,59.8],"far":[91.5,-46.4],"tip":[32.7,-46.8],"base":[92.1,-129.3],"near":[97.9,-41],"width":356.17,"bounds":[-125,-150,174,84]},{"heart":[-2.4,8.5],"eyes":[-66.6,19.3],"nose":[-130.2,14],"far":[105.5,-42],"tip":[43.3,-30.6],"base":[121,-96.2],"near":[116.9,29.6],"width":384.83,"bounds":[-136,-114,189,86]},{"heart":[5.5,6.9],"eyes":[-23.6,65.2],"nose":[-65.2,113.6],"far":[43.2,-97.1],"tip":[1.3,-55.3],"base":[1,-157],"near":[70.6,-85.2],"width":394.71,"bounds":[-91,-194,108,118]},{"heart":[-1.9,8.6],"eyes":[-65.5,22.7],"nose":[-129.3,20.8],"far":[91.6,-107],"tip":[39,-31.3],"base":[106.8,-107.1],"near":[132.7,68],"width":373.96,"bounds":[-135,-126,183,129]},{"heart":[0.7,8.8],"eyes":[-56,40.9],"nose":[-117.6,57.7],"far":[66.9,-117],"near":[150.3,47.9],"tip":[72.2,-43.2],"base":[123.5,-116.5],"width":355.68,"bounds":[-126,-128,174,124]},{"heart":[-0.1,8.8],"eyes":[-59.4,35.9],"nose":[-122.2,47.3],"far":[90,-77.6],"near":[133.9,11.3],"tip":[-25.2,-108.1],"base":[58.3,-140.1],"width":318.14,"bounds":[-130,-155,151,96]},{"heart":[1.3,8.7],"eyes":[-53,44.7],"nose":[-113.3,65.8],"far":[68.8,-106.5],"near":[148.3,20.9],"tip":[-135.7,-87.6],"base":[-65.2,-142.7],"width":335.43,"bounds":[-136,-164,162,107]},{"heart":[2.8,8.4],"eyes":[-44.5,53.2],"nose":[-100.1,84.5],"far":[-0.3,-155],"near":[166.7,66.8],"tip":[-161.1,22.9],"base":[-150.2,-65.9],"width":367.54,"bounds":[-175,-160,180,142]},{"heart":[3.5,8.1],"eyes":[-39.7,56.9],"nose":[-92.4,92.9],"far":[-27.9,-158.8],"near":[170.8,57.3],"tip":[-139.7,71.2],"base":[-158.3,-16.4],"width":376.92,"bounds":[-177,-162,185,136]},{"heart":[2,8.6],"eyes":[-48.9,49.2],"nose":[-107.1,75.4],"far":[39.1,-133.8],"near":[155.1,22.9],"tip":[-136.4,-50.5],"base":[-81.3,-121],"width":346.79,"bounds":[-137,-158,170,110]},{"heart":[0.2,8.8],"eyes":[-58.1,37.9],"nose":[-120.4,51.5],"far":[18.7,-164],"tip":[33.4,-42.7],"base":[91.4,-126.1],"near":[125.6,105.2],"width":356.67,"bounds":[-128,-168,175,143]},{"heart":[4.6,7.5],"eyes":[-31.4,61.9],"nose":[-78.6,104.8],"far":[19.5,-126.2],"tip":[15.1,-65.3],"base":[62.5,-155.2],"near":[143.5,-39.2],"width":362.1,"bounds":[-107,-177,163,110]},{"heart":[4.6,7.5],"eyes":[-31.4,61.9],"nose":[-78.6,104.8],"far":[47.3,-99.4],"tip":[12.3,-62.1],"base":[48.4,-157.1],"near":[87.4,-73.5],"width":368.52,"bounds":[-95,-181,142,110]},{"heart":[5.9,6.5],"eyes":[-19,66.7],"nose":[-57.1,117.9],"far":[48.6,-88.2],"tip":[2.7,-67.5],"base":[33.8,-164.3],"near":[28,-94.1],"width":386.31,"bounds":[-87,-189,129,122]},{"heart":[-1.8,8.6],"eyes":[-65.1,23.9],"nose":[-128.9,23.1],"far":[70.5,-142.6],"tip":[40.5,-33.2],"base":[112.2,-105.3],"near":[135.7,88.6],"width":378.4,"bounds":[-135,-154,185,148]},{"heart":[0.4,8.8],"eyes":[-57.4,38.9],"nose":[-119.5,53.6],"far":[49.6,-144.2],"tip":[32.7,-43.2],"base":[89.2,-127.7],"near":[149.4,106.6],"width":354.2,"bounds":[-128,-155,173,169]},{"heart":[4.2,7.8],"eyes":[-34.6,60.2],"nose":[-83.9,100.6],"far":[30.9,-119.3],"tip":[14.4,-59.9],"base":[50.5,-155],"near":[124.8,-48],"width":364.08,"bounds":[-102,-178,144,108]},{"heart":[1,8.8],"eyes":[-54.6,42.8],"nose":[-115.5,61.8],"far":[65.8,-111.8],"near":[139.2,12.1],"tip":[-169,-11.7],"base":[-101.5,-70.4],"width":345.31,"bounds":[-169,-122,152,98]},{"heart":[2.5,8.5],"eyes":[-46.3,51.7],"nose":[-103,80.9],"far":[36.9,-133.2],"near":[162.4,20.6],"tip":[-164.1,18],"base":[-161,-71.5],"width":375.93,"bounds":[-184,-141,179,113]},{"heart":[3.1,8.3],"eyes":[-42.6,54.8],"nose":[-97.1,87.9],"far":[28.9,-133.6],"near":[164.2,47.9],"tip":[-156.6,54.1],"base":[-169,-34.5],"width":384.83,"bounds":[-189,-140,178,126]},{"heart":[-0.6,8.8],"eyes":[-61.2,32.7],"nose":[-124.5,40.8],"far":[68.3,-128],"near":[142,53.3],"tip":[-154.1,-27.1],"base":[-141.6,-115.7],"width":342.34,"bounds":[-167,-141,154,124]},{"heart":[1.3,8.7],"eyes":[-53,44.7],"nose":[-113.3,65.8],"far":[26.8,-154.1],"tip":[27.1,-45.5],"base":[71.4,-137.1],"near":[157,99.7],"width":344.81,"bounds":[-123,-162,169,166]}]];
const names=['Glide','Upstroke','Wings high','Downstroke','Full span','Draw charge','Heart open','Release','Recoil','Sweep back','First cut','Bank','Return cut','Tuck','Rise','Dive','Pull up','Wind tail','Tail poised','Uncoil','Strike','Follow through','Recover','Guard','Reel','Sinking','Grounded','Victory','Spread','Spiral','Jab','Pierce','Break','Heavy','Thunderhead'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Phantarc glides in place as its heart flickers.',''],
 ['physical','Wraith Lash','tail',1,20,100,5,1,'Standard whips its tail across. Radiant hooks down from above.','T'],
 ['energy','Heartbolt','bolt',1,-35,95,5,1,'A bolt from the rib cage has a 20% chance to paralyse.','B'],
 ['jab','Quick Jab','tail',0,5,100,5,.60,'A short, sharp tail jab takes priority.','J'],
 ['slam','Surge Slam','leap',1,10,80,12,1.5,'A heavy diving strike lands late in the turn.','D'],
 ['breaker','Rift Breaker','bolt',1,-55,90,5,1.55,'A concentrated blast punches through the target’s defences.','B'],
 ['spark','Signal Tap','slash',5,30,100,5,.65,'A glancing wing strike restores 30 Signal.','W'],
 ['wave','Energy Ripple','bolt',10,10,95,5,.55,'A pulse of electricity restores 10 Signal.','B'],
 ['cleave','Shroud Scythe','slash',15,-15,100,20,1.20,'Two spectral wing cuts cross with a 20% chance of a critical hit.','RL'],
 ['dash','Flash Strike','slash',20,-20,95,5,1.10,'A wing skims the ground in a priority strike.','U'],
 ['breach','Guard Split','tail',30,-25,100,5,1.05,'A bone barb strikes through the target’s guard.','T'],
 ['rush','Pulse Rush','bolt',40,-40,90,5,.85,'Two quick bursts of lightning take priority.','BB'],
 ['special','Grave Dive','leap',50,20,0,0,1.10,'Phantarc folds its wings, dives and cuts back up for 20 Signal.','DU'],
 ['burst','Chain Lightning','bolt',60,-55,85,10,1.23,'Drains up to 12 enemy Signal with a 20% chance to paralyse.','BBB'],
 ['crash','Titan Crash','leap',80,-65,80,15,2.4,'A steep dive ends in a ground-shaking impact.','D'],
 ['surge','Deadstorm','surge',0,0,0,0,2.05,'Three lightning strikes lower the target’s Speed by one stage.','BBB'],
 ['guard','Guard','guard',0,30,0,0,0,'Phantarc folds its wings behind a shield of spectral ribs.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'The impact knocks Phantarc out of its glide.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Light returns to the heart as Phantarc recovers HP.',''],
 ['win','Victory','win',0,0,0,0,0,'Phantarc rises and spreads its wings.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The heart fades as Phantarc sinks to the ground.',''],
 ['role','Power Strike','tail',0,-40,0,0,1.45,'Standard lashes upwards. Radiant drives its hooked barb down.','T']
];

const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={8:[0,225],11:[0,210],12:[0,510],13:[0,165,365],15:[0,175,385]};
const ends=[2100,1270,1360,814,1190,1130,950,1080,1390,948,1060,1260,1660,1430,1550,3330,1325,760,1212,2400,2312,1190];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],13:['Resonance Burst'],8:['Razor Arc']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=(r,k)=>anchors[+r][k].width;
const mint=['#d1ffe8','#47fcd3','#1089aa'],sky=['#d1fcff','#65dfff','#4274e7'],gold=['#fff2ad','#ffba48','#ee6541'],whitecap='#f4ffff';
function place(c,x,y,a,angle,size,fn) {
 if(a<.002||size<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.globalAlpha*=clamp(a);fn();c.restore();
}
function point(c,pts,color,stroke=0){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c[j?'lineTo':'moveTo'](pts[j],pts[j+1]);
 c.closePath();
 if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function oval(c,x,y,w,h,col,st=0,rot=0){
 if(w<.01||h<.01)return;
 c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);
 if(st){c.strokeStyle=col;c.lineWidth=st;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,color,opacity='99'){
 if(r<=0)return;
 const t=c.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,color+opacity);t.addColorStop(1,color+'00');
 c.fillStyle=t;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,a,rad,col,r=0){
 place(c,x,y,a,r,rad,()=>{
  point(c,[-1,0,-.19,-.19,0,-1.4,.19,-.19,1,0,.19,.19,0,1.4,-.19,.19],col);
  point(c,[-.75,0,-.11,-.11,0,-1.2,.11,-.11,.75,0,.11,.11,0,1.2,-.11,.11],white)
 })
}
function lines(c,x,y,t,col,n=1){
 if(!t)return;
 place(c,x,y,t,0,1,()=>{
  for(let j=0;j<8;j++){
   let dy=(j-3.5)*29,b=(95+100*random(j+22))*n;
   const grad=c.createLinearGradient(-b,0,0,0);grad.addColorStop(0,col[1]+'00');grad.addColorStop(1,(j%2?col[1]:white)+'af');
   point(c,[-12,dy+1,-b,dy+6,-12,dy+7,26,dy+4],grad)
  }
 })
}
function mend(c,x,y,a,t){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   oval(c,0,119,111,23,'#72ffdb',3);
   for(let j=0;j<8;j++){
    const p=(t/840+j/8)%1,dy=122-p*243,dx=(j%2?1:-1)*(46+85*random(j+26));
    place(c,dx,dy,Math.sin(Math.PI*p),0,.75+.4*random(j),()=>{
     halo(c,0,0,25,'#2cedb0');
     point(c,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3], '#acffe3')
    })
   }
 })
}


const mix=(x,y,v)=>x+(y-x)*v;
function line(c,p,colour,w){
 c.lineWidth=w;c.strokeStyle=colour;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()
}
function gather(c,x,y,t,a,col,n=1){
 place(c,x,y,a,0,n,()=>{
   halo(c,0,0,66,col[1]);oval(c,0,0,18,18,col[0]+'a2');star(c,0,0,.95,17,col[0],t/316);
   for(let j=0;j<8;j++){
    const u=(t/550+j/8)%1,z=j*2.4+t/500,r=87-66*u;
    star(c,r*Math.cos(z),r*Math.sin(z),Math.sin(u*Math.PI),6,col[0],z)
   }
 })
}
function burst(c,x,y,t,col,size=1){
 if(t<0||t>327)return;
 const v=t/327,p=1-(1-v)**3;
 place(c,x,y,1-ease(v,.42,1),0,size,()=>{
   halo(c,0,0,95*(1-v),col[1]);star(c,0,0,1-clamp(3*v),48-97*v,col[0],.53);
   if(v<.8)oval(c,0,0,15+92*p,15+87*p,col[0],3*(1-v));
   for(let i=0;i<14;i++){
    let b=2.398*i,r=25+(58+random(i+35)*53)*p;
    let u=r*Math.cos(b),w=r*Math.sin(b)*.81+40*v*v;
    if(i%3===0)star(c,u,w,1-v,9,col[0],b+t/130);
    else place(c,u,w,1,b+.26*v,1-v*.76,()=>{
     point(c,[-11,0,9,-5,30,0,7,5],col[1]);point(c,[-9,0,7,-2,27,0,7,2],white)
    })
   }
 })
}
// Shape-preserving cubic timing, using the preceding and following key velocities.
function track(t,keys){
 let j=0;while(j<keys.length-2&&t>keys[j+1][0])j++;
 const a=keys[j],b=keys[j+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,k)=>{
  let i=k+1;
  function slope(p){
    if(!p||p===keys.length-1)return 0;
    const [l,s,r]=[keys[p-1],keys[p],keys[p+1]];
    const x=(s[i]-l[i])/(s[0]-l[0]),y=(r[i]-s[i])/(r[0]-s[0]);
    return x*y<=0?0:2*x*y/(x+y);
  }
  return v+(b[i]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(j)-u*slope(j+1))
 })
}

const volts=['#fffbc6','#ffda43','#f28519'],souls=['#d8fffb','#72ffbc','#008999'];
const ion=['#dcffff','#39e9ff','#3560ff'],veil=['#f1e1ff','#b18aff','#652ce8'];
const {sin,cos,PI}=Math;
function arcBolt(c,x,y,X,Y,p,t,a=1,w=1,branch=true){
 const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy);if(a<=.01||d<1)return;
 const seed=Math.floor(t/49)*24+Math.floor(y);
 place(c,x,y,a,Math.atan2(dy,dx),1,()=>{
  const n=Math.max(5,Math.min(21,Math.ceil(d/22))),pts=[[0,0]];
  for(let j=1;j<n;j++) {
   const q=j/n,v=(random(seed+j)-.5)*Math.min(d*.34,45)*sin(PI*q)**.53;
   pts.push([(q+(.5-random(seed-j))*.94/n)*d,v])
  }
  pts.push([d,0]);
  for(const [cl,lineWidth] of [[p[2]+'45',27],[p[1]+'78',13],[p[1],6.5],[white,3.2]])line(c,pts,cl,lineWidth*w);
  if(branch)for(let j=3;j<n;j+=4){
    let [xx,yy]=pts[j],b=(j%8===3?1:-1)*Math.min(d*.22,64),z=Math.min(68,d*.25);
    const nodes=[[xx,yy],[xx+.2*z,yy+.45*b],[xx+.5*z,yy+.39*b],[xx+z,yy+b]];
    line(c,nodes,p[1]+'cd',3*w);line(c,nodes,p[0],1.1*w);
  }
 })
}
// Narrow cel-shaded crescent, traced from one wing edge across the target.
function blade(c,x,y,angle,t,p,s=1,span=227){
 if(t < -116 || t>span)return;
 const u=clamp((t+116)/(span+116)),a=pulse(t,-116,-28,58,span),d=ease(t,-116,66);
 place(c,x-130*(1-d)+37*u,y,a,angle,s*(.52+.48*d),()=>{
   function edge(off,w,h,cl){
    c.beginPath();c.moveTo(off-77,-h);c.bezierCurveTo(off+60,-h*.51,off+56,h*.58,off-77,h);
    c.bezierCurveTo(off+33-w,h*.47,off+38-w,-h*.51,off-77,-h);c.fillStyle=cl;c.fill()
   }
   edge(3,31,145,p[2]+'96');edge(0,17,151,p[1]);edge(-1,-1,146,white);
   edge(-44,-8,114,p[1]+'af');
   for(let j=0;j<7;j++) {
     const dy=(j-3)*37,v=-(dy*dy*.005+53+54*u*random(j+19));
     point(c,[v+18,dy,v-37*random(j+7),dy+6,v-8,dy-4],p[j%2]+'c5')
   }
 });
}
function shock(c,x,y,t,p,n=1){
 if(t<0||t>487)return;
 const f=t/487,h=1-(1-f)**3;
 place(c,x,y,1-ease(f,.19,1),0,n,()=>{
   oval(c,0,0,19+157*h,3+29*h,p[1],3.9-3*f);
   oval(c,0,0,11+117*h,2+21*h,p[0],2.1-1.9*f);
   for(let j=0;j<12;j++){
     const z=j*2.4,r=(26+115*random(j))*h;
     let a=r*cos(z),b=r*.18*sin(z)-(36+38*random(j+4))*4*f*(1-f);
     place(c,a,b,1,z+t*.01,1-f,()=>point(c,[-4,0,0,-13,5,-2,0,10],p[j%2]))
   }
 })
}
function orb(c,x,y,t,p,n=1){
 place(c,x,y,1,0,n,()=>{
  halo(c,0,0,76,p[1]);oval(c,0,0,25,25,p[1],2);oval(c,0,0,14,14,white);
  star(c,0,0,1,37,p[0],t/200);star(c,0,0,.8,24,p[1],-t/200);
  for(let j=0;j<3;j++){let angle=t*.019+j*tau/3;arcBolt(c,0,0,cos(angle)*36,sin(angle)*36,p,t,.9,.46,false)}
 })
}
function discharge(c,src,t,i,j,p,v){
 const [x,y]=src,dx=(i===13?[736,871,808][j]:i===11?723+j*64:751),dy=(i===13?[371,329,407][j]:i===11?339+j*49:369);
 let hold=i===2||i===5?163:72,life=hold+130,w=i===5?1.27:i===7?.7:i===11?.63:1;
 if(t>=-185&&t<life){
  let f=ease(t,-185,0),u=mix(x,dx,f),l=mix(y,dy,f);
  if(i===13&&j>0)l+=(j===1?-56:31)*sin(f*PI);
  let a=pulse(t,-185,-86,hold,life);
  if(i===7){
    for(let q=0;q<3;q++)place(c,u-36*q,l,a*(1-q*.23),.08,1,()=>{
      oval(c,0,0,13+q*3,49+q*13,p[1],4);oval(c,0,0,10+q*3,47+q*13,white,1.5)
    })
  }else{
    if(i===5)place(c,x,y,a,Math.atan2(l-y,u-x),1,()=>{
     let d=Math.hypot(u-x,l-y);
     point(c,[0,0,d*.65,-36,d*.53,-9,d+54,0,d*.49,17,d*.7,33],v[1]+'ba');
     point(c,[0,0,d*.69,-11,d+54,0,d*.49,10],white)
    });
    arcBolt(c,x,y,u,l,p,t,a,w,true);
    if(i===2||i===13)arcBolt(c,x,y-4,u+3,l+5,i===13?v:p,t+171,a*.72,.5,false)
  }
  if(t<66)orb(c,u,l,t,p,w*(.58+.55*f))
 }
 burst(c,dx,dy,t,p,w);
 if(i===13&&j===2&&t>=0&&t<485){
  for(let h=0;h<6;h++){
   let f=clamp((t-15*h)/386),u=mix(dx,x,f),z=mix(dy,y,f)+32*sin(f*PI+h);
   star(c,u,z,sin(f*PI),9,v[1],t/180)
  }
 }
}
function downbolt(c,x,y,t,j,p,v){
 if(t< -120||t>476)return;
 let a=pulse(t,-120,-10,126,286),z=j===2?1.48:1,xx=x+(j===0?-134:j===1?118:-21),dy=mix(203,y,ease(t,-112,0));
 place(c,xx,207,a,0,1,()=>{
   oval(c,0,0,77,14,v[1],3);oval(c,0,0,52,9,p[0],2);halo(c,0,0,48,p[1])
 });
 arcBolt(c,xx,209,mix(xx,x,ease(t,-112,0)),dy,p,t,a,1.6*z,true);
 if(t>0){arcBolt(c,xx,211,x+10,y-4,v,t+203,a*.85,.92*z);shock(c,x,504,t,p,.87*z);burst(c,x,y,t,p,1.1*z)}
}
function barrier(c,x,y,ms,v,p){
 const f=pulse(ms,36,202,864,1123),d=pulse(ms,491,520,565,726);
 place(c,x,y,f,0,.53+f*.47,()=>{
   halo(c,0,0,120+16*d,v[1],'6b');oval(c,0,0,43,123,v[1]+'32');oval(c,0,0,43,123,v[0],3.2);
   for(let j=-2;j<=2;j++){
    let yy=37*j,z=1-.10*Math.abs(j);
    place(c,0,yy,1,0,z,()=>{
     c.beginPath();c.moveTo(-77,-20);c.quadraticCurveTo(3,-28,42,8);c.quadraticCurveTo(-16,-11,-77,-20);
     c.fillStyle='#dfcbd0';c.fill();c.strokeStyle=v[0];c.lineWidth=2;c.stroke()
    })
   }
   arcBolt(c,6,-101,7,101,p,ms,.72,.74,false);burst(c,27,0,ms-520,v,.71)
 })
}

// All times in milliseconds. The engine resolves one action per clip even for a flurry.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],t=ms-m.land,last=m.hits.at(-1)||0,a=anchors[+r],p=r?ion:volts,v=r?veil:souls;
 const base=365,under=[],above=[];
 let x=300,y=base,k=0,ghost=0;
 const local=(part,s=1,j=k)=>[x-s*a[j][part][0],y+a[j][part][1]];
 function choose(keys,clock=ms){let d=0;for(let [f,j] of keys)if(clock>=f)d=j;k=d}
 function course(keys,clock=ms){[x,y]=track(clock,keys.map(([f,u,w=base])=>[f,u,w]))}
 function rush(f,angle=0){
  ghost=Math.max(ghost,f*.62);
  under.push(c=>place(c,x-11,y,.67*f,angle,1,()=>lines(c,0,0,1,v,1.05)))
 }
 function shine(where,f,tint=p,z=19){
  if(f<.001)return;
  above.push((c,sheet,scale)=>{const [u,w]=local(where,scale);place(c,u,w,f,0,1,()=>{halo(c,0,0,z*2,tint[1]);star(c,0,0,1,z,tint[0],ms/213)})})
 }
 if(ms<0||!i){
  const w=ms<0?0:ms%2100;
  choose([[160,1],[389,2],[788,1],[1030,0],[1260,3],[1481,4],[1788,3],[1960,0]],w);
  y-=10*sin(w*PI/1050);
  shine('heart',.76*pulse(w,30,456,559,1008),p,13);shine('tip',.8*pulse(w,970,1271,1346,1733),p,9)
 }else if(m.kind==='tail'){
  const quick=i===3,heavy=i===21,breaks=i===10,w=quick?.65:heavy?1.14:1;
  const contact=quick?30:breaks?32:heavy?(r?21:20):(r?20:31);
  const dx=734+a[contact].tip[0],dy=quick?356:breaks?388:heavy?(r?424:345):365;
  const cy=dy-a[contact].tip[1];
  const keys=quick?[[53,17],[162,18],[245,19],[317,30],[418,19],[488,18],[552,17],[666,0]]:
   heavy?(r?[[16,17],[88,18],[192,19],[268,33],[307,20],[335,21],[546,32],[641,31],[718,22],[802,18],[890,17],[989,1],[1070,0]]:
   [[12,17],[78,18],[153,19],[216,21],[272,32],[311,31],[334,20],[409,33],[555,19],[645,22],[728,18],[839,17],[951,1],[1060,0]]):
   breaks?[[21,17],[112,18],[216,19],[266,30],[313,31],[334,32],[482,21],[556,20],[640,22],[752,17],[895,0]]:
   r?[[23,17],[91,18],[197,19],[272,33],[324,20],[472,21],[566,20],[632,22],[712,18],[797,17],[952,0]]:
    [[22,17],[80,18],[151,19],[207,22],[249,30],[318,31],[450,20],[555,19],[676,18],[787,17],[962,0]];
  choose(keys);
  course([[0,300],[115,280,heavy?370:352],[206,337,heavy&&!r?385:339],[305,dx-37,cy+(r?-13:9)],[340,dx,cy],[404,dx+6,cy],[494,dx-27,cy+2],[635,412,348],[857,304,355],[1027,300]],quick?ms<340?ms:340+(ms-340)*1.78:ms);
  rush(pulse(t,-175,-73,-40,43)*.72);
  shine('tip',pulse(t,-295,-136,103,336),p,13*w);
  above.push((c,sheet,s)=>{
   const [xx,yy]=local('tip',s),[bx,by]=local('base',s);
   const power=pulse(t,-126,-34,51,168);
   if(power>0){
    const sweep=r?[xx-39,Math.max(161,yy-128),xx+9,Math.max(163,yy-63),xx,yy]:[xx-(heavy?160:105),yy+(heavy?99:9),xx-(heavy?99:63),yy+(heavy?105:-12),xx,yy];
    place(c,0,0,power,0,1,()=>{
     const [ax,ay,hx,hy,tx,ty]=sweep;
     for(const [z,col] of [[27,v[1]+'93'],[13,v[0]+'cc'],[6,white]]){
      c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(hx,hy,tx,ty);c.quadraticCurveTo(hx-(r?z:0),hy+(r?0:z),ax,ay);c.fillStyle=col;c.fill()
     }
    });
    arcBolt(c,bx,by,xx,yy,p,t,power*.9,.52,false)
   }
   burst(c,734,dy,t,v,.82*w);
   if(heavy&&r)shock(c,735,499,t,p,.89);
   if(heavy&&!r)blade(c,752,371,.92,t-15,p,.84);
   if(breaks)for(let j=0;j<5;j++){
      const u=clamp(t/380),b=j*1.23;
      place(c,741+cos(b)*(14+90*u),389+sin(b)*(14+96*u)+39*u*u,Number(t>=0)*(1-u),b+u,1,()=>point(c,[-9,-17,8,-12,14,7,-11,14],'#c1daee'))
   }
  });
 }else if(m.kind==='bolt'){
  const chain=i===13,pair=i===11,beam=i===5,ripple=i===7;
  const strength=beam?1.12:ripple?.64:1;
  choose([[24,5],[117,6],[268,7],[388,8],[466,chain||pair?6:1],[528,chain||pair?7:1],[663,chain?6:pair?8:0],[702,chain?7:1],[822,chain?8:0],[937,1],[1090,0]]);
  course([[0,300],[139,282,344],[233,314,336],[342,327,356],[441,298,352],[596,314,344],[702+last*.4,304,351],[915+last,300]]);
  const glow=pulse(ms,0,145,360+last,610+last);
  above.push((c,sheet,s)=>{
    const src=local('heart',s);
    gather(c,...src,ms,glow,p,strength*.86);
    if(glow>.02)for(const part of ['far','near']){
      const pt=local(part,s);
      arcBolt(c,...pt,...src,p,ms,.64*glow,.44,false)
    }
    m.hits.forEach((h,j)=>discharge(c,chain&&j===1?[741,369]:chain&&j===2?[870,329]:src,t-h,i,j,p,v))
  })
 }else if(m.kind==='slash'){
  const twin=i===8,fast=i===9;
  choose(twin?[[14,9],[127,11],[248,10],[388,11],[468,9],[520,12],[671,11],[770,2],[915,1],[1115,0]]:
    [[28,9],[143,13],[260,fast?11:10],[433,11],[578,2],[729,1],[838,0]]);
  course(twin?[[0,300],[115,277,351],[210,411,334],[340,604,365],[396,580,365],[470,540,343],[565,621,337],[642,604,338],[755,538,351],[960,350,332],[1150,300]]:
    [[0,300],[132,282,350],[226,398,fast?407:344],[340,fast?655:597,fast?409:368],[428,608,fast?413:364],[610,407,345],[843,300]]);
  rush(Math.max(pulse(t,-190,-89,5,102),twin?pulse(t,111,172,230,288):0),fast?-.15:0);
  shine('far',pulse(t,-235,-134,0,97),v,12);
  shine('near',pulse(t,-99,5,214,296),v,12);
  above.push(c=>{
    m.hits.forEach((h,j)=>{
     const q=t-h,u=j?773:738,z=fast?409:365;
     blade(c,u,z,fast?1.2:j?.82:-.77,q,v,twin?1:.86,twin?340:205);
     burst(c,u,z,q,v,.76);
     if(twin)for(let f=0;f<4;f++){
       const w=clamp((q+103-f*23)/254);
       star(c,575+212*w,362+Math.sin(w*PI+f*.73)*(j?94:-94),sin(w*PI),7,v[0],w*2)
     }
    })
  })
 }else if(m.kind==='leap'){
  const combo=i===12,crash=i===14;
  choose(combo?[[13,13],[71,14],[166,13],[229,29],[281,15],[429,25],[508,13],[634,11],[702,9],[777,16],[945,28],[1018,2],[1223,1],[1410,0]]:
   [[17,13],[78,14],[172,13],[225,29],[283,15],[490,25],[605,13],[782,16],[909,2],[1085,1],[1153,0]]);
  course(combo?[[0,300],[145,334,273],[219,461,314],[340,655,388],[406,667,391],[556,555,401],[674,508,409],[769,589,371],[850,649,318],[927,618,309],[1097,493,334],[1307,333,342],[1516,300]]:
   [[0,300],[142,331,crash?268:288],[204,435,307],[340,crash?687:653,394],[432,659,397],[612,550,395],[862,381,329],[1091,300]]);
  rush(pulse(t,-218,-100,7,99),.34);
  if(combo)rush(pulse(t,339,427,512,604),-.59);
  under.push(c=>{
    const f=pulse(t,-240,-54,-7,175);
    place(c,x,y,f,0,1,()=>{
     for(let j=0;j<6;j++){
      const z=(j-2.5)*25;
      point(c,[-281,z-87,-55,z-33,-6,z+42,-108,z-21],v[1]+'78');
      point(c,[-213,z-68,-50,z-18,-9,z+26],v[0])
     }
    });
    shock(c,729,503,t,p,crash?1.26:.94)
  });
  above.push(c=>{
    burst(c,729,crash?445:464,t,v,crash?1.14:.89);
    if(crash)for(let q=0;q<4;q++){
      let u=clamp(t/350);
      arcBolt(c,751,506,642+q*81,498-(q%2?107:69)*sin(u*PI),p,t,sin(u*PI),.75)
    }
    if(combo){blade(c,765,367,.77,t-510,v);burst(c,757,352,t-510,p,.87)}
  })
 }else if(i===15){
  choose([[95,1],[240,5],[380,6],[650,14],[900,5],[1145,6],[1494,2],[1734,34],[1933,7],[2070,8],[2170,7],[2274,8],[2382,34],[2643,2],[2870,1],[3090,0]]);
  course([[0,300],[373,286,390],[733,301,312],[1174,300,302],[1760,332,341],[2050,361,344],[2120,320,354],[2400,349,340],[2590,312,350],[2952,298,343],[3211,300]]);
  const f=pulse(ms,163,1422,2424,2731);
  under.push(c=>{
   place(c,x,y,f,0,1,()=>{
    halo(c,0,0,199,v[2]);for(let q=0;q<3;q++)oval(c,0,57*q-62,95+38*sin(ms/212+q),15,v[1]+'ab',2,-.2+q*.18);
    for(let j=0;j<21;j++){
     const z=j*2.4+ms/503,phase=(ms/1060+j/21)%1;
     star(c,cos(z)*(151-90*phase),143-phase*284,sin(PI*phase),5+random(j)*7,v[j%2],z)
    }
   })
  });
  above.push((c,sheet,s)=>{
    const heart=local('heart',s);
    gather(c,...heart,ms,f,p,1.32);
    if(f>.02){
     for(const part of ['far','near','tip'])arcBolt(c,...local(part,s),...heart,p,ms,f*.87,.66,false);
     const rise=pulse(ms,1357,1861,2413,2602);
     arcBolt(c,...heart,571,218,p,ms,rise,1);
     arcBolt(c,571,218,932,202,v,ms+43,rise,1.1,false)
    }
    m.hits.forEach((h,j)=>downbolt(c,[741,850,793][j],392,t-h,j,p,v));
    const z=clamp((t-last-78)/527);
    for(let j=0;j<3;j++)place(c,789,272+127*z+j*20,sin(z*PI),0,1,()=>point(c,[-21,-13,0,0,21,-13,21,-1,0,13,-21,-1],v[0]))
  })
 }else if(i===16){
   choose([[46,1],[145,23],[913,1],[1077,0]]);
   x-=18*pulse(ms,506,582,627,786);above.push(c=>barrier(c,x+139,y,ms,v,p))
 }else if(i===17){
   choose([[0,24],[199,11],[374,2],[575,0]]);x-=38*pulse(ms,0,65,130,343);y-=19*pulse(ms,0,51,111,321)
 }else if(i===18){
   choose([[34,5],[225,6],[699,1],[977,0]]);y-=18*pulse(ms,110,411,741,1036);
   above.push(c=>mend(c,x,y,pulse(ms,10,264,672,1046),ms));shine('heart',pulse(ms,118,439,753,1009),mint,23)
 }else if(i===19){
   choose([[54,13],[173,14],[413,27],[677,28],[893,27],[1150,4],[1333,3],[1574,0],[1863,1],[2132,0]]);
   y-=53*pulse(ms,64,327,417,829)+14*pulse(ms,850,1003,1275,1552);
   shine('heart',pulse(ms,230,525,1284,1882),p,28);shine('tip',pulse(ms,415,791,1172,1599),v,14);
   above.push(c=>{
    for(let j=0;j<11;j++)star(c,x+(j%2?1:-1)*(68+90*random(j)),y+53-random(j)*154,pulse(ms,259+j*67,425+j*67,617+j*69,1145+j*68),11,(j%2?p:v)[0],j+ms/599)
   })
 }else if(i===20){
   choose([[0,24],[202,25],[480,26]]);x-=33*pulse(ms,0,71,212,463);
   y+=27*ease(ms,154,492)-26*pulse(ms,0,72,141,367);
   under.push(c=>shock(c,x+51,513,ms-445,v,.52));
   above.push((c,sheet,s)=>{
    const [u,w]=local('heart',s);
    place(c,u,w,ease(ms,290,855)*.83,0,1,()=>{halo(c,0,0,88,'#07122d','ff');oval(c,0,0,20,25,'#1b1e3387')})
   })
 }
 // Respect the same fixed floor and the framing used by the battle sheet.
 const bounds=a[k].bounds;y=Math.min(524-bounds[3],Math.max(154-bounds[1],y));
 function draw(list){return(g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(under),over:draw(above)}
}

function localScale(g){
 const {a,d}=g.getTransform();
 return Math.abs(d/a)||1;
}
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Phantarc',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const width=sizeOf(radiant,s.k);return {ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet,localScale(g))],fx:[()=>s.over(g,sheet,localScale(g))]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
