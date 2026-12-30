// Reefrazor • Standard and Radiant battle animation
window.ScanbornRemakes.register('Reefrazor', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Stance","rect":[0,0,448,315],"pad":5,"width":145,"height":89,"hand":[-71.05,-35.6],"tip":[28.999999999999993,-80.10000000000001],"core":[-4.35,-42.72],"crest":[-27.55,-30.259999999999998]},
  {"src":"std1","name":"Inhale","rect":[448,0,432,316],"pad":5,"width":145,"height":92,"hand":[-71.05,-56.12],"tip":[33.349999999999994,-82.8],"core":[-4.35,-44.16],"crest":[-27.55,-45.08]},
  {"src":"std1","name":"Exhale","rect":[880,0,494,278],"pad":5,"width":145,"height":84,"hand":[-71.05,-31.92],"tip":[20.3,-82.32],"core":[-4.35,-40.32],"crest":[-31.899999999999995,-30.24]},
  {"src":"std1","name":"Crouch","rect":[0,316,476,281],"pad":5,"width":142,"height":74,"hand":[-69.58,-14.799999999999997],"tip":[19.880000000000003,-65.12],"core":[-4.26,-35.519999999999996],"crest":[-28.400000000000002,-15.539999999999997]},
  {"src":"std1","name":"Twist","rect":[476,316,405,297],"pad":5,"width":137,"height":91,"hand":[-67.13,-85.53999999999999],"tip":[24.660000000000007,-81.9],"core":[-4.109999999999999,-43.68],"crest":[-36.99,-60.059999999999995]},
  {"src":"std1","name":"Sprint","rect":[881,316,495,291],"pad":5,"width":151,"height":86,"hand":[-73.99,-41.28],"tip":[21.14,-73.1],"core":[-4.53,-41.28],"crest":[-33.22,-33.54]},
  {"src":"std1","name":"Sweep","rect":[0,613,468,324],"pad":5,"width":143,"height":88,"hand":[-70.07,-5.280000000000005],"tip":[10.009999999999993,-72.16000000000001],"core":[-4.29,-42.239999999999995],"crest":[-28.6,-19.36]},
  {"src":"std1","name":"Jab","rect":[468,613,478,322],"pad":5,"width":151,"height":87,"hand":[-73.99,-43.5],"tip":[25.670000000000005,-74.82],"core":[-4.53,-41.76],"crest":[-33.22,-35.67]},
  {"src":"std1","name":"Low cut","rect":[946,613,509,328],"pad":5,"width":142,"height":78,"hand":[-69.58,-8.579999999999998],"tip":[18.46,-54.599999999999994],"core":[-4.26,-37.44],"crest":[-29.820000000000004,-14.040000000000004]},
  {"src":"std2","name":"Coil","rect":[0,0,466,279],"pad":5,"width":140,"height":74,"hand":[-68.6,-25.9],"tip":[26.599999999999994,-62.9],"core":[-4.2,-35.519999999999996],"crest":[-26.6,-22.940000000000005]},
  {"src":"std2","name":"Ascend","rect":[466,0,427,319],"pad":5,"width":134,"height":100,"hand":[-65.66,-99],"tip":[28.139999999999993,-88],"core":[-4.02,-48],"crest":[-32.16,-71]},
  {"src":"std2","name":"Dash","rect":[893,0,535,201],"pad":5,"width":169,"height":65,"hand":[-82.81,-31.849999999999998],"tip":[16.899999999999995,-64.35],"core":[-5.069999999999999,-31.2],"crest":[-43.940000000000005,-24.7]},
  {"src":"std2","name":"Dive","rect":[0,319,383,323],"pad":5,"width":133,"height":101,"hand":[-65.17,-4.040000000000004],"tip":[19.950000000000003,-84.84],"core":[-3.9899999999999998,-48.48],"crest":[-21.279999999999998,-22.22]},
  {"src":"std2","name":"Skid","rect":[383,319,491,231],"pad":5,"width":150,"height":71,"hand":[-73.5,-29.820000000000004],"tip":[22.500000000000004,-58.93],"core":[-4.5,-34.08],"crest":[-31.500000000000004,-20.590000000000003]},
  {"src":"std2","name":"Apex","rect":[874,319,411,238],"pad":5,"width":145,"height":86,"hand":[-71.05,-80.83999999999999],"tip":[34.8,-81.7],"core":[-4.35,-41.28],"crest":[-30.450000000000003,-58.48]},
  {"src":"std2","name":"Upcut","rect":[0,642,368,349],"pad":5,"width":132,"height":114,"hand":[-64.67999999999999,-112.86],"tip":[30.36,-93.48],"core":[-3.96,-54.72],"crest":[-30.36,-82.08]},
  {"src":"std2","name":"Crash","rect":[368,642,431,320],"pad":5,"width":138,"height":94,"hand":[-67.62,-2.8200000000000025],"tip":[12.419999999999996,-76.14],"core":[-4.14,-45.12],"crest":[-26.22,-17.859999999999996]},
  {"src":"std2","name":"Thrust","rect":[799,642,567,169],"pad":5,"width":178,"height":60,"hand":[-87.22,-22.8],"tip":[17.799999999999997,-58.199999999999996],"core":[-5.34,-28.799999999999997],"crest":[-46.28,-16.8]},
  {"src":"std3","name":"Focus","rect":[0,0,424,293],"pad":5,"width":146,"height":90,"hand":[-71.53999999999999,-42.3],"tip":[23.360000000000003,-79.2],"core":[-4.38,-43.199999999999996],"crest":[-26.279999999999998,-37.800000000000004]},
  {"src":"std3","name":"Gather","rect":[424,0,391,286],"pad":5,"width":136,"height":95,"hand":[-66.64,-86.45],"tip":[32.64,-90.25],"core":[-4.08,-45.6],"crest":[-29.919999999999995,-60.800000000000004]},
  {"src":"std3","name":"Blast","rect":[815,0,502,292],"pad":5,"width":149,"height":89,"hand":[-73.01,-53.4],"tip":[22.350000000000005,-78.32000000000001],"core":[-4.47,-42.72],"crest":[-31.290000000000003,-40.05]},
  {"src":"std3","name":"Guard","rect":[0,293,379,294],"pad":5,"width":133,"height":90,"hand":[-65.17,-72],"tip":[17.29,-77.4],"core":[-3.9899999999999998,-43.199999999999996],"crest":[-30.589999999999996,-36.900000000000006]},
  {"src":"std3","name":"Brace","rect":[379,293,453,293],"pad":5,"width":143,"height":76,"hand":[-70.07,-15.199999999999996],"tip":[17.16,-65.36],"core":[-4.29,-36.48],"crest":[-34.32,-19]},
  {"src":"std3","name":"Summon","rect":[832,293,389,318],"pad":5,"width":134,"height":108,"hand":[-50.92,-106.92],"tip":[33.5,-92.88],"core":[-4.02,-51.839999999999996],"crest":[-26.8,-73.44]},
  {"src":"std3","name":"Aim","rect":[0,611,459,269],"pad":5,"width":157,"height":82,"hand":[-76.92999999999999,-38.54],"tip":[23.550000000000004,-69.7],"core":[-4.71,-39.36],"crest":[-29.830000000000002,-30.34]},
  {"src":"std3","name":"Recoil","rect":[459,611,376,305],"pad":5,"width":133,"height":99,"hand":[-65.17,-97.02],"tip":[34.58,-85.14],"core":[-3.9899999999999998,-47.519999999999996],"crest":[-21.279999999999998,-75.24]},
  {"src":"std3","name":"Weaken","rect":[835,611,493,205],"pad":5,"width":147,"height":67,"hand":[-72.03,-13.399999999999997],"tip":[11.759999999999994,-65.66],"core":[-4.41,-32.16],"crest":[-32.339999999999996,-18.09]},
  {"src":"std4","name":"Recover","rect":[0,0,460,296],"pad":5,"width":146,"height":81,"hand":[-71.53999999999999,-29.97],"tip":[30.659999999999997,-80.19],"core":[-4.38,-38.879999999999995],"crest":[-26.279999999999998,-31.59]},
  {"src":"std4","name":"Poise","rect":[460,0,443,311],"pad":5,"width":143,"height":96,"hand":[-70.07,-56.64000000000001],"tip":[22.880000000000006,-95.03999999999999],"core":[-4.29,-46.08],"crest":[-28.6,-46.08]},
  {"src":"std4","name":"Lift","rect":[903,0,406,313],"pad":5,"width":132,"height":104,"hand":[-62.04,-95.68],"tip":[29.039999999999996,-101.92],"core":[-3.96,-49.92],"crest":[-33,-74.88]},
  {"src":"std4","name":"Triumph","rect":[0,313,396,291],"pad":5,"width":148,"height":110,"hand":[-72.52,-103.39999999999999],"tip":[29.599999999999994,-107.8],"core":[-4.4399999999999995,-52.8],"crest":[-37,-81.4]},
  {"src":"std4","name":"Cross","rect":[396,313,470,309],"pad":5,"width":143,"height":86,"hand":[-70.07,-15.480000000000004],"tip":[21.450000000000003,-78.26],"core":[-4.29,-41.28],"crest":[-28.6,-31.82]},
  {"src":"std4","name":"Roar","rect":[866,313,386,336],"pad":5,"width":140,"height":104,"hand":[-65.8,-101.92],"tip":[32.199999999999996,-96.72],"core":[-4.2,-49.92],"crest":[-33.6,-76.96]},
  {"src":"std4","name":"Stagger","rect":[0,649,484,299],"pad":5,"width":142,"height":74,"hand":[-69.58,-28.12],"tip":[14.199999999999998,-73.26],"core":[-4.26,-35.519999999999996],"crest":[-32.66,-29.6]},
  {"src":"std4","name":"Kneel","rect":[484,649,480,220],"pad":5,"width":148,"height":62,"hand":[-72.52,-8.680000000000001],"tip":[16.279999999999998,-60.76],"core":[-4.4399999999999995,-29.759999999999998],"crest":[-35.519999999999996,-13.019999999999998]},
  {"src":"std4","name":"Fallen","rect":[964,649,508,188],"pad":5,"width":160,"height":48,"hand":[-78.4,-4.799999999999999],"tip":[15.999999999999996,-47.519999999999996],"core":[-4.8,-23.04],"crest":[-43.2,-7.200000000000001]}
],rad:[
  {"src":"rad1","name":"Stance","rect":[0,0,468,269],"pad":5,"width":174,"height":106.8,"hand":[-85.26,-75.82799999999999],"tip":[45.24,-104.664],"core":[-5.22,-51.263999999999996],"crest":[-33.06,-57.672000000000004]},
  {"src":"rad1","name":"Inhale","rect":[468,0,472,278],"pad":5,"width":174,"height":110.39999999999999,"hand":[-85.26,-83.904],"tip":[48.720000000000006,-107.088],"core":[-5.22,-52.992],"crest":[-29.58,-65.13600000000001]},
  {"src":"rad1","name":"Exhale","rect":[940,0,489,246],"pad":5,"width":174,"height":100.8,"hand":[-85.26,-73.584],"tip":[43.5,-98.78399999999999],"core":[-5.22,-48.384],"crest":[-36.540000000000006,-51.408]},
  {"src":"rad1","name":"Crouch","rect":[0,278,478,220],"pad":5,"width":170.4,"height":88.8,"hand":[-83.496,-39.959999999999994],"tip":[49.41600000000001,-84.36],"core":[-5.112,-42.623999999999995],"crest":[-30.672,-21.311999999999998]},
  {"src":"rad1","name":"Twist","rect":[478,278,411,286],"pad":5,"width":164.4,"height":109.2,"hand":[-80.556,-108.108],"tip":[47.67600000000001,-93.912],"core":[-4.932,-52.416],"crest":[-31.236,-68.796]},
  {"src":"rad1","name":"Sprint","rect":[889,278,475,281],"pad":5,"width":181.2,"height":103.2,"hand":[-88.788,-82.56],"tip":[45.3,-89.784],"core":[-5.435999999999999,-49.536],"crest":[-38.052,-49.536]},
  {"src":"rad1","name":"Sweep","rect":[0,564,486,274],"pad":5,"width":171.6,"height":105.6,"hand":[-84.08399999999999,-14.784],"tip":[37.751999999999995,-96.096],"core":[-5.148,-50.687999999999995],"crest":[-25.740000000000002,-23.231999999999996]},
  {"src":"rad1","name":"Jab","rect":[486,564,493,271],"pad":5,"width":181.2,"height":104.39999999999999,"hand":[-88.788,-65.77199999999999],"tip":[48.924,-97.09199999999998],"core":[-5.435999999999999,-50.111999999999995],"crest":[-38.052,-48.023999999999994]},
  {"src":"rad1","name":"Low cut","rect":[979,564,476,299],"pad":5,"width":170.4,"height":93.6,"hand":[-83.496,-9.359999999999998],"tip":[42.6,-61.77599999999999],"core":[-5.112,-44.928],"crest":[-30.672,-12.168]},
  {"src":"rad2","name":"Coil","rect":[0,0,444,220],"pad":5,"width":168,"height":88.8,"hand":[-82.32,-52.392],"tip":[42,-87.024],"core":[-5.04,-42.623999999999995],"crest":[-31.92,-32.856]},
  {"src":"rad2","name":"Ascend","rect":[444,0,417,284],"pad":5,"width":160.79999999999998,"height":120,"hand":[-78.79199999999999,-117.6],"tip":[28.944000000000006,-103.2],"core":[-4.823999999999999,-57.599999999999994],"crest":[-32.16,-79.19999999999999]},
  {"src":"rad2","name":"Dash","rect":[861,0,497,182],"pad":5,"width":202.79999999999998,"height":78,"hand":[-99.37199999999999,-53.03999999999999],"tip":[30.42,-76.44],"core":[-6.084,-37.44],"crest":[-42.588,-35.879999999999995]},
  {"src":"rad2","name":"Dive","rect":[0,284,419,294],"pad":5,"width":159.6,"height":121.19999999999999,"hand":[-78.204,-16.968],"tip":[22.344,-116.35199999999999],"core":[-4.787999999999999,-58.175999999999995],"crest":[-25.535999999999994,-32.724]},
  {"src":"rad2","name":"Skid","rect":[419,284,470,219],"pad":5,"width":180,"height":85.2,"hand":[-88.2,-54.528000000000006],"tip":[34.19999999999999,-83.496],"core":[-5.3999999999999995,-40.896],"crest":[-36,-33.228]},
  {"src":"rad2","name":"Apex","rect":[889,284,446,253],"pad":5,"width":174,"height":103.2,"hand":[-85.26,-88.752],"tip":[43.5,-98.03999999999999],"core":[-5.22,-49.536],"crest":[-33.06,-65.016]},
  {"src":"rad2","name":"Upcut","rect":[0,578,364,332],"pad":5,"width":158.4,"height":136.79999999999998,"hand":[-77.616,-134.064],"tip":[57.024,-94.39199999999998],"core":[-4.752,-65.66399999999999],"crest":[-30.096,-93.02399999999999]},
  {"src":"rad2","name":"Crash","rect":[364,578,434,292],"pad":5,"width":165.6,"height":112.8,"hand":[-81.14399999999999,-3.384000000000003],"tip":[28.152000000000005,-91.36800000000001],"core":[-4.968,-54.144],"crest":[-18.215999999999998,-15.792000000000002]},
  {"src":"rad2","name":"Thrust","rect":[798,578,512,174],"pad":5,"width":213.6,"height":72,"hand":[-104.664,-38.160000000000004],"tip":[46.99199999999999,-68.39999999999999],"core":[-6.4079999999999995,-34.56],"crest":[-46.99199999999999,-24.479999999999997]},
  {"src":"rad3","name":"Focus","rect":[0,0,459,287],"pad":5,"width":175.2,"height":108,"hand":[-85.848,-83.16],"tip":[31.536000000000005,-106.92],"core":[-5.255999999999999,-51.839999999999996],"crest":[-31.535999999999998,-61.56000000000001]},
  {"src":"rad3","name":"Gather","rect":[459,0,466,288],"pad":5,"width":163.2,"height":114,"hand":[-79.96799999999999,-112.86],"tip":[26.112000000000002,-102.60000000000001],"core":[-4.896,-54.72],"crest":[-32.64,-79.8]},
  {"src":"rad3","name":"Blast","rect":[925,0,496,244],"pad":5,"width":178.79999999999998,"height":106.8,"hand":[-87.612,-86.50800000000001],"tip":[26.82,-105.732],"core":[-5.363999999999999,-51.263999999999996],"crest":[-35.76,-59.80800000000001]},
  {"src":"rad3","name":"Guard","rect":[0,288,408,297],"pad":5,"width":159.6,"height":108,"hand":[-78.204,-104.75999999999999],"tip":[22.344,-100.44],"core":[-4.787999999999999,-51.839999999999996],"crest":[-36.708,-54]},
  {"src":"rad3","name":"Brace","rect":[408,288,479,252],"pad":5,"width":171.6,"height":91.2,"hand":[-84.08399999999999,-54.72],"tip":[24.024,-90.288],"core":[-5.148,-43.775999999999996],"crest":[-32.604,-36.480000000000004]},
  {"src":"rad3","name":"Summon","rect":[887,288,421,339],"pad":5,"width":160.79999999999998,"height":129.6,"hand":[-78.79199999999999,-128.304],"tip":[40.199999999999996,-112.752],"core":[-4.823999999999999,-62.208],"crest":[-32.16,-88.12799999999999]},
  {"src":"rad3","name":"Aim","rect":[0,627,482,249],"pad":5,"width":188.4,"height":98.39999999999999,"hand":[-92.316,-61.992],"tip":[35.79599999999999,-97.416],"core":[-5.652,-47.23199999999999],"crest":[-35.796,-44.279999999999994]},
  {"src":"rad3","name":"Recoil","rect":[482,627,397,332],"pad":5,"width":159.6,"height":118.8,"hand":[-73.416,-117.612],"tip":[46.284000000000006,-99.79199999999999],"core":[-4.787999999999999,-57.023999999999994],"crest":[-30.323999999999998,-87.91199999999999]},
  {"src":"rad3","name":"Weaken","rect":[879,627,497,205],"pad":5,"width":176.4,"height":80.39999999999999,"hand":[-86.436,-24.924000000000003],"tip":[19.404,-79.59599999999999],"core":[-5.292,-38.59199999999999],"crest":[-37.044000000000004,-24.924000000000003]},
  {"src":"rad4","name":"Recover","rect":[0,0,464,256],"pad":5,"width":175.2,"height":97.2,"hand":[-85.848,-50.544000000000004],"tip":[47.304,-96.22800000000001],"core":[-5.255999999999999,-46.656],"crest":[-24.528000000000002,-39.852000000000004]},
  {"src":"rad4","name":"Poise","rect":[464,0,482,272],"pad":5,"width":171.6,"height":115.19999999999999,"hand":[-84.08399999999999,-89.856],"tip":[30.88800000000001,-114.04799999999999],"core":[-5.148,-55.29599999999999],"crest":[-29.171999999999997,-66.816]},
  {"src":"rad4","name":"Lift","rect":[946,0,462,298],"pad":5,"width":158.4,"height":124.8,"hand":[-74.448,-123.55199999999999],"tip":[25.344000000000005,-117.312],"core":[-4.752,-59.903999999999996],"crest":[-26.927999999999997,-92.352]},
  {"src":"rad4","name":"Triumph","rect":[0,298,430,298],"pad":5,"width":177.6,"height":132,"hand":[-87.024,-130.68],"tip":[49.728,-121.44000000000001],"core":[-5.327999999999999,-63.36],"crest":[-30.191999999999997,-95.03999999999999]},
  {"src":"rad4","name":"Cross","rect":[430,298,477,275],"pad":5,"width":171.6,"height":103.2,"hand":[-84.08399999999999,-41.28],"tip":[25.740000000000002,-102.168],"core":[-5.148,-49.536],"crest":[-27.455999999999996,-36.12]},
  {"src":"rad4","name":"Roar","rect":[907,298,407,325],"pad":5,"width":168,"height":124.8,"hand":[-82.32,-123.55199999999999],"tip":[48.720000000000006,-106.08],"core":[-5.04,-59.903999999999996],"crest":[-45.36,-83.61599999999999]},
  {"src":"rad4","name":"Stagger","rect":[0,623,482,258],"pad":5,"width":170.4,"height":88.8,"hand":[-83.496,-39.071999999999996],"tip":[25.560000000000006,-87.91199999999999],"core":[-5.112,-42.623999999999995],"crest":[-28.968,-39.071999999999996]},
  {"src":"rad4","name":"Kneel","rect":[482,623,489,218],"pad":5,"width":177.6,"height":74.39999999999999,"hand":[-87.024,-23.064],"tip":[15.983999999999995,-73.65599999999999],"core":[-5.327999999999999,-35.711999999999996],"crest":[-35.52,-20.087999999999997]},
  {"src":"rad4","name":"Fallen","rect":[971,623,526,170],"pad":5,"width":192,"height":57.599999999999994,"hand":[-94.08,-13.823999999999998],"tip":[17.279999999999994,-57.023999999999994],"core":[-5.76,-27.647999999999996],"crest":[-44.16,-10.943999999999996]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=246,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Reef Razor","ms":1880,"pre":320,"impact":800,"aliases":["Fin Jab","Attack","Physical Attack"]},
  {"i":2,"name":"Reef Tsunami","ms":1760,"pre":320,"impact":960,"aliases":["Brine Shot","Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Reef Rampart","ms":1920,"pre":320,"impact":800,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":["Flash Strike"]},
  {"i":10,"name":"Armoured Undertow","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Coral Rush","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":760,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Sawtooth Surge","ms":4280,"pre":320,"impact":2640,"aliases":[]},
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
const beats={1:[800],2:[960],3:[560],4:[880],5:[840],6:[640],7:[920],8:[800],9:[680],10:[960],11:[640,940],12:[900,1220],13:[760,1080],14:[1080],15:[1280,1720,2640],21:[1060]};
take(0,[0,325,1,746,0,1088,2,1505,0,1944,1,2350,0,2664,2,3187,0,3536,1,3822,0,4133,2,4430,0]);
take(1,[0,235,3,369,4,527,5,694,6,875,31,1005,8,1150,13,1274,5,1433,27,1602,0],[202,0,0],[412,7,0],[552,0,8,.16],[778,0,0,.97],[835,0,0,1],[1040,0,0,.97],[1198,0,0,.77],[1369,0,9,.32],[1481,0,0],[1670,0,0]);
take(2,[0,184,18,323,19,424,23,575,20,870,24,1055,18,1186,27,1336,2,1497,0],[138,0,0],[491,9,0],[615,-9,0],[837,4,0],[1342,0,0]);
take(3,[0,223,18,328,3,424,5,514,7,660,18,780,5,952,27,1144,0],[213,0,0],[342,4,-4],[558,0,-5,.99],[619,0,-3,1],[848,0,1,.15],[1022,3,0],[1151,0,0]);
take(4,[0,229,9,353,10,524,14,702,12,850,16,1000,13,1110,21,1184,10,1310,5,1475,27,1638,0],[215,0,0],[314,7,-8],[590,0,32,.53],[651,0,33,.59],[853,0,-1,1],[915,0,-26,1],[965,0,-24,1],[1052,0,-1,.96],[1134,0,0,.85],[1360,0,9,.19],[1575,0,0]);
take(5,[0,199,18,350,9,502,10,632,11,772,15,964,14,1120,12,1317,13,1484,27,1600,0],[207,0,0],[432,8,-11],[504,0,-3,.09],[646,0,-4,.38],[844,0,5,1],[986,0,23,.96],[1192,0,13,.44],[1466,0,0]);
take(6,[0,203,18,318,3,413,5,545,7,744,6,894,27,1108,18,1306,0],[224,0,0],[369,4,0],[630,0,0,.97],[697,0,0,.99],[941,0,0,.31],[1162,4,0],[1300,0,0]);
take(7,[0,198,18,323,19,547,20,670,24,824,18,1073,28,1203,18,1426,0],[162,0,0],[498,4,6],[689,-11,-2],[904,2,-4],[1353,0,0]);
take(8,[0,188,3,317,21,482,22,623,4,733,31,921,8,1076,22,1240,21,1480,27,1661,28,1774,0],[189,0,0],[375,4,0],[527,0,0,.19],[656,0,0,.37],[794,0,0,1.04],[897,0,0,1],[1069,0,0,.81],[1225,0,0,.46],[1485,0,0],[1763,0,0]);
take(9,[0,234,18,344,9,470,5,547,11,632,11,769,8,875,13,1014,3,1131,5,1267,1,1448,0],[273,0,0],[449,9,0],[553,0,-7,.2],[677,0,8,1.08],[802,0,0,1],[909,0,-9,.91],[1117,0,-9,.67],[1294,3,1],[1412,0,0]);
take(10,[0,208,18,351,3,501,5,616,11,792,8,874,6,1036,31,1166,13,1295,5,1439,27,1588,28,1695,0],[201,0,0],[408,9,0],[554,0,5,.18],[706,0,11,.57],[796,0,0,.83],[918,0,0,1.02],[1116,0,0,1.03],[1248,0,0,.79],[1357,0,6,.42],[1513,0,0],[1661,0,0]);
take(11,[0,209,18,303,24,425,20,546,23,629,19,735,20,982,23,1116,28,1274,2,1399,0],[226,0,0],[431,-9,4],[678,7,0],[861,-10,-5],[998,8,5],[1301,0,0]);
take(12,[0,217,9,348,4,483,5,603,11,731,5,827,7,1001,4,1135,6,1319,13,1477,5,1640,27,1848,0],[180,0,0],[423,10,0],[618,0,9,.46],[891,0,0,1],[1020,0,0,.87],[1119,0,10,.74],[1214,0,0,.84],[1346,0,0,.72],[1543,0,8,.18],[1797,0,0]);
take(13,[0,241,18,382,19,493,23,626,19,730,20,867,24,986,20,1141,18,1296,3,1453,27,1585,0],[252,0,0],[443,7,4],[615,-7,2],[835,6,-2],[1056,-11,0],[1231,3,2],[1479,0,0]);
take(14,[0,187,3,302,9,465,10,658,14,817,12,956,12,1046,16,1215,9,1358,21,1475,13,1614,5,1733,27,1853,0],[209,0,0],[422,6,-8],[718,0,54,.72],[790,0,56,.78],[899,0,32,.92],[1074,0,0,1],[1143,0,0,1],[1200,0,-28,1],[1270,0,-24,.91],[1355,0,-1,.82],[1505,0,4,.59],[1733,0,0]);
take(15,[0,203,18,408,19,605,3,743,5,878,11,1034,4,1166,6,1381,31,1478,8,1612,15,1808,14,1939,12,2056,13,2171,9,2326,5,2439,11,2545,17,2863,8,3026,13,3203,27,3416,32,3682,28,3902,1,4060,0],[173,0,0],[577,6,0],[733,0,4,.04],[890,0,18,.26],[1044,0,34,.69],[1177,0,17,.93],[1288,0,6,1.04],[1396,0,0,1.04],[1501,0,0,.79],[1607,0,0,.90],[1720,0,4,1.04],[1878,0,27,.61],[2054,0,0,.15],[2225,12,0],[2340,6,2,.07],[2457,0,12,.31],[2589,0,10,.88],[2653,0,9,1.12],[2762,0,8,1.14],[2881,0,0,1],[3063,0,0,.64],[3211,0,0,.10],[3330,0,0],[4000,0,0]);
take(16,[0,318,3,472,21,855,22,1137,21,1443,3,1609,27,1783,0],[240,0,0],[554,-7,-6],[1125,-5,-8],[1608,0,0]);
take(17,[0,371,1,498,18,634,25,848,26,1035,27,1265,3,1409,0],[589,0,0],[737,19,4],[923,15,-13],[1105,4,-9],[1371,0,0]);
take(18,[0,242,26,406,18,592,19,722,28,974,23,1208,29,1432,28,1616,1,1790,0],[295,0,-8],[626,0,-4],[1049,0,5],[1317,0,6],[1695,0,0]);
take(19,[0,243,3,379,19,549,29,762,23,1042,32,1342,9,1536,10,1677,30,1962,29,2105,13,2281,27,2427,32,2612,29,2796,28],[224,0,0],[1294,0,0],[1483,0,0],[1707,0,29],[1815,0,32],[1920,0,29],[2090,0,0],[2413,0,0],[2778,0,0]);
take(20,[0,265,25,477,26,703,33,1072,34,1589,35],[206,0,0],[418,14,6],[707,5,0],[1219,-3,0],[1499,-6,0],[1672,-9,0]);
take(21,[0,189,18,313,4,496,3,629,9,727,5,850,11,983,17,1219,8,1326,13,1422,5,1516,27,1621,0],[192,0,0],[385,5,0],[615,11,0],[754,0,3,.13],[891,0,9,.51],[1011,0,12,.91],[1076,0,13,1.13],[1175,0,7,1.12],[1252,0,0,1.01],[1355,0,0,.77],[1452,0,7,.31],[1538,0,0],[1641,0,0]);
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
 const range=({1:70,3:77,4:65,5:71,6:79,8:70,9:76,10:67,12:73,14:62,15:68,21:74}[i]??69);
 let x=mix(X+dx,102+range*z,f);
 if(i===0)x+=z*(rad?[0,1.6,4.8]:[0,1.7,5.4])[k];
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
  ct.fillStyle=q.rad?'#ff5a338c':'#69deffad';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad,k}=s;
 if(!clean){
   const loss=i===20?R(t,908,1640):0,spread=66+loss*12;
   pool(g,x+6*z,ground-1,spread*z,7.6*z,.86-.65*C(lift/67));
   if(i===9&&t>432&&t<911){speedEcho(g,s,118,.2);speedEcho(g,s,77,.32);speedEcho(g,s,42,.47)}
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 if(i===0)return idleDraw(g,s,dw,dh);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}

// Masks follow the outline at a natural plate joint. Both fins pivot on
// the same rigid cel, leaving the feet and the outline of the spine alone.
const fins=[
 [
 [[89,59,'M75 0H104V70L90 69L86 61L83 52L86 46L75 42L70 35L72 10Z'],[56,36,'M44 39L48 35L55 30L55 35L62 35L68 32L74 7L69 -2H44Z']],
 [[86,56,'M76 -2H103V65L89 66L86 59L82 50L75 44L70 37L71 12Z'],[54,31,'M44 30L50 26L56 24L55 30L60 31L64 31L75 11V-3H44Z']],
 [[82,57,'M77 -2H104V67L83 65L80 56L77 48L70 43L69 31L69 13Z'],[51,30,'M38 29L44 27L49 23L49 28L56 29L61 27L69 5V-2H37Z']]
 ],
 [
 [[84,56,'M84 -2H104V74L83 69L81 61L79 54L77 46L68 43L71 33L79 20Z'],[60,31,'M47 26L52 27L55 29L60 31L65 35L69 38L74 17L81 -3H46Z']],
 [[84,56,'M84 -2H104V74L82 68L80 61L79 54L77 46L70 38L74 22Z'],[60,30,'M47 23L51 24L56 27L60 31L65 35L69 38L74 15L82 -3H46Z']],
 [[80,60,'M83 -2H104V75L79 75L76 65L74 57L71 48L64 39L69 27L76 25Z'],[57,30,'M46 27L51 28L56 31L61 35L65 39L68 18L76 -3H45Z']]
 ]
];
const layers=new Map();
function idleDraw(g,s,dw,dh){
 const {rad,k,t,p,x,y}=s,[,,w,h]=p.rect,d=p.pad;
 if(!layers.has(p)){
  const main=mkcanvas(w,h),base=main.getContext('2d');
  base.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);
  base.globalCompositeOperation='destination-out';
  base.translate(d,d);base.scale((w-2*d)/100,(h-2*d)/100);
  const finsOnly=fins[+rad][k].map(([ax,ay,outline],part)=>{
   const img=mkcanvas(w,h),fg=img.getContext('2d'),path=new Path2D(outline);
   fg.save();fg.translate(d,d);fg.scale((w-2*d)/100,(h-2*d)/100);fg.clip(path);
   fg.resetTransform();fg.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);fg.restore();
   base.save();base.translate(part?0:1.1,part?-1.42:-.46);base.fill(path);base.restore();
   return [ax*p.width/100,ay*p.height/100,img]
  });
  layers.set(p,{main,finsOnly})
 }
 const {main,finsOnly}=layers.get(p),f=t*TAU/4600;
 const draw=img=>g.drawImage(img,-d*dw,-d*dh,w*dw,h*dh);
 g.save();g.translate(x-p.width*.5,y-p.height);
 for(let [part,[ax,ay,img]] of finsOnly.entries()){
  const angle=part?.042*sin(f*3-.44)+.028*sin(f*6):.091*sin(f*2-.6)-.036*sin(f*3);
  g.save();g.translate(ax,ay);g.rotate(angle);g.translate(-ax,-ay);draw(img);g.restore();
 }
 draw(main);g.restore()
}

const palettes=[['#ffffff','#edffff','#89f3ff','#12beff','#046e9b','#0c234c'],['#ffffff','#fff5d9','#ffdc76','#ff5451','#c52a29','#440d39']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#69ecff':'#a2ffed',alloy=rad?'#fff2da':'#cbdffa',gold='#ffdf7e';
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

const mintWater='#80f6ff',roseL=rad?'#fff5a6':'#e1f7ff',coralInk=rad?'#852013':'#133758',shellPink=rad?'#ffc53f':'#669ec3';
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
   gleam(fx,fy,a*.74,.36*z);gleam(rx,ry,b*.87,.39*z);
   star(x+18*z,y-p.height*.86,7*z,c*.87,white,.21)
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
 if(!under){slash(236,107,at,.82,.87);hit(236,107,at,.78)}
 spray(236,107,at,.78,12,.33);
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
    surfPike(x+side*(44+n*14),151,77-n*17,R(t,delay,delay+347),a*.86,side*(.34+n*.14),n);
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

// Reefrazor's water is pulled past the mouth and blade. Detached projectiles
// use the release frame permanently, even as the next pose comes into view.
if(i===2||i===7||i===11||i===13){
 const ox=96,oy=103,azure='#0698e5',mint='#56fcf3',sky='#abfbff',foam='#faffff',abyss='#092760';
 const steel=rad?'#ffe18c':'#deefff',line=rad?'#8f1a37':'#1e458d',facet=rad?'#ff9d25':'#52afdf',enamel=rad?'#ee1648':'#06d9fd';
 function bubble(X,Y,S,a){
  if(a<.01)return;
  local(X,Y,a,()=>{
   ball(0,0,1,'#2cdffa66');ring(0,0,1,1,sky,.21);
   ring(0,0,.83,.83,foam,.22,2.78,4.82);ellipse(-.25,-.44,.22,.15,white)
  },S)
 }
 function seed(X,Y,at,lead=152,v=1){
  let u=pulse(t,at-lead,at-31,at,at+45);
  if(!u)return;
  if(under){glow(X,Y,35*v,azure,u*.89);return}
  local(X,Y,u,()=>{
   for(let j=0;j<3;j++){
    const p=mod(t/147+j/3,1),b=t*.009+TAU*j/3,r=6+21*(1-p);
    ring(0,0,r*.81,r,steel,1,b,b+1.13);
    bubble(r*.81*cos(b),r*sin(b),1.28+1.25*p,sin(p*PI))
   }
   star(0,0,12*u,.86,white,.17);star(1,-1,8*u,.95,steel,t*.006)
  },v)
 }
 function fracture(X,Y,T,sz,n=9){
  if(under||t<T)return;
  for(let j=0;j<n;j++){
   const a=TAU*j/n+prng(j*2)*.4,v=prng(87+j),u=(t-T)/(298+v*178);
   if(u<=0||u>=1)continue;
   const r=(16+v*43)*(2-u)*u*sz;
   local(X+r*cos(a),Y+r*.8*sin(a)+17*u*u,1-u*u,()=>{
    path('M-4 -2L1 -3L8 4L-2 2Z',steel,line,.96);
    path('M-4 -2L8 4L-2 2Z',facet);path('M-4 -2L1 -3L5 1Z',white)
   },sz*(.58+.38*v)*(1-u*.7),a+u*4.51)
  }
 }
 if(i===2){
  // The cast turns into a breaking wave. Build the face up from the bed,
  // roll its lip back over itself, then send a lower surge past the foe.
  const at=960,launch=575;
  const rise=R(t,555,827),fall=R(t,945,1210),advance=R(t,610,984);
  const centre=193-45*advance-60*R(t,876,1144),turn=R(t,701,972);
  const curl=.35+2.77*turn;
  const height=rise*(1-.93*fall),width=(.08+rise*.92)*(1-.21*fall);
  const swell=pulse(t,558,645,1070,1250);
  const discharge=pulse(t,551,605,754,855);
  seed(hx,hy,launch,252,.99*z);
  if(under){
   glow(centre,151-height*72,33+44*rise,azure,swell*.63);
   local(centre+16,150,swell,()=>{
    for(let j=0;j<3;j++){
     let a=(t*.006+j*1.1);
     ring(0,0,55+12*j,6+3*j,j?mint:foam,1.41,a,a+3.62)
    }
   },width)
  }else{
   if(discharge){
    const curve=q=>{
     const D=C((t-548)/119),p=q*D;
     const U=mix(hx-2,centre+25*width,p)-14*sin(PI*p),V=mix(hy,150-height*49,p*p)-4*sin(PI*p);
     return [U,V]
    };
    plume(curve,16*discharge,discharge,t*.032,abyss,azure,foam);
    plume(q=>{let [a,b]=curve(q);return [a,b-2+3*sin(t*.026-q*8)]},5,discharge,t*.04,mint,foam,foam)
   }
   local(centre,151,swell,()=>{
    // Each band shares one rolling surface. The trough underneath stays open.
    g.scale(width,height);
    const radius=51+3*cos(t*.019);
    function polar(a,b,q){
     const tip=R(q,.71,1),crest=R(q,.37,.96);
     const r=(18+radius*.29*(1-q)+b*(radius*.72+6*sin(11*q+t*.015)*crest+2*sin(25*q+t*.015)*q*q))*(1-.32*tip);
     const Y=-63-sin(a)*r+tip*(6+68*R(t,931,1060));
     return [cos(a)*r+.32*Y-10*R(t,941,1141)*tip,Math.min(Y,0)]
    }
    function region(fr,to,tint,end=1){
     const start=b=>b*141-46, mid=b=>b*81+5;
     const at=(b,q)=>polar(q*curl,b,q);
     const a=at(fr,0),b=at(to,0);
     g.fillStyle=tint;g.beginPath();g.moveTo(start(fr),0);
     g.bezierCurveTo(mid(fr),-5,a[0],-28,...a);
     for(let j=1;j<=32;j++)g.lineTo(...at(fr,j*end/32));
     for(let j=32;j>=0;j--)g.lineTo(...at(to,j*end/32));
     g.bezierCurveTo(b[0],-29,mid(to),-4,start(to),0);g.closePath();g.fill()
    }
    const face=g.createLinearGradient(0,0,0,-107);
    face.addColorStop(0,'#117fd1');face.addColorStop(.36,'#063c96');face.addColorStop(.74,'#149ee3');face.addColorStop(1,'#30eceb');
    region(-.04,1.05,abyss);region(0,1,face);

    // Foam fingers and trough shadows taper along this frame's face.
    function tangentStreak(b,width,dist,hue){
     g.beginPath();g.moveTo(b*143-46,0);g.quadraticCurveTo(b*83+7,-9,...polar(0,b,0));
     for(let j=1;j<=18;j++){
      const q=dist*j/18;
      g.lineTo(...polar(q*curl,b+.12*sin(5*q+b*8+t*.009)*q,q))
     }
     for(let j=17;j>=0;j--){
      const q=dist*j/18;
      g.lineTo(...polar(q*curl,b+.12*sin(5*q+b*8+t*.009)*q+width*(1-j/18),q))
     }
     g.quadraticCurveTo((b+width)*83+7,-10,(b+width)*144-44,0);
     g.closePath();g.fillStyle=hue;g.fill()
    }
    tangentStreak(.01,.19,.91,'#0ad5e8');
    region(.025,.073,sky);
    tangentStreak(.24,.12,.66,'#0369ba');tangentStreak(.46,.085,.82,'#1dffff');
    tangentStreak(.5,.17,.88,'#0f81de');tangentStreak(.66,.083,.97,rad?enamel:azure);
    tangentStreak(.73,.052,.91,steel);region(.81,.99,mint);region(.95,1.05,foam);
    // Foamy white streaks wrap over the crest and arc into spray.
    for(let j=0;j<17;j++){
     const q=mod(t*.00167+j*.294+.08*prng(j),1),d=.11+.78*prng(j+80);
     const h=u=>{let f=q*(1-.47*u);return polar(f*curl,d+.04*sin(12*f+j),f)};
     const [U,V]=h(0);
     plume(h,1.5+3.8*prng(j+45),sin(q*PI),j,j%3?sky:abyss,j%3?foam:azure,white);
     ball(U,V,.86+.94*prng(j+431),foam)
    }
    for(let j=0;j<21;j++){
     const q=1-.98*j/21,d=1+.048*sin(j*1.5+t*.015);
     const [a,b]=polar(q*curl,d,q);
     const r=(2+5.6*prng(j+73))*R(q,.02,.49);
     ball(a,b,r*.96,sky);ball(a-1,b-1,r*.79,foam);
     if(j%2===0){
      const theta=q*curl+1.4;
      local(a,b,1,()=>{
       path('M-2 -3Q6 -10 19 -6L15 -5Q25 -3 25 8Q21 1 14 1L17 5Q11 3 5 6Q7 2 3 1L-4 6Z',foam);
       path('M0 -2Q12 -4 20 0Q12 -2 13 2Q9 -1 0 3Z',sky);
       ball(21,-7,1.8,foam);ball(10,-11,1,foam)
      },.11*r+.035*r*sin(t*.016+j),-theta-.3)
     }
    }
    for(let j=0;j<5;j++){
     const q=1-j*.004,d=j*.225+.05;
     const [a,b]=polar(q*curl,d,q);
     local(a+4*sin(t*.02+j),b+7*cos(t*.011+j),1,()=>{
      path('M-11 -4Q-4 -4 0 -7L-2 -3Q16 -8 22 3Q15 -2 11 4L16 6Q4 9 0 3L-5 9Q-5 4 -12 4Z',foam);
      path('M-15 0Q0 -4 12 0L3 0L5 4Q2 1 -1 4Z',sky);
      ball(24,6,1.7,foam);ball(20,0,1.92,foam);ball(20,-4,1.05,foam)
     },.83+.22*sin(t*.019+j),-curl-PI*.5+.14*j+cos(t*.025+j*.7)*.37)
    }
    for(let j=0;j<16;j++){
     let q=1-.44*prng(53+j);
     const [a,b]=polar(q*curl,1,q);
     const r=prng(j+112),v=mod(t/403+j*.27,1);
     const dropx=a-(5+28*r)*v,dropy=b-16*r*sin(v*PI)+v*v*24;
     local(dropx,dropy,sin(v*PI),()=>{
      ellipse(0,0,1.4+1.2*prng(11+j),1,foam)
     },.6+r,v*3)
    }
    for(let j=0;j<16;j++){
     let u=j/16,X=-41+147*u;
     const d=2+2*sin(t*.012+u*9);
     ellipse(X,0,13,d+2,sky);ellipse(X,-1,10,d,white);
     local(X,0,1,()=>{
      path('M-11 0Q-2 -3 -1 -12L3 -6Q10 -17 19 -16Q8 -12 7 -7Q12 -9 15 -6Q10 -6 7 -1Z',sky);
      path('M-8 0Q-3 -1 0 -7Q0 -5 2 -5L11 -12L6 -4L11 -5L6 -1Z',foam);
      ball(5,-9,1.3,foam);ball(-4,-10,1,foam)
     },(.22+.54*prng(j+18))*(.84+.29*sin(t*.017+j*2.5)),j%2?.23:-.48)
    }
   })
  }
  if(t>624&&t<991)for(let j=0;j<15;j++){
   if(under!==(j%3===0))continue;
   const u=(t-600)/451,r=prng(j+45);
   const A=R(u,.07,.19)*(1-R(u,.6,.86));
   bubble(centre+width*(71-33*u+r*15),149-height*(8+92*u*r),.85+1.72*r,A)
  }
  spray(187,145,596,.71,17,-.48);
  spray(151,66,793,.66,11,-.49,375);
  spray(132,75,875,.76,15,-.59,425);
  hit(ox,oy,at,1.12);
  if(!under)ripple(ox,oy,at,.93,.93,sky,290);
  spray(ox,oy,at,.97,29,-.49,442);
  spray(92,146,1065,1.06,21,-.33,486);
  wash(97,151,at+76,1.03,501);
  wash(82,151,at+145,.74,430,false);
  return
 }
 if(i===7){
  // Energy Ripple: a travelling sequence of standing pressure rings. Each
  // ring is canted back toward the blade, then turns to face the viewer.
  const launch=575,at=920,start=poseAtTime(i,launch,rad);
  seed(fx,fy,launch,186,.81);
  for(let n=2;n>=0;n--){
   const delay=launch+n*97;
   const u=C((t-delay)/(at-delay+41*n)),w=R(t,at+n*41,at+n*41+291);
   const a=pulse(t,delay-12,delay+48,at+n*41,at+n*41+236);
   if(!a)continue;
   const X=mix(start.fx,ox,u)-32*w;
   const Y=mix(start.fy,oy,u)-6*sin(u*PI);
   const r=(10+31*u+12*w)*(1-.17*n),h=r*(.31+.07*cos(PI*u)+.33*w);
   if(under)glow(X,Y,r+2,mint,.37*a);
   local(X,Y,a,()=>{
    const tint=n===1?enamel:mint;
    const angle=under?-.5*PI:.5*PI;
    ring(0,0,h,r,abyss,5.5,angle,angle+PI);
    ring(0,0,h,r,tint,3.88,angle,angle+PI);
    ring(0,0,h,r,white,1.35,angle,angle+PI);
    ring(0,0,h+4,r+4,steel,.75,angle,angle+PI);
    for(let j=0;j<6;j++){
     const theta=TAU*j/6+t*.0109;
     if(under!==(cos(theta)>0))continue;
     const xx=cos(theta),yy=sin(theta),tr=Math.atan2(r*xx,-h*yy);
     local((h+1)*xx,(r+1)*yy,1,()=>{
      path('M-8 0L5 -1L11 -7L4 5L-2 4Z',steel,line,.84);
      path('M-5 0L4 1L8 -4L3 3Z',j%2?tint:facet)
     },.55+.34*u,tr);
     bubble((h+8)*xx,(r+6)*yy,1.4+prng(j)*1.47,.93)
    }
   },1,-.21*(1-u));
   if(!under)ray(X+1,Y-r*.66,X+14,Y-r*.57,1,sky,.62*a)
  }
  hit(ox,oy,at,.89);
  if(!under)ripple(ox,oy,at,1.27,.66,mint,379);
  blastRing(ox,150,at+47,.73);
  spray(ox,oy,at,.72,14,-.56);
  return
 }
 if(i===11){
  // Pulse Rush: launch two counter-rotating serrated crescent discs. The
  // first hooks down at shoulder height and the second cuts up from below.
  for(let j=0;j<2;j++){
   const launch=j?749:441,at=j?940:640,side=j?1:-1;
   if(t<launch-132||t>=at+438)continue;
   const s0=poseAtTime(i,launch,rad),u=C((t-launch)/(at-launch));
   const ey=oy+side*11;
   const arc=q=>[mix(s0.fx,ox,q),mix(s0.fy,ey,q)+side*15*sin(PI*q)];
   const [U,V]=arc(u),a=pulse(t,launch-16,launch+35,at-8,at+62);
   seed(fx,fy,launch,130,.68);
   if(under)glow(U,V,28,mint,.66*a);
   else if(a>0){
    for(const f of [-1,0,1]){
     const curve=q=>{
      const p=Math.max(0,u-q*.69),[x1,y1]=arc(p);
      return [x1,y1+f*11*sin(q*PI)*C(8*p)]
     };
     plume(curve,f?4.26:10.13,a,t*.029,line,f?mint:enamel,foam)
    }
    local(U,V,a,()=>{
     const rot=t*.034*side;
     ring(0,0,19,19,sky,1.74,rot+.94,rot+3.2);
     ring(0,0,21,21,steel,.88,rot+3.6,rot+5.8);
     for(let n=0;n<8;n++){
      local(0,0,1,()=>{
       path('M-3 -8Q3 -13 10 -16L7 -10L11 -10L4 -5L-3 -4Z',steel,abyss,1.18);
       path('M-3 -7L7 -14L5 -9L9 -10L5 -6Z',facet);
       path('M6 -11L7 -13L3 -10Z',white)
      },1,rot+TAU*n/8)
     }
     ball(0,0,8,line);ring(0,0,8,8,white,1.37);ring(0,0,5,5,enamel,2.48);
     star(0,0,8,.99,foam,rot)
    },(.56+.44*R(t,launch,launch+52))*(j?1.1:.97),side*.18)
   }
   if(!under){slash(ox,ey,at,side*.72,.79,!!j);ripple(ox,ey,at,.69,1,steel,240)}
   hit(ox,ey,at,j?.92:.79);
   fracture(ox,ey,at,j?.98:.78,9)
  }
  return
 }
 // Resonance Burst: a vibrating blade sends a pressure wave that
 // locks a metal ring on the target. The higher harmonic breaks it.
 const at=760,burst=1080;
 for(let j=0;j<2;j++){
  const launch=j?945:528,contact=j?burst:at;
  if(t<launch-189||t>contact+444)continue;
  const u=C((t-launch)/(contact-launch)),pow=j?1.05:.76;
  const a=pulse(t,launch-16,launch+56,contact+8,contact+107);
  const breath=pulse(t,launch-188,launch-27,contact-17,contact+98);
  const [sx,sy]=[fx,fy];
  if(under){glow(sx,sy,43*pow,mint,breath*.84)}
  else if(breath>0){
    for(let n of [-1,1]){
     const tr=q=>[mix(fx,hx,q),mix(fy,hy-10*z,q)+n*(4+3*sin(t*.076+q*5))];
     plume(tr,5.8*pow,breath,t*.043,line,n===1?steel:mint,white)
    }
    star(sx,sy,10*pow,breath,steel,.2)
  }
  if(a>0){
   const angle=Math.atan2(sy-oy,sx-ox);
   const len=Math.hypot(sx-ox,sy-oy)*u;
   const [leadX,leadY]=[mix(sx,ox,u),mix(sy,oy,u)];
   if(under)glow(leadX,leadY,28*pow,azure,breath);
   else{
    local(sx,sy,a,()=>{
     ray(0,0,-len,0,9*pow,line,.69);
     ray(0,0,-len,0,5.72*pow,mint);ray(0,0,-len,0,2.11,white);
     for(let side of [-1,1]){
      const curve=q=>{
       const h=(1-q)*len,amp=pow*16*sin(q*PI)**.61;
       return [-h,amp*side*cos(h*.17+t*.042)]
      };
      plume(curve,6*pow,1,t*.03,side===1?line:abyss,side===1?enamel:mint,white)
     }
     for(let m=0;m<4;m++){
      const ax=mod(t/190+m/4,1)*len,amp=(8+5*cos(t*.037+m))*pow;
      ring(-ax,0,4,amp,steel,1.02,-PI*.47,PI*.66)
     }
    },1,angle);
    star(leadX,leadY,17*a,a,foam,t*.015)
   }
  }
  hit(ox,oy,contact,pow);
  if(!under)ripple(ox,oy,contact,pow*1.28,1,j?steel:mint,j?380:251)
 }
 if(t>=at&&t<burst+436){
  const grow=R(t,at,at+161),breakaway=R(t,burst,burst+353),a=grow*(1-breakaway);
  const r=10+22*grow+4*sin(.039*t)+34*breakaway,rot=t*.006;
  if(!under&&t<burst){
   ring(ox,oy,r,r,col(steel,a),2.16);ring(ox,oy,r-4,r-4,col(azure,a),1.28);
  }
  for(let j=0;j<12;j++){
   if(under!==(j%4===1))continue;
   const th=rot+TAU*j/12;
   local(ox+cos(th)*r,oy+sin(th)*r,a,()=>{
    path('M-10 -2L-2 -7L6 -6L11 0L4 3L-3 3Z',steel,line,1.33);
    path('M-10 -2L-1 -4L7 -4L0 1L0 8L-5 1Z',j%2?enamel:mint,abyss,.96);
    star(1,-4,3.14,.84,white,th)
   },a,th+PI*.5+breakaway*3)
  }
 }
 fracture(ox,oy,burst,1.28,16);
 spray(ox,oy,burst,.91,19,-.52,403);
 return
}

// Slender metallic fins for the win pose and branching reef spires for Coral Rush.
function surfPike(X,Y,h,f,a,r,n,reef=false){
 if(f<=0||a<.01)return;
 local(X,Y,a,()=>{
   g.scale(h/92,h*f/92);
   let low=reef?(rad?'#8c1950':'#a33244'):edge,hi=reef?(rad?'#fd578d':'#ff7250'):fire,lit=reef?'#ffd9b2':light;
   if(reef){
    g.lineJoin='round';g.lineCap='round';
    for(let [p,dw] of [['M0 3Q5 -15 -3 -32Q-8 -48 -3 -65L-1 -88',9],['M-3 -55L-22 -69L-22 -80 M-16 -65L-32 -63L-35 -71',4.8],['M-2 -32L14 -45L17 -62L13 -73 M15 -48L28 -58L29 -68',6],['M2 -11L-17 -23L-22 -44 M-20 -36L-32 -40L-35 -49',5]]){
      for(let [u,c] of [[dw+5,low],[dw+2,hi],[dw*.34,lit]])path(p,null,c,u);
    }
    for(let j=0;j<8;j++)ball(-3+5*cos(j*4),-4-7*j,j%2?.88:1.1,lit)
   }else{
    path('M-20 0Q-10 -28 -3 -88Q2 -64 10 -49L4 -47L13 -35L8 -33L22 -16L14 -13L20 0Z',low,mistBlue,.98);
    path('M-15 -2Q-4 -33 -3 -85L3 -46L-4 -12Z',hi);
    path('M-19 -2Q-10 -26 -3 -88L-7 -33Z M-1 -48L7 -36L3 -37Z M4 -31L12 -21L1 -25Z',white);
    for(let j=0;j<4;j++)mote(8-j*6,-21-11*j-7*cos(t*.009+j),1.6,1,brine)
   }
   star(-1,-85,7,.93,lit,.11*n+t*.002)
 },1,r)
}
if(i===15){
 // Sawtooth Surge. Cross cuts and the final thrust leave separate wakes.
 const deep='#03326a',cyan='#04b7fa',foam='#f2ffff',blood=rad?'#ff4049':'#26e1ff',chrome=rad?'#ffe28e':'#ccf6ff';
 const power=pulse(t,356,916,1706,2134)+pulse(t,2280,2544,2799,3139);
 if(under){
  const v=R(t,490,1278)+.65*R(t,1412,1744)+1.71*R(t,2303,2737);
  for(let j=0;j<26;j++){
    const p=mod(prng(92+j)+v*(.8+prng(j)*.53)+t*.00012,1);
    const w=prng(j+25);
    const Y=99+(j%2?1:-1)*(22+67*w),X=-55+468*p;
    spark(X,Y,.084*(j%2?1:-1),17+64*w*power, .23+.64*w, j%7?foam:chrome,power*.67*sin(p*PI));
    if(j%2)mote(X+6,Y-2,1.2+w*1.25,power*.76*sin(p*PI),mintWater);
  }
 }
 // Tooth-by-tooth charge around the base of the saw.
 function rotor(U,V,sz,a,th){
  local(U,V,a,()=>{
   g.scale(.64,1);g.rotate(th);
   glow(0,0,54,cyan,.6);
   for(let n=0;n<12;n++)local(0,0,1,()=>{
     path('M22 -6 L39 -10 L27 4 L21 6Z',edge,chrome,.77);
     path('M24 -4L38 -9L26 0Z',hot);
     path('M24 -2L30 -4L23 5Z',fire)
   },1,n*PI/6);
   ring(0,0,23,23,white,1.2);ring(0,0,20,20,cyan,1.87);
   ring(0,0,17,17,light,.79);
   for(let k=0;k<3;k++)ring(0,0,37,37,chrome,1,PI*2*k/3,PI*2*k/3+1.37)
  },sz)
 }
 const prime=pulse(t,345,562,702,941),windup=pulse(t,1908,2239,2390,2564);
 if(!under){
  const b=prime+windup;
  rotor(mix(fx,hx,.15),mix(fy,hy-8,.15),(.43+.49*b)*z,.83*b,-t*.008);
 }
 sawLine(prime+windup*.96+.95*pulse(t,2440,2569,2715,2893),1.07);
 wind(647,1273,.88,202);wind(1508,1720,.83,124);wind(2305,2722,1.34,243);
 plumeBubbles(217,150,568,641,1.06,16,45,71);
 plumeBubbles(172,131,1479,437,.85,10,48,55);
 for(let j=0;j<2;j++){
  const at=beats[i][j],ang=j?.728:-.728;
  serration(96,112,at,ang,1.36,j?1:-1,359);metalHit(94,104,at,1.1);
  jets(95,116,at,1.09,17,-.6);
  const m=pulse(t,at-48,at+44,at+102,at+487);
  if(!under){
   local(96,103,m,()=>{
     path('M-64 1L5 -5L64 -2L7 3Z',col(blood,.76));
     path('M-63 1L0 -2L65 -2L6 1Z',white);
     for(let n=0;n<7;n++)star(-61+20*n,-2,3+5*prng(n),(1-R(t,at+74,at+386)),foam,n*.85)
   },1,ang);
   if(!j)join(53,144,139,62,chrome,1.21,pulse(t,1389,1470,1740,2017))
  }
 }
 // First retreat, then compress the water into a narrow conical bow wave.
 const q=R(t,2107,2572),powerup=pulse(t,1955,2244,2439,2620);
 if(under){
  for(let a=0;a<3;a++){
   const u=mod(q+.34*a,1);
   ring(cx,cy,20+99*(1-u),12+55*(1-u),col(light,.77*powerup*sin(PI*u)),1.09)
  }
  hold(fx,fy,powerup,.98)
 }
 wash(237,150,2062,.64,483);spray(248,141,2356,1.11,18,1.05,446);
 const flight=pulse(t,2390,2559,2740,2945);
 if(flight>.01){
   for(let k=0;k<4;k++){
     const u=mod((t-2407)/434+k*.25,1),X=fx+9+163*u;
     const a=flight*sin(PI*u);
     const pr=13+35*u;
     if(under)ring(X,101,pr*.384,pr,col(mintWater,.98*a),1.83,-1.56,1.59);
     else{
      ring(X,101,pr*.384,pr,col(white,.8*a),1.41,1.59,4.68);
      ring(X-2,101,pr*.384,pr,col(cyan,.67*a),3.2,2.11,4.17);
      for(let j=0;j<5;j++)mote(X-6+pr*.38*cos(j*.53+2),101+pr*sin(j*.53+2),1.09+j*.31,a)
     }
   }
   for(let d of [-1,1])plume(q=>[fx-15+q*102,fy+d*(41*q+5*sin(q*3))],9.2,flight*(under?.96:.76),q*2,deep,cyan,foam)
 }
 // The lance breaks through in one direction, separate from the earlier X.
 const fireAt=2640,fl=pulse(t,2535,2657,2702,2949);
 if(!under&&fl>.01){
  const tipX=149-121*R(t,2535,2705);
  local(tipX,104,fl,()=>{
    const gradient=g.createLinearGradient(0,0,155,0);
    gradient.addColorStop(0,white);gradient.addColorStop(.29,light);gradient.addColorStop(.56,blood);gradient.addColorStop(1,col(blood,0));
    path('M-8 0L41 -11L35 -5L70 -15L62 -7L104 -11L94 -6L175 0L95 5L104 11L65 7L70 13L35 5L41 11Z',gradient);
    path('M-7 0L65 -5L144 0L38 3Z',white);
    path('M-3 0L68 -1L31 2Z',chrome)
  },1,-.034);
  for(let n=0;n<12;n++){
   let d=n%2?1:-1,px=prng(n+44);
   spark(77+95*px,100+d*(5+33*px),PI+d*.22,24+45*px,1.22,foam,fl)
  }
 }
 metalHit(94,103,fireAt,1.44);
 jets(88,106,fireAt,1.49,27,-1.17);fragments(89,99,fireAt,1.24,18);
 ripple(94,102,fireAt,1.51,.51,foam,468);
 ripple(86,103,fireAt+54,1.26,.61,chrome,480);
 concussion(90,151,fireAt,1.16,502);
 const reverse=1-R(t,2757,2990);
 if(!under&&t>2757&&t<2990){
  for(let j=0;j<17;j++){
   let a=TAU*j/17,rr=(40+34*prng(j+81))*reverse;
   const U=71+rr*cos(a),V=98+rr*.76*sin(a);
   spark(U,V,PI+a,12,1.46,j%3?mintWater:chrome,sin(reverse*PI))
  }
 }
 wash(84,151,2957,1.19,545);spray(86,143,2981,1.29,22,0,582);
 plumeBubbles(81,147,2979,735,1.38,33,-19,91);
 if(!under){
  for(let n=0;n<3;n++){
   let u=(t-3420-73*n)/410;
   if(u>0&&u<1){
    const o=poseAtTime(15,3420+n*73,rad);
    ring(o.hx,o.hy,9+38*u,9+38*u,col(white,.83*(1-u)),1.5,2.71,4.39)
   }
  }
 }
 return
}

// The striking edge is tracked independently of the jaw and the dorsal plate.
const A=beats[i][0];
function sawLine(opacity,w=1){
 if(under||opacity<.002)return;
 const a=hx+5*z,b=hy-11*z;
 const length=Math.hypot(a-fx,b-fy);
 local(fx,fy,opacity,()=>{
   const u=mod(t/340,1);
   ray(0,0,length,0,4.2*w,fire,.54);ray(0,0,length,0,.94*w,white,.97);
   for(let n=0;n<6;n++){
    const x=(.12+n*.139)*length;
    const b=3+.53*n;
    path('M'+x+' 1l'+(-1.6*w)+' '+(-b*w)+'l'+(5*w)+' '+(b*w)+'Z',light);
   }
   star((1-u)*length,0,8*w,.9,white,-.23)
 },1,Math.atan2(b-fy,a-fx))
}
// A crescent swept by the toothed edge. The tips of its teeth disappear
// in sequence as the cut loses speed.
function serration(U,V,at,angle,scale=1,invert=1,span=334){
 const u=(t-at+119)/(span+119);
 if(u<0||u>=1)return;
 const a=pulse(u,0,.23,.39,1),head=R(u,.01,.36),tail=R(u,.35,.98);
 local(U,V,a,()=>{
   g.scale(1,invert);
   function atPoint(t){return [63*(1-2*t),-3+60*(t-.52)**2-10*sin(PI*t)]}
   const q=t=>atPoint(mix(head,tail,t));
   plume(q,17*a,.97,0,edge,fire,hot);plume(q,6.5*a,1,.36,light,white,white);
   if(!under){
     for(let j=1;j<10;j++){
       const u=j*.099;if(u>head||u<tail)continue;
       const [x,y]=atPoint(u);
       local(x,y,1,()=>{
        path('M-4 0 L-3 -12 L5 0Z',light,hot,.55);
        path('M-4 -1L-3 -12 L-1 -1Z',white);
       },(.42+.6*sin(PI*u))*a,-.62*(2*u-1))
     }
     star(...atPoint(head),9,1,white,.23)
   }
 },scale*(under?1.05:1),angle)
}
function metalHit(U,V,at,power=1){
 hit(U,V,at,power);
 const u=(t-at)/350;
 if(under||u<0||u>=1)return;
 for(let j=0;j<14;j++){
   let a=PI*.033+TAU*j/14+.2*prng(j+6),d=(1-(1-u)**3)*(17+prng(j+369)*40)*power;
   const x=U+d*cos(a),y=V+d*sin(a)*.82+11*u*u;
   spark(x,y,a,(9+9*prng(j+7))*(1-u)*power,.5+1.4*prng(j+6),j%2?white:light,1-u);
   if(j%4===0)star(x,y,4*power*(1-u),1-u,hot,a+u)
 }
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
 wind(522,791,.66,153);
 sawLine(pulse(t,392,502,606,751));
 serration(99,114,800,-.45,1.13,1,391);
 const p=R(t,698,1025);
 if(!under)plume(q=>[75+20*p+80*q,79+65*p-q*52+q*q*29],8,pulse(t,705,799,856,1056),.34,deepBlue,mintWater,iceWhite);
 metalHit(97,111,800,.94);jets(96,115,800,.79,14,-.66);
 wash(143,150,1051,.77,404,false);return
}
if(i===3){
 wind(389,558,.5,82);tipShine(pulse(t,420,485,518,639),0);
 if(!under){
   const a=pulse(t,481,541,596,721);
   spark(92,108,PI,72,2.25,iceWhite,a);
   spark(93,104,PI,42,.82,light,a);
   ripple(98,112,560,.78,.39,white,242)
 }
 metalHit(99,111,560,.68);spray(98,113,560,.76,8,-.61);return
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
 sawLine(pulse(t,475,615,786,849));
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
 wind(435,630,.37,92);hit(108,107,A,.71);
 if(!under){
   ripple(110,107,A,.66,1,mistBlue,267);
   for(let j=0;j<3;j++){
     let h=(t-635-j*53)/527;
     if(h<=0||h>=1)continue;
     const Q=v=>[mix(111,cx,v),mix(107,cy,v)-(27-16*j)*sin(PI*v)];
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
 // Layer overlapping scales from the seabed upwards into an inclined wall.
 const p=pulse(t,223,462,676,822),e=pulse(t,933,1151,1315,1555),a=p+e,u=p>0?166:x-z*50;
 if(a>.001){
   if(under)glow(u,109,61*z,brine,a*.76);
   for(let j=0;j<5;j++){
    const rot=(j-2)*.235;
    const b=R(a,abs(j-2)*.19,1);
    local(u+13*(1-b)+abs(j-2)*4.5,151-7*b-j*19*b,b,()=>{
     g.scale(1,j===4?1.13:1);
     const grad=g.createLinearGradient(-16,0,10,1);
     grad.addColorStop(0,hot);grad.addColorStop(.14,light);grad.addColorStop(.29,rad?'#bd414d':'#2177b9');grad.addColorStop(.64,'#123767c7');grad.addColorStop(1,'#09233b1b');
     path('M-16 -7L-9 -17L11 -10L16 10L-9 5L-17 1Z',grad,light,1.2);
     path('M-14 -6L-9 -15L10 -9L-8 -11L-7 3L-12 1Z',hot);
     path('M-7 -9L1 -3L-6 1Z',fire);
     ring(-2,-4,1.7,1.7,white,.9);
     star(-11,-10,6,b*(.54+.44*sin(t*.013-j)),white,j*.43);
    },(under?1.14:.9)*b,rot)
   }
   if(!under){
    for(let l=0;l<2;l++)plume(q=>[u-9-7*l-9*sin(PI*q)+8*cos(t*.01+q*4),150-q*89*a],6,a,t*.008+l,deepBlue,brine,white)
   }
 }
 spray(169,149,316,.88,12,-.35);wind(587,782,.63,133);sawLine(pulse(t,569,653,709,820));
 serration(106,111,800,.52,.95,-1);
 metalHit(105,110,800,1);fragments(114,99,819,.87,10);
 wash(152,151,944,.81,499);plumeBubbles(153,148,934,567,1,13,-21);return
}
if(i===9){
 wind(449,708,1.12,181);
 if(!under){
   const a=pulse(t,453,614,684,894);
   for(let j=0;j<6;j++)spark(105+prng(j)*48,90+7*j,-PI-.075,90+prng(j+37)*132,j===3?3:.66,j===3?white:light,a);
   serration(101,105,680,.03,.96,1,205);
 }
 metalHit(96,110,A,.89);jets(100,110,A,.97,16,-.88);
 wash(136,151,846,.93,428);return
}
if(i===10){
 const a=pulse(t,323,674,1035,1444);
 const run=R(t,386,962);
 const U=fx+32*z,V=112+9*sin(run*PI);
 if(a>.01){
   for(let e=0;e<2;e++){
    // Draw the back and front of each turn on the corresponding side of
    // the creature. A rising spiral travels from tail towards the blade.
    const turn=t*.016+PI*e;
    const p=(v)=>[U-28+183*v+8*cos(v*11+turn),V+(35-13*v)*sin(v*11+turn)-7*v];
    for(let n=0;n<5;n++){
      const low=(n*PI-mod(turn,TAU))/11,high=low+PI/11;
      const start=Math.max(0,low),end=Math.min(1,high);
      if(start>=end||under!==(n%2===0))continue;
      const s=v=>p(mix(start,end,v));
      plume(s,10,a*.91,t*.01,e?edge:deepBlue,e?light:brine,white);
      plume(v=>{const [x,y]=s(v);return[x,y-4]},2.9,a*.87,1,mistBlue,white,white);
      for(let k=1;k<4;k++)mote(...s(k/4),1.7,a*.98,mintWater)
    }
   }
   if(under)for(let n=0;n<3;n++){
    let h=mod(t/530+n/3,1);
    ring(mix(95,173,1-h),137-19*h,9+47*h,5+10*h,col(mintWater,a*sin(h*PI)),1.65,0,4.86)
   }
 }
 wind(573,955,.64,140);
 metalHit(98,112,A,1.11);
 jets(91,108,A,1.05,22,.76);
 ripple(96,112,960,1.12,.46,brine,455);
 concussion(114,150,A,.9,490);
 wash(141,151,1119,.92,488);return
}
if(i===12){
 wind(507,893,.72,149);wind(1092,1206,.62,140);
 metalHit(107,109,900,.83);jets(107,116,900,.79,13,-.58);
 for(let j=0;j<5;j++){
  if(under!==(j%2===0))continue;
  const k=1085+j*43;
  const a=pulse(t,k,k+94,k+233,k+526);
  surfPike(137-j*16,151,[31,54,75,50,32][j],R(t,k,k+151),a,-.6+j*.14,j,true)
 }
 serration(99,115,1220,-.62,.88);
 hit(96,120,1220,1.13);debris(98,136,1220,.87,151,16,517);
 wash(102,151,1207,1.09,568);spray(109,146,1224,1.31,22,-.27,512);return
}
if(i===21){
 const flash=pulse(t,355,597,848,1060);
 sawLine(flash,1.18);
 if(t<920)charge(fx,fy,pulse(t,287,553,683,871),.63);
 wind(685,1071,1.06,184);jets(211,149,739,.77,12,1);
 for(let n=0;n<3;n++){
   const h=mod((t-601)/386+n/3,1),a=sin(PI*h)*pulse(t,630,803,986,1170);
   if(!under)ring(fx+4+67*h,fy-4*h,3+7*h,11+21*h,col(n%2?light:iceWhite,a*.91),1.65,1.59,4.7);
   else ring(fx+4+67*h,fy-4*h,3+7*h,11+21*h,col(n%2?light:iceWhite,a*.82),1.86,-1.57,1.59)
 }
 const a=pulse(t,908,1043,1075,1251),d=R(t,963,1157);
 if(!under){
   local(128-85*d,105,a,()=>{
     path('M-18 2 L21 -9 L64 -4 L29 -2 L94 4 L17 8 Z',col(fire,.74),hot,.56);
     path('M-16 2L33 -5L81 1L25 4Z',white);path('M3 3L52 2L24 6Z',light)
   },1.07,-.064);
   for(let q=0;q<4;q++)spark(90+21*q,94+9*q,PI,80+12*q,1.05,q%2?light:hot,a);
 }
 metalHit(98,103,A,1.27);jets(87,107,A,1.12,22,-1.1);
 ripple(97,102,A,1.22,.47,hot);fragments(89,102,A,1.24);
 wash(125,151,1233,.98,465);return
}

}
const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Render behind both independent fighters, in the shared 360 × 200 arena.
function scenery(g,{i,t,rad}){
 const ac=images.sky&&i===15?pulse(t,175,700,3380,3970):0;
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
