// Steelarchon • Standard and Radiant battle animation
window.ScanbornRemakes.register('Steelarchon', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={
 std:[
  {"src":"std1","name":"Ready","rect":[37,101,373,343],"pad":4,"width":111,"height":104,"hand":[-39.96,-48.879999999999995],"core":[0,-58.24000000000001],"crest":[-13.32,-91.936]},
  {"src":"std1","name":"Alert","rect":[487,87,370,357],"pad":4,"width":109,"height":107,"hand":[-39.24,-50.29],"core":[0,-59.92000000000001],"crest":[-13.08,-94.588]},
  {"src":"std1","name":"Draw back","rect":[928,116,383,328],"pad":4,"width":115,"height":95,"hand":[-41.4,-44.65],"core":[0,-53.2],"crest":[-13.799999999999999,-83.98]},
  {"src":"std1","name":"Coil","rect":[32,617,384,275],"pad":4,"width":114,"height":87,"hand":[-41.04,-40.89],"core":[0,-48.720000000000006],"crest":[-13.68,-76.908]},
  {"src":"std1","name":"Close plates","rect":[494,547,355,345],"pad":4,"width":101,"height":103,"hand":[-36.36,-48.41],"core":[0,-57.68000000000001],"crest":[-12.12,-91.052]},
  {"src":"std1","name":"Interlock","rect":[945,553,349,339],"pad":4,"width":101,"height":102,"hand":[-36.36,-47.94],"core":[0,-57.120000000000005],"crest":[-12.12,-90.168]},
  {"src":"std1","name":"Absorb","rect":[41,991,365,349],"pad":4,"width":106,"height":99,"hand":[-38.16,-46.529999999999994],"core":[0,-55.440000000000005],"crest":[-12.719999999999999,-87.516]},
  {"src":"std1","name":"Recoil","rect":[484,969,376,371],"pad":4,"width":117,"height":105,"hand":[-42.12,-49.349999999999994],"core":[0,-58.800000000000004],"crest":[-14.04,-92.82000000000001]},
  {"src":"std1","name":"Stagger","rect":[944,976,351,364],"pad":4,"width":104,"height":98,"hand":[-37.44,-46.059999999999995],"core":[0,-54.88],"crest":[-12.48,-86.632]},
  {"src":"std2","name":"Wind up","rect":[52,97,344,347],"pad":4,"width":111,"height":102,"hand":[-39.96,-47.94],"core":[0,-57.120000000000005],"crest":[-13.32,-90.168]},
  {"src":"std2","name":"Straight","rect":[454,139,436,305],"pad":4,"width":136,"height":90,"hand":[-62.56,-56.7],"core":[0,-50.400000000000006],"crest":[-16.32,-79.56]},
  {"src":"std2","name":"Crescent cut","rect":[924,140,391,304],"pad":4,"width":126,"height":94,"hand":[-58.589999999999996,-39.480000000000004],"core":[0,-52.64000000000001],"crest":[-15.12,-83.096]},
  {"src":"std2","name":"Jab","rect":[33,539,381,353],"pad":4,"width":116,"height":103,"hand":[-53.36,-66.95],"core":[0,-57.68000000000001],"crest":[-13.92,-91.052]},
  {"src":"std2","name":"Drive","rect":[467,604,410,288],"pad":4,"width":132,"height":87,"hand":[-56.1,-42.63],"core":[0,-48.720000000000006],"crest":[-15.84,-76.908]},
  {"src":"std2","name":"Open wings","rect":[915,548,409,344],"pad":4,"width":134,"height":105,"hand":[-48.239999999999995,-49.349999999999994],"core":[0,-58.800000000000004],"crest":[-16.08,-92.82000000000001]},
  {"src":"std2","name":"Cross cut","rect":[35,988,377,352],"pad":4,"width":112,"height":98,"hand":[-40.32,-46.059999999999995],"core":[0,-54.88],"crest":[-13.44,-86.632]},
  {"src":"std2","name":"Uppercut","rect":[472,970,399,370],"pad":4,"width":120,"height":111,"hand":[-43.199999999999996,-84.36],"core":[0,-62.160000000000004],"crest":[-14.399999999999999,-98.124]},
  {"src":"std2","name":"Shield bash","rect":[902,1000,436,340],"pad":4,"width":125,"height":95,"hand":[-52.5,-42.74999999999999],"core":[0,-53.2],"crest":[-15,-83.98]},
  {"src":"std3","name":"Prime","rect":[74,108,299,336],"pad":4,"width":99,"height":104,"hand":[-18.81,-47.839999999999996],"core":[0,-58.24000000000001],"crest":[-11.879999999999999,-91.936]},
  {"src":"std3","name":"Cannon","rect":[483,120,378,324],"pad":4,"width":123,"height":102,"hand":[-56.580000000000005,-67.32],"core":[0,-57.120000000000005],"crest":[-14.76,-90.168]},
  {"src":"std3","name":"Twin salvo","rect":[935,109,370,335],"pad":4,"width":119,"height":105,"hand":[-51.765,-67.2],"core":[0,-58.800000000000004],"crest":[-14.28,-92.82000000000001]},
  {"src":"std3","name":"Polarity","rect":[11,592,426,300],"pad":4,"width":137,"height":95,"hand":[-60.965,-47.5],"core":[0,-53.2],"crest":[-16.439999999999998,-83.98]},
  {"src":"std3","name":"Clamp","rect":[514,547,315,345],"pad":4,"width":102,"height":106,"hand":[-5.099999999999999,-51.94],"core":[0,-59.36000000000001],"crest":[-12.24,-93.70400000000001]},
  {"src":"std3","name":"Lance","rect":[924,568,391,324],"pad":4,"width":128,"height":101,"hand":[-56.96,-69.69],"core":[0,-56.56],"crest":[-15.36,-89.284]},
  {"src":"std3","name":"Summon","rect":[64,925,320,415],"pad":4,"width":102,"height":118,"hand":[-27.540000000000003,-106.2],"core":[0,-66.08000000000001],"crest":[-12.24,-104.312]},
  {"src":"std3","name":"Channel","rect":[483,988,378,352],"pad":4,"width":124,"height":110,"hand":[-47.12,-95.7],"core":[0,-61.60000000000001],"crest":[-14.879999999999999,-97.24]},
  {"src":"std3","name":"Discharge","rect":[925,1000,389,340],"pad":4,"width":121,"height":104,"hand":[-51.909,-47.839999999999996],"core":[0,-58.24000000000001],"crest":[-14.52,-91.936]},
  {"src":"std4","name":"Leap","rect":[54,123,339,321],"pad":4,"width":111,"height":101,"hand":[-39.96,-47.47],"core":[0,-56.56],"crest":[-13.32,-89.284]},
  {"src":"std4","name":"Overhead","rect":[542,86,259,358],"pad":4,"width":99,"height":118,"hand":[-35.64,-55.459999999999994],"core":[0,-66.08000000000001],"crest":[-11.879999999999999,-104.312]},
  {"src":"std4","name":"Dive","rect":[926,112,387,332],"pad":4,"width":124,"height":95,"hand":[-44.64,-44.65],"core":[0,-53.2],"crest":[-14.879999999999999,-83.98]},
  {"src":"std4","name":"Hammer blow","rect":[29,615,390,277],"pad":4,"width":117,"height":79,"hand":[-36.27,-5.529999999999996],"core":[0,-44.24],"crest":[-14.04,-69.836]},
  {"src":"std4","name":"Rise","rect":[505,572,334,320],"pad":4,"width":105,"height":93,"hand":[-37.8,-43.71],"core":[0,-52.080000000000005],"crest":[-12.6,-82.212]},
  {"src":"std4","name":"Salute","rect":[969,524,301,368],"pad":4,"width":107,"height":117,"hand":[-38.519999999999996,-54.989999999999995],"core":[0,-65.52000000000001],"crest":[-12.84,-103.428]},
  {"src":"std4","name":"Triumph","rect":[76,974,296,366],"pad":4,"width":109,"height":119,"hand":[-39.24,-55.93],"core":[0,-66.64],"crest":[-13.08,-105.196]},
  {"src":"std4","name":"Kneel","rect":[524,1053,295,287],"pad":4,"width":96,"height":88,"hand":[-34.56,-41.36],"core":[0,-49.28],"crest":[-11.52,-77.792]},
  {"src":"std4","name":"Power down","rect":[958,1076,323,264],"pad":4,"width":100,"height":76,"hand":[-36,-35.72],"core":[0,-42.56],"crest":[-12,-67.184]}
 ],
 rad:[
  {"src":"rad1","name":"Ready","rect":[46,71,355,373],"pad":4,"width":133.2,"height":124.8,"hand":[-47.95199999999999,-58.656],"core":[0,-69.888],"crest":[-15.983999999999998,-110.3232]},
  {"src":"rad1","name":"Alert","rect":[498,66,347,378],"pad":4,"width":130.79999999999998,"height":128.4,"hand":[-47.087999999999994,-60.348],"core":[0,-71.90400000000001],"crest":[-15.695999999999998,-113.5056]},
  {"src":"rad1","name":"Draw back","rect":[929,103,381,341],"pad":4,"width":138,"height":114,"hand":[-49.68,-53.58],"core":[0,-63.84],"crest":[-16.56,-100.776]},
  {"src":"rad1","name":"Coil","rect":[36,573,376,319],"pad":4,"width":136.79999999999998,"height":104.39999999999999,"hand":[-49.24799999999999,-49.06799999999999],"core":[0,-58.464],"crest":[-16.415999999999997,-92.2896]},
  {"src":"rad1","name":"Close plates","rect":[510,522,324,370],"pad":4,"width":121.19999999999999,"height":123.6,"hand":[-43.63199999999999,-58.09199999999999],"core":[0,-69.21600000000001],"crest":[-14.543999999999999,-109.2624]},
  {"src":"rad1","name":"Interlock","rect":[954,519,331,373],"pad":4,"width":121.19999999999999,"height":122.39999999999999,"hand":[-43.63199999999999,-57.52799999999999],"core":[0,-68.544],"crest":[-14.543999999999999,-108.2016]},
  {"src":"rad1","name":"Absorb","rect":[48,981,351,359],"pad":4,"width":127.19999999999999,"height":118.8,"hand":[-45.791999999999994,-55.836],"core":[0,-66.528],"crest":[-15.263999999999998,-105.0192]},
  {"src":"rad1","name":"Recoil","rect":[466,967,412,373],"pad":4,"width":140.4,"height":126,"hand":[-50.544,-59.22],"core":[0,-70.56],"crest":[-16.848,-111.384]},
  {"src":"rad1","name":"Stagger","rect":[944,974,352,366],"pad":4,"width":124.8,"height":117.6,"hand":[-44.928,-55.27199999999999],"core":[0,-65.85600000000001],"crest":[-14.975999999999999,-103.9584]},
  {"src":"rad2","name":"Wind up","rect":[37,80,373,364],"pad":4,"width":133.2,"height":122.39999999999999,"hand":[-47.95199999999999,-57.52799999999999],"core":[0,-68.544],"crest":[-15.983999999999998,-108.2016]},
  {"src":"rad2","name":"Straight","rect":[454,149,436,295],"pad":4,"width":163.2,"height":108,"hand":[-75.072,-68.04],"core":[0,-60.480000000000004],"crest":[-19.584,-95.472]},
  {"src":"rad2","name":"Crescent cut","rect":[927,113,385,331],"pad":4,"width":151.2,"height":112.8,"hand":[-70.30799999999999,-47.376000000000005],"core":[0,-63.168000000000006],"crest":[-18.144,-99.7152]},
  {"src":"rad2","name":"Jab","rect":[44,546,360,346],"pad":4,"width":139.2,"height":123.6,"hand":[-64.032,-80.34],"core":[0,-69.21600000000001],"crest":[-16.703999999999997,-109.2624]},
  {"src":"rad2","name":"Drive","rect":[461,598,422,294],"pad":4,"width":158.4,"height":104.39999999999999,"hand":[-67.32000000000001,-51.15599999999999],"core":[0,-58.464],"crest":[-19.008,-92.2896]},
  {"src":"rad2","name":"Open wings","rect":[913,547,413,345],"pad":4,"width":160.79999999999998,"height":126,"hand":[-57.88799999999999,-59.22],"core":[0,-70.56],"crest":[-19.295999999999996,-111.384]},
  {"src":"rad2","name":"Cross cut","rect":[38,986,372,354],"pad":4,"width":134.4,"height":117.6,"hand":[-48.384,-55.27199999999999],"core":[0,-65.85600000000001],"crest":[-16.128,-103.9584]},
  {"src":"rad2","name":"Uppercut","rect":[472,967,399,373],"pad":4,"width":144,"height":133.2,"hand":[-51.839999999999996,-101.232],"core":[0,-74.592],"crest":[-17.28,-117.74879999999999]},
  {"src":"rad2","name":"Shield bash","rect":[909,980,421,360],"pad":4,"width":150,"height":114,"hand":[-63,-51.3],"core":[0,-63.84],"crest":[-18,-100.776]},
  {"src":"rad3","name":"Prime","rect":[74,90,299,354],"pad":4,"width":118.8,"height":124.8,"hand":[-22.572,-57.407999999999994],"core":[0,-69.888],"crest":[-14.255999999999998,-110.3232]},
  {"src":"rad3","name":"Cannon","rect":[482,96,380,348],"pad":4,"width":147.6,"height":122.39999999999999,"hand":[-67.896,-80.78399999999998],"core":[0,-68.544],"crest":[-17.712,-108.2016]},
  {"src":"rad3","name":"Twin salvo","rect":[943,91,354,353],"pad":4,"width":142.79999999999998,"height":126,"hand":[-62.117999999999995,-80.64],"core":[0,-70.56],"crest":[-17.135999999999996,-111.384]},
  {"src":"rad3","name":"Polarity","rect":[14,569,420,323],"pad":4,"width":164.4,"height":114,"hand":[-73.158,-57],"core":[0,-63.84],"crest":[-19.728,-100.776]},
  {"src":"rad3","name":"Clamp","rect":[515,535,313,357],"pad":4,"width":122.39999999999999,"height":127.19999999999999,"hand":[-6.119999999999998,-62.327999999999996],"core":[0,-71.232],"crest":[-14.687999999999999,-112.44479999999999]},
  {"src":"rad3","name":"Lance","rect":[922,541,395,351],"pad":4,"width":153.6,"height":121.19999999999999,"hand":[-68.352,-83.62799999999999],"core":[0,-67.872],"crest":[-18.432,-107.14079999999998]},
  {"src":"rad3","name":"Summon","rect":[63,940,322,400],"pad":4,"width":122.39999999999999,"height":141.6,"hand":[-33.048,-127.44],"core":[0,-79.296],"crest":[-14.687999999999999,-125.17439999999999]},
  {"src":"rad3","name":"Channel","rect":[472,948,399,392],"pad":4,"width":148.79999999999998,"height":132,"hand":[-56.544,-114.84],"core":[0,-73.92],"crest":[-17.855999999999998,-116.688]},
  {"src":"rad3","name":"Discharge","rect":[925,957,389,383],"pad":4,"width":145.2,"height":124.8,"hand":[-62.2908,-57.407999999999994],"core":[0,-69.888],"crest":[-17.424,-110.3232]},
  {"src":"rad4","name":"Leap","rect":[52,89,344,355],"pad":4,"width":133.2,"height":121.19999999999999,"hand":[-47.95199999999999,-56.96399999999999],"core":[0,-67.872],"crest":[-15.983999999999998,-107.14079999999998]},
  {"src":"rad4","name":"Overhead","rect":[521,101,302,343],"pad":4,"width":118.8,"height":141.6,"hand":[-42.768,-66.55199999999999],"core":[0,-79.296],"crest":[-14.255999999999998,-125.17439999999999]},
  {"src":"rad4","name":"Dive","rect":[923,139,393,305],"pad":4,"width":148.79999999999998,"height":114,"hand":[-53.56799999999999,-53.58],"core":[0,-63.84],"crest":[-17.855999999999998,-100.776]},
  {"src":"rad4","name":"Hammer blow","rect":[30,607,388,285],"pad":4,"width":140.4,"height":94.8,"hand":[-43.524,-6.635999999999995],"core":[0,-53.088],"crest":[-16.848,-83.8032]},
  {"src":"rad4","name":"Rise","rect":[499,567,346,325],"pad":4,"width":126,"height":111.6,"hand":[-45.36,-52.45199999999999],"core":[0,-62.496],"crest":[-15.12,-98.6544]},
  {"src":"rad4","name":"Salute","rect":[947,517,345,375],"pad":4,"width":128.4,"height":140.4,"hand":[-46.224000000000004,-65.988],"core":[0,-78.62400000000001],"crest":[-15.408,-124.1136]},
  {"src":"rad4","name":"Triumph","rect":[53,945,342,395],"pad":4,"width":130.79999999999998,"height":142.79999999999998,"hand":[-47.087999999999994,-67.11599999999999],"core":[0,-79.968],"crest":[-15.695999999999998,-126.23519999999999]},
  {"src":"rad4","name":"Kneel","rect":[502,999,339,341],"pad":4,"width":115.19999999999999,"height":105.6,"hand":[-41.471999999999994,-49.632],"core":[0,-59.136],"crest":[-13.823999999999998,-93.3504]},
  {"src":"rad4","name":"Power down","rect":[935,1035,369,305],"pad":4,"width":120,"height":91.2,"hand":[-43.199999999999996,-42.864],"core":[0,-51.07200000000001],"crest":[-14.399999999999999,-80.6208]}
 ]
};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Steel Cleave","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Iron Barrage","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Steel Rampart","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Magnetic Break","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Ironfall","ms":2040,"pre":320,"impact":660,"aliases":["Titan Crash"]},
  {"i":15,"name":"Iron Dominion","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":["Tank","Role move"],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":["Guard Hit"]},
  {"i":23,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":["Disruptor"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
// Steel Cleave. Shoulder winds back, descending strike and low follow-through.
take(1,[0,45,2,97,9,199,13,262,10,319,11,468,2,563,13,657,3,760,2,948,0],
 [122,6,0],[184,3,0],[267,-45,4,.51],[324,-89,0,1],[434,-89,0,1],[526,-58,0,.38],[634,-28,6],[712,-7,0],[896,0,0]);
// Three cannon shots, separate recoil.
take(2,[0,64,2,127,18,206,19,358,9,398,20,501,2,542,19,663,8,745,2,876,0],
 [127,2,0],[219,-6,0],[323,4,0],[376,-4,0],[456,5,0],[534,-6,0],[654,6,0],[760,2,0],[954,0,0]);
take(3,[0,55,2,121,9,187,13,264,12,408,9,493,2,657,0],
 [90,4,0],[133,-6,0],[212,-32,5,.27],[294,-68,0,1],[388,-71,0,1],[489,-35,5,.34],[552,-11,0],[690,0,0]);
take(4,[0,39,3,92,27,155,14,237,9,308,13,451,3,576,31,679,2,744,13,825,3,936,0],
 [56,3,0],[108,-8,19],[176,-29,39],[217,-43,34,.31],[292,-61,10,.78],[330,-81,0,1],[480,-81,0,1],[615,-61,0,.5],[682,-51,0],[761,-23,10],[833,-6,0],[959,0,0]);
take(5,[0,44,2,128,3,184,13,242,2,303,16,470,12,555,9,671,3,764,1,916,0],
 [91,7,0],[154,2,0],[219,-39,0,.32],[302,-83,0,.97],[336,-83,2,1],[395,-76,4,1],[466,-62,0,.61],[548,-45,0],[622,-23,7],[690,-6,0],[894,0,0]);
take(6,[0,80,18,143,4,228,2,288,10,417,18,535,4,647,2,782,0],
 [102,3,0],[156,-7,0],[209,-31,9,.23],[295,-79,0,1],[391,-79,0,1],[486,-42,0,.49],[551,-18,6],[619,-6,0],[780,0,0]);
take(7,[0,58,1,116,18,215,26,503,21,660,2,832,0],
 [124,0,0],[202,-5,0],[330,5,0],[462,2,0],[780,0,0]);
take(8,[0,49,2,105,14,207,13,270,14,310,15,525,4,623,13,719,3,847,2,1025,0],
 [115,4,0],[167,-10,0],[219,-32,5,.28],[294,-58,0,.98],[336,-74,0,1],[462,-74,0,1],[516,-63,0,.46],[585,-49,0],[676,-20,7],[750,-7,0],[953,0,0]);
take(9,[0,45,2,101,3,150,9,227,13,413,11,509,2,592,13,661,3,825,0],
 [116,6,0],[176,4,0],[225,-18,3,.06],[294,-72,3,.99],[360,-80,0,1],[451,-79,0,.86],[515,-47,0,.26],[597,-24,8],[665,-6,0],[810,0,0]);
// Shield bash, then lock. Uses the defence bonus as a visual follow-through.
take(10,[0,62,2,117,4,183,5,241,13,307,17,464,4,548,5,819,6,904,4,1058,2,1190,0],
 [111,2,0],[173,-4,0],[246,-36,0,.34],[321,-79,0,1],[409,-79,0,1],[507,-51,4],[579,-27,0],[838,-26,0],[959,-9,0],[1162,0,0]);
take(11,[0,57,2,136,9,198,23,451,12,545,2,711,0],
 [104,3,0],[205,-8,0],[285,-18,0],[356,-9,0],[519,-5,0],[741,0,0]);
take(12,[0,57,2,126,14,205,21,318,22,620,18,791,4,908,2,1072,0],
 [104,0,0],[203,0,0],[324,-6,0],[396,3,0],[611,-2,0],[947,0,0]);
take(13,[0,58,2,111,18,168,24,280,25,475,26,606,21,774,2,1004,0],
 [130,0,0],[216,-4,0],[340,-6,0],[436,4,0],[578,0,0]);
take(14,[0,24,3,76,27,129,28,208,29,316,30,564,31,702,2,762,13,858,3,988,1,1159,0],
 [43,4,0],[95,-12,35],[157,-37,64,.16],[185,-41,63,.21],[237,-54,47,.5],[299,-72,15,.87],[333,-82,0,1],[545,-82,0,1],[650,-65,0,.43],[714,-55,0],[780,-29,13],[866,-6,0],[1020,0,0]);
take(15,[0,88,1,197,2,296,18,425,24,643,14,778,25,1087,26,1199,3,1330,27,1464,28,1740,29,2023,30,2327,31,2478,2,2582,13,2702,3,2791,4,2892,5,3247,4,3379,1,3538,0],
 [180,2,0],[395,0,0],[524,-5,0],[775,0,0],[1187,0,0],[1287,3,0],[1366,-5,24],[1489,-14,48],[1570,-22,54],[1685,-28,51,.1],[1794,-42,44,.36],[1930,-57,26,.6],[2010,-72,8,.93],[2040,-85,0,1],[2290,-85,0,1],[2463,-68,0,.55],[2526,-55,0],[2605,-30,14],[2703,-7,0],[2884,0,0]);
take(16,[0,53,2,128,4,273,5,934,4,1063,2,1199,0],[198,-3,0],[910,-3,0],[1217,0,0]);
take(17,[8,52,7,217,8,310,3,449,2,642,0],[86,14,4],[175,10,0],[335,5,0],[677,0,0]);
take(18,[0,60,2,167,8,284,18,473,1,692,26,875,18,1039,1,1172,0],[212,-2,0],[562,0,0]);
take(19,[0,88,2,178,3,310,27,503,28,631,25,838,27,1015,3,1153,1,1251,32,1515,33,2187,32,2382,1,2520,0],
 [252,0,0],[360,-1,15],[509,-2,26],[663,-2,30],[757,-2,27],[896,-1,18],[1039,0,0]);
take(20,[7,171,8,345,2,521,3,730,34,1224,30,1486,35],[109,12,5],[202,9,0],[483,5,0],[757,3,0],[1367,0,0]);
take(21,[0,56,2,112,14,210,18,311,22,508,4,631,5,913,4,1042,1,1178,0],[177,0,0],[325,-3,0],[475,1,0],[633,0,0]);
// The current Metal family also uses Signal Jam.
take(23,[0,64,2,125,9,185,23,302,21,433,22,587,18,799,2,999,0],[107,1,0],[185,-5,0],[311,-12,0],[467,-8,0],[776,0,0]);
take(22,[6,204,5,517,4,648,2,829,0],[77,7,0],[227,5,0],[672,0,0]);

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

function sample(i,t,rad=false){
 let k=0,dx=0,lift=0,f=0;
 if(!i)k=poseAt([0,523,1,934,0,1598,1,1946,0,2630,1,3010,0,3788,1,4237,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:92,3:101,4:99,5:90,6:101,8:89,9:96,10:93,14:89,15:89}[i]||100);
 const x=mix(X+dx,p.width/2+edge,f),y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,lift,f}
}
const frames=new Map();
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z}=s;
 if(!clean){
  pool(g,x+2*z,ground-2,p.width*.55,z*10,.92-.67*C(lift/38));
  if(lift<4)pool(g,x+3*z,ground-1,p.width*.43,4.65*z,.84-.16*lift)
 }
 const [a,b,w,h]=p.rect,d=p.pad;
 const dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 if(!frames.has(p)){
   const cv=mkcanvas(w,h),ct=cv.getContext('2d');
   ct.drawImage(images[p.src],a,b,w,h,0,0,w,h);frames.set(p,cv)
 }
 g.drawImage(frames.get(p),x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}
const palettes=[['#ffffff','#dcffff','#64edff','#069fff','#114e91','#081a37'],['#ffffff','#fff1ab','#ffbc50','#ff344a','#b01840','#380922']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#ffce57':'#ffde8d',alloy=rad?'#d6a9b1':'#d6ebff',mist=rad?'#ffdada':'#d1faff';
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=sample(i,tn,rad);positions.push([q.x+13,108-q.lift])}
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
 function shield(X,Y,on,scale=1){
   if(on<=0)return;
   if(under){glow(X,Y,48,light,.54*on);return}
   local(X,Y,on,()=>{
    g.scale(.52+.075*on,1);
    const grd=g.createLinearGradient(-32,0,32,0);grd.addColorStop(0,col(fire,.73));grd.addColorStop(.46,col(dark,.09));grd.addColorStop(1,col(light,.5));
    path('M0 -43 L34 -26 29 12 18 28 0 45 -18 28 -29 12 -34 -26Z',grd,white,1.1);
    path('M0 -40 L31 -24 26 12 16 27 0 41 -16 27 -26 12 -31 -24Z',null,light,1.4);
    path('M0 -34 L4 -9 22 -1 3 7 0 32 -4 7 -22 -1 -4 -9Z',trim,hot,1.2);
    path('M0 -9 L5 -1 0 7 -5 -1Z',fire,white,1);
    for(let d of [1,-1]){
      path('M-24 -19 L-8 -8 -9 -3 -23 -13Z M-19 17 L-7 6 -8 14 -16 21Z',light);
      spark(d*10,33,1.45,7,.65,hot,.72);
      g.scale(-1,1)
    }
    star(0,-1,10,.98,white,.22);star(0,-41,4,.86,hot,t*.01)
   },scale*(.87+.13*on),.089)
 }
 function arcCurrent(X,Y,width,height,a){
   if(a<=0)return;
   for(let d of [-1,1]){
    bolt(X+d*width*.88,Y+height*.38,X+d*width,Y-height*.11,tick+d*17,fire,.86,a);
    bolt(X+d*width,Y-height*.11,X+d*width*.4,Y-height*.47,tick+d*13,light,.81,a)
   }
 }
 function spear(x0,y0,x1,y1,a,scale=1){
  local(x0,y0,a,()=>{
   g.rotate(Math.atan2(y1-y0,x1-x0));const l=Math.hypot(x1-x0,y1-y0);
   const b=g.createLinearGradient(-21,0,l,0);b.addColorStop(0,col(edge,0));b.addColorStop(.6,fire);b.addColorStop(1,white);
   path('M-21 -7 L'+l+' 0 L-21 7 L0 0Z',b);
   path('M'+l+' 0L'+(l-19)+' -7L'+(l-15)+' -3L'+(l-40)+' 0L'+(l-15)+' 3L'+(l-19)+' 7Z',hot,light,.91);
   path('M'+l+' 0L'+(l-16)+' -2L'+(l-9)+' 0L'+(l-16)+' 2Z',white);
   ray(0,0,l,0,1.8,hot,.9)
  },scale)
 }

if(i===15){
 if(t<0||t>3650)return;
 const sun='#fff3b5',gold='#ffc657',bronze='#985326',shadow=rad?'#43112b':'#082850';
 const ruby=rad?'#ff2b48':'#08b5ff',rim=rad?'#ffb747':'#79f8ff',frost=rad?'#ffe08a':'#deffff';
 const salt=Math.floor(t/83);
 const prime=pulse(t,93,495,1135,1507),lock=pulse(t,2751,2956,3190,3520);
 const rumble=R(t,1150,1888),fall=R(t,1870,2050),burst=pulse(t,2045,2107,2268,2535);
 const lift=R(t,2435,2770),impact=R(t,2050,2490);
 const sparks=(a,b,c,d,seed,width,alpha)=>{
  if(alpha<=.01)return;
  bolt(a,b,c,d,seed+salt,ruby,width*2.7,.46*alpha);
  bolt(a,b,c,d,seed+salt,frost,width,alpha);
 };
 function seals(a,b,scale,on,travel){
  local(a,b,on,()=>{
   g.scale(1,.213);
   for(const r of [47,56,62])ring(0,0,r,r,r===56?gold:rim,r===47?1.6:1.08);
   for(let q=0;q<8;q++){
    let u=q*PI/4+travel;
    ring(0,0,59,59,q%2?rim:gold,2.25,u+.05,u+.59);
    local(54*cos(u),54*sin(u),1,()=>{
      path('M-5 0 L3 -3 L10 0 L3 3Z',q%2?ruby:gold,sun,.65);
    },1,u);
   }
  },scale);
 }
 // Each prismatic blade is made of two forged golden guards enclosing a lightning crystal.
 function spire(ignite){
  g.lineJoin='round';
  const steel=g.createLinearGradient(0,-34,0,38);
  steel.addColorStop(0,frost);steel.addColorStop(.19,ruby);steel.addColorStop(.59,edge);
  steel.addColorStop(.88,ruby);steel.addColorStop(1,white);
  path('M0 -36 L9 -24 7 -3 9 5 0 38 -9 5 -7 -3 -9 -24Z',steel,shadow,1.95);
  path('M0 -35 L-8 -23 -5 -18 0 -26 6 -18 8 -23Z',frost);
  path('M0 -24 L-6 -17 -4 -5 0 2Z',rim);
  path('M0 -24 L5 -17 4 -7 0 2Z',ruby);
  path('M0 -15 L2 -9 0 -4 -2 -9Z',white);
  path('M0 4 L7 5 0 38Z',edge);
  path('M0 4 L-6 5 0 38Z',rim);
  path('M0 3 L2 8 0 37 -1.5 7Z',white);
  for(let d of [-1,1]){
   g.save();g.scale(d,1);
   path('M0 -36 L10 -24 8 -8 13 -12 10 0 5 6 0 11 0 6 6 -8 7 -24Z',gold,bronze,.65);
   path('M0 -36 L10 -24 8 -8 7 -24Z',sun);
   path('M13 -12 L10 0 0 11 6 1Z',d>0?bronze:sun);
   path('M10 0 L8 12 0 38 5 10Z',gold,bronze,.52);
   path('M10 0 L8 12 0 38Z',sun);
   g.restore()
  }
  path('M0 -7 L5 0 0 8 -5 0Z',gold,bronze,.85);
  path('M0 -5 L3.5 0 0 5 -3.5 0Z',ruby,white,.7);
  path('M0 -4 L1 0 0 4 -1 0Z',white);
  glow(0,0,14,rim,.17+.62*ignite);
  star(0,0,3+9*ignite,.6+.4*ignite,white,.1);
 }
 // Two rear blades plant behind the target and the two forward blades close the circuit.
 const nodes=[];
 for(let j=0;j<4;j++){
  const cue=470+200*j,side=j%2===0?-1:1,back=j<2;
  const arrive=R(t,cue-164,cue),on=pulse(t,cue-163,cue-45,2455,2748);
  const sparkA=pulse(t,cue-41,cue,cue+42,cue+192);
  const v=(back?.78:.99)*(1-.77*lift)*(back?1+1.05*fall:1)*(.1+.9*arrive),drift=sin((t-cue)*.008+2*j);
  const tilt=-side*((back?.086:.165)*(1-.68*fall));
  const px=96+side*(back?20+9*fall:54)+side*(1-arrive)*17+(1-fall)*drift*1.35;
  const py=mix((back?39:58)+(1-arrive)*-34+drift*2+sparkA*3-5*rumble,(back?143:157)-38*v*cos(tilt),fall)-95*lift;
  const xx=px-38*v*sin(tilt),yy=py+38*v*cos(tilt);
  nodes.push({px,py,on,xx,yy});
  if(!on)continue;
  if(under){
   glow(px,py,27*v,ruby,on*(.43+.3*rumble+.19*burst));
   if(fall>0&&fall<1){
    local(px,py,on*sin(fall*PI),()=>{
     path('M-8 2 L-4 -56 0 -78 5 -48 8 3Z',col(ruby,.61));
     path('M-3 1 L0 -92 3 1Z',frost);
     spark(-12,-30,PI/2,58,1.1,rim,.8);
     spark(11,-19,PI/2,47,.7,sun,.9);
    },v,tilt)
   }
   if(t>=cue&&t<1900){
    let w=R(t,cue,1875);
    star(px,py-29*v,(6-2*w)*v,.9,sun,t*.001+j);
    if(!back)sparks(xx,yy,xx-side*(8+drift*6),152,173+j*5,.72,on*(.31+.5*rumble));
   }
  }
  if(under===back){
   local(px,py,on,()=>{g.scale(1/(1+(back?.55:0)*fall),1);spire(Math.max(sparkA,.43*rumble,burst))},v,tilt);
   if(t<cue+235)gust(px,py,(t-cue)/235,.48,7);
   if(lift>0)star(px,py+29,8,on,frost,.1);
  }
  if(!under&&t>=2050&&t<=2470){
   const q=(t-2050)/420;
   const xx=96+side*(back?21:56),yy=back?143:157;
   ring(xx,yy,2+21*step(q),.9+4*step(q),col(rim,1-q),1.64*(1-q));
   if(!back)gust(xx,yy,q,.5,8)
  }
 }
 if(under){
  // The rising field and floor markers anticipate each impact without moving the sprites.
  glow(254,96,91,ruby,.39*prime);
  seals(254,150,1.14,prime,.0016*t);
  seals(96,150,.66+.45*R(t,166,750)+.17*impact,pulse(t,126,486,2367,2612),-.0012*t-.54*fall);
  for(let j=0;j<21;j++){
   let n=mod(t*.00077+prng(j+70),1);
   spark(254+cos(j*2.4)*(.67+prng(j+25)*.43)*(54+12*n),149-102*n,-1.53,3+9*prng(j+7),.72,j%3?rim:sun,prime*sin(n*PI));
  }
  for(const [a,b] of [[0,1],[0,2],[1,3]]){
   const r=nodes[a],q=nodes[b];
   const strength=r.on*q.on*(.54+.4*rumble)*(1-lift);
   sparks(r.px,r.py,q.px,q.py,312+b*8,1,strength);
   if(t>1380)sparks(r.xx,r.yy,q.xx,q.yy,190+b*8,.76,strength*R(t,1380,1789))
  }
  for(let j=0;j<2;j++){
   const d=j*2-1;
   const charge=pulse(t,322,664,1118,1320);
   sparks(254+47*d,149,254+58*d,94+14*sin(t*.01+j),51+j,.86,charge);
   sparks(254+58*d,94+14*sin(t*.01+j),254+36*d,53,81+j,.86,charge);
  }
  const reach=pulse(t,1090,1260,1570,1840);
  sparks(nodes[3].px,nodes[3].py,cx,cy,117,1.3,reach);
  wind(1590,2050,1.03,183);
  local(97,128,burst,()=>{
   glow(0,-22,101,ruby,.86);glow(0,6,74,rim,.8);
   for(let j=0;j<11;j++){
    let r=(j/10-.5)*1.88;
    spark(51*sin(r),-50*cos(r),r-PI*.5,75+41*prng(j+97),2+prng(j+257)*4,j%2?rim:frost,.63)
   }
  });
  if(impact>0&&impact<1){
   for(let j=0;j<2;j++){
    const v=C(impact-j*.15);
    ring(96,151,18+107*v,4+20*v,col(j?frost:rim,1-impact),1+2*(1-impact));
   }
  }
 }
 if(!under){
  const power=pulse(t,41,453,1053,1362);
  glow(cx,cy,21*z,ruby,power*.37);
  star(cx,cy,8*z,power,frost,.22+t*.0023);
  if(t>=2050&&t<=2725){
   const q=(t-2050)/675;
   for(let j=0;j<21;j++){
    const d=j%2?-1:1,w=prng(j+61),vel=prng(j+322);
    const u=C((q-.11*prng(j+193))/.82);
    const py=151-(39+49*w)*4*u*(1-u)*(.45+.51*vel);
    const px=96+d*((6+30*prng(j+181))+(23+57*vel)*(1-(1-u)**2));
    local(px,py,pulse(u,0,.06,.65,1),()=>{
     path('M-3 1 L-1 -5 3 -2 2 2 0 4Z',shadow,bronze,.61);
     path('M-3 1 L-1 -5 0 0 0 4Z',j%3?ruby:gold);
     path('M-1 -5 L3 -2 0 0Z',j%3?rim:sun);
    },(.46+.65*prng(j+34))*(1-.37*u),j+6*d*u)
   }
  }
 }
 hit(101,139,2050,1.16);
 // A forked stroke follows the four blades into the metal floor.
 const storm=pulse(t,2165,2240,2288,2481);
 if(storm>0){
  if(under){
   glow(96,76,82,ruby,.61*storm);
   for(let j=0;j<4;j++){
    const q=nodes[j];
    sparks(95,70,q.px,q.py,17*j,1.3,storm);
   }
  }else{
   local(96,0,storm,()=>{
    g.translate(3.5*sin((t-2240)*.037),0);
    const flash='M1 -20 L-11 28 -4 26 -17 76 -3 68 -11 113 0 106 -4 150 9 95 -4 102 12 56 -5 60 9 15 0 19 12 -20Z';
    g.lineJoin='round';
    path(flash,white,ruby,4.5);
    path(flash,white,rim,2.4);
    path(flash,white);
    sparks(-7,29,-37,52,122,1.25,1);
    sparks(-37,52,-49,87,130,.77,1);
    sparks(-3,64,34,41,28,1.41,1);
    sparks(34,41,57,53,47,.83,1);
    star(-3,69,16,1,sun,.14);
    star(-2,138,23,1,frost,.14);
    glow(0,135,52,ruby,.53);
   });
   gust(94,139,(t-2240)/388,1.3,17)
  }
 }
 // Return the charge to the armoured crest. Two winged guards snap around the central gem.
 if(under){
  seals(x,150,z,lock,-t*.001);
  glow(x,103,92*z,ruby,.47*lock);
 }else{
  const snap=R(t,2751,2912),unfold=R(t,3190,3510),u=(1-snap)*31+unfold*8;
  const a=lock*(1-.58*R(t,3030,3360));
  local(x-26*z,y-46*z,a,()=>{
   for(let d of [-1,1]){
    g.save();g.scale(d,1);g.translate(u,0);
    path('M1 -27 L15 -19 25 -21 23 1 Q20 16 1 29 L1 23 Q17 10 19 0 L20 -15 15 -13Z',col(ruby,.55),rim,1);
    path('M1 -27 L14 -20 36 -26 27 -16 14 -14Z',gold,bronze,.81);
    path('M1 -27 L14 -20 36 -26 18 -18Z',sun);
    path('M25 -12 L33 -17 24 -4Z',gold,sun,.57);
    path('M19 5 Q16 18 0 29 L0 21Z',gold,sun,.64);
    path('M0 -21 L15 -11 13 4 0 19Z',col(ruby,.23),rim,.54);
    g.restore()
   }
   if(snap>.2){
    path('M0 -19 L8 -3 0 18 -8 -3Z',gold,bronze,1.08);
    path('M0 -14 L5 -3 0 13 -5 -3Z',ruby,sun,.8);
    path('M0 -13 L0 10 -4 -3Z',rim);
    glow(0,-3,13,ruby,.51);
    star(0,-3,3+14*pulse(t,2840,2915,2964,3135),1,white,.09)
   }
  },z*(.83+.17*snap));
  if(t>=2900&&t<3370)gust(x-26*z,y-46*z,(t-2900)/470,.95*z,11)
 }
 return
}

 const ax=x-p.width*.43,ay=y-p.height*.47;
 function pulseRing(X,Y,start,r=1){
  const v=(t-start)/480;if(v<0||v>1)return;
  const u=1-(1-v)**3;
  local(X,Y,(1-v)**1.34,()=>{
   ring(0,0,10+46*u,4+8*u,hot,2.15);
   ring(0,0,12+50*u,4+8*u,fire,1.1);
   for(let n=0;n<8;n++){
     let a=n*PI/4+.36;star(cos(a)*(11+50*u),sin(a)*(4+8*u),2.35,1,light,a)
   }
  },r)
 }
 function debris(X,Y,start,size=1){
  let u=(t-start)/562;if(under||u<0||u>1)return;
  for(let l=0;l<18;l++){
   let h=prng(l+2),n=prng(l+9),d=l%2===0?-1:1,f=C((u-.08*n)/(.74+.19*n)),
   b=Y-4*f*(1-f)*(16+40*h)*size,a=X+d*(12+59*n)*(1-(1-f)**2)*size;
   local(a,b,(1-C((f-.53)/.47)),()=>{
    path('M-5 -1L-1 -5L5 0L3 4L-3 2Z',dark,'#101831',.62);
    path('M-5 -1L-1 -5L5 0L-2 1Z',l%4?alloy:trim);
    path('M-5 -1L-2 1L-3 2Z',hot);
    path('M-2 1L5 0L3 4Z',edge)
   },(.5+.7*h)*(1-.4*f)*size,4*d*f+l*2.2)
  }
 }
 function lock(X,Y,a,r=1){
  if(a<=.01)return;
  if(under){glow(X,Y,58*r,fire,.35*a);return}
  local(X,Y,a,()=>{
    const sh=1-a;
    for(const d of [-1,1]){
     g.save();g.scale(d,1);g.translate(sh*24,0);
     path('M0 -36L11 -23L31 -16L27 6L13 24L0 36L0 31L10 18L23 3L26 -13L9 -20Z',trim,hot,.7);
     path('M0 -30L8 -17L22 -12L19 3L8 17L0 28Z',col(fire,.21),light,.88);
     path('M4 -5L20 -10L6 0L2 13Z',hot);
     g.restore()
    }
    path('M0 -13L6 -2L0 11L-6 -2Z',fire,hot,1);
    star(0,-1,8,a,white,0);
  },r)
 }
 function metalArc(start,end,X,Y,x1,y1,width=1){
   if(under||t<start||t>end)return;
   const a=pulse(t,start,start+47,end-57,end);
   bolt(X,Y,x1,y1,tick+1,fire,width*1.6,a);
   bolt(X,Y,x1,y1,tick+2,light,width*.74,a*.8)
 }
 if(i===0){
  if(under)return;
  const f=mod(t,4600),rise=sin(PI*R(f,230,1400))+.85*sin(PI*R(f,2420,3520));
  const X=x+(rad?-.05:-.035)*p.width,Y=y-(rad?.47:.497)*p.height;
  glow(X,Y,10*z,fire,.56*rise);
  gleam(X,Y,.66*rise,.63*z);
  for(let d of [-1,1]){
   const a=sin(PI*R(f,d>0?770:1395,d>0?1590:2110))+.86*sin(PI*R(f,d>0?3060:3480,d>0?3850:4072));
   const px=x+d*p.width*.398,py=y-p.height*(d>0?.53:.48);
   glow(px,py,16*z,fire,.3*a);gleam(px,py,.69*a,.49*z)
  }
  if(rad)gleam(x,y-p.height*.953,sin(PI*R(f,2305,3035)),.58*z);
  return
 }
 if(t<0&&i!==22)return;
 if(i>0&&i<=14){
   const sc=i===14?1.24:i===4?1.16:i===3?.76:1;
   const sites={1:[100,102],2:[95,97],3:[105,94],4:[104,109],5:[100,85],6:[101,97],7:[96,104],8:[94,101],9:[94,97],10:[104,105],11:[98,95],12:[101,105],13:[96,100],14:[99,139]};
   const [tx,ty]=sites[i];
   if([1,3,4,5,6,8,9,10,14].includes(i))wind(i===9?162:115,337,i===9?1.4:sc,i===9?182:126);
   if(i!==2)hit(tx,ty,340,sc);
   if(i===1){
    if(!under){slash(102,107,339,.72,1.08);slash(110,112,376,.73,.77);gleam(fx,fy,pulse(t,98,177,224,309))}
    if(under)scour(143,151,406,.7)
   }
   if(i===2){
    charge(cx-9,cy,pulse(t,61,176,209,277),.68);
    for(let m=0;m<3;m++){
      const at=[340,475,610][m],b=at-123,sy=[96,81,101][m],ex=95+4*m,ey=[93,107,99][m];
      const u=C((t-b)/123),a=pulse(t,b-9,b+32,at,at+50),head=mix(186,ex,u),yy=mix(sy,ey,u)-sin(u*PI)*5;
      if(!under&&a>0){
       const q=1-u;
       spark(189,sy,PI,12,2.2,light,a*q);
       local(head,yy,a,()=>{
         path('M9 -7 L40 -2 L30 0 L40 2 L9 7Z',col(fire,.54));
         path('M-13 0L2 -6L10 -4L17 0L8 4L1 6Z',dark,light,1);
         path('M-13 0L2 -6L7 -3L0 0Z',hot);
         path('M-13 0L0 0L7 -3L11 0L3 3Z',fire);
         ray(11,0,28,0,1.35,white);
         star(-10,0,4,.95,white,.2)
       },1,-.12+.15*m)
      }
      hit(ex,ey,at,m===2?.91:.69)
    }
   }
   if(i===3&&!under){
    for(const d of [-1,1])spark(tx+19,ty+d*5,PI,44,1.03,hot,pulse(t,222,312,330,418))
   }
   if(i===4){
    if(under){scour(116,149,321,1.07);splitFloor(115,150,340,1.23)}
    else{debris(114,149,340,.79);arcCurrent(x,cy,p.width*.47,83,pulse(t,101,193,280,392))}
   }
   if(i===5){
    splitGuard(99,99,340,1.1);
    if(!under)slash(99,96,355,-1.35,1.22,true)
   }
   if(i===6){
    const on=pulse(t,212,324,388,597);
    if(!under&&on>0){
     ripple(tx,ty,330,.71);ripple(tx,ty,445,.52);
     for(let m=0;m<4;m++){
      const th=m*PI*.5+t*.003;
      bolt(tx,ty,tx+27*cos(th),ty+27*sin(th),tick+m,trim,.94,on)
     }
    }
   }
   if(i===7){
    charge(cx-13*z,cy,pulse(t,72,152,210,314),.59);
    for(let m=0;m<3;m++){
     const u=(t-157-76*m)/334,a=pulse(u,0,.13,.55,1),q=C(u/.56);
     if(u<=0||u>=1||under)continue;
     let X=200-q*114-m*4,r=12+q*20+C(u-.6)*26;
     local(X,103,a,()=>{
      ring(0,0,r*.4,r,fire,3.45);ring(-1,0,r*.4,r,hot,1.29);
      for(let l=0;l<3;l++){let th=TAU/3*l+u*5;star(r*.4*cos(th),r*sin(th),4,1,white,th)}
     })
    }
   }
   if(i===8){
    if(!under){slash(96,108,318,-.77,1.13);slash(95,97,368,.81,1.15,true)}
    if(under)blastRing(161,151,377,.61)
   }
   if(i===9){
    if(!under){
     const on=pulse(t,179,275,334,418);
     spark(110,102,PI,153,2.1,hot,on);
     spark(120,108,PI,112,1.33,light,on);
     star(103,99,23,on,white,.12)
    }
    metalArc(176,417,260,94,106,104,1.08)
   }
   if(i===10){
    if(!under){ripple(110,108,329,1.17,.47);shield(ax+5,ay,pulse(t,180,285,364,492),1.04*z)}
    lock(x-8*z,y-47*z,pulse(t,456,568,812,1026),1.1*z);
    if(under){blastRing(x,151,552,.87*z);glow(x,cy,56,light,.37*pulse(t,462,528,756,987))}
   }
   if(i===11){
    const a=pulse(t,197,239,345,472),u=R(t,191,336),ex=mix(195,87,u);
    if(!under){
     spear(fx+6,fy,ex,96,a);
     if(a>.1)bolt(fx+6,fy,ex,96,tick,light,1.47,a);
     ripple(98,97,345,.85,.48)
    }
   }
   if(i===12){
    const a=pulse(t,0,113,447,660),u=R(t,170,340),rebound=R(t,358,578);
    if(under){
     glow(98,100,61,fire,a*.54);arcCurrent(97,105,40,74,a)
    }else if(a>.01){
     for(let d of [1,-1]){
      const px=99+d*(66-35*u+31*rebound);
      local(px,100,a,()=>{
       g.scale(d,1);
       const enamel=d<0?'#ff4550':'#10bcff';
       const gradient=g.createLinearGradient(0,-26,0,26);
       gradient.addColorStop(0,white);gradient.addColorStop(.13,enamel);gradient.addColorStop(.52,dark);gradient.addColorStop(.92,enamel);gradient.addColorStop(1,hot);
       path('M-10 -23 L1 -23 Q22 -23 22 0 Q22 23 1 23 L-10 23 L-10 11 L1 11 Q10 11 10 0 Q10 -11 1 -11 L-10 -11Z',gradient,dark,1.32);
       path('M-11 -23L-3 -23L-3 -11L-11 -11Z M-11 11L-3 11L-3 23L-11 23Z',alloy,white,.93);
       path('M-10 -20L-3 -20L-3 -17L-10 -17Z M-10 12L-3 12L-3 16L-10 16Z',white);
       path('M1 -20Q19 -20 19 -1',null,hot,1.13);
       star(-11,-16,5,.88,white,.06)
      },.93,d*(.37*(1-u)+.22*rebound));
      for(let sign of [-1,1])bolt(px-d*10,100+sign*16,98,101+sign*6,tick+d*sign*16,sign>0?light:trim,1.1,a)
     }
     fragments(96,103,348,.77,10)
    }
    if(under)ripple(97,101,348,1.22)
   }
   if(i===13){
    const c=pulse(t,57,187,269,399),u=pulse(t,264,336,391,581);
    if(!under){
     glow(fx,fy,21,fire,c*.8);star(fx,fy,8,c,hot,t*.01);
     bolt(94,3,96,108,tick+17,fire,4.7,u);
     bolt(103,21,63,97,tick+99,light,1.23,u);
     bolt(93,47,126,115,tick+81,light,1.43,u);
     arcCurrent(96,105,47,86,u);ripple(96,103,340,1.4);
    }else{
     bolt(fx,fy,94,3,tick,light,1.25,c);blastRing(94,150,346,1.18)
    }
   }
   if(i===14){
    if(under){scour(105,151,321,1.34);splitFloor(112,151,336,1.54);blastRing(98,151,464,1.37)}
    else{
     debris(110,151,332,1.27);
     for(let d of [-1,1]){const q=R(t,334,566),a=pulse(t,335,360,440,656);
      bolt(108,150,108+d*(12+69*q),145-54*q,tick+7*d,light,1.15,a)
     }
    }
   }
   return
 }
 if(i===16||i===22){
  const block=i===22,a=block?1-R(t,348,613):pulse(t,123,309,826,1075);
  shield(x-.384*p.width,y-p.height*.465,a*.9,1.045*z);
  if(block){
    hit(x-p.width*.473,y-p.height*.52,0,1.14);
    if(under)scour(x,151,13,.75)
  }else if(under)blastRing(x,151,288,.72*z)
 }
 if(i===17){
  hit(x-p.width*.15,y-p.height*.54,6,1.1);
  if(under)scour(x,151,140,.68);
  if(!under){fragments(cx-21,cy,31,.61,8);slash(cx-19,cy,14,.61,.83)}
 }
 if(i===18){
   const a=pulse(t,94,396,882,1322);
   if(under){
    glow(x,cy,84,aqua,.34*a);pulseRing(x,150,374,z);
    for(let m=0;m<3;m++){
     const u=(t-m*175-208)/649;
     if(u>0&&u<1)ring(x,150-u*80*z,52*z,8*z,col(aqua,sin(PI*u)*.85),1.2);
    }
   }else{
    for(let n=0;n<14;n++){
      const f=mod((t/925+prng(n)),1),px=x+cos(n*2.4)*(.38+prng(n+149)*.24)*p.width,py=147-f*107*z;
      local(px,py,a*sin(f*PI),()=>{
       path('M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z',n%3?aqua:white);
       glow(0,0,8,aqua,.4)
      },.5+prng(n+45)*.71)
    }
    glow(cx,cy,23,aqua,.63*a);star(cx,cy,10,a,white,.18)
   }
 }
 if(i===23){
  const q=R(t,204,340),signal=pulse(t,186,246,363,560),drain=pulse(t,321,401,900,1076);
  if(under){
   glow(cx,cy,42,fire,.76*pulse(t,46,187,305,476));
   glow(97,100,53,light,.7*drain);
   arcCurrent(97,101,42,63,drain);
  }else{
   const hx=mix(fx,97,q),hy=mix(fy,101,q);
   bolt(fx,fy,hx,hy,tick,light,1.82,signal);
   star(hx,hy,11,signal,white,t*.012);
   ripple(97,101,340,1.2,.92);
   local(96,62,drain,()=>{
    for(let j=0;j<4;j++){
     const h=(5+4*j)*(1-R(t,466+j*74,574+j*74));
     g.fillStyle=j%2?white:light;g.fillRect(-14+7*j,8-h,5,h);
    }
    ray(-16,11,14,-13,3,trim);
   });
  }
 }

 if(i===21){
  const a=pulse(t,117,318,420,601),b=pulse(t,453,646,862,1095);
  lock(x-3*z,y-p.height*.48,b,1.2*z);
  if(under){
    blastRing(x,151,329,.75*z);blastRing(x,151,632,1.12*z);
    glow(x,cy,72,light,.43*(a+b));arcCurrent(x,cy,55*z,106*z,a+b);
    for(const d of [-1,1]){
     for(let n=0;n<3;n++){
       const u=R(t,166+n*72,522+n*72),r=R(t,812,1060);
       local(x+d*(47+n*9)*z,y-36*z*u+40*z*r,(1-r)*u,()=>{
        path('M-6 -1L0 -33L6 -3L3 30H-3Z',col(edge,.45),light,.8);
        path('M-3 -7L0 -32L3 -14L0 -5Z',hot);
        star(0,-31,4,.88,white,t*.01)
       },z*(1-.17*n))
     }
    }
  }else{
    gleam(cx,cy,pulse(t,237,341,391,563),1.31);
    gust(cx,cy,(t-340)/330,.78);
    for(let n=0;n<2;n++){
     const u=(t-570-n*135)/462;
     if(u>0&&u<1){
      local(x,146-u*18,sin(PI*u),()=>path('M-10 0L0 -7L10 0L10 4L0 -3L-10 4Z',trim,white,.5),1.13*z)
     }
    }
  }
 }
 if(i===19){
  const a=pulse(t,1121,1430,2080,2421);
  if(under){
    blastRing(x,150,299,.81);scour(x,150,1039,1.1);
    glow(x,cy,96,fire,a*.38);
    arcCurrent(x,cy,62*z,89*z,a*.89);
    for(let d of [-1,1]){
     const px=x+d*64*z;
     bolt(px,149,px+d*11,69,tick+17*d,light,1.1,a*.83);
     bolt(px+d*11,69,x+d*39*z,48,tick+57*d,fire,1.33,a*.78)
    }
  }else{
   for(let n=0;n<21;n++){
    let v=mod((t-987)*.00094+prng(n+14),1),px=x+cos(n*2.4)*(.4+prng(n+33)*.26)*p.width;
    star(px,146-v*113,2.1+3.2*prng(n+37),a*sin(PI*v),n%2?trim:hot,n+t*.002)
   }
   gleam(cx,cy,pulse(t,1199,1424,1496,1730),1.09);
   glow(cx,cy,15,fire,.45*a);
  }
 }
 if(i===20){
  if(under){scour(x-16,151,760,.71);blastRing(x,151,1489,.58)}
  else{
   fragments(cx-18,cy,52,.54,6);
   for(const n of [72,288,706,950,1136,1384]){
    const a=pulse(t,n,n+51,n+59,n+138)*(1-n/2100);
    if(a>.04)arcCurrent(x,cy,p.width*.45,71,a)
   }
   const q=R(t,1040,1760);
   if(t<1740)glow(cx,cy,15,fire,.79*(1-q));
   if(q>.001){
    const [a,b,w,h]=p.rect,d=p.pad;
    const dw=p.width/(w-d*2),dh=p.height/(h-d*2);
    if(!p.dim){
     const cv=mkcanvas(w,h),ct=cv.getContext('2d');ct.drawImage(frames.get(p),0,0);
     ct.globalCompositeOperation='source-atop';ct.fillStyle=rad?'#0c1220a8':'#05102e9a';ct.fillRect(0,0,w,h);p.dim=cv
    }
    g.save();g.globalAlpha*=q;g.drawImage(p.dim,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);g.restore()
   }
  }
 }
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

function scenery(g,{i,t,rad}){
 if(i!==15||!images.sky)return;
 const ac=pulse(t,25,440,3180,3760);
 if(ac>0){
  g.save();g.globalAlpha=ac;
  const extra=9*R(t,0,1870);
  g.drawImage(images.sky,-extra*.46,-2-extra*.42,360+extra,203+extra*.563);
  g.fillStyle=rad?'#3f051c4b':'#04133048';g.fillRect(0,0,360,200);
  const shade=g.createLinearGradient(0,165,0,200);shade.addColorStop(0,'#120f3200');shade.addColorStop(1,'#0c1128bb');g.fillStyle=shade;g.fillRect(0,165,360,35);g.restore()
 }
}
// The battle clock includes the lead-in. Internal effect samples use local action time.
function frame(i,ms,rad,signalTaken){
 const state=sample(i,ms-actions[i].pre,rad,signalTaken);
 state.pose=state.p.name;
 return state;
}
return {X,ground,actions,sample:frame,drawBody,effects,scenery};
});
