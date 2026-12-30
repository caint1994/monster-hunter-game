// Abyssalord • Standard and Radiant battle animation
window.ScanbornRemakes.register('Abyssalord', function(images){
'use strict';
const atlas={std:[
  {"name":"alert","rect":[3,3,442,379],"src":"std","size":0.30995475113122173,"mouth":[-58.271,-16.061],"tip":[-62.301,-42.407],"front":[0.93,45],"back":[45.873,38.181],"tail":[66.02,-71.233],"core":[10.848,-21.64],"pivot":[222,232.8175182481752],"edge":[-68.81,-72.163,67.88,45]},
  {"name":"coil","rect":[451,3,442,317],"src":"std","size":0.3235294117647059,"mouth":[-53.706,18.471],"tip":[-65.353,-4.176],"front":[0.971,45],"back":[48.529,40.147],"tail":[65.676,-56.265],"core":[13.912,-3.206],"pivot":[224,176.9090909090909],"edge":[-72.471,-57.235,70.206,45]},
  {"name":"leap","rect":[899,3,442,205],"src":"std","size":0.35294117647058826,"mouth":[-66.353,17.824],"tip":[-68.471,-4.059],"front":[-6,45],"back":[61.765,34.765],"tail":[81.882,-20.647],"core":[-2.824,7.235],"pivot":[208,76.50000000000001],"edge":[-73.412,-27,82.235,45]},
  {"name":"snap","rect":[1347,3,442,308],"src":"std","size":0.3416289592760181,"mouth":[-47.828,-14.785],"tip":[-61.493,-41.432],"front":[-21.523,45],"back":[56.027,42.267],"tail":[66.618,-46.898],"core":[13.324,-13.76],"pivot":[236,175.27814569536423],"edge":[-80.624,-59.88,70.034,45]},
  {"name":"clamp","rect":[1795,3,442,300],"src":"std","size":0.3416289592760181,"mouth":[-58.077,-9.319],"tip":[-64.568,-38.016],"front":[-23.914,45],"back":[58.419,39.192],"tail":[66.618,-49.631],"core":[8.882,-15.81],"pivot":[237,167.27814569536423],"edge":[-80.966,-57.147,69.692,45]},
  {"name":"rake","rect":[3,451,442,294],"src":"std","size":0.3393665158371041,"mouth":[-43.439,-10.995],"tip":[-53.959,-32.715],"front":[-5.09,45],"back":[51.244,39.231],"tail":[63.801,-51.38],"core":[14.593,-13.71],"pivot":[240,160.4],"edge":[-81.448,-54.434,68.213,45]},
  {"name":"brace","rect":[451,451,442,324],"src":"std","size":0.3190045248868778,"mouth":[-51.041,23.308],"tip":[-65.715,-6.041],"front":[-7.018,45],"back":[53.593,37.982],"tail":[60.292,-57.081],"core":[14.355,-5.722],"pivot":[237,181.93617021276594],"edge":[-75.604,-58.038,65.077,45]},
  {"name":"shield","rect":[899,451,442,344],"src":"std","size":0.3190045248868778,"mouth":[-49.765,0.339],"tip":[-66.672,-22.629],"front":[-71.776,7.357],"back":[41.471,45],"tail":[61.887,-63.462],"core":[14.355,-12.421],"pivot":[235,201.93617021276594],"edge":[-74.966,-64.419,65.715,45]},
  {"name":"recoil","rect":[1347,451,442,410],"src":"std","size":0.2850678733031674,"mouth":[-41.62,-31.683],"tip":[-40.765,-54.489],"front":[-6.271,45],"back":[45.326,36.163],"tail":[59.009,-44.796],"core":[13.968,-14.294],"pivot":[227,251.14285714285714],"edge":[-64.71,-71.593,61.005,45]},
  {"name":"proud","rect":[1795,451,442,389],"src":"std","size":0.3031674208144796,"mouth":[-49.113,-38.068],"tip":[-55.783,-54.439],"front":[-0.303,45],"back":[47.9,36.814],"tail":[68.213,-68.688],"core":[12.733,-22.91],"pivot":[212,239.56716417910448],"edge":[-64.271,-72.629,69.425,45]},
  {"name":"cheer","rect":[3,899,437,442],"src":"std","size":0.26773455377574373,"mouth":[-42.838,-32.643],"tip":[-32.664,-61.291],"front":[-1.339,45],"back":[37.751,36.432],"tail":[55.957,-47.101],"core":[9.371,-13.366],"pivot":[223,272.9230769230769],"edge":[-59.705,-73.071,57.027,45]},
  {"name":"rest","rect":[451,899,442,210],"src":"std","size":0.332579185520362,"mouth":[-41.905,40.011],"tip":[-64.853,40.344],"front":[-2.328,45],"back":[50.219,40.676],"tail":[74.498,34.357],"core":[12.638,8.749],"pivot":[215,73.69387755102039],"edge":[-71.505,-24.509,75.163,45]},
  {"name":"charge","rect":[899,899,442,366],"src":"std","size":0.3190045248868778,"mouth":[-51.998,-9.231],"tip":[-57.102,-49.425],"front":[-9.57,45],"back":[41.152,39.896],"tail":[72.414,-66.014],"core":[13.717,-21.672],"pivot":[213,223.93617021276594],"edge":[-67.948,-71.437,72.733,45]},
  {"name":"release","rect":[1347,899,442,328],"src":"std","size":0.32805429864253394,"mouth":[-64.955,-9.457],"tip":[-62.002,-42.919],"front":[-2.952,45],"back":[57.081,39.751],"tail":[67.579,-56.697],"core":[15.419,-15.69],"pivot":[224,189.82758620689654],"edge":[-73.484,-62.274,71.188,45]},
  {"name":"jump","rect":[1795,899,442,395],"src":"std","size":0.29638009049773756,"mouth":[-52.756,-28.206],"tip":[-57.498,-54.584],"front":[-21.636,31.07],"back":[41.493,45],"tail":[60.165,-53.398],"core":[8.299,-24.057],"pivot":[216,242.1679389312977],"edge":[-64.018,-71.774,66.686,45]},
  {"name":"dive","rect":[3,1347,442,423],"src":"std","size":0.2828054298642534,"mouth":[-27.432,14.457],"tip":[-48.36,-16.086],"front":[-4.808,45],"back":[53.167,-5.057],"tail":[46.663,-74.061],"core":[14.14,-21.176],"pivot":[227,262.88],"edge":[-64.197,-74.344,60.52,45]},
  {"name":"lure","rect":[451,1347,442,288],"src":"std","size":0.35294117647058826,"mouth":[-50.471,4.059],"tip":[-80.118,-19.941],"front":[-2.118,45],"back":[51.176,39],"tail":[60.706,-55.941],"core":[14.118,-10.765],"pivot":[257,159.5],"edge":[-90.706,-56.294,64.941,45]},
  {"name":"landing","rect":[899,1347,442,369],"src":"std","size":0.3167420814479638,"mouth":[-40.543,22.828],"tip":[-59.231,-14.231],"front":[-5.385,45],"back":[54.796,33.914],"tail":[55.113,-70.928],"core":[12.67,-6.946],"pivot":[227,225.92857142857142],"edge":[-71.9,-71.561,67.783,45]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.30995475113122173,"mouth":[-55.482,-19.781],"tip":[-61.991,-53.256],"front":[-0.93,45],"back":[49.903,33.842],"tail":[66.02,-69.063],"core":[11.158,-24.74],"pivot":[222,268.8175182481752],"edge":[-67.57,-73.403,66.33,45]},
  {"name":"ready-stance","rect":[4,4,333,279],"src":"std2","size":0.424,"mouth":[-52.152,-10.12],"tip":[-55.968,-44.04],"front":[-8.056,45],"back":[45.368,39.912],"tail":[59.36,-56.336],"core":[18.232,-22.416],"pivot":[170,167.8679245283019],"edge":[-70.384,-69.48,66.992,45]},
  {"name":"inhale","rect":[341,4,326,303],"src":"std2","size":0.424,"mouth":[-51.304,-33.864],"tip":[-52.576,-58.456],"front":[-8.056,45],"back":[46.216,39.912],"tail":[57.664,-62.272],"core":[12.72,-28.776],"pivot":[169,191.8679245283019],"edge":[-69.96,-79.656,64.448,45]},
  {"name":"exhale","rect":[671,4,343,269],"src":"std2","size":0.424,"mouth":[-53.848,-9.696],"tip":[-57.24,-41.496],"front":[-8.056,45],"back":[43.248,39.912],"tail":[63.176,-39.376],"core":[13.992,-18.176],"pivot":[170,157.8679245283019],"edge":[-70.384,-65.24,71.232,45]},
  {"name":"low-crouch","rect":[1018,4,349,224],"src":"std2","size":0.423,"mouth":[-59.22,24.273],"tip":[-70.641,0.162],"front":[-7.614,45],"back":[43.146,40.77],"tail":[40.608,-24.795],"core":[10.575,-9.144],"pivot":[197,112.61702127659574],"edge":[-81.639,-45.945,62.181,45]},
  {"name":"open-bite","rect":[4,311,347,282],"src":"std2","size":0.44,"mouth":[-50.16,-18.8],"tip":[-58.96,-53.56],"front":[-17.6,45],"back":[58.52,36.2],"tail":[59.84,-47.4],"core":[16.72,-23.64],"pivot":[188,174.72727272727275],"edge":[-80.96,-75.12,67.76,44.56]},
  {"name":"claw-jab","rect":[355,311,357,274],"src":"std2","size":0.438,"mouth":[-45.99,-19.386],"tip":[-52.56,-46.104],"front":[-7.446,45],"back":[50.808,35.802],"tail":[56.94,-49.608],"core":[22.338,-22.452],"pivot":[202,166.26027397260276],"edge":[-86.724,-71.07,65.7,44.562]},
  {"name":"plate-guard","rect":[716,311,330,262],"src":"std2","size":0.434,"mouth":[-45.57,-12.288],"tip":[-56.42,-38.328],"front":[-53.816,43.698],"back":[34.72,45],"tail":[56.42,-45.272],"core":[14.756,-17.496],"pivot":[172,153.31336405529953],"edge":[-72.912,-64.802,68.138,45]},
  {"name":"lantern-cast","rect":[1050,311,367,234],"src":"std2","size":0.436,"mouth":[-47.524,17.096],"tip":[-82.404,-2.96],"front":[-2.18,45],"back":[48.396,34.536],"tail":[54.936,-40.892],"core":[12.644,-17.348],"pivot":[218,125.78899082568807],"edge":[-93.74,-53.1,62.784,45]},
  {"name":"tucked-leap","rect":[4,597,319,255],"src":"std2","size":0.431,"mouth":[-49.996,-7.582],"tip":[-56.03,-38.614],"front":[-12.068,30.346],"back":[16.809,44.569],"tail":[60.771,-42.493],"core":[15.947,-18.788],"pivot":[157,146.59164733178653],"edge":[-65.943,-61.457,67.667,44.569]},
  {"name":"plunge","rect":[327,597,339,327],"src":"std2","size":0.43,"mouth":[-37.84,8.45],"tip":[-62.78,-22.94],"front":[-21.5,44.57],"back":[52.46,10.6],"tail":[41.28,-75.83],"core":[12.9,-25.52],"pivot":[182,218.3488372093023],"edge":[-76.54,-92.17,65.36,44.57]},
  {"name":"victory-roar","rect":[670,597,342,323],"src":"std2","size":0.408,"mouth":[-42.432,-33.744],"tip":[-46.92,-68.016],"front":[-4.488,45],"back":[46.512,38.064],"tail":[60.792,-46.8],"core":[14.688,-21.096],"pivot":[173,207.70588235294116],"edge":[-68.952,-82.704,66.912,45]},
  {"name":"fallen","rect":[1016,597,351,213],"src":"std2","size":0.428,"mouth":[-48.364,31.304],"tip":[-69.336,31.732],"front":[-8.56,44.572],"back":[46.224,42.004],"tail":[64.628,21.032],"core":[8.988,-2.508],"pivot":[187,103.85981308411215],"edge":[-78.324,-42.74,68.052,44.572]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-61.912,-0.264],"tip":[-65.034,-32.52],"front":[-15.088,45],"back":[44.743,34.595],"tail":[30.176,-29.399],"core":[6.764,-6.507],"pivot":[141,159.5064935064935],"edge":[-72.318,-57.493,79.081,45]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-46.081,13.581],"tip":[-57.601,-2.128],"front":[-20.946,45],"back":[52.889,32.432],"tail":[29.324,-26.74],"core":[11.52,-3.699],"pivot":[145,152.06451612903226],"edge":[-74.882,-49.78,77.5,45]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-61.912,6.5],"tip":[-67.635,-15.872],"front":[23.412,45],"back":[67.115,36.676],"tail":[35.378,-15.872],"core":[6.243,2.858],"pivot":[145,148.5064935064935],"edge":[-74.399,-46.047,77,45]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.5304054054054054,"mouth":[-51.98,2.037],"tip":[-58.875,-29.257],"front":[-30.764,45],"back":[58.345,34.392],"tail":[31.824,-14.405],"core":[9.017,3.098],"pivot":[149,146.1592356687898],"edge":[-77.97,-43.578,76.378,45]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.5304054054054054,"mouth":[-53.571,7.341],"tip":[-59.405,-9.101],"front":[-28.642,45],"back":[60.466,34.392],"tail":[41.372,-13.875],"core":[10.608,3.098],"pivot":[145,146.1592356687898],"edge":[-75.848,-43.578,78.5,45]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-51.318,-3.699],"tip":[-54.459,-27.787],"front":[-50.794,45],"back":[52.365,36.622],"tail":[28.277,-23.074],"core":[8.378,-0.557],"pivot":[149,152.06451612903226],"edge":[-76.976,-49.78,75.405,45]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-53.588,11.182],"tip":[-64.514,-12.23],"front":[-20.291,45],"back":[46.824,32.514],"tail":[30.176,-27.838],"core":[8.324,-4.426],"pivot":[143,155.5064935064935],"edge":[-73.358,-53.331,78.041,45.52]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-53.936,10.439],"tip":[-66.503,-20.456],"front":[-67.551,-3.176],"back":[51.318,45],"tail":[30.372,-27.787],"core":[5.76,-5.27],"pivot":[142,159.06451612903226],"edge":[-73.311,-56.588,79.071,45]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.49324324324324326,"mouth":[-60.669,-24.054],"tip":[-58.696,-50.689],"front":[-31.074,45],"back":[39.953,32.176],"tail":[36.5,-25.041],"core":[0.986,-12.216],"pivot":[145,166.76712328767124],"edge":[-70.534,-64.007,73,45]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-57.75,-14.831],"tip":[-59.311,-40.324],"front":[-37.459,45],"back":[41.622,33.554],"tail":[30.176,-28.878],"core":[6.764,-8.588],"pivot":[141,161.5064935064935],"edge":[-72.318,-59.574,79.081,45]},
  {"name":"cheer","rect":[2,602,296,296],"src":"rad","size":0.5,"mouth":[-53,-22],"tip":[-49.5,-53],"front":[-34.5,45],"back":[44.5,33.5],"tail":[38,-23],"core":[8.5,-8.5],"pivot":[139,167],"edge":[-68.5,-64.5,77,45]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.5135135135135135,"mouth":[-47.243,24.973],"tip":[-55.973,8.541],"front":[-27.216,45],"back":[50.838,38.324],"tail":[43.135,-5.838],"core":[12.838,10.081],"pivot":[143,124.36842105263158],"edge":[-72.405,-21.243,77.027,45]},
  {"name":"charge","rect":[602,602,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-55.669,-5.986],"tip":[-59.831,-37.203],"front":[-27.574,45],"back":[45.784,34.595],"tail":[30.696,-25.757],"core":[7.284,-8.068],"pivot":[141,160.5064935064935],"edge":[-72.318,-58.534,79.081,45]},
  {"name":"release","rect":[902,602,296,296],"src":"rad","size":0.527027027027027,"mouth":[-54.284,9.162],"tip":[-65.878,-13.5],"front":[-10.541,45],"back":[49.541,32.351],"tail":[36.892,-25.622],"core":[10.541,-4.541],"pivot":[140,154.6153846153846],"edge":[-72.73,-52.5,80.635,45]},
  {"name":"jump","rect":[1202,602,296,296],"src":"rad","size":0.5067567567567568,"mouth":[-60.811,-25.946],"tip":[-59.797,-56.858],"front":[-23.311,42.466],"back":[46.115,45],"tail":[40.034,-32.534],"core":[6.081,-17.838],"pivot":[138,173.2],"edge":[-68.919,-71.047,78.547,45]},
  {"name":"dive","rect":[2,902,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-41.368,0.49],"tip":[-62.838,-21.503],"front":[-20.946,45],"back":[67.027,-13.649],"tail":[28.277,-57.111],"core":[8.902,-28.834],"pivot":[149,170.06451612903226],"edge":[-76.976,-68.632,75.405,45]},
  {"name":"lure","rect":[302,902,296,296],"src":"rad","size":0.5236486486486487,"mouth":[-53.412,5.726],"tip":[-67.027,-11.03],"front":[-18.328,45],"back":[50.794,32.432],"tail":[27.753,-31.976],"core":[10.997,-5.27],"pivot":[145,157.06451612903226],"edge":[-74.882,-55.017,77.5,45]},
  {"name":"landing","rect":[602,902,296,296],"src":"rad","size":0.527027027027027,"mouth":[-47.432,12.851],"tip":[-62.189,-5.595],"front":[-22.662,45],"back":[57.973,36.041],"tail":[31.622,-26.676],"core":[10.014,-3.486],"pivot":[147,151.6153846153846],"edge":[-76.419,-49.338,76.946,45]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.5202702702702703,"mouth":[-60.351,2.858],"tip":[-65.554,-23.676],"front":[-15.088,45],"back":[43.703,35.115],"tail":[29.655,-26.797],"core":[6.243,-5.466],"pivot":[141,157.5064935064935],"edge":[-72.318,-55.412,79.081,45]},
  {"name":"ready-stance","rect":[4,4,328,243],"src":"rad2","size":0.472,"mouth":[-62.304,-2.672],"tip":[-68.912,-31.936],"front":[-14.632,45],"back":[51.92,38.392],"tail":[62.304,-24.856],"core":[6.608,-11.64],"pivot":[165,142.66101694915255],"edge":[-75.992,-65.448,74.576,45]},
  {"name":"inhale","rect":[336,4,320,252],"src":"rad2","size":0.472,"mouth":[-65.136,-19.664],"tip":[-67.968,-40.904],"front":[-14.632,45],"back":[46.256,36.976],"tail":[54.752,-40.904],"core":[2.832,-16.36],"pivot":[165,151.66101694915255],"edge":[-75.992,-69.696,70.8,45]},
  {"name":"exhale","rect":[660,4,340,231],"src":"rad2","size":0.472,"mouth":[-63.248,-0.312],"tip":[-68.912,-26.272],"front":[-14.632,45],"back":[50.976,38.392],"tail":[67.024,-14],"core":[5.192,-5.976],"pivot":[166,130.66101694915255],"edge":[-76.464,-59.784,79.768,45]},
  {"name":"low-crouch","rect":[1004,4,348,186],"src":"rad2","size":0.47,"mouth":[-61.1,21.5],"tip":[-68.62,-3.88],"front":[-14.57,45],"back":[51.23,37.48],"tail":[69.56,-15.63],"core":[10.81,7.4],"pivot":[173,85.25531914893617],"edge":[-79.43,-38.19,79.9,45]},
  {"name":"open-bite","rect":[4,260,348,243],"src":"rad2","size":0.475,"mouth":[-55.1,-18.65],"tip":[-56.525,-54.275],"front":[-26.6,45],"back":[61.75,28.85],"tail":[71.25,-33.85],"core":[14.725,-17.225],"pivot":[171,143.26315789473682],"edge":[-79.325,-66.15,81.7,45]},
  {"name":"claw-jab","rect":[356,260,355,258],"src":"rad2","size":0.475,"mouth":[-51.3,-21.975],"tip":[-61.275,-45.725],"front":[3.8,45],"back":[49.4,34.55],"tail":[58.9,-27.2],"core":[14.725,-16.75],"pivot":[197,158.26315789473682],"edge":[-91.675,-73.275,72.675,45]},
  {"name":"plate-guard","rect":[715,260,324,231],"src":"rad2","size":0.474,"mouth":[-45.03,-0.978],"tip":[-62.568,-21.834],"front":[-27.492,45],"back":[50.718,42.63],"tail":[58.776,-21.36],"core":[10.902,-8.562],"pivot":[164,131.0632911392405],"edge":[-75.84,-60.228,73.47,45]},
  {"name":"lantern-cast","rect":[1043,260,362,230],"src":"rad2","size":0.467,"mouth":[-40.162,3.904],"tip":[-79.857,-11.04],"front":[1.868,45],"back":[62.111,37.995],"tail":[64.913,-30.654],"core":[26.619,-7.771],"pivot":[192,128.6402569593148],"edge":[-87.796,-58.207,77.055,45]},
  {"name":"tucked-leap","rect":[4,522,302,218],"src":"rad2","size":0.476,"mouth":[-49.504,2.636],"tip":[-62.356,-20.688],"front":[-24.752,44.524],"back":[19.04,41.192],"tail":[58.072,-29.256],"core":[10.948,-11.168],"pivot":[152,119.46218487394958],"edge":[-70.448,-54.96,69.02,44.524]},
  {"name":"plunge","rect":[310,522,308,302],"src":"rad2","size":0.455,"mouth":[-27.3,13.605],"tip":[-53.69,-8.69],"front":[-5.915,44.545],"back":[64.61,-20.52],"tail":[54.6,-73.755],"core":[18.2,-25.07],"pivot":[150,199.0989010989011],"edge":[-66.43,-88.77,69.16,44.545]},
  {"name":"victory-roar","rect":[622,522,349,268],"src":"rad2","size":0.454,"mouth":[-53.572,-35.812],"tip":[-58.112,-58.058],"front":[-6.356,45],"back":[51.302,38.644],"tail":[65.83,-22.646],"core":[9.988,-20.83],"pivot":[172,163.8810572687225],"edge":[-76.272,-72.586,78.088,45]},
  {"name":"fallen","rect":[975,522,356,183],"src":"rad2","size":0.465,"mouth":[-54.87,27.33],"tip":[-74.4,31.05],"front":[-23.715,44.535],"back":[59.52,39.885],"tail":[70.215,8.73],"core":[7.905,13.38],"pivot":[178,82.22580645161291],"edge":[-80.91,-36.375,80.445,44.535]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=257,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Abyssal Crush","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Ocean Maelstrom","ms":1760,"pre":320,"impact":660,"aliases":["Energy"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Trench Armour","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Trench Rend","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Healing Wave","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Trench Eclipse","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Foreleg Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Arcs use takeoff, touchdown, destination, and height. Stronger
// leaps keep the feet on the same floor and get more clearance.
move(1,1220,[19,52,21,101,22,166,1,210,23,288,3,340,4,474,6,566,1,654,2,785,22,884,21,1021,19],
 [145,332,170,9],[585,785,X,13]);
move(2,1210,[19,40,20,96,12,172,13,432,12,578,1,707,21,909,19,1055,20,1177,19]);
move(3,853,[19,91,21,173,1,252,24,401,5,465,22,602,21,745,19],
 [180,324,188,5],[474,618,X,6]);
move(4,1234,[19,48,21,94,22,147,14,184,27,257,28,340,17,476,6,603,1,720,14,802,27,931,22,1029,21,1166,19],
 [122,340,166,21],[698,930,X,14]);
move(5,1170,[19,43,21,117,22,168,25,234,2,298,7,419,5,502,6,640,1,729,27,881,22,998,21,1080,19],
 [170,330,173,7],[656,870,X,13]);
move(6,925,[19,64,21,122,22,185,26,370,16,487,26,603,21,747,19]);
move(7,1180,[19,48,21,108,12,175,26,338,16,511,12,687,20,874,19,994,21,1145,19]);
move(8,1456,[19,52,21,102,22,148,25,227,7,337,25,464,6,571,25,893,22,982,27,1151,1,1256,21,1378,19],
 [177,340,173,6],[916,1151,X,13]);
move(9,1102,[19,44,21,98,22,182,1,219,2,301,4,377,6,478,22,613,2,765,1,904,21,1023,19],
 [201,326,162,9],[563,777,X,11]);
move(10,1271,[19,57,21,123,22,173,14,243,3,307,5,399,23,449,24,589,17,748,1,820,27,977,22,1107,21,1207,19],
 [144,340,183,20],[370,502,160,6],[761,998,X,14]);
move(11,1120,[19,46,20,73,12,121,13,196,12,241,13,312,12,367,13,536,12,647,6,771,21,896,19,1033,20,1111,19]);
move(12,1510,[19,75,21,151,12,436,20,576,9,913,20,1083,26,1243,21,1391,19]);
move(13,1384,[19,54,21,99,12,168,20,209,29,450,10,555,13,680,12,812,6,977,21,1169,19]);
move(14,1515,[19,41,21,78,22,133,14,177,27,245,15,292,28,340,17,542,1,665,6,764,22,847,14,970,27,1157,22,1282,21,1420,19],
 [102,340,164,47],[840,1156,X,23]);
move(21,1359,[19,61,21,123,22,195,7,364,25,553,26,788,25,939,6,1081,21,1204,19]);
move(15,3800,[19,86,21,206,22,347,1,468,26,677,16,1055,26,1324,12,1472,20,1617,10,1856,29,2227,13,2360,26,2657,16,3078,26,3220,12,3414,20,3561,21,3692,19]);
move(16,1439,[19,62,21,138,6,208,7,302,25,880,7,1008,6,1137,21,1259,19,1344,20,1409,19]);
move(22,1060,[25,164,7,416,6,574,22,686,21,832,19,970,20,1045,19]);
move(17,984,[8,159,6,252,1,389,22,531,21,695,19,829,20,966,19],[0,151,270,5],[334,512,X,3]);
move(18,1342,[19,81,21,205,20,478,9,673,20,877,19,1022,21,1205,19]);
move(19,2690,[19,118,21,232,22,333,12,438,20,566,29,879,10,1155,20,1300,12,1462,29,1785,10,2037,20,2324,9]);
move(20,2840,[8,172,6,313,21,456,22,568,1,678,22,825,30],[0,164,267,4],[291,451,X,0]);
function idle(t,rad){
 const u=mod(t+(rad?47:0),2250);
 return poseAt([19,329,20,807,19,1302,21,1915,19],u);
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
   x=mix(x,x2,.44*f+.56*step(f));y-=h*4*f*(1-f);break
  }
  if(i===22)x+=5*pulse(t,0,70,119,372);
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
  const size=40-lift*.32;
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#0309139e');sh.addColorStop(1,'#03091300');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 g.drawImage(images[p.src],a,b,w,h,...box);
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#e7ffff','#6cf2ff','#169fe1','#4232b1','#1c104d'],
 ['#ffffff','#fff7d5','#ffcf62','#ff643d','#c52b55','#5d194d']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ffd485':'#ebacff',mist=rad?'#fff3be':'#86fff0';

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
 function guard(){
  const block=i===22;
  const a=block?1-R(t,247,533):pulse(t,131,292,917,1120);
  const X=x-52,Y=y+2;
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
     local(80,-22-18*R(t,560,912),z,()=>{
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
 // A glint stays on each frame's actual hanging lure. Nothing is bent or scaled.
 const lamp=rad?'#ffac23':'#e44fff',moon=rad?'#fff6c6':'#ffe3ff',sea=rad?'#41edee':'#68caff';
 function lantern(){
   const end=i===20?(1-R(t,847,1850))*(1-.65*pulse(t,965,1090,1110,1280)):1;
   const breath=.5+.5*sin(t*.00279+(rad?.55:0));
   const a=i===15?Math.max(pulse(t,174,761,1130,1700),pulse(t,2270,3024,3210,3630)):
          i===6?pulse(t,53,192,348,638):i===7?pulse(t,32,192,419,645):i===21?pulse(t,317,664,756,1016):
          i===19?Math.max(pulse(t,235,579,914,1213),pulse(t,1242,1490,1822,2244)):
          i===8?pulse(t,512,712,812,1042):0;
   if(!under){
    const v=end*(.26+.21*breath+.5*a);
    glow(tx,ty,13+6*breath+12*a,lamp,v);
    if(i===20&&t>=825){glow(tx,ty,13,lamp,end);ball(tx,ty,5.4*end,col(lamp,end));glow(tx,ty,7,moon,end)}
    star(tx,ty,2.5+1.3*breath+6*a,end*(.45+.39*breath+.43*a),moon,.19);
    if(a){glow(s.cx,s.cy,19,sea,.47*a);star(s.cx,s.cy,4+2*a,a,hot,.3)}
   }
 }
 function signalTap(){
   const at=194,land=340;
   const u=C((t-at)/(land-at)),p=poseAtTime(i,at,rad),a=pulse(t,91,182,347,492);
   hold(tx,ty,pulse(t,24,157,192,315),.47);
   if(!under&&a>0){
    let pt=q=>[mix(p.tx,108,q),mix(p.ty,94,q)-sin(PI*q)*16];
    for(let j=0;j<14;j++){
     const q=Math.max(0,u-.036*j);
     const [xx,yy]=pt(q);
     if(q>0){ball(xx,yy,(1-j/14)*4.2,col(lamp,a));ball(xx,yy,(1-j/14)*1.4,col(moon,a))}
    }
    const [xx,yy]=pt(u);glow(xx,yy,16,lamp,.73*a);star(xx,yy,9,a,white,.17)
   }
   if(!under&&t>=land){
    const a=R(t,land,722);for(let j=0;j<7;j++){
     const k=j*.37+1.9;
     const v=C((t-land-j*22)/357);
     const X=mix(107,tx,v),Y=mix(94,ty,v)-sin(PI*v)*(8+j*3);
     star(X,Y,3.3,sin(PI*v),j%2?lamp:trim,k)
    }
   }
   hit(108,94,land,.62);
 }
 function rend(){
   wind(154,349,.8,129);split(340,true);
   for(let n=0;n<2;n++){
     let ct=340+n*122;
     const q=R(t,ct-66,ct+92),h=n===0?-.65:.81;
     if(!under){
       for(let d=-1;d<2;d++){
         const a=pulse(t,ct-53,ct+15,ct+53,ct+310);
         local(109+8*d,101+7*d*(n?-1:1),a,()=>{
          g.scale(1,1-2*n);
          path('M-55 15Q-7 -15 63 -11Q6 -11 -26 9L-14 1Z',col(dark,.96),lamp,1.1);
          path('M-59 16Q7 -17 62 -11Q-3 -9 -59 16Z',hot);
         },(.63+.34*q)*(1-.13*abs(d)),h)
       }
     }
     hit(111,100,ct,.79+.16*n);
   }
 }
 function pressureLock(){
   wind(168,344,.72,130);hit(113,111,340,1.06);
   splash(133,150,340,.72);
   let a=pulse(t,90,209,404,567),lock=pulse(t,464,689,835,1091);
   if(under)blastRing(x,150,595,.93);
   if(under)return;
   local(x-55,112,a,()=>{
    path('M11 -38 C-24 -33 -28 25 10 37C-7 18 -5 -13 11 -38Z',col(light,.59),hot,1.9);
    path('M-5 -42Q-40 -8 -8 36Q-29 5 -5 -42Z',trim)
   });
   local(s.cx,s.cy,lock,()=>{
     const q=R(t,468,715),r=16+21*(1-q);
     glow(0,0,r*1.83,sea,.56);
     for(let j=0;j<6;j++){
       let ang=TAU*j/6+.76*(1-q);
       local(0,0,1,()=>{
          g.translate(0,-r);
          path('M-8 3L-9 -1L-4 -5L4 -5L9 -1L8 3L0 1Z',col(dark,.78),trim,1.15);
          line(-4,-2,4,-2,1.55,hot)
       },1,ang);
     }
     ring(0,0,13,13,light,1.35);star(0,0,13,pulse(t,607,711,742,851));
     for(let k=0;k<2;k++)local(-2,-32-8*k-10*q,1,()=>{
       path('M-8 4V0L0 -5L8 0V4L0 -1Z',k?hot:light);
     })
   })
 }
 function whirl(){
   const e=poseAtTime(i,186,rad),start=186,end=340;
   hold(mx,my,pulse(t,20,99,171,299),.65);
   const f=C((t-start)/(end-start)),a=pulse(t,135,213,428,802);
   const xx=mix(e.mx,100,f),yy=mix(e.my,102,f);
   if(a>0){
     local(xx,yy,a,()=>{
       if(under){
        glow(0,0,54,fire,.62);
        for(let j=0;j<20;j++){
          const u=mod(t/543+prng(j+34),1),r=(28+prng(j+20)*22)*(.3+.84*u);
          const h=j*2.39+t*.014;
          bubble(r*cos(h),39-80*u+sin(h)*8,1+prng(j+38)*2.4,sin(PI*u))
        }
       }
       for(let j=0;j<6;j++){
        const u=mod(t/431+j/6,1),r=9+37*u;
        local(4*sin(u*9+t*.013),34-71*u,sin(PI*u)**.5,()=>{
           g.scale(r/40,under?-1:1);
           let gm=g.createLinearGradient(-41,0,41,0);gm.addColorStop(0,fire);gm.addColorStop(.41,light);gm.addColorStop(.78,sea);gm.addColorStop(1,edge);
           path('M-43 -3C-26 8 34 13 42 -3L35 9L25 10L30 13Q-22 20 -43 -3Z',gm);
           path('M-43 -3C-28 9 35 12 42 -3C28 17 -28 8 -43 -3Z',white);
           path('M-38 7 Q-16 20 25 13Q-13 24 -38 7Z',trim);
           star(34*cos(t*.017+j),6,2.9,.89)
        },1,-.19)
       }
     },.38+.54*R(t,167,369)+.29*R(t,421,762));
   }
   hit(102,101,340,.8);splash(100,150,340,.77);
 }
 function waves(big){
   const st=big?216:186,begin=poseAtTime(i,st,rad),ax=big?begin.mx:begin.tx,ay=big?begin.my:begin.ty;
   let m=big?1.33:.88;
   if(under)hold(ax,ay,pulse(t,31,146,st,st+116),m*.65);
   for(let j=0;j<(big?5:3);j++){
    const a0=st+j*(big?52:75),v=C((t-a0)/(340-st+93)),a=pulse(t,a0-21,a0+23,a0+156,a0+277);
    local(mix(ax,78,v),mix(ay,105,v),a,()=>{
      if(under){
        glow(0,0,27,mist,.39);
      }else{
        const w=6+8*v,h=13+23*v;
        ring(0,0,w,h,big?lamp:sea,2.5);
        ring(-2,0,w*.91,h+1.5,hot,1.05,1.02,5.2);
        if(big)for(let q=0;q<8;q++){
          let angle=q*PI/4+v;
          spark(w*cos(angle),h*sin(angle),angle,6,1.1,trim,1)
        }
      }
    },m*(1-.08*j),.15-.27*v)
   }
   hit(103,104,340,m*.82);
   if(big){echo(102,105,340,490,1.15);splash(105,151,342,.65)}
 }
 function ribbon(fn,width,fill,count=30){
  const samples=Array.from({length:count+1},(_,j)=>fn(j/count)),back=[];
  g.beginPath();
  for(let j=0;j<=count;j++){
   const [x,y]=samples[j],l=samples[Math.max(0,j-1)],r=samples[Math.min(count,j+1)];
   const dx=r[0]-l[0],dy=r[1]-l[1],m=width(j/count)/(Math.hypot(dx,dy)||1);
   g.lineTo(x-m*dy,y+m*dx);back.push([x+m*dy,y-m*dx]);
  }
  while(back.length)g.lineTo(...back.pop());
  g.closePath();g.fillStyle=fill;g.fill()
 }
 function eclipse(){
   const hue=rad?'#ff812c':'#a067fe',corona=rad?'#ffe17b':'#73efff',voidInk=rad?'#240627':'#0b0332',accent=rad?'#ff4465':'#d856ff';
   const shroud=pulse(t,104,914,2165,3063);
   const well=pulse(t,665,1156,2227,2802);
   const fang=pulse(t,1473,2020,2170,2645);
   const burst=pulse(t,1910,2055,2083,2290);
   if(under&&shroud){
    local(91,85,shroud,()=>{
     glow(0,0,154,voidInk,.72);
     for(let j=0;j<29;j++){
       let f=mod(prng(j+12)+t*.00048,1);
       let xx=cos(j*2.42+t*.00072)*(50+prng(j+561)*44),yy=68-153*f;
       if(j%4)ball(xx,yy,.8,col(corona,sin(PI*f)*.75));
       else star(xx,yy,2.2,.89*sin(PI*f),trim,.4)
     }
    });
   }
   // The light dives into the basin before the eclipse rises.
   const build=pulse(t,112,550,765,1125);
   if(!under&&build>0){
    glow(tx,ty,39,lamp,.63*build);
    for(let n=0;n<3;n++){
     const ang=t*.005+2.094*n;
     ring(tx,ty,15+3*n,15+3*n,col(moon,build),1.1,ang,ang+1.21);
     star(tx+cos(ang)*(15+3*n),ty+sin(ang)*(15+3*n),3.2,build,trim)
    }
    const u=C((t-593)/473),pt=poseAtTime(i,605,rad);
    for(let j=0;j<3;j++){
     const v=C((t-584-j*62)/389),a=pulse(t,567+j*62,644+j*62,921+j*62,1100+j*62);
     if(!a)continue;
     const f=q=>{let r=mix(Math.max(0,v-.76),v,q);return [mix(pt.tx,94,r),mix(pt.ty,149,r)-sin(PI*r)*(74-15*j)]};
     ribbon(f,q=>(j?1.3:2.8)*q,col(j?corona:lamp,a));ribbon(f,q=>q*.94,col(white,a));
     const [x0,y0]=f(1);glow(x0,y0,15,corona,a);star(x0,y0,5.4,a)
    }
   }
   // The back and front halves of the vortex share a centre on the opponent's floor.
   if(well>0){
    local(96,149,well,()=>{
     if(under){
      glow(0,-6,83,hue,.56);
      g.save();g.scale(1,.27);
      ball(0,0,67,voidInk);
      for(let j=0;j<7;j++){
       const fn=q=>{
        let a=j*TAU/7-t*.004+q*3.2,r=4+q*66;
        return [cos(a)*r,sin(a)*r];
       };
       ribbon(fn,q=>6.8*sin(q*PI),j%2?fire:hue);
       ribbon(fn,q=>2.9*sin(q*PI),j%2?sea:corona)
      }
      ring(0,0,66,66,corona,1.5);g.restore();
     }
     for(let j=0;j<19;j++){
       const v=mod(t*.00048+prng(j*7),1),h=j*2.4-t*.003;
       if(under!==(sin(h)<0))continue;
       const r=(74-22*v);
       drop(r*cos(h),16*sin(h)-27*v*v,h+.55,1+1.45*prng(j+46),sin(PI*v),j%2?sea:lamp)
     }
     for(let j=0;j<4;j++) {
       let w=58+5*j+2*sin(t*.009+j);
       let a=mod(PI*j/2+t*.004,PI)+(under?PI:0);
       ring(0,1,w,15+j,col(j===2?hot:sea,.83),j===2?1.65:1,a,Math.min(a+1.16,under?TAU:PI));
     }
     if(!under)ring(0,0,66,17.85,col(hot,.88),1.7,.072,3.08);
    },.57+.43*well+.12*burst)
   }
   // A backlit moon passes into shadow, different diffraction colours for each form.
   const lunar=pulse(t,934,1452,2085,2496);
   if(lunar>0){
    const drift=R(t,974,1515),a=R(t,1212,1710);
    const rr=(.38+.62*drift)*(.96+.134*burst);
    local(96,119-70*drift,lunar,()=>{
     if(under){
       glow(0,0,74,hue,.95);glow(0,0,48,corona,.92);
       for(let j=0;j<37;j++){
         const v=prng(j+41),t0=j*TAU/37+t*.00037,n=4+10*v+burst*4;
         spark(cos(t0)*37,sin(t0)*37,t0+PI,n,1.22,j%3?corona:hue,.47+.35*v)
       }
       ring(0,0,37,37,accent,2.3);
     }else{
       const moonLight=g.createRadialGradient(6,-8,2,3,0,36);
       moonLight.addColorStop(0,white);moonLight.addColorStop(.75,corona);moonLight.addColorStop(1,accent);
       ball(0,0,32,moonLight);g.save();g.beginPath();g.arc(0,0,32,0,TAU);g.clip();
       const shade=g.createRadialGradient(4,-2,6,4,-2,41);
       shade.addColorStop(0,'#040519');shade.addColorStop(.7,voidInk);shade.addColorStop(1,edge);
       ball(-61*(1-a),4*(1-a),30.6,shade);g.restore();
       ring(0,0,31.3,31.3,moon,1.45);
       for(let j=0;j<3;j++){
         const z=t*.0026+j*2.094;
         ring(0,0,34.6,34.6,j?corona:accent,j?1:1.85,z,z+1.08);
       }
       const sx=31*cos(-.72),sy=31*sin(-.72);
       glow(sx,sy,16,lamp,1);star(sx,sy,9+burst*9,1,white,.15);
       spark(sx,sy,.1,29+burst*33,.84,white,.9);
       star(-24,20,5+burst*3,1,corona,.1);
     }
    },rr);
   }
   // Inked tendrils rise in different planes. Their tips turn towards the centre at contact.
   if(fang>0)for(let side of [-1,1])for(let n=0;n<4;n++){
     if(under!==(n===0||n===2))continue;
     const delay=n*42+(side===1?61:0),lift=pulse(t,1448+delay,1909+delay,2196+delay,2484+delay);
     if(!lift)continue;
     const v=R(t,1800+delay*.39,2050+delay*.39);
     const height=[97,80,69,54][n],dx=[62,48,23,18][n],size=[8,9.7,8.5,7][n];
     local(96+side*dx,149+[-7,4,-11,9][n],fang,()=>{
       g.scale(side,1);
       const f=q=>[sin(q*PI*1.48+.3*sin(t*.009+n))*(14-1.4*n)*q*1.48+11*sin(q*PI)+q*q*(13-31*v)+8*q*sin(t*.009+n*2+side+q*5),-q*height*lift+9*sin(PI*q)*q+14*q**6*cos(3*n+side+t*.004)];
       const w=q=>size*(1-q**1.56)*(.58+.42*lift);
       ribbon(f,q=>w(q)+.97*(1-q),hue);ribbon(f,w,voidInk);
       for(const side of [-1,1])ribbon(q=>{let [x,y]=f(q);return [x+side*w(q)*.62,y]},q=>.94*(1-q)+.6*sin(q*PI),side<0?col(accent,.96):col(corona,.76));
       for(let k=0;k<4;k++){const q=.17+.138*k;let [x,y]=f(q);ball(x-1.7,y,1.58*(1-q),col(corona,.84))}
     });
   }
   if(!under&&burst){
    glow(95,103,45,accent,.54*burst);
    star(95,103,37,burst,corona,.62);star(95,103,21,burst,white,-.2)
   }
   hit(96,105,2050,1.22);splash(97,151,2031,.97);
   if(under)blastRing(96,151,2050,1.17);
   // Siphoned Signal moves from Frosthorn to the active lantern tip.
   if(!under&&t>2155&&t<3285){
    for(let j=0;j<13;j++){
      const v=C((t-2158-38*j)/538);
      if(!v||v>=1)continue;
      const a=sin(v*PI)**.43,amp=27+34*prng(j+128),tone=j%2?sea:moon;
      const origin=80+35*prng(j+67),dy=86+47*prng(j+106);
      const curve=n=>{let q=C(v-.31*(1-n));return [mix(origin,tx,q)+5*sin(PI*q)*sin(TAU*q+j),mix(dy,ty,q)-amp*sin(PI*q)]};
      ribbon(curve,q=>1.24*q,col(tone,a));
      const [zx,zy]=curve(1);glow(zx,zy,9,tone,.75*a);
      star(zx,zy,4.8,a,tone,v*PI);ball(zx,zy,1.7,col(white,a))
    }
    const charge=pulse(t,2490,3040,3095,3285);
    glow(tx,ty,35,lamp,.88*charge);star(tx,ty,14.8,charge,white,.15);
    if(charge>.02)ring(tx,ty,22-12*charge,22-12*charge,col(corona,charge),1.25);
   }
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 lantern();
 if(t>=0||i===22)switch(i){
  case 1:snap();break;
  case 2:whirl();break;
  case 3:wind(211,327,.48,96);hit(112,94,340,.72);if(!under)slash(111,93,341,.17,.66);break;
  case 4:wind(143,340,.78,165);hit(119,130,340,.87);splash(122,150,340,.93);break;
  case 5:wind(174,340,.86,143);split(340,true);hit(111,111,340,1.12);if(under)blastRing(126,150,342,.79);break;
  case 6:signalTap();break;
  case 7:waves(false);break;
  case 8:pressureLock();break;
  case 9:
   if(under){
    for(let j=3;j>0;j--)local(0,0,pulse(t,200,284,347,477)*(.29-.054*j),()=>{
      drawBody(g,poseAtTime(i,t-35*j,rad),true)
    })
   }else slash(114,107,340,.24,1.19,true);
   wind(193,340,1.15,176);hit(108,112,340,.97);break;
  case 10:rend();break;
  case 11:rush();break;
  case 12:recover(134,true);if(under)blastRing(x,151,339,.91);break;
  case 13:waves(true);break;
  case 14:
   wind(128,345,.94,182);
   if(under){blastRing(117,151,340,1.4);blastRing(116,151,451,1.02)}
   hit(111,129,340,1.22);splash(118,150,332,1.31);break;
  case 15:eclipse();break;
  case 16:guard();break;
  case 17:hit(213,97,0,.91);break;
  case 18:recover(142,false);break;
  case 19:triumph();break;
  case 20:
   if(!under){gust(216,91,t/312,.81,11);if(t>862)glow(tx,ty,9,'#0a0d20',.74*R(t,881,1795))}
   splash(226,151,528,.24);splash(213,151,825,.42);break;
  case 21:armour();break;
  case 22:guard();hit(189,99,0,.89);break;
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
