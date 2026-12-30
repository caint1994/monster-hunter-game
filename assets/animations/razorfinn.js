// Razorfinn • Standard and Radiant battle animation
window.ScanbornRemakes.register('Razorfinn', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Stance","rect":[0,0,360,345],"pad":5,"width":115,"height":100,"hand":[-56.35,-18.000000000000004],"tip":[35.650000000000006,-26],"core":[-3.4499999999999997,-48],"crest":[-39.099999999999994,-56.00000000000001]},
  {"src":"std1","name":"Inhale","rect":[360,0,366,346],"pad":5,"width":115,"height":102,"hand":[-56.35,-34.68],"tip":[39.099999999999994,-35.699999999999996],"core":[-3.4499999999999997,-48.96],"crest":[-26.45,-71.39999999999999]},
  {"src":"std1","name":"Exhale","rect":[726,0,377,341],"pad":5,"width":115,"height":96,"hand":[-56.35,-12.48],"tip":[4.600000000000004,-10.559999999999999],"core":[-3.4499999999999997,-46.08],"crest":[-41.4,-49.92]},
  {"src":"std1","name":"Crouch","rect":[0,346,339,306],"pad":5,"width":115,"height":91,"hand":[-55.199999999999996,-10.92],"tip":[-16.1,-9.099999999999998],"core":[-3.4499999999999997,-43.68],"crest":[-36.800000000000004,-43.68]},
  {"src":"std1","name":"Twist","rect":[339,346,368,336],"pad":5,"width":116,"height":103,"hand":[-51.04,-73.13],"tip":[-12.759999999999998,-23.689999999999998],"core":[-3.48,-49.44],"crest":[-2.320000000000002,-87.55]},
  {"src":"std1","name":"Sprint","rect":[707,346,418,299],"pad":5,"width":121,"height":81,"hand":[22.989999999999995,-29.97],"tip":[41.13999999999999,-32.4],"core":[-3.63,-38.879999999999995],"crest":[-43.559999999999995,-45.36000000000001]},
  {"src":"std1","name":"Slash","rect":[0,682,413,319],"pad":5,"width":129,"height":88,"hand":[-63.21,-37.84],"tip":[52.89,-41.36],"core":[-3.8699999999999997,-42.239999999999995],"crest":[-27.090000000000003,-51.92000000000001]},
  {"src":"std1","name":"Jab","rect":[413,682,414,315],"pad":5,"width":122,"height":87,"hand":[-58.559999999999995,-47.85],"tip":[-2.440000000000002,-23.490000000000002],"core":[-3.6599999999999997,-41.76],"crest":[-13.419999999999998,-54.81]},
  {"src":"std1","name":"Sweep","rect":[827,682,407,326],"pad":5,"width":127,"height":86,"hand":[-62.23,-1.7200000000000015],"tip":[53.34,-38.699999999999996],"core":[-3.81,-41.28],"crest":[-26.67,-38.699999999999996]},
  {"src":"std2","name":"Coil","rect":[0,0,370,294],"pad":5,"width":112,"height":79,"hand":[47.040000000000006,-12.640000000000002],"tip":[14.56,-30.810000000000002],"core":[-3.36,-37.92],"crest":[-38.08,-30.810000000000002]},
  {"src":"std2","name":"Ascend","rect":[370,0,370,397],"pad":5,"width":103,"height":98,"hand":[-50.47,-53.900000000000006],"tip":[50.47,-60.76],"core":[-3.09,-47.04],"crest":[-19.57,-68.6]},
  {"src":"std2","name":"Dash","rect":[740,0,404,229],"pad":5,"width":132,"height":68,"hand":[52.800000000000004,-22.439999999999998],"tip":[34.32,-29.919999999999995],"core":[-3.96,-32.64],"crest":[-47.519999999999996,-29.240000000000002]},
  {"src":"std2","name":"Dive","rect":[0,397,358,353],"pad":5,"width":106,"height":102,"hand":[-50.879999999999995,-5.100000000000005],"tip":[-19.08,-3.0600000000000027],"core":[-3.1799999999999997,-48.96],"crest":[-24.38,-21.419999999999995]},
  {"src":"std2","name":"Skid","rect":[358,397,411,306],"pad":5,"width":117,"height":76,"hand":[-56.16,-2.280000000000002],"tip":[39.779999999999994,-20.520000000000003],"core":[-3.51,-36.48],"crest":[-31.590000000000003,-35.72]},
  {"src":"std2","name":"Apex","rect":[769,397,311,316],"pad":5,"width":104,"height":96,"hand":[-9.360000000000003,-95.03999999999999],"tip":[8.319999999999997,-95.03999999999999],"core":[-3.12,-46.08],"crest":[-18.72,-63.35999999999999]},
  {"src":"std2","name":"Uppercut","rect":[0,750,400,410],"pad":5,"width":108,"height":107,"hand":[-51.839999999999996,-104.86],"tip":[-1.080000000000001,-34.239999999999995],"core":[-3.2399999999999998,-51.36],"crest":[-12.959999999999999,-80.25]},
  {"src":"std2","name":"Stomp","rect":[400,750,346,358],"pad":5,"width":108,"height":99,"hand":[-47.52,-1.9800000000000018],"tip":[-11.879999999999999,-1.9800000000000018],"core":[-3.2399999999999998,-47.519999999999996],"crest":[-21.6,-50.49]},
  {"src":"std2","name":"Thrust","rect":[746,750,443,289],"pad":5,"width":132,"height":81,"hand":[-64.67999999999999,-44.550000000000004],"tip":[-63.36,-29.97],"core":[-3.96,-38.879999999999995],"crest":[-18.48,-51.84]},
  {"src":"std3","name":"Focus","rect":[0,0,366,381],"pad":5,"width":105,"height":99,"hand":[-19.95,-27.720000000000002],"tip":[-11.549999999999999,-27.720000000000002],"core":[-3.15,-47.519999999999996],"crest":[-30.450000000000003,-55.440000000000005]},
  {"src":"std3","name":"Gather","rect":[366,0,345,386],"pad":5,"width":103,"height":103,"hand":[-26.78,-29.870000000000005],"tip":[-18.54,-29.870000000000005],"core":[-3.09,-49.44],"crest":[-27.810000000000002,-65.92]},
  {"src":"std3","name":"Spit","rect":[711,0,426,339],"pad":5,"width":123,"height":91,"hand":[59.04,-35.49],"tip":[38.13000000000001,-51.870000000000005],"core":[-3.69,-43.68],"crest":[-46.74,-56.42]},
  {"src":"std3","name":"Guard","rect":[0,386,388,380],"pad":5,"width":107,"height":97,"hand":[-4.279999999999998,-31.039999999999996],"tip":[-36.379999999999995,-62.08],"core":[-3.21,-46.559999999999995],"crest":[-21.400000000000002,-64.99]},
  {"src":"std3","name":"Brace","rect":[388,386,348,355],"pad":5,"width":102,"height":94,"hand":[-37.74,-31.019999999999996],"tip":[-42.839999999999996,-62.03999999999999],"core":[-3.06,-45.12],"crest":[-24.48,-56.4]},
  {"src":"std3","name":"Unfurl","rect":[736,386,434,391],"pad":5,"width":124,"height":99,"hand":[-59.519999999999996,-39.6],"tip":[60.76,-39.6],"core":[-3.7199999999999998,-47.519999999999996],"crest":[-18.6,-75.24]},
  {"src":"std3","name":"Aim","rect":[0,777,392,400],"pad":5,"width":115,"height":105,"hand":[-54.05,-64.05],"tip":[22.999999999999996,-18.900000000000006],"core":[-3.4499999999999997,-50.4],"crest":[-8.05,-87.14999999999999]},
  {"src":"std3","name":"Recoil","rect":[392,777,412,395],"pad":5,"width":109,"height":101,"hand":[-46.87,-59.59000000000001],"tip":[46.870000000000005,-31.310000000000006],"core":[-3.27,-48.48],"crest":[14.17,-90.9]},
  {"src":"std3","name":"Weaken","rect":[804,777,353,371],"pad":5,"width":103,"height":92,"hand":[-46.35,-7.359999999999996],"tip":[-5.149999999999999,-7.359999999999996],"core":[-3.09,-44.16],"crest":[-32.96,-47.84]},
  {"src":"std4","name":"Recover","rect":[0,0,361,349],"pad":5,"width":110,"height":91,"hand":[-48.4,-12.740000000000002],"tip":[-24.199999999999996,-1.8200000000000016],"core":[-3.3,-43.68],"crest":[-23.1,-41.86]},
  {"src":"std4","name":"Poise","rect":[361,0,335,357],"pad":5,"width":108,"height":103,"hand":[-52.92,-15.450000000000003],"tip":[29.160000000000004,-14.420000000000002],"core":[-3.2399999999999998,-49.44],"crest":[-30.240000000000002,-67.97999999999999]},
  {"src":"std4","name":"Lift","rect":[696,0,431,339],"pad":5,"width":125,"height":99,"hand":[-60,-46.529999999999994],"tip":[60,-38.61],"core":[-3.75,-47.519999999999996],"crest":[-6.249999999999998,-86.13]},
  {"src":"std4","name":"Triumph","rect":[0,357,359,383],"pad":5,"width":110,"height":112,"hand":[-53.9,-73.91999999999999],"tip":[53.9,-71.68],"core":[-3.3,-53.76],"crest":[-15.400000000000002,-78.39999999999999]},
  {"src":"std4","name":"Spin","rect":[359,357,397,351],"pad":5,"width":122,"height":97,"hand":[-58.559999999999995,-36.86],"tip":[58.559999999999995,-61.11],"core":[-3.6599999999999997,-46.559999999999995],"crest":[-24.400000000000002,-68.86999999999999]},
  {"src":"std4","name":"Roar","rect":[756,357,418,391],"pad":5,"width":108,"height":108,"hand":[-52.92,-68.04],"tip":[51.839999999999996,-55.08],"core":[-3.2399999999999998,-51.839999999999996],"crest":[-6.4799999999999995,-96.12]},
  {"src":"std4","name":"Stagger","rect":[0,748,330,352],"pad":5,"width":100,"height":94,"hand":[-49,-6.579999999999996],"tip":[-15.999999999999998,-3.7600000000000033],"core":[-3,-45.12],"crest":[-32,-46.06]},
  {"src":"std4","name":"Kneel","rect":[330,748,347,314],"pad":5,"width":104,"height":81,"hand":[-46.800000000000004,-5.669999999999996],"tip":[-20.8,-4.050000000000003],"core":[-3.12,-38.879999999999995],"crest":[-26,-38.07]},
  {"src":"std4","name":"Fallen","rect":[677,748,488,190],"pad":5,"width":132,"height":52,"hand":[-64.67999999999999,-7.800000000000001],"tip":[-33,-3.1200000000000028],"core":[-3.96,-24.96],"crest":[-36.96,-10.399999999999999]}
],rad:[
  {"src":"rad1","name":"Stance","rect":[0,0,360,278],"pad":5,"width":138,"height":120,"hand":[-67.62,-13.2],"tip":[51.06,-15.600000000000001],"core":[-4.14,-57.599999999999994],"crest":[-45.53999999999999,-66]},
  {"src":"rad1","name":"Inhale","rect":[360,0,353,283],"pad":5,"width":138,"height":122.39999999999999,"hand":[-67.62,-22.032000000000004],"tip":[5.520000000000005,-42.839999999999996],"core":[-4.14,-58.751999999999995],"crest":[-26.22,-80.78399999999998]},
  {"src":"rad1","name":"Exhale","rect":[713,0,363,264],"pad":5,"width":138,"height":115.19999999999999,"hand":[-67.62,-4.608000000000003],"tip":[28.979999999999997,-2.3040000000000016],"core":[-4.14,-55.29599999999999],"crest":[-44.160000000000004,-58.751999999999995]},
  {"src":"rad1","name":"Crouch","rect":[0,283,338,241],"pad":5,"width":138,"height":109.2,"hand":[-67.62,-1.092000000000001],"tip":[-16.56,-2.184000000000002],"core":[-4.14,-52.416],"crest":[-45.53999999999999,-48.047999999999995]},
  {"src":"rad1","name":"Twist","rect":[338,283,341,272],"pad":5,"width":139.2,"height":123.6,"hand":[-61.248,-66.744],"tip":[-19.488,-18.540000000000003],"core":[-4.175999999999999,-59.327999999999996],"crest":[-13.919999999999996,-92.69999999999999]},
  {"src":"rad1","name":"Sprint","rect":[679,283,382,255],"pad":5,"width":145.2,"height":97.2,"hand":[58.08,-45.684],"tip":[40.656,-49.572],"core":[-4.356,-46.656],"crest":[-52.27199999999999,-50.544000000000004]},
  {"src":"rad1","name":"Slash","rect":[0,555,398,250],"pad":5,"width":154.79999999999998,"height":105.6,"hand":[-74.30399999999999,-50.687999999999995],"tip":[58.82399999999999,-38.016],"core":[-4.643999999999999,-50.687999999999995],"crest":[-32.508,-61.248000000000005]},
  {"src":"rad1","name":"Jab","rect":[398,555,402,249],"pad":5,"width":146.4,"height":104.39999999999999,"hand":[-71.736,-60.552],"tip":[-7.3199999999999985,-43.848],"core":[-4.392,-50.111999999999995],"crest":[-13.176000000000004,-70.99199999999999]},
  {"src":"rad1","name":"Sweep","rect":[800,555,408,231],"pad":5,"width":152.4,"height":103.2,"hand":[-73.152,-4.128000000000004],"tip":[54.864,-33.023999999999994],"core":[-4.572,-49.536],"crest":[-32.004000000000005,-44.376000000000005]},
  {"src":"rad2","name":"Coil","rect":[0,0,373,248],"pad":5,"width":134.4,"height":94.8,"hand":[57.79200000000001,-16.116000000000003],"tip":[64.512,-30.335999999999995],"core":[-4.032,-45.504],"crest":[-45.696,-39.816]},
  {"src":"rad2","name":"Ascend","rect":[373,0,368,359],"pad":5,"width":123.6,"height":117.6,"hand":[-60.56399999999999,-54.096],"tip":[59.327999999999996,-84.672],"core":[-3.7079999999999997,-56.44799999999999],"crest":[-28.427999999999997,-87.024]},
  {"src":"rad2","name":"Dash","rect":[741,0,405,212],"pad":5,"width":158.4,"height":81.6,"hand":[55.44,-34.272],"tip":[45.93600000000001,-49.775999999999996],"core":[-4.752,-39.168],"crest":[-57.024,-35.903999999999996]},
  {"src":"rad2","name":"Dive","rect":[0,359,359,352],"pad":5,"width":127.19999999999999,"height":122.39999999999999,"hand":[-62.327999999999996,-3.672000000000003],"tip":[-41.97599999999999,-3.672000000000003],"core":[-3.8159999999999994,-58.751999999999995],"crest":[-35.616,-37.944]},
  {"src":"rad2","name":"Skid","rect":[359,359,388,262],"pad":5,"width":140.4,"height":91.2,"hand":[-68.796,-3.6480000000000032],"tip":[63.18,-15.504000000000005],"core":[-4.212,-43.775999999999996],"crest":[-37.908,-44.688]},
  {"src":"rad2","name":"Apex","rect":[747,359,346,305],"pad":5,"width":124.8,"height":115.19999999999999,"hand":[-61.152,-66.816],"tip":[61.152,-64.512],"core":[-3.7439999999999998,-55.29599999999999],"crest":[-18.720000000000002,-69.11999999999999]},
  {"src":"rad2","name":"Uppercut","rect":[0,711,377,391],"pad":5,"width":129.6,"height":128.4,"hand":[-62.208,-121.98],"tip":[47.952,-26.963999999999995],"core":[-3.888,-61.632],"crest":[-14.255999999999998,-96.30000000000001]},
  {"src":"rad2","name":"Stomp","rect":[377,711,382,292],"pad":5,"width":129.6,"height":118.8,"hand":[-55.727999999999994,-5.940000000000005],"tip":[5.184000000000005,-4.752000000000004],"core":[-3.888,-57.023999999999994],"crest":[-32.4,-61.776]},
  {"src":"rad2","name":"Thrust","rect":[759,711,446,243],"pad":5,"width":158.4,"height":97.2,"hand":[-76.032,-40.824000000000005],"tip":[-76.032,-57.348000000000006],"core":[-4.752,-46.656],"crest":[-23.760000000000005,-66.09599999999999]},
  {"src":"rad3","name":"Focus","rect":[0,0,341,321],"pad":5,"width":126,"height":118.8,"hand":[-25.200000000000003,-17.820000000000004],"tip":[-15.12,-23.759999999999994],"core":[-3.78,-57.023999999999994],"crest":[-40.32,-67.71600000000001]},
  {"src":"rad3","name":"Gather","rect":[341,0,338,321],"pad":5,"width":123.6,"height":123.6,"hand":[-29.663999999999998,-21.012000000000004],"tip":[-22.247999999999998,-21.012000000000004],"core":[-3.7079999999999997,-59.327999999999996],"crest":[-35.844,-65.508]},
  {"src":"rad3","name":"Spit","rect":[679,0,414,303],"pad":5,"width":147.6,"height":109.2,"hand":[72.324,-33.852000000000004],"tip":[47.23199999999999,-65.52],"core":[-4.428,-52.416],"crest":[-51.66,-64.42800000000001]},
  {"src":"rad3","name":"Guard","rect":[0,321,362,324],"pad":5,"width":128.4,"height":116.39999999999999,"hand":[-42.372,-30.264],"tip":[21.828000000000007,-31.428],"core":[-3.852,-55.87199999999999],"crest":[-30.816,-75.66]},
  {"src":"rad3","name":"Brace","rect":[362,321,333,303],"pad":5,"width":122.39999999999999,"height":112.8,"hand":[-57.52799999999999,-28.2],"tip":[6.120000000000005,-27.072],"core":[-3.6719999999999997,-54.144],"crest":[-31.823999999999998,-65.424]},
  {"src":"rad3","name":"Unfurl","rect":[695,321,447,321],"pad":5,"width":148.79999999999998,"height":118.8,"hand":[-72.91199999999999,-42.768],"tip":[65.47199999999998,-33.264],"core":[-4.4639999999999995,-57.023999999999994],"crest":[-22.32,-86.72399999999999]},
  {"src":"rad3","name":"Aim","rect":[0,645,415,334],"pad":5,"width":138,"height":126,"hand":[-66.24,-83.16],"tip":[12.419999999999996,-13.859999999999998],"core":[-4.14,-60.48],"crest":[-13.799999999999997,-107.1]},
  {"src":"rad3","name":"Recoil","rect":[415,645,404,326],"pad":5,"width":130.79999999999998,"height":121.19999999999999,"hand":[-56.24399999999999,-82.41599999999998],"tip":[44.47199999999999,-31.511999999999997],"core":[-3.9239999999999995,-58.175999999999995],"crest":[6.540000000000005,-109.08]},
  {"src":"rad3","name":"Weaken","rect":[819,645,378,313],"pad":5,"width":123.6,"height":110.39999999999999,"hand":[-58.09199999999999,-5.520000000000005],"tip":[-6.179999999999998,-2.208000000000002],"core":[-3.7079999999999997,-52.992],"crest":[-33.372,-56.303999999999995]},
  {"src":"rad4","name":"Recover","rect":[0,0,369,283],"pad":5,"width":132,"height":109.2,"hand":[-64.67999999999999,-43.68000000000001],"tip":[-7.92,-3.276000000000003],"core":[-3.96,-52.416],"crest":[-21.119999999999997,-48.047999999999995]},
  {"src":"rad4","name":"Poise","rect":[369,0,365,326],"pad":5,"width":129.6,"height":123.6,"hand":[-63.504,-17.304000000000002],"tip":[34.992,-11.123999999999995],"core":[-3.888,-59.327999999999996],"crest":[-34.992,-80.34]},
  {"src":"rad4","name":"Lift","rect":[734,0,430,315],"pad":5,"width":150,"height":118.8,"hand":[-73.5,-40.391999999999996],"tip":[60,-30.888],"core":[-4.5,-57.023999999999994],"crest":[-23.999999999999996,-93.852]},
  {"src":"rad4","name":"Triumph","rect":[0,326,339,360],"pad":5,"width":132,"height":134.4,"hand":[-36.96,-133.056],"tip":[36.96,-133.056],"core":[-3.96,-64.512],"crest":[-17.16,-100.80000000000001]},
  {"src":"rad4","name":"Spin","rect":[339,326,426,333],"pad":5,"width":146.4,"height":116.39999999999999,"hand":[-71.736,-40.739999999999995],"tip":[71.736,-73.332],"core":[-4.392,-55.87199999999999],"crest":[-29.28,-77.98799999999999]},
  {"src":"rad4","name":"Roar","rect":[765,326,415,363],"pad":5,"width":129.6,"height":129.6,"hand":[-62.208,-75.168],"tip":[60.91199999999999,-69.984],"core":[-3.888,-62.208],"crest":[-18.144000000000002,-111.45599999999999]},
  {"src":"rad4","name":"Stagger","rect":[0,689,324,308],"pad":5,"width":120,"height":112.8,"hand":[-54,-9.023999999999996],"tip":[-3.600000000000003,-4.512000000000004],"core":[-3.5999999999999996,-54.144],"crest":[-37.2,-53.016]},
  {"src":"rad4","name":"Kneel","rect":[324,689,364,276],"pad":5,"width":124.8,"height":97.2,"hand":[-57.408,-4.860000000000005],"tip":[-18.720000000000002,-2.9160000000000026],"core":[-3.7439999999999998,-46.656],"crest":[-33.696,-42.767999999999994]},
  {"src":"rad4","name":"Fallen","rect":[688,689,473,187],"pad":5,"width":158.4,"height":62.4,"hand":[-76.032,-6.863999999999999],"tip":[-45.93600000000001,-1.8720000000000017],"core":[-4.752,-29.951999999999998],"crest":[-49.104,-9.984000000000002]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Fin Jab","ms":1880,"pre":320,"impact":800,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Brine Shot","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":640,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Reef Pursuit","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Reef Flash","ms":1680,"pre":320,"impact":680,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Coral Rush","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":760,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Wake Cutter","ms":4280,"pre":320,"impact":2440,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":405,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":780,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":650,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":285,"aliases":["Loss"]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":780,"aliases":["Attacker","Role move"]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[800],2:[960],3:[560],4:[880],5:[840],6:[640],7:[920],8:[760,1020],9:[680],10:[960],11:[640,940],12:[900,1220],13:[760,1080],14:[1080],15:[2440],21:[780,1060]};
take(0,[0,325,1,746,0,1088,2,1505,0,1944,1,2350,0,2664,2,3187,0,3536,1,3822,0,4133,2,4430,0]);
take(1,[0,239,3,391,4,525,5,665,6,874,8,1007,31,1144,13,1290,5,1424,27,1600,0],[192,0,0],[437,10,0],[550,0,6,.16],[771,0,0,.97],[835,0,0,1],[1061,0,0,.9],[1240,0,0,.5],[1382,0,8,.16],[1481,2,0],[1661,0,0]);
take(2,[0,226,18,354,19,552,20,910,24,986,18,1170,27,1326,2,1448,0],[140,0,0],[491,8,3],[617,-9,1],[812,6,-2],[1342,0,0]);
take(3,[0,223,18,328,3,424,5,514,7,660,8,780,5,952,27,1144,0],[213,0,0],[342,4,-4],[558,0,-5,.89],[619,0,-3,.91],[848,0,1,.15],[1022,3,0],[1151,0,0]);
take(4,[0,229,9,353,10,524,14,702,12,852,13,1054,21,1184,10,1310,11,1475,27,1638,0],[215,0,0],[314,7,-8],[590,0,32,.53],[651,0,33,.59],[853,0,-1,1],[915,0,-26,1],[965,0,-24,1],[1052,0,-1,.96],[1134,0,0,.85],[1360,0,9,.19],[1575,0,0]);
take(5,[0,199,18,350,9,502,10,632,11,772,15,964,8,1120,23,1317,3,1484,27,1600,0],[207,0,0],[432,8,-11],[504,0,-3,.09],[646,0,-4,.38],[844,0,5,1],[986,0,12,1.03],[1192,0,4,.44],[1466,0,0]);
take(6,[0,203,18,318,3,413,5,545,8,775,7,894,27,1108,18,1306,0],[224,0,0],[369,4,0],[630,0,0,.97],[697,0,0,.99],[941,0,1,.31],[1162,4,0],[1300,0,0]);
take(7,[0,198,18,323,19,508,23,670,24,824,18,1073,28,1203,18,1426,0],[162,0,0],[498,4,6],[689,-11,-2],[904,2,-4],[1353,0,0]);
take(8,[0,214,3,346,9,474,5,602,11,698,6,826,31,952,15,1101,8,1227,13,1373,5,1491,27,1624,28,1730,0],[223,0,0],[397,8,0],[559,0,10,.38],[742,0,0,.98],[881,0,0,.73],[1020,0,2,1.08],[1204,0,0,.92],[1421,0,11,.41],[1595,0,0]);
take(9,[0,234,18,344,9,470,5,619,11,769,8,875,13,1014,3,1131,5,1267,1,1448,0],[273,0,0],[449,9,0],[553,0,-7,.2],[677,0,1,1.11],[802,0,6,1],[909,0,-9,.91],[1117,0,-9,.67],[1294,3,1],[1412,0,0]);
take(10,[0,220,21,362,9,551,5,648,11,818,17,1052,23,1242,21,1391,5,1551,27,1673,0],[240,0,0],[487,8,4],[711,0,2,.42],[875,0,-5,.79],[968,0,-9,.99],[1159,0,-8,.97],[1477,0,4,.11],[1610,0,0]);
take(11,[0,209,18,303,24,425,20,546,23,629,19,735,20,982,23,1116,28,1274,2,1399,0],[226,0,0],[431,-9,4],[678,7,0],[861,-10,-5],[998,8,5],[1301,0,0]);
take(12,[0,217,9,348,4,483,5,603,11,731,17,858,6,1016,31,1140,16,1342,13,1477,5,1640,27,1848,0],[180,0,0],[423,10,0],[618,0,9,.46],[891,0,0,1],[1020,0,0,.87],[1119,0,10,.74],[1214,0,0,.84],[1346,0,0,.72],[1543,0,8,.18],[1797,0,0]);
take(13,[0,241,18,382,19,454,23,667,19,810,24,986,20,1141,18,1296,18,1453,27,1585,0],[252,0,0],[443,7,4],[615,-7,2],[835,6,-2],[1056,-11,0],[1231,3,2],[1479,0,0]);
take(14,[0,187,3,302,9,465,10,658,14,817,12,957,16,1143,13,1358,21,1475,10,1614,11,1733,27,1853,0],[209,0,0],[422,6,-8],[718,0,54,.72],[790,0,56,.78],[899,0,32,.92],[1074,0,9,1],[1143,0,5,1],[1200,0,-28,1],[1270,0,-24,.91],[1355,0,-1,.82],[1505,0,4,.59],[1733,0,0]);
take(15,[0,282,18,486,19,685,23,884,29,1064,30,1278,4,1497,9,1732,5,1876,10,2030,14,2182,12,2315,11,2419,17,2580,6,2717,8,2872,13,3105,27,3281,23,3470,32,3631,28,3895,1,4058,0],[239,0,0],[633,1,0],[1129,2,1],[1541,11,0],[1690,9,0],[1872,0,12,.17],[2067,0,46,.43],[2178,0,38,.49],[2323,0,17,.71],[2455,0,3,1.13],[2666,0,0,1.11],[2863,0,0,.94],[3123,0,2,.68],[3469,0,9,.34],[3723,0,0,.19],[3954,0,0]);
take(16,[0,318,3,472,21,868,22,1137,21,1443,3,1609,27,1783,0],[240,0,0],[554,-7,-6],[1125,-5,-8],[1608,0,0]);
take(17,[0,371,1,498,18,634,25,848,26,1035,27,1265,3,1409,0],[589,0,0],[737,19,4],[923,15,-13],[1105,4,-9],[1371,0,0]);
take(18,[0,242,26,406,18,592,19,722,28,974,23,1208,29,1432,28,1616,1,1790,0],[295,0,-8],[626,0,-4],[1049,0,5],[1317,0,6],[1695,0,0]);
take(19,[0,243,3,379,19,549,29,759,30,1075,32,1289,29,1481,23,1704,30,1975,32,2184,23,2361,28,2581,29,2796,28],[224,0,0],[384,0,0],[864,0,9],[1160,0,16],[1458,0,0],[1810,0,0],[2050,0,10],[2359,0,0],[2740,0,0]);
take(20,[0,265,25,485,26,748,33,1137,34,1612,35],[188,0,0],[410,14,5],[846,5,-5],[1216,0,-5],[1513,0,-31],[1699,0,-34]);
take(21,[0,198,18,318,4,488,23,647,5,708,6,847,31,965,21,1042,22,1170,23,1308,13,1457,27,1604,0],[211,0,0],[519,9,0],[711,0,5,.79],[779,0,0,1],[883,0,0,.76],[1053,0,0,1.14],[1130,0,0,1.12],[1222,0,0,.89],[1340,0,0,.44],[1528,0,0]);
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
 const range=({1:64,3:64,4:58,5:66,6:62,8:69,9:68,10:71,12:61,14:54,15:73,21:60}[i]??65);
 let x=mix(X+dx,99+range*z,f);
 let lift=Math.max(0,leap);
 if([0,20,16,22,2,7,11,13].includes(i))lift=0;
 if(i===4)lift*=1.46;
 if(i===14)lift*=1.28;
 if(i===9)lift+=19*pulse(t,429,555,718,880);
 if(i===19)lift*=.69;
 if(i===6||i===3)lift*=1.39;
 if(i===5||i===10)lift+=8*pulse(t,497,658,721,816);
 let y=ground-lift;
 if(i===0)x+=z*([0,-3,1][k]);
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
  ct.fillStyle=q.rad?'#fa405db0':'#51f0ffad';ct.fillRect(0,0,w,h);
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

// Rigid movements about the caudal peduncle and the bases of the two blade fins.
// All coordinates are in hundredths of the ink bounds of a single idle drawing.
// A short overlap at each pivot keeps the skin closed with both fins in motion.
const rigIdle=[
 [
  [[74,38,'M69 46L76 28L81 -2H104V58Z'],[17,55,'M-3 48L15 50L21 56L15 70L8 86L-3 90Z'],[60,45,'M48 49L71 40L83 56L85 81L71 61Z']],
  [[77,31,'M69 40L77 20L84 -2H103V42Z'],[21,48,'M-2 37L15 36L26 54L17 71H-3Z'],[68,42,'M55 44L78 35L86 47L86 71L72 58Z']],
  [[77,47,'M68 53L76 36L82 26H103V76L83 71Z'],[15,57,'M-3 50L11 52L19 62L8 80L1 91L-3 91Z'],null]
 ],[
  [[75,37,'M69 43L68 24L77 18L84 0H103V52L85 46Z'],[17,57,'M-3 50L13 50L23 63L6 84L3 93L-3 93Z'],[68,54,'M58 61L77 46L92 70L92 94L80 86Z']],
  [[76,38,'M72 48L70 26L78 16L84 0H103V51Z'],[18,57,'M-3 44L14 44L21 62L7 86H-3Z'],null],
  [[75,42,'M69 50L67 34L78 24L82 7H103V60L84 58Z'],[14,62,'M-2 53L10 57L17 65L4 94L1 101L-3 101Z'],null]
 ]];
const finParts=new Map();
function stateLayers(p,rad,k){
 if(!finParts.has(p)){
  const [,,w,h]=p.rect,b=p.pad;
  const layers=rigIdle[+rad][k].map(q=>{
   if(!q)return null;
   const [a,d,poly]=q,body=mkcanvas(w,h),ctx=body.getContext('2d'),polyClip=new Path2D(poly);
   ctx.save();ctx.translate(b,b);ctx.scale((w-2*b)/100,(h-2*b)/100);ctx.clip(polyClip);ctx.setTransform(1,0,0,1,0,0);
   ctx.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);ctx.restore();return {a,d,body,polyClip}
  });
  const center=mkcanvas(w,h),ctx=center.getContext('2d');
  ctx.drawImage(images[p.src],...p.rect,0,0,p.rect[2],p.rect[3]);ctx.globalCompositeOperation='destination-out';
  ctx.translate(b,b);ctx.scale((w-2*b)/100,(h-2*b)/100);
  for(let o of layers)if(o){
    // Preserve full reach when clearing the outer tips and overlap only at the joint.
    ctx.save();ctx.translate(o.a>50?1.55:-1.7,o.a>70?0:1.4);ctx.fill(o.polyClip);ctx.restore();
  }
  finParts.set(p,{center,layers});
 }
 return finParts.get(p)
}
function idleDraw(g,s,dw,dh){
 const {rad,k,t,p,x,y}=s,frame=stateLayers(p,rad,k);
 const wave=t*TAU/2300;
 const [,,w,h]=p.rect,d=p.pad;
 const phase=[.109*sin(wave-.8),.066*sin(wave*2+.78),-.074*sin(wave*2-1.35)];
 const draw=tile=>g.drawImage(tile,-d*dw,-d*dh,dw*w,dh*h);
 g.save();g.translate(x-p.width*.5,y-p.height);draw(frame.center);
 for(let [j,o] of frame.layers.entries())if(o){
   const px=o.a*.01*p.width,py=o.d*.01*p.height;
   g.save();g.translate(px,py);g.rotate(phase[j]);g.translate(-px,-py);draw(o.body);g.restore()
 }
 g.restore()
}

const palettes=[['#ffffff','#edffff','#85f7ff','#16bfff','#1360b3','#0c234c'],['#ffffff','#fff3ed','#ffabb2','#f33156','#a31239','#440c26']];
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
function speedUp(at,hold=0){
 if(under)return;
 const alpha=pulse(t,at,at+117,at+314+hold,at+519+hold);
 if(!alpha)return;
 const U=x+z*54,V=Math.max(29,y-p.height*.85)-9*R(t,at,at+513+hold);
 local(U,V,alpha,()=>{
   glow(0,0,23,brine,.8);
   for(let j=0;j<3;j++){
     const tw=mod((t-at)/454+j/3,1);
     local(0,13-tw*33,sin(tw*PI),()=>{
       path('M-11 5L0 -4L11 5L9 9L0 3L-9 9Z',trim,seaInk,1.9);
       path('M-10 5L0 -4L10 5L0 0Z',iceWhite);
     },.93)
   }
   for(let h of [-14,14])spark(h,2,-1.57,12,.7,iceWhite,.89)
 },z)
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
 if(!under){let m=t*TAU/4600;
  // A specular sweep crosses each cutting edge in turn.
  const p1=pulse(t,664,778,790,998),p2=pulse(t,1765,1910,1958,2179),p3=pulse(t,3334,3480,3522,3768);
  gleam(fx+z*1.8,fy-z*3,p1*.82+p3*.77,.49*z);gleam(rx,ry,p2*.82,.57*z)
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
 if(i===22){spray(u-17*z,v+10,840,.89,16,-.45);wash(x,150,921,.62,373,false)}
 return
}
if(i===17||i===20){
 const at=i===17?640:285;
 if(!under){slash(244,96,at,.82,.87);hit(244,96,at,.78)}
 spray(243,96,at,.78,12,.33);
 if(i===20){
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
 const a=pulse(t,370,863,1940,2548);
 awakening(a);
 if(under)for(let side of [-1,1]){
  for(let n=0;n<3;n++){
   const dt=R(t,432+n*97,939+n*111),f=n*.66;
   plume(q=>[x+side*(6+q*(54+22*n)*dt),144-((82-14*n)*q+.33*(12+11*n)*sin(3*q)+8*q*sin(t*.008+f+q*4))*dt],15-n*2,a*.91,f+t*.003,seaInk,n===1?fire:deepBlue,n===1?light:brine)
  }
 }
 tipShine(Math.max(pulse(t,710,938,989,1182),pulse(t,1683,1813,1949,2059)));
 for(let at of [780,1725]){
  wash(x,149,at,1.33,691);spray(x,146,at,1.58,26,0,716)
  if(!under)for(let n=0;n<3;n++){
   let u=(t-at-82*n)/439;
   if(u>0&&u<1)ring(hx,hy,15+u*36,15+u*36,col(hot,(1-u)*.77),1.78,2.43,3.78)
  }
 }
 return
}

// The water stays blue on both forms. A second, blade-coloured current
// runs inside it so the two sets remain distinct against a dark stage.
if([2,7,11,13].includes(i)){
 const ink='#072a55',sea='#0858b1',reef='#17c3ee',mist='#91f6ff',foam='#edffff';
 const wash=rad?'#ff586c':reef;
 const ox=96,oy=103;
 // Lock the origin at release. Recovery poses shouldn't pull a cast back.
 const lips=q=>[q.hx-4*q.z,q.hy+q.z];
 function mouth(at,lead){
  const [X,Y]=lips(poseAtTime(i,at,rad));
  if(t>=at)return [X,Y];
  const [u,v]=lips(s),a=R(t,at-lead,at);
  return [mix(u,X,a),mix(v,Y,a)]
 }
 const blades=q=>[Math.min(q.fx,q.rx,q.hx)-6*q.z,(q.fy+q.ry)*.28+q.cy*.44];
 function beads(X,Y,at,sz=1,count=17){
  for(let n=0;n<count;n++){
   if(under!==(n%3===2))continue;
   const a=prng(n+21),b=prng(n+15),u=(t-at-34*b)/(328+155*a);
   if(u<=0||u>=1)continue;
   const h=n*2.4,dx=cos(h)*(21+49*b)*sz,dy=(sin(h)*40-30)*sz;
   const v=u*(2-u);
   const px=X+dx*v,py=Y+dy*v+42*u*u*sz;
   const rot=Math.atan2(2*dy*(1-u)+84*u*sz,2*dx*(1-u));
   local(px,py,pulse(u,0,.09,.56,1),()=>{
    path('M-5.7 0Q-1 -2.1 1 -2Q4 -1.7 3.1 .8Q2.4 3.5 -5.7 0Z',rad&&n%4===0?wash:reef,foam,.58);
    ellipse(.84,-.65,1.2,.62,white)
   },(.43+.68*a)*(1-u*.44)*sz,rot)
  }
 }
 function fins(at,span,xx,yy){
  const a=pulse(t,at-span,at-span*.57,at-10,at+82);if(a<.005)return;
  if(!under){
   for(let k=0;k<2;k++){
    const X=k?s.rx:s.fx,Y=k?s.ry:s.fy;
    const p=C((t-at+span)/span),h=(k?1:-1);
    const line=f=>[mix(X,xx,f),mix(Y,yy,f)+h*13*sin(PI*f)];
    gleam(X,Y,a,.59);
    if(p>.03&&p<1)plume(q=>line(p*(1-q)),4,a,t*.02,ink,k?wash:reef,foam);
    const [bx,by]=line(p);
    ball(bx,by,1.8*a,white)
   }
   star(xx,yy,5*a,a,foam,t*.005)
  }else glow(xx,yy,18*z,wash,.77*a)
 }
 if(i===2){
  // Brine shot, a pressurised ball of water with two twisting ribbons.
  const start=552,at=960;
  const [a,b]=mouth(start,87),u=C((t-start)/(at-start)),q=.76*u+.24*u*u;
  const arc=v=>[mix(a,ox,v),mix(b,oy,v)-13*sin(PI*v)];
  const [X,Y]=arc(q),k=R(t,275,start)*(1-R(t,at,at+126));
  const sz=(.93+.08*q)*k*(rad?1.07:1);
  if(k>0){
   if(under){
    glow(X,Y,33*sz,reef,.78*k);
    glow(X+3,Y,19*sz,wash,.72*k)
   }else{
    const rot=Math.atan2(b-oy+PI*13*cos(PI*q),a-ox);
    const phase=t*.016;
    if(q>0)for(const d of [-1,1]){
     const flow=f=>{
      const v=Math.max(0,q-.49*f),[U,V]=arc(v);
      return [U,V+d*(3+8*(1-f))*sin(phase-6*f)*Math.min(1,v*9)]
     };
     plume(flow,d<0?10:6,k,phase,ink,d<0?reef:wash,foam)
    }
    local(X,Y,k,()=>{
     path('M-14 0Q-14 -15 2 -14Q12 -13 21 -4L15 -3Q20 1 22 6L13 5Q10 13 -1 14Q-14 13 -14 0Z',sea,ink,1.35);
     path('M-13 3Q-14 -13 0 -13Q9 -13 18 -6Q8 -9 4 -6Q9 -5 16 1Q13 1 9 4Q7 12 -2 12Q-9 12 -13 3Z',reef);
     local(0,0,1,()=>{
       path('M8 -8Q-8 -17 -12 -1Q-9 -8 0 -5Q9 -2 9 1Q13 -3 8 -8Z',foam);
       path('M11 2Q8 15 -5 11Q-12 8 -9 0Q-9 7 0 6Q7 4 4 -2Q12 -2 11 2Z',wash);
       path('M11 1Q9 14 -6 10Q6 10 11 1Z',foam);
       ring(0,0,12.9,12.9,white,1.1,.18,2.2);
       ring(0,0,12.9,12.9,white,1,2.65,4.91)
     },1,phase);
     ball(-1,0,4.4,mist);star(-3,-2,7,.95,white,.18);
     ellipse(-7,-7,2.5,1.45,white)
    },sz,rot);
    for(let n=0;n<9;n++){
     const v=mod(t*.0026+n*.323,1),h=n*2.4+v*1.4;
     let d=15+16*(1-v),px=X+d*cos(h),py=Y+d*.83*sin(h);
     if(t>start){px=X+v*34;py=Y+sin(h+v*2)*(11+6*v)}
     ball(px,py,(.8+prng(n)*1.3)*k*sin(PI*v),n%3?foam:mist)
    }
   }
  }
  if(!under)ripple(a,b,start,.58,.44,mist,220);
  hit(ox,oy,at,.94);beads(ox,oy,at,1.06,25);
  return
 }
 if(i===7){
  // Energy Ripple, water drawn from both blades and turned edge-on.
  const start=508,at=920;
  const [U,V]=blades(poseAtTime(i,start-1,rad));
  fins(start,240,U,V);
  for(let n=2;n>=0;n--){
   const t0=start+n*71,reach=at+n*52,f=(t-t0)/(reach-t0);
   if(f<0||t>reach+220)continue;
   const u=C(f),v=(.78+.22*u)*u,X=mix(U,ox,v),Y=mix(V,oy,v)-7*sin(PI*u);
   const fade=R(t,reach,reach+220);
   const r=(9+25*u+15*fade)*(1-n*.18),w=r*(.29+.17*u+.33*fade);
   const a=(1-fade)*R(f,0,.1)*(1-.19*n);
   const rot=t*.009+n*1.74;
   const full=n===0?wash:n===1?reef:mist;
   local(X,Y,a,()=>{
    if(under){
     glow(0,0,r*1.46,n===0?wash:reef,.31);
     ring(0,0,w+1,r+1,sea,3)
    }else{
     ring(0,0,w,r,full,3.8);
     ring(0,0,w+1.5,r+1.8,foam,.83);
     ring(0,0,w-1.3,r-1.4,mist,.7);
     for(let j=0;j<3;j++){
      let h=rot+j*TAU/3;
      ring(0,0,w,r,foam,1.85,h,h+.94);
      star(w*cos(h),r*sin(h),j?2.6:4.2,1,white,h);
      ball((w+3)*cos(h-.43),(r+4)*sin(h-.43),1.29,foam)
     }
    }
   },1,-.2*(1-v))
  }
  if(!under){
   const f=(t-at)/450;
   if(f>=0&&f<1){
    for(let n=0;n<2;n++){
     const r=(2-f)*f*(58-12*n);
     ring(ox,151,r,.19*r,col(n?mist:foam,(1-f)*.86),1.36)
    }
   }
  }
  hit(ox,oy,at,.74);beads(ox,oy,at,.88,15);
  return
 }
 if(i===11){
  // Pulse Rush sends a high and a low jet on opposite bends.
  for(let n=0;n<2;n++){
   const start=n?735:425,at=n?940:640,d=n?1:-1,endpoint=oy+12*d;
   if(t<start-165||t>at+455)continue;
   const [a,b]=mouth(start,85);
   const v=C((t-start)/(at-start)),u=v*(.72+.28*v);
   const trajectory=q=>[mix(a,ox,q),mix(b,endpoint,q)+d*11*sin(PI*q)];
   const [X,Y]=trajectory(u),shine=pulse(t,start-165,start-57,start,start+83);
   if(!under)gleam(a,b,shine,.69);
   const live=pulse(t,start-27,start+34,at,at+96);
   if(live>0){
    const rot=Math.atan2(b-endpoint-d*PI*11*cos(PI*u),a-ox);
    if(under)glow(X,Y,21,n?wash:reef,.59);
    else{
     if(u>0)for(let j=-1;j<=1;j++){
      const flow=q=>{
       const p=Math.max(0,u-q*(.55+.15*(j===0))),[px,py]=trajectory(p);
       return [px,py+j*(7+2*sin(t*.02+q*5))*sin(q*PI*.91)*Math.min(1,8*p)]
      };
      plume(flow,j===0?9:3.5,live,t*.01,sea,j===-1?wash:reef,white)
     }
     local(X,Y,live,()=>{
      path('M-12 0Q-1 -6 19 -7L13 -3L24 0L12 2L20 7Q1 5 -12 0Z',n?wash:reef,ink,1);
      path('M-12 0Q-1 -4 12 -5L6 -2L17 0L6 .8L10 3Z',foam);
      path('M-10 0L1 -1L7 0L0 1Z',n?mist:light);
      ring(4,0,4,10,foam,1.35,1.1,4.86)
     },.97,rot)
    }
   }
   if(!under){
    ripple(a,b,start,.48,.27,mist,190);
    ripple(ox,endpoint,at,.71,.54,n?light:mist,220)
   }
   hit(ox,endpoint,at,n?.79:.68);beads(ox,endpoint,at,.69,11)
  }
  return
 }
 // Resonance Burst. Standing waves race along a column of water and
 // transfer their oscillation to pressure rings on the target.
 for(let n=0;n<2;n++){
  const start=n?810:470,at=n?1080:760;
  if(t<start-173||t>at+567)continue;
  const tip=poseAtTime(i,start-1,rad),[a,b]=blades(tip),d=n?-1:1;
  const fy=oy+d*3;
  fins(start,171,a,b);
  const u=C((t-start)/(at-start)),front=u*(1.37-.37*u),tail=R(t,start+102,at+147);
  if(front>tail+.0001){
   const amp=pulse(t,start,start+72,at,at+144),spin=t*.029+d;
   const line=(v,j)=>{
    const p=mix(front,tail,v),h=sin(PI*p),q=spin-15*p;
    return [mix(a,ox,p),mix(b,fy,p)+d*h*7+j*h*(7+5*n)*sin(q)]
   };
   if(under){
    plume(v=>line(v,0),27*amp,amp*.57,spin,ink,sea,reef)
   }else{
    for(let j=-1;j<=1;j++){
      const curve=v=>line(v,j);
      plume(curve,(j?5:9)*amp,.98,spin,sea,j===1?wash:reef,white);
      g.beginPath();
      for(let k=0;k<=28;k++)g.lineTo(...curve(k/28));
      g.strokeStyle=col(j?foam:mist,amp);g.lineWidth=j?.77:1.37;g.stroke()
    }
    const [X,Y]=line(0,0);
    star(X,Y,11*amp,amp,white,spin*.16);
    ring(X,Y,4+6*u,7+13*u,col(n?light:mist,amp),2.16)
   }
  }
  const f=(t-at)/(n?520:378);
  if(f>=0&&f<1){
   let r=(1-(1-f)**3)*(n?52:45)+6;
   const fade=(1-f*f),phase=f*18+d;
   local(ox,fy,fade,()=>{
    if(under)glow(0,0,r*1.4,reef,.6);
    else{
     ring(0,0,r*.76,r*.76,col(foam,.76),.9);
     ring(0,0,r,r,col(n?light:mist,.72),1.5);
     g.beginPath();
     for(let k=0;k<=144;k++){
      const th=k*TAU/144;
      const a=r+(2+sin(th*6+phase)*2.6+3.9*n)*sin(th*18+phase)*fade;
      g.lineTo(a*cos(th),a*sin(th))
     }
     g.closePath();
     g.strokeStyle=n?wash:reef;g.lineWidth=3.7;g.stroke();
     g.strokeStyle=foam;g.lineWidth=1.2;g.stroke();
     for(let k=0;k<6;k++){
      const h=k*TAU/6+phase*.14;
      star(r*cos(h),r*sin(h),n?4.9:3.3,fade,white,h)
     }
    }
   })
  }
  hit(ox,fy,at,n?1.04:.7);beads(ox,fy,at,n?.91:.72,n?16:8)
 }
 return
}

// Wake Cutter. The leading lip travels on the same beat as the two fins.
if(i===15){
 const chargeUp=pulse(t,337,1018,1199,1618),crest=pulse(t,1644,2070,2445,2820);
 const roll=R(t,1840,2668),lip=231-165*roll,tip=96;
 const rise=R(t,1650,2200),crash=R(t,2350,2750);
 const H=(.15+.85*rise)*(1-.91*crash);
 if(under){
   awakening(chargeUp);
   for(let j=0;j<3;j++){
     const f=mod((t-326)/1070+j/3,1),d=(21+68*f)*z;
     ring(x,151,d,d*.16,col(mistBlue,chargeUp*(1-f)),2.2);
   }
   for(const side of [-1,1]){
     const amp=(.76+.12*side)*z*chargeUp;
     plume(q=>[x+side*z*(27+39*q+23*sin(3.25*q)),151-108*q*amp-6*sin(q*6+t*.008)*q],27*amp,chargeUp,t*.008,seaInk,deepBlue,brine);
     plume(q=>[x+side*z*(22+36*q+16*sin(4*q)),151-114*q*amp],10*amp,chargeUp,.8,deepBlue,brine,white);
   }
   local(lip,152,crest,()=>{
     g.scale(1,H);
     const ramp=g.createLinearGradient(0,-145,27,0);
     ramp.addColorStop(0,'#baffff');ramp.addColorStop(.27,'#06c7f4');ramp.addColorStop(.74,'#0753a2');ramp.addColorStop(1,'#072a65');
     const surf='M-67 -1 Q14 -7 17 -58 C23 -119 -39 -124 -58 -80 Q-58 -153 9 -148 C50 -147 66 -115 87 -86 Q119 -39 181 -30 Q166 -28 141 -31 L218 -1Z';
     path(surf,ramp,seaInk,2.2);
     path('M-49 -1 C34 -21 49 -71 11 -114 Q91 -57 28 -19 Q93 -39 64 -82 Q125 -26 77 -24 L168 -5 Q12 -1 -49 -1Z',col(seaInk,.61));
     path('M-34 -2 C72 -27 41 -137 -32 -117 Q-3 -134 27 -117 L17 -125 Q65 -99 47 -52 Q66 -72 47 -108 Q87 -26 -34 -2Z',fire);
     path('M-36 -2 C47 -25 51 -114 -18 -117 Q22 -119 32 -86 Q32 -102 21 -111 C64 -62 22 -15 -36 -2Z',hot);
     path('M-58 -80 C-58 -135 -18 -165 36 -144 Q31 -144 27 -142 Q65 -134 79 -101 L72 -108 Q95 -72 132 -53 Q113 -57 105 -65 Q109 -58 120 -51 Q74 -73 59 -109 L64 -95 Q47 -126 28 -127 Q35 -123 36 -116 Q-9 -151 -44 -107 L-38 -114 Q-52 -93 -50 -84 L-54 -89Z',iceWhite,brine,.7);
     path('M-59 -85 Q-27 -142 8 -103 Q-27 -130 -54 -83 L-54 -69 L-58 -75 L-63 -68Z',mistBlue);
     for(let j=0;j<26;j++){
       let r=prng(j+182),θ=3.23+r*2.69,b=mod(t/525+prng(j+25),1),d=61+17*b;
       ball(7+d*cos(θ)-10*b,-83+d*sin(θ)+8*b*b,1.1+1.82*sin(PI*b),white)
     }
   });
 }
 wash(253,150,535,.96,656);wash(259,150,1118,1.38,676);
 spray(258,151,862,1.74,26,0,640);
 tipShine(chargeUp*.91+pulse(t,1660,1975,2310,2497));
 wind(1743,2460,1.52,318);
 spray(251,149,1748,1.63,33,.69,674);
 wash(249,149,1758,1.36,585);
 if(!under){
   const slashAt=pulse(t,2210,2410,2482,2784),progress=R(t,2205,2590);
   local(168-102*progress,95,slashAt,()=>{
     const d='M46 -86 Q-52 -43 -44 29 Q-39 52 -13 73 Q-36 31 -15 -7 L-23 -1 Q-14 -18 -5 -25 L-11 -24 Q4 -56 46 -86Z';
     path(d,fire,seaInk,1.21);
     path('M46 -86 Q-40 -46 -44 20 Q-44 42 -13 73 Q-62 7 46 -86Z',white);
     path('M32 -75 Q-32 -19 -30 10 L-23 0 Q-32 19 -23 46 Q-51 -9 32 -75Z',light);
     path('M36 -89 Q-32 -56 -48 10 Q-41 -48 36 -89Z',mistBlue);
   },.73+.33*slashAt,.52-progress*1.21);
   slash(96,102,2454,1.04,1.63,true);
   star(96,102,62,pulse(t,2421,2453,2464,2540),white,-.62);
 }
 hit(tip,102,2440,1.65);ripple(tip,98,2440,1.81,.85,mistBlue,462);
 spray(tip,92,2439,1.44,32,-.54,561);
 spray(tip,143,2510,2.08,28,-.16,725);
 wash(103,150,2454,1.37,666);wash(165,151,2801,.84,565);
 spray(174,151,2850,1.05,15,.78,382);
 speedUp(3130,250);tipShine(pulse(t,3210,3438,3483,3750)*.78);
 if(under)wash(x,151,3261,1.17,702,false);
 return
}

const A=beats[i][0],slice=rad?'#ff3151':'#22ddff';
function trail(at,duration,angle,amp=1,flip=false,ax=100,ay=100){
 if(under)return;
 let v=(t-at+118)/duration,a=pulse(v,0,.29,.52,1);
 if(a<=.001)return;
 local(ax,ay,a,()=>{
  if(flip)g.scale(1,-1);
  const grad=g.createLinearGradient(-64,0,70,-19);grad.addColorStop(0,white);grad.addColorStop(.22,light);grad.addColorStop(.56,slice);grad.addColorStop(1,col(edge,0));
  path('M-57 18Q-22 -42 88 -6Q-3 -18 -57 18Z',grad);
  path('M-57 18Q-13 -41 75 -9Q-7 -31 -57 18Z',iceWhite);
  path('M-44 20Q-7 -13 52 -8Q-9 -9 -44 20Z',col(light,.92));
  if(rad) for(let j=0;j<5;j++)local(-29+j*12,-6-(j*3-j*j*.33),.87,()=>{
     path('M-3 -3L4 -2L2 4Z',hot);
  },.97-j*.078,-.27);
  if(v<.64)gleam(35-125*v,-20+42*v*v,sin(v*4.85),.82)
 },amp*(.74+.26*step(v*4)),angle+(v-.39)*(flip?-.88:.88))
}
function slashSpray(at,mag=1){
 hit(99,101,at,mag);
 spray(102,98,at-6,mag,16,-.54);
 if(!under)for(let j=0;j<7;j++){
    const u=(t-at-71*prng(j))/310;if(u<=0||u>=1)continue;
    const d=2.3+2.19*prng(j+7),l=(38+36*prng(j))*(1-(1-u)**3)*mag;
    spark(105+l*cos(d),99+l*sin(d),d,10*(1-u),1.1,j%2?mistBlue:light,1-u)
 }
}
if(i===1){
 wind(545,786,.69,124);
 tipShine(pulse(t,337,453,504,645),0);
 trail(A,356,.58,1.09);slashSpray(A,.94);
 if(!under)slash(124,111,921,-.28,.76,true);
 wash(x,150,1100,.58,367,false);return
}
if(i===3){
 wind(397,558,.4,89);tipShine(pulse(t,462,530,561,648),0);
 if(!under){
  const a=pulse(t,439,563,603,753);
  local(101,89,a,()=>{
    path('M-31 1L17 -4L57 2L10 5Z',light);path('M-40 1L47 -1L9 2Z',white)
  },1,.07);ripple(98,91,A,.63,.48,white,257)
 }
 hit(98,91,A,.75);spray(98,91,A,.6,9,-.64);return
}
if(i===4||i===14){
 const titan=i===14,b=titan?1.32:1;
 wind(A-265,A-7,.8*b);
 tipShine(pulse(t,A-386,A-294,A-232,A-91));
 if(under){
  const a=pulse(t,A-479,A-286,A-35,A+14);
  for(let j=0;j<3;j++)ring(100,149,14+49*(1-R(t,A-455,A))+j*5,6+j,col(j%2?light:hot,a),1.33)
 }
 if(titan){
  if(!under){
   const a=pulse(t,846,1008,1098,1266);
   for(let d of [-1,1])plume(q=>[101+d*(21+q*46)+q*37,141-119*q],7,a,qSeed(d),deepBlue,fire,mistBlue);
   function qSeed(d){return t*.008+d}
  }
  splitFloor(100,149,A,1.27);scour(98,149,A,1.34);
 }else trail(A,366,-1.04,.98,true,97,99);
 if(under)ripple(97,146,A,1.4*b,1.15,brine);
 hit(100,122,A,1.18*b);
 wash(97,151,A,1.41*b,569);
 spray(102,151,A,2.08*b,26,-.18,629);return
}
if(i===5){
 wind(563,A,.61);splitGuard(111,98,A-17,1.03);
 trail(A,377,-.94,1.13,true);slashSpray(A);
 if(!under)slash(97,91,A+65,-1.1,.92,true);
 return
}
if(i===6){
 wind(455,646,.35,95);hit(112,119,A,.71);
 if(!under){
   ripple(113,119,A,.61,1,mistBlue,259);
   for(let j=0;j<3;j++){
     let h=(t-635-j*53)/527;
     if(h<0||h>=1)continue;
     const Q=v=>[mix(116,cx,v),mix(119,cy,v)-(27-16*j)*sin(PI*v)];
     let a=pulse(h,0,.14,.84,1);
     plume(q=>Q(C(h-q*.38)),6,a,j+t*.015,'#124875','#33fbf6',iceWhite);
     diamond(...Q(h),.77,a,t*.006);
   }
   const a=pulse(t,1057,1170,1299,1488);
   for(let j=0;j<3;j++)diamond(cx-9+9*j,y-p.height-9,.64,a*R(t,1057+64*j,1110+64*j))
   glow(cx,cy,31,aqua,.47*a)
 }
 return
}
if(i===8){
 wind(502,776,.83,144);wind(907,1045,.49,103);
 for(let j=0;j<2;j++){const at=beats[i][j];trail(at,355,j?-.68:.35,j?1.14:.86,!!j);slashSpray(at,j?1.03:.74)}
 if(!under){
   let a=pulse(t,725,814,933,1102);
   for(let l of [-1,1])local(x,cy,a,()=>{
    g.scale(1,.39);
    let rot=(t-687)*.012+l*PI*.5;
    ring(0,0,63*z,63*z,light,4,rot,rot+1.92);ring(0,0,65*z,65*z,iceWhite,1.74,rot-.39,rot+1.98)
   })
 }
 speedUp(1234,77);wash(x,150,1212,.7,362,false);return
}
if(i===9){
 wind(463,734,1.04,183);
 if(under){
  for(let j=-2;j<=2;j++){
   let u=(t-460-j*6)/444,xx=mix(280,104,R(u,0,.53));
   plume(q=>[xx+q*147,99+j*(10+q*3)+5*q*sin(6*q+t*.012+j)],j===0?9:2.42,pulse(u,0,.34,.56,1),j,deepBlue,brine,white)
  }
 }
 if(!under){
  const a=pulse(t,613,693,733,857);
  spark(67,99,PI,196,.96,iceWhite,a);spark(106,104,PI,142,1.25,light,a);
  slash(100,101,A,-.075,1.16)
 }
 hit(97,101,A,1.1);spray(93,107,A,1.02,21,-.76);
 wash(x,151,861,.67,431);return
}
if(i===10){
 wind(583,975,.66,183);splitGuard(103,101,A,1.1);
 if(!under){
  for(let d of [-1,1])slash(109,102+9*d,A+15*d,.47*d,.92,d<0);
  for(let d of [-1,1])spark(93,105+12*d,PI+.17*d,68,2,hot,pulse(t,844,934,1018,1149))
 }
 hit(99,101,A,1.04);return
}
if(i===12){
 wind(518,947,.92,166);
 trail(A,341,.1,1.04);slashSpray(A,.86);
 // The second impact pulls a reef through the cracked sea floor.
 const shape='M-8 3L-6 -10L-18 -18L-19 -29L-15 -28L-13 -22L-7 -20L-9 -37L-18 -44L-17 -51L-11 -46L-7 -45L-4 -58L2 -63L4 -55L0 -42L3 -30L10 -34L11 -47L17 -52L17 -33L10 -25L5 -23L5 -14L17 -17L19 -23L24 -25L22 -12L8 -4L10 3Z';
 const hue=rad?'#fd3f67':'#ff7760',shine=rad?'#ffb8b8':'#ffddad';
 for(let j=0;j<7;j++){
   if(under!==(j%3!==0))continue;
   const U=97+(j-3)*16,T=1155+abs(j-3)*22,V=148+5*cos(j*6);
   const up=R(t,T,T+121),fade=1-R(t,1473+j*16,1776+j*17);
   if(!up||!fade)continue;
   local(U,V,fade,()=>{
    g.scale(1,up*(1+.16*sin(PI*up)));path(shape,'#9e2241',seaInk,2.36);
    path(shape,hue,shine,.79);
    path('M-5 0L-2 -14L-6 -26L-4 -42L-1 -54L-2 -36L1 -20L-1 -12L5 0Z',shine);
    path('M-13 -21L-8 -19L-9 -16Z M6 -25L14 -31L7 -27Z',white);
    for(let k=0;k<4;k++)ball(-6+13*prng(k),-33+prng(k+4)*22,1.08,shine)
   },(.78+.49*prng(j+7))*(under?1.23:.77),.15*(j-3))
 }
 splitFloor(96,150,1176,.91);hit(96,119,1220,1.05);
 wash(96,150,1181,1.22,496);spray(97,148,1161,1.61,21);
 fragments(96,125,1240,1.1,14);return
}
if(i===21){
 awakening(pulse(t,295,442,644,831));tipShine(pulse(t,433,540,633,701));
 wind(548,823,.64,157);wind(914,1090,.55,113);
 const a=pulse(t,702,812,1118,1319),b=pulse(t,983,1060,1158,1361);
 if(!under){
  local(99,100,1,()=>{
    for(let d of [1,-1]){
     let aa=d===1?a:b;
     local(0,0,aa,()=>{
       path('M-64 6L-32 -4L64 -3L25 2L39 3L-33 3Z',fire,light,.76);
       path('M-62 5L-2 -3L57 -3L-11 1Z',white)
     },1,d*.73)
    }
  })
  if(b>.01){gleam(99,100,b,1.4);ripple(99,100,1060,1.28,1,iceWhite,430)}
 }
 trail(780,335,.72,.9);trail(1060,357,-.73,1.17,true);
 hit(101,101,780,.74);hit(99,100,1060,1.15);spray(98,98,1050,1.23,23);
 fragments(95,100,1069,.83,16);return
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
