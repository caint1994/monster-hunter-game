// Pearlora • Standard and Radiant battle animation
window.ScanbornRemakes.register('Pearlora', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[0,0,364,363],"pad":5,"width":107,"ink":107,"height":107,"offX":9,"offY":0,"hand":[-46.01,-54.57],"tip":[34.24000000000001,-78.11],"core":[-12.005399999999996,-64.4996],"crest":[-18.189999999999998,-81.32000000000001]},
  {"src":"std1","name":"Inhale","rect":[364,0,376,378],"pad":5,"width":112,"ink":112,"height":110,"offX":9,"offY":0,"hand":[-44.800000000000004,-64.89999999999999],"tip":[35.84,-81.4],"core":[-8.1312,-67.166],"crest":[-12.319999999999999,-84.7]},
  {"src":"std1","name":"Exhale","rect":[740,0,384,355],"pad":5,"width":114,"ink":114,"height":102,"offX":7,"offY":0,"hand":[-46.74,-45.9],"tip":[42.18,-58.14000000000001],"core":[-11.285999999999998,-63.872400000000006],"crest":[-17.099999999999998,-80.58]},
  {"src":"std1","name":"Dip","rect":[0,378,374,323],"pad":5,"width":108,"ink":105.72862619808306,"height":87,"offX":-4,"offY":0,"hand":[-42.29145047923323,-27.839999999999996],"tip":[42.29145047923323,-26.969999999999995],"core":[-8.373707194888178,-51.0864],"crest":[-12.687435143769967,-64.38]},
  {"src":"std1","name":"Gather","rect":[374,378,390,350],"pad":5,"width":115,"ink":115,"height":104,"offX":-1,"offY":0,"hand":[-46,-87.36],"tip":[42.55,-41.6],"core":[-6.830999999999994,-62.6912],"crest":[-10.349999999999996,-79.04]},
  {"src":"std1","name":"Wind-up","rect":[764,378,368,399],"pad":5,"width":128,"ink":100.98084832904883,"height":105,"offX":5,"offY":0,"hand":[-38.372722365038555,-44.1],"tip":[37.362913881748064,-91.35],"core":[-4.665315192802052,-63.294],"crest":[-7.068659383033419,-79.8]},
  {"src":"std1","name":"Sweep","rect":[0,777,420,321],"pad":5,"width":143,"ink":143,"height":107,"offX":-4,"offY":0,"hand":[-58.63,-57.78],"tip":[58.63,-80.25],"core":[-6.606599999999995,-61.99579999999999],"crest":[-10.010000000000002,-78.11]},
  {"src":"std1","name":"Follow-through","rect":[420,777,375,414],"pad":5,"width":145,"ink":101.02097772277227,"height":107,"offX":-5,"offY":0,"hand":[-36.367551980198016,-94.16],"tip":[37.37776175742574,-52.43],"core":[-3.333692264851482,-64.4996],"crest":[-5.051048886138613,-81.32000000000001]},
  {"src":"std1","name":"Reset","rect":[795,777,398,392],"pad":5,"width":108,"ink":108,"height":110,"offX":8,"offY":0,"hand":[-42.120000000000005,-67.1],"tip":[43.2,-44],"core":[-6.415199999999995,-68.882],"crest":[-9.719999999999997,-86.9]},
  {"src":"std2","name":"Stride","rect":[0,0,333,374],"pad":5,"width":122,"ink":98.29315934065934,"height":106,"offX":4,"offY":0,"hand":[-39.31726373626374,-65.72],"tip":[32.436742582417594,-79.5],"core":[-11.028492478021976,-65.55040000000001],"crest":[-16.70983708791209,-82.68]},
  {"src":"std2","name":"Flash","rect":[333,0,389,294],"pad":5,"width":162,"ink":138.06142605633804,"height":99,"offX":0,"offY":0,"hand":[-56.6051846830986,-55.440000000000005],"tip":[49.70211338028169,-71.28],"core":[-30.069778595070424,-50.4108],"crest":[-45.56027059859154,-63.36]},
  {"src":"std2","name":"Jab","rect":[722,0,403,371],"pad":5,"width":131,"ink":126.27710526315788,"height":111,"offX":0,"offY":0,"hand":[-55.561926315789464,-73.25999999999999],"tip":[46.72252894736842,-81.03],"core":[-8.334288947368414,-67.7766],"crest":[-12.627710526315784,-85.47]},
  {"src":"std2","name":"Lift","rect":[0,374,346,420],"pad":5,"width":93,"ink":93,"height":121,"offX":1,"offY":0,"hand":[-38.13,-56.87],"tip":[35.34,-55.66],"core":[-4.910400000000001,-83.3206],"crest":[-7.440000000000001,-105.27]},
  {"src":"std2","name":"Apex","rect":[346,374,358,357],"pad":5,"width":103,"ink":103,"height":109,"offX":-4,"offY":0,"hand":[-40.17,-93.74],"tip":[37.08,-91.56],"core":[-6.797999999999995,-63.15459999999999],"crest":[-10.299999999999997,-79.57]},
  {"src":"std2","name":"Dive","rect":[704,374,420,348],"pad":5,"width":135,"ink":135,"height":119,"offX":0,"offY":0,"hand":[-55.35,-14.28],"tip":[-43.2,-14.28],"core":[-16.928999999999995,-50.3846],"crest":[-25.65,-63.07]},
  {"src":"std2","name":"Slam","rect":[0,794,405,342],"pad":5,"width":135,"ink":119.35662650602409,"height":96,"offX":2,"offY":0,"hand":[-48.93621686746988,-12.48],"tip":[-29.83915662650602,-9.599999999999998],"core":[-14.179567228915657,-44.3904],"crest":[-21.484192771084334,-55.68000000000001]},
  {"src":"std2","name":"Rising cut","rect":[405,794,374,407],"pad":5,"width":100,"ink":100,"height":117,"offX":-4,"offY":0,"hand":[-42,-102.96],"tip":[40,-49.14000000000001],"core":[-3.959999999999991,-71.4402],"crest":[-6,-90.09]},
  {"src":"std2","name":"Breaker","rect":[779,794,446,353],"pad":5,"width":134,"ink":134,"height":108,"offX":-3,"offY":0,"hand":[-53.6,-75.6],"tip":[-42.88,-75.6],"core":[-1.7687999999999986,-64.25999999999999],"crest":[-2.6800000000000024,-81]},
  {"src":"std3","name":"Focus","rect":[0,0,280,374],"pad":5,"width":81,"ink":81,"height":107,"offX":-1,"offY":0,"hand":[-17.819999999999997,-63.129999999999995],"tip":[5.670000000000005,-58.85],"core":[-4.2768000000000015,-66.1688],"crest":[-6.480000000000001,-83.46000000000001]},
  {"src":"std3","name":"Pearl Wave","rect":[280,0,412,357],"pad":5,"width":124,"ink":124,"height":105,"offX":-8,"offY":0,"hand":[-50.84,-25.2],"tip":[37.2,-91.35],"core":[-13.094400000000004,-51.828],"crest":[-19.839999999999996,-65.1]},
  {"src":"std3","name":"Ripple","rect":[692,0,419,361],"pad":5,"width":119,"ink":119,"height":101,"offX":-5,"offY":0,"hand":[-48.790000000000006,-63.63],"tip":[-27.369999999999997,-63.63],"core":[4.712399999999996,-60.095],"crest":[7.140000000000006,-75.75]},
  {"src":"std3","name":"Barrier","rect":[0,374,335,404],"pad":5,"width":100,"ink":99.99111675126903,"height":116,"offX":0,"offY":0,"hand":[-36.99671319796954,-69.6],"tip":[22.997956852791877,-103.24],"core":[-1.3198827411167502,-67.21039999999999],"crest":[-1.9998223350253825,-84.67999999999999]},
  {"src":"std3","name":"Resonance","rect":[335,374,408,359],"pad":5,"width":122,"ink":122,"height":107,"offX":-3,"offY":0,"hand":[-50.02,-62.06000000000001],"tip":[41.48,-74.89999999999999],"core":[11.272800000000004,-66.1688],"crest":[17.080000000000002,-83.46000000000001]},
  {"src":"std3","name":"Cradle","rect":[743,374,282,383],"pad":5,"width":87,"ink":77.72782841823056,"height":102,"offX":0,"offY":0,"hand":[-15.545565683646112,-44.879999999999995],"tip":[15.545565683646117,-44.879999999999995],"core":[-4.104029340482574,-62.281200000000005],"crest":[-6.218226273458446,-78.54]},
  {"src":"std3","name":"Offering","rect":[0,778,389,367],"pad":5,"width":117,"ink":117,"height":111,"offX":1,"offY":0,"hand":[-46.800000000000004,-75.47999999999999],"tip":[45.63,-87.69],"core":[-4.63319999999999,-68.64240000000001],"crest":[-7.02,-86.58]},
  {"src":"std3","name":"Moonrise","rect":[389,778,305,418],"pad":5,"width":93,"ink":92.18026960784313,"height":122,"offX":0,"offY":0,"hand":[-31.34129166666666,-109.8],"tip":[34.10669975490196,-107.36],"core":[-0.6083897794117591,-67.832],"crest":[-0.9218026960784321,-85.39999999999999]},
  {"src":"std3","name":"Pulse","rect":[694,778,426,384],"pad":5,"width":124,"ink":124,"height":108,"offX":-7,"offY":0,"hand":[-48.36,-85.32000000000001],"tip":[-43.4,-49.67999999999999],"core":[-4.910399999999989,-61.73279999999999],"crest":[-7.4399999999999995,-77.75999999999999]},
  {"src":"std4","name":"Guard","rect":[0,0,303,385],"pad":5,"width":86,"ink":84.09881333333333,"height":103,"offX":3,"offY":0,"hand":[-21.865691466666664,-55.620000000000005],"tip":[0.840988133333334,-53.56],"core":[-3.8853651759999965,-62.8918],"crest":[-5.8869169333333335,-79.31]},
  {"src":"std4","name":"Brace","rect":[303,0,325,317],"pad":5,"width":102,"ink":98.64527687296415,"height":92,"offX":0,"offY":0,"hand":[-32.552941368078166,-44.16],"tip":[1.9729055374592848,-44.16],"core":[-5.859529446254066,-53.30479999999999],"crest":[-8.878074918566771,-67.16]},
  {"src":"std4","name":"Recoil","rect":[628,0,408,376],"pad":5,"width":121,"ink":121,"height":110,"offX":4,"offY":0,"hand":[-48.400000000000006,-70.4],"tip":[44.769999999999996,-63.80000000000001],"core":[-5.590199999999996,-68.882],"crest":[-8.47,-86.9]},
  {"src":"std4","name":"Recover","rect":[0,385,338,371],"pad":5,"width":100,"ink":95.89684210526315,"height":101,"offX":1,"offY":0,"hand":[-38.35873684210526,-19.189999999999994],"tip":[11.507621052631578,-16.160000000000004],"core":[-12.025463999999994,-60.8828],"crest":[-18.220399999999998,-76.76]},
  {"src":"std4","name":"Bow","rect":[338,385,389,361],"pad":5,"width":110,"ink":109.45109686609686,"height":97,"offX":0,"offY":0,"hand":[-37.21337293447293,-14.550000000000002],"tip":[37.21337293447293,-14.550000000000002],"core":[-14.447544786324787,-55.445199999999986],"crest":[-21.890219373219374,-69.84]},
  {"src":"std4","name":"Triumph","rect":[727,385,400,395],"pad":5,"width":121,"ink":121,"height":118,"offX":2,"offY":0,"hand":[-49.61000000000001,-93.22],"tip":[44.769999999999996,-97.94],"core":[-3.1943999999999972,-71.1304],"crest":[-4.839999999999997,-89.68]},
  {"src":"std4","name":"Weaken","rect":[0,780,360,346],"pad":5,"width":99,"ink":99,"height":96,"offX":0,"offY":0,"hand":[-38.61,-13.440000000000001],"tip":[0.9900000000000009,-10.559999999999999],"core":[-12.414599999999997,-54.87359999999999],"crest":[-18.81,-69.12]},
  {"src":"std4","name":"Sink","rect":[360,780,364,299],"pad":5,"width":115,"ink":103.68280276816608,"height":81,"offX":0,"offY":0,"hand":[-41.47312110726644,-5.669999999999996],"tip":[41.47312110726644,-5.669999999999996],"core":[-15.73904946020761,-44.4042],"crest":[-23.8470446366782,-55.88999999999999]},
  {"src":"std4","name":"Fallen","rect":[724,780,435,210],"pad":5,"width":138,"ink":124.355,"height":56,"offX":0,"offY":0,"hand":[-47.2549,-3.9199999999999973],"tip":[50.98555,-7.840000000000001],"core":[-21.339318,-20.216],"crest":[-32.332300000000004,-25.199999999999996]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[0,0,378,380],"pad":5,"width":128.4,"ink":128.4,"height":128.4,"offX":0,"offY":0,"hand":[-52.644000000000005,-73.18800000000002],"tip":[41.08800000000001,-109.14],"core":[-5.084639999999989,-78.40104000000001],"crest":[-7.704,-98.86800000000001]},
  {"src":"rad1","name":"Inhale","rect":[378,0,357,388],"pad":5,"width":134.4,"ink":126.62746031746032,"height":132,"offX":0,"offY":0,"hand":[-49.384709523809526,-73.92],"tip":[43.05333650793651,-109.55999999999999],"core":[-4.178706190476187,-81.62880000000001],"crest":[-6.331373015873014,-102.96000000000001]},
  {"src":"rad1","name":"Exhale","rect":[735,0,411,360],"pad":5,"width":136.79999999999998,"ink":136.79999999999998,"height":122.39999999999999,"offX":4,"offY":0,"hand":[-56.087999999999994,-66.096],"tip":[38.304,-82.00799999999998],"core":[-10.834559999999998,-73.78272],"crest":[-16.415999999999997,-93.024]},
  {"src":"rad1","name":"Dip","rect":[0,388,368,290],"pad":5,"width":129.6,"ink":129.6,"height":104.39999999999999,"offX":5,"offY":0,"hand":[-50.544,-14.616],"tip":[14.255999999999998,-15.660000000000002],"core":[-22.239359999999994,-61.303679999999986],"crest":[-33.696,-77.25599999999999]},
  {"src":"rad1","name":"Gather","rect":[368,388,372,346],"pad":5,"width":138,"ink":138,"height":124.8,"offX":0,"offY":0,"hand":[-53.82,-103.58399999999999],"tip":[55.2,-53.663999999999994],"core":[-2.732399999999998,-80.09664],"crest":[-4.139999999999996,-101.08800000000001]},
  {"src":"rad1","name":"Wind-up","rect":[740,388,409,341],"pad":5,"width":153.6,"ink":153.6,"height":126,"offX":4,"offY":0,"hand":[-58.367999999999995,-73.08000000000001],"tip":[38.4,-109.62],"core":[-7.096319999999994,-80.86679999999998],"crest":[-10.752,-102.06]},
  {"src":"rad1","name":"Sweep","rect":[0,734,378,396],"pad":5,"width":171.6,"ink":127.92099481865286,"height":128.4,"offX":-6,"offY":0,"hand":[-40.93471834196892,-32.1],"tip":[47.33076808290156,-119.41199999999999],"core":[7.5985070922279805,-80.40408000000002],"crest":[11.512889533678754,-101.436]},
  {"src":"rad1","name":"Follow-through","rect":[378,734,401,299],"pad":5,"width":174,"ink":174,"height":128.4,"offX":-8,"offY":0,"hand":[-71.34,-96.30000000000001],"tip":[73.08000000000001,-19.260000000000005],"core":[11.48400000000001,-74.39496],"crest":[17.399999999999995,-93.732]},
  {"src":"rad1","name":"Reset","rect":[779,734,376,409],"pad":5,"width":129.6,"ink":126.53142857142858,"height":132,"offX":0,"offY":0,"hand":[-49.347257142857146,-97.67999999999999],"tip":[51.87788571428572,-63.36],"core":[-6.680859428571431,-84.71759999999999],"crest":[-10.122514285714288,-106.92]},
  {"src":"rad2","name":"Stride","rect":[0,0,415,358],"pad":5,"width":146.4,"ink":146.4,"height":127.19999999999999,"offX":5,"offY":0,"hand":[-58.56,-61.05599999999999],"tip":[16.104,-110.66399999999999],"core":[-21.25727999999999,-69.73104],"crest":[-32.208,-87.76799999999999]},
  {"src":"rad2","name":"Flash","rect":[415,0,411,244],"pad":5,"width":194.4,"ink":194.4,"height":118.8,"offX":0,"offY":0,"hand":[21.383999999999997,-102.16799999999999],"tip":[29.160000000000004,-70.092],"core":[-50.03856,-53.07984],"crest":[-75.816,-66.528]},
  {"src":"rad2","name":"Jab","rect":[826,0,400,323],"pad":5,"width":157.2,"ink":157.2,"height":133.2,"offX":0,"offY":0,"hand":[-69.16799999999999,-93.23999999999998],"tip":[64.452,-87.91199999999998],"core":[-2.075039999999998,-75.09816],"crest":[-3.1440000000000023,-94.57199999999999]},
  {"src":"rad2","name":"Lift","rect":[0,358,325,435],"pad":5,"width":111.6,"ink":111.6,"height":145.2,"offX":3,"offY":0,"hand":[-41.291999999999994,-84.21600000000001],"tip":[42.408,-84.21600000000001],"core":[-0.7365599999999932,-97.7196],"crest":[-1.116000000000001,-123.41999999999999]},
  {"src":"rad2","name":"Apex","rect":[325,358,354,404],"pad":5,"width":123.6,"ink":119.34006091370556,"height":130.79999999999998,"offX":0,"offY":0,"hand":[-46.54262375634517,-112.48799999999999],"tip":[46.54262375634517,-111.17999999999998],"core":[-2.3629332060913684,-71.70455999999999],"crest":[-3.5802018274111633,-90.25199999999998]},
  {"src":"rad2","name":"Dive","rect":[679,358,407,402],"pad":5,"width":162,"ink":151.12939285714282,"height":142.79999999999998,"offX":0,"offY":0,"hand":[-57.42916928571427,-27.13199999999999],"tip":[-30.225878571428566,-18.564],"core":[-14.961809892857136,-47.095439999999975],"crest":[-22.669408928571418,-58.547999999999995]},
  {"src":"rad2","name":"Slam","rect":[0,793,401,280],"pad":5,"width":162,"ink":162,"height":115.19999999999999,"offX":0,"offY":0,"hand":[-63.18,-17.28],"tip":[-40.5,-17.28],"core":[-25.660800000000005,-60.45696],"crest":[-38.879999999999995,-76.03199999999998]},
  {"src":"rad2","name":"Rising cut","rect":[401,793,347,432],"pad":5,"width":120,"ink":117.1657962085308,"height":140.4,"offX":0,"offY":0,"hand":[-48.03797644549763,-122.14800000000001],"tip":[41.00802867298577,-68.796],"core":[-0.7732942549762961,-84.63312],"crest":[-1.171657962085309,-106.70400000000001]},
  {"src":"rad2","name":"Breaker","rect":[748,793,400,330],"pad":5,"width":160.79999999999998,"ink":160.79999999999998,"height":129.6,"offX":0,"offY":0,"hand":[-64.32,-85.53599999999999],"tip":[-45.024,-82.944],"core":[-5.306399999999996,-79.13376],"crest":[-8.039999999999997,-99.792]},
  {"src":"rad3","name":"Focus","rect":[0,0,270,358],"pad":5,"width":97.2,"ink":97.2,"height":128.4,"offX":5,"offY":0,"hand":[-33.047999999999995,-69.33600000000001],"tip":[-6.804000000000001,-69.33600000000001],"core":[-12.188879999999996,-79.40256000000001],"crest":[-18.468,-100.152]},
  {"src":"rad3","name":"Pearl Wave","rect":[270,0,417,380],"pad":5,"width":148.79999999999998,"ink":144.837,"height":126,"offX":-6,"offY":0,"hand":[-57.934799999999996,-32.76],"tip":[28.96740000000001,-109.62],"core":[-13.38293879999999,-62.1936],"crest":[-20.27718,-78.12]},
  {"src":"rad3","name":"Ripple","rect":[687,0,431,365],"pad":5,"width":142.79999999999998,"ink":142.79999999999998,"height":121.19999999999999,"offX":0,"offY":0,"hand":[-61.40399999999999,-77.568],"tip":[-38.556,-79.99199999999998],"core":[0,-75.89544000000001],"crest":[0,-95.74799999999999]},
  {"src":"rad3","name":"Barrier","rect":[0,380,334,379],"pad":5,"width":120,"ink":120,"height":139.2,"offX":0,"offY":0,"hand":[-46.800000000000004,-79.34400000000001],"tip":[7.200000000000006,-126.672],"core":[-5.543999999999995,-78.48096],"crest":[-8.4,-98.832]},
  {"src":"rad3","name":"Resonance","rect":[334,380,423,350],"pad":5,"width":146.4,"ink":146.4,"height":128.4,"offX":0,"offY":0,"hand":[-60.02400000000001,-73.18800000000002],"tip":[-24.887999999999998,-100.152],"core":[-1.9324799999999986,-76.398],"crest":[-2.9280000000000026,-96.30000000000001]},
  {"src":"rad3","name":"Cradle","rect":[757,380,321,359],"pad":5,"width":104.39999999999999,"ink":104.39999999999999,"height":122.39999999999999,"offX":6,"offY":0,"hand":[-39.672,-52.63199999999999],"tip":[-5.219999999999998,-53.85599999999999],"core":[-8.957519999999999,-79.51104],"crest":[-13.572,-100.368]},
  {"src":"rad3","name":"Offering","rect":[0,759,382,371],"pad":5,"width":140.4,"ink":140.4,"height":133.2,"offX":0,"offY":0,"hand":[-54.75600000000001,-110.55599999999998],"tip":[58.96800000000001,-107.892],"core":[-2.779919999999998,-90.68255999999998],"crest":[-4.211999999999996,-114.55199999999999]},
  {"src":"rad3","name":"Moonrise","rect":[382,759,327,434],"pad":5,"width":111.6,"ink":111.6,"height":146.4,"offX":5,"offY":0,"hand":[-40.175999999999995,-131.76000000000002],"tip":[25.667999999999996,-131.76000000000002],"core":[-8.10216,-83.68224],"crest":[-12.275999999999998,-105.408]},
  {"src":"rad3","name":"Pulse","rect":[709,759,435,383],"pad":5,"width":148.79999999999998,"ink":148.79999999999998,"height":129.6,"offX":-3,"offY":0,"hand":[-61.007999999999996,-114.048],"tip":[-61.007999999999996,-64.8],"core":[-9.820799999999991,-81.15552000000001],"crest":[-14.879999999999995,-102.384]},
  {"src":"rad4","name":"Guard","rect":[0,0,319,357],"pad":5,"width":103.2,"ink":103.2,"height":123.6,"offX":5,"offY":0,"hand":[-37.152,-70.452],"tip":[-13.416,-65.508],"core":[-5.448960000000001,-75.47016],"crest":[-8.256000000000002,-95.172]},
  {"src":"rad4","name":"Brace","rect":[319,0,324,275],"pad":5,"width":122.39999999999999,"ink":122.39999999999999,"height":110.39999999999999,"offX":3,"offY":0,"hand":[-42.839999999999996,-61.824],"tip":[-3.671999999999996,-55.199999999999996],"core":[-7.2705599999999935,-63.10463999999998],"crest":[-11.015999999999995,-79.48799999999999]},
  {"src":"rad4","name":"Recoil","rect":[643,0,407,379],"pad":5,"width":145.2,"ink":145.2,"height":132,"offX":1,"offY":0,"hand":[-56.628,-72.60000000000001],"tip":[56.628,-108.24000000000001],"core":[-2.8749599999999975,-82.65840000000001],"crest":[-4.355999999999995,-104.28]},
  {"src":"rad4","name":"Recover","rect":[0,379,358,336],"pad":5,"width":120,"ink":120,"height":121.19999999999999,"offX":0,"offY":0,"hand":[-50.4,-29.087999999999997],"tip":[-9.600000000000001,-19.392000000000003],"core":[-14.255999999999995,-73.05936],"crest":[-21.599999999999998,-92.112]},
  {"src":"rad4","name":"Bow","rect":[358,379,376,323],"pad":5,"width":132,"ink":132,"height":116.39999999999999,"offX":3,"offY":0,"hand":[-48.839999999999996,-40.739999999999995],"tip":[35.64,-46.56],"core":[-16.552799999999994,-69.258],"crest":[-25.080000000000002,-87.3]},
  {"src":"rad4","name":"Triumph","rect":[734,379,368,380],"pad":5,"width":145.2,"ink":143.1729081081081,"height":141.6,"offX":0,"offY":0,"hand":[-55.837434162162154,-121.776],"tip":[55.837434162162154,-124.60799999999999],"core":[-3.7797647740540508,-85.35647999999999],"crest":[-5.72691632432432,-107.616]},
  {"src":"rad4","name":"Weaken","rect":[0,759,335,330],"pad":5,"width":118.8,"ink":118.8,"height":115.19999999999999,"offX":1,"offY":0,"hand":[-47.52,-29.951999999999998],"tip":[-21.384,-16.128],"core":[-21.170159999999996,-69.44256],"crest":[-32.076,-87.55199999999999]},
  {"src":"rad4","name":"Sink","rect":[335,759,377,259],"pad":5,"width":138,"ink":138,"height":97.2,"offX":-1,"offY":0,"hand":[-49.68,-12.636000000000001],"tip":[-9.66,-7.775999999999996],"core":[-20.9484,-54.801359999999995],"crest":[-31.74,-69.012]},
  {"src":"rad4","name":"Fallen","rect":[712,759,413,167],"pad":5,"width":165.6,"ink":165.6,"height":67.2,"offX":0,"offY":0,"hand":[-62.928,-6.719999999999999],"tip":[1.6560000000000015,-7.3919999999999995],"core":[-28.416959999999996,-25.83168],"crest":[-43.056,-32.256]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=248,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Pearl Sweep","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack","Bubble Tail"]},
  {"i":2,"name":"Pearl Wave","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack","Foam Bolt"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pearl Barrier","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Pearl Renewal","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Pearl Resonance","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Moonpool Pulse","ms":4280,"pre":320,"impact":2370,"aliases":[]},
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
const beats={1:[660],2:[660],3:[660],4:[660],5:[660],6:[660],7:[660,900],8:[660],9:[660],10:[660],11:[660],12:[660,765],13:[660,820,960],14:[660],15:[2370],16:[660],17:[400],18:[660],19:[640,1261],20:[320],21:[660,770],22:[320]};
take(0,[0,390,1,935,0,1380,2,1555,0,2007,1,2610,0,3041,2,3220,0,3650,1,4112,0]);
// dx, lift, reach. A reach of 1 pins the striking edge to the target.
take(1,[0,153,3,269,4,393,5,575,6,793,7,975,8,1193,4,1352,3,1493,0],[125,0,0],[350,7,0],[460,5,0],[640,-45,0,1],[720,-48,0,1],[810,-63,0],[1031,-41,0],[1201,-26,0],[1479,0,0]);
take(2,[0,134,18,292,19,849,3,987,8,1200,0],[100,0,0],[262,4,0],[368,-8,0],[757,-8,0],[1170,0,0]);
take(3,[0,192,3,318,9,515,11,759,8,955,4,1123,0],[174,0,0],[300,7,0],[451,-29,6],[611,-45,0,1],[721,-47,0,1],[811,-61,0],[1050,0,0]);
take(4,[0,112,3,215,12,338,13,477,14,621,15,894,3,1058,9,1284,8,1437,0],[155,0,0],[361,-31,25],[452,-55,22],[583,-69,10],[635,-80,0,1],[888,-80,0,1],[934,-65,0],[1178,-34,9],[1307,-11,0],[1441,0,0]);
take(5,[0,138,18,249,4,352,9,449,10,572,17,833,6,998,8,1223,3,1430,0],[137,0,0],[289,6,0],[420,-12,4],[522,-46,0],[638,-62,0,1],[830,-62,0,1],[976,-57,0],[1196,-32,0],[1434,0,0]);
take(6,[0,204,18,318,3,440,4,572,9,755,4,960,8,1156,0],[194,0,0],[322,8,0],[537,-27,0],[642,-47,4,.8],[694,-49,3,.8],[791,-53,0],[974,-17,0],[1165,0,0]);
take(7,[0,137,4,286,20,727,18,840,20,1076,8,1386,0],[123,0,0],[234,3,0],[385,-4,0],[688,-4,0],[780,3,0],[879,-5,0],[1106,-4,0],[1372,0,0]);
take(8,[0,117,3,233,5,386,6,536,16,812,7,1035,8,1270,4,1492,0],[143,0,0],[270,7,0],[465,-38,0],[614,-63,3,.93],[694,-66,5,.93],[890,-56,0],[1094,-41,0],[1310,-17,0],[1519,0,0]);
take(9,[0,193,4,323,3,422,9,523,10,760,11,913,8,1106,3,1332,0],[190,0,0],[372,11,0],[502,-11,5],[635,-70,0,1],[759,-70,0,1],[831,-61,0],[1015,-28,0],[1270,0,0]);
take(10,[0,117,27,262,5,398,3,506,6,604,7,780,17,970,4,1195,8,1418,0],[129,0,0],[325,4,0],[466,-18,0],[556,-51,0],[647,-71,0,.92],[760,-71,0,.92],[888,-58,0],[1170,-16,0],[1425,0,0]);
take(11,[0,106,27,286,21,788,27,1045,4,1260,8,1428,0],[95,0,0],[283,-4,0],[760,-4,0],[879,2,0],[1330,0,0]);
take(12,[0,155,31,295,18,416,23,612,24,961,25,1296,24,1494,31,1690,18,1862,0]);
take(13,[0,120,18,309,22,1036,20,1211,4,1403,8,1522,0],[127,0,0],[269,5,0],[424,-6,0],[994,-6,0],[1314,1,0],[1473,0,0]);
take(14,[0,94,3,188,12,298,13,472,14,686,15,1048,3,1231,12,1409,8,1665,0],[105,0,0],[270,-27,38],[367,-43,49],[464,-57,42],[631,-72,0,1],[770,-74,0,1],[1013,-74,0,1],[1130,-60,0],[1325,-32,15],[1477,-9,0],[1630,0,0]);
take(15,[0,205,31,409,18,681,23,952,24,1276,25,1848,24,1972,5,2086,26,2656,19,2906,3,3126,23,3418,24,3657,31,3883,8,4069,0],[197,0,0],[418,3,0],[909,3,0],[1386,0,0],[1904,0,0],[2026,9,0],[2167,-12,0],[2661,-12,0],[3025,-3,0],[3523,0,0]);
take(16,[0,210,4,394,27,599,28,801,27,1442,4,1658,8,1866,0]);
take(17,[0,385,29,671,30,892,3,1094,8,1270,0],[383,0,0],[490,23,6],[647,18,0],[950,7,0],[1150,0,0]);
take(18,[0,110,30,281,31,508,18,894,23,1109,18,1458,8,1682,0]);
take(19,[0,229,18,439,31,770,3,920,12,1104,24,1250,32,1740,24,1992,31,2226,24,2443,32],[857,0,0],[977,0,4],[1288,0,15],[1350,0,15],[1691,0,0]);
take(20,[0,309,29,554,30,738,33,1104,34,1603,35],[307,0,0],[433,13,6],[541,12,0],[1094,9,0],[1577,7,0]);
take(21,[0,127,18,320,23,566,24,974,23,1161,18,1404,0]);
take(22,[27,302,28,584,27,1066,4,1214,8,1426,0],[300,0,0],[380,10,0],[596,5,0],[895,0,0]);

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
 // Planted shoes share a floor. The tail breathes above it, then settles.
 const drift=rad? (4.5+2.2*sin(t*TAU/2300))*(i===20?1-R(t,285,1090):1):0;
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
  ct.fillStyle=q.rad?'#58ffe5ac':'#ffadf5ad';ct.fillRect(0,0,w,h);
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
 if(i===0)return idleDraw(g,s,dw,dh);
 g.drawImage(images[p.src],a,b,w,h,x-p.ink/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}

// Rotate rigid fan sprites about the wrist pivots. The torso and feet never scale in place.
const joints=[[
 [[15.4,56.7,'M-2 23H21L25.3 31L25 44L17.6 51L16 55L17 61V69H-2Z']],
 [[16.7,47.6,'M-2 15H25L27.6 41L20 44L18 48L16 54L16 63H-2Z']],
 [[19.2,60,'M-2 32H25V48L19 57L20.6 61V65L20.9 70V79H-2Z']]
],[
 [[27,51,'M-2 23H31.7V43L26.5 48L28.4 52L27 55L22.5 60L19.5 68H-2Z'],[63,89,'M55 82L55 70L63 68L67 63L73 61L74 54L104 54V103H54L54 94L59 90Z']],
 [[30,46,'M-2 20H32.2V40L30 44L31 49L25 61H-2Z'],[60,89,'M55 82L55 70L63 68L67 63L73 61L74 54L104 54V103H54L54 94L59 90Z']],
 [[26,45,'M-2 27H26.3V41L26.1 45L26 50L21.2 54L18 62L17.5 64L15 68H-2Z'],[61,89,'M55 82L55 70L63 68L67 63L73 61L74 54L104 54V103H54L54 94L59 90Z']]
]];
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
   const th=n?.09*sin(2*pace+.22)-.025*cos(5*pace):.091*sin(3*pace-.13)+.027*sin(2*pace);
   g.save();g.translate(ax,ay);g.rotate(th);g.translate(-ax,-ay);draw(im);g.restore()
 }
 draw(base);g.restore()
}

const palettes=[['#ffffff','#edffff','#89f3ff','#12beff','#046eab','#0c234c'],['#ffffff','#fff8ef','#f6baff','#ca70ff','#6644db','#321c64']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#69ffdf':'#ffd7f1',alloy=rad?'#fff2da':'#cbdffa',gold='#ffdf94';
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
const opal=rad?'#9affe8':'#ffd5ec',peach=rad?'#ffa7fa':'#ffadc8';
function pearl(X,Y,r,a,base=opal){
 if(r<.08||a<.012)return;
 local(X,Y,a,()=>{
  const grad=g.createRadialGradient(-.39,-.47,.05,.07,.03,1.15);
  grad.addColorStop(0,white);grad.addColorStop(.31,'#fff7eb');grad.addColorStop(.53,base);grad.addColorStop(.79,rad?'#a880e7':'#a8a8e8');grad.addColorStop(.93,'#ffa0dc');grad.addColorStop(1,white);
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
// Radiant's trailing strand floats on a slow independent orbit.
if(rad&&![20,15].includes(i)){
 const a=([0,19].includes(i)?1:.89)*(1-.74*C(s.f));
 for(let j=0;j<13;j++){
  const u=(j+.08+.058*sin(t*.0023))/13,theta=(1.13+u*.83)*PI;
  let px=x+z*(-9+36*cos(theta)),py=y-z*(27+20*cos(theta)+7*sin(theta)+1.5*sin(t*.0039+j*.72));
  if(under!==(j<3))continue;
  pearl(px,py,(j%4===0?2.4:j%2===0?1.57:.85)*z,a,peach)
 }
}
if(i===0){
 if(!under){
  star(rx-3,ry-4,5*z,pulse(t,510,682,722,966),white,t*.001);
  star(fx,fy,5*z,pulse(t,1945,2137,2190,2431),white,t*.001);
  star(rx+3,ry-3,5*z,pulse(t,3536,3711,3772,3991),white,t*.001)
 }
 return
}

 if(i===2||i===7||i===11||i===13){
  // The fan stays the launch point even after the animation switches to its recovery cel.
  const {fx:ox,fy:oy}=poseAtTime(i,355,rad),px=96,py=103;
  const nacre=rad?'#81fff3':'#ffbfe9',satin=rad?'#fcd6ff':'#dcffff',foam=rad?'#96f4ff':'#70f6ff';
  const prlBead=(X,Y,r,shine=0)=>{
   if(r<.18)return;
   const lustre=g.createRadialGradient(X-r*.32,Y-r*.38,r*.04,X,Y,r);
   lustre.addColorStop(0,white);lustre.addColorStop(.32,satin);
   lustre.addColorStop(.69,nacre);lustre.addColorStop(.88,fire);lustre.addColorStop(1,light);
   ball(X,Y,r,lustre);ring(X,Y,r,r,hot,Math.min(r*.22,.9));
   if(r>2){
    ring(X,Y,.73*r,.73*r,col(white,.77),r*.14,.26,1.63);
    ellipse(X-r*.33,Y-r*.43,r*.26,r*.19,white)
   }
   if(shine>0)star(X-.52*r,Y-.65*r,r*1.52,shine,white,.22)
  };
  const prlCrush=(at,power,drops)=>{
   hit(px,py,at,power);
   if(t<at||t>at+490)return;
   const u=C((t-at)/450);
   if(under){blastRing(px,151,at+38,.82*power);return}
   local(px,py,1-R(t,at+20,at+102),()=>{
    glow(0,0,26,nacre,.76);ball(0,0,8,hot);star(0,0,27,1,white,.23+u)
   },power);
   // Airborne water beads, with their long axes turned along the flight paths.
   for(let n=0;n<drops;n++){
    const v=(t-at-prng(n+at)*43)/(295+prng(n+7)*141);
    if(v<0||v>=1)continue;
    const h=(n%2?-1:1)*(19+prng(n+239)*47),k=30+prng(n+5)*137;
    const dx=h*v,dy=v*((k+34)*v-k);
    local(px+dx*power,py+dy*power,1-R(v,.64,1),()=>{
     const b=1.05+prng(n+32)*1.13;
     ellipse(0,0,b*2,b,n%3?foam:nacre);ellipse(.3*b,-.23*b,b*.97,b*.51,white)
    },power*(1-v*.42),Math.atan2(2*v*(k+34)-k,h))
   }
  };
  charge(fx,fy,pulse(t,137,308,350,419),.68);
  if(i===2){
   // A curling breaker. The lip rolls over the target and breaks forward into spray.
   const f=C((t-350)/310),rise=R(t,338,576),fall=R(t,616,935),push=1-(1-C((t-660)/331))**2;
   const h=.32+.68*rise-.89*fall,w=.14+.86*rise+.21*push;
   const X=mix(ox,px+4,f)-31*push,Y=mix(oy+17,151,R(t,329,510));
   const swell=pulse(t,312,418,747,974);
   if(under){
    local(X,Y,swell,()=>{
     g.scale(w,h);glow(19,-49,66,fire,.55);glow(5,-84,37,foam,.56);
     path('M-22 -79C-19 -106 20 -118 43 -76C60 -47 55 -16 106 -3Q30 11 -43 -3C-1 -11 36 -48 16 -75Q-3 -91 -22 -79Z',col(edge,.84),fire,1.6)
    });
    blastRing(ox,150,341,.7)
   }else{
    local(X,Y,swell,()=>{
     g.lineCap='round';g.lineJoin='round';g.scale(w,h);
     const wall=g.createLinearGradient(20,-99,30,0);
     wall.addColorStop(0,col(foam,.98));wall.addColorStop(.34,col(fire,.97));
     wall.addColorStop(.73,col(edge,.9));wall.addColorStop(1,col(fire,.52));
     path('M-4 -60C-32 -89 -2 -122 28 -95C55 -75 49 -17 99 -5Q56 8 -39 -3C2 -10 40 -53 16 -74Q3 -83 -4 -60Z',wall,light,1.35);
     path('M5 -87C38 -86 50 -25 -34 -4C16 -15 25 -45 20 -66Q18 -77 5 -87ZM22 -91C63 -58 20 -8 9 -4Q45 -14 47 -51Q44 -74 22 -91Z',col(foam,.6));
     path('M-10 -81C-6 -109 41 -89 29 -41C34 -92 -4 -98 -10 -81ZM47 -62Q39 -22 79 -9Q51 -21 47 -62ZM13 -58Q15 -19 -40 -2Q17 -12 13 -58Z',col(hot,.8));
     path('M7 -73C-9 -64 6 -40 15 -58Q11 -46 3 -49Q-5 -52 -4 -63Q-10 -52 -4 -46C-19 -53 -19 -69 -10 -80Q-20 -70 -21 -59Q-26 -74 -18 -85C-29 -82 -29 -73 -32 -72Q-33 -86 -20 -92Q-31 -91 -36 -83Q-33 -97 -14 -99C-7 -109 -1 -106 4 -107C21 -113 39 -91 44 -73Q39 -77 33 -78Q31 -85 23 -86Q21 -79 12 -82Q4 -86 7 -73Z',col(light,.92),hot,1);
     path('M-31 -87Q-25 -96 -12 -96Q-14 -101 -5 -100Q2 -112 14 -103Q21 -107 28 -94Q25 -98 20 -94Q15 -101 7 -97Q3 -102 -3 -94Q-6 -88 -13 -89Q-21 -83 -22 -77Q-25 -87 -16 -92Q-25 -93 -31 -87ZM-4 -89Q-4 -96 9 -93C12 -96 22 -92 23 -87Q15 -90 13 -86Q5 -92 2 -85Q-7 -78 -9 -66Q-14 -79 -4 -89Z',white);
     // Broken threads of whitewater run up the face towards the crest.
     for(let j=0;j<19;j++){
      const a=mod(t/447+prng(j+84),1),b=(j%4)*3.1;
      const m=8+32*sin(a*PI*.91)-8*a+b,q=-6-81*a;
      local(m,q,sin(PI*a),()=>ellipse(0,0,.41+.36*prng(j),1.3+prng(j+44)*4.9,j%2?hot:foam),1,.88*cos(a*PI))
     }
     path('M-46 -2Q-38 -12 -24 -9Q-19 -17 -8 -13Q-4 -18 4 -14Q12 -19 17 -22Q14 -14 7 -12Q25 -18 31 -12Q43 -18 52 -10Q64 -13 66 -7Q75 -10 78 -5Q91 -8 102 -3Q77 1 32 -1Q5 6 -46 -2Z',col(foam,.76));
     path('M-47 -2Q-39 -8 -28 -7Q-22 -15 -14 -10Q-6 -14 3 -11L14 -13Q8 -5 -9 -8Q-16 -4 -25 -6Q-29 0 -47 -2ZM20 -7Q33 -15 38 -10Q45 -15 58 -7Q48 -11 40 -7Q29 -8 20 -7ZM-11 -1Q64 0 68 -4Q54 4 -11 -1Z',hot);
     for(let n=0;n<7;n++){
      const v=mod(t/549+n/7,1),a=1.12+v*3.19;
      prlBead(9+17*cos(a),-71-23*sin(a),(.8+3.3*sin(PI*v)),.7*sin(PI*v))
     }
    });
    for(let j=0;j<22;j++){
     const a=mod(t/359+prng(j+4),1),d=prng(j+7);
     local(X+w*(15-66*a+23*(d-.5)),Y-h*(90+sin(a*PI)*(14+27*d)-33*a),swell*sin(PI*a),()=>{
      const b=.9+1.5*prng(j+44);ellipse(0,0,1.45*b,b,foam);ball(.42,-.43,.64*b,white)
     },1,-.94+2.5*a)
    }
    local(X,Y+1,swell,()=>{
     ring(25,0,76*w,7,foam,1.1);ring(25,0,65*w,4,white,.9,.2,2.8)
    })
   }
   prlCrush(660,1.1,21);
   return
  }
  if(i===7){
   // Two wave packets. Each pressure front travels through the back and front of the scene.
   for(let n=0;n<2;n++){
    const at=660+240*n,launch=at-310;
    if(n)charge(ox,oy,pulse(t,488,568,590,659),.57);
    const f=C((t-launch)/310),dx=mix(ox,px,f),dy=mix(oy,py,f);
    if(under)local(dx,dy,pulse(t,launch,launch+66,at,at+108),()=>{
     glow(0,0,36,fire,.67);ray(0,0,ox-dx,oy-dy,5,fire,.35)
    });
    for(let j=2;j>=0;j--){
     const v=(t-launch-61*j)/310;
     if(v<0||v>=1.33)continue;
     const a=pulse(v,0,.11,.85,1.31)*(1-.17*j),r=(10+30*v)*(1-.11*j);
     const X=mix(ox,px,v),Y=mix(oy,py,v),phi=t*.013+j*1.75+n*1.72;
     local(X,Y,a,()=>{
      const start=under?-PI/2:PI/2,w=.34*r,ink=(j+n)%2?nacre:foam;
      if(under)ellipse(0,0,w,r,col(fire,.16));
      ring(0,0,w,r,col(fire,.38),6,start,start+PI);
      ring(0,0,w,r,ink,2.45,start,start+PI);ring(0,0,w,r,white,.91,start,start+PI);
      ring(-3.2,0,w,r*.92,col(light,.71),.95,start+.21,start+PI-.16);
      for(let k=0;k<2;k++){
       const q=phi+k*PI;if((cos(q)>0)!==under)continue;
       const bx=w*cos(q),by=r*sin(q);
       prlBead(bx,by,1.8+.68*(2-j),.68);
       ring(0,0,w,r,hot,1.42,q-.61,q)
      }
     },1,Math.atan2(oy-py,ox-px))
    }
    if(!under){
     local(dx,dy,pulse(t,launch,launch+68,at,at+85),()=>{
      glow(0,0,17,light,.83);star(0,0,12,.87,white,.22);prlBead(0,0,4.3)
     });
     ripple(px,py,at,n?1.1:.89,.53,n?nacre:foam,312)
    }
    prlCrush(at,n?.94:.76,n?12:8)
   }
   return
  }
  if(i===11){
   // Nine translucent flutes open from one hinge. Only the lower lip passes in front.
   const open=R(t,125,398),bloom=pulse(t,125,360,1020,1382);
   const beat=pulse(t,269,365,386,533)+pulse(t,626,689,710,875);
   const spread=(rad?1.07:1)*(.67+.33*open+.024*beat),height=(rad?1.042:.947)*(.24+.76*open);
   local(x,150,bloom,()=>{
    g.scale(spread,height);
    if(under){
     glow(0,-61,94,fire,.53+.21*beat);
     const node=j=>[82*sin(j*.31),-49-66*cos(j*.31)];
     for(let j=-4;j<=4;j++){
      const [a,b]=node(j-.5),[c,d]=node(j+.5),h=j*.31;
      const rim='M'+a+' '+b+' Q'+(102*sin(h))+' '+(-49-87*cos(h))+' '+c+' '+d;
      const fill=g.createLinearGradient((a+c)*.5,(b+d)*.5,0,0);
      fill.addColorStop(0,col(j%2?nacre:foam,.52+.24*beat));fill.addColorStop(.41,col(fire,.35));fill.addColorStop(1,col(edge,.28));
      path(rim+' Q'+(c*.94)+' -29 0 3 Q'+(a*.94)+' -29 '+a+' '+b+'Z',fill,col(light,.61),1.15);
      path(rim,null,fire,4.1);path(rim,null,j%2?nacre:foam,2.45);path(rim,null,white,.85);
      path('M0 3 Q'+(a*.68)+' -37 '+(a*.96)+' '+(b+2),null,col(hot,.68),.71);
      prlBead(a,b,2.6+.4*beat,.54+.44*cos(j+t*.018));
      if(j===4)prlBead(c,d,2.6,.7)
     }
     for(let n=0;n<9;n++){
      const ang=(n-4)*.31;
      star(91*sin(ang),-49-75*cos(ang),5+3*beat,.53+.41*sin(ang*5+t*.013),white,.21)
     }
    }else{
     for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      path('M80 -60Q83 -14 0 -1Q27 7 45 -1Q79 -13 80 -60Z',col(fire,.47));
      path('M80 -60Q84 -10 0 1Q75 -16 80 -60Z',col(foam,.79));
      path('M81 -60Q82 -11 0 4',null,col(hot,.82),1.25);
      for(let j=1;j<5;j++){
       const v=j/5;
       prlBead(80*v*(2-v),4-64*v*v,2.87-.7*v,.43+.35*cos(v*5+t*.015))
      }
      g.restore()
     }
     glow(0,3,16,nacre,.72);prlBead(0,3,6.5+beat,1)
    }
   });
   if(!under){
    const v=C((t-350)/310),dx=mix(ox,px,v),dy=mix(oy,py,v);
    local(dx,dy,pulse(t,285,352,660,712),()=>{
     g.save();g.rotate(Math.atan2(oy-py,ox-px));g.scale(.15+.85*v,1);
     const tail=g.createLinearGradient(0,0,56,0);
     tail.addColorStop(0,hot);tail.addColorStop(.31,col(light,.87));tail.addColorStop(1,col(fire,0));
     path('M-6 0Q8 -12 57 0Q8 12 -6 0Z',tail);
     for(let j of [-1,1]){
      g.save();g.scale(1,j);
      path('M-3 -4Q11 -17 26 -4Q37 6 52 3Q39 9 24 -1Q10 -9 -3 -4Z',j===1?nacre:foam);
      g.restore()
     }
     g.restore();glow(0,0,24,nacre,.8);prlBead(0,0,9+sin(PI*v),1);
     ring(0,0,12,12,hot,1.35,t*.017,t*.017+3.85)
    });
    ripple(px,py,660,.93,.99,nacre,298);
    for(let j=0;j<7;j++){
     const u=C((t-660)/343),a=TAU*j/7+.16+u*.45,r=11+34*(2*u-u*u);
     local(px+r*cos(a),py+r*sin(a),pulse(u,0,.09,.35,1),()=>{
      ring(0,0,3+j%3,3+j%3,foam,1.5,a-.91,a+.91);star(3,1,4,.89)
     })
    }
   }
   prlCrush(660,.94,13);
   return
  }
  if(i===13){
   // Three rising and falling phrases, each with a lead pearl and a string of smaller ones.
   for(let n=0;n<3;n++){
    const at=[660,820,960][n],off=at-310,f=(t-off)/310;
    if(n)charge(ox,oy,pulse(t,off-93,off-16,off,off+74),.48+n*.09);
    if(f>0&&f<1.69){
     const amp=[-34,26,-17][n],curve=v=>[mix(ox,px,v),mix(oy,py,v)+sin(PI*v)*(amp+12*sin(TAU*v))];
     const a=Math.max(0,f-.67),b=Math.min(1,f);
     local(0,0,1-R(f,1,1.64),()=>{
      g.lineCap='round';g.lineJoin='round';
      for(let j=-1;j<=1;j++){
       g.beginPath();
       for(let k=0;k<=26;k++){
        const v=mix(a,b,k/26),[X,Y]=curve(v);
        g.lineTo(X,Y+j*7*sin(PI*v)*sin(v*9-t*.016))
       }
       const tone=n===1?foam:nacre;
       g.strokeStyle=under?col(fire,j?.18:.56):col(j?tone:hot,j?.74:1);
       g.lineWidth=under?(j?5:9):(j?.95:2.1);g.stroke()
      }
      for(let j=6;j>=0;j--){
       const v=f-j*.102;if(v<0||v>1)continue;
       const [X,Y]=curve(v),sz=j?(6.2-j*.69):(n===2?9:7.5);
       if(under)glow(X,Y,sz*3.7,n%2?foam:nacre,.84);
       else{
        prlBead(X,Y,sz,.57+.38*cos(t*.015+j));
        if(!j)star(X,Y,sz*1.67,.73,white,t*.006)
       }
      }
     })
    }
    prlCrush(at,n===2?1.12:.73,n===2?18:6);
    if(!under)ripple(px,py,at,n===2?1.32:.89,1,n%2?foam:nacre,n===2?472:279)
   }
   if(!under&&t>=960&&t<1480){
    const u=(t-960)/520,r=9+54*(1-(1-u)**3);
    local(px,py,pulse(u,0,.12,.46,1),()=>{
     for(let j=0;j<12;j++){
      const a=j*TAU/12+.17+u*.99,X=r*cos(a),Y=r*sin(a);
      ring(0,0,r,r,col(satin,.83),1.12,a-.42,a-.13);
      prlBead(X,Y,(j%2?3.55:5.1)*(1-.62*u),.85);
      if(j%2===0)star(X,Y,11*(1-u),.81,hot,a)
     }
    })
   }
   return
  }
 }

if(i===15){
 const A=2370,poolX=240;
 const skyInk=rad?'#362277':'#21387b',sea=rad?'#314ebb':'#0884cd',water=rad?'#42f1ed':'#76e5ff',rose=rad?'#fe99ff':'#ffb3d6',cream='#fff4bf',swash=rad?'#9c71ec':'#19bee4';
 const lightup=pulse(t,195,863,2695,3508),levitate=R(t,630,1387);
 const peak=poseAtTime(15,1544,rad),anchor=[peak.x-(rad?7:0),peak.y-peak.p.height-5];
 const launch=R(t,1976,2371),wave=R(t,1942,2507);
 const mx=mix(mix(239,anchor[0],levitate)-42*sin(PI*levitate),95,launch),my=mix(101,anchor[1],levitate)+launch*(101-anchor[1])-14*sin(launch*PI);
 const radius=(3+14*R(t,681,1449)+2*R(t,1660,1930))*(1-.45*launch+.42*R(t,2370,2595));
 const brightness=pulse(t,507,838,2378,2590);
 if(under){
  glow(245,89,136,swash,.39*lightup);
  local(239,149,lightup,()=>{
    const w=90+11*sin(t*.006);g.scale(1,.193);
    const grad=g.createRadialGradient(0,0,1,0,0,w);
    grad.addColorStop(0,'#fee1f5a3');grad.addColorStop(.4,water+'88');grad.addColorStop(.8,swash+'a4');grad.addColorStop(1,skyInk+'00');ball(0,0,w,grad);
    for(let j=0;j<4;j++){
      const q=mod(t*.001+j/4,1),r=13+q*88;
      ring(0,0,r,r,col(j%2?cream:water,1-q),2,t*.003+j*1.6,t*.003+j*1.6+5.61)
    }
  });
  for(let n=0;n<16;n++){
   const v=mod(t*.0008+prng(n+31),1);
   const X1=246+(37+44*prng(n+42))*(n%2?-1:1)*(1-v*.41)+5*sin(v*4+n),Y1=150-154*v;
   star(X1,Y1,1.25+4*v,lightup*sin(v*PI),n%3===0?rose:cream,.23)
  }
  for(let d of [-1,1]){
   const draw=pulse(t,820,1320,1790,2166);
   const fn=q=>[mx+d*(66+21*sin(PI*q))*sin(q*PI*.64),my+q*(148-my)];
   plume(fn,5,draw*.82,t*.005,sea,water,white);
   for(let q=0;q<9;q++){
    const u=mod(q*.11111-t*.00108,1),[tx,ty]=fn(u);
    pearl(tx,ty,1.41+q*.275,draw*sin(u*PI),q%2?rose:water)
   }
  }
 }
 if(!under){
  // A new moon forms between the opening fans. A second circle sweeps
  // across the disc so that the entire face is lit at the high note.
  const r=radius,a=brightness;
  if(t>2086&&t<2590){
   for(let d of [-1,1]){
    const tail=R(t,2368,2594),v=d<0?fy:ry,w=d<0?fx:rx;
    const fn=q=>{const u=q*(1-tail);return [mix(mx,w,u)+7*sin(PI*u),mix(my,v,u)+d*(r+4)*sin(PI*u)]};
    const f=pulse(t,2086,2176,2379,2586);
    plume(fn,10,f,t*.007,swash,d<0?rose:water,white);
    for(let idx=0;idx<7;idx++){let p=mod(idx/7-t*.0027,1);pearl(...fn(p),1.28+sin(PI*p),f,opal)}
   }
  }
  local(mx,my,a,()=>{
    glow(0,0,3.13,water,.74);glow(0,0,1.93,cream,.84);
    let gleam=g.createLinearGradient(.15,-1,-.2,1);
    gleam.addColorStop(0,'#fffce4');gleam.addColorStop(.36,'#fffbe8');gleam.addColorStop(.73,'#ffe1cd');gleam.addColorStop(1,'#e5aaff');
    ball(0,0,1,gleam);
    for(const [u,v,w] of [[-.55,.38,.16],[-.33,.59,.11],[.44,-.38,.22],[.61,-.09,.09],[-.29,-.55,.16],[.2,.5,.16],[.13,.29,.08]]){
     ball(u,v,w,'#d894c339');ring(u,v,w,w,'#fffffa76',.036,1.23,3);
    }
    g.save();g.beginPath();g.arc(0,0,1,0,TAU);g.clip();
    ball(.08+2.3*R(t,759,1564),-.09,1.023,skyInk);g.restore();
    ring(0,0,1,1,white,.057);ring(0,0,1.13,1.13,cream,.022);
    for(let j=0;j<12;j++){
     const ang=j*TAU/12+t*.00124;
     ring(0,0,1.21,1.21,j%2?rose:water,.041,ang,ang+.35);
     star(1.205*cos(ang),1.205*sin(ang),j%3===0?.212:.085,.94,white,.27)
    }
  },radius);
  star(mx-.73*r,my-.78*r,11,a,white,t*.0019);
  star(mx,my,20,pulse(t,1357,1480,1504,1630),white,.16);
  if(t<2066){
   const m=pulse(t,1578,1807,1912,2058);
   star(cx,cy,14,m,white,.34);glow(cx,cy,21,'#63ffbf',m*.81)
  }
 }
 if(t>1660&&t<2270){
  const u=R(t,1660,2240);halo(249,147-86*u,(58-24*u)*z,13,pulse(u,0,.2,.54,1),15,.0045);
 }
 // Sweep a ridged crest under the projectile. The high lip passes behind
 // the silhouette and the foam washes forward in a separate depth layer.
 const swell=pulse(t,1984,2203,2512,2932);
 if(swell>.001){
  const front=238-199*wave,h=pulse(t,2000,2290,2397,2850);
  for(let j=0;j<3;j++){
   if(under!==(j<2))continue;
   local(front+(j===1?56:j===2?20:0),150+(j-1)*5,swell,()=>{
    g.scale(j===0?1.04:j===1?.78:1.15,(j===0?1.13:j===1?1.42:.47)*(.5+.5*h));
    const grad=g.createLinearGradient(-6,-86,69,0);
    grad.addColorStop(0,white);grad.addColorStop(.24,water);grad.addColorStop(.68,swash);grad.addColorStop(1,skyInk+'00');
    path('M-17 0 Q-41 -27 -7 -45Q-4 -31 11 -38C27 -51 3 -77 -10 -53C-15 -95 38 -103 64 -55C92 -3 131 -16 171 -6Q38 12 -17 0Z',grad);
    path('M-4 -62Q2 -92 35 -73Q57 -58 73 -32Q91 -8 138 -12Q76 -11 63 -33Q47 -56 30 -57Q8 -77 -4 -62Z',col(sea,.68));
    path('M-12 -52C-16 -92 41 -112 71 -44Q41 -86 28 -77Q41 -71 44 -61Q21 -79 16 -69Q4 -77 -12 -52Z',white);
    path('M-24 0Q-40 -28 -4 -47Q-3 -30 11 -38Q-3 -19 -13 -33Q-25 -21 -19 -13Q-7 -29 13 -21Q-1 -11 -3 -3Q34 -28 61 -5Q10 -3 11 3Z',col(water,.91),iceWhite,1.03);
    path('M-24 1Q-10 -12 12 -10Q28 -6 45 -11Q58 -15 89 -8Q49 6 -24 1Z',white);
    for(let k=0;k<16;k++){
     const u=k/16,px=15+113*u,py=-72+63*(1-cos(u*PI))*.5+5*sin(t*.017+u*TAU*2);
     ball(px,py,1.23+prng(k+872)*1.73,white)
    }
   },j===2?.97:1)
  }
 }
 hit(94,99,A,1.68);ripple(96,101,A,1.53,1,cream,602);
 lustre(93,100,A,27,1.4,813);
 wash(99,150,A,1.61,741);spray(101,145,A,2.41,39,-.08,746);
 wash(243,150,2857,1.05,591,false);

 return
}

if(i>=1&&i<=14&&i!==12){
 const A=beats[i][0],amp=rad?1.04:1;
 // Fan edges sweep nacre ribbons on their way through the target.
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
   wind(455,641,.6,164);
   const a=pulse(t,256,417,656,854);
   if(!under)gleam(fx,fy,a,.82);
   if(rad){
    sweep(101,109,A,-.24,1.05,400);
    plume(q=>[fx+62*q,fy+13*sin(PI*q)],7,pulse(t,577,642,688,795),.74,edge,peach,trim)
   }else sweep(99,97,A,1.22,.99,360);
   contact(105,rad?113:101,.94,10);wash(129,151,827,.67,382,false);break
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
 const mint='#69ffbc',a=pulse(t,255,586,i===21?1016:1320,i===21?1461:1746),squad=i!==18,renew=i===12;
 const q=R(t,382,renew?1010:850);
 const up=i===21?63:97;
 if(under){
  glow(x,97,86*z,mint,a*.33);
  for(let j=0;j<3;j++){
   const p=mod((t-342)/891+j/3,1);
   ring(x,150-up*p,46*z*(1-.31*p),10*z,col(j%2?mint:hot,a*(1-p)),2.17*(1-p)+.3);
  }
  if(renew){
   let w=R(t,504,1012),u=R(t,299,752);
   for(let j=-3;j<=3;j++){
    local(x,145,a,()=>{
     const glow=g.createLinearGradient(0,0,0,-136);
     glow.addColorStop(0,mint+'b2');glow.addColorStop(.47,brine+'51');glow.addColorStop(1,'#ebe3ff06');
     path('M1 0Q-32 -88 0 -140Q35 -87 1 0Z',glow,col('#e9fffb',.65),.65);
     pearl(0,-126,(3+2*sin(t*.006+j))*w,.86,opal)
    },u,j*.355*w)
   }
  }
 }
 if(squad){
  // A three-way launch from the cupped shell fans shows the squad heal.
  const origin=poseAtTime(i,renew?496:479,rad);
  const ox=(origin.fx+origin.rx)*.5,oy=(origin.fy+origin.ry)*.5;
  for(let d=-1;d<=1;d++){
   let u=R(t,433+abs(d)*42,842+abs(d)*117);
   let px=ox+d*(73+6*sin(u*PI))*u,py=oy-u*(renew?69:53)+24*u*abs(d)-26*sin(u*PI);
   if(!under){
    const amount=pulse(t,347,514,910,renew?1401:1197);
    if(d===0)py-=7;
    const r=7.7+2.3*cos(u*PI);
    glow(px,py,25,mint,amount*.66);pearl(px,py,r,amount,mint);
    star(px-r*.44,py-r*.69,6,amount*.93,white,.22);
    const cross=R(t,661,829);
    local(px,py,amount,()=>{
     path('M-5 -1.6H-1.6V-5H1.6V-1.6H5V1.6H1.6V5H-1.6V1.6H-5Z','#0cd59b',white,.72)
    },cross);
    for(let b=0;b<5;b++){
     let f=mod(t*.0042+b/5,1);
     star(px-d*f*12,py+f*21,3*(1-f),amount,white,.12)
    }
   }
  }
 }
 if(renew)halo(x,146-16*q,(63+8*q)*z,10,a,18);
 if(!under){
  for(let j=0;j<(renew?23:14);j++){
   let u=mod((t-401)/986+prng(j+49),1),r=j*2.4+u*4.1;
   let px=x+(49*z+7*sin(j))*sin(r),py=150-u*(renew?142:111);
   if(abs(px-hx)<18&&abs(py-hy)<14)continue;
   local(px,py,a*sin(u*PI),()=>{
    if(j%3===0){path('M-6 -2H-2V-6H2V-2H6V2H2V6H-2V2H-6Z',mint,white,.89)}
    else if(j%2)star(0,0,5,1,white,r+.2);
    else pearl(0,0,3,.9,mint)
   },.5+.53*prng(j))
  }
  if(!squad){
   glow(cx,cy,21,mint,a*.54);star(cx,cy,14,pulse(t,528,660,697,1054),white,.32);
  }else{
   for(let [u,v] of [[fx,fy],[rx,ry]])star(u,v,7,pulse(t,590,682,764,1110),white,.21);
  }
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
