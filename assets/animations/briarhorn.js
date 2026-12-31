// Briarhorn • Standard and Radiant battle animation
window.ScanbornRemakes.register('Briarhorn', function(images){
'use strict';
const atlas={std:[
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  {"name":"ready","src":"std2","rect":[4,4,324,294],"pivot":[170,176.14285714285717],"size":0.3987341772151899,"edge":[-66.19,-68.639,59.411,45],"mouth":[-44.658,-2.449],"tip":[-40.272,-67.842],"front":[-7.576,39.816],"tail":[1.994,-40.728],"core":[-13.397,14.632],"back":[47.529,45]},
  {"name":"inhale","src":"std2","rect":[332,4,308,307],"pivot":[161,191.344262295082],"size":0.4066666666666667,"edge":[-63.847,-76.187,57.747,45],"mouth":[-48.8,-26.98],"tip":[-39.04,-75.78],"front":[-7.727,40.933],"tail":[0,-45.28],"core":[-14.64,-1.067],"back":[46.197,45]},
  {"name":"alert","src":"std2","rect":[644,4,323,302],"pivot":[170,182.68548387096774],"size":0.39365079365079364,"edge":[-65.346,-70.34,58.26,45],"mouth":[-43.695,-8.537],"tip":[-38.578,-70.34],"front":[-43.302,26.892],"tail":[0.787,-42.39],"core":[-13.109,10.737],"back":[46.608,45]},
  {"name":"crouch","src":"std2","rect":[971,4,332,224],"pivot":[179,110.19402985074629],"size":0.41358024691358025,"edge":[-72.377,-43.92,61.21,45],"mouth":[-43.84,30.111],"tip":[-46.735,-35.648],"front":[-14.889,39.623],"tail":[4.549,-28.204],"core":[-13.152,35.471],"back":[48.968,45]},
  {"name":"leap","src":"std2","rect":[4,315,351,237],"pivot":[190,131.77272727272725],"size":0.4489795918367347,"edge":[-83.51,-57.367,70.041,45],"mouth":[-61.061,1.898],"tip":[-44.898,-56.469],"front":[-56.571,37.367],"tail":[-4.041,-26.837],"core":[-18.318,17.415],"back":[56.033,45]},
  {"name":"uppercut","src":"std2","rect":[359,315,298,316],"pivot":[160,200.4067796610169],"size":0.4068965517241379,"edge":[-63.476,-79.917,54.117,45],"mouth":[-47.607,-37.193],"tip":[-25.634,-79.51],"front":[-9.359,38.49],"tail":[4.883,-34.752],"core":[-14.282,-7.604],"back":[43.294,45]},
  {"name":"brace","src":"std2","rect":[661,315,339,238],"pivot":[185,123.47794117647061],"size":0.4108761329305136,"edge":[-74.369,-49.091,61.221,45],"mouth":[-36.568,34.317],"tip":[-44.375,-49.091],"front":[-16.435,38.426],"tail":[2.876,-32.245],"core":[-10.97,38.163],"back":[48.976,45]},
  {"name":"cast","src":"std2","rect":[1004,315,310,310],"pivot":[163,194.5121951219512],"size":0.40728476821192056,"edge":[-64.758,-77.593,57.834,45],"mouth":[-52.947,-33.606],"tip":[-33.397,-77.593],"front":[-9.775,39.705],"tail":[-2.036,-42.566],"core":[-15.884,-5.308],"back":[46.268,45]},
  {"name":"recoil","src":"std2","rect":[4,635,289,329],"pivot":[148,211.09821428571422],"size":0.398576512455516,"edge":[-57.395,-82.544,54.206,45],"mouth":[-27.502,-42.288],"tip":[-22.719,-82.146],"front":[-49.025,-22.359],"tail":[17.139,-51.057],"core":[-8.251,-10.864],"back":[43.365,45]},
  {"name":"touchdown","src":"std2","rect":[297,635,324,265],"pivot":[166,157.69784172661866],"size":0.439873417721519,"edge":[-71.259,-67.608,67.301,45],"mouth":[-30.351,22.566],"tip":[-44.867,-38.136],"front":[-21.994,39.282],"tail":[1.759,-53.972],"core":[-9.105,30.643],"back":[53.841,45]},
  {"name":"triumph","src":"std2","rect":[625,635,290,330],"pivot":[151,220.98360655737702],"size":0.4326241134751773,"edge":[-63.596,-93.872,57.972,45],"mouth":[-40.234,-54.071],"tip":[-19.468,-93.007],"front":[-51.915,-25.085],"tail":[16.44,-59.262],"core":[-12.07,-18.405],"back":[46.377,45]},
  {"name":"fallen","src":"std2","rect":[919,635,353,188],"pivot":[183,74.4335664335664],"size":0.4144927536231884,"edge":[-74.194,-29.194,68.391,45],"mouth":[-40.62,41.27],"tip":[-49.739,-21.733],"front":[-18.238,39.612],"tail":[9.948,-15.516],"core":[-12.186,42.613],"back":[54.713,45]},
  {"name":"step","src":"std3","rect":[4,4,328,280],"pivot":[172,160.71428571428572],"size":0.39375,"edge":[-66.15,-61.706,59.456,45],"mouth":[-44.1,-2.25],"tip":[-38.587,-61.313],"front":[-50.4,15.469],"tail":[3.15,-34.538],"core":[-13.23,14.76],"back":[47.565,45]},
  {"name":"dig","src":"std3","rect":[336,4,331,243],"pivot":[172,126.19230769230768],"size":0.4024767801857585,"edge":[-67.616,-49.18,61.981,45],"mouth":[-38.638,16.424],"tip":[-45.077,-48.777],"front":[-49.907,36.548],"tail":[6.44,-30.263],"core":[-11.591,26.711],"back":[49.585,45]},
  {"name":"thrust","src":"std3","rect":[671,4,355,194],"pivot":[190,84.89999999999998],"size":0.4322766570605187,"edge":[-80.403,-34.971,69.164,45],"mouth":[-38.04,22.522],"tip":[-79.539,3.934],"front":[-27.666,38.516],"tail":[8.646,-22.435],"core":[-11.412,30.614],"back":[55.331,45]},
  {"name":"bound","src":"std3","rect":[1030,4,317,212],"pivot":[171,103.23134328358208],"size":0.4336569579288026,"edge":[-72.421,-43.032,61.146,45],"mouth":[-45.534,12.909],"tip":[-44.233,-42.599],"front":[-5.638,36.761],"tail":[-4.337,-22.217],"core":[-13.66,24.462],"back":[48.917,45]},
  {"name":"jab","src":"std3","rect":[4,288,324,250],"pivot":[172,138.88059701492534],"size":0.4240506329113924,"edge":[-71.241,-57.196,62.335,45],"mouth":[-44.525,-7.158],"tip":[-43.253,-55.924],"front":[-61.063,28.462],"tail":[1.696,-33.873],"core":[-13.358,11.619],"back":[49.868,45]},
  {"name":"sweep","src":"std3","rect":[332,288,336,234],"pivot":[184,120.47058823529414],"size":0.4146341463414634,"edge":[-74.634,-48.293,60.951,45],"mouth":[-26.951,13.073],"tip":[-58.049,-47.049],"front":[-14.927,39.195],"tail":[-3.732,-34.61],"core":[-8.085,24.567],"back":[48.761,45]},
  {"name":"jump","src":"std3","rect":[672,288,286,276],"pivot":[149,164.0769230769231],"size":0.420863309352518,"edge":[-61.025,-67.371,55.554,45],"mouth":[-37.457,-18.55],"tip":[-26.935,-67.371],"front":[-13.888,12.173],"tail":[8.838,-44.223],"core":[-11.237,4.328],"back":[44.443,45]},
  {"name":"land","src":"std3","rect":[962,288,325,225],"pivot":[172,112.74436090225561],"size":0.4195583596214511,"edge":[-70.486,-45.625,62.095,45],"mouth":[-45.312,25.7],"tip":[-46.991,-45.205],"front":[-15.104,40.385],"tail":[1.259,-26.325],"core":[-13.594,32.648],"back":[49.676,45]},
  {"name":"proud","src":"std3","rect":[4,568,316,302],"pivot":[159,179.54237288135596],"size":0.38311688311688313,"edge":[-59.383,-67.253,58.234,45],"mouth":[-47.89,-25.494],"tip":[-30.649,-66.487],"front":[-14.558,40.786],"tail":[2.682,-31.24],"core":[-14.367,-0.116],"back":[46.587,45]},
  {"name":"call","src":"std3","rect":[324,568,303,302],"pivot":[155,181.56521739130437],"size":0.3898305084745763,"edge":[-58.864,-69.22,55.746,45],"mouth":[-43.661,-30.237],"tip":[-33.915,-68.051],"front":[-7.797,40.712],"tail":[5.847,-30.237],"core":[-13.098,-3.152],"back":[44.597,45]},
  {"name":"rear","src":"std3","rect":[631,568,288,311],"pivot":[154,190.40366972477068],"size":0.3892857142857143,"edge":[-58.393,-72.564,50.218,45],"mouth":[-36.593,-35.582],"tip":[-28.029,-71.786],"front":[-32.7,-3.271],"tail":[4.671,-41.811],"core":[-10.978,-6.573],"back":[40.174,45]},
  {"name":"buckle","src":"std3","rect":[923,568,338,216],"pivot":[178,99.3458646616541],"size":0.403030303030303,"edge":[-70.127,-38.427,62.47,45],"mouth":[-31.033,35.73],"tip":[-50.782,-20.291],"front":[-19.748,40.567],"tail":[4.03,-23.112],"core":[-9.31,39.067],"back":[49.976,45]}
],rad:[
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  {"name":"ready","src":"rad2","rect":[4,4,345,269],"pivot":[188,154.89928057553956],"size":0.4124629080118694,"edge":[-75.893,-62.24,62.694,45],"mouth":[-44.546,9.116],"tip":[-50.32,-61.415],"front":[-5.774,41.288],"tail":[3.3,-26.769],"core":[-13.364,22.034],"back":[50.155,45]},
  {"name":"inhale","src":"rad2","rect":[353,4,329,290],"pivot":[181,176.39097744360902],"size":0.4143302180685358,"edge":[-73.336,-71.427,59.249,45],"mouth":[-46.819,-13.421],"tip":[-41.019,-70.598],"front":[-9.53,40.442],"tail":[2.9,-29.165],"core":[-14.046,7.611],"back":[47.399,45]},
  {"name":"alert","src":"rad2","rect":[686,4,328,266],"pivot":[177,152.7293233082707],"size":0.415625,"edge":[-71.903,-61.816,60.681,45],"mouth":[-42.809,5.931],"tip":[-39.484,-61.4],"front":[-39.9,31.7],"tail":[0.416,-27.734],"core":[-12.843,19.996],"back":[48.545,45]},
  {"name":"crouch","src":"rad2","rect":[1018,4,355,195],"pivot":[185,80.03521126760563],"size":0.4092219020172911,"edge":[-74.069,-31.115,67.522,45],"mouth":[-36.012,35.997],"tip":[-42.559,-31.115],"front":[-6.548,40.908],"tail":[6.548,-12.291],"core":[-10.803,39.238],"back":[54.017,45]},
  {"name":"leap","src":"rad2","rect":[4,298,364,226],"pivot":[187,119.60759493670889],"size":0.4438202247191011,"edge":[-81.219,-51.309,76.337,45],"mouth":[-49.708,13.933],"tip":[-51.483,-50.865],"front":[-45.713,38.787],"tail":[0.888,-18.466],"core":[-14.912,25.117],"back":[61.07,45]},
  {"name":"uppercut","src":"rad2","rect":[372,298,319,322],"pivot":[172,202.28688524590166],"size":0.39228295819935693,"edge":[-65.904,-77.785,55.704,45],"mouth":[-40.797,-23.257],"tip":[-36.09,-77.785],"front":[-11.376,39.9],"tail":[-0.392,-31.495],"core":[-12.239,1.315],"back":[44.563,45]},
  {"name":"brace","src":"rad2","rect":[695,298,369,238],"pivot":[203,121.73287671232879],"size":0.40443213296398894,"edge":[-80.482,-47.615,65.114,45],"mouth":[-35.59,23.565],"tip":[-55.812,-47.211],"front":[2.022,40.551],"tail":[3.64,-29.82],"core":[-10.677,31.282],"back":[52.091,45]},
  {"name":"cast","src":"rad2","rect":[1068,298,334,318],"pivot":[174,195.64],"size":0.3834355828220859,"edge":[-65.184,-73.482,59.433,45],"mouth":[-36.426,-22.485],"tip":[-32.592,-73.098],"front":[-5.752,41.166],"tail":[3.067,-30.153],"core":[-10.928,1.81],"back":[47.546,45]},
  {"name":"recoil","src":"rad2","rect":[4,624,337,269],"pivot":[178,147.42519685039372],"size":0.3860182370820669,"edge":[-67.167,-55.365,59.447,45],"mouth":[-27.793,6.398],"tip":[-37.83,-54.979],"front":[-18.143,24.155],"tail":[5.018,-32.204],"core":[-8.338,20.295],"back":[47.557,45]},
  {"name":"touchdown","src":"rad2","rect":[345,624,357,256],"pivot":[187,139.61702127659578],"size":0.4040114613180516,"edge":[-73.934,-54.791,66.662,45],"mouth":[-33.937,19.547],"tip":[-42.825,-43.479],"front":[-13.332,37.728],"tail":[7.272,-36.206],"core":[-10.181,28.71],"back":[53.33,45]},
  {"name":"triumph","src":"rad2","rect":[706,624,305,336],"pivot":[164,224.92857142857144],"size":0.42424242424242425,"edge":[-67.879,-93.727,57.697,45],"mouth":[-23.333,-46.636],"tip":[-40.303,-92.455],"front":[-46.242,-33.061],"tail":[9.758,-57.242],"core":[-7,-13.647],"back":[46.158,45]},
  {"name":"fallen","src":"rad2","rect":[1015,624,388,157],"pivot":[206,42.38461538461536],"size":0.4105263157894737,"edge":[-82.926,-15.758,72.663,45],"mouth":[-37.768,41.305],"tip":[-59.116,-10.832],"front":[11.495,41.305],"tail":[2.874,-3.853],"core":[-11.331,42.635],"back":[58.131,45]},
  {"name":"step","src":"rad3","rect":[4,4,333,246],"pivot":[188,134.24817518248176],"size":0.42153846153846153,"edge":[-77.563,-54.905,59.015,45],"mouth":[-35.831,9.591],"tip":[-46.791,-54.483],"front":[-50.585,36.148],"tail":[6.323,-24.554],"core":[-10.749,22.338],"back":[47.212,45]},
  {"name":"dig","src":"rad3","rect":[341,4,351,202],"pivot":[192,90.55172413793105],"size":0.4227405247813411,"edge":[-79.475,-36.589,65.102,45],"mouth":[-30.86,24.286],"tip":[-54.534,-33.207],"front":[-30.437,39.504],"tail":[1.691,-23.907],"core":[-9.258,31.743],"back":[52.082,45]},
  {"name":"thrust","src":"rad3","rect":[696,4,373,179],"pivot":[211,73.23312883435582],"size":0.4465753424657534,"edge":[-92.441,-30.918,70.112,45],"mouth":[-39.299,18.205],"tip":[-90.655,7.934],"front":[-26.795,41.427],"tail":[-2.233,-15.734],"core":[-11.79,27.852],"back":[56.09,45]},
  {"name":"bound","src":"rad3","rect":[1073,4,330,241],"pivot":[181,131],"size":0.42857142857142855,"edge":[-75.857,-54.429,61.714,45],"mouth":[-37.286,5.143],"tip":[-44.571,-53.571],"front":[-0.857,39],"tail":[1.714,-25.714],"core":[-11.186,19.491],"back":[49.371,45]},
  {"name":"jab","src":"rad3","rect":[4,254,347,211],"pivot":[189,97.80851063829789],"size":0.415929203539823,"edge":[-76.947,-39.018,63.637,45],"mouth":[-38.265,6.735],"tip":[-50.327,-38.602],"front":[-53.239,25.451],"tail":[-0.832,-23.212],"core":[-11.48,20.51],"back":[50.91,45]},
  {"name":"sweep","src":"rad3","rect":[355,254,342,250],"pivot":[191,133.66666666666663],"size":0.4041916167664671,"edge":[-75.584,-52.41,59.012,45],"mouth":[-45.269,-5.928],"tip":[-44.057,-51.198],"front":[-52.141,39.746],"tail":[-6.063,-23.713],"core":[-13.581,12.406],"back":[47.21,45]},
  {"name":"jump","src":"rad3","rect":[701,254,314,297],"pivot":[168,182.71428571428567],"size":0.4117647058823529,"edge":[-67.529,-73.588,58.059,45],"mouth":[-28.412,-25.824],"tip":[-41.176,-73.176],"front":[-5.353,3.412],"tail":[1.647,-47.647],"core":[-8.524,-0.327],"back":[46.447,45]},
  {"name":"land","src":"rad3","rect":[1019,254,345,209],"pivot":[182,97.20422535211264],"size":0.42136498516320475,"edge":[-75.003,-39.273,66.576,45],"mouth":[-29.074,24.774],"tip":[-45.086,-34.638],"front":[0.421,39.944],"tail":[10.534,-24.104],"core":[-8.722,32.056],"back":[53.261,45]},
  {"name":"proud","src":"rad3","rect":[4,555,337,278],"pivot":[186,163.33333333333337],"size":0.41033434650455924,"edge":[-74.681,-65.38,59.909,45],"mouth":[-39.802,-16.96],"tip":[-43.085,-63.739],"front":[-8.617,41.307],"tail":[0.821,-25.988],"core":[-11.941,5.345],"back":[47.927,45]},
  {"name":"call","src":"rad3","rect":[345,555,331,287],"pivot":[171,171.88636363636363],"size":0.4086687306501548,"edge":[-68.248,-68.61,63.344,45],"mouth":[-35.146,-25.291],"tip":[-39.232,-67.793],"front":[-3.678,41.322],"tail":[-3.269,-29.786],"core":[-10.544,0.014],"back":[50.675,45]},
  {"name":"rear","src":"rad3","rect":[680,555,296,313],"pivot":[161,202.6341463414634],"size":0.4270833333333333,"edge":[-67.052,-84.833,55.521,45],"mouth":[-32.031,-37],"tip":[-36.302,-83.552],"front":[-52.531,-1.979],"tail":[-0.427,-52.802],"core":[-9.609,-7.48],"back":[44.417,45]},
  {"name":"buckle","src":"rad3","rect":[980,555,350,208],"pivot":[178,96.86206896551721],"size":0.4239766081871345,"edge":[-73.772,-39.371,70.804,45],"mouth":[-27.135,25.073],"tip":[-52.149,-33.012],"front":[-4.24,41.184],"tail":[1.696,-23.26],"core":[-8.14,32.247],"back":[56.643,45]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=248,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Thorn Charge","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Bramble Burst","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Root Rampart","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Nature's Guard","ms":2120,"pre":320,"impact":660,"aliases":["Nature’s Guard"],"self":true,"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Rooted Stampede","ms":2040,"pre":320,"impact":660,"aliases":["Titan Crash"]},
  {"i":15,"name":"Faultline Charge","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Horn Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Every tuple is lift-off, touchdown, horizontal destination, arc height.
// Keys are complete drawings. Hoof strikes and horn contact use the same
// clock in both forms even when the lead-in and recovery poses differ.
move(1,1245,[19,48,21,97,22,153,34,216,23,291,33,460,38,569,31,667,34,733,28,828,38,929,31,1034,21,1162,19],
 [146,340,180,8],[611,830,X,12]);
move(2,1220,[19,27,21,93,20,161,26,394,20,495,22,558,25,726,31,850,21,1020,19]);
move(3,880,[19,61,21,132,22,192,31,241,35,304,33,392,35,465,31,510,25,646,21,767,19],
 [158,314,201,3],[430,610,X,5]);
move(4,1250,[19,58,22,111,34,151,37,251,28,340,38,498,25,636,31,708,34,770,28,854,38,944,31,1087,19],
 [112,340,161,35],[654,855,X,15]);
move(5,1260,[19,56,21,103,32,154,22,207,23,293,33,384,24,513,38,618,25,685,34,807,28,895,38,981,31,1103,19],
 [160,342,177,12],[649,895,X,16]);
move(6,990,[19,71,21,149,31,215,32,377,25,538,31,687,21,795,19]);
move(7,1260,[19,32,31,103,22,171,20,232,26,419,20,627,21,770,31,987,19]);
move(8,1460,[19,64,21,114,22,179,34,255,36,397,24,512,31,598,25,756,34,895,28,974,38,1062,21,1210,19],
 [135,356,173,11],[701,972,X,18]);
move(9,1040,[19,45,31,98,22,150,34,198,23,298,33,387,38,470,34,570,28,655,25,738,31,853,19],
 [137,340,183,16],[430,655,X,11]);
move(10,1450,[19,64,32,132,22,191,23,286,33,420,38,489,34,561,28,618,32,746,25,1174,31,1289,21,1382,19],
 [152,340,179,9],[443,617,X,12]);
move(11,1290,[19,32,20,95,26,171,20,204,26,282,20,313,26,449,22,603,25,730,31,891,21,1094,19]);
move(12,1610,[19,61,21,137,20,219,39,435,21,557,22,614,32,746,25,1270,31,1401,21,1519,19]);
move(13,1425,[19,28,21,87,31,142,32,263,22,320,38,474,25,630,31,796,21,970,20,1135,19]);
// Three short hoof beats before a level drive, followed by a heavy stop.
move(14,1580,[19,19,22,75,31,113,34,152,23,187,32,211,34,245,23,273,34,307,33,484,38,643,25,802,31,897,34,987,23,1056,28,1151,38,1296,31,1443,19],
 [56,105,243,2],[105,191,228,4],[191,268,204,6],[268,340,178,5],[851,1147,X,17]);
move(21,1360,[19,71,21,152,31,224,32,316,20,478,39,614,40,819,39,967,20,1110,21,1254,19]);
// Faultline Charge. Two drawn-out steps gather speed, then a short
// gallop. The horn stays in contact during the first fracture.
move(15,3840,[19,110,21,205,31,266,32,427,22,583,21,688,32,827,31,932,32,1025,34,1113,23,1203,28,1250,38,1320,34,1413,23,1474,28,1530,32,1596,34,1652,23,1740,28,1790,38,1850,34,1898,23,1994,33,2216,24,2398,38,2505,25,2611,31,2696,34,2780,23,2862,28,2930,38,3071,25,3195,31,3346,20,3508,39,3656,21,3767,19],
 [118,401,262,2],[799,940,259,2],[940,1250,247,6],[1250,1530,231,8],[1530,1790,207,10],[1790,2050,178,12],[2580,2930,X,20]);
move(16,1420,[19,72,21,136,31,207,32,300,25,1038,31,1176,21,1320,19]);
move(22,1120,[25,50,22,171,25,552,31,713,21,917,19]);
move(17,1040,[27,172,28,257,38,351,22,433,31,534,25,663,21,839,19],[0,257,270,10],[388,537,X,3]);
move(18,1450,[19,115,21,207,20,320,39,834,20,986,21,1183,19]);
move(19,2760,[19,92,21,193,31,304,22,394,37,564,41,801,29,1474,41,1624,28,1750,38,1852,31,1982,20,2140,39,2530,20]);
move(20,2800,[27,170,28,258,38,346,25,475,22,600,42,830,30],[0,258,259,5],[291,441,X,3]);
function idle(t,rad){
 return poseAt(rad?[19,501,20,1082,19,1603,21,1872,19]:[19,362,20,799,19,1313,21,1550,19],mod(t,rad?2240:2020));
}
function poseAtTime(i,t,rad){
 const clip=takes[i],sheet=rad?atlas.rad:atlas.std;
 let k=19,x=X,y=Y;
 const idleTime=t<0?t:i===0?t:t-(clip?.span||0);
 const waiting=!clip||t<0||t>=clip.span&&i!==19&&i!==20;
 if(i===22&&t<0)k=25;
 else if(waiting)k=idle(idleTime,rad);
 else{
   k=poseAt(clip.poses,t);
   for(const [start,end,to,h] of clip.arcs){
     if(t<=start)break;
     if(t>=end){x=to;continue}
     const f=C((t-start)/(end-start));
     x=mix(x,to,.62*f+.38*step(f));y-=h*4*f*(1-f);break
   }
   if(i===22)x+=5*pulse(t,0,65,92,284);
   if(rad){
    if(x<X)x+=10*R(X-x,0,61);
    if(i===1&&t>191&&t<216)k=23;
    if(i===5&&t>=416&&t<513)k=36;
    if(i===8&&t>=451&&t<512)k=36;
    if(i===14&&t>=520&&t<643)k=32;
    if(i===15&&t>=1020&&t<1113)k=34;
    if(i===15&&t>=2306&&t<2398)k=36;
    if(i===19&&t>746&&t<1535)k=29;
    if(i===20&&t>=565&&t<600)k=42;
   }
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1],cx:x+p.core[0],cy:y+p.core[1]};
}
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const lift=Y-y;
 if(lift>.2&&!clean){
  g.save();g.translate(x,151);g.scale(1,.175);
  const size=39-lift*.30;
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#0309139e');sh.addColorStop(1,'#03091300');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 g.drawImage(images[p.src],a,b,w,h,...box);
}


// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fff6ce','#d5ff76','#a5d63b','#497831','#27381e'],
 ['#ffffff','#fff3fa','#ffbfd9','#f4356b','#942145','#301832']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffd397':'#e0ff97',mist=rad?'#ffe487':'#bdf989';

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
 function line(x1,y1,x2,y2,w,c){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function cross(X,Y,r,a){
  local(X,Y,a,()=>{
   glow(0,0,2.3,'#47ffb4',.75);
   path('M-.32 -1H.32V-.32H1V.32H.32V1H-.32V.32H-1V-.32H-.32Z','#afffbb',white,.105)
  },r)
 }
 const rock=rad?['#201627','#42364e','#776786','#c8afdc','#faf3ff']:['#3e211d','#8b4530','#c96431','#ffac52','#fff1af'];
 function leaf(X,Y,r,theta,a=1,dry=false,j=0){
  local(X,Y,a,()=>{
   if(rad){
    const base=dry?'#682038':j%2?'#be1647':'#ea1747';
    const pale=dry?'#cb6974':'#ff91b5';
    path('M0 0Q.31 -.54 .77 -.47Q1.19 -.4 .99 -.12Q1.13 .36 .68 .33Q.32 .27 0 0Z',base,pale,.047);
    path('M0 0Q.68 .14 .94 -.2Q.87 .25 .52 .27Z',dry?'#461c30':'#780c36');
    path('M.27 -.2Q.82 -.61 .92 -.28Q.64 -.4 .27 -.2Z',pale)
   }else{
    const rim=dry?'#f9b75f':'#e2ff85';
    path('M0 0Q.13 -.3 .42 -.28L.37 -.36L.75 -.18L.7 -.23L1 -.1Q.85 .14 .56 .2L.65 .23Q.31 .36 0 0Z',dry?'#a1622d':j%2?'#5d9e15':'#95c72c',dry?'#603915':'#203b1b',.067);
    path('M0 0Q.46 -.23 .99 -.06Q.48 -.1 0 0Z',rim);
    path('M0 0L.68 -.08M.31 -.04L.55 .12M.22 -.04L.38 -.22',null,rim,.044)
   }
  },r,theta)
 }
 function flower(X,Y,r,a=1,theta=0){
  local(X,Y,a,()=>{
   glow(0,0,1.87,light,.51);
   if(rad){
    ball(0,0,.82,'#741337');
    for(let j=0;j<9;j++){
     g.rotate(2.45);
     path('M-.55 .28Q-1.29 -.42 -.73 -.84Q-.56 -1.13 .21 -.93Q.89 -.96 .64 -.34Q.15 -.76 -.55 .28Z',j%2?'#b41443':'#eb1c53','#ff96ab',.052);
     g.scale(.898,.898)
    }
    path('M-.7 0Q-.14 -.76 .45 -.5Q.83 .26 -.1 .31Q-.4 -.03 .17 -.09',null,'#ffedf2',.15)
   }else{
    for(let j=0;j<6;j++){
     path('M0 0Q-.64 -.6 0 -1.18Q.62 -.61 0 0Z','#ffdf81','#ba6627',.074);
     path('M0 0L-.04 -1L.22 -.47Z',hot);g.rotate(TAU/6)
    }
    ball(0,0,.34,'#9a4418');ball(-.04,-.06,.21,'#ffae26')
   }
  },r,theta)
 }
 function foliage(){
  if(!under||![19,20,21,22,25,26,31,32,39,40,42,30].includes(s.k))return;
  const a=i===20?1-R(t,535,1150):1;
  for(let d of [-1,1]){
   const lean=.14*sin(t*.004+d),q=d>0?1:.77;
   local(bx+6*d,by+5,a,()=>{
    const v=rad?'#c6afca':'#44611e';
    path('M0 1Q-4 -17 6 -29L4 -22L8 -23L3 -18Q-1 -7 3 2Z',rad?'#251c33':'#598117',v,.6);
    if(rad){flower(4,-22,5.6,.94,lean);path('M0 -8 L-7 -18L1 -13Z','#2c1e31',v,.54)}
    else{leaf(2,-17,12,-.56+lean);leaf(0,-11,10,-2.54-lean);leaf(4,-24,8,-.95+lean)}
   },q*(.95+.045*sin(t*.004+d)),d*.56+lean)
  }
 }
 // Pairs of curling stems. Sample at fixed points along a cubic so that
 // side leaves and thorns always belong to the same growth node.
 function briar(X,Y,sign,H,W,a,reach=1,curl=0,bloom=0,scale=1){
  if(a<.01||reach<=.003)return;
  local(X,Y,a,()=>{
   function pt(u){
    return [sign*W*(.56*sin(1.8*PI*u)+.71*u+curl*u*u*u),-H*u+H*.19*Math.pow(u,6)]
   }
   for(const [c,w,k] of [[rock[0],11,0],[rock[1],8.6,0],[rock[2],4.1,-.94],[rad?rock[4]:light,1.35,-2.1]]){
    const steps=18;
    for(let m=0;m<steps&&m<reach*steps;m++){
     const v=m/steps,h=Math.min(reach,v+1/steps),[l,b]=pt(v),[xx,yy]=pt(h),r=scale*(1-v*.9);
     line(l+k*r,b,xx+k*r,yy,w*r,c)
    }
   }
   for(let j=1;j<11;j++){
    const v=.09*j,h=C((reach-v)*13);
    if(h<.01)continue;
    const [xx,yy]=pt(v),d=j%2?1:-1;
    if(j%3!==1)leaf(xx,yy,(14-5*v)*h*scale,d===1?-.6:-2.7,1,false,j);
    else local(xx,yy,1,()=>{
     g.scale(d,1);path('M-2 3Q5 2 12 -9Q6 -6 -1 -5Z',light,dark,.85);
     path('M2 1L10 -7L2 -4Z',hot)
    },h*scale)
   }
   if(bloom&&reach>.8){
    for(const v of [.38,.73,.97]){const [xx,yy]=pt(v);flower(xx,yy,6.1*scale*bloom,1,v*2)}
   }
  },1,0);
 }
 function scatter(X,Y,at,intensity=1,count=11,dry=false,soil=false){
  for(let j=0;j<count;j++){
   if((j%3===0)!==under)continue;
   const v=prng(10+j),q=prng(j+115),u=(t-at-prng(j+97)*68)/((dry?1010:505)+v*(dry?475:215));
   if(u<=0||u>=1)continue;
   const side=j%2?-1:1;
   const px=X+side*((7+(q*57))*u*intensity+sin(8*u+j)*(dry?12:4));
   const py=Y+(151-Y)*u-4*u*(1-u)*(8+v*34)*intensity;
   const a=pulse(u,0,.08,.64,1);
   if(soil&&j%2===0||soil&&j%5<3){
    local(px,py,a,()=>{path('M-5 1L-2 -4L4 -2L5 3L-1 4Z','#946242','#392727',1.2);path('M-5 1L-2 -4L4 -2L0 0Z','#efb569')},.45+q*.56,side*u*7)
   }else leaf(px,py,(6+v*6)*(.68+.32*intensity),j*1.43+side*u*(dry?4:7),a,dry,j)
  }
 }
 function canopy(X,Y,at,out,size=1){
  if(under||t<at||t>out+370)return;
  for(let n=0;n<7;n++){
   const q=n/6,phase=at+abs(n-3)*46;
   const a=pulse(t,phase,phase+145,out+28*n,out+190+28*n);
   const px=X+size*(q-.5)*61,py=Y+(q-.5)**2*55-7+sin(t/173+n)*1.7;
   flower(px,py,(5+n%3)*size*a,a,t*.001+n);
   star(px+4,py-8,4.7*a,a*(.5+.48*cos(1.7*n+t*.011)),hot,.08*n)
  }
 }
 function heal(at,duration=700,reach=1){
  const a=pulse(t,at-110,at+58,at+duration*.72,at+duration);
  if(!a)return;
  if(under){
   glow(x,100,96,'#63f588',a*.72);
   for(let j=0;j<2;j++){
    const u=C((t-at+80-j*90)/duration);
    ring(x,151-70*u,67*reach,12,col('#afffa1',sin(u*PI)*.85),1.8)
   }
  }else{
   for(let j=0;j<6;j++){
    const u=C((t-at+55-46*j)/(duration*.68));
    const dx=(j%2?-1:1)*(36+(j%3)*13);
    cross(x+reach*dx+6*sin(u*6+j),141-91*u,4+3*prng(j+42),sin(PI*u)*a);
   }
  }
 }
 function team(){
  const a=pulse(t,160,340,900,1270);
  if(under&&a>0){
   glow(x,105,128,'#68ef86',.47*a);
   for(let j=0;j<3;j++){
    const q=C((t-200-j*220)/630),v=1-(1-q)**2;
    ring(x,147,24+106*v,7+13*v,col('#96ffa9',sin(q*PI)*.95),2.3);
    ring(x,147,20+104*v,5+13*v,col(hot,sin(q*PI)),.8)
   }
  }
  for(let n=0;n<3;n++){
   const at=340+n*220,dx=[0,-93,93][n],px=X+dx,py=n?105:46;
   const u=pulse(t,at-125,at+40,at+327,at+564);
   if(!u)continue;
   if(under){
    if(n){
     briar(px,152,n===1?-1:1,71,19,u,R(t,at-155,at+50),-.17,u,.8);
     ring(px,151,25,6,col(light,u),1.4)
    }
   }else{
    const v=R(t,at-85,at+317);
    flower(px,py+4,14*u,u,v*.54);
    cross(px,py-5-26*v,9*u,u);
    for(let j=0;j<4;j++)star(px+(j%2?1:-1)*(14+j*2),py+sin(j*2+v*3)*24,5*u,u,hot,.6)
   }
  }
 }
 // A curved guard with a spine, interlocking plates and a thorn border.
 function wall(at,out,kind){
  const block=i===22;
  const a=pulse(t,at-64,at+90,out,out+209),u=R(t,at-47,at+141);
  if(a<=0)return;
  const X0=x-(rad?80:76)+(block?8*pulse(t,0,65,104,260):0);
  const big=kind==='roots',lush=kind==='nature';
  if(under){
   const r=R(t,at+15,at+215);
   ring(x,151,u*77,u*14,col(fire,a),2);
   ring(x,150,u*81,u*16,col(hot,.78*a),1);
   glow(X0,105,72,fire,a*.48);
   if(big||lush)for(let d of [-1,1]){
    const side=X0+(d<0?0:24);
    briar(side,150,d,lush?123:112,26,a,u,-.13,lush?r:r*.69,1.03);
    briar(x+d*54,152,d,70,22,a,r,-.66,r*.87,.91)
   }
   if(big) for(let q=0;q<4;q++){
    const v=R(t,at+q*42,at+q*42+211);
    local(X0-15+q*19,153,a,()=>crystal((73+sin(q)*20)*v,12,1),1,-.3+q*.18)
   }
   return
  }
  local(X0,106,a,()=>{
   g.scale(big?1.06:.87,u);
   const panel=g.createLinearGradient(-23,-11,15,9);
   panel.addColorStop(0,col(rock[0],.94));panel.addColorStop(.48,col(rock[2],.96));panel.addColorStop(1,col(rock[1],.73));
   path('M10 -52Q-4 -27 -27 -29L-20 -18L-27 -16Q-22 23 7 47Q24 16 19 -28L12 -27Z',panel,hot,1.65);
   path('M7 -40Q1 -25 -18 -23L-11 -15L-19 -13Q-14 21 6 39Q17 14 13 -22L7 -20Z',col(dark,.5),light,1.45);
   path('M6 34Q-10 8 6 -36Q-3 5 6 34Z',light);
   for(let side of [1,-1]){
    for(let j=0;j<3;j++)leaf(2-3*sin(j),16-12*j,11-j,side===1?-.79:-2.39,.89,false,j)
   }
   if(lush||big)flower(0,-7,10.1,.98,t*.001);
   star(-17,-23,5.7,.83,white,.1);
   star(9,-47,8,.9,hot,t*.002)
  },u);
  if(big||lush){
   briar(X0-8,153,-1,big?112:83,20,a,u,-.64,R(t,at+83,at+312),.87);
   for(let j=-3;j<=3;j++){
    const px=x-5+j*20;
    leaf(px,156,(rad?9:13)*u,j<0?-2.3:-.8,a,false,j)
   }
  }
 }
 // Projectiles start at the horn or forefoot at the time of release.
 function send(at,end,bend,power=1,mode='pod',offset=0){
  if(under||t<at-130||t>end)return;
  const q=poseAtTime(i,at,rad),tap=mode==='tap';
  const ax=tap?q.fx:q.tx,ay=tap?q.fy:q.ty;
  const u=C((t-at)/(end-at));
  if(t<at){glow(tap?fx:tx,tap?fy:ty,16*power,light,.82*R(t,at-120,at));return}
  const point=v=>[mix(ax,TX,v),mix(ay,TY+offset,v)-4*bend*v*(1-v)];
  const [px,py]=point(u);
  for(let j=1;j<=13;j++){
   const v=u-j*.035,f=1-j/14;if(v<0)break;
   const [xx,yy]=point(v),[zx,zy]=point(v+.037);
   line(xx,yy,zx,zy,8*f*power,col(fire,.74*f));
   line(xx,yy,zx,zy,2*f*power,col(hot,.98*f));
   if(mode==='wave'&&j%4===0)ring(xx,yy,9*f,27*f,col(light,f),1.91);
   if(j%5===0)leaf(xx,yy+7*sin(u*9+j),12*power,u*7+j,f)
  }
  local(px,py,1,()=>{
   glow(0,0,25,fire,.91);
   if(mode==='wave'){ring(0,0,10,24,hot,1.74);ring(5,0,13,29,fire,2.16)}
   else if(tap){
    star(0,0,12,1,light,u*3);
    path('M-14 0 L-4 -5L7 -2L5 3L-5 6Z',rock[2],hot,1.29)
   }else if(mode==='dart'){
    path('M-15 -12L11 -4L6 3L-7 4Z',rock[2],hot,1.6);
    path('M-15 -12L10 -4L-6 -2Z',light);
    star(-13,-10,6,1,white)
   }else{
    g.rotate(u*4);
    for(let j=0;j<8;j++){g.rotate(PI/4);path('M-4 -3Q-6 -8 -3 -16Q-1 -10 4 -5Z',rock[2],hot,1.04)}
    flower(0,0,9,1,u*1.44)
   }
  },power)
 }
 // Faceted stone with an illuminated side, a cleaved front and fine veins.
 function crystal(h,w,side){
  if(h<1)return;
  g.save();g.scale(side*w/10,h/60);
  path('M-12 0L-10 -35L-3 -48L8 -60L13 -23L11 -6L5 1Z',rock[1],rock[0],2.5);
  path('M-10 -2L-9 -34L7 -58L1 -19L-3 -2Z',rock[2]);
  path('M-10 -34L-3 -48L8 -60L2 -44Z',rock[3]);
  path('M7 -56L12 -20L5 -6L1 -19Z',rock[0]);
  path('M-9 -7L-2 -29L2 -27L7 -56L3 -23L-1 -25Z',light);
  path('M-9 -34L-3 -48L8 -60',null,rock[4],1.25);
  path('M8 -59L1 -19L-4 -4',null,rock[3],.85);
  g.restore()
 }
 function crack(X,Y,at,reach,dur=720){
  if(!under)return;
  const a=pulse(t,at-45,at+48,at+.49*dur,at+dur),u=R(t,at-43,at+196);
  if(a<=0)return;
  local(X,Y,a,()=>{
   for(let j=0;j<9;j++){
    const ang=TAU*j/9+.18;
    const len=reach*(.57+.52*prng(j+45))*u;
    let ox=0,oy=0;
    for(let q=1;q<=6;q++){
     const xx=len*q/6*cos(ang)+(prng(j*6+q)*12-6)*u;
     const yy=len*.32*q/6*sin(ang)+(prng(j*9+q+107)*9-4.5)*u;
     const w=4.1-.49*q;
     line(ox,oy,xx,yy,w+1.6,rock[0]);line(ox,oy,xx,yy,w,rad?fire:rock[3]);
     line(ox,oy,xx,yy,w*.45,hot);
     if(q===3)line(xx,yy,xx+9*u*cos(ang+1),yy+7*u*sin(ang+1),.95,light);
     ox=xx;oy=yy
    }
   }
  })
 }
 function eruption(X,at,n,peak,step,dur=590,roots=false){
  if(!under)return;
  for(let j=0;j<n;j++){
   const q=j-(n-1)/2,beat=at+step*(n-1-j),a=pulse(t,beat-53,beat+55,beat+.51*dur,beat+dur);
   const u=(.65+.35*prng(j+1))*R(t,beat-53,beat+75)*(1-.85*R(t,beat+dur*.71,beat+dur));
   if(!a||!u)continue;
   const xx=X+q*20,yy=150+sin(j*2.5)*4,h=peak*u;
   local(xx,yy,a,()=>crystal(h,12,j%2?-1:1),1,.148*q-.18);
   if(roots)briar(xx,yy,j%2?1:-1,h*1.27,21,a,u,.04,.5*R(t,beat+90,beat+211),.74);
   glow(xx,yy-4,25,fire,.45*a)
  }
 }
 function dust(px,at,size=1){
  if(t<at||t>at+500)return;
  const u=(t-at)/500;
  if(!under){
   for(let j=0;j<10;j++){
    const q=prng(j+11),side=j%2?1:-1;
    const dx=(7+q*33)*(1-(1-u)**3)*size;
    const dy=(3+14*prng(j+8))*sin(u*2.3)*size;
    local(px+side*dx,151-dy,.48*(1-u),()=>{
     g.scale(1,.62);ball(0,0,6+u*5,rock[2]);ball(3,-2,5,rock[3])
    },size*(.55+q)*(.25+.75*R(u,0,.33)))
   }
  }
  scatter(px,149,at,.79*size,9,false,true)
 }
 function spiral(at,stop,thick=1){
  const a=pulse(t,at,at+175,stop,stop+158);
  if(!a)return;
  const th=Math.atan2(ty-my,tx-mx),d=Math.hypot(tx-mx,ty-my);
  local(mx,my,a,()=>{
   for(let j=0;j<2;j++){
    const pts=[];
    for(let m=0;m<43;m++){
     let f=m/42,v=f*11-t*.018+j*PI;
     const z=(1.13-f)*16*thick;
     pts.push([d*f,z*sin(v),cos(v)]);
     if(m===0||under!==(cos(v)<0))continue;
     const [px,py]=pts[m-1],[xx,yy]=pts[m];
     line(px,py,xx,yy,2.95*thick,col(j?light:fire,.67));
     line(px,py,xx,yy,.96*thick,hot);
     if(m%13===0)leaf(xx,yy,9*thick,v*.16,a,false,j)
    }
   }
  },1,th);
  if(!under){glow(tx,ty,15,fire,a*.65);star(tx,ty,8*thick,a,white,t*.006)}
 }
 function shatter(){
  if(under)return;
  const a=pulse(t,2126,2265,2590,2860),u=R(t,2350,2724);
  if(!a)return;
  // Split buckler and descending chevrons mark a one-stage Defence drop.
  local(71,77,a,()=>{
   for(let d of [-1,1]){
    g.save();g.scale(d,1);g.translate(11*u,10*u);g.rotate(.57*u);
    path('M0 -21L16 -15L15 -2Q14 11 0 20L3 7L-2 2L3 -4L-2 -11Z',col('#201d37',.94),'#ff936f',1.65);
    path('M6 -13L11 -10L10 -3L6 6',null,'#ffe0c3',1.2);g.restore()
   }
   star(1,-3,(1-u)*16,R(t,2260,2350),hot,.25);
   for(let j=0;j<2;j++){
    local(0,21+j*9+17*u,R(t,2260+j*38,2370+j*38),()=>{
     path('M-12 -4L0 3L12 -4L12 2L0 10L-12 2Z','#f95a41','#ffe6a4',.93)
    })
   }
  })
 }
 function faultline(){
  const dim=pulse(t,435,953,2220,2770);
  if(under&&dim){
   g.fillStyle=col('#060d1d',.42*dim);g.fillRect(-70,-65,510,330);
   glow(166,147,145,rad?'#eb135a':'#e68d24',.32*dim);
   const u=R(t,640,1940);
   for(let j=0;j<11;j++){
    const m=j/11;
    if(m>u)break;
    const xx=274-170*m,yy=147+5*sin(j*4.53);
    line(xx,yy,xx-16,147+5*sin((j+1)*4.53),5.3,rock[0]);
    line(xx,yy,xx-16,147+5*sin((j+1)*4.53),2.2,rad?fire:rock[3]);
    line(xx,yy,xx-16,147+5*sin((j+1)*4.53),.88,hot)
   }
   for(let j=0;j<12;j++){
    const u=mod(t/530+prng(j+1),1),dx=prng(j*55+41)*88;
    spark(x+dx,y-42+j*7,0,u*54,.91,j%2?light:rock[3],dim*sin(u*PI)*.49)
   }
  }
  hold(x+4,y-4,pulse(t,283,573,743,906),1.13);
  dust(218,300,.95);dust(224,676,.94);
  spiral(613,2066,1);
  for(let [j,beat] of [940,1250,1530,1790].entries()){
   const from=poseAtTime(i,beat,rad);
   dust(from.x-11,beat,.73+j*.12);
   if(under)blastRing(from.x-11,150,beat,.46+j*.12);
   const a=pulse(t,beat-24,beat+119,beat+293,beat+615);
   if(a>0&&under){
    const px=from.x+41-j*3;
    local(px,152,a,()=>crystal((24+12*j)*a,13,1),1,.45);
    briar(px+10,150,-1,50+11*j,17,a,a,.45,.7*a,.74)
   }
  }
  wind(1200,2040,1.32,370);
  crack(108,148,2050,101,1020);
  eruption(104,2050,6,83,23,615,true);
  scatter(102,110,2050,1.47,24);dust(126,2050,1.32);
  hit(98,110,2050,1.06);
  if(!under){
   blastRing(111,150,2050,1.55);
   slash(97,107,2050,.12,.89);
   for(let j=0;j<10;j++){
    const a=pulse(t,1946+j*12,2136+j*9,2262,2582),d=(j%2?1:-1);
    if(a<=0)continue;
    const u=R(t,2028+j*8,2550);
    const px=102+d*(23+prng(j)*47)*u,py=128-4*u*(1-u)*(45+29*prng(j+10));
    leaf(px,py,10.4,j+u*6*d,a,false,j)
   }
  }
  shatter();dust(X,2930,.87);
  if(!under)blastRing(X,151,2930,.74)
 }
 function flourish(){
  const v=pulse(t,458,898,1475,1850);
  if(under&&v){
   glow(x,105,118,fire,.65*v);
   for(let n=0;n<18;n++){
    const th=n*TAU/18+t*.00029;
    spark(X+cos(th)*111,89+sin(th)*81,th,42+12*sin(n*19+t*.006),n%3?1.3:3.8,n%3?light:fire,.64*v)
   }
   for(let d of [-1,1]){
    briar(X+48*d,151,d,113,37,v,v,-.1,R(t,749,1015),1.11);
    briar(X+75*d,151,d,93,31,v,v,.31,R(t,840,1104),.78)
   }
  }
  if(!under){
   for(let j=0;j<22;j++){
    const u=C((t-485-j*32)/1187),d=j%2?1:-1;
    const px=x+d*(85+33*prng(j))*u,py=148-4*u*(1-u)*(68+prng(j+29)*59);
    if(j%3===1)flower(px,py,7,sin(PI*u),u*5);
    else leaf(px,py,12,j+u*7,sin(PI*u),false,j)
   }
   blastRing(X,151,1750,1.16)
  }
  canopy(bx+4,by+4,810,1270,.88);canopy(bx,by+1,1940,2660,.94);
  dust(X-34,1750,.85)
 }
 function wilt(){
  scatter(X+16,86,85,.68,5);dust(X-25,830,.58);
  if(under)return;
  for(let j=0;j<10;j++){
   const v=(t-690-j*102)/(674+37*j),u=C(v);
   if(u<=0)continue;
   const sign=j%2?1:-1;
   const px=X+6+sign*((j%3)*18+24)*u+10*sin(u*8+j);
   const py=(j%3===2?78:94)+(j%3===2?78:62)*u*u-19*sin(PI*u);
   leaf(px,py,9+4*prng(j),j*.43+u*(rad?5:3.5),R(u,0,.14)*.94,u>.6,j)
  }
  const a=pulse(t,810,990,1770,2150);
  if(a>0){
   for(let j=0;j<4;j++){
    const u=R(t,894+j*82,1815);
    leaf(bx+13*j-25,by-2+u*18,11,-.5+u*2,a,true,j)
   }
  }
 }
 g.save();g.lineCap=g.lineJoin='round';foliage();
 switch(i){
  case 0:break;
  case 1:
   wind(144,340,.69);spiral(38,340,.76);
   hit(101,111,340,.83);scatter(104,115,340,.93,11);dust(156,352,.55);
   break;
  case 2:
   send(180,340,15,.94);hit(TX,TY,340,.85);scatter(TX,TY,340,1,15);
   if(under)for(let d of [-1,1]){
    const a=pulse(t,292,436,554,880);
    briar(103+33*d,150,d,91,21,a,R(t,283,532),-1.54,.85*R(t,456,636),.88)
   }break;
  case 3:
   if(!under)spark(113,110,PI,31,2,hot,pulse(t,277,340,381,503));
   hit(118,111,340,.56);break;
  case 4:
   wind(141,339,.9);
   hit(114,125,340,.91);dust(139,340,1.15);crack(129,148,340,83);
   if(!under)blastRing(126,151,340,1.16);break;
  case 5:
   wind(168,340,.75);split(340,true);hit(103,110,340,.76);
   if(!under)slash(107,110,366,-.69,.89,true);
   scatter(106,106,340,.88,8);break;
  case 6:
   send(225,340,-9,.69,'tap');dust(199,225,.47);hit(TX,TY,340,.62);
   if(!under)echo(TX,TY,340,345,.56);break;
  case 7:
   send(180,340,-9,1.03,'wave');
   if(!under)for(let j=0;j<3;j++)echo(TX,TY,340+86*j,480,1-j*.19);
   hit(TX,TY,340,.73);break;
  case 8:
   wind(142,318,.85);hit(103,92,340,.74);
   if(!under){
    slash(107,99,340,-.71,1.18,true);
    slash(97,103,387,-.42,.76);
   }
   scatter(113,101,340,1.02,12);break;
  case 9:
   wind(135,340,1.26,225);hit(105,111,340,.91);
   if(!under){
    const a=pulse(t,231,312,345,457);
    for(let n=-2;n<=2;n++)spark(104,108+n*6,PI,124-abs(n)*24,!n?2:.81,n%2===0?hot:light,.81*a);
    slash(108,106,340,.25,.96)
   }break;
  case 10:
   wind(142,341,.92);hit(106,111,340,.9);
   scatter(109,110,340,.94,11);wall(646,1153,'roots');
   if(!under)blastRing(X,150,635,.86);
   break;
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-16,12,-2][j];
    send(at-215,at,[14,-18,-2][j],.77,'dart',h);
    hit(TX,TY+h,at,.61+j*.066)
   }break;
  case 12:
   heal(234,505,.93);wall(627,1221,'nature');
   canopy(bx,by+1,640,1058,.76);break;
  case 13:
   eruption(151,340,6,83,38,423);hit(TX,115,340,.87);
   crack(133,146,340,82);dust(130,340,1);
   if(!under)echo(115,122,340,485,1);
   break;
  case 14:
   for(const at of [105,191,268])dust(poseAtTime(i,at,rad).x-15,at,.52);
   wind(89,340,.89,184);hit(99,110,340,.89);crack(119,149,340,102,768);
   eruption(120,440,6,78,32,548,true);
   if(!under)blastRing(118,150,340,1.32);
   scatter(103,106,340,1.2,19);dust(154,459,1);
   break;
  case 21:team();break;
  case 15:faultline();break;
  case 16:wall(204,997,'block');break;
  case 22:
   wall(-555,480,'block');hit(X-90,98,0,.76);scatter(X-80,93,0,.76,10);
   break;
  case 17:
   hit(X-42,107,0,1);scatter(X,78,0,.92,9);dust(X,255,.72);
   break;
  case 18:heal(324,826);break;
  case 19:flourish();break;
  case 20:wilt();break;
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
