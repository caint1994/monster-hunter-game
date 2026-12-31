// Rimebell • Standard and Radiant battle animation
window.ScanbornRemakes.register('Rimebell',function(images){
'use strict';
const atlas={std:[
  {"src":"std1","name":"Hover","rect":[0,0,321,309],"pad":5,"width":94,"height":92,"ink":94,"hand":[-46.06,-44.16],"bell":[0,-10.12],"eyes":[-2.8200000000000025,-52.440000000000005]},
  {"src":"std1","name":"High chime","rect":[321,0,324,292],"pad":5,"width":103,"height":88,"ink":103,"hand":[-50.47,-51.040000000000006],"bell":[12.36,-8.799999999999997],"eyes":[-5.149999999999999,-48.400000000000006]},
  {"src":"std1","name":"Low swing","rect":[645,0,322,306],"pad":5,"width":100,"height":95,"ink":100,"hand":[-49,-17.100000000000005],"bell":[-14.000000000000002,-9.499999999999998],"eyes":[-3.9999999999999982,-52.25000000000001]},
  {"src":"std1","name":"Watch","rect":[967,0,353,307],"pad":5,"width":97,"height":88,"ink":97,"hand":[-47.53,-42.239999999999995],"bell":[8.729999999999997,-7.919999999999997],"eyes":[-2.910000000000003,-40.48]},
  {"src":"std1","name":"Draw claw","rect":[0,309,346,304],"pad":5,"width":103,"height":94,"ink":103,"hand":[-49.44,-30.079999999999995],"bell":[8.239999999999997,-7.519999999999996],"eyes":[-13.39,-41.35999999999999]},
  {"src":"std1","name":"Glide","rect":[346,309,325,266],"pad":5,"width":110,"height":77,"ink":110,"hand":[37.4,-38.5],"bell":[16.500000000000004,-6.159999999999997],"eyes":[-38.5,-33.879999999999995]},
  {"src":"std1","name":"Backswing","rect":[671,309,335,273],"pad":5,"width":105,"height":86,"ink":105,"hand":[-50.4,-53.32],"bell":[-15.750000000000002,-10.32],"eyes":[5.250000000000004,-56.75999999999999]},
  {"src":"std1","name":"Tuck","rect":[1006,309,273,296],"pad":5,"width":92,"height":87,"ink":92,"hand":[-38.64,-26.970000000000006],"bell":[5.520000000000005,-6.959999999999996],"eyes":[-13.800000000000002,-38.279999999999994]},
  {"src":"std1","name":"Guard","rect":[0,613,273,325],"pad":5,"width":89,"height":98,"ink":89,"hand":[-42.72,-45.08],"bell":[0,-8.819999999999997],"eyes":[-8.899999999999999,-59.78]},
  {"src":"std1","name":"Brace","rect":[273,613,303,303],"pad":5,"width":97,"height":96,"ink":97,"hand":[-36.86,-56.64000000000001],"bell":[-27.160000000000004,-14.400000000000002],"eyes":[2.910000000000003,-67.19999999999999]},
  {"src":"std1","name":"Project","rect":[576,613,365,315],"pad":5,"width":102,"height":91,"ink":102,"hand":[-48.96,-51.870000000000005],"bell":[4.080000000000004,-10.92],"eyes":[2.040000000000002,-51.870000000000005]},
  {"src":"std1","name":"Fortify","rect":[941,613,295,322],"pad":5,"width":84,"height":94,"ink":84,"hand":[-28.56,-26.320000000000004],"bell":[-0.8400000000000007,-5.640000000000005],"eyes":[-7.560000000000002,-46.06]},
  {"src":"std2","name":"Quick jab","rect":[0,0,300,303],"pad":5,"width":95,"height":95,"ink":95,"hand":[-46.55,-49.4],"bell":[0.9500000000000008,-10.45],"eyes":[-2.8500000000000023,-53.2]},
  {"src":"std2","name":"Ice slash","rect":[300,0,390,290],"pad":5,"width":113,"height":85,"ink":113,"hand":[-55.37,-40.8],"bell":[25.99,-8.499999999999998],"eyes":[5.650000000000005,-41.65]},
  {"src":"std2","name":"Low rake","rect":[690,0,350,298],"pad":5,"width":109,"height":85,"ink":109,"hand":[-52.32,-8.499999999999998],"bell":[29.430000000000003,-11.05],"eyes":[-2.180000000000002,-37.4]},
  {"src":"std2","name":"Backhand","rect":[1040,0,360,307],"pad":5,"width":102,"height":92,"ink":102,"hand":[-49.98,-43.239999999999995],"bell":[8.159999999999997,-10.12],"eyes":[-3.0600000000000027,-55.199999999999996]},
  {"src":"std2","name":"Cross cut","rect":[0,307,313,293],"pad":5,"width":97,"height":94,"ink":97,"hand":[-44.620000000000005,-32.9],"bell":[16.490000000000006,-8.459999999999997],"eyes":[-2.910000000000003,-51.7]},
  {"src":"std2","name":"Scoop","rect":[313,307,365,288],"pad":5,"width":104,"height":89,"ink":104,"hand":[-48.879999999999995,-15.130000000000004],"bell":[22.879999999999995,-16.020000000000003],"eyes":[-3.1200000000000028,-41.83]},
  {"src":"std2","name":"Rising claw","rect":[678,307,360,279],"pad":5,"width":108,"height":85,"ink":108,"hand":[-51.839999999999996,-66.3],"bell":[1.080000000000001,-8.499999999999998],"eyes":[2.160000000000002,-54.4]},
  {"src":"std2","name":"High sweep","rect":[1038,307,285,324],"pad":5,"width":92,"height":100,"ink":92,"hand":[-43.239999999999995,-86],"bell":[-13.800000000000002,-18.000000000000004],"eyes":[-5.52,-63]},
  {"src":"std2","name":"Wind the bell","rect":[0,631,302,294],"pad":5,"width":96,"height":96,"ink":96,"hand":[-45.12,-80.64],"bell":[-25.92,-27.840000000000003],"eyes":[0.9600000000000009,-65.28]},
  {"src":"std2","name":"Bell slam","rect":[302,631,288,326],"pad":5,"width":94,"height":100,"ink":94,"hand":[-34.78,-88],"bell":[-38.540000000000006,-6.999999999999995],"eyes":[-9.399999999999999,-46]},
  {"src":"std2","name":"Flash dive","rect":[590,631,412,222],"pad":5,"width":126,"height":69,"ink":126,"hand":[-61.74,-21.390000000000004],"bell":[44.099999999999994,-6.899999999999999],"eyes":[-3.7800000000000034,-22.08]},
  {"src":"std2","name":"Landing","rect":[1002,631,378,234],"pad":5,"width":106,"height":72,"ink":106,"hand":[-51.94,-15.119999999999997],"bell":[0,-2.8800000000000026],"eyes":[-7.420000000000001,-26.64]},
  {"src":"std3","name":"Focus","rect":[0,0,272,323],"pad":5,"width":79,"height":98,"ink":79,"hand":[-22.910000000000004,-15.680000000000003],"bell":[-2.370000000000002,-12.74],"eyes":[-7.899999999999999,-54.88]},
  {"src":"std3","name":"Draw chime","rect":[272,0,345,303],"pad":5,"width":102,"height":91,"ink":102,"hand":[-49.98,-44.589999999999996],"bell":[15.300000000000002,-12.740000000000002],"eyes":[-5.099999999999999,-52.78000000000001]},
  {"src":"std3","name":"Release","rect":[617,0,358,304],"pad":5,"width":105,"height":87,"ink":105,"hand":[-51.449999999999996,-35.67],"bell":[-42,-12.180000000000001],"eyes":[-8.400000000000002,-45.24]},
  {"src":"std3","name":"Great peal","rect":[975,0,368,313],"pad":5,"width":111,"height":91,"ink":111,"hand":[-54.39,-61.879999999999995],"bell":[-45.510000000000005,-31.849999999999998],"eyes":[-3.3300000000000027,-61.879999999999995]},
  {"src":"std3","name":"Recoil","rect":[0,323,314,287],"pad":5,"width":97,"height":92,"ink":97,"hand":[-46.559999999999995,-63.48],"bell":[-12.610000000000001,-12.88],"eyes":[-7.760000000000002,-58.88]},
  {"src":"std3","name":"Flinch","rect":[314,323,343,309],"pad":5,"width":91,"height":91,"ink":91,"hand":[-43.68,-26.390000000000004],"bell":[0.9100000000000008,-9.099999999999998],"eyes":[-7.280000000000001,-40.03999999999999]},
  {"src":"std3","name":"Winded","rect":[657,323,294,315],"pad":5,"width":85,"height":94,"ink":85,"hand":[-40.8,-12.22],"bell":[-5.95,-8.459999999999997],"eyes":[-13.599999999999998,-39.480000000000004]},
  {"src":"std3","name":"Falling","rect":[951,323,355,284],"pad":5,"width":100,"height":78,"ink":100,"hand":[-49,-6.239999999999997],"bell":[14.000000000000002,-6.239999999999997],"eyes":[-13,-28.08]},
  {"src":"std3","name":"Silent","rect":[0,638,351,220],"pad":5,"width":98,"height":62,"ink":98,"hand":[-47.04,-5.579999999999998],"bell":[-23.52,-8.680000000000001],"eyes":[3.9200000000000035,-37.199999999999996]},
  {"src":"std3","name":"Salute","rect":[351,638,297,307],"pad":5,"width":93,"height":97,"ink":93,"hand":[-44.64,-70.81],"bell":[-6.510000000000001,-9.699999999999998],"eyes":[-8.370000000000003,-54.32000000000001]},
  {"src":"std3","name":"Crescendo","rect":[648,638,346,290],"pad":5,"width":107,"height":92,"ink":107,"hand":[-52.43,-55.199999999999996],"bell":[-9.630000000000003,-10.12],"eyes":[-8.560000000000002,-53.36000000000001]},
  {"src":"std3","name":"Victory","rect":[994,638,316,296],"pad":5,"width":97,"height":97,"ink":97,"hand":[-46.559999999999995,-50.440000000000005],"bell":[-21.339999999999996,-10.669999999999998],"eyes":[-8.730000000000002,-58.199999999999996]}
],rad:[
  {"src":"rad1","name":"Hover","rect":[0,0,319,322],"pad":5,"width":112.8,"height":110.39999999999999,"ink":112.8,"hand":[37.224,-78.38399999999999],"bell":[-30.456,-9.935999999999996],"eyes":[5.640000000000005,-72.86399999999999]},
  {"src":"rad1","name":"High chime","rect":[319,0,339,276],"pad":5,"width":123.6,"height":105.6,"ink":123.6,"hand":[50.676,-74.976],"bell":[-21.011999999999997,-31.680000000000003],"eyes":[7.416000000000007,-65.472]},
  {"src":"rad1","name":"Low swing","rect":[658,0,333,319],"pad":5,"width":120,"height":114,"ink":120,"hand":[55.199999999999996,-39.9],"bell":[-40.8,-11.399999999999997],"eyes":[2.400000000000002,-66.12]},
  {"src":"rad1","name":"Watch","rect":[991,0,334,318],"pad":5,"width":116.39999999999999,"height":105.6,"ink":116.39999999999999,"hand":[-18.623999999999995,-38.016],"bell":[-38.41199999999999,-8.447999999999995],"eyes":[-6.983999999999999,-58.08]},
  {"src":"rad1","name":"Draw claw","rect":[0,322,333,315],"pad":5,"width":123.6,"height":112.8,"ink":123.6,"hand":[54.38399999999999,-95.88],"bell":[-37.08,-12.407999999999998],"eyes":[-4.943999999999997,-78.96]},
  {"src":"rad1","name":"Glide","rect":[333,322,383,235],"pad":5,"width":132,"height":92.39999999999999,"ink":132,"hand":[25.07999999999999,-50.82],"bell":[15.84,-7.391999999999996],"eyes":[-51.480000000000004,-38.808]},
  {"src":"rad1","name":"Backswing","rect":[716,322,342,292],"pad":5,"width":126,"height":103.2,"ink":126,"hand":[52.92,-60.88800000000001],"bell":[-39.06,-39.216],"eyes":[10.079999999999995,-76.368]},
  {"src":"rad1","name":"Tuck","rect":[1058,322,329,277],"pad":5,"width":110.39999999999999,"height":104.39999999999999,"ink":110.39999999999999,"hand":[-1.104000000000001,-31.320000000000004],"bell":[-29.808,-12.527999999999999],"eyes":[-4.415999999999998,-50.111999999999995]},
  {"src":"rad1","name":"Guard","rect":[0,637,308,321],"pad":5,"width":106.8,"height":117.6,"ink":106.8,"hand":[-6.4079999999999995,-51.74399999999999],"bell":[-42.72,-49.392],"eyes":[1.068000000000001,-76.44]},
  {"src":"rad1","name":"Brace","rect":[308,637,307,301],"pad":5,"width":116.39999999999999,"height":115.19999999999999,"ink":116.39999999999999,"hand":[-16.296,-52.99199999999999],"bell":[-34.919999999999995,-20.736000000000004],"eyes":[1.164000000000001,-71.42399999999999]},
  {"src":"rad1","name":"Project","rect":[615,637,328,321],"pad":5,"width":122.39999999999999,"height":109.2,"ink":122.39999999999999,"hand":[-55.08,-72.07199999999999],"bell":[-33.048,-12.011999999999999],"eyes":[-1.224000000000001,-73.16399999999999]},
  {"src":"rad1","name":"Fortify","rect":[943,637,282,324],"pad":5,"width":100.8,"height":112.8,"ink":100.8,"hand":[12.096,-50.75999999999999],"bell":[-19.152,-12.407999999999998],"eyes":[-3.0240000000000027,-67.67999999999999]},
  {"src":"rad2","name":"Quick jab","rect":[0,0,319,309],"pad":5,"width":114,"height":114,"ink":114,"hand":[-55.86,-53.58],"bell":[50.16,-37.62],"eyes":[-14.82,-66.12]},
  {"src":"rad2","name":"Ice slash","rect":[319,0,370,305],"pad":5,"width":135.6,"height":102,"ink":135.6,"hand":[-66.444,-54.06],"bell":[61.01999999999999,-40.800000000000004],"eyes":[-10.848000000000003,-58.14000000000001]},
  {"src":"rad2","name":"Low rake","rect":[689,0,369,286],"pad":5,"width":130.79999999999998,"height":102,"ink":130.79999999999998,"hand":[-64.09199999999998,-8.159999999999997],"bell":[58.859999999999985,-55.080000000000005],"eyes":[-15.695999999999998,-40.800000000000004]},
  {"src":"rad2","name":"Backhand","rect":[1058,0,334,333],"pad":5,"width":122.39999999999999,"height":110.39999999999999,"ink":122.39999999999999,"hand":[-59.97599999999999,-64.032],"bell":[51.408,-33.120000000000005],"eyes":[0,-75.07199999999999]},
  {"src":"rad2","name":"Cross cut","rect":[0,333,291,295],"pad":5,"width":116.39999999999999,"height":112.8,"ink":116.39999999999999,"hand":[-57.035999999999994,-57.528],"bell":[51.21599999999999,-32.712],"eyes":[-6.983999999999999,-69.93599999999999]},
  {"src":"rad2","name":"Scoop","rect":[291,333,309,307],"pad":5,"width":124.8,"height":106.8,"ink":124.8,"hand":[-58.656,-10.679999999999998],"bell":[54.91199999999999,-59.80800000000001],"eyes":[-24.96,-52.332]},
  {"src":"rad2","name":"Rising claw","rect":[600,333,344,276],"pad":5,"width":129.6,"height":102,"ink":129.6,"hand":[-62.208,-77.52],"bell":[57.023999999999994,-25.5],"eyes":[-2.5920000000000023,-75.48]},
  {"src":"rad2","name":"High sweep","rect":[944,333,297,314],"pad":5,"width":110.39999999999999,"height":120,"ink":110.39999999999999,"hand":[-52.992,-103.2],"bell":[35.32799999999999,-19.200000000000003],"eyes":[-7.728,-86.39999999999999]},
  {"src":"rad2","name":"Wind the bell","rect":[0,647,309,323],"pad":5,"width":115.19999999999999,"height":115.19999999999999,"ink":115.19999999999999,"hand":[-54.14399999999999,-35.712],"bell":[44.928,-101.37599999999999],"eyes":[-24.192,-65.664]},
  {"src":"rad2","name":"Bell slam","rect":[309,647,337,330],"pad":5,"width":112.8,"height":120,"ink":112.8,"hand":[45.120000000000005,-82.8],"bell":[-37.224,-10.799999999999997],"eyes":[1.128000000000001,-70.80000000000001]},
  {"src":"rad2","name":"Flash dive","rect":[646,647,377,223],"pad":5,"width":151.2,"height":82.8,"ink":151.2,"hand":[-72.576,-36.431999999999995],"bell":[69.55199999999999,-45.54],"eyes":[-21.168,-38.087999999999994]},
  {"src":"rad2","name":"Landing","rect":[1023,647,352,275],"pad":5,"width":127.19999999999999,"height":86.39999999999999,"ink":127.19999999999999,"hand":[-59.78399999999999,-5.184000000000004],"bell":[40.70399999999999,-8.639999999999997],"eyes":[-22.895999999999997,-38.01599999999999]},
  {"src":"rad3","name":"Focus","rect":[0,0,250,329],"pad":5,"width":94.8,"height":117.6,"ink":94.8,"hand":[-17.064,-52.919999999999995],"bell":[-18.012,-10.583999999999996],"eyes":[-1.8960000000000017,-70.55999999999999]},
  {"src":"rad3","name":"Draw chime","rect":[250,0,322,308],"pad":5,"width":122.39999999999999,"height":109.2,"ink":122.39999999999999,"hand":[-57.52799999999999,-44.772000000000006],"bell":[56.303999999999995,-60.06000000000001],"eyes":[-9.792000000000002,-66.612]},
  {"src":"rad3","name":"Release","rect":[572,0,358,302],"pad":5,"width":126,"height":104.39999999999999,"ink":126,"hand":[52.92,-57.42],"bell":[-52.919999999999995,-39.672],"eyes":[8.819999999999993,-59.508]},
  {"src":"rad3","name":"Great peal","rect":[930,0,369,306],"pad":5,"width":133.2,"height":109.2,"ink":133.2,"hand":[61.27199999999999,-81.9],"bell":[-54.612,-46.956],"eyes":[-2.664000000000002,-64.42800000000001]},
  {"src":"rad3","name":"Recoil","rect":[0,329,309,314],"pad":5,"width":116.39999999999999,"height":110.39999999999999,"ink":116.39999999999999,"hand":[47.724,-66.24],"bell":[-38.41199999999999,-30.912],"eyes":[10.475999999999996,-87.216]},
  {"src":"rad3","name":"Flinch","rect":[309,329,280,324],"pad":5,"width":109.2,"height":109.2,"ink":109.2,"hand":[7.643999999999995,-41.496],"bell":[-30.576000000000004,-7.643999999999995],"eyes":[-7.644000000000001,-57.876000000000005]},
  {"src":"rad3","name":"Winded","rect":[589,329,281,323],"pad":5,"width":102,"height":112.8,"ink":102,"hand":[20.399999999999995,-20.304000000000006],"bell":[-30.599999999999998,-10.151999999999996],"eyes":[-6.12,-60.912]},
  {"src":"rad3","name":"Falling","rect":[870,329,357,279],"pad":5,"width":120,"height":93.6,"ink":120,"hand":[6.000000000000005,-8.423999999999996],"bell":[-48,-14.040000000000001],"eyes":[-10.800000000000002,-36.504]},
  {"src":"rad3","name":"Silent","rect":[0,653,345,235],"pad":5,"width":117.6,"height":74.39999999999999,"ink":117.6,"hand":[-5.879999999999998,-6.695999999999997],"bell":[-49.391999999999996,-10.416],"eyes":[-11.759999999999996,-37.199999999999996]},
  {"src":"rad3","name":"Salute","rect":[345,653,286,312],"pad":5,"width":111.6,"height":116.39999999999999,"ink":111.6,"hand":[47.988,-88.464],"bell":[-31.248,-11.639999999999997],"eyes":[-1.116000000000001,-77.98799999999999]},
  {"src":"rad3","name":"Crescendo","rect":[631,653,357,324],"pad":5,"width":128.4,"height":110.39999999999999,"ink":128.4,"hand":[61.632,-81.696],"bell":[-53.928,-86.112],"eyes":[2.5680000000000023,-81.696]},
  {"src":"rad3","name":"Victory","rect":[988,653,299,323],"pad":5,"width":116.39999999999999,"height":116.39999999999999,"ink":116.39999999999999,"hand":[47.724,-75.66],"bell":[-32.592,-12.803999999999997],"eyes":[-2.328000000000002,-79.15199999999999]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Ice Claw","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660]},
  {"i":2,"name":"Echo Chime","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660,896]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Rime Rake","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"],"hits":[660,857,1074]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Mind Prism","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,818]},
  {"i":12,"name":"Psychic Bastion","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[],"self":true,"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660,1036]},
  {"i":15,"name":"Winter Requiem","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":840,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[],"self":true,"guard":true},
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
function take(i,poses,travel=[]){takes[i]={poses,path:[[0,X,0],...travel]}}
function poseAt(q,t){let k=q[0];for(let j=1;j<q.length;j+=2){if(t<q[j])break;k=q[j+1]}return k}
// On the return beat the clapper swings past centre and the cuffs catch up.
take(0,[0,420,1,755,0,1120,2,1480,0,1910,3,2100,0,2500,1,2820,0,3250,2,3590,0,3980,3,4190,0],
[[450,253,4],[1150,255,-3],[1760,253,2],[1980,249,4],[2260,253,0],[2620,255,4],[3390,252,-3],[4010,249,3],[4380,253,0]]);
// Route keys: time, centre x, hover offset. Optional pose id targets
// a claw contact at x (or a bell strike when the fifth field is set).
take(1,[0,153,3,288,4,456,5,588,13,741,15,872,6,1066,2,1292,0],
 [[138,253,0],[348,263,8],[474,241,7],[643,113,-3,13],[712,113,-3,13],[812,179,0],[1054,242,6],[1190,256,-3],[1390,253,0]]);
take(2,[0,125,24,222,25,355,26,722,25,890,2,1077,0],
 [[128,253,0],[292,263,6],[386,243,1],[473,253,4],[713,258,1],[996,251,-3],[1284,253,0]]);
take(3,[0,222,3,363,4,468,5,573,12,730,3,803,6,957,0],
 [[180,253,0],[352,257,-3],[488,214,5],[633,119,0,12],[690,119,0,12],[810,212,7],[1010,254,-3],[1199,253,0]]);
take(4,[0,124,7,216,1,321,20,529,21,710,23,950,11,1104,6,1305,1,1463,0],
 [[110,253,0],[227,256,-5],[395,209,28],[483,185,30],[658,115,-12,21,1],[695,115,-12,21,1],[739,170,-17],[917,175,-16],[1083,195,0],[1268,248,13],[1470,254,0]]);
take(5,[0,136,3,276,4,385,5,523,17,590,14,748,4,825,16,976,7,1073,6,1305,2,1470,0],
 [[130,253,0],[270,262,0],[500,186,-1],[630,113,-5,14],[716,113,-5,14],[782,197,3],[868,111,2,16],[940,111,2,16],[1073,191,6],[1322,255,-3],[1497,253,0]]);
take(6,[0,245,3,344,5,485,7,588,14,725,3,837,6,1032,2,1205,0],
 [[165,253,0],[359,247,6],[518,195,0],[649,124,-5,14],[702,124,-5,14],[870,223,7],[1100,256,-2],[1210,253,0]]);
take(7,[0,126,1,242,25,357,26,810,24,998,1,1215,0],
 [[128,253,0],[271,258,8],[385,247,2],[516,257,-3],[768,254,3],[1002,249,8],[1257,253,0]]);
take(8,[0,144,4,284,5,443,3,572,13,732,4,794,15,927,17,1001,18,1157,19,1251,6,1455,2,1661,0],
 [[122,253,0],[270,259,7],[449,209,3],[637,114,1,13],[692,114,1,13],[762,182,-4],[840,109,-1,15],[897,109,-1,15],[957,192,-11],[1054,114,-8,18],[1091,114,-8,18],[1203,168,12],[1290,190,9],[1485,253,-4],[1673,253,0]]);
take(9,[0,136,3,278,7,419,5,505,22,761,13,831,5,920,6,1108,2,1301,0],
 [[128,253,0],[343,268,-6],[477,250,3],[652,105,-2,22],[713,105,-2,22],[858,183,1],[1042,246,8],[1162,258,-3],[1325,253,0]]);
take(10,[0,146,24,282,4,403,5,484,17,584,18,746,19,857,6,979,10,1176,8,1366,1,1539,0],
 [[130,253,0],[286,259,7],[458,190,-4],[532,187,-13],[645,113,-8,18],[687,113,-8,18],[810,182,14],[986,246,4],[1148,253,1],[1387,253,6],[1550,253,0]]);
take(11,[0,106,24,208,25,349,26,466,25,520,27,867,25,999,2,1214,0],
 [[98,253,0],[247,262,6],[390,243,-1],[475,259,4],[538,241,-1],[662,259,5],[865,253,2],[1054,250,-3],[1230,253,0]]);
take(12,[0,101,2,220,24,457,10,638,8,810,11,1026,24,1257,10,1421,8,1625,1,1835,0],
 [[110,253,0],[236,253,-5],[570,253,9],[690,250,-3],[1021,253,3],[1268,253,8],[1455,254,-3],[1727,253,6],[1887,253,0]]);
take(13,[0,90,7,173,24,249,25,362,27,876,26,1029,25,1211,6,1341,2,1512,0],
 [[110,253,0],[314,265,7],[407,239,-1],[540,257,5],[831,256,1],[1023,260,-2],[1230,249,4],[1378,253,-2],[1565,253,0]]);
take(14,[0,140,2,252,5,413,17,574,18,735,19,828,20,966,21,1110,23,1300,7,1430,6,1635,2,1789,0],
 [[120,253,0],[227,259,-3],[427,193,-5],[557,186,-13],[648,112,-7,18],[706,112,-7,18],[819,188,24],[903,184,26],[1030,114,-13,21,1],[1091,114,-13,21,1],[1153,167,-17],[1288,179,-15],[1492,223,6],[1629,254,3],[1798,253,0]]);
// Winter Requiem: chime 403, frost 733, mind 1186, chime 1552,
// defend 2002, sonic impact 2370. Raise both defences as the echoes return.
take(15,[0,184,2,297,25,418,24,716,1,876,24,1163,10,1376,24,1523,25,1735,20,1881,25,1984,26,2068,27,2512,26,2640,6,2782,10,2990,8,3230,11,3420,10,3604,1,3841,0],
 [[145,253,0],[308,250,-6],[606,253,3],[862,254,10],[1186,249,14],[1440,253,7],[1607,257,12],[1812,262,15],[1980,268,7],[2125,230,0],[2243,245,2],[2476,253,6],[2663,262,1],[2840,249,-5],[3081,251,5],[3411,253,1],[3620,253,7],[3860,253,0]]);
take(16,[0,106,3,244,10,408,8,1272,11,1436,10,1582,2,1735,0],
 [[123,253,0],[309,247,3],[434,251,-4],[1271,253,-4],[1526,249,4],[1768,253,0]]);
take(17,[0,388,28,534,29,743,30,928,7,1057,2,1255,0],
 [[393,253,0],[488,269,8],[683,263,2],[883,255,-9],[1124,250,3],[1325,253,0]]);
take(18,[0,124,2,238,24,580,1,764,24,1136,1,1331,3,1490,0],
 [[133,253,0],[267,253,-5],[711,253,7],[960,253,3],[1178,253,7],[1541,253,0]]);
take(19,[0,161,2,346,24,506,33,703,34,1025,33,1216,1,1390,35,1974,33,2162,35],
 [[145,253,0],[354,253,-8],[813,253,17],[1126,255,2],[1298,253,-2],[1537,253,5],[1830,253,1],[2072,253,8],[2309,253,0]]);
take(20,[0,312,28,482,29,668,30,921,31,1234,32],
 [[308,253,0],[441,263,7],[684,257,2],[915,253,-3],[1240,246,-18],[1390,245,-18]]);
take(21,[0,134,7,266,24,418,10,569,11,823,8,1146,10,1295,2,1447,0],
 [[110,253,0],[237,253,-4],[460,253,5],[653,251,-7],[821,253,-4],[1125,253,-2],[1321,253,4],[1486,253,0]]);
take(22,[8,457,9,714,8,944,10,1121,2,1298,0],
 [[456,253,-2],[550,268,2],[680,264,-5],[822,253,-4],[1046,251,3],[1215,253,0]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Rimebell's claw and clapper effects. Both passes use the move's own contact clock.
function melee(g,s,under){
 const {t,i,rad,z,cx,cy,fx,fy,bx,by}=s;
 const sequence=({1:'S',3:'J',4:'D',5:'BS',6:'B',8:'SBU',9:'S',10:'U',14:'UD'})[i];
 if(!sequence)return;
 const hits=beats[i],lead=hits[0],last=hits[hits.length-1];
 if(t<lead-488||t>last+936)return;
 const {PI,sin,cos,sqrt,abs}=Math,tw=PI*2;
 const sat=v=>Math.min(1,Math.max(0,v)),blend=(a,b,v)=>a+(b-a)*v;
 const ease=(v,a,b)=>{let u=sat((v-a)/(b-a));return u*u*(3-2*u)};
 const pulse=(v,a,b,c,d)=>ease(v,a,b)*(1-ease(v,c,d));
 const rand=n=>{const f=sin(n*56.27+119.023)*49283.182;return f-Math.floor(f)};
 const white='#feffff',pale=rad?'#dbfffc':'#e9faff',ice=rad?'#79ffe7':'#8ce8ff',
       sky=rad?'#16e5cd':'#3fbaff',edge=rad?'#008db3':'#476ce7',shade=rad?'#4842a6':'#334aaf',
       core=rad?'#ff6eb2':'#ffcb64',shine=rad?'#ffc3e5':'#fff1bf',mind=rad?'#fc90e8':'#c39bff';
 const extra=rad?1.095:1;
 function at(x,y,a,fn,q=1,r=0){
  if(a<.002||q<.002)return;
  g.save();g.globalAlpha*=sat(a);g.translate(x,y);if(r)g.rotate(r);if(q!==1)g.scale(q,q);fn();g.restore()
 }
 function fill(c,w){
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function poly(c,...p){
  g.beginPath();g.moveTo(p[0],p[1]);for(let u=2;u<p.length;u+=2)g.lineTo(p[u],p[u+1]);g.closePath();fill(c)
 }
 function line(c,w,...p){
  g.beginPath();g.moveTo(p[0],p[1]);for(let u=2;u<p.length;u+=2)g.lineTo(p[u],p[u+1]);fill(c,w)
 }
 function ring(x,y,w,h,c,l,start=0,end=tw,r=0){
  if(w<=0||h<=0)return;
  g.beginPath();g.ellipse(x,y,w,h,r,start,end);fill(c,l)
 }
 function linear(x,y,a,b,...c){
  const grad=g.createLinearGradient(x,y,a,b);c.forEach((v,n)=>grad.addColorStop(n/(c.length-1),v));return grad
 }
 function glow(x,y,r,c,a){
  if(a<.002||r<.002)return;
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,c);grad.addColorStop(.35,c+'84');grad.addColorStop(1,c+'00');
  g.save();g.globalAlpha*=sat(a);g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
 }
 function spark(x,y,R,c,a=1,theta=0){
  at(x,y,a,()=>{
   g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.09,-.08,0,-1.53);g.quadraticCurveTo(.08,-.08,1,0);
   g.quadraticCurveTo(.08,.08,0,1.53);g.quadraticCurveTo(-.09,.08,-1,0);fill(c)
  },R,theta)
 }
 function flake(x,y,R,a,theta){
  at(x,y,a,()=>{
   for(let j=0;j<6;j++){
    g.rotate(PI/3);line(pale,1.24,0,0,0,-10);line(ice,1.13,-2.9,-6.7,0,-4,2.9,-6.7);
    poly(white,0,-8,-1.25,-10,0,-12.3,1.25,-10)
   }
   spark(0,0,3,white)
  },R*.1,theta)
 }
 function chip(x,y,r,theta,a,tint=false){
  at(x,y,a,()=>{
   poly(tint?core:sky,0,-1,.39,.22,0,1,-.53,.18);
   poly(tint?shine:pale,0,-1,.04,.12,-.53,.18);poly(white,0,-1,.39,.22,.04,.12);
   poly(tint?mind:edge,.04,.12,.39,.22,0,1)
  },r,theta)
 }
 // Threaded ice particles are released along the actual claw path on approach.
 function charge(X,Y,amount,heavy){
  if(!under){
   at(X,Y,amount,()=>{
    for(let n=0;n<(heavy?10:6);n++){
     const u=(t/424+rand(n))%1,phi=n*2.4+u*2.7,r=3+(1-u)*(heavy?29:19);
     chip(r*cos(phi),r*sin(phi),1.4+rand(n+53)*3.1,phi+1.45,sin(u*PI),n%3===0)
    }
    spark(0,0,4.8+sin(t*.05)*1.1,white,1,t*.006)
   },z)
  }else{
   glow(X,Y,z*(heavy?32:23),sky,amount*.77);glow(X,Y,z*15,pale,amount*.81)
  }
 }
 function wake(){
  if(!under)return;
  const swift=i===9,dip=i===4||i===14&&t>lead+85;
  const a=pulse(t,lead-(swift?253:309),lead-104,lead-6,lead+136);
  at(cx-3,cy,a*(swift?.92:dip?.54:.72),()=>{
   const count=swift?22:10;
   for(let n=0;n<count;n++){
    const y=-39+78*n/(count-1),x=rand(n+6)*18;
    const w=swift?106+rand(n)*83:41+rand(n)*60,h=2+rand(n+25)*4;
    const c=n%4?ice:shine,f=linear(x,y,x+w,y,c+'08',c+'d4',sky+'80',edge+'00');
    poly(f,x,y,x+w*.48,y-h*.43,x+w,y-.5,x+w*.63,y+1,x+w*.17,y+h*.57);
    if(n%3===1)line(white+'b5',1,x+4,y,x+w*.4,y-.35)
   }
   if(swift)for(let n=0;n<3;n++){
    const p=(t*.0048+n/3)%1,xx=7+p*136,h=(53-31*p)*z;
    ring(xx,0,h*.32,h,pale+'a8',1.8,1.35,4.7);ring(xx+4,0,h*.32,h,sky,1,1.57,4.35)
   }
  },1,dip?-.4:0)
 }
 // Arc-length samples of a shallow parabolic blade yield pointed, moving tips.
 function rake(X,Y,dt,angle,size,count,accent){
  const front=ease(dt,-112,82),rear=ease(dt,55,295);
  if(under||front-rear<.01)return;
  at(X,Y,pulse(dt,-115,-25,92,291),()=>{
   for(let n=0;n<count;n++){
    const h=n-(count-1)*.5,off=h*11;
    const from=Math.max(0,rear-h*.035),to=Math.min(1,front-h*.022);
    if(to-from<.01)continue;
    const point=(u,w)=>{
     const p=from+(to-from)*u;
     return [62-128*p,off+53*(p-.48)*(p-.48)-5+sin(PI*u)*w]
    };
    const band=(w1,w2,c)=>{
     const p=[];for(let j=0;j<=13;j++)p.push(...point(j/13,w1));
     for(let j=12;j>0;j--)p.push(...point(j/13,w2));poly(c,...p)
    };
    const wide=count===1?1.68:n===1?1.16:.86;
    band(-6*wide,6*wide,edge+'62');
    band(-4*wide,4*wide,linear(55,0,-60,0,edge+'26',accent?mind:sky,ice));
    band(-2.3*wide,1.1*wide,linear(55,0,-44,0,ice+'2e',pale,white));
    band(2.3*wide,3*wide,white);
    const [tx,ty]=point(1,0);
    spark(tx,ty,3.8,pale,1,t*.006);glow(tx,ty,9,ice,.5);
    if(dt>4&&n===0)for(let m=0;m<5;m++){
     const [x,y]=point(.06+m*.186,0),q=ease(dt,8,264);
     chip(x-q*m*2,y-(6+rand(m+1)*15)*q,2.2+rand(m)*2.5,.5+q*3+m,1-q)
    }
   }
  },size,angle)
 }
 function burst(X,Y,dt,q,strong){
  if(dt<0||dt>428)return;
  const u=sat(dt/420),f=1-(1-u)**3,v=ease(dt,0,196);
  const a=pulse(dt,-5,7,39,234);
  if(under){glow(X,Y,57*q,sky,a*.83);return}
  at(X,Y,a,()=>{
   glow(0,0,31,ice,.76);
   for(let l=0;l<9;l++){
    const rad=l*tw/9+.32,d=13+rand(l+i)*18+v*18;
    at(0,0,1,()=>{poly(l%3?ice:core,-3,1,0,-d,3,-2,0,5);poly(white,-1.4,0,0,-d,1.6,1)},1,rad)
   }
   spark(0,0,21*(1-.72*v),white,1,.29);
   ring(0,0,9+32*v,9+32*v,pale,1.9*(1-.8*v),.31,4.96)
  },q);
  at(X,Y,1-ease(dt,129,415),()=>{
   for(let n=0;n<(strong?20:10);n++){
    const phi=1.9+n*2.4,range=13+(22+rand(n+22)*33)*f;
    const x=range*cos(phi)-u*10,y=range*sin(phi)*.77+u*u*35;
    if(n%4===1)spark(x,y,2+rand(n)*2.8,white,1,phi+u*2);
    else if(n%7===0&&strong)flake(x,y,5.3,.94,u*3);
    else chip(x,y,2+rand(n+6)*5,phi+u*4,1,n%5===2);
   }
  },q)
 }
 // A crystalline crown rises out of the floor in two depth bands. Shards fall after impact.
 function spire(x,y,H,w,r,a){
  at(x,y,a,()=>{
   poly(linear(0,-H,0,3,white,ice,sky,shade),-w,0,-w*.81,-H*.65,0,-H,w*.83,-H*.78,w*.96,-H*.47,w,0);
   poly(linear(0,-H,0,0,pale,edge+'9b'),0,-H,.14*w,-.58*H,-.43*w,0,w,0,w*.96,-H*.47,w*.83,-H*.78);
   poly(pale+'bd',-w,0,-w*.81,-H*.65,.14*w,-.58*H,-.29*w,-H*.43);
   poly(white,0,-H,-w*.81,-H*.65,-.39*w,-.75*H);
   poly(sky+'e5',.14*w,-.58*H,w*.81,-H*.77,w*.44,-H*.32);
   line(ice,1.07,w,0,w*.91,-H*.49,w*.83,-H*.78,0,-H,-w*.81,-H*.65,-w,0);
   line(white,1.18,-w*.81,-H*.65,.14*w,-.58*H,0,-H);
   line(pale+'ae',.86,.14*w,-.58*H,-.48*w,0);
  },1,r)
 }
 function quake(X,Y,dt,titan){
  const q=(titan?1.13:.86)*extra;
  if(dt<0){
   at(X,Y,pulse(dt,-185,-90,-31,26),()=>{
    if(under)for(let n=0;n<11;n++){
     const x=(rand(n)-.5)*69,h=25+rand(n+46)*57;
     poly(linear(x,-h,x,0,sky+'00',sky,ice),x,-h,x+3,1,x-2,1)
    }else{
     for(let k=0;k<2;k++){
      const u=(t*.006+k*.5)%1,w=(18-9*u)*q;
      ring(0,-20+20*u,w,w*.35,k?shine:pale,1.67,0,tw,-.15)
     }
    }
   },q);return
  }
  const U=96,V=151;
  if(under){
   const p=ease(dt,0,195);
   at(U,V,pulse(dt,-1,15,92,315),()=>{
    const w=7+82*p;
    ring(0,0,w,w*.172,ice+'41',0);ring(0,0,w,w*.172,white,1.85);
    ring(0,0,w*.8,w*.16,sky,1.4,PI,tw);
    for(let n=0;n<12;n++){
     const a=n*PI/6+.22;
     line(n%2?ice:core,.93,cos(a)*11,sin(a)*2,cos(a)*w*.52-7,sin(a)*w*.112,cos(a)*w*.77,sin(a)*w*.156)
    }
   },q);
   glow(U,V-3,66*q,sky,pulse(dt,0,43,157,494)*.68);
  }
  const count=under?(titan?11:7):(titan?9:5);
  for(let n=0;n<count;n++){
   const d=2*n/(count-1)-1,y=V+(under?-6:8)*(1-d*d);
   const age=dt-abs(d)*92-(under?0:19),a=pulse(age,0,38,204,491);
   if(a<.005)continue;
   const h=(under?(titan?69:53):18+abs(d)*12)*(.49+.58*rand(n+12));
   const H=h*q*ease(age,0,92)*(1-ease(age,211,488)),x=U+d*q*(under?48:42);
   if(H<1)continue;
   const tilt=d*(.24+rand(n+17)*.55);
   spire(x,y,H,(under?10:7)*q*sqrt(H/(h*q)),tilt,a);
   if(!under||n%2===0){
    spark(x+sin(tilt)*H,y-cos(tilt)*H,3+2.6*rand(n),white,a,tilt);
   }
  }
  if(!under)for(let n=0;n<(titan?26:15);n++){
   const h=dt-rand(n+16)*86,u=sat(h/537);
   const dx=(rand(32+n)-.5)*(19+139*u)*q;
   const dy=(15+rand(n+39)*48)*4*u*(1-u)*q;
   chip(U+dx,V-dy,2.1+rand(n+19)*5.7,n+u*6,pulse(h,0,80,363,535),n%5===0)
  }
 }
 function rift(X,Y){
  if(under)return;
  const dt=t-lead,b=t-last;
  const a=pulse(dt,-244,-140,243,586),u=ease(b,0,387);
  at(X-4,Y,a,()=>{
   const pts=[[0,-37],[24,-22],[27,11],[0,36],[-27,11],[-24,-22],[0,-37]];
   for(let n=0;n<6;n++){
    const [x,y]=pts[n],[x2,y2]=pts[n+1],mx=.5*(x+x2),my=.5*(y+y2);
    at(mx*u*1.5,my*u*1.35+u*u*24,1,()=>{
     const c=n%2?mind:ice;
     poly(linear(0,0,x,y,edge+'38',c+'93'),0,0,x,y,x2,y2);
     line(pale,1.38,x,y,x2,y2);
     if(dt>0){
      const cut=ease(dt,n*12,63+n*12);
      line(white,1.33,0,0,cut*(x*.52-2),cut*(y*.52+2),cut*x,cut*y)
     }
    },1-.43*u,(n%2?1:-1)*u*.84)
   }
   if(dt<=0){
    line(shine,2.18,-9,-8,0,-14,9,-8,9,1,0,12,-9,1,-9,-8);
    line(white,1.75,-3,-1,0,3,5,-6)
   }
  },extra)
 }
 // Three returned Signal marks follow separate quadratic paths into the clapper.
 function returnSignal(X,Y,dt){
  if(under)return;
  for(let n=0;n<3;n++){
   const age=dt-n*93,u=sat(age/395),h=4*u*(1-u);
   const pos=p=>[blend(X,bx,p),blend(Y,by,p)-(32+n*12)*(4*p*(1-p))];
   const [x,y]=pos(u),a=pulse(age,0,42,345,431);
   if(a>0){
    const trail=[];
    for(let k=0;k<7;k++)trail.push(...pos(sat(u-k*.034)));
    line('#7fffc6a1',2.5,...trail);
    at(x,y,a,()=>{
     glow(0,0,17,'#42ffb8',.72);
     poly('#51ffc4',-6,-5,0,-2,6,-5,6,0,0,5,-6,0);
     line(white,1.35,-6,-5,0,-2,6,-5);
     spark(4,-5,2,white)
    },.7+h*.45)
   }
   spark(bx,by,7,'#bdffee',pulse(age,359,380,410,519),n)
  }
 }
 function facets(X,Y,dt){
  const u=ease(dt,8,466),a=pulse(dt,49,251,631,898);
  if(a<.002)return;
  const R=57*z;
  if(under)glow(cx,cy,87*z,mind,a*.45);
  at(blend(X,cx,u),blend(Y,cy,u),a,()=>{
   const begin=under?PI:0;
   for(let k=0;k<2;k++){
    const v=R*(.89+k*.18),offset=under?-19:23;
    ring(0,offset,v,v*.21,k?mind+'c8':ice+'bd',1.08,begin,begin+PI,-.06);
   }
   for(let n=0;n<6;n++){
    const rot=dt*.0034+n*PI/3,depth=sin(rot);
    if((depth<0)!==under)continue;
    const x=cos(rot)*R,y=depth*R*.18-(under?21:-20)-cos(rot)*3;
    at(x,y,under?.8:.95,()=>{
     g.scale(.39+.61*abs(depth),1);
     const pc=n%2?mind:sky,lit=n%2?'#ffdcff':pale;
     glow(0,0,28,pc,.44);
     poly(linear(0,-21,0,21,pc+'9e',shade+'33',pc+'c9'),0,-21,16,-12,14,7,0,21,-14,7,-16,-12);
     poly(pc+'63',0,-20,0,21,14,7,16,-12);poly(lit+'92',-16,-12,0,-20,-7,-4);
     line(lit,1.23,0,-21,16,-12,14,7,0,21,-14,7,-16,-12,0,-21);
     line(pc,1.1,-16,-12,0,-3,16,-12);
     chip(0,-2,7,0,1,n%2===1);spark(0,-20,3,white)
    },z*(.84+.16*depth))
   }
  },.08+.92*sqrt(u))
 }
 function jab(X,Y,dt){
  if(under)return;
  const v=ease(dt,-94,55),f=ease(dt,28,205);
  at(X+27-42*v,Y,pulse(dt,-117,-28,35,152),()=>{
   for(let n=-1;n<=1;n++){
    const y=n*6;
    poly(linear(-16,0,33,0,white,ice,edge+'00'),-15+abs(n)*5,y,26,y-2,36,y,27,y+1.8)
   }
   ring(0,0,5+f*9,14+f*13,pale,1.53,1.31,5.3,.06)
  },extra,-.14)
 }

 g.save();g.lineJoin='round';g.lineCap='round';
 wake();
 if(i!==3&&i!==6){
  const early=pulse(t,lead-435,lead-272,lead-158,lead-21);
  charge(i===4?bx:fx,i===4?by:fy,early,i===4||i===10||i===14)
 }
 if(i===5)rift(112,99);
 if(i===14)charge(bx,by,pulse(t,lead+65,lead+164,last-88,last-25),true);
 for(const [n,hit] of hits.entries()){
  const dt=t-hit,part=sequence[n],final=n===hits.length-1;
  if(dt< -209||dt>910)continue;
  const pose=sample(i,hit,rad),slam=part==='D',rise=part==='U',clock=final?dt:dt*1.37;
  const X=slam?pose.bx:pose.fx,Y=slam?pose.by:pose.fy;
  const q=extra*(final?({1:.79,3:.49,4:.97,5:.9,6:.56,8:.84,9:.76,10:.83,14:1.16})[i]:.64);
  if(slam)quake(X,Y,dt,i===14);
  if(i===1)rake(X-7,Y,dt,-.64,z*.96,3,false);
  if(i===3)jab(X,Y,dt);
  if(i===5){
   if(final)rake(X-7,Y,dt,-.81,extra,2,true);
   else rake(X-6,Y,dt*1.3,.59,.73*extra,1,true)
  }
  if(i===6){
   returnSignal(X,Y,dt);
   if(!under){
    const u=ease(dt,0,251);
    ring(X,Y,6+u*30,6+u*30,'#a4ffdb'+Math.round(255*pulse(dt,0,36,81,243)).toString(16).padStart(2,'0'),1.6)
   }
  }
  if(i===8)rake(X-8,Y,clock,[-.55,.58,1.29][n],extra*(final?.94:.8),final?3:2,n===1);
  if(i===9){
   rake(X-7,Y,dt*1.23,-.19,1.26*extra,1,false);
   if(!under){
    const a=pulse(dt,-108,-20,22,201);
    at(X,Y,a,()=>{
     poly(linear(-74,0,122,0,ice+'00',white,ice,sky+'00'),-74,0,-2,-4,122,-1,8,3);
     line(white,1.06,-43,-5,35,-5);line(ice,1.5,-5,7,112,6);
     spark(1,0,17,white)
    },extra,-.19)
   }
  }
  if(i===10){
   rake(X-6,Y,dt,1.02,.95*extra,1,true);
   facets(X,Y,dt);
   if(!under){
    const h=pulse(dt,-153,-49,46,268),v=ease(dt,-146,152);
    at(X-6,Y,h,()=>{
     for(let k=0;k<3;k++){
      const w=22+k*8;
      line([mind,pale,sky][k],1.64,0,-w,w*.88,w*.51,-w*.88,w*.51,0,-w);
      spark(0,-w,3,white);
      g.rotate(.22)
     }
    },(.5+.67*v)*extra,.8-v*1.05)
   }
  }
  if(i===14&&rise){
   rake(X-5,Y,dt,1.31,extra,3,false);
   if(!under)for(let k=0;k<5;k++){
    const u=sat((dt-16*k)/295);
    chip(X-16-13*k,Y+58-u*(90+rand(k)*29),8+rand(k)*9,-.35,u>0?sin(PI*u):0,k===3)
   }
  }
  burst(X,Y-(rise?14*ease(dt,0,139):0),clock,q,slam||i===1||i===5&&final||i===8&&final)
 }
 g.restore();
}

// Rimebell. A single clock drives both passes; each sound wave starts at the
// actual crystal at the instant it rings, independent of the caster's recoil.
function ringSpells(g,s,under){
 const {i,t,rad,z,x,y,bx,by,cx,cy}=s;
 if(![2,7,11,12,13,16,17,18,19,20,21,22].includes(i))return;
 const {PI,sin,cos,hypot,atan2}=Math,turn=2*PI;
 const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,u)=>a+(b-a)*u;
 const ease=(v,a,b)=>{const q=clamp((v-a)/(b-a));return q*q*(3-2*q)};
 const fade=(v,a,b,c,d)=>ease(v,a,b)*(1-ease(v,c,d));
 const rnd=h=>{const m=sin(h*12.57+71.998)*43923.215;return m-Math.floor(m)};
 const tint=(c,a)=>c+Math.round(255*clamp(a)).toString(16).padStart(2,'0');
 const white='#ffffff',ice=rad?'#60ffe1':'#7ce5ff',pale=rad?'#d5fff4':'#e3fbff',blue=rad?'#01b2c9':'#4a82ff',navy=rad?'#224382':'#233574',
  gem=rad?'#ff6aad':'#ffbc46',glint=rad?'#ffd6ed':'#fff2b9',mind=rad?'#ff80e8':'#cb96ff',violet=rad?'#a240f8':'#7356f4',silver='#fff3ff',
  green='#75ffbc',sea='#04dac7',gold='#ffcc5d';
 const at=(X,Y,a,fn,theta=0,size=1)=>{
  if(!(a>.002&&size>.001))return;
  g.save();g.translate(X,Y);if(theta)g.rotate(theta);if(size!==1)g.scale(size,size);g.globalAlpha*=clamp(a);fn();g.restore()
 };
 function finish(fill,edge,line=1){
  if(fill){g.fillStyle=fill;g.fill()}
  if(edge&&line>0){g.strokeStyle=edge;g.lineWidth=line;g.stroke()}
 }
 function poly(pts,fill,edge,line=1){
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let h=2;h<pts.length;h+=2)g.lineTo(pts[h],pts[h+1]);
  if(fill)g.closePath();finish(fill,edge,line)
 }
 function wire(pts,c,w=1){poly(pts,null,c,w)}
 function oval(X,Y,w,h,c,lw=0,first=0,last=turn,ang=0){
  if(!(w>.005&&h>.005))return;
  g.beginPath();g.ellipse(X,Y,w,h,ang,first,last);finish(lw?null:c,lw?c:null,lw)
 }
 function glow(X,Y,r,c,a=1){
  if(a<=.002||r<=.01)return;
  const grad=g.createRadialGradient(X,Y,0,X,Y,r);
  grad.addColorStop(0,tint(c,a));grad.addColorStop(.42,tint(c,.46*a));grad.addColorStop(1,tint(c,0));
  g.fillStyle=grad;g.fillRect(X-r,Y-r,2*r,2*r)
 }
 function facet(X,Y,h,a=1,th=0,c=ice,b=blue){
  at(X,Y,a,()=>{
   poly([0,-h,.53*h,-h*.12,0,h,-.53*h,-h*.12],c,white,Math.min(.74,.09*h));
   poly([-.53*h,-h*.12,0,-h,-.08*h,.08*h],white);
   poly([-.08*h,.08*h,.53*h,-.12*h,0,h],b);
   poly([0,-h,.53*h,-.12*h,-.08*h,.08*h],tint(white,.33))
  },th)
 }
 function twinkle(X,Y,h,c=white,a=1,ang=0){
  at(X,Y,a,()=>{
   poly([0,-1,.1,-.19,.78,0,.11,.16,0,1,-.11,.16,-.78,0,-.1,-.19],c);
   oval(0,0,.12,.15,white)
  },ang,h)
 }
 function flake(X,Y,r,theta,c,a=1){
  at(X,Y,a,()=>{
   for(let n=0;n<6;n++){
    const h=r*.62;
    wire([0,0,0,-r],c,Math.max(.7,r*.093));
    wire([-.25*r,-h-r*.14,0,-h,.25*r,-h-r*.14],c,Math.max(.64,r*.08));
    g.rotate(turn/6)
   }
   twinkle(0,0,r*.43,white)
  },theta)
 }
 function needle(X,Y,th,len,w,c,a){
  at(X,Y,a,()=>poly([0,0,-len*.22,w,-len,0,-len*.22,-w],c),th)
 }
 function strike(X,Y,time,k,hot=false,strong=false){
  const d=t-time;if(d<0||d>638)return;
  const q=clamp(d/394),u=1-(1-q)**3,lit=hot?'#ffe3a5':ice,dark=hot?'#ff6556':blue;
  if(under){
   glow(X,Y,63*k,dark,.88*(1-q));
   oval(X,Y,(10+u*45)*k,(8+u*41)*k,tint(lit,1-q),1.74);
   if(strong)for(let j=0;j<9;j++){
    const a=j*turn/9+.07;needle(X+cos(a)*u*65,Y+sin(a)*u*56,a,42*(1-q),2.4,lit,1-q)
   }
   return
  }
  const light=1-ease(d,43,189);
  glow(X,Y,42*k,lit,.95*light);
  at(X,Y,light,()=>{
   const pts=[];
   for(let j=0;j<20;j++){
    const a=j*turn/20,h=(j%2===0?26+13*rnd(j):9+3*rnd(j))*k;
    pts.push(h*cos(a),h*sin(a)*.90)
   }
   poly(pts,tint(dark,.65),lit,1.21);
   if(!hot)flake(0,0,20*k,.08+d*.0027,white);
   twinkle(0,0,27*k,white,1,.33);twinkle(0,0,15*k,white,1,-.8)
  },-.17,.73+.36*ease(d,0,68));
  const num=strong?27:hot?15:17;
  for(let j=0;j<num;j++){
   const k1=clamp(d/(273+328*rnd(j+6))),angle=(j+rnd(j+79)*.81)*turn/num,r=(9+46*(1-(1-k1)**2))*(.65+rnd(j+3)*.53)*k;
   const px=X+r*cos(angle),py=Y+r*.88*sin(angle)+27*k1*k1;
   const a=(1-ease(k1,.43,1))*fade(py,1,10,149,170);
   if(j%3===0)facet(px,py,(4.3+4*rnd(52+j))*k,a,angle+1.55+q,lit,dark);
   else if(j%4===0)twinkle(px,py,6*k,white,a,angle+k1);
   else needle(px,py,angle,(12+12*rnd(j+50))*k*(1-k1),1.6*k,j%2?white:lit,a)
  }
 }
 function charge(time,k=1){
  const a=fade(t,time-232,time-20,time+8,time+138),v=ease(t,time-220,time);
  if(a<=0)return;
  if(under){glow(bx,by,44*z,blue,.7*a);return}
  at(bx,by,a,()=>{
   glow(0,0,23,gem,.96);
   for(let h=0;h<2;h++){
    const ph=t*.011+h*PI,r=8+(1-v)*18;
    oval(0,0,r,r,glint,1.18,ph,ph+2.4);
    twinkle(r*cos(ph),r*sin(ph),4,glint,1,ph)
   }
   for(let h=0;h<8;h++){
    const ph=t*.005+h*turn/8,r=8+(24+8*rnd(h))*(1-v);
    facet(r*cos(ph),r*sin(ph),3.9,v*.81,ph+.64,ice,blue)
   }
   twinkle(0,0,6+9*v,white,1,-.19)
  },0,k*z)
 }
 function hoop(X,Y,h,angle,opacity,color,weight=1,width=.38){
  at(X,Y,opacity,()=>{
   const a=under?-.5*PI:.5*PI;
   const w=h*width;
   oval(0,0,w,h,tint(color,.26),7.5*weight,a,a+PI);
   oval(0,0,w,h,color,2.8*weight,a,a+PI);
   oval(0,0,w,h,white,1.05*weight,a,a+PI);
   oval(3,0,w*.91,h*.86,tint(color,.87),1.12*weight,a,a+PI);
   for(let n=0;n<6;n++){
    const ph=(n*turn/6+t*.004)%turn;if((cos(ph)>0)!==under)continue;
    twinkle(w*cos(ph),h*sin(ph),4.1*weight,white,.9,ph)
   }
  },angle)
 }
 function wave(){
  const echo=i===2,ripple=i===7,twins=i===11,burst=i===13,scale=rad?1.12:1;
  if(t<132||t>1530)return;
  for(let n=0;n<(twins?2:1);n++){
   const launch=385+n*158,land=launch+275,src=sample(i,launch,rad);
   charge(launch,twins?.76:burst?1.24:1);
   const X=src.bx,Y=src.by,U=96,V=103+(twins?(n?10:-10):0);
   const ang=atan2(Y-V,X-U),D=hypot(X-U,Y-V),u=clamp((t-launch)/275),a=fade(t,launch,launch+32,land+8,land+150);
   const px=mix(X,U,u),py=mix(Y,V,u),sweep=t-land;
   if(echo||ripple){
    // The echo carries a rotating ice seal. The softer ripple sends light back.
    for(let j=0;j<3;j++){
     const q=clamp((t-launch-j*(ripple?58:47))/275),d=t-launch-275-j*(ripple?58:47);
     const h=(7+(ripple?19:24)*q+14*ease(d,0,200)-j*1.6)*scale;
     const color=ripple?[green,ice,pale][j]:[ice,glint,ice][j];
     hoop(mix(X,U,q)-17*ease(d,0,225),mix(Y,V,q),h,ang,fade(d,-275,-228,-3,211)*(1-j*.17),color,ripple?.72:1.01)
    }
    if(echo&&a>0){
     at(px,py,a,()=>{
      if(under){glow(0,0,35,blue);return}
      glow(0,0,19,ice,.97);oval(0,0,12,12,tint(navy,.8));oval(0,0,12,12,ice,1.3);
      flake(0,0,11,t*.008,white);
      for(let j=0;j<6;j++){
       const r=turn*j/6-t*.008;
       facet(15*cos(r),15*sin(r),3.45,1,r,gem,blue)
      }
     },0,(.52+.61*u)*scale)
    }
    if(ripple&&!under){
     for(let h=0;h<4;h++){
      const q=clamp((t-686-58*h)/406),v=ease(q,0,1),spin=sin(q*PI);
      const xp=mix(U,bx,v),yp=mix(V,by,v)-spin*(26+h*12);
      at(xp,yp,fade(q,0,.11,.85,1),()=>{
       glow(0,0,14,green,.83);
       wire([-7,5,0,0,-7,-5],sea,3);wire([-7,5,0,0,-7,-5],white,1.4)
      },(q-.5)*1.21)
     }
     glow(bx,by,17*z,green,.92*fade(t,1056,1117,1276,1400))
    }
   }else if(twins&&a>.001){
    // Two opposed sweeps follow the paths of the successive clapper swings.
    const side=n?1:-1,col=n?gem:ice;
    const point=q=>[mix(X,U,q),mix(Y,V,q)+side*(n?15:34)*sin(PI*q)];
    const [P,Q]=point(u);
    if(under)glow(P,Q,29,col,.90*a);
    else{
     for(let j=0;j<10;j++){
      const q1=Math.max(0,u-(10-j)*.065),q2=Math.max(0,u-(9-j)*.065);
      const line=[...point(q1),...point(q2)];if(q1===q2)continue;
      wire(line,tint(n?mind:blue,a*.42),2+j*1.1);wire(line,tint(col,a*.8),1+j*.52);wire(line,tint(white,a*.85),j*.26+.25)
     }
     at(P,Q,a,()=>{
      glow(0,0,21,col,.95);
      facet(0,0,11,1,0,col,n?violet:blue);
      oval(0,0,15,9,white,1.1,.1,2.5,t*.01);
      oval(0,0,15,9,col,1.48,3.24,5.73,t*.01)
     },-ang+side*(u-.5),scale)
    }
    const v=point(Math.max(0,u-.05));
    hoop(P,Q,(10+10*u)*scale,atan2(v[1]-Q,v[0]-P),a,col,.75,.4)
   }else if(burst){
    // A widening fan of harmonics with a sawtooth pressure trace.
    const on=fade(t,launch,launch+47,687,874),h=(6+37*u)*scale;
    if(on>0){
     at(X,Y,on,()=>{
      const d=u*D;
      if(under){
       const grad=g.createLinearGradient(0,0,-d,0);
       grad.addColorStop(0,tint(ice,.24));grad.addColorStop(.69,tint(blue,.39));grad.addColorStop(1,tint(ice,.69));
       g.beginPath();g.moveTo(0,0);g.lineTo(-d,-h);g.quadraticCurveTo(-d-h*.56,0,-d,h);g.closePath();finish(grad);
       glow(-d,0,51,blue,.7);
       for(const side of [-1,1])wire([0,0,-d,side*h],ice,1.16)
      }else{
       for(let j=-1;j<=1;j++){
        const pts=[];
        for(let n=0;n<=48;n++){
         const w=n/48,y=j*h*.28*w+sin(PI*w*6-t*.022+j*.75)*h*.16*w;
         pts.push(-d*w,y)
        }
        wire(pts,j===0?glint:ice,1.35)
       }
       for(let n=0;n<=28;n++){
        const w=n/28,amp=h*w*.39*(.3+.7*Math.abs(sin(n*.74+t*.024)));
        wire([-d*w,-amp,-d*w,amp],tint(n%3?white:gem,.86),n%3?.87:1.7)
       }
      }
     },ang);
     for(let j=0;j<5;j++){
      const q=clamp((t-launch-j*43)/275);
      const A=fade(q,0,.16,.77,1)*on;
      hoop(mix(X,U,q),mix(Y,V,q),q*42*scale+4,ang,A,j%2?glint:ice,1.02,.27)
     }
    }
    hoop(px,py,h+ease(sweep,0,237)*19,ang,fade(t,launch,launch+58,land,land+231),ice,1.48,.36);
    if(sweep>0&&sweep<440&&!under){
     const q=sweep/440;
     for(let h=0;h<12;h++){
      const r=turn*h/12+q*1.64,d=21+49*q;
      facet(U+cos(r)*d,V+sin(r)*d*.82,7.3,fade(q,0,.2,.46,1),r+1.57,h%3?ice:gem,blue)
     }
    }
   }
   strike(U,V,land,(burst?1.25:echo?.94:ripple?.63:n?.86:.63)*scale,false,burst)
  }
 }

 function defense(){
  const block=i===22,wall=i===21,temple=i===12;
  const a=block?1-ease(t,960,1265):wall?fade(t,198,578,1175,1515):temple?fade(t,167,527,1525,1947):fade(t,194,395,1352,1652);
  if(a<=.001)return;
  const kick=block?fade(t,458,529,587,787):0;
  const r=z*.89+.11,baseX=x-(wall?53:47)*r+kick*4,Y=Math.max(75,Math.min(103,cy+2)),floor=151;
  if(under){
   glow(cx,Y,82*r,violet,.68*a);
   oval(x,floor,62*r,10*r,tint(mind,a),1.04);
   oval(x,floor,51*r,8*r,tint(silver,a*.68),.8);
   for(let n=0;n<8;n++){
    const v=n*turn/8+t*.0019;
    oval(x,floor,56*r,9*r,tint(ice,a*.81),1.74,v,v+.41)
   }
  }
  if(temple){
   // Faceted sanctuary suspended from its keystone.
   const h=61*r,w=68*r,u=ease(t,226,691),dy=Math.max(h+14,Y)+(1-u)*32;
   at(x,dy,a,()=>{
    g.scale(.63+.37*u,.28+.72*u);
    if(under){
     const grad=g.createLinearGradient(0,-h,0,h);
     grad.addColorStop(0,tint(mind,.69));grad.addColorStop(.43,tint(violet,.46));grad.addColorStop(.92,tint(ice,.07));
     poly([0,-h,-w*.6,-h*.72,-w,-h*.14,-w*.91,h*.71,-w*.45,h*.96,w*.45,h*.96,w*.91,h*.71,w,-h*.14,w*.6,-h*.72],grad,silver,1.4);
     for(let j=0;j<16;j++){
      const ph=turn*j/16+t*.00045;
      wire([0,0,w*cos(ph),h*sin(ph)],tint(mind,.42),1.08)
     }
     for(let j=0;j<3;j++)oval(0,0,w-j*9,h-j*8,tint(ice,.71),1.01)
    }else{
     for(let sign of [-1,1]){
      const q=w*sign;
      poly([q*.6,-h*.72,q,-h*.14,q*.9,h*.72,q*.75,h*.79,q*.81,-h*.13],tint(violet,.31),mind,1.23);
      wire([0,-h,q*.6,-h*.72,q,-h*.14,q*.91,h*.71,q*.45,h*.96],silver,1.32);
      wire([q,-h*.14,q*.81,h*.07,q*.92,h*.57],tint(ice,.81),1.15);
      facet(q*.6,-h*.72,6.5,1,sign*.46,mind,violet);
      facet(q*.95,-h*.08,9.2,1,0,ice,blue);
      facet(q*.88,h*.66,7.5,1,-sign*.34,mind,violet);
      twinkle(q*.6,-h*.72,9,white,.7+.26*cos(t*.011+sign));
      for(let b=0;b<3;b++){
       const ph=(t/842+b/3)%1;
       twinkle(q*(.97+.08*sin(ph*PI)),h*(.62-ph*1.1),5,white,sin(PI*ph))
      }
     }
     glow(0,-h,21,mind,.79);facet(0,-h+2,11,1,0,mind,violet);
     twinkle(-3,-h,8,white,.8,t*.003)
    }
   });
   return
  }
  // A separate heavy gate of three locking ice plates for Fortify.
  if(wall){
   const start=t-302;
   if(under){
    for(let n=0;n<8;n++){
     const q=fade(start,n*24,n*24+196,896,1160),p=n*PI/7;
     const X=x+cos(p)*64*r,H=(19+sin(p)*49)*r*q;
     at(X,floor-5-8*sin(p),q,()=>{
      poly([-13,0,-11,-H*.74,0,-H,12,-H*.72,13,0],tint(blue,.52),ice,1);
      poly([0,-H,2,-3,12,-H*.72],tint(mind,.42));
      wire([-10,-H*.68,0,-H,5,-H*.88],white,1.65)
     })
    }
   }else{
    for(let j of [-1,1,0]){
     const u=fade(start,j?1:104,j?241:378,880,1166);
     const X=baseX+j*20*r,H=(j===0?90:69)*u;
     at(X,146,Math.min(a,u),()=>{
      poly([-11,-6,-10,-H*.79,0,-H,10,-H*.79,11,-6,0,0],tint(navy,.81),ice,1.27);
      poly([-10,-H*.79,0,-H,0,-6,-11,-6],tint(ice,.33));
      poly([0,-H,10,-H*.79,0,-H*.33],tint(mind,.62));
      for(let h=0;h<2;h++)wire([-8,-H*.32+h*8,0,-H*.39+h*8,8,-H*.32+h*8],h?mind:silver,2.4);
      facet(0,-H*.64,8,.95,0,j?ice:gem,j?blue:violet);
      twinkle(0,-H,10,white,fade(start,266,384,426,727),.17)
     },j*.093,r)
    }
    for(let j=0;j<3;j++){
     const v=clamp((t-680-j*122)/468);
     const P=baseX+48*r+22*r*v,Q=145-51*v;
     at(P,Q,sin(v*PI),()=>{glow(0,0,10,green,.73);wire([-6,0,0,-5,6,0],green,3);wire([-6,0,0,-5,6,0],white,1)})
    }
   }
   return
  }
  if(under)glow(baseX,Y,57*r,mind,.63*a);
  else at(baseX,Y,a,()=>{
   g.scale(.66+.34*a-kick*.19,.35+.65*a);
   const pane=[0,-48,-23,-21,-20,20,0,47,20,20,23,-21];
   const grad=g.createLinearGradient(-23,0,23,0);
   grad.addColorStop(0,tint(mind,.92));grad.addColorStop(.24,tint(violet,.70));grad.addColorStop(1,tint(navy,.37));
   poly(pane,grad,silver,1.67);
   for(const sign of [-1,1]){
    poly([0,-48,23*sign,-21,14*sign,-10],tint(ice,.46));
    poly([0,47,20*sign,20,11*sign,12],tint(violet,.56));
    wire([0,-39,17*sign,-17,15*sign,18,0,39],mind,1.61);
    wire([0,-22,19*sign,0,0,22],pale,1.23);
    facet(0,32*sign,5.21,1,0,ice,violet)
   }
   glow(0,0,24,mind,.78);facet(0,0,14,1,0,mind,violet);
   twinkle(-5,-4,7,white,.74+.21*sin(t*.009),.22);
   const shine=fade(t,390,572,801,1216);
   if(!block)twinkle(-21,19-39*ease(t,473,1160),9,white,shine);
   if(kick>0)poly(pane,tint(white,.58*kick));
   for(let j=0;j<2;j++){
    const p=(t/921+j*.5)%1;
    oval(0,0,26+10*p,45+5*p,tint(mind,.87*(1-p)),1.25,2,4.41)
   }
  },-.031,r);
  if(block)reaction(baseX-19*r,Y,480,.78)
 }
 function healing(){
  const special=i===12;
  const a=fade(t,special?440:165,special?661:490,1339,1713);
  if(a<=.001)return;
  const r=special?z*.82:z;
  if(under){
   glow(cx,cy,71*r,green,.6*a);
   for(let n=0;n<2;n++){
    const u=((t-152)/866+n*.5)%1;
    oval(x,151,(33+28*u)*r,6+6*u,tint(green,a*(1-u)),1.78)
   }
  }
  for(let h=0;h<2;h++){
   const u=((t-154)/1088+h*.5)%1;
   const pts=[];
   for(let j=0;j<=24;j++){
    const angle=PI*(j/24+(under?1:0));
    const P=x+cos(angle)*55*r,Q=149-91*r*u+sin(angle)*9*r+8*r*cos(angle);
    pts.push(P,Q)
   }
   const shine=sin(PI*u)*a;
   wire(pts,tint(sea,.36*shine),3.42);wire(pts,tint(green,.86*shine),1.23);
   const n=2*Math.floor(((t*.0014+h*.51)%1)*24);twinkle(pts[n],pts[n+1],6,white,shine)
  }
  if(under)return;
  function cross(){
   poly([-2,-7,2,-7,2,-2,7,-2,7,2,2,2,2,7,-2,7,-2,2,-7,2,-7,-2,-2,-2],white,sea,.8)
  }
  for(let j=0;j<13;j++){
   const u=clamp((t-(special?431:240)-j*48)/(540+224*rnd(j+7)));
   const X=x+(j%2?-1:1)*r*(31+24*rnd(j+85)+cos(j+u*5)*5),Y=146-(68+35*rnd(j+3))*u*r;
   at(X,Y,sin(PI*u)*a,()=>{
    glow(0,0,17,green,.86);if(j%3)cross();else twinkle(0,0,8,white)
   },0,.44+.52*rnd(j+2))
  }
  const on=fade(t,special?656:481,special?878:669,special?1060:814,special?1354:1151);
  at(bx,by,on,()=>{
   glow(0,0,24,green,.93);poly([0,-15,14,0,0,15,-14,0],'#007f87',green,1.56);
   cross();twinkle(-7,-7,5,white)
  },0,(.46+.54*on)*r)
 }
 function reaction(X,Y,b,k){
  const u=clamp((t-b+231)/231);
  if(!under&&t<b+48&&u>0){
   for(let j=-2;j<=2;j++){
    const P=X-(1-u)*(88+6*j);
    needle(P,Y+6*j,.09,j===0?56:27,j===0?3.7:1.45,j%2?glint:'#ffa65e',fade(t-b,-223,-104,0,42))
   }
  }
  strike(X,Y,b,k,true)
 }
 function recoil(){
  const lost=i===20,b=lost?320:400,base=sample(i,b,rad);
  reaction(base.cx-24*z,base.cy,b,lost?1.13:.86);
  if(!lost||t<1240)return;
  const q=clamp((t-1240)/506);
  if(under&&q<1){
   oval(x,151,(19+q*47)*z,3+q*9,tint(ice,.92*(1-q)),1.71);
   glow(x,148,52,blue,.65*(1-q));
   for(let n=0;n<22;n++){
    const d=rnd(n+65),p=x+(n%2?-1:1)*(14+q*45+19*d)*z,v=149-(7+10*d)*sin(q*PI);
    facet(p,v,1+4*rnd(n+2),1-q,n+5*q)
   }
  }
  if(under)return;
  for(let n=0;n<10;n++){
   const v=clamp((t-1278-58*n)/(538+296*rnd(n)));
   const P=x+(n%2?-1:1)*(23+27*rnd(n+39)+13*v)*z,Q=134-(34+31*rnd(n+36))*v*z;
   if(n%2===1)flake(P,Q,4.5,n-v*.74,pale,sin(v*PI)*.75);
   else facet(P,Q,4.56,.78*sin(v*PI),v*.97+n,gem,blue)
  }
 }
 function victory(){
  const a=fade(t,337,765,2298,2875),Y=Math.max(rad?86:78,Math.min(92,cy+4));
  if(a<.001)return;
  const r=z*.57+.43;
  if(under){
   // Bright rosette with a twelve-pointed filigree border.
   glow(x,Y,96*r,blue,a*.8);
   for(let n=0;n<12;n++){
    const angle=turn*n/12+.11*sin(t*.002);
    at(x,Y,a,()=>{
     const h=(n%2?62:69)*r*(.64+.36*a);
     poly([0,-h,-13*r,-h*.67,0,-h*.28,13*r,-h*.67],tint(n%2?ice:gem,.34),n%2?ice:glint,1.25);
     wire([-7*r,-h*.70,0,-h*.91,7*r,-h*.70],pale,.82);
     twinkle(0,-h,6.5,white,.64+.35*cos(t*.007+n))
    },angle)
   }
   const h=(.64+.36*a)*r;
   oval(x,Y,58*h,58*h,tint(gold,.84*a),1.16);
   oval(x,Y,54*h,54*h,tint(pale,.78*a),.72)
  }
  for(let n=0;n<(rad?26:21);n++){
   if(under!==(n%3===0))continue;
   const u=clamp((t-507-1174*rnd(n+31))/(701+525*rnd(2+n)));
   if(u===0||u===1)continue;
   const p=x+(n%2?1:-1)*(54+34*rnd(n+34)+9*sin(n+u*5))*r,v=26+120*u;
   const b=a*sin(u*PI);
   if(n%3===0)flake(p,v,8+5*rnd(n+24),u*2+n,pale,b);
   else if(n%3===1)facet(p,v,5.5,b,u+n,gem,blue);
   else twinkle(p,v,6,glint,b,n+u*1.4)
  }
  for(let n=0;n<3;n++){
   const u=clamp((t-690-n*381)/706);
   if(u===0||u===1)continue;
   const q=1-(1-u)**2;
   oval(x,149-5*u,(18+q*60)*r,(4+q*10)*r,tint(n%2?ice:glint,.91*(1-u)),1.94,under?PI:0,under?turn:PI);
   if(!under){
    glow(bx,by,24,gem,.9*(1-u));twinkle(bx,by,14,white,1-u,t*.004)
   }
  }
  if(!under)at(x,148,fade(t,1210,1471,2374,2675),()=>{
   glow(0,0,33,gold,.81);
   for(let n=-1;n<=1;n++){
    const P=18*n,Q=n?0:-4;
    glow(P,Q,13,gold,.85);flake(P,Q,n?6.52:10.3,t*.00043+n,glint);
    twinkle(P,Q,4.2,white)
   }
  },0,r)
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 if(i===2||i===7||i===11||i===13)wave();
 if(i===12||i===16||i===21||i===22)defense();
 if(i===18||i===12)healing();
 if(i===17||i===20)recoil();
 if(i===19)victory();
 g.restore()
}

// Winter Requiem follows the bell, frost, psychic, chime, ward and impact
// accents of the game. Stage art, the travelling peal and the settling shield
// are distinct layers. All geometry is sampled, so seeking has no side effects.
function arena(g,s){
 const {t,rad}=s,glint=rad?'#77ffe4':'#a0e1ff';
 const zoom=1.06-.06*R(t,300,2002)+.022*pulse(t,2370,2408,2450,2840);
 const dx=180*(1-zoom),dy=97*(1-zoom);
 if(images.sky)g.drawImage(images.sky,dx,dy,360*zoom,200*zoom);
 g.fillStyle=rad?'#14002a54':'#020f2a59';g.fillRect(0,0,360,200);
 const grad=g.createLinearGradient(0,0,360,0);
 for(const [p,c]of [[0,'#05092360'],[.24,'#0006228a'],[.5,'#08182f00'],[.72,'#020f3163'],[1,'#060b2455']])grad.addColorStop(p,c);
 g.fillStyle=grad;g.fillRect(0,0,360,200);
 g.save();g.globalCompositeOperation='lighter';
 for(const start of [403,1552,2370]){
  const k=C((t-start)/677);
  if(k>0&&k<1){const rad=44+129*k,halo=g.createRadialGradient(180,81,1,180,81,rad);
   halo.addColorStop(0,'#f9ffffb5');halo.addColorStop(.22,glint+'70');halo.addColorStop(1,glint+'00');
   g.save();g.globalAlpha*=sin(PI*Math.sqrt(k))*.62;g.fillStyle=halo;g.fillRect(0,0,360,200);g.restore()}
 }
 const flash=pulse(t,2356,2389,2401,2509);
 if(flash){g.save();g.globalAlpha*=flash*.31;g.fillStyle=rad?'#ffd7fa':'#ddfbff';g.fillRect(0,0,360,200);g.restore()}
 for(let i=0;i<77;i++){
  const speed=.63+prng(170+i),x=(prng(i+3)*389+397-t*.011*speed+9*cos(i+t*.002))%389-14,y=(prng(90+i)*217+t*.023*speed)%217;
  const w=prng(i+2)*.87+.35;
  g.fillStyle=i%3?glint+'a2':'#ffffffda';g.beginPath();g.ellipse(x,y,w*.68,w*1.25,.51,0,TAU);g.fill()
 }
 g.restore();
}
function winter(g,s,under){
 const {t,rad,z,cx,cy,bx,by}=s;
 const ice=rad?'#60ffdb':'#81eaff',deep=rad?'#008caa':'#2851d6',soul=rad?'#ff6fa7':'#ffce68',mind=rad?'#ff9cff':'#b7acff',white='#f9ffff',dt=t-2370;
 function doAt(x,y,a,f,ang=0,m=1){
  if(a<=.002||m<=0)return;
  g.save();g.globalAlpha*=Math.min(a,1);g.translate(x,y);if(ang)g.rotate(ang);if(m!==1)g.scale(m,m);f();g.restore()
 }
 function line(col,w,...p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 function fill(col,...p){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fillStyle=col;g.fill()}
 function oval(rx,ry,col,w=1,a=0,b=TAU){g.beginPath();g.ellipse(0,0,rx,ry,0,a,b);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 function light(x,y,r,c,a=1){
  doAt(x,y,a,()=>{g.globalCompositeOperation='lighter';let q=g.createRadialGradient(0,0,0,0,0,r);
   q.addColorStop(0,c+'ec');q.addColorStop(.29,c+'7d');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})
 }
 function jewel(X,Y,r,angle,col=ice,a=1){
  doAt(X,Y,a,()=>{
   fill(deep,0,-r,.45*r,-.1*r,0,r,-.45*r,-.1*r);fill(col,0,-r,.45*r,-.1*r,0,.33*r,-.45*r,-.1*r);
   fill('#ffffffdf',0,-r,0,.27*r,-.45*r,-.1*r);
   fill(col+'99',0,.24*r,.45*r,-.1*r,0,r);
   line('#f9ffffec',.63,0,-r,.45*r,-.1*r,0,r,-.45*r,-.1*r,0,-r)
  },angle)
 }
 function sparkle(x,y,r,c,a=1,ang=0){doAt(x,y,a,()=>{fill(c,0,-r,r*.19,-r*.16,r*.77,0,r*.18,r*.15,0,r,-r*.14,r*.16,-r*.77,0,-r*.15,-r*.15)},ang)}
 function snow(x,y,r,rot,alpha,c,medal=false){
  doAt(x,y,alpha,()=>{
   if(medal){oval(47,47,c+'73',2.6);oval(47,47,white,.68);oval(49,49,c,1.1);oval(34,34,c,.78)}
   for(let k=0;k<6;k++){
    g.rotate(PI/3);
    if(medal){
     line(c,.9,0,-47,29.45,-17,40.7,-23.5,0,-47);
     line(white,.69,-5,-45,0,-47,5,-45);
     oval(51,51,white,.72,-1.96,-1.58);jewel(0,-47,4,0,k%2?soul:c)
    }
    line(c,2,0,-7,0,-42);line(white,.9,-7,-35,0,-29,7,-35);
    line(c,2,-10,-27,0,-20,10,-27);line(c,1,-13,-16,0,-10,13,-16);
    fill(white,0,-46,2,-41,0,-37,-2,-41);
    fill(c,0,-18,3,-8,0,-3,-3,-8)
   }
   oval(7,7,white,1.3);sparkle(0,0,5.5,c)
  },rot,r/50)
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 const build=pulse(t,355,820,1820,2220),hold=pulse(t,620,1040,1730,2072),gate=pulse(t,1185,1520,2013,2320);
 if(under){
  light(cx,cy,96*z,mind,build*.66);
  snow(cx,cy,59*z*(.72+.28*R(t,396,960)),t*.00103,build*.94,ice,true);
  doAt(cx,151,build,()=>{
   g.scale(1,.18);snow(0,0,69,1-t*.0014,1,mind,true)
  });
 }
 // The cut crystals spiral behind the striker, then cross in front below
 // its eyes before the second chime draws them into the clapper.
 for(let n=0;n<9;n++){
  const f=TAU*n/9+t*.00332,depth=sin(f),p=R(t,1588+n*28,1982+n*10);
  if((depth<=0)!==under)continue;
  const x=mix(cx+cos(f)*72*z,bx,p),y=mix(cy+19+depth*20+cos(f*2+t*.004)*9,by,p);
  const a=pulse(t,633+n*46,889+n*43,1805+n*24,2033+n*14);
  light(x,y,14,n%2?mind:ice,a*.55);
  jewel(x,y,(6.7+2*depth)*z,.23*sin(f),n%3===0?soul:ice,a);
  sparkle(x-1,y-6,4.7,white,a*(.5+.5*sin(f*4)))
 }
 if(!under){
  for(let onset of [403,733,1186,1552,2002]){
   let q=C((t-onset)/432);
   if(q<=0||q>=1)continue;
   const m=sample(15,onset,rad),r=q**.72*46;
   doAt(m.bx,m.by,(1-q)**1.2,()=>{oval(r,r*.72,onset===1552?soul:ice,2.8*(1-q)+.55);oval(r*.8,r*.576,white,1)})
  }
  light(bx,by,28*z,ice,gate*.77);light(bx,by,12*z,soul,pulse(t,313,408,2100,2254)*(.5+.34*Math.cos(t*.024)));
  for(let j=0;j<24;j++){
   const u=(t/608+prng(j+22))%1,a=1.14*j+t*.0019,r=6+53*(1-u);
   sparkle(bx+r*cos(a),by+.67*r*sin(a),1.6+3.4*u,j%3?ice:soul,gate*sin(u*PI),a)
  }
 }
 // The first crest reaches the target on the game's single damage event.
 const origin=sample(15,2090,rad),x0=origin.bx,y0=origin.by;
 const heading=Math.atan2(y0-TY,x0-TX);
 for(let j=0;j<4;j++){
  const age=t-2090-j*56,Q=C(age/280),H=R(age,282,528);
  if(age<=0||age>528)continue;
  const x=mix(x0,TX,Q)-H*27,y=mix(y0,TY,Q),r=(9+42*Q+H*16)*(1-j*.089);
  doAt(x,y,pulse(age,0,43,267,519)*(1-.11*j),()=>{
   if(!under){light(0,0,r*.94,j%2?mind:ice,.35);if(j===0)snow(0,0,r*.63,t*.008,.85,white)}
   const a=under?-.5*PI:.5*PI;
   oval(r*.37,r,deep+'ac',7,a,a+PI);oval(r*.37,r,j%2?mind:ice,4.3,a,a+PI);oval(r*.37,r,white,1.35,a,a+PI);
   for(let n=0;n<6;n++){
    const phi=a+(n+.5)*PI/6,X=r*.37*cos(phi),Y=r*sin(phi);
    sparkle(X,Y,3+Q*3,n%2?white:soul,1,phi)
   }
  },heading)
 }
 // Ice breaks upwards from the strike. The flash fades before the returning echo.
 if(dt>=-75&&dt<917){
  const q=C(dt/590),out=1-(1-q)**3,alpha=pulse(dt,-58,26,130,648);
  if(under){
   light(TX,TY,103,ice,alpha);
   snow(TX,TY,47+out*32,.61*q,alpha*.93,mind,true);
   doAt(TX,151,alpha,()=>{oval(13+65*out,4+11*out,ice,2.1);oval(18+75*out,5+13*out,white,1)});
  }else{
   const da=pulse(dt,-27,25,55,277);
   light(TX,TY,59,white,da*.82);
   sparkle(TX,TY,57,white,da,.33);sparkle(TX,TY,48,ice,da,.95);
  }
  for(let j=0;j<18;j++){
   const a=TAU*j/18+q*.48,r=5+out*(41+36*prng(j+70)),x=TX+cos(a)*r,y=TY+sin(a)*r+q*q*31;
   if((j%3===1)!==under)continue;
   jewel(x,y,(6+11*prng(39+j))*(1-q),a+PI/2+q*2,j%3?ice:mind,alpha);sparkle(x+4,y-6,4,white,alpha)
  }
  if(!under)for(let n=0;n<8;n++){
   const u=C((dt-160-n*44)/489),v=R(u,0,1);
   const x=mix(TX,cx,v),y=mix(TY,cy,v)-(36+4*n)*sin(u*PI);
   light(x,y,12,mind,.68*sin(PI*u));sparkle(x,y,5,white,sin(PI*u),.28)
  }
 }
 const ward=pulse(t,2670,3013,3452,3832),scale=.2+.8*R(t,2670,2970);
 if(ward>0){
  if(under){
   light(cx,cy,86*z,ice,ward*.73);snow(cx,cy,65*z*scale,-t*.00062,ward,mind,true)
  }
  doAt(cx,cy,ward,()=>{
   if(under){oval(64,57,ice+'ba',1.6);oval(65.6,59,mind,.94)}
   else{
    // Paired interlocking wards for physical and psychic defence.
    for(const side of [-1,1]){
     const x=side*19-5,y=31+sin(t*.007+side)*2;
     doAt(x,y,1,()=>{
      const c=side===-1?ice:mind;
      light(0,2,28,c,.58);
      fill('#071844eb',0,-17,16,-10,14,7,0,20,-14,7,-16,-10);
      fill(c+'77',0,-17,16,-10,14,7,0,20);
      line(c,2.2,0,-17,16,-10,14,7,0,20,-14,7,-16,-10,0,-17);
      line(white,1,0,-15,14,-9,12,6,0,17,-12,6,-14,-9,0,-15);
      if(side<0)snow(0,0,10,0,1,white);else{oval(10,5,c,1.4);jewel(0,0,9,0,white)}
      sparkle(-10,-12,4,white,1)
     },side*.16)
    }
    for(let n=0;n<13;n++){
     const v=(t/608+prng(n))%1;
     sparkle((n%2===0?-1:1)*(30+28*prng(n+67)),56-105*v,4.5*sin(v*PI),n%3?ice:white)
    }
   }
  },0,z*scale)
 }
 g.restore()
}

function sample(i,t,rad){
 const {poses,path}=takes[i],k=poseAt(poses,t),set=rad?atlas.rad:atlas.std,p=set[k],z=rad?1.2:1;
 const center=key=>key[1]-(key.length>3?set[key[3]][key[4]?'bell':'hand'][0]:0);
 let x=center(path[0]),dy=0;
 for(let j=1;j<path.length;j++){
  const lo=path[j-1],hi=path[j];
  if(t>=hi[0]){x=center(hi);dy=hi[2];continue}
  const d=R(t,lo[0],hi[0]);
  x=mix(center(lo),center(hi),d);dy=mix(lo[2],hi[2],d);break
 }
 // Only translate complete cels, with a stable centre of mass when blades
 // and gauntlets open. During a slam the clapper reaches the floor.
 const idle=(i===0?1:(1-R(t,95,322))+.86*R(t,actions[i].ms-480,actions[i].ms-10));
 const rest=i===20?1-R(t,301,735):1;
 let lift=Math.max(0,18+dy+(i===20?0:(idle*2.1+1.05)*sin(TAU*t/(i===0?2300:1460))));
 if(i===20)lift=lift*rest+(1-rest)*Math.min(18+dy,16)*(1-R(t,992,1238));
 if(k===23||k===32)lift=0;
 if(k===31)lift=(1-R(t,939,1234))*13;
 if(i===0&&k<=3){
  const ox=rad?[0,-7,0,4]:[0,0,0,-5];x+=ox[k];
 }
 let y=ground-lift;
 const fx=x+p.hand[0],fy=y+p.hand[1],bx=x+p.bell[0],by=y+p.bell[1],mx=x+p.eyes[0],my=y+p.eyes[1];
 const cx=x+p.eyes[0]*.32,cy=y-p.height*.5;
 return {i,k,t,rad,p,x,y,z,cx,cy,hx:mx,hy:my,fx,fy,bx,by,mx,my,lift};
}
function effects(g,s,under){
 g.save();if(s.i===15)winter(g,s,under);else{melee(g,s,under);ringSpells(g,s,under)}g.restore()
}
function shadow(g,x,w,f){
 g.save();g.translate(x,ground);g.scale(w,6);g.globalAlpha*=f;
 const shade=g.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#010414ee');shade.addColorStop(.55,'#010512b5');shade.addColorStop(1,'#02051200');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
function paintPose(g,{p,x,y}){
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-2*d),dh=p.height/(h-2*d);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh)
}
function drawBody(g,s,clean=false){
 const {i,k,t,rad,x,z,lift,p}=s;
 if(!clean)shadow(g,x,Math.min(56*z,p.width*.54)-lift*.36,.94-lift*.012);
 if(!clean&&((i===9&&t>=455&&t<750)||(i===4&&t>=498&&t<700)||(i===14&&t>878&&t<1065))){
  for(const dt of [100,55]){
   const q=sample(i,t-dt,rad);
   if(Math.hypot(q.x-x,q.y-s.y)<8)continue;
   g.save();g.globalAlpha*=dt===55?.21:.11;paintPose(g,q);g.restore()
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
 const ac=i===15?pulse(t,165,702,3467,4020):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
