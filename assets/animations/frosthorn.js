// Frosthorn • Standard and Radiant battle animation
window.ScanbornRemakes.register('Frosthorn', function(images){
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
  {"name":"ready","src":"std2","rect":[579,5,292,333],"pivot":[153.99,191.3177570093458],"size":0.3292307692307692,"pitch":0.3485915492957746,"edge":[-52.285,-61.671,46.366,45],"mouth":[-43.407,-17.936],"tip":[-47.353,-37.136],"front":[-40.447,40.733],"tail":[7.892,-51.004],"core":[-13.022,4.721],"back":[37.093,45]},
  {"name":"inhale","src":"std2","rect":[279,5,295,333],"pivot":[155.57999999999993,195.04545454545456],"size":0.3384615384615385,"pitch":0.34494773519163763,"edge":[-52.287,-64.662,46.368,45],"mouth":[-43.408,-30.666],"tip":[-47.354,-43.826],"front":[-40.449,31.841],"tail":[7.892,-55.889],"core":[-13.022,-3.427],"back":[37.094,45]},
  {"name":"exhale","src":"std2","rect":[299,352,301,322],"pivot":[161.68000000000006,179.81553398058253],"size":0.32802547770700635,"pitch":0.3412969283276451,"edge":[-53.816,-57.672,45.843,45],"mouth":[-42.853,-7.363],"tip":[-46.84,-23.79],"front":[-38.867,40.893],"tail":[7.973,-48.431],"core":[-12.856,11.488],"back":[36.674,45]},
  {"name":"crouch","src":"std2","rect":[676,684,317,255],"pivot":[170.31999999999994,120.75581395348837],"size":0.3481781376518219,"pitch":0.3656957928802589,"edge":[-60.823,-40.652,51.812,45],"mouth":[-49.559,16.735],"tip":[-57.443,-2.965],"front":[-46.18,41.574],"tail":[-3.379,-32.087],"core":[-14.868,26.91],"back":[41.449,45]},
  {"name":"stride","src":"std2","rect":[344,684,327,283],"pivot":[169.36,142.01098901098908],"size":0.33090909090909093,"pitch":0.3949843260188088,"edge":[-65.315,-45.669,60.29,45],"mouth":[-51.498,-2.148],"tip":[-60.29,-18.468],"front":[-57.778,35.026],"tail":[5.024,-32.975],"core":[-15.449,14.825],"back":[48.232,45]},
  {"name":"gallop","src":"std2","rect":[339,980,353,224],"pivot":[182.88,94.38461538461536],"size":0.3611111111111111,"pitch":0.4115942028985507,"edge":[-73.626,-32.639,67.962,45],"mouth":[-60.883,8.51],"tip":[-67.962,-1.583],"front":[-69.378,33.354],"tail":[0,-23.322],"core":[-18.265,21.646],"back":[54.37,45]},
  {"name":"guard","src":"std2","rect":[5,980,329,239],"pivot":[176.79999999999995,110.25],"size":0.36363636363636365,"pitch":0.3613707165109034,"edge":[-62.445,-38.636,53.194,45],"mouth":[-49.725,19.073],"tip":[-57.819,6.527],"front":[-56.663,39.982],"tail":[-5.782,-30.273],"core":[-14.917,28.407],"back":[42.555,45]},
  {"name":"call","src":"std2","rect":[605,352,287,312],"pivot":[156.9000000000001,182.63636363636363],"size":0.3618421052631579,"pitch":0.36200716845878134,"edge":[-55.351,-64.638,45.287,45],"mouth":[-46.293,-36.132],"tip":[-51.325,-49.289],"front":[-45.287,40.614],"tail":[14.089,-53.674],"core":[-13.888,-6.925],"back":[36.23,45]},
  {"name":"recoil","src":"std2","rect":[5,352,289,327],"pivot":[146.79999999999998,190.302752293578],"size":0.34169278996865204,"pitch":0.3594306049822064,"edge":[-51.327,-63.658,49.314,45],"mouth":[-19.122,-28.888],"tip":[-24.154,-44.1],"front":[-46.295,0.45],"tail":[31.199,-34.321],"core":[-5.737,-2.288],"back":[39.451,45]},
  {"name":"dive","src":"std2","rect":[5,684,334,291],"pivot":[173,161.1470588235294],"size":0.36042402826855124,"pitch":0.37116564417177916,"edge":[-62.727,-56.64,57.902,45],"mouth":[-48.252,22.639],"tip":[-55.489,1.295],"front":[-57.902,39.918],"tail":[6.031,-30.213],"core":[-14.475,30.689],"back":[46.321,45]},
  {"name":"triumph","src":"std2","rect":[5,5,269,342],"pivot":[157.39999999999998,216.76],"size":0.37425149700598803,"pitch":0.36015325670498083,"edge":[-55.248,-79.626,38.392,45],"mouth":[-23.41,-58.439],"tip":[-27.156,-73.394],"front":[-51.502,-22.298],"tail":[27.156,-43.484],"core":[-7.023,-21.201],"back":[30.714,45]},
  {"name":"fallen","src":"std2","rect":[697,980,349,172],"pivot":[180.79999999999995,44],"size":0.36585365853658536,"pitch":0.41935483870967744,"edge":[-74.142,-14.634,68.439,45],"mouth":[-61.31,41.422],"tip":[-68.439,33.67],"front":[-21.387,41.422],"tail":[7.129,-8.074],"core":[-18.393,42.71],"back":[54.751,45]},
  {"name":"bite","src":"std3","rect":[963,361,361,280],"pivot":[190.56,143.38709677419354],"size":0.34191176470588236,"pitch":0.38243626062322944,"edge":[-71.347,-47.658,63.27,45],"mouth":[-59.232,4.23],"tip":[-65.963,-9.668],"front":[-63.27,41.294],"tail":[18.846,-36.539],"core":[-17.77,18.907],"back":[50.616,45]},
  {"name":"paw","src":"std3","rect":[896,5,291,338],"pivot":[150.64,195.5],"size":0.32727272727272727,"pitch":0.3498233215547703,"edge":[-51.298,-62.673,47.352,45],"mouth":[-37.487,-20.68],"tip":[-46.366,-33.601],"front":[-45.379,1.931],"tail":[16.771,-47.599],"core":[-11.246,2.965],"back":[37.882,45]},
  {"name":"ram","src":"std3","rect":[1031,696,369,244],"pivot":[194.79999999999995,109.48780487804879],"size":0.3474576271186441,"pitch":0.3767313019390582,"edge":[-71.88,-36.653,63.743,45],"mouth":[-56.962,27.853],"tip":[-65.099,8.256],"front":[-62.387,40.917],"tail":[6.781,-26.038],"core":[-17.089,34.026],"back":[50.994,45]},
  {"name":"jump","src":"std3","rect":[670,361,288,306],"pivot":[137.92000000000007,173.28571428571428],"size":0.3523489932885906,"pitch":0.3678571428571429,"edge":[-49.263,-59.648,53.369,45],"mouth":[-40.027,-25.114],"tip":[-44.132,-41.858],"front":[-32.842,6.28],"tail":[18.474,-44.997],"core":[-12.008,0.127],"back":[42.695,45]},
  {"name":"rear","src":"std3","rect":[337,5,266,351],"pivot":[153.06,221.52419354838707],"size":0.36151603498542273,"pitch":0.3643410852713178,"edge":[-54.309,-78.638,39.327,45],"mouth":[-24.345,-56.384],"tip":[-28.091,-67.511],"front":[-49.627,-16.819],"tail":[26.218,-55.147],"core":[-7.304,-19.885],"back":[31.462,45]},
  {"name":"kick","src":"std3","rect":[5,361,342,330],"pivot":[200.47000000000003,188.30188679245282],"size":0.32919254658385094,"pitch":0.3562874251497006,"edge":[-70,-60.671,48.644,45],"mouth":[-40.339,-24.743],"tip":[-59.322,-33.196],"front":[-65.254,-3.609],"tail":[5.932,-43.763],"core":[-12.102,0.365],"back":[38.915,45]},
  {"name":"gather","src":"std3","rect":[344,696,332,251],"pivot":[162.26999999999998,114.25301204819277],"size":0.34156378600823045,"pitch":0.3333333333333333,"edge":[-52.757,-37.658,54.91,45],"mouth":[-39.837,16.07],"tip":[-47.373,3.671],"front":[-32.3,35.081],"tail":[10.767,-27.739],"core":[-11.951,26.485],"back":[43.928,45]},
  {"name":"land","src":"std3","rect":[5,696,334,263],"pivot":[182.75,129.06741573033707],"size":0.34901960784313724,"pitch":0.37423312883435583,"edge":[-66.894,-43.651,54.732,45],"mouth":[-52.299,23.724],"tip":[-59.597,4.221],"front":[-55.948,41.454],"tail":[4.865,-32.126],"core":[-15.69,31.383],"back":[43.785,45]},
  {"name":"slam","src":"std3","rect":[5,5,327,351],"pivot":[197.98000000000002,205.68181818181824],"size":0.3206997084548105,"pitch":0.3510971786833856,"edge":[-68.106,-64.679,43.543,45],"mouth":[-35.728,-29.582],"tip":[-44.66,-43.84],"front":[-61.407,-14.227],"tail":[15.631,-42.743],"core":[-10.718,-2.732],"back":[34.834,45]},
  {"name":"proud","src":"std3","rect":[608,5,283,339],"pivot":[151.96000000000004,201.00892857142856],"size":0.338368580060423,"pitch":0.36,"edge":[-53.266,-66.662,45.374,45],"mouth":[-40.442,-42.096],"tip":[-43.402,-53.262],"front":[-42.415,40.534],"tail":[22.687,-46.563],"core":[-12.133,-10.741],"back":[36.3,45]},
  {"name":"cast","src":"std3","rect":[352,361,313,316],"pivot":[165.12,179],"size":0.3409090909090909,"pitch":0.3377049180327869,"edge":[-54.411,-59.659,48.251,45],"mouth":[-45.171,-25.122],"tip":[-50.305,-38.727],"front":[-42.092,40.814],"tail":[18.479,-42.914],"core":[-13.551,0.122],"back":[38.601,45]},
  {"name":"buckle","src":"std3","rect":[681,696,345,245],"pivot":[185.44000000000005,103.26923076923072],"size":0.3291139240506329,"pitch":0.37091988130563797,"edge":[-67.3,-32.671,57.329,45],"mouth":[-56.083,39.563],"tip":[-61.068,27.912],"front":[-38.635,41.116],"tail":[9.97,-21.797],"core":[-16.825,41.52],"back":[45.864,45]}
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
  {"name":"ready","src":"rad2","rect":[908,5,297,323],"pivot":[150.88,207.6028037383178],"size":0.40761904761904766,"pitch":0.41107266435986156,"edge":[-60.378,-82.992,58.011,45],"mouth":[-40.252,-36.915],"tip":[-44.988,-50.994],"front":[-46.172,39.88],"tail":[16.574,-75.313],"core":[-12.076,-7.426],"back":[46.408,45]},
  {"name":"inhale","src":"rad2","rect":[600,5,303,324],"pivot":[153.94000000000005,211.27272727272728],"size":0.4177215189873418,"pitch":0.40271186440677964,"edge":[-60.383,-86.582,58.015,45],"mouth":[-37.887,-52.371],"tip":[-43.807,-62.897],"front":[-47.359,21.315],"tail":[15.392,-77.372],"core":[-11.366,-17.317],"back":[46.412,45]},
  {"name":"exhale","src":"rad2","rect":[5,346,301,316],"pivot":[155.84000000000003,198.86407766990288],"size":0.40129870129870127,"pitch":0.40955631399317405,"edge":[-62.187,-78.199,57.403,45],"mouth":[-47.836,-16.599],"tip":[-55.012,-30.151],"front":[-50.228,37.608],"tail":[10.763,-68.343],"core":[-14.351,5.576],"back":[45.923,45]},
  {"name":"crouch","src":"rad2","rect":[5,667,342,252],"pivot":[177.16000000000008,140.6046511627907],"size":0.42295081967213116,"pitch":0.40598802395209577,"edge":[-70.301,-57.777,64.893,45],"mouth":[-56.781,13.139],"tip":[-64.893,-6.389],"front":[-55.43,38.833],"tail":[4.056,-46.472],"core":[-17.034,24.609],"back":[51.915,45]},
  {"name":"stride","src":"rad2","rect":[973,346,335,299],"pivot":[173.51999999999998,174.08241758241752],"size":0.3752577319587629,"pitch":0.4623853211009174,"edge":[-78.384,-63.825,72.354,45],"mouth":[-60.295,-17.03],"tip":[-66.325,-23.56],"front":[-69.339,30.853],"tail":[9.044,-52.942],"core":[-18.089,5.301],"back":[57.883,45]},
  {"name":"gallop","src":"rad2","rect":[715,667,346,227],"pivot":[182.61,116.71153846153845],"size":0.42739726027397257,"pitch":0.5041420118343195,"edge":[-90.045,-48.173,79.851,45],"mouth":[-74.754,6.799],"tip":[-79.851,-3.45],"front":[-83.249,27.297],"tail":[5.097,-35.128],"core":[-22.426,20.552],"back":[63.881,45]},
  {"name":"guard","src":"rad2","rect":[352,667,358,249],"pivot":[188.97000000000003,136.41071428571433],"size":0.4182572614107884,"pitch":0.3977142857142857,"edge":[-73.565,-55.382,65.237,45],"mouth":[-56.909,17.897],"tip":[-65.237,0.832],"front":[-61.073,39.981],"tail":[-9.716,-48.355],"core":[-17.073,27.654],"back":[52.19,45]},
  {"name":"call","src":"rad2","rect":[311,346,306,312],"pivot":[161.41000000000008,203.36363636363637],"size":0.4342105263157895,"pitch":0.4067114093959731,"edge":[-64.02,-86.566,56.773,45],"mouth":[-43.486,-57.621],"tip":[-37.446,-70.778],"front":[-49.525,39.737],"tail":[15.703,-62.884],"core":[-13.046,-20.678],"back":[45.418,45]},
  {"name":"recoil","src":"rad2","rect":[306,5,289,332],"pivot":[144,215.5321100917431],"size":0.4037037037037037,"pitch":0.4313167259786476,"edge":[-60.384,-85.396,60.384,45],"mouth":[-26.569,-42.366],"tip":[-35.023,-56.709],"front":[-56.761,-16.286],"tail":[41.061,-67.141],"core":[-7.971,-10.914],"back":[48.307,45]},
  {"name":"dive","src":"rad2","rect":[622,346,346,300],"pivot":[175.87,187.6470588235294],"size":0.41917808219178077,"pitch":0.429585798816568,"edge":[-73.833,-76.981,70.938,45],"mouth":[-56.46,20.604],"tip":[-66.594,3.527],"front":[-69.49,35.242],"tail":[0,-40.387],"core":[-16.938,29.386],"back":[56.75,45]},
  {"name":"triumph","src":"rad2","rect":[5,5,296,336],"pivot":[158.98000000000002,232.60000000000002],"size":0.4573170731707317,"pitch":0.39166666666666666,"edge":[-60.701,-104.543,51.708,45],"mouth":[-22.482,-82.111],"tip":[-13.489,-94.075],"front":[-57.328,-38.744],"tail":[25.854,-65.662],"core":[-6.745,-36.351],"back":[41.366,45]},
  {"name":"fallen","src":"rad2","rect":[1066,667,365,179],"pivot":[189.1199999999999,67.125],"size":0.42105263157894735,"pitch":0.480672268907563,"edge":[-88.982,-26.579,82.137,45],"mouth":[-78.715,39.989],"tip":[-82.137,30.684],"front":[-35.935,39.989],"tail":[-1.711,-15.126],"core":[-23.614,41.793],"back":[65.71,45]},
  {"name":"bite","src":"rad3","rect":[5,700,348,320],"pivot":[187.06,189.19354838709677],"size":0.3576923076923077,"pitch":0.4764705882352941,"edge":[-87.223,-66.242,74.301,45],"mouth":[-59.764,-7.284],"tip":[-67.84,-20.633],"front":[-79.147,37.213],"tail":[11.307,-55.118],"core":[-17.929,11.538],"back":[59.441,45]},
  {"name":"paw","src":"rad3","rect":[5,360,313,335],"pivot":[159.03999999999996,216.45833333333331],"size":0.39633027522935776,"pitch":0.3895081967213115,"edge":[-60.389,-84.204,58.021,45],"mouth":[-36.707,-24.77],"tip":[-48.548,-45.443],"front":[-53.285,-0.221],"tail":[16.577,-73.867],"core":[-11.012,0.347],"back":[46.417,45]},
  {"name":"ram","src":"rad3","rect":[5,1025,373,254],"pivot":[193.27999999999997,136.5],"size":0.39999999999999997,"pitch":0.4471232876712328,"edge":[-84.631,-53,78.121,45],"mouth":[-56.964,23.44],"tip":[-74.866,11.68],"front":[-68.356,40.1],"tail":[4.883,-36.34],"core":[-17.089,31.202],"back":[62.497,45]},
  {"name":"jump","src":"rad3","rect":[358,700,294,294],"pivot":[146.5,186.85714285714286],"size":0.4405594405594406,"pitch":0.43216783216783217,"edge":[-61.584,-80.559,61.584,45],"mouth":[-52.962,-47.914],"tip":[-44.34,-65.492],"front":[-44.34,7.332],"tail":[18.475,-61.726],"core":[-15.889,-14.465],"back":[49.267,45]},
  {"name":"rear","src":"rad3","rect":[5,5,265,350],"pivot":[147.36,241.57258064516122],"size":0.4350877192982456,"pitch":0.43891050583657587,"edge":[-62.922,-103.365,49.439,45],"mouth":[-31.461,-78.143],"tip":[-24.719,-90.012],"front":[-56.181,-26.215],"tail":[22.472,-75.176],"core":[-9.438,-33.811],"back":[39.551,45]},
  {"name":"kick","src":"rad3","rect":[608,5,351,337],"pivot":[202.36,215.60849056603774],"size":0.38662613981762917,"pitch":0.41632653061224484,"edge":[-82.583,-81.813,59.801,45],"mouth":[-39.867,-38.697],"tip":[-48.41,-48.842],"front":[-78.311,-6.993],"tail":[12.815,-64.06],"core":[-11.96,-8.566],"back":[47.841,45]},
  {"name":"gather","src":"rad3","rect":[383,1025,339,247],"pivot":[172.29999999999995,134.01807228915663],"size":0.4167364016736401,"pitch":0.3915407854984894,"edge":[-65.896,-54.183,63.312,45],"mouth":[-50.391,10.286],"tip":[-60.728,-8.559],"front":[-41.347,36.074],"tail":[11.629,-44.265],"core":[-15.117,22.783],"back":[50.65,45]},
  {"name":"land","src":"rad3","rect":[657,700,335,280],"pivot":[180.03999999999996,160.39325842696633],"size":0.3926470588235294,"pitch":0.44770642201834865,"edge":[-78.814,-61.407,67.138,45],"mouth":[-54.002,21.59],"tip":[-67.138,7.757],"front":[-70.057,40.744],"tail":[10.217,-43.318],"core":[-16.201,30.018],"back":[53.71,45]},
  {"name":"slam","src":"rad3","rect":[275,5,328,344],"pivot":[195.4,224.4545454545455],"size":0.39285714285714285,"pitch":0.42000000000000004,"edge":[-80.388,-86.607,53.592,45],"mouth":[-40.194,-49.757],"tip":[-46.893,-64.234],"front":[-73.689,-28.7],"tail":[9.379,-61.602],"core":[-12.058,-15.645],"back":[42.874,45]},
  {"name":"proud","src":"rad3","rect":[323,360,309,331],"pivot":[166,217.85267857142856],"size":0.41609907120743034,"pitch":0.3946843853820598,"edge":[-63.939,-88.984,54.466,45],"mouth":[-49.73,-58.168],"tip":[-44.994,-72.906],"front":[-50.914,39.641],"tail":[13.025,-70.226],"core":[-14.919,-21.027],"back":[43.573,45]},
  {"name":"cast","src":"rad3","rect":[637,360,318,325],"pivot":[167.76999999999998,206.78571428571433],"size":0.39747634069400634,"pitch":0.3987096774193548,"edge":[-65.297,-80.603,57.905,45],"mouth":[-59.137,-45.434],"tip":[-46.816,-65.53],"front":[-51.745,39.976],"tail":[14.784,-59.25],"core":[-17.741,-12.878],"back":[46.324,45]},
  {"name":"buckle","src":"rad3","rect":[727,1025,345,242],"pivot":[185.44000000000005,124.5],"size":0.39999999999999997,"pitch":0.44510385756676557,"edge":[-80.76,-48.2,68.795,45],"mouth":[-47.858,33.816],"tip":[-70.291,18.904],"front":[-62.813,41.272],"tail":[5.982,-30.492],"core":[-14.357,37.842],"back":[55.036,45]}
 ]
};
// Each pose is drawn independently. No mesh, body warp or live deformation.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=247,Y=106,TX=110,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Frost Nip","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Snow Puff","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Frost Armour","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Rime Break","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Frozen Fang","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Hoarfrost Stampede","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Horn Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];
const takes={};
// Each path key specifies elapsed ms, x offset, y lift, optional airborne
// parabola. The last column allows a continuous running stride.
function move(id,poses,...path){takes[id]={poses,path:[[0,0,0],...path]}}
move(1,[19,52,22,148,23,212,24,286,31,440,22,535,37,607,23,733,20,891,19],
 [123,7,0],[236,-21,5],[330,-68,0,4],[418,-68,0],[544,-43,3],[731,0,0,3]);
move(2,[19,39,20,154,41,427,21,575,20,774,19],[122,4,0],[179,-5,0],[402,-5,0],[690,0,0]);
move(3,[19,58,22,129,32,216,23,300,36,399,32,499,22,645,19],
 [128,3,0],[248,-34,0],[333,-67,0],[396,-67,0],[501,-52,0],[661,0,0,5]);
move(4,[19,38,22,122,34,229,28,340,38,478,22,586,23,704,32,849,19],
 [114,4,0],[340,-70,0,32],[498,-70,0],[633,-45,0],[843,0,0,7]);
move(5,[19,44,32,130,22,210,23,289,33,461,25,548,37,639,23,824,19],
 [116,9,0],[232,-18,0],[338,-66,0,5],[450,-69,0],[566,-50,3],[798,0,0]);
move(6,[19,50,20,127,22,186,32,360,22,475,21,666,19],[126,5,0],[235,-9,0],[389,-9,0],[641,0,0]);
move(7,[19,46,20,149,26,448,21,652,19],[110,4,0],[192,-5,0],[450,-5,0],[643,0,0]);
// First successful Frost Armour strike. The defence plates lock on return.
move(8,[19,48,32,137,22,206,24,298,33,410,22,494,37,565,23,666,25,1022,40,1176,20,1350,19],
 [134,5,0],[226,-17,5],[338,-68,0,3],[429,-68,0],[555,-38,4],[668,0,0]);
move(9,[19,42,22,112,37,176,23,240,24,390,38,481,37,555,23,747,20,893,19],
 [104,11,0],[202,-3,0],[331,-71,6,5],[401,-80,0],[491,-65,0],[579,-38,0,5],[755,0,0]);
move(10,[19,41,32,132,22,185,37,241,24,304,33,430,39,509,22,632,23,771,32,935,19],
 [116,9,0],[219,-8,6],[337,-70,0],[414,-71,0],[500,-60,0],[719,-28,0,7],[935,0,0]);
move(11,[19,52,20,155,41,222,20,266,41,350,20,389,41,559,21,697,20,820,19],
 [110,1,0],[180,-9,0],[239,2,0],[285,-8,0],[347,1,0],[397,-10,0],[755,0,0]);
move(12,[19,36,20,124,22,183,41,267,31,433,22,560,26,799,40,1011,21,1221,19],
 [121,3,0],[210,-12,0],[335,-33,0],[437,-33,0],[573,-14,0],[786,0,0]);
move(13,[19,39,20,102,32,160,26,408,41,571,21,793,19],
 [91,4,0],[160,-7,0],[369,4,0],[690,0,0]);
// Titan Crash uses a rear and a double-hoof dive, with an extended recoil.
move(14,[19,32,22,91,35,181,34,254,39,302,28,340,38,583,25,683,37,773,23,918,20,1068,19],
 [165,5,0],[245,-43,36,11],[340,-74,0,8],[594,-74,0],[708,-55,6],[873,0,0,4]);
move(21,[19,48,22,131,32,203,41,448,26,568,21,751,19],
 [142,3,0],[225,-11,0],[450,-11,0],[706,0,0]);
// Hoarfrost Stampede. Paw, draw breath, three bounding strides, impact,
// skidding stop and guarded recovery. The hoof pulses lead into each stride.
move(15,[19,91,20,178,32,346,22,467,32,588,25,780,22,999,32,1113,22,1220,23,1301,24,1407,37,1480,23,1541,24,1615,37,1663,23,1728,24,1786,37,1820,23,1883,24,1984,33,2170,38,2328,22,2450,37,2545,23,2651,32,2755,25,3286,22,3395,40,3694,19],
 [161,4,0],[307,4,0],[417,10,0],[564,10,0],[656,18,0],[1070,27,0],[1220,27,0],[1290,21,0,0,1],[1490,13,0,9,1],[1670,3,0,7,1],[1820,-9,0,6,1],[1924,-29,6,2,1],[2050,-74,0,1,1],[2170,-79,0],[2340,-79,0],[2450,-64,4],[2610,-16,0,9],[2750,0,0]);
move(16,[19,66,32,132,22,231,25,1000,22,1133,20,1344,19],[116,2,0],[221,-5,0],[980,-5,0],[1194,0,0]);
move(22,[25,431,22,566,20,743,19],[88,7,0],[297,2,0],[537,0,0]);
move(17,[27,213,42,392,22,530,32,694,21,850,19],[183,17,2,4],[296,14,0],[556,6,0],[852,0,0]);
move(18,[19,83,21,157,22,299,20,509,40,966,20,1211,19]);
move(19,[19,103,20,218,22,361,32,501,35,650,29,1530,35,1697,40,2184,20,2430,40],
 [316,0,0],[523,0,0,5],[1528,0,0],[1777,0,0]);
move(20,[27,183,32,345,22,515,42,1010,30],[168,12,0,3],[328,7,0],[548,2,0],[860,1,0],[1010,-4,0],[1268,-5,0]);
function sample(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std;
 let k=19,x=X,y=Y;
 if(!i){
  const time=mod(t,2300);
  k=poseAt([19,507,20,1152,19,1492,21,1724,19],time);
 }else if(t<0){if(i===22)k=25}
 else{
  const {poses,path}=takes[i];k=poseAt(poses,t);
  for(let j=1;j<path.length;j++){
   const [b,dx,dy,lift=0,linear=0]=path[j],[a,ox,oy]=path[j-1];
   if(t>=b){x=X+dx;y=Y-dy;continue}
   const f=(t-a)/(b-a),v=linear?f:step(f);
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
 ['#ffffff','#e6fcff','#78edff','#287bff','#0e49b6','#112c65'],
 ['#ffffff','#edfff9','#ff96e4','#e32e9c','#7049c7','#261456']
];
function effects(g,s,under,scenery=false){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#60ffe8':'#56d9ff',mist=rad?'#7de8fb':'#e0faff';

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
 const z=rad?1.2:1,azure=rad?'#61ffe1':'#92f6ff',sky=rad?'#39c9de':'#45c3ff',deep=rad?'#265aa1':'#084ba8',rim=rad?'#ffe8fd':'#f3fdff';
 // The near and far faces of the prism meet along a bright edge. The
 // highlights run along the same side of each face across both palettes.
 function prism(x,y,w,h,tilt=0,a=1,phase=0,flip=false){
  if(h<=.06||a<=0)return;
  local(x,y,a,()=>{
   g.scale(w,h);
   const d=flip?sky:fire,l=flip?azure:light;
   path('M-1 -.04L-.8 -.62L-.17 -1L.69 -.7L.96 -.2L.66 0L-.47 .025Z',deep);
   path('M-.8 -.62L-.17 -1L.69 -.7L.06 -.44Z',l);
   path('M-1 -.04L-.8 -.62L.06 -.44L-.47 .025Z',d);
   path('M-.17 -1L.05 -.44L-.8 -.62Z',rim);
   path('M.05 -.44L.69 -.7L.96 -.2L.66 0Z',d);
   path('M.05 -.44L.66 0L-.47 .025Z',l);
   path('M-.81 -.62L-.16 -1L-.61 -.52L-.96 -.06Z',l);
   path('M.63 -.72L.05 -.44L.26 -.9Z',col(white,.51));
   path('M-.16 -1L.13 -.46L.6 -.7L.07 -.408L-.46 .022L-.021 -.446Z',white);
   path('M-.82 -.626L-.17 -1L.69 -.70L-.13 -.929L-.71 -.59L-.98 -.04Z',white);
   path('M-.9 -.23L.22 -.54L.7 -.48L-.602 -.12Z',col(white,.21));
  },1,tilt);
  const fl=.5+.5*sin(t*.009+phase*3.5);
  if(h>14)star(x+h*sin(tilt)-.16*w,y-h*cos(tilt),1+4*fl,fl*a,rim,.19);
 }
 function flake(x,y,r,alpha,rot=0,c=hot){
  local(x,y,alpha,()=>{
   for(let j=0;j<6;j++){
    g.rotate(TAU/6);path('M-.032 0L-.049 -.54L-.24 -.72L-.21 -.78L-.045 -.66L0 -1L.045 -.66L.21 -.78L.24 -.72L.049 -.54L.032 0Z',c)
   }
   path('M0 -.42L.36 -.21L.36 .21L0 .42L-.36 .21L-.36 -.21Z',null,c,.068)
  },r,rot)
 }
 // A ballistic spray of refrozen splinters, heavier pieces fall first.
 function spray(xx,yy,at,n=10,power=1,dir=0,dur=458,frontOnly=false){
  const u=(t-at)/dur;if(u<0||u>1)return;
  for(let k=0;k<n;k++){
   if(frontOnly?under:under===!!(k%2))continue;
   const r=prng(k+51),v=prng(k+74),f=C(u*(.81+.71*r));if(f===1)continue;
   const dist=power*(28+67*v)*(1.5*f-.5*f*f);
   const xx1=xx+dist*(dir||((k%4)<2?-1:1))*(.3+prng(k+71)*.82);
   const yy1=yy-power*(12+45*prng(k+24))*4*f*(1-f)+f*3;
   const b=(1-R(f,.57,1))*(1-C((xx1-341)/19));
   if(k%4===1)star(xx1,yy1,(1+3*r)*power,b,azure,f*2+k);
   else if(k%5===3)flake(xx1,yy1,(3+2*r)*power,b,f*2+k,hot);
   else prism(xx1,yy1,(1+2.4*r)*power,(4+6*r)*power,f*(k%2?5:-7)+k*4,b,k,k%3!==0)
  }
 }
 function vapour(xx,yy,at,life=470,dir=-1,r=1,lift=1){
  const u=((i===0?mod(t,2300):t)-at)/life;if(u>1||u<0)return;
  for(let j=0;j<11;j++){
   const k=prng(j+11),v=C(u*1.34-prng(j+10)*.34),f=1-(1-v)**1.5;
   const ax=xx+dir*r*(9+f*(13+38*k)),ay=yy-r*f*(8+prng(j+5)*18)*lift+8*(prng(j+62)-.5)*v;
   const h=sin(PI*v);
   if(j%3)glow(ax,ay,r*(3+16*v),j%2?hot:azure,.29*h);
   else star(ax,ay,(1.3+1.7*prng(j+36))*r,h*.8,hot,k+v*1.2)
  }
 }
 function coldBreath(){
  const time=mod(t,2300);
  if(time<440||time>=1480||under)return;
  const a=sample(0,750,rad);
  vapour(a.mx,a.my+1,509,783,-1,.95*z,.44);
  vapour(a.mx,a.my+1,682,716,-1,.67*z,.63);
  const f=R(time,518,1234);
  const v=pulse(time,507,659,1000,1160);
  line(a.mx,a.my,a.mx-7*z,a.my+1,1.5,col(hot,.52*v));
  flake(a.mx-(9+29*f)*z,a.my-(3+6*f*f)*z,3.2*z,v*.81,.4+f,azure);
  star(a.tx,a.ty,5*z,sin(PI*f),hot,.2+f*.41)
 }
 function warmth(){
  const v=pulse(t,142,356,772,1134);
  if(!v)return;
  if(under){
   glow(x,102,74,'#49ffca',v*.57);
   for(let j=0;j<3;j++){
    let a=C((t-163-99*j)/558);
    ring(x,151-a*82,47*z,9,col('#adffdb',sin(PI*a)),1.4)
   }
  }else{
   for(let j=0;j<11;j++){
    const a=C((t-171-52*j)/480),b=(j%2?-1:1)*(33+16*prng(j+5))*z;
    if(a>0&&a<1)cross(x+b+5*sin(j+a*4),145-62*a*z,(3+prng(j+81)*3)*z,sin(PI*a));
   }
   star(s.cx,s.cy,9*pulse(t,262,345,440,788),v,'#eeffbd',t*.003)
  }
 }
 function shell(begin,end){
  const v=pulse(t,begin-145,begin,end,end+238);
  if(!v)return;
  const a=x-(i===15?59:64)*z,b=150;
  if(under){
   glow(a-3,109,60,sky,.51*v);
   if(i===16)spray(a,148,161,11,.47);
   if(i===15)spray(a,148,2751,14,.6)
  }else{
   local(a,b,v,()=>{
    const shield='M-7 2L-26 -21L-32 -59L-23 -91L1 -103L21 -86L23 -40L14 -17Z';
    const col1=g.createLinearGradient(-31,-65,16,-50);
    col1.addColorStop(0,col(azure,.87));col1.addColorStop(.34,col(sky,.51));col1.addColorStop(1,col(light,.1));
    path(shield,col1,hot,1.4);
    path('M-31 -59L-23 -90L-2 -100L-16 -78L-5 -50L-24 -33Z',col(light,.58));
    path('M-25 -23L-5 -51L22 -39L-6 0Z',col(edge,.39));
    path('M-24 -91L-6 -51L-25 -21M-7 2L-5 -51L0 -102M20 -85L-5 -51L23 -41M-32 -59L-5 -51',null,col(hot,.87),.8);
    path('M-30 -53L-22 -88L-12 -92L-19 -85L-30 -52Z',white);
    path('M-27 -36L-28 -49L18 -79L16 -72Z',col(white,.27));
    glow(-6,-51,28,fire,.64);
    flake(-6,-52,18,.93,.27,white);
    for(let j=-1;j<=1;j++)prism(-11+j*13,-1,8,(j?22:34)*v,-.15+j*.36,.86,j,j!==0);
    star(-29,-53+31*sin(t*.006),6,.9,rim,.15)
   },z*(.74+.26*v));
   if(i===22){
    const q=pulse(t,-3,14,58,293);
    local(a-6,99,q,()=>{path('M-22 -9L-10 -3L-13 3L-4 12L-1 22M-13 3L-21 15M-10 -3L-8 -13L-1 -22',null,white,1.7)},z)
   }
  }
 }
 function armour(){
  const v=pulse(t,530,745,970,1225);if(!v)return;
  if(under){
   glow(x,96,83,azure,.46*v);blastRing(x,151,603,.82);
   for(let j=0;j<7;j++){
    const f=R(t,520+22*j,725+31*j);
    spark(x+(j-3)*15*z,144-f*73,-1.6,15,1.6,j%2?light:azure,sin(PI*f))
   }
  }else{
   const d=s.p.edge,cy=y+d[1],ch=d[3]-d[1],cw=d[2]-d[0];
   const xx=q=>x+d[0]+q*cw,yy=q=>cy+q*ch;
   for(let j=0;j<4;j++){
    const a=R(t,535+39*j,625+39*j);
    const h=[.7,.605,.50,.39][j];
    local(xx(h),yy([.37,.36,.41,.53][j])-18*(1-a),a*v,()=>{
     path('M-11 -11L-1 -16L10 -10L8 6L1 14L-10 8Z',deep,hot,1.2);
     path('M-11 -11L-1 -16L10 -10L-2 -4Z',white);
     path('M-10 -10L-2 -5L1 12L-9 6Z',sky);
     path('M-1 -5L10 -10L7 4L1 12Z',light);
     path('M-2 -5L10 -10L3 0L1 12Z',azure);
     path('M-11 -11L-2 -5L1 13L-4 -4Z',hot);
     star(-5,-11,4.4,.88,white,.4)
    },z*.94,-.33+.17*j);
   }
   local(x-70*z,74-11*v,v,()=>{
    glow(0,0,20,azure,.6);
    path('M0 -14L11 -9L10 2Q8 8 0 14Q-8 8 -10 2L-11 -9Z',deep,white,1.4);
    path('M0 -9L7 0H3V7H-3V0H-7Z',azure)
   },z)
  }
 }
 function send(from,to,mode,off=0,lift=0){
  if(under||t<from-55||t>=to+36)return;
  const q=sample(i,from,rad),u=C((t-from)/(to-from)),v=pulse(t,from-55,from,to-3,to+36);
  const [x0,y0]=mode==='tap'?[q.fx,q.fy]:mode==='horn'?[q.tx,q.ty]:[q.mx,q.my];
  const pos=f=>[mix(x0,TX,f),mix(y0,TY+off,f)-4*f*(1-f)*lift];
  const [cx,cy]=pos(u);
  for(let j=0;j<11;j++){
   const f=C(u-.028*j),a=pos(f),b=pos(C(f-.031));
   line(...a,...b,(mode==='puff'?8:3)*(1-j/11),col(j%3?azure:light,v*(1-j/11)*.7))
  }
  const angle=Math.atan2(y0-TY-off+4*(1-2*u)*lift,x0-TX);
  local(cx,cy,v,()=>{
   glow(0,0,mode==='tap'?10:21,sky,.79);
   if(mode==='dart'){
    path('M-16 0L1 -5L15 0L2 5Z',fire,hot,.8);
    path('M-17 0L0 -5L7 0L1 1Z',azure);
    path('M-17 0L2 -2L11 0L2 1Z',white)
   }else if(mode==='puff'){
    for(let j=0;j<15;j++){
     const rx=8+prng(j+33)*12,ry=6+prng(j+48)*13;
     const ax=cos(j*2.4)*rx*u,ay=sin(j*2.4)*ry*u;
     if(j%3===1)flake(ax,ay,4.5+2*u,.92,j+u,hot);
     else glow(ax,ay,8+3*u,j%3?white:azure,.73);
    }
    flake(0,0,10,.92,u*1.5,hot)
   }else if(mode==='wave'||mode==='horn'){
    for(let j=0;j<3;j++){
     const b=(1-j*.19)*(8+u*21);
     ring(13*j,0,b*.35,b,j===1?light:azure,2.2-j*.37,PI*.39,1.6*PI);
     ring(13*j-1,0,b*.35,b,hot,.84)
    }
    if(mode==='horn')for(let q=0;q<3;q++)line(-14,-7+q*7,22,-7+q*7,1.2,q%2?hot:light)
   }else{
    star(0,0,mode==='tap'?7:14,1,hot,t*.003);
    flake(0,0,mode==='tap'?5:10,1,t*.003,white);
    ball(0,0,3,white)
   }
  },.6+.4*v,angle)
 }
 function fang(big){
  const a=big?142:226;
  const f=pulse(t,a,a+75,365,510),cl=R(t,big?225:277,340);
  if(f&&!under){
   local(99,101,f,()=>{
    glow(0,0,53,sky,.52);
    for(let sign of [-1,1]){
     g.save();g.scale(1,sign);
     g.translate(0,13+20*(1-cl));g.rotate(-.07*(1-cl));
     path('M-44 -8Q-40 22 -16 26L-1 31L20 25Q43 15 46 -9L40 2L26 5L19 11L-16 10L-29 5L-38 2Z',col(edge,.87),light,1.5);
     path('M-43 -6L-34 10L-16 18L-1 20L16 16L36 7L45 -8L34 14L10 22L-5 28L-32 16Z',azure);
     for(let j=-3;j<=3;j++){
      const px=j*11+(sign===-1?2:-2),h=abs(j)===2?26:abs(j)===3?12:12+abs(j)*2;
      local(px,13-j*j*.98,1,()=>{
       path('M-5.4 1L-5.3 -4L0 -'+h+'L5.2 -4L5.4 1L0 4Z',light,hot,.86);
       path('M-5 0L0 -'+h+'L.5 3Z',hot);
       path('M0 -'+h+'L5 -4L1 2Z',sky)
      },1,-j*.098)
     }
     path('M-45 -8Q-31 27 0 22Q32 22 45 -8',null,white,1.2);
     g.restore()
    }
   },(big?1.07:.64)*(.67+.33*f),-.13)
  }
  hit(104,102,340,big?.89:.62);spray(102,114,342,big?14:6,big?.88:.51);
  if(big){
   const p=pulse(t,351,585,850,1268);
   if(p>0){
    if(under)for(let j=-2;j<=2;j++){
     const u=R(t,360+j*18,548+j*21);
     prism(95+j*15,150,13,u*(110-abs(j)*18),j*.15,.83*p,j,j%2===0)
    }
    else{
     local(96,150,p,()=>{
      g.scale(1,.32+.68*p);
      const ice=g.createLinearGradient(30,-100,-30,0);
      ice.addColorStop(0,col(light,.86));ice.addColorStop(.44,col(azure,.36));ice.addColorStop(1,col(fire,.67));
      path('M-40 0L-52 -42L-41 -83L-11 -108L26 -101L51 -68L47 -23L32 0Z',ice,rim,1.3);
      path('M-41 -83L-12 -108L25 -100L-5 -83L-28 -50Z',col(hot,.59));
      path('M-51 -42L-27 -50L-10 -15L-40 -1Z',col(light,.64));
      path('M50 -68L35 -48L32 0L47 -23Z',col(fire,.68));
      path('M-41 -83L-5 -83L26 -101M-10 -108L-5 -83L-28 -50L-52 -42M-28 -50L-10 -15L32 0L35 -48L50 -68L-5 -83M-40 0L-10 -15L-8 0',null,col(white,.86),1);
      path('M-33 -65L-8 -81L35 -68L-25 -33ZM-16 -30L38 -63L34 -54L-10 -26Z',col(white,.28));
      glow(0,-55,22,deep,.59);flake(0,-55,18,1,.12,white);
      star(-40,-77,8,.96,white,.3);star(39,-39,6,.9,hot,.4)
     });
     for(let k=-2;k<3;k++)prism(96+k*18,150,9,(22+8*cos(k*3))*p,k*.18,p,k,k%2)
    }
   }
   spray(93,133,929,14,.85)
  }
 }
 function slam(large){
  const power=large?1.12:.78;
  wind(large?174:110,320,power*.8,121);spray(245,150,large?179:110,7,.54,1);
  if(large&&under)for(let j=-2;j<=2;j++){
   const k=pulse(t,193,258,340,490);
   spark(133+j*13,118-16*abs(j),1.67+.12*j,54*k,2.6-abs(j)*.62,j%2?light:azure,.9*k);
  }
  hit(119,129,340,power);spray(124,150,340,large?24:14,power);blastRing(132,149,340,power);
  if(!under||!large)return;
  for(let j=0;j<7;j++){
   const u=pulse(t,330+21*j,428+24*j,567+24*j,810+28*j);
   prism(138-j*14,148,11,([32,49,62,81,74,53,36][j])*u,-.14-.041*j,u,j,j%3===1)
  }
 }
 function disrupt(){
  send(224,340,'horn',-6,7);
  hit(104,98,340,.63);
  if(under)return;
  star(tx,ty,11,pulse(t,130,221,239,309),hot,.4);
  const u=R(t,339,712),a=pulse(t,298,341,508,795);
  if(!a)return;
  local(96,99,a,()=>{
   for(let j=0;j<9;j++){
    const angle=PI*2*j/9+u*.49;
    const c=j%2?azure:light;
    ring(0,0,31+14*u,31+14*u,c,2.4,angle,angle+.47);
    spark((36+10*u)*cos(angle),(36+10*u)*sin(angle),angle,11,.84,c,1)
   }
   glow(0,0,35,deep,.78);
   for(let j=-9;j<=9;j++){
    const h=2+15*prng(j+Math.floor(t/50))*(1-abs(j/15));
    line(j*3,-h,j*3,h,1.55,j%2?light:azure)
   }
   path('M-23 22L-3 -2L2 3L23 -21',null,dark,5);
   path('M-23 22L-3 -2L2 3L23 -21',null,white,2.2)
  })
 }
 function nip(){
  const a=sample(1,340,rad),ax=a.mx-10,ay=a.my;
  const f=pulse(t,225,300,375,518),v=1-R(t,254,338);
  if(!under&&f){
   local(ax,ay,f,()=>{
    for(let j of [-1,1]){
     g.save();g.scale(1,j);g.rotate(.46*v);
     path('M-33 -7Q-16 17 13 4L-1 10L8 14Q-19 18 -33 -7Z',light,hot,.9);
     path('M-33 -7Q-19 12 13 4Q-16 20 -33 -7Z',azure);
     path('M-34 -9Q-25 8 -8 6L-25 5Z',white);g.restore()
    }
    star(-16,1,8,.82,hot,t*.007)
   },.9,-.23);
   vapour(ax,ay,301,359,-1,.79,.4)
  }
  hit(ax-7,ay,340,.64);spray(ax-4,ay+14,340,7,.57)
 }
 function crown(){
  const v=pulse(t,459,774,1468,2043);
  if(!v)return;
  if(under){
   glow(x,94,96,fire,v*.37);
   for(let m=0;m<6;m++){
    const sign=m%2?-1:1,d=m>>1;
    const a=pulse(t,514+68*d,820+d*72,1340+d*77,1796+83*d);
    prism(x+sign*(21+17*d)*z,151,(10+2*d)*z,a*z*(88-15*d),sign*(.07+.18*d),a,m,m%2);
   }
   blastRing(x,150,613,1.26);
   for(let m=0;m<23;m++){
    const w=mod((t-555)/739+prng(m+45),1),d=.5+.5*prng(m+21);
    const xx=x+(m%2?-1:1)*(49+46*d)*z,yy=151-w*(132*d);
    if(m%4===0)flake(xx,yy,4*d+3,v*sin(PI*w),w*2+prng(m));
    else star(xx,yy,3+3*d,v*sin(PI*w),m%3?light:azure,m+w)
   }
  }else{
   for(let [dx,dy] of [[tx,ty],[tx+22*z,ty+12*z]]){
    star(dx,dy,10*v,pulse(t,656,807,950,1285),white,t*.003)
   }
   for(let j=-1;j<=1;j+=2){
    const a=x+j*(54*z+4),b=R(t,635,1072);
    prism(a,152,12,27*b,j*.33,v,j,j<0)
   }
  }
 }
 function stampede(){
  // Scrape the frozen floor, charge both horns and launch in four beats.
  if(scenery){
   const b=pulse(t,509,1089,2233,2952);
   if(b>0){
    const band=g.createLinearGradient(0,-9,0,154);
    band.addColorStop(0,col(dark,b*.62));band.addColorStop(.7,col(deep,.12*b));band.addColorStop(1,col(azure,.11*b));
    g.fillStyle=band;g.fillRect(-23,-30,417,186);
    for(let m=0;m<24;m++){
     const xx=-9+mod(378*prng(m+126)-t*.019,383),yy=-18+mod(prng(m+3)*165+t*.018,171);
     star(xx,yy,1+1.4*prng(m+7),(.58+.29*sin(t*.01+m))*b,m%2?hot:trim,.14)
    }
   }
  }
  if(scenery)return;
  for(let a of [344,587]){
   const start=sample(i,a,rad);
   spray(start.x-32,147,a,11,.51,1,352);if(!under)vapour(start.x-34,150,a,387,1,.8,.72)
  }
  if(under){
   for(let j=0;j<4;j++){
    const v=pulse(t,322+30*j,426+30*j,810,1354);
    line(211,148+j*2,234,146+j*2,1,col(azure,v))
   }
  }
  const q=pulse(t,523,1160,1983,2224);
  if(q>0){
   const a=tx+19*z,b=ty-2;
   if(under){
    glow(a,b,68*q,sky,.53*q);
    for(let j=0;j<6;j++){
     const f=.7+.3*sin(j*4+t*.006);
     prism(a+9*j*z,b+11,7*q*z,(24+(j%2?9:14))*q*z*f,-1.06+.13*j,.84*q,j,j%3===1)
    }
    if(t<1310)hold(a,b,pulse(t,591,833,1150,1310),.91)
   }else{
    glow(a,b,29,azure,.32*q);
    for(let j=0;j<3;j++){
     const phi=t*.005+j*TAU/3;
     ring(a,b,18*z,19*z,col(j?azure:light,.89*q),1.5,phi,phi+1.42);
     star(a+cos(phi)*18*z,b+sin(phi)*19*z,4.5*q,q,hot,phi)
    }
    for(let j=0;j<3;j++){
     const len=[12,20,10][j]*q*z;
     prism(tx+(j-1)*6,ty+(j-1)*7,3.5*z,len,-.79-j*.27,q,j,j===1)
    }
    star(tx-16*q*z,ty-8*q*z,6+q*5,q*(.8+.19*sin(t*.02)),white,.25)
   }
  }
  wind(1215,2043,1.35,309);
  if(under&&t>=1178&&t<2810){

   for(let j=0;j<15;j++){
    const u=j/14,at=1204+u*836;
    const h=pulse(t,at,at+143,2245+j*15,2580+j*14);
    if(h<=0)continue;
    const bx=sample(i,at,rad).x+10,a=prng(j+102);
    ring(bx,151,27,5,col(azure,h*.49),2.4);
    prism(bx,151,5+4*a,(14+32*a)*h,.43+.52*a,h*.94,j,j%2===0)
   }
   for(let j=0;j<18;j++){
    const f=mod(t*.0035+j*.41,1),v=pulse(t,1210,1533,2024,2200);
    if(v>0)spark(-10+f*360,52+79*prng(j+63),0,17+64*prng(j),.44+prng(j+53)*.61,j%2?light:azure,v*.69*sin(f*PI))
   }
  }
  for(let at of [1290,1490,1670,1820]){
   const d=sample(i,at,rad);
   spray(d.x+9,148,at,9,.68,1,352);
   if(!under)vapour(d.x+16,150,at,338,1,.81,.73)
  }
  if(t>1964&&t<2750){
   const p=C((t-2050)/664);
   const v=pulse(t,1964,2050,2167,2676);
   if(under){
    for(let j=0;j<11;j++){
     const f=pulse(t,2026+j*9,2158+j*13,2388+j*9,2637+j*9);
     const xx=130-8.4*j,yy=149+3*cos(j*4.7);
     const h=([56,80,104,76,126,87,103,74,80,70,42][j])*f;
     prism(xx,yy,8+j*.5,h,-.13-j*.043,f,j,j%3!==1)
    }
    glow(103,104,98,fire,v*.58);
    for(let j=0;j<13;j++){
     const theta=.13+j/13*TAU;
     const radius=21+52*(1-(1-p)**3);
     spark(110+radius*cos(theta),103+.83*radius*sin(theta),theta,48*v,2.1*v,j%2?light:trim,v*.97)
    }
    blastRing(119,149,2046,1.48);blastRing(113,149,2124,1.25)
   }else{
    if(p>0&&p<.8){
     const a=1-(1-p)**4;
     ring(106,102,12+60*a,8+56*a,col(white,v),1.9);
     ring(106,102,15+67*a,15+62*a,col(azure,v*.74),2.1,.1,4.74)
    }
    for(let j=0;j<6;j++){
     const f=pulse(t,2051+15*j,2178+j*13,2284+j*14,2494+j*17);
     prism(61+j*15,152,10,(26+23*prng(j+18))*f,(j-2.5)*.226,f,j,j%2===1)
    }
    slash(113,111,2050,-.41,1.13);slash(114,108,2085,.95,1,true)
   }
   hit(111,110,2050,1.49);
   spray(106,141,2050,30,1.39,0,669);spray(114,119,2134,16,.94,1,493)
  }
  shell(2889,3266);
 }
 if(scenery){stampede();return}
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:coldBreath();break;
  case 1:
   wind(124,305,.54);nip();break;
  case 2:
   send(175,340,'puff',0,8);hit(TX,TY,340,.52);
   spray(102,106,340,11,.58);
   if(!under)vapour(117,112,310,443,-1,1.05);
   break;
  case 3:{
   const a=sample(i,340,rad);
   wind(184,343,.43);
   if(!under){
    const e=pulse(t,254,334,368,490);
    for(let k=-1;k<=1;k++)spark(a.fx-4,a.fy+k*6,PI,34-abs(k)*10,k?1:1.9,k?light:hot,e)
   }
   hit(a.fx,a.fy,340,.63);break}
  case 4:slam(false);break;
  case 5:{
   wind(152,349,.94);
   const b=sample(i,340,rad);
   const q=pulse(t,187,312,355,551),h=R(t,250,489);
   if(!under&&q){
    local(b.tx+8,b.ty,q,()=>{
     path('M-51 0L10 -14L-4 0L10 14Z',col(sky,.67));
     path('M-51 0L10 -7L-4 0L10 7Z',light);
     path('M-51 0L10 -3L-4 0L10 3Z',white)
    });
    for(let n=0;n<3;n++)ring(b.tx-7-h*27+n*8,b.ty,6+h*3,23+h*13,col(n?azure:light,q),1.6);
   }
   hit(b.tx-3,b.ty,340,.84);spray(114,132,341,11,.74);break}
  case 6:{
   send(236,340,'tap',0,18);
   if(!under){const a=sample(i,236,rad);star(a.fx,a.fy,8,pulse(t,166,219,257,335),hot);echo(107,101,340,289,.47)}
   hit(TX,TY,340,.44);break}
  case 7:
   send(175,340,'wave',0,5);hit(TX,TY,340,.55);
   if(!under)for(let n=0;n<3;n++)echo(104,104,336+n*67,436,.8-n*.11);break;
  case 8:
   wind(111,334,.52);hit(114,114,340,.9);spray(118,129,341,11,.61);
   if(!under)slash(117,117,340,-.6,.91);armour();break;
  case 9:{
   const a=sample(i,340,rad);
   wind(108,343,1.14,181);spray(246,150,111,9,.82,1);
   if(!under){
    for(let j=-2;j<=2;j++)spark(a.mx+6,a.my+j*7,PI,66-abs(j)*12,1.79-.5*abs(j),j%2?azure:white,pulse(t,245,313,376,440));
    slash(a.mx,a.my,341,.14,.91)
   }
   hit(a.mx,a.my,340,.76);break}
  case 10:{
   const b=sample(i,340,rad);
   wind(144,340,.79);
   split(340,true);hit(112,b.ty,340,.98);
   if(!under){slash(109,103,340,1.17,.76);slash(112,103,340,-1.2,.8);echo(108,108,340,404,.91)}
   spray(109,131,342,17,1.06);break}
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-18,14,-3][j];
    send(at-165,at,'dart',h,[15,-11,0][j]);hit(TX,TY+h,at,.48+j*.082)
   }break;
  case 12:fang(true);break;
  case 13:
   send(175,340,'crystal',0,-9);hit(TX,TY,340,.99);
   if(!under){
    echo(104,101,340,498,1.17);echo(104,101,425,436,.91);
    for(let j=0;j<12;j++){
     const ang=TAU*j/12+t*.001,rad=18+35*R(t,337,604);
     const v=pulse(t,343,489,560,722);
     prism(104+rad*cos(ang),101+rad*sin(ang),3.7,(j%2?11:20)*v,ang+PI/2,v,j,j%2);
    }
   }break;
  case 14:slam(true);break;
  case 15:stampede();break;
  case 16:shell(288,975);break;
  case 22:
   shell(-520,393);hit(X-88*z,97,0,.84);spray(X-82*z,123,0,12,.63);break;
  case 17:
   hit(X-28*z,82,0,.71);spray(X+8,150,191,11,.62);
   if(!under)vapour(X+7,149,198,426,1,.92);break;
  case 18:warmth();break;
  case 19:crown();break;
  case 20:
   spray(X-34,145,516,7,.44);spray(X-17,148,1009,12,.78);blastRing(X-5,151,1011,.8);
   if(!under)for(let q of [-1,1])vapour(X+36*q,152,1007,615,q,1,.74);break;
  case 21:disrupt();break;
 }
 g.restore()
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

function scenery(g,s){if(s.i===15)effects(g,s,true,true)}
// The battle clock includes the lead-in. Internal effect samples use local action time.
function frame(i,ms,rad,signalTaken){
 const state=sample(i,ms-actions[i].pre,rad,signalTaken);
 state.pose=state.p.name;
 return state;
}
return {X,ground,actions,sample:frame,drawBody,effects,scenery};
});
