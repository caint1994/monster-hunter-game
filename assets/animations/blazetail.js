// Blazetail • Standard and Radiant battle animation
window.ScanbornRemakes.register('Blazetail', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"name":"alert","rect":[3,3,442,422],"src":"std","size":0.29411764705882354,"mouth":[-49.412,-15],"tip":[39.706,-55.588],"front":[-13.529,45],"back":[40,40.882],"tail":[27.647,-19.412],"pivot":[195,269],"edge":[-57.353,-79.118,72.353,44.706]},
  {"name":"coil","rect":[451,3,442,329],"src":"std","size":0.3076923076923077,"mouth":[-44.923,24.692],"tip":[44.308,-30.077],"front":[-12.308,45],"back":[22.462,40.385],"tail":[38.462,0.077],"pivot":[186,182.75],"edge":[-57.231,-56.231,78.462,44.692]},
  {"name":"leap","rect":[899,3,442,310],"src":"std","size":0.3416289592760181,"mouth":[-53.294,-1.462],"tip":[39.287,-38.016],"front":[-46.803,27.919],"back":[49.536,39.534],"tail":[29.38,-6.928],"pivot":[211,194.27814569536423],"edge":[-72.084,-66.371,78.575,39.192]},
  {"name":"snap","rect":[1347,3,442,319],"src":"std","size":0.32805429864253394,"mouth":[-57.738,5.633],"tip":[36.414,-33.405],"front":[-39.695,40.407],"back":[51.176,45],"tail":[28.213,-2.24],"pivot":[223,181.82758620689654],"edge":[-73.156,-59.649,71.516,44.672]},
  {"name":"clamp","rect":[1795,3,442,313],"src":"std","size":0.3416289592760181,"mouth":[-57.394,10.495],"tip":[38.946,-34.258],"front":[-48.511,43.975],"back":[64.226,45],"tail":[30.405,-0.095],"pivot":[220,181.27814569536423],"edge":[-75.158,-61.93,75.5,44.658]},
  {"name":"rake","rect":[3,451,442,352],"src":"std","size":0.31447963800904977,"mouth":[-32.391,2.231],"tip":[35.536,-38.337],"front":[-32.077,45],"back":[57.235,39.968],"tail":[31.762,-6.575],"pivot":[220,208.90647482014387],"edge":[-69.186,-65.697,69.5,44.686]},
  {"name":"brace","rect":[451,451,442,372],"src":"std","size":0.29638009049773756,"mouth":[-53.645,17.733],"tip":[26.674,-40.061],"front":[-13.041,45],"back":[44.753,41.147],"tail":[21.339,-10.719],"pivot":[231,220.1679389312977],"edge":[-68.464,-65.253,62.24,44.704]},
  {"name":"shield","rect":[899,451,442,298],"src":"std","size":0.2918552036199095,"mouth":[-39.4,4.724],"tip":[-44.654,10.269],"front":[-10.507,45],"back":[51.658,40.622],"tail":[22.473,-23.586],"pivot":[232,143.8139534883721],"edge":[-67.71,-41.973,60.998,44.708]},
  {"name":"recoil","rect":[1347,451,442,370],"src":"std","size":0.2895927601809955,"mouth":[-44.597,-22.186],"tip":[32.724,-35.796],"front":[-33.303,45],"back":[40.253,44.71],"tail":[25.774,-4.52],"pivot":[211,214.609375],"edge":[-61.104,-62.149,66.606,44.71]},
  {"name":"proud","rect":[1795,451,442,407],"src":"std","size":0.2895927601809955,"mouth":[-53.864,-40.14],"tip":[25.484,-47.09],"front":[-26.353,45],"back":[37.357,42.394],"tail":[17.955,-8.575],"pivot":[220,251.609375],"edge":[-63.71,-72.864,64,44.71]},
  {"name":"howl","rect":[3,899,442,407],"src":"std","size":0.2895927601809955,"mouth":[-49.52,-54.33],"tip":[31.855,-45.643],"front":[-25.484,45],"back":[37.647,42.683],"tail":[18.244,-7.706],"pivot":[220,251.609375],"edge":[-63.71,-72.864,64,44.71]},
  {"name":"rest","rect":[451,899,442,157],"src":"std","size":0.31221719457013575,"mouth":[-55.262,38.756],"tip":[53.701,35.321],"front":[-40.276,45],"back":[9.679,40.005],"tail":[30.91,26.891],"pivot":[228,12.869565217391312],"edge":[-71.186,-4.018,66.502,44.688]},
  {"name":"ready","rect":[899,899,442,442],"src":"std","size":0.29638009049773756,"mouth":[-52.756,-3.014],"tip":[29.045,-48.952],"front":[-24.6,45],"back":[42.975,34.33],"tail":[21.043,-14.869],"pivot":[220,261.1679389312977],"edge":[-63.425,-70.885,64.314,45]},
  {"name":"ready-stance","rect":[46,14,317,295],"src":"std2","size":0.389,"mouth":[-56.016,-8.293],"tip":[30.731,-40.191],"front":[-17.116,45],"back":[37.344,41.888],"tail":[15.171,-8.293],"pivot":[164,174.31876606683807],"edge":[-62.629,-66.254,57.572,45.389]},
  {"name":"inhale","rect":[421,7,330,302],"src":"std2","size":0.393,"mouth":[-60.129,-21.81],"tip":[30.654,-43.425],"front":[-16.899,45],"back":[36.942,41.856],"tail":[11.397,-11.592],"pivot":[175,182.49618320610688],"edge":[-67.203,-70.149,58.95,45]},
  {"name":"exhale","rect":[790,47,356,261],"src":"std2","size":0.406,"mouth":[-64.148,3.994],"tip":[38.976,-35.794],"front":[-17.052,45],"back":[35.728,41.346],"tail":[8.526,-6.562],"pivot":[176,145.16256157635468],"edge":[-69.832,-57.718,71.05,45]},
  {"name":"low-stalk","rect":[1160,69,369,233],"src":"std2","size":0.382,"mouth":[-43.548,21.698],"tip":[48.132,-20.322],"front":[-17.954,45],"back":[33.616,39.27],"tail":[28.65,3.744],"pivot":[155,110.19895287958116],"edge":[-57.682,-40.568,79.838,45.382]},
  {"name":"pounce","rect":[6,380,378,202],"src":"std2","size":0.414,"mouth":[-54.234,2.358],"tip":[46.782,-20.412],"front":[-59.202,34.65],"back":[59.616,38.376],"tail":[22.356,-0.126],"pivot":[185,104.30434782608695],"edge":[-74.934,-41.526,77.832,38.376]},
  {"name":"claw-raised","rect":[437,364,317,266],"src":"std2","size":0.403,"mouth":[-48.36,-4.569],"tip":[31.434,-32.779],"front":[-57.629,45],"back":[39.897,44.194],"tail":[14.508,-3.763],"pivot":[166,149.3374689826303],"edge":[-65.286,-58.571,58.838,45]},
  {"name":"claw-sweep","rect":[788,360,356,273],"src":"std2","size":0.417,"mouth":[-43.785,-5.04],"tip":[39.198,-37.983],"front":[-34.611,43.749],"back":[52.959,45],"tail":[20.016,-12.546],"pivot":[179,160.0863309352518],"edge":[-72.975,-65.088,71.724,45]},
  {"name":"double-lift","rect":[1197,346,318,290],"src":"std2","size":0.425,"mouth":[-21.25,-57.85],"tip":[42.5,-34.9],"front":[-46.325,-44.675],"back":[35.275,45],"tail":[27.625,-1.75],"pivot":[144,179.11764705882354],"edge":[-59.5,-74.425,71.825,45]},
  {"name":"heavy-landing","rect":[17,692,348,289],"src":"std2","size":0.398,"mouth":[-48.556,26.294],"tip":[41.392,-40.968],"front":[-37.014,45],"back":[46.566,41.02],"tail":[28.656,-11.516],"pivot":[164,170.93467336683418],"edge":[-63.68,-66.44,71.242,45]},
  {"name":"open-jaw","rect":[405,687,356,291],"src":"std2","size":0.385,"mouth":[-65.065,-6.975],"tip":[32.34,-39.315],"front":[-16.94,45],"back":[39.27,41.535],"tail":[11.165,-8.13],"pivot":[195,169.11688311688312],"edge":[-73.535,-63.955,60.06,45]},
  {"name":"tail-cross","rect":[791,756,319,210],"src":"std2","size":0.394,"mouth":[-48.462,4.024],"tip":[-26.792,17.814],"front":[-34.278,45],"back":[47.28,44.606],"tail":[31.914,-12.918],"pivot":[175,90.78680203045685],"edge":[-67.374,-34.194,54.766,45]},
  {"name":"kneel","rect":[1173,782,342,181],"src":"std2","size":0.386,"mouth":[-49.794,29.174],"tip":[46.32,28.788],"front":[-31.652,45],"back":[1.544,42.684],"tail":[19.686,30.332],"pivot":[165,59.41968911917098],"edge":[-62.532,-21.392,66.392,45]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-47.196,-13.78],"tip":[33.466,-51.966],"front":[-15.446,45],"back":[36.47,41.997],"tail":[21.882,-13.78],"pivot":[133,181.11811023622047],"edge":[-56.206,-73.419,68.649,44.571]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.44594594594594594,"mouth":[-44.595,24.932],"tip":[37.459,-27.689],"front":[-17.392,45],"back":[15.608,40.986],"tail":[25.865,2.635],"pivot":[133,156.0909090909091],"edge":[-58.419,-52.216,71.351,44.554]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.5,"mouth":[-51.5,-3.5],"tip":[34.5,-41],"front":[-44.5,25.5],"back":[45.5,37],"tail":[24.5,-7],"pivot":[143,176],"edge":[-70.5,-65,75,36.5]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.48986486486486486,"mouth":[-55.355,5.321],"tip":[32.821,-34.848],"front":[-36.74,39.611],"back":[48.497,45],"tail":[24.983,-0.068],"pivot":[148,163.13793103448276],"edge":[-71.52,-59.341,71.03,44.51]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.5101351351351351,"mouth":[-57.135,11.841],"tip":[35.709,-35.601],"front":[-45.912,43.47],"back":[58.666,45],"tail":[19.895,1.639],"pivot":[146,162.78807947019868],"edge":[-73.459,-60.088,74.99,44.49]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.47297297297297297,"mouth":[-32.162,2.905],"tip":[32.162,-36.824],"front":[-33.581,45],"back":[54.392,40.743],"tail":[31.216,-0.405],"pivot":[147,167.85714285714286],"edge":[-68.581,-63.784,69.054,44.527]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.4391891891891892,"mouth":[-50.507,18.649],"tip":[25.473,-35.372],"front":[-12.736,45],"back":[43.48,42.365],"tail":[20.642,-6.824],"pivot":[151,165.53846153846155],"edge":[-65.439,-60.845,62.365,44.561]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.43243243243243246,"mouth":[-45.405,6.514],"tip":[-47.568,15.162],"front":[-10.378,45],"back":[50.162,41.108],"tail":[13.838,-16.405],"pivot":[158,135.9375],"edge":[-67.459,-35,58.378,45]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.42567567567567566,"mouth":[-40.865,-18.851],"tip":[26.818,-30.345],"front":[-30.649,44.149],"back":[39.162,45],"tail":[25.966,0.73],"pivot":[141,159.28571428571428],"edge":[-59.169,-55.034,64.703,44.574]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-54.061,-39.095],"tip":[21.882,-41.24],"front":[-27.459,45],"back":[34.753,43.713],"tail":[12.443,-11.635],"pivot":[151,175.11811023622047],"edge":[-63.929,-68.27,60.926,45]},
  {"name":"howl","rect":[2,602,296,296],"src":"rad","size":0.43243243243243246,"mouth":[-48.432,-53.162],"tip":[25.514,-43.216],"front":[-26.378,45],"back":[36.324,42.838],"tail":[15.135,-12.946],"pivot":[149,175.9375],"edge":[-63.568,-69.595,62.27,44.568]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.46621621621621623,"mouth":[-53.149,40.804],"tip":[49.885,35.676],"front":[-38.23,45],"back":[8.392,43.601],"tail":[29.372,30.081],"pivot":[153,93.47826086956522],"edge":[-70.399,5.838,65.27,44.534]},
  {"name":"ready","rect":[602,602,296,296],"src":"rad","size":0.4391891891891892,"mouth":[-55.777,-6.385],"tip":[18.007,-37.128],"front":[-40.405,45],"back":[36.892,42.804],"tail":[14.493,-9.02],"pivot":[145,156.53846153846155],"edge":[-62.804,-52.5,65,44.561]},
  {"name":"ready-stance","rect":[52,11,312,297],"src":"rad2","size":0.409,"mouth":[-51.125,-11.851],"tip":[40.9,-45.389],"front":[-17.178,45],"back":[34.356,42.137],"tail":[21.677,-10.215],"pivot":[148,181.9755501222494],"edge":[-58.896,-72.792,65.031,45]},
  {"name":"inhale","rect":[437,7,302,299],"src":"rad2","size":0.404,"mouth":[-50.904,-27.316],"tip":[31.916,-45.9],"front":[-16.968,45],"back":[35.148,42.576],"tail":[16.968,-9.944],"pivot":[145,182.61386138613864],"edge":[-56.964,-72.16,61.408,45]},
  {"name":"exhale","rect":[795,66,345,241],"src":"rad2","size":0.403,"mouth":[-56.42,-5.778],"tip":[42.718,-27.137],"front":[-16.926,45],"back":[35.061,42.179],"tail":[17.732,-8.196],"pivot":[163,124.33746898263028],"edge":[-64.077,-48.496,71.331,45]},
  {"name":"low-stalk","rect":[1164,96,362,205],"src":"rad2","size":0.382,"mouth":[-45.076,19.788],"tip":[50.806,-9.244],"front":[-17.954,45],"back":[34.762,41.18],"tail":[28.65,7.564],"pivot":[156,82.19895287958116],"edge":[-58.064,-29.872,76.782,45]},
  {"name":"pounce","rect":[8,391,376,202],"src":"rad2","size":0.42,"mouth":[-55.44,-8.76],"tip":[52.5,-17.58],"front":[-57.12,27.36],"back":[62.58,38.28],"tail":[24.36,-4.98],"pivot":[184,105.85714285714285],"edge":[-75.6,-42.78,78.54,38.28]},
  {"name":"claw-raised","rect":[407,368,345,275],"src":"rad2","size":0.401,"mouth":[-42.907,-21.165],"tip":[34.887,-40.814],"front":[-38.496,45],"back":[43.709,42.594],"tail":[19.649,-9.937],"pivot":[185,157.78054862842893],"edge":[-72.581,-61.666,62.155,45]},
  {"name":"claw-sweep","rect":[780,380,362,262],"src":"rad2","size":0.407,"mouth":[-44.77,-9.131],"tip":[43.142,-37.621],"front":[-37.037,45],"back":[52.91,42.965],"tail":[19.943,-5.061],"pivot":[181,146.43488943488944],"edge":[-72.039,-57.971,71.632,45]},
  {"name":"double-lift","rect":[1200,340,320,304],"src":"rad2","size":0.411,"mouth":[-17.673,-55.284],"tip":[44.799,-32.268],"front":[-48.498,-38.022],"back":[31.647,45],"tail":[21.372,-1.854],"pivot":[143,189.5109489051095],"edge":[-57.54,-76.245,70.692,45]},
  {"name":"heavy-landing","rect":[23,710,347,277],"src":"rad2","size":0.4,"mouth":[-47.6,20.6],"tip":[40.8,-37.4],"front":[-39.6,45],"back":[52,38.6],"tail":[32.4,-5],"pivot":[173,159.5],"edge":[-68,-62.2,67.6,45]},
  {"name":"open-jaw","rect":[390,702,364,281],"src":"rad2","size":0.37,"mouth":[-66.23,-12.72],"tip":[32.93,-31.59],"front":[-17.02,45],"back":[40.33,43.89],"tail":[12.95,-0.88],"pivot":[206,154.3783783783784],"edge":[-74.74,-55.64,56.98,45]},
  {"name":"tail-cross","rect":[808,767,317,214],"src":"rad2","size":0.402,"mouth":[-55.074,1.584],"tip":[-24.522,14.85],"front":[-20.1,45],"back":[53.466,40.98],"tail":[29.346,-9.672],"pivot":[159,97.05970149253731],"edge":[-62.31,-37.41,61.506,45.402]},
  {"name":"kneel","rect":[1184,786,325,189],"src":"rad2","size":0.397,"mouth":[-55.183,24.356],"tip":[46.846,23.165],"front":[-36.127,45],"back":[-0.397,42.221],"tail":[21.835,29.12],"pivot":[159,70.64987405541562],"edge":[-61.535,-26.46,64.314,45]}
]};
// The action clock is in milliseconds. Each key selects a complete inked drawing.
// Locations use the midpoint of the supporting paws and a floor at y=151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=257,Y=106,TX=119,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4000,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Blazing Slash","ms":1880,"pre":320,"impact":660,"aliases":["Claw Strike","Physical Attack"]},
  {"i":2,"name":"Flame Burst","ms":1760,"pre":320,"impact":660,"aliases":[]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Midnight Rake","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Shadow Pounce","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Inferno Burst","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Midnight Howl","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Flame Tail Block","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Fortify","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Paths start and finish on a planted drawing. The jumps follow parabolic arcs,
// with a short compression on the floor at each change of direction.
move(1,1080,[13,46,15,90,16,148,17,227,18,298,5,340,19,449,21,549,6,623,8,707,2,810,16,925,15,1010,13],
 [140,330,171,16],[612,827,X,11]);
move(2,945,[13,60,15,113,16,175,22,437,1,553,15,730,13,838,14]);
move(3,795,[13,87,15,156,1,213,3,312,4,412,6,482,3,594,15,733,13],
 [197,345,164,10],[456,610,X,8]);
move(4,1190,[15,75,16,152,2,266,17,333,21,526,6,639,8,734,2,874,1,1023,15,1124,13],
 [134,340,161,36],[625,890,X,10]);
move(5,1070,[13,65,16,120,1,167,3,237,5,308,19,404,18,504,6,601,8,680,2,801,1,923,15,1002,13],
 [160,337,169,12],[597,810,X,13]);
move(6,815,[13,92,15,177,6,258,5,405,6,546,15,653,13,737,14],
 [205,331,226,4],[439,542,X,2]);
move(7,1050,[13,64,14,124,15,173,22,525,16,633,15,813,13,922,14]);
move(8,1320,[13,51,15,96,16,151,17,233,18,323,19,415,6,485,1,563,17,622,19,674,5,792,21,891,6,962,8,1021,2,1116,16,1220,15,1290,13],
 [143,337,171,18],[422,534,206,8],[546,679,160,12],[944,1128,X,12]);
move(9,1090,[15,52,1,102,16,191,17,318,3,355,4,458,21,584,6,678,8,753,2,871,16,975,15,1034,13],
 [173,360,164,30],[652,885,X,18]);
move(10,1060,[13,62,16,122,18,218,2,277,18,345,19,431,21,538,6,637,8,742,2,855,1,966,15],
 [181,342,178,23],[623,869,X,9]);
move(11,1070,[13,43,15,112,22,208,15,255,22,354,15,402,22,597,16,731,15,819,13,991,14]);
move(12,1490,[13,44,15,99,16,167,22,896,1,1020,6,1142,15,1297,13,1410,14]);
move(13,1210,[13,65,14,122,16,189,22,522,1,654,15,775,13,968,14,1122,13]);
move(14,1420,[13,42,16,102,2,155,17,266,3,329,21,641,16,757,6,838,8,968,2,1115,16,1220,15,1378,13],
 [84,340,156,48],[821,1119,X,21]);
move(21,1200,[13,55,16,106,18,169,20,288,17,337,21,575,16,680,6,747,8,830,2,928,1,1042,15,1142,13],
 [147,340,167,16],[729,939,X,10]);
move(15,3490,[13,122,15,295,16,473,1,651,15,779,13,887,9,1019,10,2496,9,2728,14,2860,15,2960,16,3050,6,3190,15,3300,13,3400,14]);
move(16,1530,[13,68,15,130,6,201,23,312,7,973,23,1114,6,1240,15,1352,13,1440,14]);
move(22,1080,[7,426,23,581,6,731,15,882,13,977,14]);
move(17,862,[8,183,6,288,16,402,1,515,15,717,13],
 [0,168,268,6],[349,501,X,3]);
move(18,1390,[13,76,15,180,6,284,13,365,14,530,9,898,14,1030,13,1129,15,1290,13]);
move(19,2700,[13,103,15,204,16,328,13,454,9,556,10,1435,9,1682,14,1826,13,1940,15,2090,13,2220,14,2340,9]);
move(20,2840,[8,234,6,410,16,590,24,1040,11],[0,208,265,5],[220,393,X,0]);
function idle(t,rad){
 const u=mod(t+(rad?70:0),2000);
 return poseAt([13,230,14,746,13,1120,15,1680,13],u);
}
function poseAtTime(i,t,rad){
 let clip=takes[i],sheet=rad?atlas.rad:atlas.std,k=13,x=X,y=Y;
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
  if(i===22)x+=6*pulse(t,0,76,114,337);
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1]};
}
// The resting pose keeps its outline as the fire dies down.
const rests={};
function drawBody(g,s){
 const {p,x,y}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const fade=s.i===20&&s.k===11?Math.round(18*R(s.t,1040,2450)):0;
 if(!fade){g.drawImage(images[p.src],a,b,w,h,...box);return}
 const stamp=p.src+fade;
 if(!rests[stamp]){
   const tile=mkcanvas(w,h),ctx=tile.getContext('2d');ctx.drawImage(images[p.src],a,b,w,h,0,0,w,h);
   ctx.globalCompositeOperation='source-atop';
   const grad=ctx.createLinearGradient(w*.59,0,w*.93,0);grad.addColorStop(0,'#10182a00');grad.addColorStop(.45,'#19182f44');grad.addColorStop(1,'#121426f0');
   ctx.globalAlpha=.98*fade/18;ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
   rests[stamp]=tile;
 }
 g.drawImage(rests[stamp],...box);
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#fffbed','#fff295','#ffb22e','#ff6417','#d92027','#8d172d'],
 ['#fff9ff','#fff2ff','#ec94ff','#a52fff','#6414c4','#351156']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy}=s;
 const shadow=[7,8,9,11,13].includes(i);
 const p=i===17?['#ffffff','#fff3cf','#ff9180','#ff5141','#b81847','#8f1347']:shadow?(rad?['#fffaff','#ffddff','#ff85f0','#b73cf9','#6022d2','#260648']:['#ffffee','#ffe6a1','#d4a0ff','#9642ec','#642cc7','#311443']):palettes[+rad],[white,hot,light,fire,edge,dark]=p;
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
   const spread=(7+(rad?26:23)*radial)*(1-.38*tail)*(1+.055*sin(t*.039));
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
    const yoff=sign*(4+v*spread*.91),distX=(v+tail*(1-v))*len;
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
 // A few cinders give the tail an independent beat between poses.
 function cinders(){
  if(under)return;
  const dying=i===20?1-R(t,402,1810):1;
  const {tx,ty}=s,fireColour=palettes[+rad];
  if(!dying)return;
  const level=(i===19||i===15?1.38:1)*dying;
  local(tx,ty,level,()=>{
   glow(4,0,18,fireColour[2],.25+.14*sin(t*.019));
   for(let j=0;j<7;j++){
    const f=mod(t/(635+101*prng(j))+prng(j+31),1),z=j%2?1:-1;
    const xx=z*(7+12*prng(j+7))+sin(5*f+j)*8,yy=3-31*f+prng(j+19)*9;
    const a=sin(PI*f)*.92;
    if(rad&&j%3===0)star(xx,yy,2.55*a,a,fireColour[1],j+t*.002);
    else spark(xx,yy,-1.12+.4*cos(f*4+j),2+3*prng(j+68),.65+j%3*.15,fireColour[j%3],a)
   }
  });
 }
 function claw(at,rot,flip,amp=1){
  if(under)return;
  for(let j=-1;j<=1;j++)slash(111+j*5,107+j*6,at+9*j,rot-.11*j,amp*(j===0?1:.84),flip)
 }
 function moon(X,Y,r,amount,theta){
  local(X,Y,amount,()=>{
    glow(0,0,56,fire,.65);
    const fill=g.createLinearGradient(-20,-25,19,21);fill.addColorStop(0,hot);fill.addColorStop(.33,light);fill.addColorStop(.81,fire);fill.addColorStop(1,edge);
    ball(0,0,26,'#1c1336ef');
    ring(0,0,26,26,col(light,.64),.8);
    path('M10 -24.1 A26 26 0 1 0 21 15.3 A23 23 0 0 1 10 -24.1Z',fill,white,1.05);
    path('M-17 -15Q-33 12 -3 25Q-15 19 -17 13Q-24 4 -17 -15',hot);
    star(8,-5,5.5,.9,white,.15);star(15,3,2,1,light);
  },r,theta);
 }
 // The howl is timed to the seven accents of Midnight Howl.
 function midnight(){
  const darkness=pulse(t,38,659,2170,3250),sky=pulse(t,412,1010,1996,2610);
  if(under){
    g.fillStyle=col('#0b0321',darkness*.61);g.fillRect(0,0,360,200);
    glow(208,70,130,'#7029bd',.54*darkness);
    for(let j=0;j<42;j++){
     const f=prng(j+4),xx=f*348,yy=135*prng(j+179);
     star(xx,yy,1+2.1*prng(j+91),sky*(.57+.43*sin(t*.006+j)),j%3?light:white,j);
    }
    for(let n=0;n<3;n++){
     let q=mod((t-121)*.0013+n/3,1);
     ring(254,151,67*q,10*q,col(n%2?fire:light,darkness*(1-q)),1.4);
    }
    moon(166,69-17*R(t,520,1150),.89+.18*sky,sky,-.54+.49*R(t,400,1920));
    if(t<2350)hold(233,115,pulse(t,168,425,573,1089),1.37);
  }
  // Each arc expands outwards from the wolf's muzzle.
  if(!under)for(let n=0;n<5;n++){
    const f=(t-1028-n*149)/866;
    if(f<=0||f>=1)continue;
    const a=sin(PI*f),u=1-(1-f)**1.45;
    local(210-113*u,52+52*u-7*sin(PI*u),a,()=>{
     const d=6+27*f;
     glow(0,0,d*1.25,'#7029bd',.38);
     ring(0,0,d*.37,d,'#692da5',4,1.41,4.97);
     ring(0,0,d*.37,d,n%2?light:hot,1.6,1.49,4.98);
     ring(3,0,d*.41,d*.85,white,.77,1.81,4.78);
    },1,.41)
  }
  if(under&&t>=1470){
    for(let n=0;n<3;n++){
      const u=C((t-1540-n*147)/494),a=sin(PI*u);
      const s1=n===0?-1:1;
      local(218-101*u,62+40*u+sin(PI*u)*s1*(26-n*4),a,()=>{
        path('M-27 -4Q-14 -19 12 -7L5 -3L34 -4Q22 3 15 4L27 8Q-18 19 -27 -4','#3a1758',fire,.65);
        path('M-19 -3Q-13 -10 16 -4L3 0L14 3Q-5 9 -19 -3Z',light);
      },.43+.29*u,-.5+.40*s1*cos(PI*u));
    }
    const a=pulse(t,1769,2050,2157,2600);
    glow(108,105,83,'#723bd9',.9*a);
    echo(111,106,2050,631,1.38);echo(111,106,2195,510,.93);
    blastRing(108,149,2071,1.26);
  }
  if(!under){
    const f=R(t,1660,2050),a=pulse(t,1667,1874,2127,2415);
    local(184-75*f,67+37*f,a,()=>{
       path('M12 -48Q-56 7 21 50C-8 13 -6 -10 12 -48Z','#2e1048',fire,2.6);
       path('M10 -48Q-53 8 19 49Q-32 0 10 -48Z',hot,white,1.06);
       for(let j=0;j<5;j++)star(5-23*sin(j/4*PI),-42+j*21,2.6,1,white,j)
    },.6+.54*f,-.52+.8*f);
    slash(114,103,2050,.99,1.21,true);slash(110,105,2127,-.76,.92);
  }
  hit(112,102,2050,1.45);
 }
 function shield(){
  const guarding=i===16;
  const a=guarding?pulse(t,175,331,945,1245):1-R(t,403,727);
  const f=guarding?pulse(t,95,316,964,1224):1-R(t,384,704);
  const crossing=sin(PI*f);
  if(under){
   local(x-19,125,a,()=>{
     glow(0,-5,61,fire,.46);
     ring(19,24,58,10,light,1.4);
     ring(19,24,51,8,col(hot,.52),1)
   })
  }else{
   local(x+1,114,crossing,()=>{
    const reach=88*f;
    for(let n=0;n<3;n++){
     g.beginPath();g.moveTo(44,0);
     g.quadraticCurveTo(48-reach*.3,42-n*5,40-reach,2+11*sin(f*PI));
     g.quadraticCurveTo(42-reach*.28,37-n*4,44,0);
     g.fillStyle=[fire,light,hot][n];g.fill()
    }
    spark(40-reach,13,3,27,1.34,hot,crossing)
   });
   local(x-23,112,a,()=>{
    path('M-5 -35C-51 -37 -54 15 -4 38C-33 12 -38 -22 -5 -35',col(fire,.43),hot,1.15);
    ring(2,0,42,41,light,1.55,2.42,4.11);
    for(let j=0;j<5;j++){
     const f=mod(t/930+j*.2,1),l=PI*(.72+.61*f);
     star(39*cos(l),40*sin(l),2.5,sin(PI*f),white,j)
    }
   });
  }
  if(!guarding){hit(202,111,0,.96);if(!under)gust(203,109,t/320,.68)}
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 cinders();
 if(t>=0||i===22)switch(i){
 case 1:wind(139,305,.56,110);claw(340,.88,false,.96);hit(113,113,340,.85);break;
 case 3:wind(201,331,.44,81);fang(340,.53);hit(112,111,340,.54);break;
 case 5:wind(160,347,.8,130);split(340,true);if(!under)slash(111,108,340,-.33,1.14,true);hit(117,108,340,.84);break;
 case 6:{
   const f=R(t,253,342),a=pulse(t,218,279,362,443);
   if(!under){
    local(179,108,a,()=>{star(0,0,8,1,hot);glow(0,0,12,light,.83)});
    spark(177-53*f,108-7*sin(f*PI),PI,14,2,light,a);
   }else echo(119,106,341,356,.46);
   hit(119,108,340,.41);break;
 }
 case 8:{
   wind(147,339,.75,138);wind(518,677,.83,149);
   claw(340,.86,false,.86);claw(680,-.81,true,1);
   if(under){
    echo(116,113,339,366,.69);echo(111,106,683,419,.9);
   }
   hit(114,111,340,.65);hit(111,107,680,.9);break;
 }
 case 9:{
   if(under){
    const a=pulse(t,84,213,312,541);
    for(let j=0;j<7;j++){
     const u=mod(t*.003+j*.145,1);
     const pos=poseAtTime(9,Math.max(135,t-217*u),rad);
     glow(pos.x+7,pos.y+13,34,'#652ab4',a*(1-u));
     spark(pos.x+17,pos.y+sin(PI*.85*j)*21,.27*sin(t*.01),37+u*38,4.8, j%2?dark:edge,a*(1-u));
    }
   }
   wind(152,351,.84,165);
   if(!under)slash(116,105,340,-.16,.89);
   hit(112,106,340,.92);break;
 }
 case 10:split(340,true);if(!under){slash(122,102,340,1.53,1.14);slash(109,102,376,1.43,.76,true)}hit(118,111,340,.82);break;
 case 12:hold(196,99,pulse(t,0,94,174,245),.63);plume();hit(100,104,340,1.15);break;
 case 21:{
   wind(154,350,.89,139);
   if(under){
    hold(x-32,y-29,pulse(t,116,191,244,331),.78);
    blastRing(124,149,340,1.29);dust(131,151,362);
    for(let j=0;j<2;j++)echo(125+j*10,140,342+j*35,388,.83);
   }else{
    for(let j=0;j<2;j++){
     const f=R(t,256,357);
     const a=pulse(t,233,303,349,502);
     local(120+j*18,58+83*f,a,()=>{
      path('M-2 7Q-16 -11 -4 -38L-3 -22L3 -54Q14 -21 -2 7Z',col(fire,.83));
      path('M-1 8Q-8 -9 -1 -28L2 -19L6 -39Q6 -8 -1 8Z',hot);
      star(0,3,11,a,white);
     },.93,-.07+j*.21);
     spark(126+j*11,143,PI/2,30,1.34,light,a);
    }
   }
   hit(125,136,340,1.28);break;
 }
 case 15:midnight();break;
 case 16:case 22:shield();break;
 case 17:hit(228,89,0,.85);if(!under)slash(236,88,14,.72,.78);break;
 case 2:case 7:case 11:case 13:{
  const big=i===13,wave=i===7,rush=i===11,start=rush?135:big?203:186;
  hold(194,98,pulse(t,0,99,147,start+56),big?.88:wave?.54:.35);
  if(!under){
   if(rush){
    for(let k=0;k<3;k++){
     const launch=135+145*k,end=340+k*135,u=C((t-launch)/(end-launch)),source=poseAtTime(i,launch,rad);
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
  if(rush){hit(TX,TY,475,.44);hit(TX,TY,610,.7)}
  break;
 }
 case 4:case 14:{
  const huge=i===14;
  wind(122,342,huge?1.12:.8,168);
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
   if(victory){echo(x,y-8,559,729,1.24);moon(180,70,.71,pulse(t,372,680,1103,1669),-.45)}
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
 case 20:dust(227,151,590);dust(260,151,1040);break;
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
