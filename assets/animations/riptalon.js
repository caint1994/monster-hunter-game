// Riptalon • Standard and Radiant battle animation
window.ScanbornRemakes.register('Riptalon', function(images){
'use strict';
const atlas={std:[
  {"name":"alert","rect":[3,3,442,410],"src":"std","size":0.2692307692307692,"mouth":[-41.731,-22.846],"tip":[-36.346,38],"front":[-29.615,42.577],"back":[25.846,45],"tail":[52.5,7.577],"pivot":[162,241.85714285714286],"edge":[-43.615,-65.115,75.115,45]},
  {"name":"coil","rect":[451,3,442,209],"src":"std","size":0.30995475113122173,"mouth":[-58.891,27.023],"tip":[-41.224,39.111],"front":[-34.095,41.281],"back":[18.597,45],"tail":[52.072,22.993],"pivot":[199,62.81751824817519],"edge":[-61.681,-19.471,75.009,45]},
  {"name":"leap","rect":[899,3,442,239],"src":"std","size":0.3190045248868778,"mouth":[-63.482,20.437],"tip":[32.538,45],"front":[32.538,45],"back":[42.109,38.62],"tail":[55.507,13.419],"pivot":[207,96.93617021276594],"edge":[-66.034,-30.923,74.647,45]},
  {"name":"snap","rect":[1347,3,442,322],"src":"std","size":0.31221719457013575,"mouth":[-46.52,0.041],"tip":[-57.76,29.701],"front":[-50.891,40.005],"back":[42.149,45],"tail":[54.95,9.719],"pivot":[186,176.8695652173913],"edge":[-58.072,-55.222,79.615,45]},
  {"name":"clamp","rect":[1795,3,442,322],"src":"std","size":0.31221719457013575,"mouth":[-48.394,-1.833],"tip":[-57.76,29.701],"front":[-50.891,40.005],"back":[42.149,45],"tail":[54.95,9.719],"pivot":[186,176.8695652173913],"edge":[-58.072,-55.222,79.615,45]},
  {"name":"rake","rect":[3,451,442,351],"src":"std","size":0.2918552036199095,"mouth":[-30.645,-1.405],"tip":[-62.749,20.484],"front":[-51.95,32.158],"back":[-8.172,45],"tail":[39.984,37.12],"pivot":[218,167.8139534883721],"edge":[-63.624,-48.977,65.084,53.172]},
  {"name":"brace","rect":[451,451,442,363],"src":"std","size":0.28054298642533937,"mouth":[-47.131,22.837],"tip":[-39.837,37.986],"front":[-32.824,42.195],"back":[26.371,45],"tail":[54.145,15.262],"pivot":[182,201.59677419354838],"edge":[-51.059,-56.557,72.661,45]},
  {"name":"shield","rect":[899,451,442,357],"src":"std","size":0.28054298642533937,"mouth":[-32.824,23.679],"tip":[-40.679,37.706],"front":[-32.824,41.914],"back":[27.774,45],"tail":[54.986,13.579],"pivot":[176,195.59677419354838],"edge":[-49.376,-54.873,74.344,45]},
  {"name":"recoil","rect":[1347,451,442,432],"src":"std","size":0.2669683257918552,"mouth":[-33.905,-26.814],"tip":[-34.439,38.326],"front":[-27.498,42.33],"back":[28.032,45],"tail":[53.127,23.376],"pivot":[150,262.4406779661017],"edge":[-40.045,-70.063,77.688,45]},
  {"name":"proud","rect":[1795,451,442,425],"src":"std","size":0.26018099547511314,"mouth":[-39.287,-37.738],"tip":[-35.385,36.934],"front":[-27.839,41.097],"back":[28.36,45],"tail":[53.337,16.12],"pivot":[160,251.0434782608696],"edge":[-41.629,-65.317,73.111,45]},
  {"name":"cheer","rect":[3,899,442,419],"src":"std","size":0.26244343891402716,"mouth":[-31.231,-27.959],"tip":[-33.855,36.864],"front":[-27.557,40.538],"back":[26.244,45],"tail":[46.977,22.43],"pivot":[165,246.5344827586207],"edge":[-43.303,-64.701,72.434,45]},
  {"name":"rest","rect":[451,899,442,162],"src":"std","size":0.3054298642533937,"mouth":[-51.618,43.167],"tip":[-25.656,43.778],"front":[-16.493,45],"back":[10.995,45],"tail":[58.948,35.837],"pivot":[177,13.666666666666686],"edge":[-54.061,-4.174,80.633,45]},
  {"name":"charge","rect":[899,899,439,442],"src":"std","size":0.2528473804100228,"mouth":[-41.72,-33.13],"tip":[-32.364,39.943],"front":[-27.308,43.23],"back":[28.572,45],"tail":[45.513,16.934],"pivot":[177,263.02702702702703],"edge":[-44.754,-66.506,65.993,45]},
  {"name":"release","rect":[1347,899,442,322],"src":"std","size":0.29411764705882354,"mouth":[-51.765,-2.353],"tip":[-38.529,40],"front":[-31.765,42.941],"back":[32.059,45],"tail":[53.529,16.176],"pivot":[198,168],"edge":[-58.235,-49.412,71.471,45]},
  {"name":"jump","rect":[1795,899,426,442],"src":"std","size":0.2535211267605634,"mouth":[-38.789,-31.056],"tip":[-18,34.606],"front":[-11.408,38.662],"back":[9.634,45],"tail":[43.352,16.352],"pivot":[174,263.5],"edge":[-44.113,-66.803,63.634,45]},
  {"name":"dive","rect":[3,1347,442,377],"src":"std","size":0.2692307692307692,"mouth":[-41.731,43.654],"tip":[-2.692,42.038],"front":[-2.692,42.038],"back":[9.692,45],"tail":[50.077,-27.962],"pivot":[191,192.85714285714286],"edge":[-51.423,-51.923,67.308,49.308]},
  {"name":"strike","rect":[451,1347,442,347],"src":"std","size":0.3009049773755656,"mouth":[-33.1,-10.667],"tip":[-63.491,16.715],"front":[-56.871,27.848],"back":[-27.382,45],"tail":[46.64,21.529],"pivot":[212,196.45112781954887],"edge":[-63.792,-59.113,68.907,45]},
  {"name":"landing","rect":[899,1347,442,407],"src":"std","size":0.27828054298642535,"mouth":[-44.525,28.86],"tip":[-40.072,40.826],"front":[-33.394,43.33],"back":[32.559,45],"tail":[55.934,-45.441],"pivot":[185,244.2926829268293],"edge":[-51.482,-67.982,71.24,45]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.2669683257918552,"mouth":[-40.846,-5.991],"tip":[-37.109,31.118],"front":[-28.566,38.059],"back":[26.43,45],"tail":[46.452,13.231],"pivot":[187,268.4406779661017],"edge":[-49.122,-70.597,67.276,45]},
  {"name":"ready-stance","rect":[4,4,324,338],"src":"std2","size":0.341,"mouth":[-39.897,-6.491],"tip":[-35.805,21.812],"front":[-27.28,41.249],"back":[26.939,45],"tail":[54.56,11.582],"pivot":[134,201.03519061583577],"edge":[-44.33,-67.189,63.085,45]},
  {"name":"inhale","rect":[332,4,309,342],"src":"std2","size":0.344,"mouth":[-37.152,-20.36],"tip":[-39.216,18.168],"front":[-27.176,41.216],"back":[26.144,45],"tail":[53.32,6.816],"pivot":[124,206.1860465116279],"edge":[-41.28,-69.896,61.92,45]},
  {"name":"exhale","rect":[645,4,322,326],"src":"std2","size":0.342,"mouth":[-39.672,-0.486],"tip":[-36.594,23.454],"front":[-27.36,41.238],"back":[27.018,45],"tail":[48.564,20.376],"pivot":[136,189.42105263157896],"edge":[-45.144,-63.414,61.902,45]},
  {"name":"low-crouch","rect":[971,4,356,277],"src":"std2","size":0.354,"mouth":[-47.082,11.016],"tip":[-19.824,20.574],"front":[-26.196,44.292],"back":[23.364,45],"tail":[58.764,19.158],"pivot":[150,144.88135593220338],"edge":[-51.684,-49.872,71.154,44.646]},
  {"name":"open-bite","rect":[4,350,348,317],"src":"std2","size":0.368,"mouth":[-50.416,-7.256],"tip":[-45.632,21.448],"front":[-29.44,40.584],"back":[44.528,45],"tail":[58.512,-35.224],"pivot":[158,189.7173913043478],"edge":[-56.672,-68.344,68.08,45]},
  {"name":"talon-jab","rect":[356,350,336,340],"src":"std2","size":0.357,"mouth":[-32.844,-32.826],"tip":[-63.903,-12.834],"front":[-63.546,-9.978],"back":[4.998,45],"tail":[35.7,10.371],"pivot":[184,208.94957983193277],"edge":[-64.26,-73.167,52.479,45]},
  {"name":"fin-slice","rect":[696,350,366,291],"src":"std2","size":0.367,"mouth":[-48.077,1.327],"tip":[-65.326,21.145],"front":[-37.801,42.431],"back":[42.572,45],"tail":[49.912,-0.508],"pivot":[184,163.3841961852861],"edge":[-66.06,-58.494,64.592,45]},
  {"name":"wave-cast","rect":[1066,350,348,331],"src":"std2","size":0.355,"mouth":[-46.15,-11.8],"tip":[-42.245,21.57],"front":[-32.66,41.095],"back":[34.79,45],"tail":[53.605,1.335],"pivot":[149,199.2394366197183],"edge":[-51.475,-69.31,68.87,45]},
  {"name":"soaring","rect":[4,694,311,273],"src":"std2","size":0.367,"mouth":[-34.131,-29.501],"tip":[-47.343,6.465],"front":[-16.882,35.825],"back":[6.973,37.66],"tail":[46.609,28.852],"pivot":[138,146.3841961852861],"edge":[-49.178,-52.255,61.656,44.633]},
  {"name":"plunge","rect":[319,694,360,320],"src":"std2","size":0.357,"mouth":[-50.337,41.073],"tip":[-28.203,23.937],"front":[4.641,23.937],"back":[23.919,8.943],"tail":[53.907,-49.605],"pivot":[161,189.94957983193277],"edge":[-56.049,-66.384,69.258,44.643]},
  {"name":"victory-fan","rect":[683,694,354,354],"src":"std2","size":0.337,"mouth":[-25.275,-51.719],"tip":[-45.495,1.864],"front":[-34.037,41.63],"back":[21.231,45],"tail":[44.821,17.029],"pivot":[148,215.46884272997033],"edge":[-48.528,-71.265,67.737,45]},
  {"name":"bowed","rect":[1041,694,332,271],"src":"std2","size":0.357,"mouth":[-43.554,25.722],"tip":[-24.99,28.578],"front":[-33.201,44.286],"back":[18.921,45],"tail":[49.98,32.505],"pivot":[142,139.94957983193277],"edge":[-49.266,-48.534,66.045,45]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-36.899,-12.064],"tip":[-31.321,38.993],"front":[-23.169,41.997],"back":[18.878,45],"tail":[74.655,-19.787],"pivot":[94,172.11811023622047],"edge":[-39.473,-66.983,85.382,45.429]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.47635135135135137,"mouth":[-48.111,21.659],"tip":[-32.392,38.807],"front":[-24.294,41.666],"back":[7.622,45],"tail":[73.358,7.368],"pivot":[111,125.53191489361703],"edge":[-51.922,-24.547,86.696,45]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.4831081081081081,"mouth":[-50.726,21.811],"tip":[32.368,45],"front":[32.368,45],"back":[49.76,31.473],"tail":[74.399,7.801],"pivot":[114,116.85314685314685],"edge":[-54.108,-15.389,86.476,45]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-33.699,-0.831],"tip":[-40.439,31.52],"front":[-35.047,40.507],"back":[25.162,45],"tail":[75.936,5.01],"pivot":[95,155.84962406015038],"edge":[-41.787,-52.953,88.966,45.449]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-35.946,-2.179],"tip":[-41.338,31.071],"front":[-36.395,40.956],"back":[27.858,45],"tail":[75.936,5.01],"pivot":[95,155.84962406015038],"edge":[-41.787,-52.953,88.966,45]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-26.959,6.807],"tip":[-52.571,28.375],"front":[-41.338,38.709],"back":[0.899,45],"tail":[65.152,9.054],"pivot":[121,134.84962406015038],"edge":[-53.47,-41.27,77.284,52.639]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-39.473,23.976],"tip":[-30.034,38.135],"front":[-23.169,41.139],"back":[15.017,45],"tail":[66.932,1.236],"pivot":[108,161.11811023622047],"edge":[-45.48,-57.115,79.375,45.429]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-31.75,16.253],"tip":[-32.608,37.277],"front":[-24.456,41.139],"back":[15.446,45],"tail":[70.365,-1.338],"pivot":[98,170.11811023622047],"edge":[-41.189,-64.838,83.666,45.429]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.4155405405405405,"mouth":[-31.581,-24.395],"tip":[-39.476,37.52],"front":[-32.412,42.091],"back":[32.828,45],"tail":[68.564,3.861],"pivot":[101,170.7073170731707],"edge":[-41.139,-64.287,79.784,45]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.40202702702702703,"mouth":[-31.76,-37.818],"tip":[-31.76,38.166],"front":[-24.122,42.186],"back":[24.926,45],"tail":[66.736,7.209],"pivot":[95,176.0672268907563],"edge":[-37.389,-68.372,79.601,45.402]},
  {"name":"cheer","rect":[2,602,296,296],"src":"rad","size":0.40202702702702703,"mouth":[-30.956,-32.189],"tip":[-31.76,38.97],"front":[-24.122,42.588],"back":[24.524,45],"tail":[62.716,7.611],"pivot":[106,172.0672268907563],"edge":[-41.811,-65.155,75.179,45.402]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.46621621621621623,"mouth":[-49.419,41.27],"tip":[-26.574,43.601],"front":[-20.514,45],"back":[6.061,45],"tail":[70.865,35.676],"pivot":[114,112.47826086956522],"edge":[-52.216,-12.811,83.453,45.466]},
  {"name":"charge","rect":[602,602,296,296],"src":"rad","size":0.39864864864864863,"mouth":[-32.689,-35.527],"tip":[-31.095,38.223],"front":[-23.919,42.209],"back":[24.716,45],"tail":[67.372,4.338],"pivot":[96,178.1186440677966],"edge":[-37.473,-69.811,78.534,45.399]},
  {"name":"release","rect":[902,602,296,296],"src":"rad","size":0.46621621621621623,"mouth":[-44.757,-1.155],"tip":[-30.304,38.007],"front":[-24.243,42.203],"back":[23.311,45],"tail":[71.331,10.034],"pivot":[110,149.47826086956522],"edge":[-50.351,-47.777,85.318,45.466]},
  {"name":"jump","rect":[1202,602,296,296],"src":"rad","size":0.3885135135135135,"mouth":[-32.635,-38.142],"tip":[-22.534,30.236],"front":[-16.318,36.841],"back":[9.713,45],"tail":[57.5,-4.73],"pivot":[107,176.17391304347825],"edge":[-38.074,-67.669,69.932,45.389]},
  {"name":"dive","rect":[2,902,296,296],"src":"rad","size":0.4358108108108108,"mouth":[-42.709,43.257],"tip":[-20.483,44.128],"front":[-14.382,45],"back":[7.409,42.385],"tail":[57.527,-35.625],"pivot":[121,156.74418604651163],"edge":[-51.861,-59.595,74.959,51.537]},
  {"name":"strike","rect":[302,902,296,296],"src":"rad","size":0.46959459459459457,"mouth":[-40.385,4.615],"tip":[-39.446,25.747],"front":[-31.932,31.851],"back":[-9.861,45],"tail":[64.334,-7.595],"pivot":[123,149.1726618705036],"edge":[-56.821,-46.571,79.831,45]},
  {"name":"landing","rect":[602,902,296,296],"src":"rad","size":0.43243243243243246,"mouth":[-49.297,28.568],"tip":[-44.973,41.541],"front":[-35.892,44.568],"back":[31.135,45],"tail":[51.459,-39.324],"pivot":[134,170.9375],"edge":[-57.081,-65.703,68.757,45.432]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-36.041,-9.061],"tip":[-30.892,38.564],"front":[-22.74,41.997],"back":[18.449,45],"tail":[74.655,-19.358],"pivot":[93,172.11811023622047],"edge":[-39.044,-66.554,85.811,45.429]},
  {"name":"ready-stance","rect":[4,4,323,304],"src":"rad2","size":0.378,"mouth":[-33.264,-9.432],"tip":[-26.46,20.052],"front":[-20.034,40.842],"back":[20.034,45],"tail":[71.064,-10.188],"pivot":[105,179.95238095238096],"edge":[-38.178,-66.51,80.514,45]},
  {"name":"inhale","rect":[331,4,310,313],"src":"rad2","size":0.378,"mouth":[-27.216,-30.6],"tip":[-30.618,12.114],"front":[-19.656,41.22],"back":[19.656,45],"tail":[69.174,-21.15],"pivot":[96,188.95238095238096],"edge":[-34.776,-69.912,79.002,45]},
  {"name":"exhale","rect":[645,4,327,292],"src":"rad2","size":0.378,"mouth":[-34.776,-4.14],"tip":[-26.46,22.32],"front":[-20.412,41.22],"back":[20.79,45],"tail":[70.686,-3.006],"pivot":[108,167.95238095238096],"edge":[-39.312,-61.974,80.892,45]},
  {"name":"low-crouch","rect":[976,4,345,257],"src":"rad2","size":0.382,"mouth":[-40.874,8.71],"tip":[-26.74,16.35],"front":[-20.628,41.944],"back":[16.808,45],"tail":[69.906,2.598],"pivot":[126,134.19895287958116],"edge":[-46.604,-49.736,81.748,45]},
  {"name":"open-bite","rect":[4,321,338,300],"src":"rad2","size":0.387,"mouth":[-43.731,-11.115],"tip":[-26.703,18.297],"front":[-29.412,41.517],"back":[35.991,45],"tail":[67.338,-37.818],"pivot":[134,178.72093023255815],"edge":[-50.31,-67.617,77.013,44.613]},
  {"name":"talon-jab","rect":[346,321,355,300],"src":"rad2","size":0.373,"mouth":[-21.634,-27.735],"tip":[-61.918,-6.101],"front":[-62.291,-4.609],"back":[2.984,45],"tail":[55.577,-7.22],"pivot":[173,174.35656836461126],"edge":[-63.037,-63.543,66.021,45]},
  {"name":"fin-slice","rect":[705,321,357,265],"src":"rad2","size":0.383,"mouth":[-41.747,2.87],"tip":[-59.748,20.871],"front":[-33.704,41.936],"back":[49.407,45],"tail":[59.748,-12.45],"pivot":[162,142.5065274151436],"edge":[-60.514,-53.048,72.77,45]},
  {"name":"wave-cast","rect":[1066,321,344,299],"src":"rad2","size":0.38,"mouth":[-45.6,-13.14],"tip":[-34.58,20.3],"front":[-35.72,41.58],"back":[31.92,45],"tail":[64.22,-9.34],"pivot":[139,175.57894736842104],"edge":[-51.3,-65.2,76,45]},
  {"name":"soaring","rect":[4,625,341,236],"src":"rad2","size":0.39,"mouth":[-28.47,-24.03],"tip":[-41.34,4.83],"front":[-6.63,43.05],"back":[7.02,44.61],"tail":[70.59,21.6],"pivot":[118,116.61538461538461],"edge":[-44.46,-43.92,85.02,44.61]},
  {"name":"plunge","rect":[349,625,348,288],"src":"rad2","size":0.37,"mouth":[-53.28,40.93],"tip":[-30.34,31.68],"front":[4.44,20.58],"back":[20.72,13.55],"tail":[50.32,-37.88],"pivot":[157,162.3783783783784],"edge":[-56.61,-58.6,68.82,44.63]},
  {"name":"victory-fan","rect":[701,625,351,314],"src":"rad2","size":0.367,"mouth":[-21.286,-44.181],"tip":[-39.269,-2.71],"front":[-21.653,41.697],"back":[24.222,45],"tail":[72.666,-10.784],"pivot":[118,186.3841961852861],"edge":[-41.838,-66.935,83.676,45]},
  {"name":"bowed","rect":[1056,625,333,247],"src":"rad2","size":0.382,"mouth":[-42.402,33.54],"tip":[-28.65,25.9],"front":[-24.448,41.944],"back":[16.044,45],"tail":[70.288,30.102],"pivot":[123,124.19895287958116],"edge":[-45.458,-45.534,78.31,45]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=254,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Riptide Bite","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Tidal Surge","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Spiral Current","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Healing Wave","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Current Barrier","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Cyclone Dive","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Fin Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Each pose is a complete drawing. Arcs contain the push-off, landing,
// horizontal destination, and height above the starting floor.
move(1,1094,[19,47,21,101,22,167,1,214,23,303,3,340,4,462,3,529,22,621,2,705,27,767,22,901,21,982,19],
 [136,326,163,9],[554,801,X,13]);
move(2,1092,[19,44,20,98,12,166,26,447,13,540,21,644,22,743,19,895,20,1065,19]);
move(3,781,[19,67,21,148,22,242,27,285,24,430,27,503,22,592,21,701,19],
 [196,326,184,6],[424,557,X,6]);
move(4,1220,[19,47,21,95,22,148,14,197,27,273,16,340,17,502,22,616,21,740,14,825,27,926,22,1025,21,1142,19],
 [128,340,161,23],[692,936,X,14]);
move(5,1080,[19,50,21,128,22,189,2,256,23,297,25,447,16,553,22,681,27,798,22,908,21,1034,19],
 [154,335,177,8],[612,828,X,11]);
move(6,858,[19,80,20,166,21,240,22,290,25,417,22,534,21,682,19]);
move(7,1137,[19,56,20,106,12,171,26,432,13,540,6,663,21,851,19,979,20,1117,19]);
move(8,1310,[19,69,22,143,2,218,16,277,25,404,5,551,16,657,22,783,27,932,22,1028,21,1151,19],
 [115,334,178,13],[370,609,162,15],[720,957,X,12]);
move(9,1090,[19,60,21,103,22,164,1,208,2,290,25,411,16,494,22,628,2,710,27,804,22,897,21,1018,19],
 [184,328,162,8],[587,844,X,13]);
move(10,1141,[19,64,21,115,22,174,2,232,27,278,24,321,16,502,25,620,22,723,27,875,22,970,21,1078,19],
 [149,340,164,17],[668,888,X,15]);
move(11,1101,[19,49,12,111,26,205,13,262,26,352,13,409,26,545,13,673,21,789,19,916,20,1072,19]);
move(12,1440,[19,59,21,131,12,456,20,579,9,923,12,1099,20,1226,19,1350,21,1427,19]);
move(13,1240,[19,45,21,84,6,123,7,218,26,419,13,514,6,614,7,864,6,960,21,1078,19,1138,20,1228,19]);
move(14,1410,[19,43,21,86,22,125,14,166,27,258,28,340,17,588,22,718,21,823,22,898,14,994,27,1129,22,1225,21,1348,19],
 [99,340,154,52],[839,1151,X,23]);
move(21,1340,[19,68,21,155,6,237,7,927,6,1032,21,1169,19,1244,20,1324,19]);
move(15,3740,[19,104,21,209,22,398,12,517,14,671,27,896,14,1098,27,1321,2,1404,28,1482,2,1610,27,1678,2,1761,28,2050,17,2415,22,2521,21,2644,14,2772,27,2990,22,3096,21,3228,20,3382,19,3536,21,3709,19]);
move(16,1440,[19,62,21,145,6,259,7,975,6,1120,21,1236,19,1321,20,1408,19]);
move(22,1080,[7,414,6,585,22,685,21,807,19,937,20,1049,19]);
move(17,923,[8,167,6,255,22,401,21,549,20,708,19],[0,151,269,5],[332,509,X,3]);
move(18,1322,[19,70,21,199,20,487,9,728,20,927,19,1103,21,1288,19]);
move(19,2620,[19,87,21,149,22,234,12,378,20,503,29,1037,27,1239,10,1390,29,1917,20,2121,19,2340,9],[995,1390,X,11]);
move(20,2840,[8,198,6,373,21,463,22,590,30,1040,11],[0,179,265,4],[254,401,X,0]);
function idle(t,rad){
 const u=mod(t+(rad?57:0),1980);
 return poseAt([19,194,20,639,19,964,21,1512,19],u);
}
function poseAtTime(i,t,rad){
 let clip=takes[i],sheet=rad?atlas.rad:atlas.std,k=19,x=X,y=Y,spin=0;
 if(i===22&&t<0)k=7;
 else if(!clip||t<0||t>=clip.span&&i!==19&&i!==20){
  k=idle(t<0?t:i===0?t:t-clip.span,rad);
 }else{
  k=poseAt(clip.poses,t);
  for(const [a,b,x2,h] of clip.arcs){
   if(t<=a)break;
   if(t>=b){x=x2;continue}
   const f=C((t-a)/(b-a));
   x=mix(x,x2,.5*f+.5*step(f));y-=h*4*f*(1-f);break
  }
  if(i===15){
   const up=R(t,495,1280),roll=R(t,1220,1795),fall=C((t-1740)/310),land=C((t-2609)/425);
   const sweep=fall*fall;
   const turn=R(t,1234,1810);
   x=X+18*up-31*roll-88*(.29*fall+.71*sweep)+101*step(land);
   y=Y-72*up+72*sweep-26*4*land*(1-land);
   if(t>1234&&t<1810){
     // Forward roll. The fold and the open-wing drawing already carry
     // their own pitch, so their local angles ease through the rotation.
     spin=-TAU*turn+(k===28?.62:k===27?-.39:k===2?.18:0)*pulse(t,1250,1386,1716,1809);
     y-=4*sin(PI*turn);
     if(k===2)y-=11;
   }
  }
  if(i===22)x+=6*pulse(t,0,76,114,337);
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,spin,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1]};
}
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const lift=Y-y;
 if(lift>.2&&!clean){
  g.save();g.translate(x,151);g.scale(1,.175);
  const size=40-lift*.32;
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#0309139e');sh.addColorStop(1,'#03091300');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 if(s.spin){g.save();g.translate(x,y);g.rotate(s.spin);g.translate(-x,-y)}
 g.drawImage(images[p.src],a,b,w,h,...box);
 if(s.spin)g.restore();
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#dbfffd','#71f5ff','#18b5ed','#2258bf','#08276b'],
 ['#ffffff','#fff2ff','#efacff','#b059f3','#6132bc','#371074']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffd485':'#edffff',mist=rad?'#fff3be':'#86fff0';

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
 function bubble(X,Y,r,a,heal=false){
  local(X,Y,a,()=>{
    const blue=heal?'#1fc9a7':fire,pale=heal?'#a6ffbe':light;
    const grad=g.createRadialGradient(-.25,-.35,.05,.03,.02,1.13);
    grad.addColorStop(0,col(hot,.43));grad.addColorStop(.46,col(blue,.29));grad.addColorStop(.78,col(blue,.94));grad.addColorStop(.94,pale);
    ball(0,0,1,grad);ring(0,0,1,1,hot,.093);
    ring(0,0,.72,.72,white,.172,3.64,4.55);
    ring(0,0,.83,.83,pale,.09,.17,1.28);ball(-.17,-.49,.13,white);ball(.54,.28,.11,hot);
  },r)
 }
 function drop(X,Y,angle,r,a,c=light){
   local(X,Y,a,()=>{
     path('M-3.3 0Q-1.5 -.25 -.32 -.88A1 1 0 1 1 -.32 .88Q-1.9 .18 -3.3 0',c);
     path('M-1.9 -.17Q-.7 -.67 .18 -.69Q1 -.38 .45 -.27Z',hot)
   },r,angle)
 }
 function splash(X,Y,start,amp=1){
   const u=(t-start)/745;
   if(u<0||u>=1)return;
   const a=pulse(u,0,.094,.35,.94),f=1-(1-u)**3;
   local(X,Y,a,()=>{
    if(under){
     glow(0,0,64,fire,.31);
     for(let side of [-1,1])for(let j=0;j<4;j++){
       const z=C((u-.032*j)/.59),r=prng(j+47);
       g.save();g.scale(side,1);g.translate((9+8*j)*f,0);
       g.scale(.26+.73*f,(.49+.43*r)*sin(PI*z)**.8);
       if(z>0&&z<1){
        path('M0 0 Q16 -7 18 -29L22 -21Q23 -37 37 -45Q29 -32 34 -27 Q39 -35 56 -35Q43 -31 38 -18L49 -20Q32 0 18 1Z',col(edge,.82));
        path('M5 0Q16 -3 20 -24L24 -17Q22 -34 36 -44Q30 -27 33 -24Q39 -33 52 -34Q40 -30 36 -15L45 -17Q28 -1 5 0Z',fire);
        path('M12 0Q28 -11 23 -27Q25 -36 37 -45Q29 -33 32 -21Q42 -34 54 -35Q41 -31 36 -20Q30 -7 12 0Z',light);
        path('M23 -24Q22 -37 37 -45Q27 -36 27 -24Q35 -29 34 -23Q44 -37 55 -35Q41 -32 37 -23Q32 -15 33 -19L24 -12Z',white);
       }
       g.restore()
     }
    }
    ring(0,1,16+52*f,4+9*f,col(light,under?.84:.73),1.9,under?PI:0,under?TAU:PI);
    ring(0,2,5+51*f,3+8*f,col(hot,.76),1,under?PI:0,under?TAU:PI);
   },amp);
   for(let j=0;j<(under?21:16);j++){
    const seed=under?j:j+31,dx=(j%2?-1:1)*(27+prng(seed)*57);
    const v=C((u-.093*prng(seed+66))/(.65+.2*prng(seed+251)));
    const h=(9+prng(seed+44)*(under?50:25))*amp;
    const xx=X+dx*amp*(.112+v),yy=Y-h*4*v*(1-v);
    drop(xx,yy,Math.atan2(-4*h*(1-2*v),dx),(.64+1.46*prng(seed+55))*amp,sin(v*PI),j%2?light:fire)
   }
 }
 function ambient(){
   if(under)return;
   const a=i===20?1-R(t,355,1075):1;
   if(!a)return;
   if(rad&&!s.spin){
    glow(bx,by,14,light,a*(.18+.10*cos(t*.006)));
    star(bx,by,3.1,a*(.5+.45*sin(t*.004)),trim,t*.0008)
   }
   if(i!==0&&t>0&&![19,18,12].includes(i))return;
   for(let j=0;j<4;j++){
    const u=mod(t/(1300+prng(j)*260)+prng(j+2),1);
    bubble(x+45+10*sin(4*u+j)+5*prng(j+2),147-u*41,1.1+1.3*prng(j+42),.65*a*sin(u*PI));
   }
 }

 function rush(){
   let X=poseAtTime(11,135,rad).mx,Y=poseAtTime(11,135,rad).my;
   if(under)hold(X-1,Y,pulse(t,0,80,130,170),.6);
   for(let j=0;j<3;j++){
    const at=135+145*j;
    const a=pulse(t,at-22,at,at+12,at+63);
    if(!under){
      glow(X,Y,16,light,.63*a);star(X,Y,9,a,trim,.17);
    }
   }
    for(let j=0;j<3;j++){
     const st=135+j*145,end=340+j*135;
     const v=C((t-st)/(end-st)),a=pulse(t,st-8,st+18,end,end+53);
     const s1=poseAtTime(i,st,rad),yoff=(j-1)*19;
     const xx=mix(s1.mx,TX,v),yy=mix(s1.my,TY,v)+sin(PI*v)*yoff;
     if(!under){
      local(xx,yy,a,()=>{
        glow(0,0,19,fire,.73);
        path('M-9 0Q-5 -11 11 -6L7 -3L30 -4L19 1L28 4Q0 11 -9 0Z',edge);
        path('M-8 0Q-4 -6 9 -5L4 -2L22 -3Q9 3 21 3Q-1 9 -8 0Z',light);
        path('M-7 0Q-5 -4 13 -.35Q-2 7 -7 0Z',white);ball(-3,0,3.1,hot);ring(-2,0,6,6,trim,1.3,1,4);
      },.74+.11*j,-Math.atan2(TY-s1.my+cos(v*PI)*PI*yoff,s1.mx-TX));
     }
     hit(TX,TY,end,.48+.12*j);
    }
    return;
   }

 function line(x1,y1,x2,y2,w,c){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function guard(){
  const block=i===22;
  const a=block?1-R(t,247,533):pulse(t,131,292,917,1120);
  const X=x-38,Y=y-9;
  if(!a)return;
  local(X,Y,a,()=>{
   if(under){
    glow(2,0,58,fire,.46);
    ring(7,49,38,6,col(light,.71),1.65);
   }else{
    const c=g.createLinearGradient(-28,1,14,1);
    c.addColorStop(0,col(light,.84));c.addColorStop(.35,col(fire,.51));c.addColorStop(1,col(edge,.05));
     path('M5 -43L-16 -34Q-29 -2 -16 22L5 44Q21 28 24 -13L19 -34Z',c,light,1.4);
     path('M5 -38L-13 -31Q-26 1 -12 21L5 39Q19 20 20 -14L16 -31Z',null,hot,1);
     path('M-13 2L0 -14L10 1L0 17Z',col(edge,.56),light,1.3);
     path('M-8 1L0 -8L6 1L0 10Z',hot);
    for(let k=0;k<8;k++){
     const f=mod(k/8+t/656,1),u=f*2-1;
     bubble(-25+24*u*u+4*sin(k),-u*48,1+prng(k+7)*2.3,sin(PI*f))
    }
   }
  },(.73+.27*a)*.96)
 }
 function armour(){
   const u=R(t,95,358),a=u*(1-R(t,902,1150));
   if(!a)return;
   local(x,y-6,a,()=>{
    if(under){
     glow(0,0,70,fire,.6);
     ring(0,44,49,8,light,1.7);
     for(let j=0;j<16;j++){
      const f=mod(prng(j+7)+t*.0015,1);
      drop((j%2?1:-1)*(30+prng(j+8)*19),45-89*f,-PI/2,1.4,sin(PI*f))
     }
    }else{
     for(let sign of [-1,1]){
      g.save();g.scale(sign,1);g.translate(0,21*(1-u));
      for(let j=0;j<3;j++){
       g.save();g.translate(5*j,-j*12+6);
       const c=g.createLinearGradient(14,0,46,0);
       c.addColorStop(0,col(edge,.24));c.addColorStop(.67,col(fire,.8));c.addColorStop(1,light);
       path('M8 -5L24 -14 L38 -5 L33 5 L42 11 L23 9 L13 15 L16 3Z',c,light,1.1);
       path('M8 -5L24 -14L38 -5 L26 -9Z',hot);
       path('M22 1L34 -2 L31 3 L37 8 L23 5 L16 9 Z',col(dark,.48));
       g.restore()
      }
      g.restore()
     }
     path('M-21 -9L0 -4L21 -9 L15 13L0 26L-15 13Z',col(edge,.37),light,1.3);
     path('M-14 -4L0 4L14 -4L0 11Z',trim);
     star(0,5,6,.95,white);
     for(let k=0;k<3;k++)ring(-9,-1,58+3*k,55+3*k,k===1?trim:light,k===1?1.3:1,2.42+.04*k,4.86+.22*k);
     const z=pulse(t,573,699,878,1039);
     local(89,-22-18*R(t,560,912),z,()=>{
      glow(0,0,22,light,.6);
      for(let q=0;q<2;q++){g.translate(0,-7);path('M-9 5L0 -1L9 5L9 10L0 4L-9 10Z',q?hot:light)}
      g.font='bold 12px ReviewSans, sans-serif';g.textAlign='center';g.fillStyle=white;g.fillText('+15',0,31)
     });
    }
   },.93+.07*u);
   if(under)blastRing(x,150,658,.91);
 }
 function cross(X,Y,r,a){
  local(X,Y,a,()=>{
   glow(0,0,2.3,'#47ffb4',.75);
   path('M-.32 -1H.32V-.32H1V.32H.32V1H-.32V.32H-1V-.32H-.32Z','#afffbb',white,.105)
  },r)
 }
 function recover(at,full,drain=false){
   const length=drain?608:full?1125:885,d=(t-at)/length;
   if(d<=0||d>=1)return;
   const a=pulse(d,0,.23,.64,1),sz=full?1:.81;
   local(x,150,a,()=>{
    if(under){
     glow(0,-39,72,'#14e1ac',.52);
     ring(0,0,54,10,'#aaffd9',1.2);ring(0,0,47,8,light,2);
     for(let j=0;j<16;j++){
      const u=mod(prng(j+36)+d*.77,1);
      bubble((j%2?1:-1)*(20+prng(j+7)*36),-110*u,1.2+prng(j+2)*2.8,sin(u*PI),true)
     }
    }
    if(full)for(let j=0;j<3;j++){
      const u=mod(d*1.06+j/3,1),h=-108*u;
      const opacity=sin(PI*u)**.66;
      local(0,h,opacity,()=>{
       g.rotate(-.14+.06*sin(6*u));
       if(under)g.scale(1,-1);
       const c=g.createLinearGradient(-55,0,55,0);
       c.addColorStop(0,col(fire,.7));c.addColorStop(.46,col('#41f0c3',.28));c.addColorStop(.85,col(light,.87));c.addColorStop(1,hot);
       path('M-57 0 C-49 20 40 3 52 -1 Q55 -6 49 -7 Q63 -8 56 3 C47 18 -27 23 -49 13 Q-62 9 -57 0Z',c);
       path('M-57 1 C-44 19 47 5 55 -3 Q44 6 -14 12 Q-54 15 -57 1Z',white);
       path('M-53 11C-23 26 45 12 57 1C51 10 22 19 2 17Q-32 23 -53 11Z','#84ffdb');
       star(54*cos(u*6),8*sin(u*6),4,.88,white);
      },.92+.08*sin(PI*u))
    }
    if(!under)for(let j=0;j<(full?9:6);j++){
      const u=mod(d+j*.173,1);
      const xx=(j%2?1:-1)*(22+prng(j+4)*29)+sin(u*PI*2+j)*5;
      cross(xx,-6-96*u,2.7+2.1*prng(j+58),sin(u*PI))
    }
   },sz)
 }

 function showCast(st,amount=1){
   const f=poseAtTime(i,st,rad);
   const X=f.mx-3,Y=f.my;
   if(under)hold(X,Y,pulse(t,15,st-66,st,st+120),.65*amount);
   else if(s.k===26){
    const a=pulse(t,st-16,st+4,st+49,st+135);
    glow(X,Y,14,light,a*.9);star(X,Y,10*amount,a,white,t*.0022);
   }
   return {X,Y}
 }
 function swell(){
   const {X,Y}=showCast(186);
   const a=pulse(t,173,222,373,560),z=R(t,186,340),crash=R(t,326,558);
   const xx=mix(X-1,114,z)-18*crash,yy=mix(Y,104,z)+30*crash;
   if(!under&&a>0){
    local(xx,yy,a,()=>{
     const ramp=g.createLinearGradient(-25,-47,12,45);
     ramp.addColorStop(0,hot);ramp.addColorStop(.36,light);ramp.addColorStop(.70,fire);ramp.addColorStop(1,dark);
     path('M-36 -4 Q-39 -39 -8 -44 C43 -49 28 31 98 38 L69 39 L81 44 Q-1 54 -17 36 C18 29 19 -22 -7 -23 Q-31 -29 -36 -4Z',ramp,light,1.6);
     path('M-36 -7 Q-32 -47 -6 -30 C21 -21 26 26 75 35 C50 34 35 24 26 18 L32 27 Q0 30 -18 36 Q14 20 6 -5 C-4 -30 -29 -21 -36 -7Z',col(edge,.76));
     path('M-21 34 C10 29 28 18 7 -9 Q24 12 44 22 L33 21 Q51 34 67 36 Q5 28 -21 34Z',light);
     path('M-5 40 Q13 33 43 39 L27 40 Q64 45 86 39 Q60 51 -5 40Z',fire);
     path('M-40 -12Q-39 -29 -29 -37L-32 -29Q-16 -56 7 -43Q26 -39 41 -11Q23 -29 16 -25Q23 -17 23 -7 Q9 -25 0 -24 Q8 -19 6 -7 Q0 -26 -13 -23 Q-12 -11 -25 -12 Q-16 -18 -25 -19Q-37 -21 -37 -4L-40 -12Z',hot);
     path('M-40 -4 Q-44 -31 -20 -39 Q-26 -32 -27 -28 Q-9 -51 17 -37 Q-1 -40 -3 -35 Q11 -35 16 -28 Q-7 -37 -20 -26 Q-34 -30 -40 -4Z',white);
     path('M17 -37 Q32 -25 40 -4 Q31 -22 13 -31Z',trim);
     path('M-4 -29 C21 -13 23 10 54 24 Q17 10 -4 -29Z',white);
     path('M-18 36C19 23 17 20 60 35 Q19 24 -18 36Z',white);
     for(let j=0;j<10;j++){
      const h=prng(15+j);
      const u=mod(t*.003+j*.16,1);
      const xx=-33+60*h+u*(j%2?-17:9),yy=-30-15*sin(PI*h)-12*sin(PI*u)+30*u*u;
      drop(xx,yy,2+u,1.7+1.7*h,sin(PI*u),j%3?white:light)
     }
    },(.18+z*.84)*(1-crash*.38),-.09+.092*z-.57*crash);
   }
   if(under&&t>192&&t<420){
    const a=pulse(t,191,237,326,419);
    for(let j=-1;j<=1;j++){
     g.beginPath();g.moveTo(X,Y);
     g.quadraticCurveTo(X-24*z,Y+j*8,xx+12,yy-25*z);
     g.strokeStyle=col(j===1?light:j===-1?trim:fire,a*.91);g.lineWidth=j?1.9:9.4;g.stroke()
    }
   }
   hit(104,99,340,.77);splash(97,151,351,1.12);
 }
 function spiral(){
   const {X,Y}=showCast(186),a=pulse(t,177,216,376,524),u=C((t-186)/154);
   if(!under&&a>0){
    const point=(f,j)=>{
     const angle=t*.032-f*11+j*TAU/3;
     const r=(3+19*f)*sin(PI*(.06+.83*f));
     return [mix(X,TX,f),mix(Y,TY,f)+r*sin(angle),cos(angle)]
    };
    for(let j=0;j<3;j++){
     for(let h=0;h<36;h++){
      const [xx,yy,z]=point(u*h/36,j),[px,py]=point(u*(h+1)/36,j);
      line(xx,yy,px,py,2.2+1.17*z,col(j===0?fire:j===1?light:trim,a*(.7+z*.29)));
     }
    }
    for(let j=0;j<4;j++){
      const f=(t-186-34*j)/154;if(f<0||f>1.2)continue;
      const xx=mix(X,TX,C(f)),yy=mix(Y,TY,C(f)),r=5+20*f;
      local(xx,yy,a*(1-R(f,.84,1.21)),()=>{
       ring(0,0,r*.37,r,edge,3.3);ring(0,0,r*.37,r,light,2.2);
       ring(0,0,r*.37,r,white,1.1,1.3,5.3);
       star(r*.37*cos(t*.028),r*sin(t*.028),4,1,trim);
      },1,-.17)
    }
   }
   if(under){echo(TX,TY,340,423,.83);echo(TX,TY,413,420,.66)}
   hit(TX,TY,340,.86)
 }
 function shieldRune(X,Y,size,a,down,j){
   local(X,Y,a,()=>{
    const hi=down?'#ffbda4':hot,base=down?'#ec4055':fire;
    glow(0,0,22,base,.84);
    path('M0 -14L12 -9V-1Q11 9 0 15Q-11 9 -12 -1V-9Z',col(dark,.96),hi,1.35);
    path('M0 -11L9 -7L8 3L0 12Z',col(base,.8));
    if(j){
     star(0,0,9,1,white,.16);star(6,-5,3,1,hi);
    }else path('M-1 -8H1L2 1L6 2V4H1L0 9L-1 4H-6V2L-2 1Z',white);
    if(down){
     path('M-8 15L0 20L8 15V20L0 25L-8 20Z',hi);
     path('M-8 22L0 27L8 22V26L0 31L-8 26Z',base)
    }else path('M-9 -17L0 -23L9 -17V-13L0 -18L-9 -13Z',hi);
   },size);
 }
 function bulwark(){
   showCast(226,.86);
   const a=pulse(t,38,169,350,498),v=R(t,209,340),z=R(t,403,690),b=pulse(t,440,629,811,1056);
   function globe(cx,cy,r,a){
    local(cx,cy,a,()=>{
     if(under){glow(0,0,78,fire,.44);ball(0,0,58,col(edge,.15))}
     const f=under?PI:0;
     ring(0,0,57,57,col(light,.52),1.6,f,f+PI);
     for(let k=0;k<4;k++){
      let q=k*PI/4+t*.0021;
      local(0,0,1,()=>{
       ring(0,0,57,19,col(fire,.65),2.25,f,f+PI);
       ring(0,0,57,19,col(k%2?trim:hot,.86),1.1,f+.3,f+2.8);
       if(!under)star(57*cos(.27+k*.52),19*sin(.27+k*.52),3.2,1,hot);
      },1,q)
     }
     ring(0,0,57,57,trim,1.4,f+.72,f+1.35)
    },r)
   }
   globe(mix(x,TX,v),mix(96,TY,v),.74+.26*a-v*.46,a);
   hit(TX,TY,340,1.06);
   if(under)echo(TX,TY,360,432,1.01);
   globe(x,96,.75+z*.27,b*.64);
   if(!under)shieldRune(x+71,72-19*z,.94,b,false,0)
 }
 function snap(){
   wind(148,335,.69,129);
   const a=pulse(t,208,299,356,460),z=R(t,277,342);
   if(!under)for(const j of [-1,1]){
     local(106,102+j*(27-22*z),a,()=>{
      g.scale(1,-j);
      path('M-33 4 Q-13 -12 27 0 L18 8 L14 -1 L5 12 L1 -2 L-10 11 L-13 -1 L-24 8 L-23 1Z',light,hot,1);
      path('M-31 4Q-12 -10 27 0Q8 -3 1 1L-13 -1Z',white);
      path('M-27 0 Q-12 -16 24 -3 Q-8 -12 -27 0Z',trim);
     },1,j*(.22-.22*z))
   }
   hit(110,102,340,.9)
 }
 function tap(){
   const f=poseAtTime(6,340,rad),a=pulse(t,284,314,340,424),u=R(t,290,340);
   const xx=mix(f.tx,TX,u),yy=mix(f.ty,TY,u);
   if(!under){
    star(f.tx,f.ty,8,a,trim,t*.005);
    local(xx,yy,a,()=>{
     path('M-7 0L5 -5L3 -1L17 0L3 1L6 5Z',hot,fire,1);
     star(-4,0,5,1,white)
    },1,.17);
   }else echo(TX,TY,340,228,.42);
   hit(TX,TY,340,.48)
 }
 function triumph(){
   const a=pulse(t,353,580,2010,2630);
   if(under){
    glow(x,91,86,fire,a*.58);
    blastRing(x,150,535,1.04);
    for(let j=0;j<17;j++){
     const u=mod(t*.00072+prng(j+19),1),v=j*2.4+3*u;
     const xx=x+74*cos(v),yy=152-u*117;
     if(j%2)bubble(xx,yy,2.3+1.55*prng(j),a*sin(u*PI));
     else star(xx,yy,3+3.8*prng(j+51),a*sin(PI*u),j%4?trim:hot,PI*u)
    }
   }
   if(!under)for(let n=0;n<4;n++){
    const u=C((t-550-n*146)/490);
    const r=8+u*37;
    local(mx,my,sin(u*PI)*.76,()=>{ring(-u*21,-u*14,r,r*1.12,n%2?trim:hot,1.6,2.83,4.36)})
   }
   splash(x,151,1320,.57)
 }

 // Wind and foam curl around the rising body. The rear half of each
 // helix is occluded by the drawing. Its near half runs across the fins.
 function waterspout(X,Y,start,end,h,size){
   const duration=end-start;
   const u=C((t-start)/duration);
   if(!u||u>=1)return;
   const a=pulse(u,0,.18,.69,1),open=R(u,0,.55),out=R(u,.68,1);
   const height=h*(.13+.87*open)*Math.pow(1-out,.58);
   if(height<.3)return;
   const w=f=>size*(13+48*Math.pow(f,2.6)+7*((1-f)**8)+out*23);
   const cx=f=>X+(4*sin(6*f+t*.006)+15*f*(1-out))*size;
   const cy=f=>Y-height*f;
   if(under){
    glow(X,Y-20,71*size,fire,a*.51);
    const bg=g.createLinearGradient(X-51*size,0,X+64*size,0);
    for(let [k,c,alpha] of [[0,hot,.44],[.3,fire,.79],[.56,edge,.75],[.73,fire,.64],[1,light,.48]])bg.addColorStop(k,col(c,alpha*a));
    g.fillStyle=bg;g.beginPath();
    for(let v=0;v<=32;v++)g.lineTo(cx(v/32)-w(v/32),cy(v/32));
    for(let v=32;v>=0;v--)g.lineTo(cx(v/32)+w(v/32),cy(v/32));
    g.closePath();g.fill();
    for(let j=0;j<10;j++){
      const p=t*.012+TAU*j/10;
      g.beginPath();
      for(let v=0;v<=60;v++){
        const f=v/60;
        g.lineTo(cx(f)+cos(p+f*7)*w(f)*.94,cy(f)+sin(p+f*7)*w(f)*.13);
      }
      g.lineWidth=j%3?1.5:3.5;g.strokeStyle=col(j%3?light:hot,a*(j%2?.52:.26));g.stroke();
    }
   }
   for(let j=0;j<8;j++){
     const f=mod(j/8+(t-start)/1035,1),r=w(f),psi=f*7+t*.01;
     const opacity=sin(PI*f)**.48*a*(under?1:.83);
     local(cx(f),cy(f),opacity,()=>{
      const ang=under?PI:0;
      const ww=r*(1.18+.24*cos(psi));
      const width=2+6*sin(PI*f);
      ring(0,0,ww,.208*r,col(edge,.78),width,ang,ang+PI);
      ring(0,-1,ww,.208*r,j%2?light:fire,width*.78,ang,ang+PI);
      ring(0,-1.4,ww,.21*r,j%4?hot:trim,1.71,ang+.1,ang+2.62);
      ring(0,-3.7,ww+7,.22*r,hot,.94,ang+.54,ang+2.35);
      const g1=mod(psi,PI)+ang;
      star(ww*cos(g1),r*.208*sin(g1),4.2,1,white,g1*.4)
     },1,.23+sin(f*4+t*.009)*.07)
   }
   const r=w(1);
   local(cx(1),cy(1),a,()=>{
    const z=under?PI:0;
    ring(0,0,r*1.09,r*.228,light,3.1,z,z+PI);
    ring(0,-1,r*1.17,r*.25,hot,1,z+.1,z+PI-.1);
    for(let j=0;j<6;j++){
     const theta=mod(j*.52359+t*.007,PI)+z;

     drop(r*1.09*cos(theta),r*.228*sin(theta),Math.atan2(.26*cos(theta),-sin(theta)),2.2+prng(j)*2.2,1,j%2?hot:light)
    }
   },1,.13*sin(.004*t))
   for(let j=0;j<(under?22:13);j++){
    const f=mod((t-start)*.00162+prng(j+12),1),q=mod(t*.006+j*2.4+f*4,PI)+(under?PI:0);
    const xx=cx(f)+(w(f)+13+24*prng(j+51))*cos(q);
    const yy=cy(f)+4*sin(q);
    if(j%3===0)bubble(xx,yy,1.1+prng(j+19)*2.96,a*sin(PI*f));
    else drop(xx,yy,under?-.81:-2.3,1.1+prng(j+1)*1.19,a*sin(PI*f),j%2?hot:light)
   }
 }
 function corkscrew(){
   const a=pulse(t,1030,1342,1766,1950);
   if(a>0){
    const angle=-(t-1200)*.011;
    if(under){
     glow(x,y,94,fire,a*.55);
     for(let j=0;j<5;j++){
      local(x,y,a,()=>{
       const r=66+j*3;
       ring(0,0,r,r*.94,j%2?hot:light,j%2?1.2:2.4,0,1.27);
       ring(0,0,r-3,(r-3)*.94,trim,1,1.24,1.46);
       star(r,0,6,1,white,-angle)
      },1,angle+j*TAU/5)
     }
    }else{
     for(let j=0;j<2;j++){
      local(x,y,a,()=>{
       path('M-76 4Q-74 -52 -14 -68Q33 -78 63 -42Q24 -74 -24 -56Q-59 -45 -76 4Z',col(fire,.84));
       path('M-76 4Q-71 -54 -14 -68Q20 -76 46 -57Q-3 -81 -44 -47L-36 -58Q-66 -40 -76 4Z',hot);
       path('M-66 -44Q-39 -80 16 -75Q-26 -77 -66 -44Z',trim)
      },.97,angle+j*PI)
     }
    }
   }
   if(t>=1740&&t<2070){
    const p=pulse(t,1740,1855,1942,2065);
    local(x,y,p,()=>{
     g.rotate(-.716);
     for(let j=0;j<6;j++){
       const u=mod(t*.004-j/6,1);
       const xx=66-124*u,r=33-18*u,theta=under?PI/2:-PI/2;
       ring(xx,0,r*.29,r,j%2?trim:light,2.35,theta,theta+PI);
       ring(xx-3,0,r*.28,r+1,hot,.85,theta,theta+2.68);
       spark(xx,under?r+4:-r-4,PI,14,1.42,white,sin(u*PI))
     }
    })
   }
 }
 function cyclone(){
   const a=pulse(t,200,840,2040,2786);
   if(under){
    g.fillStyle=col('#061533',a*.33);g.fillRect(-200,-240,900,610);
    glow(186,53,170,edge,.25*a);
    for(let j=0;j<21;j++){
     const f=mod(t*.00088+prng(j+20),1);
     const X=110+181*prng(j+119)+28*sin(j+f*3);
     spark(X,158-191*f,-1.37,13+10*prng(j+6),.6,j%3?light:hot,sin(PI*f)*a*.6);
    }
    hold(248,108,pulse(t,98,323,440,756),1.25);
    blastRing(255,151,469,1.23);
    blastRing(256,152,820,1.05);
   }
   waterspout(250,151,301,1613,110,1);
   splash(253,150,456,.81);
   corkscrew();
   wind(1752,2050,.88,205);
   if(under){
    blastRing(110,150,2050,1.47);
    blastRing(110,150,2142,1.14);
    echo(108,124,2050,410,1.43);
   }
   if(!under)slash(115,111,2050,-.5,1.15);
   hit(109,126,2050,1.29);splash(113,151,2040,1.29);
   waterspout(90,150,2068,2645,61,.61);
   if(!under){
    for(let j=0;j<2;j++){
     const tt=t-j*54;
     const a=pulse(tt,2215,2280,2560,2746),z=R(tt,2215,2430);
     shieldRune(66+31*j,24+17*z,.94,a,true,j);
    }
   }
   wind(2640,3010,.51,160);
   if(under)blastRing(253,151,3035,.71)
 }

 g.save();g.lineCap='round';g.lineJoin='round';
 ambient();
 if(t>=0||i===22)switch(i){
  case 1:snap();break;
  case 2:swell();break;
  case 3:wind(204,326,.47,88);hit(121,95,340,.73);break;
  case 4:wind(135,340,.88,161);hit(117,121,340,.95);splash(122,150,340,.79);break;
  case 5:wind(174,340,.81,134);split(340,true);hit(112,117,340,.98);if(!under)slash(113,108,340,-.4,1.1);break;
  case 6:tap();break;
  case 7:spiral();break;
  case 8:
   wind(134,350,.84,154);
   if(!under){slash(112,100,340,-.59,1.09);slash(103,99,461,.84,1.15,true)}
   hit(114,113,340,.64);hit(103,104,461,.78);break;
  case 9:
   if(under){
    for(let j=3;j>0;j--)local(0,0,pulse(t,200,284,347,477)*(.29-.054*j),()=>{
      drawBody(g,poseAtTime(i,t-35*j,rad),true)
    })
   }else slash(114,107,340,.24,1.19,true);
   wind(177,340,1.22,192);hit(108,112,340,.97);break;
  case 10:
   wind(178,339,.85,139);split(340,true);
   if(!under)for(let j of [-1,1])slash(110+3*j,105,340,.71*j,.7,j===-1);
   hit(109,112,340,1);break;
  case 11:rush();break;
  case 12:recover(134,true);if(under)blastRing(x,151,339,.91);break;
  case 13:bulwark();break;
  case 14:
   wind(118,343,1.05,176);
   if(under){blastRing(117,151,340,1.4);blastRing(116,151,451,1.02)}
   if(!under)slash(115,114,340,-.53,.88);
   hit(111,121,340,1.29);splash(118,150,332,1.31);break;
  case 15:cyclone();break;
  case 16:guard();break;
  case 17:hit(232,95,0,.89);break;
  case 18:recover(142,false);break;
  case 19:triumph();break;
  case 20:
   if(!under)gust(237,89,t/312,.89,11);
   splash(228,151,590,.32);splash(234,151,1040,.49);break;
  case 21:armour();break;
  case 22:guard();hit(202,96,0,.81);break;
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
