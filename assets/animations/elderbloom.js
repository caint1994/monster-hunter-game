// Elderbloom • Standard and Radiant battle animation
window.ScanbornRemakes.register('Elderbloom', function(images){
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
  {"name":"ready","src":"std2","rect":[4,4,331,358],"pivot":[158.475,213.61946902654867],"size":0.32285714285714284,"edge":[-49.873,-67.677,54.087,45],"mouth":[-6.331,-43.153],"tip":[-15.096,-12.961],"front":[5.357,-9.065],"tail":[32.14,-48.51],"core":[-1.899,-11.418],"back":[43.269,45]},
  {"name":"inhale","src":"std2","rect":[339,4,334,356],"pivot":[161.9666666666667,212.41592920353983],"size":0.32471264367816094,"edge":[-51.294,-67.675,54.238,45],"mouth":[-7.347,-45.619],"tip":[-15.183,-29.457],"front":[-5.388,-23.09],"tail":[31.346,-51.007],"core":[-2.204,-12.996],"back":[43.39,45]},
  {"name":"alert","src":"std2","rect":[677,4,341,357],"pivot":[158.9666666666667,213.01769911504425],"size":0.3237822349570201,"edge":[-50.175,-67.676,57.32,45],"mouth":[-10.744,-40.152],"tip":[-42,-30.873],"front":[3.907,-21.594],"tail":[27.349,-50.408],"core":[-3.223,-9.497],"back":[45.856,45]},
  {"name":"curl","src":"std2","rect":[1022,4,327,349],"pivot":[156.98333333333335,197.85714285714286],"size":0.30791788856304986,"edge":[-47.106,-59.692,50.812,45],"mouth":[-12.54,-23.909],"tip":[-17.184,-12.763],"front":[-6.502,-11.37],"tail":[27.402,-42.023],"core":[-3.762,0.898],"back":[40.649,45]},
  {"name":"lunge","src":"std2","rect":[4,366,355,317],"pivot":[188.1,171.5454545454545],"size":0.32038834951456313,"edge":[-58.983,-53.68,51.871,45],"mouth":[-43.976,-17.398],"tip":[-23.679,-10.15],"front":[22.713,-4.35],"tail":[20.78,-43.011],"core":[-13.193,5.065],"back":[41.497,45]},
  {"name":"sweep","src":"std2","rect":[363,366,346,341],"pivot":[173.0333333333333,201],"size":0.3333333333333333,"edge":[-56.344,-65.667,55.989,45],"mouth":[-19.106,-39.494],"tip":[-54.3,-30.444],"front":[38.211,-6.814],"tail":[19.106,-53.572],"core":[-5.732,-9.076],"back":[44.791,45]},
  {"name":"brace","src":"std2","rect":[713,366,317,340],"pivot":[161.04999999999995,197.9357798165138],"size":0.32831325301204817,"edge":[-51.562,-63.672,49.559,45],"mouth":[-9.904,-33.437],"tip":[-18.818,-34.427],"front":[5.447,-32.446],"tail":[22.779,-50.274],"core":[-2.971,-5.2],"back":[39.647,45]},
  {"name":"cast","src":"std2","rect":[1034,366,334,340],"pivot":[183.60833333333335,202.78761061946898],"size":0.34036144578313254,"edge":[-61.132,-67.66,49.486,45],"mouth":[-12.321,-40.595],"tip":[-50.311,-34.435],"front":[-10.268,-24.167],"tail":[28.749,-50.863],"core":[-3.696,-9.781],"back":[39.589,45]},
  {"name":"recoil","src":"std2","rect":[4,711,336,354],"pivot":[163.98333333333332,208.72972972972968],"size":0.3208092485549133,"edge":[-51.324,-65.679,53.58,45],"mouth":[-4.355,-45.992],"tip":[-30.485,-51.315],"front":[21.291,-33.411],"tail":[32.42,-46.96],"core":[-1.306,-13.235],"back":[42.864,45]},
  {"name":"dive","src":"std2","rect":[344,711,352,341],"pivot":[182.04999999999995,190.51456310679612],"size":0.30930930930930933,"edge":[-55.073,-57.691,51.021,45],"mouth":[-23.794,-2],"tip":[-50.853,41.855],"front":[17.262,-25.793],"tail":[26.593,-38.856],"core":[-7.138,14.92],"back":[40.816,45]},
  {"name":"triumph","src":"std2","rect":[700,711,337,348],"pivot":[173,209.9565217391305],"size":0.3382352941176471,"edge":[-57.162,-69.662,53.779,45],"mouth":[-3.571,-48.894],"tip":[-50.507,-63.179],"front":[46.426,-61.138],"tail":[29.59,-46.343],"core":[-1.071,-15.092],"back":[43.024,45]},
  {"name":"fallen","src":"std2","rect":[1041,711,344,309],"pivot":[171,153.5],"size":0.29900332225913623,"edge":[-49.934,-44.701,50.233,45],"mouth":[-20.295,-3.919],"tip":[-21.648,12.316],"front":[-12.177,7.355],"tail":[23.001,-30.077],"core":[-6.088,13.692],"back":[40.186,45]},
  {"name":"jab","src":"std3","rect":[4,4,323,342],"pivot":[160.49166666666667,201.5945945945946],"size":0.3323353293413174,"edge":[-52.008,-65.668,52.346,45],"mouth":[-5.514,-40.92],"tip":[-50.127,-34.904],"front":[20.051,-21.871],"tail":[34.087,-52.95],"core":[-1.654,-9.989],"back":[41.876,45]},
  {"name":"wind-up","src":"std3","rect":[331,4,311,340],"pivot":[154.98333333333335,203.94736842105263],"size":0.3433734939759036,"edge":[-51.844,-68.657,51.855,45],"mouth":[-7.251,-44.809],"tip":[-19.163,-65.008],"front":[16.056,-15.806],"tail":[27.45,-56.722],"core":[-2.175,-12.478],"back":[41.484,45]},
  {"name":"push","src":"std3","rect":[646,4,317,343],"pivot":[156.49166666666667,202.1891891891892],"size":0.33134328358208953,"edge":[-50.527,-65.669,51.527,45],"mouth":[-10.995,-40.164],"tip":[-43.481,-36.665],"front":[-32.985,-30.168],"tail":[20.491,-51.658],"core":[-3.299,-9.505],"back":[41.221,45]},
  {"name":"glide","src":"std3","rect":[967,4,329,310],"pivot":[165.0333333333333,158.8709677419355],"size":0.3079470198675497,"edge":[-49.59,-47.692,48.953,45],"mouth":[-38.552,-14.991],"tip":[16.722,-1.056],"front":[-4.18,1.266],"tail":[19.044,-37.75],"core":[-11.566,6.606],"back":[39.163,45]},
  {"name":"crush","src":"std3","rect":[4,351,301,343],"pivot":[137.96666666666667,198.41666666666663],"size":0.32238805970149254,"edge":[-43.189,-62.678,50.948,45],"mouth":[-9.725,-23.755],"tip":[-22.855,16.119],"front":[-18.964,11.257],"tail":[22.855,-49.041],"core":[-2.918,0.997],"back":[40.758,45]},
  {"name":"upsweep","src":"std3","rect":[309,351,310,347],"pivot":[152.50833333333333,207],"size":0.3333333333333333,"edge":[-49.503,-67.667,50.831,45],"mouth":[-2.514,-44.692],"tip":[-42.233,-60.781],"front":[24.636,-18.044],"tail":[30.167,-51.228],"core":[-0.754,-12.403],"back":[40.664,45]},
  {"name":"rise","src":"std3","rect":[623,351,318,345],"pivot":[156.49166666666667,209.26724137931035],"size":0.34421364985163205,"edge":[-52.49,-70.656,53.872,45],"mouth":[-5.192,-50.39],"tip":[-26.479,-62.332],"front":[-22.844,-51.948],"tail":[27.517,-57.14],"core":[-1.558,-16.05],"back":[43.098,45]},
  {"name":"land","src":"std3","rect":[945,351,326,323],"pivot":[161,167.20212765957444],"size":0.2984126984126984,"edge":[-46.851,-48.702,47.746,45],"mouth":[-24.306,2.175],"tip":[-42.31,43.585],"front":[29.257,19.729],"tail":[22.505,-32.483],"core":[-7.292,17.592],"back":[38.197,45]},
  {"name":"gather","src":"std3","rect":[4,702,314,346],"pivot":[152.98333333333332,203.9729729729729],"size":0.32840236686390534,"edge":[-48.926,-65.672,51.236,45],"mouth":[-6.935,-38.734],"tip":[-8.916,-23.874],"front":[0,-18.921],"tail":[28.73,-48.146],"core":[-2.08,-8.59],"back":[40.989,45]},
  {"name":"bless","src":"std3","rect":[322,702,333,346],"pivot":[156.4416666666666,205.19642857142856],"size":0.33136094674556216,"edge":[-50.513,-66.669,56.848,45],"mouth":[-6.497,-44.487],"tip":[-43.983,-31.992],"front":[50.48,-30.992],"tail":[30.488,-50.484],"core":[-1.949,-12.272],"back":[45.478,45]},
  {"name":"invoke","src":"std3","rect":[659,702,318,357],"pivot":[162.49166666666667,217.76923076923072],"size":0.335243553008596,"edge":[-53.133,-71.665,50.457,45],"mouth":[-4.045,-43.001],"tip":[-31.351,-69.296],"front":[-1.011,-24.292],"tail":[28.317,-56.654],"core":[-1.214,-11.321],"back":[40.366,45]},
  {"name":"buckle","src":"std3","rect":[981,702,297,335],"pivot":[155.04999999999995,185.73529411764707],"size":0.3119266055045872,"edge":[-47.117,-56.688,42.718,45],"mouth":[-14.585,-16.824],"tip":[-22.583,1.055],"front":[-7.998,4.348],"tail":[19.29,-41.76],"core":[-4.376,5.433],"back":[34.175,45]}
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
  {"name":"ready","src":"rad2","rect":[4,4,264,339],"pivot":[116.475,197.348623853211],"size":0.3293051359516616,"edge":[-37.039,-63.671,46.934,45],"mouth":[-6.954,-27.546],"tip":[-14.901,-10.658],"front":[-10.927,-7.181],"tail":[20.365,-53.871],"core":[-2.086,-1.429],"back":[37.547,45]},
  {"name":"inhale","src":"rad2","rect":[272,4,269,344],"pivot":[122.47500000000002,200.28440366972478],"size":0.3244047619047619,"edge":[-38.434,-63.676,45.911,45],"mouth":[-7.34,-38.859],"tip":[-22.019,-20.754],"front":[-16.637,-14.882],"tail":[17.126,-46.688],"core":[-2.202,-8.67],"back":[36.729,45]},
  {"name":"alert","src":"rad2","rect":[545,4,282,343],"pivot":[132.98333333333335,199.69724770642202],"size":0.3253731343283582,"edge":[-41.968,-63.675,46.859,45],"mouth":[-7.852,-29.95],"tip":[-39.752,-25.042],"front":[-12.269,3.423],"tail":[21.103,-51.544],"core":[-2.356,-2.968],"back":[37.487,45]},
  {"name":"curl","src":"rad2","rect":[831,4,291,323],"pivot":[132.01666666666665,177.65346534653466],"size":0.32063492063492066,"edge":[-41.047,-55.679,49.372,45],"mouth":[-19.829,-12.741],"tip":[-19.829,-1.618],"front":[-10.156,1.768],"tail":[2.418,-48.529],"core":[-5.949,8.046],"back":[39.498,45]},
  {"name":"lunge","src":"rad2","rect":[4,352,353,331],"pivot":[178.525,187.57142857142856],"size":0.32507739938080493,"edge":[-56.734,-59.675,55.092,45],"mouth":[-26.968,-21.226],"tip":[-53.445,-9.459],"front":[36.284,0.838],"tail":[0.981,-49.175],"core":[-8.09,2.615],"back":[44.074,45]},
  {"name":"sweep","src":"rad2","rect":[361,352,342,342],"pivot":[171.49166666666667,197.83333333333337],"size":0.32335329341317365,"edge":[-54.159,-62.677,53.518,45],"mouth":[-6.34,-31.605],"tip":[-49.26,-22.826],"front":[16.095,-14.535],"tail":[21.948,-48.675],"core":[-1.902,-4.027],"back":[42.814,45]},
  {"name":"brace","src":"rad2","rect":[707,352,302,341],"pivot":[139.49166666666667,197.25],"size":0.32432432432432434,"edge":[-43.943,-62.676,51.084,45],"mouth":[-3.914,-29.714],"tip":[-26.416,-35.095],"front":[10.762,-32.649],"tail":[15.654,-51.238],"core":[-1.174,-2.817],"back":[40.867,45]},
  {"name":"cast","src":"rad2","rect":[1013,352,331,343],"pivot":[170.5583333333334,198.41666666666663],"size":0.32238805970149254,"edge":[-53.696,-62.678,50.113,45],"mouth":[1.945,-31.535],"tip":[-50.086,-26.672],"front":[8.753,0.073],"tail":[30.149,-50.499],"core":[0.584,-3.982],"back":[40.09,45]},
  {"name":"recoil","src":"rad2","rect":[4,699,315,327],"pivot":[154.01666666666665,192.67567567567562],"size":0.34796238244514105,"edge":[-52.2,-65.652,54.276,45],"mouth":[5.248,-45.308],"tip":[-38.314,-7.519],"front":[20.994,8.751],"tail":[32.54,-52.131],"core":[1.575,-12.797],"back":[43.421,45]},
  {"name":"dive","src":"rad2","rect":[323,699,346,297],"pivot":[169.50833333333333,155.1052631578948],"size":0.328719723183391,"edge":[-54.406,-49.671,56.373,45],"mouth":[-28.757,-11.395],"tip":[-51.069,23.313],"front":[-39.17,29.263],"tail":[-4.462,-40.648],"core":[-8.627,8.907],"back":[45.098,45]},
  {"name":"triumph","src":"rad2","rect":[673,699,322,334],"pivot":[148.49166666666667,196.8378378378378],"size":0.34049079754601225,"edge":[-49.198,-65.66,57.376,45],"mouth":[-7.19,-43.196],"tip":[-42.627,-57.576],"front":[40.572,-51.413],"tail":[21.057,-50.899],"core":[-2.157,-11.445],"back":[45.9,45]},
  {"name":"fallen","src":"rad2","rect":[999,699,308,277],"pivot":[152.54166666666674,132.8620689655172],"size":0.32342007434944237,"edge":[-48.041,-41.677,48.661,45],"mouth":[-25.367,2.686],"tip":[-30.733,38.785],"front":[-20.976,40.248],"tail":[-15.61,-31.95],"core":[-7.61,17.919],"back":[38.929,45]},
  {"name":"jab","src":"rad3","rect":[4,4,313,331],"pivot":[160.1,192.651376146789],"size":0.33746130030959753,"edge":[-52.678,-63.663,49.911,45],"mouth":[-6.108,-26.992],"tip":[-50.391,-23.429],"front":[8.144,-4.596],"tail":[14.761,-53.46],"core":[-1.832,-1.075],"back":[39.928,45]},
  {"name":"wind-up","src":"rad3","rect":[321,4,294,326],"pivot":[129.47500000000002,192.08108108108107],"size":0.3490566037735849,"edge":[-43.798,-65.651,55.683,45],"mouth":[-9.477,-34.73],"tip":[-24.745,-56.843],"front":[6.844,0.545],"tail":[16.848,-51.578],"core":[-2.843,-6.027],"back":[44.547,45]},
  {"name":"push","src":"rad3","rect":[619,4,355,310],"pivot":[164.89999999999998,173.05825242718447],"size":0.34105960264900664,"edge":[-54.876,-57.659,63.13,45],"mouth":[-14.919,-18.846],"tip":[-51.443,-8.043],"front":[-45.27,-20.39],"tail":[5.659,-45.082],"core":[-4.476,4.138],"back":[50.504,45]},
  {"name":"glide","src":"rad3","rect":[978,4,301,343],"pivot":[137.5583333333334,198.41666666666666],"size":0.32238805970149254,"edge":[-43.058,-62.678,51.08,45],"mouth":[-27.231,-27.169],"tip":[16.047,12.705],"front":[-13.129,-2.37],"tail":[-1.945,-51.483],"core":[-8.169,-1.188],"back":[40.864,45]},
  {"name":"crush","src":"rad3","rect":[4,351,339,292],"pivot":[161.475,151.04255319148933],"size":0.33098591549295775,"edge":[-52.122,-48.669,57.103,45],"mouth":[-15.476,-4.973],"tip":[-46.928,39.459],"front":[11.982,4.512],"tail":[-0.998,-35.427],"core":[-4.643,13.017],"back":[45.683,45]},
  {"name":"upsweep","src":"rad3","rect":[347,351,332,321],"pivot":[170.54166666666663,186.7798165137615],"size":0.34824281150159747,"edge":[-57.997,-63.652,54.485,45],"mouth":[-3.152,-38.393],"tip":[-49.375,-56.252],"front":[12.606,2.053],"tail":[26.789,-50.999],"core":[-0.945,-8.371],"back":[43.588,45]},
  {"name":"rise","src":"rad3","rect":[683,351,311,340],"pivot":[148.54166666666663,203.9473684210526],"size":0.3433734939759036,"edge":[-49.632,-68.657,54.067,45],"mouth":[-5.697,-41.015],"tip":[-39.88,-63.286],"front":[25.896,-4.761],"tail":[18.645,-58.106],"core":[-1.709,-10.05],"back":[43.254,45]},
  {"name":"land","src":"rad3","rect":[998,351,343,280],"pivot":[173.0333333333333,135.90909090909088],"size":0.3235294117647059,"edge":[-54.687,-42.676,53.372,45],"mouth":[-25.375,2.332],"tip":[-39.527,42.835],"front":[25.863,-23.532],"tail":[-5.856,-34.755],"core":[-7.613,17.692],"back":[42.697,45]},
  {"name":"gather","src":"rad3","rect":[4,695,297,348],"pivot":[123.475,203.90909090909088],"size":0.3235294117647059,"edge":[-38.654,-64.676,54.523,45],"mouth":[-5.856,-26.433],"tip":[-11.712,-14.721],"front":[-3.904,-5.937],"tail":[16.104,-53.272],"core":[-1.757,-0.717],"back":[43.618,45]},
  {"name":"bless","src":"rad3","rect":[305,695,341,344],"pivot":[166.47500000000002,201.5454545454545],"size":0.3273809523809524,"edge":[-53.191,-64.673,55.499,45],"mouth":[-5.926,-37.986],"tip":[-46.417,-22.678],"front":[47.899,-23.665],"tail":[21.233,-53.293],"core":[-1.778,-8.111],"back":[44.399,45]},
  {"name":"invoke","src":"rad3","rect":[650,695,313,333],"pivot":[155.57499999999993,196.24324324324323],"size":0.3415384615384615,"edge":[-51.769,-65.658,52.059,45],"mouth":[-5.667,-42.431],"tip":[-45.849,-52.734],"front":[-17,2.903],"tail":[19.061,-52.219],"core":[-1.7,-10.956],"back":[41.647,45]},
  {"name":"buckle","src":"rad3","rect":[967,695,308,332],"pivot":[141,181.20000000000005],"size":0.30864197530864196,"edge":[-42.284,-54.691,50,45],"mouth":[-15.363,-10.733],"tip":[-24.673,5.095],"front":[-12.569,4.63],"tail":[-5.121,-46.579],"core":[-4.609,9.331],"back":[40,45]}
]};
// Whole-pose cel animation. Poses share a floating root; shot paths are relative
// to each drawing's painted flower or fingertips. No body deformations.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=249,Y=106,TX=112,TY=102,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Ancient Hammer","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Forest Fury","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Sap Pulse","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Nature's Guard","ms":2120,"pre":320,"impact":660,"aliases":["Nature’s Guard"],"self":true,"guard":true},
  {"i":13,"name":"Verdant Renewal","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Daybreak Canopy","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Bough Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
// Key path tuples give time, horizontal displacement, elevation at that key
// and the additional height of a ballistic arc into that key.
function move(id,poses,...path){takes[id]={poses,path:[[0,0,0],...path]}}
move(1,[19,48,22,113,32,209,23,280,35,428,38,581,22,680,34,943,21,1124,19],
 [120,7,0],[340,-67,0,11],[486,-66,0],[940,0,0,8]);
move(2,[19,41,39,116,20,171,26,456,21,620,20,820,39,1008,19],[160,6,4],[343,-7,5],[790,0,0,3]);
move(3,[19,60,21,125,22,224,31,408,21,551,22,660,19],[144,6,0],[320,-34,3,2],[395,-34,3],[641,0,0]);
move(4,[19,51,22,118,37,247,28,340,38,502,22,600,23,740,34,922,21,1037,19],
 [103,4,0],[340,-75,0,32],[515,-75,0],[923,0,0,14]);
move(5,[19,41,39,96,32,160,23,246,36,314,33,470,24,568,25,739,34,957,21,1110,19],
 [106,4,0],[340,-60,4,9],[470,-62,6],[632,-59,3],[978,0,0,7]);
move(6,[19,57,20,138,21,223,31,365,21,541,39,690,19],[131,2,2],[242,-8,3],[540,0,0]);
move(7,[19,36,39,96,20,170,26,421,21,581,20,763,19],[171,1,5],[390,-3,6],[875,0,0]);
move(8,[19,42,22,114,32,156,34,246,24,416,36,584,23,768,34,976,21,1160,19],
 [124,7,0],[340,-66,1,8],[490,-65,12],[979,0,0,9]);
move(9,[19,42,22,112,34,201,23,290,33,395,24,499,34,758,21,876,19],[126,8,1],[340,-78,7,8],[427,-78,9],[787,0,0,10]);
move(10,[19,47,21,95,32,192,23,268,24,382,36,519,25,619,34,899,21,1055,19],
 [123,4,0],[340,-64,2,4],[472,-63,3],[896,0,0,9]);
move(11,[19,59,39,119,20,165,26,236,21,275,26,342,21,388,26,580,21,714,20,923,19],
 [136,3,2],[450,-4,6],[806,0,0]);
move(12,[19,54,22,164,39,310,20,448,40,613,25,1210,21,1390,19],[160,0,0],[430,0,7],[657,1,0],[1090,2,0],[1390,0,0]);
move(13,[19,30,22,90,39,169,26,416,21,530,39,667,40,975,20,1147,19],
 [148,5,0],[340,-8,2],[726,0,8],[1250,0,0]);
move(14,[19,50,22,96,37,163,41,221,28,297,35,340,38,571,35,689,22,825,23,1040,34,1193,21,1340,19],
 [83,5,0],[340,-80,0,41],[618,-80,0],[712,-77,0],[1170,0,0,20]);
move(21,[19,57,20,158,39,310,21,449,20,524,41,705,40,976,20,1180,19],
 [165,0,0],[755,0,10],[1184,0,0]);
move(15,[19,88,21,202,22,326,39,566,20,775,37,1097,41,1488,40,1735,32,1910,26,2220,21,2324,39,2560,40,2936,20,3272,21,3531,19],
 [335,5,0],[955,-2,12],[1484,1,16],[1745,6,12],[2050,-11,5],[2368,1,2],[2680,0,11],[3340,0,0]);
move(16,[19,54,21,126,22,224,25,1038,21,1200,19],[185,3,1],[315,-2,0],[1184,0,0]);
move(22,[25,64,22,192,25,569,21,789,19],[86,7,0],[260,0,0]);
move(17,[27,189,22,318,25,485,21,734,19],[195,22,5,3],[341,19,0],[733,0,0,2]);
move(18,[19,94,22,201,39,524,20,814,21,968,19],[204,0,1],[580,0,6],[912,0,0]);
move(19,[19,91,39,276,22,395,37,605,41,834,29,1434,40,1678,21,1911,20,2240,39,2432,20],
 [346,0,0],[822,0,14,3],[1361,0,14],[1750,0,0],[2112,0,4],[2534,0,2]);
move(20,[27,158,22,278,39,428,42,850,30],[198,9,4],[606,3,0],[850,0,-1]);
function poseAtTime(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std,u=mod(t,rad?2240:2080);
 let k=19,x=X,y=Y;
 if(i===0){
  k=poseAt(rad?[19,561,20,1228,19,1632,21,1900,19]:[19,415,20,965,19,1455,21,1732,19],u);
  const rot=TAU*u/(rad?2240:2080);y-=2.6*(1-cos(rot));x+=.94*sin(rot);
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
   if(i===1&&t>=184&&t<256)k=34;
   if(i===2&&t>=109&&t<171)k=21;
   if(i===5&&t>=458&&t<490)k=36;
   if(i===8&&t>=193&&t<246)k=23;
   if(i===9&&t>=395&&t<499)k=36;
   if(i===14&&t>=571&&t<689)k=22;
   if(i===15&&t>=786&&t<1120)k=41;
   if(i===19&&t>=729&&t<834)k=40;
   if(i===20&&t>=387&&t<428)k=42;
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
// hand, crown or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fff9d6','#e8ff89','#a9dd30','#487a22','#19331b'],
 ['#ffffff','#fff9e5','#b3ecff','#729eff','#5452ba','#211a58']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffdd96':'#ffd351',mist=rad?'#e8e4ff':'#e2ff92';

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
 const bark=rad?'#241b53':'#402817',wood=rad?'#5257a0':'#985421',sap=rad?'#bcb5fe':'#ffdb6a';
 const petal=rad?'#fbfbff':'#fff1a7',lilac=rad?'#cabdff':'#ffc15a';
 function leaf(x,y,r,q,a=1,j=0,dry=false){
  local(x,y,a,()=>{
   const rim=dry?'#d69768':rad?'#a6e6ff':'#edff87';
   path('M0 0Q.33 -.45 .71 -.25L.63 -.3Q.91 -.14 1.1 -.21Q.89 .1 .71 .14L.74 .18Q.47 .35 0 0Z',dry?'#a25327':rad?j%2?'#6755ca':'#398cc6':j%2?'#66a71f':'#9cce33',dry?'#733821':dark,.059);
   path('M0 0Q.62 .11 1.05 -.18Q.71 .36 0 0Z',dry?'#754427':edge);
   path('M0 0Q.49 .04 1.04 -.18M.47 -.028L.72 -.2M.31 -.003L.55 .14',null,rim,.046);
  },r,q);
 }
 function flower(X,Y,r,a=1,q=0){
  local(X,Y,a,()=>{
   glow(0,0,1.87,rad?light:trim,.62);
   const n=rad?6:5;
   for(let j=0;j<n;j++){
    path('M0 0Q-.61 -.32 -.39 -.84Q-.26 -1.15 0 -.95Q.29 -1.11 .4 -.84Q.58 -.34 0 0Z',lilac,rad?'#6666aa':'#b97322',.063);
    path('M0 -.09Q-.48 -.47 -.32 -.85L0 -.94L.3 -.86Q.47 -.45 0 -.09Z',petal);
    path('M0 -.1L-.03 -.71L.09 -.29Z',lilac);g.rotate(TAU/n)
   }
   ball(0,0,.29,'#c36d24');ball(0,0,.21,'#ffd949');star(0,0,.35,1,white,.2)
  },r,q)
 }
 function mote(x,y,r,phase,a,j,wilt=false){
  if(rad&&!wilt&&j%3===0){star(x,y,r*.94,a,light,phase*.32);star(x,y,r*.6,a,white,phase*.32);return}
  local(x,y,a,()=>{
   g.scale(.31+.69*abs(cos(phase*1.5)),1);
   path('M0 0Q-.39 -.08 -.46 -.55Q-.4 -1.07 -.1 -.82Q.35 -1.12 .35 -.62Q.31 -.17 0 0Z',wilt?'#b38264':petal,wilt?'#755547':lilac,.081)
  },r,phase)
 }
 function scatter(x,y,start,scale=1,n=12,span=570){
  if(under)return;
  const u=(t-start)/span;if(u<0||u>1)return;
  for(let j=0;j<n;j++){
   const theta=j*2.4+.2,spd=.4+.6*prng(j+2),d=scale*spd*(1-(1-u)**3)*58;
   const X=x+cos(theta)*d,Y=y+sin(theta)*d*.83+33*u*u-12*u;
   const a=(1-u**2)*C(u*15);
   if(j%3===0)leaf(X,Y,(5+5*spd)*scale,theta+u*7,a,j);
   else mote(X,Y,(4+spd*4)*scale,theta+u*4,a,j);
  }
 }
 // Growing curves use a quadratic centreline. Buds stay on that same line
 // as it lengthens, preserving the taper and direction at every scale.
 function branch(ax,ay,cx,cy,bx,by,reach,w=3,a=1,count=5,blossom=0){
  if(a<=.005||reach<=.005)return;
  const pt=u=>[ax*(1-u)**2+2*cx*u*(1-u)+bx*u*u,ay*(1-u)**2+2*cy*u*(1-u)+by*u*u];
  const end=pt(reach),mid=[mix(ax,cx,reach),mix(ay,cy,reach)];
  g.save();g.globalAlpha*=C(a);
  for(let [c,k,f] of [[bark,1.28,0],[wood,.92,0],[sap,.25,-.25]]){
   g.beginPath();g.moveTo(ax,ay+f*w);g.quadraticCurveTo(mid[0],mid[1]+f*w,end[0],end[1]+f*w);g.lineWidth=w*k;g.strokeStyle=c;g.stroke()
  }
  for(let j=1;j<=count;j++){
   const u=j/(count+1),s=C((reach-u)*8);
   if(!s)break;
   const [px,py]=pt(u),angle=Math.atan2((cy-ay)*(1-u)+(by-cy)*u,(cx-ax)*(1-u)+(bx-cx)*u);
   const d=j%2===1?-1:1;
   leaf(px,py,(5+Math.min(4,w)*1.76+3*prng(j))*s,angle+d*(.76+.15*cos(t*.006+j)),1,j);
   if(blossom&&j%3===2)flower(px,py,3.8*s*blossom,1,.6*j)
  }
  if(blossom)flower(end[0],end[1],blossom*7.1,1,.27*sin(t*.005));
  g.restore()
 }
 function wreath(X,Y,at,size=1){
  if(!under)return;
  const v=R(t,at,at+265),a=pulse(t,at,at+74,at+319,at+705);
  if(!a)return;
  for(let d of [-1,1]){
   branch(X,151,X+size*d*73,138,X+d*size*39,Y,v,3.2*size,a,8,v*size);
   branch(X+9*d,151,X+size*d*49,129,X+d*size*20,Y-15,v,2.1*size,a,5,.68*v*size);
  }
 }
 function hands(){
  if(under)return;
  const off=i===20?1-R(t,310,929):1;
  if(!off)return;
  const idle=i===0||t<0, held=[19,20,39,37,42].includes(s.k);
  const cast=[26,31,33,40,41].includes(s.k);
  if(!held&&!cast)return;
  const b=.5+.5*sin(t*.0044+.27);
  const bright=held?1:(i===8||i===3)?.35:.82;
  glow(tx,ty,bright*(11+7*b),rad?light:trim,off*(.47+b*.23));
  if(held){
   star(tx,ty,(3.5+3*b)*off,.83,white,.2+.13*b);
   if(idle){
    for(let n=0;n<3;n++){const u=mod(t/1375+n/3,1);star(tx-9+14*sin(u*5+n*3),ty-3-20*u,2.6,sin(PI*u)*.69,hot,n*.2)}
   }
  }else star(tx,ty,4.2,.83,hot)
 }
 // Attached outer twigs flex at the crown. Casts and dodges shed petals.
 function sprig(){
  if(!under||![19,20,21,39,40,41,29,30,42].includes(s.k))return;
  const swing=sin(t*.00365+.22),wilt=i===20?R(t,380,1555):0;
  const len=(rad?17:15)+2*swing;
  const a=.82-.47*wilt;
  branch(bx-5,by+7,bx+len*.43,by-10+wilt*23,bx+len,by+4+3.1*swing+18*wilt,1,1.36,a,3,.5*(1-wilt));
  if(rad)star(bx+len,by+9+3.1*swing,3.45,a*(1-wilt),trim);
 }
 function shield(start,end,nature=false){
  const v=pulse(t,start-160,start+35,end,end+221);if(v<=0)return;
  const align=rad?53:61,h=i===22?pulse(t,0,57,106,261):0;
  const x0=X-align+6*h;
  if(under){
   glow(x0,101,56,fire,v*.64);
   ring(X,150,66*v,12*v,col(light,v*.83),1.3);
   if(nature){
    for(const d of [-1,1])branch(X,150,X+95*d,116,X+45*d,54,v,3.2,v,10,v);
    for(const sign of [-1,1])flower(X+sign*53,116,7*v,v);
   }
  }else{
   local(x0,103,v,()=>{
    const grad=g.createLinearGradient(-21,0,9,0);
    grad.addColorStop(0,col(edge,.95));grad.addColorStop(1,col(dark,.52));
    path('M12 -46Q-14 -35 -24 -18Q-22 22 12 45Q23 12 12 -46Z',grad,hot,1.6);
    path('M9 -39Q-18 -20 -16 -12Q-12 16 9 38Q0 -5 9 -39Z',col(fire,.45),light,.92);
    path('M10 -44Q-1 -5 10 44 M-22 -17L-3 -7L15 -18 M-16 6L-2 11L15 0',null,trim,1.45);
    for(let j=0;j<4;j++)leaf(-6,23-12*j,10,-1.35+(j%2?1:-1)*.72,1,j);
    flower(-5,-2,nature?11:8,1,.4);
    if(nature)for(const d of [-1,1])star(10,d*43,6,1,white)
   },.86+.14*v-h*.079,-.043+.08*h);
  }
 }
 function heal(at,end,scale=1,target=X){
  const v=pulse(t,at-111,at+79,end,end+275);if(!v)return;
  if(under){
   glow(target,113,72*scale,'#8eeea8',.61*v);
   for(let n=0;n<2;n++){
    const p=mod((t-at+180)/818+n/2,1);ring(target,150-84*p,scale*(57-14*p),9,col('#abffb4',v*sin(PI*p)),1.4)
   }
   return
  }
  for(let j=0;j<6;j++){
   const d=j%2?1:-1,u=mod((t-at+88)/906+j/6,1);
   cross(target+d*(35+14*prng(j+86)+5*sin(u*6))*scale,147-94*u*scale,(3+4*prng(j+77))*scale,v*sin(u*PI))
  }
 }
 // A travelling filament follows a quadratic arc, and only the bright
 // leading point reaches the target at the contact time.
 function silk(ox,oy,dx,dy,u,lift,weight=1,permanent=false,tint=trim){
  if(u<0||u>1.85)return;
  const p=f=>[mix(ox,dx,f),mix(oy,dy,f)-lift*4*f*(1-f)];
  const tail=permanent?0:C(u-.72),front=C(u),fade=1-R(u,1,1.78);
  if(!fade)return;
  const tip=p(front);
  for(const [clr,w,a] of [[fire,7,.24],[tint,3.8,.93],[white,1.35,.98]]){
   g.beginPath();
   for(let n=0;n<=18;n++)g.lineTo(...p(mix(tail,front,n/18)));
   g.lineWidth=w*weight;g.strokeStyle=col(clr,a*fade);g.stroke()
  }
  glow(...tip,15*weight,tint,.75*fade);
  star(...tip,7*weight,fade,hot,u*.61);
  for(let j=0;j<6;j++){
   const v=(u-.073*j);if(v<0||v>1)continue;
   const [x1,y1]=p(v);
   if(j%2===1)star(x1,y1+sin(j*32)*6,2.5*weight,fade,white,.3);
   else ball(x1,y1+cos(j*32)*4,1.2*weight,tint)
  }
 }
 function send(start,at,lift,size=1,mode='seed',height=0){
   if(under)return;
   let u=(t-start)/(at-start);
   if(u<0||u>1.82)return;
   const a=poseAtTime(i,start,rad),v=C(u),ox=a.tx,oy=a.ty,dx=TX,dy=TY+height;
   const px=mix(ox,dx,v),py=mix(oy,dy,v)-lift*4*v*(1-v),fade=1-R(u,.99,1.55);
   if(mode==='wave'){
    for(let j=0;j<4;j++){
     const w=C(u-j*.105);
     if(!w)continue;
     const qx=mix(ox,dx,w),qy=mix(oy,dy,w)-lift*4*w*(1-w);
     const r=(10+w*16)*(1-.133*j);
     local(qx,qy,fade,()=>{
      ring(0,0,r*.4,r,rad?light:trim,2.5);
      ring(0,0,r*.4+1,r+1,white,.75);
      star(0,-r,3.3,1,hot,.22)
     },1,.22);
    }
    glow(px,py,22,trim,.86*fade);star(px,py,12,fade,white);
   }else if(mode==='beam'){
    const angle=Math.atan2(dy-oy,dx-ox),d=Math.hypot(dy-oy,dx-ox);
    glow(ox,oy,16,trim,.7*fade);
    local(ox,oy,fade,()=>{
     const r=2.5+1.7*sin(PI*v);
     for(const sign of [-1,1]){
      g.save();g.scale(1,sign);g.beginPath();
      g.moveTo(0,0);g.quadraticCurveTo(.45*d*v,-26*v,d*v,0);
      g.strokeStyle=trim;g.lineWidth=1.35;g.stroke();g.restore()
     }
     for(const [c,w] of [[col(fire,.49),r*3.5],[light,r*1.64],[white,r*.81]])line(0,0,d*v,0,w,c);
     for(let n=0;n<3;n++){
      const f=.2+n*.265;if(f>u)continue;
      ring(d*f,0,4.35,16,hot,1.25);star(d*f,16,4,1,hot)
     }
    },1,angle);
    flower(px,py,8,fade,v*2)
   }else{
    silk(ox,oy,dx,dy,u,lift,size,false,mode==='tap'?light:trim);
    if(mode==='seed')flower(px,py,11*size,fade,3*v);
    if(mode==='dart')leaf(px,py,16,3.36-2*lift/90,fade,4);
    if(mode==='tap')local(px,py,fade,()=>{
     path('M0 -7L7 0L0 7L-7 0Z',fire,hot,1);star(0,0,5.6,1)
    },size,PI*u);
   }
 }
 function vine(at,aftr,dx,dy,curve,w=3){
  if(under||t<at-102||t>at+aftr)return;
  const u=R(t,at-102,at),a=1-R(t,at+16,at+aftr);
  branch(tx,ty,mix(tx,dx,.57),mix(ty,dy,.58)+curve,dx,dy,u,w,a,4,.52*u);
  if(rad)star(tx,ty,6,a,white)
 }
 function team(){
  const v=pulse(t,160,440,985,1310);if(v<=0)return;
  if(under){
   glow(X,133,109,fire,.41*v);
   ring(X,148,108*v,20*v,col(trim,.79*v),1.4);ring(X,148,102*v,16*v,col(light,.86*v),1.6)
  }
  const stations=[[-89,116,340],[87,116,560],[0,155,780]];
  for(let [n,[off,Y,at]] of stations.entries()){
   const X1=X+off,grow=R(t,at-193,at),bl=pulse(t,at-58,at+80,1009,1314);
   if(!grow)continue;
   const end=Y+4*cos((t-at)*.008);
   if(under){
    if(n!==2)branch(X+Math.sign(off)*41,150,X1,168,X1,end,grow,3.4,v,5,0);
    glow(X1,end,44,light,.7*bl);
    if(t>=at)echo(X1,end,at,465,.69)
   }else{
    const sign=n===1?-1:1;
    silk(X,111,X1,end,(t-at+180)/180,n===2?5:22,.7);
    local(X1,end,bl,()=>{
     for(let k=0;k<4;k++)leaf(0,1,16+2*(k%2),k*1.48+.75,.95,k);
     flower(0,0,12.5,1,sign*(t-at)*.001)
    },.4+.6*bl);
    cross(X1,end-15-17*R(t,at-28,at+371),7.5,bl)
   }
  }
 }
 function mend(){
  if(t<340||t>1330)return;
  const dest=X+63,v=pulse(t,562,725,977,1261),u=(t-361)/359;
  if(under)silk(TX,TY,dest,122,u,82,.82,false,'#94ffd0');
  if(!under){
   if(u>=1){
    flower(dest,122,10,v);cross(dest,101-17*R(t,710,1060),8.1,v)
   }
  }else if(v){
   glow(dest,121,45,'#89ffbe',.7*v);
   branch(X+13,151,X+73,159,dest,122,v,3,v,5,.4*v);
   ring(dest,151,26*v,5*v,col('#adffd8',v),1.4)
  }
 }
 function rosette(px,py,scale,v=1,shade=0){
   local(px,py,v,()=>{
    const cl=rad?['#333071','#494999','#7286d9','#b3edff']:['#245129','#458826','#88bb36','#dfed88'];
    for(let layer=0;layer<2;layer++){
     for(let k=0;k<8;k++){
      const th=k*.785+layer*.37+shade*.8,dx=cos(th),dy=sin(th);
      g.save();g.rotate(th);g.scale(.85+.21*sin(7*th+.3),.95);
      path('M0 0Q-4 -9 2 -13Q11 -17 14 -8Q19 -5 14 2Q9 8 0 0Z',cl[0],cl[0],1.4);
      path('M0 -3Q-4 -10 3 -14Q10 -15 13 -8Q15 -4 10 -1Q5 -5 0 -3Z',cl[1+layer]);
      path('M0 -5Q-1 -13 6 -13Q11 -12 12 -9Q5 -12 0 -5Z',cl[2+layer]);
      g.restore();
     }
     g.scale(.67,.67)
    }
   },scale);
 }
 function sun(x,y,r,a,rot){
  local(x,y,a,()=>{
   glow(0,0,80,rad?'#8296ff':'#ffa322',.46);
   for(let n=0;n<12;n++){
    const radian=TAU*n/12+rot;
    local(0,0,1,()=>path('M-1.25 -21L0 -30L1.25 -21L0 -18Z',n%3===0?white:trim),n%3===0?1.07:.87,radian)
   }
   ring(0,0,21,21,hot,.68);ring(0,0,18.1,18.1,trim,1.2);
   glow(0,0,31,hot,.9);ball(0,0,15.2,hot);
   if(rad){
    ball(3.7,-2,13,'#454684');star(6,0,8,1,white);star(-1,-7,3,1,light)
   }else{
    ball(0,0,12.5,trim);flower(0,0,11,1,-rot*.2)
   }
  },r)
 }
 function daybreak(){
  const roll=R(t,310,856),growth=R(t,765,1232),v=pulse(t,245,679,2233,2750),bloom=R(t,940,1471),firing=pulse(t,1380,1864,2105,2397);
  hold(tx,ty,pulse(t,12,240,412,688),.54);
  if(under&&v){
   const tint=rad?'#101037':'#1f311c';
   g.fillStyle=col(tint,v*.46);g.fillRect(-42,-37,450,275);
   glow(185,57,144,fire,.48*v);
   glow(183,148,62,fire,v*.51);
   ring(180,151,37*roll,7*roll,col(trim,v),1.25);
   for(let j=0;j<32;j++){
    const u=mod(t/1201+prng(j+4),1);
    const xx=45+prng(j+89)*274+sin(4*u+j)*6;
    star(xx,149-142*u,1.4+prng(j+53)*2.5,v*sin(u*PI),j%2?light:white,u*4)
   }
   // Two twisting trunks meet above centre. The outer limbs form an arch.
   for(const d of [-1,1]){
    branch(182,149,166-d*26,108,181+d*9,53,roll,8.3,v,6,0);
    branch(181,149-19*roll,164+34*d,144,180+42*d,153,roll,4,v,2,0)
   }
   if(roll>.042){
    local(181,151,v,()=>{
     path('M-24 0Q3 -10 -3 -27Q-20 -53 -2 -70Q13 -83 4 -96Q26 -83 8 -63Q-6 -47 5 -31Q14 -8 24 0L3 -3L-6 2L-10 -3Z',wood,bark,1.8);
     path('M-14 0Q7 -10 0 -33Q-12 -56 4 -67Q-9 -49 4 -31Q11 -10 -14 0Z',sap);
     path('M6 -64Q18 -83 9 -92Q22 -82 6 -64ZM6 -20Q25 -49 4 -61Q15 -47 6 -20Z',sap)
    },roll)
   }
   for(const d of [-1,1]){
    branch(182,85,180+28*d,15,180+122*d,40,growth,4.4,v,10,0);
    branch(181,67,181+59*d,12,180+78*d,13,growth,3.15,v,9,0);
    for(let j=0;j<6;j++){
     const q=(j+1)/6,ax=180+d*(q*118),ay=23+17*q*q+sin(t*.003+j)*1.5+3*cos(j*4+d);
     const gv=R(t,853+q*357,1054+q*328);
     if(!gv)continue;
     branch(181+d*(q*82),47-17*q,ax-d*12,ay-4,ax,ay,gv,1.5,v,2,0);
     rosette(ax,ay,gv*(1.32-.45*q+.095*sin(3*j+1.1*d)),v,j);
     if(rad){
      if(j>0)line(ax,ay,ax-d*20,ay-2,.63,col(light,v*.82));
      star(ax,ay,4.6,v,white,.12)
     }
     const flowerSize=gv*(6.8+sin(j*11)*1.9)*R(t,929+q*344,1232+q*322);
     if(!flowerSize)continue;
     flower(ax-5,ay+2,flowerSize,v,.4*j+t*.0006);
     flower(ax+6,ay-6,flowerSize*.68,v,.3*j);
     if(j%2===1){
      const tip=ay+12+7*j/6;
      line(ax-2,ay+5,ax-2,tip,.85,col(trim,v));star(ax-2,tip,3.4,v,hot)
     }
    }
   }
   sun(181,31,.86*bloom,v,t*.00085);
   if(firing>0){
    // Moving, tapered curtains of light behind the combatants.
    for(let j=-3;j<=3;j++){
     const px=126+j*22+sin(t*.004+j)*4,dy=45+R(t,1370+j*37,1831+j*32)*114;
     const a=g.createLinearGradient(px,33,px-43,dy);
     a.addColorStop(0,col(white,.53*firing));a.addColorStop(.62,col(j%2?light:trim,.25*firing));a.addColorStop(1,col(fire,0));
     g.fillStyle=a;g.beginPath();g.moveTo(px,33);g.lineTo(px+4.5,33);g.lineTo(px-31,dy);g.lineTo(px-52,dy);g.fill();
    }
   }
  }
  if(!under){
   if(t>=335&&t<960){const palm=poseAtTime(15,350,rad);silk(palm.tx,palm.ty,181,141,(t-335)/294,9,.82)}
   if(t>=1240&&t<=2530){
    for(let j=0;j<21;j++){
     const p=C((t-1240-27*j)/(735+prng(j)*300));
     mote(48+254*prng(j+21)+sin(p*5+j)*12,28+p*p*127,5.5+2*prng(j),j+5*p,sin(PI*p)*.88,j);
    }
   }
   for(let j=-1;j<=1;j++){
    const u=(t-1704-abs(j)*89)/(346-abs(j)*89);
    silk(148+j*52,36+j*j*6,TX+j*8,100,u,7,(!j?1.32:.76),true,j===0?trim:light);
   }
   if(firing>0){
    ring(TX,148,41*R(t,1593,1961),10*R(t,1593,1961),col(trim,firing),1.42);
    for(let j=0;j<16;j++){
     const u=mod(t/487+prng(j+6),1);
     star(86+51*prng(j+8)+32*(1-u),46+93*u,3.1,sin(PI*u)*firing,hot,.27)
    }
   }
   blastRing(TX,150,2050,1.11);
   }
  if(under)for(let d of [-1,1])silk(TX,TY,X+43*d,94,(t-2190)/480,d===-1?38:74,.72,false,d===-1?light:'#94ffc9')
  hit(TX,TY,2050,1.23);
  scatter(TX,TY,2050,1.25,21);
  heal(2670,3033,1.1);
  if(under&&t>=2550){
   const u=pulse(t,2510,2700,2930,3300);
   for(const d of [-1,1])branch(X,150,X+80*d,156,X+54*d,93,u,2.5,u,6,1.14*u)
  }
 }
 function flourish(){
  const v=pulse(t,304,893,1482,2152),b=R(t,771,1036);
  if(under&&v){
   glow(X,95,119,fire,.5*v);
   for(let n=0;n<18;n++){
    const th=n*TAU/18+.00107*t;
    spark(X+cos(th)*110,92+sin(th)*75,th,26+17*cos(n*21+t*.008),n%3?1.08:2.78,n%3?light:fire,.56*v)
   }
   for(let d of [-1,1]){
    branch(X,150,X+d*126,145,X+d*76,50,v,4,v,12,1.6*b);
    branch(X+37*d,151,X+103*d,145,X+110*d,80,v,2.9,v,8,1.2*b);
    branch(X+d*88,104,X+d*113,62,X+d*46,25,R(t,640,1034),2.2,v*v,7,b);
    for(let j=0;j<3;j++){
     const h=R(t,743+97*j,1005+83*j)*v;
     const ax=X+d*(76+14*j),ay=[53,93,125][j];
     rosette(ax,ay,.64*h,v,j);
     flower(ax,ay,h*10.2,v,t*.0007+j*.411)
    }
   }
  }
  if(!under){
   for(let j=0;j<26;j++){
    const u=C((t-463-j*36)/1320),d=j%2?1:-1;
    const px=x+d*(87+41*prng(j))*u,py=150-4*u*(1-u)*(74+prng(j+29)*65);
    if(j%4===1)flower(px,py,5.8,sin(PI*u),u*5);
    else mote(px,py,9,j+u*7,sin(PI*u),j)
   }
   for(let [dx,dy] of [[tx,ty],[fx,fy]]){
    if(s.k!==29&&s.k!==40)continue;
    glow(dx,dy,18,trim,.8*v);flower(dx,dy,7.4,v,.002*t);
    star(dx-5,dy-6,7,v,white,.11);
   }
   blastRing(X,151,1750,.92)
  }
 }
 function wilt(){
  scatter(X-5,94,124,.77,6,687);
  if(under){
   const down=R(t,380,1430),a=pulse(t,82,373,1028,1840);
   for(let d of [-1,1]){
    branch(X,151,X+106*d,124+13*down,X+d*74,68+88*down,1,2.4,a,7,.85*(1-down))
   }return
  }
  for(let j=0;j<12;j++){
   let u=C((t-497-j*71)/(710+26*j));if(u<=0)continue;
   const d=j%2?1:-1,px=X+d*(41+51*prng(j))*u+10*sin(u*7+j);
   const py=mix(59+prng(j+17)*22,154+j%3*3,u*u)-10*sin(PI*u);
   if(j%2)leaf(px,py,9+prng(j+4)*4,j+u*5,R(u,0,.16)*.92,u>.5,j);
   else mote(px,py,8,j+u*5,R(u,0,.16),j,u>.52)
  }
  const u=R(t,1163,2225);
  if(u>0){
   const ax=X-38+13*sin(6*u)-14*u,ay=91+62*u;
   glow(ax,ay,10,trim,.46*sin(u*PI));
   mote(ax,ay,10.4,.81+u*6,R(u,0,.08),2,u>.89)
  }
 }
 g.save();g.lineCap=g.lineJoin='round';
 sprig();hands();
 switch(i){
  case 0:break;
  case 1:
   wind(116,327,.75);vine(340,110,111,133,-10,5.8);
   if(!under){blastRing(118,149,340,.82);slash(117,104,340,1.72,.97)}
   hit(110,130,340,.94);scatter(111,123,340,.87);break;
  case 2:
   send(175,340,24,1.03);hit(TX,TY,340,.81);wreath(106,82,279,.88);scatter(TX,TY,340,1.1,14);break;
  case 3:
   vine(340,83,119,94,-7,2.6);hit(119,94,340,.56);
   if(!under)spark(123,94,PI-.2,19,1.7,hot,pulse(t,255,340,378,463));
   break;
  case 4:
   wind(134,340,.82);hit(118,134,340,.9);scatter(123,142,340,1.03);
   if(!under){blastRing(126,150,340,1.14);blastRing(121,153,425,.75)}
   break;
  case 5:
   wind(158,320,.66);split(340,true);vine(340,131,112,107,2,4.2);hit(112,107,340,.78);
   if(!under)slash(118,105,348,-.69,.99,true);break;
  case 6:
   send(229,340,-7,.7,'tap');hit(TX,TY,340,.52);
   if(!under)echo(TX,TY,340,366,.45);break;
  case 7:
   send(175,340,4,1,'wave');hit(TX,TY,340,.62);
   if(!under)for(let j=0;j<3;j++)echo(TX,TY,340+68*j,450,.9-j*.15);
   break;
  case 8:
   wind(159,339,.7);vine(340,88,108,100,-4,2.3);hit(108,100,340,.67);
   if(!under){slash(111,98,340,-.55,1.23,true);slash(112,98,401,-.42,.78)}
   scatter(TX,TY,340,1.01,14);break;
  case 9:
   wind(147,345,1.01,211);hit(111,91,340,.87);vine(340,87,111,91,-2,2.9);
   if(!under){
    for(let j=-2;j<=2;j++)spark(110,90+6*j,PI,71-abs(j)*13,j?.72:1.66,j%2?light:white,pulse(t,227,319,347,477));
    slash(108,94,340,.24,.84)
   }break;
  case 10:
   wind(167,340,.68);split(340,false);hit(114,99,340,.74);
   if(!under){slash(114,99,340,-.75,1.06);slash(114,99,416,.85,1,true)}
   scatter(114,99,340,.85,8);break;
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-14,14,-2][j];
    send(at-165,at,[16,-22,.4][j],.76,'dart',h);
    hit(TX,TY+h,at,.56+j*.057)
   }break;
  case 12:
   heal(320,500,.96);shield(670,1190,true);break;
  case 13:
   send(175,340,0,1,'beam');hit(TX,TY,340,.82);
   scatter(TX,TY,340,.73,7);mend();break;
  case 14:
   wind(106,340,1.08,182);hit(110,132,340,1);wreath(99,73,316,1.1);
   if(!under){
    blastRing(117,151,340,1.38);
    for(let j=-3;j<=3;j++){
     const rise=pulse(t,348+abs(j)*26,484+abs(j)*37,609,882);
     if(!rise)continue;
     const p=100+14*j;
     branch(p,150,p-4,137,p+j*3,119-21*prng(j),rise,3.6,rise,2,.4*rise)
    }
   }
   scatter(116,142,340,1.15,21);break;
  case 21:team();break;
  case 15:daybreak();break;
  case 16:shield(268,985);break;
  case 22:shield(-556,509);hit(X-68,97,0,.76);scatter(X-70,97,0,.62,7);break;
  case 17:hit(X-40,100,0,.83);scatter(X-7,93,0,1,13);break;
  case 18:heal(340,790);break;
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
