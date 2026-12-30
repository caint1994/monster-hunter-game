// Tremormaw • Standard and Radiant battle animation
window.ScanbornRemakes.register('Tremormaw', function(images){
'use strict';
const atlas={
 std:[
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
  {"name":"ready","src":"std2","rect":[5,349,285,322],"pivot":[144.76,177.0990099009901],"size":0.321656050955414,"pitch":0.34657039711191334,"edge":[-48.783,-55.678,46.87,45],"mouth":[-39.218,-14.4],"tip":[28.696,-39.57],"front":[-44.957,-18.427],"tail":[5.739,-51.651],"core":[-11.765,6.984],"back":[37.496,45]},
  {"name":"inhale","src":"std2","rect":[322,5,302,323],"pivot":[153.43000000000006,184.27358490566039],"size":0.33650793650793653,"pitch":0.3299319727891156,"edge":[-49.302,-60.663,47.368,45],"mouth":[-40.601,-38.474],"tip":[13.534,-2.549],"front":[-46.402,-46.927],"tail":[-3.867,-56.437],"core":[-12.18,-8.423],"back":[37.895,45]},
  {"name":"hiss","src":"std2","rect":[587,349,330,304],"pivot":[170.91999999999996,161.68041237113403],"size":0.3277027027027027,"pitch":0.3198757763975155,"edge":[-53.394,-51.672,49.286,45],"mouth":[-43.126,-2.369],"tip":[29.777,-43.939],"front":[-50.313,-13.003],"tail":[4.107,-46.839],"core":[-12.938,14.684],"back":[39.429,45]},
  {"name":"coil","src":"std2","rect":[648,676,315,268],"pivot":[160.05999999999995,118.55555555555557],"size":0.31153846153846154,"pitch":0.34527687296416937,"edge":[-53.884,-35.688,51.771,45],"mouth":[-42.262,21.6],"tip":[31.696,-16.323],"front":[-50.714,15.952],"tail":[2.113,-31.654],"core":[-12.679,30.024],"back":[41.417,45]},
  {"name":"slide","src":"std2","rect":[5,963,339,175],"pivot":[208.6,54.38461538461536],"size":0.38922155688622756,"pitch":0.41389728096676737,"edge":[-84.683,-19.611,51.903,45],"mouth":[-71.025,34.016],"tip":[20.488,-16.38],"front":[-79.22,26.909],"tail":[-28.683,-17.026],"core":[-21.307,37.97],"back":[41.522,45]},
  {"name":"lunge","src":"std2","rect":[349,963,351,156],"pivot":[229.72000000000003,43.58064516129036],"size":0.4189189189189189,"pitch":0.42565597667638483,"edge":[-96.079,-16.581,49.495,45],"mouth":[-82.977,19.136],"tip":[21.836,-10.423],"front":[-91.712,0.046],"tail":[-37.849,-14.734],"core":[-24.893,28.447],"back":[39.596,45]},
  {"name":"guard","src":"std2","rect":[365,676,278,277],"pivot":[138.5,140.42391304347825],"size":0.3420074349442379,"pitch":0.34814814814814815,"edge":[-46.826,-46.658,46.826,45],"mouth":[-40.27,3.754],"tip":[19.667,8.337],"front":[-39.334,-9.078],"tail":[2.81,-42.075],"core":[-12.081,18.602],"back":[37.461,45]},
  {"name":"roar","src":"std2","rect":[295,349,287,318],"pivot":[145.77999999999997,183.83333333333337],"size":0.34838709677419355,"pitch":0.3548387096774194,"edge":[-50.309,-62.652,48.336,45],"mouth":[-40.445,-45.427],"tip":[29.594,-40.045],"front":[-44.39,-57.269],"tail":[-16.77,-59.422],"core":[-12.133,-12.874],"back":[38.669,45]},
  {"name":"recoil","src":"std2","rect":[629,5,315,322],"pivot":[150.88,177.09900990099004],"size":0.321656050955414,"pitch":0.32247557003257327,"edge":[-47.365,-55.678,51.312,45],"mouth":[-20.722,-39.57],"tip":[27.63,-16.414],"front":[-26.643,-43.597],"tail":[2.96,-52.658],"core":[-6.217,-9.125],"back":[41.05,45]},
  {"name":"dive","src":"std2","rect":[5,676,355,282],"pivot":[197.76,152.4545454545455],"size":0.3613138686131387,"pitch":0.3573487031700288,"edge":[-69.24,-53.639,54.403,45],"mouth":[-53.166,33.163],"tip":[42.039,-50.68],"front":[-65.531,22.313],"tail":[9.891,-48.707],"core":[-15.95,37.425],"back":[43.522,45]},
  {"name":"triumph","src":"std2","rect":[5,5,312,339],"pivot":[155.5,204.47826086956525],"size":0.3474320241691843,"pitch":0.34210526315789475,"edge":[-51.829,-69.653,51.829,45],"mouth":[-31.097,-52.455],"tip":[29.024,-40.989],"front":[-34.207,-61.627],"tail":[-7.256,-60.48],"core":[-9.329,-17.371],"back":[41.463,45]},
  {"name":"fallen","src":"std2","rect":[705,963,360,118],"pivot":[179.5,3],"size":0.4090909090909091,"pitch":0.45170454545454547,"edge":[-79.274,0.409,79.274,45],"mouth":[-68.176,42.325],"tip":[76.103,26.272],"front":[-72.932,37.42],"tail":[-3.171,3.085],"core":[-20.453,43.288],"back":[63.419,45]},
  {"name":"snap","src":"std3","rect":[367,1014,344,239],"pivot":[218.4,111.70588235294116],"size":0.36796536796536794,"pitch":0.375,"edge":[-80.4,-39.632,45.225,45],"mouth":[-70.35,4.377],"tip":[23.869,-21.859],"front":[-76.631,-1.548],"tail":[-7.537,-36.247],"core":[-21.105,19.001],"back":[36.18,45]},
  {"name":"wind-up","src":"std3","rect":[682,357,305,329],"pivot":[149.03999999999996,193.86486486486487],"size":0.34579439252336447,"pitch":0.32996632996632996,"edge":[-47.858,-65.654,49.812,45],"mouth":[-33.208,-36.884],"tip":[31.254,-2.581],"front":[-37.115,-44.63],"tail":[4.884,-61.228],"core":[-9.962,-7.406],"back":[39.849,45]},
  {"name":"ram","src":"std3","rect":[716,1014,355,168],"pivot":[239.27999999999997,55.537313432835845],"size":0.41875,"pitch":0.4207492795389049,"edge":[-98.994,-21.581,46.585,45],"mouth":[-87.348,15.038],"tip":[23.293,-15.589],"front":[-93.171,8.38],"tail":[-29.116,-19.584],"core":[-26.204,25.825],"back":[37.268,45]},
  {"name":"jump","src":"std3","rect":[195,5,331,342],"pivot":[181.0999999999999,186.7],"size":0.2994011976047904,"pitch":0.3065015479876161,"edge":[-54.281,-54.701,44.412,45],"mouth":[-45.399,-28.778],"tip":[24.673,43.006],"front":[-50.334,-33.763],"tail":[-4.935,-50.713],"core":[-13.62,-2.218],"back":[35.53,45]},
  {"name":"tower","src":"std3","rect":[5,5,185,347],"pivot":[84.95999999999998,236.0625],"size":0.4247787610619469,"pitch":0.4293785310734463,"edge":[-34.762,-98.575,40.808,45],"mouth":[-23.427,-82.782],"tip":[18.893,0.492],"front":[-27.205,-94.268],"tail":[0,-88.525],"core":[-7.028,-36.78],"back":[32.647,45]},
  {"name":"uppercut","src":"std3","rect":[5,700,339,309],"pivot":[215.20000000000005,165.78571428571433],"size":0.32558139534883723,"pitch":0.3595166163141994,"edge":[-75.93,-52.674,42.711,45],"mouth":[-65.252,-38.023],"tip":[15.423,1.047],"front":[-67.625,-48.767],"tail":[-27.287,-43.884],"core":[-19.576,-8.135],"back":[34.168,45]},
  {"name":"lash","src":"std3","rect":[5,1014,357,266],"pivot":[244.12,140.0625],"size":0.37209302325581395,"pitch":0.39255014326647564,"edge":[-94.259,-50.628,42.348,45],"mouth":[-24.589,-20.983],"tip":[-91.527,-9.508],"front":[-32.786,-28.633],"tail":[6.83,-45.847],"core":[-7.377,2.771],"back":[33.879,45]},
  {"name":"land","src":"std3","rect":[680,700,349,297],"pivot":[208,144.21590909090912],"size":0.3044982698961938,"pitch":0.3460410557184751,"edge":[-70.592,-42.696,47.062,45],"mouth":[-63.533,41.492],"tip":[23.531,-42.696],"front":[-65.886,36.23],"tail":[-12.942,-22.526],"core":[-19.06,42.755],"back":[37.649,45]},
  {"name":"smash","src":"std3","rect":[336,357,341,330],"pivot":[223.11999999999998,184.3203883495146],"size":0.3198757763975155,"pitch":0.37237237237237236,"edge":[-81.594,-57.68,42.033,45],"mouth":[-28.434,-22.769],"tip":[-79.122,42.946],"front":[-37.088,-30.983],"tail":[-1.236,-54.6],"core":[-8.53,1.628],"back":[33.627,45]},
  {"name":"proud","src":"std3","rect":[531,5,296,341],"pivot":[147.5,201],"size":0.3333333333333333,"pitch":0.3333333333333333,"edge":[-47.833,-65.667,47.833,45],"mouth":[-34.44,-44.64],"tip":[25.83,-38],"front":[-39.223,-51.28],"tail":[-6.697,-61.24],"core":[-10.332,-12.37],"back":[38.267,45]},
  {"name":"cast","src":"std3","rect":[5,357,326,338],"pivot":[172.01,188.8252427184466],"size":0.31212121212121213,"pitch":0.31446540880503143,"edge":[-52.833,-57.688,46.852,45],"mouth":[-41.868,-22.774],"tip":[28.909,-33.043],"front":[-46.852,-36.123],"tail":[-6.978,-53.58],"core":[-12.56,1.625],"back":[37.482,45]},
  {"name":"buckle","src":"std3","rect":[349,700,326,309],"pivot":[172.01,138.81707317073165],"size":0.2724252491694352,"pitch":0.34591194968553457,"edge":[-58.117,-36.728,51.537,45],"mouth":[-48.248,1.684],"tip":[32.896,9.857],"front":[-52.634,-2.402],"tail":[-16.448,-34.276],"core":[-14.474,17.278],"back":[41.23,45]}
 ],
 rad:[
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
  {"name":"ready","src":"rad2","rect":[338,363,325,311],"pivot":[165.16,193.5],"size":0.39999999999999997,"pitch":0.36340694006309143,"edge":[-58.567,-75.8,56.27,45],"mouth":[-45.935,-40.768],"tip":[33.303,-57.68],"front":[-52.825,-50.432],"tail":[6.89,-72.176],"core":[-13.78,-9.892],"back":[45.016,45]},
  {"name":"inhale","src":"rad2","rect":[5,363,328,323],"pivot":[166.69000000000005,206.56132075471697],"size":0.4038095238095238,"pitch":0.36374999999999996,"edge":[-59.178,-81.796,56.858,45],"mouth":[-44.094,-61.509],"tip":[32.49,-6.986],"front":[-52.216,-67.849],"tail":[-10.443,-77.992],"core":[-13.228,-23.166],"back":[45.486,45]},
  {"name":"hiss","src":"rad2","rect":[668,363,332,296],"pivot":[175.19000000000005,179.659793814433],"size":0.4041666666666666,"pitch":0.3814814814814815,"edge":[-65.306,-70.996,57.913,45],"mouth":[-48.055,-21.118],"tip":[36.966,-61.716],"front":[-57.913,-37.357],"tail":[-1.232,-66.356],"core":[-14.417,2.685],"back":[46.33,45]},
  {"name":"coil","src":"rad2","rect":[635,691,326,253],"pivot":[165.67000000000007,134.57407407407408],"size":0.39673469387755106,"pitch":0.39999999999999997,"edge":[-64.668,-51.803,62.132,45],"mouth":[-50.72,11.119],"tip":[36.772,-37.283],"front":[-57.06,-0.498],"tail":[-3.804,-47.931],"core":[-15.216,23.316],"back":[49.706,45]},
  {"name":"slide","src":"rad2","rect":[5,986,341,154],"pivot":[209.84,64.76923076923072],"size":0.5342465753424658,"pitch":0.4936936936936937,"edge":[-101.622,-32.466,62.284,45],"mouth":[-85.231,27.183],"tip":[22.947,-23.17],"front":[-93.427,15.563],"tail":[-37.698,-29.367],"core":[-25.569,33.597],"back":[49.828,45]},
  {"name":"lunge","src":"rad2","rect":[351,986,363,151],"pivot":[237.64,59.508064516129025],"size":0.5202797202797202,"pitch":0.49352112676056337,"edge":[-115.306,-28.88,59.4,45],"mouth":[-99.583,6.583],"tip":[24.459,-14.843],"front":[-108.318,-16.32],"tail":[-47.171,-20.014],"core":[-29.875,20.413],"back":[47.52,45]},
  {"name":"guard","src":"rad2","rect":[354,691,276,270],"pivot":[137.5,158.2065217391305],"size":0.4213740458015267,"pitch":0.4208955223880597,"edge":[-56.19,-64.979,56.19,45],"mouth":[-46.075,-8.89],"tip":[38.209,-2.291],"front":[-49.447,-19.887],"tail":[2.248,-59.48],"core":[-13.823,10.511],"back":[44.952,45]},
  {"name":"roar","src":"rad2","rect":[330,5,318,342],"pivot":[161.58999999999992,221.02777777777783],"size":0.38802395209580837,"pitch":0.3832258064516129,"edge":[-60.393,-84.212,58.024,45],"mouth":[-46.183,-59.662],"tip":[37.893,-53.201],"front":[-50.919,-73.875],"tail":[-24.868,-80.336],"core":[-13.855,-21.983],"back":[46.419,45]},
  {"name":"recoil","src":"rad2","rect":[653,5,321,333],"pivot":[153.76,207.33168316831689],"size":0.3729230769230769,"pitch":0.3795527156549521,"edge":[-56.842,-75.827,61.579,45],"mouth":[-23.684,-55.286],"tip":[47.368,-40.787],"front":[-34.342,-62.536],"tail":[-9.474,-70.994],"core":[-7.105,-19.183],"back":[49.263,45]},
  {"name":"dive","src":"rad2","rect":[5,691,344,290],"pivot":[191.60000000000002,178.18181818181824],"size":0.42127659574468085,"pitch":0.4428571428571428,"edge":[-83.08,-73.379,65.277,45],"mouth":[-63.794,20.14],"tip":[41.54,0.016],"front":[-77.146,5.935],"tail":[13.352,-67.46],"core":[-19.138,29.09],"back":[52.222,45]},
  {"name":"triumph","src":"rad2","rect":[5,5,320,353],"pivot":[159.5,235.5],"size":0.4,"pitch":0.39999999999999997,"edge":[-62.2,-92.6,62.2,45],"mouth":[-28.612,-70.584],"tip":[55.98,-49.944],"front":[-36.076,-81.592],"tail":[-3.732,-84.344],"core":[-8.584,-28.974],"back":[49.76,45]},
  {"name":"fallen","src":"rad2","rect":[719,986,364,90],"pivot":[181.5,16.66666666666663],"size":0.6585365853658537,"pitch":0.5359550561797752,"edge":[-95.132,-8.341,95.132,45],"mouth":[-76.106,39.666],"tip":[93.229,40.199],"front":[-83.716,34.865],"tail":[3.805,-5.674],"core":[-22.832,41.586],"back":[76.106,45]},
  {"name":"snap","src":"rad3","rect":[370,1002,349,198],"pivot":[221.6,109.1764705882353],"size":0.5368421052631579,"pitch":0.44340175953079175,"edge":[-96.484,-56.463,54.272,45],"mouth":[-81.409,-12.834],"tip":[22.613,-29.068],"front":[-91.962,-20.951],"tail":[-19.598,-52.405],"core":[-24.423,7.986],"back":[43.418,45]},
  {"name":"wind-up","src":"rad3","rect":[5,366,321,331],"pivot":[156.88,216.87837837837836],"size":0.4123839009287925,"pitch":0.37571884984025555,"edge":[-57.44,-87.788,59.784,45],"mouth":[-30.478,-53.263],"tip":[33.995,3.836],"front":[-43.373,-65.214],"tail":[-7.033,-83.804],"core":[-9.143,-17.888],"back":[47.828,45]},
  {"name":"ram","src":"rad3","rect":[724,1002,364,163],"pivot":[245.39999999999998,71.24626865671641],"size":0.5187096774193548,"pitch":0.4921348314606741,"edge":[-118.801,-34.881,55.907,45],"mouth":[-103.078,9.852],"tip":[19.218,-18.905],"front":[-111.813,2.663],"tail":[-40.183,-31.686],"core":[-30.923,22.505],"back":[44.725,45]},
  {"name":"jump","src":"rad3","rect":[215,5,303,347],"pivot":[165.70000000000005,214.875],"size":0.35398230088495575,"pitch":0.40271186440677964,"edge":[-65.119,-74.646,53.279,45],"mouth":[-47.359,-44.735],"tip":[42.623,42.607],"front":[-59.199,-50.717],"tail":[-18.944,-71.057],"core":[-14.208,-12.43],"back":[42.623,45]},
  {"name":"tower","src":"rad3","rect":[5,5,205,356],"pivot":[94.16,260.375],"size":0.49655172413793097,"pitch":0.46294416243654823,"edge":[-41.739,-127.303,48.998,45],"mouth":[-21.777,-99.735],"tip":[24.499,-1.522],"front":[-34.48,-118.688],"tail":[2.722,-115.242],"core":[-6.533,-47.63],"back":[39.198,45]},
  {"name":"uppercut","src":"rad3","rect":[672,366,347,307],"pivot":[220.31999999999994,187.5867346938776],"size":0.39331103678929763,"pitch":0.4212389380530973,"edge":[-91.122,-72.207,51.256,45],"mouth":[-76.885,-51.109],"tip":[27.052,5.15],"front":[-84.003,-62.83],"tail":[-46.985,-62.83],"core":[-23.065,-16.51],"back":[41.005,45]},
  {"name":"lash","src":"rad3","rect":[5,1002,360,260],"pivot":[246.19000000000005,156.5625],"size":0.4571428571428571,"pitch":0.46704545454545454,"edge":[-113.114,-69.743,50.819,45],"mouth":[-22.951,-36.467],"tip":[-109.835,-21.551],"front":[-34.426,-47.942],"tail":[9.836,-66.301],"core":[-6.885,-7.139],"back":[40.655,45]},
  {"name":"land","src":"rad3","rect":[365,702,348,280],"pivot":[207.4000000000001,159.09090909090912],"size":0.388235294117647,"pitch":0.4164705882352941,"edge":[-84.71,-60.212,56.473,45],"mouth":[-70.592,33.427],"tip":[24.001,-45.482],"front":[-77.651,25.01],"tail":[-18.354,-27.596],"core":[-21.178,37.593],"back":[45.179,45]},
  {"name":"smash","src":"rad3","rect":[5,702,355,295],"pivot":[232.35999999999999,185.50970873786412],"size":0.4306620209059233,"pitch":0.42881844380403455,"edge":[-97.925,-78.169,50.446,45],"mouth":[-35.609,-35.06],"tip":[-94.958,42.537],"front":[-44.511,-47.377],"tail":[0,-74.474],"core":[-10.683,-6.238],"back":[40.357,45]},
  {"name":"proud","src":"rad3","rect":[523,5,320,337],"pivot":[159.5,220.85135135135135],"size":0.40486322188449847,"pitch":0.3692307692307692,"edge":[-57.415,-87.795,57.415,45],"mouth":[-40.191,-58.58],"tip":[31.004,-47.957],"front":[-50.526,-66.548],"tail":[-13.78,-83.811],"core":[-12.057,-21.291],"back":[45.932,45]},
  {"name":"cast","src":"rad3","rect":[331,366,336,319],"pivot":[177.30999999999995,200.77184466019412],"size":0.397427652733119,"pitch":0.36585365853658536,"edge":[-63.406,-78.203,56.228,45],"mouth":[-43.068,-36.314],"tip":[33.498,-41.242],"front":[-53.835,-51.098],"tail":[-8.374,-74.506],"core":[-12.92,-7.041],"back":[44.982,45]},
  {"name":"buckle","src":"rad3","rect":[718,702,341,278],"pivot":[179.96000000000004,149.52439024390242],"size":0.3644444444444444,"pitch":0.3963963963963964,"edge":[-69.75,-53.036,61.854,45],"mouth":[-55.274,-3.037],"tip":[36.849,9.707],"front":[-63.17,-10.88],"tail":[-17.108,-50.094],"core":[-16.582,14.256],"back":[49.483,45]}
 ]
};
// Every numbered cel is a separate drawing. The neck, body coils, tail and
// mouth all change together. Only the character root travels on the stage.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=244,Y=106,TX=112,TY=102,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Tremor Claw","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Seismic Wave","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Seismic Fury","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Earth Siphon","ms":2120,"pre":320,"impact":660,"aliases":["Soul Drain"]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Seismic Collapse","ms":2040,"pre":320,"impact":660,"aliases":["Titan Crash"]},
  {"i":15,"name":"Continental Rupture","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Coil Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];
const takes={};
// Each path key gives the elapsed milliseconds, horizontal shift, height and
// arc height added while travelling to this key. Grounded keys hold y=151.
function move(id,poses,...path){takes[id]={poses,path:[[0,0,0],...path]}}
// Tremor Claw. Tighten the coil before unfurling the pointed tail in an arc.
move(1,[19,48,21,112,22,175,23,242,32,291,37,454,39,571,22,663,23,841,21,993,19],
 [105,4,0],[225,-21,0],[332,-54,0],[457,-52,0],[571,-44,0],[872,0,0]);
move(2,[19,53,22,117,32,172,39,419,22,559,21,740,19],[102,3,0],[197,-7,0],[466,-7,0],[724,0,0]);
// Quick Jab is a bite. Signal Tap below is one flick of the raised tail.
move(3,[19,57,22,145,21,218,24,319,31,402,21,537,22,692,19],
 [122,3,0],[245,-18,0],[330,-49,0],[407,-49,0],[657,0,0]);
move(4,[19,44,22,105,34,231,28,340,38,505,22,586,23,833,21,989,19],
 [96,0,0],[340,-72,0,28],[503,-72,0],[586,-68,0],[842,0,0]);
move(5,[19,61,21,112,22,181,32,250,23,292,33,477,31,566,22,629,23,875,21,1040,19],
 [138,8,0],[238,-11,0],[337,-50,0,6],[468,-54,0],[594,-48,0],[869,0,0]);
move(6,[19,65,20,144,32,204,37,345,39,453,22,577,20,744,19],
 [132,6,0],[234,13,0],[388,2,0],[631,0,0]);
move(7,[19,53,22,112,21,164,41,401,21,523,20,699,19],
 [100,2,0],[182,-5,0],[412,-6,0],[673,0,0]);
// Three connected strikes. Boost is shown for the successful first use.
move(8,[19,46,22,126,23,199,32,283,37,394,24,464,31,529,22,585,36,694,23,792,26,997,40,1150,20,1310,19],
 [105,5,0],[199,-31,0],[332,-56,0],[399,-43,0],[477,-55,0],[542,-48,0],[621,-59,0],[685,-51,0],[833,0,0]);
move(9,[19,46,22,128,23,203,24,322,31,427,23,532,22,604,23,761,21,898,19],
 [102,9,0],[215,-4,0],[314,-67,4,6],[392,-74,0],[478,-64,0],[568,-49,0],[769,0,0]);
// Two-stage headbutt to split a guard.
move(10,[19,50,21,122,22,178,32,265,23,303,33,427,36,562,22,657,23,861,20,979,19],
 [144,6,0],[223,-13,0],[337,-54,0],[410,-54,0],[510,-61,0],[610,-55,0],[850,0,0]);
move(11,[19,40,22,108,21,158,41,223,21,272,41,335,21,382,41,526,21,647,20,805,19],
 [115,2,0],[175,-12,0],[235,1,0],[285,-11,0],[349,0,0],[395,-14,0],[737,0,0]);
move(12,[19,53,21,127,22,213,38,447,22,572,21,696,40,988,20,1221,19],
 [171,-7,0],[449,-7,0],[730,0,0]);
move(13,[19,46,22,103,32,169,41,311,26,508,21,680,20,864,19],
 [98,5,0],[179,-6,0],[352,4,0],[681,0,0]);
// Seismic Collapse goes higher than Surge Slam and holds the landing.
move(14,[19,37,22,74,32,114,35,184,34,249,28,340,38,614,22,732,23,903,32,1086,21,1263,19],
 [172,3,0],[244,-38,41,10],[340,-74,0,4],[601,-74,0],[735,-62,0],[995,0,0]);
// The tail comes down vertically, leaving the head free to roar.
move(21,[19,52,21,93,22,166,32,239,37,309,39,528,22,663,23,881,21,1068,19],
 [131,8,0],[243,-30,0],[328,-55,0],[529,-55,0],[680,-41,0],[910,0,0]);
// Continental Rupture. The coiled spring rises, plunges into the floor,
// then forces a ridge of rock up through the target as Tremormaw roars.
move(15,[19,93,21,219,22,364,32,503,40,601,35,818,34,907,28,1000,38,1432,22,1584,21,1710,32,1847,36,1984,26,2326,41,2519,21,2664,22,2839,40,3160,20,3421,19],
 [161,3,0],[325,3,0],[628,0,0],[803,0,0],[1000,-18,0,14],[1405,-18,0],[1628,-11,0],[1859,2,0],[2067,-13,0],[2352,-12,0],[2643,-6,0],[2899,0,0]);
move(16,[19,54,21,117,22,222,25,990,22,1104,20,1293,19],
 [105,2,0],[210,-4,0],[984,-4,0],[1157,0,0]);
move(22,[25,419,22,534,21,770,19],[93,7,0],[323,1,0],[593,0,0]);
move(17,[27,216,42,353,22,534,21,721,20,862,19],[171,16,2,3],[300,14,0],[571,6,0],[841,0,0]);
move(18,[19,86,21,162,22,305,20,518,40,960,20,1232,19]);
move(19,[19,98,21,205,22,342,32,509,40,627,26,742,29,1579,26,1764,40,2312,20,2550,40],
 [337,0,0],[522,0,0,8],[1576,0,0],[1952,0,0]);
move(20,[27,172,21,347,22,515,42,870,23,1010,30],[160,10,2,1],[350,6,0],[541,3,0],[825,2,0],[1010,-4,0],[1202,-5,0]);
function sample(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std;
 let k=19,x=X,y=Y;
 if(!i){
  const time=mod(t,2300);
  k=poseAt([19,513,20,1075,19,1574,21,1930,19],time);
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
 const box=[x-px*p.pitch,y-py*p.size,w*p.pitch,h*p.size];
 const lift=Y-y;
 if(!clean){
  g.save();g.translate(x,151);g.scale(1,.17);
  const size=((i===20&&k===30?71:45)-lift*.33)*(rad?1.2:1);
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#020511dc');sh.addColorStop(1,'#02051100');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 g.drawImage(images[p.src],...p.rect,...box);
}

const silhouettes=new WeakMap();
// Each form owns both paint passes. All effects track the current drawing's
// jaws, tail or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fff2bb','#ffbe68','#f47b21','#a94520','#422020'],
 ['#ffffff','#fff1e0','#ff96a3','#f5234c','#ad1539','#411321']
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=sample(i,tn,rad);positions.push([q.x+13,q.y-4])}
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
 const ore=rad?['#471527','#93253b','#d79781','#ffe2bb','#fffbe2']:['#512419','#995322','#c5853f','#f2bc68','#ffdb98'];
 const gild=rad?'#fff3d7':'#fff3c7';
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
  const launch=sample(i,from,rad),u=C((t-from)/(to-from));
  const a=1-R(t,to,to+48);
  const v=kind==="tap"?launch.tx:launch.mx;
  const b=kind==="tap"?launch.ty:launch.my;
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
  const focus=sample(i,770,rad);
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
 // A cluster of sharp plates follows the fault. Each plate has its own
 // speed, inclination and fracture time. The red and ivory plates are
 // shaped like the Radiant serpent's fangs.
 function pinnacle(x0,y0,h,w,lean,u,fade,idx){
  if(u<=0||fade>.994)return;
  const mat=rad?['#5a0e23','#ae4051','#dba48b','#f6dbb8','#fff5d9']:['#4e1d17','#93441d','#c36e35','#e49a4e','#ffc778'];
  const [ink,side,mid,lit,tip]=mat;
  const up=(1-(1-u)**3)*(1-fade**1.7);
  const bleed=1-fade;
  local(x0,y0,C(bleed*2.6)*C(u*6),()=>{
   const s=idx%2===0?1:-1;
   const l=lean+(idx%2?1:-1)*14*fade;
   const x=(v,z)=>[v*w*s+l*z,-z*h*up].join(' ');
   const face=(nodes,c,outline=null,stroke=.65)=>path('M'+nodes.map(p=>x(p[0],p[1])).join('L')+'Z',c,outline,stroke);
   const peak=[.035,1],hook=rad?[.76,.7]:[.74,.85],edge0=rad?[-.53,.61]:[-.67,.78];
   face([[-1,0],[-.96,.27],edge0,peak,hook,[.9,.51],[.66,.37],[.91,.29],[1,.025],[.16,-.027]],side,ink,1.4);
   face([[-.99,.02],[-.95,.27],edge0,peak,[-.16,.62],[-.28,.4],[-.16,.24],[-.64,.055]],mid);
   face([[-.41,.07],[-.01,.29],[-.26,.4],peak,hook,[.52,.62],[.27,.52],[.39,.36],[.17,.27],[.27,.052]],lit);
   face([[-.95,.27],edge0,peak,[-.39,.61]],tip);
   face([peak,hook,[.35,.6]],tip);
   face([[.26,.52],[.52,.62],hook,[.85,.51],[.66,.37]],mid);
   face([[-.66,.03],[-.19,.24],[-.3,.42],[.036,.87],[.04,.41],[.28,.32],[.05,.28],[-.33,.02]],ink);
   face([[-.54,.08],[-.16,.25],[-.24,.42],[.02,.83],[-.04,.41],[.19,.32],[-.014,.28]],fire);
   face([[-.16,.32],[-.23,.42],[.025,.8],[-.09,.4]],hot);
   face([[.14,.35],[.61,.2],[.75,.26],[.6,.16]],edge);
   face([[-.92,.32],edge0,peak,[-.39,.65]],col(white,.27));
   if(rad){
    face([[.33,.06],[.47,.29],[.34,.47],[.57,.39],[.59,.26],[.89,.06]],'#972435');
    face([[.4,.09],[.51,.26],[.40,.44],[.55,.29],[.65,.15]],'#ff4860');
   }
   const v=pulse(t,1810,2030,2120,2310);
   if(v){glow(l*.45,-h*up*.47,w*1.45,fire,.46*v);star(l,-h*up,5*v,.94,hot)}
  })
 }
 function rupture(){
  const q=pulse(t,202,608,725,989),crush=pulse(t,935,1000,1040,1337);
  const rumble=pulse(t,1210,1734,2186,2664),force=pulse(t,1740,2016,2060,2308);
  if(under){
   if(q){
    glow(x,99,113,fire,.41*q);
    for(let n=0;n<29;n++){
     const p=prng(n+37),a=mod(t/671+prng(n),1),d=(n%2?1:-1),iv=sin(PI*a);
     const xx=X+d*(28+30*p+23*(1-a)),yy=152-a*(82+75*p);
     if(n%3)shard(xx,yy,(1.5+p*4.5)*iv,n*1.31+t*.0032,q);
     else spark(xx,yy,-1.6,28*iv,1.18,light,q*.91);
    }
    for(let j=0;j<3;j++){const a=mod(t/653+j/3,1);ring(x,151-a*7,40+29*a,7+6*a,col(gild,q*(1-a)),1.49)}
   }
   if(crush){
    for(let j=-3;j<=3;j++){
     let xx=199+j*12;
     spark(xx,137-abs(j)*6,1.67+.039*j,98*crush,2.7-abs(j)*.69,j%2?hot:light,.87*crush)
    }
   }
  }
  if(!under){
   if(t>=393&&t<=817){
    const z=R(t,385,657)*(1-R(t,721,819));
    star(mx,my,9*z,z,hot,.33);glow(mx,my,24,light,.36*z);
   }
   blastRing(191,149,1000,1.18);
   blastRing(191,149,1100,.84);
  }
  hit(189,143,1000,.88);
  chips(198,144,998,1,17,475);sand(193,152,989,.94,17);fissure(193,151,980,1728,.87);
  chasm(1080,1681,2820);
  if(under&&rumble){
   const f=R(t,1461,1795);
   glow(96,133,106,fire,.65*rumble);
   ring(96,151,71*f,14*f,col(gild,.86*rumble),1.6);
   for(let n=0;n<34;n++){
    const v=mod(t/423+prng(n+91),1),r=prng(n+7),d=n%2===0?1:-1;
    const xx=96+d*(24+42*r),yy=148-v*(77+54*r);
    spark(xx,yy,-1.57+d*.21,6+22*r,1.13,light,sin(PI*v)*rumble);
   }
  }
  fissure(96,150,1581,2764,1.19);
  // Rear ridge, front teeth and a central, piercing thrust.
  const ridge=under?[[0,139,22,-8,1865],[-28,116,17,-21,1767],[27,126,18,13,1785],[-49,84,14,-21,1680],[50,91,16,24,1665]]
   :[[-46,64,13,-8,1701],[45,71,14,13,1755],[-24,46,14,-16,1837],[27,51,14,17,1811],[-9,36,12,-4,1872],[11,42,11,6,1879]];
  for(const [n,[d,h,w,bend,start]] of ridge.entries()){
    const v=C((t-start)/(2043-start)),fall=R(t,2142+31*(n%3),2521+39*(n%3));
    pinnacle(96+d,under?150:155,h,w,bend,v,fall,n);
  }
  for(const sign of [-1,1]){
   chips(96+sign*47,149,1680,.85,9,505);sand(96+sign*44,147,1721,.68,12,sign,489);
   chips(96+sign*26,145,2203,1,15,531);sand(96+sign*27,150,2320,.97,15,sign,535);
  }
  if(under){
   echo(96,104,2047,583,rad?1.94:1.59);
  }else{
   if(force){
    local(96,97,force,()=>{
     path('M-11 43L1 17L-7 6L4 -13L-4 -23L9 -47L0 -24L10 -14L0 5L7 15Z',fire,hot,1.5);
     star(0,0,28,force,hot,.22);glow(0,0,24,white,.48);
    });
    for(let sign of [-1,1])for(let j=0;j<3;j++){
     const f=C((t-1860-40*j)/410);
     ring(96,147,27+89*f,7+21*f,col(j===1?light:gild,sin(PI*f)*force),rad?2.5:1.45,sign>0?-.35:PI-.35,sign>0?.69:PI+.69)
    }
   }
   const roar=pulse(t,1963,2060,2184,2350);
   if(roar)for(let k=0;k<3;k++){
    const v=C((t-1975-k*74)/269);
    ring(mx,my,12+36*v,10+36*v,col(gild,sin(PI*v)*roar),2*(1-v),2.29,4.14);
   }
   blastRing(96,151,2050,rad?1.71:1.41);blastRing(96,151,2131,rad?1.28:1.07);
   const v=pulse(t,2290,2470,2599,2862);
   for(let k=0;k<16;k++)shard(36+k*8,149+5*sin(k*9),v*(3+6*prng(k+97)),k+.4,v,.45+.42*prng(k+10));
  }
  hit(96,96,2050,1.33);chips(97,116,2033,1.22,25,772);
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
  wind(huge?166:108,320,a*.73,132);
  if(huge){sand(X,150,182,.69,9);chips(X,149,183,.58,9,279)}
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
 // Separate contact markers for the tip of a tail, close of the jaws
 // and impact of the armoured snout. Arcs taper after the strike.
 function bite(at,amount=1,rise=false){
   const a=sample(i,at,rad),px=a.mx,py=a.my,ang=rise?-.69:0;
   const close=R(t,at-76,at),alpha=pulse(t,at-86,at-30,at+23,at+194);
   if(!under&&alpha) local(px,py,alpha,()=>{
    for(const d of [-1,1]){
     g.save();g.scale(1,d);g.translate(0,(1-close)*16);
     path('M-18 1Q-12 19 13 19L22 12Q-4 18 -18 1Z',fire,light,1);
     path('M-17 3Q-9 16 16 16Q-6 12 -17 3Z',hot);
     for(let k=-1;k<=1;k++){
      local(k*9,14+2*k,1,()=>path('M-2.5 0L1 -9L3 1Z',hot,fire,.6),k?1:.66,-.18)
     }
     g.restore()
    }
   },amount,ang);
   hit(px,py,at,.77*amount);
 }
 function sweep(at,power){
   const a=sample(i,at,rad),ax=a.tx,ay=a.ty;
   const start=at-98,v=R(t,start,at),q=pulse(t,start,at-16,at+33,at+201);
   if(!under&&q) local(ax+(1-v)*73,ay+(1-v)*17,q,()=>{
    g.rotate((1-v)*.48);
    path('M-28 -16 Q-8 38 109 19 Q-7 31 -28 -16Z',col(fire,.88));
    path('M-23 -17 Q-8 16 87 22 Q-2 21 -23 -17Z',hot);
    path('M-18 -12 Q6 5 50 9 L16 9 L28 13 Q-3 8 -18 -12Z',light);
    star(-4,0,6,q,white,t*.004);
   },power);
   hit(ax,ay,at,.85*power);
   chips(ax-2,ay+8,at,.67*power,8,356);
 }
 function hammer(){
   const impact=sample(i,340,rad);
   const a=impact.tx,b=impact.ty;
   const q=pulse(t,231,328,394,564);
   if(!under&&q){
    local(a,b-39*(1-R(t,248,340)),q,()=>{
     const u=1-R(t,397,550);g.scale(1,.34+.66*u);
     path('M4 0Q-47 -108 97 -118Q-16 -90 4 0Z',col(fire,.77));
     path('M3 -3Q-29 -99 92 -117Q-14 -93 3 -3Z',hot);
     path('M8 -17Q2 -68 54 -101L36 -79L41 -83Q8 -53 8 -17Z',light);
     path('M-8 -11Q-31 -75 28 -99Q-26 -58 -8 -11Z',light);
    });
   }
   if(!under)blastRing(a,151,340,1.15);
   chips(a,140,340,1,14);sand(a,150,341,.86,13);
   hit(a,136,340,1.14);fissure(a,150,326,879,1.15);
   rocks(a-4,347,.65,532,5)
 }
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:break;
  case 1:
   wind(125,324,.48,110);sand(X,148,123,.63,8,1);
   sweep(340,1);break;
  case 2:{
   const a=sample(2,185,rad),origin=a.tx;
   if(!under)blastRing(origin,151,175,.61);
   for(let k=0;k<6;k++){
    const v=pulse(t,162+k*28,215+k*28,329+k*27,500+k*30);
    if(!v)continue;
    const xx=mix(origin,99,k/5);
    if(under)pinnacle(xx,150,19+k*9,9+k*.76,-7-k*2,v,0,k);
    chips(xx,147,183+k*28,.34,4,286);
   }
   hit(TX,126,340,.78);sand(117,150,325,.67,12);chips(114,145,325,.61,9,395);break}
  case 3:
   wind(165,344,.4,102);bite(340,.79);break;
  case 4:slam(false);break;
  case 5:{
   wind(168,369,.74,129);
   const h=sample(i,340,rad);
   const q=pulse(t,207,303,350,566),t0=R(t,265,352);
   if(under&&q)local(h.fx+4,h.fy,q,()=>{
     const dx=22-23*t0;
     path('M'+(-39+dx)+' 0 L48 -21 L22 0 L48 19Z',col(fire,.6));
     path('M'+(-39+dx)+' 0 L42 -12 L15 0 L42 11Z',gild);
     path('M-40 0L5 -4L28 0L5 4Z',white)
   });
   if(!under){
    const f=R(t,328,610);
    ring(126-f*58,103,9+5*f,23+16*f,col(hot,q),1.64);
    ring(131-f*53,103,8+3*f,19+17*f,col(fire,q),2);
   }
   hit(h.fx,h.fy,340,.86);chips(110,118,341,.68,10);
   if(!under)for(let j=-1;j<=1;j++)spark(h.fx-2,h.fy+6*j,PI+.07*j,48-13*abs(j),1.81-abs(j)*.63,j?light:white,pulse(t,254,329,371,464));
   break}
  case 6:
   send(236,340,-15,.87,'tap');
   if(!under){const p=sample(i,236,rad);star(p.tx,p.ty,10,pulse(t,184,236,250,327),hot);echo(TX,TY,340,347,.5)}
   hit(TX,TY,340,.52);break;
  case 7:
   send(175,340,-4,.91,'wave');hit(TX,TY,340,.53);
   if(!under)for(let h=0;h<3;h++)echo(103,105,340+h*72,476,.85-h*.12);
   break;
  case 8:
   wind(124,304,.46);sweep(340,.75);bite(480,.76);bite(620,.93,true);
   if(!under)slash(110,90,621,-.85,.92);
   chips(115,143,560,.8,14,442);powerup();break;
  case 9:{
   const b=sample(i,340,rad);
   sand(239,151,117,.94,12,1);wind(117,340,1,178);
   if(!under)for(let j=-2;j<=2;j++)spark(b.mx+7,b.my+j*7,PI,69-10*abs(j),1.77-abs(j)*.48,j%2===0?hot:light,pulse(t,237,318,382,453));
   bite(340,.86);break}
  case 10:{
   const b=sample(i,340,rad);
   wind(132,306,.52);split(340,true);hit(b.fx,b.fy,340,.95);
   if(!under)slash(b.fx,97,349,1.27,.82);
   chips(109,144,347,.72,13);break}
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
  case 21:hammer();break;
  case 15:rupture();break;
  case 16:guard(264,986);break;
  case 22:guard(-650,407);hit(X-(rad?79:63),102,0,.76);chips(X-63,147,17,.44,10,390);break;
  case 17:hit(X-34,76,0,.84);sand(X+13,152,196,.7,14,1);chips(X+5,149,213,.4,7,356);break;
  case 18:heal(340);break;
  case 19:applaud();break;
  case 20:fall();break;
 }
 g.restore()
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// The battle clock includes the lead-in. Internal effect samples use local action time.
function frame(i,ms,rad,signalTaken){
 const state=sample(i,ms-actions[i].pre,rad,signalTaken);
 state.pose=state.p.name;
 return state;
}
return {X,ground,actions,sample:frame,drawBody,effects};
});
