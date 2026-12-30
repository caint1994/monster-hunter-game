// Astralume • Standard and Radiant battle animation
window.ScanbornRemakes.register('Astralume', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","tilt":4,"name":"Ready","rect":[0,0,337,353],"pad":5,"width":97,"height":98,"hand":[-32.01,-31.359999999999996],"tip":[-39.77,-75.46000000000001],"core":[-26.19,-58.8],"crest":[-30.07,-91.14]},
  {"src":"std1","tilt":11,"name":"Inhale","rect":[337,0,317,361],"pad":5,"width":94,"height":99,"hand":[-30.080000000000002,-34.65],"tip":[-37.6,-80.19000000000001],"core":[-27.260000000000005,-60.39],"crest":[-28.2,-93.05999999999999]},
  {"src":"std1","tilt":0,"name":"Blink","rect":[654,0,336,343],"pad":5,"width":97,"height":98,"hand":[-30.07,-32.339999999999996],"tip":[-38.800000000000004,-71.53999999999999],"core":[-26.19,-58.8],"crest":[-30.07,-90.16000000000001]},
  {"src":"std1","tilt":-9,"name":"Set","rect":[0,361,374,305],"pad":5,"width":116,"height":88,"hand":[-52.2,-18.479999999999997],"tip":[-46.400000000000006,-37.84],"core":[-27.84,-30.799999999999997],"crest":[-39.44,-59.839999999999996]},
  {"src":"std1","tilt":2,"name":"Brace","rect":[374,361,364,325],"pad":5,"width":109,"height":96,"hand":[-51.23,-64.32],"tip":[-32.699999999999996,-73.92],"core":[-21.8,-58.56],"crest":[-21.8,-90.24]},
  {"src":"std1","tilt":-14,"name":"Guard","rect":[738,361,333,271],"pad":5,"width":110,"height":85,"hand":[-37.4,-22.950000000000003],"tip":[-42.9,-30.599999999999998],"core":[-20.9,-31.45],"crest":[-35.2,-55.25]},
  {"src":"std1","tilt":5,"name":"Deflect","rect":[0,686,352,355],"pad":5,"width":103,"height":95,"hand":[-48.41,-74.10000000000001],"tip":[-32.96,-79.8],"core":[-24.72,-65.55],"crest":[-24.72,-91.2]},
  {"src":"std1","tilt":28,"name":"Recoil","rect":[352,686,351,362],"pad":5,"width":99,"height":95,"hand":[-46.529999999999994,-58.9],"tip":[-23.759999999999998,-83.6],"core":[-25.740000000000002,-66.5],"crest":[-16.83,-91.2]},
  {"src":"std1","tilt":-19,"name":"Stagger","rect":[703,686,375,260],"pad":5,"width":118,"height":79,"hand":[-50.74,-27.65],"tip":[-44.84,-42.660000000000004],"core":[-27.139999999999997,-39.5],"crest":[-40.12,-67.14999999999999]},
  {"src":"std2","tilt":1,"name":"Draw back","rect":[0,0,349,324],"pad":5,"width":100,"height":96,"hand":[-38,-44.16],"tip":[-42,-70.08],"core":[-25,-52.800000000000004],"crest":[-32,-84.48]},
  {"src":"std2","tilt":-8,"name":"Swipe","rect":[349,0,421,260],"pad":5,"width":145,"height":82,"hand":[-68.14999999999999,-46.74],"tip":[-52.199999999999996,-54.11999999999999],"core":[-31.899999999999995,-41],"crest":[-37.7,-69.7]},
  {"src":"std2","tilt":-15,"name":"Follow","rect":[770,0,381,317],"pad":5,"width":117,"height":97,"hand":[-46.800000000000004,-7.759999999999996],"tip":[-52.65,-23.279999999999998],"core":[-24.570000000000004,-17.460000000000004],"crest":[-40.949999999999996,-43.65]},
  {"src":"std2","tilt":-3,"name":"Jab","rect":[0,324,379,288],"pad":5,"width":129,"height":92,"hand":[-61.919999999999995,-50.6],"tip":[-41.28,-59.800000000000004],"core":[-20.639999999999997,-45.08],"crest":[-29.669999999999998,-74.52000000000001]},
  {"src":"std2","tilt":-22,"name":"Sprint","rect":[379,324,424,177],"pad":5,"width":155,"height":69,"hand":[-69.75,-3.450000000000003],"tip":[-68.2,-26.22],"core":[-44.95,-20.01],"crest":[-52.699999999999996,-44.160000000000004]},
  {"src":"std2","tilt":20,"name":"Raise","rect":[803,324,330,357],"pad":5,"width":91,"height":101,"hand":[-41.86,-66.66],"tip":[-30.029999999999998,-85.85],"core":[-25.480000000000004,-69.69],"crest":[-20.93,-94.94]},
  {"src":"std2","tilt":-17,"name":"Slash","rect":[0,681,381,305],"pad":5,"width":127,"height":93,"hand":[-58.42,-9.299999999999997],"tip":[-50.800000000000004,-38.13],"core":[-22.86,-28.830000000000005],"crest":[-36.830000000000005,-55.8]},
  {"src":"std2","tilt":25,"name":"Uppercut","rect":[381,681,336,374],"pad":5,"width":94,"height":102,"hand":[-44.18,-95.88],"tip":[-25.380000000000003,-91.8],"core":[-22.56,-73.44],"crest":[-15.979999999999999,-98.94]},
  {"src":"std2","tilt":-34,"name":"Smash","rect":[717,681,383,377],"pad":5,"width":106,"height":103,"hand":[-47.7,-14.420000000000002],"tip":[-39.22,-20.599999999999994],"core":[-23.319999999999997,-24.72],"crest":[-29.680000000000003,-41.2]},
  {"src":"std3","tilt":-8,"name":"Focus","rect":[0,0,319,344],"pad":5,"width":98,"height":97,"hand":[-26.46,-52.38],"tip":[-35.28,-63.050000000000004],"core":[-21.56,-56.260000000000005],"crest":[-25.48,-84.39]},
  {"src":"std3","tilt":-13,"name":"Aim","rect":[319,0,383,296],"pad":5,"width":115,"height":88,"hand":[-44.85,-27.280000000000005],"tip":[-51.75,-43.12],"core":[-25.299999999999997,-37.84],"crest":[-39.099999999999994,-63.36]},
  {"src":"std3","tilt":5,"name":"Cast","rect":[702,0,408,291],"pad":5,"width":128,"height":88,"hand":[-61.44,-46.64],"tip":[-51.2,-64.24],"core":[-33.28,-52.8],"crest":[-40.96,-80.08]},
  {"src":"std3","tilt":35,"name":"Gather","rect":[0,344,412,303],"pad":5,"width":113,"height":86,"hand":[-51.980000000000004,-28.379999999999995],"tip":[-29.380000000000003,-75.68],"core":[-30.51,-51.6],"crest":[-21.47,-82.56]},
  {"src":"std3","tilt":15,"name":"Absorb","rect":[412,344,267,385],"pad":5,"width":84,"height":101,"hand":[-31.92,-60.599999999999994],"tip":[-29.4,-87.87],"core":[-22.68,-70.69999999999999],"crest":[-19.32,-96.96]},
  {"src":"std3","tilt":10,"name":"Bless","rect":[679,344,386,372],"pad":5,"width":107,"height":98,"hand":[-50.29,-64.67999999999999],"tip":[-27.82,-84.28],"core":[-24.61,-67.61999999999999],"crest":[-19.259999999999998,-95.06]},
  {"src":"std3","tilt":-22,"name":"Channel","rect":[0,729,322,345],"pad":5,"width":96,"height":96,"hand":[-30.72,-49.92],"tip":[-37.44,-57.599999999999994],"core":[-24.96,-53.760000000000005],"crest":[-33.599999999999994,-75.84]},
  {"src":"std3","tilt":22,"name":"Levitate","rect":[322,729,293,408],"pad":5,"width":83,"height":104,"hand":[-38.18,-49.92],"tip":[-31.54,-96.72],"core":[-27.389999999999997,-73.84],"crest":[-23.240000000000002,-101.92]},
  {"src":"std3","tilt":20,"name":"Release","rect":[615,729,371,405],"pad":5,"width":104,"height":98,"hand":[-48.879999999999995,-69.58],"tip":[-28.080000000000002,-84.28],"core":[-20.8,-67.61999999999999],"crest":[-18.72,-93.1]},
  {"src":"std4","tilt":11,"name":"Spring","rect":[0,0,362,363],"pad":5,"width":101,"height":96,"hand":[-47.47,-64.32],"tip":[-37.37,-78.72],"core":[-27.270000000000003,-63.35999999999999],"crest":[-28.28,-88.32000000000001]},
  {"src":"std4","tilt":-30,"name":"Tuck","rect":[362,0,309,326],"pad":5,"width":96,"height":93,"hand":[-12.48,-46.5],"tip":[-30.72,-51.150000000000006],"core":[-8.640000000000002,-56.73],"crest":[-30.72,-76.26]},
  {"src":"std4","tilt":-28,"name":"Dive","rect":[671,0,394,364],"pad":5,"width":112,"height":101,"hand":[-50.4,-8.079999999999997],"tip":[-39.199999999999996,-19.189999999999994],"core":[-25.759999999999998,-22.22],"crest":[-38.08,-40.400000000000006]},
  {"src":"std4","tilt":-29,"name":"Land","rect":[0,364,376,282],"pad":5,"width":118,"height":88,"hand":[-51.92,-4.400000000000004],"tip":[-37.76,-6.159999999999996],"core":[-18.879999999999995,-11.440000000000001],"crest":[-36.58,-31.68]},
  {"src":"std4","tilt":16,"name":"Rebound","rect":[376,364,340,354],"pad":5,"width":102,"height":95,"hand":[-46.92,-62.699999999999996],"tip":[-36.72,-82.65],"core":[-26.52,-67.45],"crest":[-27.540000000000003,-92.14999999999999]},
  {"src":"std4","tilt":13,"name":"Proud","rect":[716,364,394,315],"pad":5,"width":102,"height":95,"hand":[-42.839999999999996,-18.999999999999996],"tip":[-44.88,-69.35],"core":[-36.72,-51.300000000000004],"crest":[-34.68,-81.7]},
  {"src":"std4","tilt":15,"name":"Triumph","rect":[0,718,355,387],"pad":5,"width":101,"height":102,"hand":[-46.46,-81.60000000000001],"tip":[-28.28,-84.66],"core":[-25.25,-71.39999999999999],"crest":[-21.21,-97.92]},
  {"src":"std4","tilt":-22,"name":"Weaken","rect":[355,718,353,255],"pad":5,"width":123,"height":68,"hand":[-44.28,-21.759999999999998],"tip":[-46.74,-34],"core":[-23.37,-29.240000000000002],"crest":[-41.81999999999999,-54.400000000000006]},
  {"src":"std4","tilt":-35,"name":"Rest","rect":[708,718,401,185],"pad":5,"width":132,"height":59,"hand":[-60.720000000000006,-16.520000000000003],"tip":[-50.160000000000004,-17.700000000000003],"core":[-30.36,-22.42],"crest":[-48.839999999999996,-45.43]}
],rad:[
  {"src":"rad1","tilt":5,"name":"Ready","rect":[0,0,354,400],"pad":5,"width":116.39999999999999,"height":117.6,"hand":[-38.41199999999999,-38.80799999999999],"tip":[-45.396,-72.91199999999999],"core":[-32.01,-59.976],"crest":[-37.248,-87.024]},
  {"src":"rad1","tilt":12,"name":"Inhale","rect":[354,0,342,392],"pad":5,"width":112.8,"height":118.8,"hand":[-37.224,-38.01599999999999],"tip":[-41.736,-84.348],"core":[-31.020000000000003,-61.776],"crest":[-34.967999999999996,-92.664]},
  {"src":"rad1","tilt":-10,"name":"Blink","rect":[696,0,355,381],"pad":5,"width":116.39999999999999,"height":117.6,"hand":[-33.756,-34.104],"tip":[-45.396,-64.68],"core":[-29.099999999999998,-54.096],"crest":[-39.57599999999999,-82.32]},
  {"src":"rad1","tilt":-15,"name":"Set","rect":[0,400,371,229],"pad":5,"width":139.2,"height":105.6,"hand":[-57.072,-5.280000000000005],"tip":[-57.072,-32.736000000000004],"core":[-32.711999999999996,-23.231999999999996],"crest":[-52.895999999999994,-60.192]},
  {"src":"rad1","tilt":-8,"name":"Brace","rect":[371,400,381,347],"pad":5,"width":130.79999999999998,"height":115.19999999999999,"hand":[-61.47599999999999,-67.968],"tip":[-40.547999999999995,-71.42399999999999],"core":[-26.159999999999997,-59.327999999999996],"crest":[-34.007999999999996,-86.39999999999999]},
  {"src":"rad1","tilt":-18,"name":"Guard","rect":[752,400,338,270],"pad":5,"width":132,"height":102,"hand":[-23.759999999999998,-29.580000000000005],"tip":[-40.92,-35.699999999999996],"core":[-13.859999999999998,-34.68],"crest":[-39.6,-58.14000000000001]},
  {"src":"rad1","tilt":-7,"name":"Deflect","rect":[0,747,368,366],"pad":5,"width":123.6,"height":114,"hand":[-58.09199999999999,-72.96000000000001],"tip":[-40.788,-77.52],"core":[-28.427999999999997,-62.7],"crest":[-33.372,-91.2]},
  {"src":"rad1","tilt":28,"name":"Recoil","rect":[368,747,352,372],"pad":5,"width":118.8,"height":114,"hand":[-57.023999999999994,-68.39999999999999],"tip":[-36.827999999999996,-88.92],"core":[-33.264,-68.39999999999999],"crest":[-27.323999999999998,-98.03999999999999]},
  {"src":"rad1","tilt":-20,"name":"Stagger","rect":[720,747,374,285],"pad":5,"width":141.6,"height":94.8,"hand":[-55.224,-24.648],"tip":[-50.976,-39.816],"core":[-31.859999999999996,-38.868],"crest":[-53.808,-60.672]},
  {"src":"rad2","tilt":-3,"name":"Draw back","rect":[0,0,332,365],"pad":5,"width":120,"height":115.19999999999999,"hand":[-45.6,-43.775999999999996],"tip":[-46.800000000000004,-69.11999999999999],"core":[-27.599999999999998,-54.14399999999999],"crest":[-36,-82.94399999999999]},
  {"src":"rad2","tilt":-9,"name":"Swipe","rect":[332,0,432,233],"pad":5,"width":174,"height":98.39999999999999,"hand":[-83.52,-22.631999999999998],"tip":[-67.86,-33.455999999999996],"core":[-41.76,-23.615999999999996],"crest":[-59.16,-53.135999999999996]},
  {"src":"rad2","tilt":-13,"name":"Follow","rect":[764,0,371,336],"pad":5,"width":140.4,"height":116.39999999999999,"hand":[-63.18000000000001,-4.656000000000004],"tip":[-58.968,-16.296],"core":[-31.59,-15.132],"crest":[-51.948,-37.24799999999999]},
  {"src":"rad2","tilt":-6,"name":"Jab","rect":[0,365,379,271],"pad":5,"width":154.79999999999998,"height":110.39999999999999,"hand":[-72.75599999999999,-39.74399999999999],"tip":[-47.98799999999999,-50.78399999999999],"core":[-27.089999999999996,-36.431999999999995],"crest":[-41.796,-67.344]},
  {"src":"rad2","tilt":-19,"name":"Sprint","rect":[379,365,430,200],"pad":5,"width":186,"height":82.8,"hand":[-76.26,-7.451999999999997],"tip":[-79.98,-24.012],"core":[-50.220000000000006,-19.043999999999997],"crest":[-74.4,-43.056]},
  {"src":"rad2","tilt":15,"name":"Raise","rect":[809,365,322,374],"pad":5,"width":109.2,"height":121.19999999999999,"hand":[-51.324,-81.20399999999998],"tip":[-34.944,-95.74799999999999],"core":[-25.662,-78.78],"crest":[-28.392000000000003,-106.65599999999999]},
  {"src":"rad2","tilt":-23,"name":"Slash","rect":[0,739,399,284],"pad":5,"width":152.4,"height":111.6,"hand":[-71.628,-5.5800000000000045],"tip":[-57.912000000000006,-32.364000000000004],"core":[-33.528,-32.364000000000004],"crest":[-54.864,-54.684]},
  {"src":"rad2","tilt":18,"name":"Uppercut","rect":[399,739,340,392],"pad":5,"width":112.8,"height":122.39999999999999,"hand":[-53.016,-93.024],"tip":[-29.328,-94.24799999999999],"core":[-23.124000000000002,-74.66399999999999],"crest":[-23.688000000000002,-104.03999999999999]},
  {"src":"rad2","tilt":-31,"name":"Smash","rect":[739,739,399,375],"pad":5,"width":127.19999999999999,"height":123.6,"hand":[-59.78399999999999,-8.651999999999994],"tip":[-44.519999999999996,-19.776000000000003],"core":[-31.799999999999997,-23.48399999999999],"crest":[-41.97599999999999,-43.26]},
  {"src":"rad3","tilt":-10,"name":"Focus","rect":[0,0,299,383],"pad":5,"width":117.6,"height":116.39999999999999,"hand":[-39.983999999999995,-48.888],"tip":[-42.336,-64.02],"core":[-28.223999999999997,-55.87199999999999],"crest":[-38.80799999999999,-79.15199999999999]},
  {"src":"rad3","tilt":-20,"name":"Aim","rect":[299,0,390,246],"pad":5,"width":138,"height":105.6,"hand":[-52.44,-7.391999999999994],"tip":[-57.96,-16.896],"core":[-31.74,-16.896],"crest":[-55.2,-40.128]},
  {"src":"rad3","tilt":-4,"name":"Cast","rect":[689,0,405,249],"pad":5,"width":153.6,"height":105.6,"hand":[-72.192,-13.728],"tip":[-67.584,-38.016],"core":[-46.08,-24.287999999999997],"crest":[-58.367999999999995,-57.024]},
  {"src":"rad3","tilt":35,"name":"Gather","rect":[0,383,385,227],"pad":5,"width":135.6,"height":103.2,"hand":[-62.376,-10.319999999999999],"tip":[-48.815999999999995,-78.432],"core":[-44.74799999999999,-40.248000000000005],"crest":[-36.612,-83.59200000000001]},
  {"src":"rad3","tilt":22,"name":"Absorb","rect":[385,383,298,386],"pad":5,"width":100.8,"height":121.19999999999999,"hand":[-35.279999999999994,-64.236],"tip":[-26.208,-93.324],"core":[-25.2,-75.14399999999999],"crest":[-21.168000000000003,-100.59599999999999]},
  {"src":"rad3","tilt":10,"name":"Bless","rect":[683,383,355,379],"pad":5,"width":128.4,"height":117.6,"hand":[-60.348,-65.85600000000001],"tip":[-32.1,-78.79199999999999],"core":[-29.532,-64.68],"crest":[-26.964000000000002,-90.55199999999999]},
  {"src":"rad3","tilt":-15,"name":"Channel","rect":[0,769,326,382],"pad":5,"width":115.19999999999999,"height":115.19999999999999,"hand":[-39.16799999999999,-49.536],"tip":[-44.928,-58.751999999999995],"core":[-29.951999999999998,-54.14399999999999],"crest":[-42.623999999999995,-76.03199999999998]},
  {"src":"rad3","tilt":22,"name":"Levitate","rect":[326,769,302,418],"pad":5,"width":99.6,"height":124.8,"hand":[-32.867999999999995,-54.91199999999999],"tip":[-31.872,-104.832],"core":[-25.896,-79.872],"crest":[-23.903999999999996,-109.824]},
  {"src":"rad3","tilt":25,"name":"Release","rect":[628,769,366,405],"pad":5,"width":124.8,"height":117.6,"hand":[-58.656,-76.44],"tip":[-33.696,-89.37599999999999],"core":[-29.951999999999998,-71.73599999999999],"crest":[-23.712,-98.78399999999999]},
  {"src":"rad4","tilt":6,"name":"Spring","rect":[0,0,367,389],"pad":5,"width":121.19999999999999,"height":115.19999999999999,"hand":[-55.751999999999995,-66.816],"tip":[-44.843999999999994,-80.63999999999999],"core":[-31.511999999999997,-62.208],"crest":[-35.148,-91.008]},
  {"src":"rad4","tilt":-35,"name":"Tuck","rect":[367,0,295,305],"pad":5,"width":115.19999999999999,"height":111.6,"hand":[-17.28,-43.524],"tip":[-31.104,-47.988],"core":[-6.911999999999999,-55.8],"crest":[-42.623999999999995,-66.96]},
  {"src":"rad4","tilt":-24,"name":"Dive","rect":[662,0,397,377],"pad":5,"width":134.4,"height":121.19999999999999,"hand":[-61.824000000000005,-7.272000000000006],"tip":[-48.384,-18.18],"core":[-32.256,-18.18],"crest":[-45.696,-37.572]},
  {"src":"rad4","tilt":-25,"name":"Land","rect":[0,389,346,277],"pad":5,"width":141.6,"height":105.6,"hand":[-63.72,-5.280000000000005],"tip":[-50.976,-9.503999999999996],"core":[-28.32,-8.447999999999995],"crest":[-48.14399999999999,-31.680000000000003]},
  {"src":"rad4","tilt":10,"name":"Rebound","rect":[346,389,333,353],"pad":5,"width":122.39999999999999,"height":114,"hand":[-55.08,-70.67999999999999],"tip":[-50.184,-85.5],"core":[-33.048,-68.39999999999999],"crest":[-41.61599999999999,-95.75999999999999]},
  {"src":"rad4","tilt":8,"name":"Proud","rect":[679,389,363,353],"pad":5,"width":122.39999999999999,"height":114,"hand":[-51.407999999999994,-25.08],"tip":[-48.96,-76.38],"core":[-44.06399999999999,-55.86],"crest":[-41.61599999999999,-87.78]},
  {"src":"rad4","tilt":21,"name":"Triumph","rect":[0,742,354,379],"pad":5,"width":121.19999999999999,"height":122.39999999999999,"hand":[-56.96399999999999,-86.904],"tip":[-38.784,-96.696],"core":[-35.148,-77.112],"crest":[-30.299999999999997,-108.93599999999999]},
  {"src":"rad4","tilt":-33,"name":"Weaken","rect":[354,742,395,238],"pad":5,"width":147.6,"height":81.6,"hand":[-57.564,-12.24],"tip":[-53.135999999999996,-22.848],"core":[-34.686,-21.215999999999998],"crest":[-54.611999999999995,-43.248]},
  {"src":"rad4","tilt":-35,"name":"Rest","rect":[749,742,397,194],"pad":5,"width":158.4,"height":70.8,"hand":[-72.864,-9.912],"tip":[-60.192,-12.036000000000003],"core":[-34.848,-13.451999999999996],"crest":[-60.192,-31.859999999999996]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Astral Impact","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Cosmic Collapse","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Astral Harmonics","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Starfall Shift","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Astral Renewal","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Constellation Fall","ms":4280,"pre":320,"impact":2370,"aliases":[]},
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
take(13,[0,53,1,102,18,154,19,207,20,382,21,505,22,655,23,969,24,1145,32,1281,0],
 [92,3,1],[206,2,5],[311,-9,4],[443,-5,1],[560,0,4],[880,-2,8],[1098,-2,5],[1252,0,0]);
take(14,[0,28,21,70,27,126,28,214,29,283,17,327,30,554,21,662,8,776,3,909,31,1125,0],
 [46,3,0],[103,-9,31],[169,-28,61,.07],[199,-41,55,.19],[249,-55,38,.41],[296,-72,15,.89],[329,-88,0,1],[528,-84,0,.96],[632,-67,0,.57],[724,-41,0,.38],[794,-18,0],[976,0,0]);
take(15,[0,97,1,199,18,320,24,493,25,1082,32,1261,26,1462,25,1598,26,1873,14,1990,17,2130,19,2274,20,2470,24,2741,22,3084,23,3279,32,3454,1,3613,0],
 [171,2,0],[298,0,0],[420,0,5],[710,-4,22],[1034,-5,27],[1251,-10,23],[1450,-6,26],[1736,-3,26],[1904,-8,21],[2050,-19,12],[2178,-12,15],[2452,-7,13],[2699,-4,14],[2841,-2,11],[2930,-1,9],[3150,0,6],[3381,0,0]);
take(16,[0,64,3,145,4,268,5,910,4,1098,3,1256,1,1417,0],[208,-3,0],[936,-3,0],[1303,0,0]);
take(17,[8,42,7,219,31,289,8,432,3,551,31,708,0],[76,13,4],[124,12,3],[198,8,0],[253,6,0],[402,3,0],[677,0,0]);
take(18,[0,84,2,141,18,335,24,679,1,830,32,1038,1,1206,0],[152,-2,0],[612,0,0]);
take(19,[0,121,1,279,24,478,18,652,32,833,27,1022,25,1283,33,1935,25,2121,31,2228,32,2542,1,2678,0],
 [227,0,0],[724,0,0],[893,0,5],[1111,0,18],[1390,0,24],[1669,0,21],[1895,0,24],[2032,0,11],[2142,0,0],[2614,0,0]);
take(20,[8,56,7,222,31,338,8,509,3,601,34,1187,35],
 [99,10,2],[147,13,0],[221,8,0],[407,4,0],[570,0,0],[866,-1,0],[1170,-1,0],[1219,-4,0]);
take(21,[0,41,2,93,18,170,24,300,23,870,24,993,32,1132,1,1278,0],[100,0,0],[1042,0,0]);
take(22,[6,242,5,468,4,619,3,762,1,918,0],[58,8,0],[129,7,0],[281,3,0],[629,0,0]);

function headPoint(s){
 const {i,hx,hy,t,p,z}=s;
 const rest=i===20?R(t,468,1250):0,th=p.tilt*.014;
 let dz=(8.8+sin(t*TAU/2300)*1.05-rest*6)*z;
 return {x:hx+dz*sin(th),y:hy-dz*cos(th),th,fade:1-rest}
}
function regalia(g,s,clean){
 const {i,k,t,rad,z}=s;
 const {x,y,th,fade}=headPoint(s);
 if(fade<.001)return;
 g.save();g.translate(x,y);g.rotate(th);g.scale(z,z);g.globalAlpha*=fade;
 const bright=i===15?pulse(t,390,1050,2108,3160):i===19?pulse(t,354,1047,1809,2345):i===21?pulse(t,135,314,748,1086):[7,13,2,12].includes(i)?pulse(t,44,228,379,865):0;
 const stamp=(p,c,o,w)=>{const q=new Path2D(p); if(c){g.fillStyle=c;g.fill(q)}if(o){g.strokeStyle=o;g.lineWidth=w;g.stroke(q)}};
 const grad=g.createLinearGradient(-16,-7,14,3);[[0,'#ca740f'],[.21,'#fff3a6'],[.42,'#ffb921'],[.64,'#fff9b9'],[.91,'#ffb936'],[1,'#ffec93']].forEach(([u,c])=>grad.addColorStop(u,c));
 if(!clean){
  const a=g.createRadialGradient(0,0,1,0,0,16+bright*10);
  a.addColorStop(0,'#ffe481'+(Math.round(55+bright*105)).toString(16));a.addColorStop(1,'#ffbc3700');
  g.fillStyle=a;g.fillRect(-26,-26,52,52)
 }
 g.lineJoin='round';g.lineCap='round';
 if(rad){
   // Three swept four-point stars mounted on the arcing crown from the Standard portrait.
   stamp('M-17 0 Q-14 -4 -5 -3.5 Q10 -5 17 0 Q13 6 -3 5 Q-15 5 -17 0Z',null,'#702845',2.75);
   stamp('M-17 0 Q-14 -4 -5 -3.5 Q10 -5 17 0 Q13 6 -3 5 Q-15 5 -17 0Z',null,grad,1.53);
   stamp('M-15 2 L-16 -8 Q-10 -1 -8 -4 L-5 -7 L0 -13 L6 -5 Q9 -2 16 -9 L15 1 Q0 6 -15 2Z',grad,'#963d22',.68);
   stamp('M-14 -4 L-9 1 L-5 -2 L0 -8 L6 -2 L9 1 L14 -5 L13 1 Q0 4 -13 1Z','#9f418b');
   stamp('M-15 2 Q0 7 15 1',null,'#ffe57d',1.8);
   for(const side of [-1,1,0]){
    g.save();g.translate(side*13,-3);g.rotate(side*.23);
    if(side)g.scale(.55,.56);
    stamp('M0 -11 Q2 -2 9 0 Q2 1.5 0 10 Q-1.6 1.7 -9 0 Q-2 -2 0 -11Z',grad,'#98370c',.88);
    stamp('M0 -8 L2 -1 L6 0 L0 1 L0 7 L-2 1 L-6 0 L-1 -2Z','#fffbd1');
    if(!side)stamp('M0 -3.7L2.55 0L0 4.7L-2.55 0Z','#ff78b5','#fffde3',.69);
    g.restore()
   }
 }else{
   g.beginPath();g.ellipse(0,0,13.6,3.09,0,0,TAU);
   g.strokeStyle='#975333';g.lineWidth=2.67;g.stroke();g.strokeStyle=grad;g.lineWidth=1.9;g.stroke();
   g.beginPath();g.ellipse(0,-.32,13.53,3,0,.27,3);g.strokeStyle='#fff9b9';g.lineWidth=.86;g.stroke()
 }
 if(!clean){
  const r=rad?16:13.6,theta=t*TAU/2300+.9;
  g.translate(r*cos(theta),(rad?4.25:3)*sin(theta));const m=.56+.2*sin(2*theta)+bright*.6;g.scale(m,m);
  stamp('M-4 0 Q-.5 -.5 0 -5 Q.4 -.5 4 0 Q.5 .5 0 5 Q-.4 .5 -4 0Z','#ffffff')
 }
 g.restore()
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

function rawSample(i,t,rad=false){
 let k=0,dx=0,lift=0,f=0;
 if(!i)k=poseAt([0,677,1,1094,0,1659,2,1788,0,2713,1,3141,0,3995,2,4112,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:98,3:94,4:84,5:87,6:90,8:86,9:84,10:89,11:92,14:83}[i]||100);
  const fade=i===20?1-R(t,270,1185):1;
 const floating=i===0?-3.3*cos(TAU*t/2300):i===16||i===22?-1:0;
 let drift=i===0?1.65*sin(t*TAU/4600):0;
 if(i===12)lift+=4.7*pulse(t,102,433,722,1160);
 if(i===21)lift+=5.5*pulse(t,112,422,730,1101);
 if(i===7)lift+=4*pulse(t,110,221,550,790);
 if(i===15)lift+=1.3*sin(t*.015)*pulse(t,521,991,1930,2900);
 const drop=([4,14].includes(i)?pulse(t,240,338,449,773):0);
 const offset=(9.6+floating)*fade*(1-drop);
 const rt=fade*(1-drop);
 const settle=(k===0||k===1||k===2?0:Math.max(0,95-p.height/z)*.38)*rt;
 lift=Math.max(0,lift+offset+settle);
 const x=mix(X+dx+drift,p.width/2+edge,f),y=ground-lift;

 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,rx,ry,lift,f}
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
  ct.fillStyle=q.rad?'#ffab53bc':'#c67dffbc';ct.fillRect(0,0,w,h);
  echoes.set(p,cv)
 }
 g.save();g.globalAlpha*=a;
 g.drawImage(echoes.get(p),q.x+delay*.16-p.width/2-d*sx,q.y-p.height-d*sy,w*sx,h*sy);g.restore()
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z,rad}=s;
 if(!clean){
  pool(g,x,ground-2,p.width*.565,z*9.4,.91-.63*C(lift/38));
  if(i===20&&t>580){
const m=R(t,603,1240),foot=x-p.width*.185;
pool(g,foot,y-p.height*(rad?.054:.231),p.width*.36,6.01*z,.91*m);
pool(g,foot,y-p.height*(rad?.063:.234),p.width*.307,2.82*z,.96*m);
}
if(lift<4)pool(g,x-2*z,ground-1,p.width*.442,4.65*z,.84-.16*lift)
  if(i===9&&t>185&&t<596){
   speedEcho(g,s,109,.16);speedEcho(g,s,65,.27);speedEcho(g,s,31,.39)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);regalia(g,s,clean);
}
// Successive drawings can have a different centre of mass, for instance when the tail
// comes forward. Adjust only translation. Each cel remains a single whole drawing.
const smoothCache=new Map();
function weight(p){return [.72*p.cx+.28*p.x,.79*p.cy+.21*(p.y-.5*p.p.height)]}
function smoothed(i,t,rad){
 const key=(i*2+Number(rad))*10000+t;
 if(!smoothCache.has(key)){
   let x=0,y=0,n=0;
   for(let k=-6;k<=6;k++){
    const w=(1+cos(k*PI/7))/2;
    let [u,v]=weight(rawSample(i,t+16*k,rad));x+=w*u;y+=w*v;n+=w;
   }
   smoothCache.set(key,[x/n,y/n])
 }
 return smoothCache.get(key)
}
function poseAtTime(i,t,rad=false){
 const s=rawSample(i,t,rad);
 if(!i||t<0&&i!==22||i===20&&t>=1187)return s;
 const time=Math.floor(t/12)*12,r=(t-time)/12;
 const [x0,y0]=smoothed(i,time,rad),[x1,y1]=smoothed(i,time+12,rad),[u,v]=weight(s);
 const dx=6.7*Math.tanh((mix(x0,x1,r)-u)/9),dy=Math.min(s.lift,15*Math.tanh((mix(y0,y1,r)-v)/16));
 for(let q of ['x','cx','hx','fx','rx'])s[q]+=dx;
 for(let q of ['y','cy','hy','fy','ry'])s[q]+=dy;
 s.lift-=dy;return s
}

const palettes=[['#ffffff','#fff1ff','#efbfff','#c37aff','#7543c5','#261949'],['#ffffff','#fff8d4','#ffd580','#ff8277','#9d40bf','#230f3c']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#ffabe0':'#a1acff',alloy=rad?'#fff7c6':'#ffd7ff',mist=rad?'#ffc0fb':'#ced2ff',gold=rad?'#ffdb85':'#ffcc7c';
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
 if(under||t<0&&i===22)return;
 const d=(i===20?1-R(t,427,1005):1)*C(.33+.49*a+.12*sin(t*TAU/2300)),r=rad?6.8:4.2;
 local(cx,cy,d,()=>{
   glow(0,0,(12+10*a)*z,honey,.56);glow(0,0,(5+5*a)*z,ivory,.82);
   star(0,0,(.81+.8*a)*z*r,.92,white,.06);
   if(a>.12)star(0,0,(.36+.58*a)*z*r,a,ivory,.86)
 })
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
 if(amount<.006)return;
 const xx=x-78*z+flash*2,yy=91;
 if(under){
   glow(xx+4,yy,59*z,fire,.65*amount);
   glow(xx-11,yy,41*z,gold,flash*.66);return
 }
 local(xx,yy,amount,()=>{
  const grad=g.createLinearGradient(-33,-47,16,42);
  grad.addColorStop(0,col(hot,.92));grad.addColorStop(.35,col(fire,.52+flash*.22));
  grad.addColorStop(.7,col(edge,.4));grad.addColorStop(1,col(gold,.73));
  const d='M0 -52 L10 -17 L32 -16 L16 7 L21 44 L0 22 L-20 44 L-15 7 L-32 -16 L-10 -17Z';
  path(d,grad,gold,2.4);path(d,null,white,.67);
  const pts=[[0,-52],[32,-16],[21,44],[-20,44],[-32,-16]];
  pts.forEach(([a,b],j)=>{
   const [u,v]=pts[(j+2)%5];
   join(a,b,u,v,ivory,.88,.78);
   path('M0 0L'+a+' '+b+'L'+(9*cos((j+1)*1.257-1.57))+' '+(19*sin((j+1)*1.257-1.57))+'Z',col(j%2?white:light,.32));
   star(a,b,5+sin(t*.016+j*2),1,white,.2);
  });
  for(let j=0;j<5;j++){let a=t*.002+j*TAU/5;ring(0,0,31,48,col(white,.72),.92,a,a+.63)}
  glow(0,0,25,hot,.49+.5*flash);
  star(0,0,20,1,gold);star(0,0,15,1,white);star(0,0,8,1,ivory,PI/4);
 },z*H*(.34+.66*amount),.054)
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

// Constellation Fall. The stars of the drawn crown are the heads of the meteors.
if(i===15){
 if(t<=0||t>3530)return;
 const sun=rad?'#ffcf60':'#f2c2ff',aura=rad?'#ff672f':'#b063ff',trail=rad?'#ee338c':'#643fff',
       snow=rad?'#fff9c7':'#fff9ff',ink=rad?'#66144e':'#260e65',signal='#35e8ff';
 function link(A,B,U,V,L,Amt,W=1){
  ray(A,B,U,V,5*W,L,.14*Amt);
  ray(A,B,U,V,1.9*W,L,.54*Amt);
  ray(A,B,U,V,.84*W,white,Amt)
 }
 function glint(a,b,r,m,ang=0){
  if(m<.003)return;
  glow(a,b,2.1*r,aura,.57*m);
  star(a,b,.74*r,.89*m,sun,ang+.7854);
  star(a,b,r*1.23,m,sun,ang);star(a,b,r,m,white,ang);
  ball(a,b,r*.182,col(white,m))
 }
 const lightUp=pulse(t,45,305,680,1030),summon=pulse(t,294,650,1250,1820);
 if(under){
  glow(cx,cy,68,aura,.46*lightUp);
  glow(131,12,117,ink,.62*summon);
  glow(136,7,69,aura,.16*summon);
  // Broken reflections of the falling light and the stolen Signal on the lake.
  for(const [x0,amp,hue] of [
   [129,.38*summon,sun],[92,pulse(t,1850,2050,2400,2840),sun],
   [cx,pulse(t,2570,2900,3110,3420)*.74,signal]]){
   if(amp<.01)continue;
   local(x0,156,amp,()=>{
    g.scale(1,.32);glow(0,7,68,hue,.44)
   });
   for(let n=0;n<37;n++){
    const v=prng(n+815),w=prng(n+352),m=.5+.5*sin(t*.008+n*2.4);
    const X=x0+(v-.5)*(30+39*w)+m*3,Y=154+w*52+.48*m;
    ray(X,Y,X+1+9*m,Y,.59+.79*v,n%3?hue:white,amp*(.31+.49*m)*(1-w))
   }
  }
  // Thin showers at the far plane give depth before the main fall.
  if(t>1270&&t<2650)for(let j=0;j<29;j++){
   const u=C((t-1280-778*prng(619+j))/(336+242*prng(10+j)));
   if(!u||u>=1)continue;
   const v=prng(681+j),xx=-12+479*prng(37+j)-87*u,yy=-39+u*(109+v*98);
   const a=sin(PI*u)*(.61-.3*v);
   ray(xx,yy,xx+17+v*13,yy-(21+v*28),1.12,sun,a);
   spark(xx,yy,2.19,17,.7,white,a);star(xx,yy,2.5,a,white,.16)
  }
 }else if(lightUp>0){
  for(let j=0;j<9;j++){
   const q=C((t-41-j*27)/342),th=j*2.4+q*1.7,d=(1-q*q)*(15+22*prng(92+j));
   star(fx+cos(th)*d,fy+sin(th)*d*.78,1.9+2.8*sin(q*PI),sin(PI*q),j%2?sun:white,th)
  }
  glint(fx,fy,10+2.5*cos(.017*t),lightUp,.22);
 }
 // origin, link cue, release cue, hit cue, size, impact
 const nodes=[
   [190,-1,558,1369,2050,1.08,94,95], [164,17,641,1730,2220,.63,117,100],
   [133,-11,733,1619,2140,1.32,83,108],[109,16,824,1950,2340,.63,72,117],
   [67,-2,912,1790,2300,.96,55,103], [92,33,990,1970,2420,.69,84,128],
   [129,42,1054,1940,2480,.83,103,124],[169,32,1110,1725,2280,.76,110,132]
 ];
 if(!under&&t<1850){
  const m=pulse(t,319,430,617,893),a=R(t,326,558),b=R(t,559,863);
  const cast=q=>[curve(fx,fx-38,190,q),curve(fy,fy*.53,-1,q)];
  if(m>0){
   for(let j=0;j<9;j++){
    const A=cast(mix(b,a,j/9)),B=cast(mix(b,a,(j+1)/9));
    link(...A,...B,sun,m*(.34+j*.068),.98)
   }
   glint(...cast(a),7,m)
  }
  for(let j=0;j<12;j++){
   const [v,w]=j<8?[j,(j+1)%8]:[[1,7],[3,5],[1,3],[2,6]][j-8];
   const [A,B,,startA]=nodes[v],[U,V,when,startB]=nodes[w];
   const at=j<7?when:j===7?1154:1200,finish=Math.min(startA,startB);
   const u=R(t,at-86,at+1),bright=pulse(t,at-100,at,finish-31,finish+54);
   if(bright>0)link(A,B,mix(A,U,u),mix(B,V,u),sun,bright*(j<8?1:.54),j<8?1.34:.77)
  }
  const flash=pulse(t,1088,1152,1162,1368);
  if(flash>.01){
   spark(133,-11,0,98,.93,snow,flash);spark(133,-11,PI,98,.93,snow,flash);
   ripple(133,-11,1141,.61,1,sun,300)
  }
 }
 for(let j=0;j<nodes.length;j++){
  const [A,B,when,release,hitTime,size,U,V]=nodes[j];
  if(t<when-50||t>hitTime+149)continue;
  const ready=pulse(t,when-50,when+33,release-4,release+116);
  if(!under&&ready>.001){
   const beat=pulse(t,when-30,when+28,when+34,when+164)+pulse(t,1107,1154,1190,1390);
   const d=(7.9+beat*4+sin(.018*t+j)*1.3)*size;
   glint(A,B,d,ready,.11);
   if(size>.95)ring(A,B,9.5,9.5,col(sun,ready*.73),.83,.36*t*.006,.36*t*.006+4.96)
  }
  if(t<=release)continue;
  const q=C((t-release)/(hitTime-release)),f=q*(.35+.65*q);
  const ax=mix(A,U,f),ay=mix(B,V,f),theta=Math.atan2(V-B,U-A);
  const r=size*(.47+.67*f),a=pulse(t,release,release+68,hitTime-16,hitTime+147);
  if(under){glow(ax,ay,r*39,aura,.64*a);continue}
  const length=Math.min(119*size,Math.hypot(U-A,V-B)*f+1)*(1-R(t,hitTime,hitTime+147));
  if(length<1)continue;
  local(ax,ay,a,()=>{
   const c=g.createLinearGradient(0,0,-length,0);
   c.addColorStop(0,snow);c.addColorStop(.11,sun);c.addColorStop(.39,aura);c.addColorStop(.79,col(trail,.42));c.addColorStop(1,col(trail,0));
   g.save();g.scale(length/100,r);
   path('M6 0C0 -13 -14 -9 -34 -12L-28 -9L-100 -3L-63 0L-90 5L-34 8L-42 12C-12 8 0 11 6 0Z',c);
   path('M6 0Q-2 -9 -28 -6L-21 -4L-92 -1L-36 2L-51 4Q-2 8 6 0Z',col(snow,.84));
   path('M5 0L-14 -4L-11 -1L-70 0L-25 2L-17 4Z',white);
   g.restore();
   for(let k=0;k<9;k++){
    const u=mod(t*.0026+prng(j*11+k),1),d=(k%2?1:-1)*(r*7+u*9);
    spark(-u*length,d,0,3+13*prng(k+317),.57+.91*(1-u),k%3?sun:white,.93*sin(PI*u))
   }
   glint(0,0,13*r,1,-theta+.34)
  },1,theta)
 }
 for(const [X,Y,T,K] of [[94,95,2050,1.36],[67,103,2300,.84],[103,124,2480,.69]]){
  if(t<T||t>T+530)continue;
  hit(X,Y,T,K);
  const q=C((t-T)/530),w=1-q,a=w*w;
  if(under){
   glow(X,Y,82*K,aura,a*.54);
   for(let j=0;j<7;j++){
    let th=j*TAU/7+T*.71+.42*q;
    spark(X,Y,th,124*K*(.7+q),4.4*w,sun,.7*a);
    spark(X,Y,th,103*K*(.7+q),1.4*w,white,a)
   }
  }else{
   for(let j=0;j<19;j++){
    let th=j*2.4+T*.71,h=prng(j+51),d=K*(16+h*48)*(1-w*w*w);
    let A=X+d*cos(th),B=Y+d*.83*sin(th)+q*q*26;
    star(A,B,2.4+4.1*h,w,j%2===0?white:sun,th+q*2)
   }
   if(q<.29)glint(X,Y,43*K*(1-q/.29),w,.18)
  }
 }
 // Three parallel arcs of cyan crystals make the direction of Signal transfer explicit.
 if(t>=2375&&t<3510){
  const m=pulse(t,2440,2610,2690,2930),b=pulse(t,2751,2882,3100,3460);
  if(under){
   glow(96,110,48,signal,.61*m);glow(cx,cy,59,signal,.6*b)
  }
  for(let j=0;j<6;j++){
   const start=2400+j*64,end=2870+j*69;
   if(t<start||t>end+113)continue;
   const q=C((t-start)/(end-start)),to=t<end?poseAtTime(15,end,rad):s;
   const S=88+13*cos(.28+j*2.4),T=111+16*sin(.28+j*2.4),H=4+35*(j%3);
   const line=v=>[curve(S,160,to.cx,v),curve(T,H,to.cy,v)];
   const [U,V]=line(q),a=pulse(t,start,start+68,end-9,end+113);
   if(under){glow(U,V,18,signal,.65*a);continue}
   for(let n=0;n<14;n++){
    const v=q-n*.046,u=Math.max(0,v-.047);if(v<0)break;
    const A=line(v),B=line(u);
    const w=1-n/14;
    ray(...A,...B,w*4,signal,a*w*.47);ray(...A,...B,w*1.48,'#ddffff',a*w)
   }
   const [P,Q]=line(q+.02);
   local(U,V,a,()=>{
    glow(0,0,13,signal,.77);
    path('M-10 0L-1 -4L7 0L-1 4Z','#00a1ea','#97ffff',1.02);
    path('M-9 0L-1 -4L7 0L-1 -1Z',white);
    path('M-8 0L1 0L-1 4Z',signal);
    star(2,-1,4.5,1,white,.16)
   },1-(j%2)*.26,Math.atan2(Q-V,P-U))
  }
  if(!under){
   const w=pulse(t,2780,2887,3169,3446);
   glow(cx,cy,17,signal,w*.8);
   star(cx,cy,(12+2*cos(t*.046))*z,w,'#baffff',.14);
   star(cx,cy,8*z,w,white,.92);
   ripple(cx,cy,2860,.66,1,signal,475);ripple(cx,cy,3025,.91,1,signal,421)
  }
 }
 return
}

if(i===0||t<0&&i!==22){
 wingLight(i===0?.54*(pulse(t,333,714,927,1402)+pulse(t,2420,2771,3020,3460)):0);
 return
}
if(i===21){
 const a=pulse(t,124,361,858,1241);
 const heart=poseAtTime(21,555,rad);
 if(under){
  glow(x,87,95,honey,.49*a);
  for(let j=0;j<23;j++){
    let q=mod(t*.00117+prng(j+37),1),xx=x+(.5-prng(j+101))*224,yy=153-132*q;
    spark(xx,yy,-1.39,3+prng(j+20)*10,.81,j%3?ivory:gold,a*sin(PI*q))
  }
  local(x,91,.87*a,()=>{
    for(let j=0;j<12;j++){
     local(0,0,.88,()=>{
       path('M-9 -23L0 -70L9 -23L0 -12Z',col(honey,.23),col(gold,.44),.79);
       path('M-3 -47L0 -74L3 -47L0 -25Z',col(ivory,.57));
       star(0,-72,5,1,white)
     },1,j*TAU/12+t*.0005)
    }
    ring(0,0,59,59,col(ivory,.58),1);ring(0,0,62,62,honey,1.5);
  },.87+.13*a);
 }
 wingLight(a);
 for(let j=0;j<3;j++){
   const at=286+j*175,q=C((t-at)/496),aa=pulse(q,0,.12,.62,1);
   rings(x,149,at+40,565,1.15,j===1?ivory:honey);
   for(const m of [-1,1]){
    const finish=x+m*(126-11*abs(1-j)),ey=50+40*j;
    const trace=q=>[curve(heart.cx,x+m*76,finish,q),curve(heart.cy,5+37*j,ey,q)];
    if(!under&&aa>.01){
      ribbon(trace,q,.53,4,honey,aa,.11);ribbon(trace,q,.54,1.25,ivory,aa);
      const [u,v]=trace(q);
      glow(u,v,18,honey,aa*.7);star(u,v,11,aa,gold,q*PI);
      star(u,v,7.5,aa,white,q*PI+.1);
    }
    if(!under){
     let s0=C((t-at-360)/325);
     cure(finish,ey-8*s0,.7+.49*sin(s0*PI),sin(s0*PI),honey);
     ripple(finish,ey,at+425,.39,.93,honey,256)
    }
   }
 }
 rise(x,142,420,666,9,58,gold);
 if(!under&&k===23){glow(fx,fy,15,honey,.87*a);star(fx,fy,8.8,a,ivory,.32)}
 return
}
if(i===12){
 const q=poseAtTime(12,500,rad);
 for(let j=0;j<7;j++){
  let m=j-3,xx=q.cx+37*m-21,yy=-7+abs(m)*3,fin=470+j*40;
  const trace=a=>[curve(xx,q.cx+m*28,q.cx,a),curve(yy,q.cy*.77,q.cy,a)];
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
  ripple(q.cx,q.cy,471,.72,1,light,339);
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
 const xx=x-96*z,yy=86;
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
 const a=pulse(t,580,1253,1789,2140);
 if(under){
  glow(x,y-57,85,fire,.59*a);
  local(x,y-51,.96*a,()=>{
   for(let n=0;n<12;n++){
    const theta=n*PI/6,q=n%3?76:96;
    local(0,0,.89,()=>{
     path('M-8 -57 Q-4 -68 0 -'+q+' Q4 -68 8 -57 L0 -27Z',col(light,.58),gold,1.11);
     path('M-2 -56L0 -'+q+'L2 -56L0 -41Z',ivory);
     star(0,-q,5+1.9*cos(t*.006+n*.5),.87,white,.23)
    },1,theta)
   }
   for(const r of [56,61,74])ring(0,0,r,r,col(r===61?light:gold,.81),r===61?2.1:1);
   for(let j=0;j<24;j++){
    const ang=j*TAU/24+t*.00037;
    star(cos(ang)*68,sin(ang)*68,j%2?3.7:5,.96,j%2?white:honey,ang)
   }
  },.78+.18*a,.083*sin(t*.006));
  for(let j=0;j<39;j++){
    let phase=mod(t*.00083+prng(j+52),1);
    let u=x+sin(j*2.4)*(68+prng(j+66)*62),v=156-175*phase;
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
   let u=mix(a.rx-2,98,q)-over*24,v=curve(a.ry,68+13*j,100,q),h=11+22*q+7*over;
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
 const hx=rx-1,hy=ry;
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
 const collapse=pulse(t,123,268,330,527),fall=R(t,242,437);
 local(99,99,collapse,()=>{
   for(let m=0;m<3;m++)local(0,0,1,()=>{
    const A=34-26*fall;
    ring(0,0,A,A*.44,col(fire,.93),2.1);
    ring(0,0,A-1,A*.44-.9,hot,.69);
    star(A,0,4,1,ivory,-t*.009)
   },1,m*PI/3+t*.006);
 },1);
 hit(102,99,340,1.04);return
}
if(i===13){
 const g0=poseAtTime(13,223,rad);
 for(let j=0;j<3;j++){
  const trace=q=>[curve(g0.rx,165,102,q),curve(g0.ry,19+56*j,98,q)];
  shoot(trace,126+j*26,340+j*13,j===1?1.48:.73,j===1?gold:light);
 }
 hit(101,99,340,1.06);
 if(!under)ripple(101,99,340,1.09,.86,gold,322);
 const h=poseAtTime(13,795,rad),mend=pulse(t,487,712,921,1288);
 for(let j=0;j<3;j++){
  const from=406+j*52,fin=734+j*65;
  const echo=q=>[curve(103,171,h.cx,q),curve(99,9+32*j,h.cy,q)];
  shoot(echo,from,fin,1.04-j*.1,j%2?honey:aqua)
 }
 if(under)glow(x,92,71,aqua,.47*mend);
 else {
  let u=R(t,760,1194);
  const pass=q=>[mix(h.cx,344,q),curve(h.cy,30,94,q)];
  const [U,V]=pass(u),a=sin(u*PI);
  ribbon(pass,u,.66,4,aqua,a);cure(U,V,1.13,a,aqua);
  star(h.cx,h.cy,13,mend,white,t*.007);
 }
 rise(x,142,585,513,7,54,aqua);rings(x,149,606,578,.83,aqua);wingLight(mend);return
}
const contact=poseAtTime(i,340,rad),px=Math.min(133,contact.fx),py=Math.min(130,Math.max(75,contact.fy)),u=pulse(t,116,232,339,482);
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
