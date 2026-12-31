// Emberfang • Standard and Radiant battle animation
window.ScanbornRemakes.register('Emberfang', function(images){
'use strict';
const atlas={std:[
  {"k":0,"name":"bite-closed","mouth":[-23.31,-11.988],"feet":[15.984,23.976],"src":"std","rect":[0,0,560,427],"pivot":[264,245],"size":0.333,"edge":[-64.269,-55.278,74.259,25.641]},
  {"k":1,"name":"bite-open","mouth":[-19.98,-10.323],"feet":[15.984,23.976],"src":"std","rect":[560,0,560,427],"pivot":[264,245],"size":0.333,"edge":[-64.269,-55.278,74.259,25.641]},
  {"k":2,"name":"charge","mouth":[-17.278,-13.692],"feet":[11.41,25.754],"src":"std","rect":[1120,0,560,427],"pivot":[260,242],"size":0.326,"edge":[-58.354,-50.53,81.174,28.036]},
  {"k":3,"name":"defeat-rest","mouth":[-28.53,4.121],"feet":[2.853,7.925],"src":"std","rect":[1680,0,560,427],"pivot":[244,265],"size":0.317,"edge":[-38.357,-33.285,64.351,9.51]},
  {"k":4,"name":"defeat-sag","mouth":[-19.215,1.26],"feet":[2.52,32.445],"src":"std","rect":[2240,0,560,427],"pivot":[269,228],"size":0.315,"edge":[-43.47,-29.925,46.935,37.8]},
  {"k":5,"name":"flinch","mouth":[2.97,-17.82],"feet":[-4.62,31.02],"src":"std","rect":[0,427,560,427],"pivot":[285,206],"size":0.33,"edge":[-47.52,-32.67,69.3,40.26]},
  {"k":6,"name":"guard-0","mouth":[-18.15,-11.88],"feet":[14.19,25.41],"src":"std","rect":[560,427,560,427],"pivot":[259,243],"size":0.33,"edge":[-55.11,-57.42,71.94,27.39]},
  {"k":7,"name":"guard-1","mouth":[-18.15,-11.88],"feet":[14.85,25.41],"src":"std","rect":[1120,427,560,427],"pivot":[259,243],"size":0.33,"edge":[-54.45,-62.37,69.3,27.06]},
  {"k":8,"name":"guard-2","mouth":[-19.47,-12.21],"feet":[13.2,25.74],"src":"std","rect":[1680,427,560,427],"pivot":[262,242],"size":0.33,"edge":[-43.89,-40.26,27.39,27.72]},
  {"k":9,"name":"guard-3","mouth":[-21.12,-12.21],"feet":[12.87,25.74],"src":"std","rect":[2240,427,560,427],"pivot":[263,242],"size":0.33,"edge":[-38.28,-38.61,26.73,28.38]},
  {"k":10,"name":"guard-4","mouth":[-21.12,-12.21],"feet":[12.54,25.74],"src":"std","rect":[0,854,560,427],"pivot":[263,242],"size":0.33,"edge":[-33,-43.89,26.07,27.72]},
  {"k":11,"name":"idle-down","mouth":[-18.312,-11.772],"feet":[13.08,24.852],"src":"std","rect":[560,854,560,427],"pivot":[260,244],"size":0.327,"edge":[-59.841,-49.377,79.461,26.814]},
  {"k":12,"name":"idle-mid","mouth":[-18.15,-11.88],"feet":[14.19,25.41],"src":"std","rect":[1120,854,560,427],"pivot":[259,243],"size":0.33,"edge":[-55.11,-57.42,71.94,27.39]},
  {"k":13,"name":"idle-up","mouth":[-18.315,-11.988],"feet":[14.985,25.641],"src":"std","rect":[1680,854,560,427],"pivot":[259,243],"size":0.333,"edge":[-54.945,-62.937,69.93,27.306]},
  {"k":14,"name":"launch","mouth":[-20.13,-10.89],"feet":[14.85,23.76],"src":"std","rect":[2240,854,560,427],"pivot":[264,245],"size":0.33,"edge":[-60.06,-60.06,69.3,25.74]},
  {"k":15,"name":"lunge-down","mouth":[-18.48,-10.23],"feet":[17.82,21.12],"src":"std","rect":[0,1281,560,427],"pivot":[263,250],"size":0.33,"edge":[-65.34,-51.81,76.89,22.77]},
  {"k":16,"name":"lunge-spread","mouth":[-20.46,-10.56],"feet":[16.17,22.77],"src":"std","rect":[560,1281,560,427],"pivot":[265,246],"size":0.33,"edge":[-64.02,-57.42,71.28,24.42]},
  {"k":17,"name":"ranged","mouth":[-34,-4.42],"feet":[36.04,17.34],"src":"std","rect":[1120,1281,560,427],"pivot":[210,252],"size":0.34,"edge":[-43.86,-57.8,98.94,19.72]},
  {"k":18,"name":"recoil","mouth":[-18.036,-14.028],"feet":[11.69,26.052],"src":"std","rect":[1680,1281,560,427],"pivot":[261,244],"size":0.334,"edge":[-55.11,-59.452,74.482,28.056]},
  {"k":19,"name":"return-flap","mouth":[-18.256,-11.41],"feet":[13.692,25.754],"src":"std","rect":[2240,1281,560,427],"pivot":[259,242],"size":0.326,"edge":[-59.332,-48.9,79.218,27.384]},
  {"k":20,"name":"rush","mouth":[-32.34,-2.97],"feet":[49.83,3.3],"src":"std","rect":[0,1708,560,427],"pivot":[192,260],"size":0.33,"edge":[-40.59,-55.11,102.3,8.25]},
  {"k":21,"name":"settle","mouth":[-18.15,-11.55],"feet":[14.85,25.41],"src":"std","rect":[560,1708,560,427],"pivot":[259,243],"size":0.33,"edge":[-55.44,-58.74,71.61,27.06]},
  {"k":22,"name":"victory-settle","mouth":[-7.216,-24.272],"feet":[9.184,31.816],"src":"std","rect":[1120,1708,560,427],"pivot":[274,223],"size":0.328,"edge":[-58.384,-42.312,77.736,33.784]},
  {"k":23,"name":"victory","mouth":[-5.814,-21.964],"feet":[8.075,35.53],"src":"std","rect":[1680,1708,560,427],"pivot":[272,210],"size":0.323,"edge":[-55.233,-53.941,77.197,37.468]},
  {"k":24,"name":"wind-up","mouth":[-18.48,-14.19],"feet":[10.23,26.07],"src":"std","rect":[2240,1708,560,427],"pivot":[260,244],"size":0.33,"edge":[-52.47,-61.38,75.57,28.05]},
  {"k":25,"name":"wings-high","src":"std2","feet":[5.396,28.4],"mouth":[-18.46,-11.076],"rect":[83,4,361,311],"pivot":[169,201],"size":0.284,"edge":[-46.86,-55.948,53.392,30.104]},
  {"k":26,"name":"wings-wide","src":"std2","feet":[5.112,28.4],"mouth":[-18.744,-11.076],"rect":[513,79,503,236],"pivot":[249,126],"size":0.284,"edge":[-69.58,-34.648,71,30.104]},
  {"k":27,"name":"power-downstroke","src":"std2","feet":[5.396,25.276],"mouth":[-17.608,-11.076],"rect":[1102,79,348,274],"pivot":[173,126],"size":0.284,"edge":[-47.996,-34.648,48.564,40.896]},
  {"k":28,"name":"fold-start","src":"std2","feet":[4.018,29.848],"mouth":[-17.507,-12.915],"rect":[110,370,312,254],"pivot":[157,134],"size":0.287,"edge":[-43.911,-37.31,43.337,33.292]},
  {"k":29,"name":"fold-in","src":"std2","feet":[3.135,35.91],"mouth":[-16.53,-11.97],"rect":[646,370,246,267],"pivot":[128,132],"size":0.285,"edge":[-35.34,-36.48,32.49,37.335]},
  {"k":30,"name":"wing-shield","src":"std2","feet":[2.547,35.658],"mouth":[-9.056,-12.452],"rect":[1181,378,180,267],"pivot":[90,129],"size":0.283,"edge":[-24.338,-35.375,24.338,37.922]},
  {"k":31,"name":"diving-fangs","src":"std2","feet":[32.24,6.82],"mouth":[-21.08,8.37],"rect":[120,670,297,315],"pivot":[106,263],"size":0.31,"edge":[-31.62,-80.29,57.97,14.88]},
  {"k":32,"name":"talon-drive","src":"std2","feet":[-41.985,6.842],"mouth":[-16.172,-9.019],"rect":[584,675,394,296],"pivot":[154,200],"size":0.311,"edge":[-46.65,-60.956,73.396,28.612]},
  {"k":33,"name":"touchdown","src":"std2","feet":[5.168,15.504],"mouth":[-19.76,-6.992],"rect":[1124,780,304,216],"pivot":[131,150],"size":0.304,"edge":[-38.608,-44.384,51.376,18.848]}
],rad:[
  {"k":0,"name":"bite-closed","mouth":[-26.274,-3.624],"feet":[7.248,18.573],"src":"rad","rect":[2,2,296,296],"pivot":[125,200],"size":0.453,"edge":[-55.719,-68.403,76.557,21.291]},
  {"k":1,"name":"bite-open","mouth":[-22.197,-6.342],"feet":[7.248,19.026],"src":"rad","rect":[302,2,296,296],"pivot":[125,196],"size":0.453,"edge":[-55.719,-64.779,76.104,21.291]},
  {"k":2,"name":"charge","mouth":[-24.624,-4.104],"feet":[10.488,15.96],"src":"rad","rect":[602,2,296,296],"pivot":[124,198],"size":0.456,"edge":[-55.632,-63.384,77.52,17.784]},
  {"k":3,"name":"defeat-rest","mouth":[-30.942,3.438],"feet":[2.292,7.258],"src":"rad","rect":[902,2,296,296],"pivot":[99,182],"size":0.382,"edge":[-36.672,-36.672,74.49,10.696]},
  {"k":4,"name":"defeat-sag","mouth":[-8.232,1.715],"feet":[10.976,29.498],"src":"rad","rect":[1202,2,296,296],"pivot":[120,144],"size":0.343,"edge":[-40.474,-33.271,59.682,36.015]},
  {"k":5,"name":"flinch","mouth":[0.431,-21.981],"feet":[1.724,36.204],"src":"rad","rect":[2,302,296,296],"pivot":[128,139],"size":0.431,"edge":[-53.875,-36.204,71.546,43.531]},
  {"k":6,"name":"guard-0","mouth":[-17.114,-8.358],"feet":[5.97,25.87],"src":"rad","rect":[302,302,296,296],"pivot":[147,164],"size":0.398,"edge":[-57.71,-43.382,58.108,31.044]},
  {"k":7,"name":"guard-1","mouth":[-17.296,-6.392],"feet":[6.016,33.088],"src":"rad","rect":[602,302,296,296],"pivot":[147,160],"size":0.376,"edge":[-54.52,-44.368,54.896,35.72]},
  {"k":8,"name":"guard-2","mouth":[-22.392,-12.44],"feet":[13.684,37.631],"src":"rad","rect":[902,302,296,296],"pivot":[172,162],"size":0.311,"edge":[-52.559,-47.894,37.631,39.186]},
  {"k":9,"name":"guard-3","mouth":[-18.6,-12.09],"feet":[15.81,38.75],"src":"rad","rect":[1202,302,296,296],"pivot":[172,162],"size":0.31,"edge":[-48.36,-49.29,33.48,40.92]},
  {"k":10,"name":"guard-4","mouth":[-18.6,-12.09],"feet":[11.47,38.75],"src":"rad","rect":[2,602,296,296],"pivot":[172,162],"size":0.31,"edge":[-44.33,-49.6,29.14,40.92]},
  {"k":11,"name":"idle-down","mouth":[-15.995,-7.312],"feet":[10.054,26.963],"src":"rad","rect":[302,602,296,296],"pivot":[137,161],"size":0.457,"edge":[-61.695,-41.13,71.292,29.705]},
  {"k":12,"name":"idle-mid","mouth":[-16.014,-7.065],"feet":[5.652,25.434],"src":"rad","rect":[602,602,296,296],"pivot":[137,159],"size":0.471,"edge":[-63.114,-37.68,73.476,27.789]},
  {"k":13,"name":"idle-up","mouth":[-16.52,-6.195],"feet":[7.434,26.845],"src":"rad","rect":[902,602,296,296],"pivot":[127,191],"size":0.413,"edge":[-51.212,-65.667,68.558,30.149]},
  {"k":14,"name":"launch","mouth":[-20.16,-7.168],"feet":[13.888,17.92],"src":"rad","rect":[1202,602,296,296],"pivot":[127,192],"size":0.448,"edge":[-55.552,-60.48,74.368,21.056]},
  {"k":15,"name":"lunge-down","mouth":[-21.6,0.45],"feet":[26.1,17.1],"src":"rad","rect":[2,902,296,296],"pivot":[123,162],"size":0.45,"edge":[-54,-38.25,76.95,26.1]},
  {"k":16,"name":"lunge-spread","mouth":[-21.84,-5.915],"feet":[21.84,19.565],"src":"rad","rect":[302,902,296,296],"pivot":[121,196],"size":0.455,"edge":[-54.145,-65.975,78.26,22.295]},
  {"k":17,"name":"ranged","mouth":[-27.848,-6.136],"feet":[42.952,14.632],"src":"rad","rect":[602,902,296,296],"pivot":[86,174],"size":0.472,"edge":[-39.176,-42.48,98.176,17.936]},
  {"k":18,"name":"recoil","mouth":[-11.144,-15.124],"feet":[-17.512,25.074],"src":"rad","rect":[902,902,296,296],"pivot":[115,153],"size":0.398,"edge":[-44.974,-31.84,70.844,28.258]},
  {"k":19,"name":"return-flap","mouth":[-18.225,-4.05],"feet":[9.315,23.895],"src":"rad","rect":[1202,902,296,296],"pivot":[123,196],"size":0.405,"edge":[-48.6,-66.42,69.255,27.945]},
  {"k":20,"name":"rush","mouth":[-28.365,0],"feet":[46.965,1.86],"src":"rad","rect":[2,1202,296,296],"pivot":[85,201],"size":0.465,"edge":[-38.13,-55.335,97.185,6.045]},
  {"k":21,"name":"settle","mouth":[-14.949,-9.513],"feet":[6.795,23.103],"src":"rad","rect":[302,1202,296,296],"pivot":[134,165],"size":0.453,"edge":[-59.343,-41.223,72.027,25.821]},
  {"k":22,"name":"victory-settle","mouth":[-8.78,-23.706],"feet":[7.463,24.145],"src":"rad","rect":[602,1202,296,296],"pivot":[129,161],"size":0.439,"edge":[-55.753,-39.071,71.996,27.657]},
  {"k":23,"name":"victory","mouth":[-4.25,-18.275],"feet":[6.375,31.875],"src":"rad","rect":[902,1202,296,296],"pivot":[124,176],"size":0.425,"edge":[-51.425,-57.8,71.825,34.425]},
  {"k":24,"name":"wind-up","mouth":[-18.404,-5.992],"feet":[11.556,18.404],"src":"rad","rect":[1202,1202,296,296],"pivot":[114,199],"size":0.428,"edge":[-47.508,-66.768,77.04,23.112]},
  {"k":25,"name":"wings-high","src":"rad2","feet":[5.886,31.065],"mouth":[-14.388,-5.232],"rect":[140,6,287,306],"pivot":[120,202],"size":0.327,"edge":[-37.932,-64.746,53.301,32.7]},
  {"k":26,"name":"wings-wide","src":"rad2","feet":[7.521,31.065],"mouth":[-13.734,-5.886],"rect":[553,96,418,215],"pivot":[188,112],"size":0.327,"edge":[-60.168,-35.316,73.902,32.373]},
  {"k":27,"name":"power-downstroke","src":"rad2","feet":[7.848,27.795],"mouth":[-12.753,-6.213],"rect":[1088,94,331,239],"pivot":[156,110],"size":0.327,"edge":[-49.704,-34.662,55.917,40.875]},
  {"k":28,"name":"fold-start","src":"rad2","feet":[6.74,33.363],"mouth":[-14.154,-10.11],"rect":[118,374,290,228],"pivot":[146,122],"size":0.337,"edge":[-47.854,-39.766,47.18,34.374]},
  {"k":29,"name":"fold-in","src":"rad2","feet":[5.742,34.452],"mouth":[-14.036,-11.484],"rect":[641,375,219,247],"pivot":[114,127],"size":0.319,"edge":[-35.09,-39.237,32.219,37.004]},
  {"k":30,"name":"wing-shield","src":"rad2","feet":[1.56,35.568],"mouth":[-14.664,-9.36],"rect":[1166,376,171,251],"pivot":[81,129],"size":0.312,"edge":[-24.024,-39,26.832,36.816]},
  {"k":31,"name":"diving-fangs","src":"rad2","feet":[23.832,4.303],"mouth":[-19.86,9.93],"rect":[141,685,260,302],"pivot":[88,250],"size":0.331,"edge":[-27.804,-81.426,55.608,15.888]},
  {"k":32,"name":"talon-drive","src":"rad2","feet":[-46.284,7.308],"mouth":[-14.964,-8.352],"rect":[615,677,346,288],"pivot":[142,192],"size":0.348,"edge":[-48.024,-65.424,69.6,32.016]},
  {"k":33,"name":"touchdown","src":"rad2","feet":[2.31,14.19],"mouth":[-20.79,-3.3],"rect":[1104,778,308,204],"pivot":[139,149],"size":0.33,"edge":[-44.55,-47.85,54.45,16.83]}
]};
// Time in milliseconds, on the battle renderer's contact clock. Both forms use
// the same named actions, but each stamps its own complete, intact drawing.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=254,Y=109,TX=119,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":3600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Ember Bite","ms":1880,"pre":320,"impact":660,"aliases":["Fang Strike"]},
  {"i":2,"name":"Fire Spark","ms":1760,"pre":320,"impact":660,"aliases":[]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Ember Pursuit","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Cinderstep Strike","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Inferno Burst","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Cinderheart Rush","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Block","Brace","Shield","Fortify"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

// Each pair following the starting drawing gives a time and the next pose.
// The last column is the path of the sternum through the arena.
const take={};
function motion(i,span,frames,path){take[i]={span,frames,path}}
motion(1,1060,[24,78,2,145,14,215,16,273,1,340,0,480,18,585,19,700,26,815,11,902,12,970,13],
[[0,X,Y],[102,266,113],[215,198,95],[315,149,110],[340,144,112],[459,145,112],[525,166,99],[740,241,92],[905,258,111],[1060,X,Y]]);
motion(2,890,[24,96,2,177,17,418,18,533,19,680,11,780,12,832,13],
[[0,X,Y],[130,263,114],[212,240,106],[308,257,98],[440,254,102],[710,251,111],[890,X,Y]]);
motion(3,715,[24,105,14,201,16,280,1,340,0,403,19,546,11,620,12,674,13],
[[0,X,Y],[132,260,111],[263,176,116],[340,151,109],[388,154,107],[535,235,96],[648,257,106],[715,X,Y]]);
motion(4,1080,[13,57,26,126,27,190,31,372,15,490,14,595,25,709,13,816,11,900,26,973,12],
[[0,X,Y],[115,243,84],[165,223,87],[297,153,97],[340,138,109],[427,144,121],[536,176,112],[710,231,93],[929,261,106],[1080,X,Y]]);
motion(5,1010,[24,68,28,137,29,190,20,290,31,375,27,485,18,605,19,718,11,822,26,922,13],
[[0,X,Y],[135,268,110],[188,244,121],[285,178,116],[340,140,101],[406,146,97],[556,181,77],[736,244,101],[915,254,116],[1010,X,Y]]);
motion(6,786,[13,76,12,149,26,207,15,320,16,427,14,493,12,568,26,674,11,730,13],
[[0,X,Y],[100,258,109],[201,227,95],[340,180,103],[421,184,99],[570,246,100],[687,255,112],[786,X,Y]]);
motion(7,990,[24,90,25,167,17,524,19,671,26,785,11,873,12,930,13],
[[0,X,Y],[128,261,105],[224,240,101],[356,252,102],[515,254,107],[710,250,111],[990,X,Y]]);
motion(8,1260,[24,70,2,146,14,210,20,348,15,415,27,468,26,516,25,565,31,647,1,680,0,797,18,922,19,1005,26,1107,11,1180,13],
[[0,X,Y],[85,263,111],[193,211,112],[340,143,96],[386,150,87],[456,203,81],[508,214,80],[557,202,86],[634,157,105],[680,142,116],[755,144,116],[881,188,102],[1045,241,94],[1180,258,112],[1260,X,Y]]);
motion(9,900,[24,64,2,118,14,181,20,371,15,442,27,554,26,663,11,769,12,837,13],
[[0,X,Y],[126,263,114],[188,251,117],[340,144,107],[382,144,107],[484,179,85],[672,255,98],[778,261,111],[900,X,Y]]);
motion(10,1050,[25,101,13,166,14,230,16,311,26,392,27,527,28,624,19,740,26,860,12,955,13],
[[0,X,Y],[113,260,99],[251,198,91],[340,175,106],[408,175,113],[516,194,117],[732,243,95],[878,261,107],[1050,X,Y]]);
motion(11,860,[2,69,17,344,18,428,14,539,26,622,11,722,12,805,13],
[[0,X,Y],[88,237,106],[143,252,104],[204,243,108],[259,258,102],[309,246,109],[375,265,104],[595,252,101],[860,X,Y]]);
motion(12,1440,[24,70,25,137,2,180,17,887,18,1005,19,1115,27,1220,26,1320,12,1395,13],
[[0,X,Y],[105,264,111],[197,231,105],[278,243,99],[393,250,94],[595,249,96],[784,247,96],[875,243,99],[970,265,103],[1084,259,111],[1240,250,101],[1440,X,Y]]);
motion(13,1260,[24,54,28,121,29,191,17,539,22,670,23,817,19,960,26,1105,12,1195,13],
[[0,X,Y],[145,263,117],[224,232,103],[340,252,101],[485,254,103],[690,253,98],[890,252,104],[1050,248,108],[1260,X,Y]]);
motion(14,1390,[13,58,26,115,27,189,31,411,33,574,28,675,25,773,13,890,26,990,27,1123,11,1210,12,1320,13],
[[0,X,Y],[100,241,72],[140,229,62],[188,216,88],[286,161,96],[340,139,114],[413,142,131],[556,146,131],[661,170,109],[827,206,90],[1010,244,92],[1190,259,113],[1390,X,Y]]);
motion(21,1130,[24,74,26,132,27,176,31,235,32,482,28,580,27,663,26,778,11,881,12,1002,13],
[[0,X,Y],[116,260,90],[146,250,84],[202,231,88],[268,193,90],[340,161,102],[435,163,103],[562,183,87],[680,218,85],[928,258,113],[1130,X,Y]]);
motion(15,3240,[13,90,25,215,12,315,26,400,27,494,28,575,29,665,25,736,14,810,20,965,15,1080,27,1190,26,1295,25,1430,13,1520,2,1650,31,1770,20,1890,16,1960,1,2050,0,2316,18,2480,19,2650,27,2775,26,2870,11,3000,12,3120,13],
[[0,X,Y],[310,259,96],[552,263,104],[668,258,110],[806,211,87],[970,140,108],[1040,145,115],[1206,210,95],[1450,258,93],[1590,247,89],[1660,235,88],[1875,176,96],[2050,142,113],[2270,143,113],[2390,159,102],[2580,206,87],[2750,237,91],[2970,257,111],[3240,X,Y]]);
motion(16,1510,[13,45,11,93,26,136,27,178,28,239,29,312,30,927,29,1028,28,1128,27,1217,26,1310,11,1405,12],
[[0,X,Y],[221,253,113],[340,251,111],[570,252,109],[829,251,111],[1044,254,112],[1244,254,104],[1510,X,Y]]);
motion(22,1000,[30,420,29,532,28,630,27,712,26,811,11,899,12],
[[0,251,111],[85,264,113],[166,260,114],[298,251,111],[492,252,112],[691,255,106],[1000,X,Y]]);
motion(17,795,[5,188,18,310,28,418,27,508,26,594,11,671,12,742,13],
[[0,X,Y],[117,272,102],[230,268,109],[332,259,113],[470,252,111],[598,250,102],[795,X,Y]]);
motion(18,1350,[13,64,26,146,28,229,29,347,22,590,23,770,22,917,19,1040,27,1140,26,1241,12],
[[0,X,Y],[180,255,114],[336,255,116],[526,255,104],[733,254,102],[976,252,110],[1107,256,113],[1350,X,Y]]);
motion(19,2700,[13,90,26,165,27,264,23,1316,22,1470,11,1580,26,1660,27,1770,22],
[[0,X,Y],[122,X,113],[255,X,106],[421,X,96],[888,X,98],[1300,X,98],[1600,X,115],[1861,X,105],[2200,X,100],[2700,X,102]]);
motion(20,2840,[5,255,18,369,4,955,33,1373,3],[[0,X,Y],[178,263,103],[356,259,99],[690,256,115],[1020,253,128],[1229,252,128],[1450,250,139],[2840,250,139]]);
// Cubic Hermite paths. Stationary endpoints at turns, continuous velocity in flight.
function curve(track,t,z){
 const n=track.length-1;if(t<=0)return track[0][z];if(t>=track[n][0])return track[n][z];
 let j=0;while(j<n-1&&track[j+1][0]<t)j++;
 const m=j=>{if(j<1||j>=n)return 0;const a=track[j-1],b=track[j],c=track[j+1];
  const l=(b[z]-a[z])/(b[0]-a[0]),r=(c[z]-b[z])/(c[0]-b[0]);
  return l*r>0?2*l*r/(l+r):0};
 const a=track[j],b=track[j+1],dt=b[0]-a[0],s=(t-a[0])/dt;
 return mix(a[z],b[z],step(s))+dt*s*(1-s)*((1-s)*m(j)-s*m(j+1))
}
function hover(t,rad){
 const u=mod(t,720);
 return {x:X+1.2*sin(TAU*u/720),y:Y+4.6*sin(TAU*(u+60)/720),k:poseAt(rad?[25,77,13,162,12,227,26,289,11,339,27,422,11,473,26,528,12,594,13,680,25]:[25,76,13,125,12,177,11,243,26,319,27,442,26,524,11,581,12,625,13,679,25],u)};
}
function poseAtTime(i,t,rad){
 const clip=take[i],sheet=rad?atlas.rad:atlas.std;
 let state;
 if(i===22&&t<0)state={k:30,x:251,y:111};
 else if(!clip||t<0||i!==19&&i!==20&&t>=clip.span)state=hover(t<0?t-110:i===0?t:t-clip.span-110,rad);
 else{
  const {path,frames}=clip;
  let k=poseAt(frames,t),x=curve(path,t,1),y=curve(path,t,2);
  if(i===20){
   // Register the bottom silhouette to the same ground line throughout landing.
   const floor=ground-sheet[k].edge[3];
   if(t>=369){
    const lift=t<1020?15*(1-Math.pow(C((t-369)/651),2)):0;
    y=floor-lift;
    if(t>=955&&t<1020)y+=-1.5*(1-R(t,955,1020));
   }
  }
  if(i===14&&k===33)y=ground-sheet[k].edge[3];
  if(i===12&&k===17)y+=.66*sin(t*.047);
  if(i===19&&t>1780)y+=1.15*sin((t-1780)*.009);
  state={x,y,k}
 }
 let {x,y,k}=state;
 if(rad&&k===11&&i===16)k=12;
 if(rad&&k===11&&i===22)k=12;
 const p=sheet[k];return {...state,i,t,rad,p,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.feet[0],fy:y+p.feet[1]};
}
function drawBody(g,s){
 const {p,x,y}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 g.drawImage(images[p.src],a,b,w,h,x-px*p.size,y-py*p.size,w*p.size,h*p.size);
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#fffbed','#fff295','#ffb22e','#ff6417','#d92027','#8d172d'],
 ['#f1fffe','#a7ffff','#3ddcff','#1e98ff','#3143e7','#6526bd']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy}=s;
 if(i===0||t<0&&i!==22)return;
 const p=i===17?['#ffffff','#fff3cf','#ff9180','#ff5141','#b81847','#8f1347']:palettes[+rad],[white,hot,light,fire,edge,dark]=p;
 const col=(c,a)=>c+Math.round(C(a)*255).toString(16).padStart(2,'0');
 function local(X,Y,amt,fn,scale=1,angle=0){
  if(amt<=.001||scale<=.001)return;
  g.save();g.translate(X,Y);if(angle)g.rotate(angle);if(scale!==1)g.scale(scale,scale);g.globalAlpha*=C(amt);fn();g.restore()
 }
 function path(d,fill,stroke,w=1){
  const a=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(a)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a)}
 }
 function glow(x,y,r,c,a){
  if(a<=0||r<.1)return;
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,col(c,a));grad.addColorStop(.38,col(c,a*.56));grad.addColorStop(1,col(c,0));
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
 }
 function ring(x,y,w,h,c,l=1,a=0,b=TAU){
  if(w<=0||h<=0||l<=.01)return;
  g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.ellipse(x,y,w,h,0,a,b);g.stroke();
 }
 function ball(x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 function star(X,Y,r,a,clr=white,angle=0){local(X,Y,a,()=>{path('M-1 0Q-.11 -.07 0 -1Q.05 -.08 1 0Q.05 .08 0 1Q-.09 .1 -1 0Z',clr)},r,angle)}
 function spark(X,Y,rot,len,w,c,a){
  local(X,Y,a,()=>{g.fillStyle=c;g.beginPath();g.moveTo(-len*.9,0);g.lineTo(0,w);g.lineTo(len*.22,0);g.lineTo(0,-w);g.closePath();g.fill()},1,rot)
 }
 function gust(x,y,u,amp=1,number=12){
  if(u<0||u>1)return;
  for(let a=0;a<number;a++){
   const th=a*2.4+prng(a+103)*.6,speed=prng(a+99);
   const d=(1-(1-u)**2)*(14+speed*43)*amp;
   const z=(1-u)**1.6;
   spark(x+cos(th)*d,y+sin(th)*d*.85+10*u*u*amp,th,(5+speed*13)*amp*z,(.76+prng(a)*1.05)*amp,a%3===0?white:a%3===1?light:fire,z**.65)
  }
 }
 function hit(X,Y,at,power=1){
  const u=(t-at)/360;
  if(u<0||u>=1)return;
  const a=1-u,q=1-a*a*a;
  local(X,Y,a,()=>{
   if(under){glow(0,0,53,fire,.84);ring(0,0,12+31*q,12+31*q,col(light,a),2.8*a,0.23,3.8);ring(0,0,10+32*q,10+32*q,col(white,a),1.1,4,5.9)}
   else{
    star(0,0,22*(1-C(u*3)),1,white,-.16);
    star(0,0,12*(1-C(u*2)),1,hot,.66);
    ball(0,0,4*a,white);glow(0,0,12,hot,.8);
   }
  },power);
  if(!under)gust(X,Y,u,power,power>1?17:10);
 }
 function slash(X,Y,at,rot,big=1,reverse=false){
  const u=(t-at+63)/285;
  if(u<0||u>=1)return;
  const a=pulse(u,0,.22,.45,1);
  local(X,Y,a,()=>{
   if(reverse)g.scale(1,-1);
   g.scale(.6+.45*step(u*2),.69+.45*a);
   const c=g.createLinearGradient(-47,4,42,-3);
   c.addColorStop(0,col(edge,0));c.addColorStop(.3,fire);c.addColorStop(.67,light);c.addColorStop(1,hot);
   path('M-49 17 Q-2 -25 47 -13 Q2 -14 -42 22 L-21 5Z',c);
   path('M-48 19 Q-4 -21 47 -13 Q-6 -17 -48 19Z',white);
   path('M-37 24 Q-5 -6 33 -10 Q-8 -3 -37 24Z',hot);
   star(mix(34,-39,u),-13+26*u*u,3.7,1,white,.2)
  },big,rot-.3+u*.43)
 }
 function wind(start,stop,strength=1,depth=145){
  if(!under||t<start||t>stop+depth)return;
  const a=pulse(t,start,start+75,stop,stop+depth);if(a<.01)return;
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=poseAtTime(i,tn,rad);positions.push([q.x+13,q.y-4])}
  for(let j=-2;j<=2;j++){
   const w=(j===0?7.3:abs(j)===1?2.7:1.15)*strength*a;
   const fill=g.createLinearGradient(positions[0][0],positions[0][1],positions[10][0]+.01,positions[10][1]);
   fill.addColorStop(0,col(j%2?hot:light,a));fill.addColorStop(.48,col(j===0?fire:light,a*.82));fill.addColorStop(1,col(edge,0));
   g.beginPath();
   for(let n=0;n<=10;n++){const [x,y]=positions[n],q=n/10;g.lineTo(x+7*q,y+j*(8+4*q)*strength-w*(1-q)+q*2*sin(n*.38+j))}
   for(let n=10;n>=0;n--){const [x,y]=positions[n],q=n/10;g.lineTo(x+7*q,y+j*(8+4*q)*strength+w*(1-q)+q*2*sin(n*.38+j))}
   g.fillStyle=fill;g.fill();
  }
  for(let j=0;j<12;j++){
   const f=mod((t-start)/280+prng(j+32),1),n=Math.floor(f*10),[xx,yy]=positions[n];
   spark(xx+f*14,yy+(prng(j+51)-.5)*43*strength-f*8,-.17,1.5+8*prng(j+113),.7,j%2===0?hot:light,a*(1-f))
  }
 }
 function hold(X,Y,a,r=1){
  if(!under||a<=0)return;
  local(X,Y,a,()=>{
   glow(0,0,50,fire,.65);
   for(let j=0;j<10;j++){
    const u=mod(t/480+prng(j+2),1),th=j*2.4+t*.003;
    const v=49*(1-u)+6;
    spark(v*cos(th),v*sin(th),th,4+u*10,1.3,j%2?light:white,sin(u*PI));
   }
   for(let j=0;j<3;j++){const h=t*.008+j*TAU/3;ring(0,0,27+j*3,27+j*3,j===1?light:hot,1.1,h,h+1.41)}
  },r)
 }
 function blastRing(X,Y,at,size=1){
  const f=(t-at)/450;if(f<0||f>=1)return;
  const z=1-(1-f)**2;
  local(X,Y,1-f,()=>{
   ring(0,0,10+58*z,4+13*z,hot,2*(1-f));
   ring(0,-1,11+54*z,5+10*z,fire,3*(1-f));
   for(const sign of [-1,1])for(let j=0;j<6;j++){
    const r=prng(j+71);spark(sign*z*(23+42*r),-sin(PI*f)*(2+17*r),sign<0?PI+.45:-.45,7*(1-f),1.65,light,1-f)
   }
  },size)
 }
 function split(at,broken){
  const u=R(t,at,at+392),a=pulse(t,at-232,at-82,at+28,at+444);
  if(!a||!under)return;
  local(115,105,a,()=>{
   for(const sign of [1,-1]){g.save();g.scale(sign,1);g.translate(-u*24,u*7);g.rotate(-u*.61);
    path('M0 -34L-24 -25L-26 -6Q-24 18 0 31L-5 8L2 -1L-6 -11L2 -17Z',col(light,.15),col(hot,.85),1.5);
    path('M-5 -26L-19 -20L-20 -9M-18 4Q-14 14 -7 19',null,fire,2.3);g.restore()
   }
   if(broken&&t>at)for(let j=0;j<14;j++){
    const th=j*2.4,r=u*(32+22*prng(j+2));
    local(cos(th)*r,sin(th)*r+u*15,1-u,()=>{path('M-6 4L-2 -8L4 3Z',j%2?fire:light,hot,.6)},.64+.32*prng(j+12),th+u*2)
   }
  })
 }
 function fang(at,size){
  const a=pulse(t,at-116,at-40,at+18,at+196);if(!a||under)return;
  const b=13*(1-R(t,at-89,at))+3*R(t,at+9,at+140);
  local(113,101,a,()=>{
   for(const side of [-1,1]){
    g.save();g.scale(1,side);g.translate(0,-b);
    path('M-28 -4Q-3 -24 22 -9L15 -8L11 4L8 -7L-3 -5Q-6 4 -12 8L-12 -3L-19 0L-18 -5Z',fire,hot,.8);
    path('M-27 -4Q-3 -22 22 -9L12 -10L11 2L10 -10L-5 -8L-11 5L-9 -6Z',white);g.restore()
   }
  },size,-.24)
 }
 function orb(X,Y,v,r=1,style=0){
  if(v<=0)return;
  local(X,Y,v,()=>{
   glow(0,0,23,fire,.8);
   if(style===0) {
    path('M-10 -3Q-6 -12 8 -8L28 -11L17 -5L39 -3L23 1L33 7Q21 5 13 7Q-8 14 -10 -3Z',edge);
    path('M-9 0Q-9 -9 4 -8L17 -7L10 -3L30 -1L12 2L18 5Q-6 12 -9 0',fire);
    path('M-7 -1Q-6 -6 1 -6L11 -5L5 -2L17 .2Q-7 10 -7 -1',hot);
    ball(-2,0,4,white);
   }else{
    ring(0,0,6,18,fire,4);ring(-1,0,5,17,hot,1.6);ring(5,0,5,13,light,1.2);
   }
  },r)
 }
 function plume(){
  const q=C((t-178)/162),a=pulse(t,173,245,784,989);if(a<=0)return;
  const origin=t<880?s:poseAtTime(i,879,rad);
  const ax=origin.mx-2,ay=origin.my,dx=ax-103,dy=104-ay,dist=Math.hypot(dx,dy);
  const len=dist*q,radial=R(t,197,440);
  const sweep=pulse(t,180,340,773,963),tail=R(t,804,938);
  local(ax,ay,a,()=>{
   g.scale(-1,1);
   if(under){
    glow(0,0,35,fire,.58);glow(len*.70,0,53,light,.51);glow(len,0,70,edge,.75);
    for(let j=0;j<13;j++){
     const z=mod((t-147)*.0026+prng(j+75),1),w=z*31;
     const sy=(j%2?-1:1)*w;
     spark(z*len,sy-6*z*sin(z*PI+j),sy*.012,13,1,hot,sin(z*PI))
    }
    return;
   }
   const spread=(7+24*radial)*(1-.38*tail)*(1+.055*sin(t*.039));
   // The contours of the four flame layers taper back towards the jaw.
   for(let layer=0;layer<4;layer++){
    const h=spread*[1.15,.94,.62,.31][layer],end=len*(1-layer*.028);
    g.beginPath();g.moveTo(tail*end,0);
    for(const side of [-1,1]){
     if(side===1)g.lineTo(end,0);
     for(let z=0;z<=44;z++){
      let f=side<0?z/44:1-z/44,v=tail+(1-tail)*f;
      const wave=sin(v*13-t*.030+layer*.58+side*3.7),chop=cos(v*28-t*.056+side+layer);
      const wid=(.08+.92*v**.94)*(1+.17*wave+.08*chop)*Math.sqrt(Math.max(0,1-f**12));
      const off=3*sin(t*.031-v*10)*v+side*h*wid;
      g.lineTo(end*v,off);
     }
    }
    g.closePath();g.fillStyle=[edge,fire,light,hot][layer];g.fill()
   }
   if(t<858){
    local(1,0,1-tail,()=>{ball(0,0,4,white);glow(0,0,12,hot,.85)});
   }
   for(let j=0;j<9;j++){
    const v=mod((t-153)*.0031+prng(j+55),1),sign=j%2?1:-1;
    const yoff=sign*(4+v*spread*.88),distX=(v+tail*(1-v))*len;
    local(distX,yoff,sin(v*PI)*sweep,()=>{
     path('M-14 0Q-2 -2 -5 -6Q9 -5 11 0Q6 7 -7 3Q-3 1 -14 0Z',j%3?fire:hot)
    },.3+.67*v,sign*.19);
   }
  },1,Math.atan2(-dy,dx));
  if(t>=335){
   const explode=pulse(t,335,448,761,1078);
   if(under){
    local(101,104,explode,()=>{
     glow(0,0,70,fire,.85);
     for(let j=0;j<10;j++){
      const u=mod(t/650+prng(j+3),1),th=1.04+prng(j+14)*4.19;
      local(28*u*cos(th),30*u*sin(th)-u*18,sin(PI*u),()=>{
       path('M-24 0Q-14 -6 -11 -17L-2 -11L-7 -31Q7 -18 10 -6Q13 -14 24 -16C18 -7 24 11 6 17C-8 24 -20 10 -24 0Z',fire,edge,1.7);
       path('M-16 -1Q-9 4 -8 -11Q-1 -4 0 -18L6 -4L13 -7Q16 10 1 12Q-11 15 -16 -1',light);
       path('M-8 2L0 -8L5 0L11 -2Q4 17 -8 2Z',hot)
      },.63+u*.43,th+.89)
     }
    });
   }else{
    for(let j=0;j<22;j++){
     const v=mod((t-335)/470+prng(j+78),1),th=prng(j+9)*TAU;
     const dx=cos(th)*(22+v*42),dy=sin(th)*(22+v*35)-18*v;
     spark(99+dx,104+dy,th,4+6*v,1.03,j%2?white:light,explode*sin(PI*v))
    }
   }
  }
 }
 function echo(X,Y,start,duration,power=1){
  const u=(t-start)/duration;if(u<0||u>=1)return;
  const v=1-(1-u)**2;
  local(X,Y,(1-u)**.76,()=>{
   ring(0,0,10+32*v,10+32*v,fire,4*(1-u));
   ring(0,0,13+32*v,13+32*v,hot,1.5*(1-u));
   for(let j=0;j<5;j++){
    const angle=TAU*j/5+u*2;
    ring(0,0,18+34*v,18+34*v,light,1,angle,angle+.68)
   }
  },power)
 }
 function dust(X,Y,start){
  const u=C((t-start)/560);
  if(!under||u===0||u>=1)return;
  for(let j=0;j<12;j++){
   const f=prng(j+108),d=(22+f*42)*(1-(1-u)**3);
   const sign=j%2?-1:1;
   const a=sin(u*PI)*.43;
   ball(X+d*sign,Y-6*u-f*3*sin(u*PI),u*4+f*4,col('#9baec1',a));
   spark(X+d*sign,Y-sin(u*PI)*13*f,sign<0?PI:0,6*f,.63,light,a)
  }
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 switch(i){
 case 1:wind(106,313,.5,105);fang(340,.76);hit(117,102,340,.77);break;
 case 2:case 7:case 11:case 13:{
  const big=i===13,wave=i===7,rush=i===11,start=rush?80:big?199:186;
  hold(mx,my,pulse(t,0,99,147,start+56),big?.88:wave?.54:.35);
  if(!under){
   if(rush){
    for(let k=0;k<3;k++){
     const launch=79+95*k,end=340+k*53,u=C((t-launch)/(end-launch)),source=poseAtTime(i,launch,rad);
     const cy=mix(source.my,TY,u)+(k-1)*sin(u*PI)*15;
     orb(mix(source.mx,TX,u),cy,pulse(t,launch,launch+31,end,end+78),.44+.1*k,0);
    }
   }else{
    const f=C((t-start)/(340-start)),origin=poseAtTime(i,start,rad);
    const xx=mix(origin.mx,TX,f),yy=mix(origin.my,TY,f)-sin(PI*f)*(wave?0:9);
    if(wave){
     for(let j=0;j<3;j++)orb(xx+j*17,yy,pulse(t,start+j*21,start+42+j*21,340+j*31,452+j*31),(.58+.89*f)*(1-j*.18),1)
    }else if(big){
     const a=pulse(t,104,185,381,522);
     local(xx,yy,a,()=>{
      glow(0,0,42,light,.65);ball(0,0,14,fire);ball(0,0,10,hot);ball(0,0,6,white);
      for(let j=0;j<3;j++){
       const r=t*.014+j*2.09;
       ring(0,0,19,19,light,3,r,r+1.7);
       star(19*cos(r),19*sin(r),5,1,white,r)
      }
     },.46+.7*R(t,113,290));
    }else orb(xx,yy,pulse(t,start,220,340,411),.63+.38*f)
   }
  }
  if(big||wave){
   if(under)for(let j=0;j<(big?3:2);j++)echo(TX,TY,340+95*j,440,big?1.16:.73);
  }
  hit(TX,TY,340,rush?.48:big?1.13:.75);
  if(rush){hit(TX,TY,393,.44);hit(TX,TY,446,.7)}
  break;
 }
 case 3:wind(173,320,.39,72);hit(125,100,340,.54);break;
 case 4:case 14:{
  const huge=i===14;
  wind(141,360,huge?1.12:.8,168);
  if(under){
   blastRing(119,148,367,huge?1.31:.98);
   if(huge){
    const a=pulse(t,340,430,519,799);
    for(let j=0;j<7;j++){
     const distance=31+32*prng(j+43),th=PI*(1.02+j*.15);
     local(115+cos(th)*distance,145+sin(th)*distance*.33,a,()=>{
      path('M-7 0L-6 -12L-12 -40L-1 -30L6 -8L5 2Z',fire,edge,1.2);
      path('M-3 2L-3 -14L-8 -30L-2 -24L2 0Z',hot)
     },a*(.67+.46*prng(j+13)),(j-3)*.22)
    }
    dust(128,150,370)
   }
  }else slash(119,105,350,-1.18,huge?1.22:.9);
  hit(118,116,340,huge?1.26:1);
  break;
 }
 case 5:wind(167,340,.8,130);split(340,true);if(!under)slash(117,98,343,.13,.95);hit(115,101,340,1);break;
 case 6:{
  if(!under){
   const a=pulse(t,150,247,340,460);
   local(mx,my,a,()=>{glow(0,0,11,light,.82);star(0,0,8,1,white,.15)});
   if(t>=224)orb(mix(164,123,R(t,224,340)),105,pulse(t,224,262,340,397),.41,1);
  }else echo(118,106,341,330,.52);
  hit(121,105,340,.45);break;
 }
 case 8:{
  wind(163,336,.74,166);wind(533,667,.87,134);
  if(!under){
   slash(114,100,340,.49,1.06);slash(112,109,680,-.64,1.15,true);
   if(t>385&&t<658){const u=(t-385)/273;
    for(let j=0;j<8;j++){const h=mod(u-j*.045,1);spark(131+79*sin(PI*h),104-34*sin(PI*h)+5*cos(PI*h),h*PI-1,6,.68,j%2?hot:light,sin(PI*u))}
   }
  }
  hit(119,99,340,.72);hit(119,107,680,.98);break;
 }
 case 9:{
  wind(129,358,1.02,194);hit(112,105,340,.94);
  if(!under){
   const a=pulse(t,196,295,340,442);
   local(112,106,a,()=>{
    path('M-45 2L15 -1L121 -3L173 0L40 1Z',hot);
    star(-17,0,9,1,white)
   },1,-.08)
  }
  break;
 }
 case 10:split(340,true);if(!under){slash(122,102,340,.92,1);slash(119,102,362,-.92,1,true)}hit(118,103,340,.78);break;
 case 12:hold(mx,my,pulse(t,0,94,165,275),.69);plume();hit(99,104,340,1.25);break;
 case 21:{
  hold(x,y,pulse(t,0,86,125,218),.81);wind(125,361,1.08,162);
  if(s.k===32){
   if(under){
    local(fx,fy,pulse(t,234,298,386,475),()=>{
     glow(0,0,37,fire,.8);
     for(let j=0;j<3;j++)ring(0,0,15+4*j,15+4*j,j===0?hot:light,1.3,t*.009+j*2.1,t*.009+j*2.1+1.66)
    })
   }else{
    for(let j=0;j<3;j++)spark(fx-1,fy+j*5-6,2.86,11,.75,hot,pulse(t,243,296,347,464))
   }
  }
  if(!under)for(let j=0;j<3;j++)slash(109+j*7,103+j*3,338+j*14,-.92,.68,true);
  if(under)blastRing(116,149,349,.87);
  hit(118,109,340,1.15);break
 }
 case 15:{
  hold(x,y,pulse(t,32,291,592,795),1.27);
  hold(x,y,pulse(t,1127,1310,1499,1770),1.17);
  wind(617,994,1.09,219);wind(1517,2080,1.21,230);
  if(under){
   echo(114,102,972,454,.87);echo(114,102,2050,589,1.38);blastRing(113,145,2105,1.17);
   const u=pulse(t,1210,1460,1817,2091);
   for(let j=0;j<2;j++){
    const side=j?-1:1;
    for(let k=0;k<7;k++){
     const f=mod((t-1010)/668-k*.049,1);
     const X=254-130*f,Y=103+side*32*sin(PI*f);
     spark(X,Y,PI-side*.42*cos(f*PI),16,2*(1-k/8),k%2?hot:light,u*sin(PI*f))
    }
   }
  }else{
   slash(119,104,970,-.45,1.15,true);
   slash(112,106,2102,.57,1.13);slash(112,106,2120,-.57,1.08,true);
   fang(2050,1.22)
  }
  hit(119,104,970,.97);hit(119,104,2050,1.37);break;
 }
 case 16:case 22:{
  const guard=i===16,a=guard?pulse(t,175,327,853,1190):1-R(t,391,742);
  const strike=guard?340:0;
  if(under){
   local(x,y-6,a,()=>{
    glow(-9,0,54,light,.39);
    ring(0,0,42,45,col(hot,.56),1.3,1.48,4.78);
    ring(0,0,45,48,fire,1.1,2,4.18);
   })
  }else{
   local(x,y-6,a,()=>{
    path('M-13 -44C-63 -29 -54 32 -11 44Q-42 26 -39 0Q-36 -30 -13 -44Z',col(light,.47),hot,1.3);
    for(let j=0;j<4;j++){let h=mod(j*.25+t/1190,1);const l=PI*(.62+h*.76);
     star(43*cos(l),46*sin(l),3+1.3*sin(j*3+t*.017),.94,white)}
   })
   if(!guard)gust(210,104,t/347,.7);
  }
  if(!guard)hit(215,100,strike,.67);break
 }
 case 17:hit(256,101,0,.8);if(!under)slash(252,99,19,.84,.81);break;
 case 18:case 19:{
  const victory=i===19;
  const a=victory?pulse(t,210,412,1232,1960):pulse(t,151,363,884,1216);
  if(under){
   local(x,123,a,()=>{
    glow(0,-19,60,victory?fire:'#57e5a6',.37);
    if(!victory)for(let j=0;j<2;j++){
     const q=mod(t/790+j*.5,1);ring(0,21-60*q,30+16*q,8+4*q,col('#7fffbf',sin(PI*q)),1.55)
    }
   });
   if(victory)echo(x,y-8,268,728,1.25)
  }else if(a){
   for(let j=0;j<(victory?15:8);j++){
    const u=mod((t-200)/856+prng(j+11),1),side=j%2?1:-1;
    const xx=x+side*(23+36*prng(j+22)+7*sin(u*5+j)),yy=148-u*92;
    if(victory)star(xx,yy,2+3*sin(PI*u),a*sin(PI*u),j%2?white:light,u);
    else local(xx,yy,a*sin(PI*u),()=>path('M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z','#9affd0','#e6fffa',.44))
   }
  }
  break;
 }
 case 20:dust(254,151,1020);break;
 }
 g.restore()
}

// The clip clock includes the lead-in. Effect landmarks use action-relative time.
function sample(i,ms,rad){
 const s=poseAtTime(i,ms-actions[i].pre,rad);
 s.pose=s.p.name;
 return s;
}
return {X,ground,actions,sample,drawBody,effects};
});
