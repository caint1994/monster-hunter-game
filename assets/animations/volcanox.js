// Volcanox • Standard and Radiant battle animation
window.ScanbornRemakes.register('Volcanox', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[0,0,367,336],"pad":5,"width":119,"height":95,"hand":[-10.710000000000003,-55.10000000000001],"tip":[-42.839999999999996,-36.1],"core":[-3.57,-45.6],"crest":[11.899999999999997,-84.55]},
  {"src":"std1","name":"Inhale","rect":[367,0,348,344],"pad":5,"width":119,"height":98,"hand":[-13.089999999999998,-67.61999999999999],"tip":[-49.98,-61.74],"core":[-3.57,-47.04],"crest":[17.85,-86.24]},
  {"src":"std1","name":"Blink","rect":[715,0,365,330],"pad":5,"width":120,"height":92,"hand":[-15.600000000000001,-50.6],"tip":[-43.199999999999996,-27.600000000000005],"core":[-3.5999999999999996,-44.16],"crest":[15.600000000000001,-81.88]},
  {"src":"std1","name":"Crouch","rect":[0,344,386,315],"pad":5,"width":122,"height":83,"hand":[-10.980000000000002,-41.5],"tip":[-32.940000000000005,-22.41],"core":[-3.6599999999999997,-39.839999999999996],"crest":[13.419999999999998,-71.38]},
  {"src":"std1","name":"Paw","rect":[386,344,364,338],"pad":5,"width":123,"height":91,"hand":[-8.610000000000001,-56.42],"tip":[-33.21,-35.49],"core":[-3.69,-43.68],"crest":[17.220000000000002,-79.17]},
  {"src":"std1","name":"Jab","rect":[750,344,393,341],"pad":5,"width":136,"height":94,"hand":[-12.240000000000004,-63.919999999999995],"tip":[-38.080000000000005,-48.88],"core":[-4.08,-45.12],"crest":[21.760000000000005,-81.78]},
  {"src":"std1","name":"Horn strike","rect":[0,685,407,311],"pad":5,"width":136,"height":81,"hand":[-28.560000000000002,-35.63999999999999],"tip":[-46.239999999999995,-15.389999999999995],"core":[-4.08,-38.879999999999995],"crest":[5.440000000000005,-72.09]},
  {"src":"std1","name":"Sweep","rect":[407,685,380,341],"pad":5,"width":121,"height":89,"hand":[-7.26,-54.29],"tip":[-14.52,-27.590000000000003],"core":[-3.63,-42.72],"crest":[8.469999999999994,-78.32000000000001]},
  {"src":"std1","name":"Toss","rect":[787,685,383,366],"pad":5,"width":117,"height":104,"hand":[-2.340000000000002,-78],"tip":[-31.590000000000003,-86.32],"core":[-3.51,-49.92],"crest":[16.380000000000003,-90.48]},
  {"src":"std2","name":"Coil","rect":[0,0,347,281],"pad":5,"width":126,"height":74,"hand":[-16.38,-37.74],"tip":[-46.62,-22.940000000000005],"core":[-3.78,-35.519999999999996],"crest":[13.859999999999998,-64.38]},
  {"src":"std2","name":"Spring","rect":[347,0,337,340],"pad":5,"width":112,"height":108,"hand":[-16.800000000000004,-82.08],"tip":[-44.800000000000004,-70.2],"core":[-3.36,-51.839999999999996],"crest":[17.92,-93.96]},
  {"src":"std2","name":"Gallop","rect":[684,0,423,269],"pad":5,"width":141,"height":82,"hand":[-21.150000000000002,-47.56],"tip":[-52.17,-37.72],"core":[-4.2299999999999995,-39.36],"crest":[12.689999999999996,-72.16]},
  {"src":"std2","name":"Drop","rect":[0,340,362,353],"pad":5,"width":121,"height":104,"hand":[-12.099999999999998,-59.28000000000001],"tip":[-36.3,-37.44],"core":[-3.63,-49.92],"crest":[14.52,-95.68]},
  {"src":"std2","name":"Land","rect":[362,340,391,291],"pad":5,"width":130,"height":79,"hand":[-15.6,-36.339999999999996],"tip":[-36.400000000000006,-12.640000000000002],"core":[-3.9,-37.92],"crest":[6.500000000000005,-69.52]},
  {"src":"std2","name":"Apex","rect":[753,340,345,281],"pad":5,"width":120,"height":92,"hand":[-19.199999999999996,-60.71999999999999],"tip":[-46.800000000000004,-46],"core":[-3.5999999999999996,-44.16],"crest":[11.999999999999996,-79.12]},
  {"src":"std2","name":"Rear","rect":[0,693,328,390],"pad":5,"width":108,"height":112,"hand":[8.639999999999995,-92.96],"tip":[-17.279999999999998,-87.36],"core":[-3.2399999999999998,-53.76],"crest":[28.080000000000002,-96.32]},
  {"src":"std2","name":"Smash","rect":[328,693,388,326],"pad":5,"width":129,"height":79,"hand":[-10.320000000000002,-38.71],"tip":[-32.25,-18.96],"core":[-3.8699999999999997,-37.92],"crest":[7.740000000000007,-71.10000000000001]},
  {"src":"std2","name":"Run","rect":[716,693,417,304],"pad":5,"width":131,"height":90,"hand":[-20.959999999999997,-48.6],"tip":[-45.849999999999994,-33.3],"core":[-3.9299999999999997,-43.199999999999996],"crest":[14.409999999999998,-80.1]},
  {"src":"std3","name":"Focus","rect":[0,0,351,329],"pad":5,"width":120,"height":94,"hand":[-13.2,-59.22],"tip":[-44.4,-43.239999999999995],"core":[-3.5999999999999996,-45.12],"crest":[15.600000000000001,-81.78]},
  {"src":"std3","name":"Stoke","rect":[351,0,382,289],"pad":5,"width":124,"height":83,"hand":[-18.6,-36.519999999999996],"tip":[-42.16,-14.940000000000005],"core":[-3.7199999999999998,-39.839999999999996],"crest":[12.399999999999997,-70.55]},
  {"src":"std3","name":"Erupt","rect":[733,0,393,299],"pad":5,"width":125,"height":85,"hand":[-17.5,-38.24999999999999],"tip":[-41.24999999999999,-25.500000000000004],"core":[-3.75,-40.8],"crest":[16.25,-73.95]},
  {"src":"std3","name":"Guard","rect":[0,329,377,317],"pad":5,"width":120,"height":88,"hand":[-13.2,-53.68],"tip":[-45.6,-43.12],"core":[-3.5999999999999996,-42.239999999999995],"crest":[14.399999999999999,-75.67999999999999]},
  {"src":"std3","name":"Absorb","rect":[377,329,396,284],"pad":5,"width":124,"height":77,"hand":[-19.839999999999996,-32.34],"tip":[-40.919999999999995,-12.320000000000002],"core":[-3.7199999999999998,-36.96],"crest":[13.639999999999999,-64.67999999999999]},
  {"src":"std3","name":"Armour","rect":[773,329,400,301],"pad":5,"width":121,"height":86,"hand":[-16.94,-42.14],"tip":[-38.72,-22.36],"core":[-3.63,-41.28],"crest":[13.309999999999999,-73.1]},
  {"src":"std3","name":"Fortify","rect":[0,646,397,317],"pad":5,"width":123,"height":83,"hand":[-18.450000000000003,-33.2],"tip":[-34.440000000000005,-12.450000000000001],"core":[-3.69,-39.839999999999996],"crest":[12.299999999999997,-70.55]},
  {"src":"std3","name":"Recoil","rect":[397,646,373,355],"pad":5,"width":116,"height":107,"hand":[6.960000000000006,-79.17999999999999],"tip":[-20.88,-83.46000000000001],"core":[-3.48,-51.36],"crest":[20.880000000000006,-92.02]},
  {"src":"std3","name":"Stagger","rect":[770,646,395,310],"pad":5,"width":124,"height":78,"hand":[-17.360000000000003,-38.22],"tip":[-38.44,-17.159999999999997],"core":[-3.7199999999999998,-37.44],"crest":[13.639999999999999,-67.86]},
  {"src":"std4","name":"Recover","rect":[0,0,364,308],"pad":5,"width":122,"height":89,"hand":[-17.080000000000002,-46.28],"tip":[-37.82,-24.92],"core":[-3.6599999999999997,-42.72],"crest":[12.199999999999998,-80.10000000000001]},
  {"src":"std4","name":"Rise","rect":[364,0,343,343],"pad":5,"width":118,"height":100,"hand":[-11.799999999999997,-67],"tip":[-43.66,-61],"core":[-3.54,-48],"crest":[11.799999999999997,-89]},
  {"src":"std4","name":"Roar","rect":[707,0,353,340],"pad":5,"width":117,"height":108,"hand":[-14.04,-84.24000000000001],"tip":[-44.46,-81],"core":[-3.51,-51.839999999999996],"crest":[11.699999999999998,-97.2]},
  {"src":"std4","name":"Bellow","rect":[0,343,385,308],"pad":5,"width":128,"height":93,"hand":[-12.799999999999997,-48.36],"tip":[-43.519999999999996,-27.900000000000006],"core":[-3.84,-44.64],"crest":[16.64,-81.84]},
  {"src":"std4","name":"Salute","rect":[385,343,380,347],"pad":5,"width":115,"height":108,"hand":[-1.150000000000001,-82.08],"tip":[-24.150000000000002,-85.32000000000001],"core":[-3.4499999999999997,-51.839999999999996],"crest":[26.45,-96.12]},
  {"src":"std4","name":"Triumph","rect":[765,343,329,389],"pad":5,"width":109,"height":121,"hand":[16.35,-102.85],"tip":[-7.630000000000001,-105.27],"core":[-3.27,-58.08],"crest":[42.51,-88.33]},
  {"src":"std4","name":"Buckle","rect":[0,732,365,312],"pad":5,"width":123,"height":79,"hand":[-18.450000000000003,-41.870000000000005],"tip":[-36.9,-21.330000000000002],"core":[-3.69,-37.92],"crest":[12.299999999999997,-70.31]},
  {"src":"std4","name":"Weaken","rect":[365,732,375,290],"pad":5,"width":127,"height":72,"hand":[-19.050000000000004,-42.480000000000004],"tip":[-49.53,-36],"core":[-3.81,-34.56],"crest":[17.78,-63.36]},
  {"src":"std4","name":"Fires out","rect":[740,732,398,239],"pad":5,"width":133,"height":63,"hand":[-19.950000000000003,-25.200000000000003],"tip":[-53.2,-11.340000000000003],"core":[-3.9899999999999998,-30.24],"crest":[10.639999999999995,-56.07]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[0,0,402,296],"pad":5,"width":142.79999999999998,"height":114,"hand":[-9.996,-59.28],"tip":[-37.128,-39.9],"core":[-4.283999999999999,-54.72],"crest":[9.995999999999992,-102.60000000000001]},
  {"src":"rad1","name":"Inhale","rect":[402,0,381,315],"pad":5,"width":142.79999999999998,"height":117.6,"hand":[-12.852000000000002,-82.32],"tip":[-45.696,-78.79199999999999],"core":[-4.283999999999999,-56.44799999999999],"crest":[9.995999999999992,-107.016]},
  {"src":"rad1","name":"Blink","rect":[783,0,406,307],"pad":5,"width":144,"height":110.39999999999999,"hand":[-15.839999999999998,-54.096],"tip":[-40.32000000000001,-33.120000000000005],"core":[-4.32,-52.992],"crest":[12.959999999999996,-99.36]},
  {"src":"rad1","name":"Crouch","rect":[0,315,406,302],"pad":5,"width":146.4,"height":99.6,"hand":[-11.712000000000003,-44.81999999999999],"tip":[-38.064,-26.892],"core":[-4.392,-47.80799999999999],"crest":[13.175999999999997,-89.64]},
  {"src":"rad1","name":"Paw","rect":[406,315,372,334],"pad":5,"width":147.6,"height":109.2,"hand":[-13.284000000000002,-62.24400000000001],"tip":[-38.376,-45.864000000000004],"core":[-4.428,-52.416],"crest":[13.283999999999995,-100.46400000000001]},
  {"src":"rad1","name":"Jab","rect":[778,315,430,336],"pad":5,"width":163.2,"height":112.8,"hand":[-3.2640000000000025,-72.192],"tip":[-35.903999999999996,-66.552],"core":[-4.896,-54.144],"crest":[24.48,-102.648]},
  {"src":"rad1","name":"Horn strike","rect":[0,651,412,310],"pad":5,"width":163.2,"height":97.2,"hand":[-35.903999999999996,-37.908],"tip":[-52.224,-17.496000000000006],"core":[-4.896,-46.656],"crest":[9.792000000000009,-89.424]},
  {"src":"rad1","name":"Sweep","rect":[412,651,402,323],"pad":5,"width":145.2,"height":106.8,"hand":[-15.971999999999996,-59.80800000000001],"tip":[-30.492,-34.175999999999995],"core":[-4.356,-51.263999999999996],"crest":[10.163999999999993,-96.12]},
  {"src":"rad1","name":"Toss","rect":[814,651,405,343],"pad":5,"width":140.4,"height":124.8,"hand":[-2.8080000000000025,-91.104],"tip":[-30.887999999999998,-98.592],"core":[-4.212,-59.903999999999996],"crest":[23.868000000000006,-108.576]},
  {"src":"rad2","name":"Coil","rect":[0,0,403,252],"pad":5,"width":151.2,"height":88.8,"hand":[-13.608000000000002,-36.408],"tip":[-42.336,-21.311999999999998],"core":[-4.536,-42.623999999999995],"crest":[9.072000000000008,-75.47999999999999]},
  {"src":"rad2","name":"Spring","rect":[403,0,344,313],"pad":5,"width":134.4,"height":129.6,"hand":[-14.783999999999999,-99.792],"tip":[-41.664,-90.71999999999998],"core":[-4.032,-62.208],"crest":[16.128,-117.93599999999999]},
  {"src":"rad2","name":"Gallop","rect":[747,0,418,239],"pad":5,"width":169.2,"height":98.39999999999999,"hand":[-33.839999999999996,-52.152],"tip":[-54.144,-39.36],"core":[-5.076,-47.23199999999999],"crest":[13.535999999999992,-86.592]},
  {"src":"rad2","name":"Drop","rect":[0,313,366,359],"pad":5,"width":145.2,"height":124.8,"hand":[-11.616000000000001,-61.152],"tip":[-30.492,-43.68],"core":[-4.356,-59.903999999999996],"crest":[2.904000000000002,-111.072]},
  {"src":"rad2","name":"Land","rect":[366,313,404,278],"pad":5,"width":156,"height":94.8,"hand":[-10.920000000000002,-40.764],"tip":[-37.44,-20.855999999999998],"core":[-4.68,-45.504],"crest":[9.360000000000008,-81.52799999999999]},
  {"src":"rad2","name":"Apex","rect":[770,313,361,285],"pad":5,"width":144,"height":110.39999999999999,"hand":[-15.839999999999998,-72.86399999999999],"tip":[-44.64,-67.344],"core":[-4.32,-52.992],"crest":[10.079999999999993,-99.36]},
  {"src":"rad2","name":"Rear","rect":[0,672,369,403],"pad":5,"width":129.6,"height":134.4,"hand":[7.776000000000007,-107.52000000000001],"tip":[-20.735999999999997,-110.20800000000001],"core":[-3.888,-64.512],"crest":[24.62399999999999,-123.64800000000001]},
  {"src":"rad2","name":"Smash","rect":[369,672,402,372],"pad":5,"width":154.79999999999998,"height":94.8,"hand":[-4.644000000000004,-39.816],"tip":[-32.508,-24.648],"core":[-4.643999999999999,-45.504],"crest":[-18.575999999999997,-72.996]},
  {"src":"rad2","name":"Run","rect":[771,672,417,313],"pad":5,"width":157.2,"height":108,"hand":[-20.436,-58.32000000000001],"tip":[-48.732,-42.120000000000005],"core":[-4.715999999999999,-51.839999999999996],"crest":[4.716000000000004,-97.2]},
  {"src":"rad3","name":"Focus","rect":[0,0,399,329],"pad":5,"width":144,"height":112.8,"hand":[-11.520000000000003,-66.552],"tip":[-37.44,-50.75999999999999],"core":[-4.32,-54.144],"crest":[12.959999999999996,-98.136]},
  {"src":"rad3","name":"Stoke","rect":[399,0,393,292],"pad":5,"width":148.79999999999998,"height":99.6,"hand":[-13.392000000000001,-42.828],"tip":[-38.687999999999995,-23.903999999999996],"core":[-4.4639999999999995,-47.80799999999999],"crest":[7.440000000000006,-81.672]},
  {"src":"rad3","name":"Erupt","rect":[792,0,401,317],"pad":5,"width":150,"height":102,"hand":[-16.499999999999996,-44.879999999999995],"tip":[-43.50000000000001,-33.66],"core":[-4.5,-48.96],"crest":[14.999999999999996,-77.52]},
  {"src":"rad3","name":"Guard","rect":[0,329,384,322],"pad":5,"width":144,"height":105.6,"hand":[-8.64,-60.192],"tip":[-34.56,-46.46399999999999],"core":[-4.32,-50.687999999999995],"crest":[12.959999999999996,-92.928]},
  {"src":"rad3","name":"Absorb","rect":[384,329,389,304],"pad":5,"width":148.79999999999998,"height":92.39999999999999,"hand":[-16.367999999999995,-36.96],"tip":[-37.199999999999996,-19.403999999999996],"core":[-4.4639999999999995,-44.352],"crest":[13.391999999999994,-80.38799999999999]},
  {"src":"rad3","name":"Armour","rect":[773,329,401,309],"pad":5,"width":145.2,"height":103.2,"hand":[-14.519999999999996,-54.696000000000005],"tip":[-40.656,-40.248000000000005],"core":[-4.356,-49.536],"crest":[13.067999999999994,-88.752]},
  {"src":"rad3","name":"Fortify","rect":[0,651,391,326],"pad":5,"width":147.6,"height":99.6,"hand":[-8.856,-46.812],"tip":[-36.9,-31.871999999999993],"core":[-4.428,-47.80799999999999],"crest":[11.807999999999995,-86.652]},
  {"src":"rad3","name":"Recoil","rect":[391,651,376,365],"pad":5,"width":139.2,"height":128.4,"hand":[-1.392000000000001,-97.584],"tip":[-29.232,-101.436],"core":[-4.175999999999999,-61.632],"crest":[22.272000000000002,-111.708]},
  {"src":"rad3","name":"Stagger","rect":[767,651,388,325],"pad":5,"width":148.79999999999998,"height":93.6,"hand":[-19.343999999999998,-43.056],"tip":[-34.224,-25.272],"core":[-4.4639999999999995,-44.928],"crest":[10.415999999999991,-80.496]},
  {"src":"rad4","name":"Recover","rect":[0,0,399,284],"pad":5,"width":146.4,"height":106.8,"hand":[-13.176000000000004,-49.12799999999999],"tip":[-38.064,-27.768],"core":[-4.392,-51.263999999999996],"crest":[10.247999999999994,-92.916]},
  {"src":"rad4","name":"Rise","rect":[399,0,376,322],"pad":5,"width":141.6,"height":120,"hand":[-11.328000000000001,-84],"tip":[-42.48,-76.8],"core":[-4.247999999999999,-57.599999999999994],"crest":[14.159999999999997,-106.8]},
  {"src":"rad4","name":"Roar","rect":[775,0,374,338],"pad":5,"width":140.4,"height":129.6,"hand":[-9.828000000000001,-92.01599999999999],"tip":[-39.312000000000005,-90.71999999999998],"core":[-4.212,-62.208],"crest":[14.039999999999997,-115.344]},
  {"src":"rad4","name":"Bellow","rect":[0,338,410,314],"pad":5,"width":153.6,"height":111.6,"hand":[-13.824000000000003,-53.568],"tip":[-47.616,-34.596000000000004],"core":[-4.608,-53.568],"crest":[13.823999999999995,-97.092]},
  {"src":"rad4","name":"Salute","rect":[410,338,393,354],"pad":5,"width":138,"height":129.6,"hand":[0,-98.496],"tip":[-28.980000000000004,-97.19999999999999],"core":[-4.14,-62.208],"crest":[20.700000000000003,-116.64]},
  {"src":"rad4","name":"Triumph","rect":[803,338,365,390],"pad":5,"width":130.79999999999998,"height":145.2,"hand":[11.771999999999995,-120.51599999999999],"tip":[-17.003999999999998,-126.32399999999998],"core":[-3.9239999999999995,-69.696],"crest":[32.699999999999996,-130.68]},
  {"src":"rad4","name":"Buckle","rect":[0,728,388,307],"pad":5,"width":147.6,"height":94.8,"hand":[-11.808000000000002,-45.504],"tip":[-38.376,-27.492],"core":[-4.428,-45.504],"crest":[14.759999999999996,-84.372]},
  {"src":"rad4","name":"Weaken","rect":[388,728,393,269],"pad":5,"width":152.4,"height":86.39999999999999,"hand":[-18.288,-50.112],"tip":[-53.339999999999996,-44.928],"core":[-4.572,-41.471999999999994],"crest":[12.191999999999995,-75.16799999999999]},
  {"src":"rad4","name":"Fires out","rect":[781,728,413,220],"pad":5,"width":159.6,"height":75.6,"hand":[-19.151999999999997,-24.947999999999997],"tip":[-52.66799999999999,-9.072],"core":[-4.787999999999999,-36.288],"crest":[7.980000000000007,-68.03999999999999]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Volcanic Slam","ms":1880,"pre":320,"impact":800,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Eruption","ms":1760,"pre":320,"impact":1000,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Caldera Bulwark","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Volcanic Guard","ms":2120,"pre":320,"impact":720,"aliases":[],"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":1000,"aliases":[]},
  {"i":14,"name":"Caldera Collapse","ms":2040,"pre":320,"impact":1080,"aliases":["Titan Crash"]},
  {"i":15,"name":"Magma Fault","ms":4280,"pre":320,"impact":2440,"aliases":[]},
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
const beats={1:[800],2:[1000,940,1070],3:[560],4:[880],5:[840],6:[640],7:[920],8:[760],9:[680],10:[960],11:[640,900],12:[720],13:[1000],14:[1080],15:[2440]};
take(0,[0,407,1,783,0,1120,2,1399,0,1719,1,2097,0,2456,2,2694,0,3055,1,3424,0,3736,2,4049,0,4247,1,4499,0]);
take(1,[0,165,3,324,4,444,17,568,11,669,17,735,6,961,7,1074,3,1220,17,1379,2,1555,0],[220,0,0],[398,6,0],[480,0,0,.14],[668,0,0,.62],[790,0,0,1],[903,0,0,1.02],[1088,0,0,.79],[1422,0,0]);
take(2,[0,153,18,282,19,444,20,743,19,907,3,1094,28,1242,18,1381,2,1547,0],[266,0,0],[502,2,0],[716,4,0],[859,0,0]);
take(3,[0,235,2,348,4,482,5,636,3,789,2,973,0],[239,0,0],[347,3,0],[538,0,0,.89],[611,0,0,.92],[790,0,0,.38],[1006,0,0]);
take(4,[0,205,2,328,9,497,10,612,11,723,12,853,13,1078,9,1218,17,1367,3,1515,0],[281,0,0],[495,4,0],[669,0,0,.51],[872,0,0,1],[1107,0,0,.94],[1263,0,0,.53],[1486,0,0]);
take(5,[0,243,2,399,17,547,9,683,7,771,8,991,7,1138,3,1327,2,1484,0],[223,0,0],[336,4,0],[569,0,0,.61],[771,0,0,.87],[849,0,0,1],[977,0,0,.94],[1157,0,0,.78],[1430,0,0]);
take(6,[0,216,1,316,3,409,17,549,18,754,2,882,27,1016,1,1260,0],[245,0,0],[385,4,0],[620,0,0,.93],[715,0,0,.9],[884,0,0,.53],[1084,0,0]);
take(7,[0,223,1,402,28,599,30,936,28,1113,18,1347,0],[315,0,0],[563,3,0],[689,-5,0],[1107,0,0]);
take(8,[0,196,3,334,4,458,17,588,6,707,7,877,8,1010,28,1338,3,1528,2,1683,0],[214,0,0],[411,6,0],[753,0,0,.92],[888,0,0,.87],[1256,0,0]);
take(9,[0,215,2,336,9,464,17,560,11,653,17,773,11,882,13,1032,3,1176,17,1323,0],[279,0,0],[427,5,0],[564,0,0,.36],[672,0,0,1],[785,0,0,1.05],[1018,0,0,.92],[1328,0,0]);
take(10,[0,192,3,302,21,444,17,590,11,723,6,898,23,1158,24,1443,21,1612,3,1699,0],[288,0,0],[447,4,0],[606,0,0,.39],[726,0,0,.74],[953,0,0,1],[1135,0,0,.93],[1483,0,0,.05],[1570,0,0]);
take(11,[0,211,2,310,18,465,7,566,18,709,7,823,18,1028,28,1292,1,1407,0],[367,0,0],[477,3,0],[607,-3,0],[714,4,0],[863,-4,0],[991,3,0],[1151,0,0]);
take(12,[0,158,4,313,15,557,12,669,16,897,3,1020,21,1195,22,1336,21,1611,3,1796,0],[318,0,0],[527,1,0,.12],[715,0,0,.46],[848,0,0,.41],[1089,0,0]);
take(13,[0,227,27,347,18,517,19,666,28,731,30,999,29,1131,3,1338,18,1452,0],[300,0,0],[682,-5,0],[828,5,0],[1189,0,0]);
take(14,[0,233,3,347,9,481,10,637,14,891,12,1062,16,1288,13,1454,3,1639,0],[300,0,0],[441,3,0],[648,0,0,.34],[869,0,0,.68],[1063,0,0,1],[1267,0,0,.93],[1461,0,0,.51],[1694,0,0]);
take(15,[0,169,18,354,19,581,28,728,31,933,32,1164,15,1296,12,1406,16,1649,13,1795,3,1993,19,2196,20,2390,29,2760,30,3060,28,3333,18,3520,3,3783,0],[286,0,0],[762,5,0],[1303,2,0],[1427,-11,0],[1794,-5,0],[2219,0,0],[2465,3,0],[3195,0,0]);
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
 if(i===1)lift=airborne(541,671,5);if(i===9)lift=airborne(546,659,4)+airborne(741,882,5);if(i===10)lift=airborne(568,737,5);
 if(i===14)lift=airborne(480,1066,42);
 if(i===17)lift=airborne(621,843,4);
 if(i===20)lift=airborne(266,540,4);
 // Match distance from leading hoof or horn to the defending monster.
 const edge=({1:92,3:96,4:95,5:87,6:95,8:86,9:98,10:91,11:94,12:93,14:100}[i]||101);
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
  ct.fillStyle=q.rad?'#ff4459bb':'#ff8030bc';ct.fillRect(0,0,w,h);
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
    const a=rad?C((r-gr*.67-b*.33-80)/73)*C((r-119)/79):C((r-b-88)/64)*C((gr-74)/73)*C((r-155)/94);
    d[l+3]*=a;d[l]=255;d[l+1]=rad?54:182;d[l+2]=rad?31:25;
   }
   q.putImageData(map,0,0);mineralMask.set(p,cv)
 }
 const [,,w,h]=p.rect,B=p.pad,dw=p.width/(w-B*2),dh=p.height/(h-B*2);
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=amount;
 g.drawImage(cv,x-p.width*.5-B*dw,y-p.height-B*dh,w*dw,h*dh);g.restore()
}

const palettes=[['#ffffff','#fff5c4','#ffd058','#ff7825','#c42a24','#381724'],['#ffffff','#ffebd4','#ff8a72','#ff263c','#ae123f','#210d27']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#ffa5a1':'#ffaa5c',alloy=rad?'#fddbdd':'#ffbf69',gold='#ffdf7e';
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
const demise=i===20?1-R(t,686,1812):1;
const forge=i===15?pulse(t,171,739,2806,3182):i===19?pulse(t,429,881,1912,2432):i===2||i===13||i===7||i===11?pulse(t,201,424,829,1085):i===21||i===10||i===12?pulse(t,430,690,1300,1550):0;
const heat=(.53+.3*sin(t*.0053-1.7)+forge*.55)*demise;
const rock=rad?'#180d23':'#251926',plane=rad?'#4b294e':'#763a39',rim=rad?'#ff9c9d':'#ffac52',smoke=rad?'#8e2542':'#833f36';
if(under&&demise>0){
 glow(x,y-p.height*.72,p.width*.6,edge,heat*.3);
}
if(!under&&k!==35&&demise>.005){
 const z0=(rad?1.17:1),pulse0=sin(t*.0156),ventW=14*z,ventH=4*z;
 const blast=i===19?pulse(t,861,1000,1186,1480)+pulse(t,1785,1894,2024,2308):i===15?pulse(t,544,884,1204,1467)+pulse(t,2089,2288,2512,2890):i===2?pulse(t,389,477,680,870):0;
 const ce=151/plumeScale(s)-151+hy-3,slope=.1*sin(t*.017),steady=forge*.21+.05;
 const force=Math.max(.01,Math.min(ce*.85,(6+4*forge+24*blast)*z))*demise;
 glow(hx,hy,28*z,fire,.65*heat);
 local(hx,hy,.61*demise*(.74+forge*.4),()=>{
    ellipse(0,0,ventW*.78,ventH*.53,fire);
    for(let j=0;j<3;j++)ellipse(5.7*sin(j*1.8+t*.012),1.1*cos(j*.8+t*.01),2.5+.71*sin(t*.024+j),.96,hot);
 },z0,slope);
 for(let j=0;j<10;j++){
   let v=mod(t*(.00176+.00069*prng(2*j))+prng(j),1),dir=2*prng(28+j)-1;
   let py=hy-4*v*(1-v)*force*(.67+.3*prng(61+j)),px=hx+dir*(4+v*(8+14*blast))*z;
   let pow=.65+.6*blast+prng(j)*.74;
   ball(px,py,pow*z*sin(PI*v),j%2?light:hot);
   if(blast>.01)spark(px,py,-1.57+.64*dir,(3+4*blast)*v,.85,fire,blast*sin(v*PI));
 }
 if(blast>0||forge>.2){
  for(let j=-1;j<=1;j++)burn(hx+j*z*5,hy,force/40*(1-.27*abs(j)),j*.33,Math.min(1,1.9*blast+forge*.48),fire,j);
 }
 lightVeins(g,s,Math.min(.81,heat*.62));
 glow(fx,fy,25*z,fire,.31*heat);
 if(i===1||i===5||i===8||i===11){
   const a=pulse(t,287,465,beats[i][0],beats[i][0]+165);
   gleam(fx-8*z,fy-9*z,a,.64*z);
 }
}
function rockSpire(u,v,h,theta,a,idx){
 if(h<1||a<.001)return;
 local(u,v,a,()=>{
  const w=Math.min(1.16,.48+.01*h);
  g.scale(w,h/74);
  path('M-14 1L-16 -22L-13 -24L-12 -51L-1 -75L12 -59L11 -49L14 -43L11 -27L17 -11L13 3Z',rock,rim,1.05);
  path('M-13 -22L-8 -42L-12 -51L-1 -75L3 -56L-6 -39L-5 -10L-13 -3Z',plane);
  path('M-1 -75L12 -59L2 -48L-12 -51Z',smoke);
  path('M-1 -75L2 -56L12 -59L2 -48L-12 -51L-2 -55Z',rim);
  path('M-5 3L-11 -13L-2 -24L-4 -39L11 -49L2 -35L6 -21L-6 -10L3 3Z',fire,light,.63);
  path('M-4 -19L-1 -24L-2 -38L8 -46L-1 -34L2 -23Z',hot);
  if(a>.7)star(-1,-72,4,1,hot,t*.0063+idx)
 },1,theta)
}
function stoneShield(at,end,guard){
 const b=pulse(t,at,at+240,end,end+253);
 if(b<.002)return;
 if(under){glow(x-12,121,81,fire,.64*b);splitFloor(x-13,150,at+75,1.02);scour(x-21,149,at+13,.92)}
 for(let j=-2;j<=2;j++){
   if((j>0)!==under)continue;
   let dist=abs(j),q=pulse(t,at+dist*54,at+201+dist*54,end-dist*26,end+239-dist*23);
   let u=x+z*(-55+dist*13),v=150+j*3;
   rockSpire(u,v,(guard?79:55)*q*(1-dist*.18)*z,-.234+dist*.06,q,j)
 }
}
if(!i)return;
if(i===21){
 const a=pulse(t,544,816,1277,1463);
 if(under){
    splitFloor(x-15,150,515,1.02);scour(x-24,150,508,.85);scour(x+38,150,621,.74);
    glow(x,99,86,fire,a*.59);
    for(let side of [-1,1])for(let j=0;j<2;j++)rockSpire(x+side*(43+12*j)*z,147,(74-26*j)*a*z,side*(.18+.09*j),a,j);
 }else{
    for(let j=0;j<3;j++){
      let aa=pulse(t,646+j*73,747+j*73,800+j*73,1090+j*73);
      gleam(x+z*(j*27-7),y-z*(20+j%2*27),aa,1.03*z);
    }
    signal(x+61*z,95,811,452);
    local(x-2,y-4,a,()=>{
      for(let j=0;j<2;j++)ring(0,0,69+j*5,12+j*2,j?fire:hot,1,0,PI);
      for(let j=0;j<7;j++){
        let f=mod((t-733)*.0021+prng(j),1);
        spark(68*cos(j*.43+.2),10*sin(j*.43+.2)-23*f,-1.57,8,.92,light,sin(PI*f))
      }
    },z);
 }
 return
}
if(i===16||i===22||i===12){
 const special=i===12,guarded=i===22;
 const deflect=guarded?pulse(t,816,865,891,1055):0;
 const a=special?pulse(t,866,1127,1520,1840):guarded?1-R(t,1203,1478):pulse(t,297,572,1348,1661);
 const u=255-76*z;
 wall(u,96,a,special,deflect);
 if(special){
    if(under){
      for(let n=0;n<4;n++)rockSpire(u+6*z+n*6,150,(71+n*9)*a,-.21+.13*n,a,n);
      for(let j=-1;j<2;j++)burn(u+j*8,144,a*(.61+.14*j),j*.17,a);
      splitFloor(X-49,150,717,1.18)
    }
    scour(x-35,149,719,1.17);
    for(let j=0;j<4;j++)eruption(152-18*j,151,665+19*j,.31+.091*j)
    hit(99,123,720,1.08);
    return
 }
 if(guarded){
    if(!under&&t<858){const q=R(t,427,840);spark(u-120*(1-q)-20,95-13*(1-q),.11,41,3.1,light,q);spark(u-120*(1-q)-20,95-13*(1-q),.11,34,1.21,white,q)}
    hit(u-18,93,840,1.37);
    if(!under){fragments(u-21,94,851,.85,12);ripple(u-16,95,841,1.22,.51,light,351)}
 }
 return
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

// Magma Fault. The pressure front reaches the far bank before the main eruption.
if(i===15){
 const first=1420,impact=2440;
 const swell=pulse(t,227,919,1395,1682),surge=pulse(t,1435,2110,2630,3260);
 const img=images[rad?'moon':'sun'];
 const hotrock=rad?'#ff5261':'#ffae38';
 if(under){
   glow(x,94,127,edge,.65*swell);
   glow(138,149,157,fire,.59*surge);
   if(swell>0){
     for(let j=0;j<3;j++){
       let q=mod((t-510)*.0017+j/3,1);
       ring(x,149,80-68*q,15-11*q,col(light,swell*sin(q*PI)),1.6);
     }
   }
   for(let n=0;n<34;n++){
     let f=mod(t*.00072+prng(n+161),1),dx=prng(n+93)*426-33;
     spark(dx+f*37,170-f*240,-1.31,3+6*prng(n+41),.85,n%3?hotrock:hot,sin(f*PI)*(.44*swell+surge));
   }
   splitFloor(x-41,149,first,1.44);scour(x-39,149,first,1.4);
   // Branches of a widening seam driven by a single advancing crack.
   const points=[[237,150],[208,147],[189,156],[171,151],[157,159],[139,147],[110,156],[88,149],[65,155],[38,145],[17,149],[-5,142],[-28,148]];
   const u=C((t-1416)/829)*7+C((t-2245)/384)*5,closing=1-R(t,2790,3382);
   for(let j=0;j<12&&j<u;j++){
     const [x1,y1]=points[j],[x2,y2]=points[j+1],q=C(u-j),q0=C(u-j-1),b=(.48+.52*surge)*(1+.22*sin(t*.019+j))*closing;
     const U=mix(x1,x2,q),V=mix(y1,y2,q);
     for(const [w,c] of [[14,rock],[9,edge],[5,fire],[2.4,hot]])join(x1,y1,U,V,c,w*b,closing);
     if(!(j%2)){
       const d=j%4?1:-1;
       for(const [w,c]of [[4,fire],[1.2,light]]){join(x1,y1,x1-10*q,y1+13*q*d,c,w*b,closing);join(x1-10*q,y1+13*q*d,x1-10*q-22*q0,y1+d*(13*q+6*q0),c,w*b*.71,closing)}
     }
     glow(U,V,16,fire,.81*closing);
   }
   for(let j=0;j<7;j++){
      const when=1518+j*107,q=pulse(t,when,when+166,when+312,when+762),x0=208-j*17;
      rockSpire(x0,149,(32+4*j)*q,-.44+.13*sin(j),q,j);
      burn(x0-12,145,q*(.8+j*.111),-.39,q,fire,j);
      scour(x0,149,when,.51)
   }
   const a=pulse(t,2178,2409,2852,3357),mount=R(t,2204,2479),fall=R(t,2888,3344);
   glow(97,94,103,fire,a*.92);
   if(a>.001){
     // Reveal the painted spray upward out of the fault; no morphing of the illustration.
     const H=rad?187:181,W=rad?212:200,left=83-W/2;
     g.save();g.globalAlpha*=a;
     g.beginPath();g.rect(-48,-107,287,259);g.clip();
     for(let d of [-1,1]){
       const cut=R(t,2280+d*61,2581+d*61)*(1-R(t,2764+d*80,3135+d*80));
       g.drawImage(img,92+d*70-46,153-cut*H*.79,92,H*.79);
     }
     g.drawImage(img,left,152-H*(mount-.94*fall),W,H);
     g.restore();
     for(let j=0;j<7;j++)burn(97+(j-3)*19,147,a*(.64+sin(t*.024+j)*.21),.16*(j-3),a,fire,j)
   }
   for(let side of [1,-1]){
      for(let j=0;j<2;j++) {
        const e=pulse(t,2201+82*j,2441+111*j,2753+74*j,3172+31*j);
        rockSpire(96+side*(43+16*j),149,(54-j*19)*e,.22*side,e,j)
      }
   }
   splitFloor(92,148,impact,1.83);scour(103,147,impact,1.31);
 }else{
    // Angular chunks are accelerated by the eruption and fall on separate arcs.
    for(let j=0;j<30;j++){
      const start=2210+prng(j)*231,d=C((t-start)/(633+prng(j+331)*404));
      const a=pulse(d,0,.085,.77,1);
      if(a>.001){
        let side=j%2?1:-1,xx=95+side*(17+prng(j+31)*19+d*(29+prng(j+17)*69)),vv=147-4*d*(1-d)*(49+prng(j+59)*109);
        local(xx,vv,a,()=>{
          path('M-3 -8L4 -5L6 2L-4 8L-6 -1Z',rock,light,1.1);
          path('M-3 -8L0 0L-4 8L-6 -1Z',smoke);
          path('M-5 -5L0 -2L-1 5L4 -4L2 0Z',fire);
        },.42+.74*prng(j+96),8*d+j);
      }
    }
    for(let sign of [-1,1]){
       const h=pulse(t,2295+sign*64,2492,2679,3006);
       burn(94+sign*31,150,1.73*h,.43*sign,h,fire,sign*10);
       burn(90+sign*48,150,1.05*h,.57*sign,h,fire,sign*8);
    }
    const flash=pulse(t,2373,2444,2474,2650);
    glow(97,92,102,light,.56*flash);
    for(let j=0;j<5;j++)star(93+prng(j+46)*24,85+prng(j+24)*37,21+prng(j)*19,flash*.86,j%2?white:hot,prng(j)*3);
    ripple(95,104,2434,1.79,1,light,469);
    ripple(94,99,2511,1.4,1,hot,456);
    splitGuard(96,101,2661,.97);
    for(let j=0;j<2;j++){
      let a=C((t-2790-j*87)/472);
      local(95,70+59*a,sin(a*PI),()=>path('M-12 -6L0 0L12 -6L12 1L0 8L-12 1Z',fire,hot,1),1.01)
    }
 }
 hit(98,98,2440,1.78);hit(103,119,2520,1.06);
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
 plume(0,465,940,.88,61,112);
 plume(0,558,1000,1.09,45,88);
 plume(0,645,1070,.81,24,123);
 if(under)blastRing(x,149,518,.81);
 else if(t>=1000)gust(104,101,(t-1000)/400,1.12,18);
 eruption(102,147,1042,.84);
 return
}
if(i===11){
 for(let n=0;n<2;n++){
   const start=n?713:467,end=n?900:640,h=poseAtTime(i,start,rad);
   const a=pulse(t,start-128,start-25,start+29,start+100),side=n?-1:1;
   const q=R(t,start,end),v=R(t,start-46,start+44)*(1-R(t,end,end+82));
   if(under){glow(fx,fy,43,fire,.61*a);continue}
   gleam(fx,fy,a,1.4);
   let lastX=h.fx,lastY=h.fy;
   for(let j=0;j<=9;j++){
     let p=C(q-.31+.31*j/9),u=mix(h.fx,98,p),b=mix(h.fy,n?112:85,p)-side*15*sin(PI*p);
     if(j>0){join(lastX,lastY,u,b,fire,(2+j*.62),v);join(lastX,lastY,u,b,hot,(.4+j*.27),v)}
     lastX=u;lastY=b
   }
   local(lastX,lastY,v,()=>{
    path('M-14 0L3 -7L11 0L3 7Z',rock,hot,1.1);
    path('M-12 0L1 -4L8 0L2 1Z',light);
   },.99,.3*side);
   hit(97,n?112:85,end,.91);
 }
 return
}
if(i===7){
 const st=poseAtTime(7,610,rad),m=st.rx;
 const a=pulse(t,261,477,591,733);
 if(under)glow(x,y-37,66,fire,a*.65);
 if(!under)for(let j=0;j<3;j++){
    let u=C((t-600-101*j)/(320-j*12)),v=C((t-920-89*j)/177);
    let X1=mix(m,100,u)-17*v,Y1=mix(st.ry,99,u);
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
 const o=poseAtTime(13,747,rad),U=o.rx-9,V=o.ry;
 if(t<725)charge(U,V,buildup,1.01);
 for(let j=0;j<3;j++){
    const [u,v]=vents[j],progress=R(t,370+j*30,637+j*30);
    if(!under){
      const aa=pulse(t,399+j*33,559+j*29,822,952);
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
if(i===4||i===14){
 const huge=i===14,at=beats[i][0],mag=huge?1.38:.92;
 const kx=113;
 wind(huge?710:514,at,mag*.55,132);
 if(!under){
   let a=pulse(t,at-207,at-106,at,at+92);
   let m=huge?7:4;
   for(let j=-m;j<=m;j++)spark(x-14+j*9,y-52-prng(j+31)*38,1.69,16+11*prng(j+14),1.48,j%2?light:hot,a);
   fragments(kx,119,at+37,mag,10);
   if(!huge)slash(117,112,at-41,-1.12,mag,true);
 }
 hit(kx-12,127,at,1.09*mag);scour(kx,149,at,mag*1.02);splitFloor(kx,149,at,mag*1.17);
 eruption(98,147,at+11,huge?1.28:.57);
 if(huge){
  blastRing(106,147,1136,1.65);
  if(!under)ripple(109,134,1089,1.47,1,light,486);
  else for(let j=0;j<5;j++){
    let t0=1070+39*j,q=pulse(t,t0,t0+118,t0+244,t0+495);
    rockSpire(163-29*j,149,(47+j*6)*q,-.13*j,q,j);
  }
  hit(100,106,1168,1.39)
 }
 return
}
if(i===10){
 wind(564,968,1.19,180);
 scour(134,149,980,1.04);splitFloor(129,150,984,1.17);
 hit(109,100,960,1.12);splitGuard(103,101,943,1.06);
 stoneShield(989,1364,false);
 if(!under){signal(x+46,103,1190,330);gleam(x-5,120,pulse(t,1120,1250,1317,1438),1.48*z)}
 return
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
if(i===1){
 for(let when of [435,565,680])scour(poseAtTime(i,when,rad).x+18,149,when,.44);
 wind(431,809,1.19,166);
 const a=pulse(t,641,759,816,925);
 if(!under){
   const u=x-p.width*.5+7*z,v=fy+3;
   for(let n=0;n<2;n++){
    let r=18+7*n;
    local(u+12,v,a,()=>{
     path('M23 -30Q-15 -13 -17 1Q-11 19 23 30Q-24 18 -28 0Q-20 -22 23 -30Z',n?light:fire,hot,.7);
    },.85+n*.34,-.21);
   }
   fragments(112,103,820,.95,9);ripple(109,108,800,1.18,.66,light,387)
 }
 splitFloor(140,149,804,1.03);scour(110,149,792,1.06);hit(109,107,800,1.25);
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

// Cap the vent flames using their original action-specific headroom.
function plumeScale(s){
 const {i,t}=s,solo=i===0||i>15;
 let z=solo?1.18:1;
 if(i===19)z=1.14-.266*pulse(t,390,861,2366,2680);
 if(i===4)z=1-.144*pulse(t,252,496,780,1077);
 if(i===2||i===11||i===13)z=1-.149*pulse(t,232,454,1020,1314);if(i===12)z=1-.094*pulse(t,200,315,545,682);if(i===10)z=1-.102*pulse(t,388,597,945,1175);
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
