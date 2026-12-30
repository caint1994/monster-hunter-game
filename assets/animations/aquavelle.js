// Aquavelle • Standard and Radiant battle animation
window.ScanbornRemakes.register('Aquavelle', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Stance","rect":[0,0,355,386],"pad":5,"width":102,"height":110,"offX":0,"offY":0,"hand":[-32.64,-75.89999999999999],"tip":[-17.34,-12.099999999999998],"core":[-10.3224,-62.436],"crest":[-22.439999999999998,-83.6]},
  {"src":"std1","name":"Inhale","rect":[355,0,360,412],"pad":5,"width":99,"height":112,"offX":0,"offY":0,"hand":[-26.73,-88.48],"tip":[-15.839999999999998,-7.8399999999999945],"core":[-8.1972,-68.1408],"crest":[-17.82,-94.08]},
  {"src":"std1","name":"Exhale","rect":[715,0,382,374],"pad":5,"width":108,"height":107,"offX":0,"offY":0,"hand":[-28.080000000000002,-70.61999999999999],"tip":[-8.640000000000002,-8.559999999999995],"core":[-8.9424,-59.64179999999999],"crest":[-19.439999999999998,-79.17999999999999]},
  {"src":"std1","name":"Dip","rect":[0,412,319,351],"pad":5,"width":101,"height":104,"offX":0,"offY":0,"hand":[-31.31,-62.4],"tip":[-11.11,-9.359999999999996],"core":[-10.685799999999999,-55.31759999999999],"crest":[-23.229999999999997,-71.75999999999999]},
  {"src":"std1","name":"Coil","rect":[319,412,307,378],"pad":5,"width":89,"height":108,"offX":0,"offY":0,"hand":[-31.15,-72.35999999999999],"tip":[-10.68,-9.719999999999997],"core":[-10.644400000000001,-60.19919999999999],"crest":[-23.14,-79.92]},
  {"src":"std1","name":"Windup","rect":[626,412,353,345],"pad":5,"width":113,"height":110,"offX":0,"offY":0,"hand":[-36.160000000000004,-56.1],"tip":[28.25,-102.3],"core":[-12.4752,-51.776999999999994],"crest":[-27.119999999999997,-62.70000000000001]},
  {"src":"std1","name":"Tail drop","rect":[0,790,398,367],"pad":5,"width":124,"height":114,"offX":0,"offY":5,"hand":[6.2000000000000055,-82.08],"tip":[-59.519999999999996,-23.939999999999998],"core":[6.2744,-66.4506],"crest":[13.639999999999999,-90.06]},
  {"src":"std1","name":"Tail whip","rect":[398,790,412,250],"pad":5,"width":157,"height":100,"offX":0,"offY":4,"hand":[21.98,-56.00000000000001],"tip":[-73.78999999999999,-56.00000000000001],"core":[15.166199999999998,-52.169999999999995],"crest":[32.96999999999999,-67]},
  {"src":"std1","name":"Tail flick","rect":[810,790,409,306],"pad":5,"width":136,"height":105,"offX":0,"offY":6,"hand":[21.760000000000005,-48.3],"tip":[-57.12,-94.5],"core":[13.7632,-48.35249999999999],"crest":[29.919999999999995,-57.75000000000001]},
  {"src":"std2","name":"Swim","rect":[0,0,381,245],"pad":5,"width":135,"height":90,"offX":0,"offY":2,"hand":[-56.699999999999996,-36.900000000000006],"tip":[63.449999999999996,-23.400000000000002],"core":[-21.735,-40.98599999999999],"crest":[-47.25,-48.6]},
  {"src":"std2","name":"Dash","rect":[381,0,410,152],"pad":5,"width":161,"height":54,"offX":0,"offY":2,"hand":[-74.06,-10.799999999999997],"tip":[78.89,-15.660000000000002],"core":[-30.364600000000003,-22.388399999999994],"crest":[-66.01,-24.839999999999996]},
  {"src":"std2","name":"Jab","rect":[791,0,390,322],"pad":5,"width":124,"height":99,"offX":0,"offY":1,"hand":[-9.920000000000002,-59.4],"tip":[1.240000000000001,-4.950000000000005],"core":[-2.8519999999999994,-53.66789999999999],"crest":[-6.199999999999998,-70.28999999999999]},
  {"src":"std2","name":"Ascend","rect":[0,322,280,393],"pad":5,"width":88,"height":118,"offX":0,"offY":0,"hand":[-34.32,-99.11999999999999],"tip":[15.840000000000003,-12.979999999999999],"core":[-10.120000000000001,-75.40199999999999],"crest":[-22,-106.2]},
  {"src":"std2","name":"Apex","rect":[280,322,346,384],"pad":5,"width":110,"height":108,"offX":0,"offY":0,"hand":[-37.4,-58.32000000000001],"tip":[34.10000000000001,-7.559999999999995],"core":[-17.203999999999997,-56.89439999999999],"crest":[-37.4,-73.44]},
  {"src":"std2","name":"Dive","rect":[626,322,367,379],"pad":5,"width":112,"height":108,"offX":0,"offY":0,"hand":[-47.04,-1.080000000000001],"tip":[43.68,-102.6],"core":[-20.0928,-27.701999999999995],"crest":[-43.68,-16.200000000000003]},
  {"src":"std2","name":"Slam","rect":[0,715,382,379],"pad":5,"width":113,"height":106,"offX":0,"offY":0,"hand":[-42.94,-3.180000000000003],"tip":[28.25,-96.46000000000001],"core":[-17.673199999999998,-28.270199999999992],"crest":[-38.419999999999995,-18.020000000000003]},
  {"src":"std2","name":"Wing cut","rect":[382,715,406,395],"pad":5,"width":116,"height":106,"offX":0,"offY":0,"hand":[-30.16,-57.24],"tip":[5.800000000000005,-7.419999999999995],"core":[-10.1384,-54.75959999999999],"crest":[-22.04,-69.96]},
  {"src":"std2","name":"Brake","rect":[788,715,394,406],"pad":5,"width":110,"height":110,"offX":0,"offY":0,"hand":[-33,-88],"tip":[-13.2,-10.999999999999998],"core":[-11.132,-68.60699999999999],"crest":[-24.199999999999996,-95.7]},
  {"src":"std3","name":"Focus","rect":[0,0,296,404],"pad":5,"width":85,"height":106,"offX":0,"offY":0,"hand":[-23.8,-56.18],"tip":[-13.599999999999998,-11.659999999999998],"core":[-9.384,-54.218999999999994],"crest":[-20.4,-68.9]},
  {"src":"std3","name":"Charge","rect":[296,0,338,404],"pad":5,"width":97,"height":112,"offX":0,"offY":0,"hand":[-26.19,-96.32],"tip":[-10.669999999999998,-13.44],"core":[-9.8164,-69.8544],"crest":[-21.339999999999996,-97.44]},
  {"src":"std3","name":"Bolt","rect":[634,0,417,367],"pad":5,"width":119,"height":104,"offX":0,"offY":0,"hand":[-44.03,-61.36000000000001],"tip":[-7.14,-8.319999999999997],"core":[-15.327200000000003,-60.6216],"crest":[-33.32,-82.16]},
  {"src":"std3","name":"Song","rect":[0,404,280,396],"pad":5,"width":81,"height":116,"offX":0,"offY":0,"hand":[-20.25,-95.12],"tip":[-8.909999999999998,-12.759999999999998],"core":[-5.9616,-74.7156],"crest":[-12.959999999999997,-105.56]},
  {"src":"std3","name":"Meditate","rect":[280,404,283,395],"pad":5,"width":77,"height":108,"offX":0,"offY":0,"hand":[-20.790000000000003,-68.04],"tip":[-6.9300000000000015,-10.799999999999997],"core":[-7.7924,-59.64839999999999],"crest":[-16.939999999999998,-78.84]},
  {"src":"std3","name":"Bloom","rect":[563,404,309,398],"pad":5,"width":96,"height":119,"offX":0,"offY":0,"hand":[-17.28,-95.2],"tip":[1.9200000000000017,-8.329999999999995],"core":[-4.8576,-73.00649999999999],"crest":[-10.559999999999999,-101.14999999999999]},
  {"src":"std3","name":"Blessing","rect":[0,802,353,404],"pad":5,"width":102,"height":113,"offX":0,"offY":0,"hand":[-10.199999999999998,-58.760000000000005],"tip":[5.100000000000005,-10.169999999999996],"core":[-5.1612,-57.799499999999995],"crest":[-11.219999999999999,-73.45]},
  {"src":"std3","name":"Shout","rect":[353,802,392,408],"pad":5,"width":115,"height":113,"offX":0,"offY":0,"hand":[-24.150000000000002,-72.32000000000001],"tip":[-9.200000000000001,-13.559999999999999],"core":[-8.464,-62.98619999999999],"crest":[-18.4,-83.62]},
  {"src":"std3","name":"Command","rect":[745,802,373,407],"pad":5,"width":105,"height":111,"offX":0,"offY":0,"hand":[-13.65,-94.35],"tip":[3.150000000000003,-11.099999999999998],"core":[-0.9660000000000009,-69.23069999999998],"crest":[-2.100000000000002,-96.57]},
  {"src":"std4","name":"Guard","rect":[0,0,363,391],"pad":5,"width":105,"height":99,"offX":0,"offY":0,"hand":[-31.5,-53.46],"tip":[-2.100000000000002,-13.860000000000001],"core":[-11.108999999999998,-50.63849999999999],"crest":[-24.15,-64.35000000000001]},
  {"src":"std4","name":"Brace","rect":[363,0,311,380],"pad":5,"width":82,"height":97,"offX":0,"offY":0,"hand":[-20.5,-52.38],"tip":[-1.6400000000000015,-9.699999999999998],"core":[-9.0528,-48.1314],"crest":[-19.68,-60.14]},
  {"src":"std4","name":"Recoil","rect":[674,0,405,359],"pad":5,"width":118,"height":100,"offX":0,"offY":0,"hand":[-11.799999999999997,-76],"tip":[-35.4,-15.000000000000002],"core":[0.5428000000000005,-61.85999999999999],"crest":[1.180000000000001,-86]},
  {"src":"std4","name":"Recover","rect":[0,391,344,370],"pad":5,"width":102,"height":101,"offX":0,"offY":0,"hand":[-33.66,-44.44],"tip":[-3.0600000000000027,-7.069999999999995],"core":[-15.4836,-48.0558],"crest":[-33.66,-58.580000000000005]},
  {"src":"std4","name":"Bow","rect":[344,391,382,384],"pad":5,"width":111,"height":108,"offX":0,"offY":0,"hand":[-17.759999999999998,-75.6],"tip":[-6.66,-10.799999999999997],"core":[-4.5954000000000015,-62.953199999999995],"crest":[-9.990000000000002,-85.32000000000001]},
  {"src":"std4","name":"Triumph","rect":[726,391,386,405],"pad":5,"width":104,"height":116,"offX":0,"offY":0,"hand":[-24.96,-85.84],"tip":[-13.52,-6.960000000000006],"core":[-9.0896,-70.5744],"crest":[-19.76,-97.44]},
  {"src":"std4","name":"Weaken","rect":[0,796,338,396],"pad":5,"width":89,"height":105,"offX":0,"offY":0,"hand":[-27.59,-51.449999999999996],"tip":[1.7800000000000016,-11.549999999999999],"core":[-13.1008,-52.101],"crest":[-28.48,-65.1]},
  {"src":"std4","name":"Sink","rect":[338,796,396,285],"pad":5,"width":118,"height":81,"offX":0,"offY":0,"hand":[-41.3,-25.919999999999995],"tip":[-8.260000000000002,-4.860000000000005],"core":[-17.912399999999998,-33.99569999999999],"crest":[-38.94,-38.07]},
  {"src":"std4","name":"Fallen","rect":[734,796,418,214],"pad":5,"width":143,"height":61,"offX":0,"offY":0,"hand":[-50.05,-12.199999999999998],"tip":[34.32,-7.319999999999999],"core":[-23.680799999999998,-24.668399999999995],"crest":[-51.48,-26.839999999999996]}
],rad:[
  {"src":"rad1","name":"Stance","rect":[0,0,381,414],"pad":5,"width":122.39999999999999,"height":132,"offX":0,"offY":0,"hand":[-34.272,-89.75999999999999],"tip":[-34.272,-19.800000000000004],"core":[-11.260800000000001,-74.9232],"crest":[-24.48,-100.32000000000001]},
  {"src":"rad1","name":"Inhale","rect":[381,0,368,417],"pad":5,"width":118.8,"height":134.4,"offX":0,"offY":0,"hand":[-32.076,-108.86400000000002],"tip":[-34.452000000000005,-18.816000000000003],"core":[-9.290159999999998,-82.45439999999999],"crest":[-20.195999999999998,-114.24]},
  {"src":"rad1","name":"Exhale","rect":[749,0,389,388],"pad":5,"width":129.6,"height":128.4,"offX":0,"offY":0,"hand":[-36.288000000000004,-88.596],"tip":[-31.104,-19.260000000000005],"core":[-10.730879999999999,-73.53468],"crest":[-23.328,-98.86800000000001]},
  {"src":"rad1","name":"Dip","rect":[0,417,360,346],"pad":5,"width":121.19999999999999,"height":124.8,"offX":0,"offY":0,"hand":[-42.419999999999995,-71.13600000000001],"tip":[-33.936,-27.455999999999996],"core":[-14.49552,-64.47167999999999],"crest":[-31.511999999999997,-82.368]},
  {"src":"rad1","name":"Coil","rect":[360,417,316,383],"pad":5,"width":106.8,"height":129.6,"offX":0,"offY":0,"hand":[-38.448,-97.19999999999999],"tip":[-27.768,-24.62399999999999],"core":[-12.282,-77.52672],"crest":[-26.7,-106.272]},
  {"src":"rad1","name":"Windup","rect":[676,417,403,393],"pad":5,"width":135.6,"height":132,"offX":0,"offY":0,"hand":[-48.815999999999995,-77.88000000000001],"tip":[46.10399999999999,-118.8],"core":[-16.217760000000002,-67.518],"crest":[-35.256,-85.8]},
  {"src":"rad1","name":"Tail drop","rect":[0,810,413,383],"pad":5,"width":148.79999999999998,"height":136.79999999999998,"offX":0,"offY":5,"hand":[7.440000000000006,-101.23199999999999],"tip":[-69.93599999999999,-16.415999999999997],"core":[8.89824,-80.43839999999999],"crest":[19.343999999999998,-109.44]},
  {"src":"rad1","name":"Tail whip","rect":[413,810,440,302],"pad":5,"width":188.4,"height":120,"offX":0,"offY":4,"hand":[28.260000000000005,-78],"tip":[-92.316,-46.800000000000004],"core":[21.666,-65.66399999999999],"crest":[47.1,-86.39999999999999]},
  {"src":"rad1","name":"Tail flick","rect":[853,810,415,338],"pad":5,"width":163.2,"height":126,"offX":0,"offY":6,"hand":[16.319999999999997,-89.46],"tip":[-79.96799999999999,-107.1],"core":[12.762240000000002,-73.44539999999999],"crest":[27.744000000000003,-99.54]},
  {"src":"rad2","name":"Swim","rect":[0,0,385,277],"pad":5,"width":162,"height":108,"offX":0,"offY":2,"hand":[-63.18,-57.24],"tip":[68.04,-75.6],"core":[-24.5916,-55.79279999999999],"crest":[-53.459999999999994,-71.27999999999999]},
  {"src":"rad2","name":"Dash","rect":[385,0,412,138],"pad":5,"width":193.2,"height":64.8,"offX":0,"offY":2,"hand":[-85.008,-14.903999999999998],"tip":[92.73599999999999,-57.672],"core":[-32.88264,-23.891759999999994],"crest":[-71.484,-23.976]},
  {"src":"rad2","name":"Jab","rect":[797,0,399,319],"pad":5,"width":148.79999999999998,"height":118.8,"offX":0,"offY":1,"hand":[-17.855999999999998,-81.972],"tip":[0,-17.820000000000004],"core":[-4.79136,-68.64264],"crest":[-10.416,-92.664]},
  {"src":"rad2","name":"Ascend","rect":[0,319,288,374],"pad":5,"width":105.6,"height":141.6,"offX":0,"offY":0,"hand":[-46.464,-123.192],"tip":[-3.168000000000003,-8.496000000000008],"core":[-15.05856,-89.76023999999998],"crest":[-32.736,-126.024]},
  {"src":"rad2","name":"Apex","rect":[288,319,380,354],"pad":5,"width":132,"height":129.6,"offX":0,"offY":0,"hand":[-50.160000000000004,-59.61599999999999],"tip":[55.440000000000005,-20.736000000000004],"core":[-22.466400000000004,-62.324639999999995],"crest":[-48.839999999999996,-76.46400000000001]},
  {"src":"rad2","name":"Dive","rect":[668,319,379,353],"pad":5,"width":134.4,"height":129.6,"offX":0,"offY":0,"hand":[-53.760000000000005,-3.8880000000000035],"tip":[53.760000000000005,-107.56799999999998],"core":[-22.874880000000005,-33.90335999999999],"crest":[-49.728,-20.736000000000004]},
  {"src":"rad2","name":"Slam","rect":[0,693,387,358],"pad":5,"width":135.6,"height":127.19999999999999,"offX":0,"offY":0,"hand":[-58.308,-2.544000000000002],"tip":[33.9,-106.84799999999998],"core":[-22.45536,-30.680639999999986],"crest":[-48.815999999999995,-15.263999999999998]},
  {"src":"rad2","name":"Wing cut","rect":[387,693,386,337],"pad":5,"width":139.2,"height":127.19999999999999,"offX":0,"offY":0,"hand":[-22.271999999999995,-81.408],"tip":[33.407999999999994,-12.719999999999995],"core":[-5.122560000000001,-69.60383999999998],"crest":[-11.136000000000001,-91.58399999999999]},
  {"src":"rad2","name":"Brake","rect":[773,693,412,392],"pad":5,"width":132,"height":132,"offX":0,"offY":0,"hand":[-34.32,-97.67999999999999],"tip":[-13.199999999999998,-9.239999999999993],"core":[-10.9296,-76.94279999999999],"crest":[-23.759999999999998,-104.28]},
  {"src":"rad3","name":"Focus","rect":[0,0,335,388],"pad":5,"width":102,"height":127.19999999999999,"offX":0,"offY":0,"hand":[-33.66,-69.96],"tip":[-21.42,-12.719999999999995],"core":[-14.545200000000001,-65.06279999999998],"crest":[-31.62,-82.67999999999999]},
  {"src":"rad3","name":"Charge","rect":[335,0,351,395],"pad":5,"width":116.39999999999999,"height":134.4,"offX":0,"offY":0,"hand":[-29.099999999999998,-98.112],"tip":[-25.607999999999993,-17.472],"core":[-8.031600000000001,-77.65632],"crest":[-17.46,-104.83200000000001]},
  {"src":"rad3","name":"Bolt","rect":[686,0,406,357],"pad":5,"width":142.79999999999998,"height":124.8,"offX":0,"offY":0,"hand":[-49.97999999999999,-69.888],"tip":[-14.279999999999996,-14.975999999999999],"core":[-19.7064,-66.38112],"crest":[-42.839999999999996,-86.112]},
  {"src":"rad3","name":"Song","rect":[0,395,283,400],"pad":5,"width":97.2,"height":139.2,"offX":0,"offY":0,"hand":[-23.328,-107.184],"tip":[-13.608000000000002,-15.311999999999998],"core":[-4.9183200000000005,-84.68927999999998],"crest":[-10.691999999999998,-116.92799999999998]},
  {"src":"rad3","name":"Meditate","rect":[283,395,278,394],"pad":5,"width":92.39999999999999,"height":129.6,"offX":0,"offY":0,"hand":[-25.872,-82.944],"tip":[-12.936,-11.663999999999996],"core":[-10.626,-72.23903999999999],"crest":[-23.099999999999998,-95.904]},
  {"src":"rad3","name":"Bloom","rect":[561,395,326,392],"pad":5,"width":115.19999999999999,"height":142.79999999999998,"offX":0,"offY":0,"hand":[-23.04,-109.95599999999999],"tip":[-26.495999999999995,-11.423999999999992],"core":[-5.82912,-84.69467999999999],"crest":[-12.671999999999997,-115.66799999999999]},
  {"src":"rad3","name":"Blessing","rect":[0,795,364,393],"pad":5,"width":122.39999999999999,"height":135.6,"offX":0,"offY":0,"hand":[-18.360000000000003,-77.292],"tip":[-2.448000000000002,-17.628],"core":[-6.75648,-68.66784],"crest":[-14.687999999999999,-86.78399999999999]},
  {"src":"rad3","name":"Shout","rect":[364,795,399,388],"pad":5,"width":138,"height":135.6,"offX":0,"offY":0,"hand":[-30.359999999999996,-78.64800000000001],"tip":[-49.68,-12.203999999999995],"core":[-13.330800000000004,-72.81719999999999],"crest":[-28.980000000000004,-94.91999999999999]},
  {"src":"rad3","name":"Command","rect":[763,795,386,392],"pad":5,"width":126,"height":133.2,"offX":0,"offY":0,"hand":[-21.419999999999998,-111.88799999999999],"tip":[-8.82,-13.319999999999997],"core":[-5.216400000000002,-83.07683999999998],"crest":[-11.340000000000003,-115.88399999999999]},
  {"src":"rad4","name":"Guard","rect":[0,0,368,345],"pad":5,"width":126,"height":118.8,"offX":0,"offY":0,"hand":[-37.8,-60.588],"tip":[22.680000000000007,-15.444],"core":[-14.49,-60.16031999999999],"crest":[-31.5,-76.032]},
  {"src":"rad4","name":"Brace","rect":[368,0,288,349],"pad":5,"width":98.39999999999999,"height":116.39999999999999,"offX":0,"offY":0,"hand":[-18.695999999999998,-60.528],"tip":[-4.919999999999998,-9.311999999999994],"core":[-9.505440000000002,-60.13223999999999],"crest":[-20.664,-76.82399999999998]},
  {"src":"rad4","name":"Recoil","rect":[656,0,430,373],"pad":5,"width":141.6,"height":120,"offX":0,"offY":0,"hand":[-12.744000000000003,-87.6],"tip":[-49.559999999999995,-20.400000000000006],"core":[-2.605439999999999,-69.948],"crest":[-5.663999999999997,-94.80000000000001]},
  {"src":"rad4","name":"Recover","rect":[0,373,346,343],"pad":5,"width":122.39999999999999,"height":121.19999999999999,"offX":0,"offY":0,"hand":[-36.72,-50.904],"tip":[12.239999999999997,-8.483999999999993],"core":[-18.01728,-55.194479999999984],"crest":[-39.168,-65.448]},
  {"src":"rad4","name":"Bow","rect":[346,373,404,393],"pad":5,"width":133.2,"height":129.6,"offX":0,"offY":0,"hand":[-25.308,-85.53599999999999],"tip":[0,-14.255999999999998],"core":[-6.73992,-72.23903999999999],"crest":[-14.651999999999997,-95.904]},
  {"src":"rad4","name":"Triumph","rect":[750,373,381,423],"pad":5,"width":124.8,"height":139.2,"offX":0,"offY":0,"hand":[-31.2,-103.008],"tip":[-17.472,-13.919999999999996],"core":[-10.33344,-83.26943999999999],"crest":[-22.464,-114.144]},
  {"src":"rad4","name":"Weaken","rect":[0,796,331,405],"pad":5,"width":106.8,"height":126,"offX":0,"offY":0,"hand":[-26.7,-63],"tip":[7.475999999999995,-2.5200000000000022],"core":[-15.72096,-61.87859999999999],"crest":[-34.176,-76.86]},
  {"src":"rad4","name":"Sink","rect":[331,796,383,281],"pad":5,"width":141.6,"height":97.2,"offX":0,"offY":0,"hand":[-50.976,-29.160000000000004],"tip":[8.496000000000008,-8.747999999999998],"core":[-23.44896,-39.30767999999999],"crest":[-50.976,-42.767999999999994]},
  {"src":"rad4","name":"Fallen","rect":[714,796,435,202],"pad":5,"width":171.6,"height":73.2,"offX":0,"offY":0,"hand":[-65.208,-13.907999999999996],"tip":[53.196000000000005,-5.123999999999997],"core":[-29.20632,-26.615519999999997],"crest":[-63.492,-26.352]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=248,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Bubble Tail","ms":1880,"pre":320,"impact":840,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Foam Bolt","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":[]},
  {"i":7,"name":"Dolphin Echo","ms":1840,"pre":320,"impact":900,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":800,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Aqua Renewal","ms":1720,"pre":320,"impact":720,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Pearl Renewal","ms":2120,"pre":320,"impact":1000,"aliases":[],"self":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":820,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Foam Fortress","ms":4280,"pre":320,"impact":2360,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":560,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":780,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":810,"aliases":["Support","Role move"],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[840],2:[960],3:[560],4:[880],5:[840],6:[640],7:[900,1130],8:[800],9:[680],10:[960],11:[720,1120],12:[1000,1350],13:[820,1090],14:[1080],15:[2360],21:[810]};
take(0,[0,262,1,644,0,955,2,1127,0,1490,1,1940,0,2420,2,2599,0,2945,1,3310,0,3827,2,4005,0,4160,1,4427,0]);
// The curling fan is in front of the face before Aquavelle enters reach.
take(1,[0,178,3,296,4,445,5,608,6,764,7,1004,8,1166,4,1317,17,1450,3,1620,0],[132,0,0],[391,15,-4],[529,10,7],[651,-19,6],[822,-57,13],[968,-56,14],[1100,-35,2],[1226,-26,-4],[1463,7,0],[1706,0,0]);
take(2,[0,186,18,322,19,536,20,868,9,1041,17,1195,30,1390,0],[144,0,0],[469,8,2],[607,-13,0],[872,-9,0],[1108,4,-3],[1495,0,0]);
take(3,[0,205,3,318,9,452,11,636,9,763,17,955,30,1142,0],[172,0,0],[314,7,-3],[543,-73,-3],[604,-74,-2],[808,-37,-3],[1036,5,2],[1218,0,0]);
take(4,[0,178,3,316,12,467,13,679,14,846,15,1027,3,1164,12,1280,17,1420,30,1580,0],[160,0,0],[270,3,-9],[525,-32,34],[606,-45,36],[748,-61,24],[871,-85,-20],[951,-80,-20],[1140,-49,-6],[1270,-31,5],[1480,6,-4],[1630,0,0]);
take(5,[0,197,18,348,4,473,9,598,10,702,4,760,6,819,8,968,16,1113,17,1282,3,1498,0],[171,0,0],[346,7,-7],[681,-12,-8],[735,-29,-6],[822,-67,-6],[890,-68,-3],[1017,-65,16],[1224,-27,13],[1409,3,-4],[1583,0,0]);
take(6,[0,202,18,327,3,443,9,555,20,740,17,868,18,1039,1,1235,0],[151,0,0],[332,10,0],[597,-76,-2],[675,-74,-1],[917,-5,5],[1080,6,-4],[1313,0,0]);
take(7,[0,175,3,327,19,497,21,710,19,810,21,1062,1,1194,30,1360,0],[158,0,0],[339,5,-6],[583,-1,4],[747,5,0],[941,-7,6],[1160,3,-2],[1392,0,0]);
take(8,[0,159,3,300,4,474,5,599,9,702,16,911,8,1073,6,1223,17,1365,30,1542,0],[165,0,0],[345,9,-8],[567,-23,6],[792,-75,-3],[889,-77,-1],[1040,-61,7],[1196,-35,4],[1375,6,-4],[1552,0,0]);
take(9,[0,177,18,269,3,386,9,493,10,802,11,903,17,1056,3,1246,0],[190,0,0],[375,15,-3],[466,6,-3],[674,-75,1],[749,-76,1],[887,-60,-4],[1142,5,6],[1325,0,0]);
take(10,[0,185,27,322,4,479,5,614,6,799,7,922,16,1095,9,1265,17,1431,30,1575,0],[164,0,0],[335,13,-3],[613,-8,5],[842,-41,10],[937,-79,-1],[1020,-77,-3],[1216,-50,-10],[1328,-17,-4],[1486,6,0],[1650,0,0]);
take(11,[0,149,18,275,19,417,20,640,24,902,22,1079,24,1265,1,1455,0],[149,0,0],[339,7,0],[468,-11,2],[765,-9,4],[954,4,-6],[1195,3,4],[1470,0,0]);
take(12,[0,152,18,338,22,676,19,861,23,1189,26,1342,24,1586,31,1794,0],[140,0,0],[358,3,-6],[603,3,-4],[952,-4,9],[1183,-5,9],[1450,0,3],[1638,0,-4],[1894,0,0]);
take(13,[0,164,3,275,19,496,25,707,19,830,25,1092,26,1220,17,1379,30,1594,0],[138,0,0],[400,7,5],[570,-10,1],[744,9,5],[895,-13,1],[1227,4,-3],[1374,3,-3],[1598,0,0]);
take(14,[0,164,3,333,12,534,13,740,14,1000,15,1225,3,1344,9,1457,12,1579,17,1728,30,1861,0],[133,0,0],[283,5,-8],[586,-41,56],[714,-60,59],[845,-70,49],[1063,-84,-21],[1167,-83,-22],[1340,-59,-9],[1498,-33,5],[1661,3,4],[1800,3,-4],[1935,0,0]);
take(15,[0,202,18,368,22,588,19,783,23,1137,24,1282,26,1513,19,1686,23,1921,21,2075,26,2249,25,2534,17,2715,27,2895,28,3114,27,3340,24,3505,31,3730,1,3954,0],[160,0,0],[414,0,-6],[895,3,12],[1171,3,3],[1450,-3,7],[1586,4,4],[1795,4,13],[2003,9,7],[2249,-9,3],[2398,-15,3],[2608,5,2],[2869,3,-6],[3132,-5,-4],[3378,1,7],[3565,0,-4],[3815,0,2],[4038,0,0]);
take(16,[0,280,3,441,27,684,28,1089,27,1360,3,1505,30,1723,0],[252,0,0],[532,-4,-4],[969,-5,-7],[1411,-5,-4],[1710,0,0]);
take(17,[0,453,1,600,29,867,30,1089,3,1232,1,1371,0],[556,0,0],[716,19,3],[871,15,-9],[1030,6,-9],[1299,1,4],[1449,0,0]);
take(18,[0,225,30,390,18,650,1,942,31,1182,1,1480,0],[193,0,0],[390,1,-6],[962,0,8],[1165,-3,0],[1394,0,4],[1649,0,0]);
take(19,[0,251,3,474,31,786,1,948,32,1283,3,1468,12,1686,32,1963,13,2083,17,2256,31,2493,32,2870,1],[200,0,0],[344,0,-6],[560,-5,-1],[994,0,6],[1177,0,4],[1314,1,-11],[1740,3,21],[1836,2,19],[2049,-3,5],[2243,-7,-3],[2559,1,6],[2820,0,4],[3012,0,0]);
take(20,[0,253,29,481,30,691,33,1072,34,1589,35],[198,0,0],[401,14,5],[659,8,-4],[1046,-3,-14],[1363,-5,-14],[1617,-10,-24]);
take(21,[0,150,3,280,18,421,24,625,19,750,26,978,24,1114,31,1351,1,1494,0],[140,0,0],[273,3,-4],[428,1,2],[763,-4,7],[999,-6,2],[1165,0,-4],[1358,1,2],[1549,0,0]);
take(22,[27,486,3,596,27,789,28,1055,27,1205,30,1389,3,1515,0],[383,-3,-4],[742,-8,-5],[808,-9,-6],[951,12,-6],[1191,2,-4],[1543,0,0]);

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
 let [dx,climb]=route(t,act.path),anchor=86;
 if(!i){dx+=sin(TAU*t/2300)*1.75;climb+=3.35*sin(TAU*t/1533.33333333-.13)+.86*sin(TAU*t/766.666667)}
 if(i===0)anchor-=5;
 else if(i!==22)anchor-=5*(1-R(t,15,260));
 if(i&&i!==19&&i!==20)anchor-=5*R(t,actions[i].ms-280,actions[i].ms-25);
 let x=X+dx;
 let y=anchor-climb+p.height/2+z*(p.offY||0);
 x+=z*(p.offX||0);
 if(i===20)y=mix(y,ground,R(t,722,1121));
 y=Math.min(ground,y);
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 const lift=ground-y;
 return {i,k,t,rad,p,x,y,z,cx,cy,hx,hy,fx,fy,rx,ry,lift,f:-dx/72}
}

const echoes=new Map();
function speedEcho(g,s,delay,strength){
 const q=poseAtTime(9,s.t-delay,s.rad),p=q.p;
 const a=strength*pulse(s.t,417,518,775,914)*C((q.x-s.x+delay*.19-4)/17);
 if(a<.02)return;
 const [,,w,h]=p.rect,d=p.pad,sx=p.width/(w-2*d),sy=p.height/(h-2*d);
 if(!echoes.has(p)){
  const cv=mkcanvas(w,h),ct=cv.getContext('2d');
  ct.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
  ct.globalCompositeOperation='source-atop';
  ct.fillStyle=q.rad?'#ee85ff9b':'#69deffad';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad,k}=s;
 if(!clean){
   const loss=i===20?R(t,908,1640):0,spread=66+loss*12;
   pool(g,x,ground-1,spread*z,7.6*z,.86-.65*C(lift/67));
   if(i===9&&t>432&&t<911){speedEcho(g,s,118,.2);speedEcho(g,s,77,.32);speedEcho(g,s,42,.47)}
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 if(i===0)return idleDraw(g,s,dw,dh);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}

// Separate the fans at the narrow part of each ribbon. The joints overlap
// by two percent of the cel. The face and torso stay completely rigid.
const tailJoints=[
[
 [[55,74,'M-2 72L28 72L39 70L57 71L57 83L84 86V104H-2Z']],
 [[59,77,'M-2 74H51L60 74L60 81L69 84H84V104H-2Z']],
 [[62,75,'M-2 71L36 71L51 69L64 70L64 82L88 90V104H-2Z']]
],
[
 [[43,74,'M-2 66L46 66L46 78L58 79L77 86V104H-2Z'],[54,58,'M53 54L65 52L76 46L102 46V82L70 81L58 78L58 62L53 61Z']],
 [[38,75,'M-2 66L40 66L40 81L49 83L58 83L68 91V104H-2Z'],[53,60,'M51 55L68 52L102 52V96L66 91L58 82L48 82L50 70L51 64Z']],
 [[44,73,'M-2 66L46 66L46 78L58 79L69 87L76 95V104H-2Z'],[57,62,'M55 59L69 58L102 57V93L76 90L63 81L55 79L55 66Z']]
]];
const pieces=new Map();
function idleDraw(g,s,dw,dh){
 const {k,rad,t,p,x,y}=s,[,,w,h]=p.rect,d=p.pad;
 if(!pieces.has(p)){
   const base=mkcanvas(w,h),ctx=base.getContext('2d');ctx.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
   ctx.translate(d,d);ctx.scale((w-2*d)/100,(h-2*d)/100);
   ctx.globalCompositeOperation='destination-out';
   const fans=tailJoints[+rad][k].map(([ax,ay,edge],n)=>{
    const f=mkcanvas(w,h),cg=f.getContext('2d'),mask=new Path2D(edge);
    cg.save();cg.translate(d,d);cg.scale((w-2*d)/100,(h-2*d)/100);cg.clip(mask);cg.resetTransform();cg.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);cg.restore();
    ctx.save();ctx.translate(n&&rad?2:-2.2,0);ctx.fill(mask);ctx.restore();
    return [ax*p.width/100,ay*p.height/100,f]
   });pieces.set(p,{fans,base})
 }
 const {fans,base}=pieces.get(p),f=t*TAU/4600;
 g.save();g.translate(x-p.width/2,y-p.height);
 function draw(img){g.drawImage(img,-d*dw,-d*dh,w*dw,h*dh)}
 for(let [n,[ax,ay,im]] of fans.entries()){
   const th=n?.061*sin(3*f-1.1)-.024*cos(5*f):.088*sin(3*f-.13)+.041*sin(2*f);
   g.save();g.translate(ax,ay);g.rotate(th);g.translate(-ax,-ay);draw(im);g.restore()
 }
 draw(base);g.restore()
}

const palettes=[['#ffffff','#edffff','#89f3ff','#12beff','#046eab','#0c234c'],['#ffffff','#fff8ef','#f6baff','#ca70ff','#6644db','#321c64']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#69ffdf':'#a2ffed',alloy=rad?'#fff2da':'#cbdffa',gold='#ffdf7e';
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
function puff(X,Y,scale,alpha,rot,seed=1,bright=fire){
 local(X,Y,alpha,()=>{
  const tw=t*.004+seed;
  plume(u=>[u*26,(sin(tw+u*8)+.44*cos(u*13+tw))*4*u],10,1,tw,edge,bright);
  path('M-1 -4Q-7 -3 -5 1Q-6 4 1 5Q6 4 10 -1Q1 1 4 -4Z',edge);
  path('M-4 1Q-4 -3 2 -3Q1 0 6 0Q-2 5 -4 1',bright)
 },scale,rot)
}
function sparks(X,Y,at,size=1,count=11,duration=568){
 const u=(t-at)/duration;if(u<0||u>1)return;
 for(let j=0;j<count;j++){
   if(under!==(j%3===0))continue;
   let rot=TAU*prng(j+64),L=(1-(1-u)**3)*(18+prng(j+18)*56)*size,px=X+L*cos(rot),py=Y+L*sin(rot)*.72-27*u*u;
   if(j%3===0)puff(px,py,size*(.24+.43*prng(j)),.91*pulse(u,0,.13,.55,1),rot+PI+u,j);
   else spark(px,py,rot+u,13*size*(1-u),.91+prng(j+85),j%2?trim:light,1-u)
 }
}
function diamond(U,V,sz,op,rot=0,color=aqua){
 local(U,V,op,()=>{
  glow(0,0,10,color,.8);path('M0 -5.8L3.44 0L0 5.8L-3.44 0Z','#102f59',color,1.12);
  path('M0 -4.4L2.2 0L0 2.6L-2.15 0Z',white)
 },sz,rot)
}
function ghost(X,Y,sc,alpha,angle,n){
 local(X,Y,alpha,()=>{
  let w=t*.007+n;
  glow(1,2,28,fire,.5);
  for(let j=0;j<2;j++){
   const d=j?1:-1;
   plume(u=>[6+40*u-j*10*u,3*d+sin(w-6*u)*9*u+3*u*d],14-j*5,.93,w+j,edge,fire,light)
  }
  path('M-14 3Q-15 -10 -4 -13Q5 -16 16 -7L10 -6L18 -1L12 0L18 6L6 5L1 12L-3 8L-7 14L-10 9Z',edge,dark,1.22);
  path('M-13 1Q-13 -8 -4 -12Q7 -12 12 -8Q5 -7 13 -3Q4 -4 14 2Q4 0 0 8L-3 5L-7 10L-10 6Z',light);
  path('M-13 0Q-7 -15 8 -9Q-3 -9 -2 -4Q-7 1 -13 0',hot);
  path('M-13 -4L-9 -1Q-9 4 -12 2ZM-6 -1L5 -6Q1 2 -6 2ZM-8 4Q-6 1 -4 4L-6 8Z',dark);
  star(-3,0,3.2,.96,white,w*.4)
 },sc,angle)
}
function links(fn,count,scale,a,gleam=0){
 if(a<.01)return;
 for(let n=0;n<count;n++){
  const q=(n+.5)/count,[X,Y]=fn(q),[u,v]=fn(q-.47/count),[U,V]=fn(q+.47/count);
  const th=Math.atan2(V-v,U-u),w=Math.hypot(u-U,v-V)*.68,h=(n%2?1.28:2.91)*scale;
  local(X,Y,a,()=>{
   ring(0,0,w,h,dark,3*scale);ring(0,0,w,h,gleam>0?light:fire,1.66*scale);
   ring(0,-.28,w,h,hot,.67*scale,PI*.84,5.95)
  },1,th)
 }
}
function rakes(X,Y,at,angle,sz,d=1){
 if(under)return;
 for(let j=-1;j<=1;j++)slash(X+j*sin(angle)*9*sz,Y-j*cos(angle)*9*sz,at+j*16*d,angle,.79*sz,d===-1);
}

const mintWater='#80f6ff',roseL=rad?'#ffc9ff':'#e1f7ff',coralInk=rad?'#512090':'#133758',shellPink=rad?'#baa3ff':'#44baff';
function mote(X,Y,r,a,hue=brine){
 if(a<.001||r<=0)return;
 local(X,Y,a,()=>{
   ball(0,0,r,col(hue,.13));
   ring(0,0,r,r,col(hue,.88),Math.max(.41,r*.2));
   ring(0,0,r*.81,r*.81,iceWhite,Math.max(.31,r*.17),3.65,4.86);
   ellipse(r*.34,r*.39,r*.185,r*.12,white)
 })
}
function plumeBubbles(U,V,start,total,size,amount=12,drift=0,top=63){
 for(let j=0;j<amount;j++){
  if(under!==(j%3===0))continue;
  const k=prng(j+17),v=prng(j+55),u=(t-start-k*total*.24)/(total*(.58+.23*v));
  if(u<=0||u>=1)continue;
  const px=U+size*((k-.5)*(20+51*u)+3*sin(j+u*9)+drift*u),py=V-size*(top*(u*.72+u*u*.28)*(.64+v*.44)+6*v);
  mote(px,py,(1.2+2.85*v)*size*(.88+.21*u),pulse(u,0,.09,.68,1),rad&&j%4===0?roseL:mintWater)
 }
}
function jets(X,Y,at,scale,amount=16,dir=0){
 spray(X,Y,at,1.17*scale,amount,dir,463);
 plumeBubbles(X,Y,at,551,.93*scale,9,dir*16,48)
}
function debris(U,V,at,amount=1,base=152,count=19,span=542,rock=false){
 for(let j=0;j<count;j++){
  if(under!==(j%3===0))continue;
  let s1=prng(186+j),c=prng(333+j),f=prng(76+j),u=(t-at-22*c)/(span*(.68+.36*c));
  if(u<=0||u>=1)continue;
  const px=U+((j%2?1:-1)*(13+56*s1))*u*(1.47-.49*u)*amount;
  const py=V-(20+f*60)*amount*3.09*u*(1-u)+(base-V+11)*u*u;
  if(py>base+1)continue;
  const shade=rock&&j%2===0?'#294561':coralInk,body=rock&&j%2===0?'#5885ae':shellPink,cap=rock&&j%2===0?'#98ccdf':roseL;
  local(px,py,1-R(u,.7,1),()=>{
   path('M-6 -2L-2 -7L5 -4L5 0L1 6L-6 3Z',shade,seaInk,.77);
   path('M-6 -2L-2 -7L5 -4L1 2L-4 4Z',body);
   path('M-6 -2L-2 -7L5 -4L-1 -4Z',cap);
   if(j%3===1)path('M-1 -4L4 -4L2 -3Z',white)
  },(.31+.59*c)*amount*(1-.42*u),f*TAU+(j%2?-1:1)*u*6)
 }
}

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
function tipShine(a,mode=2){
 if(a<=0||under)return;
 if(mode!==1)gleam(fx,fy,a,.55*z);
 if(mode!==0)gleam(rx,ry,a,.57*z)
}
function awakening(a){
 if(!under||a<.014)return;
 glow(cx,cy,68*z,fire,.43*a);
 for(let j=0;j<8;j++){
  const q=mod(t/565+prng(j+12),1);
  spark(x+(prng(j+56)-.5)*122*z,y-8-q*63*z,-1.48+.2*sin(j+q),10,.84,j%2?brine:light,a*sin(q*PI))
 }
}
if(i===0){
 // Bubbles retain their own launch coordinates across changes in pose.
 for(let j=0;j<12;j++){
   if(under!==(j%4===0))continue;
   const right=j%2,dt=841+prng(j)*558,origin=mod(548+j*383+prng(j+441)*127,4600);
   const age=mod(t-origin,4600),p1=age/dt;if(p1>=1)continue;
   const q=poseAtTime(i,origin,rad),U=right?q.rx:q.hx,V=right?q.ry:q.hy;
   const px=U+z*(2*sin(p1*7+j)+(right?9:-9)*p1);
   const py=V-z*(1+45*p1+14*p1*p1);
   mote(px,py,z*(1.45+prng(j+19)*1.22)*(.68+p1*.47),.88*pulse(p1,0,.11,.68,1),j%3?mintWater:mistBlue);
 }
 if(!under){
   const a=pulse(t,484,584,648,857),b=pulse(t,1980,2070,2119,2276),c=pulse(t,3485,3628,3644,3818);
   gleam(hx,hy,a*.74,.36*z);gleam(rx,ry,b*.87,.39*z);
   star(hx,hy,7*z,c*.87,white,.21)
 }
 return
}
if(i===16||i===22){
 const a=i===16?pulse(t,358,530,1330,1620):pulse(t,28,183,1110,1451),b=i===22?pulse(t,806,849,897,1124):0;
 const u=x-z*(62-b*7),v=97;
 if(under){glow(u,v,43*z,brine,a*.63);
   if(i===22)for(let j=-1;j<2;j++){
    const q=R(t,574,835);
    spark(u-125*(1-q)-10,v+j*11+q*j*5,0,44,2.75,gold,pulse(t,563,699,832,855))
   }
 }else{
  local(u,v,a,()=>{
   let c=g.createLinearGradient(-22,0,16,0);
   c.addColorStop(0,col(mistBlue,.81));c.addColorStop(.5,col(deepBlue,.28));c.addColorStop(1,col(edge,.04));
   path('M9 -43Q-35 -38 -28 6Q-25 28 7 46Q-15 14 9 -43Z',c,hot,1.31);
   path('M6 -40Q-34 -24 -26 11Q-22 28 2 41Q-38 2 6 -40Z',col(brine,.89));
   path('M12 -41Q-33 -12 7 44',null,light,1.21);
   for(let j=0;j<4;j++){
    const q=mod(t/717+j/4,1),f=.77*sin(q*PI);star(7-37*sin(q*PI),-37+74*q,3.7,f,iceWhite,q)
   }
  },z*(.79+.17*a-.095*b));
  if(i===22){hit(u-17*z,v,840,.87);ripple(u-17*z,v,840,1.03,.55,mistBlue,389)}
 }
 if(i===22){spray(u-17*z,v+10,840,.89,16,-.45);wash(x,150,921,.62,373,false)}
 return
}
if(i===17||i===20){
 const at=i===17?640:285;
 if(!under){slash(236,86,at,.82,.87);hit(236,86,at,.78)}
 spray(236,86,at,.78,12,.33);
 if(i===20){
  plumeBubbles(x-27,135,1600,1213,.94,13,-8);
  wash(x-5,151,1118,.72);spray(x-7,151,1115,.75,12);
  wash(x-14,151,1599,1.01,609);spray(x-35*z,151,1583,.92,16,-.45);
  if(under){
    const a=pulse(t,1559,1825,2077,2965);
    for(let j=0;j<3;j++)ring(x-13,151,(20+15*j)*z,4+j*2,col(mistBlue,.53*a),.72,PI*.83+j,PI*2.22+j)
  }
 }
 return
}
if(i===18){
 const a=pulse(t,300,679,1282,1786);
 if(under){
  glow(cx,cy,70*z,'#1ffacb',a*.39);
  for(let j=0;j<3;j++){
   const q=mod((t-800)/795+j/3,1);ring(cx,150-66*q,43*z*(1-.6*q),8*z,col('#75ffdf',a*(1-q)),2.17)
  }
 }else{
  for(let j=0;j<16;j++){
   let q=mod((t-379)/926+prng(j+71),1),r=j*2.4+q*5.1;
   local(cx+(42*z+6*sin(j))*sin(r),152-q*124*z,a*sin(q*PI),()=>{
    if(j%3===0){path('M-6 -2L-2 -2L-2 -6H2V-2H6V2H2V6H-2V2H-6Z','#68ffce',white,.88)}
    else{ball(0,0,3.1,'#29eeff55');ring(0,0,3,3,mistBlue,.74);ball(-.93,-1.05,.69,iceWhite)}
   },.49+.48*prng(j))
  }
  star(cx,cy,14,pulse(t,597,771,841,1134),white,.32)
 }
 return
}
if(i===19){
 const a=pulse(t,470,929,1920,2620);
 if(under){for(let n=0;n<14;n++){const q=mod(t/1366+prng(n+91),1),u=n%2?1:-1;const X1=x+u*(44+42*q+6*sin(n+q*5));const Y1=150-128*q;star(X1,Y1,2.5+4*prng(n+14),a*sin(q*PI),n%3===0?gold:trim,q*2)}}
 awakening(a);
 if(under){
  for(let side of [-1,1]){
   for(let n=0;n<3;n++){
    let delay=655+137*n;
   }
   plumeBubbles(x+side*70,148,815,1475,1.17,21,side*25,105)
  }
 }
 for(let time of [1045,2427]){
  if(!under)for(let l=0;l<3;l++){
   const u=(t-time-l*77)/390;
   if(u>0&&u<1){const origin=poseAtTime(i,time+l*77,rad);ring(origin.hx,origin.hy,15+40*u,15+40*u,col(hot,(1-u)*.78),1.87,2.93,4.11);}
  }
 }
 for(let time of [1480,2090]){
  wash(x,150,time,1.2,520);spray(x,149,time,1.55,26,0,549)
 }
 tipShine(pulse(t,776,945,978,1065)+pulse(t,1640,1774,1873,1955));
 return
}

// Water projectiles and healing flourishes. The same sampled release frame
// drives the projectile and its trail while Aquavelle settles back into place.
if(i===2||i===7||i===11||i===12||i===13||i===21){
 const sea=rad?'#8652fc':'#008fdf',marine=rad?'#462679':'#0d447d',mint='#51ffcb',pale='#c5fff4',surf='#4debff',peach=rad?'#ffaae7':'#ffdf8d';
 const ox=96,oy=103;
 function glass(X,Y,r,a,hue=surf){
  local(X,Y,a,()=>{
   ball(0,0,1,col(hue,.2));ring(0,0,.94,.94,hue,.12);
   ring(0,0,.83,.83,white,.14,2.84,4.63);
   ring(0,0,.84,.84,light,.2,.52,1.5);
   ellipse(-.26,-.48,.21,.13,white);
   if(r>7){ball(.48,.41,.07,pale);ring(0,0,.76,.76,col(hot,.69),.049,5.3,6.34)}
  },r)
 }
 function current(fn,width,a,c,lit=white){
  if(a<=.001)return;
  g.save();g.globalAlpha*=C(a);g.lineJoin='round';g.lineCap='round';g.beginPath();
  g.moveTo(...fn(0));for(let l=1;l<=20;l++)g.lineTo(...fn(l/20));
  for(const [r,tint] of [[1.78,col(c,.21)],[1,c],[.3,lit]]){
   g.strokeStyle=tint;g.lineWidth=r*width;g.stroke()
  }
  g.restore()
 }
 function bloom(X,Y,r,a,c=mint){
  local(X,Y,a,()=>{
   const mark='M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z';
   g.lineJoin='round';
   path(mark,c,marine,2.9);path(mark,c,white,1.4);
   path('M-2 -8H2V-1H8V1H1V7H-1V1H-8V-1H-2Z',pale);
   star(-3,-3,4,.8,white,.33)
  },r)
 }
 function seaSpray(X,Y,at,w=1,count=22){
  for(let j=0;j<count;j++){
   if(under!==(j%4===0))continue;
   const v=prng(127+j),u=(t-at-34*prng(8+j))/(325+183*v);
   if(u<=0||u>=1)continue;
   const dir=j*2.4+.25*prng(j+19),d=(1-(1-u)**3)*(19+43*v)*w;
   const U=X+cos(dir)*d,V=Y+sin(dir)*d*.83+19*u*u-8*u;
   const b=(1-u*u)*w*(1.55+v*2.8);
   if(j%2)glass(U,V,b,1-u*u,j%3?light:surf);
   else local(U,V,1-u*u,()=>{
    path('M-6 0Q-2 -2 0 -1.8C4 -1.8 4 2 0 2Q-3 1 -6 0Z',j%3?surf:light,hot,.6);
    ellipse(0,-.75,1.36,.42,white)
   },b*.37,dir+.67*u*cos(dir))
  }
 }
 function gather(at,lead=209){
  const a=pulse(t,at-lead,at-52,at,at+44);
  if(a<=.001)return;
  const q=poseAtTime(i,Math.min(t,at),rad),X=q.fx,Y=q.fy;
  if(under){glow(X,Y,35,fire,.64*a);return}
  for(let j=0;j<9;j++){
   const u=mod((t-at)/lead+j/9,1),ang=j*2.4+1.37*u,r=(1-u)*(19+9*prng(j+11))+3;
   glass(X+r*cos(ang),Y+r*sin(ang),.87+2.44*u,a*sin(u*PI),j%3?surf:peach)
  }
  star(X,Y,a*10,a,white,.14+t*.001)
 }
 // A partial loop in each pass keeps the character inside the water.
 function poolPulse(X,Y,at,r,c,span=550){
  const u=(t-at)/span;if(u<0||u>=1)return;
  const a=sin(u*PI)**.71,w=5+r*(1-(1-u)**3),ang=under?PI:0;
  local(X,Y,a,()=>{
   ring(0,0,w,w*.177,c,1.78*(1-u)+.52,ang,ang+PI);
   ring(0,0,.91*w,w*.161,white,.72,ang,ang+PI);
   for(let n=0;n<4;n++){
    const th=ang+mod(u*.93+n/4,1)*PI;
    star(w*cos(th),.177*w*sin(th),2+2.86*prng(n),sin(th-ang),white,.28)
   }
  })
 }
 if(i===2){
  // A dense core of foam pulls in separate bubbles before bursting.
  const release=575,contact=960,start=poseAtTime(i,release,rad);
  gather(release,283);
  const u=C((t-release)/(contact-release)),a=pulse(t,release-119,release+22,contact-5,contact+58);
  const track=q=>[mix(start.fx,ox,q),mix(start.fy,oy,q)-11*sin(q*PI)];
  const [U,V]=t<release?[fx,fy]:track(u);
  if(under)glow(U,V,34+8*u,fire,.79*a);
  else if(a>0){
   for(let n of [-1,0,1]){
    const trace=k=>{
     const q=Math.max(0,u-k*.64),[P,Q]=track(q);
     return [P,Q+sin(k*PI)*n*(9+6*cos(q*15+t*.009))*R(q,0,.22)]
    };
    if(t>release)current(trace,n?2.47:7.62,a*sin(PI*u*.86),n?light:sea);
   }
   if(t>release)for(let j=0;j<14;j++){
    const v=mod(t*.00355+j*.209,1),q=u-.66*v;if(q<0)continue;
    const [P,Q]=track(q);glass(P,Q+sin(j*2.4+v*5)*16*v,1+3.92*prng(j+7)*(1-v),sin(v*PI)*a,surf)
   }
   local(U,V,a,()=>{
    const body=g.createRadialGradient(-3,-5,0,0,0,16);
    body.addColorStop(0,white);body.addColorStop(.4,pale);body.addColorStop(.57,surf);
    body.addColorStop(.82,fire);body.addColorStop(1,marine);
    ball(0,0,15,body);
    for(let j=0;j<13;j++){
     const th=j*TAU/13+t*.008,r=13.8+2*sin(j*5+t*.021),d=3.2+prng(j+9)*3.3;
     const h=r*cos(th),v=r*sin(th);
     ball(h,v,d+.77,sea);ball(h,v,d,j%3?hot:light);ball(h-.69,v-1,d*.62,white)
    }
    ring(0,0,10.2,10.2,white,1.86,t*.015,t*.015+2.8);
    star(-4,-5,9,1,white,.4);star(8,7,5,.95,white,.29)
   },(.2+.61*a)*(.77+.54*u))
  }
  hit(ox,oy,contact,1.09);seaSpray(ox,oy,contact,1.1,31);
  if(!under){
   ripple(ox,oy,contact,.94,.92,surf,331);
   for(let j=0;j<10;j++){
    const v=(t-contact-j*7)/286;if(v<=0||v>=1)continue;
    const h=j*2.4,r=15+26*(1-(1-v)**2);
    glass(ox+r*cos(h),oy+r*sin(h)*.82,6+prng(j+20)*4,(1-v)**1.3,hot)
   }
  }
  poolPulse(ox,150,contact+65,58,surf);
  return
 }
 if(i===7){
  // Two sound silhouettes. Their rostra follow the arc, their forked
  // flukes trail behind, and each voice leaves its own rippled wake.
  const at=522,from=poseAtTime(i,at,rad);
  gather(at,190);
  function dolphin(U,V,size,theta,v,echo,alpha){
   local(U,V,alpha,()=>{
    g.lineCap='round';g.lineJoin='round';
    const outline='M0 0Q-2 -2 10 -4C13 -14 25 -17 36 -17Q42 -25 52 -25Q47 -18 49 -15C61 -11 65 -1 71 4Q75 8 80 7L79 12Q68 10 58 5Q49 0 42 1Q40 7 49 14Q37 14 30 3Q21 4 14 1Q4 3 0 0Z';
    const skin=g.createLinearGradient(0,-21,0,7);
    skin.addColorStop(0,hot);skin.addColorStop(.24,echo?peach:surf);
    skin.addColorStop(.6,echo?fire:sea);skin.addColorStop(.82,light);skin.addColorStop(1,hot);
    local(75,8,1,()=>{
     path('M-4 -4Q3 0 6 -4Q12 -12 24 -12Q17 -8 15 -2L10 1Q16 4 18 14Q9 11 5 4L-3 1Z',skin,hot,1.6);
     path('M-2 -2Q5 2 9 -4L20 -10L9 -1L14 9L6 2Z',col(pale,.76))
    },1,.36*sin(8*v+.6));
    path(outline,skin,hot,1.55);
    path('M2 -.3Q12 -1 18 -3Q33 -9 49 -4Q57 -2 64 3Q47 -2 42 0Q39 7 46 12Q37 9 31 1Q21 3 14 0Q8 2 2 -.3Z',col(pale,.87));
    path('M13 -5C19 -16 32 -17 40 -15Q30 -15 29 -11Q22 -12 13 -5Z M44 -13Q52 -13 61 -5L53 -8Z',white);
    path('M26 -1Q28 1 33 1Q36 7 42 10M3 0Q17 0 19 -2',null,marine,.8);
    ball(19,-5,1.76,marine);ball(18.6,-5.4,.78,white);
    star(37,-16,5,.88,white,.2);star(61,-4,3,.75,pale,.38)
   },size,theta)
  }
  for(let echo=1;echo>=0;echo--){
   const launch=at+230*echo,end=900+230*echo;
   const u=C((t-launch)/378),a=pulse(t,launch-36,launch+68,end-19,end+104);
   const h=Math.min(echo?31:51,(from.fy+oy)*.5-(echo?54:42));
   const flight=q=>[mix(from.fx,ox,q),mix(from.fy,oy,q)-h*4*q*(1-q)];
   const [U,V]=flight(u),th=Math.atan2(from.fy-oy+4*h*(1-2*u),from.fx-ox)*.66;
   if(under){
    glow(U+19,V,36,echo?light:sea,.38*a);
    if(a>.001)for(let j=0;j<2;j++){
     const tr=k=>{const q=u*(1-k),[X,Y]=flight(q);return [X,Y+(1-q)*(j?7:13)*sin(k*PI)]};
     current(tr,j?1.2:2.3,a*.72,j?light:surf)
    }
   }else if(a>.001){
    for(let j=0;j<13;j++){
     const v=u-j*.059;if(v<=0)continue;
     const [P,Q]=flight(v);glass(P,Q+prng(j+122)*19+5,1+2*prng(j+178),a*sin(PI*v),echo?light:surf)
    }
    dolphin(U,V,(echo?.62:.82)*(.26+.74*R(u,0,.28))*(1-.6*R(t,end,end+110)),th,u,echo,a*(echo?.67:.91));
    if(u>.13&&u<.99){
     local(U,V,a,()=>{
      for(let j=0;j<3;j++)ring(-4-5*j,0,4+4*j,8+5*j,j?light:white,1.43,PI*.65,PI*1.35)
     },echo?.68:.9,th)
    }
   }
   hit(ox,oy,end,echo?.71:.94);seaSpray(ox,oy,end,echo?.74:.87,12);
   if(!under)ripple(ox,oy,end,echo?1.08:.86,echo?1.08:.92,echo?light:surf,echo?431:343);
   poolPulse(ox,150,end+37,echo?57:47,light,442)
  }
  if(!under)ripple(ox,oy,1357,.69,1,hot,281);
  return
 }
 if(i===11){
  // An outbound water lance rises into one green return current. A single
  // heart marks the wounded teammate, distinct from the three role pulses.
  const at=425,contact=720,mend=1120,from=poseAtTime(i,at,rad);
  gather(at,154);
  const q=C((t-at)/(contact-at)),a=pulse(t,at-15,at+42,contact-6,contact+92);
  const arc=v=>[mix(from.fx,ox,v),mix(from.fy,oy,v)+22*sin(v*PI)];
  if(a>.001){
   const [U,V]=arc(q);
   if(under)glow(U,V,33,surf,.67*a);
   else{
    for(let j of [-1,0,1]){
     current(v=>{
      let h=q*(1-v),[X,Y]=arc(h);return [X,Y+j*sin(v*PI)*11*sin(6*h+t*.01)]
     },j?2.5:7,a,j?light:sea)
    }
    local(U,V,a,()=>{
     path('M-16 0 Q-4 -11 8 -8L3 -4Q14 -3 23 1Q9 1 3 5L7 8Q-8 7 -16 0Z',surf,hot,1.54);
     path('M-14 0Q-6 -4 9 0Q-5 3 -14 0Z',white)
    },.88,.48*q)
   }
  }
  hit(ox,oy,contact,.87);seaSpray(ox,oy,contact,.83,17);
  const XX=305,YY=56,u=C((t-746)/(mend-746)),v=pulse(t,719,793,1100,1224);
  const back=p=>[mix(ox,XX,p),mix(oy,YY,p)-45*sin(p*PI)];
  if(v>.001){
   const [U,V]=back(u);
   if(under)glow(U,V,24,mint,.81*v);
   else{
    for(let j of [-1,0,1]){
     const trace=h=>{
      const q1=u*(1-h*.76),[P,Q]=back(q1);return [P,Q+j*9*sin(h*PI)*sin(q1*9+t*.011)]
     };
     current(trace,j?1.25:4.55,v*(j?.9:.96),j?peach:mint)
    }
    for(let j=0;j<11;j++){
     const h=u-j*.056;if(h<=0)continue;
     const [P,Q]=back(h);star(P,Q+9*sin(j*2.41),2.1+3*prng(j),v*(1-j/12),j%2?pale:mint,t*.01)
    }
    glass(U,V,8,v,mint);star(U,V,12,v,pale,.15)
   }
  }
  const life=pulse(t,1026,mend,1336,1575),p=R(t,mend,1577),Y=YY-16*p;
  if(under)glow(XX,Y,33,mint,life*.64);
  else{
   local(XX,Y,life,()=>{
    path('M0 -8C9 -22 25 -8 14 4L0 16L-14 4C-25 -8 -9 -22 0 -8Z',marine,pale,2.46);
    path('M0 -6C8 -18 22 -9 12 3L0 14L-12 3C-22 -9 -8 -18 0 -6Z','#10a899',mint,1.11);
    bloom(0,-.5,.8,1);star(12,-10,7,1,white,.16)
   },(.67+.36*life+.15*pulse(t,1084,1154,1189,1298)));
   ripple(XX,YY,mend,.87,1,mint,385);
   for(let j=0;j<8;j++){
    let u=(t-mend-j*13)/394;
    if(u>0&&u<1)star(XX+(j%2?1:-1)*(13+prng(j+21)*19),YY+13-52*u,3+3*prng(8+j),sin(PI*u),j%2?mint:pale,.31)
   }
  }
  return
 }
 if(i===12){
  // The lower lip stays put as the scallop opens. Its pearl is lifted by
  // the current, then three luminous strands pass round the squad.
  const X=157,Y=130,open=R(t,412,840),rise=R(t,696,1191);
  const life=pulse(t,230,526,1460,1795);
  const U=X+9*rise,V=Y-5-open*15-rise*57+1.6*sin(t*.011)*rise;
  const shine=pulse(t,706,1000,1114,1350)+pulse(t,1225,1350,1415,1710);
  poolPulse(X,151,267,48,surf,682);poolPulse(248,149,966,84,mint,762);
  poolPulse(248,149,1282,79,peach,588);
  if(under){
   glow(U,V,57,peach,life*.68);glow(246,104,100,mint,shine*.43);
   for(let d=-2;d<3;d++){
    const a=d*.38+.1*sin(t*.006),q=R(t,786,1092),r=45+8*cos(d+t*.005);
    local(U,V,life*shine*.55,()=>{
     const band=g.createLinearGradient(0,0,0,-r);band.addColorStop(0,hot);band.addColorStop(1,col(light,0));
     path('M-1 0L-9 -53L10 -53L1 0Z',band)
    },q,a)
   }
  }else if(life>.001){
   local(X,Y,life,()=>{
    g.lineJoin='round';
    const casing=g.createLinearGradient(0,-40,0,9);
    casing.addColorStop(0,white);casing.addColorStop(.22,light);casing.addColorStop(.71,fire);casing.addColorStop(1,marine);
    g.save();g.scale(.82+.18*open,.13+.87*open);
    path('M-6 3C-28 -6 -39 -19 -30 -23Q-31 -31 -23 -30Q-21 -39 -12 -36Q-8 -43 0 -39Q7 -43 12 -36Q21 -39 23 -30Q31 -31 30 -23C39 -19 28 -6 6 3Z',casing,hot,1.53);
    for(let j=-3;j<=3;j++){
     const w=10*j,h=-39+j*j*1.78;
     path('M0 1Q'+(w*.58-2.5)+' -16 '+w+' '+h+'Q'+(w*.58+2.2)+' -16 0 1',j%2?hot:peach);
     glass(w*.85,h+6,1.45,1,white)
    }
    g.restore();
    ellipse(0,0,29,7.5,marine);ring(0,0,29,7.5,peach,1.77);
    for(let j=0;j<7;j++){
     const v=PI*j/6;ball(25*cos(v),-4.5*sin(v),1.85,hot)
    }
    path('M-31 -2Q0 13 31 -2L26 4Q25 8 20 8Q17 13 10 12Q5 16 0 14Q-6 16 -10 12Q-17 13 -20 8Q-25 8 -26 4Z',casing,peach,1.54);
    path('M-21 4Q0 12 21 4Q0 11 -21 4Z',white);
    star(-23,3,6,.88,white,.27);star(19,4,4.5,.91,pale,.27)
   },.71+.29*open)
  }
  for(let j=0;j<3;j++){
   const phase=1000+75*j,v=C((t-phase)/427),a=pulse(t,phase-14,phase+74,phase+379,phase+734);
   const arc=q=>{
    const u=v*q,th=u*TAU*1.13-PI*.5;
    return [U+(248-U)*u+53*sin(PI*u)*cos(th),V+(104-V)*u+22*sin(th+j*.89)*sin(u*PI)+j*5*u]
   };
   if(a>.001&&under===(j===1)){
    current(arc,j===1?4.24:2.33,a*(j?.83:.6),[surf,mint,peach][j]);
    const [P,Q]=arc(1);star(P,Q,9,a,pale,.22)
   }
  }
  if(!under&&life>.001){
   const r=.5+.39*open+.15*shine;
   local(U,V,life,()=>{
    const c=g.createRadialGradient(-6,-7,1,0,0,17);
    c.addColorStop(0,white);c.addColorStop(.29,'#fff7e1');c.addColorStop(.5,'#ffc6e2');
    c.addColorStop(.76,'#b89eff');c.addColorStop(.92,surf);c.addColorStop(1,white);
    glow(0,0,23,white,.5);ball(0,0,16,c);ring(0,0,16,16,white,1.16);
    ring(0,0,13,13,pale,1.6,.3,1.5);ring(0,0,13,13,white,2.7,3.63,4.54);
    star(-8,-10,7+7*shine,1,white,.22);
    star(11,6,6,.88,white,.22);ball(3,-9,1.39,white)
   },r);
   for(let j=0;j<12;j++){
    const h=j*TAU/12+t*.0019,w=22+7*shine;
    star(U+w*cos(h),V+w*sin(h),2+(j%3?1:4)*shine,open*(.42+.58*shine),j%2?white:peach,h)
   }
   if(t>990)for(let j=0;j<19;j++){
    const u=(t-994-j*17)/(497+prng(43+j)*166);
    if(u<=0||u>=1)continue;
    const a=sin(PI*u),P=245+((j*43)%141-70)+5*sin(5*u+j),Q=148-u*(87+29*prng(j+61));
    if(j%4===1)bloom(P,Q,.31+.13*a,a,mint);
    else if(j%2===0)glass(P,Q,1.78+2.35*a,a,pale);
    else star(P,Q,4+2.5*a,a,peach,.17)
   }
  }
  return
 }
 if(i===21){
  // Three matching healing bubbles rise on separate paths. They share
  // one bright beat, then lift and dissolve in succession.
  const points=[[166,79],[248,143],[327,79]],at=810,phase=pulse(t,500,at,986,1342);
  poolPulse(248,147,332,72,surf,667);poolPulse(248,147,788,83,mint,644);
  if(under){
   glow(248,100,88,mint,.58*phase);
   for(let n=0;n<3;n++){
    const [X,Y]=points[n],[A,B]=points[(n+1)%3],v=R(t,642,875);
    const trace=q=>[mix(X,A,v*q),mix(Y,B,v*q)+(n===2?-60:14)*sin(v*q*PI)];
    if(v>0)current(trace,2.31,phase,mint)
   }
  }
  for(let n=0;n<3;n++){
   const [X,Y]=points[n],begin=328+113*n;
   const a=pulse(t,begin-25,begin+79,1089+65*n,1346+66*n);
   if(a<.001)continue;
   const u=R(t,begin,785),lift=R(t,964+64*n,1354+64*n),flash=pulse(t,755,at,892,1030);
   const arc=v=>[mix(248,X,v)+(n-1)*sin(v*PI)*17,mix(108,Y,v)-14*sin(v*PI)-13*lift*v];
   const [P,Q]=arc(u);const r=8+6*u+flash*3.6;
   if(under){
    glow(P,Q,34,mint,.58*a);current(k=>arc(k*u),2.6,a*(1-R(t,754,1040)),light)
   }else{
    glass(P,Q,r,a,mint);
    local(P,Q,a,()=>{
     ball(0,0,r*.75,col(marine,.66));bloom(0,0,r*.067,R(t,begin+35,793),mint);
     star(-r*.64,-r*.78,4+flash*6,1,white,.2)
    });
    const p=(t-at-58*n)/346;
    if(p>=0&&p<1){
     const w=14+17*p;
     ring(P,Q,w,w,col(pale,1-p),1.5);
     for(let j=0;j<8;j++){
      const th=j*PI/4+.7*p;star(P+w*cos(th),Q+w*sin(th),2.6+3*prng(j+9),sin(p*PI),j%2?mint:hot,.12)
     }
    }
    for(let j=0;j<6;j++){
     const h=(t-888-67*n-36*j)/387;if(h<0||h>=1)continue;
     const U=P+(j%2?1:-1)*(10+prng(j+5)*13),V=Q+12-32*h;
     if(j%3===1)bloom(U,V,.36,sin(h*PI),mint);
     else glass(U,V,1.83+prng(j+5)*1.91,sin(h*PI),mint)
    }
   }
  }
  return
 }
 // Resonance Burst. A braided call traps a pair of harmonics together
 // around the opponent. The second note sends them out through the ring.
 if(i===13){
  for(let j=0;j<2;j++){
   const launch=j?896:520,at=j?1090:820;
   const from=poseAtTime(i,launch,rad),a=pulse(t,launch-24,launch+45,at-5,at+82);
   const u=C((t-launch)/(at-launch));
   gather(launch,j?114:227);
   if(a>.001){
    const X=from.fx,Y=from.fy,L=Math.hypot(X-ox,Y-oy),th=Math.atan2(Y-oy,X-ox);
    if(under)glow(mix(X,ox,u),mix(Y,oy,u),32,fire,a*.85);
    else local(X,Y,a,()=>{
     ray(0,0,-L*u,0,8,fire,.6);ray(0,0,-L*u,0,1.45,white,.88);
     for(let sign of [-1,1]){
      const fn=q=>[-L*u*q,sign*(j?17:13)*sin(q*PI)*cos(12*q*u+t*.024)];
      current(fn,j?4.1:2.77,.92,sign>0?surf:light);
      for(let n=0;n<3;n++){
       const p=mod(t/181+n/3,1);star(...fn(p),3.6,sin(p*PI),white,.26)
      }
     }
     for(let n=0;n<3;n++){
      const v=mod(t/259+n/3,1),r=(j?25:20)*sin(v*PI);
      ring(-v*L*u,0,r*.3,r,hot,1.36)
     }
     star(-L*u,0,12+3*j,1,white,.21)
    },1,th)
   }
   hit(ox,oy,at,j?1.12:.83);seaSpray(ox,oy,at,j?.95:.72,j?21:12);
   if(!under)ripple(ox,oy,at,j?1.42:1.03,1,j?light:surf,j?420:248)
  }
  const life=pulse(t,784,907,1103,1535);
  if(life>.001){
   const grow=R(t,758,892),blast=1-(1-R(t,1036,1540))**2;
   const r=14+22*grow+37*blast+3.5*cos(.037*t),th=t*.007;
   if(under)glow(ox,oy,r+18,fire,life*.59);
   else{
    ring(ox,oy,r,r,col(light,life),1.22);
    for(let j=0;j<16;j++){
     const ang=th+j*TAU/16;
     const w=8+6*cos(t*.03+j*1.89);
     local(ox+r*cos(ang),oy+r*sin(ang),life,()=>{
      path('M-2 0 Q1 -7 2 -6L6 -2Q5 3 -1 9Z',j%2?fire:surf,white,.85);
      star(6,0,j%2?4:2,.89,white,.12);
      ray(9,0,9+w,0,1.9,light,.8)
     },.79+.2*cos(t*.04+j),ang)
    }
   }
  }
  poolPulse(ox,150,1100,69,surf,493);
  return
 }
}

// Mother-of-pearl shield. Each band of the tower arrives on its own sound cue.
function sphere(X,Y,r,a,hue=fire,shine=1){
 if(r<.1||a<.01)return;
 local(X,Y,a,()=>{
  let p=g.createRadialGradient(-.23*r,-.29*r,0,0,0,r);
  p.addColorStop(0,col(hot,.2));p.addColorStop(.36,col(hue,.14));p.addColorStop(.71,col(edge,.24));
  p.addColorStop(.84,col(hue,.56));p.addColorStop(.95,col(light,.82));p.addColorStop(1,col(trim,.74));
  ball(0,0,r,p);ring(0,0,r,r,col(white,.86),Math.max(.48,.044*r));
  ring(0,0,r*.79,r*.79,col(white,.85),.083*r,3.58,4.46);
  ring(0,0,r*.81,r*.81,col(rad?'#aaffea':'#f4baff',.85),.087*r,.38,1.8);
  ring(0,0,r*.88,r*.88,col(white,.93),.033*r,4.63,5.8);
  ellipse(-.38*r,-.56*r,r*.19,r*.105,white);
  ball(-.58*r,-.32*r,.092*r,white);ball(.51*r,.5*r,.077*r,hot);
  if(shine>0)star(.66*r,-.73*r,.56*r,shine,white,.2)
 })
}
if(i===15){
 const a=pulse(t,318,782,3080,3710),strike=R(t,2110,2360),collapse=R(t,2575,3400);
 const op=1-R(t,2568,3294),S=165,center=S-7*strike+35*collapse,bg=rad?'#5b2686':'#06469c',pearl=rad?'#ffc4f8':'#b8fcff';
 const high=R(t,445,901)*49+R(t,944,1350)*46+R(t,1393,1800)*48;
 if(under){
   glow(206,116,117,edge,.37*a);
   glow(168,111,112,brine,.38*a);
   for(let side of [-1,1]){
    for(let j=0;j<3;j++){
     let q=mod(t/1184+j/3,1);
     let px=side===1?306:107;
     let p=v=>[mix(154,px,v)+8*sin(v*9+t*.009)*v,154-145*v*v];
     plume(v=>p(C(q-v*.51)),7,a*op*sin(q*PI),j+t*.01,edge,brine,white);
     mote(...p(q),3,a*sin(q*PI),light);
    }
   }
   // A curving, continuous centre with flanking towers of blown glass.
   for(let s of [-1,1,0]){
     const d=abs(s),W=d?14:21,H=high*(d?.74:1),X=center+s*25;
     if(H<2)continue;
     local(X,151,a*op,()=>{
      const vp=H*(1-.78*collapse),r=W*.98;
      const L=g.createLinearGradient(-W,0,W,0);
      for(let [u,c] of [[0,'#b5ffffce'],[.16,col(fire,.86)],[.34,col(edge,.76)],[.6,col(bg,.87)],[.9,col(fire,.67)],[1,col(trim,.8)]])L.addColorStop(u,c);
      g.lineJoin='round';
      g.beginPath();g.moveTo(-W,1);g.quadraticCurveTo(-W*.67,-vp*.66,-W,-vp*.96);g.quadraticCurveTo(0,-vp-r*.25,W,-vp*.96);g.quadraticCurveTo(W*.6,-vp*.4,W,1);g.closePath();g.fillStyle=L;g.fill();g.strokeStyle=trim;g.lineWidth=1.21;g.stroke();
      for(let l of [-1,1]){
       let u=l*r*.65;
       ray(u,0,u,-vp*.92,.69,pearl,.92);
       for(let j=0;j<7;j++){
        const v=mod(j/7+t*.0005,1);
        mote(u+sin(11*v)*3,-vp*v,1.5+j%3,.92*sin(PI*v),white)
       }
      }
      if(vp>44){
       for(let j=1;j<3;j++){
        const Y=-j*vp/3;
        ring(0,Y,W*.87,3.1,gold,1.42,0,PI);
        ring(0,Y-2,W*.87,3.1,white,.79,0,PI);
        diamond(0,Y+3,.63,1,0,gold)
       }
      }
      if(vp>31){
       for(let j=0;j<(d?4:6);j++){const u=(j+.61)/(d?4:6);sphere((j%2?1:-1)*W*(.42+.14*cos(u*6+t*.004)),-vp*u,W*(.38+.09*cos(u*7+t*.002)),.91,brine,j%2?.56:.18)}
       // Three round merlons give the formation its fortress silhouette.
       for(let side of [-1,0,1]){
        const b=.82+.18*sin(t*.007+s+side);
        sphere(side*W*.74,-vp-(side===0?-4:2),W*.45*b,.97,side?brine:fire,b);
       }
       ring(0,-vp+3,W*1.13,W*.24,gold,1.7,0,PI);ring(0,-vp+5,W*1.13,W*.24,white,.86,0,PI);
       if(!d){
        let Y=-vp*.69;
        path('M-13 '+(Y-9)+' q14 -24 26 0 Q14 '+(Y+5)+' 0 '+(Y+15)+' Q-13 '+(Y+6)+' -13 '+(Y-9)+'Z',col(bg,.83),gold,1.35);
        sphere(0,Y-3,9,1,fire,.83);star(1,Y-5,7.6,.9);
       }
      }
     })
   }
   for(let j=0;j<3;j++){
    let v=mod(t/1106+j/3,1);
    ring(center,149,16+53*v,3+11*v,col(j%2?trim:hot,sin(v*PI)*a),1.1+(1-v)*1.9,2.1+v,7.32+v)
   }
 }else{
   // Interleaved free bubbles break away from the edge as the wave advances.
   for(let j=0;j<26;j++){
    const u=mod(prng(j+15)+t*.00089,1),h=u*high*(1-.8*collapse);
    const U=center+(j%2===0?-1:1)*(24+13*cos(3.87*u)+7*sin(j*1.3+t*.004));
    sphere(U,149-h,3.2+prng(j+188)*7.9,.98*a*op*sin(PI*u),j%3?brine:fire,j%4===0?.94:0)
   }
   let q=pulse(t,1470,1860,2040,2340);
   gleam(hx,hy,q,.99);
   if(high>24&&t<2650)star(center-1,151-high+5,15,q,white,t*.003);
 }
 for(let j=0;j<3;j++){
   let at=900+450*j;
   spray(162,145,at-151,.9+j*.14,19,0,612);
   plumeBubbles(163,149,at-276,976,1.12,18,(j-1)*24,72+26*j);
   let q=C((t-at+48)/481),U=center,V=151-(50+46*j);
   if(!under&&q>0&&q<1){
     ring(U,V,22+57*q,4+12*q,col(white,(1-q)*.84),1.3+1.36*(1-q),q*2,q*2+5.83);
     star(U,V,10,(1-q)**2,white,.25)
   }
 }
 // The breaking wave and pressure bubble move as one across the arena.
 const wave=pulse(t,2020,2289,2410,2779),u=R(t,2120,2530);
 if(wave>0){
  const U=163-117*u;
  local(U,149,wave,()=>{
    let G=g.createLinearGradient(-16,-116,64,-5);
    G.addColorStop(0,hot);G.addColorStop(.2,trim);G.addColorStop(.41,brine);G.addColorStop(.62,edge);G.addColorStop(.93,col(edge,.03));
    path('M-19 -91C-41 -135 15 -140 32 -99Q41 -79 36 -49Q46 -8 80 -2L-20 -2Q16 -26 10 -71Q2 -106 -19 -91Z',G,light,1);
    path('M-20 -88C-47 -122 -2 -154 26 -112Q24 -117 12 -116Q28 -111 32 -96Q24 -104 14 -103Q35 -91 23 -75Q15 -72 9 -83Q7 -96 -4 -96Q3 -86 -8 -83Q-21 -79 -16 -86Z',white);
    path('M-27 -108Q-24 -132 8 -121Q-16 -121 -19 -107Q-14 -115 2 -109Q-21 -110 -11 -87Q-25 -89 -27 -108Z',mintWater);
    path('M23 -83Q31 -20 67 -5Q16 -19 23 -83M13 -72Q14 -20 -13 -5Q18 -10 13 -72Z',hot);
  },under?.98:.85);
  for(let j=0;j<11;j++){
    const v=prng(71+j),Z=U-31*v-6,P=30+54*prng(j+42)-16*sin(u*PI+j);
    sphere(Z,P,(2+v*5.6)*wave,wave,brine,j%3?.04:.88)
  }
 }
 hit(95,98,2360,1.57);
 ripple(95,98,2360,1.87,1,mintWater,538);
 jets(99,103,2360,1.55,30,-.82);
 wash(88,150,2364,1.6,637);wash(169,151,2585,1.26,651);
 // Shield stays behind following the break.
 let a2=pulse(t,2533,2980,3334,3868),U=x,V=85,r=(66+3.1*sin(t*.01))*z;
 if(a2>.001){
  if(under){
   glow(U,V,96*z,fire,a2*.61);
   sphere(U,V,r,a2*.88,fire,0)
  }else{
   for(let j=0;j<3;j++){
    let q=mod(t*.00068+j/3,1);
    ring(U,V,r*.96,r*.96,col(white,.75*a2),1.74,TAU*q,TAU*q+.91);
    star(U+r*.96*cos(TAU*q),V+r*.96*sin(TAU*q),7,a2,white,q)
   }
   let L=U-r*.84,Y=V+31;
   local(L,Y,a2,()=>{
     path('M0 -20L17 -13Q19 9 0 21Q-19 9 -17 -13Z',bg,gold,1.72);
     path('M0 -16L13 -10Q15 6 0 17Q-15 6 -13 -10Z',fire,hot,.95);
     path('M-10 1L0 -10L10 1H5V9H-5V1Z',white,light,.85);
     star(-12,-12,8,.8,white,.13)
   },.6+.45*a2);
   gleam(U-r*.73,V-r*.67,pulse(t,2900,2990,3030,3310),1.3)
  }
 }
 return
}

const A=beats[i][0];
function shimmer(U,V,at,power,m=1){
 hit(U,V,at,power);
 if(under)return;
 for(let j=0;j<12;j++){
  const u=(t-at-prng(22+j)*31)/416;if(u<0||u>1)continue;
  const b=TAU*j/12+.28+u*.32,d=9+(1-(1-u)**2)*(23+prng(j+4)*27)*power;
  let X1=U+cos(b)*d,Y1=V+sin(b)*d*.77-18*u;
  if(j%3) sphere(X1,Y1,(j%4+1.89)*power,1-u,j%2?brine:fire,.51);
  else star(X1,Y1,6*m*(1-u),1-u,hot,u*2.7)
 }
}
function tideArc(X1,Y1,at,ang,size,dur=412){
 const u=(t-at+127)/(dur+127);if(u<=0||u>=1)return;
 const a=pulse(u,0,.23,.44,1),h=R(u,0,.4),r=R(u,.31,1);
 local(X1,Y1,a,()=>{
   const Q=l=>[43-47*sin(l*PI)-8*l,57-112*l];
   let arc=v=>Q(mix(h,r,v));
   plume(arc,15*a,1,t*.007,edge,fire,trim);plume(arc,5*a,.99,.7,light,white,white);
   if(under)return;
   for(let j=0;j<9;j++){
    let v=(j+.25)/9;
    if(v>h||v<r)continue;
    let [X2,Y2]=Q(v);
    sphere(X2+6+6*sin(v*7+t*.009),Y2,2.7+1.65*cos(j*17),.95,brine,.28)
   }
   gleam(...Q(h),a,.67)
 },size,ang)
}
switch(i){
case 1:{
 const a=pulse(t,360,557,1012,1240);
 if(k>=5&&k<=8){
   if(under){
    glow(rx,ry,28*z,brine,a*.77);
    const r=mod(t*.0049,1);
    for(let j=0;j<2;j++){
     const h=r*TAU+j*PI;
     ring(rx,ry,20*z,20*z,col(light,a),2,h,h+1.6)
    }
   }else{
    // Bubble beads surround the spread tail fan.
    for(let j=0;j<7;j++){
     const v=t*.003+TAU*j/7;
     const X1=rx+(7+17*cos(v))*z,Y1=ry+18*sin(v)*z;
     sphere(X1,Y1,(2.91+1.44*sin(t*.009+j))*z,a,j%2?brine:fire,.62)
    }
   }
 }
 wind(512,826,.59,171);tideArc(96,105,A,.31,1.04);
 if(!under)gleam(rx,ry,pulse(t,712,796,838,966),1);
 shimmer(99,104,A,1.06);jets(100,113,A,.83,12,-.58);wash(134,150,962,.77,455,false);return
}
case 3:{
 wind(380,556,.56,99);
 if(!under){
  const a=pulse(t,469,554,576,701);
  spark(103,93,PI,66,2.9,light,a);
  spark(110,96,PI,45,1.65,white,a);
  gleam(fx,fy,pulse(t,380,434,513,599),.68)
 }
 hit(107,93,A,.74);ripple(107,93,A,.77,.5,mintWater,278);
 jets(110,95,A,.62,7,-.71);return
}
case 4:case 14:{
 const titan=i===14,sz=titan?1.32:1;
 const alpha=pulse(t,A-440,A-282,A-28,A+118);
 if(under){
  for(let j=0;j<3;j++){
   let u=R(t,A-440,A);
   ring(103,150,12+38*(1-u)+j*6,3+11*(1-u)+j*1.2,col(j===1?gold:light,alpha),1.7);
  }
  for(let d of [-1,1])plume(q=>[cx+17*d+q*(39+12*d),cy-98*q],11,alpha*R(t,A-359,A-197),t*.007,edge,brine,hot)
 }
 wind(A-299,A-32,.67*sz,191);
 if(titan){
   if(under){
    const f=R(t,A-290,A);
    for(let j=0;j<4;j++){
     const v=j*.92+t*.01,w=j===0?8:5;
     const curve=q=>[cx+4+13*(j-1.5)+q*(49+31*(1-f))+7*q*cos(q*6+v),cy+9-111*q+8*q*sin(v+q*3)];
     plume(curve,w,alpha,v,edge,j%2?light:trim,white)
    }
   }
   splitFloor(99,150,A,1.56);scour(105,150,A,1.51);debris(105,150,A,1.41,150,23,579,true)
 }
 blastRing(99,151,A,sz);hit(104,119,A,1.13*sz);
 wash(102,150,A,1.26*sz,541);
 spray(104,149,A,1.82*sz,32,-.18,615);
 plumeBubbles(98,151,A,656,1.33,22,4,96);
 return
}
case 5:{
 wind(517,855,.84);tideArc(103,93,A,.74,1.17);
 if(!under){
   let r=pulse(t,564,822,929,1142);
   let f=R(t,697,908);
   for(let j=0;j<2;j++){
    const P=q=>[135+16*cos(q*8+j*4)-27*q,137-113*q*f];
    plume(P,11,r,.6,edge,j?trim:light,hot)
   }
   slash(111,93,A,-.87,1.4)
 }
 hit(111,93,A,1.07);
 fragments(116,91,A,1.42,14);wash(137,149,A,.94,473);
 return
}
case 6:{
 wind(431,633,.48,97);hit(114,89,A,.71);
 if(!under){
   ripple(114,89,A,.76,.72,mistBlue,290);
   for(let j=0;j<3;j++){
     let h=(t-635-j*53)/521;
     if(h<=0||h>=1)continue;
     const Q=v=>[mix(111,cx,v),mix(89,cy,v)-(28-16*j)*sin(PI*v)];
     let a=pulse(h,0,.14,.84,1);
     plume(q=>Q(C(h-q*.38)),6,a,j+t*.015,'#124875','#33fbf6',iceWhite);
     diamond(...Q(h),.77,a,t*.006)
   }
   const a=pulse(t,1057,1170,1299,1488);
   for(let j=0;j<3;j++)diamond(cx-11+11*j,cy+36,.77,a*R(t,1057+64*j,1110+64*j));
   glow(cx,cy,31,aqua,.47*a)
 }
 return
}
case 8:{
 wind(508,815,.84,164);tideArc(105,87,A,-.89,1.26,349);
 if(!under){
  slash(106,94,A,.57,1.39,true);
  slash(111,106,A+62,.57,1.07,true)
 }
 shimmer(101,96,A,.86);fragments(105,92,A,.87,8);
 jets(101,93,A,.92,9,.74);return
}
case 9:{
 wind(415,711,1.16,203);
 if(!under){
   const a=pulse(t,431,621,693,902);
   for(let j=0;j<6;j++)spark(107+prng(j)*48,69+7*j,-PI-.055,90+prng(j+37)*116,j===2?3:.84,j===2?white:light,a);
   gleam(fx,fy,a,1.1)
 }
 shimmer(98,87,A,.89);jets(99,89,A,.89,14,-.78);return
}
case 10:{
 const a=pulse(t,531,761,937,1138);
 if(under){
  for(let j=0;j<3;j++){
    const u=mod(t*.002+j/3,1);
    ring(120,93,13*(1-u)+3,22*(1-u)+15,col(light,a*sin(u*PI)),1.2)
  }
 }
 splitGuard(120,98,A,1.28);wind(591,968,.67,134);
 if(!under){slash(110,95,A,.99,1.16);slash(110,95,A+22,-.99,1.16)}
 shimmer(113,97,A,1.12);jets(99,107,A,.95,16,-.82);return
}
}

}
const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Render behind both independent fighters, in the shared 360 × 200 arena.
function scenery(g,{i,t,rad}){
 const ac=images.sky&&i===15?pulse(t,136,686,3342,3920):0;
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
