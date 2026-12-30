// Venomcoil • Standard and Radiant battle animation
window.ScanbornRemakes.register('Venomcoil', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[45,87,357,357],"pad":4,"width":104,"height":105,"hand":[-35.36,-77.07],"parts":[[0,0.853,0.34,0.692,-0.05,1.03,-0.05,1.04,0.28,0.932,0.33,0.819,0.39,0.71,0.36],[1,0.219,0.311,0.21,0.278,0.23,0.341,0.179,0.443,0.011,0.492,0.03,0.313,0.154,0.313]],"tip":[31.200000000000003,-85.05000000000001],"core":[-7.176,-40.95],"crest":[-23.400000000000002,-97.02]},
  {"src":"std1","name":"Alert","rect":[494,59,355,385],"pad":4,"width":105,"height":111,"hand":[-38.324999999999996,-95.571],"parts":[[0,0.775,0.43,0.694,0.153,1.07,0.162,1.055,0.468,0.85,0.502,0.725,0.432]],"tip":[39.9,-73.593],"core":[-7.245000000000001,-43.29],"crest":[-26.25,-116.66099999999999]},
  {"src":"std1","name":"Stalk","rect":[902,168,436,276],"pad":4,"width":126,"height":81,"hand":[-48.006,-39.852],"tip":[32.508,-73.224],"core":[-8.694,-31.59],"crest":[-33.516000000000005,-55.242]},
  {"src":"std1","name":"Coil","rect":[47,516,353,376],"pad":4,"width":102,"height":104,"hand":[-34.68,-86.32],"tip":[40.698,-76.648],"core":[-7.038,-40.56],"crest":[-22.95,-106.08]},
  {"src":"std1","name":"Lift","rect":[493,511,358,381],"pad":4,"width":104,"height":107,"hand":[-40.56,-62.06000000000001],"tip":[-14.560000000000002,-99.18900000000001],"core":[-7.176,-41.730000000000004],"crest":[-28.6,-82.39]},
  {"src":"std1","name":"Wrap","rect":[936,538,368,354],"pad":4,"width":107,"height":98,"hand":[-16.05,-55.86000000000001],"tip":[-30.388,-53.41],"core":[-7.383000000000001,-38.22],"crest":[-3.745000000000003,-74.48]},
  {"src":"std1","name":"Deflect","rect":[40,965,368,375],"pad":4,"width":102,"height":104,"hand":[-18.36,-66.56],"tip":[-34.272,-75.39999999999999],"core":[-7.038,-40.56],"crest":[-6.63,-86.32]},
  {"src":"std1","name":"Recoil","rect":[480,933,383,407],"pad":4,"width":105,"height":109,"hand":[-18.165,-95.484],"tip":[42.525000000000006,-79.89699999999999],"core":[-7.245000000000001,-42.51],"crest":[-6.09,-116.19399999999999]},
  {"src":"std1","name":"Stagger","rect":[908,1060,423,280],"pad":4,"width":119,"height":79,"hand":[-49.028000000000006,-15.799999999999997],"tip":[53.907,-22.12],"core":[-8.211,-30.810000000000002],"crest":[-35.343,-30.80999999999999]},
  {"src":"std2","name":"Wind up","rect":[67,102,314,342],"pad":4,"width":101,"height":102,"hand":[-36.663,-75.48],"tip":[37.168,-73.23599999999999],"core":[-6.969,-39.78],"crest":[-25.048,-94.86]},
  {"src":"std2","name":"Fangs","rect":[455,176,434,268],"pad":4,"width":137,"height":88,"hand":[-54.663000000000004,-58.344],"tip":[60.416999999999994,-74.624],"core":[-9.453000000000001,-34.32],"crest":[-38.908,-75.064]},
  {"src":"std2","name":"Snap","rect":[925,170,389,274],"pad":4,"width":130,"height":88,"hand":[-55.25,-14.520000000000003],"tip":[52,-71.98400000000001],"core":[-8.97,-34.32],"crest":[-40.3,-31.24]},
  {"src":"std2","name":"Jab","rect":[48,624,351,268],"pad":4,"width":129,"height":91,"hand":[-53.277,-52.78000000000001],"tip":[51.342000000000006,-76.349],"core":[-8.901000000000002,-35.49],"crest":[-38.44200000000001,-70.07000000000001]},
  {"src":"std2","name":"Slither","rect":[454,791,436,101],"pad":4,"width":165,"height":51,"hand":[-74.25,-22.95],"tip":[73.25999999999999,-42.839999999999996],"core":[-11.385000000000002,-19.89],"crest":[-55.275000000000006,-32.63999999999999]},
  {"src":"std2","name":"High sweep","rect":[934,545,372,347],"pad":4,"width":115,"height":99,"hand":[-48.07,-48.51],"tip":[-5.749999999999999,-91.179],"core":[-7.9350000000000005,-38.61],"crest":[-34.845,-67.32]},
  {"src":"std2","name":"Tail strike","rect":[29,1018,389,322],"pad":4,"width":126,"height":96,"hand":[-34.398,-69.984],"tip":[-43.47,-10.559999999999999],"core":[-8.694,-37.44],"crest":[-19.908,-88.22399999999999]},
  {"src":"std2","name":"Uppercut","rect":[479,926,385,414],"pad":4,"width":106,"height":111,"hand":[-39.326,-96.237],"tip":[40.068,-69.486],"core":[-7.314000000000001,-43.29],"crest":[-27.136,-117.327]},
  {"src":"std2","name":"Plunge","rect":[909,910,422,430],"pad":4,"width":111,"height":99,"hand":[-47.397,-12.078],"tip":[38.849999999999994,-89.694],"core":[-7.659000000000001,-38.61],"crest":[-34.632,-30.887999999999995]},
  {"src":"std3","name":"Inhale","rect":[53,71,341,373],"pad":4,"width":101,"height":109,"hand":[-36.461,-83.167],"tip":[37.37,-93.849],"core":[-6.969,-42.51],"crest":[-24.846,-103.877]},
  {"src":"std3","name":"Spray","rect":[490,94,363,350],"pad":4,"width":114,"height":102,"hand":[-42.066,-72.624],"tip":[41.724,-88.128],"core":[-7.8660000000000005,-39.78],"crest":[-28.956,-92.00399999999999]},
  {"src":"std3","name":"Dart","rect":[913,194,413,250],"pad":4,"width":137,"height":82,"hand":[-59.184,-41.656],"tip":[52.882,-71.914],"core":[-9.453000000000001,-31.98],"crest":[-43.429,-57.236]},
  {"src":"std3","name":"Crouch","rect":[33,629,382,263],"pad":4,"width":119,"height":78,"hand":[-34.034000000000006,-17.316],"tip":[43.196999999999996,-66.53399999999999],"core":[-8.211,-30.42],"crest":[-20.349,-32.135999999999996]},
  {"src":"std3","name":"Prime","rect":[505,533,334,359],"pad":4,"width":99,"height":107,"hand":[-19.107,-81.748],"tip":[37.323,-96.086],"core":[-6.831,-41.730000000000004],"crest":[-7.722000000000001,-102.07799999999999]},
  {"src":"std3","name":"Disrupt","rect":[937,628,366,264],"pad":4,"width":125,"height":89,"hand":[-55.375,-46.814],"tip":[50.375,-75.56099999999999],"core":[-8.625,-34.71],"crest":[-41,-63.724]},
  {"src":"std3","name":"Hiss","rect":[39,951,369,389],"pad":4,"width":105,"height":111,"hand":[-15.750000000000002,-89.79899999999999],"parts":[[0,0.802,0.407,0.7,0.054,1.024,0.05,1.031,0.45,0.847,0.444,0.767,0.45]],"tip":[36.12,-86.58],"core":[-7.245000000000001,-43.29],"crest":[-3.6750000000000034,-110.88899999999998]},
  {"src":"std3","name":"Rattle","rect":[515,904,313,436],"pad":4,"width":93,"height":114,"hand":[-30.504,-71.022],"parts":[[0,0.697,0.115,0.668,-0.04,1.034,-0.04,1.021,0.168,0.774,0.169,0.673,0.126]],"tip":[25.761000000000003,-109.098],"core":[-6.417000000000001,-44.46],"crest":[-19.809,-92.68199999999999]},
  {"src":"std3","name":"Deluge","rect":[905,966,430,374],"pad":4,"width":113,"height":104,"hand":[-39.663,-82.056],"tip":[37.403,-90.272],"core":[-7.797000000000001,-40.56],"crest":[-26.668000000000003,-101.816]},
  {"src":"std4","name":"Spring","rect":[32,52,383,392],"pad":4,"width":106,"height":107,"hand":[-36.145999999999994,-90.094],"tip":[41.446,-11.448999999999998],"core":[-7.314000000000001,-41.730000000000004],"crest":[-23.956,-110.424]},
  {"src":"std4","name":"Apex","rect":[461,148,422,296],"pad":4,"width":120,"height":89,"hand":[-49.32000000000001,-69.06400000000001],"tip":[47.760000000000005,-51.531],"core":[-8.280000000000001,-34.71],"crest":[-35.52,-85.974]},
  {"src":"std4","name":"Dive","rect":[937,55,365,389],"pad":4,"width":111,"height":101,"hand":[-43.29,-14.342000000000002],"tip":[41.958,-94.33399999999999],"core":[-7.659000000000001,-39.39],"crest":[-30.525000000000002,-33.532]},
  {"src":"std4","name":"Land","rect":[23,620,402,272],"pad":4,"width":124,"height":82,"hand":[-46.004,-10.824],"tip":[45.26,-72.16],"core":[-8.556000000000001,-31.98],"crest":[-31.744,-26.403999999999996]},
  {"src":"std4","name":"Rebound","rect":[505,532,333,360],"pad":4,"width":106,"height":105,"hand":[-22.154000000000003,-91.665],"tip":[39.22,-67.72500000000001],"core":[-7.314000000000001,-40.95],"crest":[-9.964000000000002,-111.615]},
  {"src":"std4","name":"Proud","rect":[944,518,351,374],"pad":4,"width":106,"height":112,"hand":[-20.882,-99.344],"tip":[40.492,-83.776],"core":[-7.314000000000001,-43.68],"crest":[-8.692000000000002,-120.624]},
  {"src":"std4","name":"Triumph","rect":[47,927,354,413],"pad":4,"width":106,"height":118,"hand":[-29.998000000000005,-100.77199999999999],"parts":[[0,0.765,0.351,0.64,0.102,0.87,0.062,0.9,0.383,0.676,0.368]],"tip":[27.03,-88.382],"core":[-7.314000000000001,-46.02],"crest":[-17.808,-123.19200000000001]},
  {"src":"std4","name":"Weaken","rect":[470,1058,403,282],"pad":4,"width":115,"height":79,"hand":[-52.21,-31.916],"tip":[50.25500000000001,-9.638],"core":[-7.9350000000000005,-30.810000000000002],"crest":[-38.985,-46.925999999999995]},
  {"src":"std4","name":"Rest","rect":[924,1127,391,213],"pad":4,"width":113,"height":63,"hand":[-49.268,-12.347999999999997],"tip":[42.375,-8.694],"core":[-7.797000000000001,-24.57],"crest":[-36.273,-24.317999999999994]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[45,65,358,379],"pad":4,"width":124.8,"height":126,"hand":[-45.0528,-77.364],"parts":[[0,0.834,0.39,0.678,-0.05,0.971,-0.059,0.979,0.354,0.82,0.43,0.688,0.404]],"tip":[36.192,-98.28],"core":[-8.6112,-49.14],"crest":[-30.700799999999997,-101.30399999999999]},
  {"src":"rad1","name":"Alert","rect":[488,66,368,378],"pad":4,"width":126,"height":133.2,"hand":[-46.368,-114.81839999999998],"parts":[[0,0.755,0.475,0.676,0.164,1.037,0.137,1.031,0.492,0.862,0.537,0.69,0.427]],"tip":[43.596,-82.3176],"core":[-8.694,-51.948],"crest":[-31.878,-140.1264]},
  {"src":"rad1","name":"Stalk","rect":[902,179,436,265],"pad":4,"width":151.2,"height":97.2,"hand":[-55.943999999999996,-47.628],"tip":[58.967999999999996,-83.592],"core":[-10.4328,-37.908],"crest":[-38.556,-66.09599999999999]},
  {"src":"rad1","name":"Coil","rect":[47,527,354,365],"pad":4,"width":122.39999999999999,"height":124.8,"hand":[-46.512,-60.528],"tip":[47.980799999999995,-97.4688],"core":[-8.4456,-48.672],"crest":[-32.436,-84.24]},
  {"src":"rad1","name":"Lift","rect":[490,521,363,371],"pad":4,"width":124.8,"height":128.4,"hand":[-51.791999999999994,-77.1684],"tip":[10.358399999999994,-120.696],"core":[-8.6112,-50.076],"crest":[-37.44,-101.56439999999999]},
  {"src":"rad1","name":"Wrap","rect":[933,554,373,338],"pad":4,"width":128.4,"height":117.6,"hand":[-17.976000000000003,-62.328],"tip":[-45.4536,-69.0312],"core":[-8.8596,-45.864],"crest":[-3.210000000000003,-84.672]},
  {"src":"rad1","name":"Deflect","rect":[42,947,363,393],"pad":4,"width":122.39999999999999,"height":124.8,"hand":[-45.532799999999995,-84.86399999999999],"tip":[-7.343999999999999,-78.624],"core":[-8.4456,-48.672],"crest":[-31.456799999999998,-108.57599999999998]},
  {"src":"rad1","name":"Recoil","rect":[478,937,388,403],"pad":4,"width":126,"height":130.79999999999998,"hand":[-26.46,-113.14199999999998],"tip":[48.762,-101.23919999999998],"core":[-8.694,-51.01199999999999],"crest":[-11.970000000000004,-137.99399999999997]},
  {"src":"rad1","name":"Stagger","rect":[903,1054,433,286],"pad":4,"width":142.79999999999998,"height":94.8,"hand":[-60.261599999999994,-20.855999999999998],"tip":[52.83599999999999,-17.632800000000003],"core":[-9.8532,-36.972],"crest":[-43.8396,-38.86799999999999]},
  {"src":"rad2","name":"Wind up","rect":[56,76,335,368],"pad":4,"width":121.19999999999999,"height":122.39999999999999,"hand":[-43.874399999999994,-75.76559999999999],"tip":[45.328799999999994,-84.3336],"core":[-8.3628,-47.736],"crest":[-29.936399999999995,-99.02159999999999]},
  {"src":"rad2","name":"Fangs","rect":[459,128,425,316],"pad":4,"width":164.4,"height":105.6,"hand":[-66.2532,-48.892799999999994],"tip":[62.9652,-85.536],"core":[-11.343600000000002,-41.184],"crest":[-47.34720000000001,-68.95679999999999]},
  {"src":"rad2","name":"Snap","rect":[907,138,425,306],"pad":4,"width":156,"height":105.6,"hand":[-69.888,-16.579200000000004],"tip":[60.684000000000005,-91.44959999999999],"core":[-10.764000000000001,-41.184],"crest":[-51.948,-36.64319999999999]},
  {"src":"rad2","name":"Jab","rect":[44,627,360,265],"pad":4,"width":154.79999999999998,"height":109.2,"hand":[-70.1244,-52.416],"tip":[55.727999999999994,-91.6188],"core":[-10.6812,-42.588],"crest":[-52.322399999999995,-73.16399999999999]},
  {"src":"rad2","name":"Slither","rect":[454,710,436,182],"pad":4,"width":198,"height":61.199999999999996,"hand":[-91.872,-9.608400000000001],"tip":[83.358,-47.6748],"core":[-13.662,-23.868],"crest":[-69.102,-21.236399999999996]},
  {"src":"rad2","name":"High sweep","rect":[926,544,388,348],"pad":4,"width":138,"height":118.8,"hand":[-62.238,-50.3712],"tip":[-12.558000000000003,-110.00880000000001],"core":[-9.522,-46.332],"crest":[-46.368,-72.94319999999999]},
  {"src":"rad2","name":"Tail strike","rect":[19,1011,410,329],"pad":4,"width":151.2,"height":115.19999999999999,"hand":[-48.837599999999995,-73.26719999999999],"tip":[-46.87199999999999,-19.1232],"core":[-10.4328,-44.928],"crest":[-31.4496,-95.15519999999998]},
  {"src":"rad2","name":"Uppercut","rect":[480,911,383,429],"pad":4,"width":127.19999999999999,"height":133.2,"hand":[-52.152,-108.82439999999998],"tip":[48.081599999999995,-92.70719999999999],"core":[-8.7768,-51.948],"crest":[-37.524,-134.13239999999996]},
  {"src":"rad2","name":"Plunge","rect":[908,962,424,378],"pad":4,"width":133.2,"height":118.8,"hand":[-56.343599999999995,-10.929599999999997],"tip":[45.28799999999999,-106.92],"core":[-9.1908,-46.332],"crest":[-41.0256,-33.50159999999999]},
  {"src":"rad3","name":"Inhale","rect":[56,62,336,382],"pad":4,"width":121.19999999999999,"height":130.79999999999998,"hand":[-37.450799999999994,-93.39119999999998],"tip":[42.29879999999999,-107.256],"core":[-8.3628,-51.01199999999999],"crest":[-23.5128,-118.24319999999997]},
  {"src":"rad3","name":"Spray","rect":[509,97,325,347],"pad":4,"width":136.79999999999998,"height":122.39999999999999,"hand":[-42.8184,-80.9064],"tip":[51.3,-102.0816],"core":[-9.4392,-47.736],"crest":[-27.086399999999998,-104.16239999999999]},
  {"src":"rad3","name":"Dart","rect":[906,179,427,265],"pad":4,"width":164.4,"height":98.39999999999999,"hand":[-69.7056,-45.263999999999996],"tip":[61.321200000000005,-84.624],"core":[-11.343600000000002,-38.376],"crest":[-50.7996,-63.95999999999999]},
  {"src":"rad3","name":"Crouch","rect":[29,632,390,260],"pad":4,"width":142.79999999999998,"height":93.6,"hand":[-61.40399999999999,-11.232],"tip":[57.9768,-79.1856],"core":[-9.8532,-36.504],"crest":[-44.98199999999999,-29.01599999999999]},
  {"src":"rad3","name":"Prime","rect":[522,530,300,362],"pad":4,"width":118.8,"height":128.4,"hand":[-30.888,-78.324],"tip":[23.047199999999993,-113.3772],"core":[-8.1972,-50.076],"crest":[-17.226000000000003,-102.72]},
  {"src":"rad3","name":"Disrupt","rect":[932,619,375,273],"pad":4,"width":150,"height":106.8,"hand":[-65.4,-50.3028],"tip":[53.699999999999996,-93.5568],"core":[-10.350000000000001,-41.652],"crest":[-48.15,-70.59479999999999]},
  {"src":"rad3","name":"Hiss","rect":[47,932,354,408],"pad":4,"width":126,"height":133.2,"hand":[-13.985999999999999,-95.238],"parts":[[0,0.294,0.533,-0.045,0.161,0.165,0.142,0.37,0.482,0.288,0.593,0.15,0.493]],"tip":[-39.312,-78.58800000000001],"core":[-8.694,-51.948],"crest":[0.5040000000000004,-120.54599999999999]},
  {"src":"rad3","name":"Rattle","rect":[505,905,334,435],"pad":4,"width":111.6,"height":136.79999999999998,"hand":[-40.175999999999995,-87.00479999999999],"parts":[[0,0.686,0.205,0.591,-0.026,0.98,-0.032,0.982,0.173,0.721,0.233,0.576,0.185]],"tip":[23.993999999999996,-125.44559999999998],"core":[-7.7004,-53.352],"crest":[-27.342,-112.99679999999998]},
  {"src":"rad3","name":"Deluge","rect":[914,932,412,408],"pad":4,"width":135.6,"height":124.8,"hand":[-49.494,-86.112],"tip":[47.0532,-100.5888],"core":[-9.3564,-48.672],"crest":[-33.9,-109.82399999999998]},
  {"src":"rad4","name":"Spring","rect":[39,61,370,383],"pad":4,"width":127.19999999999999,"height":128.4,"hand":[-44.519999999999996,-94.7592],"tip":[44.64719999999999,-18.874800000000004],"core":[-8.7768,-50.076],"crest":[-29.892,-119.1552]},
  {"src":"rad4","name":"Apex","rect":[480,161,384,283],"pad":4,"width":144,"height":106.8,"hand":[-59.903999999999996,-74.226],"tip":[47.663999999999994,-63.01200000000001],"core":[-9.936,-41.652],"crest":[-43.344,-94.518]},
  {"src":"rad4","name":"Dive","rect":[927,83,385,361],"pad":4,"width":133.2,"height":121.19999999999999,"hand":[-52.3476,-9.938399999999994],"tip":[49.1508,-104.838],"core":[-9.1908,-47.268],"crest":[-37.0296,-32.966399999999986]},
  {"src":"rad4","name":"Land","rect":[26,640,395,252],"pad":4,"width":148.79999999999998,"height":98.39999999999999,"hand":[-63.83519999999999,-6.297599999999994],"tip":[54.758399999999995,-84.7224],"core":[-10.267199999999999,-38.376],"crest":[-46.72319999999999,-24.993599999999986]},
  {"src":"rad4","name":"Rebound","rect":[490,545,363,347],"pad":4,"width":127.19999999999999,"height":126,"hand":[-52.5336,-102.06],"tip":[53.5512,-102.31200000000001],"core":[-8.7768,-49.14],"crest":[-37.9056,-126]},
  {"src":"rad4","name":"Proud","rect":[938,518,363,374],"pad":4,"width":127.19999999999999,"height":134.4,"hand":[-36.1248,-111.28320000000001],"tip":[40.32239999999999,-109.8048],"core":[-8.7768,-52.416000000000004],"crest":[-21.4968,-136.8192]},
  {"src":"rad4","name":"Triumph","rect":[63,935,321,405],"pad":4,"width":127.19999999999999,"height":141.6,"hand":[-42.993599999999994,-120.6432],"parts":[[0,0.812,0.427,0.679,0.063,0.972,0.035,0.952,0.407,0.826,0.467,0.698,0.455]],"tip":[39.81359999999999,-104.78399999999999],"core":[-8.7768,-55.224],"crest":[-28.365599999999997,-147.5472]},
  {"src":"rad4","name":"Weaken","rect":[471,1062,402,278],"pad":4,"width":138,"height":94.8,"hand":[-64.032,-29.861999999999995],"tip":[58.37400000000001,-14.125200000000001],"core":[-9.522,-36.972],"crest":[-48.162000000000006,-47.87399999999999]},
  {"src":"rad4","name":"Rest","rect":[916,1143,407,197],"pad":4,"width":135.6,"height":75.6,"hand":[-60.748799999999996,-31.903200000000002],"tip":[47.731199999999994,-13.305600000000002],"core":[-9.3564,-29.483999999999998],"crest":[-45.1548,-46.267199999999995]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Coil Strike","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Venom Spray","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Toxic Disruption","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Toxic Sting","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Venom Deluge","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Viper Spiral","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":["Disruptor","Role move"]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
// Each key selects a complete cel. A path stores time, grounded displacement,
// lift and optional fraction of travel to the bite or rattle's impact mark.
take(1,[0,33,2,91,3,186,9,228,12,276,10,389,11,510,12,582,2,689,21,786,2,957,0],
 [74,4,0],[151,6,0],[201,-4,0],[256,-37,0,.32],[293,-61,0,.87],[340,-72,0,1],[402,-68,0,.95],[463,-57,0,.81],[535,-42,0,.42],[610,-29,0],[743,-4,0],[921,0,0]);
take(2,[0,50,3,83,18,143,19,448,2,544,21,684,0,820,1,994,0],
 [126,4,0],[195,-6,0],[276,-7,0],[446,2,0],[640,0,0]);
take(3,[0,38,2,91,9,188,2,256,12,386,11,451,2,571,3,699,0],
 [110,4,0],[160,-6,0],[212,-26,0,.16],[294,-77,0,1],[357,-80,0,1],[427,-52,0,.38],[531,-15,0],[705,0,0]);
take(4,[0,49,3,102,27,174,28,247,17,360,30,513,21,699,2,847,0],
 [65,4,0],[111,-9,16],[186,-26,31,.08],[246,-42,21,.44],[306,-65,6,.87],[342,-84,0,1],[464,-72,0,.72],[565,-51,0,.33],[699,-14,0],[886,0,0]);
take(5,[0,64,3,108,21,194,2,273,12,320,16,486,9,551,2,676,21,785,2,922,0],
 [82,5,0],[135,3,0],[211,-21,0,.14],[273,-56,0,.56],[326,-76,0,1],[380,-72,4,1],[466,-55,0,.45],[550,-29,0],[741,-3,0],[874,0,0]);
take(6,[0,48,2,110,3,175,12,232,10,310,11,465,12,571,2,730,0],
 [103,2,0],[150,-4,0],[207,-22,0,.22],[281,-68,0,.93],[337,-72,0,1],[397,-71,0,.76],[486,-38,0],[570,-10,0],[715,0,0]);
take(7,[0,62,1,104,25,193,14,394,15,490,4,631,22,771,1,918,0],
 [116,2,0],[191,-8,0],[308,-11,0],[415,-8,0],[598,1,0],[782,0,0]);
take(8,[0,46,2,115,22,198,14,297,15,488,6,587,4,729,2,973,0],
 [91,3,0],[148,-5,0],[213,-25,0,.32],[283,-57,0,.76],[320,-76,0,1],[427,-70,0,.86],[498,-56,0,.45],[571,-41,0],[669,-24,0],[783,-5,0],[928,0,0]);
take(9,[0,36,2,77,21,142,3,202,13,249,20,347,10,434,17,524,20,586,31,657,21,758,2,932,0],
 [74,4,0],[143,4,0],[187,-13,5,.06],[265,-63,8,.86],[323,-74,2,1],[397,-66,0,.92],[473,-58,0,.61],[558,-30,0],[681,-6,0],[825,0,0]);
take(10,[0,45,3,110,22,183,4,275,14,408,15,576,6,721,4,846,1,1017,0],
 [104,5,0],[153,-7,0],[209,-29,0,.21],[266,-46,0,.53],[324,-74,0,1],[388,-64,0,.81],[469,-75,0,1],[540,-68,0,.74],[630,-43,0],[740,-8,0],[901,0,0]);
// Disruption flashes once and siphons Signal. Deluge opens skyward.
take(11,[0,45,2,107,22,186,23,406,21,524,4,631,22,847,1,1085,0],
 [118,4,0],[198,-12,0],[262,-14,0],[401,-6,0],[550,3,0],[709,0,0]);
take(12,[0,40,1,95,18,143,3,171,20,435,19,561,21,702,25,929,1,1082,0],
 [117,4,0],[225,-15,0],[315,-14,0],[470,-2,0],[636,1,0],[883,0,0]);
take(13,[0,34,3,86,25,141,24,227,26,501,19,596,22,756,2,900,0],
 [90,2,0],[154,4,0],[237,-6,0],[357,-9,0],[456,2,0],[695,0,0]);
take(14,[0,36,21,71,27,120,28,223,29,326,30,593,8,676,2,770,3,908,2,1125,0],
 [46,3,0],[103,-9,31],[169,-28,61,.07],[199,-41,55,.19],[249,-55,38,.41],[296,-72,15,.89],[329,-88,0,1],[528,-84,0,.96],[632,-67,0,.57],[724,-41,0],[794,-18,0],[976,0,0]);
take(15,[0,114,1,253,25,414,22,609,9,781,3,945,21,1021,27,1195,28,1414,31,1539,24,1736,26,1881,17,2005,10,2125,11,2256,30,2400,2,2510,22,2671,18,2824,25,3041,32,3250,1,3464,0],
 [116,1,0],[280,-2,0],[516,0,0],[884,4,0],[982,5,0],[1100,-1,15],[1250,-9,34],[1377,-14,31],[1513,-19,8],[1569,-23,0],[1738,-24,0],[1840,-17,0],[1925,-25,0],[2043,-43,0],[2125,-44,0],[2297,-34,0],[2421,-21,0],[2640,-3,0],[2791,0,0]);
take(16,[0,55,2,124,3,186,4,290,5,933,4,1085,3,1199,2,1370,0],[208,-3,0],[936,-3,0],[1303,0,0]);
take(17,[8,40,7,196,31,252,8,399,21,514,2,659,1,785,0],[76,13,4],[124,12,3],[198,8,0],[253,6,0],[402,3,0],[677,0,0]);
take(18,[0,71,2,140,3,257,22,381,25,535,32,784,1,1028,2,1176,0],[152,-2,0],[612,0,0]);
take(19,[0,134,1,307,2,436,22,628,25,831,32,1107,1,1277,24,1397,33,2042,24,2168,32,2486,1,2676,0],
 [213,2,0],[301,-1,0],[647,-3,0],[819,-3,0],[1190,0,0]);
take(20,[8,61,7,189,31,339,8,512,21,604,34,1189,35],
 [99,10,2],[147,13,0],[221,8,0],[407,4,0],[570,0,0],[866,-1,0],[1170,-1,0],[1219,-4,0]);
take(21,[0,41,3,105,22,180,25,283,24,487,14,627,4,731,22,856,1,1045,0],
 [115,2,0],[222,-3,0],[329,-7,0],[418,-2,0],[630,1,0],[862,0,0]);
take(22,[6,248,5,503,4,630,3,748,2,923,0],[58,8,0],[129,7,0],[281,3,0],[629,0,0]);

function route(t,path){
 let x=0,y=0,d=0;
 for(let j=1;j<path.length;j++){
  const [b,bx,by,bd=0]=path[j],[a,ax,ay,ad=0]=path[j-1];
  if(t>=b){x=bx;y=by;d=bd;continue}
  const q=R(t,a,b);x=mix(ax,bx,q);y=mix(ay,by,q);d=mix(ad,bd,q);break
 }
 return [x,y,d]
}

function pool(g,x,y,r,d,a){
 g.save();g.translate(x,y);g.scale(r,d);
 const sh=g.createRadialGradient(0,0,0,0,0,1);
 sh.addColorStop(0,'rgba(0,3,15,'+a+')');sh.addColorStop(.5,'rgba(5,3,21,'+a*.66+')');sh.addColorStop(1,'rgba(5,3,21,0)');
 g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore();
}

function poseAtTime(i,t,rad=false){
 let k=0,dx=0,lift=0,f=0;
 if(!i)k=poseAt([0,501,2,724,0,1220,1,1573,0,2421,2,2650,0,3283,1,3735,0,4142,2,4320,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:92,3:96,4:84,5:90,6:94,8:85,9:94,10:86,14:79}[i]||100);
 const x=mix(X+dx,p.width/2+edge,f),y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,rx,ry,lift,f}
}
const echoes=new Map();
function speedEcho(g,s,delay,strength){
 const q=poseAtTime(9,s.t-delay,s.rad),p=q.p;
 const a=strength*pulse(s.t,185,240,522,596)*C((q.x-s.x+delay*.19-4)/17);
 if(a<.02)return;
 const [,,w,h]=p.rect,d=p.pad,sx=p.width/(w-2*d),sy=p.height/(h-2*d);
 if(!echoes.has(p)){
  const cv=mkcanvas(w,h),ct=cv.getContext('2d');
  ct.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
  ct.globalCompositeOperation='source-atop';
  ct.fillStyle=q.rad?'#3efdeabc':'#ff439abc';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad}=s;
 if(!clean){
  pool(g,x,ground-2,p.width*.565,z*9.4,.91-.63*C(lift/38));
  if(lift<4)pool(g,x-2*z,ground-1,p.width*.442,4.65*z,.84-.16*lift)
  if(i===9&&t>185&&t<596){
   speedEcho(g,s,109,.16);speedEcho(g,s,65,.27);speedEcho(g,s,31,.39)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 animateCel(g,s,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}
// For a warning buzz the gold rattle turns as one whole piece on the tail joint.
// The same principle gives the forked tongue a quick flick between holds.
function animateCel(g,s,l,top,w,h){
 const {p,k,i,x,y,z,t}=s;
 const parts=p.parts;
 if(!parts){g.drawImage(images[p.src],...p.rect,l,top,w,h);return}
 const ox=x-p.width/2,oy=y-p.height;
 const buzz=shake(s),sniff=i===0?pulse(t,55,181,338,479)+pulse(t,1698,1931,2091,2290)+pulse(t,2798,2917,3110,3250)+pulse(t,4360,4460,4522,4594):0;
 const movable=parts.filter(([isTongue])=>(isTongue?sniff:buzz)>.01);
 if(!movable.length){g.drawImage(images[p.src],...p.rect,l,top,w,h);return}
 function outline(a){
   for(let n=3;n<a.length;n+=2)g[n===3?'moveTo':'lineTo'](ox+a[n]*p.width,oy+a[n+1]*p.height);
   g.closePath()
 }
 g.save();g.beginPath();g.rect(l-1,top-1,w+2,h+2);movable.forEach(outline);g.clip('evenodd');g.drawImage(images[p.src],...p.rect,l,top,w,h);g.restore();
 for(let pt of movable){
   const [isTongue,xx,yy]=pt;
   const a=isTongue?sniff*(.155*sin(.034*t)+.053*sin(.052*t)):buzz*(.101*sin(.056*t+.42)+.036*sin(.075*t));
   let X=ox+xx*p.width,Y=oy+yy*p.height;
   g.save();g.translate(X,Y);g.rotate(a);g.scale(1.018,1.018);g.translate(-X,-Y);
   g.beginPath();outline(pt);g.clip();g.drawImage(images[p.src],...p.rect,l,top,w,h);g.restore()
 }
}
function shake(s){
 const {i,k,t}=s;
 if(i===0)return Math.max(pulse(t,88,215,365,486),pulse(t,746,853,1065,1197),pulse(t,1911,2029,2255,2392),pulse(t,2830,2940,3192,3264),pulse(t,3740,3885,3995,4108));
 if(i===21)return pulse(t,75,145,503,705);
 if(i===15)return pulse(t,178,378,758,976);
 if(i===19)return pulse(t,1187,1400,1840,2154);
 if(i===20)return 0;
 return pulse(t,32,128,271,470)
}

const palettes=[['#ffffff','#fff9ce','#e9ff65','#abec24','#ec318b','#4c123e'],['#ffffff','#dbfffa','#82ffea','#09deb9','#1377ba','#061b41']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#ffda61':'#ff62a6',alloy=rad?'#fff59b':'#ffe788',mist=rad?'#c8ecff':'#ffb9cd',gold='#ffcf46';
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=poseAtTime(i,tn,rad);positions.push([q.x+13,108-q.lift])}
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
 const {hx,hy}=s;
 const aqua='#7dffdb';
 function ray(X,Y,U,V,width,tint,alpha=1) {
  if(alpha<=0||width<=0)return;
  local(X,Y,alpha,()=>{
   const L=Math.hypot(U-X,V-Y);
   g.beginPath();g.moveTo(0,0);g.lineTo(L,0);g.strokeStyle=tint;g.lineWidth=width;g.stroke();
  },1,Math.atan2(V-Y,U-X));
 }
 function join(x1,y1,x2,y2,tint=light,w=1,a=1){
  ray(x1,y1,x2,y2,w*4,tint,.16*a);ray(x1,y1,x2,y2,w,tint,a);
 }
 function gleam(ax,ay,amount,sz=1){
   if(amount<.02)return;
   glow(ax,ay,15*sz,fire,.65*amount);spark(ax,ay,Math.PI,22*sz,.59*sz,light,amount*.95);
   spark(ax,ay,0,22*sz,.58*sz,hot,amount*.95);star(ax,ay,8*sz,amount,white,.22);
 }

 function fragments(X,Y,start,amt=1,count=12){
  if(under)return;let f=(t-start)/424;if(f<0||f>1)return;
  for(let j=0;j<count;j++){
   let u=prng(28+j),v=j*2.4,r=(1-(1-f)**2)*(28+41*u)*amt;
   local(X+r*cos(v),Y+r*sin(v)*.78+17*f*f,.93*(1-f*f),()=>{
    path('M-6 -2L5 -1L2 3Z',j%3?light:'#93c3ef',dark,.7);
    path('M-6 -2L5 -1L-1 1Z',hot)
   },amt*(.38+prng(330+j)*.58)*(1-f*.57),v+f*5)
  }
 }
 function splitGuard(X,Y,T,size=1){
  if(under)return;
  const u=R(t,T,T+430),a=pulse(t,T-115,T-24,T+100,T+435);
  local(X,Y,a,()=>{
   for(const d of [-1,1]){
    g.save();g.scale(d,1);g.translate(u*28,10*u*u);g.rotate(u*1.22);
    path('M0 -29L22 -18L18 9L0 29L3 7L-1 -1L4 -9Z','#2333649c','#b7e8ff',1.4);
    path('M3 -24L18 -16L14 8L5 18L16 -14Z',trim);
    if(u>0)path('M0 -29L4 -9L-1 -1L3 7L0 29',null,hot,1.4);
    g.restore()
   }
  },size);fragments(X,Y,T+21,size)
 }
 function ripple(X,Y,at,radius=1,flat=1,tip=light,length=360){
  const u=(t-at)/length;if(u<0||u>=1)return;
  const r=(1-(1-u)**2)*41+3;
  local(X,Y,(1-u)**1.28,()=>{
   g.scale(flat,1);ring(0,0,r,r,tip,2.5);ring(0,0,r+3,r+3,hot,.81);
   for(let j=0;j<4;j++){const th=j*PI*.5+u*2;ring(0,0,r*.82,r*.82,hot,1.4,th,th+1.1)}
  },radius)
 }
 function splitFloor(X,Y,at,size=1){
  let h=R(t,at,at+146);
  if(h<=0||!under)return;
  local(X,Y,pulse(t,at,at+40,at+210,at+547),()=>{
   for(let j=0;j<8;j++){
    let w=j*TAU/8+.31;
    g.save();g.scale(1,.36);g.rotate(w);let v=prng(20+j)*24+39;
    g.scale(h*v/50,h);path('M0 0L23 -9L27 -6L50 -8L26 2L22 -2Z',edge,fire,2);
    path('M0 0L23 -6L27 -2L50 -8L27 0L22 -4Z',hot);g.restore();
   }
  },size)
 }
 function scour(U,V,at,wide=1){
  if(!under)return;
  blastRing(U,V,at,wide);
  const q=(t-at)/415;
  if(q<0||q>=1)return;
  for(let j=0;j<19;j++){
   const d=(j%2?1:-1),v=.34+.67*prng(j+10);
   local(U+d*(.25+v*.79)*(1-(1-q)**3)*54*wide,V-27*v*sin(q*PI)*wide,1-q,()=>{
    path('M-4 -2 L2 -3 L6 2 L-2 3Z',j%2?'#8892a9':'#596386','#202541',.6);
    path('M-4 -2 L2 -3 L6 2Z',j%2?light:alloy)
   },(.37+.59*v)*(1-.6*q),2*q*j)
  }
 }

 function bolt(x1,y1,x2,y2,seed,color=fire,w=1,a=1){
  if(a<.01)return;
  let len=Math.hypot(x2-x1,y2-y1);if(len<.1)return;
  let dx=(y2-y1)/len,dy=(x1-x2)/len,steps=Math.min(14,Math.max(4,Math.round(len/5)));
  g.save();g.lineJoin='bevel';g.beginPath();g.moveTo(x1,y1);
  for(let n=1;n<steps;n++){
   let u=(n+prng(seed+7*n)*.67-.32)/steps,h=(prng(seed+92*n)-.5)*Math.min(12,len*.39)*(.5+.5*sin(PI*u));
   g.lineTo(mix(x1,x2,u)+dx*h,mix(y1,y2,u)+dy*h);
  }
  g.lineTo(x2,y2);
  for(const [c,weight,alpha] of [[color,w*4,.14],[color,w*1.81,.7],[white,w*.62,.96]]){
   g.strokeStyle=col(c,a*alpha);g.lineWidth=weight;g.stroke()
  }
  g.restore();
 }
 const tick=Math.floor(t/66)*71;
 function charge(X,Y,a,r=1){
   if(a<=0)return;
   hold(X,Y,a,r);
   if(!under){glow(X,Y,14*r,fire,a*.81);ball(X,Y,r*3.8*a,hot);star(X,Y,r*10,a,white,t*.005)}
 }
 function ellipse(X,Y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.beginPath();g.ellipse(X,Y,w,h,0,0,TAU);g.fill()}
 function bead(X,Y,r,a,clr=fire){
   if(r<.1)return;
   local(X,Y,a,()=>{
    ball(0,0,1,dark); ball(0,-.04,.92,clr);
    ball(0,-.14,.76,light);ball(-.14,-.23,.53,hot);
    ball(-.3,-.38,.28,white);
   },r)
 }
 function drip(X,Y,r,a,rot=0,c=fire){
  local(X,Y,a,()=>{
   path('M0 -2.55C-.11 -1.27 -1.1 -.66 -1 0A1.04 1.04 0 0 0 1 0C1 -1 .24 -1.28 0 -2.55Z',c,dark,.105);
   path('M0 -2Q0 -1.4 -.63 -.34C-1.15 .78 .77 1.3 .65 -.1Q.1 -.89 0 -2Z',light);
   ellipse(-.37,-.09,.21,.38,white)
  },r,rot)
 }
 function splash(X,Y,at,size=1,n=15,colr=fire){
   const u=(t-at)/550;if(u<0||u>=1)return;
   if(under){
     glow(X,Y,43*size,colr,.85*(1-u)**1.75);return
   }
   for(let j=0;j<n;j++){
    const l=prng(303+j),d=prng(502+j),theta=j*2.399963+.65,q=C((u-.05*d)/(.65+.34*l));
    const len=(1-(1-q)**2)*(18+34*l)*size,fx=cos(theta)*len,fy=sin(theta)*len*.67+(q*q*44-q*14)*size;
    const rot=Math.atan2(fy,fx)-PI/2;
    if(j%4===0)bead(X+fx,Y+fy,(1.9+2.75*d)*size*(1-.55*q),1-q**1.5,colr);
    else drip(X+fx,Y+fy,(1.14+2.05*d)*size*(1-q*.58),1-q*q,rot,j%5===0?trim:colr);
   }
 }
 function venomPool(X,Y,at,r,hold){
   const u=R(t,at,at+267),a=pulse(t,at,at+78,at+hold,at+hold+273);
   if(a<=0)return;
   if(under){
     local(X,Y,a,()=>{
      g.scale(1,.209);
      path('M-42 0C-41 -9 -22 -13 -27 -24Q-31 -37 -9 -32Q8 -29 24 -40Q42 -41 37 -22Q36 -14 47 -9C60 7 40 9 41 19Q42 30 17 28Q-3 42 -25 29C-48 31 -51 19 -40 15Q-51 9 -42 0Z',col(edge,.72),light,1.77);
      ellipse(0,0,40,27,col(fire,.69));ring(0,0,35,22,hot,1.9,.43,2.9);
      ring(0,0,46,36,col(fire,.93),1.9,.12,2.45)
     },r*(.23+.77*u))
   }else for(let j=0;j<16;j++){
    const l=prng(131+j),q=mod((t-at)/507+l,1);
    bead(X+cos(j*2.4)*(30+prng(j+5)*14)*r*u,Y-22*q+sin(j*2.4)*5,1.33+2.28*prng(j+31),sin(q*PI)*a)
   }
 }
 function curve(a,b,c,q){return a*(1-q)**2+2*b*q*(1-q)+c*q*q}
 function ribbon(trace,u,len,r,base,alpha,twist=0){
   if(alpha<=0||u<=0)return;
   const fn=q=>{
    const v=Math.max(0,u-q*len),[a,b]=trace(v);
    return [a,b+sin(v*13+twist)*Math.min(5,r*1.8)*q]
   };
   g.save();g.globalAlpha*=C(alpha);let start=fn(0),end=fn(1);
   let grad=g.createLinearGradient(start[0],start[1],end[0]+.002,end[1]);
   grad.addColorStop(0,hot);grad.addColorStop(.26,base);grad.addColorStop(.8,col(base,.48));grad.addColorStop(1,col(base,0));
   g.beginPath();for(let j=0;j<=19;j++){
    let q=j/19,[a,b]=fn(q);g.lineTo(a,b+r*(1-q))
   }
   for(let j=19;j>=0;j--){
    let q=j/19,[a,b]=fn(q);g.lineTo(a,b-r*(1-q))
   }
   g.fillStyle=grad;g.fill();g.restore()
 }
 function quill(X,Y,turn,amount,r,tone=light){
   local(X,Y,amount,()=>{
    glow(0,0,17,fire,.72);
    path('M17 0L5 -4L-10 -4L-19 -9L-16 -1L-22 0L-16 1L-19 9L-10 4L5 4Z',edge,dark,1.18);
    path('M17 0L0 -5L-10 -3L-3 0L-10 3L0 5Z',tone,hot,.92);
    path('M17 0L-4 0L-9 -2L1 -3Z',white);
    path('M-5 1L14 0L1 5Z',fire);
    path('M-12 -4L-18 -8L-14 -2L-8 0L-14 2L-18 8L-12 4L-3 0Z',trim);
    path('M-3 -2L1 0L-3 2L-6 0Z',hot);star(14,0,4.33,.9,white,.15)
   },r,turn)
 }
 function launch(at,land,tx,ty,h,r,twist=0){
   const u=C((t-at)/(land-at)),on=pulse(t,at-10,at+30,land-26,land+61);
   if(on<=0)return;
   const src=poseAtTime(i,at,rad),X=src.fx-2,Y=src.fy-4,mid=(X+tx)*.5;
   const trail=q=>[curve(X,mid,tx,q),curve(Y,(Y+ty)*.5-h,ty,q)];
   let [a,b]=trail(u),[a0,b0]=trail(u-.025);
   if(under){glow(a,b,21*r,fire,.7*on);return}
   ribbon(trail,u,.715,5*r,fire,on,twist);
   ribbon(trail,u,.88,1.72*r,trim,on,twist+PI);
   for(let j=0;j<6;j++){
    let q=u-.075*j-.071;if(q<0)break;
    let [xx,yy]=trail(q);
    bead(xx,yy+sin(7*j+twist)*6*r,1.3*r,on*(1-j/6))
   }
   quill(a,b,Math.atan2(b-b0,a-a0),on,r)
 }
 function signalDrain(from,to,n=6){
  if(under||t<from||t>to)return;
  const u=(t-from)/(to-from);
  for(let j=0;j<n;j++){
    const v=C((u-j*.065)/(.99-(n-1)*.065)),q=step(v),on=sin(PI*v);
    let X=mix(92+4*sin(j),cx,q),Y=curve(102+10*cos(j),83+42*sin(5*j+2),cy,q);
    local(X,Y,on,()=>{
     glow(0,0,10,light,.68);
     path('M-8 0L-1 -3L4 0L-1 3Z',j%2?trim:light,hot,.8);
     star(2,0,4,1,white,.11)
    },.93+.18*sin(j),-.28*cos(5*j+2))
  }
  glow(cx,cy,17,fire,.77*sin(PI*R(u,.54,1)))
 }
 function claw(X,Y,at,rot,r=1){
  if(under)return;
  for(let j=-1;j<2;j++){
   const u=(t-at-j*12+39)/228,a=pulse(u,0,.22,.41,1);
   local(X+j*8,Y-j*4,a,()=>{
    path('M-50 7Q-15 -12 48 -8Q1 -6 -25 3L-12 -3Z',fire);
    path('M-48 6Q-10 -9 48 -8Q-10 -5 -48 6Z',hot);
    star(39-u*78,-7+9*u,3.1,a,white,.16)
   },r*(.8+.22*a),rot-.19+.36*u)
  }
 }

 if(i===15){
   if(t<0||t>3720)return;
   const a=pulse(t,144,422,869,1103),windup=R(t,248,1032),whorl=pulse(t,956,1220,2110,2390),squeeze=R(t,1565,2056),flash=pulse(t,2020,2061,2099,2382),heal=pulse(t,2760,2984,3179,3531);
   const spirit=rad?'#24f1db':'#fd488e',glint=rad?'#a7ffff':'#ff93b6',ink=rad?'#044265':'#571054',main=rad?'#137ea3':'#b21f79';
   if(under){
    for(let j=0;j<28;j++){
     const ph=mod(prng(j+303)+t*.0004,1),px=6+348*prng(j+144)+6*sin(j+t*.003),py=152-ph*111;
     const al=sin(ph*PI)*pulse(t,176,725,2849,3374);
     if(j%4===0)star(px,py,2+prng(j+417),al,gold,j+t*.001);
     else{glow(px,py,6,spirit,al*.54);ball(px,py,.75,col(glint,al))}
    }
    glow(x,cy,91,spirit,a*.7);
    local(252,149,a,()=>{
     for(let j=0;j<2;j++)ring(0,0,58-j*8,10-j*2,j?spirit:gold,1.35);
     for(let j=0;j<9;j++){
      let b=j*TAU/9-t*.00295;
      gem(58*cos(b),10*sin(b),1,.39,b)
     }
    },1.25-.43*windup);
    blastRing(251,149,1034,1.12);wind(1024,1360,.7,200);
    blastRing(100,145,1591,.92);blastRing(93,147,2050,1.1);
    glow(97,96,66,spirit,.35*whorl);glow(99,96,87,hot,flash*.49)
   }
   rattleLines(pulse(t,370,493,807,956),.96);
   charge(fx,fy,pulse(t,485,884,950,1073),1.13);
   // Projected serpent. The two render passes occlude alternating half turns
   // behind the opponent, so the tightening motion has real depth.
   const start=poseAtTime(i,1028,rad);
   function coil(s){
    if(s<0){
     const u=C((s+1)/1);
     return [curve(start.fx-2,123,152,u),curve(start.fy,12,137,u),-.08]
    }
    if(s>1){
     let v=C((s-1)/.39),xx=96+(56-14*squeeze)*.916*cos(.21*PI);
     return [curve(xx,92,92,v),curve(48,47,95,v),.96]
    }
    let theta=s*TAU*2.105;
    let r=(56-14*squeeze+sin(theta*1.4)*2)*(1-.084*s);
    return [96+cos(theta)*r,137-s*97+sin(theta)*13,sin(theta)]
   }
   if(whorl>0){
    const head=t<1415?R(t,1034,1415)-1:t<1900?(t-1415)/485:1+.39*R(t,1900,2050);
    const tail=-1+R(t,1230,1751)+1.39*R(t,2083,2401);
    const n=134;
    const coords=[];
    for(let j=0;j<=n;j++){
      const u=j/n,s=mix(tail,head,u);
      const [px,py,depth]=coil(s);
      const r=(4.4+1.08*(depth+1)+1.15*squeeze)*step(u*6+.13);
      coords.push([px,py,depth,r,u])
    }
    for(let [thick,c,al]of [[2.99,spirit,.14],[2.39,ink,.91],[2.14,gold,.95],[1.87,main,1],[1.33,spirit,.97],[.55,glint,.87]]){
     g.save();g.lineCap='round';g.globalAlpha*=whorl*al;
     for(let j=1;j<=n;j++){
      const [px,py,depth,r]=coords[j];
      if(under!==(depth<0)||r<.2)continue;
      const [xx,yy]=coords[j-1];
      g.beginPath();g.moveTo(xx,yy);g.lineTo(px,py);g.strokeStyle=c;g.lineWidth=thick*r;g.stroke()
     }
     g.restore()
    }
    for(let j=4;j<n-2;j+=6){
     let [px,py,depth,r]=coords[j];
     if(under!==(depth<0)||r<2)continue;
     const [xx,yy]=coords[j-1];
     gem(px,py,.93*whorl,r*.078,Math.atan2(py-yy,px-xx)+PI/2)
    }
    const [xx,yy,D]=coords[n];
    if((head<0?!under:under===(D<0))&&t<2199){
     const angle=head<0?.24-.59*R(t,1182,1402):head<=1?.056+.18*cos(head*12):-.91*R(t,1881,2051);
     const scale=(.63+.39*R(t,1080,1390)+.28*squeeze)*(1-R(t,2057,2200));
     local(xx,yy,whorl,()=>{
      glow(0,0,38,spirit,.7);
      path('M14 -1Q0 -24 -18 -14L-10 -11L-29 -5L-35 2L-22 6L4 1L14 9Z',ink,gold,1.25);
      path('M-29 1L-13 -8L1 -13L15 -7L11 4L1 -2L-20 4Z',spirit);
      path('M-30 0Q-13 -6 -6 -15L-8 -9L7 -16L-2 -5L-8 -2Z',glint,hot,.76);
      path('M-11 -3Q-17 4 -22 0L-12 -5Z',ink);
      path('M-12 -3Q-17 1 -20 0L-13 -3Z',hot);ball(-16,-1,1.4,gold);
      path('M2 2L-15 5Q-18 10 -28 15L-11 17L4 8Z',ink,gold,1.2);
      path('M-28 4L-23 4Q-22 8 -25 15Q-26 9 -28 4M-20 5L-17 5L-18 12Z',white,alloy,.6);
      star(-14,-2,6,.88,hot,t*.004)
     },scale,angle)
    }
   }
   if(under){
     local(96,95,flash*.212,()=>{g.fillStyle='#fff8dd';g.fillRect(-155,-116,480,250)});
     ripple(96,98,2051,1.42,1,glint,521);
   }
   fangBite(95,97,2050,1.26);hit(95,97,2050,1.39);splash(95,102,2061,1.35,22);
   if(!under){
    for(let j=0;j<3;j++){
     let r=(t-1600-j*139)/336;if(r<0||r>1)continue;
     ring(95,127-j*28,69-25*step(r),12-3*step(r),col(gold,.87*sin(r*PI)),1.64)
    }
    for(let j=0;j<6;j++){
     let r=C((t-2366-j*49)/494);
     if(r<=0||r>=1)continue;
     const travel=q=>[mix(91,239,q),curve(94+9*sin(j*3),15+17*j,101,q)+6*sin(q*PI*2+j*.63)];
     let [px,py]=travel(r),on=sin(PI*r)**.55;
     ribbon(travel,r,.445,2.3,j%2===0?aqua:alloy,on,1.27*j);
     glow(px,py,12,aqua,on*.92);ball(px,py,2.34*on,white);star(px,py,6,.9*on,white,t*.003)
    }
    for(let j=0;j<9;j++){
     let h=mod((t-2874)/577+prng(j+231),1),xx=x+sin(j*2.4)*(.46+prng(j+93)*.21)*p.width,yy=144-h*109;
     local(xx,yy,heal*sin(h*PI),()=>{
      glow(0,0,14,aqua,.83);path('M-1.5 -5H1.5V-1.5H5V1.5H1.5V5H-1.5V1.5H-5V-1.5H-1.5Z',white,aqua,.7)
     },.76+prng(j+94)*.55)
    }
    glow(cx,cy,24,aqua,.56*heal);star(cx,cy,11,heal,white,.24)
   }else{
    glow(x,cy,74,aqua,heal*.62);
    for(let j=0;j<3;j++){
     const v=(t-2872-j*111)/455;
     if(v>0&&v<1)ring(x,149-84*v,58*z,10,col(aqua,.9*sin(PI*v)),1.64)
    }
   }
   return
 }

 function trail(X,Y,start,end,amplitude=1){
  const u=C((t-start)/(end-start));
  if(!under||t<start||t>end+254)return;
  const a=pulse(t,start,start+65,end,end+254);
  for(let j=0;j<19;j++){
   const q=mod(prng(j+109)+t*.001,1),b=poseAtTime(i,mix(start,Math.min(end,t),q),rad);
   const xx=b.x+(j%2===0?-15:19)+prng(j+98)*19,yy=b.y-9-43*prng(j+52);
   bead(xx,yy+12*prng(j)*u,amplitude*(1.37+2.47*q),a*(.24+.57*prng(j+10)))
  }
 }
 function fangBite(X,Y,at,size=1){
  const u=R(t,at-102,at+18),a=pulse(t,at-103,at-39,at+58,at+225);
  if(under||a<=0)return;
  local(X,Y,a,()=>{
   for(let d of [-1,1]){
    g.save();g.scale(d,1);
    local(11,-26+15*u,1,()=>{
     path('M-7 -7L6 -7Q8 5 -2 19Q.5 7 -7 -7Z',light,dark,1.43);
     path('M-5 -6L3 -6Q5 6 -2 16Q1 5 -5 -6Z',white);
     path('M-4 -6H4L5 -1L-2 -3Z',hot)
    },1,-.18+.3*u);
    local(10,24-12*u,1,()=>path('M-6 6L5 6L-2 -11Z',hot,edge,.94),.94,.15);
    g.restore()
   }
  },size,.12)
 }
 function recoilSmoke(X,Y,at,r=1){
   if(!under)return;
   const u=(t-at)/320;
   if(u<0||u>1)return;
   for(let j=0;j<12;j++){
    const q=prng(j+201),d=j%2?-1:1;
    const xx=X+d*(12+q*23)*(1-(1-u)**2)*r,yy=Y-2-15*q*sin(u*PI*.6);
    ellipse(xx,yy,(3+q*5)*r*u,(1.5+q*4)*r*u,col(mist,sin(PI*u)*.39))
   }
 }
 function rattleLines(amount,scale=1){
   if(under||amount<.02)return;
   for(let j=0;j<2;j++)for(let d of [-1,1]){
     let u=mod(t*.0085+j*.5,1);
     local(rx,ry,amount*sin(PI*u),()=>{
       g.scale(d,1);
       const r=9+10*u;
       ring(0,0,r,r*1.18,gold,1.55,-.6,.61);
       ring(0,0,r+1,r*1.18,white,.53,-.3,.57)
     },z*scale)
   }
   star(rx-2,ry,5.8*z,amount*.95,white,t*.003)
 }
 function gem(X,Y,amount,scl,rot=0){
  local(X,Y,amount,()=>{
   path('M0 -9L7 0L0 9L-7 0Z',dark,gold,1.3);
   path('M0 -6L4 0L0 6L-4 0Z',edge,hot,.68);path('M0 -6L0 6L-4 0Z',hot)
  },scl,rot)
 }
 function glob(at,land,X,Y,bend,size,phase){
   const d=(t-at)/(land-at);if(d<0||d>1.29)return;
   const a=pulse(d,0,.18,.89,1.24),q=C(d);
   const b=poseAtTime(i,at,rad),fn=u=>[mix(b.fx-1,X,u),mix(b.fy-2,Y,u)-4*bend*u*(1-u)];
   const [xx,yy]=fn(q),[px,py]=fn(q-.02);
   if(under)glow(xx,yy,15*size,fire,a*.55);
   else{
    ribbon(fn,q,.45,2.72*size,fire,a,phase);
    drip(xx,yy,3.27*size,a,Math.atan2(yy-py,xx-px)-PI*.5,phase===3?trim:fire)
   }
 }
 if(i===0){
   if(rad&&k===0&&!under){
    const g1=pulse(t,85,226,321,451)+pulse(t,1661,1871,2068,2225)+pulse(t,2772,2917,3052,3247);
    if(g1>0)local(fx+4*z,fy+2*z,g1,()=>{
     path("M1 -1Q-3 3 -10 5Q-16 6 -21 12L-17 6L-24 8Q-19 5 -15 4Q-5 3 1 -1Z","#ff489f","#661d49",.55)
    },(.25+.75*g1)*z,sin(t*.032)*.166)
   }
   rattleLines(.74*shake(s),.88);
   if(!under){
    const gleaming=pulse(t,748,886,961,1127)+pulse(t,3810,3913,3944,4083);
    gleam(fx-1,fy-1,gleaming,.56*z);
    if(rad)gleam(rx-6,ry+3,pulse(t,1291,1371,1389,1536),.66)
   }
   return
 }
 if(t<0&&i!==22)return;
 if(i>0&&i<15){
  const [X,Y]=({1:[101,98],2:[96,98],3:[103,98],4:[103,127],5:[101,74],6:[104,108],7:[98,104],8:[94,114],9:[97,100],10:[104,89],11:[93,93],12:[95,103],13:[96,84],14:[92,134]})[i];
  if([1,3,4,5,6,8,9,10,14].includes(i)){
   wind(i===9?116:143,337,i===9?1.02:i===3?.41:.65,114);recoilSmoke(249,150,142,.82)
  }
  hit(X,Y,340,i===3?.58:i===6||i===11?.73:i===14||i===4?1.13:.81);
  if(i===1){
   fangBite(X,Y,341,1.01);
   splash(X,Y,351,.73,11);recoilSmoke(x,149,369,.9)
  }
  if(i===2){
   charge(fx,fy,pulse(t,63,136,172,237),.5);
   for(let j=0;j<5;j++)glob(149+21*j,340+13*j,103-(j%3)*9,73+j*12,35-j*12,j===2?1.6:1,j);
   splash(X,Y,344,.95,19);venomPool(X,151,414,.79,382)
  }
  if(i===3&&!under){
   const q=pulse(t,255,316,331,410);
   spark(X+13,Y-6,PI,39,1,hot,q);spark(X+7,Y+3,PI,29,1.08,light,q)
  }
  if(i===4){
   trail(x,y,193,337,.92);scour(115,151,338,1.08);splash(109,139,345,.81,11);
   if(under)ripple(107,122,335,.96,.88,light)
  }
  if(i===5){
   if(!under)slash(X+5,Y+9,333,-.99,1.27);
   fragments(X,Y,348,.86,10);fangBite(X,Y,352,.8)
  }
  if(i===6){
   if(!under)bolt(fx,fy,99,104,tick,light,1.22,pulse(t,233,315,353,447));
   signalDrain(378,718,3);if(under)ripple(X,Y,340,.73,.81,trim)
  }
  if(i===7){
   charge(cx,cy,pulse(t,44,151,201,289),.57);
   for(let j=0;j<3;j++){
    const u=(t-171-j*168)/345;if(u<0||u>1||under)continue;
    const a=pulse(u,0,.13,.53,1),r=12+29*step(u*1.72),XX=mix(210,90,step(u*1.93));
    local(XX,102,a,()=>{
     ring(0,0,r*.43,r,fire,2.95);ring(-.9,0,r*.43,r,hot,.89);
     for(let m=0;m<4;m++){
      const th=m*PI*.5+t*.007;
      gem(.43*r*cos(th),r*sin(th),1,.41,th)
     }
    })
   }
  }
  if(i===8){
   if(!under){slash(X+9,Y-3,339,-.36,1.19);slash(X+3,Y-3,392,-.33,.72,true)}
   splash(X,Y,347,.7,9)
  }
  if(i===9){
   trail(x,y,127,308,1.02);
   if(!under){
    slash(99,98,337,-.17,1.27);
    let a=pulse(t,242,301,366,440);
    for(let q=0;q<4;q++)spark(105+q*32,74+36*prng(q+11),PI-.11,30+44*prng(q+11),.87,light,a*(.84-prng(q)*.42))
   }
  }
  if(i===10){
   splitGuard(100,101,340,1.04);hit(X,111,469,.76);
   if(!under){slash(104,93,343,.94,.91);slash(92,113,471,-.61,.8,true)}
  }
  if(i===11){
   launch(191,340,X,Y,15,.84);
   if(!under){
    const a=pulse(t,301,356,449,612);
    for(let j=0;j<7;j++){
     let a0=j*TAU/7+t*.005;
     bolt(X,Y,X+cos(a0)*36,Y+sin(a0)*32,j*61+tick,j%2?fire:trim,.78,a)
    }
   }
   splash(93,93,355,.64,8);signalDrain(492,945,5);
   if(under)ripple(X,Y,342,1,1,light,356)
  }
  if(i===12){
   charge(fx+1,fy-2,pulse(t,40,116,173,225),.62);
   launch(174,340,X,Y,0,1.17);
   fangBite(94,105,340,.92);
   splash(X,Y,359,.98,11);signalDrain(626,1144,7);
   if(!under)gleam(cx,cy,pulse(t,842,915,953,1119),.74)
  }
  if(i===13){
   const a=pulse(t,134,293,717,995);
   const src=poseAtTime(13,146,rad),q=R(t,140,330);
   if(!under&&a>0){
    const trace=u=>[mix(src.fx,X,u),curve(src.fy,2,39,u)];
    ribbon(trace,q,1,4.9,fire,pulse(t,142,211,330,509));
    local(X,39,a,()=>{
     ring(0,0,53,9,light,1.7);ring(0,0,48,7,hot,.64);
     for(let j=0;j<6;j++){let l=j*PI/3+t*.004;gem(cos(l)*52,sin(l)*9,1,.56,l)}
    },.23+.83*q)
   }
   for(let j=0;j<24;j++){
    const e=340+j*24,tx=X+sin(2.4*j)*43,ty=82+prng(j+21)*62,h=(t-e+126)/132;
    if(h>0&&h<=1&&!under){
     const xx=tx+10*(1-h),yy=mix(39,ty,h**1.42);
     ray(xx+2,yy-14*h,xx,yy,1.77,light,.59);
     drip(xx,yy,(2.5+1.74*prng(55+j))*h**.5,1,.09,j%5===0?trim:fire)
    }
    if(j%3===0)splash(tx,ty,e,.46,5)
   }
   venomPool(X,150,358,1.24,617);
   if(under)glow(X,95,68,fire,a*.66)
  }
  if(i===14){
   if(under){scour(104,151,320,1.39);splitFloor(107,150,338,1.44);blastRing(98,151,435,1.27)}
   else{splash(104,116,343,1.32,16);fragments(101,137,340,.96,13)}
   venomPool(98,150,413,.98,254)
  }
  return
 }
 if(i===16||i===22){
   const block=i===22,on=block?1-R(t,281,574):pulse(t,109,298,913,1184),q=block?pulse(t,-40,38,104,313):0;
   const X=x-p.width*.37,Y=y-p.height*.401;
   if(under){
    glow(x,cy,68*z,edge,.48*on);
    if(block)scour(x,151,9,.75);else blastRing(x,151,289,.72*z)
   }else{
    local(X,Y,on,()=>{
     const grad=g.createLinearGradient(-24,0,14,0);grad.addColorStop(0,col(fire,.41));grad.addColorStop(1,col(light,.03));
     path('M10 -45Q-27 -18 -18 9Q-9 31 18 34Q-25 0 10 -45Z',grad);
     path('M10 -45Q-29 -18 -18 9Q-10 29 18 34Q-32 6 10 -45Z',col(gold,.58),alloy,1.1);
     for(let n=-1;n<=1;n++)gem(-17+9*n*n,-3+n*23,.95,.71,n*-.67);
     star(-17,-4,6+q*7,.9,white,t*.005)
    },z*(.87+q*.074));
    if(block){hit(X-10,Y,0,.92);ripple(X-10,Y,0,.78,.5,trim,270)}
   }
 }
 if(i===17){
   hit(cx-14,cy+3,12,1.04);
   if(under)scour(x,150,240,.73);
   else{claw(cx-10,cy,31,-.81,.69);fragments(cx,cy,13,.6,7)}
 }
 if(i===18){
   const a=pulse(t,78,401,880,1306);
   if(under){
    glow(x,cy,78,aqua,a*.39);blastRing(x,150,457,.73);
    for(let j=0;j<3;j++){
      const u=(t-j*174-181)/732;
      if(u>0&&u<1)ring(x,149-u*77*z,54*z,8*z,col(aqua,sin(u*PI)*.67),1.44)
    }
   }else{
    for(let j=0;j<13;j++){
      let h=mod((t-159)*.001+prng(j),1),xx=x+cos(j*2.4)*(.41+prng(j+83)*.21)*p.width,yy=149-h*104*z;
      local(xx,yy,a*sin(h*PI),()=>{
       path('M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z',j%2?aqua:white);glow(0,0,7,aqua,.5)
      },.69+prng(j+94)*.4)
    }
    glow(cx,cy,24,aqua,.62*a);star(cx,cy,9,a,white,.21)
   }
 }
 if(i===19){
  rattleLines(shake(s),1);const a=pulse(t,1128,1447,1870,2272);
  if(under){
   recoilSmoke(x,149,241,1.05);scour(x,151,814,.71);
   glow(x,cy,83,fire,.38*a);
   for(let j=0;j<3;j++){
    const q=(t-1320-j*122)/570;if(q<0||q>1)continue;
    ring(x,149,(31+53*q)*z,8+7*q,col(j===1?trim:light,1-q),1.65)
   }
   for(let n=0;n<9;n++){
    const tilt=(n-4)*.31;
    spark(x+sin(tilt)*73,114-cos(tilt)*59,tilt-PI*.5,29+12*prng(n),1.4,n%2?trim:light,a*.78)
   }
  }else{
   for(let j=0;j<13;j++){
    const q=mod((t-995)*.00097+prng(j+135),1),xx=x+cos(j*2.4)*(.4+prng(j+19)*.33)*p.width;
    if(j%4===0)gem(xx,149-q*108,a*sin(q*PI),.5,t*.004);
    else star(xx,148-q*112,2+2.69*prng(j+17),sin(q*PI)*a,j%2?hot:trim,t*.001+j)
   }
   if(t>1370&&t<2070){
    const b=poseAtTime(19,1460,rad);
    for(let j=0;j<3;j++){
     let h=(t-1400-j*128)/436;
     if(h>0&&h<1)local(b.fx,b.fy-7,1-h,()=>{
      const d=(8+35*h)*z;
      ring(0,0,d,d,light,2.61-1.4*h,3.17,4.72);
      ring(0,0,d+2,d+2,hot,.82,3.17,4.72)
     })
    }
   }
  }
 }
 if(i===20){
  if(under){
   recoilSmoke(x,151,132,.67);
   recoilSmoke(x-29*z,151,593,.83);
   recoilSmoke(x,151,1184,.96);
   pool(g,x,150,p.width*.63,z*9,.76*R(t,480,1213))
  }else{
   splash(cx,cy+7,66,.56,6);
   let b=pulse(t,1143,1204,1292,1677);
   if(b>0){
    const u=R(t,1152,1654);
    for(let j=0;j<5;j++){
     const X=x+z*(11+37*prng(j)+u*12);
     ellipse(X,146-18*sin(PI*u)*prng(j),3.42*b,1.04*b,col(mist,b*.39))
    }
   }
  }
 }
 if(i===21){
  rattleLines(pulse(t,120,219,661,786),1.16);const a=pulse(t,138,275,365,537),jam=pulse(t,287,352,561,814),u=R(t,204,344),crack=R(t,319,570),freq=rad?'#7dfcff':'#f7a4ff';
  if(under){
   glow(95,103,55,fire,.61*jam);glow(cx,cy,48,edge,.52*a);
   ripple(98,97,330,.97,.92,freq,350);
   for(const d of [-1,1])for(let n=0;n<3;n++){
    let k=32+10*n;
    ring(98,100,k,k,col(n%2?light:freq,jam*.83),1.04,d>0?-.86:PI-.86,d>0?.86:PI+.86)
   }
  }else{
   const b=poseAtTime(i,308,rad),xx=b.rx,yy=b.ry;
   if(a>0){
    const trace=q=>[mix(xx,91,q),mix(yy,104,q)+sin(q*23+t*.024)*8*q];
    ribbon(trace,u,1,2.4,trim,a,0);
    const [ex,ey]=trace(u);star(ex,ey,7,a,hot,t*.003)
   }
   if(jam>0){
    for(let d of [-1,1]){
     local(94+11*d*crack,102+7*d*crack,jam,()=>{
      g.scale(d,1);g.lineJoin='round';
      const waveform='M1 6L6 -12L11 8L17 -4L20 0L34 0';
      path(waveform,null,dark,5);path(waveform,null,d<0?freq:light,2.42);path(waveform,null,white,.68);
      for(let j=0;j<4;j++)spark(8+j*8,8+prng(j+2)*19,0,6+prng(j)*5,.82,light,jam)
     },1,d*crack*.19)
    }
    path('M97 79 L85 103 L96 100 L88 124 L108 94 L98 96 L105 79Z',col(white,jam),col(edge,jam),1.23);
    gust(97,101,(t-340)/371,.73,11)
   }
   signalDrain(461,947,6)
  }
 }
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Render behind both independent fighters, in the shared 360 × 200 arena.
function scenery(g,{i,t,rad}){
 const ac=images.sky&&i===15?pulse(t,25,440,3180,3760):0;
 if(ac>0){
  g.save();g.globalAlpha=ac;
  const extra=9*R(t,0,1870);
  g.drawImage(images.sky,-extra*.46,-2-extra*.42,360+extra,203+extra*.563);
  g.fillStyle=rad?'#04162147':'#12051f47';g.fillRect(0,0,360,200);
  const shade=g.createLinearGradient(0,165,0,200);shade.addColorStop(0,'#120f3200');shade.addColorStop(1,'#0c1128bb');g.fillStyle=shade;g.fillRect(0,165,360,35);g.restore()
 }
}

// Action cues use time relative to the end of the preparation frames.
function sample(i,ms,rad){
 const s=poseAtTime(i,ms-actions[i].pre,rad);
 s.pose=s.p.name;
 return s;
}
return {X,ground,actions,sample,drawBody,effects,scenery};
});
