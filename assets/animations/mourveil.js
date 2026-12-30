// Mourveil • Standard and Radiant battle animation
window.ScanbornRemakes.register('Mourveil', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Hover","rect":[0,0,350,396],"pad":5,"width":107,"height":102,"hand":[-37.449999999999996,-61.199999999999996],"tip":[23.539999999999996,-77.52],"core":[-3.21,-48.96],"crest":[-26.75,-80.58]},
  {"src":"std1","name":"Breeze","rect":[350,0,369,398],"pad":5,"width":109,"height":102,"hand":[-35.97,-62.22],"tip":[21.799999999999994,-77.52],"core":[-3.27,-48.96],"crest":[-25.069999999999997,-80.58]},
  {"src":"std1","name":"Blink","rect":[719,0,364,377],"pad":5,"width":109,"height":102,"hand":[-37.059999999999995,-61.199999999999996],"tip":[16.35,-77.52],"core":[-3.27,-48.96],"crest":[-27.25,-82.62]},
  {"src":"std1","name":"Dip","rect":[0,398,360,355],"pad":5,"width":107,"height":98,"hand":[-48.15,-55.86000000000001],"tip":[22.469999999999995,-78.4],"core":[-3.21,-47.04],"crest":[-36.379999999999995,-73.5]},
  {"src":"std1","name":"Draw","rect":[360,398,366,409],"pad":5,"width":105,"height":104,"hand":[-32.55,-93.60000000000001],"tip":[16.800000000000004,-84.24000000000001],"core":[-3.15,-49.92],"crest":[-16.799999999999997,-81.12]},
  {"src":"std1","name":"Drive","rect":[726,398,390,351],"pad":5,"width":123,"height":89,"hand":[22.140000000000008,-49.84],"tip":[20.910000000000004,-72.09],"core":[-3.69,-42.72],"crest":[-49.2,-64.08]},
  {"src":"std1","name":"Lash","rect":[0,807,432,392],"pad":5,"width":129,"height":94,"hand":[-58.050000000000004,-71.44],"tip":[28.379999999999995,-77.08000000000001],"core":[-3.8699999999999997,-45.12],"crest":[-15.479999999999999,-74.26]},
  {"src":"std1","name":"Jab","rect":[432,807,402,396],"pad":5,"width":119,"height":95,"hand":[-53.550000000000004,-63.64999999999999],"tip":[27.369999999999997,-75.05],"core":[-3.57,-45.6],"crest":[-17.85,-73.15]},
  {"src":"std1","name":"Sweep","rect":[834,807,421,400],"pad":5,"width":123,"height":94,"hand":[-55.35,-29.140000000000004],"tip":[27.059999999999995,-79.89999999999999],"core":[-3.69,-45.12],"crest":[-24.6,-62.97999999999999]},
  {"src":"std2","name":"Coil","rect":[0,0,327,377],"pad":5,"width":96,"height":100,"hand":[-22.08,-67],"tip":[15.360000000000003,-79],"core":[-2.88,-48],"crest":[-15.359999999999998,-78]},
  {"src":"std2","name":"Ascend","rect":[327,0,385,400],"pad":5,"width":104,"height":106,"hand":[-46.800000000000004,-97.52000000000001],"tip":[19.759999999999994,-82.68],"core":[-3.12,-50.879999999999995],"crest":[-12.48,-82.68]},
  {"src":"std2","name":"Dash","rect":[712,0,385,341],"pad":5,"width":131,"height":86,"hand":[-48.47,-45.580000000000005],"tip":[7.8600000000000065,-64.5],"core":[-3.9299999999999997,-41.28],"crest":[-49.78,-58.48]},
  {"src":"std2","name":"Dive","rect":[0,400,396,365],"pad":5,"width":105,"height":104,"hand":[-47.25,-5.200000000000005],"tip":[18.900000000000006,-81.12],"core":[-3.15,-49.92],"crest":[-22.05,-47.839999999999996]},
  {"src":"std2","name":"Skim","rect":[396,400,411,331],"pad":5,"width":128,"height":84,"hand":[-57.6,-6.719999999999997],"tip":[14.079999999999998,-68.04],"core":[-3.84,-40.32],"crest":[-43.519999999999996,-54.6]},
  {"src":"std2","name":"Apex","rect":[807,400,378,404],"pad":5,"width":107,"height":107,"hand":[-28.89,-102.72],"tip":[14.980000000000002,-75.97],"core":[-3.21,-51.36],"crest":[-21.400000000000002,-83.46000000000001]},
  {"src":"std2","name":"Slash","rect":[0,804,408,403],"pad":5,"width":114,"height":103,"hand":[-45.6,-90.64],"tip":[19.380000000000006,-81.37],"core":[-3.42,-49.44],"crest":[-12.54,-83.43]},
  {"src":"std2","name":"Crash","rect":[408,804,388,407],"pad":5,"width":96,"height":111,"hand":[-44.160000000000004,-6.6600000000000055],"tip":[11.52,-89.91000000000001],"core":[-2.88,-53.28],"crest":[-20.160000000000004,-49.949999999999996]},
  {"src":"std2","name":"Split","rect":[796,804,428,328],"pad":5,"width":133,"height":87,"hand":[-61.18,-49.59],"tip":[14.629999999999999,-73.08],"core":[-3.9899999999999998,-41.76],"crest":[-33.25,-60.9]},
  {"src":"std3","name":"Focus","rect":[0,0,327,394],"pad":5,"width":99,"height":100,"hand":[-31.68,-61],"tip":[19.799999999999997,-77],"core":[-2.9699999999999998,-48],"crest":[-30.69,-79]},
  {"src":"std3","name":"Gather","rect":[327,0,371,402],"pad":5,"width":103,"height":103,"hand":[-45.32,-50.47],"tip":[20.599999999999994,-78.28],"core":[-3.09,-49.44],"crest":[-16.479999999999997,-84.46000000000001]},
  {"src":"std3","name":"Cast","rect":[698,0,414,395],"pad":5,"width":118,"height":97,"hand":[-48.38,-69.84],"tip":[22.419999999999995,-74.69],"core":[-3.54,-46.559999999999995],"crest":[-9.440000000000001,-79.54]},
  {"src":"std3","name":"Shroud","rect":[0,402,356,395],"pad":5,"width":102,"height":100,"hand":[-30.599999999999998,-74],"tip":[22.439999999999998,-79],"core":[-3.06,-48],"crest":[-15.300000000000002,-80]},
  {"src":"std3","name":"Brace","rect":[356,402,343,390],"pad":5,"width":100,"height":97,"hand":[-28.000000000000004,-76.63000000000001],"tip":[13,-62.08],"core":[-3,-46.559999999999995],"crest":[-15.000000000000002,-76.63000000000001]},
  {"src":"std3","name":"Unfurl","rect":[699,402,421,398],"pad":5,"width":119,"height":101,"hand":[-53.550000000000004,-69.69],"tip":[27.369999999999997,-82.82000000000001],"core":[-3.57,-48.48],"crest":[-10.710000000000003,-84.84]},
  {"src":"std3","name":"Point","rect":[0,800,389,401],"pad":5,"width":116,"height":98,"hand":[-51.04,-55.86000000000001],"tip":[23.199999999999996,-78.4],"core":[-3.48,-47.04],"crest":[-12.759999999999998,-79.38000000000001]},
  {"src":"std3","name":"Recoil","rect":[389,800,402,403],"pad":5,"width":111,"height":102,"hand":[-48.84,-57.120000000000005],"tip":[24.419999999999998,-78.54],"core":[-3.33,-48.96],"crest":[-8.880000000000003,-82.62]},
  {"src":"std3","name":"Weaken","rect":[791,800,344,403],"pad":5,"width":98,"height":95,"hand":[-24.5,-58.9],"tip":[16.660000000000004,-71.25],"core":[-2.94,-45.6],"crest":[-30.38,-72.2]},
  {"src":"std4","name":"Recover","rect":[0,0,306,401],"pad":5,"width":99,"height":101,"hand":[-27.720000000000002,-50.5],"tip":[18.809999999999995,-78.78],"core":[-2.9699999999999998,-48.48],"crest":[-30.69,-79.79]},
  {"src":"std4","name":"Poise","rect":[306,0,386,399],"pad":5,"width":108,"height":105,"hand":[-47.52,-66.15],"tip":[20.519999999999996,-79.8],"core":[-3.2399999999999998,-50.4],"crest":[-15.120000000000001,-86.10000000000001]},
  {"src":"std4","name":"Conduct","rect":[692,0,376,415],"pad":5,"width":104,"height":108,"hand":[-31.2,-103.67999999999999],"tip":[19.759999999999994,-79.92],"core":[-3.12,-51.839999999999996],"crest":[-17.68,-84.24000000000001]},
  {"src":"std4","name":"Arise","rect":[0,415,399,404],"pad":5,"width":118,"height":112,"hand":[-43.66,-105.28],"tip":[22.419999999999995,-88.48],"core":[-3.54,-53.76],"crest":[-11.799999999999997,-92.96]},
  {"src":"std4","name":"Turn","rect":[399,415,397,414],"pad":5,"width":124,"height":102,"hand":[-55.800000000000004,-71.39999999999999],"tip":[21.080000000000005,-79.56],"core":[-3.7199999999999998,-48.96],"crest":[-21.08,-81.60000000000001]},
  {"src":"std4","name":"Crest","rect":[796,415,416,414],"pad":5,"width":118,"height":106,"hand":[-51.92,-77.38],"tip":[18.880000000000003,-83.74000000000001],"core":[-3.54,-50.879999999999995],"crest":[-16.520000000000003,-90.1]},
  {"src":"std4","name":"Falter","rect":[0,829,318,416],"pad":5,"width":99,"height":93,"hand":[-26.73,-34.41],"tip":[15.840000000000003,-73.47],"core":[-2.9699999999999998,-44.64],"crest":[-31.68,-70.68]},
  {"src":"std4","name":"Kneel","rect":[318,829,355,309],"pad":5,"width":105,"height":78,"hand":[-29.400000000000002,-3.1200000000000028],"tip":[23.099999999999998,-49.92],"core":[-3.15,-37.44],"crest":[-30.450000000000003,-49.92]},
  {"src":"std4","name":"Rest","rect":[673,829,464,213],"pad":5,"width":122,"height":56,"hand":[-35.38,-12.319999999999999],"tip":[18.300000000000004,-41.44],"core":[-3.6599999999999997,-26.88],"crest":[-39.04,-21.28]}
],rad:[
  {"src":"rad1","name":"Hover","rect":[0,0,392,303],"pad":5,"width":128.4,"height":122.39999999999999,"hand":[-59.06400000000001,-80.78399999999998],"tip":[29.532,-90.576],"core":[-3.852,-58.751999999999995],"crest":[-28.247999999999998,-100.368]},
  {"src":"rad1","name":"Breeze","rect":[392,0,385,324],"pad":5,"width":130.79999999999998,"height":122.39999999999999,"hand":[-58.85999999999999,-77.112],"tip":[30.083999999999993,-90.576],"core":[-3.9239999999999995,-58.751999999999995],"crest":[-28.775999999999993,-96.696]},
  {"src":"rad1","name":"Blink","rect":[777,0,422,295],"pad":5,"width":130.79999999999998,"height":122.39999999999999,"hand":[-60.16799999999999,-80.78399999999998],"tip":[26.15999999999999,-86.904],"core":[-3.9239999999999995,-58.751999999999995],"crest":[-31.391999999999996,-100.368]},
  {"src":"rad1","name":"Dip","rect":[0,324,366,307],"pad":5,"width":128.4,"height":117.6,"hand":[-59.06400000000001,-67.03200000000001],"tip":[29.532,-89.37599999999999],"core":[-3.852,-56.44799999999999],"crest":[-41.088,-89.37599999999999]},
  {"src":"rad1","name":"Draw","rect":[366,324,383,398],"pad":5,"width":126,"height":124.8,"hand":[-56.7,-44.928],"tip":[31.5,-89.856],"core":[-3.78,-59.903999999999996],"crest":[-30.24,-88.60799999999999]},
  {"src":"rad1","name":"Drive","rect":[749,324,402,352],"pad":5,"width":147.6,"height":106.8,"hand":[14.759999999999996,-51.263999999999996],"tip":[26.568000000000005,-89.71199999999999],"core":[-4.428,-51.263999999999996],"crest":[-59.04,-74.75999999999999]},
  {"src":"rad1","name":"Lash","rect":[0,722,417,362],"pad":5,"width":154.79999999999998,"height":112.8,"hand":[-69.66,-78.96],"tip":[41.796,-86.856],"core":[-4.643999999999999,-54.144],"crest":[-15.479999999999995,-84.6]},
  {"src":"rad1","name":"Jab","rect":[417,722,402,358],"pad":5,"width":142.79999999999998,"height":114,"hand":[-65.68799999999999,-79.8],"tip":[34.27199999999999,-92.34],"core":[-4.283999999999999,-54.72],"crest":[-29.988,-87.78]},
  {"src":"rad1","name":"Sweep","rect":[819,722,419,349],"pad":5,"width":147.6,"height":112.8,"hand":[-66.42,-38.352],"tip":[30.995999999999995,-86.856],"core":[-4.428,-54.144],"crest":[-35.424,-80.088]},
  {"src":"rad2","name":"Coil","rect":[0,0,317,315],"pad":5,"width":115.19999999999999,"height":120,"hand":[-8.064,-80.39999999999999],"tip":[13.823999999999998,-91.2],"core":[-3.4559999999999995,-57.599999999999994],"crest":[-29.951999999999998,-97.2]},
  {"src":"rad2","name":"Ascend","rect":[317,0,382,377],"pad":5,"width":124.8,"height":127.19999999999999,"hand":[-57.408,-118.29599999999998],"tip":[24.959999999999994,-94.12799999999999],"core":[-3.7439999999999998,-61.05599999999999],"crest":[-26.208000000000002,-97.94399999999999]},
  {"src":"rad2","name":"Dash","rect":[699,0,394,271],"pad":5,"width":157.2,"height":103.2,"hand":[15.719999999999995,-41.28],"tip":[15.719999999999995,-87.72],"core":[-4.715999999999999,-49.536],"crest":[-64.452,-67.08]},
  {"src":"rad2","name":"Dive","rect":[0,377,379,375],"pad":5,"width":126,"height":124.8,"hand":[-57.96,-7.488000000000007],"tip":[16.38,-96.096],"core":[-3.78,-59.903999999999996],"crest":[-35.28,-43.68]},
  {"src":"rad2","name":"Skim","rect":[379,377,404,278],"pad":5,"width":153.6,"height":100.8,"hand":[-67.584,-6.048000000000005],"tip":[29.18399999999999,-84.672],"core":[-4.608,-48.384],"crest":[-55.296,-61.488]},
  {"src":"rad2","name":"Apex","rect":[783,377,366,397],"pad":5,"width":128.4,"height":128.4,"hand":[-38.52,-120.696],"tip":[17.976000000000003,-92.44800000000001],"core":[-3.852,-61.632],"crest":[-33.384,-96.30000000000001]},
  {"src":"rad2","name":"Slash","rect":[0,774,402,388],"pad":5,"width":136.79999999999998,"height":123.6,"hand":[-45.14399999999999,-100.116],"tip":[20.52,-97.644],"core":[-4.103999999999999,-59.327999999999996],"crest":[-12.312000000000001,-88.99199999999999]},
  {"src":"rad2","name":"Crash","rect":[402,774,404,390],"pad":5,"width":115.19999999999999,"height":133.2,"hand":[-52.992,-9.323999999999993],"tip":[14.975999999999999,-107.892],"core":[-3.4559999999999995,-63.93599999999999],"crest":[-29.951999999999998,-54.612]},
  {"src":"rad2","name":"Split","rect":[806,774,413,292],"pad":5,"width":159.6,"height":104.39999999999999,"hand":[-73.416,-61.596000000000004],"tip":[28.728000000000005,-81.432],"core":[-4.787999999999999,-50.111999999999995],"crest":[-41.496,-72.03599999999999]},
  {"src":"rad3","name":"Focus","rect":[0,0,351,376],"pad":5,"width":118.8,"height":120,"hand":[-32.076,-85.19999999999999],"tip":[22.571999999999992,-87.6],"core":[-3.5639999999999996,-57.599999999999994],"crest":[-33.264,-100.8]},
  {"src":"rad3","name":"Gather","rect":[351,0,354,387],"pad":5,"width":123.6,"height":123.6,"hand":[-55.62,-64.272],"tip":[21.012000000000004,-87.75599999999999],"core":[-3.7079999999999997,-59.327999999999996],"crest":[-28.427999999999997,-105.05999999999999]},
  {"src":"rad3","name":"Cast","rect":[705,0,395,389],"pad":5,"width":141.6,"height":116.39999999999999,"hand":[-63.72,-83.80799999999999],"tip":[28.319999999999993,-87.3],"core":[-4.247999999999999,-55.87199999999999],"crest":[-25.488,-95.448]},
  {"src":"rad3","name":"Shroud","rect":[0,389,360,387],"pad":5,"width":122.39999999999999,"height":120,"hand":[-42.839999999999996,-92.4],"tip":[26.927999999999994,-91.2],"core":[-3.6719999999999997,-57.599999999999994],"crest":[-33.048,-99.6]},
  {"src":"rad3","name":"Brace","rect":[360,389,339,385],"pad":5,"width":120,"height":116.39999999999999,"hand":[-44.4,-82.64399999999999],"tip":[23.999999999999993,-90.792],"core":[-3.5999999999999996,-55.87199999999999],"crest":[-33.6,-91.956]},
  {"src":"rad3","name":"Unfurl","rect":[699,389,430,379],"pad":5,"width":142.79999999999998,"height":121.19999999999999,"hand":[-55.69199999999999,-88.47599999999998],"tip":[18.564,-95.74799999999999],"core":[-4.283999999999999,-58.175999999999995],"crest":[-25.703999999999997,-104.23199999999999]},
  {"src":"rad3","name":"Point","rect":[0,776,403,388],"pad":5,"width":139.2,"height":117.6,"hand":[-62.63999999999999,-70.55999999999999],"tip":[23.664000000000005,-94.08],"core":[-4.175999999999999,-56.44799999999999],"crest":[-16.703999999999997,-101.136]},
  {"src":"rad3","name":"Recoil","rect":[403,776,391,395],"pad":5,"width":133.2,"height":122.39999999999999,"hand":[-58.608,-63.647999999999996],"tip":[26.639999999999993,-95.472],"core":[-3.9959999999999996,-58.751999999999995],"crest":[-10.656,-106.48799999999999]},
  {"src":"rad3","name":"Weaken","rect":[794,776,354,391],"pad":5,"width":117.6,"height":114,"hand":[-28.223999999999997,-70.67999999999999],"tip":[24.695999999999994,-85.5],"core":[-3.5279999999999996,-54.72],"crest":[-42.336,-87.78]},
  {"src":"rad4","name":"Recover","rect":[0,0,340,359],"pad":5,"width":118.8,"height":121.19999999999999,"hand":[-30.888,-48.48],"tip":[27.323999999999998,-92.112],"core":[-3.5639999999999996,-58.175999999999995],"crest":[-36.827999999999996,-100.59599999999999]},
  {"src":"rad4","name":"Poise","rect":[340,0,379,366],"pad":5,"width":129.6,"height":126,"hand":[-57.024,-78.12],"tip":[20.736000000000004,-94.5],"core":[-3.888,-60.48],"crest":[-23.328,-107.1]},
  {"src":"rad4","name":"Conduct","rect":[719,0,377,373],"pad":5,"width":124.8,"height":129.6,"hand":[-56.16,-121.82399999999998],"tip":[18.720000000000002,-98.496],"core":[-3.7439999999999998,-62.208],"crest":[-29.951999999999998,-104.976]},
  {"src":"rad4","name":"Arise","rect":[0,373,388,385],"pad":5,"width":141.6,"height":134.4,"hand":[-63.72,-118.272],"tip":[33.983999999999995,-112.896],"core":[-4.247999999999999,-64.512],"crest":[-26.904,-102.144]},
  {"src":"rad4","name":"Turn","rect":[388,373,403,377],"pad":5,"width":148.79999999999998,"height":122.39999999999999,"hand":[-66.96,-67.32000000000001],"tip":[31.24799999999999,-96.696],"core":[-4.4639999999999995,-58.751999999999995],"crest":[-28.272,-101.59199999999998]},
  {"src":"rad4","name":"Crest","rect":[791,373,418,392],"pad":5,"width":141.6,"height":127.19999999999999,"hand":[-62.303999999999995,-85.22399999999999],"tip":[26.903999999999993,-109.39199999999998],"core":[-4.247999999999999,-61.05599999999999],"crest":[-21.240000000000002,-106.84799999999998]},
  {"src":"rad4","name":"Falter","rect":[0,765,323,382],"pad":5,"width":118.8,"height":111.6,"hand":[-35.64,-43.524],"tip":[22.571999999999992,-84.816],"core":[-3.5639999999999996,-53.568],"crest":[-41.58,-89.28]},
  {"src":"rad4","name":"Kneel","rect":[323,765,398,286],"pad":5,"width":126,"height":93.6,"hand":[-31.5,-14.976000000000003],"tip":[16.38,-69.264],"core":[-3.78,-44.928],"crest":[-32.76,-65.52]},
  {"src":"rad4","name":"Rest","rect":[721,765,422,200],"pad":5,"width":146.4,"height":67.2,"hand":[-49.775999999999996,-22.848],"tip":[24.888000000000005,-48.384],"core":[-4.392,-32.256],"crest":[-52.704,-36.288000000000004]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Ash Lash","ms":1880,"pre":320,"impact":800,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Ash Veil","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Veil Disruption","ms":1720,"pre":320,"impact":640,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Ash Lock","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Veil Rupture","ms":1920,"pre":320,"impact":760,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":["Titan Crash"]},
  {"i":15,"name":"Veil of Silence","ms":4280,"pre":320,"impact":2440,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":450,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":780,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":650,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":285,"aliases":["Loss"]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":780,"aliases":["Disruptor","Role move"]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[800],2:[960],3:[560],4:[880],5:[840],6:[640],7:[920],8:[760],9:[680],10:[960],11:[640,940],12:[900,1220],13:[760,1080],14:[1080],15:[2440],21:[780,1060]};
take(0,[0,365,1,807,0,1268,2,1387,0,1898,1,2346,0,2810,2,2921,0,3435,1,3860,0,4249,1,4477,0]);
take(1,[0,239,3,391,4,525,5,654,6,874,8,985,31,1129,3,1278,5,1424,27,1600,0],[192,0,0],[437,10,-5],[550,0,5,.16],[756,0,-2,.90],[879,0,-6,.937],[1061,0,-15,.89],[1240,0,-3,.48],[1457,6,4],[1661,0,0]);
take(2,[0,226,18,354,19,552,20,790,24,986,18,1170,27,1326,2,1448,0],[140,0,0],[491,8,3],[617,-9,1],[812,6,-2],[1342,0,0]);
take(3,[0,223,18,328,3,424,5,514,7,676,3,814,11,952,27,1144,0],[213,0,0],[342,4,-4],[558,0,-5,.89],[619,0,-3,.91],[848,0,1,.15],[1022,3,0],[1151,0,0]);
take(4,[0,229,9,353,10,524,14,702,12,852,13,1054,21,1184,10,1310,11,1475,27,1638,0],[215,0,0],[314,7,-8],[590,0,32,.53],[651,0,33,.59],[853,0,-1,1],[915,0,-26,1],[965,0,-24,1],[1052,0,-1,.96],[1134,0,0,.85],[1360,0,9,.19],[1575,0,0]);
take(5,[0,199,18,350,9,502,10,632,11,772,15,964,8,1120,23,1317,3,1484,27,1600,0],[207,0,0],[432,8,-11],[504,0,-3,.09],[646,0,-4,.38],[844,0,5,1],[986,0,12,1.03],[1192,0,4,.44],[1466,0,0]);
take(6,[0,203,1,318,3,413,11,561,24,775,18,937,28,1108,27,1306,0],[224,0,0],[369,4,3],[630,0,3,.92],[697,0,1,.94],[941,0,5,.17],[1162,4,2],[1300,0,0]);
take(7,[0,198,18,323,19,508,23,643,20,824,24,1073,28,1203,18,1426,0],[162,0,0],[498,4,6],[689,-11,-2],[904,2,-4],[1353,0,0]);
take(8,[0,237,3,343,9,469,4,591,15,713,31,932,8,1109,23,1289,3,1473,27,1653,0],[263,0,0],[448,9,4],[619,0,7,.56],[778,0,-12,.97],[955,0,-11,1],[1149,0,-3,.59],[1468,0,0]);
take(9,[0,234,18,344,9,470,5,619,11,733,5,875,13,1014,3,1131,11,1267,1,1448,0],[273,0,0],[449,9,0],[553,0,-7,.2],[677,0,1,1.11],[802,0,6,1],[909,0,-9,.91],[1117,0,-9,.67],[1294,3,1],[1412,0,0]);
take(10,[0,220,21,362,9,551,5,648,11,818,17,1052,23,1242,21,1391,5,1551,27,1673,0],[240,0,0],[487,8,4],[711,0,2,.42],[875,0,-5,.79],[968,0,-9,.99],[1159,0,-8,.97],[1477,0,4,.11],[1610,0,0]);
take(11,[0,209,18,303,24,425,20,574,23,713,18,821,20,979,23,1116,28,1274,2,1399,0],[226,0,0],[431,-9,4],[678,7,0],[861,-10,-5],[998,8,5],[1301,0,0]);
take(12,[0,192,9,338,19,525,31,693,20,896,24,1120,23,1346,18,1522,28,1714,27,1861,0],[191,0,0],[438,7,5],[717,-11,0],[983,4,-5],[1210,-7,2],[1543,3,4],[1813,0,0]);
take(13,[0,241,18,382,19,517,23,695,21,846,31,968,23,1141,20,1296,18,1453,27,1585,0],[252,0,0],[443,7,4],[615,-7,2],[835,6,-2],[1056,-11,0],[1231,3,2],[1479,0,0]);
take(14,[0,187,3,302,9,465,10,658,14,817,12,957,16,1143,13,1358,21,1475,10,1614,11,1733,27,1853,0],[209,0,0],[422,6,-8],[718,0,54,.72],[790,0,56,.78],[899,0,32,.92],[1074,0,9,1],[1143,0,5,1],[1200,0,-28,1],[1270,0,-24,.91],[1355,0,-1,.82],[1505,0,4,.59],[1733,0,0]);
take(15,[0,296,18,512,19,734,28,906,29,1122,32,1323,23,1501,31,1689,24,1790,20,2028,21,2182,18,2365,23,2561,24,2722,19,2927,28,3091,29,3215,32,3432,23,3597,28,3773,27,3925,0],[239,0,0],[659,8,9],[1142,2,19],[1541,2,12],[1839,-15,4],[2125,7,-3],[2455,-3,1],[2707,7,-1],[3047,1,8],[3281,0,18],[3570,0,7],[3932,0,0]);
take(16,[0,318,3,472,21,872,22,1137,21,1443,3,1609,27,1783,0],[240,0,0],[554,-7,-6],[1125,-5,-8],[1608,0,0]);
take(17,[0,371,1,498,18,634,25,848,26,1035,27,1265,3,1409,0],[589,0,0],[737,19,4],[923,15,-13],[1105,4,-9],[1371,0,0]);
take(18,[0,242,26,406,18,592,19,722,28,974,23,1208,32,1432,28,1616,1,1790,0],[295,0,-8],[626,0,-4],[1049,0,5],[1317,0,6],[1695,0,0]);
take(19,[0,243,3,379,19,549,29,759,30,1075,32,1289,23,1481,31,1704,30,1885,32,2184,23,2361,28,2581,1,2796,28],[224,0,0],[384,0,-6],[864,0,12],[1160,0,9],[1458,0,2],[1810,0,17],[2020,0,16],[2359,0,3],[2740,0,0]);
take(20,[0,265,25,485,26,748,33,1137,34,1612,35],[188,0,0],[410,14,5],[846,5,-5],[1216,0,-5],[1513,0,-31],[1699,0,-34]);
take(21,[0,193,18,338,23,495,20,682,24,851,31,987,23,1184,21,1326,27,1481,2,1596,0],[268,0,0],[418,8,2],[619,-10,4],[828,4,-3],[1023,-7,0],[1232,3,1],[1480,0,0]);
take(22,[21,482,3,603,21,830,22,1105,21,1271,3,1435,27,1550,0],[397,-4,-4],[763,-8,-6],[829,-9,-6],[933,7,-6],[1191,0,-4],[1459,0,0]);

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
 const q=takes[i],k=poseAt(q.poses,t),z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 let [dx,lift0,f]=route(t,q.path);
 const idle=TAU*t/2300,drift=(1-.9*f)*(i===20?1-R(t,183,678):i===0?1:.47);
 const hover=drift*(5.4*sin(idle-.24)+1.6*sin(2*idle+.17)),lean=drift*2.82*sin(idle+.12);
 const target=({1:105,3:106,4:109,5:101,6:101,8:98,9:99,10:107,14:92}[i]??106)+z*({1:60,3:54,4:49,5:52,6:47,8:45,9:59,10:57,14:35}[i]??51);
 let x=mix(X+dx+lean,target,f);
 let mid=82-hover-lift0;
 if(i===1)mid+=7*pulse(t,598,768,928,1296);
 if(i===5)mid+=11*pulse(t,569,803,851,1012);
 if(i===8)mid+=4*pulse(t,531,732,821,980);
 if(i===9)mid+=7*pulse(t,433,607,761,1092);
 if(i===3||i===6||i===10)mid+=9*pulse(t,402,beats[i][0]-53,beats[i][0]+88,beats[i][0]+264);
 if(i===11)x+=6*sin(.018*t)*pulse(t,344,572,894,1180);
 if(i===15)x+=15*pulse(t,512,899,2703,3261);
 let y=mid+p.height*.5;
 if(i===20){
   const settle=R(t,805,1311);
   y=mix(y,ground,settle);
   if(k===35)y=ground;
 }
 y=Math.min(y,ground-(i===20?0:6));
 const lift=ground-y;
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
 const a=strength*pulse(s.t,432,507,756,911)*C((q.x-s.x+delay*.19-4)/17);
 if(a<.02)return;
 const [,,w,h]=p.rect,d=p.pad,sx=p.width/(w-2*d),sy=p.height/(h-2*d);
 if(!echoes.has(p)){
  const cv=mkcanvas(w,h),ct=cv.getContext('2d');
  ct.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
  ct.globalCompositeOperation='source-atop';
  ct.fillStyle=q.rad?'#ea154b91':'#bf78ffb5';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad,k}=s;
 const loss=clean||i!==20?0:R(t,1814,2660);
 if(!clean){
  const shade=(1-.73*C((lift+6)/80))*(1-loss);
  pool(g,x,ground-2,52*z,z*8.3,shade*.84);
  if(i===20&&lift<11)pool(g,x-2*z,ground-1,p.width*.432,4.85*z,.75*(1-lift/11)*(1-loss));
  if(i===9&&t>428&&t<895){
   speedEcho(g,s,102,.19);speedEcho(g,s,69,.27);speedEcho(g,s,32,.43)
  }
 }
 if(loss>=1)return;
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.save();
 if(loss>0){
  g.beginPath();g.moveTo(x-p.width,185);
  for(let n=0;n<=48;n++){
    const k=n/48,y0=loss*1.43-.1*k-.06;
    const ripple=.07*sin(.008*t+k*15)+.038*sin(k*47+t*.013)+.047*prng(n);
    g.lineTo(x+(k-.5)*(p.width+5),y-p.height+(y0+ripple)*p.height);
  }
  g.lineTo(x+p.width,185);g.closePath();g.clip();g.globalAlpha*=1-.74*loss;
 }
 if(!clean&&i===11)g.globalAlpha*=1-.24*pulse(t,415,534,947,1091);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
 g.restore();
}

// Each illusion is a full, intact hand-drawn casting pose with a luminous tint.
const spiritArt=new Map();
function echoLayer(p,rad){
 if(spiritArt.has(p))return spiritArt.get(p);
 const src=frameCanvas(p),cv=mkcanvas(src.width,src.height),q=cv.getContext('2d');
 q.drawImage(src,0,0);
 q.globalCompositeOperation='source-atop';
 const mist=q.createLinearGradient(0,0,0,cv.height);
 mist.addColorStop(0,rad?'#ff94b74a':'#feecff4d');mist.addColorStop(.4,rad?'#d4005188':'#bd7aff59');mist.addColorStop(1,rad?'#340934da':'#331455df');
 q.fillStyle=mist;q.fillRect(0,0,cv.width,cv.height);
 spiritArt.set(p,cv);return cv;
}

const palettes=[['#ffffff','#fff1ff','#f1ccff','#b277ff','#5938b0','#271441'],['#ffffff','#fff1ed','#ffacba','#ff3067','#a01443','#380e35']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#ffa4b3':'#e9cbff',alloy=rad?'#fff2da':'#ffd4fe',gold='#ffdf7e';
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
// The veil has a translucent centre panel, a folded edge and embroidered piping.
function silk(curve,width,alpha,phase=0,stitch=true){
 if(alpha<.015||width<=.01)return;
 const N=30,S=[];
 for(let j=0;j<=N;j++){
  let u=j/N;let [U,V]=curve(u);
  S.push([U,V])
 }
 const sides=S.map(([U,V],j)=>{
   const a=S[Math.max(0,j-1)],b=S[Math.min(N,j+1)],u=j/N;
   const x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y)||1;
   const W=(.18+.82*Math.pow(Math.max(0,sin(u*PI)),.57))*width*.5*(1+.17*sin(phase+u*13));
   return [-W*y/L,W*x/L]
 });
 function line(v,reverse=false){
  for(let n=0;n<=N;n++){
   const j=reverse?N-n:n,w=typeof v==='function'?v(j):v;
   g.lineTo(S[j][0]+sides[j][0]*w,S[j][1]+sides[j][1]*w)
  }
 }
 function band(f,h,c){g.beginPath();line(f);line(h,true);g.closePath();g.fillStyle=c;g.fill()}
 function pipe(f,w,c){g.beginPath();line(f);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 g.save();g.globalAlpha*=C(alpha);g.lineJoin='round';
 band(-1,1,col(fire,.47));band(-1,j=>-.46+.32*sin(phase+j*.36),col(edge,.57));band(j=>.33+.31*cos(phase+j*.42),1,col(light,.6));pipe(-1,.68,light);pipe(1,.87,hot);
 if(stitch&&width>=7){
   pipe(j=>.69+.14*cos(j*PI*.66),.35,hot);
   for(let j=3;j<N;j+=3)ball(S[j][0]+sides[j][0]*1.07,S[j][1]+sides[j][1]*1.07,.68,hot)
 }
 g.restore()
}
function petal(U,V,rot,sz,op,flip=1){
 local(U,V,op,()=>{
  g.scale(1,flip);
  path('M-4.4 .6Q-1 -4 3.7 -2.3L3.2 -.82L5 -.83Q4.2 2.9 -4.4 .6Z',rad?'#e72f61':'#cf99ff',light,.32);
  path('M-4 .6Q0 -2 3.3 -2.1Q.6 .1 -4 .6',hot);
 },sz,rot)
}
function laceFlower(U,V,sz,a,rotation=0){
 local(U,V,a,()=>{
  glow(0,0,22,fire,.67);
  for(let j=0;j<6;j++){
   g.rotate(PI/3);path('M0 0Q-5 -4 -1.6 -9L0 -8L1.7 -9Q5 -4 0 0',col(light,.76),hot,.62);
   path('M0 -.46Q-2 -3 0 -7Q2 -3 0 -.46',fire)
  }
  ball(0,0,2.3,gold);star(0,0,5,1,white,.87)
 },sz,rotation)
}
function scatter(U,V,at,r=1,n=13,dur=650){
 let u=(t-at)/dur;if(u<0||u>=1)return;
 for(let j=0;j<n;j++){
  if(under!==(j%3===0))continue;
  const a=j*2.4,L=prng(j+38)*.64+.52,d=(1-(1-u)**3)*r*L;
  petal(U+cos(a)*64*d+r*5*sin(a+8*u),V+(sin(a)*46-14)*d+23*r*u*u,a+7*u,.49+.56*L,pulse(u,0,.15,.47,1),.73*cos(12*u+a))
 }
}
function illusion(U,V,key,scale,alpha,reverse=false){
 const p=atlas[rad?'rad':'std'][key],w=p.width,h=p.height;
 local(U,V,alpha,()=>{
   if(reverse)g.scale(-1,1);
   glow(0,3,57,fire,.48);
   const m=echoLayer(p,rad),a=w/(m.width-2*p.pad),b=h/(m.height-2*p.pad);
   g.drawImage(m,-w*.5-a*p.pad,-h*.5-b*p.pad,a*m.width,b*m.height);
   const [u,v]=p.crest;star(u,v+h*.5,4,.92,hot,.24)
 },scale)
}
function diamond(U,V,sz,op,rot=0){
 local(U,V,op,()=>{
   glow(0,0,11,aqua,.93);path('M0 -6L3.6 0L0 6L-3.6 0Z','#27b4cd',aqua,.84);
   path('M0 -5L2 0L0 2L-2 0Z',white)
 },sz,rot)
}

// Delayed secondary motion in the embroidered edge, loose hair and hem.
const still=i===20?1-R(t,674,1432):1;
const driftT=t*TAU/2300,hair=rad?'#fff4ed':'#ce9cff';
if(under&&still>.01){
 const q=s.f||0,tail=x+p.width*.46;
 silk(u=>[mix(rx,tail+z*(3+5*sin(driftT)),u),ry+z*u*(14+7*sin(driftT-u*5))+z*6*sin(u*PI*1.7-driftT)*u],8*z,.83*still,-driftT);
 for(let j=0;j<3;j++){
  const w=driftT+j*.54;
  const back=hx+z*(43+4.5*sin(w*2)+j*3+8*q);
  g.beginPath();g.moveTo(hx+6*z,hy);
  g.bezierCurveTo(hx+35*z,hy+z*(30+5*sin(w)),back-9*z,hy+z*(-12+6*cos(w)),back,hy+z*(19+4*cos(w)));
  g.bezierCurveTo(back+2*z,hy+(27+6*cos(w))*z,back-9*z,hy+z*(24+4*sin(w)),back+z*1.4,hy+z*(28+5*sin(w-1)));
  g.strokeStyle=col(hair,still*(j===0?.55:.32));g.lineWidth=(1-j*.21)*z;g.stroke()
 }
 silk(u=>[x+(p.width*.41+z*(5+4*sin(driftT)))*u,y-p.height*(.22-.048*u)+z*sin(8*u-driftT-.82)*(3+4*u)],4.7*z,.44*still,driftT,false);
}
if(!under&&still>0){
 for(let j=0;j<3;j++){
  let a=mod(t/2300+j*.354,1),l=j*.99;
  petal(x+p.width*(.21+.34*a)+7*z*sin(6*a+l),y-p.height*(.49-.53*a)+5*sin(l+a*9),l+a*7,z*(.39+j*.12),pulse(a,0,.27,.68,1)*still,cos(l+8*a))
 }
}
if(!i)return;
if(i===16||i===22){
 const a=i===16?pulse(t,315,552,1250,1625):pulse(t,40,273,1084,1418);
 const h=i===22?pulse(t,812,845,880,1080):0,U=x-39*z+h*6,V=92;
 if(under)glow(U+6,V,52*z,fire,.47*a);
 else {
  local(U,V,a,()=>{
   const l=g.createLinearGradient(-21,0,22,0);l.addColorStop(0,col(fire,.51));l.addColorStop(.5,col(fire,.16));l.addColorStop(1,col(edge,0));
   path('M14 -50 Q-21 -30 -21 0 Q-20 30 14 50 Q-1 20 13 -3 Q5 -27 14 -50',l);
   for(let j=0;j<2;j++){
    silk(u=>[13-(33-j*10)*sin(u*PI)+2*cos(16*u+t*.004),-51+u*102],8-4*j,j?.75:.91,driftT*2);
   }
   laceFlower(-18,0,.9+h*.62,.91,.15+driftT*.21)
  },z*(.68+.32*a));
  if(i===22){
    let u=R(t,542,840);
    join(U-122+99*u,V-28+27*u,U-116+109*u,V-28+28*u,gold,2,pulse(t,537,732,817,859));
    hit(U-18*z,V,840,.81);ripple(U-18*z,V,846,1,.46,hot,270)
  }
 }
 if(i===22)scatter(U-16*z,V,844,.71,11,463);
 return
}
if(i===17||i===20){
 const at=i===17?640:285;
 if(!under){
  const f=poseAtTime(i,at-2,rad);slash(f.cx,f.cy,at,.58,.85);hit(f.cx,f.cy,at,.89);
 }
 scatter(250,86,at,.9,9);
 if(i===20){
  let a=R(t,1814,2660);
  if(under){
    glow(x,146-a*31,64,fire,.49*pulse(t,1340,1898,2141,2731));
    if(t>1392)blastRing(x,148,1456,.78*z);
    for(let j=0;j<8;j++){
      let u=(t-1556-j*108)/722;
      if(u<0||u>1)continue;
      let sign=j%2?1:-1;
      silk(v=>[x+sign*(10+prng(j)*42+sin(u*7+v*5+j)*6)+u*12,147-58*u-20*v],z*(8+14*u),.28*sin(u*PI),7*u,false)
    }
  }else if(t>1670){
    for(let n=0;n<32;n++){
      const p0=prng(n+5),u=(t-1710-724*p0)/726;
      if(u<0||u>1)continue;
      const U=x+(prng(n)-.5)*p.width*.75+u*21+sin(u*6+n)*12,V=149-p.height*(.78-p0*.76)-u*(37+27*prng(n+33));
      petal(U,V,u*6+n,z*(.44+prng(n+4)*.59),pulse(u,0,.19,.51,.99),cos(u*9+n));
      if(n%4===0)star(U-2,V-8,2.1,sin(u*PI),light,u*2)
    }
    const b=R(t,2020,3010);
    laceFlower(x-8+17*sin(b*3.6),133-69*b,.72*z*(1-.59*b),pulse(t,1822,2139,2695,3070),.31+b*3)
  }
 }
 return
}
if(i===18){
 const a=pulse(t,300,744,1222,1780);
 if(under){
  glow(x,cy,72,aqua,.41*a);
  for(let j=0;j<3;j++){let u=mod((t+j*207)/655,1);ring(x,143-82*u,z*(42+u*10),10,col(aqua,a*sin(u*PI)),1)}
 }else{
  for(let j=0;j<7;j++){
    const u=mod(t/867+j*.37,1),U=x+z*(j%2?-1:1)*(19+22*prng(j)+4*sin(u*6+j)),V=143-103*u;
    local(U,V,sin(PI*u)*a,()=>{
     glow(0,0,12,aqua,.77);path('M-1.3 -5H1.3V-1.3H5V1.3H1.3V5H-1.3V1.3H-5V-1.3H-1.3Z',aqua,hot,.75)
    },.6+prng(j+66)*.6)
  }
  gleam(cx,cy-5,pulse(t,530,777,849,1230),.89)
 }
 return
}
if(i===19){
 const a=pulse(t,356,887,2147,2564),b=R(t,462,986),c=R(t,1480,1860);
 if(under){
  for(let d of [-1,1]){
   const w=driftT*1.72+d*.43;
   const panel=(u,q)=>{
    const arc=sin(PI*u),X=x+d*z*(u*(79+34*b+9*c-16*q)+10*sin(PI*q)*u),
    Y=cy+z*(6-u*(25*b+14*c-63*q)+u*(7*sin(w-u*9+q*4))-arc*(39-9*q));
    return [X,Y]
   };
   local(0,0,a,()=>{
     for(let j=0;j<9;j++){
      g.beginPath();
      for(let m=0;m<=27;m++)g.lineTo(...panel(m/27,j/9));
      for(let m=27;m>=0;m--)g.lineTo(...panel(m/27,(j+1)/9));
      g.fillStyle=col(j%2===0?fire:light,.28);g.closePath();g.fill()
     }
     silk(u=>panel(u,0),9,.96,w);
     silk(u=>panel(1,u),6,.93,w);
     silk(u=>panel(u,1),8,.76,w+.8);
     for(let j=1;j<6;j++){
       let point=panel(1,.15*j);
       star(...point,2,.92,hot,.52)
     }
     laceFlower(...panel(1,0),.85*z,.94,w*.43)
   })
  }
  glow(x,cy,77,fire,.44*a)
 }
 scatter(x,cy,748,1.45,20,940);scatter(x,cy,1700,1.58,24,956);
 if(!under){
  for(let j=0;j<12;j++){
    let u=mod(t/1040+j*.213,1),U=x+(j%2?1:-1)*(51+prng(j+11)*74+u*11),V=150-128*u;
    star(U,V,2+prng(j+14)*3.3,a*sin(u*PI),j%2?hot:gold,u*2)
  }
  gleam(hx+6*z,hy-5*z,pulse(t,645,915,973,1160)+pulse(t,1710,1870,2000,2310),.72)
 }
 return
}

// Each attack lowers the opponent’s Signal in two beats. Only Veil of Silence transfers it.
if(i===12||i===21){
 const ash=i===12;
 const first=ash?900:780, second=ash?1220:1060, speed=ash?1:.8;
 const recoil=Math.max(...[first,second].map(at=>pulse(t,at-6,at+54,at+78,at+269)));
 const tx=96-7*recoil,ty=103-3*recoil;
 const ink=rad?'#33091e':'#241334',spectral=rad?'#ff6b95':'#cba1ff';
 const pearl=rad?'#ffe4c2':'#e6ffff';
 function leaf(X,Y,size,angle,a,side=1){
  local(X,Y,a,()=>{
   g.scale(side,1);
   path('M0 0Q-7 -7 -1 -14L1 -11L4 -13Q8 -5 0 0Z',light,edge,.74);
   path('M0 -1Q-3 -6 0 -11Q-1 -5 0 -1Z',hot);
  },size,angle)
 }
 // The flower motif comes from the clip that holds Mourveil's veil.
 function blossom(X,Y,size,theta,a,open,shine){
   if(!a)return;
   local(X,Y,a,()=>{
    glow(0,0,29,fire,.78);
    for(let j=0;j<6;j++){
      const ang=j*PI/3;
      local(0,0,1,()=>{
       g.scale(.39+.61*open,.92+.08*open);
       path('M0 1C-3 -2 -13 -7 -7 -15L0 -20L7 -15C12 -8 5 -4 0 1Z',ink,ink,2.3);
       path('M0 1C-3 -2 -13 -7 -7 -15L0 -20L7 -15C12 -8 5 -4 0 1Z',edge,light,1.55);
       path('M0 -3Q-11 -9 -6 -14L0 -19L5 -15Q12 -10 0 -3Z',fire);
       path('M-3 -5Q-11 -13 0 -18L4 -15Q-6 -15 -3 -5Z',hot);
       path('M0 -2Q-2 -7 0 -13Q6 -10 0 -2Z',light);
      },1,ang);
    }
    for(let j=0;j<6;j++)leaf(0,0,.72,j*PI/3+PI/6,.92);
    ball(0,0,5,ink);ball(0,0,3.8,gold);ball(0,0,2.1,white);
    star(0,0,8+12*shine,.92,white,.5-theta);
   },size,theta)
 }
 // Four descending bars disintegrate above the affected monster, with a gated double pulse.
 function lostSignal(){
   if(under)return;
   const a=pulse(t,first-260,first-119,second+313*speed,second+604*speed);
   if(!a)return;
   const shift=26+7*(1-a);
   local(tx,shift,a,()=>{
    const tint='#a3cfed';
    const u=pulse(t,first-32,first+10,first+69,first+196)+pulse(t,second-51,second+9,second+71,second+203);
    const bottom=8;
    path('M-23 -4L-17 -11H17L23 -4V6L17 13H-17L-23 6Z','#0b182ce2',col(tint,.57),.94);
    path('M-22 -3L-16 -10H16L22 -3M-16 12H16L22 6',null,col(light,u),1.44);
    for(let j=0;j<4;j++){
      const tear=first+(j===3?0:j===2?second-first:2000);
      const v=R(t,tear-39,tear+98);
      const xx=-7.9+j*6.61,wt=4.7,h=5+3.74*j;
      g.fillStyle='#48627e';g.fillRect(xx,bottom-h,wt,h);
      g.fillStyle=v?light:tint;g.fillRect(xx,bottom-h*(1-v),wt,h*(1-v));
      g.fillStyle=white;g.fillRect(xx,bottom-h*(1-v),wt,1-v);
      if(j<2)continue;
      const r=C((t-tear+55)/254);
      if(!r||r>=1)continue;
      for(let k=0;k<8;k++){
       const dir=prng(20+k*13)*2-1;
       const dx=xx+2+dir*r*23,dy=bottom-h+(h*k/8)+r*(prng(k+4)*19-16);
       const len=1.45+2.73*prng(48+k);
       g.fillStyle=col([hot,light,spectral][k%3],1-r*r);
       g.fillRect(dx-len/2,dy,len,1.96);
      }
    }
    const y=-3+3*R(t,first-72,first+142)+.8*sin(t*.013);
    local(-14.8,y,.97,()=>{
     path('M-3 -3L0 -.7L3 -3V.5L0 3L-3 .5Z',light,ink,.54);
     path('M-3 2L0 4.4L3 2V5.5L0 8L-3 5.5Z',hot,ink,.54);
    },1.12);
   },.91+.09*a);
 }
 if(i===12){
   const power=pulse(t,295,498,567,696),flick=pulse(t,1170,1220,1262,1404);
   const draw=R(t,891,1218),release=R(t,1520,1848);
   charge(fx-1,fy,power,.6);
   if(!under)blossom(fx-1,fy,power*.43,.003*t,power,.85,power);
   // Sweep a satin strip along a curve. Two pale borders are trimmed with tiny diamonds.
   function bindingStrip(samplePos,from,to,opacity,width,phase,tip){
    if(to-from<.003||opacity<.01)return;
    const left=[],right=[],hem=[],crease=[];
    let n=25;
    for(let j=0;j<=n;j++){
     const u=mix(from,to,j/n);
     const [X,Y]=samplePos(u),[X1,Y1]=samplePos(u+.002);
     const th=Math.atan2(Y1-Y,X1-X);
     const v=.5+.5*cos(u*11.7+phase-t*.012);
     const h=width*(.78+.22*v)*(tip?(.18+.82*Math.pow(C(sin(PI*j/n)),.57)):1);
     const p=d=>[X-sin(th)*h*d,Y+cos(th)*h*d];
     left.push(p(-1));right.push(p(1));hem.push(p(-.79+.8*v));crease.push(p(-.72+.39*v));
    }
    const shade=g.createLinearGradient(...left[0],...left[n]);
    const mid=.48+.29*sin(t*.008+phase);
    shade.addColorStop(0,edge);shade.addColorStop(mid*.54,fire);shade.addColorStop(mid,light);
    shade.addColorStop(.62+.38*mid,fire);shade.addColorStop(1,edge);
    function strip(l,r,c,b,w){
     g.beginPath();for(let j=0;j<=n;j++)g.lineTo(...l[j]);
     for(let j=n;j>=0;j--)g.lineTo(...r[j]);
     g.closePath();g.fillStyle=c;g.fill();
     if(w){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
    }
    g.save();g.globalAlpha*=opacity;g.lineJoin='round';
    strip(left,right,shade,ink,2.62);
    strip(left,right,shade,hot,1.06);
    strip(left,hem,col(hot,.44));
    strip(crease,hem,col(white,.44));
    for(let j=2;j<n-1;j+=3){
      const [X,Y]=right[j],a=.67+.29*sin(t*.015+phase+j);
      star(X,Y,1.89,a,pearl,.18)
    }
    g.restore();
   }
   const span=62-13*draw-3.5*flick+17*release;
   const drop=ty+2-16*release,slant=29-12*draw+11*release;
   const knotY=drop+9;
   const opacity=pulse(t,696,854,1514,1797);
   if(under){
    glow(tx,ty+5,75,fire,.58*opacity+.21*flick);
    blastRing(tx,150,827,.79);
   }
   for(let side of [-1,1]){
    const q0=side===1?539:585;
    const pass=R(t,q0,857),drag=R(t,744,1008);
    const begin=poseAtTime(12,q0,rad);
    const bx=begin.fx-1,by=begin.fy;
    const point=(u,back)=>{
      const r=PI*u;
      const w=side*cos(r);
      const v=sin(r)*(back?-1:1);
      return [tx+span*w,drop+slant*w*side+9*v+release*sin(r*5+t*.01)*7]
    };
    if(!under){
     const curve=u=>[mix(bx,tx+span*side,u)+side*19*sin(PI*u),mix(by,drop+slant,u)+side*37*sin(PI*u)+5*sin(u*TAU+t*.012)*sin(PI*u)];
     const a=pulse(t,q0,q0+75,845,1014);
     bindingStrip(curve,drag,pass,a,6.1,side,true);
     if(a>.01){
      const [ex,ey]=curve(pass);
      star(ex,ey,7,a,hot,.63);
      glow(ex,ey,16,fire,a*.62);
      for(let j=0;j<8;j++){
        const u=pass-.13-.55*prng(j+33);if(u<0)continue;
        const [X,Y]=curve(u);
        leaf(X,Y+sin(j+t*.01)*11,.19+.23*prng(j+13),t*.005+4*j,a)
      }
     }
    }
    const length=R(t,under?703:787,under?919:1022);
    bindingStrip(u=>point(u,under),0,length,opacity,under?4.6:6.25,3.4*side,false);
    if(!under){
     const d=pulse(t,945,1130,1463,1759);
     const end=u=>[tx+side*(u*35+6*sin(PI*u)),knotY+u*27+(7+9*release)*sin(u*TAU+t*.008)*u-20*release];
     bindingStrip(end,0,1,d,4.94,3*side,true);
     for(let j=0;j<4;j++){
       const u=mod(j*.25+t*.00189,1);
       const [a,b]=point(u,false);
       star(a,b,4,.73*opacity*sin(PI*u),white,j+.01*t)
     }
    }
   }
   if(!under){
    const appear=pulse(t,952,1149,1583,1787),open=R(t,1020,1202);
    const scale=appear*(.37+.56*open+.12*flick);
    blossom(tx,knotY,scale,-.95+open*.89+.12*flick+.54*release,appear,open,flick);
    gleam(tx+4,knotY-5,flick,.93);
    gust(tx,knotY,(t-1214)/369,.78,15);
    for(let j=0;j<28;j++){
      const v=(t-1314-prng(j+7)*265)/484;
      if(v<0||v>1)continue;
      const h=2*prng(j+53)-1,px=tx+h*(43+v*17)+sin(7*v+j)*8;
      const py=knotY+slant*h*(j%2?-1:1)-v*(21+prng(j+39)*52)+18*v*v;
      leaf(px,py,.26+prng(j)*.34,j+v*7,sin(PI*v),.23+.82*sin(j+v*6));
    }
   }
   lostSignal();
   return
 }
 // Signal Jam travels in two pulses from the caster's hand. Its second pulse
 // breaks the waveform and scatters a ring of rose petals around the target.
 if(i===21){
   const cast=pulse(t,276,463,550,719)+pulse(t,743,836,887,1018);
   charge(fx-1,fy,cast,.49);
   if(!under)blossom(fx-1,fy,.42*cast,t*.003,cast,.88,.27);
   for(let n=0;n<2;n++){
    const hitTime=n?1060:780, start=n?790:494;
    const a=pulse(t,start,start+49,hitTime,hitTime+107);
    if(a<.005)continue;
    const src=poseAtTime(21,start,rad),x0=src.fx-1,y0=src.fy;
    const q=C((t-start)/(hitTime-start));
    const xx=mix(x0,tx,q),yy=mix(y0,ty+6,q);
    if(under){
      glow(xx,yy,39,fire,.63*a);
      continue
    }
    for(let j=0;j<3;j++){
     const v=q-j*.163;if(v<0)continue;
     const x1=mix(x0,tx,v),y1=mix(y0,ty,v),r=13+32*v;
     local(x1+r*.64,y1,a*(1-R(q,.74,1)),()=>{
      const theta=.74+.26*v;
      for(let sign of [-1,1]){
       const d=sign>0?PI+.094:PI-theta;
       const e=sign>0?PI+theta:PI-.094;
       const offset=prng(tick+j+sign*11)*3-1.5;
       ring(offset,0,r*.64,r,col(fire,.34),7,d,e);
       ring(offset,0,r*.64,r,j===0?light:fire,2.86,d,e);
       ring(offset,0,r*.64,r,hot,.92,d,e);
       leaf(offset-r*.64*cos(theta),sign*r*sin(theta),.42,sign*1.5+t*.005+j,1);
      }
     });
    }
    local(xx,yy,a*(1-.84*R(q,.66,1)),()=>{
     const w=mix(0,x0-xx,.98);
     g.beginPath();
     for(let j=0;j<=38;j++){
      const u=j/38;
      const wave=sin(u*25+t*.012)*sin(u*9+t*.025);
      const amp=prng(Math.floor(t/56)*7+j)*3.5;
      g.lineTo(u*w,u*(y0-yy)*.94+(wave*(10+4*n)+amp)*sin(PI*u));
     }
     g.lineJoin='bevel';
     for(const [c,width] of [[dark,5.4],[n?spectral:fire,3.4],[hot,1.26]]){
      g.strokeStyle=c;g.lineWidth=width;g.stroke();
     }
     star(0,0,8,1,white,.14);
    });
   }
   const a=pulse(t,681,793,1110,1397),cut=R(t,881,1101);
   if(under&&a>0){
     glow(tx,ty,79,fire,.51*a);
     for(let d of [-1,1])for(let n=0;n<3;n++){
       const r=41+10*n+3*sin(t*.021);
       const center=d>0?0:PI;
       const gap=.062+.165*cut;
       for(let h of [-1,1]){
        const s=center+(h<0?-.86:gap);
        const e=center+(h<0?-gap:.86);
        ring(tx+d*cut*6,ty+h*cut*4,r,r,col(n===1?spectral:fire,.74*a),2.86,s,e);
        ring(tx+d*cut*6,ty+h*cut*4,r,r,col(hot,.93*a),.94,s,e);
        if(n===2){
         const ang=center+h*.86;
         leaf(tx+d*cut*6+r*cos(ang),ty+h*cut*4+r*sin(ang),.53,ang+PI*.5,a);
        }
       }
     }
   }
   if(!under&&a>0){
     for(let d of [-1,1]){
      local(tx+d*10*cut,ty+9+d*5*cut,a,()=>{
       g.scale(d,1);g.lineJoin='bevel';
       const wave='M0 0H5L9 -12L14 11L19 -6L22 0H34';
       path(wave,null,ink,5.84);
       path(wave,null,d<0?light:fire,3.77);
       path(wave,null,white,1.07);
      },1,.12*d*cut);
     }
     const crash=pulse(t,964,1047,1163,1336);
     local(tx,ty+9,crash,()=>{
      path('M-14 -10L-9 -14L0 -5L10 -14L14 -9L5 0L14 9L10 14L0 5L-10 14L-14 9L-5 0Z',fire,ink,2);
      path('M-11 -11L11 11M11 -11L-11 11',null,hot,2.45);
      gleam(10,-10,pulse(t,1024,1060,1077,1194),.56);
     },.76+.24*crash);
     for(let j=0;j<33;j++){
      const u=C((t-(j%2?730:979)-prng(j)*125)/302);
      if(u===0||u===1)continue;
      const dir=j%4<2?1:-1;
      const xx=tx+dir*(9+prng(j+1)*24+u*31);
      const yy=ty+(prng(j+3)-.5)*66+19*(u-.5);
      if(j%3===0)leaf(xx,yy,.52,j+u*5.6,sin(PI*u)*a);
      else{
       const c=[spectral,light,white,fire][j%4];
       g.fillStyle=col(c,sin(PI*u)*a);
       g.fillRect(xx,yy,dir*(2+7*prng(j+33)),j%2?1.36:2.42);
      }
     }
   }
   lostSignal();
   return
 }
}

if(i===15){
 const reveal=pulse(t,356,762,3050,3576),seal=R(t,1570,2245),blast=R(t,2424,2690);
 const U=96,V=99;
 if(under){
  for(let j=0;j<3;j++){
   const start=491+211*j,u=R(t,start,start+538),alpha=pulse(t,start,start+361,1800+j*103,2306+j*34);
   if(alpha<.01)continue;
   const px=mix(254,[162,34,98][j],u)+7*cos(t*.004+j*3),py=mix(78,[80,88,29][j],u)-28*sin(PI*u)+6*sin(.006*t+j*2);
   const pose=[24,23,28][j],poseB=[20,32,29][j];
   illusion(px,py,t<start+290?18:t<start+710?pose:poseB,j===2?.7:.84,alpha*(j===2?.72:.88),j===1);
   silk(q=>[mix(px,U,q)+9*sin(6*q+j+t*.004)*q,py+14+(V-py+7)*q+sin(q*5-t*.007)*16*q],9,alpha*.82,t*.007+j);
   gleam(px,py-5,alpha*(1-u),1.28)
  }
  let u=R(t,1137,2136);
  for(let k=0;k<3;k++){
    ring(U,148,58*u+14*k,10*u+3*k,col(k===1?hot:fire,.72*u*(1-blast)),k===0?2:.73)
  }
  if(seal>0&&t<2670)glow(U+2,90,92,fire,.41*seal*(1-blast));
 }else{
  charge(fx,fy,pulse(t,301,604,720,966)+pulse(t,1630,1884,2036,2159),.74*z);
  if(t>=1650&&t<=2560){
   let w=pulse(t,1650,1882,2240,2560);
   silk(u=>[mix(fx,U,u),mix(fy,V,u)+sin(PI*u)*(16*sin(12*u-t*.009)-6)],10,w*.82,t*.002)
  }
  const a=pulse(t,1550,1853,2455,2666);
  local(U,V,a,()=>{
   for(let d of [-1,1]){
    g.save();g.scale(d,1);g.translate((1-seal)*67+blast*73,0);
    const gradient=g.createLinearGradient(-3,0,64,0);
    gradient.addColorStop(0,col(edge,.93));gradient.addColorStop(.31,col(fire,.36));gradient.addColorStop(.78,col(edge,.42));gradient.addColorStop(1,col(dark,.07));
    path('M-2 -79 Q11 -18 -3 49 Q14 66 35 50 Q49 58 68 52 L52 -74 Q28 -62 -2 -79Z',gradient,light,.5);
    for(let n=0;n<=4;n++){
      let seed=12*n,ph=t*.005+n*.71;
      silk(q=>[seed+(4+6*q)*sin(q*5.4+ph)*q,-75+q*128+5*sin(4.6*n+q*3+ph)],n?8:11,n?.46:1,ph,!n)
    }
    silk(q=>[q*62,-73+12*sin(q*PI)+4*sin(q*PI*3-t*.004)],9,.97,driftT);
    for(let j=1;j<5;j++){
      let L=12*j;star(L,36+4*sin(j*3.3+driftT),j%2?3.9:2.4,.86,hot,driftT)
    }
    g.restore()
   }
   laceFlower(0,-6,(1.9+.3*sin(t*.009))*seal,seal,.006*t)
  });
  gleam(U,V-6,pulse(t,2231,2428,2467,2593),2.06);
  for(let j=0;j<15;j++){
    const u=mod(t/2044+prng(j),1),v=mod(j*.38,1);
    petal(-21+420*v+sin(j+u*10)*13,157-178*u,8*u+j,.54+prng(110+j)*.44,reveal*sin(u*PI)*.89,cos(j-u*9))
  }
 }
 hit(U,V-8,2440,1.88);scatter(U,V,2440,1.61,34,873);
 if(!under){
  // Five Signal motes travel from the released target to the caster.
  for(let j=0;j<5;j++){
    const u=(t-2482-89*j)/534;
    if(u<0||u>=1)continue;
    const pos=v=>[mix(83,237,v),mix(74,77,v)-sin(v*PI)*(49-19*j)+5*sin(v*TAU+j)];
    const [l,m]=pos(u),a=pulse(u,0,.1,.8,1);
    silk(q=>pos(Math.max(0,u-.318*(1-q))),4,.77*a,j,false);
    diamond(l,m,1.14,a,.22*sin(j+u*8));
    if(u>.83)star(l,m,13,(u-.83)*5,hot,u)
  }
  const gain=pulse(t,2926,3125,3288,3536);
  glow(235,76,24,aqua,gain*.7);gleam(235,76,gain,.79);
  for(let j=0;j<5;j++){
   let u=R(t,2968+j*89,3076+j*89);
   diamond(215+10*j,61-3*sin(PI*j/4),.69,u*(1-R(t,3404,3672)))
  }
  if(t>2398)ripple(94,94,2429,1.95,1,hot,533)
 }
 return
}

const A=beats[i]?.[0],B=i===3?106:98,D=i===3?76:101;
function sigilLoss(at,count){
 if(under)return;
 for(let j=0;j<count;j++){
  const u=(t-at-j*48)/386;if(u<0||u>=1)continue;
  let U=98+(j-count*.5)*12+7*sin(u*5+j),V=74-39*u;
  diamond(U,V,.86*(1-.5*u),sin(PI*u),u*2);
  spark(U,V+4,-1.45,14,.68,aqua,sin(PI*u))
 }
}
if(i===1){
 wind(537,788,.64);
 if(!under){
  const a=pulse(t,644,737,854,1073),u=R(t,674,805),v=R(t,801,1040),tipX=mix(fx+26,71,u)+62*v,tipY=mix(fy+19,91,u)-23*sin(PI*u)+38*v;
  silk(q=>[mix(fx,tipX,q)-sin(q*PI)*13*u,mix(fy,tipY,q)+sin(q*PI)*(13+12*sin(q*4-t*.016))],12,a,t*.01);
  gleam(tipX,tipY,a,.57);slash(B,D,A,.21,1.15)
 }
 hit(B,D,A,.84);scatter(B,D,A,.93);return
}
if(i===2){
 const a=pulse(t,518,652,965,1254),u=R(t,571,976),U=mix(213,74,u),V=mix(81,102,u);
 charge(fx,fy,pulse(t,244,472,546,737),.9);
 if(!under){
   for(let d of [-1,1]){
    silk(q=>[U+q*66+sin(q*7-t*.009)*10,V+d*((1-q)*32+sin(q*6+t*.01)*8)],16,a*.9,t*.012+d)
   }
   local(U,V,a,()=>{
     path('M0 -38C-14 -15 -16 20 3 37Q15 4 0 -38',col(fire,.61),light,.91);
     laceFlower(0,0,.98,a,t*.009)
   },.5+.58*u);
   ripple(B,D,943,1.28,.74,light,512)
 }
 hit(B,D,A,.94);scatter(B,D,A,.84);return
}
if(i===3||i===6||i===9){
 const dash=i===9,tap=i===6;
 wind(A-(dash?276:164),A+41,dash?1.04:.52,dash?184:98);
 if(!under){
  let a=pulse(t,A-144,A-45,A+22,A+112);
  if(!dash)join(B+3,D,fx,fy,tap?aqua:light,1.98,a);
  if(tap){
   bolt(107,99,fx+5,fy,tick,aqua,2,a);
   ripple(B,D,A,.68,.78,aqua,330);
   for(let j=0;j<2;j++){
    const u=(t-A-78*j)/412;
    if(u>0&&u<1){
     const U=mix(111,x-15,u),V=mix(93,cy,u)-29*sin(u*PI);
     diamond(U,V,.83,sin(PI*u),u*.5);
     spark(U,V,0,15,1.2,aqua,sin(PI*u))
    }
   }
   glow(cx-7,cy,21,aqua,.71*pulse(t,937,1036,1094,1256))
  }else if(dash){
   slash(96,99,A,.07,1.52);slash(108,83,A+46,-.16,.64);
   for(let j=0;j<3;j++){
    spark(149,81+16*j,PI,.85*(t-A+162),1.24,j?light:white,pulse(t,591,645,693,821))
   }
  }else gleam(fx,fy,a,.61)
 }
 if(dash)scatter(112,84,685,.98,14,607);
 hit(B,D,A,dash?1.18:tap?.83:.77);return
}
if(i===4||i===14){
 const heavy=i===14,strength=heavy?1.33:.98;
 wind(A-(heavy?275:222),A-5,.65*strength);
 if(under){
  let a=pulse(t,A-387,A-202,A-37,A+12);
  for(let j=0;j<3;j++)ring(100,147,Math.max(2,56-37*R(t,A-323,A)+j*8),7+j*1.45,col(light,a*.68),.8+j*.3);
  if(heavy)splitFloor(98,149,1080,1.22);
  scour(103,148,A,strength)
 }else{
  let a=pulse(t,A-196,A-80,A+33,A+178);
  silk(q=>[fx-q*17+8*sin(q*3),mix(fy,122,q)],10*strength,a,t*.01);
  slash(100,104,A,1.37,strength);
  if(heavy){ripple(101,128,A,1.36,1.3,light,560);fragments(106,120,A,1.15,16)}
 }
 hit(97,108,A,1.18*strength);scatter(100,125,A,1.1*strength,18);return
}
if(i===5){
 wind(514,870,.75);
 if(!under){
  const v=R(t,676,917),a=pulse(t,654,751,884,1070);
  silk(q=>[114+17*q-34*sin(PI*q),131-104*v*q],10,a,t*.014);
  slash(B,D,A,-1.13,1.18);splitGuard(98,95,A,1.03);
  bolt(102,137,91,52,tick,fire,1.2,pulse(t,786,858,903,1043))
 }
 hit(B,D,A,1.08);scatter(B,D,A,1);return
}
if(i===7){
 charge(fx,fy,pulse(t,202,490,562,735),.98);
 if(!under){
  for(let j=0;j<3;j++){
    const u=R(t,533+83*j,920+83*j),a=pulse(t,514+j*82,649+j*82,907+j*82,1111+j*82);
    let U=mix(207,85,u),V=mix(84,103,u);
    local(U,V,a,()=>{
     ring(0,0,13,35,fire,3);ring(0,0,14.5,35.6,hot,1.13);
     for(let n=0;n<6;n++){let w=n*PI/3-t*.009;star(13*cos(w),35*sin(w),3.1,1,hot,w)}
    },.46+u*.72)
  }
  ripple(B,D,A,1.18,1,hot,430);ripple(B,D,A+138,.95,1,light,412)
 }
 hit(B,D,A,.78);return
}
if(i===8){
 wind(493,714,.47);
 const v=R(t,504,1017),a=pulse(t,486,652,855,1179);
 const phase=-.93+v*TAU;
 const ribbon=q=>[x+77*z*cos(q*2.99+phase),cy+29*z*sin(q*2.99+phase)-9*cos(q*2.99+phase)];
 if(under){
  silk(q=>[x+69*z*cos(3.55*q+phase+2.8),cy+26*z*sin(3.55*q+phase+2.8)],14,a*.88,t*.01)
 }else{
  silk(ribbon,11,a,t*.011);
  gleam(...ribbon(.95),a,.75);slash(100,94,A,-.32,1.32,true)
 }
 hit(B,D,A,1.14);scatter(B,D,A,1.12,15);return
}
if(i===10){
 wind(607,932,.57);splitGuard(106,100,A,1.43);
 if(!under){
  const a=pulse(t,778,901,A+22,1124);
  for(let d of [-1,1]){
   silk(q=>[mix(fx+5,89,q),mix(fy+4*d,D,q)+16*d*sin(PI*q)],5,a,t*.012);
   slash(102,98,A+.5*(1+d)*32,d*.73,1.08,d===1)
  }
 }
 hit(103,100,A,1.3);scatter(103,100,A,.8);return
}
if(i===11){
 const u=R(t,321,701),v=R(t,738,985),a=pulse(t,289,522,913,1155);
 if(under){
  glow(95,92,70,fire,a*.57);
  silk(q=>[mix(110,230,q),77+sin(-t*.011+q*8)*22],9,a*.73,t*.01);
 }else{
  illusion(235-93*u-51*v,86-17*sin(PI*u)+19*v,t<555?28:t<768?20:24,.94,a*.84);
  ripple(99,94,628,1.07,.7,light,328);
  bolt(89,76,108,130,tick,light,1.46,pulse(t,592,653,940,1069));
  sigilLoss(944,3)
 }
 hit(104,85,640,.75);hit(90,106,940,.92);scatter(107,102,943,.81,12);return
}
if(i===13){
 const a=pulse(t,424,757,1064,1134),v=R(t,461,766),u=R(t,1061,1569);
 charge(fx,fy,pulse(t,213,392,551,693),.83);
 if(under){
   glow(95,99,65,fire,a*.69);
   if(v>0)ring(96,143,45*v,10,col(hot,a),1.35)
 }else{
  const corners=[[0,-63],[33,-48],[45,-10],[31,36],[0,50],[-31,36],[-45,-10],[-33,-48]];
  local(96,99,a,()=>{
    for(let j=0;j<8;j++){
      const [U,V]=corners[j],[W,H]=corners[(j+1)%8];
      path('M0 -3L'+U+' '+V+'L'+W+' '+H+'Z',col(j%2?edge:fire,.36),col(light,.87),.84)
    }
    for(let d of [-1,1])silk(q=>[d*43*sin(PI*q),-61+108*q],10,a,t*.007);
    const b=R(t,743,1003);
    for(let j=0;j<7;j++)bolt(0,-3,38*b*cos(j*.89),41*b*sin(j*.89),13+j,light,.73,b);
    laceFlower(0,-3,1.12,.96,t*.003)
  },v);
  if(t>1070&&t<1612){
   for(let j=0;j<27;j++){
    let th=TAU*j/27,L=(16+prng(j+83)*22)+u*(28+45*prng(j+15));
    local(96+cos(th)*L,95+sin(th)*L+u*u*35,1-u*u,()=>{
      path('M-2 -9L6 1L1 8L-5 4Z',col(fire,.67),light,.65);
      path('M-2 -9L1 7L-5 4Z',col(hot,.86))
    },.44+prng(j+27)*.66,th+u*(j%5+2))
   }
   ripple(96,96,1080,1.68,1,hot,481)
  }
 }
 hit(96,96,760,.64);hit(96,96,1080,1.41);scatter(96,96,1080,1.2,16);return
}

}
const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Render behind both independent fighters, in the shared 360 × 200 arena.
function scenery(g,{i,t,rad}){
 const ac=images.sky&&i===15?pulse(t,225,800,3230,3910):0;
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
