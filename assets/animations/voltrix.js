// Voltrix • Standard and Radiant battle animation
window.ScanbornRemakes.register('Voltrix', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"name":"alert","rect":[3,3,405,442],"src":"std","size":0.2641975308641975,"mouth":[-42.272,-8.104],"tip":[-4.227,-70.983],"front":[-39.365,37.602],"back":[39.101,45],"tail":[52.575,-59.886],"core":[-25.891,-1.763],"pivot":[185,270.67289719626166],"edge":[-48.877,-71.511,57.859,45]},
  {"name":"coil","rect":[451,3,427,442],"src":"std","size":0.25995316159250587,"mouth":[-43.672,-4.911],"tip":[-4.419,-69.119],"front":[-44.452,37.461],"back":[35.094,45],"tail":[58.749,-53.262],"core":[-27.815,1.068],"pivot":[194,267.8918918918919],"edge":[-50.431,-69.639,60.309,45]},
  {"name":"leap","rect":[899,3,442,442],"src":"std","size":0.26018099547511314,"mouth":[-45.011,-3.133],"tip":[-4.683,-69.219],"front":[-41.369,37.455],"back":[35.645,45],"tail":[61.923,-52.048],"core":[-28.36,3.631],"pivot":[198,268.0434782608696],"edge":[-51.516,-69.74,63.224,45]},
  {"name":"snap","rect":[1347,3,426,442],"src":"std","size":0.26291079812206575,"mouth":[-44.169,-6.268],"tip":[-5.258,-70.418],"front":[-47.061,37.376],"back":[42.592,45],"tail":[58.892,-54.38],"core":[-28.657,1.357],"pivot":[195,269.8392857142857],"edge":[-51.268,-70.944,60.469,45]},
  {"name":"clamp","rect":[1795,3,420,442],"src":"std","size":0.2619047619047619,"mouth":[-42.429,-4.238],"tip":[-4.976,-69.976],"front":[-43.476,37.667],"back":[36.405,45],"tail":[58.405,-55.048],"core":[-26.19,2.833],"pivot":[190,269.1818181818182],"edge":[-49.762,-70.5,59.976,45]},
  {"name":"rake","rect":[3,451,415,442],"src":"std","size":0.26265060240963856,"mouth":[-42.812,-8.055],"tip":[-4.728,-70.304],"front":[-40.711,37.646],"back":[37.559,45],"tail":[57.783,-54.545],"core":[-26.79,-0.701],"pivot":[188,269.66972477064223],"edge":[-49.378,-70.829,59.359,45]},
  {"name":"brace","rect":[451,451,437,442],"src":"std","size":0.2608695652173913,"mouth":[-44.609,-4.826],"tip":[-3.13,-69.522],"front":[-42.783,37.435],"back":[38.087,45],"tail":[61.565,-53.348],"core":[-27.913,1.174],"pivot":[195,268.5],"edge":[-50.87,-70.043,62.87,45]},
  {"name":"shield","rect":[899,451,442,439],"src":"std","size":0.26018099547511314,"mouth":[-44.231,-4.434],"tip":[-3.382,-68.439],"front":[-43.19,37.455],"back":[36.946,45],"tail":[61.923,-50.747],"core":[-28.1,2.07],"pivot":[196,265.0434782608696],"edge":[-50.995,-68.959,63.744,45]},
  {"name":"recoil","rect":[1347,451,417,442],"src":"std","size":0.2637889688249401,"mouth":[-41.942,-5.12],"tip":[-3.693,-70.803],"front":[-44.053,37.614],"back":[35.612,45],"tail":[58.825,-56.031],"core":[-25.851,1.211],"pivot":[185,270.40909090909093],"edge":[-48.801,-71.331,60.935,45]},
  {"name":"proud","rect":[1795,451,405,442],"src":"std","size":0.2641975308641975,"mouth":[-42.007,-8.104],"tip":[-3.699,-70.983],"front":[-39.63,37.602],"back":[39.101,45],"tail":[52.575,-59.886],"core":[-25.891,-1.763],"pivot":[185,270.67289719626166],"edge":[-48.877,-71.511,57.859,45]},
  {"name":"cheer","rect":[3,899,438,442],"src":"std","size":0.2602739726027397,"mouth":[-45.027,-2.37],"tip":[-8.849,-69.26],"front":[-40.082,37.452],"back":[34.356,45],"tail":[60.123,-49.74],"core":[-29.151,4.658],"pivot":[199,268.10526315789474],"edge":[-51.795,-69.781,61.945,45]},
  {"name":"rest","rect":[451,899,442,380],"src":"std","size":0.2873303167420814,"mouth":[-49.133,5.061],"tip":[-2.299,-63.324],"front":[-47.122,36.955],"back":[39.652,45],"tail":[67.81,-42.636],"core":[-32.756,7.934],"pivot":[198,222.38582677165354],"edge":[-56.891,-63.898,69.821,45]},
  {"name":"charge","rect":[899,899,388,442],"src":"std","size":0.26288659793814434,"mouth":[-41.273,8.985],"tip":[-16.825,-70.407],"front":[-38.119,41.845],"back":[41.536,45],"tail":[50.211,-68.304],"core":[-24.448,7.933],"pivot":[189,269.82352941176475],"edge":[-49.686,-70.933,52.052,45]},
  {"name":"release","rect":[1347,899,442,371],"src":"std","size":0.2986425339366516,"mouth":[-52.86,-5.172],"tip":[20.009,-52.059],"front":[-37.032,42.014],"back":[59.729,45],"tail":[63.611,-64.602],"core":[-32.851,3.19],"pivot":[212,219.3181818181818],"edge":[-63.312,-65.498,68.389,45]},
  {"name":"jump","rect":[1795,899,420,442],"src":"std","size":0.2523809523809524,"mouth":[-42.4,-38.286],"tip":[14.89,-65.543],"front":[12.367,39.448],"back":[28.267,45],"tail":[55.524,-44.848],"core":[-30.033,-27.181],"pivot":[190,262.6981132075472],"edge":[-47.952,-66.3,57.795,45]},
  {"name":"dive","rect":[3,1347,403,442],"src":"std","size":0.2655086848635236,"mouth":[-39.03,31.459],"tip":[-9.824,-36.246],"front":[-33.985,45],"back":[-14.603,32.787],"tail":[42.481,-71.558],"core":[-20.71,21.37],"pivot":[184,271.51401869158883],"edge":[-48.854,-72.089,57.881,45]},
  {"name":"strike","rect":[451,1347,442,312],"src":"std","size":0.3167420814479638,"mouth":[-11.719,-2.828],"tip":[39.593,-51.923],"front":[-63.982,37.715],"back":[-60.498,18.077],"tail":[67.783,-13.281],"core":[-0.633,5.407],"pivot":[220,165.92857142857142],"edge":[-69.683,-52.557,70,45.95]},
  {"name":"landing","rect":[899,1347,442,425],"src":"std","size":0.2692307692307692,"mouth":[-36.346,33.423],"tip":[-12.654,-53.269],"front":[-19.385,45],"back":[11.846,45],"tail":[60.038,-67.808],"core":[-13.192,27.231],"pivot":[175,256.8571428571429],"edge":[-47.115,-69.154,71.615,45]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.2647058823529412,"mouth":[-41.294,-4.765],"tip":[-4.765,-69.088],"front":[-41.294,37.588],"back":[36.794,45],"tail":[57.971,-52.676],"core":[-25.412,1.324],"pivot":[205,267],"edge":[-48.706,-69.882,60.618,45]},
  {"name":"ready-stance","rect":[4,4,283,341],"src":"std2","size":0.355,"mouth":[-32.66,-12.155],"tip":[4.615,-72.505],"front":[-29.465,44.29],"back":[29.465,45],"tail":[58.22,-51.915],"core":[-15.265,-7.185],"pivot":[113,209.2394366197183],"edge":[-38.695,-72.86,58.22,45]},
  {"name":"ears-up","rect":[291,4,279,341],"src":"std2","size":0.355,"mouth":[-31.595,-35.23],"tip":[7.1,-72.505],"front":[-28.4,43.935],"back":[29.465,45],"tail":[59.285,-60.79],"core":[-17.75,-11.09],"pivot":[107,209.2394366197183],"edge":[-36.565,-72.86,59.285,45]},
  {"name":"light-step","rect":[574,4,307,319],"src":"std2","size":0.355,"mouth":[-30.175,-14.995],"tip":[34.08,-65.05],"front":[-17.04,40.03],"back":[28.755,45],"tail":[68.16,-39.49],"core":[-13.49,-6.83],"pivot":[110,187.2394366197183],"edge":[-37.63,-65.05,68.16,45]},
  {"name":"compressed","rect":[885,4,323,249],"src":"std2","size":0.361,"mouth":[-46.208,30.56],"tip":[10.83,-22.868],"front":[-23.826,44.278],"back":[-3.971,45],"tail":[56.316,-40.196],"core":[-24.548,29.838],"pivot":[148,119.34626038781163],"edge":[-51.984,-41.64,61.37,45]},
  {"name":"dash-bite","rect":[4,349,329,258],"src":"std2","size":0.387,"mouth":[-52.632,-0.666],"tip":[-1.161,-51.75],"front":[44.118,39.582],"back":[55.341,44.613],"tail":[63.081,-31.626],"core":[-30.186,7.074],"pivot":[162,137.72093023255815],"edge":[-61.146,-51.75,62.694,44.613]},
  {"name":"double-kick","rect":[337,349,336,235],"src":"std2","size":0.407,"mouth":[-7.733,-5.875],"tip":[26.048,-46.168],"front":[-67.562,7.963],"back":[-63.899,23.429],"tail":[63.085,-20.527],"core":[-2.442,6.335],"pivot":[176,120.43488943488943],"edge":[-70.004,-47.389,63.085,44.186]},
  {"name":"guard-up","rect":[677,349,327,266],"src":"std2","size":0.371,"mouth":[-23.002,0.109],"tip":[-2.226,-50.347],"front":[-44.52,43.516],"back":[43.036,45],"tail":[66.038,-37.362],"core":[-9.275,7.158],"pivot":[143,139.70619946091642],"edge":[-51.569,-50.347,66.409,45]},
  {"name":"volt-cast","rect":[1008,349,291,321],"src":"std2","size":0.358,"mouth":[-38.306,-35.908],"tip":[20.406,-66.338],"front":[-33.652,41.778],"back":[29.714,45],"tail":[54.416,-49.154],"core":[-21.838,-19.44],"pivot":[134,190.30167597765364],"edge":[-46.54,-66.696,54.416,45]},
  {"name":"tucked-leap","rect":[4,674,263,239],"src":"std2","size":0.405,"mouth":[-36.855,-8.055],"tip":[18.63,-48.555],"front":[-25.92,35.685],"back":[-7.695,44.595],"tail":[57.915,-21.825],"core":[-16.605,-0.36],"pivot":[115,123.8888888888889],"edge":[-44.955,-48.555,57.915,44.595]},
  {"name":"plunge","rect":[271,674,335,324],"src":"std2","size":0.355,"mouth":[-36.92,22.99],"tip":[-0.71,-36.65],"front":[-45.085,38.61],"back":[-34.435,44.645],"tail":[55.38,-65.405],"core":[-20.235,21.925],"pivot":[147,193.2394366197183],"edge":[-50.765,-67.18,64.965,44.645]},
  {"name":"cheer-up","rect":[610,674,277,349],"src":"std2","size":0.352,"mouth":[-16.192,-42.296],"tip":[12.32,-74.328],"front":[-31.328,42.888],"back":[28.864,45],"tail":[55.264,-47.576],"core":[-5.984,-22.232],"pivot":[115,216.1590909090909],"edge":[-39.072,-74.68,54.912,45]},
  {"name":"fallen","rect":[891,674,358,151],"src":"std2","size":0.36,"mouth":[-45.36,39.6],"tip":[-6.12,-6.12],"front":[-24.12,44.64],"back":[15.48,43.2],"tail":[65.52,-1.8],"core":[-14.04,35.64],"pivot":[150,22],"edge":[-52.56,-6.48,73.08,44.64]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-64.932,21.436],"tip":[-6.807,-39.307],"front":[-30.372,43.429],"back":[-19.375,45],"tail":[79.071,-31.453],"core":[-42.939,23.53],"pivot":[138,143.06451612903226],"edge":[-71.216,-40.355,81.166,45]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.543918918918919,"mouth":[-69.078,24.875],"tip":[0.544,-15.375],"front":[-25.564,45],"back":[-16.861,40.649],"tail":[81.588,-32.236],"core":[-40.794,25.419],"pivot":[139,136.26708074534162],"edge":[-74.517,-32.78,83.764,45]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.5709459459459459,"mouth":[-73.652,9.03],"tip":[13.703,-23.514],"front":[-22.838,45],"back":[-1.142,35.865],"tail":[85.071,-6.956],"core":[-45.105,14.169],"pivot":[139,131.18343195266272],"edge":[-78.22,-26.368,87.926,45]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.6047297297297297,"mouth":[-76.196,26.253],"tip":[18.142,-4.588],"front":[-39.307,45],"back":[-1.814,43.186],"tail":[89.5,3.274],"core":[-48.378,28.672],"pivot":[139,117.58659217877094],"edge":[-82.848,-8.821,93.128,45]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.597972972972973,"mouth":[-78.334,25.267],"tip":[17.341,-7.622],"front":[-38.868,43.206],"back":[-3.588,45],"tail":[87.902,-12.405],"core":[-49.034,28.855],"pivot":[139,123.74576271186442],"edge":[-81.922,-17.189,92.088,45.598]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.5743243243243243,"mouth":[-71.791,20.304],"tip":[16.655,-15.304],"front":[-14.932,45],"back":[4.595,32.365],"tail":[85,-19.324],"core":[-46.52,22.601],"pivot":[139,127.64705882352942],"edge":[-78.682,-22.196,88.446,45]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.543918918918919,"mouth":[-70.166,23.243],"tip":[-5.439,-27.341],"front":[-32.091,45],"back":[-20.125,45],"tail":[81.588,-25.166],"core":[-43.514,27.595],"pivot":[138,132.26708074534162],"edge":[-73.973,-28.429,84.307,45]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-63.929,25.368],"tip":[-12.584,-40.071],"front":[-20.639,45],"back":[-10.571,41.476],"tail":[73.997,-46.111],"core":[-38.257,24.361],"pivot":[139,149.60402684563758],"edge":[-68.963,-47.622,77.52,45.503]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.5033783783783784,"mouth":[-62.419,8.757],"tip":[9.564,-37.051],"front":[-35.236,43.49],"back":[-21.142,45],"tail":[74.5,-36.547],"core":[-40.27,17.314],"pivot":[138,140.60402684563758],"edge":[-68.459,-37.554,78.024,45]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.5135135135135135,"mouth":[-65.73,14.189],"tip":[-1.541,-40.243],"front":[-30.811,41.405],"back":[-21.568,45],"tail":[77.541,-33.054],"core":[-43.135,22.919],"pivot":[138,144.36842105263156],"edge":[-69.838,-41.784,79.595,45]},
  {"name":"cheer","rect":[2,602,296,296],"src":"rad","size":0.5304054054054054,"mouth":[-67.361,5.75],"tip":[-2.652,-42.517],"front":[-30.764,33.861],"back":[-19.625,45],"tail":[79.561,-18.649],"core":[-44.024,15.828],"pivot":[138,146.1592356687898],"edge":[-72.135,-44.108,82.213,45.53]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.6047297297297297,"mouth":[-78.615,37.139],"tip":[-12.095,-8.216],"front":[-64.101,42.581],"back":[-40.517,45],"tail":[90.709,21.416],"core":[-50.193,32.301],"pivot":[139,117.58659217877094],"edge":[-82.848,-8.821,93.128,45]},
  {"name":"charge","rect":[602,602,296,296],"src":"rad","size":0.5,"mouth":[-65.5,12],"tip":[-4.5,-47],"front":[-31,41.5],"back":[-21,45],"tail":[76,-36],"core":[-40.5,22],"pivot":[137,151],"edge":[-67.5,-48.5,78,45]},
  {"name":"release","rect":[902,602,296,296],"src":"rad","size":0.5641891891891891,"mouth":[-70.524,20.176],"tip":[17.49,-15.932],"front":[-28.209,45],"back":[-20.311,41.615],"tail":[85.757,-13.676],"core":[-45.699,22.432],"pivot":[138,130.23952095808383],"edge":[-76.73,-25.524,87.449,45]},
  {"name":"jump","rect":[1202,602,296,296],"src":"rad","size":0.543918918918919,"mouth":[-69.078,0.399],"tip":[21.757,-18.639],"front":[-34.267,42.28],"back":[-10.334,45],"tail":[81.044,-4.497],"core":[-44.601,15.628],"pivot":[139,136.26708074534162],"edge":[-74.517,-32.236,83.764,45]},
  {"name":"dive","rect":[2,902,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-64.409,31.385],"tip":[14.139,-27.787],"front":[-60.22,45],"back":[-0.524,33.48],"tail":[79.071,-50.828],"core":[-36.655,25.625],"pivot":[139,153.06451612903226],"edge":[-71.74,-51.351,80.642,45.524]},
  {"name":"strike","rect":[302,902,296,296],"src":"rad","size":0.581081081081081,"mouth":[-75.541,20.595],"tip":[20.338,-7.297],"front":[-68.568,36.284],"back":[-9.878,45],"tail":[87.743,-25.311],"core":[-48.23,24.081],"pivot":[139,132.5581395348837],"edge":[-79.608,-27.635,89.486,45]},
  {"name":"landing","rect":[602,902,296,296],"src":"rad","size":0.5371621621621622,"mouth":[-69.831,28.348],"tip":[16.652,-6.568],"front":[-20.949,45],"back":[-12.892,41.24],"tail":[82.186,-38.26],"core":[-41.361,29.422],"pivot":[138,141.22641509433964],"edge":[-73.054,-38.797,83.26,45.537]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.5405405405405406,"mouth":[-71.351,18.514],"tip":[-5.405,-35.541],"front":[-32.432,43.378],"back":[-21.622,45],"tail":[82.162,-25.811],"core":[-45.405,27.703],"pivot":[138,139.75],"edge":[-73.514,-36.622,83.784,45]},
  {"name":"ready-stance","rect":[4,4,294,333],"src":"rad2","size":0.358,"mouth":[-33.294,9.916],"tip":[14.678,-70.634],"front":[-25.776,44.284],"back":[6.802,45],"tail":[62.292,-54.882],"core":[-14.678,16.36],"pivot":[113,202.30167597765364],"edge":[-39.022,-70.992,63.008,45]},
  {"name":"ears-up","rect":[302,4,282,332],"src":"rad2","size":0.358,"mouth":[-32.578,-21.946],"tip":[21.122,-70.276],"front":[-28.998,43.926],"back":[6.086,45],"tail":[60.86,-60.61],"core":[-12.53,-0.824],"pivot":[104,201.30167597765364],"edge":[-35.8,-70.634,61.934,45]},
  {"name":"light-step","rect":[588,4,321,301],"src":"rad2","size":0.358,"mouth":[-41.17,2.398],"tip":[31.862,-59.178],"front":[-26.492,43.568],"back":[6.444,45],"tail":[64.082,-42.352],"core":[-18.258,10.99],"pivot":[136,170.30167597765364],"edge":[-47.256,-59.536,64.44,45]},
  {"name":"compressed","rect":[913,4,329,240],"src":"rad2","size":0.36,"mouth":[-46.08,29.16],"tip":[27.72,-30.96],"front":[-23.04,44.64],"back":[12.24,45],"tail":[63,-28.8],"core":[-24.48,29.88],"pivot":[149,110],"edge":[-52.2,-38.16,63,45]},
  {"name":"dash-bite","rect":[4,341,332,219],"src":"rad2","size":0.389,"mouth":[-49.403,19.326],"tip":[17.116,-33.578],"front":[-58.739,34.886],"back":[-42.401,38.776],"tail":[62.24,-37.079],"core":[-30.342,15.047],"pivot":[164,99.31876606683805],"edge":[-62.24,-37.079,63.407,44.611]},
  {"name":"double-kick","rect":[340,341,336,277],"src":"rad2","size":0.389,"mouth":[-19.061,-3.236],"tip":[43.179,-59.252],"front":[-63.796,6.878],"back":[-59.906,22.049],"tail":[61.073,-41.358],"core":[-8.558,5.711],"pivot":[172,157.31876606683807],"edge":[-65.352,-59.641,61.851,44.611]},
  {"name":"guard-up","rect":[680,341,331,276],"src":"rad2","size":0.366,"mouth":[-24.522,1.08],"tip":[13.176,-51.624],"front":[-41.358,44.268],"back":[36.6,45],"tail":[68.076,-52.356],"core":[-12.444,10.596],"pivot":[134,148.04918032786884],"edge":[-47.58,-52.722,70.272,45]},
  {"name":"volt-cast","rect":[1015,341,324,322],"src":"rad2","size":0.361,"mouth":[-43.681,-11.677],"tip":[-1.083,-67.271],"front":[-45.125,43.556],"back":[32.851,45],"tail":[61.009,-55.358],"core":[-23.104,-3.013],"pivot":[148,191.34626038781164],"edge":[-51.984,-67.993,61.731,45.361]},
  {"name":"tucked-leap","rect":[4,667,291,268],"src":"rad2","size":0.38,"mouth":[-39.52,11.18],"tip":[29.26,-53.42],"front":[-25.08,28.66],"back":[-8.74,31.32],"tail":[62.32,-36.7],"core":[-17.1,15.36],"pivot":[122,145.57894736842104],"edge":[-44.84,-53.8,62.32,44.62]},
  {"name":"plunge","rect":[299,667,334,312],"src":"rad2","size":0.355,"mouth":[-34.08,29.38],"tip":[6.39,-55.82],"front":[-49.7,40.74],"back":[-28.4,44.645],"tail":[62.835,-42.685],"core":[-20.59,24.055],"pivot":[149,181.2394366197183],"edge":[-51.475,-62.92,63.9,44.29]},
  {"name":"cheer-up","rect":[637,667,307,336],"src":"rad2","size":0.359,"mouth":[-16.873,-33.262],"tip":[20.822,-72.034],"front":[-39.49,43.923],"back":[19.027,45],"tail":[61.748,-47.622],"core":[-6.462,-15.312],"pivot":[126,205.6518105849582],"edge":[-43.798,-72.393,63.184,45]},
  {"name":"fallen","rect":[948,667,348,168],"src":"rad2","size":0.364,"mouth":[-39.312,38.084],"tip":[36.764,-4.868],"front":[-25.116,40.268],"back":[5.824,39.176],"tail":[25.48,42.816],"core":[-20.748,27.892],"pivot":[152,40.373626373626365],"edge":[-53.872,-13.24,69.524,44.636]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=253,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Static Nip","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Volt Spark","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Arc Pursuit","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Static Dash","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Lightning Surge","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Static Spring","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Static Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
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
// Each clip has a complete drawing on every tick. The feet stay at y=151
// until a take-off. Legs, ears and tails are never stretched by the renderer.
move(1,1065,[19,45,21,105,22,163,2,213,23,310,3,340,4,430,22,524,27,689,22,786,21,899,20,1016,19],
 [142,339,170,14],[482,703,X,19]);
move(2,1110,[19,42,20,88,12,164,26,377,13,487,21,598,19,719,20,922,19]);
move(3,796,[19,62,21,139,22,208,2,293,23,409,2,501,22,587,21,669,19],
 [171,333,171,8],[414,547,X,11]);
move(4,1224,[19,47,21,106,22,156,14,192,27,262,28,340,17,443,22,560,21,638,27,804,22,889,21,1045,19],
 [135,340,150,26],[601,820,X,19]);
move(5,1130,[19,46,20,105,22,177,2,227,27,306,24,406,27,480,22,645,2,763,22,890,21,1007,19],
 [160,465,164,28],[591,782,X,15]);
move(6,919,[19,88,21,174,22,244,20,309,26,389,21,512,20,661,19,808,21,891,19],
 [216,411,235,7],[455,580,X,4]);
move(7,1211,[19,52,21,108,12,161,26,422,20,555,21,717,19,897,20,1092,19]);
move(8,1393,[19,47,22,105,2,158,23,216,27,298,24,405,27,492,22,575,20,789,21,894,27,1046,22,1147,21,1290,19],
 [79,199,175,9],[204,480,160,25],[857,1061,X,23]);
move(9,1053,[19,54,21,117,22,185,2,222,23,323,16,416,17,549,22,646,2,790,22,931,19],
 [181,415,165,12],[599,801,X,13]);
move(10,1211,[19,74,21,124,22,167,14,233,27,294,24,421,28,505,17,651,22,720,27,881,22,989,21,1125,19],
 [156,502,165,24],[702,922,X,15]);
move(11,1151,[19,44,20,78,12,110,26,184,12,237,26,313,12,366,26,526,13,647,21,820,20,953,19]);
move(12,1491,[19,46,21,97,22,149,12,214,26,489,13,616,22,735,21,896,20,1041,19,1178,21,1311,19]);
move(13,1337,[19,49,20,109,12,178,26,557,20,705,21,809,19,983,20,1178,19]);
move(14,1505,[19,42,21,76,22,130,14,176,27,249,28,340,17,592,22,722,21,837,27,1093,22,1270,21,1391,19],
 [101,340,148,51],[807,1117,X,30]);
// Power Strike has a dedicated spring into a held, double-foot kick.
move(21,1308,[19,55,21,112,22,178,14,240,27,292,24,473,27,564,17,736,22,821,2,919,27,1028,22,1124,21,1222,19],
 [161,570,161,37],[777,1034,X,19]);
move(15,3763,[19,122,21,260,20,390,22,826,14,1037,27,1276,23,1473,27,1665,28,1825,24,2136,17,2310,22,2407,14,2520,27,2717,28,2864,22,2990,20,3227,21,3383,19,3527,20,3679,19]);
move(16,1477,[19,66,21,126,22,242,25,985,22,1144,21,1307,19]);
move(22,1141,[25,192,22,324,25,475,22,616,21,802,20,974,19]);
move(17,934,[8,151,22,328,21,496,19,652,20,844,19],[0,171,268,8],[286,457,X,6]);
move(18,1366,[19,85,21,178,20,446,29,708,20,894,19,1077,21,1298,19]);
move(19,2706,[19,94,20,209,21,307,22,424,14,583,27,754,14,875,22,955,29,1632,20,1855,29,2250,20,2467,29],
 [385,884,X,31]);
move(20,2840,[8,165,21,318,17,462,22,820,30],[0,155,265,6],[235,398,X,1]);
function idle(t,rad){
 const u=mod(t+(rad?62:0),2120);
 return poseAt([19,244,20,548,19,860,21,1038,19,1310,20,1555,19,1713,21,1882,19],u)
}
function poseAtTime(i,t,rad){
 let clip=takes[i],sheet=rad?atlas.rad:atlas.std,k=19,x=X,y=Y;
 if(i===22&&t<0)k=25;
 else if(!clip||t<0||t>=clip.span&&i!==19&&i!==20){
  k=idle(t<0?t:i===0?t:t-clip.span,rad);
 }else{
  k=poseAt(clip.poses,t);
  for(const [a,b,x2,h] of clip.arcs){
   if(t<=a)break;
   if(t>=b){x=x2;continue}
   const f=C((t-a)/(b-a));
   x=mix(x,x2,.56*f+.44*step(f));y-=h*4*f*(1-f);break
  }
  if(i===5||i===10||i===21){const cross=i===5?465:i===10?502:570;const lift=R(t,157,352)*(1-R(t,352,cross));x-=lift*(i===5?17:i===10?23:30)}
  if(i===3||i===8){const q=i===3?340:189;y-=pulse(t,q-64,q-19,q+23,q+79)*(rad?21:13)}
  if(rad&&k===14)k=27;
  if(rad&&k===12)k=22;
  if(rad&&k===13)k=21;
  if(rad&&i===1&&[3,4].includes(k)){x+=20*pulse(t,260,332,390,457);y-=12*pulse(t,260,332,390,457)}
  if(i===22)x+=8*pulse(t,0,65,136,343);
  if(i===15){
   let rise=C((t-815)/702),cruise=R(t,915,1686),d=C((t-1605)/445);
   const kick=R(t,1835,2047),land=R(t,2050,2149);
   const rebound=C((t-2365)/499),u=step(rebound);
   y=Y-72*(1-(1-rise)**2)+53*d*d+19*land-39*4*rebound*(1-rebound);
   x=X+10*R(t,807,1191)-48*cruise-57*(.48*d+.52*d*d)-8*kick+(X-154)*u;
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

const silhouettes=new WeakMap();
// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#fffddb','#ffed78','#ffc320','#e26d12','#713819'],
 ['#ffffff','#f3ffdf','#c3ff4d','#82ec28','#268944','#13434d']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#e4f0ff':'#fff291',mist=rad?'#bcfbff':'#fff2a6';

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
 function rush(){
   let X=poseAtTime(11,135,rad).mx,Y=poseAtTime(11,135,rad).my;
   if(under)hold(X-1,Y,pulse(t,0,80,130,170),.6);
   for(let j=0;j<3;j++){
    const at=135+125*j;
    const a=pulse(t,at-22,at,at+12,at+63);
    if(!under){
      glow(X,Y,16,light,.63*a);star(X,Y,9,a,trim,.17);
    }
   }
    for(let j=0;j<3;j++){
     const st=135+j*125,end=340+j*125;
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
    ctx.globalCompositeOperation='source-in';ctx.fillStyle=rad?'#e2efff':'#ffbe14';ctx.fillRect(0,0,w,h);silhouettes.set(p,buf)
   }
   local(r.x,r.y,a*(i===15&&t>1900&&t<2200?R(t-j*delay,1810,1840):1)*.34*(1-j/(n+.9)),()=>{g.drawImage(buf,-px*p.size,-py*p.size,w*p.size,h*p.size)});
  }
 }
 function brightFeet(a){
  if(!a||s.k!==24)return;
  if(under){glow(fx,fy,29,fire,a);glow(backX,backY,22,light,a);return}
  for(let [u,v] of [[fx,fy],[backX,backY]])local(u,v,a,()=>{
    glow(1,0,9,light,.7);bolt(15,-6,1,-4,.75,2,Math.floor(t/61));bolt(0,-4,-2,5,.78,2,1);
    star(0,-4,4,.9,white)
  })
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
    for(let d of (i===8?[1]:[-1,1]))local(x0+60*d,111-u*55,a,()=>{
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
 function waves(big){
  let start=186,r=poseAtTime(i,start,rad),ax=r.mx-3,ay=r.my;
  hold(ax,ay,pulse(t,82,152,187,258),.62);
  if(under)return;
  let a=pulse(t,163,193,big?460:317,big?596:408);
  star(ax,ay,9,a,hot,.22);
  if(big)local(0,0,a,()=>{
    let pts=[];
    for(let n=0;n<64;n++){let q=n/63,v=Math.min(q,C((t-start)/154)),xx=mix(ax,TX,v),yy=mix(ay,TY,v)+sin(v*32-t*.035)*sin(PI*v)*9;pts.push([xx,yy])}
    wire(pts,1.11)
  });
  for(let j=0;j<(big?5:3);j++){
   let u=(t-start-j*(big?55:45))/154;if(u<0||u>1.61)continue;
   local(mix(ax,TX,u),mix(ay,TY,u),pulse(u,0,.16,.8,1.61),()=>{
    let h=7+u*(big?36:19);
    ring(0,0,h*.43,h,fire,3);
    ring(0,0,h*.43,h,white,1.15);
    ring(2,0,h*.43+2,h+4,light,1.1,1.99,4.25)
   },1,Math.atan2(TY-ay,ax-TX)*-1)
  }
 }
 function spring(){
  // A helical current winds around the feet, then extends on takeoff.
  const a=pulse(t,254,612,1015,1240);
  if(a){
   const windup=R(t,275,720),release=R(t,807,1190),h=31-17*windup+56*release;
   const highX=mix(X,x,release),loops=2.25+1.45*windup,r=43+4*windup-10*release;
   if(under){
    glow(X,144-h*.38,71,fire,.54*a);
    ring(X,151,50,10,col(light,a),1.8);ring(X,151,55,12,col(fire,a),1);
    for(let j=0;j<10;j++){
     const q=mod(t/524+prng(j+281),1),axis=j*3.951,xx=X+cos(axis)*(r+13),yy=151+sin(axis)*8-q*36;
     spark(xx,yy,-1.57,11-q*5,1.2,j%2?light:white,a*sin(q*PI))
    }
   }
   local(0,0,a*(under?1:.58+.42*release),()=>{
    let trace=[];
    for(let n=0;n<=190;n++){
     let q=n/190,ph=TAU*q*loops+t*.008,xx=mix(X,highX,q)+cos(ph)*r,yy=151-h*q+sin(ph)*7;
     if((sin(ph)<0)===under)trace.push([xx,yy]);
     else if(trace.length){wire(trace,.98);trace=[]}
    }
    wire(trace,.98);
    if(!under)for(let sign of [-1,1]){
     const seed=Math.floor(t/64)+sign;
     let u=X+sign*r;
     bolt(u,151,highX+sign*(r-7),146-h*.91,.85,5,seed)
    }
   })
  }
  tail(pulse(t,140,395,1012,1541),1);
  traces(pulse(t,823,1069,1220,1532),86,3);
  wind(811,1300,1.13,223);
  if(under){
   blastRing(X,151,823,1.06);
   echo(x,y,1366,517,1.47);
  }
  const charge=pulse(t,1220,1510,1721,1844);
  if(charge){
   const seed=Math.floor(t/72);
   local(x,y,charge,()=>{
    for(let j=0;j<3;j++){
     let r=60-j*4,th=t*.004+j*TAU/3;
     if((sin(th+.53)<0)!==under)continue;
     let pts=[];for(let k=0;k<9;k++){let d=th+k*.125,m=r+prng(j*31+k+seed)*9;pts.push([cos(d)*m,sin(d)*m*.81])}
     wire(pts,.8);star(pts[0][0],pts[0][1],6,1,white,.27);
    }
   })
  }
  traces(pulse(t,1637,1862,1990,2187),73,3);
  wind(1599,2050,1.21,252);
  brightFeet(pulse(t,1806,1889,2080,2151));
  if(under&&t>1690&&t<2071){
    const p=poseAtTime(i,t-154,rad);
    local(0,0,pulse(t,1690,1895,2030,2071),()=>bolt(bx,by,p.bx,p.by,1.27,6,Math.floor(t/52)))
  }
  thunder(2050,1.28);
  hit(92,105,2050,1.38);
  if(under){
   echo(96,102,2069,514,1.62);
   blastRing(136,151,2102,1.58)
  }else{
   blastRing(133,151,2155,1.02);
   gust(112,120,(t-2130)/498,1.2,18)
  }
  traces(pulse(t,2365,2535,2731,2896),79,2);
  wind(2386,2828,.85,129);
  if(under){blastRing(145,151,2365,.92);blastRing(X,151,2864,.96)}
  tail(pulse(t,2829,3002,3178,3429),.91);
  speed(3060,X)
 }
 function protection(){
   let guard=i===16,a=guard?pulse(t,129,306,918,1152):1-R(t,375,643);
   const slam=guard?0:pulse(t,-15,24,111,285),tick=Math.floor(t/78);
   const u=x-58+slam*2,v=105;
   if(!a)return;
   if(under){
    glow(u+12,v,56,fire,.57*a);glow(x,140,42,fire,a*.21);
    ring(x,149,55,11,col(light,a*.86),1.3);
    for(let n=0;n<6;n++)spark(x-40+prng(n)*80,147-52*mod(t/652+prng(n+7),1),-1.57,7,.8,light,a*.9)
   }else local(u,v,a,()=>{
    const d='M-1 -46L22 -35L19 -4Q16 24 0 42Q-21 25 -24 -7L-25 -33Z';
    let grad=g.createLinearGradient(-24,0,21,0);
    grad.addColorStop(0,col(fire,.49));grad.addColorStop(.48,col(light,.17));grad.addColorStop(1,col(light,.04));
    path(d,grad,col(fire,.52),4.3);path(d,null,hot,1.5);
    path('M-17 -23L-16 4Q-13 18 -3 27M-14 -31L-2 -37L9 -33',null,light,1.9);
    path('M0 -24L-11 3L-3 0L-6 20L8 -7L0 -4L9 -24Z',light,white,.9);
    bolt(-1,-45,-24,-22,.6,3,tick);bolt(-18,10,0,41,.74,3,tick+1);star(-1,-44,6,.95,hot);
    if(slam>0){glow(-8,0,31,hot,slam);star(-17,-4,18,slam,white,.15)}
   },.7+.3*a-.09*slam,-.05);
   if(!guard){hit(175,99,0,.82);if(!under)gust(184,94,t/335,.8)}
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
 g.save();g.lineCap='round';g.lineJoin='round';
 const phase=Math.floor(t/59),flick=mod(t+(rad?62:0),2120);
 if((i===0||t<0||t>=takes[i]?.span)&&![19,20,22].includes(i)){
  tail(pulse(flick,142,269,362,553)*.96+pulse(flick,1212,1330,1384,1522),.72);
  if(!under){
   const a=pulse(flick,855,925,956,1078);
   star(tx,ty,6,a,hot,.56);star(fx,fy,4,a,hot,.21)
  }
 }
 switch(i){
  case 0:break;
  case 1:{
   tail(pulse(t,11,100,137,255),.65);
   wind(169,318,.83,87);
   let target=poseAtTime(1,340,rad);
   hit(target.mx-3,target.my,340,.83);
   if(!under){
    let z=pulse(t,276,315,365,511),h=12*(1-R(t,294,356));
    local(target.mx-7,target.my,z,()=>{
     for(const sign of [-1,1]){g.save();g.scale(1,sign);g.translate(0,-h);
      path('M-18 -10Q-6 -17 14 -8L7 -5L5 3L0 -5L-5 1L-8 -7Z',light,white,1);g.restore()
     }
     bolt(-18,-13,1,13,.8,3,phase)
    },.88,-.14)
   }
   break
  }
  case 2:{
   const z=pulse(t,145,196,331,424),u=C((t-182)/158);
   let r=poseAtTime(2,186,rad);
   hold(r.mx,r.my,pulse(t,0,97,183,223),.66);
   if(!under)local(r.mx,r.my,z,()=>{
    glow(0,0,20,light,.85);
    bolt(-2,0,(TX-r.mx)*u,(TY-r.my)*u,1.48,6,phase,true);
    star(-2,0,8,1,hot,.24)
   });
   hit(TX,TY,340,.89);
   break
  }
  case 3:{
   wind(188,335,.68,103);
   let a=poseAtTime(i,340,rad),xx=rad?a.fx:a.x-56,yy=rad?a.fy:a.y+18;
   if(!under){slash(xx,yy,340,-.03,.59);star(xx,yy,8,pulse(t,294,344,375,453),hot,.32)}
   hit(xx,yy,340,.71);
   break
  }
  case 4:case 14:{
   let big=i===14;
   if(big){traces(pulse(t,105,197,291,399),37);tail(pulse(t,34,104,234,329));wind(126,331,1.18,101)}
   else wind(144,330,.88,92);
   if(under){blastRing(139,151,340,big?1.63:1.02);if(big)echo(119,129,342,580,1.47)}
   else{
    blastRing(141,151,big?408:363,big?1.18:.69);
    if(big)for(let k of [-1,1])local(132,149,pulse(t,330,360,460,733),()=>{
     wire([[0,0],[k*36,-6],[k*29,0],[k*67,6],[k*59,9],[k*87,12]],1.2)
    })
   }
   hit(114,133,340,big?1.21:.89);break
  }
  case 5:case 10:case 21:{
   const big=i===21,br=i===10,q=poseAtTime(i,340,rad),a=(q.fx+q.x+q.p.back[0])/2,b=(q.fy+q.y+q.p.back[1])/2;
   if(!big)split(340,!br);
   if(big){traces(pulse(t,169,284,376,523),61,2);hold(x,y,pulse(t,42,134,195,277),1.08)}
   wind(164,345,big?1.13:.77,123);brightFeet(pulse(t,268,315,379,480));
   if(br&&!under){slash(a,b,336,-.59,.97);slash(a,b,365,.71,.98,true)}
   if(big&&under)echo(a,b,340,514,1.34);
   hit(a,b,340,big?1.21:.94);
   if(big&&under)blastRing(x,151,565,.89);
   break
  }
  case 6:{
   let start=poseAtTime(6,174,rad),u=C((t-174)/166),endX=mix(start.bx,TX,u),endY=mix(start.by,TY,u)-sin(PI*u)*36;
   tail(pulse(t,0,124,170,244));
   if(under){
    let z=pulse(t,159,184,336,387);
    local(0,0,z,()=>{
     let points=[];
     for(let j=0;j<=16;j++){let f=u*j/16;points.push([mix(start.bx,TX,f),mix(start.by,TY,f)-sin(PI*f)*36])}
     wire(points,.75);
     ring(endX,endY,10,10,light,1.2);ball(endX,endY,4,hot);glow(endX,endY,19,fire,.96);
    });
    echo(TX,TY,340,455,.76)
   }hit(TX,TY,340,.62);break
  }
  case 7:case 13:{
   let big=i===13;
   waves(big);hit(TX,TY,340,big?1.16:.77);
   if(big&&under){echo(TX,TY,354,488,1.28);echo(TX,TY,481,501,1.47)}
   break
  }
  case 8:{
   traces(pulse(t,98,177,289,438),53,2);wind(79,320,.85,94);
   brightFeet(pulse(t,272,323,374,436));
   if(!under){slash(118,102,189,-.27,.82);slash(109,99,340,.26,.96,true)}
   hit(118,107,189,.57);hit(108,98,340,.9);speed(700,160);break
  }
  case 9:{
   tail(pulse(t,18,158,211,327));traces(pulse(t,173,245,354,496),52);
   wind(178,352,1.21,159);wind(570,796,.69,90);
   if(under){blastRing(X,151,189,.68);blastRing(165,151,423,.85);
    local(0,0,pulse(t,186,257,373,485),()=>{
     for(let k of [-1,1])bolt(296,109+k*12,x-38,113+k*17,.86,6,phase+k,true)
    })
   }else slash(126,124,337,.21,.93);
   hit(124,125,340,.97);break
  }
  case 11:rush();break;
  case 12:{
   split(340,true);tail(pulse(t,44,150,205,313),.82);
   hold(mx,my,pulse(t,108,209,256,338),.62);
   if(!under)local(0,0,pulse(t,203,246,297,415),()=>{
    bolt(mx,my,143,-5,1.1,6,phase,true);star(mx,my,8,1,hot)
   });
   thunder(340);hit(112,101,340,1.16);break
  }
  case 15:spring();break;
  case 16:case 22:protection();break;
  case 17:{
   if(!under){slash(226,98,0,-.45,.84);star(222,104,13,pulse(t,-20,0,54,168),white)}
   hit(222,106,0,.92);break
  }
  case 18:heal();break;
  case 19:{
   if(under){blastRing(x,151,415,.95);blastRing(x,151,885,.93)}
   tail(pulse(t,201,420,630,803)*.77+pulse(t,903,1004,1140,1414)+pulse(t,1821,1919,2089,2226),.8);
   if(!under){
    for(let j=0;j<12;j++){
      let q=mod((t-401)/1180+prng(j+61),1),a=pulse(t,411,879,2284,2687)*sin(q*PI);
      star(x+cos(j*2.4)*(62+17*prng(j)),147-q*125,3+prng(j+98)*5,a,j%3?light:white,q*1.72)
    }
    star(mx-5,my-4,7,pulse(t,952,1083,1255,1482),hot,.18)
   }break
  }
  case 20:{
   if(t<0)break;
   tail(.65*pulse(t,12,54,119,313)+.55*pulse(t,489,535,617,747)+.54*pulse(t,865,972,1002,1186)+.41*pulse(t,1322,1384,1417,1621),.74);
   if(under)blastRing(X,151,820,.67);
   if(!under){star(bx,by,5,pulse(t,1585,1678,1711,1888),light,.48);gust(x,146,(t-820)/441,.48,9)}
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
