// Nebuloom • Standard and Radiant battle animation
window.ScanbornRemakes.register('Nebuloom', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","ellipse":[0.10714,0.06786,-0.21],"name":"Ready","rect":[0,0,366,355],"pad":5,"width":124,"height":104,"hand":[-42.95732,-4.828719999999997],"tip":[29.715359999999997,-54.91928],"core":[-7.4399999999999995,-44.72],"crest":[-53.585359999999994,-54.97128]},
  {"src":"std1","ellipse":[0.10714,0.06429,0.08],"name":"Inhale","rect":[366,0,355,367],"pad":5,"width":121,"height":108,"hand":[-45.80697,-4.6288800000000005],"tip":[30.656560000000002,-51.288120000000006],"core":[-7.26,-46.44],"crest":[-48.83197,-71.74332000000001]},
  {"src":"std1","ellipse":[0.10714,0.06786,-0.13],"name":"Blink","rect":[721,0,367,326],"pad":5,"width":125,"height":100,"hand":[-42.8575,-5.000000000000004],"tip":[32.432500000000005,-53.986000000000004],"core":[-7.5,-43],"crest":[-55.357499999999995,-48.214]},
  {"src":"std1","ellipse":[0.10357,0.06429,-0.25],"name":"Set","rect":[0,367,363,331],"pad":5,"width":125,"height":94,"hand":[-55.357499999999995,-6.378840000000003],"tip":[34.34375000000001,-52.371159999999996],"core":[-7.5,-40.42],"crest":[-54.0175,-34.91442000000001]},
  {"src":"std1","ellipse":[0.10714,0.06786,-0.08],"name":"Brace","rect":[374,714,381,340],"pad":5,"width":124,"height":90,"hand":[-51.37196,-6.428699999999999],"tip":[31.566679999999995,-48.03119999999999],"core":[-7.4399999999999995,-38.7],"crest":[-49.15732,-27.963900000000002]},
  {"src":"std1","ellipse":[0.11071,0.06786,-0.58],"name":"Crouch","rect":[363,367,411,307],"pad":5,"width":127,"height":81,"hand":[-56.69661,-4.628339999999998],"tip":[32.275780000000005,-37.96875],"core":[-7.62,-34.83],"crest":[-48.98517,-21.696659999999998]},
  {"src":"std1","ellipse":[0.10357,0.06786,-0.23],"name":"Deflect","rect":[774,367,367,347],"pad":5,"width":125,"height":102,"hand":[-54.46375,-5.46414],"tip":[32.73624999999999,-47.25863999999999],"core":[-7.5,-43.86],"crest":[-45.982499999999995,-68.85000000000001]},
  {"src":"std1","ellipse":[0.11071,0.06786,0.09],"name":"Recoil","rect":[0,714,374,375],"pad":5,"width":119,"height":103,"hand":[-53.550000000000004,-45.246869999999994],"tip":[34.57426,-44.98937],"core":[-7.14,-44.29],"crest":[-34.425509999999996,-73.20313]},
  {"src":"std1","ellipse":[0.10714,0.06786,-0.42],"name":"Stagger","rect":[755,714,406,322],"pad":5,"width":128,"height":86,"hand":[-34.74304,-6.449999999999996],"tip":[34.144000000000005,-44.30203999999999],"core":[-7.68,-36.98],"crest":[-42.51392,-27.642979999999998]},
  {"src":"std2","ellipse":[0.09643,0.07143,-0.12],"name":"Draw back","rect":[0,0,347,332],"pad":5,"width":122,"height":101,"hand":[-42.26446,-19.118289999999995],"tip":[32.587419999999995,-51.98975],"core":[-7.319999999999999,-43.43],"crest":[-53.15662,-60.23943]},
  {"src":"std2","ellipse":[0.09643,0.07143,-0.23],"name":"Swipe","rect":[347,0,420,333],"pad":5,"width":143,"height":94,"hand":[-63.328979999999994,-42.635580000000004],"tip":[41.60728,-48.49084],"core":[-8.58,-40.42],"crest":[-42.9,-62.10674]},
  {"src":"std2","ellipse":[0.11786,0.07143,-0.77],"name":"Follow","rect":[767,0,412,292],"pad":5,"width":142,"height":89,"hand":[-61.870819999999995,-6.039540000000002],"tip":[41.63156,-45.04379000000001],"core":[-8.52,-38.269999999999996],"crest":[-52.74306000000001,-34.64681]},
  {"src":"std2","ellipse":[0.08571,0.06429,0.31],"name":"Jab","rect":[0,333,377,372],"pad":5,"width":124,"height":103,"hand":[-55.800000000000004,-67.31771],"tip":[38.32964,-46.364419999999996],"core":[-7.4399999999999995,-44.29],"crest":[-33.214639999999996,-81.66458]},
  {"src":"std2","ellipse":[0.10714,0.06429,-0.68],"name":"Sprint","rect":[377,333,431,247],"pad":5,"width":158,"height":79,"hand":[-70.53594,-17.210940000000004],"tip":[42.76744000000001,-38.61125],"core":[-9.48,-33.97],"crest":[-61.50782,-45.98906]},
  {"src":"std2","ellipse":[0.11071,0.07143,0.22],"name":"Raise","rect":[808,333,341,389],"pad":5,"width":109,"height":113,"hand":[-48.271739999999994,-86.36477000000001],"tip":[31.45413,-47.6295],"core":[-6.54,-48.589999999999996],"crest":[-27.25,-95.64659]},
  {"src":"std2","ellipse":[0.11429,0.07143,-0.6],"name":"Slash","rect":[0,722,389,351],"pad":5,"width":124,"height":99,"hand":[-54.47196,-5.6568599999999964],"tip":[32.364000000000004,-59.45346000000001],"core":[-7.4399999999999995,-42.57],"crest":[-53.14268,-40.66029]},
  {"src":"std2","ellipse":[0.09286,0.06071,0.4],"name":"Uppercut","rect":[389,722,398,415],"pad":5,"width":116,"height":111,"hand":[-46.814119999999996,-82.45746000000001],"tip":[36.20476,-51.74154],"core":[-6.96,-47.73],"crest":[-26.928240000000002,-92.36754]},
  {"src":"std2","ellipse":[0.12143,0.06071,-0.44],"name":"Smash","rect":[787,722,379,414],"pad":5,"width":110,"height":111,"hand":[-49.1073,-8.721270000000004],"tip":[24.950200000000002,-67.79768999999999],"core":[-6.6,-47.73],"crest":[-44,-38.057460000000006]},
  {"src":"std3","ellipse":[0.11429,0.075,-0.5],"name":"Focus","rect":[0,0,378,321],"pad":5,"width":121,"height":96,"hand":[-36.3,-5.142720000000001],"tip":[32.51028,-50.050560000000004],"core":[-7.26,-41.28],"crest":[-41.91803,-25.02816]},
  {"src":"std3","ellipse":[0.11429,0.075,-0.53],"name":"Aim","rect":[378,0,396,289],"pad":5,"width":135,"height":90,"hand":[-43.875,-5.463900000000004],"tip":[38.64375,-47.726099999999995],"core":[-8.1,-38.7],"crest":[-56.411100000000005,-43.713899999999995]},
  {"src":"std3","ellipse":[0.11071,0.075,-0.35],"name":"Cast","rect":[774,0,380,323],"pad":5,"width":126,"height":101,"hand":[-55.80036,-7.574999999999996],"tip":[33.5475,-52.419000000000004],"core":[-7.56,-43.43],"crest":[-52.20054,-54.82886]},
  {"src":"std3","ellipse":[0.12143,0.08214,-0.54],"name":"Gather","rect":[0,323,361,259],"pad":5,"width":133,"height":80,"hand":[-56.05018999999999,-5.7143999999999995],"tip":[36.11482,-36.980000000000004],"core":[-7.9799999999999995,-34.4],"crest":[-58.42557,-25.428800000000003]},
  {"src":"std3","ellipse":[0.11071,0.07143,-0.12],"name":"Absorb","rect":[361,323,314,341],"pad":5,"width":110,"height":109,"hand":[-45.964600000000004,-4.282610000000005],"tip":[27.072100000000006,-37.98214],"core":[-6.6,-46.87],"crest":[-40.8573,-80.58261]},
  {"src":"std3","ellipse":[0.11071,0.06429,0.55],"name":"Restore","rect":[675,323,360,370],"pad":5,"width":122,"height":115,"hand":[-50.97892,-75.16055],"tip":[39.39746000000001,-40.02805],"core":[-7.319999999999999,-49.449999999999996],"crest":[-21.78554,-95.28555]},
  {"src":"std3","ellipse":[0.11429,0.075,-0.15],"name":"Channel","rect":[0,693,354,353],"pad":5,"width":111,"height":106,"hand":[-41.625,-43.156839999999995],"tip":[29.74356,-43.21408],"core":[-6.66,-45.58],"crest":[-42.81381,-75.33525999999999]},
  {"src":"std3","ellipse":[0.10714,0.075,0.04],"name":"Levitate","rect":[354,693,328,384],"pad":5,"width":103,"height":112,"hand":[-37.52187,-27.200319999999998],"tip":[29.226249999999993,-54.576480000000004],"core":[-6.18,-48.16],"crest":[-30.16458,-92.00016]},
  {"src":"std3","ellipse":[0.11429,0.075,-0.49],"name":"Release","rect":[682,693,437,359],"pad":5,"width":135,"height":102,"hand":[-62.67915,-43.35],"tip":[40.94820000000001,-56.468219999999995],"core":[-8.1,-43.86],"crest":[-50.625,-63.02172000000001]},
  {"src":"std4","ellipse":[0.10357,0.06786,0.47],"name":"Spring","rect":[0,0,376,390],"pad":5,"width":121,"height":109,"hand":[-54.018029999999996,-50.60761],"tip":[37.80766,-47.04876],"core":[-7.26,-46.87],"crest":[-40.18894,-77.07826]},
  {"src":"std4","ellipse":[0.10714,0.06786,0.87],"name":"Tuck","rect":[376,0,310,306],"pad":5,"width":121,"height":100,"hand":[-51.425,-27.500000000000004],"tip":[38.82406,-40.181999999999995],"core":[-7.26,-43],"crest":[-53.586059999999996,-56.071000000000005]},
  {"src":"std4","ellipse":[0.11071,0.06071,-0.61],"name":"Pounce","rect":[686,0,381,384],"pad":5,"width":116,"height":105,"hand":[-52.2,-4.125450000000005],"tip":[27.264640000000004,-62.1264],"core":[-6.96,-45.15],"crest":[-47.22824,-26.624849999999995]},
  {"src":"std4","ellipse":[0.11071,0.075,-0.65],"name":"Land","rect":[0,390,387,281],"pad":5,"width":133,"height":84,"hand":[-58.90038,-4.200000000000004],"tip":[38.98363,-39.075120000000005],"core":[-7.9799999999999995,-36.12],"crest":[-55.10057,-24.300360000000005]},
  {"src":"std4","ellipse":[0.10714,0.06786,0.18],"name":"Rebound","rect":[387,390,372,325],"pad":5,"width":122,"height":98,"hand":[-53.15662,-17.849719999999998],"tip":[34.26492,-40.35836],"core":[-7.319999999999999,-42.14],"crest":[-51.41446,-60.90013999999999]},
  {"src":"std4","ellipse":[0.10714,0.07143,0.22],"name":"Proud","rect":[759,390,353,348],"pad":5,"width":118,"height":107,"hand":[-50.15,-4.968009999999997],"tip":[31.548480000000005,-48.6315],"core":[-7.08,-46.01],"crest":[-48.04252,-79.10403]},
  {"src":"std4","ellipse":[0.10714,0.06786,0.22],"name":"Triumph","rect":[0,738,376,393],"pad":5,"width":115,"height":112,"hand":[-52.98165,-66.80016],"tip":[32.027499999999996,-44.71151999999999],"core":[-6.8999999999999995,-48.16],"crest":[-29.98165,-79.19968]},
  {"src":"std4","ellipse":[0.10357,0.06429,0.94],"name":"Weaken","rect":[376,738,393,280],"pad":5,"width":133,"height":77,"hand":[-38.47557,-6.049890000000002],"tip":[40.479879999999994,-34.10022],"core":[-7.9799999999999995,-33.11],"crest":[-41.32443,-33.825329999999994]},
  {"src":"std4","ellipse":[0.11071,0.075,-0.81],"name":"Rest","rect":[769,738,396,274],"pad":5,"width":140,"height":69,"hand":[-34.5002,-3.450000000000003],"tip":[39.34559999999999,-30.333089999999995],"core":[-8.4,-29.669999999999998],"crest":[-53.9994,-12.567659999999998]}
],rad:[
  {"src":"rad1","ellipse":[0.11786,0.05714,-0.55],"name":"Ready","rect":[0,0,383,287],"pad":5,"width":148.79999999999998,"height":124.8,"hand":[-64.833648,-8.468928000000004],"tip":[-0.8288160000000028,-79.854528],"core":[-8.927999999999999,-53.664],"crest":[-64.30243199999998,-75.32553599999999]},
  {"src":"rad1","ellipse":[0.11429,0.05357,-0.28],"name":"Inhale","rect":[383,0,374,319],"pad":5,"width":145.2,"height":129.6,"hand":[-62.228364,-6.942672000000001],"tip":[-2.405963999999996,-75.03321599999998],"core":[-8.712,-55.727999999999994],"crest":[-61.709999999999994,-85.628016]},
  {"src":"rad1","ellipse":[0.12143,0.05714,-0.72],"name":"Blink","rect":[757,0,382,275],"pad":5,"width":150,"height":120,"hand":[-62.679,-6.428400000000001],"tip":[-0.9374999999999967,-77.6784],"core":[-9,-51.6],"crest":[-65.3565,-62.1432]},
  {"src":"rad1","ellipse":[0.13214,0.05714,-0.8],"name":"Set","rect":[0,319,380,253],"pad":5,"width":150,"height":112.8,"hand":[-65.3565,-8.862696000000003],"tip":[7.581000000000005,-65.8188],"core":[-9,-48.504],"crest":[-61.606500000000004,-45.925391999999995]},
  {"src":"rad1","ellipse":[0.13929,0.06429,-1.06],"name":"Brace","rect":[380,319,420,250],"pad":5,"width":148.79999999999998,"height":108,"hand":[-65.89756799999999,-10.414440000000003],"tip":[13.801199999999998,-57.483],"core":[-8.927999999999999,-46.44],"crest":[-47.82878399999999,-26.614440000000005]},
  {"src":"rad1","ellipse":[0.14643,0.06429,-0.99],"name":"Crouch","rect":[800,319,384,246],"pad":5,"width":152.4,"height":97.2,"hand":[-53.339999999999996,-5.207004],"tip":[2.705100000000007,-53.998487999999995],"core":[-9.144,-41.796],"crest":[-64.77,-23.258988000000002]},
  {"src":"rad1","ellipse":[0.10357,0.05357,0.2],"name":"Deflect","rect":[0,572,385,311],"pad":5,"width":150,"height":122.39999999999999,"hand":[-67.5,-7.430904000000004],"tip":[10.660499999999995,-59.63083199999999],"core":[-9,-52.632],"crest":[-46.071,-88.303032]},
  {"src":"rad1","ellipse":[0.09643,0.05,0.17],"name":"Recoil","rect":[385,572,395,318],"pad":5,"width":142.79999999999998,"height":123.6,"hand":[-64.25999999999999,-53.41250399999999],"tip":[12.933396000000004,-74.045052],"core":[-8.567999999999998,-53.147999999999996],"crest":[-43.85959199999999,-90.93375599999999]},
  {"src":"rad1","ellipse":[0.11071,0.06071,-0.9],"name":"Stagger","rect":[780,572,413,254],"pad":5,"width":153.6,"height":103.2,"hand":[-53.211648000000004,-5.528424000000001],"tip":[9.666048000000005,-60.733200000000004],"core":[-9.216,-44.376],"crest":[-48.823296000000006,-35.38315200000001]},
  {"src":"rad2","ellipse":[0.125,0.06429,-0.49],"name":"Draw back","rect":[0,0,345,268],"pad":5,"width":146.4,"height":121.19999999999999,"hand":[-52.807944,-31.598051999999996],"tip":[0.4289519999999983,-75.6894],"core":[-8.784,-52.11599999999999],"crest":[-64.312056,-75.31731599999999]},
  {"src":"rad2","ellipse":[0.1,0.06071,-0.97],"name":"Swipe","rect":[345,0,439,255],"pad":5,"width":171.6,"height":112.8,"hand":[-76.607388,-55.191912],"tip":[15.291276000000003,-71.21740799999999],"core":[-10.296,-48.504],"crest":[-51.48,-74.931912]},
  {"src":"rad2","ellipse":[0.125,0.05357,-1.06],"name":"Follow","rect":[784,0,415,230],"pad":5,"width":170.4,"height":106.8,"hand":[-74.855016,-6.483828000000004],"tip":[7.2300719999999945,-61.13872799999999],"core":[-10.224,-45.924],"crest":[-62.075016000000005,-42.33872399999999]},
  {"src":"rad2","ellipse":[0.1,0.05,0.4],"name":"Jab","rect":[0,268,380,314],"pad":5,"width":148.79999999999998,"height":123.6,"hand":[-66.428784,-82.98874799999999],"tip":[18.13276799999999,-80.5872],"core":[-8.927999999999999,-53.147999999999996],"crest":[-41.982431999999996,-92.69999999999999]},
  {"src":"rad2","ellipse":[0.13214,0.05714,-0.93],"name":"Sprint","rect":[380,268,437,204],"pad":5,"width":189.6,"height":94.8,"hand":[-87.350616,-14.896871999999995],"tip":[-3.4734720000000006,-54.11752799999999],"core":[-11.376,-40.763999999999996],"crest":[-73.130616,-47.061564000000004]},
  {"src":"rad2","ellipse":[0.10714,0.05,0.83],"name":"Raise","rect":[817,268,357,337],"pad":5,"width":130.79999999999998,"height":135.6,"hand":[-58.39304399999999,-107.027724],"tip":[10.174932000000002,-70.3425],"core":[-7.847999999999999,-58.308],"crest":[-34.569131999999996,-106.542276]},
  {"src":"rad2","ellipse":[0.13571,0.05714,-0.92],"name":"Slash","rect":[0,605,386,317],"pad":5,"width":148.79999999999998,"height":118.8,"hand":[-65.89756799999999,-6.788231999999996],"tip":[6.828431999999998,-71.025768],"core":[-8.927999999999999,-51.083999999999996],"crest":[-56.331216,-40.307652]},
  {"src":"rad2","ellipse":[0.10357,0.05,0.86],"name":"Uppercut","rect":[386,605,402,354],"pad":5,"width":139.2,"height":133.2,"hand":[-49.216944,-106.56],"tip":[14.192832000000006,-70.38687599999999],"core":[-8.351999999999999,-57.275999999999996],"crest":[-27.84,-108.46342799999998]},
  {"src":"rad2","ellipse":[0.13571,0.05,-1.04],"name":"Smash","rect":[788,605,394,355],"pad":5,"width":132,"height":133.2,"hand":[-57.98628,-10.941047999999999],"tip":[-4.973759999999999,-76.595328],"core":[-7.92,-57.275999999999996],"crest":[-50.91372,-39.96]},
  {"src":"rad3","ellipse":[0.125,0.06071,-0.85],"name":"Focus","rect":[0,0,367,246],"pad":5,"width":145.2,"height":115.19999999999999,"hand":[-49.783272,-6.5825279999999955],"tip":[6.098400000000005,-71.68319999999999],"core":[-8.712,-49.535999999999994],"crest":[-46.67163599999999,-28.799999999999997]},
  {"src":"rad3","ellipse":[0.10714,0.05714,-1.03],"name":"Aim","rect":[367,0,422,242],"pad":5,"width":162,"height":108,"hand":[-39.921659999999996,-5.78556],"tip":[12.242340000000004,-67.85532],"core":[-9.719999999999999,-46.44],"crest":[-41.65668000000001,-55.54332]},
  {"src":"rad3","ellipse":[0.12143,0.06429,-0.79],"name":"Cast","rect":[789,0,386,242],"pad":5,"width":151.2,"height":121.19999999999999,"hand":[-66.420648,-7.791947999999994],"tip":[1.8794160000000077,-76.667484],"core":[-9.072,-52.11599999999999],"crest":[-62.099351999999996,-72.71999999999998]},
  {"src":"rad3","ellipse":[0.13929,0.06429,-0.85],"name":"Gather","rect":[0,246,378,217],"pad":5,"width":159.6,"height":96,"hand":[-71.25022799999999,-8.228159999999995],"tip":[6.310584000000003,-54.47616000000001],"core":[-9.575999999999999,-41.28],"crest":[-64.40977199999999,-31.542720000000003]},
  {"src":"rad3","ellipse":[0.125,0.06071,0.44],"name":"Absorb","rect":[378,246,334,293],"pad":5,"width":132,"height":130.79999999999998,"hand":[-50.91372,-5.606088000000001],"tip":[1.9945199999999943,-61.270644],"core":[-7.92,-56.24399999999999],"crest":[-47.14248,-98.56695599999998]},
  {"src":"rad3","ellipse":[0.10357,0.04286,0.83],"name":"Restore","rect":[712,246,393,337],"pad":5,"width":146.4,"height":138,"hand":[-64.834704,-84.27798],"tip":[11.502648000000004,-76.88532],"core":[-8.784,-59.339999999999996],"crest":[-27.712056000000004,-111.38532]},
  {"src":"rad3","ellipse":[0.125,0.06071,0.11],"name":"Channel","rect":[0,583,366,309],"pad":5,"width":133.2,"height":127.19999999999999,"hand":[-48.99895199999999,-52.697688],"tip":[5.2374240000000025,-63.82768799999999],"core":[-7.991999999999999,-54.69599999999999],"crest":[-52.328951999999994,-89.948208]},
  {"src":"rad3","ellipse":[0.12857,0.05,0.21],"name":"Levitate","rect":[366,583,355,387],"pad":5,"width":123.6,"height":134.4,"hand":[-46.791252,-45.119423999999995],"tip":[8.152656000000002,-77.274624],"core":[-7.4159999999999995,-57.792],"crest":[-41.052504,-108.47961600000001]},
  {"src":"rad3","ellipse":[0.125,0.06071,-0.29],"name":"Release","rect":[721,583,427,315],"pad":5,"width":162,"height":122.39999999999999,"hand":[-71.74332,-57.703032],"tip":[20.25,-80.027568],"core":[-9.719999999999999,-52.632],"crest":[-48.02166,-76.06303199999999]},
  {"src":"rad4","ellipse":[0.11786,0.05714,0.05],"name":"Spring","rect":[0,0,410,341],"pad":5,"width":145.2,"height":130.79999999999998,"hand":[-65.34,-63.99913199999999],"tip":[14.136671999999999,-79.348512],"core":[-8.712,-56.24399999999999],"crest":[-50.81999999999999,-89.690868]},
  {"src":"rad4","ellipse":[0.125,0.05714,-0.03],"name":"Tuck","rect":[410,0,321,298],"pad":5,"width":145.2,"height":120,"hand":[-48.745092,-39.8568],"tip":[10.641707999999994,-79.6632],"core":[-8.712,-51.6],"crest":[-63.265091999999996,-72]},
  {"src":"rad4","ellipse":[0.11786,0.05357,-0.77],"name":"Pounce","rect":[731,0,382,369],"pad":5,"width":139.2,"height":126,"hand":[-63.136944,-9.449999999999994],"tip":[-3.808511999999999,-64.54854],"core":[-8.351999999999999,-54.18],"crest":[-52.696943999999995,-29.249640000000003]},
  {"src":"rad4","ellipse":[0.12143,0.06429,-1.22],"name":"Land","rect":[0,369,394,234],"pad":5,"width":159.6,"height":100.8,"hand":[-71.82,-7.919856000000003],"tip":[5.705699999999991,-59.42865599999999],"core":[-9.575999999999999,-43.344],"crest":[-70.68045599999999,-30.959711999999996]},
  {"src":"rad4","ellipse":[0.12143,0.06071,-0.25],"name":"Rebound","rect":[394,369,384,280],"pad":5,"width":146.4,"height":117.6,"hand":[-66.40264800000001,-25.200503999999995],"tip":[3.8795999999999955,-67.61176799999998],"core":[-8.784,-50.568],"crest":[-62.22,-70.97983199999999]},
  {"src":"rad4","ellipse":[0.125,0.05714,0.06],"name":"Proud","rect":[778,369,392,310],"pad":5,"width":141.6,"height":128.4,"hand":[-59.674488,-8.713224000000004],"tip":[-2.0687760000000015,-70.02807600000001],"core":[-8.495999999999999,-55.212],"crest":[-62.203464,-93.548388]},
  {"src":"rad4","ellipse":[0.1,0.05,0.39],"name":"Triumph","rect":[0,679,391,380],"pad":5,"width":138,"height":134.4,"hand":[-61.60734,-91.679616],"tip":[17.911019999999994,-80.63462400000002],"core":[-8.28,-57.792],"crest":[-38.93532,-97.91980799999999]},
  {"src":"rad4","ellipse":[0.11786,0.06071,-0.91],"name":"Weaken","rect":[391,679,405,225],"pad":5,"width":159.6,"height":92.39999999999999,"hand":[-49.019543999999996,-7.919603999999995],"tip":[6.913872000000004,-55.106435999999995],"core":[-9.575999999999999,-39.73199999999999],"crest":[-53.579316,-32.669868]},
  {"src":"rad4","ellipse":[0.125,0.05714,-1.34],"name":"Rest","rect":[796,679,429,190],"pad":5,"width":168,"height":82.8,"hand":[-49.800239999999995,-7.393211999999998],"tip":[12.324479999999998,-44.004888],"core":[-10.08,-35.604],"crest":[-50.4,-26.614403999999997]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Nebula Swipe","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Nebula Ray","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Nebula Echo","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Starfall Shift","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Nebular Shield","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Dream Current","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":515,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":810,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":1215,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":402,"aliases":["Loss"]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":700,"aliases":["Support","Role move"],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
take(1,[0,59,1,112,3,155,9,206,27,260,12,308,10,425,11,529,30,661,31,815,1,970,0],
 [84,5,0],[140,5,0],[210,-20,8,.22],[273,-61,11,.77],[327,-77,3,1],[366,-75,2,1],[438,-64,1,.83],[520,-44,0,.38],[670,-18,0],[851,0,0]);
take(2,[0,34,24,79,18,137,20,421,19,502,3,721,1,913,0],
 [126,4,0],[195,-6,0],[276,-7,0],[446,2,0],[640,0,0]);
take(3,[0,47,3,120,9,188,31,249,12,385,11,464,31,577,3,699,0],
 [110,4,0],[160,-6,0],[212,-26,0,.16],[294,-77,0,1],[357,-80,0,1],[427,-52,0,.38],[531,-15,0],[705,0,0]);
take(4,[0,33,3,78,27,163,28,225,29,286,17,386,30,509,21,656,31,829,0],
 [65,4,0],[111,-9,16],[186,-26,31,.08],[246,-42,21,.44],[306,-65,6,.87],[342,-84,0,1],[464,-72,0,.72],[565,-51,0,.33],[699,-14,0],[886,0,0]);
take(5,[0,52,3,111,21,168,13,224,9,297,16,435,14,536,11,653,30,799,31,944,0],
 [65,5,0],[119,4,0],[209,-20,0,.21],[286,-61,3,.82],[329,-73,6,1],[395,-70,8,.91],[497,-53,0,.61],[592,-39,0],[760,-6,0],[916,0,0]);
take(6,[0,44,1,88,24,171,3,228,12,300,10,435,9,513,24,651,1,754,0],
 [103,2,0],[150,-4,0],[207,-22,0,.22],[281,-68,0,.93],[337,-72,0,1],[397,-71,0,.76],[486,-38,0,.57],[570,-10,0],[715,0,0]);
take(7,[0,48,1,103,18,165,24,295,20,384,24,458,20,543,24,615,20,760,19,874,31,1020,0],
 [117,4,0],[174,-7,0],[322,-11,0],[415,-2,0],[491,-9,0],[556,1,0],[638,-10,0],[835,0,0]);
take(8,[0,42,3,99,9,183,14,279,15,416,11,526,30,688,3,838,31,985,0],
 [91,3,0],[148,-5,0],[213,-25,0,.32],[283,-57,0,.76],[320,-76,0,1],[427,-70,0,.86],[498,-56,0,.45],[571,-41,0],[669,-24,0],[783,-5,0],[928,0,0]);
take(9,[0,42,3,94,21,144,31,195,13,259,12,303,13,409,10,481,15,562,30,667,31,775,3,924,0],
 [74,4,0],[143,4,0],[187,-13,5,.06],[265,-63,8,.86],[323,-74,2,1],[397,-66,0,.92],[473,-58,0,.61],[558,-30,0],[681,-6,0],[825,0,0]);
take(10,[0,49,3,102,4,154,9,225,14,322,10,422,17,578,30,679,31,780,3,928,1,1051,0],
 [104,5,0],[153,-7,0],[209,-29,0,.21],[266,-46,0,.53],[324,-74,0,1],[388,-64,0,.81],[469,-75,0,1],[540,-68,0,.74],[630,-43,0,.57],[740,-8,0],[901,0,0]);
take(11,[0,45,3,80,18,148,19,206,27,261,26,410,29,509,30,682,31,843,0],
 [113,6,0],[148,2,0],[220,-18,5,.2],[297,-67,10,.88],[332,-74,8,1],[412,-65,4,.87],[518,-41,0,.39],[617,-15,0],[804,0,0]);
take(12,[0,59,2,140,18,288,22,761,24,914,32,1193,1,1406,0],[137,0,0],[536,0,0],[1233,0,0]);
take(13,[0,56,1,103,18,159,24,227,20,427,4,523,5,742,6,921,4,1089,3,1245,0],
 [90,2,0],[154,4,0],[237,-6,0],[357,-9,0],[456,-3,0],[645,-2,0],[886,-2,0],[1161,0,0]);
take(14,[0,28,21,70,27,126,28,214,29,283,17,327,30,554,21,662,8,776,3,909,31,1125,0],
 [46,3,0],[103,-9,31],[169,-28,61,.07],[199,-41,55,.19],[249,-55,38,.41],[296,-72,15,.89],[329,-88,0,1],[528,-84,0,.96],[632,-67,0,.57],[724,-41,0,.38],[794,-18,0],[976,0,0]);
take(15,[0,96,1,198,18,321,24,428,25,1120,26,1419,25,1763,26,2134,25,2420,26,2642,25,2916,28,3006,30,3179,31,3347,32,3540,1,3673,0],
 [171,2,0],[298,0,0],[420,0,7],[710,-4,25],[1034,-5,31],[1251,-10,27],[1450,-6,30],[1736,-3,34],[1904,-10,30],[2050,-19,21],[2178,-12,26],[2452,-7,23],[2699,-4,25],[2841,-2,22],[2930,-1,15],[3040,0,0],[3381,0,0]);
take(16,[0,64,3,145,4,268,5,910,4,1098,3,1256,1,1417,0],[208,-3,0],[936,-3,0],[1303,0,0]);
take(17,[8,42,7,219,31,289,8,432,3,551,31,708,0],[76,13,4],[124,12,3],[198,8,0],[253,6,0],[402,3,0],[677,0,0]);
take(18,[0,84,2,141,18,335,24,679,1,830,32,1038,1,1206,0],[152,-2,0],[612,0,0]);
take(19,[0,121,1,279,24,478,18,652,32,833,27,1022,25,1283,33,1935,25,2121,31,2228,32,2542,1,2678,0],
 [227,0,0],[724,0,0],[893,0,5],[1111,0,18],[1390,0,24],[1669,0,21],[1895,0,24],[2032,0,11],[2142,0,0],[2614,0,0]);
take(20,[8,56,7,222,31,338,8,509,3,601,34,1187,35],
 [99,10,2],[147,13,0],[221,8,0],[407,4,0],[570,0,0],[866,-1,0],[1170,-1,0],[1219,-4,0]);
take(21,[0,41,2,93,18,170,24,300,23,870,24,993,32,1132,1,1278,0],[100,0,0],[1042,0,0]);
take(22,[6,242,5,468,4,619,3,762,1,918,0],[58,8,0],[129,7,0],[281,3,0],[629,0,0]);

const feelerFrames=new WeakMap();
const feelerMasks=[
 [
  [[20,146,'M8 146H28L36 124L48 107L65 86L91 65L122 47H147V20H8Z'],[40,137,'M31 137H52L73 119L132 99L175 77L197 74V43L151 42L125 49L102 60L80 74L65 88L54 104L39 121Z']],
  [[31,112,'M19 112H41L57 83L92 62L132 36L164 29V0H19Z'],[56,109,'M43 109H67L96 95L155 83L233 64V28L165 29L129 45L92 62L57 83Z']],
  [[14,149,'M0 149H20L32 119L56 96L91 74L132 66V32H0Z']]
 ],[
  [[22,104,'M14 104H27L32 84L50 57L79 33L125 19V0H14Z'],[33,100,'M27 100H37L56 89L89 69L124 54L165 42V21L121 20L85 32L50 57L32 84Z']],
  [[22,102,'M12 102H28L37 76L52 55L86 32L122 23V0H12Z'],[34,102,'M28 102H42L91 74L157 54L172 47V26L120 24L86 32L52 55L37 76Z']],
  [[10,128,'M0 128H16L17 111L24 96L32 90L40 84L49 78L58 72L67 66L81 60L107 56L124 56V34H0Z']]
 ]
];
function antennae(g,s,frame,ox,oy,w,h){
 const {rad,k,t}=s;
 const masks=feelerMasks[+rad][k];
 if(!masks){g.drawImage(frame,ox,oy,w,h);return}
 let cache=feelerFrames.get(frame);
 if(!cache){
  const W=frame.width,H=frame.height,base=mkcanvas(W,H),b=base.getContext('2d');
  b.drawImage(frame,0,0);
  const parts=masks.map(([x,y,d])=>{
   const mask=new Path2D(d);
   const lay=mkcanvas(W,y+2),c=lay.getContext('2d');
   c.save();c.clip(mask);c.drawImage(frame,0,0);c.restore();
   // A short inset at the rigid pivot sits behind the fully opaque root.
   c.drawImage(frame,x-1,y,2,2,x-1,y,2,2);
   b.save();b.globalCompositeOperation='destination-out';b.fillStyle='#000';b.fill(mask);b.restore();
   return {lay,x,y}
  });
  cache={base,parts};feelerFrames.set(frame,cache)
 }
 const phase=t*(Math.PI*2/4600),sx=w/frame.width,sy=h/frame.height;
 cache.parts.forEach(({lay,x,y},j)=>{
  const a=.0523*Math.sin(phase*2+.18-j*.63)*(.82+.18*Math.cos(phase));
  g.save();g.translate(ox+x*sx,oy+y*sy);g.rotate(a);
  g.drawImage(lay,-x*sx,-y*sy,w,lay.height*sy);g.restore()
 });
 g.drawImage(cache.base,ox,oy,w,h)
}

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
 if(!i)k=poseAt([0,677,1,1094,0,1659,2,1788,0,2713,1,3141,0,3995,2,4112,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:98,3:94,4:84,5:87,6:90,8:86,9:84,10:89,11:92,14:83}[i]||100);
 const x=mix(X+dx,p.width/2+edge,f),y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,rx,ry,lift,f}
}
const frames=new Map();
function frameCanvas(p){
 if(!frames.has(p)){
   const [a,b,w,h]=p.rect,cv=mkcanvas(w,h),ct=cv.getContext('2d');
   ct.drawImage(images[p.src],a,b,w,h,0,0,w,h);frames.set(p,cv)
 }
 return frames.get(p)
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
  ct.fillStyle=q.rad?'#56fcecbc':'#f255ffbc';ct.fillRect(0,0,w,h);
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
 if(!i&&s.k<3){antennae(g,s,frameCanvas(p),x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);return}g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}
const palettes=[['#ffffff','#fff1ff','#f0bcff','#bd68ff','#5340b8','#22154a'],['#ffffff','#eefff5','#a1fff3','#27dfde','#1476a3','#130f37']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#ffd06e':'#a1acff',alloy=rad?'#fff7c6':'#ffd7ff',mist=rad?'#96f4ff':'#ced2ff',gold=rad?'#ffdb85':'#ffcc7c';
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

// Curved light effects are drawn in front of and behind each whole figure.
const ivory='#fff4cc',honey='#ffca52',cyan='#abfaff';
function painted(lineFn,weight,color,a=1,cap='round',steps=36){
 if(a<.001||weight<.02)return;
 g.save();g.globalAlpha*=C(a);g.lineCap=cap;g.lineJoin='round';g.lineWidth=weight;g.strokeStyle=color;
 g.beginPath();for(let j=0;j<=steps;j++){let v=j/steps;g.lineTo(...lineFn(v))}g.stroke();g.restore()
}
function crescent(A,B,r,angle,a,tint=gold){
 local(A,B,a,()=>{
   path('M.44 -.927C-.61 -1.29 -1.55 .05 -.51 .86Q-.05 1.15 .63 .8C-.23 .81 -.51 -.54 .44 -.927Z',tint,ivory,.045);
   path('M.35 -.925Q-.93 -.86 -.79 .28Q-.8 -.54 .35 -.925Z',white)
 },r,angle)
}
function wingLight(a=0){
 if(under||t<0&&i===22||rad&&k===23)return;
 const [uX,uY,tilt]=p.ellipse||[.102,.056,-.23];
 const d=i===20?1-R(t,526,1401):1;
 const u=TAU*(t/4600)+(i===0?0:t*.0016);
 if(d<.001)return;
 local(rx,ry,d,()=>{
  g.scale(p.width,p.height);g.rotate(tilt);g.scale(uX,uY);
  glow(0,0,1.28,fire,.21+.38*a);glow(0,0,.37,ivory,.36+.58*a);
  for(let j=0;j<2;j++){
   let angle=u+j*PI;
   const arm=q=>[cos(angle-q*3.86)*(.12+.85*q),sin(angle-q*3.86)*(.12+.85*q)];
   painted(arm,.116,light,.31+a*.24,'round',17);
   painted(q=>arm(q*.7),.064,hot,.7,'round',17);
   let [xx,yy]=arm(.82);star(xx,yy,.167+.12*a,.86,white,.24-angle);
   for(let j=0;j<5;j++){
    const ph=angle-j*.64,rr=.27+j*.158;
    ball(rr*cos(ph),rr*sin(ph),j%2===0?.035:.061,col(j%2?gold:white,.65))
   }
  }
  star(0,0,.26+.09*cos(u*3)+a*.39,.95,ivory,.05)
 });
 if(a>.03){glow(rx,ry,22*z,light,.39*a);star(rx,ry,12*z,a,white,.19);star(rx,ry,10*z,.86*a,gold,-.49)}
}
function shoot(trace,at,land,scale=1,tint=light,tip='star'){
 const q=C((t-at)/(land-at)),a=pulse(t,at,at+31,land-15,land+42);
 if(a<.004)return;
 const [A,B]=trace(q);
 if(under){glow(A,B,19*scale,tint,.6*a);return}
 ribbon(trace,q,.79,4.2*scale,tint,a,.03);ribbon(trace,q,.63,1.4*scale,ivory,a,.83);
 for(let j=1;j<6&&q>j*.086;j++){let [xx,yy]=trace(q-j*.086);star(xx,yy+sin(j*4.1+at)*4,scale*(3-j*.44),a,hot,j*.3)}
 if(tip==='moon')crescent(A,B,10*scale,t*.008,a,tint);
 else{glow(A,B,13*scale,tint,.82*a);star(A,B,8*scale,a,hot,t*.007);star(A,B,6*scale,a,white,.67+t*.007)}
}
function barrier(amount,H=1,flash=0){
 if(amount<.01)return;
 const xx=x-60*z,yy=y-47*z;
 if(under){
   glow(xx+13,yy,71*z,fire,.51*amount);
   glow(xx-7,yy,38*z,gold,flash*.54);return
 }
 local(xx,yy,amount,()=>{
  const grad=g.createLinearGradient(-27,0,28,0);
  grad.addColorStop(0,col(hot,.82));grad.addColorStop(.21,col(fire,.45+flash*.25));
  grad.addColorStop(.62,col(edge,.38));grad.addColorStop(1,col(light,0));
  path('M15 -54Q-57 0 15 54Q41 0 15 -54Z',grad);
  path('M15 -54Q-57 0 15 54Q-26 0 15 -54Z',col(light,.5),gold,1.45);
  path('M14 -53Q-53 0 14 53',null,white,.9);
  for(let m of [-1,1]){
    local(0,0,1,()=>{
      g.scale(1,m);
      path('M-18 2Q-18 29 14 52Q-3 23 15 0Q-3 14 -18 2Z',col(fire,.31),col(gold,.72),.91);
      path('M-16 3Q-3 7 7 4Q-7 13 -8 21Q-13 13 -16 3Z',col(light,.47),gold,.78)
    });
    for(let j=0;j<4;j++){const a=(j+.5)*.198+.12;star(-23+36*a*a,m*a*54,3+sin(t*.011+j),.92,white,.31)}
  }
  path('M-19 -15L-10 0L-19 15L-28 0Z',edge,ivory,1.17);
  path('M-19 -10L-13 0L-19 10L-25 0Z',fire,gold,.62);
  star(-19,0,7+2*sin(t*.01),1,white)
 },z*H*(.32+.68*amount))
}
function rings(A,B,at,length,r=1,tint=light){
 const q=C((t-at)/length),a=sin(PI*Math.sqrt(q)),m=(1-(1-q)**2)*r;if(a<.002)return;
 if(under){
  local(A,B,a,()=>{g.scale(1,.183);
   ring(0,0,99*m,99*m,tint,5.3);ring(0,0,95*m,95*m,hot,1.42);
   for(let j=0;j<10;j++){
    const th=j*TAU/10+t*.002;
    ring(0,0,88*m,88*m,gold,1.9,th,th+.43)
   }
  })
 }else{
   for(let j=0;j<8;j++){let d=j*TAU/8+.15;star(A+cos(d)*99*m,B+sin(d)*18*m,4.1*r,a,white,.21)}
 }
}
function cure(A,B,sz,a,hue=gold){
 local(A,B,a,()=>{
  glow(0,0,17,hue,.8);
  path('M-2 -7L2 -7L2 -2L7 -2L7 2L2 2L2 7L-2 7L-2 2L-7 2L-7 -2L-2 -2Z',hue,ivory,.98);
  path('M-1 -6L1 -6L1 -1L6 -1L6 1L1 1L1 6L-1 6L-1 1L-6 1L-6 -1L-1 -1Z',white)
 },sz)
}
function rise(A,B,at,len,n,r,hue){
 if(under)return;
 for(let j=0;j<n;j++){
   let u=C((t-at-201*prng(j+46))/len);if(!u||u===1)continue;
   let a=sin(PI*u),xx=A+(j%2?-1:1)*(r*(.83+.34*prng(109+j))+6*sin(u*5+j)),yy=B-74*u-12*prng(j+51);
   if(j%3)star(xx,yy,2.5+prng(j+51)*4,a,j%2?ivory:hue,u*1.4);
   else cure(xx,yy,.7+.41*prng(j+45),a,hue)
 }
}

// A breaking wave rolls left from the caster. The luminous foam lands at +2050.
function crest(A,B,r,a,breaking){
 const shade=rad?'#135880':'#483aa1',mid=rad?'#189ec6':'#7d58ec',spray=rad?'#94fff1':'#ffbee5',tonic=rad?'#00daa4':'#c68efe';
 local(A,B,a,()=>{
  const v=t*.006;
  const F=g.createLinearGradient(-5,-122,20,5);F.addColorStop(0,ivory);F.addColorStop(.083,spray);F.addColorStop(.27,tonic);F.addColorStop(.62,mid);F.addColorStop(1,shade);
  const shape='M-48 0C-24 -9 4 -7 6 -40C9 -70 -19 -78 -41 -59C-44 -93 -4 -120 33 -102C81 -78 82 -15 178 -1L187 5L-48 5Z';
  const line1='M-41 -59C-24 -101 18 -92 23 -59C28 -25 -1 -5 -43 -1C6 -11 -10 -13 4 -38C15 -69 -24 -74 -41 -59Z';
  path(shape,F,light,1.2);path(line1,col(shade,.82));
  path('M-40 -57C-30 -93 28 -115 38 -55Q41 -22 97 -3C22 -13 56 -71 13 -83Q-20 -91 -40 -57Z',col(light,.65));
  path('M-10 -2C31 -17 25 -40 24 -59Q39 -23 9 -9L40 -19L31 -9L63 -10L89 0Z',col(mist,.49));
  path('M15 -93C64 -87 66 -14 151 -5Q66 -11 40 -71Q24 -91 15 -93Z',col(white,.65));
  path('M110 -6C77 -11 48 -35 35 -68C70 -16 93 -28 124 -15L112 -15L142 -7Z',col(cyan,.52));
  g.save();g.clip(new Path2D(shape));
  for(let j=0;j<22;j++){
   let h=j*.913/22,ph=v*.6+j*2.5;
   let f=q=>[curve(-36+28*h,18+h*30,26+102*h,q)+sin(q*9+ph)*2,curve(-78-22*h,-117+6*h,-1,q)+sin(ph)*4];
   let start=mod(t/1103+j*.79,1);
   painted(q=>f(mix(start,Math.min(1,start+.24),q)),j%3?.72:1.46,j%4?light:white,.67);
  }
  for(let j=0;j<25;j++){
   const q=mod(prng(j+2)-t/1463,1),xx=10+prng(j+91)*78-11*sin(4*q+j*3),yy=-100*q;
   star(xx,yy,prng(j+56)*3.1+1,.93,j%2?gold:white,.11+j)
  }
  g.restore();
  // foam fingers and translucent crest
  path('M-46 -49C-51 -65 -48 -76 -40 -87L-42 -78C-37 -94 -26 -109 -9 -111L-13 -106C5 -118 32 -110 42 -101L38 -100Q63 -90 76 -61Q55 -85 44 -81Q21 -106 -8 -92L-1 -91Q-28 -90 -33 -72L-32 -80Q-44 -68 -46 -49Z',spray,hot,1.09);
  path('M-43 -62Q-43 -91 -25 -96C-17 -114 20 -113 38 -100C17 -106 6 -105 -8 -102Q-27 -101 -43 -62Z',white);
  path('M-39 -65C-36 -73 -30 -81 -24 -78L-27 -75Q-20 -80 -15 -76C-25 -76 -26 -64 -32 -67Q-33 -63 -39 -60Z',white);
  for(let j=0;j<22;j++){
   let q=mod(prng(j+23)+t*.0012,1),xx=-43+104*q,yy=-67-42*Math.sin(PI*(q+.019))+sin(3*v+j)*2;
   let mult=prng(j+916);
   ball(xx,yy,1.5+3.1*mult,j%3?spray:white);ball(xx-1,yy-1,1.3+mult,white);
  }
  for(let j=0;j<25;j++){
   let q=mod(prng(j+3)+.002*t,1),xx=-19-q*(24+35*prng(j+4)),yy=-91-sin(q*PI)*(5+25*prng(j+89))+q*q*38;
   ball(xx,yy,(.68+prng(j+12)*2.02)*(1-q*q),j%3?white:spray);
   if(j%6===0)star(xx,yy,5*sin(q*PI),1,ivory,.2)
  }
  crescent(15,-51,15,v*.22,.94,ivory);
  star(11,-51,7,.95,white,.22);
  path('M-60 -1Q-27 2 -13 -8L-19 -3L-1 -10C-7 -3 44 -4 67 -6Q126 0 148 -4Q176 1 196 1C135 10 2 4 -60 -1Z',light);
  path('M-43 0Q6 -3 52 -2L31 1L93 2Q128 -2 166 2L66 4Z',white);
 },r)
}
if(i===15){
 const chargeUp=pulse(t,132,648,1487,2089),water=pulse(t,336,742,3022,3387);
 const comeback=pulse(t,2190,2544,2937,3209);
 const ax=214-116*R(t,736,2049)-52*R(t,2049,2520);
 const amount=pulse(t,605,1089,2079,2490),sz=.04+1.14*R(t,603,1377)-.88*R(t,1888,2244);
 if(under){
  local(180,150,water,()=>{
   const m=g.createLinearGradient(0,-6,0,67);m.addColorStop(0,col(fire,.42));m.addColorStop(.27,col(edge,.41));m.addColorStop(1,col(dark,.12));g.fillStyle=m;g.fillRect(-230,-2,460,75);
   for(let j=0;j<49;j++){
    const q=prng(773+j),u=mod(prng(j+65)+t*.00012,1);
    let xx=(.5-u)*462,yy=q*q*63;ray(xx,yy,xx+7+23*q,yy,.55+q,j%3===0?light:white,.35*(1-q))
   }
  });
  glow(rx,ry,76,fire,.55*(chargeUp+comeback));
  for(let j=0;j<25;j++){
   let u=mod(t*.00067+prng(724+j),1),ph=t*.0016+j*2.4,xx=251+cos(ph)*(57+11*sin(4*u)),yy=148-u*143;
   let a=water*sin(PI*u),b=1.4+3.1*prng(j+92);
   if(j%2){ring(xx,yy,b,b,col(light,a),.78);ball(xx-b*.31,yy-b*.46,b*.31,col(white,a))}else star(xx,yy,b,a,hot,.23)
  }
  if(amount>.01)glow(ax,77,95,fire,.74*amount)
 }
 if(t<1060){
  for(let j=0;j<6;j++){
    let d=TAU*j/6+t*.002,r=61*(1-R(t,315+j*40,876+j*28))+8;
    let A=rx+r*cos(d),B=ry+r*.72*sin(d);
    if((sin(d)<0)===under) {
     star(A,B,3.8,chargeUp,ivory,d);if(j%2===0)crescent(A,B,7,d,chargeUp*.82)
    }
  }
 }
 if(!under&&amount>.002){
  g.save();g.translate(ax,150);
  g.scale(1-.18*R(t,1881,2209),1-.34*R(t,1862,2142));
  // Keep the far end of the current behind the casting paws.
  const len=Math.min(1,Math.max(.52,(x+18-ax)/(192*sz)));
  g.scale(len,1);crest(0,0,sz,amount,R(t,1822,2090));g.restore()
 }
 if(t>=1940&&t<2750){
  const u=R(t,1940,2750),boom=pulse(t,1942,2062,2125,2721);
  if(!under){
   for(let j=0;j<33;j++){
    let ph=j*2.4+prng(j+9),q=prng(211+j),yy=139-(.43+q)*65*sin(PI*u)+22*u*u,xx=92+cos(ph)*(27+77*q)*u;
    spark(xx,yy,Math.atan2(-cos(PI*u)*87,cos(ph)*65),3+10*q,1.1+q,j%3?hot:cyan,boom);
    if(j%4===0)star(xx,yy,4.6,boom,white)
   }
   ripple(98,110,2050,1.62,1,light,561)
  }
 }
 if(t>=2160&&t<3061){
  for(let j=0;j<3;j++){
   let end=[2600,2790,2980][j],s=poseAtTime(15,end,rad);
   let trace=q=>[curve(92,155,s.rx,q),curve(131,6+44*j,s.ry,q)];
   shoot(trace,end-434,end,1.27,j===1?gold:cyan,j===1?'moon':'star')
  }
 }
 rings(251,148,397,735,.73,gold);rings(98,147,2017,643,1.21,cyan);rings(245,148,2558,724,.95,gold);rings(255,149,3020,493,.7,light);
 rise(252,136,2421,760,16,59,gold);hit(98,116,2050,1.33);
 wingLight(chargeUp*.75+comeback);
 return
}

if(i===0||t<0&&i!==22){
 wingLight(i===0?.58*(pulse(t,328,737,984,1480)+pulse(t,2400,2867,3020,3310)):0);
 if(!i&&!under)gleam(hx,hy,pulse(t,1870,2070,2140,2350),.65);
 return
}
if(i===21){
 const a=pulse(t,138,365,849,1212);
 if(under){
  glow(x,93,91,honey,.53*a);
  for(let j=0;j<36;j++){
    let q=mod(t*.0013+prng(j+37),1),xx=x+(.5-prng(j+101))*196,yy=153-122*q;
    spark(xx,yy,-1.49,2.9+prng(j+20)*10,.76,j%3?ivory:gold,a*sin(PI*q))
  }
  for(let m of [-1,1])local(x,96,.83*a,()=>{
    g.scale(m,1);
    let grad=g.createLinearGradient(0,0,0,-66);grad.addColorStop(0,col(honey,.38));grad.addColorStop(1,col(ivory,.015));
    path('M9 6C40 10 75 -17 97 -68Q38 -51 9 -10Q24 -34 29 -63Q-16 -27 9 6Z',grad,col(ivory,.78),1.52);
    path('M12 10C33 20 68 20 88 -18Q46 -2 10 -1Z',col(gold,.31),ivory,1.25);
    path('M13 5Q53 -8 97 -68M23 -3Q53 -18 76 -35M14 -1Q59 5 88 -18',null,gold,1.2);
    star(91,-62,7,1,white,.23);star(77,-12,5,1,ivory)
  },.87+.11*a,.041*sin(t*.012))
 }
 for(let j=0;j<3;j++){
   const at=380+j*200,q=C((t-at)/528),aa=pulse(q,0,.15,.48,1);
   rings(x,149,at-29,559,1.27,j===1?ivory:honey);
   if(!under&&aa>.01){
    for(let m of [-1,1]){
     let spot=84+j*16;
     local(x,spot,aa,()=>{
       let w=36+108*step(q),h=.42*w,s=m<0?PI:0;
       ring(0,0,w,h,honey,2.2,s-.65,s+.65);ring(0,0,w-4,h-2,ivory,.87,s-.58,s+.58);
       for(let b of [-1,1])star(m*w*cos(.64),h*b*sin(.64),5,1,ivory,.16);
       cure(m*w,-q*8,1.12,1,honey)
     })
    }
   }
 }
 rise(x,145,478,655,10,62,gold);wingLight(a);
 if(!under&&k===23)for(let [xx,yy] of [[fx,fy],[x+p.width*(rad?.224:.139),y-p.height*(rad?.581:.609)]]){glow(xx,yy,14,honey,.88*a);star(xx,yy,8.8,a,ivory,.32)}
 return
}
if(i===12){
 const q=poseAtTime(12,500,rad);
 for(let j=0;j<7;j++){
  let m=j-3,xx=q.rx+37*m-21,yy=-7+abs(m)*3,fin=470+j*40;
  const trace=a=>[curve(xx,q.rx+m*28,q.rx,a),curve(yy,q.ry*.77,q.ry,a)];
  shoot(trace,fin-414,fin,.92,j%2?mist:fire)
 }
 if(under){
  let a=pulse(t,144,389,705,1078);glow(x,y-36,72,fire,a*.65);
  for(let j=0;j<6;j++){
   let a0=j*PI/3+t*.0018,r=64;
   join(x+r*cos(a0),88+r*sin(a0),x+r*cos(a0+PI/3),88+r*sin(a0+PI/3),trim,.82,a*.77);
   star(x+r*cos(a0),88+r*sin(a0),6,a,hot,.43)
  }
 }else{
  ripple(q.rx,q.ry,471,.72,1,light,339);
  gleam(rx,ry,pulse(t,396,495,579,744),1.3);
  for(let j=0;j<3;j++){
    const u=C((t-622-j*84)/520);
    local(x+71,136-69*u,sin(PI*u),()=>{
     path('M2 -11L-8 1L-1 1L-5 11L8 -3L1 -3L6 -11Z',gold,dark,1);
     path('M3 -9L-6 0L1 0L-3 7L5 -2L0 -2Z',hot)
    },.79)
  }
 }
 rings(x,149,477,697,.84,light);rise(x-23,147,566,652,6,47,aqua);wingLight(pulse(t,316,470,650,952));return
}
if(i===18){
 rings(x,148,446,589,.86,aqua);
 if(under)glow(x,109,69,aqua,.56*pulse(t,284,456,621,906));
 rise(x,144,255,778,13,44,aqua);wingLight(pulse(t,252,484,563,809));return
}
if(i===16||i===22){
 let a=i===16?pulse(t,43,281,864,1245):1-R(t,273,691),push=i===22?pulse(t,-12,26,46,259):0;
 const xx=x-79*z,yy=y-47*z;
 barrier(a,1,push);wingLight(a*.78);
 if(i===22){
  if(!under)slash(xx-21,yy,-26,.22,.78);
  if(t<=12&&!under){let u=R(t,-213,4);spark(xx-86+u*86,yy-4,0,32,4,gold,u)}
  hit(xx,yy,0,1.16);
  if(!under){fragments(xx,yy,24,.74,8);ripple(xx,yy,0,.89,.53,light,342)}
 }
 return
}
if(i===17||i===20){
 const a=i===17?pulse(t,0,25,65,221):pulse(t,0,41,82,279);
 if(under)glow(cx,cy,53,'#ff789a',a*.5);
 else{
   if(i===17)claw(213,96,7,.96,.74);
   if(i===20){
    let u=R(t,415,1617);
    for(let j=0;j<21;j++){
      let v=mod(t*.0012+prng(j+33),1);
      star(x+sin(2.4*j)*62,139-52*v,1.9+prng(j)*2.1,sin(v*PI)*sin(u*PI),j%2?trim:light,.32)
    }
   }
 }
 hit(220,106,0,i===17?.87:.64);if(i===20&&under)blastRing(x,150,1179,.63);
 wingLight();return
}
if(i===19){
 const a=pulse(t,580,1286,1775,2159);
 if(under){
  glow(x,y-65,85,fire,.68*a);
  local(x,y-54,a,()=>{
   const grad=g.createLinearGradient(0,-57,0,63);grad.addColorStop(0,col(hot,.93));grad.addColorStop(.45,col(light,.82));grad.addColorStop(1,col(edge,.41));
   for(let s of [1,-1]){
    g.save();g.scale(s,1);
    const scale=.43+.57*a+.06*cos(t*.014);g.scale(scale,1);
    path('M0 7Q21 -59 106 -69C106 -8 90 6 65 8Q90 13 93 46C54 66 18 44 0 7Z',grad,gold,1.8);
    path('M14 6Q58 -38 106 -69Q81 -4 14 6M25 11Q69 19 90 45Q41 42 25 11',col(edge,.48),ivory,1.22);
    path('M24 -6Q59 -55 104 -67Q50 -31 24 -6',col(dark,.41),hot,.64);
    crescent(74,-29,12,.5,1,ivory);star(81,-31,4.8,1,white);
    star(66,30,10,.94,ivory);
    star(106,-68,10,1,white,t*.002);
    g.restore()
   }
  },.84+.16*a);
  for(let j=0;j<37;j++){
    let phase=mod(t*.00083+prng(j+52),1);
    let u=x+sin(j*2.4)*(68+prng(j+66)*62),v=156-164*phase;
    star(u,v,2+prng(j)*4.5,sin(phase*PI)*a,j%3===0?gold:hot,j*.39+phase*.78)
  }
 }
 rings(x,149,848,764,1.05,trim);rings(x,149,2083,558,.86,light);
 wingLight(a*.91);return
}
const windup=pulse(t,60,143,213,487);
wingLight(windup*.74);
if(i===7){
 const a=poseAtTime(i,209,rad);
 for(let j=0;j<3;j++){
  const at=340+155*j,begin=at-213,q=C((t-begin)/213),over=C((t-at)/240),str=pulse(t,begin-41,begin+37,at,at+206);
  if(str>.01){
   let u=mix(a.hx-2,98,q)-over*24,v=curve(a.hy,68+13*j,100,q),h=11+22*q+7*over;
   if(under)glow(u,v,h*1.38,fire,.78*str);
   else local(u,v,str,()=>{
     g.scale(.47,1);g.rotate(-.12);
     ring(0,0,h,h,j===1?gold:fire,5.1);
     ring(0,0,h,h,hot,1.61);
     ring(0,0,h*.8,h*.8,light,.97);
     for(let n=0;n<5;n++){
      const theta=n*TAU/5+t*.009;
      star(h*cos(theta),h*sin(theta),5,1,ivory,theta)
     }
   })
  }
  hit(101,100,at,j===2?.91:.65);if(!under)ripple(97,100,at,.93,.64,j===1?gold:light,300)
 }
 return
}
if(i===2){
 const a=pulse(t,37,127,155,250),beam=pulse(t,133,268,380,475),q=R(t,155,340);
 charge(hx,hy,a,.68);
 if(!under){
  const u=mix(hx,100,q),v=mix(hy,97,q);
  for(let [w,n] of [[20,edge],[11,fire],[5,light],[2,white]])ray(hx,hy,u,v,w*beam,n,beam*(w>14?.62:1));
  for(let d of [-1,1]){
   const line=l=>[mix(hx,u,l),mix(hy,v,l)+sin(l*13+t*.016)*d*8*sin(l*PI)];
   painted(line,1.17,d===1?gold:mist,beam);
   for(let j=0;j<3;j++){let [A,B]=line(mod(t*.004+j*.333,1));star(A,B,4,beam,hot,.2)}
  }
  gleam(hx,hy,beam,1.15);gleam(u,v,beam,1.29);ripple(100,99,339,1.14,.68,light,302)
 }
 hit(102,99,340,1.04);return
}
if(i===13){
 const g0=poseAtTime(13,171,rad);
 for(let j=0;j<3;j++){
  const curvePath=q=>[curve(g0.rx,165,102,q),curve(g0.ry,16+57*j,98,q)];
  shoot(curvePath,116+j*26,340+j*15,j===1?1.42:.75,j===1?gold:light,'moon')
 }
 const on=pulse(t,311,520,896,1188);
 barrier(on,.97,pulse(t,471,542,562,771));hit(101,99,340,1.06);
 if(!under)ripple(101,99,340,1.09,.86,gold,322);
 if(t>415&&t<1000){
  for(let j=0;j<3;j++){
   const a=C((t-415-j*61)/440);
   if(!under)local(x+70,135-66*a,sin(PI*a),()=>{
     path('M-11 5L0 -2L11 5L11 -1L0 -8L-11 -1Z',gold,ivory,1)
   },.73)
  }
 }
 return
}
const contact=poseAtTime(i,340,rad),px=contact.fx,py=contact.fy,u=pulse(t,116,232,339,482);
if(i===1){
 wind(152,345,.62);
 if(!under){
  const v=R(t,261,478),a=pulse(t,230,330,390,579);
  crescent(px,py+5,18+14*a,-1+2*v,a,gold);
  claw(px-4,py,332,.46,.94);
  for(let j=0;j<5;j++){
    const q=R(t,312+j*23,544+j*23);
    star(px+7-54*q,py-38*sin(q*2.4+j*.31)+12,5,1.2*sin(PI*q),j%2?ivory:mist,j)
  }
 }
 hit(px,py,340,.97);return
}
if(i===11){
 wind(113,368,1.37,145);
 const a=pulse(t,152,227,358,513);
 if(!under){
   local(fx,fy,a,()=>{
    crescent(0,0,26,-.48,.92,light);
    ring(0,0,29,29,col(hot,.9),1.8,.74,4.19);
    star(-16,2,7.4,1,white)
   },a,.47+sin(t*.02)*.43);
   ripple(px,py,340,1.31,.51,light,449);
   ripple(px,py,425,1.26,.44,trim,393)
 }
 hit(px,py,340,1.13);return
}
if(i===3){
 wind(160,300,.44,79);
 if(!under){gleam(fx,fy,u,.7);slash(px,py,340,.17,.63)}
 hit(px,py,340,.7);return
}
if(i===4||i===14){
 let r=i===14?1.42:1,A=112;
 wind(108,342,r*.77,133);scour(A,148,340,r);
 if(under){
   const v=pulse(t,87,240,294,364);
   for(let j=-4;j<=4;j++){
     const e=prng(j+91);
     spark(124+j*8+(t-291)*-.4,69+e*77,-.86,33*e,1.85,j%2?light:hot,v)
   }
   splitFloor(A,148,340,r);
   if(i===14)blastRing(A,147,493,1.38)
 }else{
   if(i===14)bolt(A-8,29,A,140,tick,light,2.28,pulse(t,249,301,361,463));
   slash(121,113,328,-.65,r*.9);fragments(A,137,364,r,12)
 }
 hit(A,127,340,1.08*r);return
}
if(i===5){
 wind(137,316,.76);
 if(!under){
   slash(px+5,96,331,1.23,1.19,true);slash(px-11,95,366,1.14,1.05,true);
   bolt(105,144,89,57,tick,trim,1.21,pulse(t,321,359,393,542))
 }
 hit(px,py+21,340,1.07);return
}
if(i===6){
 if(!under){gleam(fx,fy,u,.7);ripple(px,py,340,.78,1,mist,293)}
 hit(px,py,340,.76);signalDrain(356,855);return
}
if(i===8){
 wind(141,327,.65);claw(107,112,340,-.74,1.05);
 if(!under)slash(104,110,317,-.67,1.26);
 hit(106,111,340,.95);return
}
if(i===9){
 wind(135,413,1.31,167);
 if(!under){
   let a=pulse(t,241,314,381,526);
   for(let j=-2;j<=2;j++){
    spark(113+sin(j*2)*13,102+j*8,-.094,98-abs(j)*14,1.49,j%2?trim:hot,a)
   }
   gleam(102,110,a,1.65)
 }
 hit(105,108,340,1.01);return
}
if(i===10){
 wind(157,352,.69);splitGuard(116,101,340,1.24);
 if(!under){slash(111,98,341,.88,.94);slash(103,117,468,-.97,1.15)}
 hit(111,98,340,.78);hit(105,119,468,1.02)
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
  const shade=g.createLinearGradient(0,165,0,200);shade.addColorStop(0,'#120f3300');shade.addColorStop(1,'#0c1128bb');g.fillStyle=shade;g.fillRect(0,165,360,35);g.restore()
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
