// Lavabastion • Standard and Radiant battle animation
window.ScanbornRemakes.register('Lavabastion', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[0,0,378,309],"pad":5,"width":124,"height":91,"hand":[-24.8,-70.98],"tip":[26.039999999999996,-70.98],"core":[-3.7199999999999998,-43.68],"crest":[2.480000000000002,-86.45]},
  {"src":"std1","name":"Inhale","rect":[378,0,378,323],"pad":5,"width":124,"height":94,"hand":[-18.6,-77.08000000000001],"tip":[28.519999999999996,-75.2],"core":[-3.7199999999999998,-45.12],"crest":[6.2000000000000055,-88.36]},
  {"src":"std1","name":"Exhale","rect":[756,0,407,306],"pad":5,"width":124,"height":88,"hand":[-17.360000000000003,-67.76],"tip":[28.519999999999996,-66],"core":[-3.7199999999999998,-42.239999999999995],"crest":[7.440000000000007,-80.96000000000001]},
  {"src":"std1","name":"Crouch","rect":[0,323,354,296],"pad":5,"width":123,"height":81,"hand":[-29.52,-57.51],"tip":[24.599999999999994,-58.32],"core":[-3.69,-38.879999999999995],"crest":[-1.230000000000001,-73.71000000000001]},
  {"src":"std1","name":"Draw back","rect":[354,323,377,305],"pad":5,"width":128,"height":93,"hand":[-16.64,-75.33],"tip":[32,-70.68],"core":[-3.84,-44.64],"crest":[8.959999999999994,-88.35]},
  {"src":"std1","name":"Snap","rect":[731,323,430,302],"pad":5,"width":133,"height":89,"hand":[-9.31,-70.31],"tip":[35.910000000000004,-67.64],"core":[-3.9899999999999998,-42.72],"crest":[13.299999999999997,-83.66]},
  {"src":"std1","name":"Reach","rect":[0,628,420,316],"pad":5,"width":143,"height":84,"hand":[-12.870000000000003,-62.16],"tip":[35.75,-60.48],"core":[-4.29,-40.32],"crest":[11.439999999999994,-75.60000000000001]},
  {"src":"std1","name":"Sweep","rect":[420,628,384,311],"pad":5,"width":133,"height":87,"hand":[-17.29,-69.60000000000001],"tip":[30.589999999999996,-64.38],"core":[-3.9899999999999998,-41.76],"crest":[7.9800000000000075,-81.78]},
  {"src":"std1","name":"Lift","rect":[804,628,394,353],"pad":5,"width":126,"height":108,"hand":[-11.340000000000003,-86.4],"tip":[30.24,-73.44],"core":[-3.78,-51.839999999999996],"crest":[12.599999999999998,-97.2]},
  {"src":"std2","name":"Coil","rect":[0,0,367,286],"pad":5,"width":127,"height":73,"hand":[-24.13,-48.17999999999999],"tip":[25.399999999999995,-50.37],"core":[-3.81,-35.04],"crest":[1.2700000000000011,-63.51]},
  {"src":"std2","name":"Spring","rect":[367,0,380,321],"pad":5,"width":121,"height":100,"hand":[-6.049999999999999,-85],"tip":[26.619999999999997,-70],"core":[-3.63,-48],"crest":[13.309999999999999,-93]},
  {"src":"std2","name":"Charge","rect":[747,0,417,258],"pad":5,"width":142,"height":80,"hand":[-14.199999999999998,-58.4],"tip":[32.66,-54.39999999999999],"core":[-4.26,-38.4],"crest":[11.359999999999994,-68]},
  {"src":"std2","name":"Dive","rect":[0,321,384,370],"pad":5,"width":125,"height":99,"hand":[-21.249999999999996,-56.43000000000001],"tip":[18.750000000000004,-73.26],"core":[-3.75,-47.519999999999996],"crest":[-4.999999999999997,-75.24]},
  {"src":"std2","name":"Land","rect":[384,321,398,262],"pad":5,"width":133,"height":73,"hand":[-17.29,-47.45],"tip":[26.599999999999994,-48.91],"core":[-3.9899999999999998,-35.04],"crest":[5.320000000000005,-60.589999999999996]},
  {"src":"std2","name":"Apex","rect":[782,321,406,279],"pad":5,"width":123,"height":102,"hand":[-18.450000000000003,-80.58],"tip":[-61.5,-102],"core":[-3.69,-48.96],"crest":[2.460000000000002,-92.82000000000001]},
  {"src":"std2","name":"Hammer","rect":[0,691,357,367],"pad":5,"width":134,"height":112,"hand":[-24.119999999999997,-80.64],"tip":[-67,-112],"core":[-4.02,-53.76],"crest":[-1.3400000000000012,-92.96]},
  {"src":"std2","name":"Slam","rect":[357,691,378,308],"pad":5,"width":132,"height":74,"hand":[-23.759999999999998,-49.58],"tip":[25.07999999999999,-52.54],"core":[-3.96,-35.519999999999996],"crest":[1.3200000000000012,-62.16]},
  {"src":"std2","name":"Scuttle","rect":[735,691,411,269],"pad":5,"width":142,"height":78,"hand":[-29.820000000000004,-59.28],"tip":[19.880000000000003,-60.06],"core":[-4.26,-37.44],"crest":[-2.8400000000000025,-69.42]},
  {"src":"std3","name":"Focus","rect":[0,0,385,299],"pad":5,"width":124,"height":90,"hand":[-19.839999999999996,-68.4],"tip":[28.519999999999996,-70.2],"core":[-3.7199999999999998,-43.199999999999996],"crest":[4.960000000000004,-84.6]},
  {"src":"std3","name":"Stoke","rect":[385,0,418,288],"pad":5,"width":125,"height":94,"hand":[-21.249999999999996,-71.44],"tip":[23.749999999999993,-74.26],"core":[-3.75,-45.12],"crest":[1.250000000000001,-89.3]},
  {"src":"std3","name":"Fire","rect":[803,0,403,298],"pad":5,"width":130,"height":85,"hand":[-9.100000000000001,-74.8],"tip":[28.599999999999998,-58.65],"core":[-3.9,-40.8],"crest":[14.299999999999999,-80.75]},
  {"src":"std3","name":"Guard","rect":[0,299,366,322],"pad":5,"width":120,"height":89,"hand":[-26.4,-68.53],"tip":[25.199999999999996,-67.64],"core":[-3.5999999999999996,-42.72],"crest":[0,-85.44]},
  {"src":"std3","name":"Absorb","rect":[366,299,378,301],"pad":5,"width":120,"height":80,"hand":[-22.8,-62.400000000000006],"tip":[30,-60.8],"core":[-3.5999999999999996,-38.4],"crest":[3.600000000000003,-76]},
  {"src":"std3","name":"Brace","rect":[744,299,406,299],"pad":5,"width":122,"height":86,"hand":[-24.400000000000002,-65.36],"tip":[23.179999999999993,-64.5],"core":[-3.6599999999999997,-41.28],"crest":[-1.220000000000001,-79.97999999999999]},
  {"src":"std3","name":"Fortify","rect":[0,621,356,324],"pad":5,"width":114,"height":86,"hand":[-25.08,-67.08],"tip":[25.08,-65.36],"core":[-3.42,-41.28],"crest":[0,-81.7]},
  {"src":"std3","name":"Recoil","rect":[356,621,395,339],"pad":5,"width":126,"height":103,"hand":[2.5200000000000022,-94.76],"tip":[46.62,-71.07],"core":[-3.78,-49.44],"crest":[30.24,-97.85]},
  {"src":"std3","name":"Stagger","rect":[751,621,405,329],"pad":5,"width":126,"height":82,"hand":[-31.5,-57.4],"tip":[20.160000000000004,-68.88],"core":[-3.78,-39.36],"crest":[-8.82,-76.25999999999999]},
  {"src":"std4","name":"Recover","rect":[0,0,368,306],"pad":5,"width":123,"height":89,"hand":[-24.6,-65.86],"tip":[27.059999999999995,-65.86],"core":[-3.69,-42.72],"crest":[4.920000000000004,-83.66]},
  {"src":"std4","name":"Rise","rect":[368,0,383,309],"pad":5,"width":122,"height":99,"hand":[-20.74,-77.22],"tip":[28.06,-77.22],"core":[-3.6599999999999997,-47.519999999999996],"crest":[4.880000000000004,-94.05]},
  {"src":"std4","name":"Roar","rect":[751,0,411,317],"pad":5,"width":134,"height":107,"hand":[-10.720000000000002,-92.02],"tip":[33.5,-79.17999999999999],"core":[-4.02,-51.36],"crest":[13.399999999999997,-100.58]},
  {"src":"std4","name":"Bellow","rect":[0,317,415,287],"pad":5,"width":134,"height":92,"hand":[-16.08,-69.92],"tip":[28.139999999999993,-69.92],"core":[-4.02,-44.16],"crest":[6.700000000000006,-86.47999999999999]},
  {"src":"std4","name":"Salute","rect":[415,317,356,336],"pad":5,"width":128,"height":107,"hand":[-8.96,-78.11],"tip":[32,-68.48],"core":[-3.84,-51.36],"crest":[12.799999999999997,-85.60000000000001]},
  {"src":"std4","name":"Triumph","rect":[771,317,371,340],"pad":5,"width":135,"height":112,"hand":[-20.250000000000004,-82.88],"tip":[22.950000000000006,-72.8],"core":[-4.05,-53.76],"crest":[2.7000000000000024,-92.96]},
  {"src":"std4","name":"Buckle","rect":[0,657,374,309],"pad":5,"width":121,"height":78,"hand":[-26.619999999999997,-58.5],"tip":[24.199999999999996,-60.84],"core":[-3.63,-37.44],"crest":[-2.420000000000002,-73.32]},
  {"src":"std4","name":"Weaken","rect":[374,657,392,276],"pad":5,"width":123,"height":70,"hand":[-25.830000000000002,-50.4],"tip":[27.059999999999995,-50.4],"core":[-3.69,-33.6],"crest":[-1.230000000000001,-65.8]},
  {"src":"std4","name":"Fires out","rect":[766,657,430,235],"pad":5,"width":131,"height":61,"hand":[-27.51,-42.699999999999996],"tip":[22.270000000000007,-41.48],"core":[-3.9299999999999997,-29.279999999999998],"crest":[0,-57.949999999999996]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[0,0,376,319],"pad":5,"width":148.79999999999998,"height":109.2,"hand":[-23.807999999999993,-76.44],"tip":[37.199999999999996,-74.256],"core":[-4.4639999999999995,-52.416],"crest":[7.440000000000006,-90.636]},
  {"src":"rad1","name":"Inhale","rect":[376,0,381,330],"pad":5,"width":148.79999999999998,"height":112.8,"hand":[-22.32,-83.472],"tip":[37.199999999999996,-82.344],"core":[-4.4639999999999995,-54.144],"crest":[8.928000000000006,-94.752]},
  {"src":"rad1","name":"Exhale","rect":[757,0,411,313],"pad":5,"width":148.79999999999998,"height":105.6,"hand":[-17.855999999999998,-72.86399999999999],"tip":[35.711999999999996,-70.752],"core":[-4.4639999999999995,-50.687999999999995],"crest":[8.928000000000006,-86.592]},
  {"src":"rad1","name":"Crouch","rect":[0,330,345,318],"pad":5,"width":147.6,"height":97.2,"hand":[-35.424,-61.236000000000004],"tip":[30.995999999999995,-61.236000000000004],"core":[-4.428,-46.656],"crest":[-1.4760000000000013,-77.76]},
  {"src":"rad1","name":"Draw back","rect":[345,330,371,340],"pad":5,"width":153.6,"height":111.6,"hand":[-18.432,-75.88799999999999],"tip":[38.4,-71.42399999999999],"core":[-4.608,-53.568],"crest":[9.216000000000008,-91.512]},
  {"src":"rad1","name":"Snap","rect":[716,330,430,328],"pad":5,"width":159.6,"height":106.8,"hand":[-14.364000000000003,-71.556],"tip":[43.092,-63.01200000000001],"core":[-4.787999999999999,-51.263999999999996],"crest":[15.959999999999996,-87.57600000000001]},
  {"src":"rad1","name":"Reach","rect":[0,670,397,324],"pad":5,"width":171.6,"height":100.8,"hand":[-8.579999999999998,-68.544],"tip":[49.764,-62.495999999999995],"core":[-5.148,-48.384],"crest":[22.308,-81.648]},
  {"src":"rad1","name":"Sweep","rect":[397,670,367,330],"pad":5,"width":159.6,"height":104.39999999999999,"hand":[-22.344,-69.948],"tip":[38.303999999999995,-66.816],"core":[-4.787999999999999,-50.111999999999995],"crest":[9.576000000000008,-86.65199999999999]},
  {"src":"rad1","name":"Lift","rect":[764,670,368,346],"pad":5,"width":151.2,"height":129.6,"hand":[-16.631999999999998,-94.60799999999999],"tip":[37.8,-81.648],"core":[-4.536,-62.208],"crest":[12.095999999999993,-110.16]},
  {"src":"rad2","name":"Coil","rect":[0,0,383,272],"pad":5,"width":152.4,"height":87.6,"hand":[-22.860000000000003,-55.187999999999995],"tip":[33.528,-56.064],"core":[-4.572,-42.047999999999995],"crest":[6.096000000000005,-70.08]},
  {"src":"rad2","name":"Spring","rect":[383,0,405,313],"pad":5,"width":145.2,"height":120,"hand":[-15.971999999999996,-94.80000000000001],"tip":[26.136000000000006,-84],"core":[-4.356,-57.599999999999994],"crest":[8.712000000000007,-103.2]},
  {"src":"rad2","name":"Charge","rect":[788,0,416,283],"pad":5,"width":170.4,"height":96,"hand":[-17.039999999999996,-64.32],"tip":[35.78399999999999,-61.44],"core":[-5.112,-46.08],"crest":[11.927999999999992,-76.80000000000001]},
  {"src":"rad2","name":"Dive","rect":[0,313,370,363],"pad":5,"width":150,"height":118.8,"hand":[-27,-79.59599999999999],"tip":[22.500000000000004,-87.91199999999999],"core":[-4.5,-57.023999999999994],"crest":[-5.999999999999997,-91.476]},
  {"src":"rad2","name":"Land","rect":[370,313,394,268],"pad":5,"width":159.6,"height":87.6,"hand":[-28.727999999999998,-56.94],"tip":[27.132000000000005,-58.69199999999999],"core":[-4.787999999999999,-42.047999999999995],"crest":[-1.5960000000000014,-69.204]},
  {"src":"rad2","name":"Apex","rect":[764,313,376,311],"pad":5,"width":147.6,"height":122.39999999999999,"hand":[-22.140000000000004,-91.8],"tip":[23.616000000000003,-85.67999999999999],"core":[-4.428,-58.751999999999995],"crest":[1.4760000000000013,-101.59199999999998]},
  {"src":"rad2","name":"Hammer","rect":[0,676,364,372],"pad":5,"width":160.79999999999998,"height":134.4,"hand":[-30.551999999999996,-95.42399999999999],"tip":[25.728,-92.73599999999999],"core":[-4.823999999999999,-64.512],"crest":[-1.6080000000000012,-106.17600000000002]},
  {"src":"rad2","name":"Slam","rect":[364,676,400,297],"pad":5,"width":158.4,"height":88.8,"hand":[-30.096,-58.60799999999999],"tip":[31.679999999999993,-57.72],"core":[-4.752,-42.623999999999995],"crest":[1.5840000000000014,-70.152]},
  {"src":"rad2","name":"Scuttle","rect":[764,676,423,283],"pad":5,"width":170.4,"height":93.6,"hand":[-35.784000000000006,-61.77599999999999],"tip":[22.152,-59.903999999999996],"core":[-5.112,-44.928],"crest":[-6.815999999999997,-76.752]},
  {"src":"rad3","name":"Focus","rect":[0,0,387,294],"pad":5,"width":148.79999999999998,"height":108,"hand":[-20.832,-72.35999999999999],"tip":[35.711999999999996,-73.44],"core":[-4.4639999999999995,-51.839999999999996],"crest":[8.928000000000006,-88.56]},
  {"src":"rad3","name":"Stoke","rect":[387,0,404,328],"pad":5,"width":150,"height":112.8,"hand":[-27,-67.67999999999999],"tip":[31.499999999999993,-71.064],"core":[-4.5,-54.144],"crest":[1.5000000000000013,-84.6]},
  {"src":"rad3","name":"Fire","rect":[791,0,411,311],"pad":5,"width":156,"height":102,"hand":[-17.159999999999997,-79.56],"tip":[31.199999999999992,-67.32],"core":[-4.68,-48.96],"crest":[9.360000000000008,-87.72]},
  {"src":"rad3","name":"Guard","rect":[0,328,388,339],"pad":5,"width":144,"height":106.8,"hand":[-28.8,-76.896],"tip":[31.679999999999996,-72.624],"core":[-4.32,-51.263999999999996],"crest":[1.4400000000000013,-89.71199999999999]},
  {"src":"rad3","name":"Absorb","rect":[388,328,366,325],"pad":5,"width":144,"height":96,"hand":[-31.679999999999996,-64.32],"tip":[31.679999999999996,-63.35999999999999],"core":[-4.32,-46.08],"crest":[1.4400000000000013,-78.72]},
  {"src":"rad3","name":"Brace","rect":[754,328,381,313],"pad":5,"width":146.4,"height":103.2,"hand":[-26.352,-66.048],"tip":[30.743999999999996,-63.984],"core":[-4.392,-49.536],"crest":[4.392000000000004,-80.49600000000001]},
  {"src":"rad3","name":"Fortify","rect":[0,667,369,350],"pad":5,"width":136.79999999999998,"height":103.2,"hand":[-31.463999999999995,-68.112],"tip":[34.199999999999996,-69.14399999999999],"core":[-4.103999999999999,-49.536],"crest":[2.736000000000002,-85.65599999999999]},
  {"src":"rad3","name":"Recoil","rect":[369,667,399,353],"pad":5,"width":151.2,"height":123.6,"hand":[-9.072,-100.116],"tip":[39.312,-86.52],"core":[-4.536,-59.327999999999996],"crest":[18.144,-106.29599999999999]},
  {"src":"rad3","name":"Stagger","rect":[768,667,408,319],"pad":5,"width":151.2,"height":98.39999999999999,"hand":[-21.168,-62.976],"tip":[34.775999999999996,-62.976],"core":[-4.536,-47.23199999999999],"crest":[7.560000000000006,-77.73599999999999]},
  {"src":"rad4","name":"Recover","rect":[0,0,349,315],"pad":5,"width":147.6,"height":106.8,"hand":[-29.52,-73.692],"tip":[30.995999999999995,-71.556],"core":[-4.428,-51.263999999999996],"crest":[1.4760000000000013,-88.64399999999999]},
  {"src":"rad4","name":"Rise","rect":[349,0,372,324],"pad":5,"width":146.4,"height":118.8,"hand":[-20.496000000000002,-86.72399999999999],"tip":[35.136,-83.16],"core":[-4.392,-57.023999999999994],"crest":[8.784000000000008,-102.16799999999999]},
  {"src":"rad4","name":"Roar","rect":[721,0,401,338],"pad":5,"width":160.79999999999998,"height":128.4,"hand":[-19.295999999999996,-95.016],"tip":[35.37599999999999,-88.596],"core":[-4.823999999999999,-61.632],"crest":[9.648000000000007,-109.14]},
  {"src":"rad4","name":"Bellow","rect":[0,338,391,300],"pad":5,"width":160.79999999999998,"height":110.39999999999999,"hand":[-19.295999999999996,-77.27999999999999],"tip":[35.37599999999999,-70.65599999999999],"core":[-4.823999999999999,-52.992],"crest":[8.040000000000006,-89.42399999999999]},
  {"src":"rad4","name":"Salute","rect":[391,338,361,343],"pad":5,"width":153.6,"height":128.4,"hand":[-12.288000000000002,-93.732],"tip":[36.864,-78.324],"core":[-4.608,-61.632],"crest":[15.359999999999996,-101.436]},
  {"src":"rad4","name":"Triumph","rect":[752,338,388,352],"pad":5,"width":162,"height":134.4,"hand":[-27.54,-100.80000000000001],"tip":[27.540000000000006,-99.456],"core":[-4.859999999999999,-64.512],"crest":[1.6200000000000014,-114.24]},
  {"src":"rad4","name":"Buckle","rect":[0,690,359,305],"pad":5,"width":145.2,"height":93.6,"hand":[-33.395999999999994,-67.392],"tip":[26.136000000000006,-71.136],"core":[-4.356,-44.928],"crest":[-5.807999999999996,-80.496]},
  {"src":"rad4","name":"Weaken","rect":[359,690,386,280],"pad":5,"width":147.6,"height":84,"hand":[-30.996000000000002,-52.08],"tip":[25.092000000000006,-57.12],"core":[-4.428,-40.32],"crest":[-4.4280000000000035,-68.04]},
  {"src":"rad4","name":"Fires out","rect":[745,690,399,224],"pad":5,"width":157.2,"height":73.2,"hand":[-33.012,-50.507999999999996],"tip":[22.008,-57.828],"core":[-4.715999999999999,-35.136],"crest":[-7.859999999999998,-66.61200000000001]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Lava Maul","ms":1880,"pre":320,"impact":680,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Magma Burst","ms":1760,"pre":320,"impact":1000,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Lava Rampart","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Molten Hammer","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Volcanic Guard","ms":2120,"pre":320,"impact":720,"aliases":[],"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":1000,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Caldera Wall","ms":4280,"pre":320,"impact":2440,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":480,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":800,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":720,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":800,"aliases":["Tank","Role move"],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[680,960],2:[1000],3:[560],4:[880],5:[840],6:[640],7:[920],8:[760],9:[680],10:[960],11:[640,900],12:[720],13:[1000],14:[1080],15:[2440]};
take(0,[0,407,1,783,0,1120,2,1399,0,1719,1,2097,0,2456,2,2694,0,3055,1,3424,0,3736,2,4049,0,4247,1,4499,0]);
take(1,[0,221,2,333,3,452,4,563,17,624,6,761,4,888,7,1104,3,1280,2,1491,0],[251,0,0],[467,5,0],[668,0,0,.97],[795,0,0,.82],[948,0,0,1],[1099,0,0,.94],[1330,0,0,.4],[1512,0,0]);
take(2,[0,241,3,355,18,517,19,679,20,921,19,1053,3,1199,18,1418,0],[288,0,0],[564,-3,0],[765,4,0],[1077,0,0]);
take(3,[0,235,2,348,3,482,5,636,3,789,2,973,0],[239,0,0],[347,3,0],[538,0,0,.89],[611,0,0,.92],[790,0,0,.38],[1006,0,0]);
take(4,[0,205,2,328,9,497,10,612,11,723,12,853,13,1078,9,1218,17,1367,3,1515,0],[281,0,0],[495,4,0],[669,0,0,.51],[872,0,0,1],[1107,0,0,.94],[1263,0,0,.53],[1486,0,0]);
take(5,[0,243,2,399,17,547,9,683,4,771,8,991,7,1138,3,1327,2,1484,0],[223,0,0],[336,4,0],[569,0,0,.61],[771,0,0,.87],[849,0,0,1],[977,0,0,.94],[1157,0,0,.78],[1430,0,0]);
take(6,[0,216,1,316,3,409,17,549,5,754,2,882,18,1016,1,1260,0],[245,0,0],[385,4,0],[620,0,0,.93],[715,0,0,.9],[884,0,0,.53],[1084,0,0]);
take(7,[0,223,1,402,18,599,20,936,28,1113,18,1347,0],[315,0,0],[563,3,0],[689,-5,0],[1107,0,0]);
take(8,[0,196,3,334,21,458,4,588,17,707,7,877,3,1010,23,1378,21,1528,2,1683,0],[214,0,0],[411,6,0],[753,0,0,.92],[888,0,0,.87],[1106,0,0]);
take(9,[0,215,2,336,9,464,17,623,6,739,17,882,13,1032,3,1176,17,1323,0],[279,0,0],[427,5,0],[564,0,0,.36],[672,0,0,1],[785,0,0,1.05],[1018,0,0,.92],[1328,0,0]);
take(10,[0,213,3,357,17,534,10,642,15,889,12,948,16,1175,9,1341,3,1522,0],[288,0,0],[568,0,0,.41],[738,0,0,.72],[895,0,0,.93],[964,0,0,1],[1169,0,0,.96],[1437,0,0,.19],[1589,0,0]);
take(11,[0,211,2,310,18,465,19,566,20,709,18,823,20,1048,3,1283,1,1407,0],[367,0,0],[477,3,0],[607,-3,0],[714,4,0],[863,-4,0],[991,3,0],[1151,0,0]);
take(12,[0,218,21,377,22,509,17,655,6,827,3,1020,21,1195,22,1336,21,1611,3,1796,0],[371,0,0],[497,5,0],[715,0,0,1],[848,0,0,.92],[1089,0,0]);
take(13,[0,227,27,347,18,517,19,731,20,999,30,1131,3,1338,18,1452,0],[300,0,0],[682,-5,0],[828,5,0],[1189,0,0]);
take(14,[0,233,3,347,9,481,10,637,14,891,12,1062,16,1288,13,1454,3,1639,0],[300,0,0],[441,3,0],[648,0,0,.34],[869,0,0,.68],[1063,0,0,1],[1267,0,0,.93],[1461,0,0,.51],[1694,0,0]);
take(15,[0,204,2,328,18,538,23,712,24,1092,18,1265,28,1482,19,1692,29,1993,30,2250,20,2543,3,2716,23,2965,24,3273,21,3520,3,3783,0],[386,0,0],[830,3,0],[1345,6,0],[1700,7,0],[2089,1,0],[2365,-7,0],[2583,0,0],[2830,3,0],[3600,0,0]);
take(16,[0,247,3,415,21,846,22,1094,21,1474,3,1634,2,1847,0]);
take(17,[0,359,2,526,21,631,25,867,26,1114,3,1374,0],[609,0,0],[734,11,0],[943,10,0],[1278,0,0]);
take(18,[0,228,26,415,27,990,1,1249,28,1484,1,1681,0]);
take(19,[0,193,3,331,28,543,31,896,32,1585,29,1847,32,2301,31,2528,28,2786,1,2928,0]);
take(20,[0,256,25,482,26,806,33,1171,34,1822,35],[213,0,0],[401,7,0],[779,4,0],[1285,0,0]);
take(21,[0,244,3,375,21,545,23,752,24,1325,23,1443,3,1590,0]);
take(22,[21,822,22,1092,21,1322,3,1482,0],[815,0,0],[923,6,0],[1180,0,0]);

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
 let [dx,lift,f]=route(t,q.path);
 const airborne=(start,end,height)=>{const u=C((t-start)/(end-start));return 4*u*(1-u)*height};
 if(i===4)lift=airborne(486,861,24);
 if(i===10)lift=0;
 if(i===14)lift=airborne(480,1066,42);
 if(i===17)lift=airborne(621,843,4);
 if(i===20)lift=airborne(266,540,4);
 // Match distance from leading edge of the pincers to the defending monster.
 const edge=({1:91,3:96,4:95,5:87,6:95,8:92,9:98,10:91,11:94,12:93,14:100}[i]||101);
 const target=edge+18+z*59;
 const x=mix(X+dx,target,f),y=ground-lift;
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
  ct.fillStyle=q.rad?'#adfb42bb':'#ff8030bc';ct.fillRect(0,0,w,h);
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
  if(i===9&&t>432&&t<911){
   speedEcho(g,s,109,.16);speedEcho(g,s,65,.27);speedEcho(g,s,31,.39)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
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
    const a=rad?C((gr-r*.38-b*.62-62)/57)*C((gr-119)/74):C((r-b-88)/64)*C((gr-74)/73)*C((r-155)/94);
    d[l+3]*=a;d[l]=rad?167:255;d[l+1]=rad?255:208;d[l+2]=rad?13:28;
   }
   q.putImageData(map,0,0);mineralMask.set(p,cv)
 }
 const [,,w,h]=p.rect,B=p.pad,dw=p.width/(w-B*2),dh=p.height/(h-B*2);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=amount;
 g.drawImage(cv,x-p.width*.5-B*dw,y-p.height-B*dh,w*dw,h*dh);g.restore()
}

const palettes=[['#ffffff','#fff5c4','#ffd058','#ff7825','#c42a24','#381724'],['#ffffff','#f9ffd6','#dbff56','#94e925','#128961','#0e2034']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#c4ff70':'#ffaa5c',alloy=rad?'#b5e6fc':'#ffbf69',gold='#ffdf7e';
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
function eruption(X,Y,at,pow=1){
 if(!under)return;
 const u=C((t-at)/565),a=pulse(u,0,.083,.4,1);
 if(a===0)return;
 for(let j=-3;j<=3;j++){
   const s=prng(j+11);
   let h=pow*(2.15-abs(j)*.26)*(.62+.36*s)*a,dx=12*j*(1+u);
   burn(X+dx,Y-3,h,.18*j,a,fire,j);
 }
 for(let j=0;j<22;j++){
   let d=prng(j+331)*2-1;
   spark(X+65*d*u*pow,Y-sin(u*PI)*pow*(21+68*prng(j)),Math.atan2(-cos(u*PI)*3,d),5,.88,j%2?light:white,a)
 }
 glow(X,Y-21,64*pow,fire,a*.51)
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
const vents=[[hx,hy],[fx,fy],[rx,ry]];
const demise=i===20?1-R(t,866,1783):1;
const forge=i===15?pulse(t,275,699,2836,3229):i===19?pulse(t,429,881,1912,2432):i===2||i===13||i===7||i===11?pulse(t,254,485,779,1045):i===21||i===8||i===12?pulse(t,503,702,1170,1433):0;
const heat=(.49+.22*sin(t*.0064-1.7)+forge*.49)*demise;
const rock=rad?'#101b2c':'#301a27',plane=rad?'#344663':'#71333b',rim=rad?'#aac5db':'#ffac52',smoke=rad?'#133138':'#58212a';
if(under&&demise>0){
 glow(x,y-p.height*.72,p.width*.67,edge,heat*.42);
}
if(!under){
 const size=p.width/124;
 for(const [j,[u,v]]of vents.entries()){
  if(!Number.isFinite(u)||demise<.01||u<x-p.width*.496)continue;
  const a=(j?.65:1)*size;
  const pulseRate=.79+.11*cos(t*.017+j*4)+.09*sin(t*.032+j*6);
  glow(u,v+4*a,20*a,fire,heat*.46);
  const blast=i===19?(pulse(t,896+55*j,993+55*j,1186+55*j,1572+55*j)+pulse(t,1785+j*67,1894+j*67,2024+j*67,2308+j*67)):0;
  const flame=(.27+.15*heat+forge*.26+blast*.49)*a*demise;
  if((!j||i===0||forge>.1||k>=33)&&k!==35){
   const hmax=(v+(151/plumeScale(s)-151)-3)/38;
   let h=Math.max(.001,Math.min(hmax,flame*pulseRate));
   burn(u,v+1,h,.18,demise*(rad?.83:.8),fire,3.71*j);
   burn(u-3*a,v+1,h*.64,-.18,.85*demise,fire,j+49);
   burn(u+2*a,v,h*.71,.51,.74*demise,fire,j+71);
   glow(u,v-4*h,11*a,light,.33*demise);
   for(let q=0;q<4;q++){
     let v0=mod(t*.00169+prng(j*23+q),1),u0=u+(sin(q*2.4+j)+.3)*v0*14*a,vt=v-(9+30*v0)*h;
     spark(u0,vt,-1.41,v0*3.5,.63*a,q%2===0?light:hot,demise*sin(PI*v0));
   }
  }
 }
 if(k!==35&&demise>.01)lightVeins(g,s,Math.min(.7,heat*.61));
}
function armour(U,V,scale,j,grow,angle){
 if(grow<.003)return;
 local(U,V,Math.min(1,grow*3),()=>{
  g.beginPath();g.rect(-31,-128,62,128);g.clip();
  g.translate(0,111*(1-grow));
  path('M-17 6L-17 -62L-11 -64L-11 -77L-6 -77L-2 -96L3 -101L10 -79L15 -79L15 -57L19 -54L16 6Z',rock,rim,1.3);
  path('M-17 0L-16 -60L-10 -63L-9 -73L-1 -77L-1 -13L-8 -7L-9 -1Z',plane);
  path('M-12 -63L-12 -76L-4 -78L2 -97L5 -69L14 -77L15 -63L6 -61L1 -56Z',smoke);
  path('M-18 -54L-6 -58L-6 -53L4 -54L4 -61L16 -63L16 -57L8 -55L8 -50L-10 -48L-10 -53L-18 -51Z',rim);
  path('M-9 2L-3 -17L-9 -23L2 -43L3 -25L10 -21L5 -8L8 1L5 1L3 -10L6 -20L0 -22L0 -33L-4 -23L0 -17L-7 2Z',fire,light,.72);
  for(let a=-1;a<=1;a++)path('M'+(a*8-1)+' -38v-8l2 -2l1 2v8Z',hot);
  glow(-2,-17,29,fire,.42+.12*sin(j+t*.02));
  if(j===0)star(0,-59,6,.84,hot,t*.002);
 },scale,angle);
}
function plates(at,end,count=2){
 if(!under)return;
 for(let sign of [1,-1])for(let j=0;j<count;j++){
   let v=pulse(t,at+j*77,at+213+j*77,end-j*46,end+234-j*41);
   armour(x+sign*(42+j*15)*z,151,(.91-.14*j)*z,j,v,sign*(.14+.11*j));
 }
}
if(!i)return;
if(i===21){
 const a=pulse(t,688,793,1281,1470);
 const u=x-11*z,v=y-29*z;
 if(under){
   glow(x,91,88,fire,a*.63);
   splitFloor(x,150,783,1.25);
   scour(x,150,788,1.27)
 }else{
   local(u,v,a,()=>{
     const f=R(t,743,915);
     for(let side of [-1,1]){g.save();g.scale(side,1);
       g.translate(3+19*(1-f),0);
       path('M0 -9L8 -13L16 -8L23 -8L23 8L16 8L8 13L0 9Z',col(rock,.86),rim,1.3);
       path('M3 -6L13 -2L22 -4L22 -1L13 2L3 -2Z',light);
       g.restore()
     }
     local(0,0,f,()=>{
        path('M0 -13L10 -7L8 5L0 13L-8 5L-10 -7Z',dark,hot,1.2);
        path('M0 -8L5 -4L4 2L0 8L-4 2L-5 -4Z',fire,light,.85);
     })
   },z);
   gleam(u,v,pulse(t,766,815,876,1100),1.12*z);
   signal(x+68*z,103,813,430);
   ripple(u,v,799,1.15,.91,light,327)
 }
 return
}
if(i===16||i===22||i===12){
 const special=i===12,guarded=i===22;
 const deflect=guarded?pulse(t,816,865,891,1055):0;
 const a=special?pulse(t,890,1127,1475,1850):guarded?1-R(t,1203,1478):pulse(t,297,572,1348,1661);
 const u=255-78*z;
 wall(u,96,a,special,deflect);
 if(special){scour(X,149,1063,.73);if(under)splitFloor(X,149,1073,.81)}
 if(guarded){
    if(!under&&t<858){const q=R(t,427,840);spark(u-120*(1-q)-20,95-13*(1-q),.11,41,3.1,light,q);spark(u-120*(1-q)-20,95-13*(1-q),.11,34,1.21,white,q)}
    hit(u-18,93,840,1.37);
    if(!under){fragments(u-21,94,851,.85,12);ripple(u-16,95,841,1.22,.51,light,351)}
 }
 if(!special)return
}
if(i===17||i===20){
 const u=i===17?640:285;
 if(!under&&i===17)slash(x-34,93,u,.28,.98);
 if(i===17)hit(x-32,90,u,1.02);
 if(i===20){
  scour(x,151,822,.88);scour(x-19,151,1240,.46);
  if(!under)for(let j=0;j<13;j++){
    const v=C((t-1310-351*prng(j))/893);
    let d=j%2?1:-1;
    let xx=x+d*(21+prng(32+j)*14)+v*(5+9*sin(v*4+j)),yy=137-v*(23+prng(j+9)*41);
    glow(xx,yy,3.8+3*v,'#b5abbc',sin(v*PI)*.21);
    spark(xx,yy,-1.4,1.45,.57,fire,sin(v*PI))
  }
 }return
}
if(i===18){
 const a=pulse(t,361,806,1206,1641);
 if(under){glow(x,101,70,aqua,.66*a);blastRing(x,149,702,1.04)}
 for(let j=0;j<12;j++){
   let u=mod(t*.0011+prng(j+12),1),theta=j*2.4+u*2;
   if((sin(theta)<0)!==under)continue;
   local(x+cos(theta)*64,151-u*101+sin(theta)*7,a*sin(u*PI),()=>{
     path('M-2 -6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z',aqua,white,.71)
   },.56+prng(j+3)*.52);
 }
 if(!under)ripple(x,109,762,1.11,.92,aqua,496);
 return
}
if(i===19){
 const a=pulse(t,353,942,2187,2676);
 if(under){
   glow(x,105,130,fire,.54*a);
   local(x,104,a,()=>{
     for(let j=0;j<23;j++){
        const phi=TAU*j/23+.08*sin(.0019*t),size=.83+prng(j)*.24;
        local(0,0,.92,()=>{
          path('M-10 -29L0 -99L10 -29L1 -18Z',col(fire,.49));
          path('M-4 -40L0 -86L4 -40Z',col(light,.74));
          star(0,-87,4,1,hot,phi);
        },size,phi)
     }
     ring(0,0,78,78,col(light,.6),1.27)
   });
   for(let j=0;j<40;j++){
     const q=mod(t*.00087+prng(j+6),1),u=x+sin(j*4.1)*(69+prng(j+2)*72),v=155-q*157;
     spark(u,v,-1.5,5+8*prng(j+2),1.24,j%2?light:hot,sin(q*PI)*a);
     if(j%5===0)star(u,v,4+a*3,sin(q*PI)*a,hot,q*1.6)
   }
   for(let side of [-1,1])for(let j=0;j<2;j++)burn(x+side*(70+10*j),146,(1.44+.73*a)*a,side*(.22+.16*j),a*.89,fire,111+j)
 }
 scour(x,150,965,1.03);scour(x,150,1859,.8);return
}

if(i===15){
 const castle=images[rad?'moon':'sun'],W=rad?205:192,H=Math.min(177,W*castle.height/castle.width),
    L=215,foot=146,up=R(t,628,1420),down=R(t,2770,3395),shown=up*(1-down),
    U=L+12,V=foot-H*shown;
 const heatwave=pulse(t,643,1194,2699,3376),blast=pulse(t,1460,1720,2423,3043);
 if(under){
   glow(U,80,155,edge,.61*heatwave);
   glow(182,147,194,fire,.44*heatwave);
   if(shown>.005){
     g.save();
     g.beginPath();g.rect(-80,-110,540,256);g.clip();
     g.globalAlpha=pulse(t,608,863,2930,3358);
     g.drawImage(castle,U-W/2,V,W,H);
     g.restore();
   }
   for(let j=0;j<5;j++){
     let at=[700,853,1023,1181,1420][j],offset=[-43,33,-73,68,-96][j];
     const rise=pulse(t,at-99,at+117,2679+j*43,2961+j*59);
     armour(U+offset,146,(.54+.07*j)*rise,j,rise,offset*.001);
     scour(U+offset,145,at,.65);
     if(j===4)splitFloor(L,149,at,1.52)
   }
   if(shown>.03){
    for(let j=0;j<3;j++){
      const v0=[1720,1840,1980][j],u=U+W*[0,-.253,.263][j],v=V+H*[.18,.37,.37][j];
      const surge=pulse(t,v0-125,v0,v0+119,v0+429);
      glow(u,v,39,fire,.87*surge);
      gleam(u,v,.72*surge,1.74);
      if(j)burn(u,v,1.23*surge,j===1?-.52:.47,surge,fire,j);
      for(let n=0;n<12;n++){
        let f=C((t-v0-17*n)/602),px=u+(prng(n+j)*2-1)*65*f,py=v-sin(f*PI)*23+68*f*f;
        spark(px,py,1.27,8,1.21,n%2?hot:light,sin(PI*f))
      }
    }
   }
   for(let n=0;n<57;n++){
     let q=mod(t*.00066+prng(n+7),1),u=prng(n+101)*482-67;
     spark(u+q*43,181-q*251,-1.29,3+prng(n+73)*7,.76,n%4?light:hot,sin(q*PI)*heatwave)
   }
   // A travelling line of volcanic fissures
   for(let j=0;j<7;j++){
     let at=2093+j*57,dx=221-j*23;
     const u=pulse(t,at-53,at+110,at+224,at+519);
     if(u>.001){
       local(dx,151,1,()=>{
         path('M-15 0L-13 -28L-30 -68L-11 -56L10 -22L12 0Z',rock,fire,1.8);
         path('M-10 0L-13 -32L-30 -68L-5 -34L0 -9L2 0Z',light);
         path('M-13 0L-15 -24L-7 -10L0 -15L6 0Z',fire,hot,.95);
       },u*(.46+j*.115));
       burn(dx-14,144,1.38*u,-.46,u,fire,j);
       glow(dx,133,31,fire,u*.74)
     }
   }
   blastRing(101,149,2456,1.63);scour(98,149,2440,1.56);
   splitFloor(96,150,2459,1.38);
   eruption(87,147,2440,1.52)
 }else{
   for(let n=0;n<3;n++){
    const start=[1720,1840,1980][n],finish=2440+n*35,q=C((t-start)/(finish-start)),vis=pulse(t,start-33,start+36,finish,finish+94);
    if(vis<.001)continue;
    const sx=U+W*[0,-.253,.263][n],sy=foot-H*(n?.63:.82),tx=95+(n-1)*21,ty=103+(1-n)*8;
    const point=u=>[mix(sx,tx,u)-(n===1?28:12)*sin(u*PI),mix(sy,ty,u)-[39,61,67][n]*sin(PI*u)];
    let [u,v]=point(q),[bu,bv]=point(q-.035),theta=Math.atan2(v-bv,u-bu);
    for(let m=0;m<3;m++){
      const tail=C(q-.22);
      g.lineWidth=([12,7,2.5][m])*(n?.72:1);g.strokeStyle=col([edge,fire,hot][m],vis);g.lineCap='round';g.lineJoin='round';g.beginPath();
      for(let r=0;r<=16;r++){const [a,b]=point(mix(tail,q,r/16));if(!r)g.moveTo(a,b);else g.lineTo(a,b)}
      g.stroke()
    }
    local(u,v,vis,()=>{
      glow(0,0,31,fire,.85);ball(0,0,10.7,hot);
      path('M-9 -3L-2 -9L7 -6L11 2L4 10L-7 6Z',dark,light,1.13);
      path('M-8 2L-3 -2L-6 -5L1 -2L6 -5L4 1L7 5L1 4L-1 9L-3 3Z',fire,light,.81);
      star(0,0,5.5,.89,hot,t*.01)
    },n?.87:1.14,theta)
   }
   const a=pulse(t,2410,2464,2487,2618);
   glow(102,99,103,light,.65*a);
   for(let j=0;j<5;j++)star(93+prng(j+46)*24,85+prng(j+24)*37,24+prng(j)*24,a*.97,j%2?white:hot,prng(j)*3);
   ripple(96,95,2441,1.84,1,light,485);
   ripple(92,104,2521,1.48,1,fire,451);
 }
 hit(99,101,2440,1.97);
 hit(107,118,2523,1.34);
 const fade=pulse(t,2731,2984,3285,3576);
 wall(251-78*z,94,fade,true);
 if(!under)gleam(x-13*z,y-p.height*.36,pulse(t,2960,3036,3132,3391),1.58)
 return
}

// The arc is attached to the same painted vent on the frame that actually fires.
function plume(index,start,at,pow,loft=40,endY=98,tint=fire){
 const duration=at-start,travel=C((t-start)/duration);
 if(t<start-310||t>at+510)return;
 const a=poseAtTime(i,start,rad),u0=[a.hx,a.fx,a.rx][index],v0=[a.hy,a.fy,a.ry][index]-1;
 const [ux,uy]=vents[index];
 const e=pulse(t,start-292,start-100,start-27,start+110);
 if(under)glow(ux,uy,31*pow,tint,e*.86);
 else if(e>.001){
   glow(ux,uy,16*pow,tint,.85*e);
   star(ux,uy,11*pow*e,.97,hot,.27);
   ring(ux,uy,13*pow*e,4*pow*e,hot,e*1.21);
 }
 const p=travel;
 function pt(v){
   let s=mix(u0,104,v),h=mix(v0,endY,v)-loft*4*v*(1-v);
   return [s,h]
 }
 const [u,v]=pt(travel);
 if(t>=start&&t<at+112&&!under){
   let tail=C((t-start-116)/duration);
   const f=1-R(t,at,at+115);
   for(let j=0;j<3;j++){
     local(0,0,f,()=>{
       g.lineJoin=g.lineCap='round';
       g.beginPath();g.moveTo(...pt(tail));
       for(let n=1;n<=18;n++)g.lineTo(...pt(mix(tail,travel,n/18)));
       g.strokeStyle=[col(edge,.82),tint,hot][j];
       g.lineWidth=[10,6,2][j]*pow;g.stroke();
     })
   }
   for(let n=0;n<10;n++){
     let noise=prng(41*n),q=mod(n/10+t*.008,1),[U,V]=pt(mix(tail,p,q));
     spark(U+6*sin(noise*11),V+noise*22-10,-2.9,6*noise,1.11,n%2?hot:light,sin(PI*q)*f)
   }
   const angle=Math.atan2(endY-v0-loft*4*(1-2*p),104-u0);
   local(u,v,f,()=>{
     glow(0,0,27,tint,.87);ball(0,0,10.6,light);
     path('M-10 -4L-4 -10L6 -9L10 -2L9 5L1 10L-7 7Z',rock,hot,.98);
     path('M-6 -8L1 -5L7 -7L3 -1L5 6L-2 3L-7 6L-4 1L-9 -4L-2 -3Z',tint,light,.97);
     star(0,-1,7,.94,hot,-t*.008);
   },pow,angle);
 }
 hit(105,endY,at,pow);
 if(!under){
    fragments(106,endY,at+8,.71*pow,10);
    ripple(105,endY,at,1.02*pow,.68,light,341)
 }
}
if(i===2){
 plume(0,710,1000,1.3,47);
 if(under)blastRing(x,149,714,.81);
 else if(t>=1000)gust(104,101,(t-1000)/400,1.12,18);
 eruption(102,147,1013,.89);
 return
}
if(i===11){
 plume(1,467,640,.84,32,87);
 plume(2,713,900,.94,52,115);
 if(!under)bolt(108,78,99,121,tick,light,1.22,pulse(t,824,895,945,1172));
 return
}
if(i===7){
 const st=poseAtTime(7,600,rad),m=st.x-52*z;
 const a=pulse(t,261,477,591,733);
 if(under)glow(x,y-37,66,fire,a*.65);
 if(!under)for(let j=0;j<3;j++){
    let u=C((t-600-101*j)/(320-j*12)),v=C((t-920-89*j)/177);
    let X1=mix(m,100,u)-17*v,Y1=mix(y-31*z,99,u);
    const p=pulse(u,0,.11,1,2)*(1-v);
    local(X1,Y1,p,()=>{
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
if(i===13){
 const at=1000;
 const buildup=pulse(t,401,622,718,848),cast=pulse(t,677,790,982,1189),q=R(t,708,at);
 const o=poseAtTime(13,747,rad),U=o.hx-54,V=o.hy+6;
 if(t<725)charge(hx-54,hy+6,buildup,1.01);
 for(let j=0;j<3;j++){
    const [u,v]=vents[j],progress=R(t,370+j*30,637+j*30);
    if(!under){
      const aa=pulse(t,399+j*33,559+j*29,844,952);
      join(u,v,mix(u,U,progress),mix(v,V,progress),j===0?hot:light,1.7,aa);
      gleam(u,v,aa,.83);
    }
 }
 const xx=mix(U,101,q),yy=mix(V,99,q);
 if(!under){
   for(let [w,color] of [[19,edge],[12,fire],[6,light],[2.7,white]])ray(U,V,xx,yy,w*cast,color,cast);
   for(const sign of [-1,1]){
     let A=U,B=V;
     for(let v=1;v<=31;v++){
       let d=v/31,a=mix(U,xx,d),b=mix(V,yy,d)+sin(d*14+t*.021)*sin(PI*d)*15*sign;
       join(A,B,a,b,sign===1?trim:hot,1.22,cast);A=a;B=b
     }
   }
   star(U,V,14,cast,hot,t*.002);
   gleam(xx,yy,cast,1.2);ripple(103,99,1000,1.41,1,trim,499);
 }
 hit(104,98,at,1.32);
 return
}
if(i===4||i===10||i===14){
 const huge=i===14,heavy=i===10,at=beats[i][0],mag=huge?1.41:heavy?1.2:.92;
 const kx=heavy?131:113;
 wind(huge?710:heavy?720:514,at,mag*.55,132);
 if(!under){
   let a=pulse(t,at-207,at-106,at,at+92);
   let m=huge?7:4;
   for(let j=-m;j<=m;j++)spark(x-14+j*9,y-52-prng(j+31)*38,1.69,16+11*prng(j+14),1.48,j%2?light:hot,a);
   fragments(kx,119,at+37,mag,10);
   if(heavy){
      for(let d of [-1,1]){
        let v=R(t,at-169,at+11);
        local(kx+14*d,143,a,()=>{
          path('M2 0Q-11 -19 4 -97 L9 -76 L9 -93 Q6 -26 9 5Z',col(fire,.84),light,.84);
          path('M5 -5Q1 -20 4 -78 Q4 -38 7 -14Z',hot)
        },.53+.37*v,d*(-.25+.22*v));
      }
      splitGuard(111,101,at,1.06)
   }else slash(117,112,at-41,-1.12,mag,true)
 }
 hit(kx-12,127,at,1.09*mag);scour(kx,149,at,mag*1.02);splitFloor(kx,149,at,mag*1.17);
 eruption(98,147,at+11,huge?1.28:heavy?.73:.57);
 if(huge){
  blastRing(106,147,1136,1.65);
  if(!under)ripple(109,134,1089,1.47,1,light,486);
  hit(100,106,1168,1.39)
 }
 return
}
if(i===8){
 plates(874,1339);
 scour(x,149,1003,1.06);splitFloor(x,150,1010,1.23);
 if(!under){
   const a=pulse(t,971,1064,1181,1370);
   for(let sign of [-1,1])for(let j=0;j<2;j++)
     gleam(x+sign*z*(56+17*j),y-z*(76-j*19),a,.71)
 }
}
if(i===9){
 wind(387,731,1.08,181);
 if(!under){
   for(let j=-2;j<=2;j++)spark(111,103+j*9,-3.12,113-abs(j)*14,1.61,j%2?hot:light,pulse(t,546,660,700,912));
   gleam(96,99,pulse(t,599,663,711,834),1.74)
 }
 scour(165,148,876,.72)
}
if(i===6)signal(x+62*z,101,754,409);
if(i===12&&t<532){
 wall(255-77*z,96,pulse(t,137,252,369,516),0,.77);
 hit(241-77*z,96,377,.84)
}
for(let [j,at] of beats[i].entries()){
 const d=t-at;
 if(d<-250||d>500)continue;
 const U=119,V=i===5?78:i===1?(j===0?112:90):i===3?103:104;
 const mag=({1:j===0?.89:1.11,3:.67,5:1.16,6:.77,8:.85,12:1.07})[i]||1;
 if(i!==9)wind(at-230,at+12,.64*mag,109);
 hit(U,V,at,mag);
 if(!under){
   const a=pulse(d,-164,-46,22,172);
   if(i===5){
     slash(U,V+23,at,1.12,1.27,true);
     bolt(98,132,88,65,tick,trim,1.5,a);
   }else if(i===1||i===3){
      const side=j===0?1:-1,q=R(t,at-148,at+11);
      for(let sign of [1,-1]){
        local(U+3,V,a,()=>{
          g.scale(1,sign);
          path('M23 6Q-14 -6 -34 16Q-24 -11 12 -4L36 1L25 2Z',fire,light,1);
          path('M-32 14Q-12 -8 29 2Q-11 -5 -32 14Z',white)
        },.86*mag,side*(.41-q*.74)+sign*(-.97+q*.93));
      }
      if(j===1)ripple(U,V,at,.85,.86,light,358)
   }else if(i!==9)slash(U,V,at,i===8?.68:-.32,mag);
 }
}

}
const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Cap the vent flames using their original action-specific headroom.
function plumeScale(s){
 const {i,t}=s,solo=i===0||i>15;
 let z=solo?1.18:1;
 if(i===19)z=1.14-.162*pulse(t,390,861,2366,2680);
 if(i===4)z=1-.144*pulse(t,252,496,780,1077);
 if(i===2||i===11||i===13)z=1-.149*pulse(t,232,454,1020,1314);if(i===10)z=1-.102*pulse(t,388,597,945,1175);
 if(i===14)z=1-.256*pulse(t,197,500,890,1177);
 if(i===15)z=1-.23*pulse(t,268,925,3060,3790);
 if(i===5||i===8)z=1-.071*pulse(t,287,561,1174,1402);
 return z;
}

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

// Motion cues and contacts use elapsed time from the first preparation frame.
function sample(i,ms,rad){
 const s=poseAtTime(i,ms,rad);
 s.pose=s.p.name;
 return s;
}
return {X,ground,actions,sample,drawBody,effects,scenery};
});
