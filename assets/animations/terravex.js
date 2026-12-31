// Terravex • Standard and Radiant battle animation
window.ScanbornRemakes.register('Terravex', function(images){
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
  {"name":"ready","src":"std2","rect":[4,4,221,332],"pivot":[85.01666666666665,197.97345132743362],"size":0.3487654320987654,"edge":[-28.256,-67.651,45.682,45],"mouth":[-23.672,-47.094],"tip":[-22.094,41.809],"front":[17.886,41.283],"tail":[35.772,-32.891],"core":[-7.102,-13.94],"back":[36.546,45]},
  {"name":"inhale","src":"std2","rect":[229,4,230,329],"pivot":[83.89999999999998,197.28947368421052],"size":0.35514018691588783,"edge":[-28.376,-68.645,50.11,45],"mouth":[-18.213,-62.886],"tip":[-22.498,40.499],"front":[18.213,39.963],"tail":[33.747,-36.102],"core":[-5.464,-24.047],"back":[40.088,45]},
  {"name":"alert","src":"std2","rect":[463,4,335,290],"pivot":[174.45833333333337,156.8181818181818],"size":0.35106382978723405,"edge":[-59.842,-53.649,54.605,45],"mouth":[-59.306,-19.131],"tip":[-25.947,39.117],"front":[29.124,42.823],"tail":[36.007,-47.725],"core":[-17.792,3.956],"back":[43.684,45]},
  {"name":"coil","src":"std2","rect":[802,4,352,247],"pivot":[206.54166666666674,110.84146341463415],"size":0.34309623430962344,"edge":[-69.491,-36.657,48.191,45],"mouth":[-68.828,20.26],"tip":[-22.253,37.855],"front":[9.833,40.96],"tail":[31.568,-26.833],"core":[-20.648,29.166],"back":[38.553,45]},
  {"name":"sprint","src":"std2","rect":[4,340,354,194],"pivot":[171.54166666666666,54],"size":0.3333333333333333,"edge":[-55.847,-16.667,59.153,45],"mouth":[-53.294,9.103],"tip":[-54.3,38.264],"front":[54.3,41.783],"tail":[36.703,-9.5],"core":[-15.988,22.026],"back":[47.322,45]},
  {"name":"sweep","src":"std2","rect":[362,340,330,323],"pivot":[197.18333333333328,192.55752212389382],"size":0.35873015873015873,"edge":[-69.301,-67.641,45.852,45],"mouth":[-32.465,-42.369],"tip":[-68.718,-15.314],"front":[2.164,39.876],"tail":[35.712,-44.533],"core":[-9.74,-10.916],"back":[36.681,45]},
  {"name":"brace","src":"std2","rect":[696,340,294,278],"pivot":[138.4083333333333,138],"size":0.3333333333333333,"edge":[-44.803,-44.667,50.197,45],"mouth":[-31.172,-9.564],"tip":[-31.675,38.2],"front":[22.625,38.703],"tail":[36.703,-33.697],"core":[-9.352,10.079],"back":[40.158,45]},
  {"name":"cast","src":"std2","rect":[994,340,362,261],"pivot":[208.52499999999986,129.5],"size":0.3557312252964427,"edge":[-72.756,-44.644,52.817,45],"mouth":[-69.216,-15.75],"tip":[-34.876,40.589],"front":[35.95,40.589],"tail":[35.95,-28.627],"core":[-20.765,6.12],"back":[42.254,45]},
  {"name":"recoil","src":"std2","rect":[4,667,283,327],"pivot":[125.475,192.67567567567562],"size":0.34796238244514105,"edge":[-42.269,-65.652,53.073,45],"mouth":[-8.922,-58.458],"tip":[-40.413,-14.371],"front":[-20.469,39.163],"tail":[38.838,-28.017],"core":[-2.677,-21.213],"back":[42.458,45]},
  {"name":"dive","src":"std2","rect":[291,667,318,314],"pivot":[154.85000000000002,175.31067961165047],"size":0.3366013071895425,"edge":[-50.776,-57.663,53.233,45],"mouth":[-49.755,42.201],"tip":[47.217,-29.386],"front":[48.232,-9.586],"tail":[36.555,-50.71],"core":[-14.927,43.208],"back":[42.587,45]},
  {"name":"triumph","src":"std2","rect":[613,667,304,326],"pivot":[117.69999999999993,197.6379310344828],"size":0.36477987421383645,"edge":[-41.475,-70.635,66.135,45],"mouth":[-21.458,-61.622],"tip":[-30.262,38.516],"front":[32.462,38.516],"tail":[41.816,-35.212],"core":[-6.437,-23.238],"back":[52.908,45]},
  {"name":"fallen","src":"std2","rect":[921,667,392,115],"pivot":[211.42499999999995,-23.75],"size":0.3364485981308411,"edge":[-69.788,9.336,59.072,45],"mouth":[-68.509,43.413],"tip":[-10.15,41.891],"front":[-2.537,42.398],"tail":[45.165,18.547],"core":[-20.553,43.984],"back":[47.258,45]},
  {"name":"jab","src":"std3","rect":[4,4,349,248],"pivot":[205.2,90.88732394366198],"size":0.29583333333333334,"edge":[-59.522,-25.704,41.062,45],"mouth":[-59.347,17.391],"tip":[-37.482,39.702],"front":[30.789,39.702],"tail":[35.251,-15.182],"core":[-17.804,27.33],"back":[32.849,45]},
  {"name":"wind-up","src":"std3","rect":[357,4,234,324],"pivot":[93.50833333333333,172.40206185567013],"size":0.3069620253164557,"edge":[-27.476,-51.693,41.591,45],"mouth":[-26.391,-26.051],"tip":[-24.076,-1.975],"front":[-3.704,38.306],"tail":[30.095,-28.366],"core":[-7.917,-0.473],"back":[33.273,45]},
  {"name":"power","src":"std3","rect":[595,4,326,296],"pivot":[189.6583333333333,153.12765957446808],"size":0.3263888888888889,"edge":[-60.597,-48.674,42.868,45],"mouth":[-20.184,-23.534],"tip":[-57.107,-7.287],"front":[18.215,40.466],"tail":[33.477,-25.995],"core":[-6.055,1.139],"back":[34.295,45]},
  {"name":"glide","src":"std3","rect":[925,4,313,223],"pivot":[134.9333333333334,90.69736842105263],"size":0.35348837209302325,"edge":[-46.283,-30.647,61.177,45],"mouth":[-44.787,-8.553],"tip":[-22.927,35.7],"front":[-4.265,36.767],"tail":[47.453,-17.084],"core":[-13.436,10.726],"back":[48.942,45]},
  {"name":"crush","src":"std3","rect":[4,332,287,320],"pivot":[165.08333333333334,174.60000000000002],"size":0.32051282051282054,"edge":[-51.629,-54.679,37.473,45],"mouth":[-31.907,8.042],"tip":[-50.278,21.579],"front":[-29.49,36.565],"tail":[23.205,-37.885],"core":[-9.572,21.347],"back":[29.979,45]},
  {"name":"upsweep","src":"std3","rect":[295,332,296,334],"pivot":[152.0333333333333,199.17699115044252],"size":0.34662576687116564,"edge":[-51.312,-67.653,48.169,45],"mouth":[-28.755,-49.684],"tip":[-48.1,-47.592],"front":[13.071,38.151],"tail":[40.258,-35.045],"core":[-8.627,-15.598],"back":[38.536,45]},
  {"name":"rise","src":"std3","rect":[595,332,316,295],"pivot":[130.85000000000002,163.38235294117646],"size":0.3554006968641115,"edge":[-45.083,-56.645,64.025,45],"mouth":[-23.587,-43.569],"tip":[-17.154,20.759],"front":[1.072,36.305],"tail":[46.101,-26.951],"core":[-7.076,-11.684],"back":[51.22,45]},
  {"name":"land","src":"std3","rect":[915,332,360,239],"pivot":[210.14999999999986,81.13235294117646],"size":0.2943722943722944,"edge":[-60.685,-22.706,42.64,45],"mouth":[-60.386,32.165],"tip":[-58.166,39.714],"front":[30.193,41.49],"tail":[26.641,-14.456],"core":[-18.116,36.786],"back":[34.112,45]},
  {"name":"gather","src":"std3","rect":[4,670,316,282],"pivot":[162.96666666666667,140],"size":0.3284671532846715,"edge":[-52.215,-44.672,48.624,45],"mouth":[-40.13,41.956],"tip":[-32.203,38.984],"front":[5.45,39.479],"tail":[37.158,-27.901],"core":[-12.039,43.052],"back":[38.899,45]},
  {"name":"renew","src":"std3","rect":[324,670,296,327],"pivot":[127.35833333333335,198.25],"size":0.36363636363636365,"edge":[-44.858,-70.636,59.506,45],"mouth":[-28.521,-65.312],"tip":[-11.518,37.803],"front":[7.13,39.448],"tail":[40.039,-37.888],"core":[-8.556,-25.6],"back":[47.605,45]},
  {"name":"call","src":"std3","rect":[624,670,369,319],"pivot":[160.83333333333337,186.77272727272725],"size":0.3536977491961415,"edge":[-55.472,-64.646,71.86,45],"mouth":[-24.007,-50.38],"tip":[-44.814,37.646],"front":[46.414,40.314],"tail":[57.084,-31.175],"core":[-7.202,-16.044],"back":[57.488,45]},
  {"name":"buckle","src":"std3","rect":[997,670,316,234],"pivot":[171.60833333333335,83.71428571428567],"size":0.30973451327433627,"edge":[-51.914,-24.69,43.174,45],"mouth":[-40.645,24.986],"tip":[-31.768,38.067],"front":[-14.483,41.337],"tail":[29.433,-17.528],"core":[-12.193,32.191],"back":[34.54,45]}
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
  {"name":"ready","src":"rad2","rect":[4,4,242,339],"pivot":[110.59166666666667,203.3421052631579],"size":0.34441087613293053,"edge":[-36.711,-68.656,43.536,45],"mouth":[-24.416,-45.939],"tip":[-26.494,39.776],"front":[20.779,38.218],"tail":[36.884,-36.588],"core":[-7.325,-13.201],"back":[34.829,45]},
  {"name":"inhale","src":"rad2","rect":[250,4,250,340],"pivot":[110.45833333333337,205.08695652173913],"size":0.3463855421686747,"edge":[-36.876,-69.654,46.603,45],"mouth":[-26.123,-57.262],"tip":[-24.033,39.917],"front":[19.854,39.394],"tail":[37.617,-30.093],"core":[-7.837,-20.447],"back":[37.283,45]},
  {"name":"alert","src":"rad2","rect":[504,4,320,292],"pivot":[192.08333333333337,153.875],"size":0.3380281690140845,"edge":[-63.577,-50.662,41.549,45],"mouth":[-63.223,-14.859],"tip":[-34.67,36.127],"front":[31.101,37.146],"tail":[21.924,-42.901],"core":[-18.967,6.69],"back":[33.239,45]},
  {"name":"coil","src":"rad2","rect":[828,4,315,246],"pivot":[178.9666666666667,108.77777777777777],"size":0.3403361344537815,"edge":[-59.547,-35.66,44.595,45],"mouth":[-59.034,16.018],"tip":[-33.367,35.524],"front":[17.967,40.145],"tail":[34.394,-26.59],"core":[-17.71,26.451],"back":[35.676,45]},
  {"name":"sprint","src":"rad2","rect":[4,348,336,217],"pivot":[159.54166666666666,84.90540540540542],"size":0.35406698564593303,"edge":[-55.072,-28.646,60.708,45],"mouth":[-54.473,-5.047],"tip":[-54.473,37.143],"front":[50.201,37.143],"tail":[37.918,-11.99],"core":[-16.342,12.97],"back":[48.566,45]},
  {"name":"sweep","src":"rad2","rect":[344,348,335,322],"pivot":[210.74166666666667,191.95575221238937],"size":0.35987261146496813,"edge":[-74.401,-67.64,42.918,45],"mouth":[-28.769,-40.476],"tip":[-71.651,-17.678],"front":[1.086,36.603],"tail":[33.654,-36.676],"core":[-8.631,-9.704],"back":[34.334,45]},
  {"name":"brace","src":"rad2","rect":[683,348,297,250],"pivot":[161.45833333333337,124],"size":0.371900826446281,"edge":[-58.559,-44.628,48.549,45],"mouth":[-55.534,-13.066],"tip":[-33.096,38.541],"front":[32.535,37.98],"tail":[33.096,-31.017],"core":[-16.66,7.838],"back":[38.839,45]},
  {"name":"cast","src":"rad2","rect":[984,348,351,242],"pivot":[195,118.68539325842698],"size":0.3803418803418803,"edge":[-72.645,-43.62,57.432,45],"mouth":[-69.989,-15.712],"tip":[-41.305,31.33],"front":[44.174,39.361],"tail":[49.337,-26.038],"core":[-20.997,6.144],"back":[45.945,45]},
  {"name":"recoil","src":"rad2","rect":[4,674,278,324],"pivot":[123.55833333333334,190.89189189189187],"size":0.3512658227848101,"edge":[-41.997,-65.649,52.494,45],"mouth":[-7.947,-61.744],"tip":[-38.147,-19.358],"front":[-20.663,38.923],"tail":[40.267,-19.358],"core":[-2.384,-23.316],"back":[41.995,45]},
  {"name":"dive","src":"rad2","rect":[286,674,331,307],"pivot":[152.35833333333335,173.8571428571429],"size":0.3511705685618729,"edge":[-52.099,-59.649,60.978,45],"mouth":[-46.612,42.419],"tip":[47.142,-30.148],"front":[54.557,-10.549],"tail":[20.128,-50.805],"core":[-13.984,43.348],"back":[48.782,45]},
  {"name":"triumph","src":"rad2","rect":[621,674,352,329],"pivot":[148.29166666666663,200.53846153846155],"size":0.3644859813084112,"edge":[-52.592,-71.636,72.426,45],"mouth":[-18.692,-61.542],"tip":[-36.834,37.965],"front":[31.886,35.766],"tail":[42.332,4.43],"core":[-5.608,-23.187],"back":[57.941,45]},
  {"name":"fallen","src":"rad2","rect":[977,674,380,123],"pivot":[212.9666666666667,-14.692307692307736],"size":0.3391304347826087,"edge":[-70.867,6.339,54.95,45],"mouth":[-69.055,43.025],"tip":[24.553,42.002],"front":[16.369,41.49],"tail":[49.106,13.868],"core":[-20.717,43.736],"back":[43.96,45]},
  {"name":"jab","src":"rad3","rect":[4,4,360,240],"pivot":[202.67499999999998,87.95774647887322],"size":0.30603448275862066,"edge":[-60.801,-25.694,46.617,45],"mouth":[-60.008,4.167],"tip":[-42.467,37.864],"front":[28.619,38.326],"tail":[30.466,-20.298],"core":[-18.002,18.867],"back":[37.293,45]},
  {"name":"wind-up","src":"rad3","rect":[368,4,253,332],"pivot":[118.54166666666663,195.64864864864865],"size":0.3425925925925926,"edge":[-39.241,-65.657,44.351,45],"mouth":[-39.789,-35.298],"tip":[-35.655,0.874],"front":[-0.517,40.147],"tail":[37.722,-30.131],"core":[-11.937,-6.391],"back":[35.481,45]},
  {"name":"power","src":"rad3","rect":[625,4,340,335],"pivot":[208.67499999999995,187.1359223300971],"size":0.3149847094801223,"edge":[-64.469,-57.685,39.79,45],"mouth":[-31.357,-33.114],"tip":[-63.189,-16.485],"front":[19.954,39.102],"tail":[28.031,-24.087],"core":[-9.407,-4.993],"back":[31.832,45]},
  {"name":"glide","src":"rad3","rect":[969,4,333,265],"pivot":[145.9333333333334,130.0561797752809],"size":0.3463035019455253,"edge":[-49.152,-43.654,63.05,45],"mouth":[-48.578,-15.214],"tip":[-32.907,29.185],"front":[-10.969,34.931],"tail":[36.564,19.783],"core":[-14.573,6.463],"back":[50.44,45]},
  {"name":"crush","src":"rad3","rect":[4,343,288,335],"pivot":[144,184.30693069306926],"size":0.308868501529052,"edge":[-43.242,-55.691,42.933,45],"mouth":[-27.021,2.873],"tip":[-40.997,24.303],"front":[-13.045,35.484],"tail":[31.214,-11.569],"core":[-8.106,18.039],"back":[34.346,45]},
  {"name":"upsweep","src":"rad3","rect":[296,343,311,351],"pivot":[173.04999999999995,216.29411764705878],"size":0.3469387755102041,"edge":[-58.65,-73.653,46.126,45],"mouth":[-28.781,-47.823],"tip":[-54.423,-54.626],"front":[17.792,34.335],"tail":[30.351,-33.694],"core":[-8.634,-14.407],"back":[36.9,45]},
  {"name":"rise","src":"rad3","rect":[611,343,342,315],"pivot":[154.39166666666665,178.42857142857144],"size":0.34201954397394135,"edge":[-51.437,-59.658,62.456,45],"mouth":[-31.985,-42.623],"tip":[-12.381,32.18],"front":[12.381,34.243],"tail":[36.627,0.711],"core":[-9.595,-11.078],"back":[49.964,45]},
  {"name":"land","src":"rad3","rect":[957,343,362,258],"pivot":[202.5916666666667,89.95652173913044],"size":0.276,"edge":[-54.811,-23.724,42.617,45],"mouth":[-46.626,26.188],"tip":[-50.789,37.845],"front":[33.304,39.51],"tail":[22.896,-16.691],"core":[-13.988,32.961],"back":[34.093,45]},
  {"name":"gather","src":"rad3","rect":[4,698,295,276],"pivot":[177.11666666666667,130.76744186046517],"size":0.3208955223880597,"edge":[-55.552,-40.679,36.224,45],"mouth":[-36.301,35.745],"tip":[-28.557,37.197],"front":[9.196,36.713],"tail":[23.233,-24.757],"core":[-10.89,39.077],"back":[28.979,45]},
  {"name":"renew","src":"rad3","rect":[303,698,328,336],"pivot":[152.375,203.75862068965512],"size":0.35365853658536583,"edge":[-52.474,-70.646,60.343,45],"mouth":[-29.872,-60.493],"tip":[-12.802,38.192],"front":[7.468,37.659],"tail":[41.074,-31.154],"core":[-8.962,-22.516],"back":[48.274,45]},
  {"name":"call","src":"rad3","rect":[635,698,382,319],"pivot":[164.79999999999995,185.60550458715602],"size":0.3504823151125402,"edge":[-56.358,-63.65,74.372,45],"mouth":[-25.904,-47.399],"tip":[-33.305,37.184],"front":[35.419,34.012],"tail":[47.049,-1.407],"core":[-7.771,-14.135],"back":[59.498,45]},
  {"name":"buckle","src":"rad3","rect":[1021,698,325,216],"pivot":[174.5916666666667,82.78082191780823],"size":0.35096153846153844,"edge":[-59.871,-27.649,51.033,45],"mouth":[-38.644,30.435],"tip":[-26.998,37.317],"front":[1.059,32.553],"tail":[41.82,5.555],"core":[-11.593,35.678],"back":[40.826,45]}
]};
// Whole-pose cel animation. Poses share a floating root; shot paths are relative
// to each drawing's painted beak, wings and talons. No body deformations.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=249,Y=106,TX=112,TY=102,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Burrow Scratch","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Dust Spout","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Sand Pursuit","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Burrow Blitz","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Earth Siphon","ms":2120,"pre":320,"impact":660,"aliases":["Soul Drain"]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Hollow Ambush","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Wing Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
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
move(1,[19,52,21,111,22,167,23,244,32,294,38,440,22,532,34,835,21,1019,19],
 [112,6,0],[315,-80,0,9],[433,-81,0],[538,-73,0],[842,0,0,13]);
move(2,[19,45,39,130,21,168,26,464,21,576,20,812,19],
 [95,1,0],[193,-10,0],[351,-9,0],[540,2,0],[800,0,0]);
move(3,[19,45,21,90,22,176,23,247,31,406,21,492,34,650,22,739,19],
 [107,5,0],[315,-68,0,6],[405,-69,0],[650,0,0,6]);
move(4,[19,38,22,100,37,157,34,217,35,340,38,460,22,558,34,881,22,1015,19],
 [93,0,0],[340,-86,0,36],[478,-86,0],[555,-80,0],[887,0,0,15]);
move(5,[19,38,22,92,23,184,38,240,32,307,36,460,32,545,34,857,22,1025,19],
 [62,4,0],[239,-58,0,7],[331,-76,0,2],[456,-75,0],[541,-71,0],[862,0,0,10]);
move(6,[19,53,20,102,32,275,38,395,32,511,21,666,19],
 [131,2,0],[324,-10,0],[412,-10,0],[650,0,0]);
move(7,[19,32,22,105,40,171,41,461,26,579,20,767,19],
 [116,3,0],[270,-5,0],[772,0,0]);
move(8,[19,44,22,97,21,136,23,243,32,299,24,443,38,510,34,868,22,1056,21,1240,19],
 [106,10,0],[233,-43,0,6],[335,-79,0,3],[461,-80,0],[516,-77,0],[890,0,0,18]);
move(9,[19,18,22,65,28,248,37,301,36,429,34,617,38,775,21,920,19],
 [63,0,0],[180,-18,-117],[246,-77,-117],[332,-81,0],[423,-79,5,2],[638,0,0,19]);
move(10,[19,42,21,100,32,155,34,222,35,307,24,406,38,537,22,622,34,888,22,1049,19],
 [108,3,0],[329,-82,9,19],[405,-81,5],[471,-81,0],[621,-74,0],[910,0,0,10]);
move(11,[19,60,22,142,26,229,21,260,26,324,21,374,26,492,20,639,21,835,19],
 [121,0,0],[202,-7,0],[263,-2,0],[306,-9,0],[369,-4,0],[415,-11,0],[694,0,0]);
move(12,[19,51,21,119,22,221,39,496,21,655,20,736,40,1096,20,1257,19],
 [186,-7,0],[414,-8,0],[730,0,0]);
move(13,[19,43,39,104,22,171,41,496,26,626,21,901,20,1031,19],
 [113,4,0],[271,-4,0,10],[472,-5,0],[850,0,0]);
move(14,[19,30,22,74,37,137,34,190,28,255,35,340,38,605,22,734,37,820,34,1120,38,1235,21,1364,19],
 [69,5,0],[340,-89,0,52],[604,-89,0],[733,-84,0],[1122,0,0,23]);
move(21,[19,37,22,89,32,197,23,250,34,296,33,478,32,546,38,633,34,928,22,1038,19],
 [159,10,0],[332,-89,3,8],[451,-91,2],[555,-80,0],[634,-76,0],[933,0,0,11]);
move(15,[19,102,21,219,22,303,37,391,28,1660,37,1912,32,1980,36,2215,37,2330,34,2542,35,2650,38,2820,22,3068,20,3438,19],
 [288,2,0],[446,2,6,19],[624,-16,-128],[770,-23,-128],[1660,-108,-128],[1877,-108,0],[2020,-100,0],[2193,-91,32,6],[2650,0,0,16]);
move(16,[19,53,21,119,22,224,25,1036,22,1189,21,1309,19],[131,2,0],[292,-6,0],[990,-6,0],[1264,0,0]);
move(22,[25,432,22,572,21,783,19],[118,9,0],[257,-2,0],[493,1,0],[772,0,0]);
move(17,[27,214,38,376,22,527,21,743,19],[192,23,4,4],[268,20,0],[518,14,0],[766,0,0,4]);
move(18,[19,76,21,199,39,384,20,562,40,945,20,1172,19],[274,-1,0],[684,2,0],[990,0,0]);
move(19,[19,115,21,234,22,393,37,619,41,844,29,1345,37,1470,34,1550,38,1704,22,1862,40,2296,20,2474,40],
 [383,0,0],[1550,0,0,36]);
move(20,[27,170,21,303,22,489,42,979,30],[154,10,0,4],[307,5,0],[493,3,0],[867,0,0],[983,-7,0],[1114,-10,0]);
function poseAtTime(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std,u=mod(t,rad?2250:2240);
 let k=19,x=X,y=Y;
 if(i===0){
  k=poseAt(rad?[19,472,20,1135,19,1515,21,1879,19]:[19,425,20,1015,19,1380,21,1752,19],u);
 }else if(t<0){if(i===22)k=25}
 else{
  const {poses,path}=takes[i];k=poseAt(poses,t);
  for(let j=1;j<path.length;j++){
   const [b,dx,dy,lift=0]=path[j],[a,ox,oy]=path[j-1];
   if(t>=b){x=X+dx;y=Y-dy;continue}
   const f=(t-a)/(b-a),v=step(f);
   x=X+mix(ox,dx,v);y=Y-mix(oy,dy,v)-4*lift*f*(1-f);break
  }
  if(rad){
   if(i===1&&t>=234&&t<294)k=24;
   if(i===2&&t>=111&&t<168)k=20;
   if(i===5&&t>=172&&t<240)k=22;
   if(i===8&&t>=140&&t<189)k=34;
   if(i===9&&t>=426&&t<485)k=37;
   if(i===10&&t>=224&&t<307)k=32;
   if(i===14&&t>=135&&t<190)k=41;
   if(i===15&&t>=325&&t<391)k=34;
   if(i===19&&t>=749&&t<844)k=29;
   if(i===20&&t>=432&&t<489)k=42;
  }
 }
 const p=sheet[k],burrow=(i===15&&t>=391&&t<1912)||(i===9&&t>=65&&t<335);
 const hidden=burrow&&y+p.edge[1]>=ground;
 return {x,y,k,p,i,t,rad,hidden,burrow,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1],cx:x+p.core[0],cy:y+p.core[1]};
}
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad,hidden,burrow}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 if(hidden)return;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const lift=Y-y;
 if(!clean&&lift>=0){
  g.save();g.translate(x,151);g.scale(1,.154);
  const size=(i===20&&k===30?70:34)-lift*.29;
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#020511e3');sh.addColorStop(1,'#02051100');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 if(burrow){g.save();g.beginPath();g.rect(-50,-50,500,ground+50);g.clip()}
 g.drawImage(images[p.src],a,b,w,h,...box);
 if(burrow)g.restore();
}


// Each form owns both paint passes. All effects track the current drawing's
// beak, talon or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fff6d8','#ffe09a','#ffae40','#b65821','#49251c'],
 ['#ffffff','#ffe6ac','#ffb05b','#ff3d40','#b01431','#340e24']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffdd96':'#ffd351',mist=rad?'#ffafa0':'#fff0bc';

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
 // Facets are keyed to the two plumages. Each chip follows a ballistic arc.
 const ore=rad?['#170f20','#392031','#63414d','#af4841','#ff5a4f']:['#512419','#995322','#c5853f','#f2bc68','#ffdb98'];
 const gild=rad?'#ffcc69':'#fff3c7';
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
 function rim(ax,ay,w,a){
  if(a<.01)return;
  if(under){
   local(ax,ay,a,()=>{
    g.scale(1,.23);ball(0,0,w,'#100b1a');ring(0,0,w,w,fire,2.9);
    for(let j=0;j<4;j++)ring(0,0,w+3,w+3,light,1,j*1.61,j*1.61+.9);
   })
  }else{
   ring(ax,ay,w,w*.23,col(hot,a),1.35,.14,PI-.11);
   for(let j=0;j<8;j++)shard(ax+w*cos(j*.404+.121),ay+w*.21*sin(j*.404+.121),2+2.5*prng(8+j),j*.6,a,.62)
  }
 }
 function plumage(x,y,a,size,rot,washed=false){
  local(x,y,a,()=>{
   path('M-1 .23Q-.33 -.68 .96 -.16L.42 .04L.57 .1Q-.33 .57 -1 .23',washed?ore[2]:rad?'#a71f35':'#b16c38',ore[0],.045);
   path('M-1 .23Q-.57 -.29 -.01 -.3L-.24 -.08L.28 -.28Q.44 -.27 .96 -.16L.03 -.04L.15 .07L-.57 .11Z',washed?ore[3]:rad?'#ff5250':'#ffe192');
   path('M-1.34 .53Q-.62 -.03 .81 -.14Q-.27 -.05 -1.34 .64Z',gild)
  },size,rot)
 }
 function feathers(ax,ay,at,n=8,amount=1,fallen=false){
  if(under)return;
  for(let j=0;j<n;j++){
   const u=C((t-at-j*71)/(774+prng(j+80)*420));if(!u||u===1&&!fallen)continue;
   const d=j%2?1:-1,h=prng(j+132),far=(29+58*h)*amount;
   const px=ax+d*far*(1-(1-u)**2)+sin(u*9+j*14)*6*amount;
   const py=mix(ay,153+9*h,u*u)-(23+42*prng(j+311))*sin(u*PI)*amount;
   const c=fallen?.97:1-R(u,.55,1);
   plumage(px,py,c*R(u,0,.13),5.4+3.1*h,4*PI*(1-u)+.19-j*.08,fallen&&u>.72)
  }
 }
 function send(from,to,arc,scale,kind,dy=0){
  if(under||t<from||t>=to+48)return;
  const launch=poseAtTime(i,from,rad),u=C((t-from)/(to-from));
  const a=1-R(t,to,to+48);
  const v=kind==='tap'?launch.tx:launch.mx;
  const b=kind==='tap'?launch.ty:launch.my;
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
 function shield(begin,end){
  const q=pulse(t,begin-137,begin,end,end+250),u=1-R(t,10,247),kx=X-44+(i===22?7*u:0);
  if(!q)return;
  if(under){
   glow(kx,106,54,fire,.28*q);fissure(X,begin-144,end+205,.75);
   if(i===16)chips(kx,149,begin-39,.52,8,349);
   return;
  }
  local(kx,106,q,()=>{
   const grad=g.createLinearGradient(-23,0,19,0);
   grad.addColorStop(0,col(fire,.62));grad.addColorStop(.66,col(light,.16));grad.addColorStop(1,col(fire,0));
   path('M14 -49L-11 -41L-25 -18L-23 14Q-21 35 16 44L26 -31Z',grad);
   path('M14 -49L-11 -41L-25 -18L-23 14Q-21 35 16 44',null,hot,1.8);
   for(let r=0;r<6;r++){
    const angle=(r-2.5)*.406;
    const dx=-21+24*(1-cos(angle))+.6*abs(r-2.5),dy=42*sin(angle);
    local(dx,dy,q,()=>{
     path('M-4 -7L4 -10L15 -3L9 6L0 9L-6 5Z',col(ore[1],.82),light,.9);
     path('M-4 -7L4 -10L15 -3L2 -2L-6 5Z',ore[3]);
     path('M-4 -7L4 -10L3 -3L-6 5Z',gild)
    },.95,-angle)
   }
   star(-20,35*sin(.006*t),6.8,.97,white,.37)
  },.43+.57*q)
 }
 // Draw the path as a series of cracked plates and raised ridges. The
 // shaded opening travels along that same path before the buried talon rises.
 function tunnel(big){
  const entry=big?444:79,sink=big?625:158,start=big?667:139,end=big?1660:261;
  const bx=big?230:242,ex=big?105:156,z=big?1:.61;
  const f=R(t,start,end),a=pulse(t,entry,sink,end+18,end+(big?390:175));
  if(!a)return;
  const locate=u=>[mix(bx,ex,u),151+sin(PI*u)*(big?6:2.75)+sin(PI*4*u)*1.76];
  const [xx,yy]=locate(f);
  if(under){
   for(let k=0;k<22;k++){
    const u=k/22;if(u>f)break;
    const side=(k%2)?-1:1;
    const [x1,y1]=locate(u),[x2,y2]=locate(Math.min(f,u+1/22));
    const bright=a*(1-.6*(f-u));
    line(x1,y1,x2,y2,7*z,col(ore[0],bright));
    line(x1,y1-1,x2,y2-1,2.3*z,col(fire,bright));
    line(x1,y1-1,x2,y2-1,1*z,col(gild,bright));
    const width=15+prng(k+7)*16;
    if(k%3){
     path('M'+x1+' '+y1+'l-11 '+(side*4*z)+' l5 '+side*6*z+' l-'+width*.4+' '+side*4*z,null,col(ore[0],a),2.7*z);
     path('M'+x1+' '+y1+'l-11 '+(side*4*z)+' l5 '+side*6*z+' l-'+width*.4+' '+side*4*z,null,col(light,bright),1*z)
    }
   }
   glow(xx,yy,44*z,fire,a*.49)
  }
  for(let j=0;j<11;j++){
   const q=mod(t/(big?375:159)+prng(j+13),1);
   const d=j%2?1:-1,r=prng(j+32);
   if(under===(d===-1)){
    const xp=xx+z*(q*(17+r*8)+r*8-10);
    const yp=yy+d*4-4*q*(1-q)*(6+r*22)*z;
    shard(xp,yp,(2+2*r)*z,q*6+j*2,a*sin(PI*q));
    spark(xp+7,yp-5,PI+.35,6*z,.76,gild,a*sin(q*PI))
   }
  }
  rim(xx,yy,Math.max(1,(19+10*sin(f*PI))*a*z),a)
 }
 function slowCue(){
  if(under||t<2725||t>3550)return;
  const a=pulse(t,2725,2860,3180,3510);
  local(71,96,a,()=>{
   for(let j=0;j<3;j++){
    let f=mod((t-2725)/728+j/3,1);
    local(0,f*43-22,sin(f*PI)**.49,()=>{
     path('M-9 -6L0 -1L9 -6L9 -1L0 5L-9 -1Z','#ffc565','#593620',1.25);
     path('M-8 -5L0 0L8 -5',null,'#fff4c8',1.7);
    })
   }
   for(let k=0;k<4;k++){
    let f=mod((t-2725)/728+k*.217,1),p=(k%2?1:-1)*(11+k);
    spark(p,f*39-20,PI/2,13,.64,light,sin(f*PI))
   }
  })
 }
 function ambush(){
  const charge=pulse(t,35,237,367,591);
  if(under&&charge){
   hold(X,113,charge,.92);
   ring(X,151,63-charge*32,10-charge*4,col(light,charge),1.1);
  }
  if(!under){
   const w=pulse(t,262,371,412,480);
   if(w>0){
    const h=poseAtTime(i,Math.min(t,498),rad);
    star(h.mx,Math.min(h.my,145),10,w,white,.005*t)
   }
   blastRing(X,151,478,.94)
  }
  sand(239,151,450,.92,16);chips(235,150,460,.84,14,480);
  fissure(233,151,459,1213,.78);tunnel(true);
  const a=pulse(t,1370,1690,2099,2460);
  if(under&&a>0){
   const gath=R(t,1489,1801);
   for(let j=0;j<3;j++){
    const r=10+(1-gath)*(52+j*19);
    ring(110,150,r,.22*r,col(j%2?light:hot,(1-gath)*a),1.2+j*.6)
   }
   glow(115,133,66,fire,a*.57);
   for(let k=0;k<26;k++){
    const h=mod((t-1400)/602+prng(k+3),1),r=prng(k+83);
    const dx=110+cos(2.4*k)*(28+36*r);
    spark(dx,148-h*(28+66*r),-1.53,7+18*h,1.1,k%2?gild:fire,sin(PI*h)*a)
   }
  }
  fissure(109,149,1468,2740,1.25);
  rocks(112,1703,1.21,728,9);
  sand(113,151,1710,1.21,22,0,726);
  chips(110,147,1728,1.22,21,710);
  if(!under)blastRing(112,149,1740,1.17);
  const strike=pulse(t,1900,2034,2110,2354);
  if(under&&strike>0){
   local(118,151,strike,()=>{
    g.scale(1,R(t,1888,2050));
    for(let k=-3;k<=3;k++){
     const d=k*10,h=-107+abs(k)*22;
     path('M'+d+' 1l'+(k*7-10)+' '+(h*.7)+' L'+(k*22+1)+' '+h+'L'+(d+5)+' -4Z',col(k%2?fire:light,.52));
     spark(k*12,h*.67,-PI/2+k*.11,53,1.25,gild,1)
    }
   })
  }
  if(!under){
   slash(106,98,2025,-1.02,.91);slash(116,108,2050,-1.09,1.09);
   slash(128,111,2070,-1.2,.77);
   blastRing(99,149,2050,1.15);
   const tw=pulse(t,1980,2040,2089,2206);if(tw>0)star(tx,ty,14,tw,white,t*.011)
  }
  hit(103,65,2050,1.14);chips(102,118,2042,.91,11,526);
  if(under)echo(102,73,2050,484,1.23);
  wind(2287,2555,.54,187);sand(X,151,2645,.77,13);chips(X,150,2650,.44,8,281);
  if(!under)blastRing(X,150,2650,.65);
  slowCue()
 }
 function victory(){
  const q=pulse(t,286,713,1230,1980);
  if(under&&q){
   glow(X,89,114,fire,.47*q);
   for(let k=0;k<14;k++){
    const a=TAU*k/14+.00046*t, v=R(t,375,976),r=52+v*52;
    spark(x+cos(a)*r,89+sin(a)*r*.64,a,27*q,k%2?1.44:2.1,k%2?gild:fire,.82*q)
   }
   for(let h=0;h<2;h++){
    const v=C((t-835-h*110)/790);
    ring(X,88,31+56*v,31+56*v,col(h?light:gild,.72*sin(v*PI)),1.4*(1-v))
   }
  }
  if(!under){
   for(let k=0;k<15;k++){
    const v=mod(t/690+prng(k+99),1),ang=TAU*k/15+.0014*t;
    const a=sin(v*PI)*q, r=63+31*v;
    star(x+cos(ang)*r,82+sin(ang)*r*.67,5.2*a,a,k%2?gild:hot,.3+t*.001)
   }
   if(t>967&&t<1285){
    const h=(t-967)/318;
    for(let k=0;k<3;k++){
     let u=C(h-k*.16);ring(mx-11,my,5+31*u,5+31*u,col(hot,sin(PI*u)),1.6*(1-u),2.41,3.56)
    }
   }
   blastRing(X,150,1550,.75)
  }
  sand(X,151,390,.82,10);sand(X,150,1551,.82,11);
  feathers(X,82,466,14,.98)
 }
 function pound(big){
  wind(108,312,big?1:.68,129);
  const u=pulse(t,222,299,340,476);
  if(u&&under)for(let j=-2;j<=2;j++){
   spark(128+j*15,128-14*abs(j),1.6+(j+1)*.097,55*u,2.2-abs(j)*.47,j%2?light:gild,.78*u)
  }
  const z=big?1.08:.8;
  hit(112,136,340,z);sand(112,151,342,1.01*z,17);chips(112,144,340,z,16);
  if(!under)blastRing(112,151,340,z*1.14);
  if(big){
   fissure(112,151,325,939,1.04);
   rocks(112,340,1,568,7);
   if(under)echo(112,139,342,414,.76)
  }
 }
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:break;
  case 1:
   wind(156,315,.57);sand(X,151,131,.72,9,1);chips(118,146,324,.71,11);
   if(!under){
    for(let j=0;j<3;j++)slash(111+j*4,119+j*5,333+19*j,.91,.65-j*.05,true);
   }
   hit(114,137,340,.66);break;
  case 2:
   hold(216,104,pulse(t,31,111,172,227),.61);
   send(175,340,2,1.1,'dust');hit(TX,TY,340,.82);chips(TX,118,325,.62,10,395);
   sand(106,120,282,.84,18,-1,491);break;
  case 3:{
   const q=poseAtTime(3,340,rad);
   wind(169,333,.48,84);hit(q.mx-3,q.my,340,.63);
   if(!under)for(let j=-1;j<=1;j++)spark(q.mx-8,q.my+j*4,PI-.03,44-16*abs(j),1.2-abs(j)*.48,j?light:white,pulse(t,277,341,381,477));
   break}
  case 4:pound(false);break;
  case 5:
   sand(156,151,196,.61,11);
   hold(141,105,pulse(t,155,247,291,346),.65);
   fissure(103,151,293,810,.97);rocks(103,304,.72,463,5);chips(104,136,296,.77,10);
   if(!under)slash(117,97,340,-1.18,1.14);
   hit(118,69,340,.86);break;
  case 6:
   send(236,340,-10,.87,'tap');
   if(!under)echo(TX,TY,340,347,.52);
   hit(TX,TY,340,.49);break;
  case 7:
   send(175,340,-2,1,'wave');hit(TX,TY,340,.57);
   if(!under)for(let h=0;h<3;h++)echo(103,105,340+h*72,490,.94-h*.11);
   break;
  case 8:
   sand(242,151,137,1.27,19,1);sand(190,149,233,1.07,14,1);chips(200,145,201,.56,8);
   wind(89,345,.89,202);hit(99,88,340,.82);
   if(!under){slash(103,92,340,-.07,1.03,true);slash(104,94,374,.08,.72)}
   break;
  case 9:
   tunnel(false);chips(X,149,113,.62,9,249);sand(X,151,88,.71,11);
   rocks(129,246,.64,347,5);chips(125,146,250,.71,13,442);
   if(!under){blastRing(132,150,260,.72);slash(122,86,340,-1.21,.89)}
   hit(117,63,340,.82);break;
  case 10:
   wind(120,308,.63);split(340,true);hit(102,89,340,.64);
   if(!under){slash(112,94,337,-.59,.97);slash(117,104,383,.89,.94,true)}
   chips(114,140,351,.66,7);break;
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-14,14,-2][j];
    send(at-165,at,[13,-14,.4][j],.87,'dart',h);
    hit(TX,TY+h,at,.52+j*.061)
   }break;
  case 12:siphon();break;
  case 13:
   send(175,340,9,1,'burst');hit(TX,TY,340,.76);
   if(!under){
    echo(100,104,340,521,1.27);echo(100,104,439,438,.9);
    for(let h=0;h<8;h++){
     const a=h*PI/4,u=pulse(t,368,516,541,770),r=15+42*R(t,362,662);
     local(100+r*cos(a),104+r*sin(a),u,()=>path('M-7 0L0 -3L15 0L0 3Z',light,hot,.7),.9,a)
    }
   }break;
  case 14:pound(true);break;
  case 21:
   hold(219,90,pulse(t,46,128,193,264),.84);wind(179,334,.78,163);
   sand(X,148,152,.95,15,1);hit(100,94,340,1.09);
   if(!under){
    for(let j=-1;j<=1;j++)spark(92,94+j*7,PI-.17,58-14*abs(j),2.22-abs(j),j?light:white,pulse(t,277,341,370,501))
   }else echo(101,94,341,418,1.19);
   chips(106,125,345,.7,11);break;
  case 15:ambush();break;
  case 16:shield(278,960);break;
  case 22:shield(-524,419);hit(X-56,97,0,.71);chips(X-34,146,17,.53,9,411);break;
  case 17:hit(X-21,92,0,.77);feathers(X-5,89,0,5,.77);sand(X+19,152,252,.55,8,1);break;
  case 18:heal(340);break;
  case 19:victory();break;
  case 20:
   feathers(X,87,121,9,.95,true);sand(X,151,459,.49,8);sand(X-11,151,976,.89,16);
   if(!under)blastRing(X-12,151,980,.58);
   break;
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
