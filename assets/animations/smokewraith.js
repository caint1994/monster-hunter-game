// Smokewraith • Standard and Radiant battle animation
window.ScanbornRemakes.register('Smokewraith', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Stance","rect":[0,0,341,411],"pad":5,"width":92,"height":104,"hand":[-15.639999999999999,-62.4],"tip":[-1.8400000000000016,-63.44],"core":[-2.76,-49.92],"crest":[-18.400000000000002,-72.8]},
  {"src":"std1","name":"Flare","rect":[341,0,343,413],"pad":5,"width":91,"height":106,"hand":[-16.38,-63.599999999999994],"tip":[-2.730000000000002,-65.72],"core":[-2.73,-50.879999999999995],"crest":[-16.38,-77.38]},
  {"src":"std1","name":"Blink","rect":[684,0,334,365],"pad":5,"width":92,"height":98,"hand":[-18.400000000000002,-63.7],"tip":[-3.679999999999998,-63.7],"core":[-2.76,-47.04],"crest":[-21.159999999999997,-73.5]},
  {"src":"std1","name":"Crouch","rect":[0,413,334,351],"pad":5,"width":96,"height":87,"hand":[-21.119999999999997,-42.63],"tip":[-4.799999999999999,-46.11],"core":[-2.88,-41.76],"crest":[-26.880000000000003,-50.46000000000001]},
  {"src":"std1","name":"Twist","rect":[334,413,355,402],"pad":5,"width":93,"height":99,"hand":[-13.950000000000003,-58.41000000000001],"tip":[-0.9300000000000008,-61.38],"core":[-2.79,-47.519999999999996],"crest":[-22.32,-69.3]},
  {"src":"std1","name":"Bound","rect":[689,413,342,396],"pad":5,"width":82,"height":87,"hand":[-24.599999999999998,-53.94],"tip":[-16.400000000000002,-57.419999999999995],"core":[-2.46,-41.76],"crest":[-32.800000000000004,-62.64]},
  {"src":"std1","name":"Rend","rect":[0,815,406,359],"pad":5,"width":100,"height":84,"hand":[-34,-41.16],"tip":[-20,-45.36],"core":[-3,-40.32],"crest":[-42,-50.4]},
  {"src":"std1","name":"Jab","rect":[406,815,311,393],"pad":5,"width":81,"height":91,"hand":[-22.680000000000003,-49.14],"tip":[-11.340000000000002,-53.690000000000005],"core":[-2.4299999999999997,-43.68],"crest":[-29.97,-59.15]},
  {"src":"std1","name":"Sweep","rect":[717,815,414,350],"pad":5,"width":100,"height":78,"hand":[-32,-34.31999999999999],"tip":[-20,-39.78],"core":[-3,-37.44],"crest":[-42,-42.120000000000005]},
  {"src":"std2","name":"Coil","rect":[0,0,380,328],"pad":5,"width":85,"height":72,"hand":[-13.599999999999998,-33.12],"tip":[-1.7000000000000015,-35.28],"core":[-2.55,-34.56],"crest":[-19.549999999999997,-40.32000000000001]},
  {"src":"std2","name":"Ascend","rect":[380,0,287,426],"pad":5,"width":74,"height":106,"hand":[-22.2,-68.9],"tip":[-10.360000000000001,-73.14],"core":[-2.2199999999999998,-50.879999999999995],"crest":[-22.2,-84.80000000000001]},
  {"src":"std2","name":"Dash","rect":[667,0,447,268],"pad":5,"width":122,"height":72,"hand":[-43.92,-30.240000000000002],"tip":[-34.160000000000004,-36],"core":[-3.6599999999999997,-34.56],"crest":[-52.46,-38.160000000000004]},
  {"src":"std2","name":"Dive","rect":[0,426,369,305],"pad":5,"width":108,"height":93,"hand":[-32.4,-7.439999999999996],"tip":[-22.680000000000003,-16.740000000000006],"core":[-3.2399999999999998,-44.64],"crest":[-43.2,-15.810000000000004]},
  {"src":"std2","name":"Skid","rect":[369,426,399,320],"pad":5,"width":99,"height":71,"hand":[-26.73,-31.239999999999995],"tip":[-15.839999999999998,-34.79],"core":[-2.9699999999999998,-34.08],"crest":[-32.669999999999995,-40.470000000000006]},
  {"src":"std2","name":"Apex","rect":[768,426,327,383],"pad":5,"width":83,"height":84,"hand":[-19.09,-52.92],"tip":[-7.470000000000002,-56.279999999999994],"core":[-2.4899999999999998,-40.32],"crest":[-22.41,-64.68]},
  {"src":"std2","name":"Slash","rect":[0,809,343,420],"pad":5,"width":90,"height":105,"hand":[-22.5,-65.1],"tip":[-6.300000000000001,-66.15],"core":[-2.6999999999999997,-50.4],"crest":[-20.7,-80.85000000000001]},
  {"src":"std2","name":"Stomp","rect":[343,809,289,445],"pad":5,"width":80,"height":102,"hand":[-11.200000000000001,-52.02],"tip":[4.0000000000000036,-57.120000000000005],"core":[-2.4,-48.96],"crest":[-16,-59.16000000000001]},
  {"src":"std2","name":"Split","rect":[632,809,425,405],"pad":5,"width":108,"height":92,"hand":[-20.52,-53.36000000000001],"tip":[-4.319999999999998,-57.04],"core":[-3.2399999999999998,-44.16],"crest":[-27,-63.48]},
  {"src":"std3","name":"Focus","rect":[0,0,344,422],"pad":5,"width":83,"height":97,"hand":[-9.959999999999999,-59.17],"tip":[3.320000000000003,-60.14],"core":[-2.4899999999999998,-46.559999999999995],"crest":[-13.279999999999998,-68.86999999999999]},
  {"src":"std3","name":"Gather","rect":[344,0,296,419],"pad":5,"width":78,"height":101,"hand":[-18.72,-56.56],"tip":[-7.799999999999998,-61.61],"core":[-2.34,-48.48],"crest":[-26.519999999999996,-61.61]},
  {"src":"std3","name":"Cast","rect":[640,0,392,368],"pad":5,"width":98,"height":85,"hand":[-29.4,-42.5],"tip":[-15.679999999999998,-45.050000000000004],"core":[-2.94,-40.8],"crest":[-37.24,-50.150000000000006]},
  {"src":"std3","name":"Guard","rect":[0,422,336,349],"pad":5,"width":86,"height":86,"hand":[-18.060000000000002,-42.14],"tip":[-3.439999999999998,-45.580000000000005],"core":[-2.58,-41.28],"crest":[-25.8,-51.6]},
  {"src":"std3","name":"Brace","rect":[336,422,345,316],"pad":5,"width":91,"height":76,"hand":[-22.75,-31.160000000000004],"tip":[-8.190000000000003,-38.76],"core":[-2.73,-36.48],"crest":[-30.939999999999998,-34.959999999999994]},
  {"src":"std3","name":"Unfurl","rect":[681,422,383,412],"pad":5,"width":94,"height":108,"hand":[-17.86,-74.52],"tip":[-2.8200000000000025,-74.52],"core":[-2.82,-51.839999999999996],"crest":[-9.399999999999999,-89.64]},
  {"src":"std3","name":"Aim","rect":[0,834,362,408],"pad":5,"width":93,"height":99,"hand":[-18.6,-60.39],"tip":[-3.719999999999998,-61.38],"core":[-2.79,-47.519999999999996],"crest":[-25.110000000000003,-70.28999999999999]},
  {"src":"std3","name":"Recoil","rect":[362,834,368,410],"pad":5,"width":95,"height":99,"hand":[-9.499999999999998,-76.23],"tip":[3.8000000000000034,-74.25],"core":[-2.85,-47.519999999999996],"crest":[3.8000000000000034,-86.13]},
  {"src":"std3","name":"Weaken","rect":[730,834,327,378],"pad":5,"width":83,"height":89,"hand":[-16.6,-46.28],"tip":[-4.9799999999999995,-50.730000000000004],"core":[-2.4899999999999998,-42.72],"crest":[-29.88,-48.06]},
  {"src":"std4","name":"Recover","rect":[0,0,324,328],"pad":5,"width":98,"height":93,"hand":[-15.679999999999998,-42.779999999999994],"tip":[0.9800000000000009,-47.43],"core":[-2.94,-44.64],"crest":[-22.54,-52.080000000000005]},
  {"src":"std4","name":"Poise","rect":[324,0,345,413],"pad":5,"width":95,"height":105,"hand":[-16.15,-59.85000000000001],"tip":[0,-60.900000000000006],"core":[-2.85,-50.4],"crest":[-15.199999999999998,-72.44999999999999]},
  {"src":"std4","name":"Lift","rect":[669,0,339,419],"pad":5,"width":85,"height":109,"hand":[-22.1,-71.94],"tip":[-11.05,-73.02999999999999],"core":[-2.55,-52.32],"crest":[-17.85,-88.29]},
  {"src":"std4","name":"Triumph","rect":[0,419,364,419],"pad":5,"width":97,"height":113,"hand":[-18.43,-76.83999999999999],"tip":[-4.849999999999999,-80.22999999999999],"core":[-2.9099999999999997,-54.239999999999995],"crest":[-9.699999999999998,-93.78999999999999]},
  {"src":"std4","name":"Turn","rect":[364,419,316,409],"pad":5,"width":87,"height":101,"hand":[-18.270000000000003,-69.69],"tip":[-2.610000000000002,-70.69999999999999],"core":[-2.61,-48.48],"crest":[-17.400000000000002,-80.80000000000001]},
  {"src":"std4","name":"Crest","rect":[680,419,334,420],"pad":5,"width":96,"height":109,"hand":[-15.359999999999998,-69.76],"tip":[-1.9200000000000017,-70.85000000000001],"core":[-2.88,-52.32],"crest":[-15.359999999999998,-83.93]},
  {"src":"std4","name":"Stagger","rect":[0,839,297,372],"pad":5,"width":88,"height":86,"hand":[-17.6,-50.74000000000001],"tip":[-1.7600000000000016,-55.9],"core":[-2.6399999999999997,-41.28],"crest":[-28.16,-55.9]},
  {"src":"std4","name":"Kneel","rect":[297,839,310,308],"pad":5,"width":80,"height":67,"hand":[-22.400000000000002,-37.52],"tip":[-8.799999999999999,-40.87],"core":[-2.4,-32.16],"crest":[-28.799999999999997,-42.21]},
  {"src":"std4","name":"Fallen","rect":[607,839,484,178],"pad":5,"width":122,"height":44,"hand":[-37.82,-5.720000000000001],"tip":[-34.160000000000004,-17.16],"core":[-3.6599999999999997,-21.119999999999997],"crest":[-52.46,-11]}
],rad:[
  {"src":"rad1","name":"Stance","rect":[0,0,371,379],"pad":5,"width":110.39999999999999,"height":124.8,"hand":[-26.496,-73.632],"tip":[-11.039999999999997,-77.376],"core":[-3.312,-59.903999999999996],"crest":[-33.12,-86.112]},
  {"src":"rad1","name":"Flare","rect":[371,0,365,402],"pad":5,"width":109.2,"height":127.19999999999999,"hand":[-24.023999999999997,-71.232],"tip":[-10.919999999999998,-75.048],"core":[-3.276,-61.05599999999999],"crest":[-28.392000000000003,-83.95199999999998]},
  {"src":"rad1","name":"Blink","rect":[736,0,387,332],"pad":5,"width":110.39999999999999,"height":117.6,"hand":[-28.703999999999997,-77.61599999999999],"tip":[-15.456,-82.32],"core":[-3.312,-56.44799999999999],"crest":[-34.224,-91.728]},
  {"src":"rad1","name":"Crouch","rect":[0,402,371,283],"pad":5,"width":115.19999999999999,"height":104.39999999999999,"hand":[-36.864,-59.508],"tip":[-23.04,-63.68399999999999],"core":[-3.4559999999999995,-50.111999999999995],"crest":[-47.232,-70.99199999999999]},
  {"src":"rad1","name":"Twist","rect":[371,402,358,365],"pad":5,"width":111.6,"height":118.8,"hand":[-22.32,-74.844],"tip":[-33.48,-76.032],"core":[-3.348,-57.023999999999994],"crest":[-43.524,-86.72399999999999]},
  {"src":"rad1","name":"Bound","rect":[729,402,344,362],"pad":5,"width":98.39999999999999,"height":104.39999999999999,"hand":[-34.44,-66.816],"tip":[-22.631999999999998,-72.03599999999999],"core":[-2.9519999999999995,-50.111999999999995],"crest":[-43.296,-77.25599999999999]},
  {"src":"rad1","name":"Rend","rect":[0,767,428,335],"pad":5,"width":120,"height":100.8,"hand":[-37.2,-57.456],"tip":[-22.8,-65.52],"core":[-3.5999999999999996,-48.384],"crest":[-49.2,-68.544]},
  {"src":"rad1","name":"Jab","rect":[428,767,336,345],"pad":5,"width":97.2,"height":109.2,"hand":[-34.019999999999996,-68.796],"tip":[-18.468,-74.256],"core":[-2.916,-52.416],"crest":[-40.824,-79.716]},
  {"src":"rad1","name":"Sweep","rect":[764,767,374,295],"pad":5,"width":120,"height":93.6,"hand":[-39.599999999999994,-53.352000000000004],"tip":[-25.200000000000003,-58.967999999999996],"core":[-3.5999999999999996,-44.928],"crest":[-51.6,-63.64799999999999]},
  {"src":"rad2","name":"Coil","rect":[0,0,353,320],"pad":5,"width":102,"height":86.39999999999999,"hand":[-30.599999999999998,-39.74399999999999],"tip":[-17.34,-44.06399999999999],"core":[-3.06,-41.471999999999994],"crest":[-40.800000000000004,-46.656]},
  {"src":"rad2","name":"Ascend","rect":[353,0,280,410],"pad":5,"width":88.8,"height":127.19999999999999,"hand":[-31.967999999999996,-89.03999999999999],"tip":[-21.311999999999998,-92.856],"core":[-2.6639999999999997,-61.05599999999999],"crest":[-33.744,-105.57599999999998]},
  {"src":"rad2","name":"Dash","rect":[633,0,399,260],"pad":5,"width":146.4,"height":86.39999999999999,"hand":[-52.704,-46.656],"tip":[-38.064,-53.568],"core":[-4.392,-41.471999999999994],"crest":[-64.416,-56.16]},
  {"src":"rad2","name":"Dive","rect":[0,410,344,284],"pad":5,"width":129.6,"height":111.6,"hand":[-36.288000000000004,-10.043999999999995],"tip":[-31.104,-26.784],"core":[-3.888,-53.568],"crest":[-49.248,-11.159999999999997]},
  {"src":"rad2","name":"Skid","rect":[344,410,376,280],"pad":5,"width":118.8,"height":85.2,"hand":[-41.58,-40.044],"tip":[-26.135999999999996,-44.304],"core":[-3.5639999999999996,-40.896],"crest":[-52.272,-49.41600000000001]},
  {"src":"rad2","name":"Apex","rect":[720,410,305,294],"pad":5,"width":99.6,"height":100.8,"hand":[-28.884,-58.464000000000006],"tip":[-21.911999999999995,-64.512],"core":[-2.9879999999999995,-48.384],"crest":[-37.848,-72.576]},
  {"src":"rad2","name":"Slash","rect":[0,704,369,379],"pad":5,"width":108,"height":126,"hand":[-28.080000000000002,-81.9],"tip":[-15.120000000000001,-84.41999999999999],"core":[-3.2399999999999998,-60.48],"crest":[-24.839999999999996,-100.80000000000001]},
  {"src":"rad2","name":"Stomp","rect":[369,704,332,408],"pad":5,"width":96,"height":122.39999999999999,"hand":[-29.759999999999998,-70.992],"tip":[-16.32,-79.56],"core":[-2.88,-58.751999999999995],"crest":[-41.28,-79.56]},
  {"src":"rad2","name":"Split","rect":[701,704,404,338],"pad":5,"width":129.6,"height":110.39999999999999,"hand":[-33.696,-62.928000000000004],"tip":[-14.255999999999998,-68.448],"core":[-3.888,-52.992],"crest":[-37.584,-73.96799999999999]},
  {"src":"rad3","name":"Focus","rect":[0,0,352,415],"pad":5,"width":99.6,"height":116.39999999999999,"hand":[-15.935999999999996,-75.66],"tip":[-2.9880000000000027,-79.15199999999999],"core":[-2.9879999999999995,-55.87199999999999],"crest":[-17.927999999999997,-87.3]},
  {"src":"rad3","name":"Gather","rect":[352,0,319,409],"pad":5,"width":93.6,"height":121.19999999999999,"hand":[-21.528,-72.71999999999998],"tip":[-13.104000000000001,-78.78],"core":[-2.808,-58.175999999999995],"crest":[-34.632,-76.356]},
  {"src":"rad3","name":"Cast","rect":[671,0,401,311],"pad":5,"width":117.6,"height":102,"hand":[-24.696,-55.080000000000005],"tip":[-15.288,-62.22],"core":[-3.5279999999999996,-48.96],"crest":[-37.632,-67.32]},
  {"src":"rad3","name":"Guard","rect":[0,415,327,313],"pad":5,"width":103.2,"height":103.2,"hand":[-26.832,-58.824000000000005],"tip":[-14.448000000000002,-65.016],"core":[-3.096,-49.536],"crest":[-40.248000000000005,-66.048]},
  {"src":"rad3","name":"Brace","rect":[327,415,340,245],"pad":5,"width":109.2,"height":91.2,"hand":[-27.3,-40.12799999999999],"tip":[-14.196000000000002,-49.248000000000005],"core":[-3.276,-43.775999999999996],"crest":[-43.68000000000001,-42.864]},
  {"src":"rad3","name":"Unfurl","rect":[667,415,392,391],"pad":5,"width":112.8,"height":129.6,"hand":[-23.688000000000002,-94.60799999999999],"tip":[-10.152000000000003,-95.904],"core":[-3.384,-62.208],"crest":[-19.176,-111.45599999999999]},
  {"src":"rad3","name":"Aim","rect":[0,806,369,400],"pad":5,"width":111.6,"height":118.8,"hand":[-22.32,-76.032],"tip":[-8.928,-79.59599999999999],"core":[-3.348,-57.023999999999994],"crest":[-29.016,-87.91199999999999]},
  {"src":"rad3","name":"Recoil","rect":[369,806,385,414],"pad":5,"width":114,"height":118.8,"hand":[-19.38,-87.91199999999999],"tip":[-3.420000000000003,-87.91199999999999],"core":[-3.42,-57.023999999999994],"crest":[-6.84,-103.356]},
  {"src":"rad3","name":"Weaken","rect":[754,806,364,311],"pad":5,"width":99.6,"height":106.8,"hand":[-25.896,-69.42],"tip":[-16.932,-77.964],"core":[-2.9879999999999995,-51.263999999999996],"crest":[-39.84,-71.556]},
  {"src":"rad4","name":"Recover","rect":[0,0,366,277],"pad":5,"width":117.6,"height":111.6,"hand":[-30.576,-61.38],"tip":[-18.815999999999995,-65.84400000000001],"core":[-3.5279999999999996,-53.568],"crest":[-39.983999999999995,-72.53999999999999]},
  {"src":"rad4","name":"Poise","rect":[366,0,370,370],"pad":5,"width":114,"height":126,"hand":[-21.66,-84.41999999999999],"tip":[-6.84,-86.94],"core":[-3.42,-60.48],"crest":[-21.66,-99.54]},
  {"src":"rad4","name":"Lift","rect":[736,0,260,409],"pad":5,"width":102,"height":130.79999999999998,"hand":[-36.72,-85.02],"tip":[-17.34,-87.63599999999998],"core":[-3.06,-62.78399999999999],"crest":[-28.560000000000002,-102.02399999999999]},
  {"src":"rad4","name":"Triumph","rect":[0,409,345,412],"pad":5,"width":116.39999999999999,"height":135.6,"hand":[-30.264,-93.564],"tip":[-12.803999999999997,-96.276],"core":[-3.4919999999999995,-65.088],"crest":[-19.787999999999997,-109.836]},
  {"src":"rad4","name":"Turn","rect":[345,409,326,400],"pad":5,"width":104.39999999999999,"height":121.19999999999999,"hand":[-7.308,-78.78],"tip":[-18.791999999999998,-82.41599999999998],"core":[-3.1319999999999997,-58.175999999999995],"crest":[-25.055999999999997,-94.536]},
  {"src":"rad4","name":"Crest","rect":[671,409,369,410],"pad":5,"width":115.19999999999999,"height":130.79999999999998,"hand":[-26.495999999999995,-87.63599999999998],"tip":[-9.216000000000001,-90.25199999999998],"core":[-3.4559999999999995,-62.78399999999999],"crest":[-29.951999999999998,-102.02399999999999]},
  {"src":"rad4","name":"Stagger","rect":[0,821,352,293],"pad":5,"width":105.6,"height":103.2,"hand":[-27.456,-61.92],"tip":[-19.008,-73.27199999999999],"core":[-3.1679999999999997,-49.536],"crest":[-43.296,-68.112]},
  {"src":"rad4","name":"Kneel","rect":[352,821,320,267],"pad":5,"width":96,"height":80.39999999999999,"hand":[-27.840000000000003,-47.436],"tip":[-12.48,-48.239999999999995],"core":[-2.88,-38.59199999999999],"crest":[-38.400000000000006,-52.26]},
  {"src":"rad4","name":"Fallen","rect":[672,821,455,148],"pad":5,"width":146.4,"height":52.8,"hand":[-42.45600000000001,-6.864],"tip":[-38.064,-20.592],"core":[-4.392,-25.343999999999998],"crest":[-61.488,-10.559999999999997]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Wraith Rend","ms":1880,"pre":320,"impact":800,"aliases":["Attack","Physical Attack","Soot Swipe"]},
  {"i":2,"name":"Smolder Storm","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack","Smoke Puff"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Ash Siphon","ms":1640,"pre":320,"impact":640,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":760,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":960,"aliases":["Guard Split"]},
  {"i":11,"name":"Ash Disruption","ms":1720,"pre":320,"impact":640,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Ash Lock","ms":2120,"pre":320,"impact":900,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":760,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":["Titan Crash"]},
  {"i":15,"name":"Phantom Requiem","ms":4280,"pre":320,"impact":2440,"aliases":[]},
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
take(0,[0,365,1,807,0,1268,2,1420,0,1898,1,2346,0,2810,2,2962,0,3435,1,3860,0,4249,1,4477,0]);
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
 const [dx,leap,f]=route(t,q.path);
 const idle=TAU*t/2300;
 const range=({1:68,3:69,4:53,5:67,6:70,8:64,9:69,10:75,14:50}[i]??65);
 let x=mix(X+dx,101+range*z,f);
 let lift=Math.max(0,leap);
 if(i===0||i===20||i===16||i===22)lift=0;
 if(i===4)lift*=1.66;
 if(i===14)lift*=1.32;
 if(i===19)lift=lift*.55;
 if(i===9)lift+=24*pulse(t,448,585,782,960);
 if(i===15)lift*=1.38;
 if(i===6||i===3||i===11)lift*=1.62;
 // Soften changes in reach over three drawn frames while keeping the feet on their mark.
 let shoulderHeight=p.height,flight=k===11?1:0;
 const table=atlas[rad?'rad':'std'];
 for(let j=1;j<q.poses.length;j+=2){
   const at=q.poses[j],dist=t-at;
   if(dist<-54||dist>=54)continue;
   const prev=q.poses[j-1],next=q.poses[j+1],u=R(t,at-54,at+54);
   shoulderHeight=mix(table[prev].height,table[next].height,u);
   flight=mix(prev===11?1:0,next===11?1:0,u);
 }
 lift+=10*flight;
 let y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [lx,ly]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 const s={i,k,t,rad,p,x,y,z,hx,hy,cx,cy,lx,ly,rx,ry,lift,f,shoulderHeight};
 s.arms=choreography(s);
 const primary=s.arms[i===3||i===5||i===8||i===10?1:0];
 s.fx=primary.u-14*z*sin(primary.angle);
 s.fy=primary.v+14*z*cos(primary.angle);
 return s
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
  ct.fillStyle=q.rad?'#20f39996':'#bf78ffb5';ct.fillRect(0,0,w,h);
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
 const opacity=1-R(loss,0,.91);drawArms(g,s,false,clean,opacity);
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
 drawArms(g,s,true,clean,opacity);
}

// Hand centre, angle of the palm, finger closure and tension in the cord.
// The four wrist paths are sampled independently from the body poses.
function choreography(s){
 const {rad,z,x,y,i,k,t,hx,hy,lx,ly,rx,ry,p,cx,cy}=s;
 const w=t*TAU/2300,hp=(i===20?1-R(t,285,938):1);
 const V=y-.48*s.shoulderHeight;
 let count=rad?4:2,arms=[];
 const at=beats[i]?.[0]||0;
 const lock=i===16||i===22;
 const act=(i===3||i===5||i===8||i===10)?1:0;
 for(let n=0;n<count;n++){
  const d=n%2===0?-1:1,aux=n>1,lead=n===act,phase=w+n*1.91;
  const ax=n%2?rx:lx,ay=n%2?ry:ly;
  let U=x+z*(d*(aux?37:46)+2.55*cos(phase)*hp),
      W=V+z*((aux?10:(rad?-24:-14))+(d===-1?-5:3)+4.39*sin(phase)*hp),
      A=(d===-1?(aux?.43:.84):aux?-.37:-.29)+.15*sin(phase+.68),F=.37+.19*sin(phase+.91),H=.22;
  function pull(to,tx,ty,theta,fold=.32,tight=.66){
    if(to<.0001)return;
    U=mix(U,tx,to);W=mix(W,ty,to);A=mix(A,theta,to);F=mix(F,fold,to);H=mix(H,tight,to);
  }
  function rel(a,xx,yy,q,f,h){pull(a,x+xx*z,V+yy*z,q,f,h)}
  const around=pulse(t,at-375,at-226,at-144,at-35);
  const attack=pulse(t,at-205,at-10,at+39,at+338);
  const v=R(t,at-148,at+216),a=R(t,at-210,at+206);
  if([1,3,5,6,8,9,10].includes(i)){
    if(i===1){
      if(lead){
        rel(around,-28,-37,1.88,.05,.4);
        pull(attack,117-19*v,60+68*v,2.1-1.59*v,.34,.97);
      }else if(n===1){
        rel(around,47,-6,-.92,.45);
        pull(pulse(t,696,862,900,1226),128,79+38*v,1.22,.21,.94)
      }else{
        pull(pulse(t,685+n*17,816+n*17,924,1207),n===2?126:137,n===2?68:114,1.86-(n-2)*1.15,.45,.97)
      }
    }
    if(i===3){
      if(lead){
        rel(around,18,8,.87,.65,.32);
        pull(pulse(t,428,555,593,764),115,83,1.56,.69,1)
      }else rel(pulse(t,285,483,659,882),n===0?-42:d*31,n===0?-28:14,n===0?.71:d*-.44,.58,.37)
    }
    if(i===5){
      const cut=pulse(t,573,790,916,1231);
      if(lead)pull(cut,116,133-96*R(t,744,975),1.13+1.38*v,.03,1);
      else if(!aux)pull(attack,136,108,1.31,.74,.89);
      else rel(cut,31,d*19,-.48,.11,.58)
    }
    if(i===6){
      if(lead)pull(attack,112+23*v,93,1.39,.1+.85*v,1);
      else if(aux&&d<0)pull(attack,133,117,1.04,.6,1);
      else rel(attack,32,aux?17:-19,-.43,.55,.35);
      if(lead)rel(pulse(t,715,903,964,1196),-21,-6,1.11,.91,.55)
    }
    if(i===8){
      let q=R(t,497+n*11,985+n*11),th=TAU*q+(n%2?0:PI)+(aux?.75:0);
      let a=pulse(t,404,603,941,1190);
      rel(a,(aux?56:66)*cos(th),(aux?27:18)*sin(th)-8*cos(th)-4,1.57-1.15*cos(th-PI/2),.23,.95)
    }
    if(i===9){
      rel(pulse(t,286,457,623,747),d<0?16:50,d<0?-6:6,-1.35,.62,.83);
      if(d<0)pull(pulse(t,520,667,736,943),106,aux?111:79,1.62,.14,.99);
      else rel(pulse(t,590,666,836,1030),57,aux?13:-14,-1.32,.19,.94)
    }
    if(i===10){
      rel(around,d*38,aux?17:-24,1.5-.72*d,.11,.58);
      const u=R(t,957,1143),v=pulse(t,669,931,1071,1324);
      pull(v,122+(aux?17:0)+d*(8+23*u),96+d*(aux?17+16*u:8+23*u),1.58-d*(.35+u),.25+.59*u,.98)
    }
  }
  if(i===4||i===14){
    const big=i===14,start=big?345:318;
    let q=pulse(t,start,at-333,at-202,at-48);
    rel(q,d*(aux?46:23),aux?-7:-38,-d*(aux?.02:2.5),.16,.76);
    const crash=pulse(t,at-225,at+8,at+137,at+393);
    pull(crash,101+d*(aux?39:18),big?(aux?97:119):(aux?90:109),.07+d*.26,.68,.98);
    if(big)pull(pulse(t,at+49,at+132,at+160,at+383),103+d*(aux?49:22),aux?97:125,.05+d*.22,.6,.93);
  }
  if([2,7,11,12,13,15,21].includes(i)){
    const ultimate=i===15,first=ultimate?1323:0,local=t-first;
    const b=at-first;
    if(ultimate){
      const up=pulse(t,235,905,1471,2011);
      rel(up,d*(aux?55:34),aux?5:-34,d*-(aux?.89:2.55),.1,.75);
    }
    const steep=pulse(local,192,394,493,667);
    rel(steep,d*(aux?44:32),aux?10:-19,d*-.74,.82,.33);
    const cast=pulse(local,Math.min(408,b-232),b-99,b+30,b+301);
    if(i===11||i===12||i===13||i===21){
      const second=beats[i][1],later=pulse(t,at+32,second-26,second+59,second+327);
      const both=Math.max(cast,later);
      const shift=(i===12?5:i===21?12:7);
      if(d<0)rel(cast,aux?-46:-56,aux?18:-12,1.65-aux*.61,.07,.8);
      else rel(cast,41,aux?12:-20,-.41,.5,.64);
      if(d>0)rel(later,aux?-44:-61,aux?-26:4,1.56,.28,.97);
      else rel(later,aux?-21:-38,aux?19:-26,1+d*.27,.62,.55);
      if(i===12&&n<2)rel(both,d<0?-67:-41,d*shift*3,1.66-d*.57,later*.89,.98);
      if(i===13)rel(later,d*54,aux?11:-22,-d*1.17,.05,.97);
    }else{
      const q=i===2?sin(local*.008+n*.65)*8:0;
      rel(cast,aux?-33:-57,(aux?19:12)*d+q,1.57-d*.44,.07,.87);
      if(ultimate){
        const h=pulse(t,2023,2160,2454,2769);
        rel(h,d*(aux?50:38),aux?14:-22,1.59-.95*d,R(t,2121,2373),.9);
        rel(pulse(t,2400,2610,3090,3558),d*(aux?41:59),aux?-5:-34,-d*1.6,.12,.79)
      }
    }
  }
  if(lock){
    const q=i===16?pulse(t,298,512,1290,1602):1-R(t,1063,1421);
    const impact=i===22?pulse(t,794,914,958,1169):0;
    rel(q,-38+(aux?13:0)+impact*8,d*(aux?26:9)-4,1.68-d*.6,.8,.63);
  }
  if(i===17||i===20){
    const hit=i===17?640:285;
    rel(pulse(t,hit-21,hit+120,hit+239,hit+551),d*(aux?31:56)+12,(aux?6:-6)+18*d,.02-d*.15,.05,.84);
    if(i===20){
     let v=R(t,624,1560),u=R(t,1512,1820);
     pull(v,x+z*((aux?26:42)*d-7-8*u),ground-z*(aux?23:14),d<0?.8:-.56,.84,.15)
    }
  }
  if(i===18){
    const q=pulse(t,279,701,1129,1642);
    rel(q,d*(aux?39:23),aux?7:9,d*-2.27,.53,.3)
  }
  if(i===19){
    let up=pulse(t,376,909,1199,1551),high=pulse(t,1439,1853,2134,2618);
    rel(up,d*(aux?54:39),aux?-6:-35,-d*(aux?.73:2.27),.05,.78);
    rel(high,d*(aux?66:43),aux?0:-40,-d*(aux?1.4:2.72),.05,.93)
  }
  if(i===20&&t>1390)W=Math.min(W,ground-z*17.61);
  const extent=z*(aux?.84:1)*Math.max(6,21*Math.cos(A)+6*abs(Math.sin(A)),16*Math.cos(A)+12*abs(Math.sin(A)));
  W=Math.min(W,ground-extent);
  arms.push({n,startX:ax,startY:ay,u:U,v:W,angle:A,fold:F,snap:H,scale:z*(aux?.84:1),front:n===1||n===2||lock||H>.86})
 }
 return arms
}
// A cuff, a palm and individual hooked digits. Each digit folds at the knuckle, then the talon.
const bonePaths=new Map();
function armour(g,d,fill,stroke,w=.54){
 let p=bonePaths.get(d);if(!p){p=new Path2D(d);bonePaths.set(d,p)}
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
function chainArm(g,s,h,clean){
 const {rad,z,t,i}=s,{n,u,v,startX:L,startY:T}=h;
 let d=n%2?1:-1,dx=u-L,dy=v-T,length=Math.hypot(dx,dy)||1,ax=-dy/length,ay=dx/length;
 const phase=t*TAU/2300+n*1.94;
 let flex=(.44+.52*(1-h.snap))*Math.min(27*z,.74*length),bow=flex*sin(phase+.8),tip=flex*cos(phase+.54);
 const shade=rad?'#36203b':'#140e25',gold=rad?'#ffc54f':'#da235e',rim=rad?'#fffac2':'#ff7d9f';
 if(i===20){bow*=1-R(t,820,1728);tip*=1-R(t,820,1728)}
 g.save();g.lineCap='round';
 const sag=(1-h.snap)*(.31*length+3)*((n===0||n===3)?1:-.58);
 const u0=L+dx*.32+ax*bow,v0=T+dy*.27+ay*bow+sag;
 const u1=L+dx*.82+ax*tip,v1=T+dy*.67+ay*tip+sag*.64;
 g.beginPath();g.moveTo(L,T);g.bezierCurveTo(u0,v0,u1,v1,u,v);
 for(let [colour,width] of [[shade,2.31],[gold,1.2],[rim,.37]]){
  g.strokeStyle=colour;g.lineWidth=z*width;g.stroke()
 }
 const p=mod((i===0?t/2300:t/580)+n*.35,1);
 if(!clean&&h.snap>.55&&i!==20){
   let q=1-p;const x=L*q**3+3*u0*q*q*p+3*u1*p*p*q+u*p**3,y=T*q**3+3*v0*q*q*p+3*v1*p*p*q+v*p**3;
   g.fillStyle=rad?'#ffffc1':'#ffeefa';g.beginPath();g.arc(x,y,1.09*z,0,TAU);g.fill()
 }
 g.restore()
}
function socket(g,s,h){
 const {startX:u,startY:v}=h;g.save();g.translate(u,v);g.scale(s.z,s.z);
 for(let [r,c] of [[3.44,'#1e102d'],[2.9,'#97632f'],[2.2,'#ffe7a4'],[1.46,s.rad?'#123a36':'#471442']]){
  g.fillStyle=c;g.beginPath();g.ellipse(0,0,r*.83,r,.58,0,TAU);g.fill()
 }
 g.restore()
}
function talons(g,s,h){
 const {rad,t}=s,{angle,fold,scale,u,v,n}=h;
 const dark='#160f25',ink=rad?'#352639':'#39213f',muted=rad?'#927873':'#8c6481',pale=rad?'#f8e6c9':'#e5c8cc',lit=rad?'#ffffee':'#fff5f1',shade=rad?'#c8a18c':'#c99bac',gold=rad?'#ffc246':'#efb858',glint='#fff5c1',bronze='#a25c32',aura=rad?'#1de8ad':'#ef2759';
 const path=(d,f,c,w)=>armour(g,d,f,c,w);
 g.save();g.translate(u,v);g.rotate(angle);g.scale(scale*(n%2?-1:1),scale);g.lineJoin='round';
 function digit(x,y,turn,size,side,twist){
   g.save();g.translate(x,y);g.rotate(turn);g.scale(size*side,size);
   path('M-1.84 -.32Q.13 -2.03 1.74 -.71L1.88 3.28L.79 5L-1.67 4.96L-2.21 3.26Z',muted,dark,1);
   path('M-1.31 -.22L1.44 -.44L1 2.75L-.58 4.14L-1.69 3.15Z',pale);
   path('M-1.31 -.22L.12 -.4L-.44 2.02L-1.63 2.95Z',lit);
   g.translate(-.41,4.05);g.rotate(twist*.53-.14+fold*.31);
   path('M-1.8 -.2Q.23 -1.31 1.56 -.07L1.48 3.43L-.45 4.19L-2.22 3.06Z',shade,dark,.85);
   path('M-1.52 .16L.82 -.05L-.33 2.79L-2 2.83Z',pale);
   path('M-1.47 .11L-.51 -.07L-1.77 2.29Z',lit);
   g.translate(-.42,3.1);g.rotate(-.58-.16*fold+twist*.08);g.scale(-1,1);
   path('M-2.03 .07Q-.5 -1.39 1.76 -.08Q.68 3.76 5.83 8.42Q-2.86 6.81 -2.03 .07Z',muted,dark,.9);
   path('M-1.68 .51Q-.4 -.53 1.34 .09Q.55 3.93 4.31 7.37Q-.82 5.57 -1.68 .51Z',pale);
   path('M-.04 .18L1.32 .07Q.42 3.54 4.25 7.33Q-.65 4.18 -.04 .18Z',lit);
   g.restore()
 }
 const bend=.87-.44*fold;
 path('M-3 -1L3 -1L4.1 2.1L5.24 4.76L1.65 7.05L-3.97 6.01L-4.92 4.42Z',ink,dark,1.3);
 path('M-2.63 -.2L-.04 3.57L3.18 -.34L4.81 4.5L1.13 5.56L-3.82 4.46Z',muted);
 digit(-3.58,3.22,bend+.05,.89,-1,.7);
 digit(3.47,3.07,-bend,.91,1,.8);
 if(rad){
  digit(.18,5.02,.02-.1*fold,1.04,1,.04)
 }else{
  digit(-1.41,4.91,.31-.08*fold,1.05,-1,.19);
  digit(1.3,4.95,-.32+.1*fold,1,1,.23)
 }
 // Convex bronze rims and a jewel match the breastplate.
 path('M-5.29 -3.18Q-4.58 -6.2 0 -6Q4.8 -5.86 5.33 -3.55L5.97 1.13Q.33 4.81 -6.11 1.13Z',bronze,dark,1.28);
 path('M-4.78 -3.58Q.37 -5.78 4.85 -3.58L5.35 .34Q0 3.31 -5.3 .33Z',rad?'#0c6550':'#810c40');
 path('M-5 -3.72Q.3 -5.9 5.1 -3.48L5.22 -2.52Q0 -4.23 -5.48 -2.11Z',gold);
 path('M-5.91 -.17Q.12 2.45 5.66 -.04L5.87 1.17Q-.36 4.63 -5.99 1.19Z',gold,dark,.53);
 path('M-5.23 -.05Q-2.84 .87 .86 1.53L-2.76 1.49L-5.18 .74Z',glint);
 path('M0 -4.44L3.29 -1.59L.14 1.71L-3.25 -1.69Z',gold,dark,.54);
 path('M0 -3.58L2.32 -1.55L0 .75L-2.18 -1.56Z',aura);
 path('M-1.85 -1.55L.15 -3.51L.57 -1.84L-.32 -1.3Z',lit);
 g.restore()
}
function drawArms(g,s,front,clean,opacity){
 g.save();g.globalAlpha*=opacity;
 for(let h of s.arms)if(h.front===front)chainArm(g,s,h,clean);
 if(front)for(let h of s.arms.slice(0,2))socket(g,s,h);
 for(let h of [...s.arms].reverse())if(h.front===front)talons(g,s,h);
 g.restore()
}

const palettes=[['#ffffff','#fff1ff','#f1baff','#b767ff','#6732b3','#260e40'],['#ffffff','#effffb','#86ffd5','#16e1a8','#047f72','#082843']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#ffcd50':'#ff88c3',alloy=rad?'#fff2da':'#ffc57b',gold='#ffdf7e';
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

// The anchored mane and smoke trails are secondary motion, driven independently of the pose holds.
const cycle=t*TAU/2300,live=i===20?1-R(t,623,1594):1;
if(under&&live>.01){
 const crest0=rad?'#148b73':'#6e399c',crest1=rad?'#57efb5':'#b665da';
 const velocity=s.f||0,span=x+p.width*.46-hx;
 for(let j=0;j<3;j++){
  let lead=cycle+j*2.14,dist=span*(.94+.1*sin(lead)+.038*j)+(velocity*10+4)*z;
  const low=hy+z*(j-1)*4;
  if(k!==12)plume(q=>[hx+q*dist,low-q*z*(17-6*j+5.7*sin(lead-q*3))+q*6*sin(lead*2-8.4*q)*z],z*(9-1.72*j),live*.85,lead,dark,crest0,crest1)
 }
 if(i!==20){
  let w=cycle*2;
  plume(q=>[x+q*(p.width*.44+13*velocity+4*sin(w)),y-.34*p.height+z*(q*(8+5*sin(w+2))+q*7*sin(w-.3-7*q))],7.25*z,.72*live,w,dark,crest0,crest1)
 }
 for(let n=0;n<4;n++){
  let u=mod(t/2300+n/4,1),X=x+z*(13+26*u+n*2+5*sin(n+u*7)),Y=hy+z*(11-29*u+5*cos(6*u+n));
  star(X,Y,z*(.66+.44*prng(n)),sin(u*PI)*live*.85,n%2?light:trim,cycle)
 }
}
if(!under&&k!==2&&live>.07){
 let a=.35+.33*sin(cycle*2+1)+.29*(s.f||0);
 if(i===15||i===19)a+=.46;
 glow(hx,hy,6*z,rad?'#ffac39':'#f80e6a',a*live);
 spark(hx+3*z,hy-1*z,2.9,7*z,.48*z,hot,a*live)
}
if(i===0)return;
if(i===16||i===22){
 const amount=i===16?pulse(t,361,571,1300,1623):pulse(t,0,282,1120,1439);
 const K=i===22?pulse(t,808,857,891,1066):0;
 const px=x-49*z+5*K,py=93;
 if(under){
  glow(px,py,47*z,fire,amount*.55);
  if(i===22)join(px-130+110*R(t,496,839),py-30*(1-R(t,496,839)),px-122+116*R(t,496,839),py,gold,2,pulse(t,542,710,822,859))
 }else{
  local(px,py,amount,()=>{
   const crystal=g.createLinearGradient(-21,-25,23,24);
   crystal.addColorStop(0,col(fire,.69));crystal.addColorStop(.64,col(edge,.32));crystal.addColorStop(1,col(dark,.16));
   path('M-23 -23L-5 -42L12 -27L10 15L-7 43L-24 21Z',crystal,light,1.44);
   path('M-5 -39L-21 -22L-22 20L-7 39L-16 18L-16 -19Z',col(hot,.66));
   path('M-8 -28L-18 -14L-16 13L-8 29L2 7L3 -13Z',null,trim,1.1);
   path('M-8 -13L0 0L-8 14L-16 0Z',edge,gold,1.26);star(-8,0,7+8*K,.96,hot,.19)
  },z*(.85+.15*amount));
  if(i===22){hit(px-23*z,py,840,.86);ripple(px-14*z,py,840,1.07,.55,hot,364)}
 }
 if(i===22)sparks(px-20*z,py,846,.69,10,431);
 return
}
if(i===17||i===20){
 const hitAt=i===17?640:285;
 if(!under){slash(245,87,hitAt,.58,.83);hit(245,87,hitAt,.81)}
 sparks(247,87,hitAt,.77,10);
 if(i===20){
  const dissolve=R(t,1814,2660);
  if(under){
   blastRing(x,148,1470,.86);
   glow(x-6,142-29*dissolve,60,fire,pulse(t,1440,1880,2160,2730)*.5)
  }
  for(let j=0;j<24;j++){
    if((j%2===1)!==under)continue;
    let u=(t-1520-prng(j+23)*834)/793;if(u<0||u>1)continue;
    const B=(prng(j)-.53)*107*z;
    const tx=x+B*(1-.33*u)+12*u+8*sin(j+u*8),ty=143-24*prng(j+4)-u*(42+37*prng(j+19));
    let a=pulse(u,0,.26,.57,1);
    puff(tx,ty,(.25+prng(j+180)*.58)*(1-.45*u)*z,a*.89,1.34+.44*sin(u*8+j),j);
    if(j%3===0)star(tx-3,ty-5,2.4,a,light,u*5)
  }
  if(!under){
    const v=R(t,1921,2928),a=pulse(t,1836,2116,2595,3038);
    diamond(x+8*sin(v*5),131-66*v,(1-.68*v)*z,a,v*PI,trim);
    gleam(x+8*sin(v*5),131-66*v,pulse(t,2625,2825,2868,3092),.83)
  }
 }
 return
}
if(i===18){
 const a=pulse(t,280,678,1240,1726);
 if(under){
   glow(x,cy,66,aqua,.37*a);
   for(let j=0;j<3;j++){
    let u=mod((t+j*227)/699,1);
    ring(x,147-88*u,z*(39+u*7),9,col(aqua,.92*a*sin(PI*u)),1)
   }
 }else{
  for(let j=0;j<8;j++){
   const v=mod(t/939+j*.367,1),U=x+z*(j%2?-1:1)*(17+prng(j)*24+sin(j+v*7)*6),V=143-v*103;
   local(U,V,a*sin(v*PI),()=>{
     glow(0,0,13,aqua,.69);path('M-1.3 -5H1.3V-1.3H5V1.3H1.3V5H-1.3V1.3H-5V-1.3H-1.3Z',aqua,hot,.73)
   },.62+prng(j+33)*.61)
  }
  gleam((s.lx+rx)/2,(s.ly+ry)/2+6,pulse(t,474,750,854,1218),.91)
 }
 return
}
if(i===19){
 const show=pulse(t,383,875,2084,2686),b=R(t,359,952),q=R(t,1402,1882);
 if(under){
   glow(x,cy,90,fire,show*.42);
   blastRing(x,148,824,1.23);blastRing(x,148,1700,1.43);
   for(let d of [-1,1])for(let j=0;j<4;j++){
     let phase=t*.005+j+.6*d;
     const arc=v=>[x+d*z*(11+v*(36+44*b+20*q+3*j)+v*9*sin(8*v+phase)),cy+25-z*v*(74+21*q-23*j)+v*12*sin(7*v+phase)];
     plume(arc,z*(17-2*j),show*(.93-.08*j),phase,j%2?edge:dark,j%2?fire:edge,j%2?light:fire);
     star(...arc(.94),3.1,show*.84,j%2?trim:light,phase)
   }
 }else{
   for(let h of s.arms)gleam(h.u,h.v,pulse(t,663,902,976,1153)+pulse(t,1643,1858,1963,2239),.7);
   gleam(hx,hy,pulse(t,1722,1889,1940,2330),.64)
 }
 sparks(x,cy,783,1.36,21,792);sparks(x,cy,1700,1.5,24,895);
 return
}

// Ash Lock and Signal Jam deplete the defender's Signal. Neither grants it to the attacker.
if(i===12||i===21){
 const ash=i===12,first=ash?900:780,second=ash?1220:1060,speed=ash?1:.8;
 const recoil=Math.max(...[first,second].map(at=>pulse(t,at-6,at+54,at+78,at+269)));
 const tx=96-7*recoil,ty=103-3*recoil;
 const ink=rad?'#051b27':'#190e31',spectral=rad?'#5effc4':'#da91ff',pearl=rad?'#effff5':'#fff0ff';
 const flare=rad?'#ffc142':'#ff3d60',bright=rad?'#fff3a0':'#ff9dbd',mid=rad?'#00b68b':'#9f38dc',shade=rad?'#005852':'#512484';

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

 if(ash){
   const windup=pulse(t,250,471,525,685),lock=R(t,854,1216),snap=pulse(t,1171,1220,1246,1372);
   const release=R(t,1480,1832),ringIn=pulse(t,603,778,1528,1785);
   charge(fx,fy,windup,.69);
   if(!under&&windup>.01){
    local(fx,fy,windup,()=>{
     for(let d of [-1,1]){
      g.save();g.scale(d,1);
      path('M-1 -4Q15 -6 13 8L10 5L5 11Q9 1 -1 4Z',shade,spectral,1.2);
      path('M0 -4Q10 -5 12 4Q8 -1 1 0Z',pearl);
      g.restore()
     }
     path('M0 -7L4 0L0 7L-4 0Z',flare,pearl,1);
    },windup,-.65+R(t,248,520)*.64)
   }
   // Pairs of alternating edge-on and face-on links. Even sampling keeps the links
   // interlocked when the cast curves around the far side of the defender.
   function chain(curve,from,to,a,scale,trail=false){
     if(a<.012||to-from<.015)return;
     const pts=[],L=[];let length=0;
     for(let j=0;j<=32;j++){
       let q=curve(j/32);pts.push(q);
       if(j)length+=Math.hypot(q[0]-pts[j-1][0],q[1]-pts[j-1][1]);
       L.push(length)
     }
     if(length<2)return;
     let count=trail?Math.max(2,Math.round(length/(9.1*scale))):14;
     const stepSize=length/count,span=stepSize/8.1;
     let k=1;
     g.save();g.globalAlpha*=a;g.lineCap='round';g.lineJoin='round';
     for(let j=0;j<=count;j++){
       const u=j/count;
       if(u<from-.02||u>to+.014)continue;
       const near=length*u;
       while(k<32&&L[k]<near)k++;
       const A=pts[k-1],B=pts[k],r=(near-L[k-1])/(L[k]-L[k-1]||1);
       let X=mix(A[0],B[0],r),Y=mix(A[1],B[1],r);
       let glint=pulse(t,796+j*26,852+j*26,874+j*26,970+j*26);
       if(!trail&&release>0){
         const v=release*release*(j%3+1);
         X+=v*(2*prng(j)-1)*12;
         Y-=v*(9+prng(j+14)*18)
       }
       g.save();g.translate(X,Y);g.rotate(Math.atan2(B[1]-A[1],B[0]-A[0])+(trail?0:release*j*.43));
       g.scale(span,scale);
       if(j%2===0){
         const d='M-3.1 -3.8H3.1A3.8 3.8 0 0 1 3.1 3.8H-3.1A3.8 3.8 0 0 1 -3.1 -3.8Z';
         path(d,col(ink,.55),ink,4.25);
         path(d,null,glint>.42||snap>.53?bright:spectral,2.8);
         path('M-6.9 0Q-6.6 -3.8 -3 -3.8H2.9M4.4 3.54Q7 2.8 6.9 0',null,pearl,1.75);
         path('M-4.9 2.96Q-4.2 3.8 -2 3.8H1.4M6.7 -1.8L5.4 -3.15',null,glint>.42?flare:mid,1.5)
       }else{
          path('M-5.4 -.5L5.4 .5',null,ink,5.15);
          path('M-5.4 -.5L5.4 .5',null,glint>.42?flare:mid,3.59);
          path('M-4.9 -1.2L4.7 -.2',null,pearl,1.37)
       }
       if(glint>.03&&!trail)star(-3.4,-3.4,4.8,glint,white,.38);
       g.restore()
     }
     g.restore()
   }
   const radius=62-17*lock-2.5*snap+25*release;
   const depth=22-11.5*lock,tilt=35-14*lock+15*release,CY=ty-1-13*release;
   const knotY=CY+depth;
   if(under){
     glow(tx,CY,74,mid,.57*ringIn+.32*snap);
     blastRing(tx,149,827,.78);
     blastRing(tx,149,1174,.84);
   }
   for(let side of [-1,1]){
    const launch=side===1?521:474;
    const lead=poseAtTime(12,launch,rad);
    const pass=R(t,launch,692+17*side),drop=R(t,612,813);
    if(!under&&pass>.001&&drop<1){
      const bow=1-.66*R(t,launch,709),px=mix(lead.fx,fx,.69),py=mix(lead.fy,fy,.69);
      const curve=q=>[mix(px,tx+radius,q)-sin(q*PI)*17,mix(py,CY+side*tilt,q)+side*sin(PI*q)*bow*(29+5*sin(q*6+t*.012))];
      const a=pulse(t,launch,launch+35,704,807);
      chain(curve,drop,pass,a,.88,true);
      const [X,Y]=curve(pass);
      glow(X,Y,18,mid,a*.9);
      local(X,Y,a,()=>{
        path('M-10 0L4 -4L1 0L4 4Z',flare,pearl,.9);
        star(-7,0,5,.91,white,.46)
      },1,side*.21);
    }
    const ready=under?R(t,651+14*side,856):R(t,745+16*side,1010);
    const curve=u=>{
       const q=under?u:1-u;
       const twist=sin(q*PI)*sin(q*8+t*.035)*pulse(t,864,913,952,1160)*3.2;
       return [tx+radius*cos(q*PI),CY+side*tilt*cos(q*PI)+(under?-1:1)*depth*sin(q*PI)+twist]
    };
    chain(curve,0,ready,ringIn*(under?.83:1),under?.82:1.03);
    if(ready>0&&ready<1){
       const [X,Y]=curve(ready);
       glow(X,Y,17,spectral,.86);star(X,Y,8,1,pearl,.4)
    }
   }
   if(!under){
    const appear=pulse(t,915,1135,1559,1770),close=R(t,928,1196);
    // The lock closes at the second hit. The red or gold gem flashes at the brow.
    local(tx,knotY,appear,()=>{
     glow(0,0,33,mid,.86);glow(0,0,26,flare,.64*snap);
     for(let d of [-1,1]){
      g.save();g.scale(d,1);
      path('M7 -5L8 -12L19 -18L16 -11L22 -11L13 4L7 3Z',shade,ink,3);
      path('M7 -5L8 -12L19 -18L16 -11L22 -11L13 4L7 3Z',shade,spectral,1.1);
      path('M11 -10L18 -16L14 -8L18 -9L11 0Z',flare);
      path('M10 -10L17 -15L10 -7Z',pearl);
      g.restore()
     }
     const face='M-12 -5Q-11 -14 0 -14Q11 -14 12 -5L12 2L8.5 5L8 10L5 12L4 15H-4L-5 12L-8 10L-8.5 5L-12 2Z';
     path(face,ink,ink,4);
     path(face,spectral,pearl,1.95);
     path('M-10 -4Q-9 -13 0 -13T10 -4L6 6L3 7V12H-3V7L-6 6Z',pearl);
     for(let d of [-1,1]){
       g.save();g.scale(d,1);
       path('M1 0L10 -4Q11 5 3 4Z',ink,shade,.94);
       path('M2 .4L9 -2L5 2Z',flare);
       star(5.2,.1,2.2,.4+snap,white,.12);
       path('M5 6L9 5L7 10L5 11Z',shade);
       path('M1.9 13L2.3 9',null,ink,1.42);
       g.restore()
     }
     path('M0 2L2.3 6L0 5.5L-2.3 6Z',ink);
     path('M0 -12L3 -8L0 -4L-3 -8Z',flare,ink,.95);
     star(0,-8,5.5,snap,white,.1);
     local(0,13,.96,()=>{
       path('M-6 -2L-3 1L0 -2L3 1L6 -2L5 4L0 6L-5 4Z',shade,ink,1.7);
       path('M-4 1L0 3L4 1L0 5Z',bright)
     },.91+.15*snap);
    },appear*(.52+.44*close+.15*snap),-.68+.68*close+.21*release);
    for(let side of [-1,1]){
      gust(tx+side*36,knotY-side*11,(t-891)/344,.58,9);
      spark(tx+side*25,knotY,side>0?0:PI,24,1.52,bright,snap);
      star(tx+side*16,knotY-13,8,snap,hot,.5)
    }
    for(let j=0;j<25;j++){
      let u=(t-1327-273*prng(j+45))/441;
      if(u<=0||u>=1)continue;
      let U=tx+(prng(j)-.5)*96+7*sin(6*u+j),V=knotY+prng(82+j)*29-16-u*(33+prng(j+1)*30);
      spark(U,V,-1.3+.4*sin(j+7*u),4+6*prng(2+j),1+prng(j+43),j%2?flare:spectral,sin(u*PI))
    }
   }
   lostSignal();
   return
 }

 // Two annular wavefronts split a signal trace into drifting, interrupted bands.
 if(i===21){
   const cast=pulse(t,248,406,497,648)+pulse(t,664,757,822,948);
   charge(fx,fy,cast,.57);
   if(!under&&cast>.03)local(fx,fy,cast,()=>{
    for(let d of [-1,1]){
     g.save();g.scale(d,1);
     for(let j=0;j<2;j++){
       const r=8+j*6;
       ring(0,0,r,r,col(mid,.63),4,-.96,.96);
       ring(0,0,r,r,j?pearl:bright,1.62,-.96,.96)
     }
     g.restore()
    }
   },cast);
   // The spike is launched once. Its motion stays independent of the caster's recovery.
   for(let n of [0,1]){
    const start=n?780:465,end=n?1060:780;
    const travel=C((t-start)/(end-start)),a=pulse(t,start,start+55,end-18,end+68);
    if(a<.01)continue;
    const origin=poseAtTime(21,start,rad),ax=origin.fx,ay=origin.fy;
    const passer=s.arms?.[1],transfer=passer&&n?R(t,902,1041):0;
    const handX=transfer?mix(fx,passer.u-14*z*sin(passer.angle),transfer):fx;
    const handY=transfer?mix(fy,passer.v+14*z*cos(passer.angle),transfer):fy;
    const U=mix(ax,tx,travel),V=mix(ay,ty+3,travel)+sin(travel*PI)*(n?8:-7);
    if(under){
     glow(U,V,47,mid,.8*a);
     continue
    }
    // A serrated shock front and two thinner echo arcs.
    for(let j=2;j>=0;j--){
     const u=travel-j*.135;if(u<=0)continue;
     const px=mix(ax,tx,u),py=mix(ay,ty+3,u)+sin(PI*u)*(n?8:-7);
     const broaden=.34+.73*u;
     local(px,py,a*(1-j*.24),()=>{
       if(!j){
        const q=g.createLinearGradient(-2,0,25,0);
        q.addColorStop(0,col(spectral,.85));q.addColorStop(.56,col(mid,.57));q.addColorStop(1,col(mid,0));
        path('M-6 0Q-2 -30 28 -44Q14 -28 10 -17L17 -21L12 -5L32 0L12 5L17 21L10 17Q14 28 28 44Q-2 30 -6 0Z',q);
        path('M15 -34Q-3 -22 -9 0Q-3 22 15 34Q5 16 3 4L8 0L3 -4Q5 -16 15 -34Z',mid,spectral,1.7);
        path('M24 -41Q4 -28 -5 0Q4 28 24 41Q2 29 -9 0Q2 -29 24 -41Z',pearl);
        for(let d of [-1,1]){
          g.save();g.scale(1,d);
          path('M-2 3L4 15L9 12L18 33L8 25L10 33Z',flare,bright,.95);
          spark(14,32,PI-.73,18,1.8,pearl,.97);
          g.restore()
        }
       }else{
        const b=35+j*2;
        ring(b,0,b,45,col(mid,.67),5.3,PI-.94,PI+.94);
        ring(b,0,b,45,spectral,2.52,PI-.94,PI+.94);
        ring(b,0,b,45,pearl,1.02,PI-.94,PI+.94)
       }
     },broaden*(1+.08*n))
    }
    local(U,V,a,()=>{
     const seed=3*Math.floor(t/48);
     g.beginPath();
     for(let j=0;j<=39;j++){
       const q=j/39;
       const wav=sin(q*21-t*.02)*sin(q*41+t*.014);
       const r=(j%2?.29:1)*(14+6*n)*wav+prng(seed+j)*4.4-2.2;
       g.lineTo(q*Math.max(0,handX-U),q*(handY-V)+r*sin(PI*q))
     }
     g.lineJoin='bevel';g.lineCap='round';
     for(let [c,w] of [[ink,4.59],[n?flare:mid,3.13],[pearl,1.15]]){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
     star(0,0,9,1,white,.23);
     spark(4,0,PI,18,1.14,pearl,1)
    })
   }
   const rupture=R(t,938,1119),cross=pulse(t,925,1047,1176,1353);
   const a=pulse(t,666,775,1141,1395);
   const burst=pulse(t,723,780,818,982)+pulse(t,988,1060,1093,1268);
   for(let n of [0,1]){
    const q=(t-(n?1046:765))/397;
    if(q<=0||q>=1)continue;
    const r=22+61*(1-(1-q)**3);
    if(under){
      glow(tx,ty,81,mid,.63*(1-q));
      for(let j=0;j<8;j++){
       const theta=j*PI/4+q*(n?1:-1);
       ring(tx,ty,r,r,col(mid,.85*(1-q)),5,theta,theta+.63);
       ring(tx,ty,r,r,col(j%2?spectral:bright,.98*(1-q)),2.13,theta,theta+.63);
       ring(tx,ty,r-1,r-1,col(pearl,.93*(1-q)),.88,theta,theta+.63)
      }
    }
   }
   if(under&&a>0){
     for(let d of [-1,1]){
       local(tx+9*d*rupture,ty,a,()=>{
         g.scale(d,1);
         for(let j=0;j<3;j++){
          const r=47+j*8+burst*3;
          const gap=.045+.141*rupture;
          for(let side of [-1,1]){
           const start=side>0?gap:-.91,end=side>0?.91:-gap;
           const shift=side*rupture*(2+j);
           ring(shift,0,r,r,ink,5.1,start,end);
           ring(shift,0,r,r,j===1?flare:mid,3.8,start,end);
           ring(shift,0,r-.4,r-.4,j===1?bright:pearl,1.38,start,end)
          }
         }
       })
     }
   }
   if(!under&&a>0){
    // Signal slices cross the live opponent without drawing a second fighter.
    if(burst>.025){
     const seed=Math.floor(t/39);
     local(tx,ty,.88*burst,()=>{
       g.rotate(-recoil*.047);g.scale(-1,1);
       for(let j=0;j<8;j++){
         const q=prng(83*j+seed),Y=-41+11*j+4*q,H=1.7+3.8*q;
         const d=(j%2?-1:1)*(8+9*q);
         g.save();
         g.beginPath();g.rect(-54+d,Y,108,H);g.clip();
         g.fillStyle=col(j%2?mid:flare,.58);
         g.fillRect(-53+d,Y+H*.4,106,H*.55);
         g.restore()
       }
     })
    }
    const cy=ty+7;
    for(let d of [-1,1]){
      local(tx+12*d*rupture,cy+4*d*rupture,a,()=>{
        g.scale(d,1);
        const wave='M0 0H6L10 -13L15 12L20 -8L24 4L27 0H37';
        g.lineJoin='bevel';
        path(wave,null,ink,6);
        path(wave,null,d>0?spectral:flare,3.75);
        path(wave,null,pearl,1.28);
        star(37,0,3.2,.93,pearl,.23)
      },1,-.18*rupture)
    }
    local(tx,cy,cross,()=>{
      glow(0,0,25,flare,.84*cross);
      const red='M-15 -11L-11 -15L0 -5L11 -15L15 -11L5 0L15 11L11 15L0 5L-11 15L-15 11L-5 0Z';
      path(red,ink,ink,4);
      path(red,flare,bright,1.4);
      path('M-12 -12L12 12M-12 12L12 -12',null,pearl,2);
      star(11,-11,7,burst,pearl,.16)
    },.5+.43*cross+.14*burst,.46*(1-cross));
    for(let j=0;j<44;j++){
      const v=(t-(j%2?731:984)-prng(j)*107)/316;
      if(v<=0||v>=1)continue;
      const d=j%4<2?1:-1;
      const X=tx+d*(12+prng(j+2)*31+v*34),Y=ty+(prng(j+6)-.5)*77+d*19*(v-.5);
      g.fillStyle=col([flare,spectral,white,mid][j%4],sin(PI*v));
      g.fillRect(X,Y,d*(3+6*prng(j+33)),j%2?1.46:2.78)
    }
   }
   lostSignal();
   return
 }
}

if(i===15){
 const U=96,V=96,start=pulse(t,360,869,2934,3710),ringIn=R(t,1601,2299);
 const crush=R(t,2282,2463),fade=R(t,2559,3037),windup=R(t,433,1974);
 // The bell's first peal draws up three wraiths. They converge on the second.
 if(under){
   glow(178,16,74,fire,start*.44);
   for(let j=0;j<3;j++){
    const u=R(t,455+j*211,1620+j*211);
    if(u>0&&u<1){
     ring(178,24+85*u,19+u*189,7+u*38,col(light,sin(u*PI)*.69),1.21);
     ring(178,25+85*u,19+u*189,9+u*37,col(fire,sin(u*PI)*.71),2.2)
    }
   }
   for(let j=0;j<3;j++)ring(U,148,windup*(64+j*9),windup*(9+j*3),col(j===1?hot:fire,start*(.47+.33*ringIn)),j===1?.87:1.63);
   glow(U,V,95,fire,.51*ringIn*(1-fade));
 }
 for(let j=0;j<3;j++){
  const a=pulse(t,591+j*156,1040+j*152,1942+j*78,2259+j*62),life=R(t,605+j*162,1393+j*97),fall=R(t,1555+j*104,2140+j*61);
  const tx=mix(mix(224,[54,118,173][j],life),U+18*(j-1),fall);
  const ty=mix(mix(144,[67,20,73][j],life),82+18*(j-1),fall)+6*sin(t*.006+j);
  if(under){
   plume(u=>[mix(229,tx,u),mix(111,ty,u)+19*sin(PI*u)*sin(t*.006+j+u*4)],13,a*.77,t*.006+j)
  }else ghost(tx,ty,1.31+.12*j,a,(1-j)*-.43+.23*fall,j)
 }
 if(!under){
  const a=pulse(t,1570,2000,2538,2839);
  for(let d of [-1,1]){
    const h=R(t,1635+(d+1)*59,2209),theta=crush*.62;
    const outer=70-22*ringIn-11*crush;
    const cord=q=>[U+(q-.5)*2*outer+4*sin(PI*q)*sin(t*.021),V+d*(q-.5)*outer*1.49+(1-h)*d*103-14*crush];
    links(cord,12,1.28,a,crush);
    if(h>.6&&h<1)gleam(...cord(.26),a,.62)
  }
  const snap=pulse(t,1985,2224,2458,2720);
  if(snap>0){
    for(let d of [-1,1]){
      let h=s.arms[d===1?1:0];
      plume(q=>[mix(h.u,U,q),mix(h.v,V,q)+d*sin(q*PI)*22],4,snap*.76,t*.006)
    }
  }
  gleam(U,91,pulse(t,2154,2398,2493,2583),1.42);
 }
 hit(U,92,2440,1.63);sparks(U,91,2440,1.29,26,890);
 if(!under){
  ripple(U,89,2434,1.8,1,hot,628);
  const slow=pulse(t,2474,2692,3281,3614);
  const time=C((t-2430)/891),ease=1-(1-time)**3;
  const th=-PI/2+TAU*1.22*ease,hh=PI*.9+.63*ease;
  // Clock, decelerating hand, and a single lower Speed stage.
  local(94,53-12*ease,slow,()=>{
    glow(0,0,38,fire,.72);ball(0,0,19,col(dark,.94));
    ring(0,0,19,19,light,1.2);ring(0,0,16,16,trim,.69);
    for(let j=0;j<12;j++){
     const a=j*PI/6;ray(12*cos(a),12*sin(a),15*cos(a),15*sin(a),j%3===0?1.55:.82,hot)
    }
    join(0,0,13*cos(th),13*sin(th),white,1.4);join(0,0,8*cos(hh),8*sin(hh),gold,2.31);ball(0,0,2.1,white);
    path('M-7 -18L-5 -24H5L7 -18Z',trim,dark,.85);
    local(0,21+7*ease,1,()=>{
      path('M-10 -3L0 3L10 -3L10 3L0 10L-10 3Z',trim,dark,2);
      path('M-8 -2L0 3L8 -2',null,white,1.37)
    })
  },1.08);
  const mask=pulse(t,2772,2933,3259,3521);
  for(let j=0;j<3;j++){
    const b=(t-2766-149*j)/405;
    if(b>0&&b<1)ring(U,87+61*b,44-10*b,10,col(light,sin(PI*b)*.81*mask),1.11)
  }
 }
 return
}

const A=beats[i]?.[0];
function strand(n,a,width=8,delay=105){
 if(a<.015||!under)return;
 const points=[];
 for(let j=0;j<=10;j++){
   const h=poseAtTime(i,Math.max(t-j*delay/10,0),rad).arms[n];
   points.push([h.u,h.v])
 }
 plume(q=>{let f=q*10,j=Math.min(f|0,9),[px,py]=points[j],[qx,qy]=points[j+1];return [mix(px,qx,f-j),mix(py,qy,f-j)]},width*z,a,t*.01)
}
function gauntletCharge(alpha,sz=1){
 if(alpha<.01)return;
 for(let a of s.arms){
   const U=a.u-12*z*sin(a.angle),V=a.v+12*z*cos(a.angle);
   if(under)glow(U,V,20*sz,fire,alpha*.74);else gleam(U,V,alpha,.47*sz)
 }
}
if(i===1){
 wind(492,793,.61);
 const b=pulse(t,576,737,888,1093);
 for(let h of s.arms)strand(h.n,b,h.n===0?12:6,169);
 if(!under){
   rakes(94,98,791,1.03,1.13);
   slash(104,106,855,-.31,.94,true)
 }
 hit(96,96,A,.93);sparks(93,98,A,.97);return
}
if(i===2){
 const a=pulse(t,494,701,1016,1394),u=R(t,542,955),tx=mix(212,95,u),ty=mix(97,108,u);
 gauntletCharge(pulse(t,222,424,494,657));
 if(a>.01){
   for(let j=0;j<5;j++){
    if(under!==(j%2===0))continue;
    const q=t*.014+j*.66;
    const pos=U=>[tx+(9+U*39)*cos(q-4.3*U)+22*(1-u)*U,ty+(1-U)*22-U*51+(8+U*8)*sin(q-4.3*U)];
    plume(pos,17,a*.96,q,dark,edge,fire);
    plume(pos,8,a,q,edge,fire,j%3?light:trim);
    const [B,D]=pos(.27);puff(B,D,.55,a,-.69,q)
   }
   if(!under)for(let j=0;j<14;j++){
     let v=mod(t*.00162+j*.22,1),rot=TAU*3*v+j*2,rr=16+v*32;
     spark(tx+rr*cos(rot),ty+26-77*v+sin(rot)*6,cos(rot)*.9,9,.89,j%2?trim:hot,a*sin(v*PI))
   }
 }
 hit(95,104,A,.89);sparks(95,100,A,.68);return
}
if(i===3||i===6||i===9){
 const dash=i===9,tap=i===6,B=tap?98:103,D=tap?97:84;
 wind(A-(dash?260:192),A+39,dash?.98:.45,dash?176:109);
 strand(i===3?1:0,pulse(t,A-148,A-61,A+1,A+179),8,dash?164:119);
 if(!under){
   if(tap){
    ripple(B,D,640,.75,.89,light,342);
    // The move earns Signal. The lights start at the cuff and collect on the chest.
    for(let j=0;j<3;j++){
       const b=(t-642-j*65)/427;
       if(b<0||b>1)continue;
       const e=poseAtTime(6,642+j*65,rad).arms[0];
       const destX=(s.lx+s.rx)*.5,destY=(s.ly+s.ry)*.5+6*z;
       const path=q=>[mix(e.u,destX,q),mix(e.v,destY,q)-(21-j*11)*sin(PI*q)];
       const a=pulse(b,0,.09,.79,1);
       plume(u=>path(Math.max(0,b-.34*u)),5,a,t*.011,'#21689d','#3ee6d4',aqua);
       diamond(...path(b),.88,a,-.2)
    }
    const on=pulse(t,982,1106,1176,1421);
    glow((s.lx+rx)*.5,(s.ly+ry)*.5+6*z,24,aqua,on*.63);
    for(let j=0;j<3;j++)diamond(x-9+9*j,26, .64,on*R(t,943+j*60,1043+j*60))
   }else if(dash){
    slash(96,94,A,.04,1.41);slash(115,107,A+39,.13,.78);
    for(let j=0;j<3;j++)spark(130,81+17*j,PI,Math.max(1,(t-507)*.84),1,j?light:white,pulse(t,610,688,712,818))
   }else{
    gleam(fx,fy,pulse(t,442,521,570,709),.68);
    ripple(B,D,561,.56,.54,hot,250)
   }
 }
 if(dash)sparks(108,92,A,.84);
 hit(B,D,A,dash?1.05:.75);return
}
if(i===4||i===14){
 const titan=i===14,RAD=titan?1.27:.96;
 wind(A-255,A-11,.61*RAD);gauntletCharge(pulse(t,A-402,A-249,A-199,A-116),titan?1.2:.71);
 if(under){
   const a=pulse(t,A-481,A-243,A-61,A+6),p=R(t,A-449,A-33);
   for(let j=0;j<3;j++)ring(100,147,Math.max(2,61-39*p+7*j),7+j,col(light,.71*a),.78+j*.21);
   for(let h of s.arms)strand(h.n,pulse(t,A-210,A-86,A+59,A+153),10*RAD,159);
   if(titan)splitFloor(102,150,A,1.31);
   scour(98,148,A,RAD)
 }else{
   for(let d of [-1,1])slash(99+d*15,102,A+19*d,1.57+.29*d,.98*RAD,d===1);
   if(titan){
    ripple(101,127,1081,1.48,1.34,light,558);
    fragments(104,116,A,1.3,17)
   }
 }
 hit(97,titan?119:106,A,1.13*RAD);sparks(101,124,A,1.02*RAD,20);return
}
if(i===5){
 wind(513,883,.61);strand(1,pulse(t,633,781,872,1102),10,145);
 if(!under){
   splitGuard(99,93,840,1);
   rakes(98,97,847,-1.3,1.08);
   bolt(99,128,87,48,tick,light,1.12,pulse(t,784,833,884,961))
 }
 hit(101,95,A,1.01);sparks(95,87,A,1);return
}
if(i===7){
 gauntletCharge(pulse(t,276,435,580,725));
 if(!under){
  for(let j=0;j<3;j++){
   const u=R(t,583+71*j,913+71*j),a=pulse(t,529+j*70,651+68*j,901+j*72,1119+j*87);
   let U=mix(195,82,u),V=mix(87,103,u);
   local(U,V,a,()=>{
     ring(0,0,13,35,edge,4.1);ring(0,0,14,35.6,hot,1.07);
     for(let n=0;n<6;n++){let w=n*PI/3-t*.009;star(13*cos(w),35*sin(w),3.08,1,light,w)}
   },.51+u*.74)
  }
  ripple(97,104,A,1.13,1,hot,423);ripple(97,104,A+153,.87,1,light,393)
 }
 hit(97,104,A,.82);return
}
if(i===8){
 wind(528,798,.5);
 const v=R(t,503,993),a=pulse(t,458,649,864,1134);
 for(let h of s.arms){
   const j=h.n;
   const q=R(t,497+j*11,985+j*11),th=TAU*q+(j%2?0:PI)+(j>1?.75:0);
   if(under!==(sin(th)<0))continue;
   const arc=u=>[x+z*(j>1?56:66)*cos(th-2.86*u),cy+z*((j>1?27:18)*sin(th-2.86*u)-8*cos(th-2.86*u)-4)];
   plume(arc,8,a*.87,th,edge,fire,hot);plume(arc,2.6,a,th,light,hot,white);
 }
 if(!under)rakes(100,94,A,-.34,1.15,-1);
 hit(99,96,A,.85);sparks(105,97,A,1.16,12);return
}
if(i===10){
 wind(594,944,.62);
 for(let h of s.arms)strand(h.n,pulse(t,678,899,1063,1237),7,168);
 splitGuard(103,101,960,1.41);
 if(!under)for(let d of [-1,1])slash(103,99,A+22*d,d*.86,1.1,d<0);
 hit(103,101,A,1.27);sparks(97,99,A,.82);return
}
if(i===11){
 // Two opposing smoky claw marks sever the target's Signal.
 gauntletCharge(pulse(t,217,362,418,559));
 for(let j=0;j<2;j++){
   let cast=j?790:443,stop=j?940:640,d=j?1:-1,b=R(t,cast,stop);
   const h=poseAtTime(11,cast,rad).arms[j];
   const point=q=>[mix(h.u,95,q),mix(h.v,101+11*d,q)+sin(PI*q)*22*d];
   const a=pulse(t,cast-20,cast+78,stop,stop+178);
   if(!under&&a>.01){
    for(let c=-1;c<=1;c++){
     plume(u=>{let [e,f]=point(Math.max(0,b-u*.47));return [e,f+c*7]},7,a,t*.004,edge,fire,trim)
    }
    gleam(...point(b),a,.67)
   }
   hit(93,100+d*11,stop,.76)
 }
 if(!under){
  for(let j=0;j<3;j++){
   let u=R(t,675+j*65,809+j*65),v=R(t,929+j*32,1286+j*29);
   const X=83+j*10+v*(j-1)*15,Y=37+v*18;
   diamond(X,Y,.71*(1-v),u*(1-v),v*3,light);
   if(v>0)for(let d of [-1,1])spark(X+10*d*v,Y-8*v,d*1.5,10*v,.88,trim,1-v)
  }
  bolt(100,49,90,115,tick,light,1.37,pulse(t,824,939,967,1059))
 }
 sparks(92,101,940,.98,17);
 return
}
if(i===13){
 gauntletCharge(pulse(t,238,413,486,641));
 const u=R(t,485,760),a=pulse(t,469,638,1074,1209),Q=R(t,765,1096);
 const U=mix(205,97,u),V=mix(88,100,u);
 if(under)glow(U,V,72,aqua,.26*a);
 else{
  local(U,V,a,()=>{
   glow(0,0,53,fire,.89);
   ball(0,0,23,col(dark,.84));ring(0,0,23,23,light,1.29);
   for(let j=0;j<5;j++){
    let w=j*PI/2.5+t*.009,r=41-26*Q;
    local(0,0,1,()=>{
      ring(0,0,r,r*.36,j%2?trim:light,1.3);diamond(0,r,.81,1,0,j%2?light:trim)
    },1,w)
   }
   star(0,0,10+11*Q,1,hot,t*.004)
  },.29+.74*u);
  fragments(94,97,1080,1.27,20);ripple(95,98,1075,1.61,1,hot,506)
 }
 hit(96,99,760,.63);hit(95,96,1080,1.43);sparks(96,99,1080,1.12,16)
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
