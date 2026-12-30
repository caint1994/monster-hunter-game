// Cindergeist • Standard and Radiant battle animation
window.ScanbornRemakes.register('Cindergeist', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Hover","rect":[0,0,362,368],"pad":5,"width":117,"height":94,"hand":[-36.27,-37.6],"tip":[14.04,-82.72],"core":[-3.51,-45.12],"crest":[-36.27,-47.94]},
  {"src":"std1","name":"Billow","rect":[362,0,324,380],"pad":5,"width":118,"height":95,"hand":[-46.02,-50.35],"tip":[15.34,-85.5],"core":[-3.54,-45.6],"crest":[-35.4,-58.9]},
  {"src":"std1","name":"Blink","rect":[686,0,358,365],"pad":5,"width":116,"height":94,"hand":[-35.96,-36.660000000000004],"tip":[15.08,-82.72],"core":[-3.48,-45.12],"crest":[-35.96,-46.06]},
  {"src":"std1","name":"Dip","rect":[0,380,341,304],"pad":5,"width":111,"height":90,"hand":[-31.080000000000002,-21.599999999999998],"tip":[12.209999999999999,-79.2],"core":[-3.33,-43.199999999999996],"crest":[-29.970000000000002,-29.699999999999996]},
  {"src":"std1","name":"Gape","rect":[341,380,314,364],"pad":5,"width":112,"height":100,"hand":[-43.68,-53],"tip":[17.92,-83],"core":[-3.36,-48],"crest":[-35.84,-65.99999999999999]},
  {"src":"std1","name":"Drive","rect":[655,380,409,245],"pad":5,"width":126,"height":81,"hand":[-44.099999999999994,-12.150000000000002],"tip":[18.900000000000002,-72.9],"core":[-3.78,-38.879999999999995],"crest":[-46.62,-27.54]},
  {"src":"std1","name":"Lunge","rect":[0,744,388,246],"pad":5,"width":130,"height":82,"hand":[-53.300000000000004,-25.420000000000005],"tip":[20.800000000000004,-74.62],"core":[-3.9,-39.36],"crest":[-42.89999999999999,-41.82]},
  {"src":"std1","name":"Snap","rect":[388,744,401,239],"pad":5,"width":132,"height":68,"hand":[-46.199999999999996,-6.119999999999997],"tip":[21.120000000000005,-59.84],"core":[-3.96,-32.64],"crest":[-44.879999999999995,-14.279999999999998]},
  {"src":"std1","name":"Swipe","rect":[789,744,383,312],"pad":5,"width":119,"height":96,"hand":[-27.369999999999997,-25.92],"tip":[21.420000000000005,-85.44],"core":[-3.57,-46.08],"crest":[-28.56,-34.56]},
  {"src":"std2","name":"Coil","rect":[0,0,283,318],"pad":5,"width":101,"height":99,"hand":[-24.24,-35.64],"tip":[22.22,-91.08],"core":[-3.03,-47.519999999999996],"crest":[-25.25,-46.529999999999994]},
  {"src":"std2","name":"Ascend","rect":[283,0,326,358],"pad":5,"width":103,"height":104,"hand":[-44.29,-68.63999999999999],"tip":[14.420000000000002,-93.60000000000001],"core":[-3.09,-49.92],"crest":[-35.019999999999996,-76.96]},
  {"src":"std2","name":"Streak","rect":[609,0,407,214],"pad":5,"width":141,"height":71,"hand":[-56.400000000000006,-7.809999999999999],"tip":[23.970000000000006,-65.32000000000001],"core":[-4.2299999999999995,-34.08],"crest":[-53.58,-19.17]},
  {"src":"std2","name":"Dive","rect":[0,358,346,363],"pad":5,"width":99,"height":107,"hand":[-26.73,-13.91],"tip":[19.799999999999997,-96.3],"core":[-2.9699999999999998,-51.36],"crest":[-29.7,-27.82]},
  {"src":"std2","name":"Skim","rect":[346,358,395,198],"pad":5,"width":135,"height":63,"hand":[-51.3,-4.409999999999997],"tip":[-2.7000000000000024,-57.96],"core":[-4.05,-30.24],"crest":[-48.6,-10.080000000000002]},
  {"src":"std2","name":"Apex","rect":[741,358,364,367],"pad":5,"width":110,"height":102,"hand":[-25.299999999999997,-22.439999999999998],"tip":[1.100000000000001,-91.8],"core":[-3.3,-48.96],"crest":[-28.6,-30.600000000000005]},
  {"src":"std2","name":"Slash","rect":[0,725,364,321],"pad":5,"width":121,"height":101,"hand":[-42.349999999999994,-70.69999999999999],"tip":[19.360000000000003,-89.89],"core":[-3.63,-48.48],"crest":[-29.04,-78.78]},
  {"src":"std2","name":"Crash","rect":[364,725,291,388],"pad":5,"width":88,"height":111,"hand":[-19.36,-5.550000000000005],"tip":[0.8800000000000008,-98.79],"core":[-2.6399999999999997,-53.28],"crest":[-21.119999999999997,-14.43]},
  {"src":"std2","name":"Bite","rect":[655,725,408,259],"pad":5,"width":135,"height":79,"hand":[-55.35,-23.700000000000003],"tip":[20.250000000000004,-71.10000000000001],"core":[-4.05,-37.92],"crest":[-47.25,-39.5]},
  {"src":"std3","name":"Focus","rect":[0,0,350,267],"pad":5,"width":117,"height":86,"hand":[-33.93000000000001,-24.080000000000002],"tip":[9.359999999999996,-74.82],"core":[-3.51,-41.28],"crest":[-35.1,-34.4]},
  {"src":"std3","name":"Inhale","rect":[350,0,336,367],"pad":5,"width":106,"height":99,"hand":[-46.64,-50.49],"tip":[15.900000000000002,-89.10000000000001],"core":[-3.1799999999999997,-47.519999999999996],"crest":[-34.98,-60.39]},
  {"src":"std3","name":"Cast","rect":[686,0,402,333],"pad":5,"width":121,"height":93,"hand":[-45.980000000000004,-33.48],"tip":[21.780000000000005,-80.91],"core":[-3.63,-44.64],"crest":[-44.769999999999996,-53.010000000000005]},
  {"src":"std3","name":"Shroud","rect":[0,367,372,333],"pad":5,"width":110,"height":99,"hand":[-35.2,-31.679999999999996],"tip":[19.800000000000004,-85.14],"core":[-3.3,-47.519999999999996],"crest":[-34.1,-42.57000000000001]},
  {"src":"std3","name":"Brace","rect":[372,367,334,340],"pad":5,"width":99,"height":94,"hand":[-26.73,-35.72],"tip":[13.860000000000001,-83.66],"core":[-2.9699999999999998,-45.12],"crest":[-21.779999999999998,-40.42]},
  {"src":"std3","name":"Unfurl","rect":[706,367,412,389],"pad":5,"width":121,"height":100,"hand":[-15.73,-44.99999999999999],"tip":[15.73,-87],"core":[-3.63,-48],"crest":[-14.52,-57.00000000000001]},
  {"src":"std3","name":"Aim","rect":[0,756,386,311],"pad":5,"width":115,"height":94,"hand":[-29.900000000000002,-11.28],"tip":[17.250000000000004,-81.78],"core":[-3.4499999999999997,-45.12],"crest":[-34.5,-24.44]},
  {"src":"std3","name":"Recoil","rect":[386,756,359,384],"pad":5,"width":110,"height":106,"hand":[-33,-75.25999999999999],"tip":[28.6,-83.74000000000001],"core":[-3.3,-50.879999999999995],"crest":[-22,-83.74000000000001]},
  {"src":"std3","name":"Weaken","rect":[745,756,357,304],"pad":5,"width":108,"height":88,"hand":[-35.63999999999999,-27.280000000000005],"tip":[10.799999999999997,-77.44],"core":[-3.2399999999999998,-42.239999999999995],"crest":[-34.56,-39.599999999999994]},
  {"src":"std4","name":"Recover","rect":[0,0,342,329],"pad":5,"width":114,"height":93,"hand":[-28.5,-26.970000000000002],"tip":[19.380000000000006,-81.84],"core":[-3.42,-44.64],"crest":[-29.64,-38.13]},
  {"src":"std4","name":"Proud","rect":[342,0,356,369],"pad":5,"width":111,"height":99,"hand":[-44.400000000000006,-53.46],"tip":[23.309999999999995,-90.09],"core":[-3.33,-47.519999999999996],"crest":[-35.52,-62.37]},
  {"src":"std4","name":"Howl","rect":[698,0,279,410],"pad":5,"width":95,"height":106,"hand":[-38,-73.14],"tip":[18.999999999999996,-86.92],"core":[-2.85,-50.879999999999995],"crest":[-26.6,-81.62]},
  {"src":"std4","name":"Flare","rect":[0,410,364,407],"pad":5,"width":103,"height":111,"hand":[-31.93,-81.03],"tip":[24.72,-95.46],"core":[-3.09,-53.28],"crest":[-19.57,-87.69]},
  {"src":"std4","name":"Sweep","rect":[364,410,416,336],"pad":5,"width":120,"height":97,"hand":[-16.8,-32.01],"tip":[27.599999999999998,-85.36],"core":[-3.5999999999999996,-46.559999999999995],"crest":[-16.8,-41.71000000000001]},
  {"src":"std4","name":"Crest","rect":[780,410,313,433],"pad":5,"width":101,"height":116,"hand":[-42.42,-62.64],"tip":[11.11,-95.12],"core":[-3.03,-55.68],"crest":[-33.33,-73.08]},
  {"src":"std4","name":"Falter","rect":[0,843,346,347],"pad":5,"width":105,"height":98,"hand":[-32.55,-35.28],"tip":[-11.549999999999999,-85.26],"core":[-3.15,-47.04],"crest":[-34.65,-41.160000000000004]},
  {"src":"std4","name":"Sink","rect":[346,843,404,225],"pad":5,"width":118,"height":61,"hand":[-34.220000000000006,-7.319999999999999],"tip":[-25.959999999999997,-53.07],"core":[-3.54,-29.279999999999998],"crest":[-34.220000000000006,-14.03]},
  {"src":"std4","name":"Ash","rect":[750,843,398,177],"pad":5,"width":124,"height":49,"hand":[-40.919999999999995,-9.799999999999997],"tip":[-42.16,-39.2],"core":[-3.7199999999999998,-23.52],"crest":[-32.24,-17.15]}
],rad:[
  {"src":"rad1","name":"Hover","rect":[0,0,402,317],"pad":5,"width":140.4,"height":112.8,"hand":[-42.12,-38.352],"tip":[28.079999999999995,-93.624],"core":[-4.212,-54.144],"crest":[-36.504000000000005,-53.016]},
  {"src":"rad1","name":"Billow","rect":[402,0,380,356],"pad":5,"width":141.6,"height":114,"hand":[-43.896,-55.86],"tip":[38.232,-99.17999999999999],"core":[-4.247999999999999,-54.72],"crest":[-33.983999999999995,-66.12]},
  {"src":"rad1","name":"Blink","rect":[782,0,392,310],"pad":5,"width":139.2,"height":112.8,"hand":[-40.368,-39.48],"tip":[32.016,-97.008],"core":[-4.175999999999999,-54.144],"crest":[-37.583999999999996,-51.888]},
  {"src":"rad1","name":"Dip","rect":[0,356,371,298],"pad":5,"width":133.2,"height":108,"hand":[-35.964,-30.240000000000002],"tip":[31.967999999999996,-90.72],"core":[-3.9959999999999996,-51.839999999999996],"crest":[-30.635999999999996,-41.04]},
  {"src":"rad1","name":"Gape","rect":[371,356,363,340],"pad":5,"width":134.4,"height":120,"hand":[-40.32,-61.2],"tip":[26.879999999999995,-104.4],"core":[-4.032,-57.599999999999994],"crest":[-30.912,-78]},
  {"src":"rad1","name":"Drive","rect":[734,356,430,225],"pad":5,"width":151.2,"height":97.2,"hand":[-55.943999999999996,-27.216000000000005],"tip":[31.751999999999992,-81.648],"core":[-4.536,-46.656],"crest":[-48.384,-42.767999999999994]},
  {"src":"rad1","name":"Lunge","rect":[0,696,406,298],"pad":5,"width":156,"height":98.39999999999999,"hand":[-46.8,-54.12],"tip":[10.919999999999993,-73.8],"core":[-4.68,-47.23199999999999],"crest":[-40.56,-72.81599999999999]},
  {"src":"rad1","name":"Snap","rect":[406,696,426,239],"pad":5,"width":158.4,"height":81.6,"hand":[-52.272,-17.951999999999998],"tip":[34.848,-70.17599999999999],"core":[-4.752,-39.168],"crest":[-44.352000000000004,-27.743999999999996]},
  {"src":"rad1","name":"Swipe","rect":[832,696,405,344],"pad":5,"width":142.79999999999998,"height":115.19999999999999,"hand":[-37.128,-34.56],"tip":[27.13199999999999,-97.91999999999999],"core":[-4.283999999999999,-55.29599999999999],"crest":[-34.27199999999999,-41.471999999999994]},
  {"src":"rad2","name":"Coil","rect":[0,0,326,319],"pad":5,"width":121.19999999999999,"height":118.8,"hand":[-32.724,-38.01599999999999],"tip":[24.23999999999999,-100.97999999999999],"core":[-3.6359999999999997,-57.023999999999994],"crest":[-24.24,-54.647999999999996]},
  {"src":"rad2","name":"Ascend","rect":[326,0,365,304],"pad":5,"width":123.6,"height":124.8,"hand":[-39.552,-81.12],"tip":[21.012000000000004,-111.072],"core":[-3.7079999999999997,-59.903999999999996],"crest":[-34.608000000000004,-92.352]},
  {"src":"rad2","name":"Streak","rect":[691,0,421,199],"pad":5,"width":169.2,"height":85.2,"hand":[-57.52799999999999,-20.448],"tip":[25.380000000000003,-73.272],"core":[-5.076,-40.896],"crest":[-50.76,-30.672]},
  {"src":"rad2","name":"Dive","rect":[0,319,345,355],"pad":5,"width":118.8,"height":128.4,"hand":[-32.076,-23.11200000000001],"tip":[23.759999999999994,-110.424],"core":[-3.5639999999999996,-61.632],"crest":[-28.511999999999997,-42.372]},
  {"src":"rad2","name":"Skim","rect":[345,319,396,177],"pad":5,"width":162,"height":75.6,"hand":[-56.699999999999996,-9.072],"tip":[19.439999999999998,-55.187999999999995],"core":[-4.859999999999999,-36.288],"crest":[-50.22,-18.144]},
  {"src":"rad2","name":"Apex","rect":[741,319,385,316],"pad":5,"width":132,"height":122.39999999999999,"hand":[-33,-28.151999999999997],"tip":[2.6400000000000023,-111.384],"core":[-3.96,-58.751999999999995],"crest":[-31.68,-41.61599999999999]},
  {"src":"rad2","name":"Slash","rect":[0,674,383,294],"pad":5,"width":145.2,"height":121.19999999999999,"hand":[-42.108000000000004,-84.83999999999999],"tip":[11.615999999999993,-98.172],"core":[-4.356,-58.175999999999995],"crest":[-31.943999999999992,-96.96]},
  {"src":"rad2","name":"Crash","rect":[383,674,350,391],"pad":5,"width":105.6,"height":133.2,"hand":[-17.951999999999998,-5.328000000000004],"tip":[-10.559999999999997,-114.55199999999999],"core":[-3.1679999999999997,-63.93599999999999],"crest":[-15.840000000000002,-21.312]},
  {"src":"rad2","name":"Bite","rect":[733,674,421,227],"pad":5,"width":162,"height":94.8,"hand":[-56.699999999999996,-28.440000000000005],"tip":[25.920000000000005,-78.684],"core":[-4.859999999999999,-45.504],"crest":[-51.84,-49.296]},
  {"src":"rad3","name":"Focus","rect":[0,0,374,239],"pad":5,"width":140.4,"height":103.2,"hand":[-37.908,-28.896000000000004],"tip":[14.039999999999997,-89.784],"core":[-4.212,-49.536],"crest":[-33.696,-39.216]},
  {"src":"rad3","name":"Inhale","rect":[374,0,388,319],"pad":5,"width":127.19999999999999,"height":118.8,"hand":[-41.97599999999999,-58.211999999999996],"tip":[19.080000000000002,-104.544],"core":[-3.8159999999999994,-57.023999999999994],"crest":[-33.071999999999996,-73.65599999999999]},
  {"src":"rad3","name":"Cast","rect":[762,0,417,260],"pad":5,"width":145.2,"height":111.6,"hand":[-46.464,-39.059999999999995],"tip":[29.039999999999992,-89.28],"core":[-4.356,-53.568],"crest":[-45.01199999999999,-63.612]},
  {"src":"rad3","name":"Shroud","rect":[0,319,365,299],"pad":5,"width":132,"height":118.8,"hand":[-31.68,-43.955999999999996],"tip":[17.16,-103.356],"core":[-3.96,-57.023999999999994],"crest":[-25.080000000000002,-55.836]},
  {"src":"rad3","name":"Brace","rect":[365,319,327,301],"pad":5,"width":118.8,"height":112.8,"hand":[-32.076,-53.016],"tip":[16.632,-95.88],"core":[-3.5639999999999996,-54.144],"crest":[-20.195999999999998,-59.784]},
  {"src":"rad3","name":"Unfurl","rect":[692,319,429,317],"pad":5,"width":145.2,"height":120,"hand":[-27.587999999999997,-49.2],"tip":[17.424,-104.4],"core":[-4.356,-57.599999999999994],"crest":[-26.135999999999996,-61.2]},
  {"src":"rad3","name":"Aim","rect":[0,636,407,281],"pad":5,"width":138,"height":112.8,"hand":[-40.02,-15.792000000000002],"tip":[22.080000000000005,-99.264],"core":[-4.14,-54.144],"crest":[-40.02,-32.712]},
  {"src":"rad3","name":"Recoil","rect":[407,636,366,343],"pad":5,"width":132,"height":127.19999999999999,"hand":[-39.6,-80.136],"tip":[21.120000000000005,-114.47999999999999],"core":[-3.96,-61.05599999999999],"crest":[-25.080000000000002,-89.03999999999999]},
  {"src":"rad3","name":"Weaken","rect":[773,636,407,279],"pad":5,"width":129.6,"height":105.6,"hand":[-38.879999999999995,-43.296],"tip":[3.8880000000000035,-88.704],"core":[-3.888,-50.687999999999995],"crest":[-34.992,-53.855999999999995]},
  {"src":"rad4","name":"Recover","rect":[0,0,358,289],"pad":5,"width":136.79999999999998,"height":111.6,"hand":[-35.568,-32.364000000000004],"tip":[28.72799999999999,-95.976],"core":[-4.103999999999999,-53.568],"crest":[-34.199999999999996,-44.64]},
  {"src":"rad4","name":"Proud","rect":[358,0,366,309],"pad":5,"width":133.2,"height":118.8,"hand":[-43.95599999999999,-59.4],"tip":[23.976000000000006,-105.732],"core":[-3.9959999999999996,-57.023999999999994],"crest":[-33.3,-71.28]},
  {"src":"rad4","name":"Howl","rect":[724,0,370,371],"pad":5,"width":114,"height":127.19999999999999,"hand":[-37.62,-85.22399999999999],"tip":[27.36,-106.84799999999998],"core":[-3.42,-61.05599999999999],"crest":[-26.22,-92.856]},
  {"src":"rad4","name":"Flare","rect":[0,371,374,373],"pad":5,"width":123.6,"height":133.2,"hand":[-30.9,-95.90399999999998],"tip":[29.663999999999998,-111.88799999999999],"core":[-3.7079999999999997,-63.93599999999999],"crest":[-19.775999999999996,-105.228]},
  {"src":"rad4","name":"Sweep","rect":[374,371,400,322],"pad":5,"width":144,"height":116.39999999999999,"hand":[-27.36,-47.724],"tip":[28.799999999999994,-97.776],"core":[-4.32,-55.87199999999999],"crest":[-21.6,-59.364]},
  {"src":"rad4","name":"Crest","rect":[774,371,363,418],"pad":5,"width":121.19999999999999,"height":139.2,"hand":[-37.571999999999996,-79.34400000000001],"tip":[24.23999999999999,-122.496],"core":[-3.6359999999999997,-66.81599999999999],"crest":[-29.087999999999997,-89.088]},
  {"src":"rad4","name":"Falter","rect":[0,789,343,332],"pad":5,"width":126,"height":117.6,"hand":[-34.02,-49.392],"tip":[6.300000000000006,-103.488],"core":[-3.78,-56.44799999999999],"crest":[-32.76,-57.623999999999995]},
  {"src":"rad4","name":"Sink","rect":[343,789,384,196],"pad":5,"width":141.6,"height":73.2,"hand":[-42.48,-10.248000000000001],"tip":[-39.648,-60.02400000000001],"core":[-4.247999999999999,-35.136],"crest":[-42.48,-17.568]},
  {"src":"rad4","name":"Ash","rect":[727,789,388,152],"pad":5,"width":148.79999999999998,"height":58.8,"hand":[-49.103999999999985,-17.64],"tip":[-10.416,-45.864],"core":[-4.4639999999999995,-28.223999999999997],"crest":[-46.12799999999999,-28.811999999999998]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Soot Swipe","ms":1880,"pre":320,"impact":800,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Smoke Puff","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Spectral Flicker","ms":1720,"pre":320,"impact":640,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Ash Lock","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Phantom Pursuit","ms":1920,"pre":320,"impact":760,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":["Titan Crash"]},
  {"i":15,"name":"Ghost Lantern","ms":4280,"pre":320,"impact":2440,"aliases":[]},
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
take(1,[0,239,3,391,4,525,5,654,6,829,7,985,8,1129,3,1278,5,1424,27,1600,0],[192,0,0],[437,14,7],[550,0,5,.16],[756,0,-5,1],[879,0,-9,1.051],[1061,0,-15,.89],[1240,0,-3,.48],[1457,6,4],[1661,0,0]);
take(2,[0,226,18,354,19,552,20,790,24,986,18,1170,27,1326,2,1448,0],[140,0,0],[491,8,3],[617,-9,1],[812,6,-2],[1342,0,0]);
take(3,[0,223,18,328,3,424,5,514,7,676,3,814,11,952,27,1144,0],[213,0,0],[342,4,-4],[558,0,-5,.89],[619,0,-3,.91],[848,0,1,.15],[1022,3,0],[1151,0,0]);
take(4,[0,229,9,353,10,524,14,702,12,852,13,1054,21,1184,10,1310,11,1475,27,1638,0],[215,0,0],[314,7,-8],[590,0,32,.53],[651,0,33,.59],[853,0,-1,1],[915,0,-26,1],[965,0,-24,1],[1052,0,-1,.96],[1134,0,0,.85],[1360,0,9,.19],[1575,0,0]);
take(5,[0,199,18,350,9,502,10,632,11,772,15,964,8,1120,23,1317,3,1484,27,1600,0],[207,0,0],[432,8,-11],[504,0,-3,.09],[646,0,-4,.38],[844,0,5,1],[986,0,12,1.03],[1192,0,4,.44],[1466,0,0]);
take(6,[0,203,1,318,3,413,11,561,7,775,18,937,28,1108,27,1306,0],[224,0,0],[369,4,3],[630,0,3,.92],[697,0,1,.94],[941,0,5,.17],[1162,4,2],[1300,0,0]);
take(7,[0,198,18,323,19,508,23,643,20,824,24,1073,28,1203,18,1426,0],[162,0,0],[498,4,6],[689,-11,-2],[904,2,-4],[1353,0,0]);
take(8,[0,237,3,343,9,469,4,591,15,713,8,931,31,1109,23,1289,3,1473,27,1653,0],[263,0,0],[448,9,4],[619,0,7,.56],[778,0,-4,1],[955,0,-11,1],[1149,0,-3,.59],[1468,0,0]);
take(9,[0,234,18,344,9,470,11,622,17,752,7,875,13,1014,3,1131,11,1267,1,1448,0],[273,0,0],[449,9,0],[553,0,-6,.27],[677,0,3,1.06],[802,0,6,1],[909,0,-9,.91],[1117,0,-9,.67],[1294,3,1],[1412,0,0]);
take(10,[0,220,21,362,9,551,5,648,11,818,17,917,7,1052,8,1242,21,1391,5,1551,27,1673,0],[240,0,0],[487,8,4],[711,0,2,.42],[875,0,-5,.79],[968,0,-9,.99],[1159,0,-8,.97],[1477,0,4,.11],[1610,0,0]);
take(11,[0,209,18,303,24,425,20,574,23,713,18,821,20,979,23,1116,28,1274,2,1399,0],[226,0,0],[431,-9,4],[678,7,0],[861,-10,-5],[998,8,5],[1301,0,0]);
take(12,[0,192,9,338,19,525,31,693,20,896,24,1120,23,1346,18,1522,28,1714,27,1861,0],[191,0,0],[438,7,5],[717,-11,0],[983,4,-5],[1210,-7,2],[1543,3,4],[1813,0,0]);
take(13,[0,241,18,382,19,517,20,708,24,846,31,968,20,1141,23,1296,18,1453,27,1585,0],[252,0,0],[443,7,4],[615,-7,2],[835,6,-2],[1056,-11,0],[1231,3,2],[1479,0,0]);
take(14,[0,187,3,302,9,465,10,658,14,817,12,957,16,1143,13,1358,21,1475,10,1614,11,1733,27,1853,0],[209,0,0],[422,6,-8],[718,0,54,.72],[790,0,56,.78],[899,0,32,.92],[1074,0,9,1],[1143,0,5,1],[1200,0,-28,1],[1270,0,-24,.91],[1355,0,-1,.82],[1505,0,4,.59],[1733,0,0]);
take(15,[0,296,18,512,19,734,28,906,29,1122,32,1323,23,1501,31,1689,24,1790,20,2028,18,2182,21,2365,23,2561,24,2722,19,2927,28,3091,29,3215,32,3432,23,3597,28,3773,27,3925,0],[239,0,0],[659,8,9],[1142,2,19],[1541,2,12],[1839,-15,4],[2125,7,-3],[2455,-3,1],[2707,7,-1],[3047,1,8],[3281,0,18],[3570,0,7],[3932,0,0]);
take(16,[0,318,3,472,21,872,22,1137,21,1443,3,1609,27,1783,0],[240,0,0],[554,-7,-6],[1125,-5,-8],[1608,0,0]);
take(17,[0,371,1,498,18,634,25,848,26,1035,27,1265,3,1409,0],[589,0,0],[737,19,4],[923,15,-13],[1105,4,-9],[1371,0,0]);
take(18,[0,242,26,406,18,592,19,722,28,974,23,1208,32,1432,28,1616,1,1790,0],[295,0,-8],[626,0,-4],[1049,0,5],[1317,0,6],[1695,0,0]);
take(19,[0,243,3,379,19,549,29,759,30,1075,32,1289,23,1481,29,1684,30,1885,32,2184,23,2361,28,2581,1,2796,28],[224,0,0],[384,0,-6],[864,0,12],[1160,0,9],[1458,0,1],[1810,0,16],[2020,0,14],[2359,0,3],[2740,0,0]);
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
 const [dx,lift0,f]=route(t,q.path);
 // The flying skull tracks the attack. The hem can swing around it as the pose changes.
 const idle=TAU*t/1533.333333,drift=(1-.92*f)*(i===20?1-R(t,219,742):i===0?1:.46);
 const hover=drift*(5*sin(idle-.24)+.91*sin(2*idle+.17)),lean=drift*2.58*sin(idle+.12);
 const target=({1:93,3:102,4:109,5:94,6:102,8:95,9:98,10:104,14:92}[i]??106)+z*(i===14?41:i===4?50:55);
 const x=mix(X+dx+lean,target,f);
 let y=84-hover-lift0+p.height*.5;
 if(i===0&&k===1)y+=4*z;
 if(i===20&&k===34)y-=6*z*(1-R(t,1138,1350));
 if(i===20)y=mix(y,ground,R(t,1128,1433));
 y=Math.min(y,ground-(i===20?0:5));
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
  ct.fillStyle=q.rad?'#20f5d2ab':'#ff8030bc';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad}=s;
 const fade=clean?0:i===20?R(t,1797,2231):0;
 if(!clean){
  const shade=(1-.8*C((lift+6)/87))*(1-fade);
  pool(g,x,ground-2,58*z,z*8.4,shade*.87);
  if(lift<12)pool(g,x-2*z,ground-1,p.width*.442,4.65*z,.65*(1-lift/12)*(1-fade))
  if(i===9&&t>432&&t<911){
   speedEcho(g,s,114,.2);speedEcho(g,s,71,.31);speedEcho(g,s,35,.42)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.save();g.globalAlpha*=1-fade;
 if(!clean&&i===11)g.globalAlpha*=1-.52*(pulse(t,480,546,612,698)+pulse(t,785,860,925,1024));
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
 g.restore();
}

const mineralMask=new Map();
function lightVeins(g,s,amount){
 const {x,y,p,rad}=s;
 let cv=mineralMask.get(p);
 if(!cv){
   const src=frameCanvas(p);
   cv=mkcanvas(src.width,src.height);
   const q=cv.getContext('2d'),map=src.getContext('2d').getImageData(0,0,src.width,src.height),d=map.data;
   for(let l=0;l<d.length;l+=4){
    let r=d[l],gr=d[l+1],b=d[l+2];
    const a=rad?C((gr-r-46)/89)*C((gr-90)/135):C((r-b-88)/64)*C((gr-74)/73)*C((r-155)/94);
    d[l+3]*=a;d[l]=rad?90:255;d[l+1]=rad?255:178;d[l+2]=rad?241:36;
   }
   q.putImageData(map,0,0);mineralMask.set(p,cv)
 }
 const [,,w,h]=p.rect,B=p.pad,dw=p.width/(w-B*2),dh=p.height/(h-B*2);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=amount;
 g.drawImage(cv,x-p.width*.5-B*dw,y-p.height-B*dh,w*dw,h*dh);g.restore()
}

const palettes=[['#ffffff','#fff5c4','#ffd058','#ff7825','#c42a24','#381724'],['#ffffff','#ecffff','#85fff4','#15ecca','#2856b7','#16143f']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#86fff2':'#ffaa5c',alloy=rad?'#e8dbff':'#ffbf69',gold='#ffdf7e';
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
function burn(U,V,w,theta,alpha,colour=fire,seed=0){
 if(alpha<.01||w<=0)return;
 const flick=sin(t*.027+seed)*.15;
 local(U,V,alpha,()=>{
  const grad=g.createLinearGradient(0,3,0,-33);
  grad.addColorStop(0,col(edge,.12));grad.addColorStop(.48,colour);grad.addColorStop(1,light);
  path('M-7 4 Q-14 -3 -8 -17 Q-9 -10 -5 -8 C-8 -20 7 -23 1 -34 C16 -22 -2 -17 5 -12 L9 -20 Q14 -3 5 3 Z',grad);
  path('M-5 3 Q-9 -6 -5 -11 L-3 -7 Q-4 -15 4 -22 Q0 -16 5 -9 Q10 -3 3 3 Z',light);
  path('M-2 3 Q-5 -4 1 -12 C0 -5 6 -3 3 3 Z',hot);
 },w*(1+flick),theta+.12*sin(.019*t+seed*.7));
}
function signal(U,V,at,len,colour='#93ffdf'){
 if(under)return;
 for(let j=0;j<3;j++){
    let u=C((t-at-j*91)/len);
    local(U,V-33*u,.93*sin(PI*u),()=>{
      path('M-9 1 L0 -5 L9 1 L9 5 L0 -.5 L-9 5Z',colour,'#1c3849',.8);
      path('M-8 1 L0 -4 L8 1',null,white,.86)
    },.89);
 }
}
function wall(U,V,power,hard=0,deflect=0){
 if(!power)return;
 local(U+5*deflect,V,power,()=>{
   if(under){
     glow(0,0,54,fire,.49);
     ring(0,0,19,54,light,1.12);
     for(let j=-3;j<=3;j++){
       const f=j*PI/8;star(19*cos(f),54*sin(f),4,.89,hot,f)
     }
     return
   }
   const gradient=g.createLinearGradient(-20,0,29,0);
   gradient.addColorStop(0,col(fire,.57));gradient.addColorStop(1,col(edge,.05));
   path('M5 -60Q-15 -52 -23 -34Q-25 24 3 60Q23 34 25 -23L22 -42Z',gradient,light,1.31);
   path('M4 -56Q-15 -46 -19 -33Q-21 17 3 54Q20 32 22 -26L20 -39Z',null,hot,.94);
   path('M4 -56Q-16 -42 -18 -30L-15 1L-10 -23Z',col(hot,.68));
   if(hard){
     for(let d of [-1,1])for(let j=0;j<3;j++){
       local(0,0,1,()=>{
         g.scale(1,d);
         path('M-24 4 L-32 -1 L-31 -15 L-24 -22 L-16 -14 L-15 3 Z','#263444',light,1);
         path('M-31 -12L-26 -16L-23 -8L-15 -4L-24 -5Z',fire,light,.5);
         path('M-31 -15L-24 -22L-16 -14L-25 -17Z','#8e8291');
       },1,j*d*.446)
     }
   }
   local(-1,0,1,()=>{g.scale(.64,.94);path('M-1 -21Q6 -7 13 -5Q19 6 0 18Q-15 9 -13 -4L-8 -1Q-10 -13 -1 -21Z',edge,light,1.24);
   path('M1 -12Q0 -5 6 1L9 -1Q10 8 0 15Q-10 5 -4 -2L-2 2Z',hot)});
   if(deflect>0)glow(-14,0,34,hot,deflect*.52)
 },.33+.67*power,-.061);
}
function ribbon(point,lo,hi,alpha,width,outer=fire,inner=hot){
 if(alpha<.001||hi<=lo)return;
 for(let j=0;j<3;j++){
   const w=width*[1.35,.83,.29][j];
   g.beginPath();
   for(let d of [1,-1])for(let n=0;n<=16;n++){
     let r=d===1?n/16:1-n/16,q=mix(lo,hi,r);
     let [a,b]=point(q),[u,v]=point(q+.001),th=Math.atan2(v-b,u-a);
     g.lineTo(a-d*w*r*sin(th),b+d*w*r*cos(th))
   }
   g.fillStyle=col([edge,outer,inner][j],alpha*(j===0?.49:1));g.fill()
 }
}
function healing(a,when){
 if(a<.003)return;
 if(under){glow(cx,cy,79,aqua,.56*a);blastRing(x,149,when,.91)}
 for(let j=0;j<14;j++){
    let u=mod((t-when)*.00129+prng(j+12),1),theta=j*2.4+u*2;
    if((sin(theta)<0)!==under)continue;
    local(x+cos(theta)*65*z,151-u*111+sin(theta)*7,a*sin(u*PI),()=>{
     path('M-2 -6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z',aqua,white,.71)
    },.56+prng(j+3)*.52);
 }
}
const alive=i===20?1-R(t,409,1513):1;
const gathering=i===19?pulse(t,428,917,2189,2479):i===15?pulse(t,366,1000,2726,3245):[2,7,11,12,13,21].includes(i)?pulse(t,184,471,721,1112):0;
const ember=(.55+.25*sin(.007*t-2)+gathering*.4)*alive;
if(under&&alive>0){
 glow(x,cy,p.width*.7,fire,.25*ember);
 glow(rx,ry,29*z,fire,.33*ember);
  if([0,1,2,28].includes(k)){
    const forward=(i===0?1:.72);
    // Unequal flame tips follow the crest, with a second motion along the lower mantle.
    const wave=(u0,v0,dir,scale,phase)=>{
     const amount=.76+.14*sin(t*.012+phase)+.11*cos(t*.018+phase);
     const reach=26*amount*scale*z, rise=8*scale*z;
     const curve=r=>[u0+reach*r,v0+dir*rise*(r+.69*sin(phase-1.32*t*.01+5*r)*r)];
     for(const [color,bw] of [[edge,6],[fire,4.8],[light,1.85]]){
      g.beginPath();
      for(let side of [1,-1])for(let j=0;j<17;j++){
        let u=side===1?j/16:1-j/16;
        let [a,b]=curve(u);let width=bw*(1-u)**.69*(.77+.24*cos(phase+t*.013+u*10))*scale;
        g.lineTo(a,b+side*width);
      }
      g.fillStyle=col(color,alive*.97);g.fill()
     }
    };
    wave(rx,ry,-1,forward,1);
    wave(x+p.width*.295,y-p.height*.42,1,.73*forward,3.8);
  }
 // Peeling tongues of colour at the ends of the crown and mantle.
 for(let j=0;j<7;j++){
  let u=mod(t*(.00145+(j%3)*.0004)+prng(j*4),1);
  const back=j%3===1;
  const a=back?x+p.width*.34:rx,b=back?cy+10*z:ry;
  const X1=a+z*(7+25*u+8*sin(j+4*u)),Y1=b-z*(15*u+4*cos(j+6*u));
  let tone=sin(u*PI)*alive;
  if(j%3===0)burn(X1,Y1,.19*z*tone,1.02,tone*.91,fire,j);
  spark(X1,Y1,-.62,(4+gathering*4)*z,.95*z,j%2?light:hot,tone);
 }
}
if(!under&&alive>0){
 lightVeins(g,s,ember*.41);
 if(![2,22,25,26,33,34,35].includes(k)){
  glow(hx,hy,8*z,light,.36*ember);
  const shine=i===0?pulse(t,273,540,640,1097)+pulse(t,3330,3536,3745,3984):
       i===19?pulse(t,700,941,1210,1430)+pulse(t,1580,1780,1999,2201):
       i===15?pulse(t,397,561,681,865):[1,3,5,8,9,10].includes(i)?pulse(t,287,399,457,642):0;
  gleam(hx,hy,shine*.81,.76*z)
 }
}
if(!i)return;
if(i===16||i===22){
 const guarded=i===22,a=guarded?1-R(t,1126,1432):pulse(t,306,558,1332,1665);
 const deflect=guarded?pulse(t,821,870,945,1082):0;
 const u=255-66*z;
 wall(u,92,a,0,deflect);
 for(let j=0;j<4;j++){
   const f=mod(t/904+j/4,1);
   if(!under)burn(u+4*cos(TAU*f),142-f*94,.34*sin(PI*f)*a,.06,a,fire,j)
 }
 if(guarded){
    if(!under&&t<858){const q=R(t,427,840);spark(u-120*(1-q)-20,95-13*(1-q),.11,41,3.1,light,q);spark(u-120*(1-q)-20,95-13*(1-q),.11,34,1.21,white,q)}
    hit(u-18,93,840,1.37);
    if(!under){fragments(u-21,94,851,.85,12);ripple(u-16,95,841,1.22,.51,light,351)}
 }
 return
}
if(i===17||i===20){
 const at=i===17?640:285;
 if(!under)slash(x-34,91,at,.36,.86);
 hit(x-32,90,at,.94);
 if(i===20){
  const gone=R(t,1778,2248),after=pulse(t,1661,1994,2230,2949);
  if(under){
    glow(x,146,43,fire,after*.66);
    pool(g,x,150,15,3,after*.51);
  }else{
    for(let j=0;j<24;j++){
      const v=C((t-1152-572*prng(j))/854),d=j%2?1:-1;
      let xx=x+d*(3+prng(32+j)*54)*(1-gone)+v*(6+8*sin(v*4+j)),yy=138-v*(17+prng(j+9)*42);
      spark(xx,yy,-1.4,2.13,.77,j%4?fire:light,sin(v*PI));
    }
    const xx=x+sin(.01*t)*2,yy=146-14*sin(PI*C((t-1914)/1041));
    burn(xx,yy,after*(.52+.06*cos(.023*t)),.14,after,fire,1);
    glow(xx,yy-5,19,fire,after*.65);star(xx,yy-3,5,after,hot,t*.005);
    const f=pulse(t,2758,2818,2841,2960); gleam(xx,yy-2,f,.43)
  }
 }
 return
}
if(i===18){
 healing(pulse(t,361,806,1206,1641),747);
 if(!under)ripple(cx,cy,762,1.11,.92,aqua,496);
 return
}
if(i===19){
 const v1=pulse(t,472,966,1104,1519),v2=pulse(t,1387,1845,2081,2573);
 const a=pulse(t,399,861,2105,2658),power=v1+v2;
 if(under&&a>0){
   glow(x,85,129,fire,.56*a);
   // A fan of living ghostfire opens in two stages behind the howl.
   for(let j=-5;j<=5;j++){
     let q=abs(j)/5,h=(1-q*.31)*(1.53*a+3.39*power)*(.92+prng(j+49)*.23+.07*sin(.016*t+j));
     let x1=x+(16*j+6*sin(.005*t+1.1*j))*a;
     burn(x1,129-10*q,h,.142*j,a,edge,j);
     burn(x1,124-12*q,h*.87,.162*j,a,fire,j+31);
     burn(x1+5,137-6*q,h*.58,.198*j,a,fire,j+53);
     let l=mod(t*.00195+prng(9+j),1);burn(x1+32*l*j/5,109-114*l,.42*sin(PI*l),.11*j,a,light,j+103);
   }
   for(let j=0;j<52;j++){
     const q=mod(t*(.0007+prng(j)*.00051)+prng(j+6),1),u=x+sin(j*4.1)*(39+prng(j+2)*108),v=155-q*187;
     spark(u,v,-1.5,5+9*prng(j+2),1.33,j%2?light:hot,sin(q*PI)*a);
     if(j%6===0)star(u,v,4+a*3,sin(q*PI)*a,hot,q*1.6)
   }
   blastRing(x,145,848,1.52);blastRing(x,144,1773,1.64)
 }
 if(!under)for(let side of [-1,1])for(let j=0;j<2;j++)burn(x+side*(68+15*j),137,(.41+.86*power)*a,side*(.16+.18*j),a*.86,fire,11+j);
 return
}

// Signal is removed from the opponent. Neither of these attacks restores the caster's HP or Signal.
if(i===12||i===21){
 const ash=i===12;
 const first=ash?900:780, second=ash?1220:1060;
 const speed=ash?1:.8;
 const recoil=Math.max(...[first,second].map(at=>pulse(t,at-6,at+54,at+78,at+269)));
 const tx=96-6*recoil,ty=103-3*recoil;
 const ink='#140f26',spectral=rad?'#ac86ff':'#fa507e';
 const flare=(px,py,s,a,seed)=>{
   local(px,py,a,()=>{
    g.scale(1,1+.136*sin(t*.028+seed));
    path('M-2 1Q-10 -3 -5 -13L-3 -8C-5 -15 4 -19 -1 -25C9 -20 2 -13 5 -8L7 -13Q9 -3 3 1Z',fire,edge,.81);
    path('M-3 0Q-7 -4 -3 -9L-2 -7Q-2 -12 3 -17Q1 -12 4 -7Q7 -3 2 1Z',light);
    path('M-2 0Q-3 -4 1 -9Q0 -6 3 -3L2 1Z',hot);
   },s,.16*sin(.019*t+seed));
 };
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

   const power=pulse(t,297,533,634,864);
   charge(fx-6,fy,power,.57);
   if(!under){
    // Two tails of fire split at the mouth and follow curved, opposing paths.
    for(let d of [-1,1]){
     const start=563+(d+1)*18;
     const k0=poseAtTime(12,start,rad),ax=k0.fx-5,ay=k0.fy;
     const curve=u=>[mix(ax,96+d*53,u)+d*22*sin(PI*u),mix(ay,118+d*6,u)-sin(PI*u)*(d===1?-23:48)];
     const phase=C((t-start)/(890-start));
     const intensity=pulse(t,start,start+38,893,1015);
     if(intensity<.005)continue;
     const [ex,ey]=curve(phase);
     for(let n=0;n<3;n++){
      const len=[.53,.46,.28][n],h=[5,3,1.27][n];
      g.beginPath();
      for(let side of [-1,1])for(let j=0;j<=20;j++){
        const u=side===-1?j/20:1-j/20;
        const [x0,y0]=curve(C(phase-len*(1-u)));
        g.lineTo(x0,y0+u*(side*h+.88*sin(u*13+t*.027)));
      }
      g.closePath();g.fillStyle=col([fire,light,hot][n],intensity);g.fill();
     }
     glow(ex,ey,21,fire,intensity*.85);
     star(ex,ey,9,intensity,white,t*.008);
     for(let j=0;j<9;j++){
       const u=phase-.29*prng(j+7)-.12;if(u<=0)continue;
       const [xx,yy]=curve(u);
       spark(xx,yy+19*(prng(j+128)-.5),-.51,2+4*prng(j),.75,light,intensity);
     }
    }
   }
   const clench=R(t,898,1220),flick=pulse(t,1190,1221,1259,1415);
   const strength=pulse(t,720,900,1513,1830);
   if(under){
     glow(tx,ty+3,78,fire,.48*strength+.21*flick);
     blastRing(tx,150,794,.81);
     for(let d of [-1,1])for(let j=0;j<4;j++){
       const v=pulse(t,785+j*54,924+j*47,1381+j*56,1719+j*28);
       flare(tx+d*(38+5*j-5*clench),136+4*j,1.26*v*(1.9-.32*j),v,t*.005+j+3*d);
     }
   }
   if(strength>.005){
    for(let d of [-1,1]){
     // Tightening loops. Draw each rear half before the defender and each front half afterwards.
     const span=61-13*clench-3*flick;
     const shift=(t-900)*.00058*(1-clench)+.875*clench;
     const y0=ty+3;
     for(let n=0;n<28;n++){
      const s0=mod(n*TAU/28+shift*d,TAU);
      const sn=sin(s0),cs=cos(s0);
      if((cs<0)!==under)continue;
      const q=R(t,755+70*(1-d*sn),874+112*(1-d*sn));
      if(q<.01)continue;
      const drop=R(t,1536+prng(n)*97,1820+prng(n)*70);
      const px=tx+(span+15*(1-q)+6*drop)*sn;
      const py=y0+cs*11+d*(26-8*clench)*sn-18*drop+(1-q)*17;
      const angle=Math.atan2(-11*sn+d*(26-8*clench)*cs,span*cs);
      const hotness=.41+.49*sin(t*.02+n*1.81+d)+.19*flick;
      const thick=n%2?.63:1;
      const a=strength*q*(1-drop);
      const size=(.75+.31*abs(cs))*(1.18-.23*clench);
      local(px,py,a,()=>{
        g.scale(1,thick);
        const loop='M-4 -3.2H4C8 -3.2 8 3.2 4 3.2H-4C-8 3.2 -8 -3.2 -4 -3.2Z';
        path(loop,ink,ink,4.12);
        path(loop,null,edge,3.22);
        path(loop,null,fire,2.16);
        path('M-6.8 0Q-6 -3.3 -4 -3.3H4L6 -2.2M1 3H5',null,hotness>.72?hot:light,1.31);
        if(n%2)path('M-8 0H8',null,light,1.79);
      },size,angle+.21*drop);
      if(!under&&abs(sn)>.62&&n%2===0){
       flare(px,py-2,(.54+.19*hotness)*a,a,n*2.11);
       if(hotness>.65)star(px-2,py-4,4.1,a,hot,.23);
      }
     }
    }
   }
   if(!under){
    // The shackle enters the latch as the second sound hits. Preserve the opponent's face.
    const appear=pulse(t,973,1137,1557,1756);
    const snap=R(t,1148,1222);
    local(tx,ty+15,appear,()=>{
     glow(0,-1,33,fire,.73);
     local(0,-7*(1-snap),1,()=>{
      const shackle='M-7 0V-8C-7 -19 7 -19 7 -8V0';
      path(shackle,null,ink,6);
      path(shackle,null,fire,4.1);
      path('M-8 -3V-9Q-7 -17 1 -16L4 -15M6 -10V-2',null,hot,1.33);
     });
     path('M-14 -4L-10 -8H10L14 -4V7L8 12H-8L-14 7Z',ink,ink,3.15);
     path('M-14 -4L-10 -8H10L14 -4V7L8 12H-8L-14 7Z',edge,light,1.76);
     path('M-12 -3L-9 -6H9L12 -3V4L6 10H-6L-12 4Z',fire);
     path('M0 -7L8 1L0 11L-8 1Z',dark,hot,.91);
     ball(0,-.8,3,hot);
     path('M-1.3 0H1.3L2.2 6H-2.2Z',hot);
     for(let d of [-1,1])ball(d*10,1,1.04,light);
     gleam(7,-6,flick,.65);
    },.61+.39*appear+.125*flick,.31*(1-appear));
    gust(tx,ty+9,(t-1212)/396,1.11,21);
    for(let j=0;j<25;j++){
      const u=(t-1354-285*prng(j))/305;
      if(u<0||u>1)continue;
      const dx=49*(2*prng(j+31)-1),xx=tx+dx+sin(j+u*4)*8;
      const yy=ty+15+.32*dx*(j%2?1:-1)-u*(18+39*prng(j+16));
      spark(xx,yy,-1.49+sin(j)*.53,2.4+3.1*prng(j),.82,j%2?light:hot,sin(PI*u));
    }
   }
   lostSignal();
   return
 }
 if(i===21){
   // A broken oscillation travels from the jaw, in two discrete pulses.
   const cast=pulse(t,276,463,550,719)+pulse(t,743,836,887,1018);
   charge(fx-5,fy,cast,.4);
   for(let n=0;n<2;n++){
    const hitTime=n?1060:780, start=n?790:494;
    const a=pulse(t,start,start+48,hitTime,hitTime+107);
    if(a<.005)continue;
    const src=poseAtTime(21,start,rad),x0=src.fx-5,y0=src.fy;
    const q=C((t-start)/(hitTime-start));
    const xx=mix(x0,tx,q),yy=mix(y0,ty+6,q);
    if(under){
      glow(xx,yy,38,fire,.59*a);
      continue
    }
    for(let j=0;j<3;j++){
     const v=q-j*.185;if(v<0)continue;
     const x1=mix(x0,tx,v),y1=mix(y0,ty,v),r=11+32*v;
     local(x1+r*.64,y1,a*(1-R(q,.68,.95)),()=>{
      const theta=.78+.14*v;
      for(let sign of [-1,1]){
       const d=sign>0?PI+.084:PI-theta;
       const e=sign>0?PI+theta:PI-.084;
       const offset=prng(tick+j+sign*11)*4-2;
       ring(offset,0,r*.64,r,col(fire,.27),6,d,e);
       ring(offset,0,r*.64,r,j===0?light:fire,2.52,d,e);
       ring(offset,0,r*.64,r,hot,.74,d,e);
       spark(offset-r*.64,sign*r*.13,0,9,.91,light,.94);
      }
     });
    }
    local(xx,yy,a*(1-.84*R(q,.63,.995)),()=>{
     const w=mix(0,x0-xx,.9);
     g.beginPath();
     for(let step=0;step<=30;step++){
      const u=step/30;
      const wave=sin(u*25+t*.012)*sin(u*9+t*.025);
      const amp=prng(Math.floor(t/56)*7+step)*3.5;
      g.lineTo(u*w,u*(y0-yy)*.83+(wave*(11+4*n)+amp)*sin(PI*u));
     }
     g.lineJoin='bevel';
     for(const [c,width] of [[dark,5.4],[n?spectral:fire,3.4],[hot,1.16]]){
      g.strokeStyle=c;g.lineWidth=width;g.stroke();
     }
     star(0,0,7.2,1,white,.14);
    });
   }
   const a=pulse(t,681,793,1110,1397),cut=R(t,881,1101);
   if(under&&a>0){
     glow(tx,ty,79,fire,.45*a);
     for(let d of [-1,1])for(let n=0;n<3;n++){
       const r=41+10*n+3*sin(t*.021);
       const center=d>0?0:PI;
       const gap=.062+.165*cut;
       for(let h of [-1,1]){
        const s=center+(h<0?-.86:gap);
        const e=center+(h<0?-gap:.86);
        ring(tx+d*cut*6,ty+h*cut*4,r,r,col(n===1?spectral:fire,.77*a),2.86,s,e);
        ring(tx+d*cut*6,ty+h*cut*4,r,r,col(hot,.94*a),.91,s,e);
       }
     }
   }
   if(!under&&a>0){
     // The trace splits. Pixels from both short pulses dissipate at the target.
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
      path('M-14 -10L-9 -14L0 -5L10 -14L14 -9L5 0L14 9L10 14L0 5L-10 14L-14 9L-5 0Z',spectral,ink,2);
      path('M-11 -11L11 11M11 -11L-11 11',null,hot,2.45);
      gleam(10,-10,pulse(t,1024,1060,1077,1194),.56);
     },.76+.24*crash);
     for(let j=0;j<28;j++){
      const u=C((t-(j%2?715:966)-prng(j)*125)/271);
      if(u===0||u===1)continue;
      const dir=j%4<2?1:-1;
      const xx=tx+dir*(9+prng(j+1)*24+u*31);
      const yy=ty+(prng(j+3)-.5)*66+17*(u-.5);
      const c=[spectral,light,white,fire][j%4];
      g.fillStyle=col(c,sin(PI*u)*a);
      g.fillRect(xx,yy,dir*(2+7*prng(j+33)),j%3?1.36:2.42);
     }
   }
   lostSignal();
   return
 }
}

// Ghost Lantern • summon, sweep, drain, return.
if(i===15){
 const lightUp=pulse(t,420,1023,3205,3562),summon=pulse(t,634,1240,2610,3150);
 const pass=R(t,1728,2359),returning=R(t,2390,3095),siphon=pulse(t,2055,2423,2570,2989);
 const L=172+9*sin(t*.0032)-72*pass+102*returning,
       H=79+4*cos(t*.0052)-30*R(t,976,1581)+30*pass-20*sin(PI*pass)+10*returning;
 const lamp=images[rad?'moon':'sun'],h=(100+7*sin(t*.0052)+16*siphon-24*pass)*(.25+.75*summon),w=h*lamp.width/lamp.height;
 if(under){
   // Cast light across uneven stone and circle the target before release.
   for(let [a,b,br] of [[L,151,lightUp],[99,149,siphon],[cx,149,pulse(t,2734,3280,3384,3675)]]){
    local(a,b,br,()=>{g.scale(1,.19);glow(0,0,104,fire,.58);glow(0,0,50,light,.73)});
   }
   for(let n=0;n<32;n++){
    let u=mod(t*.00047+prng(n),1),dx=prng(n+34)*380-14+8*sin(5*u+n);
    spark(dx,152-164*u,-1.28,2+prng(n+5)*6,.76,n%3?light:hot,sin(PI*u)*lightUp*.77);
   }
   const nimbus=pulse(t,1137,1666,2414,2657);
   local(L,H,nimbus,()=>{
    glow(0,0,86,fire,.63);ring(0,0,56,56,col(light,.76),.64);
    for(let n=0;n<16;n++){
     let th=t*.00067+n*TAU/16,sz=n%4?2.64:6.6;
     ring(0,0,53,53,light,n%2?.77:1.54,th+.04,th+.286);
     star(cos(th)*56,sin(th)*56,sz,.91,hot,th)
    }
   },.3+.7*nimbus);
   for(let j=0;j<3;j++){
     let b=pulse(t,1578+140*j,1947+102*j,2518,2800-j*76);
     local(99,150,b,()=>{ring(0,0,58-j*6,12-j*1.5,light,1.25);
     for(let a=0;a<8;a++)star((58-j*6)*cos(a*PI/4+t*.002),(12-j*1.5)*sin(a*PI/4+t*.002),3.4,1,white,a)
     },.49+.51*b);
   }
   charge(hx,hy,pulse(t,270,593,673,850),.83);
   for(let n=-3;n<=3;n++){
    const fireup=pulse(t,2177+abs(n)*40,2418+abs(n)*26,2557+abs(n)*25,2933);
    burn(98+17*n,146,fireup*(3.19-.5*abs(n)),n*.178,fireup,fire,n+4)
   }
 }
 if(!under){
   // Thin wisps spiral into the lamp before the glass appears.
   for(let n=0;n<8;n++){
    const u=C((t-426-n*68)/688),angle=n*2.399+u*4.1,bloom=sin(PI*u),r=(1-u)*(69+n*2);
    const a=L+cos(angle)*r,b=H+sin(angle)*r*.72;
    burn(a,b,.33*bloom,angle+.8,bloom,fire,n);star(a,b,5.1,bloom,hot,angle);
   }
   if(t<1010)gleam(L,H,pulse(t,452,677,784,1010),1.49);
   glow(L,H,54,fire,.57*summon);
   if(summon>0)local(L,H,summon,()=>{
     g.drawImage(lamp,-w/2,-h*.55,w,h);
     g.globalCompositeOperation='lighter';
     glow(0,.034*h,h*.179,fire,.3+.29*sin(t*.027)+.17*siphon);
     star(-w*.31,-h*.244,6,.54+.45*cos(.011*t),hot,.25)
   },1,.061*cos(.006*t)-sin(PI*pass)*.215+.148*sin(PI*returning));
   if(siphon>0){
     for(let n=0;n<3;n++){
      let angle=n*2.094+t*.004,r=49*(1-C((t-2281)/461))+9;
      local(99,96,siphon,()=>{
       path('M-8 -2 Q-32 -28 1 -53 Q-7 -32 4 -27 Q-4 -28 -6 -35 Q-11 -21 -8 -2Z',fire,light,.95);
       path('M-9 -11 Q-22 -31 -2 -48 Q-15 -30 -9 -11Z',hot)
      },r/44,angle)
     }
   }
   ripple(99,105,2407,1.58,.97,light,612);
   // Return the stolen energy as three arcs with distinct trajectories.
   for(let j=0;j<3;j++){
    let start=2534+120*j,end=3110+j*132,u=C((t-start)/(end-start)),a=pulse(t,start,start+85,end-13,end+105);
    if(!a)continue;
    const destination=poseAtTime(i,end,rad),p0=[103,96+6*j],p1=[destination.cx-12,destination.cy+14],bend=[61,-38,34][j];
    const pos=q=>[mix(p0[0],p1[0],q),mix(p0[1],p1[1],q)-sin(PI*q)*bend];
    const b=C((t-start-181)/(end-start));
    ribbon(pos,b,u,a,6.0,fire,hot);
    let [u1,v1]=pos(u);glow(u1,v1,18,light,a*.85);
    local(u1,v1,a,()=>{ball(0,0,4.6,light);star(0,0,10,1,white,t*.006);ball(0,0,2.4,white)});
   }
   for(let n=0;n<3;n++)ripple(cx-8,cy+11,3102+n*124,.88,.98,n===2?hot:aqua,371)
 }
 hit(98,105,2440,1.48);healing(pulse(t,2984,3231,3406,3716),3131);
 return
}

if(i===2){
 const start=592,end=960,origin=poseAtTime(i,start,rad),a=pulse(t,334,510,613,697);
 charge(fx,fy,a,.65);
 if(!under)for(let j=0;j<14;j++){
   const stagger=13*j,u=C((t-start-stagger)/(end-start)),exp=R(t,end+stagger,1431+stagger);
   const f=pulse(t,start+stagger-38,start+stagger+42,end+stagger+85,1351+stagger);
   const X1=mix(origin.fx,103,u),Y1=mix(origin.fy,99,u)-10*sin(PI*u);
   const dx=cos(j*2.4)*(2+u*15+exp*44),dy=sin(j*2.4)*(4+19*u+exp*25)-25*exp;
   local(X1+dx,Y1+dy,f*(.95-.28*exp),()=>{
     const purple=rad?'#827cdc':'#9c405f',base=rad?'#393762':'#4b2344';
     path('M5 -9Q9 -9 11 -5Q18 -4 14 3Q13 8 6 6Q2 11 -5 9Q-13 9 -12 2Q-17 -4 -10 -5Q-6 -14 1 -9Z',base,dark,.72);
     path('M-9 6Q-14 -1 -9 -3Q-7 -12 1 -8Q9 -10 10 -3Q5 -7 3 -4Q-3 -5 -5 0Q-8 0 -9 6Z',purple);
     path('M-8 -5Q-6 -11 0 -8Q-5 -8 -8 -5M3 -8 Q8 -9 10 -4Q7 -7 3 -8',light);
     star(0,0,3.7,f,light,j+u)
   },(.49+.58*u)*(1+exp*.36),j*1.35+u*2);
 }
 if(!under){gust(99,97,(t-953)/585,1.23,16);gleam(103,98,pulse(t,930,963,991,1117),1.42)}
 hit(102,95,960,1.06);return
}
if(i===7){
 const st=poseAtTime(7,662,rad);
 const a=pulse(t,385,540,633,762);
 charge(fx,fy,a,.71);
 if(!under)for(let j=0;j<4;j++){
    let u=C((t-662-82*j)/(258-j*11)),v=C((t-920-71*j)/213);
    let X1=mix(st.fx,100,u)-24*v,Y1=mix(st.fy,99,u);
    const amp=pulse(u,0,.18,1,2)*(1-v);
    local(X1,Y1,amp,()=>{
      let r=12+25*u+v*8;
      ring(0,0,r*.34,r,j===1?light:fire,5.1);
      ring(0,0,r*.34,r,hot,1.66);
      ring(0,0,r*.34+4,r+4,trim,.93);
      for(let n=0;n<4;n++)star(r*.34*cos(n*PI/2+t*.007),r*sin(n*PI/2+t*.007),4.3,1,hot,.47)
    },1,.16)
 }
 hit(103,99,920,.95);if(!under)ripple(103,99,1005,1.03,.83,light,374);
 return
}
if(i===11){
 for(let n=0;n<2;n++){
   const st=n?820:442,end=n?940:640,h=poseAtTime(11,st,rad),side=n?-1:1;
   let v=pulse(t,st-88,st,st+34,st+110);
   if(!under){
     gleam(fx,fy,v,1.03);
     const pos=u=>[mix(h.fx,97,u),mix(h.fy,n?113:82,u)-side*22*sin(u*PI)];
     let age=C((t-st)/(end-st)),delay=C((t-st-125)/(end-st)),alpha=pulse(t,st-14,st+18,end,end+116);
     ribbon(pos,delay,age,alpha,7,fire,white);
     const [u,b]=pos(age);
     star(u,b,16,alpha,hot,t*.01);star(u,b,11,alpha,white,t*.01+.7);
     slash(97,n?110:87,end,side*.93,.88,n===1);
     ripple(100,100,end,.73,1,light,266)
   }
   hit(97,n?112:85,end,.91)
 }
 return
}
if(i===13){
 for(let n=0;n<2;n++){
  const a=n?817:474,end=n?1080:760,summon=poseAtTime(i,a,rad),o=poseAtTime(i,17,rad),p=atlas[rad?'rad':'std'][n?6:7];
  const q=C((t-a)/(end-a)),v=pulse(t,a-63,a+99,end-24,end+161);
  const pos=u=>[mix(summon.fx-4,94,u),mix(summon.fy,n?108:86,u)+(n?28:-54)*sin(PI*u)];
  const [m,b]=pos(q);
  if(!under&&v>0){
   const d0=C((t-a-203)/(end-a));
   ribbon(pos,d0,q,v*.81,11,fire,light);
   local(m,b,v*.94,()=>{
    const D=frameCanvas(p);
    glow(3,0,39,fire,.91);
    g.drawImage(D,-15,-19,62,38);
    g.globalCompositeOperation='lighter';glow(0,0,17,light,.51)
   },(.46+.62*q)*z,n?-.38*q:.48*q-.11);
   if(q>.45)gust(m,b,1-q,.58,6);
  }
  if(!under)gleam(hx,hy,pulse(t,a-144,a-56,a,a+134),1.05);
  hit(97,n?109:85,end,1.08);if(!under)ripple(98,n?113:86,end,.98,.74,light,414)
 }
 return
}
if(i===4||i===14){
 const huge=i===14,at=beats[i][0],mag=huge?1.38:.92;
 const kx=113;
 wind(huge?710:514,at,mag*.55,132);
 if(!under){
   let a=pulse(t,at-207,at-106,at,at+92);
   let m=huge?6:4;
   for(let j=-m;j<=m;j++)spark(x-14+j*9,cy-prng(j+31)*38,1.89,16+11*prng(j+14),1.48,j%2?light:hot,a);
   fragments(kx,119,at+37,mag,10);
   if(!huge)slash(117,112,at-41,-1.12,mag,true);
 }
 hit(kx-12,119,at,1.09*mag);scour(kx,149,at,mag*1.02);splitFloor(kx,149,at,mag*1.17);
 if(huge){
  blastRing(106,147,1136,1.65);
  if(!under)ripple(109,134,1089,1.47,1,light,486);
  else for(let j=-3;j<=3;j++){
    let t0=1052+28*abs(j),q=pulse(t,t0,t0+118,t0+244,t0+495);
    burn(111+19*j,147,q*(3.53-.57*abs(j)),.24*j,q,fire,j+3);
  }
  hit(100,106,1168,1.39)
 }
 return
}
if(i===10){
 wind(564,968,1.06,180);
 hit(109,100,960,1.12);splitGuard(103,101,943,1.27);
 if(!under){slash(104,106,975,-1.24,1.14);gleam(104,86,pulse(t,947,973,991,1143),1.48*z)}
 return
}
if(i===9){
 wind(400,731,1.08,187);
 if(!under){
   for(let j=-2;j<=2;j++)spark(111,103+j*9,-3.12,113-abs(j)*14,1.61,j%2?hot:light,pulse(t,546,660,700,912));
   gleam(96,99,pulse(t,599,663,711,834),1.74)
 }
}
if(i===6)signal(x+60*z,101,734,409);
if(i===1){
 wind(431,809,1.01,166);
 if(!under){
  slash(103,110,804,-.41,1.1);
  for(let n=0;n<3;n++){
    const a=pulse(t,692+n*39,785+n*31,841+n*46,966+n*41);
    local(106+7*n,105,a,()=>{
     path('M12 -31Q-21 -4 -17 5Q-15 14 -2 24Q-24 16 -25 3Q-27 -12 12 -31Z',n?light:fire,hot,.67);
    },.79+n*.094,.18);
  }
  for(let j=0;j<9;j++)burn(78+j*7,114+18*cos(j),.35*pulse(t,787,850,937,1195),.5*cos(j),1,fire,j);
  ripple(109,108,800,1.18,.66,light,387)
 }
 hit(109,107,800,1.21);
 return
}
for(let at of beats[i]){
 const d=t-at;
 if(d<-250||d>500)continue;
 const U=114,V=i===5?75:i===8?94:i===3?103:104;
 const mag=({3:.67,5:1.16,6:.77,8:1.04})[i]||1;
 if(i!==9)wind(at-230,at+12,.64*mag,109);
 hit(U,V,at,mag);
 if(!under){
   const a=pulse(d,-164,-46,22,172);
   if(i===5){
     slash(U,V+23,at,1.12,1.27,true);splitGuard(103,92,841,.84);
     bolt(98,132,88,65,tick,trim,1.5,a);
   }else if(i===8){
     slash(U,V+17,at,.72,1.32);
     slash(U,V,at+49,.89,1.07,true);
   }else if(i!==9)slash(U,V,at,-.32,mag);
 }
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
