// Cragclaw • Standard and Radiant battle animation
window.ScanbornRemakes.register('Cragclaw', function(images){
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
  {"name":"ready","src":"std2","rect":[4,4,335,325],"pivot":[180.04,175.9090909090909],"size":0.31230283911671924,"edge":[-54.978,-53.688,46.833,45],"mouth":[-38.688,-17.173],"tip":[-48.869,31.184],"front":[21.38,20.328],"tail":[0,-48.753],"core":[-11.606,5.209],"back":[37.466,45]},
  {"name":"inhale","src":"std2","rect":[343,4,333,321],"pivot":[169.24,177.91176470588235],"size":0.3258785942492013,"edge":[-53.848,-56.674,51.736,45],"mouth":[-26.396,-41.423],"tip":[-45.401,4.33],"front":[24.284,-1.77],"tail":[13.726,-53.624],"core":[-7.919,-10.311],"back":[41.389,45]},
  {"name":"alert","src":"std2","rect":[680,4,345,316],"pivot":[182.07999999999993,163.5531914893617],"size":0.3051948051948052,"edge":[-54.349,-48.695,48.196,45],"mouth":[-43.069,-3.721],"tip":[-48.196,33.757],"front":[10.255,9.396],"tail":[4.102,-43.073],"core":[-12.921,13.818],"back":[38.557,45]},
  {"name":"coil","src":"std2","rect":[1029,4,365,280],"pivot":[192.68000000000006,116.03896103896105],"size":0.28308823529411764,"edge":[-53.413,-31.717,47.366,45],"mouth":[-38.296,15.08],"tip":[-46.359,41.931],"front":[7.055,41.931],"tail":[8.062,-24.812],"core":[-11.489,25.851],"back":[37.893,45]},
  {"name":"stride","src":"std2","rect":[4,333,350,306],"pivot":[177.91,135.44444444444446],"size":0.27181208053691275,"edge":[-47.271,-35.728,45.417,45],"mouth":[-35.221,-5.051],"tip":[-39.856,20.782],"front":[36.148,7.058],"tail":[-2.781,-29.27],"core":[-10.566,12.967],"back":[36.334,45]},
  {"name":"rake","src":"std2","rect":[358,333,364,332],"pivot":[231.20000000000005,155.47058823529414],"size":0.2623456790123457,"edge":[-59.605,-39.738,33.528,45],"mouth":[-40.047,11.105],"tip":[-52.154,39.068],"front":[29.802,-22.79],"tail":[-11.176,-29.569],"core":[-12.014,23.307],"back":[26.822,45]},
  {"name":"brace","src":"std2","rect":[726,333,291,318],"pivot":[145,169.18556701030934],"size":0.31290322580645163,"edge":[-44.119,-51.687,44.119,45],"mouth":[-8.824,-15.913],"tip":[-38.825,-10.112],"front":[30.884,-13.012],"tail":[5.294,-45.886],"core":[-2.647,6.016],"back":[35.295,45]},
  {"name":"roar","src":"std2","rect":[1021,333,369,316],"pivot":[198.4000000000001,158.69230769230774],"size":0.29545454545454547,"edge":[-57.436,-45.705,48.927,45],"mouth":[-34.036,-16.679],"tip":[-49.991,29.58],"front":[21.273,34.115],"tail":[3.191,-39.355],"core":[-10.211,5.525],"back":[39.142,45]},
  {"name":"recoil","src":"std2","rect":[4,669,329,296],"pivot":[180,156],"size":0.3333333333333333,"edge":[-58.667,-50.667,48,45],"mouth":[-1.067,-40.143],"tip":[-54.4,-13.357],"front":[18.133,8.647],"tail":[25.6,-43.97],"core":[-0.32,-9.492],"back":[38.4,45]},
  {"name":"dive","src":"std2","rect":[337,669,368,298],"pivot":[197.86,125.69230769230762],"size":0.2689655172413793,"edge":[-52.142,-32.731,44.417,45],"mouth":[-22.208,11.576],"tip":[-45.383,38.782],"front":[-16.415,39.559],"tail":[13.518,-24.958],"core":[-6.663,23.608],"back":[35.534,45]},
  {"name":"triumph","src":"std2","rect":[709,669,343,326],"pivot":[147.62,196.56521739130437],"size":0.36163522012578614,"edge":[-51.938,-69.638,68.848,45],"mouth":[-16.91,-40.979],"tip":[-31.404,-63.906],"front":[53.146,-62.76],"tail":[37.444,-39.832],"core":[-5.073,-10.026],"back":[55.078,45]},
  {"name":"fallen","src":"std2","rect":[1056,669,397,235],"pivot":[194.1199999999999,40.83333333333326],"size":0.23788546255506607,"edge":[-45.227,-8.762,47.073,45],"mouth":[-19.383,39.086],"tip":[-38.766,40.699],"front":[4.615,42.85],"tail":[11.076,-4.461],"core":[-5.815,41.215],"back":[37.658,45]},
  {"name":"jab","src":"std3","rect":[4,4,355,270],"pivot":[225.44,113.84615384615384],"size":0.29770992366412213,"edge":[-65.925,-32.702,37.083,45],"mouth":[-29.872,-3.175],"tip":[-62.835,5.372],"front":[2.06,24.02],"tail":[-2.06,-29.594],"core":[-8.962,14.168],"back":[29.666,45]},
  {"name":"wind-up","src":"std3","rect":[363,4,319,321],"pivot":[199.29999999999995,169.28125],"size":0.30670926517571884,"edge":[-59.9,-50.693,35.18,45],"mouth":[-37.081,-2.847],"tip":[-57.048,18.206],"front":[0,-43.995],"tail":[-15.213,-29.641],"core":[-11.124,14.378],"back":[28.144,45]},
  {"name":"power","src":"std3","rect":[686,4,371,256],"pivot":[232.05999999999995,104.15789473684211],"size":0.3064516129032258,"edge":[-69.889,-30.694,41.046,45],"mouth":[-35.499,-6.472],"tip":[-66.561,4.882],"front":[-52.14,16.993],"tail":[0,-29.18],"core":[-10.65,12.058],"back":[32.837,45]},
  {"name":"jump","src":"std3","rect":[1061,4,362,277],"pivot":[201.68000000000006,120.6875],"size":0.29739776951672864,"edge":[-58.79,-34.703,46.192,45],"mouth":[-28.345,-11.589],"tip":[-55.64,9.134],"front":[41.993,1.961],"tail":[-4.199,-30.717],"core":[-8.503,8.783],"back":[36.953,45]},
  {"name":"hammer","src":"std3","rect":[4,329,282,323],"pivot":[137.77,187.95412844036696],"size":0.346031746031746,"edge":[-46.289,-63.654,48.178,45],"mouth":[-32.119,-18.019],"tip":[-25.506,-57.135],"front":[12.281,-54.962],"tail":[13.225,-28.885],"core":[-9.636,4.668],"back":[38.542,45]},
  {"name":"uppercut","src":"std3","rect":[290,329,341,316],"pivot":[183.27999999999997,175.11764705882354],"size":0.33116883116883117,"edge":[-59.372,-56.669,50.576,45],"mouth":[-9.895,-27.185],"tip":[-54.974,-43.452],"front":[34.084,1.282],"tail":[14.293,-38.368],"core":[-2.969,-1.198],"back":[40.461,45]},
  {"name":"push","src":"std3","rect":[635,329,335,283],"pivot":[202.86,128.90361445783128],"size":0.3018181818181818,"edge":[-60.02,-37.698,38.373,45],"mouth":[-23.614,-12.889],"tip":[-54.116,-12.889],"front":[-33.454,-10.408],"tail":[3.936,-32.736],"core":[-7.084,7.951],"back":[30.699,45]},
  {"name":"land","src":"std3","rect":[974,329,349,295],"pivot":[208,124.4230769230769],"size":0.27177700348432055,"edge":[-55.443,-32.728,36.962,45],"mouth":[-25.873,17.795],"tip":[-47.126,40.336],"front":[-4.62,41.114],"tail":[-5.544,-26.51],"core":[-7.762,27.589],"back":[29.569,45]},
  {"name":"dig","src":"std3","rect":[4,656,364,256],"pivot":[238.29999999999998,91.57142857142856],"size":0.28225806451612906,"edge":[-66.133,-24.718,34.069,45],"mouth":[-40.081,18.507],"tip":[-61.123,40.817],"front":[-1.002,38.028],"tail":[-8.016,-20.535],"core":[-12.024,28.045],"back":[27.255,45]},
  {"name":"proud","src":"std3","rect":[372,656,308,308],"pivot":[150.51,174.42857142857144],"size":0.35,"edge":[-51.278,-59.65,53.371,45],"mouth":[-21.976,-53.371],"tip":[-44.999,19.884],"front":[28.256,15.698],"tail":[3.14,-56.51],"core":[-6.593,-17.957],"back":[42.697,45]},
  {"name":"crush","src":"std3","rect":[684,656,351,307],"pivot":[178.41999999999996,160.36842105263156],"size":0.3177257525083612,"edge":[-55.418,-49.682,53.244,45],"mouth":[-24.992,-13.703],"tip":[-40.205,-3.288],"front":[15.213,-4.235],"tail":[1.087,-45.895],"core":[-7.498,7.43],"back":[42.596,45]},
  {"name":"buckle","src":"std3","rect":[1039,656,348,271],"pivot":[180.27999999999997,99.30985915492954],"size":0.26996197718631176,"edge":[-47.589,-25.73,43.928,45],"mouth":[-23.794,23.074],"tip":[-36.607,38.634],"front":[7.321,37.22],"tail":[-10.982,-23.608],"core":[-7.138,30.967],"back":[35.143,45]}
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
  {"name":"ready","src":"rad2","rect":[4,4,345,337],"pivot":[192.16,207.37878787878788],"size":0.36109422492401216,"edge":[-67.943,-73.439,53.384,45],"mouth":[-37.612,-47.382],"tip":[-60.664,23.681],"front":[21.839,30.787],"tail":[1.213,-69.886],"core":[-11.283,-14.125],"back":[42.707,45]},
  {"name":"inhale","src":"rad2","rect":[353,4,328,334],"pivot":[163.5,209.1470588235294],"size":0.3754601226993865,"edge":[-59.886,-77.025,59.886,45],"mouth":[-21.559,-66.042],"tip":[-49.106,-35.536],"front":[27.548,-39.197],"tail":[7.186,-73.364],"core":[-6.468,-26.067],"back":[47.909,45]},
  {"name":"alert","src":"rad2","rect":[685,4,342,327],"pivot":[193.80999999999995,194.73936170212767],"size":0.35360501567398117,"edge":[-67.118,-67.446,50.633,45],"mouth":[-38.858,-37.086],"tip":[-61.23,6.768],"front":[9.42,33.755],"tail":[-1.178,-65.197],"core":[-11.657,-7.535],"back":[40.506,45]},
  {"name":"coil","src":"rad2","rect":[1031,4,351,292],"pivot":[181.83999999999992,148.68831168831167],"size":0.3253521126760563,"edge":[-57.861,-47.075,53.41,45],"mouth":[-34.494,-1.037],"tip":[-51.184,41.317],"front":[16.691,39.476],"tail":[10.014,-42.471],"core":[-10.348,15.536],"back":[42.728,45]},
  {"name":"stride","src":"rad2","rect":[4,345,354,303],"pivot":[186.85000000000002,161.42592592592587],"size":0.32949152542372884,"edge":[-60.248,-51.871,53.427,45],"mouth":[-34.102,-21.841],"tip":[-54.564,5.283],"front":[48.88,-8.279],"tail":[-6.82,-47.996],"core":[-10.231,2.222],"back":[42.742,45]},
  {"name":"rake","src":"rad2","rect":[362,345,366,323],"pivot":[236.04999999999995,179.02941176470586],"size":0.3238095238095238,"edge":[-75.14,-56.676,40.46,45],"mouth":[-50.864,-2.788],"tip":[-69.36,35.849],"front":[-63.58,-36.341],"tail":[-8.092,-44.475],"core":[-15.259,14.416],"back":[32.368,45]},
  {"name":"brace","src":"rad2","rect":[732,345,327,323],"pivot":[166.18000000000006,196.2216494845361],"size":0.3695238095238095,"edge":[-59.929,-71.03,57.579,45],"mouth":[-14.101,-43.183],"tip":[-42.303,-46.664],"front":[25.852,-42.023],"tail":[3.525,-65.229],"core":[-4.23,-11.437],"back":[46.063,45]},
  {"name":"roar","src":"rad2","rect":[1063,345,366,323],"pivot":[200.9000000000001,188.19230769230774],"size":0.3466666666666667,"edge":[-68.259,-63.853,55.848,45],"mouth":[-39.714,-50.791],"tip":[-59.571,14.521],"front":[45.919,21.052],"tail":[1.241,-61.676],"core":[-11.914,-16.306],"back":[44.678,45]},
  {"name":"recoil","src":"rad2","rect":[4,672,337,326],"pivot":[168,196.78125],"size":0.3622641509433962,"edge":[-59.411,-69.838,59.411,45],"mouth":[8.318,-65.244],"tip":[-53.47,-29.645],"front":[21.388,16.291],"tail":[35.647,-61.799],"core":[2.495,-25.556],"back":[47.529,45]},
  {"name":"dive","src":"rad2","rect":[345,672,369,323],"pivot":[220,166.55769230769226],"size":0.2971428571428571,"edge":[-64.183,-48.303,42.789,45],"mouth":[-35.301,-4.451],"tip":[-58.834,33.804],"front":[-29.952,42.201],"tail":[-6.418,-45.504],"core":[-10.59,13.352],"back":[34.231,45]},
  {"name":"triumph","src":"rad2","rect":[718,672,343,354],"pivot":[150.96000000000004,236.17391304347825],"size":0.3988439306358382,"edge":[-58.614,-92.601,74.6,45],"mouth":[-6.661,-70.585],"tip":[-21.314,-84.345],"front":[37.3,-81.593],"tail":[27.975,-62.329],"core":[-1.998,-28.974],"back":[59.68,45]},
  {"name":"fallen","src":"rad2","rect":[1065,672,370,209],"pivot":[177.76,64.41666666666663],"size":0.32238805970149254,"edge":[-56.018,-19.478,60.686,45],"mouth":[-23.341,34.684],"tip":[-50.183,38.552],"front":[3.501,42.421],"tail":[8.169,-15.609],"core":[-7.002,38.397],"back":[48.549,45]},
  {"name":"jab","src":"rad3","rect":[4,4,373,257],"pivot":[240.6,132.28846153846155],"size":0.3759036144578313,"edge":[-88.939,-48.224,47.89,45],"mouth":[-36.944,-12.799],"tip":[-86.202,-4.409],"front":[4.105,18.897],"tail":[-5.473,-43.563],"core":[-11.083,8.009],"back":[38.312,45]},
  {"name":"wind-up","src":"rad3","rect":[381,4,335,325],"pivot":[186.55999999999995,196.171875],"size":0.36340694006309143,"edge":[-66.344,-69.837,52.127,45],"mouth":[-39.095,-19.308],"tip":[-59.235,0.214],"front":[-9.478,-56.056],"tail":[-10.662,-51.463],"core":[-11.729,3.843],"back":[41.702,45]},
  {"name":"power","src":"rad3","rect":[720,4,388,266],"pivot":[231.39999999999998,133.69736842105263],"size":0.35348837209302325,"edge":[-80.383,-45.847,53.589,45],"mouth":[-36.172,-14.959],"tip":[-76.364,-4.966],"front":[-61.627,9.57],"tail":[-9.378,-41.304],"core":[-10.852,6.626],"back":[42.871,45]},
  {"name":"jump","src":"rad3","rect":[1112,4,377,254],"pivot":[191.68000000000006,133.6875],"size":0.3902439024390244,"edge":[-73.241,-50.61,70.369,45],"mouth":[-30.158,-11.41],"tip":[-67.497,-8.541],"front":[58.88,-7.585],"tail":[0,-45.829],"core":[-9.047,8.898],"back":[56.295,45]},
  {"name":"hammer","src":"rad3","rect":[4,333,308,342],"pivot":[159.48000000000002,222.09174311926608],"size":0.39161676646706584,"edge":[-60.889,-85.408,56.205,45],"mouth":[-36.299,-24.116],"tip":[-22.248,-74.976],"front":[-9.367,-73.672],"tail":[40.983,-39.765],"core":[-10.89,0.765],"back":[44.964,45]},
  {"name":"uppercut","src":"rad3","rect":[316,333,369,320],"pivot":[209.20000000000005,200.29411764705878],"size":0.3923076923076923,"edge":[-80.502,-77.008,60.729,45],"mouth":[-19.772,-44.066],"tip":[-76.265,-64.807],"front":[25.422,-11.124],"tail":[2.825,-51.386],"core":[-5.932,-12.002],"back":[48.583,45]},
  {"name":"push","src":"rad3","rect":[689,333,352,286],"pivot":[206.37,155.39759036144574],"size":0.358273381294964,"edge":[-72.504,-54.242,50.384,45],"mouth":[-30.722,-17.522],"tip":[-67.588,-28.439],"front":[-41.782,-30.424],"tail":[9.831,-48.287],"core":[-9.217,4.986],"back":[40.307,45]},
  {"name":"land","src":"rad3","rect":[1045,333,354,295],"pivot":[231.70000000000005,152.01923076923072],"size":0.32613240418118467,"edge":[-74.26,-48.274,38.255,45],"mouth":[-39.38,3.959],"tip":[-65.259,40.336],"front":[-18.003,39.404],"tail":[-12.377,-41.745],"core":[-11.814,18.734],"back":[30.604,45]},
  {"name":"dig","src":"rad3","rect":[4,679,398,253],"pivot":[245.18,116.75],"size":0.34285714285714286,"edge":[-82.69,-38.657,50.681,45],"mouth":[-42.679,6.518],"tip":[-78.689,39.144],"front":[5.335,40.817],"tail":[-1.334,-31.965],"core":[-12.804,20.371],"back":[40.545,45]},
  {"name":"proud","src":"rad3","rect":[406,679,312,336],"pivot":[155.5,213.8571428571429],"size":0.38414634146341464,"edge":[-58.198,-80.616,58.198,45],"mouth":[-25.607,-68.054],"tip":[-54.706,18.621],"front":[24.443,22.389],"tail":[10.476,-70.567],"core":[-7.682,-27.355],"back":[46.559,45]},
  {"name":"crush","src":"rad3","rect":[722,679,358,323],"pivot":[181.99,193.65789473684208],"size":0.3619047619047619,"edge":[-64.415,-68.638,61.889,45],"mouth":[-29.05,-32.274],"tip":[-30.313,-5.001],"front":[15.157,-8.41],"tail":[10.104,-60.683],"core":[-8.715,-4.455],"back":[49.511,45]},
  {"name":"buckle","src":"rad3","rect":[1084,679,344,283],"pivot":[184.9000000000001,132.75352112676057],"size":0.3098181818181818,"edge":[-56.046,-39.89,47.743,45],"mouth":[-28.023,15.288],"tip":[-49.819,39.907],"front":[14.53,26.324],"tail":[5.189,-34.797],"core":[-8.407,25.985],"back":[38.194,45]}
]};
// Whole-pose cel animation. Poses share a floating root; shot paths are relative
// to each drawing's painted snout, knuckles and rock plates. No body deformations.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=244,Y=106,TX=112,TY=102,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Crag Rend","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Fault Pulse","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Fault Rend","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Crag Fury","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Earth Siphon","ms":2120,"pre":320,"impact":660,"aliases":["Soul Drain"]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Ravine Rend","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Claw Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
// Path keys give time, x offset, elevation, and arc height into that key.
// Timelines hold the drawn cels through the contact frame before recovery.
function move(id,poses,...path){takes[id]={poses,path:[[0,0,0],...path]}}
// Crag Rend (one raking swipe), Fault Pulse (foreclaw plant), and a fast jab.
move(1,[19,46,22,100,32,176,23,267,24,421,39,504,22,589,34,776,38,888,21,1000,19],
 [103,5,0],[226,-27,0,6],[335,-77,0,4],[482,-73,0],[584,-68,0],[791,0,0,11]);
move(2,[19,51,21,103,35,209,38,480,22,641,21,813,19],[108,1,0],[223,-8,0],[540,-7,0],[795,0,0]);
move(3,[19,51,21,114,22,185,23,273,31,405,21,534,23,631,22,753,19],
 [125,1,0],[250,-28,0,4],[325,-66,0],[426,-66,0],[668,0,0,5]);
move(4,[19,42,22,116,34,200,28,340,38,491,22,556,34,785,22,933,21,1035,19],
 [95,2,0],[340,-74,0,27],[503,-74,0],[556,-72,0],[798,0,0,12]);
// Piercing straight two-arm thrust.
move(5,[19,65,21,112,22,173,23,237,41,298,37,472,41,527,22,606,34,843,22,1013,19],
 [101,5,0],[233,-32,0,7],[333,-74,0],[454,-75,0],[583,-67,0],[865,0,0,13]);
move(6,[19,49,21,105,32,211,39,411,22,557,21,712,19],
 [132,3,0],[221,-14,0],[403,-15,0],[650,0,0]);
move(7,[19,49,22,123,41,170,37,422,41,544,21,702,19],
 [109,3,0],[201,-7,0],[420,-8,0],[716,0,0]);
// Leaping, rising scoop. The foot nearest the opponent stays down on impact.
move(8,[19,41,21,89,22,143,23,225,39,292,36,470,32,587,34,859,22,1010,21,1160,19],
 [75,5,0],[226,-48,0,7],[328,-78,0],[440,-78,0],[584,-68,0],[871,0,0,14]);
move(9,[19,34,22,132,23,200,34,245,23,288,33,412,24,543,34,741,22,868,19],
 [121,11,0],[310,-76,2,9],[436,-81,0],[550,-76,0],[766,0,0,11]);
// Crag Fury consists of three separate claw hits, then a visible power-up.
move(10,[19,41,22,110,32,163,23,248,32,303,24,388,21,436,31,513,22,576,36,691,34,787,26,979,40,1130,21,1241,19],
 [110,6,0],[227,-46,0,6],[322,-74,0],[404,-62,0],[480,-73,0],[550,-63,0],[619,-79,0],[680,-76,0],[810,0,0,9]);
move(11,[19,49,22,146,31,231,41,260,24,338,22,371,33,503,41,595,21,811,19],
 [112,2,0],[185,-11,0],[240,0,0],[299,-8,0],[350,1,0],[420,-13,0],[750,0,0]);
move(12,[19,52,21,132,39,248,38,479,22,594,21,717,40,1004,20,1275,19],
 [168,-9,0],[450,-9,0],[733,0,0]);
move(13,[19,38,22,91,20,164,26,451,41,591,21,859,19],
 [92,6,0],[173,-2,0],[350,3,0],[719,0,0]);
// Titan Crash drops vertically after a higher jump, then holds for the debris.
move(14,[19,37,22,81,34,137,35,218,28,340,38,564,39,697,22,796,34,1070,38,1254,21,1360,19],
 [66,2,0],[217,-60,42,18],[340,-82,0,5],[576,-82,0],[787,-70,0],[1076,0,0,17]);
move(21,[19,48,22,113,35,303,33,409,38,590,22,664,34,913,22,1051,19],
 [137,6,0],[245,-46,14,4],[340,-76,0,4],[476,-77,0],[660,-61,0],[923,0,0,10]);
// Ravine Rend. Dig once to mark the split, slam, force two slabs together.
move(15,[19,90,21,206,32,308,39,483,22,576,35,699,28,765,38,1152,39,1390,22,1532,26,1775,32,1921,41,2139,37,2294,38,2544,22,2735,21,3035,40,3348,20,3660,19],
 [171,3,0],[368,-7,0],[537,-5,0],[625,0,0],[765,-16,0,9],[1186,-16,0],[1465,-9,0],[1701,-6,0],[1882,1,0],[2050,-15,0],[2226,-16,0],[2564,-11,0],[2939,0,0]);
move(16,[19,37,21,95,22,212,25,989,22,1117,21,1250,19],
 [102,1,0],[218,-5,0],[979,-5,0],[1180,0,0]);
move(22,[25,418,22,535,21,758,19],[92,6,0],[318,1,0],[591,0,0]);
move(17,[27,212,42,346,22,551,21,845,19],[182,20,2,2],[274,18,0],[510,12,0],[827,0,0]);
move(18,[19,79,21,151,22,298,20,524,40,955,20,1177,19],[311,-1,0],[645,1,0],[994,0,0]);
move(19,[19,109,21,203,22,345,34,522,38,627,26,742,29,1579,26,1764,40,2394,20,2535,40],
 [336,0,0],[524,0,0,15],[1567,0,0],[1952,0,0]);
move(20,[27,171,21,368,22,515,42,1010,30],
 [165,12,1,2],[410,7,0],[545,3,0],[843,3,0],[1011,-3,0],[1188,-5,0]);
function poseAtTime(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std;
 let k=19,x=X,y=Y;
 if(!i){
  const time=mod(t,2300);
  k=poseAt([19,490,20,1050,19,1500,21,1924,19],time);
 }else if(t<0){if(i===22)k=25}
 else{
  const {poses,path}=takes[i];k=poseAt(poses,t);
  for(let j=1;j<path.length;j++){
   const [b,dx,dy,lift=0]=path[j],[a,ox,oy]=path[j-1];
   if(t>=b){x=X+dx;y=Y-dy;continue}
   const f=(t-a)/(b-a),v=step(f);
   x=X+mix(ox,dx,v);y=Y-mix(oy,dy,v)-4*lift*f*(1-f);break
  }
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1],cx:x+p.core[0],cy:y+p.core[1]};
}
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const lift=Y-y;
 if(!clean){
  g.save();g.translate(x,151);g.scale(1,.17);
  const size=((i===20&&k===30?71:45)-lift*.33)*(rad?1.2:1);
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#020511dc');sh.addColorStop(1,'#02051100');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 g.drawImage(images[p.src],a,b,w,h,...box);
}


// Each form owns both paint passes. All effects track the current drawing's
// claws, armour or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fff1c7','#ffc47e','#f18434','#a94520','#422020'],
 ['#ffffff','#ffffcd','#ffeb83','#ffba28','#c14c10','#261f28']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffdd96':'#ffd351',mist=rad?'#ffcc55':'#fff0bc';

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
 // Facets are keyed to the armour colours. Each chip follows a ballistic arc.
 const ore=rad?['#0c1119','#211f28','#3e3a42','#88633c','#fdb329']:['#512419','#995322','#c5853f','#f2bc68','#ffdb98'];
 const gild=rad?'#ffef91':'#fff3c7';
 function shard(x,y,w,theta,a,ratio=1){
  if(!a||w<.2)return;
  local(x,y,a,()=>{
   g.scale(1,ratio);
   path('M-1 -.53L-.14 -1L.79 -.7L1 .07L.48 .92L-.6 .71Z',ore[1],ore[0],.085);
   path('M-1 -.53L-.14 -1L.79 -.7L.35 -.08L-.36 .04Z',ore[3]);
   path('M-.6 .71L-.36 .04L.35 -.08L.48 .92Z',ore[2]);
   path('M-1 -.53L-.28 -.58L.79 -.7L-.14 -1Z',ore[4]);
   path('M.79 -.7L1 .07L.48 .92L.35 -.08Z',ore[0]);
   path('M-.14 -1L.64 -.74L-.4 -.86Z',gild);
  },w,theta)
 }
 function chips(ax,ay,at,power=1,n=12,span=510){
  if(t<at||t>at+span+115)return;
  for(let h=0;h<n;h++){
   if(under!==(h%3===0))continue;
   const u=(t-at-59*prng(h+34))/(span*(.64+.36*prng(h+17))),d=h%2?1:-1;
   if(u<=0||u>1)continue;
   const high=(15+prng(h+66)*45)*power,q=prng(h+9),a=1-R(u,.69,1);
   const dx=d*(6+u*(27+q*55))*power,dy=-4*u*(1-u)*high;
   shard(ax+dx,ay+dy,(1.9+prng(h+122)*3.5)*power*(1-.6*u),h*2.91+u*5*d,a,.58+q);
   if(h%3===1)spark(ax+dx*.85,ay+dy*1.12,Math.atan2(dy,dx),6,1.13,light,a*.9);
  }
 }
 function sand(ax,ay,at,z=1,n=13,dir=0,len=538){
  if(t<at||t>=at+len+82)return;
  for(let j=0;j<n;j++){
   const d=dir||((j%2)?-1:1);
   const u=(t-at-prng(74+j)*80)/(len*(.65+.34*prng(139+j)));
   if(u<=0||u>1)continue;
   const a=sin(PI*u)**.69,p=prng(62+j);
   const v=1-(1-u)**2,r=(2+6*p+6*v)*z;
   const xx=ax+d*z*(4+p*9+v*(24+37*prng(j+7))),yy=ay-v*z*(6+prng(j+119)*22);
   if(under){
    local(xx,yy,a*.64,()=>{
     path('M-1.8 .3Q-1.6 -.2 -.95 -.17Q-.81 -.98 -.26 -.71Q.29 -1.37 .91 -.35Q1.55 -.18 1.75 .42Q.3 .68 -1.8 .3',ore[2]);
     path('M-.97 -.1Q-.77 -.97 -.18 -.71Q.36 -1.41 .91 -.35Q.2 -.86 -.06 -.4Q-.62 -.64 -.97 -.1',ore[4]);
    },r,u*.32*d);
   }else {
    ball(xx+d*9,yy+4-j%4*4,(.88+p*.57)*z,col(j%2?light:gild,.78*a));
    spark(xx,yy-6*p,d<0?PI+.29:-.29,(3+p*9)*z,.66,j%3?fire:gild,.78*a)
   }
  }
 }
 function fissure(ax,ay,start,finish,r=1){
  if(!under||t<=start||t>=finish)return;
  const f=R(t,start,start+139),a=1-R(t,finish-186,finish);
  local(ax,ay,a,()=>{
   glow(0,0,25,fire,.4);
   for(let k=0;k<10;k++){
    const a=k*TAU/10+.23;
    const b=prng(k+54),l=(22+51*b)*f;
    const dx=l*cos(a),dy=l*sin(a)*.276;
    const e=dx*.45+9*sin(k*77)*f,h=dy*.44+4.4*cos(k*21)*f;
    const p='M0 0L'+e+' '+h+'L'+(.7*dx)+' '+(.55*dy)+'L'+dx+' '+dy;
    path(p,null,ore[0],3.1);path(p,null,fire,1.6);
    line(0,0,e,h,.75,gild);line(e,h,e+dx*.37,h+4*f,.79,light);
   }
  },r)
 }
 function spire(cx,base,ht,wide,bend,alpha){
  local(cx,base,alpha,()=>{
   g.transform(wide,0,-bend,ht,0,0);
   path('M-.92 0L-.75 -.47L-.4 -.79L.24 -1L.82 -.76L1 -.06L.36 0Z',ore[1]);
   path('M-.92 0L-.75 -.47L.24 -1L-.14 -.27L-.66 0Z',ore[2]);
   path('M-.75 -.47L-.4 -.79L.24 -1L-.12 -.65Z',ore[4]);
   path('M.24 -1L.39 -.48L.81 -.33L.82 -.76Z',ore[3]);
   path('M0 -.09L.24 -1L.52 -.31L1 -.06L.5 -.03L.34 -.22Z',ore[0]);
   path('M-.6 -.15L.24 -1L-.09 -.32Z',fire);
   path('M-.59 -.69L.24 -1L-.33 -.72Z',hot);
   path('M.76 -.68L1 -.06L.84 -.42L.31 -.49Z',fire)
  })
 }
 function rocks(ax,at,power=1,span=555,n=7){
  if(t<at||t>at+span+87)return;
  for(let j=0;j<n;j++){
   if(under!==(j%3!==1))continue;
   const d=(j-(n-1)*.5)/(.5*n),b=prng(j+32);
   const v=t-at-abs(d)*76,a=pulse(v,0,117,span*.54,span);
   if(a<.02)continue;
   const height=(21+46*b)*power*(under?1:.41)*a;
   spire(ax+d*49*power,under?148:154,height,(7+9*b)*power,d*26*power*a,Math.min(1,a*2.6))
  }
 }
 function send(from,to,arc,scale,kind,dy=0){
  if(under||t<from||t>=to+48)return;
  const launch=poseAtTime(i,from,rad),u=C((t-from)/(to-from));
  const a=1-R(t,to,to+48);
  const v=kind==="burst"?launch.mx:launch.tx;
  const b=kind==="burst"?launch.my:launch.ty;
  const pos=vx=>[mix(v,TX,vx),mix(b,TY+dy,vx)-arc*4*vx*(1-vx)];
  const [ax,ay]=pos(u);
  local(ax,ay,a,()=>{
   glow(0,0,18,light,.38);
   if(kind==='wave'){
    for(let j=0;j<3;j++){
     const r=(17+u*14)-4*j;
     ring(j*10,0,r*.33,r,j===0?hot:fire,2.4-j*.52);
     ring(j*10,0,r*.42,r*1.1,gild,.85,PI*.67,PI*1.39);
     for(let k=0;k<4;k++){
      const theta=k*PI*.5+j+.009*t;
      shard(j*10+r*.34*cos(theta),r*sin(theta),2,theta,.98)
     }
    }
   }else if(kind==='tap'){
    local(0,0,1,()=>{
     path('M-13 0L0 -7L14 0L0 7Z',fire,gild,1.5);path('M-8 0L0 -3L8 0L0 3Z',white)
    },.74);
    ring(0,0,13,13,light,.7);star(0,0,5,1);
   }else if(kind==='burst'){
    for(let d of [-1,1]){
     local(0,0,1,()=>{
      g.scale(1,d);
      path('M-19 0Q-4 -20 27 -13L13 -8L18 -6L-8 0',fire);
      path('M-18 0Q-4 -14 14 -12L-1 -6L3 -5Z',hot)
     })
    }
    ball(0,0,5.2,white);ring(0,0,8,12,hot,1.4)
   }else {
    path('M-13 0L11 -7L8 0L12 4Z',light,hot,1);
    path('M-13 0L10 -2L12 4Z',fire);path('M-13 0L12 -3L-2 1Z',white)
   }
  },scale,Math.atan((b-(TY+dy)+4*arc*(1-2*u))/(v-TX)));
  let dust=kind==='dust';
  for(let k=0;k<(dust?38:9);k++){
   const q=u-prng(54+k)*(dust?.46:.37);if(q<0)continue;
   const [xx,yy]=pos(q),h=(prng(105+k)-.5)*(dust?9+38*u:12)*scale,w=prng(k*3+2);
   if(dust){
    if(k%3===1)shard(xx,yy+h,(1.3+w*2.94)*scale,q*6+k,a);
    else if(k%3===2)ball(xx,yy+h,(3+6*w)*scale,col(ore[k%2?3:2],.41*a));
    else spark(xx,yy+h,PI,12*scale,1.3,gild,a)
   }else spark(xx,yy+h,PI,16*w,.72,k%2?hot:light,a*.9)
  }
 }
 function heal(at,z=1){
  const end=at+650,q=pulse(t,at-174,at+37,at+123,end);if(!q)return;
  if(under){
   glow(x,105,73,'#42ffb3',q*.35);
   for(let k=0;k<3;k++){
    const r=(C((t-at+123-k*86)/600));
    ring(x,148-11*r,39+23*r,6+6*r,col(k%2?gild:'#88ffd8',q*(1-r)),1.67);
   }
  }else{
   for(let k=0;k<6;k++){
    const r=C((t-at+20-k*52)/410);if(!r||r===1)continue;
    const u=k%2?1:-1;
    const kx=x+u*(24+17*prng(k+88)+6*sin(k+5*r)),ky=136-69*r;
    cross(kx,ky,(3.2+prng(k+43)*2.15)*z,sin(PI*r));
    star(kx+u*9,ky+7,4.8*sin(PI*r),q,'#96ffdb')
   }
   star(s.cx,s.cy,9*pulse(t,at-40,at+30,at+80,at+280),q,'#d7ffcf',t*.002)
  }
 }
 function siphon(){
  const at=340;
  if(under&&t>=165&&t<520){
   const h=C((t-165)/175),a=1-R(t,356,516);
   for(let j=0;j<14;j++){
    let f=j/14;if(f>h)continue;
    const xx=mix(227,TX,f),yy=147-sin(f*PI)*3;
    line(xx,yy,xx-9,yy-4*sin(j*5),3.2,col(ore[0],a));
    line(xx,yy,xx-9,yy-4*sin(j*5),1.55,col(light,a));
   }
  }
  rocks(101,277,.69,337,5);hit(105,128,340,.81);chips(105,146,325,.53,8,350);
  const focus=poseAtTime(i,770,rad);
  const u=C((t-366)/404),q=pulse(t,366,472,770,865);
  if(!under&&q>0){
   for(let h=0;h<3;h++){
    const pos=v=>[mix(107,focus.cx,v),mix(112,focus.cy,v)+4*v*(1-v)*(-68+h*39)];
    const c=h===0?gild:h===1?'#90ffcc':'#45e3c0';
    for(let j=1;j<18;j++){
     const a=pos(C(u-j*.022)),b=pos(C(u-(j-1)*.022));
     line(...a,...b,(1-j/18)*3.3,col(c,q*(1-j/18)))
    }
    const [ax,ay]=pos(u);
    glow(ax,ay,16,c,.67*q);ball(ax,ay,3.71,col(c,q));star(ax,ay,6,q,white,.45+t*.008)
   }
  }
  heal(770,.86)
 }
 // The fissure travels from the claw roots to the target. Its two banks
 // rise independently, close across the target and shatter into loose strata.
 function chasm(at,end,fade,short=false){
  if(t<at||t>fade)return;
  const len=short?12:22,f=C((t-at)/(end-at)),q=1-R(t,fade-(short?180:435),fade);
  const pt=u=>[mix(200,96,u)+sin(14*u)*4,149+4*u+sin(u*PI*5)*3+sin(27*u)*2];
  if(under){
   for(let j=0;j<len;j++){
    const u=j/len;if(u>=f)break;
    const [px,py]=pt(u),[dx,dy]=pt(Math.min(f,(j+1)/len)),v=R(f,u,u+.129),side=j%2===0?1:-1;
    const w=(short?4.7:10)*v*q;
    line(px,py,dx,dy,w+1.4,col(ore[0],q));line(px,py,dx,dy,w*.42+.7,col(fire,q));line(px,py,dx,dy,1.16,col(hot,q));
    if(j%3!==1){
     const c=px+5+prng(j)*10,d=py+w*side*.91;
     path('M'+px+' '+py+'L'+c+' '+d+'l-6 '+(side*3)+' l6 '+(side*3.7),null,col(ore[0],q),2.35);
     path('M'+px+' '+py+'L'+c+' '+d+'l-6 '+(side*3),null,col(light,q),.84)
    }
    if(!short)shard(px,py+w*.55*side,(1.7+1.9*prng(j+41))*v,2*j,q,.58)
   }
   const [ex,ey]=pt(f);
   glow(ex,ey,26,fire,q*.75);
  }
  for(let j=0;j<(short?4:9);j++){
   const u=(j+1)/(short?4:9),[xx,yy]=pt(u);
   const when=at+u*(end-at);
   chips(xx,yy,when,short?.4:.55,4,short?208:290)
  }
 }
 function wall(side,u){
  // Coordinates point inwards from the base of each wall.
  const rise=R(u,-600,-215),press=R(u,-236,-6),fall=R(u,129,554);
  const a=rise*(1-fall);
  if(a<.001)return;
  const dx=96+side*(59-press*34+fall*10);
  local(dx,151,Math.min(1,2.8*a),()=>{
   g.scale(-side,a);
   const surface=rad?['#0d111c','#211f2a','#363642','#55474a','#826449']:['#48201a','#813719','#b46331','#dc8c4d','#ffbd72'];
   const [c0,c1,c2,c3,c4]=surface;
   function facet(points,fill,stroke,w=1){path('M'+points+'Z',fill,stroke,w)}
   // Broken rear spur, fractured main block and a lighter cutting edge.
   facet('-38 0L-45 -48L-36 -71L-41 -91L-27 -112L-15 -70L-1 -15L-9 2',c0,ore[0],.9);
   facet('-38 0L-45 -48L-36 -71L-41 -91L-27 -112L-29 -75L-22 -52L-31 -35',c2);
   facet('-36 -71L-41 -91L-27 -112L-30 -87',c3);
   facet('-34 2L-32 -35L-25 -59L-28 -84L-21 -109L-4 -125L13 -116L22 -95L16 -77L31 -56L19 -34L24 -9L10 2',c1,c0,1.1);
   facet('-28 -84L-21 -109L-4 -125L9 -118L-8 -92L-16 -90L-11 -75',c3);
   facet('-4 -125L13 -116L22 -95L5 -91L-8 -92',c4);
   facet('-4 -125L13 -116L22 -95L9 -103',c2);
   facet('-25 -59L-28 -84L-11 -75L-16 -90L-7 -92L-2 -53L-9 -37',c2);
   facet('-7 -92L5 -91L22 -95L16 -77L31 -56L12 -60L-2 -53',c3);
   facet('16 -76L31 -56L19 -34L11 -30L12 -60',c4);
   facet('-2 -53L12 -60L11 -30L19 -34L24 -9L10 2L0 0L-10 -19',c2);
   facet('-34 2L-32 -35L-25 -59L-9 -37L-18 -15L-11 -2',c3);
   facet('-9 -37L-19 -8L-11 -2L-15 -19L-2 -53',c0);
   facet('11 -30L19 -34L24 -9L10 2L4 -12',c3);
   for(let fault of ['M-25 -59L-8 -50L-2 -53L-9 -70L3 -79L-7 -92L-4 -125','M-2 -53L12 -60L31 -56M12 -60L6 -47L9 -41L-3 -23L-2 -8','M-34 2L-26 -16L-30 -32L-16 -35L-9 -50']){
    path(fault,null,ore[0],rad?4.4:2.9);
    path(fault,null,rad?fire:ore[3],rad?2.34:1.1);
    if(rad)path(fault,null,hot,.69)
   }
   path('M-4 -125L13 -116L22 -95L16 -77L31 -56L19 -34L24 -9',null,light,2.15);
   path('M-4 -125L13 -116L22 -95M16 -77L31 -56L19 -34',null,hot,.95);
   if(rad){
    glow(14,-60,22,fire,.48);glow(-1,-88,19,fire,.39);
    star(9,-59,4,1,white,.31)
   }
   for(let j=0;j<7;j++){
    const px=-28+7*j,d=prng(j+12);
    shard(px,-2-j%2*4,5+d*6,j*2.7,1,.9)
   }
  },1,side*(.09-.12*press))
 }
 function statMarker(ax,ay,start,boost=false){
  if(under)return;
  const v=t-start,a=pulse(v,-117,0,332,606);
  if(!a)return;
  const uv=boost?-1:1;
  local(ax,ay,a,()=>{
   const tone=boost?'#ffc24d':'#98efff',ink=boost?'#773213':'#173f68';
   glow(0,0,30,tone,.3);
   for(let j=0;j<3;j++){
    const q=mod(v/713+j/3+.18,1);
    local(0,(q*43-22)*uv,C(1.3*sin(q*PI)),()=>{
     g.scale(1,uv);
     path('M-9 -7L0 -2L9 -7L9 -1L0 6L-9 -1Z',tone,ink,1.5);
     path('M-8 -6L0 -1L8 -6',null,white,1.6)
    })
   }
   for(let j of [-1,1]){const q=mod(v/533+.18*j,1);spark(j*13,(q*39-19)*uv,uv*PI/2,11,.8,hot,sin(q*PI))}
  })
 }
 function ravine(){
  const dt=t-2050;
  if(under){
   const u=pulse(t,130,376,656,863);
   if(u>0)glow(X-15,118,76,fire,.54*u);
   hold(X-19,108,pulse(t,402,516,611,756),.8);
  }
  if(!under){
   slash(190,136,355,.51,.51);blastRing(203,150,765,.89)
  }
  sand(186,151,343,.64,11);chips(179,149,344,.56,9,352);
  fissure(202,150,713,1397,.74);chips(210,148,748,.8,14,411);
  sand(210,150,751,.9,15);chasm(792,1438,2561);
  fissure(96,150,1360,2667,1.14);
  const pressure=pulse(t,1390,1750,2086,2480);
  if(under&&pressure){
   glow(96,110,96,fire,.54*pressure);
   for(let j=0;j<27;j++){
    const h=mod(t/698+prng(j+39),1),k=j%2?1:-1;
    const dx=96+k*(18+prng(j+24)*72);
    spark(dx,148-122*h,-1.53,6+18*h,1.15,j%2?light:hot,sin(PI*h)*pressure)
   }
  }
  for(let d of [1,-1]){
   const centre=96+d*65;
   chips(centre,147,1431+(d===1?30:0),.9,14,712);
   sand(centre,146,1460,.72,12,d,674);
   if(!under){
    wall(d,dt);
    const push=pulse(t,1830,2009,2071,2217);
    if(push>0){
     for(let z=-3;z<=3;z++)spark(96+d*(64+7*cos(z)),99+z*12,d<0?0:PI,34*push,1.4,z%2?light:hot,push*.82)
    }
   }
  }
  if(!under){
   const flash=pulse(dt,-31,0,33,210);
   local(96,90,flash,()=>{
    path('M-4 -67L5 -42L-2 -21L6 2L-7 25L3 61L-12 27L0 2L-10 -21L-1 -42Z',hot);
    glow(0,1,50,light,.62);star(0,0,32,1,white,.61)
   });
   blastRing(96,149,2048,1.24);blastRing(96,149,2160,.8);
  }
  hit(96,90,2050,1.34);
  if(under)echo(96,90,2050,534,1.18);
  chips(97,106,2099,1.12,24,679);
  for(let d of [-1,1]){
   const x=96+26*d;
   chips(x,145,2265,.82,11,583);sand(x,151,2275,.99,19,d,621);
   if(!under){
    const amp=pulse(dt,132,337,521,833);
    if(amp)for(let k=0;k<7;k++){
     const px=x+d*(k*6-18),s=prng(k+17);
     shard(px,151+(k%2?2:-4),amp*(6+s*6),d*k*2,amp,.56+s*.54)
    }
   }
  }
  statMarker(57,95,2820)
 }
 function clawTrail(ax,ay,at,theta,z=1,inv=false){
  if(under)return;
  for(let h=0;h<3;h++){
   const dx=-sin(theta)*(h-1)*6.35*z,dy=cos(theta)*(h-1)*6.35*z;
   slash(ax+dx,ay+dy,at+(h-1)*12,theta,(.93-abs(h-1)*.17)*z,inv)
  }
 }
 function guard(begin,end){
  const v=pulse(t,begin-172,begin,end,end+246);
  if(!v)return;
  const ax=x-(rad?58:49);
  if(under){
   glow(ax-16,100,62,fire,.25*v);
   fissure(x-36,151,begin-170,end+205,.79);
   if(i===16)chips(ax,146,132,.58,12,382);
  }else{
   local(ax,151,v,()=>{
    for(let j=-1;j<=1;j++){
     const h=j?63:92;
     spire(11*j,0,h*v,11,-3+j*5,.98)
    }
    const profile='M-16 0Q-40 -44 -19 -90L10 -109L27 -93';
    path(profile+'L33 -29L10 -11Z',col(light,.11));
    path(profile,null,fire,3.1);path(profile,null,hot,1.12);
    path('M-19 -90L-1 -61L-15 -39L-3 -19M-1 -61L11 -71L29 -58',null,light,1);
    const q=.5+.5*sin(.008*t);star(-25-sin(q*PI)*5,-12-q*76,6,1)
   },(rad?1.07:.91)*(.78+.22*v))
  }
 }
 function powerup(){
  const v=pulse(t,692,831,975,1226);
  if(!v)return;
  if(under){
   glow(x,111,76,fire,.45*v);
   ring(x,149,54+12*R(t,739,1128),10,col(gild,v),1.6);
   for(let j=0;j<16;j++){
    const u=mod(t/357+prng(j+28),1),q=j%2===0?-1:1;
    const a=x+q*(26+37*prng(j+7));
    spark(a,152-u*97,-1.48,17+11*prng(j+33),1.07,j%2?light:hot,sin(PI*u)*v);
   }
  }
  statMarker(x-(rad?87:74),76,830,true)
 }
 function applaud(){
  const a=pulse(t,537,812,1397,1853);
  if(under&&a){
   glow(x,97,111,fire,a*.51);
   for(let h=0;h<18;h++){
    const angle=h*TAU/18+t*.00043;
    const w=103+7*sin(h*7+t*.007);
    spark(x+w*cos(angle),90+sin(angle)*74,angle,22*a+10,h%3?1.5:2.3,h%2?fire:gild,a)
   }
   for(let n=0;n<2;n++){
    let f=C((t-734-187*n)/818);
    ring(X,93,51+55*f,42+39*f,col(gild,.74*sin(f*PI)),1.85*(1-f))
   }
  }
  if(!under){
   if(t>=742&&t<=1359){
    for(let j=0;j<3;j++){
     const v=C((t-747-111*j)/368);
     ring(mx,my,11+36*v,10+36*v,col(gild,sin(PI*v)),2*(1-v),2.85,4.24)
    }
    for(const [dx,dy] of [[tx,ty],[fx,fy]]){
     const v=sin(C((t-745)/602)*PI);
     glow(dx,dy,16,light,.5*v);
     star(dx,dy,8*v,v,hot,t*.0045)
    }
   }
   for(let n=0;n<16;n++){
    const v=mod(t/740+prng(n),1),d=n%2?1:-1;
    star(X+d*(58+52*prng(n+21)),146-v*107,5.2*sin(PI*v),a*sin(PI*v),n%3?hot:light,n+t*.002);
   }
   blastRing(x,151,517,.92)
  }
  chips(X,147,520,.8,12,512);sand(X,152,520,.87,14);sand(X,151,1574,.57,8)
 }
 function fall(){
  chips(X,145,502,.48,7,341);chips(X-9,148,1007,.7,12,456);
  sand(X,151,498,.56,8);sand(X-4,151,1002,1.03,15);
  if(!under){
   blastRing(x,151,1008,.78);
   const v=R(t,1008,1670);
   for(let n=0;n<10;n++){
    const h=prng(n+2),d=n%2?-1:1;
    shard(X+d*(42+52*h)*v,151+5*sin(n*.83)-31*sin(v*PI)*h,1.55+2.01*h,n+v*7,v,.72)
   }
  }
 }
 function slam(huge){
  const a=huge?1.14:.77;
  wind(108,320,a*.73,132);
  const f=pulse(t,224,299,340,467);
  if(f&&under)for(let j=-2;j<=2;j++){
   spark(128+j*14,119-14*abs(j),1.63+(j+1)*.105,59*f,2.24-abs(j)*.44,j%2?light:gild,.74*f)
  }
  hit(112,136,340,a);chips(118,149,335,a,14);sand(116,152,337,a,15);
  if(!under){
   blastRing(121,150,340,a*1.09);
   if(huge)blastRing(114,151,420,.88)
  }
  if(huge){
   fissure(111,151,295,1081,1.15);rocks(113,321,1.05,664,8);
  }
 }
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:break;
  case 1:
   wind(132,321,.61);sand(X,148,111,.71,8,1);chips(118,141,362,.61,10);
   clawTrail(109,112,340,.98,.85,true);hit(109,126,340,.77);break;
  case 2:
   hold(212,111,pulse(t,42,106,147,229),.63);
   for(let n=0;n<6;n++){
    const v=pulse(t,172+n*27,223+n*27,296+n*28,479+n*29);
    if(v&&under)spire(184-16*n,148,(13+n*6)*v,9,-10,v)
   }
   hit(TX,128,340,.8);sand(117,150,325,.67,12);chips(114,145,325,.61,9,395);break;
  case 3:{
   const q=poseAtTime(i,340,rad);
   wind(155,344,.47,109);hit(q.tx,q.ty,340,.6);
   if(!under)for(let j=-1;j<=1;j++)spark(q.tx-5,q.ty+j*4,PI-.03,31-11*abs(j),1.28-abs(j)*.46,j?light:white,pulse(t,282,338,371,459));
   break}
  case 4:slam(false);break;
  case 5:
   wind(157,339,.72);split(340,true);hit(110,96,340,.83);chips(107,116,339,.74,11);
   if(!under)slash(118,105,353,.02,.96,true);break;
  case 6:
   send(236,340,-11,.88,'tap');
   if(!under)echo(TX,TY,340,347,.53);
   hit(TX,TY,340,.55);break;
  case 7:
   send(175,340,-3,.9,'wave');hit(TX,TY,340,.51);
   if(!under)for(let h=0;h<3;h++)echo(103,105,340+h*72,476,.85-h*.12);
   break;
  case 8:
   wind(134,334,.62);chasm(172,321,816,true);rocks(111,271,.84,517,6);
   clawTrail(110,92,338,-.89,1.09);chips(111,143,308,.83,14,536);
   hit(111,68,340,.88);break;
  case 9:
   sand(240,151,116,1,14,1);wind(120,360,.95,189);
   if(!under)for(let j=-2;j<=2;j++)spark(121,101+j*9,PI,64-9*abs(j),1.75-abs(j)*.44,j%2===0?hot:light,pulse(t,241,318,398,477));
   hit(107,104,340,.82);break;
  case 10:
   wind(139,302,.57);clawTrail(105,110,340,.89,.73,true);hit(106,119,340,.62);
   if(!under)slash(110,98,474,.1,.7);
   hit(108,97,480,.56);clawTrail(112,88,620,-.95,.84);hit(110,69,620,.82);
   chips(114,140,523,.61,10);powerup();break;
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-14,14,-2][j];
    send(at-165,at,[13,8,.4][j],.87,'dart',h);
    hit(TX,TY+h,at,.52+j*.061)
   }break;
  case 12:siphon();break;
  case 13:
   send(175,340,6,1,'burst');hit(TX,TY,340,.76);
   if(!under){
    echo(100,104,340,521,1.33);echo(100,104,439,438,.94);
    for(let h=0;h<8;h++){
     const a=h*PI/4,u=pulse(t,371,516,541,774),r=15+42*R(t,362,662);
     local(100+r*cos(a),104+r*sin(a),u,()=>path('M-7 0L0 -3L15 0L0 3Z',light,hot,.7),.91,a)
    }
   }break;
  case 14:slam(true);break;
  case 21:
   hold(x-9,y-49,pulse(t,81,141,212,290),.73);wind(140,344,.53,152);
   sand(X,148,142,.7,11,1);
   if(!under){
    const f=pulse(t,249,333,384,494);
    for(let h of [0,1]){
     const start=poseAtTime(i,245,rad),end=poseAtTime(i,340,rad);
     const ax=h?start.fx:start.tx,ay=h?start.fy:start.ty;
     const bx=h?end.fx:end.tx,by=h?end.fy:end.ty;
     const v=R(t,245,340),y2=by+(148-by)*R(t,359,415);
     local(bx,y2,f,()=>{
      const a=ax-bx,b=ay-y2;
      g.scale(1,.31+.69*v);
      path('M'+a+' '+b+' Q-25 '+(b+7)+' 1 0 Q-10 '+(b+19)+' '+a+' '+b,col(fire,.79));
      path('M'+a+' '+b+' Q-21 '+(b+7)+' 1 0 Q-15 '+(b+14)+' '+a+' '+b,hot)
     });
    }
    blastRing(128,149,410,.97);
   }
   hit(106,103,340,1.08);
   if(under)echo(104,96,342,443,1.19);
   chips(120,134,351,.76,10);sand(122,148,413,.72,10);fissure(128,149,405,785,.76);break;
  case 15:ravine();break;
  case 16:guard(264,986);break;
  case 22:guard(-650,407);hit(X-(rad?79:63),102,0,.76);chips(X-63,147,17,.44,10,390);break;
  case 17:hit(X-33,92,0,.84);sand(X+14,152,200,.71,13,1);chips(X+5,149,213,.4,7,356);break;
  case 18:heal(340);break;
  case 19:applaud();break;
  case 20:fall();break;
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
