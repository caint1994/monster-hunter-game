// Stormvex • Standard and Radiant battle animation
window.ScanbornRemakes.register('Stormvex', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"name":"alert","rect":[3,3,442,429],"src":"std","size":0.26244343891402716,"mouth":[-30.181,-0.928],"tip":[-1.312,-40.032],"front":[-49.339,5.896],"back":[29.656,45],"tail":[52.751,-44.493],"core":[-12.597,9.308],"pivot":[190,256.5344827586207],"edge":[-49.864,-67.326,65.873,45]},
  {"name":"coil","rect":[451,3,442,428],"src":"std","size":0.2579185520361991,"mouth":[-30.176,31.588],"tip":[1.29,-12.516],"front":[-43.33,41.905],"back":[-5.674,45],"tail":[45.91,-43.724],"core":[-7.48,26.946],"pivot":[169,252.5263157894737],"edge":[-43.588,-65.131,70.154,45]},
  {"name":"leap","rect":[899,3,442,294],"src":"std","size":0.33031674208144796,"mouth":[-46.575,21.217],"tip":[-13.213,-16.439],"front":[-65.733,26.502],"back":[44.923,45],"tail":[57.805,-23.045],"core":[-22.131,24.851],"pivot":[201,156.76712328767124],"edge":[-66.394,-51.783,79.276,45]},
  {"name":"snap","rect":[1347,3,442,405],"src":"std","size":0.2986425339366516,"mouth":[-32.253,-4.276],"tip":[0.299,-44.891],"front":[-57.638,3.19],"back":[43.303,45],"tail":[58.235,-49.371],"core":[-7.466,3.787],"pivot":[195,253.3181818181818],"edge":[-58.235,-75.652,73.466,45]},
  {"name":"clamp","rect":[1795,3,442,408],"src":"std","size":0.2986425339366516,"mouth":[-33.448,-8.158],"tip":[1.493,-44.891],"front":[-57.638,-3.679],"back":[43.9,45],"tail":[58.833,-49.67],"core":[-6.57,2.294],"pivot":[193,255.3181818181818],"edge":[-57.638,-76.249,74.063,45.299]},
  {"name":"rake","rect":[3,451,442,390],"src":"std","size":0.30995475113122173,"mouth":[-26.966,-7.692],"tip":[4.029,-45.197],"front":[-62.301,-5.833],"back":[53.312,45],"tail":[58.271,-53.566],"core":[-5.579,6.256],"pivot":[203,243.8175182481752],"edge":[-62.921,-75.572,73.769,45]},
  {"name":"brace","rect":[451,451,388,442],"src":"std","size":0.26288659793814434,"mouth":[-28.129,1.361],"tip":[-4.732,-42.804],"front":[-40.747,10.036],"back":[27.077,45],"tail":[45.742,-47.799],"core":[-9.727,10.299],"pivot":[156,269.82352941176475],"edge":[-41.01,-70.933,60.727,45]},
  {"name":"shield","rect":[899,451,411,442],"src":"std","size":0.25060827250608275,"mouth":[-35.085,1.645],"tip":[-4.01,-41.71],"front":[-39.847,-4.37],"back":[27.818,45],"tail":[47.365,-42.713],"core":[-15.287,6.908],"pivot":[166,261.4368932038835],"edge":[-41.601,-65.518,61.148,45]},
  {"name":"recoil","rect":[1347,451,442,431],"src":"std","size":0.26244343891402716,"mouth":[-11.285,-22.448],"tip":[20.208,-45.018],"front":[-37.529,-10.113],"back":[21.783,45],"tail":[62.724,-44.756],"core":[-2.624,-5.127],"pivot":[153,258.5344827586207],"edge":[-40.154,-67.851,75.584,45]},
  {"name":"proud","rect":[1795,451,442,438],"src":"std","size":0.2579185520361991,"mouth":[-23.986,-24.896],"tip":[14.186,-46.819],"front":[-36.624,41.905],"back":[-8.253,45],"tail":[62.932,-45.014],"core":[-10.575,-2.715],"pivot":[145,262.5263157894737],"edge":[-37.398,-67.71,76.344,45]},
  {"name":"cheer","rect":[3,899,442,432],"src":"std","size":0.2692307692307692,"mouth":[-16.423,-22.577],"tip":[28.269,-46.538],"front":[-38.5,-29.846],"back":[29.346,45],"tail":[66.769,-44.654],"core":[-4.577,-3.731],"pivot":[145,263.8571428571429],"edge":[-39.038,-71.038,79.692,45]},
  {"name":"rest","rect":[451,899,442,206],"src":"std","size":0.29411764705882354,"mouth":[-42.059,41.765],"tip":[-5.882,1.176],"front":[-33.529,43.235],"back":[-29.706,45],"tail":[63.824,15.294],"core":[-18.235,32.353],"pivot":[177,52],"edge":[-52.059,-15.294,77.647,45]},
  {"name":"charge","rect":[899,899,404,442],"src":"std","size":0.2599009900990099,"mouth":[-38.465,3.156],"tip":[-2.859,-38.688],"front":[-35.347,16.931],"back":[40.285,45],"tail":[43.923,-46.485],"core":[-15.074,20.569],"pivot":[183,267.8571428571429],"edge":[-47.562,-69.616,57.178,45]},
  {"name":"release","rect":[1347,899,442,436],"src":"std","size":0.2692307692307692,"mouth":[-39.038,-3.462],"tip":[-2.423,-40.346],"front":[-51.154,9.731],"back":[44.692,45],"tail":[55.731,-50.038],"core":[-12.385,6.231],"pivot":[192,267.8571428571429],"edge":[-51.692,-72.115,67.038,45]},
  {"name":"jump","rect":[1795,899,442,401],"src":"std","size":0.2692307692307692,"mouth":[-27.462,-31.731],"tip":[6.462,-58.923],"front":[-45.5,-22.846],"back":[28.538,45],"tail":[57.885,-38.192],"core":[-10.769,-16.385],"pivot":[171,232.85714285714286],"edge":[-46.038,-62.692,72.692,45]},
  {"name":"dive","rect":[3,1347,438,442],"src":"std","size":0.2876712328767123,"mouth":[-31.356,38.096],"tip":[-4.027,-19.726],"front":[23.877,-10.233],"back":[-29.63,45],"tail":[65.589,-64.603],"core":[-11.507,25.726],"pivot":[168,284.57142857142856],"edge":[-48.329,-81.863,77.384,45]},
  {"name":"bank","rect":[451,1347,442,396],"src":"std","size":0.29638009049773756,"mouth":[-34.38,-7.163],"tip":[-8.299,-51.62],"front":[-56.905,14.473],"back":[49.495,45],"tail":[60.758,-49.249],"core":[-16.301,1.136],"pivot":[194,243.1679389312977],"edge":[-57.498,-72.07,73.206,45]},
  {"name":"landing","rect":[899,1347,442,418],"src":"std","size":0.2647058823529412,"mouth":[-31.235,34.412],"tip":[-5.824,-11.382],"front":[-49.5,41.294],"back":[0.265,45],"tail":[55.588,-38.118],"core":[-1.324,30.176],"pivot":[188,247],"edge":[-49.765,-65.382,66.971,45]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.2647058823529412,"mouth":[-27.529,-3.176],"tip":[0.529,-41.824],"front":[-46.588,5.029],"back":[29.382,45],"tail":[55.588,-42.882],"core":[-11.382,2.382],"pivot":[183,263],"edge":[-47.118,-66.176,67.235,45.265]},
  {"name":"ready-stance","rect":[4,4,346,343],"src":"std2","size":0.34,"mouth":[-31.96,-2.26],"tip":[1.36,-45.1],"front":[-48.96,3.18],"back":[39.44,45],"tail":[46.92,-37.96],"core":[-9.52,9.98],"pivot":[152,205.64705882352942],"edge":[-50.32,-68.56,64.26,45]},
  {"name":"inhale","rect":[354,4,355,324],"src":"std2","size":0.35,"mouth":[-26.6,-22.2],"tip":[22.4,-34.1],"front":[-40.95,13.15],"back":[33.25,45],"tail":[64.4,-23.25],"core":[-14.7,2.65],"pivot":[125,190.42857142857142],"edge":[-42.35,-65.25,78.75,45]},
  {"name":"wingbeat","rect":[713,4,345,350],"src":"std2","size":0.334,"mouth":[-28.724,0.578],"tip":[6.012,-34.492],"front":[-45.758,-10.444],"back":[34.736,45],"tail":[44.088,-39.836],"core":[-10.688,9.93],"pivot":[145,210.2694610778443],"edge":[-47.094,-68.894,65.13,45]},
  {"name":"crouch","rect":[1062,4,352,306],"src":"std2","size":0.34,"mouth":[-43.18,35.14],"tip":[3.4,-5.66],"front":[-50.66,42.28],"back":[25.16,43.98],"tail":[44.2,-27.08],"core":[-12.92,32.08],"pivot":[159,168.64705882352942],"edge":[-52.7,-55.98,63.92,45]},
  {"name":"glide","rect":[4,358,356,211],"src":"std2","size":0.417,"mouth":[-50.457,16.644],"tip":[-5.004,-18.384],"front":[-66.303,22.482],"back":[37.53,45],"tail":[60.465,-5.874],"core":[-33.36,21.231],"pivot":[166,98.0863309352518],"edge":[-67.137,-39.234,77.145,45]},
  {"name":"claw","rect":[364,358,357,317],"src":"std2","size":0.363,"mouth":[-30.129,-9.813],"tip":[8.712,-40.305],"front":[-56.991,-7.272],"back":[39.93,45],"tail":[49.731,-33.045],"core":[-13.794,-0.012],"pivot":[166,188.03305785123968],"edge":[-58.806,-66.441,67.518,45]},
  {"name":"wing-guard","rect":[725,358,326,350],"src":"std2","size":0.335,"mouth":[-27.805,-3.91],"tip":[-2.345,-42.435],"front":[-37.855,-3.24],"back":[21.105,44.665],"tail":[46.23,-36.07],"core":[-13.065,11.165],"pivot":[133,210.67164179104478],"edge":[-43.215,-69.235,62.98,45]},
  {"name":"discharge","rect":[1055,358,348,348],"src":"std2","size":0.338,"mouth":[-32.448,-20.572],"tip":[7.774,-42.204],"front":[-47.658,-13.812],"back":[25.688,44.662],"tail":[50.024,-42.204],"core":[-20.618,-1.982],"pivot":[153,209.8639053254438],"edge":[-50.362,-69.582,64.22,45]},
  {"name":"banking-turn","rect":[4,712,338,341],"src":"std2","size":0.338,"mouth":[-35.828,5.116],"tip":[-1.69,-35.106],"front":[-46.982,27.424],"back":[41.574,44.662],"tail":[46.982,-38.824],"core":[-10.478,10.524],"pivot":[146,202.8639053254438],"edge":[-47.996,-67.216,63.206,45]},
  {"name":"plunge","rect":[346,712,336,346],"src":"std2","size":0.338,"mouth":[-32.11,36.212],"tip":[-5.746,-16.854],"front":[-45.63,39.93],"back":[-24.674,43.986],"tail":[45.292,-36.796],"core":[-16.562,29.452],"pivot":[147,207.8639053254438],"edge":[-48.334,-68.906,62.192,45]},
  {"name":"salute","rect":[686,712,348,343],"src":"std2","size":0.341,"mouth":[-20.46,-21.836],"tip":[21.483,-40.25],"front":[-42.966,-28.997],"back":[34.1,45],"tail":[49.445,-32.748],"core":[-10.571,-4.445],"pivot":[136,206.03519061583577],"edge":[-45.012,-68.894,71.951,45]},
  {"name":"fallen","rect":[1038,712,375,174],"src":"std2","size":0.361,"mouth":[-38.988,41.751],"tip":[-1.083,7.817],"front":[-54.872,40.307],"back":[38.266,39.946],"tail":[58.843,13.232],"core":[-16.967,37.058],"pivot":[161,44.346260387811625],"edge":[-58.121,-15.287,75.449,45]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.5,"mouth":[-20,26.5],"tip":[-0.5,-8],"front":[-62,14],"back":[-19.5,45],"tail":[46.5,-34],"core":[-3.5,28.5],"pivot":[129,152],"edge":[-63.5,-49.5,82,45]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.48986486486486486,"mouth":[-22.044,23.936],"tip":[-0.49,-11.334],"front":[-62.213,3.851],"back":[6.368,45],"tail":[34.78,-34.848],"core":[-5.878,25.895],"pivot":[133,159.13793103448276],"edge":[-64.172,-56.892,78.378,45]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-21.645,26.375],"tip":[-5.034,-6.848],"front":[-62.419,21.845],"back":[-21.645,45],"tail":[34.23,-30.507],"core":[-6.041,28.389],"pivot":[129,149.60402684563758],"edge":[-63.929,-47.118,82.554,45]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.5067567567567568,"mouth":[-20.27,26.25],"tip":[0,-8.716],"front":[-63.345,14.088],"back":[-19.257,45],"tail":[45.101,-33.041],"core":[-3.547,28.277],"pivot":[129,153.2],"edge":[-64.358,-50.777,83.108,45]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.44594594594594594,"mouth":[-14.716,25.824],"tip":[-8.473,-14.757],"front":[-60.203,20.473],"back":[9.365,45],"tail":[47.716,-37.946],"core":[-1.338,27.608],"pivot":[141,166.0909090909091],"edge":[-61.986,-62.027,67.784,45.446]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.5067567567567568,"mouth":[-13.176,8.514],"tip":[7.601,-33.041],"front":[-62.331,-9.73],"back":[77.534,45],"tail":[63.345,-40.642],"core":[1.52,16.115],"pivot":[128,158.2],"edge":[-63.851,-55.845,83.615,45]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.5,"mouth":[-23,28.5],"tip":[8,-7],"front":[-60,18],"back":[-26.5,45],"tail":[41,-11],"core":[-9,33],"pivot":[126,136],"edge":[-62,-34,83.5,45.5]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-24.162,26.375],"tip":[0.503,-14.902],"front":[-64.432,35.436],"back":[-29.699,45],"tail":[43.291,-32.52],"core":[-5.537,28.892],"pivot":[132,154.60402684563758],"edge":[-65.439,-52.152,81.044,45]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-25.169,28.892],"tip":[-2.517,-7.351],"front":[-62.419,12.28],"back":[-25.672,45],"tail":[47.318,-28.997],"core":[-6.544,31.409],"pivot":[128,153.60402684563758],"edge":[-63.426,-51.649,83.057,45.503]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.5,"mouth":[-9.5,14.5],"tip":[16,-20.5],"front":[-65.5,17],"back":[12.5,45],"tail":[47,-19.5],"core":[2.5,24],"pivot":[136,140],"edge":[-67,-37.5,78.5,45]},
  {"name":"cheer","rect":[2,602,296,296],"src":"rad","size":0.4358108108108108,"mouth":[-20.919,17.544],"tip":[-0.872,-17.321],"front":[-54.041,10.135],"back":[6.537,45],"tail":[35.736,-47.828],"core":[-4.358,21.902],"pivot":[133,171.74418604651163],"edge":[-57.091,-66.568,69.73,45.436]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.5101351351351351,"mouth":[-19.895,27.655],"tip":[1.02,-5.503],"front":[-62.747,18.473],"back":[-19.385,45],"tail":[49.483,-31.01],"core":[-2.551,30.206],"pivot":[127,150.78807947019868],"edge":[-63.767,-48.865,84.682,45]},
  {"name":"charge","rect":[602,602,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-10.784,11.301],"tip":[5.392,-26.892],"front":[-52.571,0.517],"back":[-24.264,45],"tail":[47.179,-44.865],"core":[8.088,15.794],"pivot":[138,173.84962406015038],"edge":[-61.108,-68.679,69.645,45]},
  {"name":"release","rect":[902,602,296,296],"src":"rad","size":0.47635135135135137,"mouth":[-25.723,3.557],"tip":[6.193,-27.882],"front":[-59.068,-33.122],"back":[13.814,45],"tail":[43.824,-40.267],"core":[-8.098,15.466],"pivot":[129,172.53191489361703],"edge":[-60.497,-68.848,78.122,45]},
  {"name":"jump","rect":[1202,602,296,296],"src":"rad","size":0.46959459459459457,"mouth":[-14.088,16.355],"tip":[-5.635,-7.125],"front":[-62.456,37.486],"back":[-59.639,45],"tail":[42.264,-47.51],"core":[1.409,20.111],"pivot":[139,169.1726618705036],"edge":[-64.334,-65.824,72.318,45.47]},
  {"name":"dive","rect":[2,902,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-21.142,23.858],"tip":[-8.054,-10.372],"front":[-61.916,4.73],"back":[8.054,45],"tail":[37.753,-34.03],"core":[-3.524,27.382],"pivot":[127,153.60402684563758],"edge":[-62.922,-51.145,83.561,45.503]},
  {"name":"bank","rect":[302,902,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-25.169,16.811],"tip":[-3.524,-14.902],"front":[-62.419,-14.399],"back":[3.524,45],"tail":[35.74,-32.52],"core":[-7.551,23.858],"pivot":[129,156.60402684563758],"edge":[-63.929,-54.669,82.554,45.503]},
  {"name":"landing","rect":[602,902,296,296],"src":"rad","size":0.46283783783783783,"mouth":[-15.736,14.453],"tip":[-7.868,-21.649],"front":[-62.483,39.446],"back":[-59.706,45],"tail":[49.986,-25.814],"core":[2.314,2.419],"pivot":[140,148.77372262773724],"edge":[-63.872,-46.642,70.814,45.463]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.4864864864864865,"mouth":[-20.432,31.378],"tip":[0,-16.297],"front":[-59.351,29.919],"back":[-40.378,45],"tail":[37.459,-37.703],"core":[-4.865,30.405],"pivot":[127,160.5],"edge":[-60.811,-57.649,80.757,45]},
  {"name":"ready-stance","rect":[4,4,336,284],"src":"rad2","size":0.387,"mouth":[-24.768,11.331],"tip":[1.935,-23.886],"front":[-53.793,-18.468],"back":[22.446,44.613],"tail":[27.477,-48.654],"core":[-6.579,18.297],"pivot":[161,162.72093023255815],"edge":[-60.759,-61.425,65.79,45]},
  {"name":"inhale","rect":[344,4,365,258],"src":"rad2","size":0.393,"mouth":[-23.58,-5.304],"tip":[15.72,-26.526],"front":[-58.95,17.49],"back":[24.366,44.607],"tail":[56.592,-32.028],"core":[-8.253,15.525],"pivot":[163,138.49618320610688],"edge":[-62.487,-52.857,77.421,45]},
  {"name":"wingbeat","rect":[713,4,323,303],"src":"rad2","size":0.38,"mouth":[-25.08,14.98],"tip":[3.04,-21.5],"front":[-53.2,-12.76],"back":[23.18,44.62],"tail":[31.54,-43.54],"core":[-6.08,18.78],"pivot":[152,179.57894736842104],"edge":[-56.24,-66.72,63.08,45]},
  {"name":"crouch","rect":[1040,4,315,251],"src":"rad2","size":0.391,"mouth":[-38.709,34.834],"tip":[-5.083,-2.311],"front":[-29.716,43.045],"back":[-9.384,42.654],"tail":[35.19,-16.778],"core":[-19.941,35.225],"pivot":[149,130.91048593350382],"edge":[-56.695,-49.622,62.951,45]},
  {"name":"glide","rect":[4,311,358,153],"src":"rad2","size":0.434,"mouth":[-35.588,35.018],"tip":[0,4.638],"front":[-69.006,31.546],"back":[42.532,41.528],"tail":[47.306,1.6],"core":[-14.756,37.188],"pivot":[167,44.313364055299544],"edge":[-70.742,-17.496,80.724,45]},
  {"name":"claw","rect":[366,311,353,293],"src":"rad2","size":0.397,"mouth":[-18.262,-0.258],"tip":[13.498,-31.224],"front":[-63.123,-13.756],"back":[42.082,43.809],"tail":[53.595,-29.239],"core":[-2.382,9.27],"pivot":[166,174.64987405541564],"edge":[-64.314,-67.748,72.254,45]},
  {"name":"wing-guard","rect":[723,311,311,305],"src":"rad2","size":0.378,"mouth":[-17.766,-1.872],"tip":[13.23,-37.026],"front":[-46.116,-9.432],"back":[17.388,43.488],"tail":[37.8,-34.38],"core":[-12.096,9.09],"pivot":[139,180.95238095238096],"edge":[-51.03,-66.888,63.126,45]},
  {"name":"discharge","rect":[1038,311,352,306],"src":"rad2","size":0.38,"mouth":[-32.3,-10.86],"tip":[8.36,-29.48],"front":[-56.62,-5.16],"back":[20.14,43.86],"tail":[49.02,-39.74],"core":[-20.9,2.82],"pivot":[158,182.57894736842104],"edge":[-58.52,-67.86,71.82,45]},
  {"name":"banking-turn","rect":[4,621,338,316],"src":"rad2","size":0.371,"mouth":[-21.518,-0.262],"tip":[8.162,-31.426],"front":[-40.068,-44.411],"back":[57.876,42.032],"tail":[33.761,-41.814],"core":[-4.823,5.674],"pivot":[153,189.70619946091642],"edge":[-55.279,-68.897,66.78,45]},
  {"name":"plunge","rect":[346,621,336,328],"src":"rad2","size":0.367,"mouth":[-24.222,28.485],"tip":[-9.175,-13.72],"front":[-52.848,38.027],"back":[-29.727,43.532],"tail":[41.471,-32.07],"core":[-15.414,26.283],"pivot":[155,200.3841961852861],"edge":[-55.417,-72.073,64.592,45]},
  {"name":"salute","rect":[686,621,335,289],"src":"rad2","size":0.398,"mouth":[-22.288,-26.242],"tip":[18.308,-29.426],"front":[-48.556,-45.346],"back":[19.104,44.204],"tail":[23.88,-40.172],"core":[-12.338,-5.546],"pivot":[169,170.93467336683418],"edge":[-65.67,-66.44,64.078,45]},
  {"name":"fallen","rect":[1025,621,376,173],"src":"rad2","size":0.389,"mouth":[-41.623,41.11],"tip":[-15.56,1.432],"front":[-57.572,41.11],"back":[-26.063,45],"tail":[48.625,13.88],"core":[-24.507,32.941],"pivot":[158,52.31876606683805],"edge":[-59.906,-18.796,82.857,45]}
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
  {"i":1,"name":"Spark Pounce","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Arc Flash","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Storm Chase","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Tempest Step","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Lightning Surge","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Skyline Blitz","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Glide Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Arcs use takeoff, touchdown, destination, and height. Stronger
// leaps keep the feet on the same floor and get more clearance.
// Each motion combines a sequence of full drawings with movement of the
// centre of mass. Hops are ballistic. The glides ease in at either end.
move(1,1126,[19,49,21,104,22,172,2,207,23,284,3,334,4,406,17,502,22,580,27,687,23,744,22,897,21,997,19],
 [138,342,163,15],[542,774,X,18]);
move(2,1187,[19,41,21,95,12,168,26,392,13,497,6,585,21,808,20,1002,19]);
move(3,914,[19,48,21,124,6,183,22,216,23,291,24,409,6,487,27,600,22,705,21,830,19],
 [182,340,171,7],[418,626,X,13]);
move(4,1202,[19,39,21,86,22,139,14,191,27,252,28,340,17,462,22,551,6,606,27,733,23,819,22,925,21,1079,19],
 [113,340,151,26],[582,841,X,18]);
move(5,1190,[19,62,12,103,22,164,14,216,27,288,5,399,24,476,17,602,22,698,27,817,22,936,21,1048,19],
 [144,433,166,21],[638,849,X,16]);
move(6,920,[19,84,20,169,22,236,12,291,21,397,20,522,18,644,21,778,19]);
move(7,1175,[19,55,22,109,12,168,13,391,21,491,20,710,19,907,21,1088,19]);
move(8,1351,[19,26,22,66,23,140,24,208,27,265,28,322,5,409,16,525,22,664,14,751,27,842,2,932,22,1064,21,1183,19],
 [38,182,175,11],[193,453,159,21],[623,960,X,16]);
move(9,1193,[19,53,6,104,22,174,2,214,23,315,16,403,17,501,22,565,27,641,23,714,21,827,20,1021,19],
 [161,348,164,8],[514,721,X,15]);
move(10,1250,[19,45,21,86,22,142,14,193,27,256,28,322,24,414,5,492,17,596,22,734,27,862,23,915,22,1006,21,1141,19],
 [126,485,163,18],[681,942,X,18]);
move(11,1131,[19,39,22,84,27,172,14,205,16,289,21,326,27,426,5,542,22,639,21,810,20,1051,19],
 [68,574,218,20],[619,820,X,10]);
move(12,1511,[19,52,20,107,22,156,14,217,26,473,13,593,22,707,21,962,19,1158,20,1370,19],
 [129,599,X,15]);
move(13,1333,[19,53,21,104,12,166,26,511,13,638,6,756,22,847,20,1098,19]);
move(14,1542,[19,42,21,76,22,125,14,179,27,249,28,340,17,583,22,736,14,835,27,971,23,1082,22,1208,21,1357,19],
 [96,340,149,48],[708,1101,X,28]);
move(21,1358,[19,53,21,112,22,165,14,205,27,260,23,304,24,447,16,545,17,667,22,777,14,875,27,961,23,1047,22,1136,21,1264,19],
 [139,555,163,17],[727,1072,X,21]);
// The first lift and the instant of contact are shared. Standard dives under
// the clouds while Radiant holds its altitude to throw the lightning.
move(15,3834,[19,97,21,197,20,356,12,454,22,652,14,818,27,1025,21,1169,12,1275,14,1433,27,1590,28,1807,15,1930,28,2050,17,2259,22,2395,14,2519,27,2709,23,2850,22,2980,21,3160,20,3395,19,3620,21,3783,19]);
const airborne=[19,97,20,180,21,345,12,474,22,614,21,758,14,896,27,1053,21,1192,12,1348,14,1513,21,1603,26,1778,13,1897,26,2153,13,2281,16,2462,27,2668,21,2812,22,2967,21,3160,20,3327,19,3540,21,3770,19];
move(16,1477,[19,63,21,128,6,225,25,976,6,1135,21,1258,20,1396,19]);
move(22,1178,[25,148,7,267,25,450,6,590,22,719,21,879,20,1019,19]);
move(17,969,[8,137,6,227,22,364,21,552,19,677,20,885,19],[0,210,268,8],[313,507,X,5]);
move(18,1437,[19,112,22,211,9,438,20,737,21,908,19,1146,20,1326,19]);
move(19,2770,[19,85,20,212,21,296,22,405,14,546,27,670,21,802,10,911,29,1252,10,1404,14,1525,21,1651,22,1760,20,1996,9,2212,20,2480,29],
 [382,1648,X,34]);
move(20,2850,[8,157,6,294,21,414,17,533,22,673,1,829,30],[0,211,262,6],[238,481,X,5]);
function idle(t,rad){
 const u=mod(t,rad?1520:2180);
 return poseAt(rad?[19,173,21,362,19,558,20,754,19,912,21,1050,19,1265,20,1422,19]:
 [19,369,21,563,19,936,20,1170,19,1586,21,1722,19,1849,21,1966,19],u)
}
function poseAtTime(i,t,rad){
 let clip=takes[i],sheet=rad?atlas.rad:atlas.std,k=19,x=X,y=Y;
 const idleTime=t<0?t:i===0?t:t-(clip?.span||0);
 const waiting=!clip||t<0||t>=clip.span&&i!==19&&i!==20;
 if(i===22&&t<0)k=25;
 else if(waiting)k=idle(idleTime,rad);
 else{
  k=poseAt(i===15&&rad?airborne:clip.poses,t);
  for(const [a,b,x2,h] of clip.arcs){
   if(t<=a)break;
   if(t>=b){x=x2;continue}
   const f=C((t-a)/(b-a)),u=.37*f+.63*step(f);
   x=mix(x,x2,u);y-=h*4*f*(1-f);break
  }
  if(i===22)x+=7*pulse(t,0,60,122,326);
  if(i===3||i===8){const dt=i===3?340:174;y-=pulse(t,dt-105,dt-27,dt+10,dt+97)*10}
  if(i===6)x-=13*pulse(t,196,344,431,590);
  if(i===9)y-=16*pulse(t,161,253,331,409);
  if(i===21){x-=26*pulse(t,146,335,349,528);y-=4*pulse(t,147,310,399,519)}
  if(i===10)x-=12*pulse(t,167,324,366,478);
  if(i===15){
   let rise=C((t-623)/628),charge=R(t,717,1510);
   const h=65*(1-(1-rise)**2),d=C((t-1515)/535),v=R(t,1588,2065);
   if(rad){
    x=X-36*charge-10*R(t,1470,1918)+10*R(t,1922,2219)+40*R(t,2308,2881)-4*R(t,2872,3104);
    y=Y-h+42*v+23*R(t,2350,2907)-12*pulse(t,2284,2489,2571,2782);
   }else{
    let rebound=C((t-2341)/538);
    y=Y-h+43*d*d+22*R(t,1985,2050)-32*4*rebound*(1-rebound);
    x=X+8*pulse(t,580,880,956,1320)-33*charge-66*(.29*d+.71*d*d)+(X-149)*step(rebound);
   }
  }
 }
 if(rad){
  let f=waiting?idleTime:t,hover=12+3.2*cos(TAU*f/760);
  if(!waiting)hover*=1-.34*pulse(t,0,180,clip.span-213,clip.span);
  if([4,14].includes(i))hover*=1-pulse(t,248,335,516,666);
  if(i===20)hover*=1-R(t,293,512);
  if(i===19)hover*=1-R(t,266,610)+R(t,1362,1716);
  if(i===15)hover*=1-.65*pulse(t,508,904,1525,1926);
  y-=hover;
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

const silhouettes=new WeakMap();
// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#ffffdf','#fbff85','#d0ee35','#98a71a','#595815'],
 ['#ffffff','#fff0d4','#ffbd63','#ff6b2c','#a83966','#582356']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffd5fd':'#e4ffaa',mist=rad?'#ecafff':'#91f8f4';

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
 const backX=x+s.p.back[0],backY=y+s.p.back[1];
 function wire(points,w=1,colour=fire){
  if(points.length<2)return;
  g.beginPath();for(let q of points)g.lineTo(q[0],q[1]);
  for(const [n,c] of [[6,col(colour,.14)],[3.2,col(colour,.67)],[1.79,light],[.81,white]]){
   g.strokeStyle=c;g.lineWidth=w*n;g.stroke()
  }
 }
 function bolt(ax,ay,bx,by,w,amp,seed,fork=false){
   let dx=bx-ax,dy=by-ay,r=Math.hypot(dx,dy);if(r<2)return;
   let count=Math.max(4,Math.ceil(r/10)),route=[[ax,ay]];
   for(let j=1;j<count;j++){
    let u=(j+prng(j*31+seed)*.47-.235)/count,v=(.34+.66*prng(j*91+seed))*(j%2?-1:1)*amp*Math.sqrt(sin(u*PI));
    route.push([ax+dx*u-v*dy/r,ay+dy*u+v*dx/r])
   }
   route.push([bx,by]);wire(route,w);
   if(fork)for(let n=1;n<4;n++){
    let j=Math.floor(n*count/5),[a,b]=route[j],len=r*(.23+prng(n+seed)*.12),angle=Math.atan2(dy,dx)+(n%2?1:-1)*(.48+.72*prng(54*n+seed));
    bolt(a,b,a+cos(angle)*len,b+sin(angle)*len,w*.49,amp*.58,seed+31*n)
   }
 }
 function tail(a,size=1){
  if(!a)return;
  if(under){glow(bx,by,20*size,fire,.78*a);return}
  local(bx,by,a,()=>{
   let seed=Math.floor(t/73),r=5+2*sin(t*.05);
   star(0,0,r,1,hot,t*.003);
   for(let j=0;j<(rad?3:2);j++){
    let angle=-1.5+1.4*j-.55*prng(j*64+seed);
    bolt(0,0,cos(angle)*(12+prng(j+seed)*6),sin(angle)*13,.51,2.45,seed+j)
   }
  },size)
 }
 function traces(a,delay=66,n=3){
  if(!under||a<=.01)return;
  for(let j=n;j>0;j--){
   let r=poseAtTime(i,t-j*delay,rad),p=r.p,[u,v,w,h]=p.rect,[px,py]=p.pivot;
   let buf=silhouettes.get(p);
   if(!buf){
    buf=mkcanvas(w,h);let ctx=buf.getContext('2d');
    ctx.drawImage(images[p.src],u,v,w,h,0,0,w,h);
    ctx.globalCompositeOperation='source-in';ctx.fillStyle=rad?'#e4a2ff':'#c0eff8';ctx.fillRect(0,0,w,h);silhouettes.set(p,buf)
   }
   local(r.x,r.y,a*(i===15&&t>1900&&t<2200?R(t-j*delay,1810,1840):1)*.34*(1-j/(n+.9)),()=>{g.drawImage(buf,-px*p.size,-py*p.size,w*p.size,h*p.size)});
  }
 }
 function speed(at,x0){
   let a=pulse(t,at-145,at-11,at+104,at+451);if(!a)return;
   let u=R(t,at-145,at+451);
   if(under){
    glow(x0,134-u*42,54,fire,.4*a);
    for(let n=0;n<11;n++){
     let z=mod((t-at)/410+prng(101+n),1);
     spark(x0+125*(prng(n)-.5),151-95*z,-PI/2,6+prng(74+n)*19,.98,n%3?light:white,a*sin(z*PI))
    }
    blastRing(x0,151,at-113,.98)
   }else{
    for(let d of (i===8?[1]:[-1,1]))local(x0+72*d,111-u*55,a,()=>{
     for(let n=0;n<3;n++)local(0,n*11,1-.2*n,()=>{
      path('M-10 2L0 -6L10 2V7L0 0L-10 7Z',n===0?hot:light,edge,.45);
      path('M-10 2L0 -6L10 2',null,white,1.12)
     });
    },.87)
   }
 }
 function thunder(at,strength=1){
   const z=pulse(t,at-91,at-7,at+37,at+247);if(!z)return;
   const seed=Math.floor(t/64);
   if(under){
    glow(107,76,88,fire,.51*z);
    local(108,100,z,()=>{
      for(let n of [-1,1])bolt(n*43,-125,n*4,3,1,9,seed+10*n,true);
      wire([[-12,-128],[10,-89],[-8,-57],[8,-62],[-6,-24],[4,-31],[-1,8]],3.2);
      bolt(-2,5,6,49,1.26,4,seed)
    },strength)
   }else{star(101,61,13,z,hot,.26);star(116,23,8,z,white,.33)}
 }
 const sky=rad?'#f0b6ff':'#a0fff9',windTone=rad?'#ac6bff':'#37d7c9',lightWind=rad?'#ffdef7':'#e8fff8';
 const beat=Math.floor(t/61);
 function stream(points,thick,c1,c2,opacity){
   if(opacity<.005||!thick)return;
   let l=[],r=[],n=points.length;
   for(let j=0;j<n;j++){
    const [a,b]=points[j],[xx,yy]=points[Math.min(n-1,j+1)],[x1,y1]=points[Math.max(0,j-1)];
    const h=Math.atan2(yy-y1,xx-x1),w=thick*Math.pow(Math.max(0,sin(PI*j/(n-1))),.79)*(1-j/(n*1.4));
    l.push([a-sin(h)*w,b+cos(h)*w]);r.unshift([a+sin(h)*w,b-cos(h)*w])
   }
   let fill=g.createLinearGradient(...points[0],...points[n-1]);
   fill.addColorStop(0,col(c1,opacity));fill.addColorStop(.52,col(c2,opacity*.73));fill.addColorStop(1,col(c2,0));
   g.beginPath();for(let p of l.concat(r))g.lineTo(...p);g.closePath();g.fillStyle=fill;g.fill()
 }
 function galeTrail(start,end,height=1,memory=190){
  if(!under)return;
  let a=pulse(t,start,start+66,end,end+memory);if(!a)return;
  let fit=[];for(let n=0;n<=16;n++){let q=poseAtTime(i,Math.max(start,t-memory*n/16),rad);fit.push(q)}
  for(let lane of [-2,-1,0,1,2]){
   let pts=fit.map((v,j)=>[v.x+18+6*sin(j*.3+lane),v.y+8+lane*(9+j*.37)*height+sin(j*.28+t*.014+lane)*4]);
   stream(pts,(lane===0?6:lane%2?2:1.18)*height, lane===0?light:sky,lane===0?fire:windTone,a)
  }
  for(let n=0;n<9;n++){
   let v=mod(prng(n)+t*.005,1),q=fit[Math.floor(v*16)];
   spark(q.x+12+prng(n+42)*34,q.y+(prng(n+85)-.4)*52,-.145,7+prng(104+n)*10,.73,n%2?white:light,(1-v)*a)
  }
 }
 function spiral(xx,yy,a,r,h,phase,rate=1){
  if(a<.004)return;
  for(let lane=0;lane<2;lane++){
   let pts=[],m=phase+PI*lane;
   for(let j=0;j<51;j++){
    let f=j/50,p=m+rate*TAU*f,sz=r*(.74+.26*f);
    if((sin(p)<0)===under){pts.push([xx+cos(p)*sz,yy+sin(p)*r*.215+(f-.5)*h])}
    else if(pts.length){if(pts.length>2)stream(pts,2.4,lane?hot:sky,lane?fire:windTone,a);pts=[]}
   }
   if(pts.length>2)stream(pts,2.48,lane?hot:sky,lane?fire:windTone,a);
  }
 }
 function arcBlade(xx,yy,rad1,rot,a,tint=false){
   local(xx,yy,a,()=>{
    const body=tint?fire:windTone,lip=tint?light:sky;
    const grad=g.createLinearGradient(-10,-5,18,0);
    grad.addColorStop(0,lip);grad.addColorStop(.52,body);grad.addColorStop(1,col(body,0));
    path('M15 -24 Q-29 -4 9 25 Q-6 -1 15 -24 M20 -16 Q-1 -4 14 19 Q6 -3 20 -16',grad);
    path('M15 -24 Q-29 -4 9 25 Q-24 -5 15 -24',white);
    path('M-1 -5 L29 -11 L13 -4 L33 -2 L0 3 Z',grad);star(-4,0,4,1,white,.2)
   },rad1,rot)
 }
 function cutters(){
  for(let j=0;j<3;j++){
   const launch=125+110*j,hitTime=launch+215;
   let f=C((t-launch)/215),u=pulse(t,launch-24,launch,hitTime,hitTime+48);
   let q=poseAtTime(i,launch,rad),ax=q.fx,ay=q.fy,dy=(j-1)*13;
   if(!under&&u){
    let tgtX=113-j*4,tgtY=100+dy*.75,px=mix(ax,tgtX,f),py=mix(ay,tgtY,f)+sin(PI*f)*dy;
    const direction=Math.atan2(ay-tgtY-PI*dy*cos(PI*f),ax-tgtX);
    glow(px,py,25,windTone,u*.67);
    arcBlade(px,py,.67+.15*j,direction,u,j===2);
    let a=pulse(t,launch-45,launch,launch+29,launch+78);star(ax,ay,8,a,hot,.14)
   }
   hit(113-j*4,100+dy*.75,hitTime,.5+.11*j);
  }
 }
 function airVoice(big=false){
  let start=186,q=poseAtTime(i,start,rad),xx=q.mx-2,yy=q.my;
  if(under){
   hold(xx,yy,pulse(t,45,147,199,275),.55);
   if(big)echo(TX,TY,357,595,1.5);
   return
  }
  let zz=pulse(t,start-26,start+8,big?455:291,big?566:428);
  if(!zz&&t>694)return;
  star(xx,yy,8,zz,hot,.14);
  if(big)local(0,0,zz,()=>{
   let pts=[];
   for(let n=0;n<=80;n++){
    let f=Math.min(n/80,C((t-start)/154));
    pts.push([mix(xx,TX,f),mix(yy,TY,f)+sin(PI*f)*sin(f*31-.041*t)*11]);
   }
   wire(pts,1.25,windTone)
  });
  for(let j=0;j<(big?5:3);j++){
    let f=(t-start-j*(big?58:44))/154;
    if(f<=0||f>1.59)continue;
    let r=6+f*(big?31:19),u=pulse(f,0,.14,.77,1.59);
    local(mix(xx,TX,f),mix(yy,TY,f),u,()=>{
     let clr=big&&j%2?fire:windTone;
     ring(0,0,r*.41,r,col(clr,.77),3.21);
     ring(0,0,r*.41,r,lightWind,1.22);
     ring(0,0,r*.41+3,r+4,sky,1.2,1.8,4.57);
     for(let j=0;j<3;j++){
      let a=TAU*j/3+t*.012;
      star(r*.41*cos(a),r*sin(a),2+f,1,hot)
     }
    },1,-Math.atan2(TY-yy,xx-TX))
  }
 }
 // Crescent cloud banks follow the pullback. Their rim and shadows are
 // painted separately so that the discharge can light them from below.
 function bank(xx,yy,size,a,cast=0){
   local(xx,yy,a,()=>{
    const p='M-67 9 Q-70 -7 -52 -6 Q-47 -19 -34 -15 C-27 -35 -6 -38 7 -23 Q25 -34 37 -14 C54 -18 62 -8 65 6 L58 10 Q46 6 29 11 Q15 6 0 11 Q-11 7 -29 10 Q-48 6 -67 9Z';
    let fill=g.createLinearGradient(0,-32,0,12);
    fill.addColorStop(0,rad?'#9f7fc3':'#9aabd4');fill.addColorStop(.53,rad?'#57316a':'#425171');fill.addColorStop(1,rad?'#301647':'#1d2d4a');
    path(p,fill,col(sky,.72),1.14);
    path('M-51 -5Q-43 -15 -31 -12 Q-27 -30 -10 -31 Q-22 -26 -23 -15 Q-14 -22 0 -14 Q-25 -10 -12 1 Q-30 -1 -26 -8 Q-37 -3 -51 -5M4 -20 Q26 -33 35 -11 Q22 -20 20 -12 Q15 -20 4 -20',col(sky,.41));
    path('M-57 7 Q-52 -5 -35 -2 Q-21 -8 -15 4 Q-5 -12 12 -6 Q23 -12 33 2 Q45 -6 59 7 Q31 11 7 6 L-12 10Z',col('#121636',.58));
    path('M-53 9 Q-30 4 -13 9 M0 8 Q16 2 29 9 M33 8 Q42 4 57 9',null,col(light,.45+cast*.55),1.4);
    local(0,0,cast,()=>{
      glow(0,3,34,fire,.71);wire([[-29,-9],[-9,-3],[-14,-.6],[1,5],[9,0],[15,2],[30,-4]],.78);
      star(1,6,7,1,hot,.12)
    })
   },size)
 }
 function shatter(){
  if(!under)return;
  const a=pulse(t,1321,1690,2111,2550),f=R(t,2043,2505);if(!a)return;
  local(108,101,a,()=>{
    let verts=[[-34,-29],[-12,-39],[4,-45],[31,-32],[37,-8],[32,11],[19,29],[0,42],[-17,28],[-27,13],[-34,-6]];
    let p=R(t,1910,2050);
    for(let j=0;j<verts.length;j++){
     let A=verts[j],B=verts[(j+1)%verts.length],theta=Math.atan2(A[1]+B[1],A[0]+B[0]),m=f*(14+prng(80+j)*36),turn=f*(prng(j)-.5)*1.55;
     local(cos(theta)*m,sin(theta)*m+f*f*17,1-f*.5,()=>{
      let q=[A[0]*.48-5,A[1]*.55],r=[B[0]*.48-5,B[1]*.55];
      g.beginPath();g.moveTo(2,0);g.lineTo(...q);g.lineTo(...A);g.lineTo(...B);g.lineTo(...r);g.closePath();
      g.fillStyle=col(j%2?'#a4ecff':'#6eabef',.15+.35*f);g.fill();
      g.lineWidth=.92;g.strokeStyle=col(sky,.16+.68*p);g.stroke();
      line(...A,...B,2.25,col('#a8dcff',.97));
      if(p>0&&j%2===0)line(3,0,...q,1.25,col(white,p))
     },1,turn)
    }
    if(f>0)for(let j=0;j<18;j++){
     let u=j*2.4,h=(25+prng(j+27)*52)*f;
     local(cos(u)*h,sin(u)*h+f*21,1-f,()=>path('M-4 3L-1 -7L5 1Z',j%2?light:sky,white,.64),.55+prng(j),u+f*3)
    }
  })
 }
 function skyline(){
  const skyPhase=pulse(t,95,518,2120,2545),night=pulse(t,103,667,1980,2316),build=pulse(t,668,1218,1665,2070),
   zoom=1-.285*pulse(t,331,1070,1775,2145)-.112*pulse(t,2200,2470,2720,2990),
   top=151-151/zoom;
  if(under&&skyPhase){
   let far=g.createLinearGradient(0,top,0,173);far.addColorStop(0,col('#080822',night*.83));far.addColorStop(.75,col(rad?'#2c123c':'#153057',night*.48));far.addColorStop(1,'#14132a00');
   g.fillStyle=far;g.fillRect(-80,top,560,200/zoom);
   let glowAt=pulse(t,1508,1804,2086,2375);
   glow(103,81,112,rad?'#b261fa':'#428ccc',.36*glowAt);
   for(let j=0;j<4;j++){
     let z=prng(39+j),xx=10+j*103+(j%2?-1:1)*(1-skyPhase)*86+sin(t*.002+j)*6;
     bank(xx,top+14+z*9,.86+.22*z,skyPhase*.65,.28+.15*sin(t*.016+j));
   }
   for(let j=0;j<3;j++){
    let xx=[98,221,344][j]+(1-skyPhase)*(j-1)*78+cos(t*.003+3*j)*6,yy=top+25+sin(t*.004+j)*3;
    let a=pulse(t,156+j*103,407+j*103,2102,2388);
    let flash=.18+.82*(pulse(t,613+221*j,664+221*j,749+221*j,911+221*j)+glowAt*(.6+.35*cos(j+t*.03)));
    bank(xx,yy,1.07,a,flash);
    const u=(t-493-j*249)/320;
    if(u>0&&u<1)local(0,0,sin(PI*u),()=>{
      bolt(xx,yy+4,xx+(j===0?24:-32),yy+12+54*R(u,0,.57),1.23,6,beat+j*31,true)
    })
   }
   for(let j=0;j<30;j++){
    let q=mod(t/510+prng(j+291),1);
    spark(-15+415*prng(j+133)-q*25,top+(179-top)*q,1.78,6+9*prng(j+222),.52,sky,sin(PI*q)*skyPhase*.34)
   }
   if(build&&t<1590){
    let k=R(t,663,1220),a=(1-R(t,1421,1590))*k;
    local(0,0,a,()=>{bolt(101,top+32,bx,by,.76,5,beat);bolt(343,top+33,bx,by,.82,4,beat+8)})
   }
  }
  if(under){blastRing(X,151,632,1.05);echo(x,y,971,660,1.42)}
  spiral(x,143,pulse(t,301,510,702,1012),50,38,t*.011);
  traces(pulse(t,611,841,995,1240),84,3);
  galeTrail(637,1049,1.2,191);
  tail(pulse(t,140,464,1627,1807),1.07);
  if(build){
    let seed=Math.floor(t/89);
    if(under)glow(x,y,90,rad?'#ae68fc':'#9ffff6',.42*build);
    local(x,y,build,()=>{
      for(let j=0;j<4;j++){
       let a=j*PI/2+t*.004,rx=76+4*sin(t*.006),ry=54;
       if((sin(a+.47)<0)!==under)continue;
       ring(0,0,rx,ry,j%2?sky:hot,1.21,a,a+1.08);
       let p=[];for(let n=0;n<11;n++){
        let th=a+n*.089,k=prng(n+j*98+seed)*8;
        p.push([(rx+k)*cos(th),(ry+k)*sin(th)])
       }
       wire(p,.78,j%2?fire:windTone);
       star(...p[0],6,.94,hot,a+.1)
      }
    })
  }
  shatter();
  if(rad){
   const cast=pulse(t,1508,1645,2085,2262),reach=R(t,1641,2046);
   if(under){
     hold(mx-6,my,cast,.76);
     local(0,0,cast,()=>{
       for(let d of [-1,1]){
        bolt(bx,by,x+2,y-28,1.20,7,beat+50*d);
        bolt(x+2,y-28,mx-4,my+4*d,.9,7,beat+50*d+17);
       }
     })
   }
   else if(cast)local(0,0,cast,()=>{
    let v=mix(mx-3,111,reach),w=mix(my,104,reach);
    glow(mx-7,my,14,fire,.75);star(mx-8,my,6,1,hot);
    for(let d of [-1,1]){
      let h=beat+50*d,u=s.k===26?3:0;


      bolt(mx-5,my+d*u,v,w+sin(reach*PI)*d*9,1.31,5,h+12,true);
    }
    star(v,w,3+8*reach,.35+.65*reach,hot,.24);
    glow(v,w,15,fire,.31+.47*reach)
   });
   if(under)spiral(x,y+27,cast,67,-37,t*.011);
  }else{
   traces(pulse(t,1513,1772,2011,2113),79,3);
   galeTrail(1530,2042,1.4,323);
   const z=pulse(t,1446,1707,2019,2151);
   if(under&&z)local(0,0,z,()=>{
    let orbX=mx-5,orbY=my+3;
    bolt(98,top+33,bx,by,1.67,8,beat,true);
    let v=R(t,1736,2045);
    bolt(orbX,orbY,mix(orbX,113,v),mix(orbY,104,v),1.45,5,beat+12);
    for(let d of [-1,1]){
      let dots=[];for(let n=0;n<=22;n++){let u=n/22;dots.push([orbX+125*u,orbY-(88-18*d)*u-d*30*sin(PI*u)])}
      stream(dots,5.2,hot,d>0?windTone:fire,.87)
    }
   })
  }
  thunder(2050,1.19);
  hit(110,102,2050,1.17);
  if(!under&&t>=2050&&t<2586){
   let u=C((t-2050)/535),f=1-(1-u)**3;
   for(let j=0;j<14;j++){
    let th=j*2.4+.091,dist=(21+f*(37+30*prng(j+45)));
    let xx=108+dist*cos(th),yy=102+dist*sin(th)*.83+u*u*22;
    if(xx>117&&yy>53&&yy<137)continue;
    local(xx,yy,(1-u)*.95,()=>{
     path('M-3 -5L3 -9L2 5L-5 7Z',col('#69c9fc',.75),lightWind,.81);
     path('M-3 -5L2 5L-5 7Z',col(white,.67));
     if(j%3===0)star(-2,-4,6,sin(PI*f),white,.31)
    },(.56+prng(j+91)*.53),th+f*1.8)
   }
  }
  if(under){echo(108,102,2068,613,1.49);blastRing(118,151,2077,1.46);blastRing(120,151,2155,1.04)}
  else {gust(112,116,(t-2109)/531,1.42,17);if(!rad)slash(111,107,2041,-.6,.96)}
  traces(pulse(t,2379,2576,2736,2910),73,2);
  galeTrail(2385,2799,.95,144);
  spiral(X,142,pulse(t,2694,2914,3057,3363),58,-21,t*.009);
  if(under)blastRing(X,151,2867,.95);
  tail(pulse(t,2822,3029,3152,3466),.77);
 }
 function guard(){
   const held=i===16?pulse(t,112,247,964,1156):1-R(t,373,637);
   if(!held)return;
   const slam=i===22?pulse(t,-12,20,108,231):0;
   let cx=x-62+slam*2,cy=y-3;
   if(under){
    glow(cx+11,cy,53,windTone,.54*held);
    glow(x,139,47,fire,.13*held);
   }
   spiral(x,137,held*.87,62,28,t*.008);
   if(!under)local(cx,cy,held,()=>{
    const shape='M-6 -51 C-31 -33 -35 25 -7 49 Q19 35 22 0 Q19 -36 -6 -51Z';
    let fill=g.createLinearGradient(-26,-2,20,-2);
    fill.addColorStop(0,col(windTone,.56));fill.addColorStop(.62,col(sky,.15));fill.addColorStop(1,col(light,.03));
    path(shape,fill,col(windTone,.62),4);
    path(shape,null,lightWind,1.52);
    path('M-5 -50Q-45 -8 -7 48 Q-33 4 -5 -50Z',sky);
    path('M-3 -31L-16 7L-5 2L-8 22L9 -7L-1 -3L8 -28Z',fire,hot,.98);
    for(let j=0;j<2;j++){
     let v=t*.006+PI*j;
     ring(-3,0,29,48,light,1.44,v,v+1.21);
     star(29*cos(v)-3,48*sin(v),5,1,hot,.21)
    }
    bolt(-7,-45,-21,-12,.58,3,beat);
    bolt(-20,12,-7,46,.76,3,beat+1);
    if(slam){glow(-16,-3,29,light,slam);star(-16,-3,12,slam,white,.12)}
   },.7+held*.3-slam*.11,-.03);
   if(i===22)hit(165,rad?95:103,0,.78);
 }
 function heal(){
   let a=pulse(t,20,347,733,1227);
   if(!a)return;
   if(under){
    glow(x,105,67,'#45ffbd',.66*a);glow(x,148,42,'#aeff86',.62*a)
   }
   for(let j=0;j<3;j++){
    let z=mod(t/905+j/3,1);
    ring(x,151-111*z,51-z*6,8,col(j%2?'#77ffd8':'#ddffb7',sin(PI*z)*a*.79),1.33,under?PI:0,under?TAU:PI)
   }
   if(under)return;
   for(let j=0;j<13;j++){
    let u=mod((t-j*54)/773,1),xx=x+(j%2?-1:1)*(37+prng(j+31)*28)+sin(u*8+j)*5;
    if(j%3)cross(xx,148-112*u,3+3*prng(j),a*sin(PI*u));else star(xx,148-112*u,7,a*sin(PI*u),'#e9fff9',u)
   }
 }
 g.save();g.lineCap="round";g.lineJoin='round';
 const contact=at=>poseAtTime(i,at,rad);
 function cut(at,power,rot,alt=false){
   const q=contact(at);
   if(!under){
    slash(q.fx,q.fy+5,at,rot,power,alt);
    star(q.fx,q.fy,5.1,pulse(t,at-29,at,at+59,at+148),white,.3)
   }
   hit(q.fx,q.fy+5,at,power*.88)
 }
 if((i===0||t<0||t>=takes[i]?.span)&&![19,20,22].includes(i)){
   const a=mod(t,rad?1520:2180);
   tail(pulse(a,84,240,315,459)*.8+pulse(a,871,1036,1089,1300)*.63,.73);
   if(!under)star(tx,ty,4.8,pulse(a,378,457,497,616),hot,.26);
   if(rad)spiral(x,147,.52*pulse(a,188,351,555,809),46,-14,a*.007)
 }
 switch(i){
 case 0:break;
 case 1:{
   tail(pulse(t,11,93,137,230),.77);galeTrail(156,328,.77,116);
   const q=contact(340);
   if(!under){
    local(q.fx,q.fy,pulse(t,273,331,376,513),()=>{
     for(let d of [-1,1]){
      let h=d*(2+13*(1-R(t,273,353)));
      local(0,h,1,()=>{
       g.scale(1,d);path('M-18 -9Q-4 -17 16 -7L10 -4L6 4L1 -5L-4 2L-9 -8Z',light,hot,.84)
      })
     }
     bolt(-16,8,13,-11,.71,3,beat)
    },.93,-.27)
   }
   hit(q.fx,q.fy,340,.94);break
 }
 case 2:{
   const q=contact(186),a=pulse(t,161,188,329,384),z=C((t-186)/151);
   hold(q.mx,q.my,pulse(t,16,127,173,244),.69);
   if(!under)local(q.mx,q.my,a,()=>{
    let dx=(TX-q.mx)*z,dy=(TY-q.my)*z;
    glow(-3,0,18,light,.73);bolt(-3,0,dx,dy,1.52,6,beat,true);
    star(-4,0,6.2,1,white,.3);star(dx,dy,6,1,white,.46)
   });hit(TX,TY,340,.83);break
 }
 case 3:{
   galeTrail(190,335,.48,98);
   let q=contact(340);
   if(!under)local(q.fx,q.fy,pulse(t,263,340,367,519),()=>{
    for(let d of [-1,0,1])spark(-2,6*d,PI,24-abs(d)*5,1.19,sky,.96)
   });
   hit(q.fx,q.fy,340,.72);break
 }
 case 4:case 14:{
   let big=i===14;
   if(big){traces(pulse(t,111,200,270,392),42);tail(pulse(t,0,102,211,313),.84)}
   galeTrail(128,336,big?1.32:.84,114);
   if(under){
    blastRing(131,151,340,big?1.59:.93);
    if(big)echo(122,129,346,518,1.26)
   }else{
    blastRing(136,152,big?395:363,big?1.15:.68);
    if(big)for(let d of [-1,1])local(130,148,pulse(t,335,363,521,761),()=>{
     wire([[0,0],[d*27,2],[d*17,-4],[d*58,-5],[d*48,-1],[d*96,8]],1.26);
     bolt(d*18,-3,d*46,-42,.87,6,beat+d,true)
    })
   }
   hit(113,131,340,big?1.09:.76);
   break
 }
 case 5:case 10:{
   let b=i===10;
   galeTrail(153,335,.82,121);
   split(340,!b);
   if(!b){
    const q=contact(340);
    if(!under)local(0,0,pulse(t,267,339,375,516),()=>bolt(q.fx+17,q.fy+4,94,126,1.15,6,beat,true));
    cut(340,1.04,-.66)
   }else{
    if(!under){slash(116,95,322,-.65,1.09);slash(116,95,359,.72,1.05,true)}
    hit(114,99,340,.84)
   }
   break
 }
 case 6:{
   const q=contact(291),f=R(t,213,340),a=pulse(t,173,215,339,438);
   tail(pulse(t,0,105,181,279),.76);
   if(!under)local(q.fx,q.fy,a,()=>{
    const dx=(TX-q.fx)*f,dy=(TY-q.fy)*f;
    let ps=[];for(let n=0;n<21;n++)ps.push([dx*n/20,dy*n/20-sin(PI*n/20)*11*f]);
    stream(ps,1.85,sky,windTone,1);
    ring(dx,dy,9,9,sky,1.35);ball(dx,dy,3,white);star(dx,dy,7,1,light)
   });
   hit(TX,TY,340,.51);
   if(under)echo(TX,TY,340,399,.64);break
 }
 case 7:case 13:{
   airVoice(i===13);hit(TX,TY,340,i===13?1.02:.69);break
 }
 case 8:{
   traces(pulse(t,66,152,284,413),58,2);
   galeTrail(58,328,.81,119);cut(174,.73,-.43);cut(340,.94,.49,true);
   break
 }
 case 9:{
   tail(pulse(t,32,98,180,253));traces(pulse(t,145,218,350,478),55);
   galeTrail(164,341,1.19,178);galeTrail(516,712,.67,112);
   if(under){
    blastRing(X,151,169,.61);blastRing(168,151,426,.78);
    local(0,0,pulse(t,189,239,366,507),()=>{
     for(let d of [-1,1])bolt(X+50,104+d*19,x-43,92+d*21,.89,6,beat+d,true)
    })
   }else slash(113,100,340,.17,.88);
   hit(113,100,340,.9);speed(730,X);break
 }
 case 11:{
   spiral(x,y+30,pulse(t,59,158,444,644),54,47,t*.013);
   cutters();break
 }
 case 12:{
   hold(x,y,pulse(t,41,115,218,271),1);
   tail(pulse(t,25,145,221,325),1);
   if(!under)local(0,0,pulse(t,211,244,303,418),()=>{
    bolt(mx,my,149,-3,1.06,5,beat,true);star(mx,my,8,1,hot,.27)
   });
   thunder(340,1.04);hit(109,101,340,1.08);if(under)blastRing(103,151,364,1.02);break
 }
 case 15:skyline();break;
 case 16:case 22:guard();break;
 case 17:{
   if(!under)slash(219,96,0,-.34,.64);
   hit(216,101,0,.91);break
 }
 case 18:heal();break;
 case 19:{
   if(under){blastRing(X,151,404,.96);blastRing(X,151,1643,.85)}
   spiral(x,y+31,pulse(t,311,449,660,1008),62,53,t*.013);
   tail(pulse(t,214,418,600,752)*.79+pulse(t,874,967,1234,1435)+pulse(t,1624,1812,1932,2133)*.78,.83);
   if(!under){
    for(let j=0;j<14;j++){
     const q=mod(t/1043+prng(58+j),1),a=pulse(t,391,844,2258,2610)*sin(PI*q);
     star(x+(j%2?1:-1)*(55+27*prng(j)),146-q*131,3.6+4*prng(j+8),a,j%3?light:sky,q*1.57)
    }
    if(t>985)gust(x,y-8,(t-926)/549,1.18,14);
    star(mx-6,my-2,6,pulse(t,905,994,1194,1382),hot,.27)
   }
   break
 }
 case 20:{
   if(t<0)break;
   tail(.52*pulse(t,0,84,112,287)+.64*pulse(t,422,456,531,721)+.45*pulse(t,864,972,1001,1198)+.35*pulse(t,1253,1320,1411,1609),.74);
   if(under)blastRing(X,151,831,.73);
   if(!under){star(bx,by,5,pulse(t,1574,1650,1706,1810),light,.41);gust(x,147,(t-829)/521,.6,9)}
   break
 }
 case 21:{
   hold(x,y,pulse(t,23,106,171,253),.89);traces(pulse(t,152,248,379,482),68);
   galeTrail(159,360,1.01,152);let q=contact(340);
   if(under){echo(q.fx,q.fy,340,521,1.38);blastRing(x,151,543,.85)}
   else local(0,0,pulse(t,212,290,393,544),()=>{
     glow(fx,fy,17,fire,.73);ring(fx,fy,12,12,hot,1.5,.35,5.13);bolt(fx,fy,s.cx,s.cy,.88,4,beat)
   });
   hit(q.fx,q.fy,340,1.16);break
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
