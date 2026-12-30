// Mossback • Standard and Radiant battle animation
window.ScanbornRemakes.register('Mossback', function(images){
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
  {"name":"ready","src":"std2","rect":[4,4,321,267],"pivot":[166,145.59504132231405],"size":0.3865814696485623,"edge":[-62.626,-54.738,57.987,45],"mouth":[-55.668,-4.869],"tip":[-1.546,-40.821],"front":[-15.463,41.521],"tail":[37.885,8.275],"core":[-16.7,13.084],"back":[46.39,45]},
  {"name":"inhale","src":"std2","rect":[329,4,313,283],"pivot":[149,164.5702479338843],"size":0.39672131147540984,"edge":[-57.525,-63.702,63.079,45],"mouth":[-47.21,-27.203],"tip":[4.761,-47.833],"front":[-11.108,41.43],"tail":[42.052,6.518],"core":[-14.163,-1.21],"back":[50.463,45]},
  {"name":"alert","src":"std2","rect":[646,4,324,254],"pivot":[157,132.44262295081967],"size":0.3860759493670886,"edge":[-59.07,-49.589,62.544,45],"mouth":[-52.506,7.937],"tip":[2.316,-34.532],"front":[-7.722,42.297],"tail":[42.082,7.165],"core":[-15.752,21.279],"back":[50.035,45]},
  {"name":"crouch","src":"std2","rect":[974,4,321,224],"pivot":[158,108.9609375],"size":0.40894568690095845,"edge":[-62.978,-42.923,64.613,45],"mouth":[-51.118,28.233],"tip":[0.409,-25.748],"front":[-9.406,40.502],"tail":[44.575,7.786],"core":[-15.335,34.269],"back":[51.691,45]},
  {"name":"leap","src":"std2","rect":[4,291,366,204],"pivot":[202,93.70588235294122],"size":0.4273743016759777,"edge":[-84.62,-38.338,67.953,45],"mouth":[-50.858,8.673],"tip":[-6.838,-21.243],"front":[-57.268,27.05],"tail":[34.19,3.545],"core":[-15.257,21.751],"back":[54.362,45]},
  {"name":"swipe","src":"std2","rect":[374,291,337,258],"pivot":[187,139.9847328244275],"size":0.3981762917933131,"edge":[-72.866,-54.146,57.736,45],"mouth":[-42.605,-4.374],"tip":[1.991,-38.617],"front":[-68.486,-5.17],"tail":[37.827,-1.188],"core":[-12.781,13.401],"back":[46.188,45]},
  {"name":"brace","src":"std2","rect":[715,291,322,239],"pivot":[164,120.96000000000004],"size":0.3980891719745223,"edge":[-63.694,-46.561,60.908,45],"mouth":[-46.178,25.494],"tip":[-3.583,-29.443],"front":[-11.146,40.621],"tail":[40.207,2.404],"core":[-13.854,32.516],"back":[48.726,45]},
  {"name":"cast","src":"std2","rect":[1041,291,321,252],"pivot":[150,133.4112903225806],"size":0.3961661341853035,"edge":[-57.84,-51.268,65.764,45],"mouth":[-48.332,-9.275],"tip":[-3.565,-36.214],"front":[-1.981,40.246],"tail":[45.955,-2.144],"core":[-14.5,10.264],"back":[52.611,45]},
  {"name":"recoil","src":"std2","rect":[4,553,288,296],"pivot":[141,169.8461538461538],"size":0.37142857142857144,"edge":[-50.886,-61.6,52.743,45],"mouth":[-12.629,-47.486],"tip":[20.8,-46.371],"front":[-42.714,-19.257],"tail":[29.714,10.086],"core":[-3.789,-14.191],"back":[42.194,45]},
  {"name":"touchdown","src":"std2","rect":[296,553,347,270],"pivot":[186,157.57042253521126],"size":0.41887905604719766,"edge":[-76.236,-64.327,65.345,45],"mouth":[-52.779,13.584],"tip":[-1.676,-40.87],"front":[-36.861,37.879],"tail":[36.861,-14.062],"core":[-15.834,24.894],"back":[52.276,45]},
  {"name":"triumph","src":"std2","rect":[647,553,298,310],"pivot":[152,205.38167938931292],"size":0.4517241379310345,"edge":[-66.855,-90.969,63.693,45],"mouth":[-19.424,-58.445],"tip":[16.262,-73.803],"front":[-53.755,-76.514],"tail":[28.91,-3.334],"core":[-5.827,-21.205],"back":[50.954,45]},
  {"name":"fallen","src":"std2","rect":[949,553,350,210],"pivot":[187,95.85106382978722],"size":0.41228070175438597,"edge":[-75.447,-37.868,65.14,45],"mouth":[-50.298,37.167],"tip":[-3.298,-20.553],"front":[-23.5,40.877],"tail":[44.526,12.018],"core":[-15.089,39.987],"back":[52.112,45]},
  {"name":"step","src":"std3","rect":[4,4,310,264],"pivot":[157,145.75],"size":0.3973509933774834,"edge":[-60.795,-56.325,58.808,45],"mouth":[-53.642,3.675],"tip":[2.384,-36.06],"front":[-51.656,27.914],"tail":[36.556,2.483],"core":[-16.093,18.552],"back":[47.046,45]},
  {"name":"dig","src":"std3","rect":[318,4,298,266],"pivot":[160,147.52173913043478],"size":0.39655172413793105,"edge":[-61.862,-56.914,52.741,45],"mouth":[-35.69,29.138],"tip":[1.586,-34.31],"front":[-23.793,40.241],"tail":[30.534,-8.138],"core":[-10.707,34.848],"back":[42.193,45]},
  {"name":"bash","src":"std3","rect":[620,4,331,244],"pivot":[147,128.88636363636363],"size":0.4086687306501548,"edge":[-58.44,-51.037,73.152,45],"mouth":[-48.632,25.793],"tip":[-0.817,-31.421],"front":[-35.554,40.913],"tail":[42.502,1.681],"core":[-14.589,32.707],"back":[58.521,45]},
  {"name":"bound","src":"std3","rect":[955,4,345,203],"pivot":[169,92.6875],"size":0.42729970326409494,"edge":[-70.504,-37.896,73.068,45],"mouth":[-53.412,19.789],"tip":[-7.264,-17.813],"front":[-41.875,40.3],"tail":[41.875,9.534],"core":[-16.024,28.865],"back":[58.455,45]},
  {"name":"jab","src":"std3","rect":[4,274,340,243],"pivot":[206,127.33333333333337],"size":0.4066265060240964,"edge":[-82.139,-50.151,52.455,45],"mouth":[-41.476,-3.795],"tip":[3.253,-35.512],"front":[-78.886,-0.949],"tail":[31.31,5.964],"core":[-12.443,13.771],"back":[41.964,45]},
  {"name":"backswing","src":"std3","rect":[348,274,282,272],"pivot":[138,160.70689655172418],"size":0.4233576642335766,"edge":[-56.73,-66.343,58.847,45],"mouth":[-40.642,-5.38],"tip":[10.161,-45.599],"front":[-49.956,-55.336],"tail":[34.292,-1.993],"core":[-12.193,12.757],"back":[47.077,45]},
  {"name":"dive","src":"std3","rect":[634,274,308,263],"pivot":[146,154.94656488549617],"size":0.43666666666666665,"edge":[-62.007,-65.913,68.557,45],"mouth":[-34.06,16.18],"tip":[-2.62,-39.713],"front":[-26.2,35.393],"tail":[37.553,-34.473],"core":[-10.218,26.555],"back":[54.845,45]},
  {"name":"land","src":"std3","rect":[946,274,342,240],"pivot":[175,117.578125],"size":0.38323353293413176,"edge":[-65.533,-43.527,62.084,45],"mouth":[-47.138,28.904],"tip":[1.15,-26.665],"front":[-5.749,40.018],"tail":[40.24,2.844],"core":[-14.141,34.699],"back":[49.667,45]},
  {"name":"proud","src":"std3","rect":[4,550,310,277],"pivot":[164,156.83050847457628],"size":0.39072847682119205,"edge":[-62.517,-59.715,55.093,45],"mouth":[-41.417,-40.179],"tip":[7.033,-42.914],"front":[-2.344,39.921],"tail":[32.821,2.411],"core":[-12.425,-9.514],"back":[44.074,45]},
  {"name":"call","src":"std3","rect":[318,550,305,276],"pivot":[157,157.7372881355932],"size":0.39730639730639733,"edge":[-60.788,-61.081,56.815,45],"mouth":[-46.882,-35.653],"tip":[7.946,-44.394],"front":[-1.192,40.232],"tail":[37.347,3.68],"core":[-14.065,-6.618],"back":[45.452,45]},
  {"name":"rear","src":"std3","rect":[627,550,292,298],"pivot":[161,174.66666666666663],"size":0.38028169014084506,"edge":[-59.704,-64.901,47.915,45],"mouth":[-28.901,-39.803],"tip":[14.831,-49.31],"front":[-52.859,-21.169],"tail":[21.676,-2.915],"core":[-8.67,-9.274],"back":[38.332,45]},
  {"name":"buckle","src":"std3","rect":[923,550,317,238],"pivot":[151,124.3671875],"size":0.41423948220064727,"edge":[-60.893,-49.861,66.693,45],"mouth":[-50.123,25.531],"tip":[2.071,-29.977],"front":[-16.155,41.272],"tail":[46.395,6.476],"core":[-15.037,32.54],"back":[53.354,45]}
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
  {"name":"ready","src":"rad2","rect":[4,4,345,276],"pivot":[181,157.82835820895522],"size":0.39762611275964393,"edge":[-70.38,-61.166,63.223,45],"mouth":[-48.51,-17.427],"tip":[3.181,-43.671],"front":[-10.338,40.626],"tail":[40.558,11.599],"core":[-14.553,5.047],"back":[50.578,45]},
  {"name":"inhale","src":"rad2","rect":[353,4,335,293],"pivot":[175,177.36090225563908],"size":0.40672782874617736,"edge":[-69.55,-70.511,63.043,45],"mouth":[-39.453,-46.107],"tip":[9.761,-53.835],"front":[-10.168,41.339],"tail":[41.08,9.615],"core":[-11.836,-13.309],"back":[50.434,45]},
  {"name":"alert","src":"rad2","rect":[692,4,334,268],"pivot":[170,151.86363636363637],"size":0.4049079754601227,"edge":[-67.215,-59.871,64.38,45],"mouth":[-48.589,-3.589],"tip":[4.859,-40.84],"front":[-6.479,42.166],"tail":[42.515,11.798],"core":[-14.577,13.903],"back":[51.504,45]},
  {"name":"crouch","src":"rad2","rect":[1030,4,343,231],"pivot":[165,116.76086956521738],"size":0.41194029850746267,"edge":[-66.322,-46.451,71.266,45],"mouth":[-45.725,21.931],"tip":[-4.119,-25.442],"front":[-2.884,41.704],"tail":[46.961,11.633],"core":[-13.718,30.236],"back":[57.013,45]},
  {"name":"leap","src":"rad2","rect":[4,301,364,208],"pivot":[196,101.60759493670889],"size":0.4438202247191011,"edge":[-85.213,-43.32,72.343,45],"mouth":[-55.921,-0.27],"tip":[-8.433,-23.348],"front":[-65.242,19.258],"tail":[39.944,11.27],"core":[-16.776,16.027],"back":[57.874,45]},
  {"name":"swipe","src":"rad2","rect":[372,301,345,280],"pivot":[200,165.8992805755396],"size":0.4124629080118694,"edge":[-80.843,-66.777,57.745,45],"mouth":[-42.896,-33.368],"tip":[-1.65,-46.979],"front":[-74.243,-30.068],"tail":[31.76,4.166],"core":[-12.869,-5.155],"back":[46.196,45]},
  {"name":"brace","src":"rad2","rect":[721,301,346,247],"pivot":[179,131.78260869565213],"size":0.40828402366863903,"edge":[-71.45,-52.172,66.142,45],"mouth":[-41.237,17.237],"tip":[-1.633,-33.799],"front":[-6.533,39.284],"tail":[45.728,3.763],"core":[-12.371,27.231],"back":[52.914,45]},
  {"name":"cast","src":"rad2","rect":[1071,301,345,245],"pivot":[169,128.49264705882354],"size":0.4035608308605341,"edge":[-66.588,-50.24,69.009,45],"mouth":[-52.059,-7.059],"tip":[0,-31.677],"front":[-2.825,39.754],"tail":[46.813,9.89],"core":[-15.618,11.682],"back":[55.207,45]},
  {"name":"recoil","src":"rad2","rect":[4,585,335,309],"pivot":[176,180.34453781512605],"size":0.363914373088685,"edge":[-62.593,-64.174,56.043,45],"mouth":[-10.19,-44.159],"tip":[22.199,-47.434],"front":[-54.951,-21.596],"tail":[30.205,6.425],"core":[-3.057,-12.062],"back":[44.834,45]},
  {"name":"touchdown","src":"rad2","rect":[343,585,344,285],"pivot":[185,177.1428571428571],"size":0.4375,"edge":[-79.188,-75.75,67.375,45],"mouth":[-53.813,8.25],"tip":[-3.5,-53],"front":[-29.75,40.625],"tail":[36.75,-18],"core":[-16.144,21.48],"back":[53.9,45]},
  {"name":"triumph","src":"rad2","rect":[691,585,304,323],"pivot":[140,217.8496240601504],"size":0.44932432432432434,"edge":[-61.108,-96.088,71.443,45],"mouth":[-18.422,-72.274],"tip":[21.118,-80.361],"front":[-51.223,-82.159],"tail":[28.757,-12.514],"core":[-5.527,-30.055],"back":[57.154,45]},
  {"name":"fallen","src":"rad2","rect":[999,585,371,190],"pivot":[194,76.82119205298011],"size":0.41597796143250687,"edge":[-79.036,-30.292,71.548,45],"mouth":[-46.59,37.928],"tip":[-1.664,-11.989],"front":[-12.895,42.088],"tail":[45.758,21.705],"core":[-13.977,40.474],"back":[57.239,45]},
  {"name":"step","src":"rad3","rect":[4,4,323,272],"pivot":[162,160.42105263157896],"size":0.4222222222222222,"edge":[-66.711,-66.044,65.867,45],"mouth":[-54.889,-3.978],"tip":[-0.422,-45.778],"front":[-56.156,26.844],"tail":[43.911,9.111],"core":[-16.467,13.654],"back":[52.693,45]},
  {"name":"dig","src":"rad3","rect":[331,4,325,272],"pivot":[174,158.9318181818182],"size":0.416403785488959,"edge":[-70.789,-64.514,60.795,45],"mouth":[-29.981,28.344],"tip":[-5.83,-39.946],"front":[-10.826,37.921],"tail":[34.978,-22.874],"core":[-8.994,34.34],"back":[48.636,45]},
  {"name":"bash","src":"rad3","rect":[660,4,343,259],"pivot":[157,147.08510638297872],"size":0.4208955223880597,"edge":[-64.397,-60.224,76.182,45],"mouth":[-56.4,-3.403],"tip":[-0.842,-41.284],"front":[-61.03,12.17],"tail":[39.985,3.331],"core":[-16.92,14.022],"back":[60.946,45]},
  {"name":"bound","src":"rad3","rect":[1007,4,355,207],"pivot":[185,98.58940397350995],"size":0.43515850144092216,"edge":[-78.764,-41.161,71.801,45],"mouth":[-57.441,15.409],"tip":[-6.527,-22.885],"front":[-70.931,39.778],"tail":[46.997,9.317],"core":[-17.232,26.062],"back":[57.441,45]},
  {"name":"jab","src":"rad3","rect":[4,280,364,272],"pivot":[221,156.51724137931035],"size":0.40730337078651685,"edge":[-88.385,-62.121,56.208,45],"mouth":[-43.989,-17.317],"tip":[-3.258,-42.978],"front":[-80.239,-15.688],"tail":[33.399,7.528],"core":[-13.197,5.117],"back":[44.966,45]},
  {"name":"backswing","src":"rad3","rect":[372,280,317,333],"pivot":[159,209.1538461538462],"size":0.3786407766990291,"edge":[-58.689,-77.68,57.932,45],"mouth":[-30.67,-26.942],"tip":[16.282,-52.311],"front":[-7.951,-68.971],"tail":[33.32,0.699],"core":[-9.201,-1.043],"back":[46.346,45]},
  {"name":"dive","src":"rad3","rect":[693,280,352,322],"pivot":[175,203.17647058823525],"size":0.3953488372093023,"edge":[-67.605,-78.744,68,45],"mouth":[-36.767,9.814],"tip":[-3.953,-36.837],"front":[-30.837,36.698],"tail":[24.512,-35.256],"core":[-11.03,22.481],"back":[54.4,45]},
  {"name":"land","src":"rad3","rect":[1049,280,347,259],"pivot":[176,141],"size":0.39823008849557523,"edge":[-68.496,-54.558,66.106,45],"mouth":[-57.345,-15.133],"tip":[0,-32.257],"front":[-3.982,40.619],"tail":[42.212,8.363],"core":[-17.204,6.515],"back":[52.885,45]},
  {"name":"proud","src":"rad3","rect":[4,617,330,315],"pivot":[162,197.67441860465112],"size":0.40062111801242234,"edge":[-63.298,-77.59,65.301,45],"mouth":[-43.267,-55.155],"tip":[6.811,-55.957],"front":[-11.217,40.994],"tail":[37.658,-1.472],"core":[-12.98,-19.099],"back":[52.241,45]},
  {"name":"call","src":"rad3","rect":[338,617,327,315],"pivot":[153,197.8515625],"size":0.4012539184952978,"edge":[-59.787,-77.784,67.812,45],"mouth":[-42.533,-55.715],"tip":[9.63,-48.091],"front":[-12.038,40.586],"tail":[37.718,2.868],"core":[-12.76,-19.457],"back":[54.25,45]},
  {"name":"rear","src":"rad3","rect":[669,617,309,333],"pivot":[155,216.97540983606552],"size":0.4053156146179402,"edge":[-61.203,-86.322,60.392,45],"mouth":[-37.289,-55.113],"tip":[11.754,-71.326],"front":[-55.528,-18.229],"tail":[22.292,4.063],"core":[-11.187,-19.072],"back":[48.314,45]},
  {"name":"buckle","src":"rad3","rect":[982,617,328,262],"pivot":[154,151.8905109489051],"size":0.428125,"edge":[-64.219,-63.316,72.353,45],"mouth":[-41.528,15.459],"tip":[2.569,-41.909],"front":[-21.406,41.147],"tail":[45.381,7.753],"core":[-12.458,26.094],"back":[57.883,45]}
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
  {"i":1,"name":"Moss Bash","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Seed Shot","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Moss Armour","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Briar Ripper","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Nature's Guard","ms":2120,"pre":320,"impact":660,"aliases":["Nature’s Guard"],"self":true,"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Briar Pounce","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Cross Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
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
// The two forms can use different preparatory and follow-through drawings,
// but they always meet the same frame of the damage or guard cue.
// A short shoulder tackle, a snapping jab and a long bramble rip have
// different contacts. Keep the front of the shell clear of the hit flash.
move(1,1216,[19,56,21,107,22,179,31,213,34,281,33,450,38,533,25,632,34,731,28,790,38,880,31,970,21,1110,19],
 [139,340,153,8],[581,805,X,14]);
move(2,1170,[19,42,21,112,20,158,26,428,21,592,31,771,21,991,19]);
move(3,904,[19,44,21,128,31,202,24,287,35,404,24,474,31,576,25,693,21,808,19],
 [156,313,171,6],[452,614,X,9]);
move(4,1235,[19,55,22,125,34,182,23,245,37,302,28,340,38,494,25,579,31,665,34,754,28,821,38,915,21,1083,19],
 [120,340,153,33],[601,823,X,18]);
move(5,1210,[19,57,31,114,32,183,34,239,24,305,35,417,38,526,22,651,34,767,28,849,25,1016,21,1122,19],
 [147,353,163,13],[594,829,X,15]);
move(6,1010,[19,47,21,138,24,219,35,390,24,581,31,713,21,887,19]);
move(7,1250,[19,71,21,144,26,407,20,520,21,670,19,805,20,995,19]);
move(8,1498,[19,38,31,83,22,140,34,246,33,329,38,410,31,471,34,554,28,610,32,736,25,1100,31,1222,21,1427,19],
 [123,340,159,12],[434,600,X,17]);
move(9,1080,[19,49,31,103,22,163,34,231,23,300,35,384,24,455,34,535,28,608,38,718,31,874,21,999,19],
 [133,342,177,13],[419,613,X,16]);
move(10,1321,[19,53,31,107,22,175,34,210,36,298,24,383,35,463,38,563,25,701,34,835,28,930,25,1058,31,1179,19],
 [129,392,165,15],[641,917,X,20]);
move(11,1193,[19,28,21,88,26,158,21,202,26,269,21,319,26,427,31,561,25,691,21,820,20,993,19]);
move(12,1707,[19,52,21,144,31,200,20,312,39,472,21,552,22,628,32,756,25,1262,31,1397,21,1541,20,1642,19]);
move(13,1372,[19,35,21,86,31,155,32,319,38,486,25,629,21,768,26,918,20,1087,21,1239,19]);
move(14,1514,[19,46,22,100,34,144,41,196,23,247,37,316,28,340,38,605,25,722,22,819,34,906,28,1055,38,1193,31,1292,21,1445,19],
 [91,340,151,54],[745,1051,X,26]);
move(21,1388,[19,74,21,146,25,218,32,316,20,461,39,620,40,802,39,972,20,1103,21,1265,19]);
// Briar Pounce. The foreclaws loosen the soil and call up two briars.
// The back legs drive the takeoff and the claws reach the target first.
// The heel of the second jump comes down as the restorative seeds return.
move(15,3840,[19,93,21,182,31,256,32,469,22,592,32,827,31,931,20,1048,22,1170,34,1276,41,1438,23,1720,37,1958,28,2050,38,2202,25,2293,34,2442,28,2580,38,2704,31,2863,20,2970,39,3290,20,3465,21,3674,19],
 [1210,2050,155,65],[2248,2580,X,29]);
move(16,1450,[19,61,21,125,31,211,32,331,25,1027,31,1162,21,1330,19]);
move(22,1140,[25,46,22,162,25,489,31,626,21,771,20,984,19]);
move(17,975,[27,152,28,217,38,300,22,375,31,498,25,635,21,826,19],[0,207,269,9],[319,499,X,4]);
move(18,1417,[19,103,21,192,31,249,20,381,39,840,20,1073,21,1216,19]);
move(19,2778,[19,95,21,180,31,264,22,386,24,554,41,797,29,1472,41,1606,28,1745,38,1853,31,1965,20,2154,39,2477,20]);
move(20,2800,[27,184,28,254,38,377,25,475,22,609,42,823,30],[0,208,260,6],[260,440,X,5]);
function idle(t,rad){
 return poseAt(rad?[19,404,20,905,19,1417,21,1811,19]:[19,358,20,781,19,1224,21,1570,19],mod(t,rad?2220:1940));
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
   if(i===15&&rad&&t>1385&&t<1732)k=23;
   if(i===15&&rad&&t>2223&&t<2380)k=34;
   if(i===19&&rad&&t>=721&&t<1560)k=29;
   if(i===9&&rad&&t>187&&t<231)k=23;
   if(i===10&&rad&&t>=304&&t<383)k=35;
   if(i===8&&rad&&t>=226&&t<324)k=23;
   if(i===16&&rad&&t>742&&t<947)k=32;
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
 ['#ffffff','#ffffcf','#d9ff7b','#81d530','#337437','#163924'],
 ['#ffffff','#fff5bc','#ffce56','#f76321','#c32536','#5b1626']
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
 // Botanical details use the pose's shoulder, snout and claws as anchors.
 function leaf(X,Y,r,theta,a=1,dry=false,j=0){
  local(X,Y,a,()=>{
   const stem=dry?'#6e401d':rad?'#892033':'#214b2e';
   const shade=dry?'#b97635':rad?j%2?'#ee4b29':'#d7241f':j%2?'#589418':'#91bd20';
   const rim=dry?'#f9b75f':rad?'#ffbd49':'#d2f968';
   path(rad?'M0 0L.27 -.39L.35 -.24L.45 -.5L.5 -.22L1 -.04L.54 .13L.63 .35L.37 .23L.22 .43Z':'M0 0Q.13 -.3 .42 -.28L.37 -.36L.75 -.18L.7 -.23L1 -.1Q.85 .14 .56 .2L.65 .23Q.31 .36 0 0Z',shade,stem,.065);
   path('M0 0Q.46 -.23 .99 -.06Q.48 -.1 0 0Z',rim);
   path('M0 0L.68 -.08M.31 -.04L.55 .12M.22 -.04L.38 -.22',null,rim,.044)
  },r,theta)
 }
 function flower(X,Y,r,a=1,theta=0){
  local(X,Y,a,()=>{
   glow(0,0,1.9,light,.54);
   for(let j=0;j<5;j++){
    path('M0 0C-.66 -.64 -.22 -1.26 0 -.94C.34 -1.24 .58 -.55 0 0Z',rad?'#ffe492':'#fff9e8',rad?'#c63320':'#b68658',.07);
    line(0,-.16,.04,-.62,.082,rad?'#ed6624':'#ffa9a0');
    g.rotate(TAU/5)
   }
   ball(0,0,.29,rad?'#b23324':'#ff9214');ball(-.04,-.04,.18,'#fff298')
  },r,theta)
 }
 function foliage(){
  if(!under||[23,27,28,29,30,34,37,41,42].includes(s.k))return;
  for(let j=0;j<3;j++){
   let sway=sin(t*.004+j*.71)*(i===0?.14:.21);
   const tilt=j*.45-1.54+sway;
   const ht=(rad?29:27)-j*2;
   local(tx+3*j,ty,1,()=>{
    for(let q=1;q<=5;q++){
     const u=q/5;line((u-.2)*ht,-sin((u-.2)*2)*6,u*ht,-sin(u*2)*6,1.3,rad?'#9d3022':'#708816');
     leaf(ht*u,-sin(u*2)*6,8-3*u,1.1-u,1,false,j+q);
     leaf(ht*u,-sin(u*2)*6,8-3*u,-1.2+u,1,false,j+q+1)
    }
   },1,tilt)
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
   for(const [c,w,k] of [[dark,10,0],[edge,7.6,0],[fire,4.1,-.94],[light,1.25,-2.1]]){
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
 function garden(at,out,mode='guard'){
  const a=pulse(t,at-50,at+85,out,out+235);
  if(!a)return;
  const u=R(t,at-60,at+150),v=R(t,at+78,at+245),r=mode==='hedge'?1.09:1;
  if(under){
   glow(x,120,86,fire,.48*a);
   ring(x,151,75*u,13*u,col(hot,a*.9),1.4);
   ring(x,151,69*u,11*u,col(fire,a*.78),2.7);
   for(let d of [-1,1]){
    const bush=mode==='hedge';
    briar(x+d*48,150,d,bush?118:86,23,a,u,-.28,v*.94,.95);
    if(bush)briar(x+d*39,151,d,121,32,a*.94,u,-1.37,v*.67,.72)
   }
   if(mode==='armour'){
    for(let d of [-1,1])for(let j=0;j<6;j++){
     const th=(j-2.65)*.47;
     leaf(x+d*48*cos(th),107+44*sin(th),25*u,d===1?th:-PI-th,a,false,j)
    }
   }
  }else{
   if(mode==='armour'){
    for(let j=0;j<7;j++){
     const th=j*PI/6;
     const ax=x+3+65*cos(th),ay=110+41*sin(th);
     leaf(ax,ay,22*u,1.11*th-3.3,a,false,j);
     star(ax,ay,4.6,a*(.56+.44*cos(t*.015+j*1.7)),white);
    }
    canopy(tx,ty-7,at+89,out,.87);
   }else{
    const shieldX=x-(rad?74:68)+(i===22?9*pulse(t,0,60,75,210):0);
    local(shieldX,107,a,()=>{
     g.scale(.6+.4*u,1);glow(0,0,54,fire,.52);
     const grad=g.createLinearGradient(-20,0,20,0);
     grad.addColorStop(0,col(edge,.97));grad.addColorStop(.48,col(fire,.86));grad.addColorStop(1,col(dark,.6));
     path('M6 -45 Q-10 -35 -21 -31 C-24 -2 -22 20 6 43 Q25 21 23 -31 Q10 -36 6 -45Z',grad,light,1.9);
     path('M5 -38Q-17 -18 -14 -3Q-12 18 7 35Q21 19 17 -6Q13 -27 5 -38Z',col(dark,.43),hot,1.2);
     path('M5 -37Q-2 -11 6 34 M2 -19L-7 -11 M3 -9L12 -16 M3 -2L-11 -7 M3 9L15 -3 M4 15L-8 6 M5 22L14 12',null,light,1.6);
     star(5,-37,8,.85,white);star(-19,7,5,.8,white,-.06)
    },r*u);
    if(mode==='hedge'){
     briar(x-96,150,1,124,21,a,u,.23,v,.86);
     briar(x-80,150,-1,92,26,a,u,-.21,v,.83)
    }
   }
   for(let j=-4;j<=4;j++){
    const xx=x+j*15,yy=151+6*(1-j*j/16);
    leaf(xx,yy,(11+j%3)*u,j>0?-1:-2.3,a,false,j)
   }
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
 function seed(at,end,yArc,power=1,mode='seed',offset=0){
  if(under||t<at-125||t>end)return;
  const o=poseAtTime(i,at,rad),paw=mode==='tap',ax=paw?o.fx:o.mx,ay=paw?o.fy:o.my;
  const v=C((t-at)/(end-at)),a=R(t,at-115,at);
  if(t<at){glow(paw?fx:mx,paw?fy:my,16*power,light,.82*a);return}
  const pt=u=>[mix(ax,TX,u),mix(ay,TY+offset,u)-yArc*4*u*(1-u)];
  const [xx,yy]=pt(v);
  for(let n=1;n<=12;n++){
   const u=v-n*.031,q=1-n/13;if(u<0)break;
   const [x1,y1]=pt(u),[x2,y2]=pt(u+.033);
   line(x1,y1,x2,y2,8*q*power,col(fire,.55*q));
   line(x1,y1,x2,y2,3*q*power,col(hot,.87*q));
   if(mode==='wave'&&n%4===0)ring(x1,y1,7*q,28*q,col(light,q),2);
   if(mode==='seed'&&n%5===0)leaf(x1,y1+7*sin(u*8+n),9*power,v*6+n,q)
  }
  local(xx,yy,1,()=>{
   glow(0,0,20,fire,.91);
   if(mode==='wave'){ring(0,0,7,20,hot,2);ring(5,0,9,26,fire,1.5)}
   else if(paw){star(0,0,14,1,light,v*3);ring(0,0,9,9,hot,1.45)}
   else{
    leaf(0,0,15,.57+.32*sin(v*11));leaf(0,0,14,-.43+.27*sin(v*11));
    path('M-9 1C-6 -7 3 -8 6 -1Q6 6 -9 1Z','#b3652a',hot,1.75);
    path('M-7 1Q1 -5 4 -1Q-1 -3 -7 1Z',light)
   }
   star(-5,-1,5,1,white)
  },power)
 }
 function roots(at,n,space,height,duration=380){
  if(!under)return;
  for(let j=0;j<n;j++){
   const q=at+(j-n+1)*space,u=R(t,q-66,q+81);
   const a=pulse(t,q-76,q+47,q+duration*.4,q+duration);
   if(a<.002)continue;
   const xx=TX+17*(n-1-j);
   local(xx,152,a,()=>{
    g.scale((j%2?1:-1)*(1-.035*j),u*(.67+.33*j/n));
    const grad=g.createLinearGradient(0,-height,0,0);
    grad.addColorStop(0,hot);grad.addColorStop(.21,light);grad.addColorStop(.45,fire);grad.addColorStop(1,dark);
    g.scale(1,height/70);
    path('M-10 0Q-6 -21 -13 -35L-5 -31Q-9 -57 9 -70Q1 -56 5 -40L12 -47Q4 -23 13 0Z',grad,edge,1.25);
    path('M-3 0Q4 -22 -1 -37Q-3 -49 6 -66Q1 -48 3 -38Q8 -19 -3 0Z',hot);
    leaf(0,-14,19,-2.57);leaf(1,-21,17,-.81,1,false,1);
    star(8,-69,5,1,white);
   });
   glow(xx,148,24,fire,a*.67)
  }
 }
 function pounce(){
  const darkness=pulse(t,192,694,1950,2380);
  const root=pulse(t,486,875,2024,2370);
  if(under){
   if(darkness){
    g.fillStyle=col('#011221',darkness*.36);
    g.fillRect(-180,-110,700,480);
    glow(102,135,103,fire,.36*darkness);
   }
   const u=R(t,357,804);
   if(root){
    ring(102,149,69*root,16*root,col(light,root*.9),1.7);
    ring(102,149,62*root,12*root,col(hot,root*.64),.83);
    for(let n=0;n<3;n++){
     const z=R(t,460+89*n,1090+91*n),fade=1-R(t,2050+50*n,2320+47*n);
     for(let d of [-1,1]){
      const wide=[26,42,53][n],h=[135,106,86][n];
      const sway=.23*sin(t*.006+d+n);
      briar(102+d*wide,151,d,h,32,root,z*fade,sway-.86+n*.24,R(t,970+n*38,1397),1.1-.18*n)
     }
    }
   }
   if(u>0&&t<1280){
    const a=1-R(t,803,1240);
    for(let j=0;j<5;j++){
     const v=C(1.28*u-.07*j);
     ring(208-99*v,148,21+7*j,6+2*j,col(hot,a*.69),1)
    }
   }
   if(t>=913&&t<2160)for(let j=0;j<22;j++){
    const u=mod((t-911)/930+prng(2*j+33),1),ang=u*3.4+j*2.4+t*.001;
    const px=106+cos(ang)*(61+u*27),py=141-u*112;
    const a=sin(PI*u)*pulse(t,913,1310,1900,2160);
    if(j%2)leaf(px,py,11,ang+1.3,a,false,j);
    else star(px,py,5,a,hot,ang);
   }
  }
  scatter(202,149,281,1.04,16,false,true);
  scatter(110,149,674,1,18,false,true);
  scatter(X,148,1210,1.28,19);
  wind(1210,2043,1.19,265);
  hold(x-5,y-17,pulse(t,870,1102,1170,1340),1.19);
  if(!under&&root){
   for(let d of [-1,1])briar(96+d*40,152,-d,52,37,root,R(t,733,1290),.45,R(t,1190,1512),.83)
  }
  hit(91,113,2050,1.25);
  scatter(111,120,2050,1.52,29);scatter(144,150,2050,1.37,16,false,true);
  if(!under){
   blastRing(121,149,2050,1.6);
   slash(80,110,2050,1.22,.81);slash(91,113,2067,1.22,.64);
   // Each seed returns along a separate arc to the same point on the back.
   for(let j=0;j<6;j++){
    const at=2220+61*j,v=(t-at)/540;
    if(v<0||v>1)continue;
    const dest=poseAtTime(i,at+540,rad);
    const a=pulse(v,0,.13,.87,1);
    function pt(u){return [mix(105,dest.tx,u),mix(116,dest.ty,u)-4*u*(1-u)*(39+23*j%43)]}
    const [px,py]=pt(v);
    for(let m=1;m<9&&v>m*.021;m++){
     const [xx,yy]=pt(v-.021*m),[x0,y0]=pt(v-.021*(m-1));
     line(xx,yy,x0,y0,(1-m/10)*3.3,col(j%2?light:'#93ffd2',a*(1-m/10)))
    }
    glow(px,py,15,j%2?light:'#77ffb5',a*.97);
    leaf(px,py,11,-3.1+v*1.22,a,false,j);
    star(px,py,6.3,a,white,j*.2);
   }
  }
  heal(2940,711,1.05);
  canopy(tx,ty,2890,3390,1.24);
 }
 g.save();
 g.lineCap=g.lineJoin='round';
 foliage();
 switch(i){
  case 0:break;
  case 1:
   wind(155,337,.78);
   scatter(112,111,340,.85,11);hit(91,113,340,.71);
   if(!under)blastRing(146,151,365,.64);
   break;
  case 2:
   seed(186,340,14,1.07);
   hit(TX,TY,340,.97);scatter(TX,TY,340,1);
   break;
  case 3:
   if(!under)slash(114,99,340,.12,.63);
   hit(115,97,340,.61);
   break;
  case 4:case 14:{
   const titan=i===14;
   wind(118,339,titan?1.24:1);
   hit(94,130,340,titan?1.2:.93);
   scatter(120,144,340,titan?1.54:1.07,titan?23:15,false,true);
   if(titan){roots(394,5,11,78);scatter(121,137,340,1.5,15)}
   if(!under){
    blastRing(125,150,340,titan?1.42:1);
    if(titan)echo(116,122,349,554,1.31)
   }
   break
  }
  case 5:
   wind(148,317,.88);split(340,true);
   if(!under)slash(114,102,340,1.38,1.04);
   hit(110,100,340,.92);scatter(111,103,340,.82,9);
   break;
  case 6:
   seed(230,340,1,.73,'tap');
   hit(TX,TY,340,.68);
   if(!under)echo(TX,TY,340,272,.53);
   break;
  case 7:
   seed(186,340,0,1.06,'wave');
   if(!under)for(let j=0;j<3;j++)echo(TX,TY,340+j*86,461,1-j*.17);
   hit(TX,TY,340,.75);break;
  case 8:
   wind(128,335,.91);hit(96,127,340,.81);scatter(118,125,340,.92,14);
   garden(633,1080,'armour');break;
  case 9:
   wind(138,340,1.15,214);
   if(!under){
    slash(124,100,340,.18,1.32);
    const w=pulse(t,226,305,357,469);
    if(w)for(let n=-2;n<=2;n++)spark(98,98+n*7,PI,108-abs(n)*27,n===0?1.85:.86,n%2?light:hot,w*.54)
   }
   hit(106,99,340,.89);break;
  case 10:
   wind(133,325,.95);split(340,false);
   if(!under)for(let k=0;k<3;k++){
    const at=315+k*24;
    slash(98+k*11,97+k*5,at,1.37,1.03);
    const u=pulse(t,at-36,at+24,at+85,at+259);
    if(u>0)for(let j=0;j<4;j++){
     const v=k*10+(j-2)*11;
     local(96+v,93+j*8,u,()=>path('M0 0L-10 -3L-6 6Z',fire,hot,.77),u,.52);
    }
   }
   scatter(103,100,340,1.16,16);hit(104,110,340,.87);break;
  case 11:
   for(let j=0;j<3;j++){
    const at=340+110*j,offset=[-13,11,0][j];
    seed(at-215,at,[20,-14,5][j],.78,'seed',offset);
    hit(TX,TY+offset,at,.6+j*.056);
    if(!under)echo(TX,TY+offset,at,266,.48)
   }break;
  case 12:
   heal(238,512,.87);
   garden(623,1230,'hedge');
   break;
  case 13:
   roots(340,6,37,94,483);
   if(!under)blastRing(TX,151,340,1.12);
   scatter(TX,142,340,1.3,15,false,true);
   hit(TX,110,340,.89);break;
  case 21:team();break;
  case 15:pounce();break;
  case 16:garden(195,1017);break;
  case 22:
   garden(-620,450);
   hit(X-84,101,0,.87);
   scatter(X-75,97,0,.84,11);
   break;
  case 17:
   hit(X-33,104,0,1.03);scatter(X,77,0,.87,11);
   break;
  case 18:
   heal(329,833);
   break;
  case 19:{
   const peak=pulse(t,530,803,1395,1807);
   if(under){
    glow(X,97,100,fire,peak*.6);
    for(let j=0;j<14;j++){
     const angle=j*TAU/14+.2*sin(t*.002);
     spark(X+86*cos(angle),93+76*sin(angle),angle,29+6*cos(t*.017+j),j%2?1.86:3,j%3?light:fire,peak*.68)
    }
    for(let d of [-1,1])briar(X+d*56,152,d,88,28,peak,peak,-.32,peak,.85)
   }else{
    for(let j=0;j<18;j++){
     const u=C((t-503-j*42)/1190);
     const px=X+(j%2?-1:1)*(67+26*prng(77+j))*u,py=155-4*u*(1-u)*(78+prng(83+j)*47);
     if(j%3===1)flower(px,py,7,sin(PI*u),u*5);
     else leaf(px,py,13,j+u*7,sin(PI*u),false,j)
    }
    blastRing(X,151,1745,1.14)
   }
   canopy(tx+4,ty+2,785,1243,.95);
   canopy(tx+4,ty+3,1920,2745,1);
   break
  }
  case 20:{
   scatter(X,74,110,.62,7);scatter(X+20,91,635,.87,12,true);
   if(!under){
    blastRing(X,152,824,.59);
    for(let j=0;j<6;j++){
     const u=C((t-736-j*98)/(823+j*48)),a=R(u,0,.13);
     const px=X+16+(j%2?-1:1)*(35+10*j)*u+sin(u*11+j)*8;
     leaf(px,94+61*u*u-16*sin(u*PI),9+2*prng(j),u*6+(j%2)*PI,a*.95,true,j)
    }
   }
   break
  }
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
