// Tidalume • Standard and Radiant battle animation
window.ScanbornRemakes.register('Tidalume', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[0,0,355,355],"pad":5,"width":105,"ink":105,"height":104,"offX":0,"offY":0,"hand":[-44.1,-21.839999999999996],"tip":[46.2,-31.199999999999992],"core":[-8.315999999999999,-54.16319999999999],"crest":[-12.6,-87.36]},
  {"src":"std1","name":"Inhale","rect":[355,0,354,383],"pad":5,"width":101,"ink":101,"height":107,"offX":0,"offY":0,"hand":[-43.43,-20.329999999999995],"tip":[45.45000000000001,-27.82],"core":[-7.999199999999999,-55.72559999999999],"crest":[-12.12,-89.88]},
  {"src":"std1","name":"Exhale","rect":[709,0,345,350],"pad":5,"width":104,"ink":104,"height":104,"offX":0,"offY":0,"hand":[-43.68,-21.839999999999996],"tip":[45.760000000000005,-31.199999999999992],"core":[-8.236799999999999,-54.16319999999999],"crest":[-12.48,-87.36]},
  {"src":"std1","name":"Crouch","rect":[0,383,386,277],"pad":5,"width":110,"ink":110,"height":81,"offX":0,"offY":0,"hand":[-35.2,-8.099999999999998],"tip":[49.50000000000001,-21.060000000000002],"core":[-15.246,-40.176],"crest":[-23.1,-64.8]},
  {"src":"std1","name":"Pivot","rect":[386,383,328,376],"pad":5,"width":98,"ink":98,"height":107,"offX":5,"offY":0,"hand":[-9.799999999999997,-39.589999999999996],"tip":[40.18,-22.469999999999995],"core":[-2.587199999999998,-55.0622],"crest":[-3.919999999999998,-88.81]},
  {"src":"std1","name":"Rear","rect":[714,383,373,375],"pad":5,"width":107,"ink":107,"height":108,"offX":-9,"offY":0,"hand":[50.29,-57.24],"tip":[-47.08,-24.839999999999996],"core":[6.355800000000001,-54.907199999999996],"crest":[9.629999999999997,-88.56]},
  {"src":"std1","name":"Turn","rect":[0,759,304,372],"pad":5,"width":86,"ink":86,"height":106,"offX":-4,"offY":0,"hand":[25.800000000000004,-4.240000000000004],"tip":[0.8600000000000008,-20.139999999999993],"core":[2.8380000000000027,-54.547599999999996],"crest":[4.300000000000004,-87.97999999999999]},
  {"src":"std1","name":"Hind kick","rect":[304,759,447,370],"pad":5,"width":133,"ink":133,"height":105,"offX":0,"offY":0,"hand":[-59.85,-53.550000000000004],"tip":[-42.56,-100.8],"core":[23.700599999999987,-41.013000000000005],"crest":[35.910000000000004,-66.15]},
  {"src":"std1","name":"Land","rect":[751,759,414,336],"pad":5,"width":118,"ink":118,"height":92,"offX":0,"offY":0,"hand":[-53.1,-4.599999999999994],"tip":[49.56,-78.2],"core":[-17.912399999999998,-39.928],"crest":[-27.139999999999997,-64.39999999999999]},
  {"src":"std2","name":"Stride","rect":[0,0,352,314],"pad":5,"width":119,"ink":119,"height":101,"offX":0,"offY":0,"hand":[-57.12,-2.020000000000002],"tip":[54.739999999999995,-29.290000000000003],"core":[-13.351799999999995,-52.60079999999999],"crest":[-20.229999999999997,-84.84]},
  {"src":"std2","name":"Flash","rect":[352,0,440,214],"pad":5,"width":150,"ink":150,"height":72,"offX":0,"offY":0,"hand":[-70.5,-13.679999999999996],"tip":[70.5,-33.12],"core":[-18.809999999999995,-35.2656],"crest":[-28.5,-56.88]},
  {"src":"std2","name":"Jab","rect":[792,0,376,336],"pad":5,"width":119,"ink":119,"height":105,"offX":2,"offY":0,"hand":[-55.93,-64.05],"tip":[52.36000000000001,-34.65],"core":[-1.5707999999999989,-55.986000000000004],"crest":[-2.380000000000002,-90.3]},
  {"src":"std2","name":"Lift","rect":[0,336,337,369],"pad":5,"width":108,"ink":108,"height":114,"offX":0,"offY":0,"hand":[-48.6,-69.53999999999999],"tip":[47.52,-29.64],"core":[-10.691999999999997,-60.784800000000004],"crest":[-16.199999999999996,-98.03999999999999]},
  {"src":"std2","name":"Tuck","rect":[337,336,323,281],"pad":5,"width":104,"ink":104,"height":90,"offX":0,"offY":0,"hand":[-32.24,-27.899999999999995],"tip":[33.28000000000001,-3.600000000000003],"core":[-10.295999999999998,-45.756],"crest":[-15.599999999999996,-73.80000000000001]},
  {"src":"std2","name":"Dive","rect":[660,336,383,364],"pad":5,"width":118,"ink":118,"height":108,"offX":0,"offY":0,"hand":[-55.459999999999994,-3.240000000000003],"tip":[51.92000000000001,-88.56],"core":[-16.3548,-40.8456],"crest":[-24.78,-65.88]},
  {"src":"std2","name":"Slam","rect":[0,705,376,304],"pad":5,"width":113,"ink":113,"height":94,"offX":0,"offY":0,"hand":[-53.11,-2.8200000000000025],"tip":[47.46000000000001,-85.54],"core":[-14.916,-30.305600000000013],"crest":[-22.6,-48.88]},
  {"src":"std2","name":"Tendril whip","rect":[376,705,421,338],"pad":5,"width":124,"ink":124,"height":99,"offX":-11,"offY":0,"hand":[-58.279999999999994,-63.36],"tip":[58.279999999999994,-18.809999999999995],"core":[18.823200000000007,-50.94539999999999],"crest":[28.519999999999996,-82.17]},
  {"src":"std2","name":"Breaker","rect":[797,705,413,313],"pad":5,"width":134,"ink":134,"height":98,"offX":0,"offY":0,"hand":[-61.64,-56.84],"tip":[57.620000000000005,-22.54],"core":[-5.3063999999999885,-51.646],"crest":[-8.04,-83.3]},
  {"src":"std3","name":"Focus","rect":[0,0,361,328],"pad":5,"width":112,"ink":112,"height":100,"offX":2,"offY":0,"hand":[-20.16,-5.999999999999995],"tip":[44.800000000000004,-16.999999999999993],"core":[-14.784,-52.07999999999999],"crest":[-22.400000000000002,-84]},
  {"src":"std3","name":"Tide","rect":[361,0,407,311],"pad":5,"width":130,"ink":130,"height":99,"offX":1,"offY":0,"hand":[-59.800000000000004,-3.9600000000000035],"tip":[57.20000000000001,-52.470000000000006],"core":[-17.16,-37.4418],"crest":[-26,-60.39]},
  {"src":"std3","name":"Current","rect":[768,0,419,344],"pad":5,"width":119,"ink":119,"height":97,"offX":-4,"offY":0,"hand":[-33.32,-36.86],"tip":[54.739999999999995,-21.339999999999996],"core":[2.3562000000000047,-51.7204],"crest":[3.570000000000003,-83.42]},
  {"src":"std3","name":"Rush","rect":[0,344,413,272],"pad":5,"width":136,"ink":136,"height":86,"offX":1,"offY":0,"hand":[-31.279999999999998,-25.799999999999994],"tip":[62.559999999999995,-30.959999999999997],"core":[-11.668799999999997,-44.788799999999995],"crest":[-17.68,-72.24]},
  {"src":"std3","name":"Renewal","rect":[413,344,334,375],"pad":5,"width":104,"ink":104,"height":114,"offX":-3,"offY":0,"hand":[-47.84,-94.61999999999999],"tip":[36.4,-23.939999999999998],"core":[1.372799999999999,-59.371199999999995],"crest":[2.080000000000002,-95.75999999999999]},
  {"src":"std3","name":"Gather","rect":[747,344,296,362],"pad":5,"width":94,"ink":94,"height":107,"offX":1,"offY":0,"hand":[-15.039999999999997,-53.5],"tip":[42.300000000000004,-32.099999999999994],"core":[-2.481599999999998,-54.398799999999994],"crest":[-3.759999999999998,-87.74000000000001]},
  {"src":"std3","name":"Release","rect":[0,719,360,402],"pad":5,"width":105,"ink":105,"height":109,"offX":0,"offY":0,"hand":[-47.25,-66.49],"tip":[46.2,-27.25],"core":[-3.464999999999997,-56.767199999999995],"crest":[-5.249999999999999,-91.56]},
  {"src":"std3","name":"Ascend","rect":[360,719,373,425],"pad":5,"width":102,"ink":102,"height":114,"offX":0,"offY":0,"hand":[-22.439999999999998,-21.659999999999993],"tip":[32.64000000000001,-20.519999999999992],"core":[-0.6731999999999938,-57.9576],"crest":[-1.020000000000001,-93.48]},
  {"src":"std3","name":"Beacon","rect":[733,719,464,283],"pad":5,"width":143,"ink":143,"height":92,"offX":3,"offY":0,"hand":[-65.78,-7.359999999999996],"tip":[65.78,-23.92],"core":[-23.595,-39.928],"crest":[-35.75,-64.39999999999999]},
  {"src":"std4","name":"Guard","rect":[0,0,387,325],"pad":5,"width":114,"ink":114,"height":92,"offX":0,"offY":0,"hand":[-49.019999999999996,-5.519999999999994],"tip":[50.160000000000004,-30.359999999999996],"core":[-12.038400000000003,-46.2024],"crest":[-18.24,-74.52000000000001]},
  {"src":"std4","name":"Brace","rect":[387,0,381,264],"pad":5,"width":118,"ink":118,"height":77,"offX":0,"offY":0,"hand":[-29.5,-3.8499999999999948],"tip":[53.10000000000001,-5.389999999999996],"core":[-10.124399999999998,-32.940599999999996],"crest":[-15.34,-53.129999999999995]},
  {"src":"std4","name":"Recoil","rect":[768,0,408,378],"pad":5,"width":117,"ink":117,"height":106,"offX":2,"offY":0,"hand":[-53.82,-50.879999999999995],"tip":[51.480000000000004,-28.62],"core":[-5.405399999999996,-55.862],"crest":[-8.190000000000001,-90.1]},
  {"src":"std4","name":"Recover","rect":[0,378,379,326],"pad":5,"width":117,"ink":117,"height":93,"offX":3,"offY":0,"hand":[-45.63,-4.649999999999994],"tip":[53.81999999999999,-26.040000000000003],"core":[-16.98839999999999,-47.2812],"crest":[-25.74,-76.26]},
  {"src":"std4","name":"Bow","rect":[379,378,400,301],"pad":5,"width":116,"ink":116,"height":80,"offX":6,"offY":0,"hand":[-34.8,-3.200000000000003],"tip":[51.040000000000006,-62.400000000000006],"core":[-19.139999999999997,-30.256],"crest":[-29,-48.8]},
  {"src":"std4","name":"Triumph","rect":[779,378,377,383],"pad":5,"width":107,"ink":107,"height":110,"offX":0,"offY":0,"hand":[-49.22,-59.400000000000006],"tip":[48.150000000000006,-39.6],"core":[-2.1185999999999985,-59.333999999999996],"crest":[-3.209999999999997,-95.7]},
  {"src":"std4","name":"Weaken","rect":[0,761,381,292],"pad":5,"width":116,"ink":116,"height":83,"offX":2,"offY":0,"hand":[-39.44,-5.809999999999996],"tip":[51.040000000000006,-18.259999999999998],"core":[-17.6088,-41.6826],"crest":[-26.68,-67.23]},
  {"src":"std4","name":"Sink","rect":[381,761,379,261],"pad":5,"width":118,"ink":118,"height":72,"offX":3,"offY":0,"hand":[-41.3,-2.8800000000000026],"tip":[53.10000000000001,-9.36],"core":[-16.3548,-34.8192],"crest":[-24.78,-56.160000000000004]},
  {"src":"std4","name":"Fallen","rect":[760,761,441,192],"pad":5,"width":128,"ink":128,"height":51,"offX":0,"offY":0,"hand":[-33.28,-2.040000000000002],"tip":[56.32000000000001,-12.24],"core":[-22.809599999999996,-22.7664],"crest":[-34.56,-36.72]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[0,0,365,352],"pad":5,"width":126,"ink":126,"height":124.8,"offX":0,"offY":0,"hand":[-56.7,-29.951999999999998],"tip":[55.440000000000005,-31.2],"core":[-10.810799999999999,-64.22207999999999],"crest":[-16.38,-103.58399999999999]},
  {"src":"rad1","name":"Inhale","rect":[365,0,361,379],"pad":5,"width":121.19999999999999,"ink":121.19999999999999,"height":128.4,"offX":0,"offY":0,"hand":[-54.54,-30.816],"tip":[53.328,-32.1],"core":[-10.398959999999997,-66.07464],"crest":[-15.755999999999998,-106.572]},
  {"src":"rad1","name":"Exhale","rect":[726,0,360,345],"pad":5,"width":124.8,"ink":124.8,"height":124.8,"offX":0,"offY":0,"hand":[-56.16,-29.951999999999998],"tip":[54.912000000000006,-31.2],"core":[-10.707839999999997,-64.22207999999999],"crest":[-16.224,-103.58399999999999]},
  {"src":"rad1","name":"Crouch","rect":[0,379,368,290],"pad":5,"width":132,"ink":132,"height":97.2,"offX":0,"offY":0,"hand":[-43.559999999999995,-10.691999999999998],"tip":[59.400000000000006,-27.216000000000005],"core":[-17.424,-47.00592],"crest":[-26.400000000000002,-75.816]},
  {"src":"rad1","name":"Pivot","rect":[368,379,361,371],"pad":5,"width":117.6,"ink":117.6,"height":128.4,"offX":5,"offY":0,"hand":[-12.935999999999998,-48.792],"tip":[49.392,-35.952000000000005],"core":[-5.433119999999995,-66.07464],"crest":[-8.232000000000001,-106.572]},
  {"src":"rad1","name":"Rear","rect":[729,379,370,374],"pad":5,"width":128.4,"ink":128.4,"height":129.6,"offX":-9,"offY":0,"hand":[59.064,-63.504],"tip":[-55.212,-36.288000000000004],"core":[8.474400000000008,-66.69215999999999],"crest":[12.839999999999998,-107.56799999999998]},
  {"src":"rad1","name":"Turn","rect":[0,753,301,373],"pad":5,"width":103.2,"ink":103.2,"height":127.19999999999999,"offX":-3,"offY":0,"hand":[31.992000000000008,-6.3599999999999905],"tip":[0,-19.080000000000002],"core":[0,-65.45711999999999],"crest":[0,-105.57599999999998]},
  {"src":"rad1","name":"Hind kick","rect":[301,753,456,353],"pad":5,"width":159.6,"ink":159.6,"height":126,"offX":0,"offY":0,"hand":[-73.416,-68.04],"tip":[-49.476,-118.44],"core":[27.387359999999994,-52.3404],"crest":[41.496,-84.41999999999999]},
  {"src":"rad1","name":"Land","rect":[757,753,407,317],"pad":5,"width":141.6,"ink":141.6,"height":110.39999999999999,"offX":0,"offY":0,"hand":[-58.056000000000004,-6.6239999999999934],"tip":[60.888000000000005,-83.904],"core":[-18.6912,-52.020480000000006],"crest":[-28.32,-83.904]},
  {"src":"rad2","name":"Stride","rect":[0,0,344,289],"pad":5,"width":142.79999999999998,"ink":142.79999999999998,"height":121.19999999999999,"offX":0,"offY":0,"hand":[-67.11599999999999,-4.848000000000003],"tip":[65.68799999999999,-32.724],"core":[-14.137199999999995,-62.36951999999999],"crest":[-21.41999999999999,-100.59599999999999]},
  {"src":"rad2","name":"Flash","rect":[344,0,412,208],"pad":5,"width":180,"ink":180,"height":86.39999999999999,"offX":0,"offY":0,"hand":[-82.8,-19.007999999999996],"tip":[79.20000000000002,-33.696],"core":[-17.819999999999997,-41.78304],"crest":[-26.999999999999993,-67.392]},
  {"src":"rad2","name":"Jab","rect":[756,0,379,341],"pad":5,"width":142.79999999999998,"ink":142.79999999999998,"height":126,"offX":2,"offY":0,"hand":[-65.68799999999999,-75.6],"tip":[65.68799999999999,-46.62],"core":[0.9424800000000071,-67.1832],"crest":[1.428000000000001,-108.36]},
  {"src":"rad2","name":"Lift","rect":[0,341,331,352],"pad":5,"width":129.6,"ink":129.6,"height":136.79999999999998,"offX":0,"offY":0,"hand":[-59.616,-84.81599999999999],"tip":[51.84,-38.304],"core":[-13.685760000000004,-71.24543999999999],"crest":[-20.735999999999997,-114.91199999999998]},
  {"src":"rad2","name":"Tuck","rect":[331,341,329,288],"pad":5,"width":124.8,"ink":124.8,"height":108,"offX":0,"offY":0,"hand":[-37.44,-31.320000000000004],"tip":[56.160000000000004,-33.48],"core":[-13.178880000000003,-54.2376],"crest":[-19.967999999999996,-87.48]},
  {"src":"rad2","name":"Dive","rect":[660,341,373,351],"pad":5,"width":141.6,"ink":141.6,"height":129.6,"offX":0,"offY":0,"hand":[-63.72,-5.184000000000005],"tip":[62.30400000000001,-106.272],"core":[-22.429440000000003,-50.62176],"crest":[-33.983999999999995,-81.648]},
  {"src":"rad2","name":"Slam","rect":[0,693,372,327],"pad":5,"width":135.6,"ink":135.6,"height":112.8,"offX":0,"offY":0,"hand":[-61.019999999999996,-3.384000000000003],"tip":[58.30800000000001,-97.008],"core":[-18.794159999999998,-33.569279999999985],"crest":[-28.476000000000003,-54.144]},
  {"src":"rad2","name":"Tendril whip","rect":[372,693,413,345],"pad":5,"width":148.79999999999998,"ink":148.79999999999998,"height":118.8,"offX":-11,"offY":0,"hand":[-69.93599999999999,-78.40799999999999],"tip":[61.007999999999996,-9.503999999999994],"core":[18.65951999999999,-62.6076],"crest":[28.272000000000006,-100.97999999999999]},
  {"src":"rad2","name":"Breaker","rect":[785,693,412,302],"pad":5,"width":160.79999999999998,"ink":160.79999999999998,"height":117.6,"offX":0,"offY":0,"hand":[-75.576,-67.03200000000001],"tip":[65.928,-32.928000000000004],"core":[-7.428959999999993,-60.51695999999999],"crest":[-11.256,-97.60799999999999]},
  {"src":"rad3","name":"Focus","rect":[0,0,363,322],"pad":5,"width":134.4,"ink":134.4,"height":120,"offX":2,"offY":0,"hand":[-21.503999999999998,-5.999999999999992],"tip":[59.13600000000001,-26.4],"core":[-16.853759999999994,-58.776],"crest":[-25.536,-94.80000000000001]},
  {"src":"rad3","name":"Tide","rect":[363,0,391,308],"pad":5,"width":156,"ink":156,"height":118.8,"offX":1,"offY":0,"hand":[-73.32,-4.752000000000004],"tip":[65.52000000000001,-78.40799999999999],"core":[-21.6216,-47.87639999999999],"crest":[-32.760000000000005,-77.21999999999998]},
  {"src":"rad3","name":"Current","rect":[754,0,397,330],"pad":5,"width":142.79999999999998,"ink":142.79999999999998,"height":116.39999999999999,"offX":-4,"offY":0,"hand":[-37.128,-40.739999999999995],"tip":[62.832,-24.443999999999996],"core":[1.8849599999999982,-59.89943999999999],"crest":[2.856000000000002,-96.612]},
  {"src":"rad3","name":"Rush","rect":[0,330,423,266],"pad":5,"width":163.2,"ink":163.2,"height":103.2,"offX":1,"offY":0,"hand":[-39.168,-25.8],"tip":[66.912,-31.991999999999994],"core":[-9.694079999999992,-52.466879999999996],"crest":[-14.687999999999994,-84.62400000000001]},
  {"src":"rad3","name":"Renewal","rect":[423,330,328,356],"pad":5,"width":124.8,"ink":124.8,"height":136.79999999999998,"offX":-3,"offY":0,"hand":[-57.408,-113.54399999999998],"tip":[54.912000000000006,-21.888],"core":[4.118400000000004,-71.24543999999999],"crest":[6.2400000000000055,-114.91199999999998]},
  {"src":"rad3","name":"Gather","rect":[751,330,312,336],"pad":5,"width":112.8,"ink":112.8,"height":128.4,"offX":1,"offY":0,"hand":[-22.560000000000002,-64.2],"tip":[50.760000000000005,-39.803999999999995],"core":[-5.955840000000001,-66.87071999999999],"crest":[-9.024000000000001,-107.856]},
  {"src":"rad3","name":"Release","rect":[0,686,408,395],"pad":5,"width":126,"ink":126,"height":130.79999999999998,"offX":0,"offY":0,"hand":[-59.22,-62.78399999999999],"tip":[52.92,-44.47199999999999],"core":[-1.6631999999999987,-68.12063999999998],"crest":[-2.5200000000000022,-109.87199999999999]},
  {"src":"rad3","name":"Ascend","rect":[408,686,379,430],"pad":5,"width":122.39999999999999,"ink":122.39999999999999,"height":136.79999999999998,"offX":0,"offY":0,"hand":[-31.823999999999998,-35.568],"tip":[46.512,-21.888],"core":[-1.6156799999999987,-71.24543999999999],"crest":[-2.448000000000002,-114.91199999999998]},
  {"src":"rad3","name":"Beacon","rect":[787,686,439,312],"pad":5,"width":171.6,"ink":171.6,"height":110.39999999999999,"offX":3,"offY":0,"hand":[-80.65199999999999,-17.664],"tip":[72.072,-30.912],"core":[-28.313999999999997,-52.70496],"crest":[-42.9,-85.008]},
  {"src":"rad4","name":"Guard","rect":[0,0,398,313],"pad":5,"width":136.79999999999998,"ink":136.79999999999998,"height":110.39999999999999,"offX":0,"offY":0,"hand":[-58.82399999999999,-5.5199999999999925],"tip":[64.29599999999999,-34.22399999999999],"core":[-15.348959999999993,-54.073919999999994],"crest":[-23.255999999999997,-87.216]},
  {"src":"rad4","name":"Brace","rect":[398,0,409,257],"pad":5,"width":141.6,"ink":141.6,"height":92.39999999999999,"offX":0,"offY":0,"hand":[-36.816,-4.619999999999993],"tip":[63.720000000000006,-7.391999999999996],"core":[-14.018399999999996,-42.393119999999996],"crest":[-21.239999999999995,-68.37599999999999]},
  {"src":"rad4","name":"Recoil","rect":[807,0,385,343],"pad":5,"width":140.4,"ink":140.4,"height":127.19999999999999,"offX":2,"offY":0,"hand":[-65.988,-54.695999999999984],"tip":[57.56400000000001,-27.983999999999995],"core":[-2.779919999999998,-66.24575999999999],"crest":[-4.211999999999996,-106.84799999999998]},
  {"src":"rad4","name":"Recover","rect":[0,343,401,301],"pad":5,"width":140.4,"ink":140.4,"height":111.6,"offX":3,"offY":0,"hand":[-56.160000000000004,-6.6959999999999935],"tip":[64.584,-35.711999999999996],"core":[-20.386079999999993,-54.66168],"crest":[-30.887999999999998,-88.164]},
  {"src":"rad4","name":"Bow","rect":[401,343,403,263],"pad":5,"width":139.2,"ink":139.2,"height":96,"offX":6,"offY":0,"hand":[-47.32799999999999,-2.8800000000000026],"tip":[57.072,-71.03999999999999],"core":[-24.805439999999994,-35.712],"crest":[-37.583999999999996,-57.599999999999994]},
  {"src":"rad4","name":"Triumph","rect":[804,343,360,376],"pad":5,"width":128.4,"ink":128.4,"height":132,"offX":0,"offY":0,"hand":[-59.06400000000001,-67.32000000000001],"tip":[50.076,-35.64],"core":[-5.084639999999989,-69.56400000000001],"crest":[-7.704,-112.2]},
  {"src":"rad4","name":"Weaken","rect":[0,719,388,257],"pad":5,"width":139.2,"ink":139.2,"height":99.6,"offX":2,"offY":0,"hand":[-43.151999999999994,-6.971999999999995],"tip":[57.072,-18.923999999999992],"core":[-21.130559999999996,-47.549040000000005],"crest":[-32.016,-76.692]},
  {"src":"rad4","name":"Sink","rect":[388,719,405,231],"pad":5,"width":141.6,"ink":141.6,"height":86.39999999999999,"offX":3,"offY":0,"hand":[-48.14399999999999,-3.4560000000000026],"tip":[59.472,-7.775999999999996],"core":[-22.429440000000003,-40.175999999999995],"crest":[-33.983999999999995,-64.8]},
  {"src":"rad4","name":"Fallen","rect":[793,719,417,158],"pad":5,"width":153.6,"ink":153.6,"height":61.199999999999996,"offX":0,"offY":0,"hand":[-16.895999999999997,-4.895999999999997],"tip":[69.12,-9.180000000000001],"core":[-27.371519999999993,-25.043039999999998],"crest":[-41.472,-40.39199999999999]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=248,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Tidal Spin","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack","Bubble Tail"]},
  {"i":2,"name":"Luminous Tide","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack","Foam Bolt"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Luminous Current","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Pearl Renewal","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Luminous Renewal","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Beacon of the Deep","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":660,"aliases":["Support","Role move"],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[660],2:[660],3:[660],4:[660],5:[660],6:[660],7:[660],8:[660],9:[660],10:[660],11:[660],12:[660,765],13:[660,790],14:[660],15:[2370],16:[660],17:[400],18:[660],19:[640,1261],20:[320],21:[660,770],22:[320]};
take(0,[0,350,1,920,0,1340,2,1492,0,1887,1,2530,0,3120,2,3297,0,3604,1,4228,0]);
// Turn on the vertical axis. On the half turn the hind hooves reach the target.
take(1,[0,129,3,281,4,406,5,555,7,780,6,919,8,1081,3,1235,9,1425,8,1560,0],[107,0,0],[252,6,0],[342,-8,6],[477,-27,12],[635,-54,12,1],[742,-61,10,1],[820,-69,5],[956,-60,0],[1083,-60,0],[1334,-23,7],[1469,-10,0],[1606,0,0]);
take(2,[0,134,18,292,19,830,8,1073,30,1324,0],[124,0,0],[246,6,0],[382,-10,0],[739,-9,0],[1080,0,0]);
take(3,[0,175,3,315,9,516,11,757,9,883,8,1083,0],[119,0,0],[273,8,0],[438,-30,5],[610,-49,0,1],[729,-52,0,1],[860,-33,4],[958,-14,0],[1097,0,0]);
take(4,[0,119,3,222,12,354,13,481,14,615,15,889,3,1032,9,1236,8,1417,0],[153,0,0],[347,-30,23],[450,-49,21],[591,-71,6],[642,-70,0,1],[814,-74,0,1],[953,-60,0],[1139,-35,9],[1280,-12,0],[1441,0,0]);
take(5,[0,122,18,248,3,376,9,458,10,570,17,844,11,998,8,1162,30,1402,0],[119,0,0],[315,6,0],[420,-14,5],[535,-49,4],[624,-65,0,1],[805,-65,0,1],[973,-55,1],[1270,-12,0],[1428,0,0]);
take(6,[0,165,18,281,3,418,11,564,9,771,8,959,30,1197,0],[122,0,0],[308,4,0],[513,-26,4],[633,-57,8,.87],[714,-57,7,.87],[834,-46,0],[1076,0,0]);
take(7,[0,127,18,291,20,769,22,974,18,1185,1,1372,0],[125,0,0],[242,2,0],[361,-5,2],[706,-5,3],[1008,0,0]);
take(8,[0,135,3,226,9,379,12,544,16,836,18,996,30,1132,8,1429,0],[152,0,0],[290,-8,1],[488,-42,8],[635,-65,4,1],[764,-70,7,1],[875,-53,4],[1168,-26,0],[1475,0,0]);
take(9,[0,167,18,284,3,405,9,522,10,750,17,892,9,1074,8,1335,0],[159,0,0],[335,9,0],[474,-15,7],[630,-78,10,1],[745,-76,10,1],[830,-66,2],[988,-34,6],[1151,-17,0],[1329,0,0]);
take(10,[0,107,27,234,28,384,12,523,17,610,8,827,15,1058,3,1196,9,1371,30,1519,0],[114,0,0],[295,0,0],[473,-27,8],[562,-53,10],[647,-74,4,1],[782,-78,2,1],[888,-65,0],[1124,-43,0],[1255,-23,6],[1402,-9,0],[1543,0,0]);
take(11,[0,129,3,283,21,746,19,931,8,1111,30,1326,0],[120,0,0],[210,7,0],[380,-12,0],[803,-10,0],[1145,0,0]);
take(12,[0,155,31,295,18,416,23,612,24,961,25,1296,24,1494,31,1690,18,1862,0],[337,0,0],[639,0,6],[1095,0,14],[1423,0,0]);
take(13,[0,120,18,301,22,786,23,1033,24,1321,18,1544,0],[115,0,0],[288,3,0],[362,-3,2],[758,-4,3],[1004,0,3],[1330,0,0]);
take(14,[0,94,3,188,12,298,13,472,14,701,15,1048,3,1231,12,1409,8,1665,0],[105,0,0],[270,-27,36],[367,-43,46],[464,-57,42],[648,-72,1,1],[760,-74,0,1],[1004,-74,0,1],[1128,-60,0],[1318,-32,10],[1473,-9,0],[1630,0,0]);
take(15,[0,145,31,367,18,596,23,921,24,1176,12,1405,25,1955,13,2126,26,2694,19,2910,8,3052,18,3229,23,3459,24,3741,31,3951,1,4095,0],[121,0,0],[392,0,0],[780,2,4],[1117,5,9],[1496,5,25],[1817,4,27],[2056,14,23],[2218,-12,18],[2359,-16,12],[2504,-12,11],[2768,-9,7],[2928,-7,0],[3108,0,0],[3482,0,4],[3749,0,0]);
take(16,[0,194,18,388,27,598,28,806,27,1409,18,1637,30,1812,0]);
take(17,[0,385,29,671,30,892,3,1094,8,1270,0],[383,0,0],[490,23,5],[647,18,0],[950,7,0],[1150,0,0]);
take(18,[0,110,30,281,31,508,18,894,23,1109,18,1458,1,1682,0]);
take(19,[0,229,18,439,31,770,3,920,12,1104,24,1250,32,1740,24,1992,31,2226,24,2443,32],[857,0,0],[977,0,4],[1288,0,14],[1350,0,14],[1691,0,0]);
take(20,[0,309,29,554,30,738,33,1104,34,1603,35],[307,0,0],[433,13,5],[541,12,0],[1094,9,0],[1577,7,0]);
take(21,[0,127,18,320,23,566,24,974,23,1161,18,1404,0]);
take(22,[27,302,28,584,27,1066,18,1214,30,1426,0],[300,0,0],[380,10,0],[596,5,0],[895,0,0]);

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
 const act=takes[i],k=poseAt(act.poses,t),z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 let [dx,lift,f]=route(t,act.path);
 const drift=(4+2.2*sin(t*TAU/2300))*(i===20?1-R(t,285,1090):[1,3,4,5,8,10,14].includes(i)?1-pulse(t,380,601,1070,1314):1);
 let x=mix(X+dx+z*p.offX,p.ink/2+({1:97,3:106,4:92,5:102,6:96,8:94,9:90,10:80,14:81}[i]||100),f);
 const y=ground-lift-drift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,cx,cy,hx,hy,fx,fy,rx,ry,lift:lift+drift,f}
}

const echoes=new Map();
function speedEcho(g,s,delay,strength){
 const q=poseAtTime(9,s.t-delay,s.rad),p=q.p;
 const a=strength*pulse(s.t,382,464,707,842)*C((q.x-s.x+delay*.19-4)/17);
 if(a<.02)return;
 const [,,w,h]=p.rect,d=p.pad,sx=p.ink/(w-2*d),sy=p.height/(h-2*d);
 if(!echoes.has(p)){
  const cv=mkcanvas(w,h),ct=cv.getContext('2d');
  ct.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
  ct.globalCompositeOperation='source-atop';
  ct.fillStyle=q.rad?'#8999ffad':'#ffe070bd';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.ink/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad,k}=s;
 if(!clean){
   const loss=i===20?R(t,908,1640):0,spread=61+loss*11;
   pool(g,x,ground-1,spread*z,7.3*z,.84-.62*C(lift/49));
   if(i===9&&t>390&&t<869){speedEcho(g,s,127,.22);speedEcho(g,s,79,.35);speedEcho(g,s,43,.5)}
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.ink/(w-d*2),dh=p.height/(h-d*2);
 if(i===0) idleDraw(g,s,dw,dh);else
 g.drawImage(images[p.src],a,b,w,h,x-p.ink/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
 if(!clean)lightBell(g,s,dw,dh);
}

// Each bell has two separately pivoted outer filaments. The bell and legs stay rigid.
function tips(hinge,upper,lower,split,base){
 let a=hinge-.32;
 return [[hinge,upper,'M'+a+' 22H103V'+(split+3.6)+'L86 '+split+'H'+a+'Z'],
         [hinge,lower,'M'+a+' '+split+'H86L103 '+(split+3.6)+'V'+(base+5)+'H90L88 '+base+'H'+a+'Z']]
}
const joints=[
 [tips(77,35.6,39.7,37.6,53.5),tips(77,31,35.9,33.5,51),tips(77,36,39.8,38,54)],
 [tips(74,36.1,39.4,37.9,51.6),tips(77,31.4,34.5,33,51),tips(74,35.4,38.9,37,51.3)]
];
const segmented=new Map();
function idleDraw(g,s,dw,dh){
 const {k,rad,t,p,x,y}=s,[,,w,h]=p.rect,d=p.pad;
 if(!segmented.has(p)){
   const base=mkcanvas(w,h),ctx=base.getContext('2d');ctx.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
   ctx.translate(d,d);ctx.scale((w-2*d)/100,(h-2*d)/100);
   ctx.globalCompositeOperation='destination-out';
   const moving=joints[+rad][k].map(([ax,ay,edge],n)=>{
    const f=mkcanvas(w,h),cg=f.getContext('2d'),mask=new Path2D(edge);
    cg.save();cg.translate(d,d);cg.scale((w-2*d)/100,(h-2*d)/100);cg.clip(mask);cg.resetTransform();cg.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);cg.restore();
    ctx.save();ctx.fill(mask);ctx.restore();
    return [ax*p.ink/100,ay*p.height/100,f]
   });segmented.set(p,{moving,base})
 }
 const {moving,base}=segmented.get(p),pace=t*TAU/4600;
 g.save();g.translate(x-p.ink/2,y-p.height);
 function draw(img){g.drawImage(img,-d*dw,-d*dh,w*dw,h*dh)}
 for(let [n,[ax,ay,im]] of moving.entries()){
   const th=n?.080*sin(2*pace-.9)+.022*cos(3*pace):.1*sin(2*pace+.34)+.014*sin(3*pace);
   g.save();g.translate(ax,ay);g.rotate(th);g.translate(-ax,-ay);draw(im);g.restore()
 }
 draw(base);g.restore()
}
const flashes=new Map();
function lightBell(g,s,dw,dh){
 const {i,t,rad,p,x,y}=s,d=p.pad,[,,w,h]=p.rect;
 const power=i===15?.89*pulse(t,425,1570,2430,2850)+.61*pulse(t,3070,3360,3440,3870):
   i===0?.23*(.5+.5*sin(t*TAU/2300)):
   [2,7,11,13].includes(i)?.43*pulse(t,130,306,363,714):
   [12,18,21].includes(i)?.52*pulse(t,324,653,970,1374):0;
 if(power<.006)return;
 if(!flashes.has(p)){
   const f=mkcanvas(w,h),ct=f.getContext('2d'),u=(p.crest[0]+p.ink/2)/dw+d,v=(p.crest[1]+p.height)/dh+d;
   ct.save();ct.translate(u,v);ct.scale(1,.66);
   let l=Math.min((w-2*d)*.46,(h-2*d)*.52);
   const core=ct.createRadialGradient(0,0,0,0,0,l);
   core.addColorStop(0,'#ffffff');core.addColorStop(.47,rad?'#e1faff':'#fffee7');
   core.addColorStop(.7,rad?'#9cc6ffce':'#ffeb93da');core.addColorStop(1,'#FFFFFF00');
   ct.fillStyle=core;ct.fillRect(-l,-l,2*l,2*l);ct.restore();
   ct.globalCompositeOperation='destination-in';ct.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
   flashes.set(p,f)
 }
 g.save();g.globalAlpha*=power;g.drawImage(flashes.get(p),x-p.ink/2-d*dw,y-p.height-d*dh,w*dw,h*dh);g.restore()
}

const palettes=[['#ffffff','#fffde2','#fff099','#ffb427','#b77514','#0c234c'],['#ffffff','#fff8ef','#b6dcff','#818fff','#4439b4','#321c64']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#ffdd84':'#94f5ff',alloy=rad?'#fff2da':'#fff9ca',gold='#ffdf94';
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=poseAtTime(i,tn,rad);positions.push([q.x+13,q.cy])}
  for(let j=-2;j<=2;j++){
   const w=(j===0?7.3:abs(j)===1?2.7:1.15)*strength*a;
   const fill=g.createLinearGradient(positions[0][0],positions[0][1],positions[10][0]+.01,positions[10][1]);
   fill.addColorStop(0,col(j%2?hot:light,a));fill.addColorStop(.48,col(j===0?fire:light,a*.82));fill.addColorStop(1,col(edge,0));
   g.beginPath();
   for(let n=0;n<=10;n++){const [x,y]=positions[n],q=n/10;g.lineTo(x+14*q,y+j*(8+4*q)*strength-w*(1-q)+q*2*sin(n*.38+j))}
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
// Small ballistic bits of foam. Particles arc away from the water instead of floating up forever.
const brine='#43dfff',mistBlue='#c1faff',seaInk='#072c58',deepBlue='#087adb',hotRed='#ff4865',iceWhite='#f4ffff';
function spray(U,V,at,amp=1,count=18,fan=0,duration=455,base=ground+6){
 for(let j=0;j<count;j++){
  if(under!==(j%3===0))continue;
  const delay=prng(119+j),u=(t-at-29*delay)/(duration*(.68+.41*prng(84+j)));if(u<=0||u>=1)continue;
  let h=(prng(53+j)-.5)*2,v=.21+.79*prng(71+j);
  const tx=(h*78+fan*44)*amp,ty=(12+96*v)*amp;
  let px=U+tx*(u-.18*u*u),py=V-ty*u+(ty+46*amp)*u*u;
  if(py>base)continue;
  local(px,py,pulse(u,0,.066,.45,1),()=>{
   path('M-6 0Q-1 -2.13 1 -1.9C4.2 -1.4 3.8 2 1 2Q-2 2 -6 0Z',rad&&j%5===0?light:brine,white,.52);
   ellipse(1,-.86,1.11,.56,white)
  },amp*(.72+delay*.51)*(1-.64*u),Math.atan2(2*(ty+46*amp)*u-ty,tx*(1-.36*u)))
 }
}
function wash(U,V,at,amp=1,depth=465,foam=true){
 const u=(t-at)/depth;if(u<0||u>=1)return;
 const v=1-(1-u)**3,fade=pulse(u,0,.105,.55,1);
 if(under){
  local(U,V,fade,()=>{
   g.scale(1,.21);
   for(let j=0;j<3;j++){
    let h=Math.max(.1,v*58-11*j+8);ring(0,0,h,h,j===0?mistBlue:j===1?brine:iceWhite,1.6+1.7*(1-u),u*1.2+j*3.7,u*1.2+j*3.7+5.54);
   }
  },amp)
 }
 if(foam)for(let side of [-1,1]){
  let f=side===1;
  local(U+side*v*39*amp,V+2,fade,()=>{
   g.scale(side,1);
   let h=amp*sin(u*PI)**.8;if(h<.01)return;
   const L='M-31 0C-7 -3 2 -11 3 -26C6 -23 8 -18 6 -15Q23 -33 38 -31C24 -27 16 -20 17 -11Q26 -16 35 -11Q22 -13 15 -4Q23 -5 29 -1Q4 2 -31 0Z';
   path(L,col(deepBlue,.84),mistBlue,.63);
   path('M-11 0Q8 -5 4 -20Q8 -17 6 -10Q15 -23 26 -26Q13 -18 15 -9Q23 -14 31 -12Q20 -12 13 -4Q3 -1 -11 0Z',brine);
   path('M-19 0Q3 -1 4 -10Q4 -4 2 -3Q12 -9 11 -13Q19 -24 32 -28Q16 -20 15 -8Q21 -13 31 -12Q19 -11 12 -3Z',iceWhite);
   for(let j=0;j<5;j++)ball(7+j*4,-13-j*3+6*sin(j*2+u*4),.6+prng(j),iceWhite)
  },amp*(under?1:.61)*sin(PI*u)**.76)
 }
}
// Inked smoke tapers. Curve normals preserve their shape on a sharp bend.
function plume(curve,width,a,wave=0,back=edge,bright=fire,shine=light){
 if(a<.012||width<=0)return;
 const N=23,pts=[];
 for(let j=0;j<=N;j++)pts.push(curve(j/N));
 const sides=pts.map(([X,Y],j)=>{
  let q=j/N,lo=pts[Math.max(0,j-1)],hi=pts[Math.min(N,j+1)];
  const x=hi[0]-lo[0],y=hi[1]-lo[1],l=Math.hypot(x,y)||1;
  let f=(.8+.22*sin(wave+q*17))*(.81+.23*sin(q*PI))*(1-Math.pow(q,1.62));
  return [-y/l*width*f*.6,x/l*width*f*.6]
 });
 function strip(from,to,c){
  g.beginPath();for(let n=0;n<=2*N+1;n++){
   let j=n<=N?n:2*N+1-n,b=n<=N?from:to,r=typeof b==='function'?b(j/N):b;
   g.lineTo(pts[j][0]+r*sides[j][0],pts[j][1]+r*sides[j][1])
  }
  g.closePath();g.fillStyle=c;g.fill()
 }
 g.save();g.globalAlpha*=C(a);strip(-1,1,back);strip(u=>-.66+.27*sin(u*13+wave),.39,bright);strip(u=>-.94+.35*sin(u*17+wave),u=>-.69+.32*sin(u*17+wave),col(shine,.74));g.restore()
}
const opal=rad?'#a4f3ff':'#fff0ad',peach=rad?'#a5adff':'#ffcc54';
function pearl(X,Y,r,a,base=opal){
 if(r<.08||a<.012)return;
 local(X,Y,a,()=>{
  const grad=g.createRadialGradient(-.39,-.47,.05,.07,.03,1.15);
  grad.addColorStop(0,white);grad.addColorStop(.31,'#fff7eb');grad.addColorStop(.53,base);grad.addColorStop(.79,rad?'#9a82dc':'#80cce2');grad.addColorStop(.93,'#ffe095');grad.addColorStop(1,white);
  ball(0,0,1,grad);ring(0,0,1,1,'#fff3f1',.1);
  ring(0,0,.77,.77,'#ffffffe1',.11,.32,1.83);
  ellipse(-.36,-.44,.22,.14,white);ball(-.65,-.12,.06,white)
 },r)
}
function lustre(U,V,at,n,sz=1,duration=490){
 for(let j=0;j<n;j++){
  if(under!==(j%4===0))continue;
  let u=(t-at-prng(j+4)*76)/duration;if(u<0||u>1)continue;
  const ang=TAU*j/n+.47,dist=sz*(1-(1-u)**3)*(20+42*prng(j+46)),l=U+dist*cos(ang),v=V+dist*sin(ang)*.87-28*u+14*u*u;
  if(v>161)continue;
  if(j%3)pearl(l,v,(2+2.91*prng(j+52))*sz*(1-u*.6),1-u*u,j%2?opal:light);
  else star(l,v,sz*(1-u)*8,.91,white,ang+u*1.8)
 }
}
function halo(U,V,w,h,amt,n,speed=.0045){
 for(let j=0;j<n;j++){
  const angle=t*speed+TAU*j/n;if((sin(angle)<0)!==under)continue;
  let a=U+w*cos(angle),b=V+h*sin(angle),d=2.7+1.3*sin(angle)+1.43*(j%4===0);
  glow(a,b,d*2.8,opal,amt*.39);pearl(a,b,d,amt);
  if(j%4===0)star(a+.6,b-2,d*1.47,amt*abs(cos(angle)),white,.16)
 }
}
if(i===0){
 const u=t*TAU/4600;
 if(!under){
  for(let j=0;j<4;j++){
   const a=Math.max(0,cos(3*u-1.49*j))**6;
   const U=hx+z*(j===1?12:j===2?-16:j===3?22:1),V=hy+z*([-9,-4,2,2][j]);
   star(U,V,5.4*z,a*.97,j%2?hot:gold,.14*sin(2*u));glow(U,V,8,trim,.33*a)
  }
 }
 return
}

 if(i===2||i===7||i===11||i===13){
  // Light leaves the raised hoof, then travels independently of the recovery cels.
  const {fx:ox,fy:oy}=poseAtTime(i,345,rad),px=96,py=103;
  const honey='#ffc436',sun='#ffe881',ivory='#fffdd8',aura=rad?'#869aff':'#ffaf28';
  const ocean=rad?'#383bba':'#e26818',surf=rad?'#8edfff':'#ffdf54',pearlWhite=rad?'#f6eaff':'#fffabd';
  const lens=(X,Y,r,a,tint=sun,angle=0)=>local(X,Y,a,()=>{
   glow(0,0,21,tint,.8);
   for(let n=0;n<4;n++)local(0,0,1,()=>{
    path('M1 0Q10 -6 9 -1Q10 6 1 0Z',col(tint,.86),ivory,.95)
   },1,n*PI*.5);
   star(0,0,10,1,white,PI*.25);ball(0,0,1.7,white)
  },r,angle);
  const pre=pulse(t,122,299,345,420);
  charge(fx,fy,pre,.73);
  if(!under)lens(fx,fy,pre,pre,sun,t*.007);
  const flight=C((t-345)/315);
  if(i===2){
   // A liquid wall peels open and falls forward. The overhanging lip curls
   // independently as the whitewater spreads out across the floor.
   const rise=R(t,345,575),crash=R(t,598,872),breakAt=R(t,537,723),drain=R(t,660,965);
   const a=pulse(t,345,405,745,966),w=.12+.86*rise+.24*drain,h=.21+.79*rise-.94*crash;
   const X=mix(ox,px+3,flight)-21*drain,Y=mix(oy+9,151,R(t,345,464));
   if(under){
    local(X,Y,a,()=>{
     g.scale(w,h);glow(23,-47,70,aura,.72);glow(1,-91,49,surf,.63);
     path('M-23 -85C-5 -119 40 -111 56 -64Q75 -7 114 -4Q76 9 -45 -4C31 -18 34 -97 -23 -85Z',col(ocean,.85),surf,1.3)
    });
    blastRing(ox,151,358,.64);blastRing(px,151,672,1.02)
   }else{
    local(X,Y,a,()=>{
     g.lineCap='round';g.lineJoin='round';g.scale(w,h);
     const wall=g.createLinearGradient(5,-107,32,2);
     wall.addColorStop(0,pearlWhite);wall.addColorStop(.24,surf);wall.addColorStop(.5,col(aura,.97));wall.addColorStop(.81,col(ocean,.91));wall.addColorStop(1,col(surf,.67));
     path('M-21 -77C-14 -120 38 -110 51 -74C67 -32 76 -14 107 -5Q62 9 -43 -2Q28 -23 12 -70Q4 -88 -21 -77Z',wall,pearlWhite,1.2);
     path('M-25 -3Q30 -27 17 -70C12 -82 2 -88 -13 -86C6 -106 51 -68 20 -28Q5 -10 -25 -3ZM4 -6C51 -31 39 -84 16 -93C51 -84 66 -22 4 -6Z',col(surf,.87));
     path('M-5 -89C40 -91 38 -24 -18 -7C48 -39 19 -93 -5 -89ZM21 -94C58 -82 64 -31 23 -11C55 -32 54 -72 21 -94ZM49 -72Q62 -16 95 -9Q61 -10 49 -72Z',pearlWhite);
     // Foam spilling beneath the lip.
     local(6,-87,1,()=>{
      path('M29 0C19 -19 -26 -24 -32 5Q-37 21 -23 33Q-25 27 -21 21Q-17 42 3 37Q-17 31 -10 17Q-8 31 10 26Q-3 15 6 6L18 4Z',surf,ivory,1.2);
      path('M-39 17Q-45 -3 -27 -9Q-36 -10 -44 -3Q-41 -14 -20 -16Q-8 -26 4 -21Q16 -23 25 -14Q35 -11 41 8Q33 0 30 5Q20 -4 14 2Q4 -3 -4 6Q-11 12 -9 21Q-18 10 -12 2Q-23 6 -24 18Q-30 10 -23 -1Q-37 2 -39 17Z',sun,ivory,1.2);
      path('M-40 -5Q-37 -12 -20 -13Q-9 -25 3 -18Q12 -22 24 -13Q14 -15 10 -10Q-1 -16 -7 -10Q-11 -10 -15 -5Q-19 -12 -40 -5ZM-29 1Q-19 -9 -10 -4Q-24 -4 -25 10Q-26 4 -23 0ZM-9 7Q-5 -9 15 -5Q0 -4 -9 7Z',white)
     },1,-.55*breakAt);
     for(let j=0;j<22;j++){
      const u=mod(t/474+prng(j+15),1),dx=8+38*sin(PI*u*.9)-13*u+(j%4)*3;
      local(dx,-7-82*u,sin(PI*u),()=>ellipse(0,0,.52,1.3+3.5*prng(j+547),j%2?ivory:surf),1,cos(u*PI)*.96)
     }
     path('M-52 -3Q-38 -18 -27 -10Q-24 -20 -9 -12Q6 -22 15 -17Q24 -22 34 -14Q45 -19 55 -10Q70 -16 77 -6Q85 -9 108 -4Q50 6 -52 -3Z',surf);
     path('M-49 -3Q-41 -14 -28 -8Q-19 -18 -12 -10Q-3 -15 12 -13Q1 -12 -5 -7Q-14 -10 -20 -6Q-28 -9 -31 -5ZM13 -5Q27 -18 39 -11Q54 -14 62 -6Q50 -11 44 -6Q32 -12 13 -5ZM-22 -2Q53 0 84 -4Q53 4 -22 -2Z',ivory)
    });
    for(let n=0;n<26;n++){
     const v=mod(t/371+prng(n+52),1),d=prng(n+6);
     local(X+w*(14-68*v+(d-.5)*32),Y-h*(93+sin(v*PI)*(15+23*d)-40*v),a*sin(PI*v),()=>{
      ellipse(0,0,2+d*1.8,1+d,n%3?sun:surf);ball(0,-.42,.9,white)
     },1,-1.3+2.5*v)
    }
    local(X,Y+1,a,()=>{
     ring(22,0,80*w,7,surf,1.3);ring(22,0,73*w,4,ivory,1,.2,2.7)
    });
    lens(X-4*w,Y-49*h,1.07,a*(1-crash),sun,-t*.005)
   }
   hit(px,py,660,1.14);spray(px,py-6,660,1.12,29,-.37,427);
   return
  }
  if(i===7){
   // Three travelling hoops wrap a stream of stars. Each hoop is drawn in
   // two passes so the stream passes through its centre.
   const a=pulse(t,345,390,660,810),dx=ox-px,dy=oy-py;
   const theta=Math.atan2(dy,dx),span=Math.hypot(dx,dy);
   const lead=flight*span+24*R(t,660,842),spread=R(t,345,539);
   const hoop=(n,near)=>{
    const axis=lead-spread*n*span*.265;
    const u=R(t,345+n*44,410+n*54),r=(31-n*5)*u+14*R(t,660,814);
    if(r<1)return;
    const a0=near?-PI/2:PI/2,base=n===1?surf:sun;
    local(-axis,0,1,()=>{
     ring(0,0,.36*r,r,col(aura,.32),8,a0,a0+PI);
     ring(0,0,.36*r,r,n===1?aura:honey,4.3,a0,a0+PI);
     ring(0,0,.36*r,r,base,3,a0,a0+PI);
     ring(0,0,.36*r,r,white,1.27,a0,a0+PI);
     const v=t*.015+n*2.2;
     for(let j=0;j<4;j++){
      const b=v+j*PI/2;if((cos(b)>0)!==near)continue;
      const m=.36*r*cos(b),q=r*sin(b);
      glow(m,q,8,base,.86);star(m,q,j%2?4:7,1,white,v*.35);ball(m,q,1.35,white)
     }
    },1,.07*sin(t*.011+n))
   };
   if(!under)local(ox,oy,a,()=>{
    for(let n=2;n>=0;n--)hoop(n,false);
    glow(-lead,0,28,surf,.77);
    for(let side of [-1,1])plume(v=>[-lead*(1-v),side*sin(PI*v)*(5+5*sin(7*v-t*.018))],4.2,.89,t*.03,ocean,aura,pearlWhite);
    join(0,0,-lead,0,sun,2.5,.95);
    for(let j=0;j<21;j++){
     const q=mod(t/371+prng(j+12),1),b=sin(PI*q);
     const m=-lead*q,v=(prng(j+67)-.5)*36*b;
     star(m,v,2.3+prng(j+180)*4.6,b,j%3?ivory:surf,j*.5+t*.006);ball(m,v,b*.89,white)
    }
    lens(-lead,0,1.25,1,sun,t*.008);
    for(let n=2;n>=0;n--)hoop(n,true)
   },1,theta);
   if(under)ripple(px,py,660,1.3,.84,sun,397);
   hit(px,py,660,1.03);return
  }
  if(i===11){
   // Fire in staggered lanes. The later shots overtake the first pair
   // so the five tips converge on the same impact frame.
   if(!under)for(let n=0;n<5;n++){
    const at=345+n*39,u=C((t-at)/(660-at)),a=pulse(t,at,at+37,660,751);
    if(!a)continue;
    const lane=[-37,29,-17,15,0][n],sweep=v=>[mix(ox,px,v),mix(oy,py,v)+lane*sin(PI*v)];
    const [X,Y]=sweep(u),b=Math.atan2(oy-py-lane*PI*cos(u*PI),ox-px);
    const c=n%2?surf:sun;
    plume(v=>sweep(Math.max(0,u-v*Math.min(u,.59))),n===4?10:6.3,a,t*.027+n,ocean,n%2?aura:honey,c);
    local(X,Y,a,()=>{
     glow(0,0,17,c,.85);
     path('M-10 0L3 -4L19 -5L8 -1L26 0L8 1L19 5L3 4Z',c,ivory,.76);
     path('M-9 0L3 -2L12 0L3 2Z',white);
     star(-2,0,6,1,white,.27)
    },(n===4?1.06:.78)*a,b);
    for(let j=0;j<6;j++){
     const r=mod(t/184+prng(j+6*n),1),[m,q]=sweep(Math.max(0,u-r*.55));
     spark(m,q+(j%2?1:-1)*(4+5*r),PI+b,7,.83,c,a*sin(PI*r))
    }
   }
   if(under)ripple(px,py,660,.93,1.51,surf,354);
   if(!under&&t>=660&&t<920){
    const v=(t-660)/260;
    for(let j=0;j<11;j++){
     const b=j*TAU/11+.27,q=1-(1-v)**2,r=8+q*(48+24*prng(j+1));
     spark(px+r*cos(b),py+r*sin(b)*.75,b,(1-v)*39,2.5*(1-v),j%2?sun:pearlWhite,1-v)
    }
   }
   hit(px,py,660,1.14);return
  }
  // A focused shaft of sunlight. Filaments peel away from the strike
  // and carry a green glimmer back to the chest as the caster recovers.
  const mint='#72ffb6',leaf='#19c996',lime='#d5ffa4',focus=pulse(t,345,432,660,756);
  const X=mix(ox,px,flight),Y=mix(oy,py,flight);
  if(!under&&focus>.001){
   const theta=Math.atan2(oy-py,ox-px),span=Math.hypot(ox-X,oy-Y);
   local(ox,oy,focus,()=>{
    ray(0,0,-span,0,25,aura,.23);ray(0,0,-span,0,15,honey,.62);ray(0,0,-span,0,9,sun);ray(0,0,-span,0,4.2,white);
    for(let side of [-1,1]){
     join(0,side*7,-span,side*10,ivory,1,.9);
     for(let j=0;j<9;j++){
      const v=mod(t/305+prng(j+13*side),1);
      spark(-span*v,side*(9+12*prng(j+3*side)),PI,13,.79,j%2?surf:ivory,Math.sin(v*PI))
     }
    }
    glow(-span,0,28,honey,.94);star(-span,0,24,1,white);star(-span,0,14,1,sun,.76);
    ring(0,0,9,21,sun,2.1);ring(0,0,7,18,white,1);
    lens(0,0,1.28,1,sun,t*.006)
   },1,theta)
  }
  hit(px,py,660,.94);
  const flow=pulse(t,660,713,797,991),arrive=C((t-660)/130);
  if(!under&&flow>.001){
   for(let j=0;j<3;j++){
    const at=v=>{
     const f=mix(R(t,790,991),arrive,v);
     return [mix(px,cx,f),mix(py,cy,f)+sin(PI*f)*((j-1)*32+7*sin(7*f+t*.015+j))]
    };
    const [m,q]=at(1);
    plume(v=>at(1-v),4.8,flow,t*.02,leaf,j===1?sun:mint,ivory);
    star(m,q,10,flow,white,t*.012);
    for(let n=0;n<6;n++){
     const w=mod(t/246+n/6,1),[U,V]=at(w);
     star(U,V+4*sin(w*PI*3),4.4,flow*sin(w*PI),lime,n)
    }
   }
  }
  const heal=pulse(t,770,790,914,1286),u=R(t,790,1226);
  if(heal>.001){
   if(under){
    glow(cx,cy,73*z,mint,.71*heal);ripple(cx,cy,790,1.31*z,1,mint,406);
    local(x,150,heal,()=>{
     ring(0,0,49,8,mint,1.72);ring(0,0,41,6,ivory,.81);
     for(let j=0;j<14;j++){
      const dx=42*cos(j*2.4),v=mod(t/465+j/14,1);
      ray(dx,0,dx,-v*99,3,mint,.3*sin(PI*v))
     }
    },z)
   }else{
    glow(cx,cy,36*z,mint,.79*heal);lens(cx,cy,1.79-.6*u,heal,mint,.8*u);
    for(let j=0;j<9;j++){
     const v=C((t-790-17*j)/339),dx=(j%2?1:-1)*(22+prng(j+53)*32);
     local(x+z*(dx+5*sin(5*v+j)),143-v*z*(64+43*prng(j+18)),sin(PI*v)*heal,()=>{
      glow(0,0,11,mint,.85);
      if(j%3)path('M-5 -1.4H-1.4V-5H1.4V-1.4H5V1.4H1.4V5H-1.4V1.4H-5Z',mint,white,.92);
      else star(0,0,9,1,white,.26)
     },.67+.46*prng(j+52))
    }
   }
  }
  return
 }

if(i===15){
 const a=pulse(t,298,987,3177,3793),flame=rad?'#aec0ff':'#ffca40',beam=rad?'#7682ff':'#ff9947';
 const mint='#66ffcc',ice=rad?'#80dfff':'#fff698';
 const buildup=pulse(t,509,1556,1927,2272),lightUp=pulse(t,889,1606,2185,2607);
 const burn=pulse(t,2126,2217,2527,2694),stage=R(t,2126,2370);
 const U=hx,V=hy-1,TX=96-29*R(t,2370,2500),TY=103-18*R(t,2370,2493);
 // Points of light rise through the current and gather in the bell.
 if(under){
   for(let j=0;j<37;j++){
     let f=mod(t/(1854+prng(j)*1305)+prng(j+2),1);
     let px=395*prng(j+8)-16+11*cos(j+f*11),py=195-250*f;
     let amp=sin(f*PI)*a,sz=1+4.2*prng(47+j);
     ring(px,py,sz,sz*1.1,col(mistBlue,.62*amp),.66);
     ring(px,py,sz*.81,sz*.88,col(white,.83*amp),.9,3.54,4.47);
   }
   glow(U,V,83*z,flame,buildup);
   for(let j=0;j<9;j++){
     const w=t*.00073+j*TAU/9,sz=j%2?131:201;
     local(U,V,buildup,()=>{
       const gr=g.createLinearGradient(0,0,sz,0);
       gr.addColorStop(0,hot);gr.addColorStop(.59,col(flame,.24));gr.addColorStop(1,col(ice,0));
       path('M-5 0L'+sz+' -21L'+sz+' 24Z',gr)
     },.86+.14*sin(j+t*.01),w)
   }
   for(let j=0;j<3;j++){
     const u=mod(t/1010+j/3,1),b=(1-u)*buildup;
     ring(x,149,30+u*73,6+14*u,col(ice,b),2.41*b);
     ring(x,151,28+u*71,5+14*u,col(white,b),.95)
   }
 }
 for(let j=0;j<17;j++){
   if((j%3!==1)!==under)continue;
   const u=mod(t/1153+prng(j),1),th=j*2.4+u*3;
   let px=U+(96*(1-u)+12)*sin(th),py=V+(152-V)*(1-u)-12*sin(PI*u);
   let amp=buildup*sin(PI*u)**.7;
   pearl(px,py,(1.5+2.2*prng(45+j))*z,amp,ice);star(px,py,7*amp,amp,white,.14)
 }
 if(!under){
   star(U,V,25*z,lightUp,white,.08);star(U,V,15*z,lightUp,hot,.81);
   for(let j=0;j<2;j++)spark(U,V,PI*j,55*lightUp,1.12,hot,lightUp);
   for(let j=0;j<3;j++){
     let n=mod(t/920+j/3,1),r=(15+39*n)*z;
     ring(U,V,r,r,col(ice,buildup*sin(n*PI)*.8),1.12,2.56+.26*j,5.96-.26*j)
   }
   // A narrow guide ray locks onto the target before the discharge.
   let q=pulse(t,1600,1817,1977,2126);
   const lx=mix(11,96,R(t,1600,1940)),ly=mix(-57,103,R(t,1560,1917));
   join(U,V,lx,ly,ice,1.27,q);gleam(lx,ly,q,.92);
 }
 if(burn>.001){
   let L=Math.hypot(TX-U,TY-V)*stage,theta=Math.atan2(TY-V,TX-U);
   local(U,V,burn,()=>{
     function cone(w0,w1,c){
      g.beginPath();g.moveTo(0,-w0);g.lineTo(L,-w1);g.quadraticCurveTo(L+8,0,L,w1);
      g.lineTo(0,w0);g.closePath();g.fillStyle=c;g.fill()
     }
     let a=(.63+.37*stage)*burn;
     if(under){
       cone(18*a,59*a,col(beam,.44));cone(12*a,38*a,col(ice,.7));
     }else{
       cone(12*a,31*a,col(beam,.83));cone(9*a,22*a,ice);cone(6*a,14*a,white);
       for(let j=0;j<4;j++){
         let h=mod((t-2115)/420+j/4,1),th=h*TAU;
         let r=(21+18*h)*a,px=L*h;
         ring(px,0,r*.28,r,col(ice,.89),1.43,th,th+5.34);
         ring(px,0,r*.23,r*.91,white,.85,th+1,th+5.74);
       }
       for(let j=0;j<18;j++){
         let u=mod((t-2118)/253+prng(132+j),1),d=(j%2?1:-1)*(13+u*22+8*prng(j));
         spark(L*u,d,0,15+20*prng(j+18),1.22,j%3?ice:white,sin(PI*u))
       }
       glow(0,0,40,ice,.93);star(0,0,26,1,white,.2);star(L,0,27,1,white,.07)
     }
   },1,theta);
 }
 hit(96,103,2370,1.55);lustre(92,98,2370,23,1.39,562);
 blastRing(88,150,2390,1.37);wash(86,151,2371,1.43,645);
 spray(93,136,2378,2.1,26,-.12,640);
 // The drain arcs back from the point of impact, beneath the lifted bell.
 for(let j=0;j<6;j++){
   if(under!==(j%3===0))continue;
   const at=2663+57*j,u=C((t-at)/(626-21*j));if(u<=0||u>=1)continue;
   const loc=w=>[mix(82,cx,w),mix(98,cy,w)-sin(w*PI)*(j%2?-32-j*1.2:39+j*4)+sin(w*TAU)*8];
   const v=pulse(u,0,.11,.9,1),[px,py]=loc(u);
   plume(q=>loc(Math.max(0,u-.36*q)),6.8*v,v,u*6,rad?edge:'#078387',mint,white);
   glow(px,py,16,mint,v*.82);pearl(px,py,4.6*z,v,mint);star(px,py,8,v,white,.15)
 }
 const mend=pulse(t,3072,3360,3455,3856);
 if(under)glow(cx,cy,63*z,mint,mend*.86);
 else{
   glow(cx,cy,26,mint,mend*.79);star(cx,cy,15,mend,white,.13);
   for(let j=0;j<12;j++){
     let u=mod((t-3064)/738+prng(j+8),1),w=j*2.4+u*2.8;
     local(x+53*z*sin(w),y-110*u,mend*sin(u*PI),()=>{
       path('M-5 -1.6H-1.6V-5H1.6V-1.6H5V1.6H1.6V5H-1.6V1.6H-5Z',mint,hot,.72)
     },.74+.35*sin(w))
   }
 }
 return
}

if(i>=1&&i<=14&&i!==12){
 const A=beats[i][0],amp=rad?1.04:1;
 // Hooves and bell tendrils sweep ribbons on their way through the target.
 function sweep(U,V,when,ang,size=1,dur=330,sign=1){
  const u=(t-when+129)/(dur+129);if(u<=0||u>=1)return;
  const a=pulse(u,0,.24,.46,1),lead=R(u,0,.47),tail=R(u,.3,1);
  local(U,V,a,()=>{
    const q=v=>[53-58*sin(PI*v),sign*(55-110*v)];
    const fn=v=>q(mix(lead,tail,v));
    if(under){plume(fn,19*a,.59,2,edge,fire,peach);return}
    plume(fn,10*a,.93,1,fire,peach,light);plume(fn,4*a,.95,1,opal,white,white);
    for(let j=0;j<13;j++){const w=(j+.25)/13;if(w>lead||w<tail)continue;
      const [sx,sy]=q(w);
      pearl(sx+7+5*sin(j+t*.007),sy,1.25+1.84*prng(j+64),.91);
    }
    gleam(...q(lead),a,.46)
  },size,ang)
 }
 function contact(ox,oy,sz,n){
  hit(ox,oy,A,sz);lustre(ox,oy,A,n,sz);spray(ox,oy+7,A,.77*sz,8,-.52)
 }
 switch(i){
 case 1:{
   wind(376,641,.65,181);
   const a=pulse(t,180,385,771,1090);
   // A water ribbon follows the pivot and travels around the hind legs in depth.
   for(let j=0;j<2;j++){
    const u=C((t-178)/854),ang=u*TAU*1.28-.82+j*PI;
    let radius=34*z+30*pulse(t,262,521,742,1049);
    function turn(q){
     let theta=ang-3.5*q;
     return [x+radius*cos(theta),y-23+radius*.23*sin(theta)+7*cos(theta)-27*j-17*q]
    }
    const front=q=>sin(ang-3.5*q)>=0;
    if(front(.25)!==under){
     plume(turn,(j?7:12)*a,a*.82,u*4,j?edge:deepBlue,j?fire:brine,j?white:mistBlue);
     plume(q=>{let [x,y]=turn(q);return [x,y-1.4]},3.8*a,a,u*4,light,white,white)
    }
    for(let h=0;h<12;h++){
     const w=mod(h/12+u*.7,1);if(front(w)===under)continue;
     let [px,py]=turn(w);pearl(px,py+5*sin(h*2+u*9),a*(.6+1.51*prng(h)),a*(1-w*.65),j?light:brine)
    }
   }
   if(!under){const q=pulse(t,552,614,710,791);
     gleam(fx,fy,q,1.21);spark(fx,fy,PI,63,2.7,mistBlue,q);spark(fx+2,fy-9,PI-.075,44,1.28,hot,q)
   }
   const impact=poseAtTime(i,A,rad);
   contact(impact.fx,impact.fy,1.02,13);wash(186,151,902,.81,432);spray(171,148,916,.79,13,-.61);break
 }
 case 3:{
  wind(342,635,.47,129);
  if(!under){
   const q=pulse(t,515,634,672,805);
   spark(102,87,PI,70,3.4,opal,q);spark(106,88,PI,49,1.62,white,q);
   gleam(fx,fy,q,.7)
  }
  hit(107,89,A,.73);ripple(107,89,A,.78,.56,opal,298);break
 }
 case 4:case 14:{
  const titan=i===14,sz=titan?1.31:1;
  const a=pulse(t,212,378,A-23,A+170);
  if(under){
   for(let j=0;j<3;j++){
    const u=R(t,260,A);
    ring(105,150,(11+43*(1-u)+j*5)*sz,3+9*(1-u)+j*1.3,col(j===1?gold:opal,a),1.43)
   }
   if(titan){
    for(let j=0;j<5;j++){
      const v=j*1.3+t*.01,w=j%2?9:6;
      plume(q=>[cx+11*(j-2)+q*69+10*q*cos(q*8+v),cy-86*q+9*q*sin(q*9+v)],w,a,v,edge,j%2?light:peach,white)
    }
    splitFloor(108,151,A,1.42);scour(102,151,A,1.37);
   }
  }
  wind(334,A-44,.62*sz,181);
  blastRing(111,151,A,sz);contact(109,119,sz,10);
  wash(101,149,A,1.29*sz,534);spray(114,141,A,1.97*sz,29,.16,580);break
 }
 case 5:{
  const q=pulse(t,460,630,705,862);
  wind(382,662,.84,137);
  if(!under){
   for(const d of [-1,1])spark(97,95,PI-.21*d,93,3.5,opal,q);
   bolt(104,128,114,67,11+tick,white,1.36,q)
  }
  splitFloor(113,151,A,1.12);contact(103,102,1.05,11);
  fragments(104,104,A,.97,12);break
 }
 case 6:{
  let a=pulse(t,365,525,676,811);
  if(!under){
    glow(fx,fy,15,trim,a*.72);star(fx,fy,12,a,hot,.13);
    bolt(fx,fy,101,105,tick,trim,1.62,pulse(t,570,656,694,808));
    ring(104,105,11,11,col(light,a),1.2)
  }
  hit(104,105,A,.59);ripple(104,105,A,.64,1,trim,312);break
 }
 case 8:{
  wind(394,636,.78,126);
  if(!under)gleam(fx,fy,pulse(t,551,624,731,898),1.1);
  sweep(102,95,A,.42,1.08,390);sweep(106,96,A+72,-.48,.81,322);
  if(!under)slash(103,95,A,-.89,.87);
  contact(105,94,1,13);break
 }
 case 9:{
  const q=pulse(t,392,568,745,905);
  if(under)for(let j=0;j<7;j++)spark(138+j*17,70+11*j,PI,88,1.14,j%2?trim:light,q);
  wind(410,706,1.04,177);
  if(!under){slash(98,106,A,-.13,1.18);gleam(108,98,q,.74)}
  hit(100,102,A,1.07);spray(118,144,A,1.26,15,.77);break
 }
 case 10:{
  wind(398,650,.74,176);
  splitGuard(110,106,A,1.22);sweep(111,102,A,.12,1.06,336);
  if(!under)slash(110,104,A,-1.11,1.14);
  hit(106,101,A,1.05);lustre(107,105,A,9,.92);break
 }
 }
 return
}

if(i===12||i===18||i===21){
 const mint='#7fffc7',leaf='#1adca1',deep=rad?'#3f58c4':'#008896',frost='#e5fff5';
 const squad=i!==18,renew=i===12,a=pulse(t,255,586,i===21?1016:1320,i===21?1461:1746);
 // A bevel in the lower bulb and two specular points keep the curved glass readable.
 const dew=(X,Y,r,alpha,angle=0,mend=0)=>local(X,Y,alpha,()=>{
  glow(0,-1,24,mint,.79);
  const teal=g.createLinearGradient(-5,-14,6,9);
  teal.addColorStop(0,white);teal.addColorStop(.23,mint);teal.addColorStop(.52,deep);teal.addColorStop(.8,leaf);teal.addColorStop(1,frost);
  path('M0 -17C-1 -12 -9 -6 -9 0A9 9 0 0 0 9 0C9 -6 2 -12 0 -17Z',teal,frost,1.14);
  path('M-6 3Q0 9 7 1Q5 9 -2 7Q-5 6 -6 3Z',col(frost,.8));
  path('M-7 0Q-8 -5 -2 -10Q-5 -5 -5 -2Z',white);
  ball(4,3,1,white);star(-6,-6,5,1,white,.26);
  local(0,-.6,mend,()=>path('M-4 -1.2H-1.2V-4H1.2V-1.2H4V1.2H1.2V4H-1.2V1.2H-4Z',white,mint,.7),mend)
 },r/9,angle);
 if(under){
  glow(x,97,86*z,mint,a*.38);
  for(let j=0;j<3;j++){
   const p=mod((t-342)/891+j/3,1);
   ring(x,150-(i===21?63:97)*p,46*z*(1-.31*p),10*z,col(j%2?mint:hot,a*(1-p)),2.17*(1-p)+.3)
  }
 }
 if(squad&&!under){
  const origin=poseAtTime(i,433,rad);
  for(let d=-1;d<=1;d++){
   const q=R(t,433+abs(d)*42,842+abs(d)*117);
   const destY=(renew?28:35)+abs(d)*29;
   const point=u=>[mix(origin.cx,245+d*74,u),mix(origin.cy,destY,u)-sin(PI*u)*(d?26:8)];
   const [px,py]=point(q),amount=pulse(t,347,514,renew?1151:910,renew?1451:1197);
   plume(v=>point(q*(1-v*.76)),5,amount*sin(PI*q)*.8,t*.012,deep,leaf,frost);
   dew(px,py+(1.8*sin(t*.012+d))*q,8+2*q,amount,d*.38*sin(q*PI),R(t,650,835));
   for(let j=0;j<6;j++){
    const f=mod(t*.003+j/6,1);
    star(px-d*f*13+4*sin(j+f*4),py+f*26,4*(1-f),amount,white,.13)
   }
  }
 }
 if(renew){
  // Rain sheds from the bell's rim and ripples at the feet.
  const wave=pulse(t,355,552,1236,1637);
  for(let j=0;j<15;j++){
   if(under!==(j%3===0))continue;
   const u=mod((t-370)/782+prng(88+j),1),d=j%2?1:-1;
   const X=hx+d*z*(13+prng(62+j)*17+u*21),Y=mix(hy+7,149,u*u);
   const active=wave*sin(PI*u);
   ray(X,Y-15*u,X,Y,1.3,mint,active*.7);
   dew(X,Y,2.7+prng(42+j)*2.1,active,-d*.23*(1-u));
   if(u>.83)ring(X,149,(u-.83)*55,(u-.83)*11,col(mint,active),1)
  }
  halo(x,146-16*R(t,382,1010),62*z,10,a,18)
 }
 if(!squad){
  // A pair of drifting streams lift the healing light upwards.
  for(let j=0;j<6;j++){
   const u=mod((t-359)/1000+Math.floor(j/2)/3,1),d=j%2?1:-1;
   if(under!==(j===2||j===3))continue;
   const w=v=>[x+d*z*(33+16*sin(v*5+j)+6*sin(v*8)),149-v*124];
   const [X,Y]=w(u),fade=a*sin(PI*u);
   plume(v=>w(u*(1-.57*v)),5,fade*.82,t*.01,deep,leaf,frost);
   dew(X,Y,5.8,fade,d*.3*cos(u*5+j));
   star(X+d*5,Y-4,7,fade,white,u)
  }
  if(!under){
   const b=pulse(t,351,602,877,1205);
   glow(cx,cy,32,mint,b*.83);
   dew(cx,cy,10,b,0,R(t,542,660))
  }
 }
 if(!under)for(let j=0;j<(renew?22:15);j++){
  const u=mod((t-401)/986+prng(j+49),1),r=j*2.4+u*4.1;
  const px=x+(49*z+7*sin(j))*sin(r),py=150-u*(renew?139:111);
  if(abs(px-hx)<18&&abs(py-hy)<14)continue;
  local(px,py,a*sin(u*PI),()=>{
   if(j%3===0)path('M-6 -2H-2V-6H2V-2H6V2H2V6H-2V2H-6Z',mint,white,.89);
   else star(0,0,6,1,j%2?white:gold,r+.2)
  },.5+.53*prng(j))
 }
 return
}
if(i===16||i===22){
 const defend=i===22,at=defend?320:660,a=defend?pulse(t,0,88,1009,1278):pulse(t,244,473,1330,1603);
 const b=defend?pulse(t,292,360,392,532):0;
 const u=x-z*(47-b*7),v=93;
 if(under){
   glow(u,v,45*z,opal,a*.6);
   if(defend)for(let j=-1;j<2;j++){
    const q=R(t,13,at);spark(u-138*(1-q)-9,v+j*14,0,43,2.18,gold,pulse(t,15,160,312,352))
   }
 }else{
  local(u,v,a,()=>{
   const hue=g.createLinearGradient(-22,0,16,0);
   hue.addColorStop(0,col(opal,.79));hue.addColorStop(.5,col(brine,.24));hue.addColorStop(1,col(edge,.03));
   path('M10 -47Q-37 -27 -16 13Q-5 34 11 44Q-17 -7 10 -47Z',hue,white,1);
   for(let j=0;j<8;j++){
    const q=j/7,v=-45+89*q,d=9-30*sin(q*PI);
    pearl(d,v,1.44+1.47*sin(q*PI),.9,opal)
   }
   for(let j=0;j<4;j++){
    let q=mod(t/690+j/4,1);
    star(7-30*sin(q*PI),-37+74*q,4.2,sin(q*PI),white,q)
   }
  },z*(.79+.17*a-.08*b));
  if(defend){
   hit(u-17*z,v,at,.83);ripple(u-17*z,v,at,1,.53,opal,377)
  }else star(fx,fy,11,pulse(t,478,654,714,966),hot,.16);
 }
 if(defend){spray(u-17*z,v+8,at,.96,14,-.39);wash(x,150,453,.65,333,false)}
 return
}
if(i===17||i===20){
 const at=i===17?400:320;
 if(!under){slash(230,86,at,.82,.92);hit(230,86,at,.77)}
 spray(230,86,at,.76,11,.29);
 if(i===20){
  wash(x-5,151,1104,.63);spray(x-7,151,1106,.62,9);
  wash(x-14,151,1606,.89,581);spray(x-35*z,151,1597,.82,16,-.45);
  for(let j=0;j<7;j++){
   const u=R(t,713+64*j,1920+71*j),af=pulse(t,713+j*64,797+j*64,1910+j*65,2898);
   const l=x-25+(j%2?-1:1)*u*(42+38*prng(j+5)),v=80+u*74-abs(sin(u*PI*3))*32*(1-u);
   if(!under)pearl(l,v,1.66+prng(j+71)*1.48,af)
  }
 }
 return
}
if(i===19){
 const a=pulse(t,627,1264,2010,2830);
 if(under){
  for(let n=0;n<23;n++){
   const q=mod(t/1510+prng(n+91),1),u=n%2?1:-1;
   star(x+u*(44+42*q+6*sin(n+q*5)),150-136*q,2.8+4*prng(n+14),a*sin(q*PI),n%3===0?gold:trim,q*2);
  }
 }
 halo(x,139-66*R(t,842,1485)+69*R(t,1608,2144),74*z,11,a,19,.004);
 for(let at of [1261,2443]){
  for(let sgn of [-1,1])lustre(246+sgn*46,57,at,12,.73,529);
  if(!under){const a=pulse(t,at-44,at+51,at+231,at+441);
   gleam(fx,fy,a,.85);gleam(rx,ry,a,.85)}
 }
 wash(x,150,1653,1.03,562);spray(x,150,1671,1.33,18,0,561);
 return
}

}
const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Render behind both independent fighters, in the shared 360 × 200 arena.
function scenery(g,{i,t,rad}){
 const ac=images.sky&&i===15?pulse(t,148,689,3170,3890):0;
 if(ac>0){
  g.save();g.globalAlpha=ac;
  const extra=9*R(t,0,1870);
  g.drawImage(images.sky,-extra*.46,-2-extra*.42,360+extra,203+extra*.563);
  g.fillStyle=rad?'#04162147':'#12051f47';g.fillRect(0,0,360,200);
  const shade=g.createLinearGradient(0,165,0,200);shade.addColorStop(0,'#120f3300');shade.addColorStop(1,'#0c1128bb');g.fillStyle=shade;g.fillRect(0,165,360,35);g.restore()
 }
}

// Motion cues and contacts use elapsed time from the first preparation frame.
function sample(i,ms,rad){
 const s=poseAtTime(i,ms,rad);
 s.pose=s.p.name;
 return s;
}
return {X,ground,actions,sample,drawBody,effects,scenery};
});
