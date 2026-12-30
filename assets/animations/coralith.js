// Coralith • Standard and Radiant battle animation
window.ScanbornRemakes.register('Coralith', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Stance","rect":[0,0,339,376],"pad":5,"width":101,"height":101,"hand":[-43.43,-38.38],"tip":[41.410000000000004,-44.44],"core":[-3.03,-48.48],"crest":[-26.26,-52.52]},
  {"src":"std1","name":"Inhale","rect":[339,0,352,381],"pad":5,"width":100,"height":104,"hand":[-44,-46.8],"tip":[42.00000000000001,-47.839999999999996],"core":[-3,-49.92],"crest":[-20,-63.44]},
  {"src":"std1","name":"Exhale","rect":[691,0,336,364],"pad":5,"width":104,"height":97,"hand":[-43.68,-32.98],"tip":[40.56,-33.949999999999996],"core":[-3.12,-46.559999999999995],"crest":[-23.919999999999998,-45.589999999999996]},
  {"src":"std1","name":"Crouch","rect":[0,381,333,366],"pad":5,"width":100,"height":92,"hand":[-41,-26.680000000000003],"tip":[-3.0000000000000027,-28.520000000000003],"core":[-3,-44.16],"crest":[-31,-40.48]},
  {"src":"std1","name":"Twist","rect":[333,381,350,378],"pad":5,"width":105,"height":99,"hand":[-45.15,-29.700000000000003],"tip":[43.050000000000004,-55.440000000000005],"core":[-3.15,-47.519999999999996],"crest":[-34.65,-51.480000000000004]},
  {"src":"std1","name":"Sprint","rect":[683,381,346,390],"pad":5,"width":108,"height":99,"hand":[-47.52,-43.559999999999995],"tip":[45.36000000000001,-48.51],"core":[-3.2399999999999998,-47.519999999999996],"crest":[-29.160000000000004,-54.45]},
  {"src":"std1","name":"Hook","rect":[0,771,384,379],"pad":5,"width":114,"height":98,"hand":[-50.160000000000004,-54.88],"tip":[43.32,-47.04],"core":[-3.42,-47.04],"crest":[-13.68,-54.88]},
  {"src":"std1","name":"Jab","rect":[384,771,392,389],"pad":5,"width":116,"height":97,"hand":[-52.2,-47.53],"tip":[29,-43.65],"core":[-3.48,-46.559999999999995],"crest":[-15.08,-52.38]},
  {"src":"std1","name":"Low sweep","rect":[776,771,379,376],"pad":5,"width":111,"height":92,"hand":[-48.84,-14.720000000000002],"tip":[41.07,-52.440000000000005],"core":[-3.33,-44.16],"crest":[-23.310000000000002,-36.800000000000004]},
  {"src":"std2","name":"Coil","rect":[0,0,332,302],"pad":5,"width":101,"height":86,"hand":[44.44,-36.980000000000004],"tip":[33.33,-33.54],"core":[-3.03,-41.28],"crest":[-41.410000000000004,-29.24]},
  {"src":"std2","name":"Ascend","rect":[332,0,327,375],"pad":5,"width":102,"height":104,"hand":[-44.88,-59.28000000000001],"tip":[34.68,-52],"core":[-3.06,-49.92],"crest":[-19.38,-60.32000000000001]},
  {"src":"std2","name":"Dash","rect":[659,0,402,303],"pad":5,"width":119,"height":85,"hand":[-52.36,-41.65],"tip":[33.32,-39.099999999999994],"core":[-3.57,-40.8],"crest":[-24.990000000000002,-43.35]},
  {"src":"std2","name":"Dive","rect":[0,375,329,337],"pad":5,"width":109,"height":102,"hand":[-45.78,-19.379999999999995],"tip":[-14.17,-15.300000000000002],"core":[-3.27,-48.96],"crest":[-27.25,-37.74]},
  {"src":"std2","name":"Skid","rect":[329,375,383,327],"pad":5,"width":108,"height":84,"hand":[-45.36,-8.399999999999999],"tip":[29.160000000000004,-45.36],"core":[-3.2399999999999998,-40.32],"crest":[-35.63999999999999,-39.48]},
  {"src":"std2","name":"Apex","rect":[712,375,318,364],"pad":5,"width":106,"height":109,"hand":[-45.58,-86.11],"tip":[40.28,-82.84],"core":[-3.1799999999999997,-52.32],"crest":[-18.02,-62.13000000000001]},
  {"src":"std2","name":"Uppercut","rect":[0,739,344,417],"pad":5,"width":105,"height":113,"hand":[-46.2,-88.14],"tip":[29.400000000000002,-54.239999999999995],"core":[-3.15,-54.239999999999995],"crest":[-13.65,-75.71]},
  {"src":"std2","name":"Ground slam","rect":[344,739,390,362],"pad":5,"width":103,"height":88,"hand":[-31.93,-7.919999999999997],"tip":[-7.210000000000001,-5.280000000000005],"core":[-3.09,-42.239999999999995],"crest":[-25.75,-28.159999999999997]},
  {"src":"std2","name":"Double punch","rect":[734,739,391,385],"pad":5,"width":114,"height":97,"hand":[-51.300000000000004,-43.65],"tip":[-22.8,-36.86],"core":[-3.42,-46.559999999999995],"crest":[-15.96,-52.38]},
  {"src":"std3","name":"Focus","rect":[0,0,319,380],"pad":5,"width":96,"height":101,"hand":[-30.72,-38.38],"tip":[4.800000000000004,-35.349999999999994],"core":[-2.88,-48.48],"crest":[-24.96,-49.49]},
  {"src":"std3","name":"Gather","rect":[319,0,321,383],"pad":5,"width":95,"height":101,"hand":[-33.25,-30.300000000000004],"tip":[-12.35,-32.31999999999999],"core":[-2.85,-48.48],"crest":[-26.6,-47.47]},
  {"src":"std3","name":"Spray","rect":[640,0,395,374],"pad":5,"width":113,"height":98,"hand":[-45.2,-41.160000000000004],"tip":[-10.170000000000003,-35.28],"core":[-3.3899999999999997,-47.04],"crest":[-14.690000000000001,-49.980000000000004]},
  {"src":"std3","name":"Guard","rect":[0,383,314,377],"pad":5,"width":96,"height":100,"hand":[-35.519999999999996,-49],"tip":[-13.440000000000001,-49],"core":[-2.88,-48],"crest":[-25.92,-51]},
  {"src":"std3","name":"Brace","rect":[314,383,343,362],"pad":5,"width":99,"height":92,"hand":[-32.669999999999995,-36.800000000000004],"tip":[3.9600000000000035,-37.720000000000006],"core":[-2.9699999999999998,-44.16],"crest":[-21.779999999999998,-38.64]},
  {"src":"std3","name":"Spread","rect":[657,383,389,379],"pad":5,"width":122,"height":104,"hand":[-54.9,-42.64],"tip":[52.46000000000001,-41.6],"core":[-3.6599999999999997,-49.92],"crest":[-17.080000000000002,-64.48]},
  {"src":"std3","name":"Aim","rect":[0,762,356,395],"pad":5,"width":113,"height":101,"hand":[-48.589999999999996,-42.42],"tip":[23.729999999999997,-42.42],"core":[-3.3899999999999997,-48.48],"crest":[-22.6,-50.5]},
  {"src":"std3","name":"Recoil","rect":[356,762,401,379],"pad":5,"width":111,"height":100,"hand":[-42.18,-62],"tip":[26.64,-46],"core":[-3.33,-48],"crest":[-7.7700000000000005,-70]},
  {"src":"std3","name":"Weaken","rect":[757,762,344,394],"pad":5,"width":100,"height":95,"hand":[-34,-15.200000000000003],"tip":[-1.0000000000000009,-12.35],"core":[-3,-45.6],"crest":[-28.000000000000004,-39.900000000000006]},
  {"src":"std4","name":"Recover","rect":[0,0,297,389],"pad":5,"width":94,"height":97,"hand":[-32.9,-25.220000000000002],"tip":[29.140000000000004,-40.74],"core":[-2.82,-46.559999999999995],"crest":[-32.9,-47.53]},
  {"src":"std4","name":"Poise","rect":[297,0,316,393],"pad":5,"width":100,"height":108,"hand":[-40,-36.72],"tip":[31.000000000000007,-37.8],"core":[-3,-51.839999999999996],"crest":[-26,-60.480000000000004]},
  {"src":"std4","name":"Lift","rect":[613,0,367,386],"pad":5,"width":114,"height":105,"hand":[-45.6,-49.349999999999994],"tip":[44.46,-49.349999999999994],"core":[-3.42,-50.4],"crest":[-15.96,-55.650000000000006]},
  {"src":"std4","name":"Triumph","rect":[0,393,323,392],"pad":5,"width":110,"height":116,"hand":[-40.7,-89.32000000000001],"tip":[36.3,-87],"core":[-3.3,-55.68],"crest":[-14.3,-71.92]},
  {"src":"std4","name":"Cross","rect":[323,393,378,386],"pad":5,"width":117,"height":97,"hand":[-47.970000000000006,-48.5],"tip":[36.27,-37.83],"core":[-3.51,-46.559999999999995],"crest":[-15.21,-54.32000000000001]},
  {"src":"std4","name":"Roar","rect":[701,393,339,389],"pad":5,"width":105,"height":107,"hand":[-42,-38.519999999999996],"tip":[31.500000000000004,-37.449999999999996],"core":[-3.15,-51.36],"crest":[-23.099999999999998,-72.75999999999999]},
  {"src":"std4","name":"Stagger","rect":[0,785,300,355],"pad":5,"width":98,"height":93,"hand":[-34.3,-10.229999999999999],"tip":[31.359999999999996,-33.48],"core":[-2.94,-44.64],"crest":[-30.38,-33.48]},
  {"src":"std4","name":"Kneel","rect":[300,785,341,322],"pad":5,"width":98,"height":78,"hand":[-41.16,-8.579999999999998],"tip":[1.9600000000000017,-7.799999999999998],"core":[-2.94,-37.44],"crest":[-17.64,-20.28]},
  {"src":"std4","name":"Fallen","rect":[641,785,468,233],"pad":5,"width":125,"height":56,"hand":[-19.999999999999996,-6.159999999999999],"tip":[-10.000000000000002,-16.240000000000002],"core":[-3.75,-26.88],"crest":[-48.75,-6.72]}
],rad:[
  {"src":"rad1","name":"Stance","rect":[0,0,353,376],"pad":5,"width":121.19999999999999,"height":121.19999999999999,"hand":[-53.327999999999996,-48.48],"tip":[36.36,-54.53999999999999],"core":[-3.6359999999999997,-58.175999999999995],"crest":[-35.148,-66.66]},
  {"src":"rad1","name":"Inhale","rect":[353,0,353,388],"pad":5,"width":120,"height":124.8,"hand":[-51.6,-58.656],"tip":[36.00000000000001,-59.903999999999996],"core":[-3.5999999999999996,-59.903999999999996],"crest":[-31.200000000000003,-81.12]},
  {"src":"rad1","name":"Exhale","rect":[706,0,336,351],"pad":5,"width":124.8,"height":116.39999999999999,"hand":[-51.168,-33.756],"tip":[42.431999999999995,-34.92],"core":[-3.7439999999999998,-55.87199999999999],"crest":[-39.936,-60.528]},
  {"src":"rad1","name":"Crouch","rect":[0,388,358,337],"pad":5,"width":120,"height":110.39999999999999,"hand":[-52.8,-34.224000000000004],"tip":[25.199999999999996,-35.32799999999999],"core":[-3.5999999999999996,-52.992],"crest":[-34.800000000000004,-47.472]},
  {"src":"rad1","name":"Twist","rect":[358,388,360,382],"pad":5,"width":126,"height":118.8,"hand":[-52.919999999999995,-43.955999999999996],"tip":[45.36,-71.28],"core":[-3.78,-57.023999999999994],"crest":[-37.8,-61.776]},
  {"src":"rad1","name":"Sprint","rect":[718,388,375,372],"pad":5,"width":129.6,"height":118.8,"hand":[-57.024,-59.4],"tip":[34.992,-58.211999999999996],"core":[-3.888,-57.023999999999994],"crest":[-36.288000000000004,-72.468]},
  {"src":"rad1","name":"Hook","rect":[0,770,379,387],"pad":5,"width":136.79999999999998,"height":117.6,"hand":[-60.19199999999999,-59.976],"tip":[36.936,-51.74399999999999],"core":[-4.103999999999999,-56.44799999999999],"crest":[-30.095999999999993,-68.208]},
  {"src":"rad1","name":"Jab","rect":[379,770,392,382],"pad":5,"width":139.2,"height":116.39999999999999,"hand":[-62.63999999999999,-54.70799999999999],"tip":[11.135999999999994,-51.21599999999999],"core":[-4.175999999999999,-55.87199999999999],"crest":[-29.232,-62.856]},
  {"src":"rad1","name":"Low sweep","rect":[771,770,393,375],"pad":5,"width":133.2,"height":110.39999999999999,"hand":[-57.275999999999996,-17.664],"tip":[35.964,-64.032],"core":[-3.9959999999999996,-52.992],"crest":[-33.3,-49.67999999999999]},
  {"src":"rad2","name":"Coil","rect":[0,0,328,305],"pad":5,"width":121.19999999999999,"height":103.2,"hand":[-53.327999999999996,-28.896000000000004],"tip":[35.148,-35.088],"core":[-3.6359999999999997,-49.536],"crest":[-48.48,-46.44]},
  {"src":"rad2","name":"Ascend","rect":[328,0,359,381],"pad":5,"width":122.39999999999999,"height":124.8,"hand":[-53.855999999999995,-69.888],"tip":[34.272,-64.896],"core":[-3.6719999999999997,-59.903999999999996],"crest":[-25.704,-77.376]},
  {"src":"rad2","name":"Dash","rect":[687,0,410,313],"pad":5,"width":142.79999999999998,"height":102,"hand":[-64.25999999999999,-35.699999999999996],"tip":[17.135999999999996,-40.800000000000004],"core":[-4.283999999999999,-48.96],"crest":[-38.556,-42.84]},
  {"src":"rad2","name":"Dive","rect":[0,381,356,317],"pad":5,"width":130.79999999999998,"height":122.39999999999999,"hand":[-54.93599999999999,-18.360000000000003],"tip":[-32.699999999999996,-15.911999999999999],"core":[-3.9239999999999995,-58.751999999999995],"crest":[-24.851999999999997,-51.408]},
  {"src":"rad2","name":"Skid","rect":[356,381,389,302],"pad":5,"width":129.6,"height":100.8,"hand":[-51.84,-10.079999999999998],"tip":[40.176,-65.52],"core":[-3.888,-48.384],"crest":[-41.472,-41.328]},
  {"src":"rad2","name":"Apex","rect":[745,381,329,327],"pad":5,"width":127.19999999999999,"height":130.79999999999998,"hand":[-49.608,-117.71999999999998],"tip":[17.808,-107.256],"core":[-3.8159999999999994,-62.78399999999999],"crest":[-21.623999999999995,-82.404]},
  {"src":"rad2","name":"Uppercut","rect":[0,708,379,394],"pad":5,"width":126,"height":135.6,"hand":[-51.660000000000004,-108.48],"tip":[28.979999999999997,-61.01999999999999],"core":[-3.78,-65.088],"crest":[-15.12,-85.428]},
  {"src":"rad2","name":"Ground slam","rect":[379,708,373,338],"pad":5,"width":123.6,"height":105.6,"hand":[-35.844,-15.840000000000002],"tip":[-4.943999999999997,-15.840000000000002],"core":[-3.7079999999999997,-50.687999999999995],"crest":[-21.011999999999997,-41.184]},
  {"src":"rad2","name":"Double punch","rect":[752,708,393,383],"pad":5,"width":136.79999999999998,"height":116.39999999999999,"hand":[-60.19199999999999,-58.199999999999996],"tip":[-35.568,-58.199999999999996],"core":[-4.103999999999999,-55.87199999999999],"crest":[-19.152,-67.512]},
  {"src":"rad3","name":"Focus","rect":[0,0,348,398],"pad":5,"width":115.19999999999999,"height":121.19999999999999,"hand":[-44.928,-42.419999999999995],"tip":[0,-39.99599999999999],"core":[-3.4559999999999995,-58.175999999999995],"crest":[-33.408,-60.599999999999994]},
  {"src":"rad3","name":"Gather","rect":[348,0,324,395],"pad":5,"width":114,"height":121.19999999999999,"hand":[-30.78,-37.572],"tip":[-10.260000000000003,-36.36],"core":[-3.42,-58.175999999999995],"crest":[-38.76,-60.599999999999994]},
  {"src":"rad3","name":"Spray","rect":[672,0,424,392],"pad":5,"width":135.6,"height":117.6,"hand":[-58.308,-56.44799999999999],"tip":[-33.9,-52.919999999999995],"core":[-4.068,-56.44799999999999],"crest":[-20.340000000000003,-64.68]},
  {"src":"rad3","name":"Guard","rect":[0,398,328,398],"pad":5,"width":115.19999999999999,"height":120,"hand":[-43.775999999999996,-56.4],"tip":[-21.887999999999998,-53.99999999999999],"core":[-3.4559999999999995,-57.599999999999994],"crest":[-32.256,-61.2]},
  {"src":"rad3","name":"Brace","rect":[328,398,375,389],"pad":5,"width":118.8,"height":110.39999999999999,"hand":[-39.20399999999999,-46.368],"tip":[2.376000000000002,-48.57599999999999],"core":[-3.5639999999999996,-52.992],"crest":[-24.948,-49.67999999999999]},
  {"src":"rad3","name":"Spread","rect":[703,398,420,397],"pad":5,"width":146.4,"height":124.8,"hand":[-61.488,-66.144],"tip":[49.775999999999996,-54.91199999999999],"core":[-4.392,-59.903999999999996],"crest":[-24.887999999999998,-82.368]},
  {"src":"rad3","name":"Aim","rect":[0,796,413,400],"pad":5,"width":135.6,"height":121.19999999999999,"hand":[-58.308,-61.812],"tip":[16.272,-53.32799999999999],"core":[-4.068,-58.175999999999995],"crest":[-23.051999999999996,-65.448]},
  {"src":"rad3","name":"Recoil","rect":[413,796,418,407],"pad":5,"width":133.2,"height":120,"hand":[-41.291999999999994,-75.6],"tip":[42.62399999999999,-55.199999999999996],"core":[-3.9959999999999996,-57.599999999999994],"crest":[-6.659999999999998,-91.2]},
  {"src":"rad3","name":"Weaken","rect":[831,796,353,389],"pad":5,"width":120,"height":114,"hand":[-40.8,-13.68],"tip":[-2.400000000000002,-11.399999999999997],"core":[-3.5999999999999996,-54.72],"crest":[-39.599999999999994,-52.44]},
  {"src":"rad4","name":"Recover","rect":[0,0,320,352],"pad":5,"width":112.8,"height":116.39999999999999,"hand":[-33.839999999999996,-37.24799999999999],"tip":[22.559999999999995,-29.099999999999998],"core":[-3.384,-55.87199999999999],"crest":[-46.248000000000005,-55.87199999999999]},
  {"src":"rad4","name":"Poise","rect":[320,0,315,394],"pad":5,"width":120,"height":129.6,"hand":[-46.800000000000004,-49.248],"tip":[31.200000000000003,-49.248],"core":[-3.5999999999999996,-62.208],"crest":[-38.4,-76.46400000000001]},
  {"src":"rad4","name":"Lift","rect":[635,0,358,391],"pad":5,"width":136.79999999999998,"height":126,"hand":[-56.087999999999994,-66.78],"tip":[32.831999999999994,-64.26],"core":[-4.103999999999999,-60.48],"crest":[-34.199999999999996,-78.12]},
  {"src":"rad4","name":"Triumph","rect":[0,394,337,398],"pad":5,"width":132,"height":139.2,"hand":[-48.839999999999996,-104.39999999999999],"tip":[40.92000000000001,-103.008],"core":[-3.96,-66.81599999999999],"crest":[-22.439999999999998,-90.47999999999999]},
  {"src":"rad4","name":"Cross","rect":[337,394,365,380],"pad":5,"width":140.4,"height":116.39999999999999,"hand":[-58.968,-58.199999999999996],"tip":[40.71600000000001,-50.052],"core":[-4.212,-55.87199999999999],"crest":[-26.676000000000002,-66.348]},
  {"src":"rad4","name":"Roar","rect":[702,394,339,394],"pad":5,"width":126,"height":128.4,"hand":[-50.400000000000006,-41.087999999999994],"tip":[35.28,-43.656],"core":[-3.78,-61.632],"crest":[-30.24,-88.596]},
  {"src":"rad4","name":"Stagger","rect":[0,792,329,343],"pad":5,"width":117.6,"height":111.6,"hand":[-38.80799999999999,-15.624],"tip":[25.871999999999996,-44.64],"core":[-3.5279999999999996,-53.568],"crest":[-39.983999999999995,-45.756]},
  {"src":"rad4","name":"Kneel","rect":[329,792,337,315],"pad":5,"width":117.6,"height":93.6,"hand":[-39.983999999999995,-9.359999999999998],"tip":[-7.055999999999999,-7.487999999999996],"core":[-3.5279999999999996,-44.928],"crest":[-29.4,-22.464]},
  {"src":"rad4","name":"Fallen","rect":[666,792,456,225],"pad":5,"width":150,"height":67.2,"hand":[-70.5,-11.424000000000003],"tip":[-14.999999999999996,-8.064],"core":[-4.5,-32.256],"crest":[-55.5,-6.719999999999999]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Coral Cut","ms":1880,"pre":320,"impact":800,"aliases":["Fin Jab","Attack","Physical Attack"]},
  {"i":2,"name":"Coral Spray","ms":1760,"pre":320,"impact":960,"aliases":["Brine Shot","Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Coral Shear","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":["Flash Strike"]},
  {"i":10,"name":"Coral Bastion","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Coral Rush","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":760,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Reef Lancer","ms":4280,"pre":320,"impact":2440,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":405,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":780,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":650,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":285,"aliases":["Loss"]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":1060,"aliases":["Attacker","Role move"]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[800],2:[960],3:[560],4:[880],5:[840],6:[640],7:[920],8:[760,1020],9:[680],10:[960],11:[640,940],12:[900,1220],13:[760,1080],14:[1080],15:[2440],21:[1060]};
take(0,[0,325,1,746,0,1088,2,1505,0,1944,1,2350,0,2664,2,3187,0,3536,1,3822,0,4133,2,4430,0]);
take(1,[0,239,3,391,4,525,5,665,6,874,31,1007,8,1144,13,1290,5,1424,27,1600,0],[192,0,0],[437,10,0],[550,0,6,.16],[771,0,0,.97],[835,0,0,1],[1061,0,0,.9],[1240,0,0,.5],[1382,0,8,.16],[1481,2,0],[1661,0,0]);
take(2,[0,226,18,354,19,552,20,910,24,986,18,1170,27,1326,2,1448,0],[140,0,0],[491,8,3],[617,-9,1],[812,6,-2],[1342,0,0]);
take(3,[0,223,18,328,3,424,5,514,7,660,18,780,5,952,27,1144,0],[213,0,0],[342,4,-4],[558,0,-5,.99],[619,0,-3,1],[848,0,1,.15],[1022,3,0],[1151,0,0]);
take(4,[0,229,9,353,10,524,14,702,12,851,16,1000,13,1110,21,1184,10,1310,5,1475,27,1638,0],[215,0,0],[314,7,-8],[590,0,32,.53],[651,0,33,.59],[853,0,-1,1],[915,0,-26,1],[965,0,-24,1],[1052,0,-1,.96],[1134,0,0,.85],[1360,0,9,.19],[1575,0,0]);
take(5,[0,199,18,350,9,502,10,632,11,772,15,964,8,1120,23,1317,3,1484,27,1600,0],[207,0,0],[432,8,-11],[504,0,-3,.09],[646,0,-4,.38],[844,0,5,1],[986,0,12,1.03],[1192,0,4,.44],[1466,0,0]);
take(6,[0,203,18,318,3,413,5,545,8,744,3,894,27,1108,18,1306,0],[224,0,0],[369,4,0],[630,0,0,.97],[697,0,0,.99],[941,0,1,.31],[1162,4,0],[1300,0,0]);
take(7,[0,198,18,323,19,547,20,670,24,824,18,1073,28,1203,18,1426,0],[162,0,0],[498,4,6],[689,-11,-2],[904,2,-4],[1353,0,0]);
take(8,[0,206,3,344,4,475,5,583,11,692,6,827,4,945,31,1102,8,1225,13,1373,5,1491,27,1624,28,1730,0],[189,0,0],[397,8,0],[559,0,9,.31],[735,0,0,1.01],[802,0,0,1],[882,0,0,.75],[992,0,0,1.06],[1089,0,0,1.07],[1204,0,0,.9],[1421,0,11,.41],[1595,0,0]);
take(9,[0,234,18,344,9,470,5,547,11,632,7,769,8,875,13,1014,3,1131,5,1267,1,1448,0],[273,0,0],[449,9,0],[553,0,-7,.2],[677,0,1,1.11],[802,0,6,1],[909,0,-9,.91],[1117,0,-9,.67],[1294,3,1],[1412,0,0]);
take(10,[0,218,21,397,9,506,5,655,11,811,17,1010,22,1242,21,1413,28,1597,27,1691,0],[232,0,0],[433,7,0],[645,0,5,.39],[821,0,2,.72],[939,0,0,1.05],[986,0,0,1.06],[1116,0,0,.66],[1274,0,0,.58],[1484,0,0,.16],[1661,0,0]);
take(11,[0,209,18,303,24,425,20,546,23,629,19,735,20,982,23,1116,28,1274,2,1399,0],[226,0,0],[431,-9,4],[678,7,0],[861,-10,-5],[998,8,5],[1301,0,0]);
take(12,[0,217,9,348,4,483,5,603,11,731,5,827,17,1001,4,1135,8,1319,13,1477,5,1640,27,1848,0],[180,0,0],[423,10,0],[618,0,9,.46],[891,0,0,1],[1020,0,0,.87],[1119,0,10,.74],[1214,0,0,.84],[1346,0,0,.72],[1543,0,8,.18],[1797,0,0]);
take(13,[0,241,18,382,19,493,23,667,17,810,24,986,20,1141,18,1296,18,1453,27,1585,0],[252,0,0],[443,7,4],[615,-7,2],[835,6,-2],[1056,-11,0],[1231,3,2],[1479,0,0]);
take(14,[0,187,3,302,9,465,10,658,14,817,12,956,6,1046,13,1215,9,1358,21,1475,10,1614,11,1733,27,1853,0],[209,0,0],[422,6,-8],[718,0,54,.72],[790,0,56,.78],[899,0,32,.92],[1074,0,9,1],[1143,0,5,1],[1200,0,-28,1],[1270,0,-24,.91],[1355,0,-1,.82],[1505,0,4,.59],[1733,0,0]);
take(15,[0,270,18,465,19,718,23,865,29,998,30,1111,12,1216,16,1477,13,1671,27,1854,19,2019,29,2134,4,2307,24,2394,17,2607,20,2772,23,2992,27,3198,28,3397,32,3645,28,3894,1,4061,0],[261,0,0],[702,2,0],[1042,6,5],[1225,-8,0],[1451,-8,0],[1824,0,0],[2223,11,0],[2417,-16,0],[2513,-16,0],[2701,0,0],[3000,0,0],[3576,0,0],[3954,0,0]);
take(16,[0,318,3,472,21,855,22,1137,21,1443,3,1609,27,1783,0],[240,0,0],[554,-7,-6],[1125,-5,-8],[1608,0,0]);
take(17,[0,371,1,498,18,634,25,848,26,1035,27,1265,3,1409,0],[589,0,0],[737,19,4],[923,15,-13],[1105,4,-9],[1371,0,0]);
take(18,[0,242,26,406,18,592,19,722,28,974,23,1208,29,1432,28,1616,1,1790,0],[295,0,-8],[626,0,-4],[1049,0,5],[1317,0,6],[1695,0,0]);
take(19,[0,243,3,379,19,549,29,762,23,1042,32,1342,9,1536,10,1677,30,1962,29,2105,13,2281,27,2427,32,2612,29,2796,28],[224,0,0],[1294,0,0],[1483,0,0],[1707,0,29],[1815,0,32],[1920,0,29],[2090,0,0],[2413,0,0],[2778,0,0]);
take(20,[0,265,25,477,26,703,33,1072,34,1589,35],[206,0,0],[418,14,6],[707,5,0],[1219,-3,0],[1499,-6,0],[1672,-9,0]);
take(21,[0,193,18,310,9,474,29,561,30,712,14,842,12,1014,16,1231,13,1388,27,1539,3,1622,0],[195,0,0],[461,8,0],[621,3,5,.16],[802,0,20,.45],[907,0,13,.74],[1042,0,0,1.03],[1201,0,0,1.03],[1282,0,0,.91],[1460,0,8,.21],[1601,0,0]);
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
 const take=takes[i],k=poseAt(take.poses,t),z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const [dx,leap,f]=route(t,take.path);
 const range=({1:55,3:57,4:52,5:58,6:54,8:58,9:60,10:60,12:59,14:50,15:73,21:51}[i]??60);
 let x=mix(X+dx,98+range*z,f);
 let lift=Math.max(0,leap);
 if([0,16,22,2,7,11,13].includes(i))lift=0;
 if(i===4)lift*=1.27;
 if(i===14)lift*=1.16;
 if(i===9)lift+=9*pulse(t,451,566,620,683);
 if(i===19)lift*=.89;
 let y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,hx,hy,cx,cy,fx,fy,rx,ry,lift,f}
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
  ct.fillStyle=q.rad?'#ff4d9db0':'#58fee1ad';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad,k}=s;
 if(!clean){
   const loss=i===20?R(t,908,1640):0,spread=54+loss*15;
   pool(g,x,ground-1,spread*z,7.6*z,.86-.65*C(lift/67));
   if(i===9&&t>432&&t<911){speedEcho(g,s,118,.2);speedEcho(g,s,77,.32);speedEcho(g,s,42,.47)}
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 if(i===0)return idleDraw(g,s,dw,dh);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}

// Separate the rigid gauntlets at the wrists of each held cel. Everything else,
// including the contact patches of both feet, remains on the same drawing.
const cuffs=[
 [
 [[28,60,'M-3 45L14 50L22 54L27 58L28 65L14 77L-2 77Z'],[68,56,'M67 50L73 45L93 42H103V79L82 79L72 69L69 62Z']],
 [[31,55,'M-4 34L21 41L29 49L34 59L24 67H-3Z'],[66,53,'M62 47L75 42L91 41L103 34V73H81L68 64Z']],
 [[24,67,'M-3 50L15 53L24 61L24 71L14 78H-3Z'],[71,60,'M69 55L83 51L97 50H103V81H84L74 77L67 63Z']]
 ],[
 [[24,60,'M-3 45L14 48L21 55L26 64L17 73H-3Z'],[68,54,'M65 51L79 45L88 48L97 54L94 70L75 71L67 61Z']],
 [[23,55,'M-4 38L14 40L20 46L29 57L19 65L-3 65Z'],[64,52,'M63 48L80 40L93 49L94 69H73L63 57Z']],
 [[23,67,'M-2 54L16 56L24 62L25 72L16 81L-3 81Z'],[65,69,'M64 60L79 56L92 63L98 76L83 84L71 80L65 74Z']]
 ]];
function knuckleOffset(rad,k,j,t){
 const phase=t*TAU/4600;
 return (j?-1:1)*(.051*sin(phase*3+j*.75)+.031*sin(phase*6+j*1.5+.54))
}
const partCache=new Map();
function idleDraw(g,s,dw,dh){
 const {rad,k,t,p,x,y}=s,[,,w,h]=p.rect,d=p.pad;
 if(!partCache.has(p)){
  const torso=mkcanvas(w,h),tor=torso.getContext('2d');
  tor.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);tor.globalCompositeOperation='destination-out';
  tor.translate(d,d);tor.scale((w-2*d)/100,(h-2*d)/100);
  const arms=cuffs[+rad][k].map(([a,b,outline],j)=>{
   const cv=mkcanvas(w,h),ctx=cv.getContext('2d'),shape=new Path2D(outline);
   ctx.save();ctx.translate(d,d);ctx.scale((w-2*d)/100,(h-2*d)/100);ctx.clip(shape);
   ctx.resetTransform();ctx.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);ctx.restore();
   tor.save();tor.translate(j?1.19:-1.19,.96);tor.fill(shape);tor.restore();
   return [a*p.width/100,b*p.height/100,cv]
  });
  partCache.set(p,{torso,arms})
 }
 const {torso,arms}=partCache.get(p);
 const stamp=img=>g.drawImage(img,-d*dw,-d*dh,w*dw,h*dh);
 g.save();g.translate(x-p.width/2,y-p.height);
 stamp(torso);
 for(let [j,[a,b,img]] of arms.entries()){
  g.save();g.translate(a,b);g.rotate(knuckleOffset(rad,k,j,t));g.translate(-a,-b);stamp(img);g.restore()
 }
 g.restore()
}

const palettes=[['#ffffff','#edffff','#81fff1','#0fc7d5','#046e9b','#0c234c'],['#ffffff','#fff3ed','#ffacd7','#ff3589','#af1d65','#440c3c']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#69ecff':'#a2ffed',alloy=rad?'#fff2da':'#ffc57b',gold='#ffdf7e';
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

// Branching elkhorn corals for the wall, the ground strike and the surge.
const shellPink=rad?'#ff319a':'#f64b77',roseL=rad?'#ffafea':'#ffc3ad',coralInk=rad?'#540d46':'#8d1840',pinkShade=rad?'#b80a65':'#c82452',mintWater=rad?'#18ebff':'#52ffdf',bone='#fff2cf';
function elkhorn(U,V,h,stepIn,a,rot=0,seed=0,broad=1){
 if(stepIn<.008||a<.01)return;
 const h0=stepIn*(1+.075*sin(stepIn*PI)),tan=seed%2?1:-1;
 local(U,V,a,()=>{
  g.scale(tan*broad,h0);
  const body='M-9 0L-7 -14Q-8 -21 -17 -26L-25 -33Q-32 -38 -40 -38Q-46 -39 -44 -44Q-43 -49 -37 -47L-31 -46L-34 -59Q-35 -65 -29 -64Q-26 -64 -25 -58L-20 -43Q-18 -37 -9 -36L-7 -49Q-6 -57 -13 -62L-19 -66Q-28 -70 -26 -75Q-24 -80 -19 -78L-14 -76L-15 -85Q-15 -91 -10 -91Q-6 -91 -6 -85Q-6 -73 -1 -70L4 -92Q6 -101 10 -100Q17 -100 14 -91L11 -81Q12 -78 18 -82Q22 -88 26 -83Q29 -79 24 -75L13 -68Q5 -64 5 -49L5 -42Q8 -39 14 -45L20 -54L20 -66Q20 -74 25 -73Q30 -72 29 -65L29 -61L35 -65Q40 -69 43 -65Q46 -61 41 -57L33 -51Q26 -47 24 -41L20 -36L29 -36Q35 -37 35 -32Q36 -28 29 -27L21 -27Q6 -26 6 -16L9 -1Z';
  const paint=g.createLinearGradient(0,-91,6,0);
  paint.addColorStop(0,roseL);paint.addColorStop(.48,shellPink);paint.addColorStop(1,pinkShade);
  path(body,paint,coralInk,2.7);
  path('M-8 0L-5 -15Q-3 -25 -16 -29L-26 -37Q-15 -31 -10 -32L-4 -36L-2 -54Q-2 -59 -9 -65L-16 -72Q-4 -65 2 -68L0 -45Q-3 -28 11 -39L25 -47Q19 -37 11 -34Q-1 -28 -1 -17L4 -1Z',col(coralInk,.69));
  path('M-39 -43Q-30 -42 -29 -45L-30 -58L-25 -43L-15 -34Q-26 -41 -39 -43 M-12 -84L-10 -72L-18 -74L-11 -71Q-7 -70 -12 -84 M5 -81L7 -96Q12 -99 11 -94L9 -87Z M10 -40Q24 -49 23 -67Q29 -55 22 -49Z',col(white,.88));
  path('M-8 -6L-5 -16L-1 -13L-1 -4Z M-3 -32L1 -44L2 -36Z',roseL);
  for(let j=0;j<6;j++)ball(-5+prng(j+seed)*9,-6-7*j-prng(62+j)*7,1+prng(j)*.9,j%2?roseL:pinkShade);
  if(rad)path('M-10 -22L-3 -29L0 -51L0 -32L16 -41L-1 -26L-1 -16L-3 -24Z',mintWater);
  if(h0<.99)glow(0,-86,42,white,(1-h0)*.84)
 },h/100,rot)
}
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
   const q=poseAtTime(i,origin,rad),U=right?q.rx:q.fx,V=right?q.ry:q.fy;
   const px=U+z*(2*sin(p1*7+j)+(right?9:-9)*p1);
   const py=V-z*(1+45*p1+14*p1*p1);
   mote(px,py,z*(1.45+prng(j+19)*1.22)*(.68+p1*.47),.88*pulse(p1,0,.11,.68,1),j%3?mintWater:mistBlue);
 }
 if(!under){
   const a=pulse(t,484,584,648,857),b=pulse(t,1980,2070,2119,2276),c=pulse(t,3485,3628,3644,3818);
   gleam(fx,fy,a*.74,.36*z);gleam(rx,ry,b*.87,.39*z);
   star(x+18*z,y-p.height*.86,7*z,c*.87,white,.21)
 }
 return
}
if(i===16||i===22){
 const a=i===16?pulse(t,358,530,1330,1620):pulse(t,28,183,1110,1451),b=i===22?pulse(t,806,849,897,1124):0;
 const u=x-z*(44-b*7),v=97;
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
 for(let j=0;j<3;j++){if(under!==(j===1))continue;elkhorn(u+(j-1)*13-11,151,(j===1?34:27)*z,a,a,.22*(j-1),j,.88)}
 if(i===22){spray(u-17*z,v+10,840,.89,16,-.45);wash(x,150,921,.62,373,false)}
 return
}
if(i===17||i===20){
 const at=i===17?640:285;
 if(!under){slash(244,96,at,.82,.87);hit(244,96,at,.78)}
 spray(243,96,at,.78,12,.33);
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
 awakening(a);
 if(under){
  for(let side of [-1,1]){
   for(let n=0;n<3;n++){
    let delay=655+137*n;
    elkhorn(x+side*(43+n*16),151,91-n*18,R(t,delay,delay+347),a*.96,side*(.34+n*.14),n,.84);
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

// Coralith's coral tubes are the water nozzles. Once a pulse separates
// from the gauntlet its position is independent of the next pose.
if([2,7,11,13].includes(i)){
 const ink='#072849',deep='#00649c',teal='#05c0cb',aqua='#56ffef',mist='#b4fffd',foam='#f4ffff';
 const wine=rad?'#58124c':'#85194c',coral=rad?'#ff1a9b':'#fa506f',tip=rad?'#ff99de':'#ffad98',shell=rad?'#fcdfed':'#fff4cc';
 const ox=96,oy=103;
 const fist=(a,rear)=>rear?[a.rx,a.ry]:[a.fx,a.fy];
 const both=a=>[Math.min(a.fx,a.rx)-6*a.z,(a.fy+a.ry)*.5];
 function bubble(X,Y,r,a,tint=teal){
  local(X,Y,a,()=>{
   ball(0,0,1,col(tint,.4));ring(0,0,.93,.93,tint,.26);
   ring(0,0,.84,.84,foam,.19,2.74,5.05);
   ring(0,0,.81,.81,mist,.14,.06,1.73);
   ellipse(-.32,-.38,.22,.16,white)
  },r)
 }
 function burstBubbles(X,Y,at,amp=1,num=18){
  for(let n=0;n<num;n++){
   if(under!==(n%3===0))continue;
   const r=prng(n*3+16),d=prng(n*5+11),a=n*2.4+at*.01;
   const u=(t-at-r*53)/(389+d*220);
   if(u<=0||u>=1)continue;
   const h=u*(2-u)*(.43+.57*r)*amp;
   const px=X+66*h*cos(a),py=Y+41*h*sin(a)-u*u*38*amp;
   bubble(px,py,(1.35+2.87*d)*(1-u*u)*amp,pulse(u,0,.07,.62,1),n%4?teal:coral)
  }
 }
 function chargeFist(K,lead,release,amp=1){
  const a=pulse(t,release-lead,release-59,release,release+45);
  if(!a)return;
  const [X,Y]=fist(s,K);
  if(under)glow(X,Y,23*z,K?coral:teal,.69*a);
  else local(X,Y,a,()=>{
   for(let n=0;n<3;n++){
    const th=n*2.094+t*.012,tw=mod(t/200+n/3,1),d=5+11*(1-tw);
    bubble(d*cos(th),d*sin(th),2.25,sin(PI*tw),n===1?coral:aqua)
   }
   star(0,0,6+(K?1:0),a,white,.18)
  },z*amp)
 }
 function converge(at,span){
  if(t<at-span||t>=at)return;
  const [X,Y]=both(s),u=C((t-at+span)/span);
  for(let arm=0;arm<2;arm++){
   chargeFist(arm,span,at,.78);
   if(under)continue;
   const [A,B]=fist(s,arm);
   const curve=v=>[mix(A,X,v),mix(B,Y,v)+(arm?10:-10)*sin(v*PI)];
   const v=R(u,0,.69);
   plume(f=>curve(v*(1-f)),5.4,sin(u*PI),t*.024,ink,arm?coral:teal,foam);
   star(...curve(v),4.2,sin(u*PI),white)
  }
 }
 if(i===2){
  // Staggered streams fan out from individual tube openings, then
  // converge on three levels of the target. The water breaks into foam.
  function ventJet(arm,j,delay){
   const release=552+delay,at=960+delay*.31;
   if(t<release||t>=at+173)return;
   const start=fist(poseAtTime(i,Math.min(t,release+141),rad),arm);
   const lane=(arm?.52:-.52)+j,dx=start[0]+abs(j)*1.5*z,dy=start[1]+j*4*z;
   const bend=lane*10-8;
   const flow=u=>[mix(dx,ox,u),mix(dy,oy+lane*12,u)+bend*sin(PI*u)];
   const p=C((t-release)/(at-release)),head=p*(.9+.1*p);
   const v=C((t-release-141)/(at-release-6)),tail=v*(.9+.1*v);
   const [X,Y]=flow(head),a=pulse(t,release,release+39,at+41,at+163);
   if(a<=0||tail>=head)return;
   const w=j===0?8:5.2;
   const curve=u=>flow(mix(head,tail,u));
   if(under){
    glow(X,Y,16,teal,.47*a)
   }else{
    const tint=j?teal:arm?coral:aqua;
    plume(curve,w*1.14,a,t*.016+lane,j?deep:ink,tint,foam);
    local(0,0,a,()=>{
     g.beginPath();
     for(let n=0;n<=15;n++)g.lineTo(...curve(n/15));
     g.strokeStyle=foam;g.lineWidth=j?.76:1.25;g.stroke();
     for(let n=0;n<3;n++){
      const u=mod(t/271+n*.33+j*.17,1),[T,V]=curve(u);
      ball(T,V+4.1*sin(u*13+n+lane),.71+sin(u*PI),n?foam:tint)
     }
    });
    const ang=Math.atan2(dy-oy-lane*12-bend*PI*cos(PI*head),dx-ox);
    local(X,Y,a,()=>{
     path('M13 0Q1 -6 -2 -4Q-8 0 -2 4Q1 6 13 0Z',tint,foam,.9);
     ellipse(-1,-1.4,1.75,.85,white)
    },w/8,ang)
   }
  }
  for(let side=1;side>=0;side--){
   const release=552+21*side;
   chargeFist(side,203,release);
   if(!under&&t>=release&&t<release+170){
    const [A,B]=fist(s,side);
    ripple(A,B,release,.31,.52,mist,174)
   }
   for(const spread of [0,-1,1])ventJet(side,spread,21*side+(spread===0?0:spread===1?50:28))
  }
  if(!under)ripple(ox,oy,960,.93,.54,teal,297);
  hit(ox,oy,960,.95);burstBubbles(ox,oy,948,1.06,24);
  return
 }
 if(i===7){
  // A pressure wave carries a string of bubbles. On contact the
  // rings flare out across the shield plane and decay into ripples.
  const at=920,start=508;
  converge(start,226);
  const [A,B]=both(poseAtTime(i,start-1,rad));
  for(let n=2;n>=0;n--){
   const launch=start+n*73,end=at+n*62;
   if(t<launch||t>end+222)continue;
   const f=C((t-launch)/(end-launch)),u=f*(.72+.28*f),fade=R(t,end,end+222);
   const X=mix(A,ox,u),Y=mix(B,oy,u)-5*sin(PI*u);
   const r=(9+25*u+15*fade)*(1-.19*n),w=r*(.3+.13*u+.33*fade);
   const alpha=(1-fade)*(1-.09*n)*R(f,0,.09),tint=n===1?coral:teal;
   local(X,Y,alpha,()=>{
    const rot=t*.008+n*1.83;
    if(under){glow(0,0,r*1.37,tint,.49);ring(0,0,w,r,ink,5.2);return}
    ellipse(0,0,w,r,col(tint,.13));
    ring(0,0,w,r,tint,4.3);ring(0,0,w+1.65,r+1.65,foam,1.09);
    ring(0,0,w-1.18,r-1.2,n===1?tip:aqua,.94);
    for(let j=0;j<3;j++){
     const h=rot+j*TAU/3;
     ring(0,0,w,r,foam,1.8,h,h+.81);
     bubble(w*cos(h),r*sin(h),2.1+.67*(2-n),1,tint);
     star(w*cos(h+.9),r*sin(h+.9),j?2.5:4.1,.97,white,h);
     bubble((w+4)*cos(h-.5),(r+4)*sin(h-.5),1.64,.94,aqua)
    }
   },1,-.23*(1-u))
  }
  if(!under)for(let j=0;j<2;j++){
   const u=(t-at-j*49)/412;
   if(u>0&&u<1){const d=u*(2-u)*57;ring(ox,151,d,.19*d,col(j?mist:foam,1-u),1.44)}
  }
  hit(ox,oy,at,.77);burstBubbles(ox,oy,at,.87,16);
  return
 }
 if(i===11){
  // Rapid one-two. Each shot has its own arc, muzzle pulse and impact.
  for(let n=0;n<2;n++){
   const launch=n?735:425,at=n?940:640,dir=n?1:-1,ey=oy+dir*10;
   if(t<launch-151||t>at+491)continue;
   chargeFist(n,150,launch);
   const [A,B]=fist(poseAtTime(i,launch,rad),n);
   const p=C((t-launch)/(at-launch)),u=p*(.77+.23*p);
   const arc=f=>[mix(A,ox,f),mix(B,ey,f)+dir*12*sin(f*PI)];
   const [X,Y]=arc(u),a=pulse(t,launch,launch+32,at,at+95);
   const tint=n?coral:teal;
   if(a>0){
    if(under)glow(X,Y,25,tint,.78*a);
    else{
     for(let side=-1;side<=1;side++){
      const curve=q=>{
       const v=Math.max(0,u-q*(side?.54:.69)),[x1,y1]=arc(v);
       return [x1,y1+side*8*sin(q*PI)*C(8*v)];
      };
      plume(curve,side?4.4:12,a,t*.021,ink,side?teal:tint,white)
     }
     const angle=Math.atan2(B-ey-12*PI*dir*cos(PI*u),A-ox);
     local(X,Y,a,()=>{
      path('M-12 0Q-7 -10 4 -8L17 -12L9 -5L25 0L9 4L16 11L4 8Q-7 9 -12 0Z',tint,ink,1.15);
      path('M-11 0Q-6 -7 3 -6L11 -8L5 -3L19 0L2 2L10 7L2 5Q-6 7 -11 0Z',n?tip:aqua);
      path('M-10 0Q-5 -5 0 -4L-1 -2L12 0L1 1L0 3Q-4 4 -10 0Z',foam);
      ring(2,0,4,10,foam,1.3,1.08,5.2);
      star(-7,0,5,.96,white)
     },1,angle);
    }
   }
   if(!under){ripple(A,B,launch,.46,.34,mist,186);ripple(ox,ey,at,.63,.67,n?tip:mist,226)}
   hit(ox,ey,at,n?.8:.71);burstBubbles(ox,ey,at,.74,11)
  }
  return
 }
 // Resonance Burst. The pearl embeds on the first hit. Its second pulse
 // drives branching coral out through the shell and scatters fragments.
 const start=454,at=760,second=1080;
 converge(start,186);
 const [A,B]=both(t<start?s:poseAtTime(i,start-1,rad));
 const u=C((t-start)/(at-start)),v=u*(.81+.19*u);
 const arc=f=>[mix(A,ox,f),mix(B,oy,f)-13*sin(f*PI)];
 const [X,Y]=arc(v),grow=R(t,283,start),fade=1-R(t,second,second+92);
 const a=grow*fade,theta=t*.009;
 if(a>0){
  if(under)glow(X,Y,37*a,coral,.92*a);
  else{
   if(v>0&&u<1)for(let side of [-1,1]){
    const curve=q=>{
     const f=Math.max(0,v-q*.62),[x1,y1]=arc(f);
     return [x1,y1+side*(7+3*sin(theta+q*6))*sin(q*PI)*C(9*f)]
    };
    plume(curve,9,fade,theta,ink,side>0?coral:teal,foam)
   }
   local(X,Y,a,()=>{
    const g1=g.createRadialGradient(-4,-4,0,0,0,13);
    for(let [at,c] of [[0,white],[.4,shell],[.65,tip],[.85,coral],[1,wine]])g1.addColorStop(at,c);
    ball(0,0,12,g1);ring(0,0,12,12,foam,1.3);
    ring(0,0,9.5,9.5,aqua,1.7,.2,2);
    ellipse(-5,-5,2.92,1.92,white);
    local(0,0,1,()=>{
     ring(0,0,18,7,mist,1.3);
     ring(0,0,21,8,teal,.92,.14,1.62);
     star(18*cos(theta),7*sin(theta),5.9,.98,white,.32)
    },1,theta*.33)
   },a*(.85+.17*v+.24*R(t,at,second)+.11*sin(theta*4)))
  }
 }
 if(t>at&&t<second+310){
  for(let n=0;n<9;n++){
   if(under!==(n%3===0))continue;
   const angle=n*TAU/9+.14;
   const growth=R(t,at+38+n%3*39,second+58+n%3*12);
   const breakAway=R(t,second+45,second+310);
   const r=7+8*growth+29*breakAway;
   local(ox+r*cos(angle),oy+r*sin(angle),growth*(1-breakAway),()=>{
    path('M0 -5Q7 -3 11 -5L14 -13Q17 -17 19 -14L18 -7L25 -9L29 -15Q34 -17 34 -13L32 -9L38 -12Q44 -13 43 -9L37 -5Q29 -5 24 1Q28 5 34 4Q40 3 40 8Q39 12 28 10L17 6Q22 13 17 15Q14 16 12 10Q9 3 0 5Z',coral,wine,1.64);
    path('M0 -3Q11 -1 14 -6L16 -13L17 -11L15 -4Q25 -6 31 -11L28 -6L40 -10Q32 -4 21 -3Q11 1 0 -1Z',tip);
    path('M3 1Q14 1 15 10Q17 4 15 2Q25 10 36 7Q23 6 20 0Q11 -3 3 1Z',wine);
    star(38,-10,4.1,1,foam,theta)
   },growth*(.71+.31*prng(n+41))*(1-breakAway),angle+breakAway*.52)
  }
 }
 for(const [when,pow] of [[at,.72],[second,1.17]]){
  hit(ox,oy,when,pow);burstBubbles(ox,oy,when,pow,when===at?9:28);
  if(!under)ripple(ox,oy,when,when===at?.82:1.44,1,when===at?tip:mist,when===at?307:412)
 }
 return
}

// Reef Lancer. Trace six sequential eruptions from the fists to the foe,
// then drive a single faceted coral spear through the same line.
if(i===15){
 const cast=pulse(t,282,821,1099,1405),surge=pulse(t,319,813,3079,3904);
 const power=pulse(t,1570,2170,2394,2580);
 const G=150,base=177;
 if(under){
  for(let j=0;j<26;j++){
   const a=mod((t+prng(81+j)*3100)/3174,1);
   const U=-16+392*prng(j+114)+sin(a*TAU+1.72*j)*5;
   const V=170-202*a;
   mote(U,V,1.09+prng(j)*1.73,surge*sin(PI*a)*.6,mintWater)
  }
  glow(cx,cy,74*z,shellPink,cast*.51);
  for(let j=0;j<3;j++){
   const h=mod((t-305)/912+j/3,1),r=68-55*h;
   ring(x,149,r*z,r*.19*z,col(j===1?mintWater:iceWhite,sin(h*PI)*cast),1.94-.87*h,h*4+j,h*4+j+4.9)
  }
  for(let d of [-1,1]){
    const v=R(t,401,978);
    plume(f=>[x+d*(36+28*f+25*sin(PI*f)),151-v*(112*f+4*f*sin(11*f+t*.006))],16,cast,t*.003+d,deepBlue,brine,mintWater)
  }
 }
 tipShine(cast*.91+power*.8);
 for(let j=0;j<2;j++){
  const xx=j?rx:fx,yy=j?ry:fy;
  if(!under)local(xx,yy,Math.max(cast*.72,power),()=>{
   glow(0,0,18,shellPink,.37);
   ring(0,0,12,12,hot,1.4,j+t*.01,4+j+t*.01);
   star(0,0,9,1,iceWhite,t*.002)
  },z)
 }
 // The hands plant. A submerged current lights from right to left.
 const plant=poseAtTime(15,1250,rad),start=(plant.fx+plant.rx)*.5;
 wash(start,G,1250,1.23,578);jets(start,G,1250,1.18,23,-.3);
 splitFloor(start,G,1250,.74);concussion(start,G,1250,.72,347);
 if(under){
  const v=R(t,1212,2166),a=pulse(t,1212,1390,2331,2861);
  const E=mix(start,84,v);
  plume(q=>[mix(E,start,q),149+4*sin(q*13+t*.012)],7,a,t*.009,coralInk,shellPink,roseL);
  glow(E,142,37,mintWater,a*.92)
 }
 for(let n=0;n<6;n++){
  const at=1250+184*n,U=mix(start-1,104,n/5),V=150+2*sin(n*2.7);
  const amt=R(t,at,at+247),a=pulse(t,at,at+41,2582+65*n,2883+65*n);
  const h=26+10.55*n;
  if(under){
    elkhorn(U,V,h,amt,a,-.27-.041*n,n,.88);
    elkhorn(U+3,V,h*.66,R(t,at+50,at+307),a*.94,.25+.03*n,n+1,.85);
    if(amt>0&&amt<1)star(U-.26*h*amt,V-h*amt,10,1-amt,white,t*.004)
  }else{
    elkhorn(U+4,V+3,h*.56,amt,a,-.22,n,.92)
  }
  debris(U,V-2,at,.49+n*.045,155,9,345);
  plumeBubbles(U,V-8,at,638,.7+n*.05,8,-18,73);
  wash(U,V,at,.57,347,false)
 }
 const onset=R(t,2110,2356),q=R(t,2288,2600);
 const pin=pulse(t,2250,2330,2777,2950),K=pulse(t,2250,2401,2508,2756);
 const rot=-1.032+.257*R(t,2440,2616);
 const length=17*onset+155*q;
 const xx=base+sin(rot)*length,yy=G-cos(rot)*length;
 if(under){
  glow(base,139,49,roseL,pulse(t,2054,2292,2438,2742)*.75);
  for(let j=0;j<3;j++) {
   const phase=mod(t/434+j/3,1);
   ring(base,150,(1-phase)*34,9*(1-phase),col(iceWhite,pulse(t,2154,2224,2480,2575)*sin(PI*phase)),1.66)
  }
 }
 if(!under){
  const shaft=rad?'#e20f70':'#037c9e',facet=rad?'#ff5fbd':'#32ebdc',core=rad?'#ffccf6':'#c4fffb';
  local(base,G,pin,()=>{
   // Long cut crystal with an ivory spine and paired red coral barbs.
   g.scale(.71+.31*q,Math.max(.012,length/170));
   const blade='M-7 0L-10 -36L-17 -51L-8 -47L-10 -77L-18 -88L-11 -87L-15 -119L-6 -141L0 -170L7 -142L16 -116L11 -85L19 -87L8 -73L7 -46L14 -52L9 -31L7 0Z';
   path(blade,shaft,seaInk,2.5);path(blade,null,iceWhite,1);
   path('M-4 0L-7 -76L-12 -106L-9 -125L0 -167L4 -133L12 -116L5 -79L3 -3Z',facet);
   path('M-1 0L-3 -71L-12 -114L-2 -99L0 -164L3 -115L10 -121L3 -75L2 -4Z',core);
   path('M0 -163L-1 -86L2 -101L1 -69L-1 -20L-5 -87L-13 -119L-6 -110Z',white);
   for(let d of [-1,1]){
     g.save();g.scale(d,1);
     const branch='M2 -15L15 -44L18 -65L28 -83L35 -115L28 -104L26 -124L18 -85L16 -94L6 -61Z';
     path(branch,pinkShade,coralInk,1.7);
     path('M5 -28L15 -64L23 -83L26 -115L27 -100L33 -110L23 -78L19 -72L12 -49Z',shellPink);
     path('M8 -43L15 -77L17 -75L24 -100L22 -80L27 -83Z',roseL);
     path('M23 -66L30 -83L36 -88L45 -115L40 -92L45 -93L37 -81L32 -79Z',mintWater,white,.69);
     g.restore();
   }
   path('M-5 -56L0 -76L5 -56L0 -41Z',seaInk,white,1);
   path('M-3 -56L0 -69L3 -56L0 -48Z',gold);
   gleam(0,-169,1,1.31);
  },1,rot);
  if(pin>.02)for(let d of [-1,1]){
    plume(v=>[mix(base,xx,v)+cos(rot)*sin(v*10+t*.01)*21*d*sin(PI*v),mix(G,yy,v)+sin(rot)*sin(v*10+t*.01)*21*d*sin(PI*v)],6.6,pin*.83,d+t*.005,deepBlue,mintWater,white);
  }
  star(96,102,49,pulse(t,2413,2453,2463,2554),iceWhite,.28);
 }
 if(pin>.05)glow(xx,yy,31,mintWater,K*.68);
 jets(base,150,2306,1.4,19,-.53);concussion(base,150,2311,1.05,478);
 hit(96,101,2440,1.46);ripple(96,101,2440,1.54,.91,mistBlue,459);
 debris(96,99,2440,1.08,155,15,540);
 spray(94,98,2440,1.46,27,-.26,610);
 for(let j=0;j<4;j++){
   const d=48+j*36,T=2820+39*j;
   const X=base-.70*d,Y=G-.70*d;
   fragments(X,Y,T,1.04,8);plumeBubbles(X,Y,T,655,.71,9,-13,50);
   if(!under)star(X,Y,15,pulse(t,T-28,T+6,T+27,T+147),white,t*.003);
 }
 wash(115,151,2902,1.21,648,false);
 if(!under)for(let h=0;h<3;h++){
   const u=(t-3398-h*53)/353;
   if(u>=0&&u<1){const origin=poseAtTime(i,3398+h*53,rad);ring(origin.hx,origin.hy,12+42*u,13+42*u,col(mintWater,(1-u)*.78),1.99,2.67,4.09)}
 }
 return
}

// Punch trails follow an arc into the glove. Only crossing strikes draw an X.
const A=beats[i][0];
function fist(U,V,at,r=1,ang=0,sp=1){
 const f=(t-at+112)/378,glint=pulse(f,0,.281,.396,.78),thump=(t-at)/287;
 const glove=rad?'#ff69bc':'#ff897c';
 if(!under){
   local(U,V,glint,()=>{
    for(let j=-1;j<2;j++){
     const w=8+j*1.8,dx=49+4*j;
     const ramp=g.createLinearGradient(-9,0,58,0);
     ramp.addColorStop(0,j===1?glove:light);ramp.addColorStop(.22,j===1?shellPink:fire);ramp.addColorStop(1,col(edge,0));
     local(0,0,1,()=>{
      path('M-8 -3Q10 -18 64 -8Q21 -9 -7 6Z',ramp);
      path('M-10 -3Q10 -18 59 -10Q1 -13 -10 2Z',white)
     },1,j*.15)
    }
    for(let j=0;j<2;j++){
     const a=j===1?1:-1;
     spark(22,17*a,PI-a*.13,48,1.1,hot,.88);
    }
   },.78*r,ang);
   if(thump>=0&&thump<1){
    const w=1-(1-thump)**3;
    local(U,V,(1-thump)**.8,()=>{
     g.scale(.86,1);
     for(let j=0;j<8;j++){
      const th=.04+TAU*j/8,n=prng(j+98);
      const r=9+n*17;
      local(cos(th)*w*r,sin(th)*w*r,1,()=>{
       path('M-7 -2L9 -2L21 0L11 1L13 3L-7 1Z',j%2?glove:light);
       path('M-12 0L6 -1L17 0L11 1L2 1Z',white)
      },(.46+.52*n)*(1-thump*.7),th)
     }
     ring(0,0,9+26*w,10+28*w,mistBlue,1.8-1.2*w,.41,3.79);
     ring(0,0,13+27*w,14+29*w,roseL,1,3.9,5.79)
    },r,ang)
   }
 }
 hit(U,V,at,r*.89);jets(U,V,at,r*.77*sp,12,-.47);
}
function concussion(U,V,at,r=1,duration=400){
 const u=(t-at)/duration;
 if(u<0||u>=1)return;
 const d=1-(1-u)**3;
 local(U,V,(1-u)**.75,()=>{
  for(let j=0;j<2;j++){
   const h=j===0?1:.72;
   const v=j?roseL:iceWhite;
   ring(0,0,h*(5+75*d),h*(4+16*d),v,2.41*(1-u)+.17,under?PI:0,under?TAU:PI);
   ring(0,0,h*(5+73*d),h*(4+16*d),j?shellPink:brine,1.06,under?PI:0,under?TAU:PI)
  }
 },r)
}
if(i===1){
 wind(541,786,.72,145);tipShine(pulse(t,351,451,502,631),1);
 const a=pulse(t,671,787,824,1064);
 if(!under&&a>0){
   const u=R(t,663,896),L=139-u*52;
   plume(q=>[L+74*q,105+q*15+sin(q*PI)*12-11*u],13,a,t*.009,coralInk,shellPink,roseL);
   plume(q=>[L+3+68*q,112+q*15+sin(q*PI)*11-11*u],5,a,t*.008,edge,mintWater,white)
 }
 fist(104,95,800,.95,.24);
 wash(x,149,1103,.65,363,false);return
}
if(i===3){
 wind(394,548,.41,91);tipShine(pulse(t,446,524,556,632),0);
 if(!under){
  const a=pulse(t,441,562,576,721);
  spark(96,106,PI,79,2.19,iceWhite,a);
  spark(95,95,PI,61,.79,light,a);
  ripple(99,99,A,.71,.45,white,232)
 }
 hit(99,99,A,.79);spray(98,99,A,.71,8,-.61);return
}
if(i===4||i===14){
 const titan=i===14,b=titan?1.42:1;
 wind(A-258,A-33,.87*b);
 tipShine(pulse(t,A-368,A-279,A-212,A-91));
 if(under){
   const a=pulse(t,A-475,A-287,A-35,A+14);
   for(let j=0;j<3;j++)ring(100,149,11+44*(1-R(t,A-455,A))+j*5,6+j,col(j%2?roseL:mintWater,a),1.33)
 }
 if(titan){
   const a=pulse(t,843,1030,1081,1233);
   if(!under)for(let d of [-1,0,1]){
     plume(q=>[110+d*(10+q*36)+q*48,144-116*q],d?8:19,a,t*.008+d,d?deepBlue:coralInk,d?fire:shellPink,mistBlue)
   }
   splitFloor(97,150,A,1.5);
   debris(95,146,A,1.55,150,28,632,true);
   scour(98,149,A,1.46);
 } else {
   debris(110,140,A,.88,151,10,446,true);
   for(const d of [-1,1])if(under)plume(q=>[105+d*17+58*q,144-71*q],11,pulse(t,716,838,872,982),t*.01,deepBlue,brine,white)
 }
 concussion(103,149,A,b,464);
 hit(100,119,A,1.22*b);
 wash(101,151,A,1.26*b,573);
 spray(102,151,A,1.83*b,26,-.18,629);return
}
if(i===5){
 wind(569,850,.64);splitGuard(115,100,A,1.04);
 if(!under){
   const u=C((t-731)/257);
   const a=pulse(t,731,840,886,1058);
   plume(q=>[102+q*41+23*(1-u)-27*sin(q*PI),146-95*u+94*q*u],14,a,t*.01,coralInk,shellPink,roseL);
   plume(q=>[96+q*31+23*(1-u)-23*sin(q*PI),145-99*u+90*q*u],7,a,t*.01,edge,mintWater,white);
 }
 hit(110,91,A,1.19);jets(108,93,A,1.01,20,-.36);
 return
}
if(i===6){
 wind(435,630,.37,92);hit(110,122,A,.71);
 if(!under){
   ripple(112,122,A,.66,1,mistBlue,267);
   for(let j=0;j<3;j++){
     let h=(t-635-j*53)/527;
     if(h<=0||h>=1)continue;
     const Q=v=>[mix(114,cx,v),mix(122,cy,v)-(27-16*j)*sin(PI*v)];
     let a=pulse(h,0,.14,.84,1);
     plume(q=>Q(C(h-q*.38)),6,a,j+t*.015,'#124875','#33fbf6',iceWhite);
     diamond(...Q(h),.77,a,t*.006);
   }
   const a=pulse(t,1057,1170,1299,1488);
   for(let j=0;j<3;j++)diamond(cx-9+9*j,y-p.height-9,.64,a*R(t,1057+64*j,1110+64*j));
   glow(cx,cy,31,aqua,.47*a)
 }
 return
}
if(i===8){
 wind(524,742,.65,139);wind(906,1022,.61,112);
 for(let j=0;j<2;j++){
  const phase=beats[8][j],ax=104,ay=j?110:91;
  const prog=R(t,phase-129,phase+63),d=j?1:-1;
  const a=pulse(t,phase-135,phase,phase+122,phase+338);
  if(!under){
   local(103,101,a,()=>{
     g.scale(1,d);
     // Broad curved forearm wakes cross just above the target.
     const ramp=g.createLinearGradient(-60,0,65,0);
     ramp.addColorStop(0,white);ramp.addColorStop(.23,j?mintWater:roseL);ramp.addColorStop(.61,j?fire:shellPink);ramp.addColorStop(1,col(edge,.01));
     local(0,0,1,()=>{
       path('M-53 -4C-26 -9 7 -5 66 24Q3 12 -44 8Z',ramp);
       path('M-53 -4Q-4 -4 56 22Q6 9 -50 1Z',iceWhite);
       path('M-56 -7Q-16 -15 16 -1Q-27 -9 -56 -7Z',j?mintWater:roseL);
     },.51+.54*prog,.48);
     star(31-65*prog,24-39*prog,8,(1-prog)*.67,white,t*.002)
   })
  }
  fist(ax,ay,phase,j?1.02:.78,d*.54,.68)
 }
 if(!under){
   const a=pulse(t,960,1020,1078,1258);
   for(let d of [1,-1])local(102,102,a,()=>{
     path('M-48 0L-13 -4L17 -2L38 0L6 3L-18 2Z',d===1?roseL:trim);
     path('M-42 0L-5 -1.8L38 0L-10 1Z',white);
   },.87,.62*d)
 }
 wash(x,150,1212,.7,362,false);return
}
if(i===9){
 wind(463,734,1.04,183);
 if(under)for(let j=-2;j<=2;j++){
  let u=(t-460-j*6)/444,xx=mix(280,104,R(u,0,.53));
  plume(q=>[xx+q*150,100+j*(10+q*4)+4*q*sin(6*q+t*.012+j)],j===0?9:2.42,pulse(u,0,.34,.56,1),j,deepBlue,j%2?shellPink:mintWater,white)
 }
 if(!under){
  const a=pulse(t,613,693,733,857);
  spark(72,96,PI,192,1,iceWhite,a);spark(106,103,PI,139,1.41,light,a);
  ripple(103,98,A,.89,.41,hot,267)
 }
 hit(97,101,A,1.1);spray(93,107,A,1.02,21,-.76);wash(x,151,861,.67,431);return
}
if(i===10){
 wind(574,932,.58,176);
 splitGuard(116,103,A,.97);
 fist(107,108,960,.86,0,.44);
 // The reef rises out of the line struck by both fists. The green pip
 // appears only on the post-hit beat, after the Guard has split.
 const wall=pulse(t,929,1120,1370,1622),seal=pulse(t,1065,1155,1367,1527);
 const U=150+4*R(t,1021,1394);
 if(under){
  glow(U,107,60,mintWater,wall*.52);
  for(let j=-2;j<=2;j++){
   elkhorn(U+j*10,151,118-abs(j)*12,R(t,943+39*abs(j),1123+39*abs(j)),wall,.094*j,j+7,.84);
  }
 }
 if(!under){
  local(U,102,seal,()=>{
   const c=g.createLinearGradient(-20,-34,17,44);
   c.addColorStop(0,col(mistBlue,.49));c.addColorStop(.47,col(deepBlue,.52));c.addColorStop(1,col(seaInk,.81));
   path('M0 -44L23 -31L21 8Q16 36 0 48Q-15 37 -21 11L-24 -31Z',c,seaInk,3.1);
   path('M0 -44L23 -31L21 8Q16 36 0 48Q-15 37 -21 11L-24 -31Z',null,mintWater,1.82);
   path('M0 -40L20 -29L18 6Q14 32 0 43Q-13 30 -18 8L-20 -29Z',null,iceWhite,.94);
   path('M0 -39L20 -29L18 6Q14 32 0 42Z',col(mintWater,.31));
   path('M0 -24L11 -9L6 -2L0 -9L-7 -2L-11 -9Z M0 -4L10 7L5 15L0 8L-5 15L-10 7Z',white,seaInk,.84);
   gleam(0,-44,seal,1.14)
  },.63);
  for(let j=-2;j<=2;j++)elkhorn(U+j*11,151+(j%2)*2,43-abs(j)*5,R(t,1030+j*34,1198+j*34),wall,.24*j,j+12,.95);
  const a=pulse(t,1219,1358,1507,1748),v=R(t,1220,1670);
  local(x+40*z,y-p.height*.78-13*v,a,()=>{
   glow(0,0,19,mintWater,.85);
   path('M0 -10L10 -6L8 4L0 11L-8 4L-10 -6Z',seaInk,white,1.15);
   path('M-8 -2L0 -8L8 -2L7 3L0 -2L-7 3Z',mintWater);
   path('M-6 -12L0 -18L6 -12L0 -15Z',white)
  },z)
 }
 for(let q of [0,1])plumeBubbles(133+q*27,147,947+132*q,679,1.1,13,8,87);
 wash(U,151,989,.92,483,false);return
}
if(i===12){
 wind(476,918,.93,162);
 fist(104,106,900,1.09,0,1);
 if(!under)for(let side of [-1,1]){
  const a=pulse(t,561,794,911,1018);
  plume(q=>[fx+5+122*q,fy+side*(9+15*q)+4*sin(q*9+t*.007)],7.9,a,side+t*.008,coralInk,shellPink,roseL)
 }
 for(let j=-3;j<=3;j++){
  if(under!==(j%2===0))continue;
  const U=98+j*15,T=1141+abs(j)*23;
  elkhorn(U,150,under?80-abs(j)*9:52-abs(j)*5,R(t,T,T+144),pulse(t,T,T+70,1441+16*j,1735+14*j),j*.145,j+10,.77)
 }
 splitFloor(96,150,1176,.89);hit(96,119,1220,1.05);
 wash(96,150,1181,1.18,486);jets(97,148,1161,1.38,21);
 debris(97,124,1241,.72,152,14,469);
 return
}
if(i===21){
 // A single two-fist slam. Launch and descent converge into one contact.
 const up=pulse(t,326,626,761,1049),drop=pulse(t,790,988,1040,1176);
 awakening(up);tipShine(up*.89);
 wind(566,1008,.81,144);
 if(under){
   const a=pulse(t,349,678,1016,1111),p=R(t,440,1047);
   for(let j=0;j<3;j++)ring(114,149,12+64*(1-p)+j*6,6+11*(1-p)+j*1.2,col(j===1?roseL:hot,a),1.71,j*1.4+.006*t,j*1.4+.006*t+5.2)
 }
 const base=poseAtTime(21,1060,rad);
 const impactX=(base.fx+base.rx)/2;
 for(let hand=0;hand<2;hand++){
  const u=hand?rx:fx,v=hand?ry:fy,b=hand?1:-1;
  const a=pulse(t,418,580,893,1031);
  if(!under&&a>0){
   local(u,v,a,()=>{
    glow(0,0,20,hand?mintWater:shellPink,.37);
    ring(0,0,14*z,14*z,hand?mintWater:roseL,1.91,t*.014,t*.014+4.81);
    ring(0,0,16*z,16*z,white,.93,-t*.019,3.04-t*.019)
   })
  }
  if(drop>0&&under){
   let v=R(t,807,1055);
   const Cx=impactX+12*b;
   plume(q=>[Cx+57*q+33*(1-v)+15*b*q,C(1-q)*108*v+38-39*q],16,drop,t*.008,hand?edge:coralInk,hand?fire:shellPink,hand?light:roseL)
  }
 }
 if(!under){
   const q=pulse(t,1043,1067,1089,1245);
   local(impactX-3,148,q,()=>{
    glow(0,-4,59,roseL,.94);
    path('M-69 2L-31 -5L-56 -22L-23 -13L-29 -51L-7 -19L-2 -52L8 -18L39 -40L22 -11L65 -19L31 -3L76 3Z',col(roseL,.89));
    path('M-52 1L-18 -4L-41 -15L-19 -9L-21 -34L-4 -8L4 -29L7 -9L24 -21L12 -6L58 1Z',white)
   })
 }
 splitFloor(impactX,149,1058,1.56);
 concussion(impactX,150,1060,1.47,486);
 hit(107,134,1060,1.53);wash(impactX,151,1060,1.25,561);
 jets(impactX-3,147,1060,1.67,23,-.26);
 debris(impactX,149,1060,1.34,154,26,562,true);
 scour(99,151,1179,1.1);
 if(under)for(let j=-1;j<=1;j++) {
  const a=pulse(t,1178,1235,1292,1514);
  bolt(impactX,151,40+14*prng(41+j),150+17*j,13+j,shellPink,1.22,a)
 }
 return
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
