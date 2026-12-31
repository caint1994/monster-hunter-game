// Frillure • Standard and Radiant battle animation
window.ScanbornRemakes.register('Frillure',function(images){
'use strict';
const atlas={std:[
  {"src":"std1","name":"Stalk","rect":[0,0,296,310],"pad":5,"width":106,"height":101,"ink":106,"hand":[-48.760000000000005,-12.12],"rear":[47.699999999999996,-8.079999999999997],"mouth":[-4.2399999999999975,-49.49]},
  {"src":"std1","name":"Unfurl","rect":[296,0,334,314],"pad":5,"width":115,"height":103,"ink":115,"hand":[-56.35,-27.810000000000002],"rear":[55.199999999999996,-20.599999999999994],"mouth":[-5.749999999999999,-52.53]},
  {"src":"std1","name":"Dip","rect":[630,0,294,280],"pad":5,"width":105,"height":92,"ink":105,"hand":[-44.1,-3.6800000000000033],"rear":[45.150000000000006,-3.6800000000000033],"mouth":[-5.249999999999999,-34.96]},
  {"src":"std1","name":"Feint","rect":[924,0,340,287],"pad":5,"width":114,"height":90,"ink":114,"hand":[-55.86,-13.500000000000002],"rear":[54.72,-7.199999999999997],"mouth":[-11.399999999999997,-35.1]},
  {"src":"std1","name":"Draw blade","rect":[0,314,294,308],"pad":5,"width":106,"height":103,"ink":106,"hand":[-44.519999999999996,-4.120000000000004],"rear":[50.879999999999995,-65.92],"mouth":[-9.540000000000003,-49.44]},
  {"src":"std1","name":"Bound","rect":[294,314,358,253],"pad":5,"width":118,"height":78,"ink":118,"hand":[55.459999999999994,-38.22],"rear":[56.64,-20.28],"mouth":[-34.220000000000006,-28.86]},
  {"src":"std1","name":"Backstep","rect":[652,314,307,313],"pad":5,"width":100,"height":100,"ink":100,"hand":[-49,-41],"rear":[24,-12],"mouth":[-1.0000000000000009,-48]},
  {"src":"std1","name":"Ambush","rect":[959,314,342,222],"pad":5,"width":119,"height":75,"ink":119,"hand":[-44.03,-5.2499999999999964],"rear":[57.12,-32.99999999999999],"mouth":[-24.990000000000002,-17.25]},
  {"src":"std1","name":"Cross guard","rect":[0,627,264,315],"pad":5,"width":90,"height":103,"ink":90,"hand":[-32.4,-51.5],"rear":[23.400000000000002,-52.53],"mouth":[-7.200000000000001,-52.53]},
  {"src":"std1","name":"Brace","rect":[264,627,272,305],"pad":5,"width":92,"height":99,"ink":92,"hand":[-39.56,-56.43000000000001],"rear":[28.520000000000003,-52.470000000000006],"mouth":[-5.52,-51.480000000000004]},
  {"src":"std1","name":"Root strike","rect":[536,627,274,301],"pad":5,"width":97,"height":98,"ink":97,"hand":[-36.86,-0.9800000000000009],"rear":[32.98,-1.9600000000000017],"mouth":[-5.819999999999999,-36.26]},
  {"src":"std1","name":"Gather","rect":[810,627,277,302],"pad":5,"width":95,"height":103,"ink":95,"hand":[-3.799999999999998,-15.450000000000003],"rear":[1.9000000000000017,-15.450000000000003],"mouth":[-5.7,-47.379999999999995]},
  {"src":"std2","name":"Blade jab","rect":[0,0,318,292],"pad":5,"width":109,"height":95,"ink":109,"hand":[-53.41,-34.199999999999996],"rear":[44.690000000000005,-4.750000000000004],"mouth":[4.360000000000004,-47.5]},
  {"src":"std2","name":"Leaf cut","rect":[318,0,377,279],"pad":5,"width":124,"height":86,"ink":124,"hand":[-60.76,-21.5],"rear":[57.03999999999999,-24.940000000000005],"mouth":[-2.480000000000002,-36.980000000000004]},
  {"src":"std2","name":"Low sweep","rect":[695,0,340,269],"pad":5,"width":124,"height":83,"ink":124,"hand":[-59.519999999999996,-3.320000000000003],"rear":[57.03999999999999,-16.599999999999998],"mouth":[0,-31.54]},
  {"src":"std2","name":"Backhand","rect":[1035,0,338,299],"pad":5,"width":115,"height":91,"ink":115,"hand":[-55.199999999999996,-29.119999999999994],"rear":[55.199999999999996,-42.769999999999996],"mouth":[-6.8999999999999995,-43.68]},
  {"src":"std2","name":"Cross cut","rect":[0,299,348,272],"pad":5,"width":120,"height":88,"ink":120,"hand":[-58.8,-44],"rear":[-57.599999999999994,-10.559999999999999],"mouth":[-3.600000000000003,-41.36]},
  {"src":"std2","name":"Rising blade","rect":[348,299,320,286],"pad":5,"width":110,"height":96,"ink":110,"hand":[-52.8,-81.6],"rear":[52.8,-18.239999999999995],"mouth":[6.600000000000006,-55.68000000000001]},
  {"src":"std2","name":"Windmill","rect":[668,299,293,263],"pad":5,"width":111,"height":98,"ink":111,"hand":[-31.080000000000002,-92.11999999999999],"rear":[34.410000000000004,-85.26],"mouth":[-8.880000000000003,-50.96]},
  {"src":"std2","name":"Diving cut","rect":[961,299,289,305],"pad":5,"width":103,"height":94,"ink":103,"hand":[-48.41,-5.640000000000005],"rear":[-23.689999999999998,-2.8200000000000025],"mouth":[-3.0900000000000025,-42.3]},
  {"src":"std2","name":"Landing","rect":[0,604,344,249],"pad":5,"width":115,"height":73,"ink":115,"hand":[-56.35,-2.9200000000000026],"rear":[-4.599999999999998,-0.7300000000000006],"mouth":[-4.599999999999998,-16.79]},
  {"src":"std2","name":"Inhale","rect":[344,604,269,295],"pad":5,"width":104,"height":102,"ink":104,"hand":[-40.56,-8.159999999999997],"rear":[42.64,-6.120000000000005],"mouth":[2.080000000000002,-53.04]},
  {"src":"std2","name":"Seed spit","rect":[613,604,338,288],"pad":5,"width":111,"height":91,"ink":111,"hand":[54.39,-31.849999999999998],"rear":[51.059999999999995,-18.199999999999996],"mouth":[-27.75,-43.68]},
  {"src":"std2","name":"Pollen fan","rect":[951,604,329,303],"pad":5,"width":110,"height":94,"ink":110,"hand":[-53.9,-26.320000000000004],"rear":[52.8,-22.56],"mouth":[-6.6,-47]},
  {"src":"std3","name":"Open trap","rect":[0,0,302,322],"pad":5,"width":110,"height":103,"ink":110,"hand":[-52.8,-30.900000000000006],"rear":[50.599999999999994,-15.450000000000003],"mouth":[-12.099999999999998,-50.47]},
  {"src":"std3","name":"Hinge","rect":[302,0,317,272],"pad":5,"width":115,"height":95,"ink":115,"hand":[-50.6,-13.3],"rear":[55.199999999999996,-18.999999999999996],"mouth":[-14.950000000000001,-49.4]},
  {"src":"std3","name":"Snap shut","rect":[619,0,322,242],"pad":5,"width":108,"height":85,"ink":108,"hand":[-51.839999999999996,-9.35],"rear":[51.839999999999996,-15.300000000000004],"mouth":[-37.8,-54.4]},
  {"src":"std3","name":"Lock","rect":[941,0,323,215],"pad":5,"width":111,"height":75,"ink":111,"hand":[-54.39,-6.749999999999997],"rear":[54.39,-8.249999999999998],"mouth":[-37.739999999999995,-40.5]},
  {"src":"std3","name":"Recoil","rect":[0,322,337,312],"pad":5,"width":103,"height":96,"ink":103,"hand":[-50.47,-47.04],"rear":[36.05,-10.559999999999999],"mouth":[-1.030000000000001,-50.88]},
  {"src":"std3","name":"Flinch","rect":[337,322,282,304],"pad":5,"width":96,"height":94,"ink":96,"hand":[-28.799999999999997,-57.339999999999996],"rear":[23.04,-4.700000000000005],"mouth":[-3.839999999999998,-47]},
  {"src":"std3","name":"Droop","rect":[619,322,270,270],"pad":5,"width":104,"height":95,"ink":104,"hand":[-48.879999999999995,-2.8500000000000023],"rear":[47.839999999999996,-4.750000000000004],"mouth":[-8.320000000000002,-38]},
  {"src":"std3","name":"Buckling","rect":[889,322,304,237],"pad":5,"width":104,"height":78,"ink":104,"hand":[-48.879999999999995,-4.680000000000004],"rear":[35.36,-3.9000000000000035],"mouth":[-15.600000000000001,-21.840000000000003]},
  {"src":"std3","name":"Wilt","rect":[0,634,363,197],"pad":5,"width":111,"height":52,"ink":111,"hand":[-54.39,-4.159999999999998],"rear":[24.419999999999998,-0.5200000000000005],"mouth":[-12.209999999999999,-5.199999999999999]},
  {"src":"std3","name":"Salute","rect":[363,634,326,306],"pad":5,"width":110,"height":97,"ink":110,"hand":[-53.9,-38.800000000000004],"rear":[41.8,-1.9400000000000017],"mouth":[-3.300000000000003,-45.589999999999996]},
  {"src":"std3","name":"Leap","rect":[689,634,335,284],"pad":5,"width":116,"height":91,"ink":116,"hand":[-56.839999999999996,-42.769999999999996],"rear":[56.839999999999996,-38.220000000000006],"mouth":[-5.799999999999999,-42.769999999999996]},
  {"src":"std3","name":"Flourish","rect":[1024,634,330,317],"pad":5,"width":111,"height":99,"ink":111,"hand":[-54.39,-30.690000000000005],"rear":[48.839999999999996,-7.919999999999996],"mouth":[-6.66,-52.470000000000006]}
],rad:[
  {"src":"rad1","name":"Stalk","rect":[0,0,337,300],"pad":5,"width":127.19999999999999,"height":121.19999999999999,"ink":127.19999999999999,"hand":[-62.327999999999996,-4.848000000000003],"rear":[61.05599999999999,-20.604000000000003],"mouth":[-12.719999999999995,-56.96399999999999]},
  {"src":"rad1","name":"Unfurl","rect":[337,0,357,305],"pad":5,"width":138,"height":123.6,"ink":138,"hand":[-67.62,-33.372],"rear":[66.24,-34.608000000000004],"mouth":[-6.899999999999999,-72.924]},
  {"src":"rad1","name":"Dip","rect":[694,0,309,268],"pad":5,"width":126,"height":110.39999999999999,"ink":126,"hand":[-56.7,-5.520000000000005],"rear":[12.599999999999998,-4.416000000000004],"mouth":[-8.82,-36.431999999999995]},
  {"src":"rad1","name":"Feint","rect":[1003,0,362,273],"pad":5,"width":136.79999999999998,"height":108,"ink":136.79999999999998,"hand":[-67.032,-17.280000000000005],"rear":[67.032,-22.679999999999996],"mouth":[-9.576,-39.96]},
  {"src":"rad1","name":"Draw blade","rect":[0,305,324,310],"pad":5,"width":127.19999999999999,"height":123.6,"ink":127.19999999999999,"hand":[-62.327999999999996,-4.944000000000004],"rear":[62.327999999999996,-67.98],"mouth":[-15.263999999999998,-65.508]},
  {"src":"rad1","name":"Bound","rect":[324,305,354,242],"pad":5,"width":141.6,"height":93.6,"ink":141.6,"hand":[66.55199999999999,-56.16],"rear":[69.384,-33.696],"mouth":[-36.816,-35.568]},
  {"src":"rad1","name":"Backstep","rect":[678,305,315,316],"pad":5,"width":120,"height":120,"ink":120,"hand":[-58.8,-60],"rear":[46.800000000000004,-20.400000000000006],"mouth":[2.400000000000002,-70.80000000000001]},
  {"src":"rad1","name":"Ambush","rect":[993,305,359,230],"pad":5,"width":142.79999999999998,"height":90,"ink":142.79999999999998,"hand":[-69.972,-8.099999999999998],"rear":[69.972,-31.499999999999996],"mouth":[-19.992,-25.200000000000003]},
  {"src":"rad1","name":"Cross guard","rect":[0,621,283,313],"pad":5,"width":108,"height":123.6,"ink":108,"hand":[-27,-22.248000000000005],"rear":[23.759999999999998,-25.955999999999996],"mouth":[-7.5600000000000005,-59.327999999999996]},
  {"src":"rad1","name":"Brace","rect":[283,621,286,315],"pad":5,"width":110.39999999999999,"height":118.8,"ink":110.39999999999999,"hand":[-23.184,-28.511999999999997],"rear":[16.560000000000002,-20.196000000000005],"mouth":[-5.519999999999999,-55.836]},
  {"src":"rad1","name":"Root strike","rect":[569,621,318,301],"pad":5,"width":116.39999999999999,"height":117.6,"ink":116.39999999999999,"hand":[-34.919999999999995,-1.176000000000001],"rear":[19.788000000000004,-1.176000000000001],"mouth":[-10.476000000000003,-43.512]},
  {"src":"rad1","name":"Gather","rect":[887,621,292,306],"pad":5,"width":114,"height":123.6,"ink":114,"hand":[-10.260000000000003,-28.427999999999997],"rear":[-3.420000000000003,-25.955999999999996],"mouth":[-4.559999999999998,-59.327999999999996]},
  {"src":"rad2","name":"Blade jab","rect":[0,0,328,284],"pad":5,"width":130.79999999999998,"height":114,"ink":130.79999999999998,"hand":[-64.09199999999998,-33.06],"rear":[64.09199999999998,-17.1],"mouth":[-6.539999999999997,-52.44]},
  {"src":"rad2","name":"Leaf cut","rect":[328,0,383,260],"pad":5,"width":148.79999999999998,"height":103.2,"ink":148.79999999999998,"hand":[-72.91199999999999,-33.023999999999994],"rear":[69.93599999999999,-23.735999999999997],"mouth":[-13.392000000000001,-44.376000000000005]},
  {"src":"rad2","name":"Low sweep","rect":[711,0,348,240],"pad":5,"width":148.79999999999998,"height":99.6,"ink":148.79999999999998,"hand":[-71.42399999999999,-3.984000000000003],"rear":[72.91199999999999,-25.896],"mouth":[-19.343999999999998,-36.852]},
  {"src":"rad2","name":"Backhand","rect":[1059,0,371,286],"pad":5,"width":138,"height":109.2,"ink":138,"hand":[-66.24,-39.312],"rear":[67.62,-51.324],"mouth":[-9.66,-54.6]},
  {"src":"rad2","name":"Cross cut","rect":[0,286,382,266],"pad":5,"width":144,"height":105.6,"ink":144,"hand":[-69.12,-59.136],"rear":[-69.12,-11.615999999999998],"mouth":[-15.839999999999998,-43.296]},
  {"src":"rad2","name":"Rising blade","rect":[382,286,354,304],"pad":5,"width":132,"height":115.19999999999999,"ink":132,"hand":[-64.67999999999999,-108.28799999999998],"rear":[63.36,-36.86399999999999],"mouth":[-3.9600000000000035,-66.816]},
  {"src":"rad2","name":"Windmill","rect":[736,286,322,279],"pad":5,"width":133.2,"height":117.6,"ink":133.2,"hand":[-65.26799999999999,-71.73599999999999],"rear":[65.26799999999999,-75.264],"mouth":[-9.324,-59.976]},
  {"src":"rad2","name":"Diving cut","rect":[1058,286,342,283],"pad":5,"width":123.6,"height":112.8,"ink":123.6,"hand":[-56.856,-13.536],"rear":[-38.315999999999995,-3.384000000000003],"mouth":[-9.888000000000002,-47.376000000000005]},
  {"src":"rad2","name":"Landing","rect":[0,590,370,236],"pad":5,"width":138,"height":87.6,"ink":138,"hand":[-66.24,-1.7520000000000013],"rear":[-12.420000000000003,-1.7520000000000013],"mouth":[-9.66,-18.395999999999997]},
  {"src":"rad2","name":"Inhale","rect":[370,590,311,285],"pad":5,"width":124.8,"height":122.39999999999999,"ink":124.8,"hand":[-49.92,-19.584000000000003],"rear":[61.152,-28.151999999999997],"mouth":[-16.224,-64.872]},
  {"src":"rad2","name":"Seed spit","rect":[681,590,337,275],"pad":5,"width":133.2,"height":109.2,"ink":133.2,"hand":[65.26799999999999,-50.232],"rear":[63.93599999999999,-28.392000000000003],"mouth":[-39.959999999999994,-55.692]},
  {"src":"rad2","name":"Pollen fan","rect":[1018,590,367,291],"pad":5,"width":132,"height":112.8,"ink":132,"hand":[-64.67999999999999,-55.272],"rear":[63.36,-37.224],"mouth":[-21.119999999999997,-55.272]},
  {"src":"rad3","name":"Open trap","rect":[0,0,349,298],"pad":5,"width":132,"height":123.6,"ink":132,"hand":[-64.67999999999999,-11.123999999999995],"rear":[64.67999999999999,-24.71999999999999],"mouth":[-14.519999999999998,-56.855999999999995]},
  {"src":"rad3","name":"Hinge","rect":[349,0,350,279],"pad":5,"width":138,"height":114,"ink":138,"hand":[-67.62,-13.68],"rear":[67.62,-37.62],"mouth":[-20.700000000000003,-55.86]},
  {"src":"rad3","name":"Snap shut","rect":[699,0,339,281],"pad":5,"width":129.6,"height":102,"ink":129.6,"hand":[-62.208,-8.159999999999997],"rear":[62.208,-38.76],"mouth":[-19.44,-64.26]},
  {"src":"rad3","name":"Lock","rect":[1038,0,349,247],"pad":5,"width":133.2,"height":90,"ink":133.2,"hand":[-63.93599999999999,-8.099999999999998],"rear":[65.26799999999999,-31.499999999999996],"mouth":[-21.311999999999994,-52.2]},
  {"src":"rad3","name":"Recoil","rect":[0,298,336,316],"pad":5,"width":123.6,"height":115.19999999999999,"ink":123.6,"hand":[-59.327999999999996,-48.384],"rear":[59.327999999999996,-19.584000000000003],"mouth":[1.236000000000001,-62.208]},
  {"src":"rad3","name":"Flinch","rect":[336,298,331,304],"pad":5,"width":115.19999999999999,"height":112.8,"ink":115.19999999999999,"hand":[-56.44799999999999,-58.656],"rear":[54.14399999999999,-16.92],"mouth":[9.215999999999994,-62.040000000000006]},
  {"src":"rad3","name":"Droop","rect":[667,298,301,262],"pad":5,"width":124.8,"height":114,"ink":124.8,"hand":[-49.92,-4.560000000000004],"rear":[59.903999999999996,-18.240000000000002],"mouth":[-8.736,-52.44]},
  {"src":"rad3","name":"Buckling","rect":[968,298,315,235],"pad":5,"width":124.8,"height":93.6,"ink":124.8,"hand":[-61.152,-3.744000000000003],"rear":[42.431999999999995,-2.8080000000000025],"mouth":[-11.232000000000003,-34.632]},
  {"src":"rad3","name":"Wilt","rect":[0,614,374,153],"pad":5,"width":133.2,"height":62.4,"ink":133.2,"hand":[-65.26799999999999,-5.615999999999998],"rear":[45.28799999999999,-0.6240000000000006],"mouth":[-11.988000000000003,-9.360000000000001]},
  {"src":"rad3","name":"Salute","rect":[374,614,334,278],"pad":5,"width":132,"height":116.39999999999999,"ink":132,"hand":[-64.67999999999999,-12.803999999999997],"rear":[40.92000000000001,-107.088],"mouth":[-13.199999999999998,-54.70799999999999]},
  {"src":"rad3","name":"Leap","rect":[708,614,369,265],"pad":5,"width":139.2,"height":109.2,"ink":139.2,"hand":[-68.208,-64.42800000000001],"rear":[68.208,-70.98],"mouth":[-4.176000000000004,-60.06000000000001]},
  {"src":"rad3","name":"Flourish","rect":[1077,614,385,311],"pad":5,"width":133.2,"height":118.8,"ink":133.2,"hand":[-65.26799999999999,-45.144],"rear":[65.26799999999999,-48.708000000000006],"mouth":[-7.991999999999999,-66.528]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Leaf Slash","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660]},
  {"i":2,"name":"Poison Pollen","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660,907]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Briar Snare","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,851]},
  {"i":12,"name":"Nectar Fang","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[660,1052]},
  {"i":13,"name":"Venom Bite","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660,1030]},
  {"i":15,"name":"Closing Time","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":840,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[660]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":480,"impact":480,"aliases":["Guard Hit"],"hits":[]}
];
// All positions are on the game's shared 360 x 200 stage and its audio clock.
const X=253,ground=151,TX=96,TY=103;
const C=u=>Math.max(0,Math.min(1,u)),mix=(a,b,t)=>a+(b-a)*t,step=u=>(u=C(u),u*u*(3-2*u));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2;
const prng=n=>((sin(n*56.913+18.443)*41925)%1+1)%1;

const beats=Object.fromEntries(actions.map(a=>[a.i,a.hits]));
const takes={};
// Each hold is a separate complete drawing, no part of it is bent or stretched.
// A position key is [time, centre] or [time, point on target, contact cel].
// A fourth value 'mouth' puts the seam of the trap on the opponent.
function poseAt(q,t){let k=q[0];for(let j=1;j<q.length;j+=2){if(t<q[j])break;k=q[j+1]}return k}
function take(i,poses,travel=[],jumps=[]){takes[i]={poses,path:[[0,X],...travel],jumps}}
// Watch, flex the frill, stalk a half-step closer, then settle.
take(0,[0,455,1,799,0,1190,2,1427,0,1825,3,2033,0,2418,1,2784,0,3187,2,3401,0,3825,3,4115,0],
 [[1640,253],[1927,250],[2170,253],[3671,253],[3931,250],[4210,253]]);
take(1,[0,160,2,254,4,425,5,568,13,763,15,887,7,1002,6,1210,2,1380,0],
 [[110,253],[345,262],[464,232],[643,112,13],[710,112,13],[821,177],[937,190],[1216,254],[1348,253]],[[367,616,10],[952,1202,9]]);
take(2,[0,96,11,176,21,272,24,355,23,713,22,858,2,1004,3,1203,0],
 [[105,253],[246,259],[390,243],[482,250],[724,255],[946,249],[1242,253]]);
take(3,[0,241,3,366,2,468,5,567,12,714,3,817,6,991,2,1136,0],
 [[221,253],[347,258],[465,226],[634,120,12],[688,120,12],[811,213],[994,255],[1136,253]],[[370,586,6],[787,989,5]]);
take(4,[0,117,2,248,7,335,18,537,19,730,20,953,7,1106,6,1342,2,1535,0],
 [[137,253],[260,258],[448,215],[633,115,19],[696,115,19],[810,166],[948,173],[1073,185],[1345,254],[1526,253]],[[274,731,35],[1067,1340,11]]);
take(5,[0,148,2,251,4,392,5,560,13,745,4,842,16,997,14,1094,7,1183,6,1394,2,1540,0],
 [[165,253],[307,259],[460,221],[634,114,13],[710,114,13],[802,190],[881,110,16],[958,110,16],[1090,171],[1174,198],[1410,256],[1539,253]],[[317,599,9],[1141,1393,8]]);
take(6,[0,175,3,281,7,424,5,578,15,761,3,859,6,1042,1,1229,0],
 [[200,253],[341,258],[436,231],[640,120,15],[708,120,15],[861,212],[1057,255],[1243,253]],[[349,611,6],[837,1048,9]]);
take(7,[0,134,11,228,21,363,22,772,21,933,2,1132,0],
 [[142,253],[291,261],[413,244],[523,256],[767,253],[978,251],[1134,253]]);
take(8,[0,102,3,233,4,360,7,455,5,567,16,747,14,879,15,978,4,1115,6,1373,2,1566,0],
 [[95,253],[282,263],[428,249],[635,109,16],[714,109,16],[807,164],[963,192],[1105,206],[1379,253]],[[385,623,14],[1080,1367,12]]);
take(9,[0,128,2,243,7,388,5,482,14,592,15,693,17,807,18,913,6,1089,20,1202,2,1365,0],
 [[179,253],[322,264],[427,235],[530,183],[636,110,15],[681,110,15],[737,111,17],[858,194],[1090,252],[1303,253]],[[338,486,5],[657,1095,17]]);
take(10,[0,117,3,208,11,346,4,466,10,789,7,910,11,1155,24,1283,1,1445,0],
 [[148,253],[327,262],[508,239],[718,242],[935,254],[1199,253]]);
take(11,[0,100,11,240,21,352,22,497,21,562,23,881,22,988,2,1207,0],
 [[109,253],[289,260],[412,242],[523,258],[613,242],[711,256],[876,252],[1231,253]]);
// Two separate closures, the first pulls back to reopen, the second bites lower.
take(12,[0,116,3,222,7,324,5,444,24,554,25,639,26,760,25,833,24,942,25,1031,27,1191,26,1287,25,1379,24,1472,6,1711,2,1885,0],
 [[109,253],[253,261],[454,201],[558,173],[648,117,26,'mouth'],[738,117,26,'mouth'],[866,186],[944,172],[1040,115,27,'mouth'],[1162,115,27,'mouth'],[1268,165],[1437,183],[1723,254],[1895,253]],[[284,651,13],[748,1007,6],[1451,1712,13]]);
take(13,[0,112,2,193,7,324,5,453,24,573,25,639,26,771,27,924,26,1029,25,1138,24,1274,6,1525,2,1694,0],
 [[100,253],[270,262],[431,198],[573,174],[648,115,26,'mouth'],[742,115,26,'mouth'],[831,113,27,'mouth'],[921,113,27,'mouth'],[1088,162],[1239,182],[1523,254],[1651,253]],[[282,648,18],[1239,1525,11]]);
take(14,[0,116,2,213,4,328,5,488,14,588,13,696,17,805,18,935,19,1114,20,1301,7,1471,6,1688,2,1857,0],
 [[128,253],[246,264],[419,215],[544,173],[634,112,13],[680,112,13],[741,111,17],[846,187],[917,178],[1016,112,19],[1075,112,19],[1190,167],[1294,174],[1435,193],[1695,254],[1843,253]],[[277,502,8],[665,1113,32],[1416,1686,9]]);
// Closing Time. Seed lure, roots, suction, bound, lock, stolen Signal.
take(15,[0,155,2,317,11,561,21,697,23,885,11,1059,4,1133,10,1346,7,1520,24,1677,25,1818,7,1930,5,2090,24,2251,25,2350,26,2480,27,2647,26,2743,25,2841,24,2958,6,3206,20,3338,11,3522,33,3778,3,3988,0],
 [[196,253],[394,249],[583,255],[737,244],[953,255],[1083,260],[1141,243],[1367,250],[1552,244],[1710,255],[1859,263],[2044,212],[2216,179],[2357,113,26,'mouth'],[2450,113,26,'mouth'],[2532,111,27,'mouth'],[2636,111,27,'mouth'],[2743,159],[2890,184],[2956,191],[3207,255],[3384,253]],
 [[1866,2361,21],[2907,3202,16]]);
take(16,[0,124,3,263,11,399,8,786,9,956,8,1330,11,1507,2,1684,0],
 [[140,253],[346,248],[467,252],[756,252],[876,258],[1055,251],[1483,253]]);
take(17,[0,394,28,556,29,766,30,921,7,1096,2,1273,0],
 [[393,253],[464,271],[591,268],[807,261],[1013,249],[1236,253]],[[392,618,8]]);
take(18,[0,136,2,293,11,600,21,835,1,1076,11,1354,1,1580,0]);
take(19,[0,180,2,315,7,481,33,663,34,982,33,1113,20,1239,2,1405,35,1947,33,2176,35],
 [[253,253],[691,251],[983,252],[1220,253]],[[516,1107,24]]);
take(20,[0,307,28,497,29,708,30,947,31,1234,32],
 [[317,253],[428,265],[672,259],[910,255],[1233,249]],[[319,535,6]]);
take(21,[0,106,3,202,11,277,21,361,23,728,24,896,11,1164,1,1367,0],
 [[120,253],[260,262],[422,244],[531,256],[717,253],[967,251],[1200,253]]);
take(22,[8,459,9,730,8,988,11,1138,2,1299,0],
 [[457,253],[534,268],[665,263],[821,251],[1009,253]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Frillure's leaf sickles. Each hit keeps its own contact position while
// the fighter withdraws, so the cut can finish behind the moving blade.
function melee(g,s,under){
 const {i,t,rad,z,cx,cy,fx,fy,rx,ry}=s;
 const chain=({1:'S',3:'J',4:'D',5:'SX',6:'X',8:'X',9:'U',14:'UD'})[i];
 if(!chain)return;
 const hits=beats[i],first=hits[0],last=hits[hits.length-1];
 if(t<first-519||t>last+875)return;
 const {PI,sin,cos,pow,abs}=Math,TAU=2*PI;
 const cap=q=>Math.max(0,Math.min(q,1)),lerp=(a,b,q)=>a+q*(b-a);
 const ease=(u,a,b)=>{const q=cap((u-a)/(b-a));return q*q*(3-2*q)};
 const flash=(u,a,b,c,d)=>ease(u,a,b)*(1-ease(u,c,d));
 const seed=k=>{const v=sin(k*17.298+52.76)*14357.682;return v-Math.floor(v)};
 const white='#fffef9',pop=rad?'#ffffc8':'#f5ffd5',light=rad?'#ffef74':'#d5ff62',
       leaf=rad?'#ffac35':'#6bf852',mid=rad?'#ff7c3b':'#15b879',
       shadow=rad?'#9c2a50':'#005752',toxin=rad?'#ff5396':'#ba4dfb',blush=rad?'#ffb4ca':'#eeafff',
       mint='#81ffd4',boost=rad?1.095:1;
 function tint(col,a){return col+Math.round(255*cap(a)).toString(16).padStart(2,'0')}
 function at(x,y,a,draw,rot=0,m=1){
  if(a<=.002||m<=.001)return;
  g.save();g.translate(x,y);g.globalAlpha*=cap(a);if(rot)g.rotate(rot);if(m!==1)g.scale(m,m);draw();g.restore()
 }
 function wash(x,y,u,v,...colors){
  const q=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,n)=>q.addColorStop(n/(colors.length-1),c));return q
 }
 function ink(c,w=0){if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function poly(c,w,...P){
  g.beginPath();g.moveTo(P[0],P[1]);for(let n=2;n<P.length;n+=2)g.lineTo(P[n],P[n+1]);if(!w)g.closePath();ink(c,w)
 }
 function glow(x,y,r,c,a){
  if(a<.002||r<.01)return;
  const q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,tint(c,a));q.addColorStop(.32,tint(c,a*.62));q.addColorStop(1,c+'00');
  g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function orbit(x,y,u,v,c,w=1,ang=0,l=0,h=TAU){
  if(u<=0||v<=0)return;
  g.beginPath();g.ellipse(x,y,u,v,ang,l,h);ink(c,w)
 }
 function sparkle(x,y,r,c,rot=0,a=1){
  at(x,y,a,()=>poly(c,0,0,-r,r*.14,-r*.19,r*.72,0,r*.14,r*.19,0,r,-r*.14,r*.19,-r*.72,0,-r*.14,-r*.19),rot)
 }
 // Each flying leaf has a stem, a lighter lower blade, and a curved vein.
 function sprig(x,y,r,angle,a,petal=false,turn=1){
  at(x,y,a,()=>{
   g.scale(1,turn);
   const a=petal?toxin:mid,b=petal?blush:light;
   g.beginPath();g.moveTo(-9,2);g.quadraticCurveTo(-6,-6,petal?8:10,-3);
   if(petal){g.quadraticCurveTo(11,-1,6,.3);g.quadraticCurveTo(10,1,7,3)}
   else{g.lineTo(5.3,.5);g.lineTo(7.2,.1)}
   g.quadraticCurveTo(-2,8,-9,2);ink(a);
   g.beginPath();g.moveTo(-9,2);g.quadraticCurveTo(-6,-6,petal?8:10,-3);
   g.quadraticCurveTo(0,-.4,-9,2);ink(b);
   g.beginPath();g.moveTo(-10,2.5);g.quadraticCurveTo(-2,1,6,-2);ink(pop,.76)
  },angle,r/10)
 }
 function wake(){
  if(!under)return;
  const fast=i===9,dive=i===4||i===14,lightHit=i===6||i===3;
  const p=flash(t,first-346,first-124,first-2,first+167);
  if(!p)return;
  at(cx+6,cy,p*(fast?.94:lightHit?.42:dive?.58:.61),()=>{
   const count=fast?13:lightHit?3:6;
   for(let n=0;n<count;n++){
    const a=(n-(count-1)*.5)*((fast?78:lightHit?24:54)/count),k=seed(n+21),b=seed(n+71),h=(fast?127:lightHit?51:79)*(.56+.48*k);
    const d=21+(n%2?6:0)+b*12+((first-t+426)*.068+n*3)%20;
    const dy=dive?-32:fast?.09*a:i===8?14*sin(n*3.34):i===1?-12:0;
    poly(wash(d,a,d+h,a,n%3?light:blush,n%3?leaf+'bb':toxin+'97',mid+'00'),0,d-20,a-1,d+h,a+dy,d-2,a+1.6+b*1.1);
    if(n%3===0)sprig(d+19+k*17,a+.45*dy,5+k*4,.11+dy*.01,p,n%2)
   }
   if(fast){
    for(let j=0;j<3;j++)orbit(61+j*23,0,10,34-5*j,tint(light,.56-.13*j),1.25,.14,2,4.28)
   }
  },fast?.04:0)
 }
 function sap(X,Y,amount,r,variant){
  if(amount<.008)return;
  const a=variant?blush:light,b=variant?toxin:leaf;
  if(under){glow(X,Y,r*2.5,b,.68*amount);return}
  at(X,Y,amount,()=>{
   glow(0,0,r*1.32,b,.46);
   const spin=t*.013;
   for(let k=0;k<4;k++){
    const ang=spin+k*PI*.5,off=r*(1.72-.9*amount);
    sprig(cos(ang)*off,sin(ang)*off,.46*r,ang+1.62,1,variant&&k%2);
    orbit(0,0,off*.85,off*.85,a,.9,0,ang+.06,ang+.65)
   }
   sparkle(0,0,r*.72,white,t/285)
  })
 }
 // A tapered crescent grown along an ellipse. The outer edge draws first.
 // A ridge and alternating short veins follow, then the cut peels to a point.
 function crescent(X,Y,dt,angle,length,curve,width,variant=false,flip=1,weight=1){
  const q=ease(dt,-152,42),tail=ease(dt,48,305),a=flash(dt,-152,-46,76,317);
  if(q-tail<=.004||a<=.002)return;
  const b=variant?blush:light,c=variant?toxin:leaf;
  const front=flip===1?tail:1-q,back=flip===1?q:1-tail;
  const point=(u,k)=>{
   const f=u*2-1,F=curve*f*f,env=Math.max(0,sin(PI*u)),v=(u-front)/(back-front),taper=Math.max(0,sin(PI*v));
   return [length*f,-F+k*width*env*pow(taper,.68)]
  };
  const path=(lo,hi,k,steps)=>{
   let P=[];for(let l=0;l<=steps;l++)P.push(...point(lerp(lo,hi,l/steps),k));return P
  };
  at(X-4-13*ease(dt,26,285),Y,a*weight,()=>{
   if(under){
    poly(tint(c,.31),0,...path(front,back,-.75,28),...path(back,front,1.6,28));
    return
   }
   const A=wash(-length,0,length,0,c+'40',b,c,b,c+'40');
   poly(A,0,...path(front,back,-.36,28),...path(back,front,.67,28));
   poly(tint(white,.91),0,...path(front,back,-.41,28),...path(back,front,-.18,28));
   poly(tint(shadow,.62),0,...path(front,back,.16,28),...path(back,front,.46,28));
   poly(white,1.16,...path(front,back,.075,28));
   for(let n=1;n<9;n++){
    const u=n*.1;if(u<front+.06||u>back-.06)continue;
    poly(pop,.87,...point(u-.037,.085),...point(u+.033,.47))
   }
   const tip=point(flip===1?back:front,0);
   glow(tip[0],tip[1],9,b,.6);sparkle(tip[0],tip[1],6,white,.7);
   g.translate(-1,5);poly(tint(b,.86),1,...path(front,back,.64,28))
  },angle)
 }
 function recoil(X,Y,age,k,count,twist){
  if(age< -26||age>531)return;
  const q=cap(age/510),u=1-(1-q)**2,flashLight=flash(age,-26,14,43,197);
  const spread=flash(age,-8,28,159,504);
  at(X,Y,1,()=>{
   if(under){glow(0,0,51,leaf,flashLight*.82);return}
   if(flashLight>.002){
    glow(0,0,27,light,flashLight*.65);
    at(0,0,flashLight,()=>{
     for(let n=0;n<8;n++){
      const r=(n%2?15:27)*(1+.6*u);
      at(0,0,1,()=>poly(n%3?pop:blush,0,2,-3,r,0,2,3),n*PI/4+twist)
     }
     sparkle(0,0,22,white,.42+twist);sparkle(0,0,13,white,1.2+twist)
    })
   }
   if(spread>.002)for(let n=0;n<count;n++){
    const h=seed(n*13+i+33),b=seed(n*7+i*3),angle=(n+.24*h)*TAU/count+twist;
    const d=(37+b*38)*u;
    const x=d*cos(angle)*.83-15*u,y=d*sin(angle)*.74+54*q*q-24*u;
    sprig(x,y,(4+5*h)*(1-.33*q),angle+q*(n%2?4.5:-5.8),spread,n%3===1,.39+.61*abs(cos(n+q*8)));
    if(n%2===1)sparkle(x+6,y-8,3*(1-q),pop,q,spread)
   }
  },0,k)
 }
 function lance(X,Y,dt){
  if(under)return;
  const p=ease(dt,-107,67),q=ease(dt,-69,181);
  at(X+39-63*p,Y,flash(dt,-139,-32,34,166),()=>{
   poly(wash(-27,0,60,0,white,light,leaf+'00'),0,-28,0,9,-5,61,0,8,5);
   poly(white,0,-28,0,3,-1.53,39,0,3,1.53);
   for(const n of [-1,1])poly(pop,.88,-13,0,11,8*n,29,6*n);
   orbit(7+11*q,0,3+5*q,11+13*q,light,1.5,.19)
  },.086,boost)
 }
 // A two-step defence break retains the first slash in the membrane until
 // the opposing strike shears the two halves apart.
 function membrane(){
  if(under)return;
  const end=t-last,v=ease(end,-5,381),cut=ease(t-first,-76,34),other=ease(end,-68,28);
  const alpha=flash(t,first-238,first-105,last+85,last+362);
  at(106,98,alpha,()=>{
   const points=[[0,-33],[23,-19],[23,10],[14,24],[0,33],[-14,24],[-23,10],[-23,-19],[0,-33]];
   for(let n=0;n<8;n++){
    const [x,y]=points[n],[x1,y1]=points[n+1];
    at((x+x1)*.75*v,(y+y1)*.61*v+36*v*v,1,()=>{
     poly(wash(0,0,x,y,shadow+'21',toxin+'63',blush+'97'),0,0,0,x,y,x1,y1);
     poly(blush,1.33,x,y,x1,y1);if(v)poly(pop,.86,x*.22,y*.22,x,y)
    },(n%2?1:-1)*v*.67,1-v*.56)
   }
   if(v<.08){
    for(let k of [-1,1]){
     const p=k===1?cut:other;if(p<=0)continue;
     poly(shadow,3.1,-20,k*-19,lerp(-20,20,p),k*lerp(-19,19,p));
     poly(white,1.5,-20,k*-19,lerp(-20,20,p),k*lerp(-19,19,p))
    }
   }
  })
 }
 function reclaim(X,Y,dt){
  if(under)return;
  for(let n=0;n<3;n++){
   const age=dt-n*86,p=cap(age/397),a=flash(age,0,56,349,434);
   if(a<=.001)continue;
   const pos=v=>[lerp(X,fx,v),lerp(Y,fy,v)-4*v*(1-v)*(32+10*n)];
   const [px,py]=pos(p),P=[];
   for(let j=0;j<8;j++)P.push(...pos(cap(p-.022*j)));
   poly(tint(mint,a*.62),1.84,...P);
   at(px,py,a,()=>{
    glow(0,0,13,mint,.7);orbit(0,0,4.6,4.6,white,1.04);
    poly(mint,0,0,-6,5,-1,0,6,-5,-1);poly(white,1.2,-3,-1,0,-4,3,-1)
   });
   sparkle(fx,fy,9,mint,.29,flash(age,333,376,390,434))
  }
 }
 function dive(X,Y,dt,big){
  const p=ease(dt,-163,13),h=flash(dt,-169,-39,11,140);
  const q=cap(dt/(big?645:507)),run=1-(1-q)**3,a=flash(dt,-16,35,194,big?667:519);
  const amp=boost*(big?1.16:.91);
  if(under&&h>0){
   at(X+6+39*(1-p),Y-51*(1-p),h,()=>{
    for(let j=-2;j<=2;j++){
     const l=91-abs(j)*19;
     poly(wash(0,-l,0,0,mid+'00',big&&j%2?blush:light,pop),0,j*12,-l,j*3+3,2,j*3-4,-1)
    }
   },.61,amp)
  }
  if(!a)return;
  at(X,151,a,()=>{
   const r=18+run*62;
   if(under){
    glow(0,-4,66,leaf,.72*(1-q));
    for(let n=-3;n<=3;n++){
     const d=n/3,w=Math.abs(d),height=69-23*w;
     at(d*r*.64,-1,1,()=>{
      const length=height*flash(q,0,.24,.49,.96);
      if(length<1)return;
      const accent=big&&n%2;
      g.beginPath();g.moveTo(-6,1);g.bezierCurveTo(-22,-length*.47,-6,-length*.72,5,-length);
      g.bezierCurveTo(3,-length*.68,22,-length*.42,6,0);g.closePath();
      ink(wash(0,0,0,-length,shadow+'30',accent?toxin:mid,accent?blush:light));ink(accent?blush:light,1.2);
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-3,-length*.58,5,-length);ink(white,.92);
      if(length>16){
       poly(pop,.81,-10,-length*.45,-.2,-length*.29,9,-length*.48);
       poly(pop,.81,-5,-length*.64,1,-length*.52,7,-length*.67)
      }
     },d*.94)
    }
   }
   const start=under?PI:0;
   orbit(0,0,r,3+run*10,pop,1.9,0,start,start+PI);
   orbit(0,0,r*.83,2+run*8,big?blush:leaf,1.66,0,start,start+PI);
   if(!under)for(let n=0;n<(big?13:8);n++){
    const d=seed(n+11),f=(n%2?1:-1);
    const x=f*run*(17+50*d),y=4*q-(14+27*seed(n+84))*4*q*(1-q);
    sprig(x,y,5+4*d,n+q*8,1,n%4===1)
   }
  },0,amp)
 }
 function wideArc(X,Y,dt){
  const scale=boost;
  const p=ease(dt,-183,196),a=flash(dt,-180,-32,81,326);
  if(!a)return;
  // The sweep curls around the front half of the target and turns on edge.
  at(X+17,Y,a,()=>{
   const start=PI*(1.12+.82*p),l=53+9*p;
   if(under){
    orbit(0,0,l,32,mid,3.5,0,start-PI*.73,start);
    orbit(0,0,l+5,37,light,1.16,0,start-.91*PI,start+.02)
   }
   for(let n=0;n<7;n++){
    const angle=start+n*.82;
    if((sin(angle)<0)!==under)continue;
    sprig(cos(angle)*l,sin(angle)*33,8+2*cos(angle),angle+PI/2,1,n%3===1)
   }
  },-.42,scale);
  crescent(X-5,Y,dt,-.43,57*scale,20,16,false,-1);
  crescent(X-3,Y-2,dt-53,-.53,52*scale,23,6,true,-1,.77)
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 wake();
 const charge=flash(t,first-460,first-299,first-207,first-61);
 if(i!==3&&i!==6&&charge){
  sap(fx,fy,charge,11*boost,false);
  if((i===8||i===5||i===14)&&Number.isFinite(rx+ry))sap(rx,ry,charge*.89,10*boost,true)
 }
 if(i===5)membrane();
 for(let n=0;n<hits.length;n++){
  const atHit=hits[n],dt=t-atHit;
  if(dt< -199||dt>809)continue;
  const {fx:X,fy:hitY}=sample(i,atHit,rad);const Y=hitY-(chain[n]==="U"?ease(dt,0,102)*34:0);
  const final=n===hits.length-1,mode=chain[n],k=boost*({1:.92,3:.55,4:.88,5:final?.84:.58,6:.53,8:1.07,9:.85,14:final?1.14:.73})[i];
  if(mode==='D')dive(X,Y,dt,i===14);
  else if(i===1)crescent(X,Y,dt,.61,45*boost,14,13,0,-1);
  else if(i===3)lance(X,Y,dt);
  else if(i===5)crescent(X,Y,dt,n?-.81:.78,44*boost,8,10,n===1,n?1:-1);
  else if(i===6){
   crescent(X,Y,dt*1.41,-.39,29,8,8,false,-1);
   reclaim(X,Y,dt)
  }else if(i===8)wideArc(X,Y,dt);
  else if(mode==='U'){
   crescent(X,Y+3,dt,-1.18,43*boost,19,13,false,1);
   if(i===9){
    crescent(X+6,Y,dt-36,-1.12,39*boost,21,6,true,1,.85);
    if(!under)at(X-4,Y,flash(dt,-92,-15,13,144),()=>{
     poly(wash(-64,0,99,0,light+'00',white,light+'00'),0,-73,0,-3,-3.5,106,-.3,-7,3.6);
     poly(white,.9,-42,0,68,.6)
    },-.21)
   }
  }
  recoil(X,Y,dt*(final?1:1.35),k,(i===6||i===3)?4:i===8?11:8,.71+i*.49+n*.46)
 }
 g.restore()
}

// Frillure. Two depth passes use the same deterministic clock. Launch coordinates
// are sampled once per volley, so a recoiling trap cannot drag pollen backwards.
function frillSpells(g,s,under){
 const {i,t,z,rad,x,y,cx,cy,mx,my}=s;
 if(![2,7,10,11,16,17,18,19,20,21,22].includes(i))return;
 const {PI,cos,sin,atan2}=Math,tau=PI*2;
 const rnd=n=>{const v=sin(61.45*n+57.89)*31562.38;return v-Math.floor(v)};
 const clip=v=>Math.max(0,Math.min(1,v)),mix=(a,b,v)=>a+(b-a)*v;
 const step=(t,a,b)=>{let q=clip((t-a)/(b-a));return q*q*(3-2*q)};
 const window=(t,a,b,c,d)=>step(t,a,b)*(1-step(t,c,d)),rise=q=>1-(1-clip(q))**3;
 const tint=(c,a)=>c+Math.round(255*clip(a)).toString(16).padStart(2,'0');
 const white='#fffefe',lime=rad?'#ffea61':'#b2ff5e',leaf=rad?'#ff9b37':'#3ac967',pine=rad?'#9d4621':'#08685a',
  light=rad?'#fff8c9':'#e7ffc7',blush=rad?'#ff6cba':'#ff617b',rose=rad?'#bc1467':'#b72156',
  silk=rad?'#ffdcf8':'#ffe8cb',plum=rad?'#ff36ab':'#b352f4',lilac=rad?'#ffc8ed':'#f4c2ff',poison=rad?'#ae1e72':'#732abb',
  gold='#ffce4c',mint='#64ffc5',blue='#028576',red='#ff784e';
 function at(X,Y,a,fn,rot=0,k=1){
  if(!(a>.003&&k>.001))return;
  g.save();g.globalAlpha*=clip(a);g.translate(X,Y);if(rot)g.rotate(rot);if(k!==1)g.scale(k,k);fn();g.restore()
 }
 function done(c,e,w){
  if(c){g.fillStyle=c;g.fill()}
  if(e&&w){g.lineWidth=w;g.strokeStyle=e;g.stroke()}
 }
 function poly(p,c,e,w){
  g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(c)g.closePath();done(c,e,w)
 }
 const line=(p,c,w)=>poly(p,null,c,w);
 function oval(X,Y,W,H,c,w=0,lo=0,hi=tau,ang=0){
  if(!(W>.004&&H>.004))return;
  g.beginPath();g.ellipse(X,Y,W,H,ang,lo,hi);done(w?null:c,c,w)
 }
 function glow(X,Y,r,c,a=1){
  if(!(a>.002&&r>.001))return;
  const grad=g.createRadialGradient(X,Y,0,X,Y,r);
  grad.addColorStop(0,tint(c,a));grad.addColorStop(.33,tint(c,.57*a));grad.addColorStop(1,tint(c,0));
  g.fillStyle=grad;g.fillRect(X-r,Y-r,2*r,2*r)
 }
 function flash(X,Y,r,c,a=1,rot=0){
  at(X,Y,a,()=>poly([0,-1,.14,-.19,.76,0,.15,.18,0,1,-.14,.19,-.76,0,-.13,-.2],c),rot,r)
 }
 // A scythe leaf curled along the midrib. The two halves catch different light.
 function frond(X,Y,theta,r,a=1,wide=1,lit=lime,mid=leaf,shade=pine){
  at(X,Y,a,()=>{
   g.scale(1,wide);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.27,-.51,.76,-.34,1,-.19);
   g.quadraticCurveTo(.78,-.16,.57,.08);g.quadraticCurveTo(.33,.37,0,0);done(mid,shade,.041);
   g.beginPath();g.moveTo(.04,0);g.quadraticCurveTo(.39,-.52,.985,-.19);
   g.quadraticCurveTo(.65,-.24,.34,-.046);g.closePath();done(lit);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.81,-.02,.97,-.19);done(null,light,.041);
   if(r>12){line([.36,-.05,.49,-.22],tint(white,.64),.024);line([.38,-.04,.48,.063],tint(white,.67),.023)}
  },theta,r)
 }
 function petal(X,Y,theta,r,a=1,fold=1,cream=false){
  at(X,Y,a,()=>{
   g.scale(1,Math.max(.17,fold));g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.7,-.85,1.26,-.22,.87,.045);
   g.bezierCurveTo(1.22,.37,.48,.58,0,0);done(cream?silk:blush,cream?white:rose,.056);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.53,-.44,.94,-.16);g.lineTo(.36,.02);g.closePath();done(tint(white,.56));
   line([.07,.01,.59,.15],cream?blush:rose,.057)
  },theta,r)
 }
 function flower(X,Y,theta,r,a,cream=false){
  at(X,Y,a,()=>{
   for(let k=0;k<5;k++)petal(0,0,k*tau/5,r,1,1.32,cream);
   oval(0,0,r*.32,r*.32,rose);oval(0,0,r*.24,r*.24,gold);oval(-.07*r,-.09*r,r*.105,r*.09,white)
  },theta)
 }
 function seed(X,Y,ang,r,a,c=lime,d=leaf){
  at(X,Y,a,()=>{
   glow(0,0,r*1.95,c,.76);
   g.beginPath();g.moveTo(-.91*r,0);g.bezierCurveTo(-r,-.98*r,.41*r,-.79*r,r,0);
   g.bezierCurveTo(.44*r,.69*r,-r,.97*r,-.91*r,0);done(d,c,1.15);
   oval(-.17*r,-.17*r,.52*r,.29*r,c);oval(-.39*r,-.27*r,.24*r,.11*r,white);
   g.beginPath();g.moveTo(.18*r,-.12*r);g.quadraticCurveTo(.78*r,-.64*r,1.7*r,-.25*r);
   g.quadraticCurveTo(1.02*r,-.2*r,.18*r,-.12*r);done(light)
  },ang)
 }
 function impact(X,Y,time,K,c,d,spring=false){
  const age=t-time;if(age<0||age>570)return;
  const progress=clip(age/358),w=rise(progress),hot=1-step(age,37,178);
  if(under){
   glow(X,Y,61*K,d,.97*(1-progress));
   oval(X,Y,(12+46*w)*K,(9+39*w)*K,tint(c,.88*(1-progress)),1.8);
   return
  }
  at(X,Y,hot,()=>{
   glow(0,0,39,c,.92);const p=[];
   for(let j=0;j<20;j++){
    let a=j*tau/20,r=j%2?8+4*rnd(j):19+18*rnd(j);
    p.push(cos(a)*r,sin(a)*r)
   }
   poly(p,tint(d,.83),c,1.4);
   flash(0,0,26,white,1,.2);flash(0,0,14,white,1,-.66)
  },-.12+progress*.54,K*(.74+.39*step(age,0,57)));
  for(let k=0;k<16;k++){
   const q=clip(age/(316+231*rnd(k+102))),r=(9+rise(q)*(33+19*rnd(k+21)))*K,th=(k+.7*rnd(k+223))*tau/16;
   const u=X+cos(th)*r,v=Y+sin(th)*r*.81+q*q*17,f=1-step(q,.37,1);
   if(spring&&k%3===1)frond(u,v,th+q*2,9*K,f);
   else if(k%4===3)flash(u,v,6*K,c,f,th+q);
   else at(u,v,f,()=>poly([0,0,-6,-1.33,-21*(1-q),0,-6,1.33],k%2?white:c),th,K)
  }
 }
 function gather(launch,c,d,scale){
  const a=window(t,launch-201,launch-22,launch+8,launch+105);
  if(a<.003)return;
  const k=step(t,launch-193,launch);
  const src=sample(i,Math.min(t,launch),rad);
  at(src.mx,src.my,a,()=>{
   if(under){glow(0,0,37,d,.74);return}
   glow(0,0,17,c,.74);
   for(let n=0;n<9;n++){
    const th=t*.006+n*tau/9,r=6+(1-k)*(19+8*rnd(n));
    const px=r*cos(th),py=r*sin(th);
    if(n%2)oval(px,py,1.55,1.55,c);else flash(px,py,3.6,white,a,th)
   }
   flash(0,0,3+k*7,white,1,-.1)
  },0,scale*z)
 }
 // Give each Signal drop a curved route back into the moving flower.
 function signal(start,count,c,fromY=104){
  if(under)return;
  for(let j=0;j<count;j++){
   const q=clip((t-start-j*65)/405);
   if(q<=0||q>=1)continue;
   const point=u=>[mix(96,mx,u),mix(fromY,my,u)-sin(PI*u)*(24+33*rnd(j+12))];
   const [X,Y]=point(q),a=window(q,0,.09,.84,1),path=[];
   for(let n=0;n<=8;n++)path.push(...point(clip(q-.018*n)));
   line(path,tint(c,.51*a),1.78);
   at(X,Y,a,()=>{
    glow(0,0,13,c,.96);poly([-5,-5,3,-5,6,0,3,5,-5,5,-1,0],c);
    line([-3,-4,1,0,-3,4],white,1.63)
   },-.35*cos(q*PI))
  }
  const a=window(t,start+354,start+416,start+392+count*65,start+550+count*65);
  if(a>0){glow(mx,my,19,c,a*.78);flash(mx,my,6.5,white,a,t*.001)}
 }
 // A broad toxic fan. Puff centres inherit the release vector. The petals
 // and gas rise at different speeds once they have passed the target.
 function pollen(){
  const hit=beats[2][0],launch=hit-270,src=sample(i,launch,rad),age=t-launch,V=102;
  gather(launch,lilac,plum,1);
  if(age<0||age>1090)return;
  const a=window(age,0,45,279,426),q=clip(age/270);
  if(!under&&a>.001){
   for(let j=-1;j<=1;j++){
    const path=[];
    for(let n=0;n<=16;n++){
     const v=n/16*q;path.push(mix(src.mx,96,v),mix(src.my,V,v)+v*(15*j+5*sin(v*7+.022*t)))
    }
    line(path,tint(poison,.63*a),7);line(path,tint(j?plum:lilac,.87*a),j?1.4:2.28)
   }
  }
  for(let n=0;n<26;n++){
   if((n%3===1)!==under)continue;
   const u=clip((age-119*rnd(n+83))/(226+95*rnd(n+55))),v=clip((age-269-109*rnd(n+325))/(420+293*rnd(n+51)));
   const k=window(u,0,.22,1.04,1.1)*(1-step(v,.23,1));
   if(k<.001)continue;
   const p=mix(src.mx,97+(rnd(n+72)-.5)*61,u)-v*12;
   const b=mix(src.my,V+(rnd(n+101)-.5)*52,u)+6*sin(u*4.6+n)*u-48*v*v;
   const r=(5+11*rnd(n+421))*(.27+.73*u)*z*(1+.31*v);
   glow(p,b,1.74*r,plum,k*.51);
   at(p,b,k,()=>{
    oval(0,0,r,r*.91,tint(n%2?poison:plum,under?.68:.32));
    if(n%3===2)oval(0,0,r,r*.91,tint(lilac,.56),.8,3.2,5.38);
    oval(-r*.33,-r*.55,r*.19,r*.098,silk,0,0,tau,-.43);
    if(n%2===1)oval(.7*r,r*.64,2.2,2.2,white)
   })
  }
  if(!under)for(let n=0;n<37;n++){
   const u=clip((age-149*rnd(n+184))/(239+47*rnd(n+55))),v=clip((age-283-84*rnd(n+35))/512);
   const th=n*2.82,r=u*(17+32*rnd(n+51));
   const p=mix(src.mx,96,u)+cos(th)*r,b=mix(src.my,V,u)+sin(th)*r-38*v;
   const alpha=step(u,0,.24)*(1-step(v,.1,1));
   if(n%4===0)petal(p,b,th+t*.008,7,alpha,.7);
   else if(n%3===0)flash(p,b,4.6,lilac,alpha,th);
   else oval(p,b,1.36,1.36,tint(n%2?gold:white,alpha))
  }
  impact(96,V,hit,.84,lilac,poison)
 }
 function volley(){
  for(const [j,hit] of beats[i].entries()){
   const launch=hit-270,age=t-launch,q=clip(age/270),src=sample(i,launch,rad);
   const c=i===7?lime:j?blush:lime,d=j?rose:leaf;
   const U=96,V=i===7?103:j?112:87;
   gather(launch,c,d,i===7?.83:.64);
   if(age<0||age>920)continue;
   if(i===7){
    // Seeds splay from the mouth then converge inside two crossing ripples.
    for(let n=-2;n<=2;n++){
     const u=clip((age-15*Math.abs(n))/270),v=window(u,0,.13,.87,1);
     const p=mix(src.mx,U,u),Y=mix(src.my,V,u)+n*11*sin(PI*u);
     if(under)glow(p,Y,24,leaf,.87*v);
     else if(v>.002){
      seed(p,Y,-n*.44*cos(PI*u),n===0?8:5.8,v,n===0?gold:c,d);
      for(let r=1;r<=4;r++)oval(p+r*5,Y+r*1.6*n*cos(PI*u),1.8-r*.28,1.4-r*.18,tint(light,v*(1-.17*r)))
     }
    }
    for(let n=0;n<3;n++){
     const u=clip((age-n*52)/270),w=step(age-n*52,270,458),r=(7+20*u+12*w)*z;
     const a=window(age-n*52,0,70,248,455),X=mix(src.mx,U,u)-14*w,Y=mix(src.my,V,u);
     at(X,Y,a,()=>{
      const l=under?-PI*.5:PI*.5;
      oval(0,0,r*.35,r,tint(leaf,.63),5,l,l+PI,.12);
      oval(0,0,r*.35,r,c,2.2,l,l+PI,.12);
      oval(0,0,r*.35,r,white,.79,l,l+PI,.12)
     })
    }
    signal(hit+18,3,mint)
   }else{
    // Twin crescents of winged seeds, each tied to its actual hit.
    const side=j?1:-1;
    for(let m=0;m<3;m++){
     const u=clip((age-m*22)/270),alpha=window(age-m*22,0,38,265,326);
     if(alpha<.002)continue;
     const point=v=>[mix(src.mx,U,v),mix(src.my,V,v)+side*(m*8+18)*sin(PI*v)];
     const [X,Y]=point(u),[A,B]=point(Math.max(.002,u-.055));
     if(under){glow(X,Y,24,c,alpha);continue}
     for(let h=0;h<8;h++){
      let v1=clip(u-(8-h)*.049),v2=clip(u-(7-h)*.049);
      const segment=[...point(v1),...point(v2)];
      line(segment,tint(c,.68*alpha),1+h*.5);line(segment,tint(white,.94*alpha),.43+h*.14)
     }
     seed(X,Y,atan2(B-Y,A-X),m===0?9:5,alpha,c,d)
    }
   }
   impact(U,V,hit,i===7?.78:j?.86:.66,c,d,true)
  }
 }
 function jam(){
  const hit=beats[i][0],launch=hit-270,origin=sample(i,launch,rad);
  const a=window(t,launch,launch+58,hit+25,hit+183),q=clip((t-launch)/270);
  gather(launch,gold,plum,1);
  if(a>.002){
   const X=mix(origin.mx,96,q),Y=mix(origin.my,101,q);
   if(under){glow(X,Y,33,plum,a)}
   else{
    const pulse=[];
    for(let m=0;m<=22;m++){
     const u=q*m/22;
     pulse.push(mix(origin.mx,96,u),mix(origin.my,101,u)+(m%2===0?0:sin(m*5+t*.02)*10))
    }
    line(pulse,tint(poison,.85*a),6.1);line(pulse,tint(gold,a),1.62);
    at(X,Y,a,()=>{
     glow(0,0,23,blush,.76);flower(0,0,t*.022,12,.96);flash(0,0,6,white)
    },0,.71+.53*q)
   }
  }
  const age=t-hit,u=window(age,23,131,532,793);
  if(u>.001){
   if(under)glow(96,92,65,plum,.76*u);
   else at(88,85,u,()=>{
    oval(0,0,21,21,tint('#2e093a',.86));oval(0,0,21,21,plum,3);oval(0,0,23,23,lilac,.93);
    for(let n=0;n<4;n++){
     const Y=7-n*5+Math.round(sin(n+t*.038)*1.9),X=-11+n*7;
     line([X,10,X,Y-3],gold,4.5)
    }
    line([-16,-17,16,17],poison,6.4);line([-15,-16,15,16],white,2.4);
    for(let m=0;m<6;m++){
     const v=((age/225+m/6)%1),X=(m%2?-1:1)*(19+14*v),Y=44*rnd(m+33)-22;
     line([X,Y,X+7,Y],tint(plum,sin(v*PI)),2.4);
     line([X-4,Y+3,X+1,Y+3],tint(gold,sin(v*PI)),1.1)
    }
   },0,.51+.49*u+.11*window(age,79,127,141,234))
  }
  impact(96,101,hit,.76,gold,plum);signal(hit+94,5,gold,90)
 }
 // Underground growth moves from right to left. Front and back portions of
 // the same two spirals surround the target and contract on the crack cue.
 function snare(){
  const hit=beats[10][0],age=t-hit;
  if(under){
   for(let m=0;m<11;m++){
    const q=clip((t-360-21*m)/315),a=window(q,0,.32,.53,1),X=237-14*m;
    glow(X,150,19,leaf,a*.71);
    if(a>0){
     const H=(9+12*rnd(55+m))*sin(q*PI);
     frond(X,151,-2.04+.31*sin(m),H,a,.81);frond(X,151,-.91,H*.72,a);
     oval(X,151,12*q,2*q,tint(lime,a),.98)
    }
   }
  }
  const alive=window(age,-144,-18,525,856);
  if(alive<.001)return;
  if(under){
   oval(96,150,55*alive,10*alive,tint(leaf,alive),3.2);
   oval(96,150,56*alive,10*alive,tint(lime,alive),1);
   glow(96,132,59,lime,alive*.43)
  }
  const length=step(age,-141,102)*(1-step(age,584,894)),rise=step(age,-50,131)*(1-step(age,494,749));
  for(let sign of [-1,1]){
   const pos=u=>{
    const angle=sign*1.56+u*7.32-.63*step(age,-83,292)+.15*sin(age*.011+sign);
    const width=(46+6*u-9*rise+3*cos(age*.009+u*5));
    return [96+width*cos(angle)-7*rise*u,144-u*(90+6*sign)+10*sin(angle),sin(angle)]
   };
   const strand=[];
   for(let n=0;n<=67;n++){
    const [A,B,D]=pos(n*length/67);strand.push({A,B,D})
   }
   // Continuous segments and a taper keep the vine legible at phone sizes.
   for(let pass=0;pass<3;pass++){
    for(let n=1;n<strand.length;n++){
     const prev=strand[n-1],{A,B,D}=strand[n];
     if((D<0)!==under)continue;
     const w=(8-5.7*(n/67)**3)*(1+.17*D);
     const offset=pass===2?-1.62:0;
     line([prev.A,prev.B+offset,A,B+offset],tint([pine,leaf,lime][pass],alive),w*[1,.79,.27][pass])
    }
   }
   for(let n=0;n<17;n++){
    const u=(n+.3)/17;
    if(u>length)continue;
    const [X,Y,D]=pos(u),[A,B]=pos(u+.01);
    if((D<0)!==under)continue;
    const theta=atan2(B-Y,A-X)+(n%2?1:-1)*1.08,life=alive*step(length,u,u+.068);
    at(X,Y,life,()=>{
     if(n%4===1)frond(0,0,0,13,1,.98);
     else{
      poly([-2,3,4,-3,13,-4,5,1,3,5],rose,blush,.59);
      poly([0,2,4,-3,13,-4],silk)
     }
    },theta,.88+.18*D)
   }
   const [X,Y,D]=pos(length);
   if((D<0)===under)flower(X,Y,age*.002*sign,10,window(age,31,175,483,657),sign===1)
  }
  impact(96,116,hit,.86,lime,leaf,true);
  signal(hit+127,3,gold,113)
 }
 function reaction(P,Q,time,k){
  const age=t-time,u=clip((age+192)/192),a=window(age,-193,-87,-14,43);
  if(!under&&a>.001){
   for(let j=-2;j<=2;j++){
    const X=P-(1-u)*(107-5*j),Y=Q+j*6;
    at(X,Y,a,()=>{
     poly([0,0,-12,-1.8,j===0?-53:-37,0,-12,1.8],j%2===0?gold:red);
     line([0,0,-25,0],white,1)
    },.04+j*.024)
   }
  }
  impact(P,Q,time,k,'#ffda88',red)
 }
 // Two bending leaf shields interlock at a blossom. Their hinge dips at contact.
 function guard(){
  const hit=i===22,a=hit?1-step(t,935,1240):window(t,192,477,1356,1684);
  if(a<=.002)return;
  const recoil=hit?window(t,471,540,588,822):0,K=z*.88+.12;
  const X=x-K*(46-4*recoil),Y=Math.max(82,Math.min(100,cy+4));
  if(under){
   glow(X,Y,65*K,leaf,.73*a);glow(cx,cy,62*K,lime,.28*a);
   for(let j=0;j<2;j++){
    oval(x,151,(54+8*j)*K,8+2*j,tint(j?leaf:lime,a*.9),1.2);
    for(let n=0;n<7;n++){
     const th=t*.002+n*tau/7;oval(x,151,(54+8*j)*K,8+2*j,tint(light,a),1.42,th,th+.24)
    }
   }
  }else at(X,Y,a,()=>{
   g.scale(.54+.46*a-.15*recoil,.53+.47*a);
   g.beginPath();g.moveTo(5,-49);g.bezierCurveTo(-36,-31,-39,22,3,46);
   g.quadraticCurveTo(25,16,20,-25);g.quadraticCurveTo(6,-32,5,-49);done(tint(pine,.83),lime,1.4);
   for(let side of [-1,1]){
    g.save();g.scale(1,side);
    g.beginPath();g.moveTo(-23,6);g.bezierCurveTo(-29,-13,-23,-37,10,-51);
    g.bezierCurveTo(1,-27,40,-32,11,3);g.closePath();done(tint(leaf,.71),light,1.47);
    g.beginPath();g.moveTo(-18,4);g.bezierCurveTo(-17,-14,-8,-33,10,-51);
    g.bezierCurveTo(-23,-37,-28,-16,-23,6);done(tint(lime,.65));
    for(let m=0;m<3;m++){
     const P=-13+m*4,Y=-11-8*m;
     line([P-6,Y-9,P,Y,P+16-m,Y-4],tint(light,.82),1.15)
    }
    g.beginPath();g.moveTo(-18,3);g.quadraticCurveTo(-10,-32,10,-50);done(null,light,1.76);
    g.restore()
   }
   glow(-4,0,22,lime,.62);
   flower(-3,0,t*.001,12,1);
   if(!hit)flash(-17,-31+66*step(t,468,1087),10,white,window(t,398,575,1066,1211),.16);
   if(recoil>0)glow(-12,0,46,white,.75*recoil);
   for(let k=0;k<2;k++){
    const q=(t/806+k*.5)%1;
    oval(12,0,39+9*q,48+7*q,tint(lime,(1-q)*.94),1.45,2.24,4.1)
   }
  },0,K);
  if(hit)reaction(sample(22,480,rad).x-69*K,94,480,.76)
 }
 function heal(){
  const a=window(t,224,545,1322,1741);if(a<=.001)return;
  const H=clip((t-288)/1313);
  if(under){
   glow(cx,cy,81*z,mint,a*.55);
   for(let j=0;j<3;j++){
    const q=clip((t-253-j*261)/716);
    oval(x,151,(26+35*rise(q))*z,6+6*rise(q),tint(mint,a*sin(q*PI)),2.17)
   }
  }
  for(let n=0;n<13;n++){
   const angle=n*tau/13+t*.00076;
   if((sin(angle)<0)!==under)continue;
   const u=step(t,269,670)*(1-step(t,1088,1645)),X=x+cos(angle)*48*z,Y=148+sin(angle)*7*z;
   frond(X,Y,-1.53+cos(angle)*1.12,19*u*z,a,1.18,mint,leaf,blue)
  }
  for(let j=0;j<2;j++){
   const h=((t-124)/938+j*.5)%1,path=[];
   for(let n=0;n<=40;n++){
    const th=(under?PI:0)+n*PI/40;
    path.push(x+cos(th)*55*z,147-(96*z)*h+sin(th)*12*z+cos(th)*6*z)
   }
   const fade=a*sin(h*PI);
   line(path,tint(blue,.61*fade),3.16);line(path,tint(mint,fade),1.44);
   const m=2*Math.floor(((t/648+j*.55)%1)*40);
   flash(path[m],path[m+1],6,white,fade)
  }
  if(under)return;
  const cross=()=>poly([-2,-7,2,-7,2,-2,7,-2,7,2,2,2,2,7,-2,7,-2,2,-7,2,-7,-2,-2,-2],white,blue,.79);
  for(let n=0;n<13;n++){
   const q=clip((t-344-57*n)/(506+219*rnd(n+52))),b=sin(q*PI);
   const X=x+(n%2?-1:1)*(34+30*rnd(n+77)+6*sin(n+q*4))*z,Y=145-q*(69+27*rnd(n+55))*z;
   at(X,Y,a*b,()=>{
    glow(0,0,19,mint,.88);
    if(n%3===1)flower(0,0,n+q,8,1,true);else cross()
   },0,.57+.36*rnd(n))
  }
  const on=window(t,550,701,1000,1277);
  at(cx,cy+16*z,on,()=>{
   glow(0,0,27,mint,.84);
   for(let j=0;j<6;j++)oval(9*cos(j*PI/3),9*sin(j*PI/3),5.74,5.74,blue);
   oval(0,0,10,10,mint);cross();flash(-8,-7,4.4,white,1,H)
  },0,z*(.52+on*.48))
 }
 function celebrate(){
  const a=window(t,414,772,2476,2892);if(a<=.001)return;
  const K=1+.55*(z-1);
  if(under){
   glow(x,95,89*K,gold,.52*a);
   for(let j=0;j<14;j++){
    const th=tau*j/14+.18+sin(t*.0016)*.13,r=(56+15*(j%2))*K;
    at(x,92,a,()=>poly([0,10,-5,36,0,r,5,36],tint(gold,.16)),th)
   }
   // Laurels unfurl from the ground, crowned with hand-painted flowers.
   for(let side of [-1,1]){
    const point=u=>[x+side*K*(17+55*sin(u*PI*.83)),151-(122*u-13*sin(PI*u))*K];
    const d=step(t,495,1235),p=[];
    for(let j=0;j<=37;j++)p.push(...point(d*j/37));
    line(p,tint(pine,a),4.6);line(p,tint(lime,a),2.22);
    for(let j=0;j<11;j++){
     const q=(j+.32)/11,life=a*step(d,q-.07,q+.039);
     const [X,Y]=point(q);
     frond(X,Y,-PI/2+side*(.96-q*.84+(j%2?.53:-.67)),(12+5*rnd(j))*K*life,life);
     if(j===3||j===7||j===10)flower(X,Y,side*j+t*.00061,(j===10?11:8)*K,life,j===7)
    }
   }
  }
  for(let n=0;n<42;n++){
   if((n%3===0)!==under)continue;
   const u=clip((t-604-rnd(41+n)*1040)/(814+386*rnd(n+52)));
   if(u<=0||u>=1)continue;
   const side=n%2?-1:1,p=x+side*(26+72*rnd(n+54)+18*sin(u*PI*1.36+n))*K;
   const q=137+37*u-(56+79*rnd(n+11))*sin(PI*u),v=a*sin(u*PI);
   if(n%3===1)flash(p,q,6.2,gold,v,u+n);
   else petal(p,q,n+u*6,6+6*rnd(n+21),v,Math.abs(cos(6*u+n)),n%5===0)
  }
  if(!under){
   const k=window(t,1174,1374,2392,2719);
   for(let n=-1;n<=1;n++){
    const P=x+20*n*K,Q=n===0?142:147;
    glow(P,Q,18,gold,k*.9);flower(P,Q,n+.13*t*.006,(n?8:12)*K,k,n!==0);
    flash(P-5,Q-7,5.5,white,k,t*.001+n)
   }
  }
 }
 function stumble(){
  const fallen=i===20,b=fallen?320:400,orig=sample(i,b,rad);
  reaction(orig.cx-18*z,orig.cy,b,fallen?1.1:.88);
  if(!fallen)return;
  if(under){
   const q=clip((t-1240)/415);
   if(q>0&&q<1){
    oval(x,150,(22+51*q)*z,3+8*q,tint('#e6ac88',1-q),1.75);
    for(let j=0;j<16;j++){
     const r=rnd(j+22);
     const p=x+(j%2?-1:1)*(18+44*q+19*r)*z,v=149-sin(q*PI)*(8+11*r);
     glow(p,v,7+q*7,'#b27a5f',.49*(1-q))
    }
   }
  }
  for(let j=0;j<16;j++){
   if((j%3===0)!==under)continue;
   const start=425+35*j+315*rnd(j),q=clip((t-start)/(702+485*rnd(j+11)));
   if(q<=0)continue;
   const target=x+(j%2?-1:1)*(29+50*rnd(j+3))*z;
   const px=mix(x,target,Math.sin(q*PI*.5))+6*sin(q*5)*sin(q*PI);
   const py=mix(85+26*rnd(j+42),149+(j%5)*2,q)-(20+37*rnd(j+94))*sin(q*PI);
   petal(px,py,j+4*q,5+6*rnd(j+6),window(q,0,.18,1.6,2)*(1-step(t,1890+j*27,2462+j*26)),Math.abs(cos(q*5+j))*.72,j%5===1)
  }
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 if(i===2)pollen();
 if(i===7||i===11)volley();
 if(i===10)snare();
 if(i===16||i===22)guard();
 if(i===17||i===20)stumble();
 if(i===18)heal();
 if(i===19)celebrate();
 if(i===21)jam();
 g.restore()
}

// A shared system of leaf veins, petals and dewdrops connects the three
// trap attacks. Standard has a hinge above the head, Radiant at the sides.
const garden=(()=>{
 const white='#fffdea',rose='#ff5888',gold='#ffcb47',nectar='#ffed8a',toxin='#d478ff';
 const night='#310544',pink='#ff9acc',lit='#caff68';
 function brush(g){
  const at=(x,y,a,fn,theta=0,size=1)=>{
   if(a<=.002||size<=.001)return;g.save();g.globalAlpha*=C(a);g.translate(x,y);if(theta)g.rotate(theta);if(size!==1)g.scale(size,size);fn();g.restore()
  };
  const ink=(fill,edge,w=1)=>{if(fill){g.fillStyle=fill;g.fill()}if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}};
  const path=(...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1])};
  const line=(col,w,...a)=>{path(...a);ink(null,col,w)};
  const poly=(col,...a)=>{path(...a);g.closePath();ink(col)};
  const oval=(x,y,b,h,col,w=0,rot=0,start=0,end=TAU)=>{if(!(b>0&&h>0))return;g.beginPath();g.ellipse(x,y,b,h,rot,start,end);if(w)ink(null,col,w);else ink(col)};
  const grad=(x,y,x2,y2,...colors)=>{const p=g.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>p.addColorStop(i/(colors.length-1),c));return p};
  const light=(x,y,r,c,a)=>at(x,y,a,()=>{
   const lum=g.createRadialGradient(0,0,0,0,0,r);lum.addColorStop(0,c+'f1');lum.addColorStop(.28,c+'8b');lum.addColorStop(.67,c+'2c');lum.addColorStop(1,c+'00');
   g.globalCompositeOperation='lighter';g.fillStyle=lum;g.fillRect(-r,-r,r*2,r*2)
  });
  const star=(x,y,r,c,a=1,rot=0)=>at(x,y,a,()=>{
   poly(c,0,-r,r*.157,-r*.18,r*.71,0,r*.16,r*.135,0,r,-r*.15,r*.15,-r*.75,0,-r*.16,-r*.16)
  },rot);
  const petal=(x,y,r,c,a,rot,flip=1)=>at(x,y,a,()=>{
   g.scale(Math.max(.16,abs(flip)),1);g.beginPath();g.moveTo(0,1);g.bezierCurveTo(-1.48,-.52,-.44,-1.5,0,-.79);g.bezierCurveTo(.65,-1.32,1.12,-.58,0,1);g.closePath();
   ink(grad(0,-1,0,1,white,c,c,'#a81260'),c,.075);
   line('#fff9dcab',.080,0,.77,-.13,.11,-.35,-.4)
  },rot,r);
  const leaf=(x,y,r,hue,shade,a,angle)=>at(x,y,a,()=>{
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-.73,-.44,.09,-1.36);g.quadraticCurveTo(.63,-.52,0,0);ink(grad(-.3,-1,.2,0,hue,shade),'#144634',.042);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-.73,-.44,.09,-1.36);g.quadraticCurveTo(-.12,-.68,0,0);ink(hue+'ac');
   line('#f3ffadaa',.042,0,-.02,-.035,-.62,.09,-1.36);
   line(hue,.03,-.03,-.37,.19,-.74);line(hue,.03,-.03,-.57,-.21,-.80)
  },angle,r);
  const drop=(x,y,r,c,a,rot=0)=>at(x,y,a,()=>{
   light(0,0,2.3,c,.64);
   g.beginPath();g.moveTo(0,-1.64);g.bezierCurveTo(.32,-.45,.92,-.42,.87,.35);g.bezierCurveTo(.79,1.4,-.92,1.21,-.87,.18);g.quadraticCurveTo(-.71,-.48,0,-1.64);
   ink(grad(-.4,-.8,.45,1,'#fffad0',c,'#b41d64'),white,.115);oval(-.37,0,.15,.29,white,0,.42)
  },rot,r);
  return {at,ink,path,line,poly,oval,grad,light,star,petal,leaf,drop}
 }
 function arena(g,s){
  const {t,rad}=s,{light,petal,star}=brush(g);
  const q=1.05-.05*R(t,206,1620)+.039*pulse(t,1923,2325,2379,2710);
  const hit=pulse(t,2360,2382,2398,2567),shake=hit*1.32*cos(t*.112);
  if(images.sky)g.drawImage(images.sky,180*(1-q),88*(1-q)+shake,360*q,200*q);
  g.fillStyle=rad?'#3605263e':'#1b041e43';g.fillRect(0,0,360,200);
  for(const cue of [368,1133,1533,1923,2370]){
   let u=C((t-cue)/591);
   if(u>0&&u<1)light(180,42,44+90*u,rad?gold:rose,(1-u)**2*.68)
  }
  const suction=pulse(t,1346,1839,2000,2455);
  for(let k=0;k<43;k++){
   const fac=prng(k+100),phase=k*3.86+t*.0046,speed=.36+fac,cycle=(t*.00039*speed+prng(k+140))%1;
   let x=375*prng(k+4)-7+21*sin(phase*.49),y=cycle*224-10;
   x+=suction*(92-x)*.54;y+=suction*(95-y)*.54;
   if(k%3===0)petal(x,y,1.45+fac*3.1,k%2?pink:rose,.79,phase,cos(phase*.84));
   else star(x,y,.44+fac*1.5,k%4?nectar:lit,.49+.39*sin(k+t*.005))
  }
  if(hit){g.save();g.globalAlpha*=.27*hit;g.fillStyle=rad?'#fff8af':'#ffb4d7';g.fillRect(0,0,360,200);g.restore()}
 }
 function cast(g,s,under){
  const {i,t,rad,mx,my,z,cx,cy}=s;
  if(![12,13,15].includes(i))return;
  const royal=i===15,double=i===12,venom=i===13,contact=beats[i].at(-1),dt=t-contact;
  const {at,ink,line,poly,oval,grad,light,star,petal,leaf,drop}=brush(g);
  const lime=rad?'#b2ffda':'#bcff58',shade=rad?'#0f9b82':'#47840a',fang=rad?'#bdfffa':'#fff7c3',body=rad?'#17755a':'#86b825',rim=rad?'#62f5c4':'#c8fb52';
  const accent=venom?toxin:double?gold:rad?gold:rose,throat=venom?'#7e27da':double?'#ea7221':'#fa2b77';
  g.save();g.lineJoin='round';g.lineCap='round';
  // A pair of thorn runners grows out from the stone floor, with the
  // near and far portions winding alternately around the opponent.
  function tendril(side,n){
   const f=pulse(t,1020+n*146,1509+n*123,2688+n*63,3195+n*41);
   if(f<.004)return;
   const base=n?47:36,theta=side>0?0:PI;
   function pos(u){
    const a=theta+u*TAU*(n?.9:1.25)+.17*sin(t*.005+n);
    const co=cos(a),si=sin(a);
    return [TX+co*(base+14*(1-u))+side*7*(1-f),153-(n?79:109)*u+si*11,si]
   }
   for(let k=0;k<53;k++){
    const u=k/53;if(u>=f)break;
    const [x,y,d]=pos(u),[b,v]=pos(Math.min(f,u+1.28/53));
    if((d<0)!==under)continue;
    const r=(1-.57*u)*(n?3.33:3.98)*Math.min(1,12*(f-u));
    line('#122f31',r*1.64,x,y,b,v);line(body,r*1.25,x,y,b,v);line(lime,r*.33,x,y-.74,b,v-.74);
    if(k%6===2){
     const angle=Math.atan2(v-y,b-x);
     at(x,y,1,()=>{poly(fang,-r,0,r,0,r*.24,-2*r);poly(lime,-r,0,r*.24,-2*r,0,0)},angle)
    }
    if(k%12===0&&f-u>.03)leaf(x,y,(6+4*prng(k+n))*R(f-u,0,.14),lime,shade,1,side*(.4+u*1.73))
   }
  }
  // Jaw halves close on different axes. Keep the seam visible for two frames.
  function lobe(x,y,tilt,dist,span,a,far){
   at(x,y,a,()=>{
    g.translate(0,-dist);
    const w=span,hi=far?12:9;
    const q=grad(0,-hi*2,0,hi,shade,body,lime);
    g.beginPath();g.moveTo(-w,4);
    g.bezierCurveTo(-.77*w,-hi*2.18,-.34*w,-hi*1.78,0,-1.47*hi);
    g.bezierCurveTo(.54*w,-2.18*hi,.9*w,-1.09*hi,w,4);
    g.quadraticCurveTo(0,-.4*hi,-w,4);
    ink(q,shade,1.6);
    g.beginPath();g.moveTo(-w+1,3);g.quadraticCurveTo(0,-hi*2,w-1,3);g.quadraticCurveTo(0,-hi*.32,-w+1,3);
    ink(grad(0,-hi,0,2,throat,rose),rim,1.23);
    for(let j=-3;j<=3;j++){
     const u=j/4,h=5.4+(1-abs(u))*5.4;
     at(u*w,2.8*u*u,1,()=>{
      g.beginPath();g.moveTo(-3.1,-1.8);g.quadraticCurveTo(-3,4,1,h);g.quadraticCurveTo(1.4,2,3.2,-1.8);ink(grad(-2,0,2,0,white,fang,rad?'#53bfcb':'#daa47c'),'#593459',.58)
     },u*.34)
    }
   },tilt)
  }
  if(royal){
   const growth=pulse(t,350,826,1710,1955);
   if(under){
    const c=60*z*growth;
    light(cx,cy,c+1,accent,growth*.58);
    at(cx,cy,growth,()=>{
     for(let j=0;j<14;j++)petal(0,-c,12+4*sin(t*.008+j),j%2?rose:gold,.85,0),g.rotate(TAU/14);
     oval(0,0,c*.9,c*.9,nectar+'cf',1.05)
    },-.00116*t);
    at(96,149,pulse(t,587,1078,2700,3154),()=>{
     const r=14+56*R(t,587,1455);
     oval(0,0,r,r*.22,lime,1.33);oval(0,0,r*.87,r*.18,accent,1.52);
     for(let n=0;n<20;n++){
      const q=t*.002+n*PI/10;leaf(cos(q)*r,sin(q)*r*.22,8+4*sin(t*.007+n)*.78,lime,shade,1,q+PI*.5)
     }
    })
   }
   const lure=pulse(t,493,672,1202,1590);
   if(!under&&lure>0){
    for(let n=0;n<20;n++){
     const u=C((t-553-n*26)/418);if(u<=0||u>=1)continue;
     const x0=mix(mx,TX,u),y0=mix(my,TY-16,u)+sin(PI*u)*(18*cos(n*2.74)-22);
     light(x0,y0,12,toxin,.62*sin(PI*u));petal(x0,y0,2.5+prng(n)*2,n%2?pink:toxin,lure,t*.006+n)
    }
    light(TX,TY-26,27,toxin,lure*.6)
   }
   for(const dir of [-1,1])tendril(dir,dir>0?0:1);
   if(under){
    const a=pulse(t,1504,1950,2360,2522),dist=58-57*R(t,2209,2370)+6*sin(t*.009)*(1-R(t,2209,2370));
    light(TX,TY,82,accent,.26*a);
    for(let n=0;n<2;n++)lobe(TX,TY,n*PI+(rad?PI/2:0),dist,47,a*.89,true)
   }
   const suction=pulse(t,1498,1762,1942,2260);
   if(!under&&suction>.01){
    for(let n=0;n<32;n++){
     const u=(t/588+prng(n+4))%1,angle=n*2.4+u*2.14;
     const x0=TX+cos(angle)*(103-80*u),y0=TY+sin(angle)*(85-65*u);
     petal(x0,y0,2+3.6*(1-u),n%3?rose:gold,suction*sin(u*PI),angle+1.5,cos(angle))
    }
   }
  }
  for(const [j,hit]of beats[i].entries()){
   const h=t-hit,pose=sample(i,hit,rad),x=pose.mx,y=pose.my;
   if(h< -480||h>722)continue;
   const size=(royal?1.3:double?(j?.92:.76):.98)*(rad?1.07:1);
   const charge=pulse(h,-390,-185,-112,-12),pressure=pulse(h,-146,-61,23,148);
   if(under){
    light(mx,my,57,accent,charge*.47);light(x,y,61*size,throat,pulse(h,-96,-8,51,288)*.78);
    if(charge>.003)for(let n=0;n<8;n++){
      const a=TAU*n/8+.007*t;star(mx+31*cos(a),my+28*sin(a),5*charge,nectar,charge,a)
    }
   }else{
    if(venom&&charge>0){
     for(let k=0;k<5;k++){
      const v=(t/281+prng(k))%1;
      drop(mx-11+14*cos(k*2),my-4+v*38,2.3+.99*prng(k+9),toxin,sin(PI*v)*charge)
     }
    }
    if(pressure>0){
     const gap=28*(1-R(h,-128,1))+10*R(h,23,156),ang=rad?PI*.5:0;
     at(x,y,pressure,()=>{
      for(let k=0;k<2;k++)at(0,0,1,()=>{
       g.beginPath();g.moveTo(-22,-gap-5);g.quadraticCurveTo(-3,-gap-14,21,-gap-7);
       g.quadraticCurveTo(-3,-gap-9,-22,-gap-5);ink(fang);
       for(const f of [-1,1])poly(fang,f*15-3,-gap-8,f*15,-gap+1,f*15+2,-gap-9)
      },k*PI)
     },ang,size)
    }
    const u=C(h/417),boom=1-(1-u)**3,a=pulse(h,-8,13,45,208);
    if(a>0){
     light(x,y,34*size,accent,a*.88);
     star(x,y,24*size,white,a,.48);star(x,y,16*size,nectar,a,1.1)
    }
    if(h>=0&&h<420){
     at(x,y,1-u,()=>{
      const w=8+34*boom;oval(0,0,w,w,accent,3*(1-u));oval(0,0,w-3,w-3,white,.91);
      for(let m=0;m<14;m++){
       const b=m*TAU/14+boom*.27,r=10+boom*(28+19*prng(m)),X=r*cos(b),Y=r*sin(b)+u*u*24;
       if(m%3===0)drop(X,Y,4.1*(1-u),accent,1,b-1.4);else petal(X,Y,4.45,j||m%2?accent:pink,1,b+u*4)
      }
     },0,size)
    }
    if(venom&&h>7){
     const a=pulse(h,12,145,391,697);
     light(TX,TY,48,toxin,.55*a);
     for(let n=0;n<17;n++){
      const q=(h/556+prng(32+n))%1,w=2+prng(n)*4;
      at(96+35*sin(2.1*n+q),133-q*88,a*sin(q*PI),()=>{
       oval(0,0,w,w,'#7a17ce9e');oval(0,0,w,w,toxin,1);star(-.34*w,-.38*w,1.55,white)
      })
     }
    }
   }
  }
  // Gold Signal motes follow the head throughout Frillure's return jump.
  if(!under&&!venom&&dt>32){
   const count=royal?7:4;
   for(let n=0;n<count;n++){
    const a=(dt-67-n*(royal?91:77))/(royal?539:389);if(a<0||a>1)continue;
    const h=(n%2?-1:1)*(24+n*3);
    const point=u=>[mix(94,mx,u),mix(100,my,u)+h*sin(PI*u)];
    const q=R(a,0,1),[x,y]=point(q),alpha=pulse(a,0,.13,.82,1);
    let tail=[];
    for(let k=0;k<10;k++)tail.push(...point(Math.max(0,q-.025*k)));
    at(0,0,alpha,()=>{line('#ed632e8f',3.5,...tail);line(nectar,1.24,...tail);light(x,y,14,gold,.82);drop(x,y,3.3,gold,1,.6);star(x,y,4,white)});
    star(mx,my,6,nectar,pulse(a,.7,.85,.91,1))
   }
  }
  g.restore()
 }
 return {arena,cast}
})();
function arena(g,s){garden.arena(g,s)}
function bites(g,s,under){garden.cast(g,s,under)}

function sample(i,t,rad){
 const {poses,path,jumps}=takes[i],k=poseAt(poses,t),set=rad?atlas.rad:atlas.std,p=set[k],z=rad?1.2:1;
 const center=key=>key[1]-(key.length>2?set[key[2]][key[3]||'hand'][0]:0);
 let x=center(path[0]),lift=0;
 for(let j=1;j<path.length;j++){
  const lo=path[j-1],hi=path[j];
  if(t>=hi[0]){x=center(hi);continue}
  x=mix(center(lo),center(hi),R(t,lo[0],hi[0]));break
 }
 // Jumps start and end at the contact plane. Standing cels share a baseline.
 for(const [a,b,h] of jumps)if(t>a&&t<b){const u=(t-a)/(b-a);lift=h*4*u*(1-u)}
 const offset=(rad?offsetRad:offsetStd)[k]||0;
 x+=offset*z;
 const y=ground-lift,fx=x+p.hand[0],fy=y+p.hand[1],rx=x+p.rear[0],ry=y+p.rear[1],mx=x+p.mouth[0],my=y+p.mouth[1];
 const cx=x+p.mouth[0]*.23,cy=y-p.height*.48;
 return {i,k,t,rad,p,x,y,z,cx,cy,fx,fy,rx,ry,mx,my,lift}
}
const offsetStd=[0,1,-1,-12],offsetRad=[0,2,-1,-8];
function effects(g,s,under){
 g.save();
 if([12,13,15].includes(s.i))bites(g,s,under);
 else{melee(g,s,under);frillSpells(g,s,under)}
 g.restore()
}
function shadow(g,x,w,f){
 g.save();g.translate(x,ground);g.scale(w,5.7);g.globalAlpha*=f;
 const shade=g.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#010414ee');shade.addColorStop(.55,'#010512bd');shade.addColorStop(1,'#02051200');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
function paintPose(g,{p,x,y}){
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-2*d),dh=p.height/(h-2*d);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh)
}
function drawBody(g,s,clean=false){
 const {i,k,t,rad,x,z,lift,p}=s;
 const trailing=[5,12,13,14,16,17,19,25,26,27].includes(k);
 const groundX=x+p.width*(trailing?.092:-.017);
 shadow(g,groundX,Math.min(61*z,p.width*.56)-lift*.36,.94-lift*.015);
 if(!clean&&((i===9&&t>=416&&t<720)||(i===4&&t>=446&&t<672)||(i===14&&t>863&&t<1054)||(i===15&&t>1970&&t<2370))){
  for(const dt of [99,49]){
   const q=sample(i,t-dt,rad);
   if(Math.hypot(q.x-x,q.y-s.y)<9)continue;
   g.save();g.globalAlpha*=dt===49?.20:.10;paintPose(g,q);g.restore()
  }
 }
 paintPose(g,s)
}
function liveSample(i,t,rad){
 const s=sample(i,t,rad);
 s.pose=s.p.name;
 return s;
}
function scenery(g,s){
 const {i,t}=s;
 const ac=i===15?pulse(t,146,722,3491,3975):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
