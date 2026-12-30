// Virofang • Standard and Radiant battle animation
window.ScanbornRemakes.register('Virofang', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[37,84,374,360],"pad":4,"width":109,"height":104,"hand":[-39.458,-35.879999999999995],"core":[-14.388,-39.52],"crest":[-26.923,-55.63999999999999]},
  {"src":"std1","name":"Alert","rect":[483,91,377,353],"pad":4,"width":108,"height":108,"hand":[-42.120000000000005,-59.400000000000006],"core":[-14.256,-41.04],"crest":[-29.700000000000003,-79.92]},
  {"src":"std1","name":"Stalk","rect":[924,112,391,332],"pad":4,"width":113,"height":101,"hand":[-41.132,-31.310000000000006],"core":[-14.916,-38.38],"crest":[-28.137,-50.5]},
  {"src":"std1","name":"Coil","rect":[35,603,378,289],"pad":4,"width":118,"height":85,"hand":[-42.007999999999996,-9.009999999999998],"core":[-15.576,-32.3],"crest":[-28.438000000000002,-25.159999999999993]},
  {"src":"std1","name":"Tail sweep","rect":[488,625,367,267],"pad":4,"width":113,"height":85,"hand":[-14.012,-10.2],"core":[-14.916,-32.3],"crest":[-1.0170000000000008,-26.349999999999994]},
  {"src":"std1","name":"Wrap","rect":[926,611,387,281],"pad":4,"width":111,"height":83,"hand":[-22.977,-8.299999999999999],"core":[-14.652000000000001,-31.54],"crest":[-10.212000000000003,-24.069999999999993]},
  {"src":"std1","name":"Deflect","rect":[65,997,317,343],"pad":4,"width":100,"height":98,"hand":[-15.000000000000002,-64.386],"core":[-13.200000000000001,-37.24],"crest":[-3.500000000000003,-83.006]},
  {"src":"std1","name":"Recoil","rect":[478,965,388,375],"pad":4,"width":108,"height":106,"hand":[-39.204,-76.32],"core":[-14.256,-40.28],"crest":[-26.784,-96.46]},
  {"src":"std1","name":"Stagger","rect":[920,985,399,355],"pad":4,"width":109,"height":96,"hand":[-37.714,-18.623999999999995],"core":[-14.388,-36.480000000000004],"crest":[-25.179000000000002,-36.86399999999999]},
  {"src":"std2","name":"Wind up","rect":[46,92,356,352],"pad":4,"width":108,"height":102,"hand":[-30.240000000000002,-38.148],"core":[-14.256,-38.76],"crest":[-17.82,-57.52799999999999]},
  {"src":"std2","name":"Fangs","rect":[454,158,436,286],"pad":4,"width":136,"height":83,"hand":[-56.168000000000006,-36.519999999999996],"core":[-17.952,-31.54],"crest":[-40.528000000000006,-52.28999999999999]},
  {"src":"std2","name":"Snap","rect":[923,96,393,348],"pad":4,"width":117,"height":89,"hand":[-32.760000000000005,-14.240000000000002],"core":[-15.444,-33.82],"crest":[-19.305,-31.15]},
  {"src":"std2","name":"Jab","rect":[24,547,399,345],"pad":4,"width":121,"height":95,"hand":[-18.513,-35.72],"core":[-15.972000000000001,-36.1],"crest":[-4.598000000000004,-53.769999999999996]},
  {"src":"std2","name":"Sprint","rect":[454,619,436,273],"pad":4,"width":144,"height":81,"hand":[-52.56,-23.490000000000002],"core":[-19.008000000000003,-30.78],"crest":[-36,-38.879999999999995]},
  {"src":"std2","name":"Cross cut","rect":[939,526,361,366],"pad":4,"width":115,"height":96,"hand":[-31.28,-37.44],"core":[-15.180000000000001,-36.480000000000004],"crest":[-18.055,-55.67999999999999]},
  {"src":"std2","name":"Tail blade","rect":[24,1011,399,329],"pad":4,"width":125,"height":91,"hand":[-20.624999999999996,-51.50600000000001],"core":[-16.5,-34.58],"crest":[-6.249999999999998,-68.796]},
  {"src":"std2","name":"Claw rise","rect":[454,965,435,375],"pad":4,"width":115,"height":105,"hand":[-17.250000000000004,-69.92999999999999],"core":[-15.180000000000001,-39.9],"crest":[-4.025000000000004,-89.87999999999998]},
  {"src":"std2","name":"Shoulder","rect":[905,982,429,358],"pad":4,"width":121,"height":91,"hand":[-33.033,-15.470000000000004],"core":[-15.972000000000001,-34.58],"crest":[-19.118,-32.76]},
  {"src":"std3","name":"Inhale","rect":[56,83,336,361],"pad":4,"width":102,"height":108,"hand":[-40.29,-65.01599999999999],"core":[-13.464,-41.04],"crest":[-28.560000000000002,-85.53599999999999]},
  {"src":"std3","name":"Spit","rect":[469,113,406,331],"pad":4,"width":118,"height":99,"hand":[-49.559999999999995,-32.273999999999994],"core":[-15.576,-37.62],"crest":[-35.99,-51.08399999999999]},
  {"src":"std3","name":"Bound","rect":[925,117,389,327],"pad":4,"width":122,"height":91,"hand":[-49.166000000000004,-21.84],"core":[-16.104,-34.58],"crest":[-35.136,-39.129999999999995]},
  {"src":"std3","name":"Crouch","rect":[46,624,355,268],"pad":4,"width":120,"height":84,"hand":[-40.31999999999999,-7.559999999999997],"core":[-15.84,-31.92],"crest":[-26.52,-23.519999999999992]},
  {"src":"std3","name":"Prime","rect":[500,581,344,311],"pad":4,"width":107,"height":102,"hand":[-43.656000000000006,-39.168],"core":[-14.124,-38.76],"crest":[-31.351000000000003,-58.547999999999995]},
  {"src":"std3","name":"Lance","rect":[902,674,436,218],"pad":4,"width":145,"height":73,"hand":[-68.44,-27.156],"core":[-19.14,-27.740000000000002],"crest":[-51.765,-41.025999999999996]},
  {"src":"std3","name":"Howl","rect":[43,979,361,361],"pad":4,"width":101,"height":111,"hand":[-20.200000000000003,-96.57],"core":[-13.332,-42.18],"crest":[-8.585000000000003,-117.66000000000001]},
  {"src":"std3","name":"Charge","rect":[476,931,392,409],"pad":4,"width":102,"height":112,"hand":[-34.68,-78.848],"core":[-13.464,-42.56],"crest":[-22.95,-100.12799999999999]},
  {"src":"std3","name":"Snarl","rect":[905,961,430,379],"pad":4,"width":113,"height":102,"hand":[-39.663,-43.35],"core":[-14.916,-38.76],"crest":[-26.668000000000003,-62.73]},
  {"src":"std4","name":"Spring","rect":[42,115,363,329],"pad":4,"width":110,"height":92,"hand":[-39.93,-26.772000000000002],"core":[-14.520000000000001,-34.96],"crest":[-27.28,-44.251999999999995]},
  {"src":"std4","name":"Apex","rect":[478,112,388,332],"pad":4,"width":112,"height":101,"hand":[-36.959999999999994,-61.61],"core":[-14.784,-38.38],"crest":[-24.08,-80.8]},
  {"src":"std4","name":"Dive","rect":[925,65,390,379],"pad":4,"width":113,"height":98,"hand":[-26.328999999999997,-17.150000000000006],"core":[-14.916,-37.24],"crest":[-13.334,-35.769999999999996]},
  {"src":"std4","name":"Land","rect":[38,531,372,361],"pad":4,"width":115,"height":88,"hand":[-24.495,-7.0399999999999965],"core":[-15.180000000000001,-33.44],"crest":[-11.270000000000003,-23.75999999999999]},
  {"src":"std4","name":"Rebound","rect":[487,545,370,347],"pad":4,"width":108,"height":104,"hand":[-43.956,-35.36],"core":[-14.256,-39.52],"crest":[-31.536000000000005,-55.11999999999999]},
  {"src":"std4","name":"Proud","rect":[935,530,369,362],"pad":4,"width":110,"height":111,"hand":[-40.04,-73.48199999999999],"core":[-14.520000000000001,-42.18],"crest":[-27.39,-94.57199999999999]},
  {"src":"std4","name":"Triumph","rect":[41,960,365,380],"pad":4,"width":109,"height":112,"hand":[-42.619,-72.128],"core":[-14.388,-42.56],"crest":[-30.084000000000003,-93.408]},
  {"src":"std4","name":"Kneel","rect":[473,1074,398,266],"pad":4,"width":115,"height":74,"hand":[-40.71,-30.192000000000004],"core":[-15.180000000000001,-28.12],"crest":[-27.485000000000003,-44.251999999999995]},
  {"src":"std4","name":"Rest","rect":[941,1122,358,218],"pad":4,"width":106,"height":61,"hand":[-41.446,-7.686],"core":[-13.992,-23.18],"crest":[-29.256000000000004,-19.275999999999996]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[38,56,371,388],"pad":4,"width":130.79999999999998,"height":124.8,"hand":[-55.32839999999999,-56.16],"core":[-17.2656,-47.424],"crest":[-40.28639999999999,-79.87199999999999]},
  {"src":"rad1","name":"Alert","rect":[490,49,364,395],"pad":4,"width":129.6,"height":129.6,"hand":[-56.8944,-77.75999999999999],"core":[-17.1072,-49.248],"crest":[-41.9904,-102.38399999999999]},
  {"src":"rad1","name":"Stalk","rect":[926,61,388,383],"pad":4,"width":135.6,"height":121.19999999999999,"hand":[-58.308,-42.419999999999995],"core":[-17.8992,-46.056],"crest":[-42.714,-65.44799999999998]},
  {"src":"rad1","name":"Coil","rect":[22,583,404,309],"pad":4,"width":141.6,"height":102,"hand":[-50.834399999999995,-11.117999999999999],"core":[-18.6912,-38.76],"crest":[-34.5504,-30.497999999999994]},
  {"src":"rad1","name":"Tail sweep","rect":[488,599,368,293],"pad":4,"width":135.6,"height":102,"hand":[-48.4092,-21.623999999999995],"core":[-17.8992,-38.76],"crest":[-32.815200000000004,-41.00399999999999]},
  {"src":"rad1","name":"Wrap","rect":[930,599,379,293],"pad":4,"width":133.2,"height":99.6,"hand":[-37.562400000000004,-9.362399999999997],"core":[-17.5824,-37.848],"crest":[-22.2444,-28.28639999999999]},
  {"src":"rad1","name":"Deflect","rect":[42,976,364,364],"pad":4,"width":120,"height":117.6,"hand":[-44.04,-59.6232],"core":[-15.84,-44.687999999999995],"crest":[-30.240000000000002,-81.96719999999999]},
  {"src":"rad1","name":"Recoil","rect":[478,974,387,366],"pad":4,"width":129.6,"height":127.19999999999999,"hand":[-45.230399999999996,-90.82079999999999],"core":[-17.1072,-48.336],"crest":[-30.3264,-114.98879999999998]},
  {"src":"rad1","name":"Stagger","rect":[922,966,396,374],"pad":4,"width":130.79999999999998,"height":115.19999999999999,"hand":[-51.273599999999995,-14.630399999999998],"core":[-17.2656,-43.775999999999996],"crest":[-36.2316,-36.51839999999999]},
  {"src":"rad2","name":"Wind up","rect":[44,73,360,371],"pad":4,"width":129.6,"height":122.39999999999999,"hand":[-27.216,-54.46799999999999],"core":[-17.1072,-46.512],"crest":[-12.312000000000003,-77.72399999999998]},
  {"src":"rad2","name":"Fangs","rect":[470,142,403,302],"pad":4,"width":163.2,"height":99.6,"hand":[-73.44,-41.1348],"core":[-21.5424,-37.848],"crest":[-54.672,-60.0588]},
  {"src":"rad2","name":"Snap","rect":[924,79,392,365],"pad":4,"width":140.4,"height":106.8,"hand":[-46.6128,-14.952000000000002],"core":[-18.5328,-40.583999999999996],"crest":[-30.466800000000003,-35.24399999999999]},
  {"src":"rad2","name":"Jab","rect":[26,547,396,345],"pad":4,"width":145.2,"height":114,"hand":[-27.8784,-56.772],"core":[-19.1664,-43.32],"crest":[-11.1804,-78.43199999999999]},
  {"src":"rad2","name":"Sprint","rect":[454,636,436,256],"pad":4,"width":172.79999999999998,"height":97.2,"hand":[-61.51679999999999,-29.354400000000005],"core":[-22.8096,-36.936],"crest":[-41.6448,-47.8224]},
  {"src":"rad2","name":"Cross cut","rect":[950,530,339,362],"pad":4,"width":138,"height":115.19999999999999,"hand":[-22.631999999999998,-41.471999999999994],"core":[-18.216,-43.775999999999996],"crest":[-6.761999999999999,-63.359999999999985]},
  {"src":"rad2","name":"Tail blade","rect":[6,1015,436,325],"pad":4,"width":150,"height":109.2,"hand":[-31.650000000000002,-58.3128],"core":[-19.8,-41.496],"crest":[-14.400000000000004,-79.0608]},
  {"src":"rad2","name":"Claw rise","rect":[458,921,427,419],"pad":4,"width":138,"height":126,"hand":[-17.388,-83.286],"core":[-18.216,-47.88],"crest":[-1.5180000000000013,-107.226]},
  {"src":"rad2","name":"Shoulder","rect":[913,937,413,403],"pad":4,"width":145.2,"height":109.2,"hand":[-50.093999999999994,-24.351599999999998],"core":[-19.1664,-41.496],"crest":[-33.396,-45.099599999999995]},
  {"src":"rad3","name":"Inhale","rect":[49,81,350,363],"pad":4,"width":122.39999999999999,"height":129.6,"hand":[-42.839999999999996,-79.056],"core":[-16.1568,-49.248],"crest":[-28.764,-103.67999999999999]},
  {"src":"rad3","name":"Spit","rect":[487,86,369,358],"pad":4,"width":141.6,"height":118.8,"hand":[-62.587199999999996,-46.4508],"core":[-18.6912,-45.144],"crest":[-46.3032,-69.02279999999999]},
  {"src":"rad3","name":"Bound","rect":[931,107,377,337],"pad":4,"width":146.4,"height":109.2,"hand":[-48.8976,-18.127200000000006],"core":[-19.324800000000003,-41.496],"crest":[-32.0616,-38.8752]},
  {"src":"rad3","name":"Crouch","rect":[33,614,381,278],"pad":4,"width":144,"height":100.8,"hand":[-53.568,-10.382399999999997],"core":[-19.008000000000003,-38.304],"crest":[-37.008,-29.53439999999999]},
  {"src":"rad3","name":"Prime","rect":[502,560,339,332],"pad":4,"width":128.4,"height":122.39999999999999,"hand":[-56.239200000000004,-60.465599999999995],"core":[-16.948800000000002,-46.512],"crest":[-41.473200000000006,-83.72159999999998]},
  {"src":"rad3","name":"Lance","rect":[902,676,436,216],"pad":4,"width":174,"height":87.6,"hand":[-80.562,-37.1424],"core":[-22.968,-33.288],"crest":[-60.55200000000001,-53.78639999999999]},
  {"src":"rad3","name":"Howl","rect":[45,904,358,436],"pad":4,"width":121.19999999999999,"height":133.2,"hand":[-34.6632,-102.43079999999999],"core":[-15.998399999999998,-50.616],"crest":[-20.7252,-127.73879999999998]},
  {"src":"rad3","name":"Charge","rect":[483,904,378,436],"pad":4,"width":122.39999999999999,"height":134.4,"hand":[-39.657599999999995,-94.75200000000001],"core":[-16.1568,-51.072],"crest":[-25.5816,-120.28800000000001]},
  {"src":"rad3","name":"Snarl","rect":[904,915,432,425],"pad":4,"width":135.6,"height":122.39999999999999,"hand":[-48.6804,-50.9184],"core":[-17.8992,-46.512],"crest":[-33.086400000000005,-74.17439999999999]},
  {"src":"rad4","name":"Spring","rect":[50,114,348,330],"pad":4,"width":132,"height":110.39999999999999,"hand":[-58.872,-44.3808],"core":[-17.424,-41.952],"crest":[-43.692,-65.35679999999999]},
  {"src":"rad4","name":"Apex","rect":[489,97,366,347],"pad":4,"width":134.4,"height":121.19999999999999,"hand":[-44.889599999999994,-73.08359999999999],"core":[-17.7408,-46.056],"crest":[-29.433600000000002,-96.11159999999998]},
  {"src":"rad4","name":"Dive","rect":[928,58,384,386],"pad":4,"width":135.6,"height":117.6,"hand":[-36.3408,-20.815200000000004],"core":[-17.8992,-44.687999999999995],"crest":[-20.7468,-43.1592]},
  {"src":"rad4","name":"Land","rect":[38,526,371,366],"pad":4,"width":138,"height":105.6,"hand":[-38.226000000000006,-4.224000000000004],"core":[-18.216,-40.128],"crest":[-22.356,-24.287999999999997]},
  {"src":"rad4","name":"Rebound","rect":[503,532,338,360],"pad":4,"width":129.6,"height":124.8,"hand":[-55.3392,-59.903999999999996],"core":[-17.1072,-47.424],"crest":[-40.435199999999995,-83.61599999999999]},
  {"src":"rad4","name":"Proud","rect":[931,525,378,367],"pad":4,"width":132,"height":133.2,"hand":[-48.312,-86.7132],"core":[-17.424,-50.616],"crest":[-33.132,-112.0212]},
  {"src":"rad4","name":"Triumph","rect":[37,949,373,391],"pad":4,"width":130.79999999999998,"height":134.4,"hand":[-51.666,-88.4352],"core":[-17.2656,-51.072],"crest":[-36.623999999999995,-113.97119999999998]},
  {"src":"rad4","name":"Kneel","rect":[481,1087,382,253],"pad":4,"width":138,"height":88.8,"hand":[-44.712,-31.08],"core":[-18.216,-33.744],"crest":[-28.842000000000002,-47.95199999999999]},
  {"src":"rad4","name":"Rest","rect":[929,1126,382,214],"pad":4,"width":127.19999999999999,"height":73.2,"hand":[-48.590399999999995,-10.467600000000001],"core":[-16.790399999999998,-27.816000000000003],"crest":[-33.9624,-24.3756]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Nibble Sting","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Toxin Drop","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Toxin Blitz","ms":1680,"pre":320,"impact":660,"aliases":["Flash Strike"]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Venom Pursuit","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Toxic Sting","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Venom Dart","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":["Disruptor","Role move"]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
// Each hold uses a single full drawing. Motion paths track the planted paws and the moving attack edge.
// Bite, shake, spring clear.
take(1,[0,37,2,106,3,170,27,228,13,274,10,368,11,463,10,517,8,589,31,681,30,752,2,889,0],
 [83,4,0],[136,2,0],[215,-24,9,.19],[289,-59,14,.89],[331,-65,6,1],[386,-66,0,1],[449,-61,0,.92],[510,-52,5,.52],[562,-44,0],[610,-27,12],[638,-19,13],[696,-5,0],[837,0,0]);
// Single arcing poison drop. A chin flick, a low release and the tail settling.
take(2,[0,57,2,99,18,184,19,430,21,551,2,707,1,867,0],
 [110,4,0],[205,-8,0],[302,-6,0],[440,1,0],[715,0,0]);
take(3,[0,51,2,104,9,173,13,254,12,408,9,478,31,568,2,698,0],
 [109,3,0],[166,-6,0],[211,-34,6,.37],[285,-66,0,1],[366,-70,0,1],[432,-51,0,.52],[503,-27,8],[571,-6,0],[727,0,0]);
take(4,[0,37,3,88,27,135,28,216,13,282,17,398,30,510,8,589,31,688,30,750,2,957,0],
 [57,6,0],[109,-9,15],[178,-29,32],[211,-37,29,.31],[278,-61,10,.78],[326,-76,0,1],[402,-76,0,.96],[514,-65,0,.45],[558,-48,0],[629,-21,12],[698,-5,0],[921,0,0]);
take(5,[0,40,2,88,9,137,3,203,13,265,12,303,16,441,9,535,31,628,3,720,1,915,0],
 [91,5,0],[154,2,0],[212,-27,2,.2],[286,-70,0,.9],[333,-84,6,1],[383,-77,9,1],[461,-57,0,.54],[503,-45,0],[570,-22,9],[650,-6,0],[812,0,0]);
take(6,[0,47,2,109,3,174,13,246,10,297,11,431,31,541,30,617,2,799,0],
 [102,4,0],[155,-4,0],[207,-25,7,.23],[282,-66,4,1],[316,-74,0,1],[387,-70,0,1],[484,-33,9,.19],[559,-7,0],[760,0,0]);
take(7,[0,58,2,104,22,205,15,400,2,507,21,645,1,811,0],
 [99,4,0],[211,-7,0],[295,-10,0],[377,-6,0],[625,0,0]);
take(8,[0,46,2,113,22,191,13,255,14,314,15,498,4,561,2,628,31,718,3,832,1,971,0],
 [110,4,0],[164,-11,0],[214,-30,8,.26],[278,-56,13,.76],[324,-75,0,1],[449,-70,0,.86],[510,-57,0,.41],[578,-47,0],[665,-23,9],[731,-5,0],[891,0,0]);
// Explosive upper and lower cuts with the landing between the two.
take(9,[0,24,2,81,3,150,27,202,13,294,14,380,30,422,9,476,16,571,13,625,31,718,30,807,2,975,0],
 [80,7,0],[142,4,0],[193,-18,8,.06],[278,-70,21,.99],[335,-75,13,1],[397,-65,0,.89],[437,-55,0,.69],[488,-79,8,1],[543,-73,7,.88],[607,-49,0,.27],[669,-23,13],[733,-5,0],[901,0,0]);
take(10,[0,51,9,119,3,180,27,245,13,304,14,452,30,539,2,669,31,748,3,872,0],
 [113,6,0],[160,-4,0],[213,-23,18,.2],[257,-43,24,.45],[327,-74,9,1],[387,-74,6,1],[463,-62,0,.74],[534,-55,0,.31],[618,-45,0],[674,-22,11],[758,-5,0],[896,0,0]);
// Three separate strides and muzzle releases.
take(11,[0,56,2,110,3,157,27,207,20,303,30,379,13,424,23,516,3,582,27,634,20,730,30,833,31,947,2,1084,0],
 [89,5,0],[135,1,0],[201,-14,13],[242,-19,16],[320,-26,0],[405,-29,6],[439,-32,9],[516,-35,0],[647,-38,14],[734,-41,0],[783,-36,0],[855,-18,13],[942,-5,0],[1106,0,0]);
take(12,[0,38,2,91,3,162,18,216,23,446,21,584,22,766,18,951,2,1104,0],
 [113,1,0],[231,-11,0],[305,-9,0],[493,1,0],[692,-1,0],[777,4,0],[929,0,0]);
take(13,[0,72,2,119,18,184,24,244,26,493,25,634,18,701,1,839,0],
 [111,3,0],[208,-2,0],[340,-8,0],[433,3,0],[630,0,0]);
take(14,[0,39,3,71,27,116,28,197,29,319,30,506,8,590,2,686,31,807,30,882,2,1083,0],
 [45,4,0],[93,-13,32],[155,-34,61,.1],[188,-44,59,.18],[251,-54,42,.39],[295,-73,19,.84],[336,-79,0,1],[441,-81,0,1],[569,-66,0,.56],[658,-51,0],[731,-26,17],[810,-6,0],[1058,0,0]);
// Venom Dart: draw venom, vault, three escalating darts, slow, spring back.
take(15,[0,128,1,240,2,365,22,551,18,725,25,868,2,945,3,1050,27,1216,28,1344,18,1432,20,1551,18,1611,23,1702,22,1762,26,1936,29,2097,30,2282,2,2466,3,2537,31,2690,27,2769,30,2877,2,3011,32,3231,1,3433,0],
 [119,2,0],[286,-1,0],[560,0,0],[889,4,0],[997,5,0],[1090,0,17],[1245,-9,42],[1423,-16,53],[1491,-21,53],[1558,-17,51],[1629,-22,50],[1710,-18,47],[1799,-26,44],[1918,-37,35],[2028,-48,17],[2101,-57,0],[2260,-56,0],[2486,-48,0],[2590,-32,16],[2651,-20,20],[2698,-13,15],[2773,-5,0],[2900,-3,0],[3163,0,0]);
take(16,[0,51,2,114,3,176,4,282,5,924,4,1071,3,1176,2,1344,0],[193,-3,0],[941,-3,0],[1303,0,0]);
take(17,[8,43,7,182,31,242,30,317,8,468,2,602,1,747,0],[74,16,8],[119,16,9],[196,9,3],[246,8,0],[379,5,0],[619,0,0]);
take(18,[0,62,2,177,3,276,4,409,32,643,1,758,25,966,1,1168,0],[178,-2,0],[601,0,0]);
take(19,[0,86,2,165,3,275,27,428,28,550,13,627,31,790,30,908,2,1097,32,1364,33,1966,25,2144,32,2448,1,2614,0],
 [213,0,0],[301,-3,15],[445,-6,32],[518,-6,36],[582,-6,34],[742,-5,16],[814,-4,0],[1000,-2,0],[1201,0,0]);
take(20,[8,105,7,246,31,346,8,494,3,593,34,1186,35],
 [102,11,4],[133,14,6],[244,9,0],[380,4,0],[571,1,0],[796,-2,0],[996,0,0],[1148,-2,0],[1198,-6,0],[1586,-6,0]);
take(21,[0,50,2,113,22,186,18,291,24,497,26,630,21,797,2,1028,0],
 [141,0,0],[247,-3,0],[341,-7,0],[408,1,0],[624,-2,0],[787,0,0]);
take(22,[6,261,5,473,4,568,3,691,2,843,0],[57,8,0],[139,7,0],[277,3,0],[594,0,0]);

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
 let k=0,dx=0,lift=0,f=0;
 if(!i)k=poseAt([0,510,2,644,0,1240,1,1618,0,2371,2,2618,0,3350,1,3700,0,3960,2,4096,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:84,3:99,4:98,5:87,6:95,8:82,9:96,10:89,14:87}[i]||100);
 const x=mix(X+dx,p.width/2+edge,f),y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,lift,f}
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
  ct.fillStyle=q.rad?'#ff2a9dbc':'#b5ff24bc';ct.fillRect(0,0,w,h);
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
  if(i===9&&t>185&&t<596){
   speedEcho(g,s,109,.16);speedEcho(g,s,65,.27);speedEcho(g,s,31,.39)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}
const palettes=[['#ffffff','#f4ffc3','#d2ff47','#82db21','#8943b6','#311654'],['#ffffff','#ffeaf8','#ff90de','#ff239b','#ab2fa6','#321842']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#89ffff':'#e09cff',alloy=rad?'#f2d9f8':'#e5d3ff',mist=rad?'#d1f5ff':'#efadff';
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
 function bead(X,Y,r,a,clr=fire){
   if(r<.1)return;
   local(X,Y,a,()=>{
    ball(0,0,1,dark); ball(0,-.04,.92,clr);
    ball(0,-.14,.76,light);ball(-.14,-.23,.53,hot);
    ball(-.3,-.38,.28,white);
   },r)
 }
 function drip(X,Y,r,a,rot=0,c=fire){
  local(X,Y,a,()=>{
   path('M0 -2.55C-.11 -1.27 -1.1 -.66 -1 0A1.04 1.04 0 0 0 1 0C1 -1 .24 -1.28 0 -2.55Z',c,dark,.105);
   path('M0 -2Q0 -1.4 -.63 -.34C-1.15 .78 .77 1.3 .65 -.1Q.1 -.89 0 -2Z',light);
   ellipse(-.37,-.09,.21,.38,white)
  },r,rot)
 }
 function splash(X,Y,at,size=1,n=15,colr=fire){
   const u=(t-at)/550;if(u<0||u>=1)return;
   if(under){
     glow(X,Y,43*size,colr,.85*(1-u)**1.75);return
   }
   for(let j=0;j<n;j++){
    const l=prng(303+j),d=prng(502+j),theta=j*2.399963+.65,q=C((u-.05*d)/(.65+.34*l));
    const len=(1-(1-q)**2)*(18+34*l)*size,fx=cos(theta)*len,fy=sin(theta)*len*.67+(q*q*44-q*14)*size;
    const rot=Math.atan2(fy,fx)-PI/2;
    if(j%4===0)bead(X+fx,Y+fy,(1.9+2.75*d)*size*(1-.55*q),1-q**1.5,colr);
    else drip(X+fx,Y+fy,(1.14+2.05*d)*size*(1-q*.58),1-q*q,rot,j%5===0?trim:colr);
   }
 }
 function venomPool(X,Y,at,r,hold){
   const u=R(t,at,at+267),a=pulse(t,at,at+78,at+hold,at+hold+273);
   if(a<=0)return;
   if(under){
     local(X,Y,a,()=>{
      g.scale(1,.209);
      path('M-42 0C-41 -9 -22 -13 -27 -24Q-31 -37 -9 -32Q8 -29 24 -40Q42 -41 37 -22Q36 -14 47 -9C60 7 40 9 41 19Q42 30 17 28Q-3 42 -25 29C-48 31 -51 19 -40 15Q-51 9 -42 0Z',col(edge,.72),light,1.77);
      ellipse(0,0,40,27,col(fire,.69));ring(0,0,35,22,hot,1.9,.43,2.9);
      ring(0,0,46,36,col(fire,.93),1.9,.12,2.45)
     },r*(.23+.77*u))
   }else for(let j=0;j<16;j++){
    const l=prng(131+j),q=mod((t-at)/507+l,1);
    bead(X+cos(j*2.4)*(30+prng(j+5)*14)*r*u,Y-22*q+sin(j*2.4)*5,1.33+2.28*prng(j+31),sin(q*PI)*a)
   }
 }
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
 function quill(X,Y,turn,amount,r,tone=light){
   local(X,Y,amount,()=>{
    glow(0,0,17,fire,.72);
    path('M17 0L5 -4L-10 -4L-19 -9L-16 -1L-22 0L-16 1L-19 9L-10 4L5 4Z',edge,dark,1.18);
    path('M17 0L0 -5L-10 -3L-3 0L-10 3L0 5Z',tone,hot,.92);
    path('M17 0L-4 0L-9 -2L1 -3Z',white);
    path('M-5 1L14 0L1 5Z',fire);
    path('M-12 -4L-18 -8L-14 -2L-8 0L-14 2L-18 8L-12 4L-3 0Z',trim);
    path('M-3 -2L1 0L-3 2L-6 0Z',hot);star(14,0,4.33,.9,white,.15)
   },r,turn)
 }
 function launch(at,land,tx,ty,h,r,twist=0){
   const u=C((t-at)/(land-at)),on=pulse(t,at-10,at+30,land-26,land+61);
   if(on<=0)return;
   const src=poseAtTime(i,at,rad),X=src.fx-2,Y=src.fy-4,mid=(X+tx)*.5;
   const trail=q=>[curve(X,mid,tx,q),curve(Y,(Y+ty)*.5-h,ty,q)];
   let [a,b]=trail(u),[a0,b0]=trail(u-.025);
   if(under){glow(a,b,21*r,fire,.7*on);return}
   ribbon(trail,u,.715,5*r,fire,on,twist);
   ribbon(trail,u,.88,1.72*r,trim,on,twist+PI);
   for(let j=0;j<6;j++){
    let q=u-.075*j-.071;if(q<0)break;
    let [xx,yy]=trail(q);
    bead(xx,yy+sin(7*j+twist)*6*r,1.3*r,on*(1-j/6))
   }
   quill(a,b,Math.atan2(b-b0,a-a0),on,r)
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

 if(i===15){
   if(t<0||t>3675)return;
   const pre=pulse(t,84,470,830,1085),ramp=R(t,100,955),cast=pulse(t,962,1344,1740,2060),
     land=pulse(t,2030,2112,2281,2683),slow=pulse(t,2167,2431,2882,3332),u=R(t,2030,2572),
     mistOn=pulse(t,216,759,2890,3486);
   if(under){
    // The vapour and spores stay low on the field so the posture remains visible.
    for(let n=0;n<41;n++){
     const ph=mod(prng(n+125)+t*.00036,1),X=5+350*prng(n+51)+sin(t*.002+n)*9,Y=165-ph*126;
     const a=sin(PI*ph)*mistOn,r=prng(n+4);
     if(n<18)star(X,Y,1.24+1.2*r,.69*a,n%2?light:trim,n*.07+t*.002);
     else{ball(X,Y,.61+r*.65,col(n%2?white:trim,a*.61));glow(X,Y,4,fire,a*.42)}
    }
    for(let n=0;n<7;n++){
      const h=mod(n*.16+t*.00047,1);
      glow(17+n*54+18*sin(h*6+n),151-19*h,47+4*n,n%2?edge:fire,.27*sin(h*PI)*mistOn)
    }
    glow(251,103,83,fire,pre*.47);
    local(254,149,pre,()=>{
     for(let q=0;q<3;q++)ring(0,0,60-12*q,11-q*2,q===1?trim:light,.81);
     for(let n=0;n<10;n++){
      let a=n*.2*PI+t*.0024;
      star(60*cos(a),11*sin(a),3.4,1,hot,a)
     }
    },.61+.5*ramp);
    // The three fangs wind together above the target before the cast.
    local(95,98,cast*.72,()=>{
     ring(0,0,53,53,col(fire,.76),1.8);
     ring(0,0,56,56,col(hot,.63),.61);
     for(let j=0;j<3;j++){
      const phase=TAU*j/3+t*.0028;
      ring(0,0,60,60,j===1?trim:light,2.3,phase,phase+.95);
      star(60*cos(phase),60*sin(phase),5,.98,hot,phase)
     }
    },1.29-.34*R(t,1020,1780));
    blastRing(253,149,1022,1.04);
    blastRing(202,149,2090,.89);blastRing(249,149,2770,.68);
    wind(996,1292,.71,122);
    glow(x,cy,78,fire,.35*cast);
    if(land>0){
     glow(96,103,96,fire,.89*land);
     for(let j=0;j<19;j++){
      const a=TAU*j/19+.135,h=prng(j);
      spark(96+cos(a)*44,107+sin(a)*39,a,44+49*h,(1.3+4*h)*(1-u),j%2?light:trim,land*.72)
     }
     ring(96,107,15+76*u,12+61*u,col(hot,land),1.9*(1-u));
    }
    blastRing(94,150,2054,1.22);blastRing(94,150,2158,1.14)
   }
   charge(fx-3,fy-4,pre,.75+ramp*.3);
   if(!under){
    for(let n=0;n<3;n++){
     const q=R(t,247+n*140,1131+n*70),a=TAU*n/3+q*5.1;
     local(fx-8+27*(1-q)*cos(a),fy-4+26*(1-q)*sin(a),pre*R(t,152,663),()=>{
      drip(0,0,3.3,1,a+1.57,n===2?trim:fire)
     })
    }
    for(let a of [1480,1630,1780]){
     const q=pulse(t,a-44,a+8,a+45,a+119),orb=poseAtTime(15,a,rad);
     glow(orb.fx-1,orb.fy-5,18,fire,q*.96);star(orb.fx,orb.fy-5,11,q,hot,-.27)
    }
   }
   launch(1480,2050,89,93,78,1.05,.25);
   launch(1630,2050,84,111,-57,1.07,2.3);
   launch(1780,2050,95,102,9,1.36,1.2);
   hit(95,100,2050,1.4);
   splash(97,106,2051,1.42,24);
   splash(98,103,2120,1.07,14,trim);
   venomPool(94,150,2070,1.31,933);
   if(!under&&land>.01){
    for(let j=0;j<9;j++){
      let h=prng(j+44),a=TAU*j/9+t*.00082;
      drip(95+cos(a)*(9+u*75),104+sin(a)*(6+u*59)+u*u*16,(1-u)*(4.1+2*h),land,a-PI/2,j%3?trim:light)
    }
   }
   // Slowing status. Descending bands close around the opponent's paws.
   if(slow>.01){
    for(let j=0;j<3;j++){
     const f=R(t,2122+j*130,2783+j*130),offset=(1-f)*26;
     local(94,73+f*72-j*6,slow*(.91-.11*j),()=>{
      const w=48+offset-j*1.6,b=under?PI:0;
      ring(0,0,w,8,edge,3.42,b,b+PI);
      ring(0,0,w,8,j===1?trim:light,1.41,b,b+PI);
      ring(0,-1,w,8,hot,.51,b,b+PI);
      if(!under){
       for(let d of [-1,1]){
        let a=.5*PI+d*(.68+.42*f);
        star(w*cos(a),8*sin(a),4,1,white,.08)
       }
      }
     })
    }
    if(!under)for(let n=0;n<2;n++){
     const q=R(t,2220+130*n,2710+169*n);
     local(93,21+q*13+9*n,slow,()=>{
      path('M-11 -6L0 -1L11 -6L11 -1L0 6L-11 -1Z',n?trim:light,dark,1.6);path('M-10 -5L0 0L10 -5',null,white,.9)
     })
    }
   }
   if(!under)gleam(hx,hy,pulse(t,2895,3054,3100,3259),.63);
   return
 }

 function trail(X,Y,start,end,amplitude=1){
  const u=C((t-start)/(end-start));
  if(!under||t<start||t>end+254)return;
  const a=pulse(t,start,start+65,end,end+254);
  for(let j=0;j<19;j++){
   const q=mod(prng(j+109)+t*.001,1),b=poseAtTime(i,mix(start,Math.min(end,t),q),rad);
   const xx=b.x+(j%2===0?-15:19)+prng(j+98)*19,yy=b.y-9-43*prng(j+52);
   bead(xx,yy+12*prng(j)*u,amplitude*(1.37+2.47*q),a*(.24+.57*prng(j+10)))
  }
 }
 function fangBite(X,Y,at,size=1){
  const u=R(t,at-102,at+18),a=pulse(t,at-103,at-39,at+58,at+225);
  if(under||a<=0)return;
  local(X,Y,a,()=>{
   for(let d of [-1,1]){
    g.save();g.scale(d,1);
    local(11,-26+15*u,1,()=>{
     path('M-7 -7L6 -7Q8 5 -2 19Q.5 7 -7 -7Z',light,dark,1.43);
     path('M-5 -6L3 -6Q5 6 -2 16Q1 5 -5 -6Z',white);
     path('M-4 -6H4L5 -1L-2 -3Z',hot)
    },1,-.18+.3*u);
    local(10,24-12*u,1,()=>path('M-6 6L5 6L-2 -11Z',hot,edge,.94),.94,.15);
    g.restore()
   }
  },size,.12)
 }
 function recoilSmoke(X,Y,at,r=1){
   if(!under)return;
   const u=(t-at)/320;
   if(u<0||u>1)return;
   for(let j=0;j<12;j++){
    const q=prng(j+201),d=j%2?-1:1;
    const xx=X+d*(12+q*23)*(1-(1-u)**2)*r,yy=Y-2-15*q*sin(u*PI*.6);
    ellipse(xx,yy,(3+q*5)*r*u,(1.5+q*4)*r*u,col(mist,sin(PI*u)*.39))
   }
 }
 if(i===0){
  if(under)return;
  for(const [start,span] of [[675,528],[1678,588],[2742,538]]){
   const u=(t-start)/span;if(u<0||u>1.34)continue;
   const at=poseAtTime(0,start,rad),X=at.fx,Y=at.fy,F=ground-2;
   const drop=R(u,.35,.68),a=pulse(u,0,.27,.635,.692);
   const py=Y+z*mix(1,5,C(u*3));
   const y1=mix(py,F,drop**1.62);
   if(a>0){
    glow(X,y1,6*z,fire,.5*a);
    if(u<.35)ray(X,Y-2,X,py,.94*z,light,.85*a);
    drip(X,y1,z*(1.05+1.14*a),a)
   }
   const v=R(u,.67,1.18);
   if(v>0&&v<1){
     ring(X,F,9*z*v,2.1*z*v,col(light,1-v),.77);
     for(const d of [-1,1])ball(X+d*6*v,F-sin(PI*v)*5,1.1*(1-v),hot)
   }
  }
  gleam(fx+5.5*z,fy-15*z,.64*pulse(t,59,285,307,451),.52*z);
  return
 }
 if(t<0&&i!==22)return;
 if(i>0&&i<15){
  const [X,Y]=({1:[99,108],2:[92,101],3:[103,98],4:[102,108],5:[98,91],6:[106,114],7:[98,104],8:[94,98],9:[99,84],10:[101,99],11:[93,93],12:[95,103],13:[96,97],14:[92,134]})[i];
  if([1,3,4,5,6,8,9,10,14].includes(i)){
   wind(i===9?140:130,337,i===9?1.05:i===3?.46:.72,117);
   recoilSmoke(250,150,139,.85);
  }
  hit(X,Y,340,i===3?.6:i===6||i===11?.73:i===14||i===4?1.16:.87);
  if(i===1){
   fangBite(X,Y,340,.95);
   splash(102,107,347,.72,9);recoilSmoke(x,149,369,.93)
  }
  if(i===2){
   const a=poseAtTime(2,188,rad),u=R(t,176,345),amount=pulse(t,103,177,338,381);
   const trace=q=>[mix(a.fx,X,q),mix(a.fy,Y,q)-sin(q*PI)*30];
   if(!under){
    const [xx,yy]=trace(u);
    if(t>=176&&t<365)ribbon(trace,u,.85,4,fire,amount);
    glow(xx,yy,19,fire,.67*amount);drip(xx,yy,7.5,amount,1.05+1.06*u);
   }
   splash(X,Y,344,1.08,19);venomPool(X,151,419,.87,341)
  }
  if(i===3){
   if(!under){
    const q=pulse(t,251,300,331,410);
    spark(X+13,Y-6,PI,39,1,hot,q);spark(X+7,Y+3,PI,29,1.08,light,q)
   }
  }
  if(i===4){
   trail(x,y,193,337,.95);scour(115,151,334,1.12);splash(109,139,345,.81,11);
   if(under)ripple(107,122,335,.96,.88,light)
  }
  if(i===5){
   splitGuard(X,97,340,.96);
   claw(X,96,345,-1.12,1.13)
  }
  if(i===6){
   fangBite(X,Y,340,.69);signalDrain(368,683,3);
   if(under)ripple(X,Y,340,.75,.79,trim)
  }
  if(i===7){
   charge(cx,cy,pulse(t,48,151,197,247),.61);
   for(let j=0;j<3;j++){
    const u=(t-175-j*62)/330;if(u<0||u>1||under)continue;
    const a=pulse(u,0,.12,.55,1),r=12+30*step(u*1.72),XX=mix(211,88,step(u*1.85));
    local(XX,102,a,()=>{
     ring(0,0,r*.43,r,fire,2.91);ring(-.9,0,r*.43,r,hot,.99);
     for(let m=0;m<4;m++){
      const th=m*PI*.5+t*.007;
      star(.43*r*cos(th),r*sin(th),4,.81,m===1?trim:hot,th)
     }
    })
   }
  }
  if(i===8){
   if(!under){slash(X+8,Y+2,329,-.36,1.21);slash(X-2,Y,392,-.31,.76,true)}
   splash(97,97,346,.65,8)
  }
  if(i===9){
    trail(x,y,142,308,1.02);
    claw(103,86,331,.72,1.07);
    claw(102,107,487,-1.04,1.06);
    hit(98,108,498,.9);splash(100,109,509,.8,9);
    if(!under&&t>=242&&t<=440){
     let a=pulse(t,242,301,366,440);
     for(let q=0;q<4;q++){
      let f=prng(q+11);
      spark(105+q*32,74+36*f,PI-.11,30+44*f,.57+f,light,a*(.84-f*.42))
     }
    }
  }
  if(i===10){
   splitGuard(101,101,340,1.07);claw(103,103,331,.97,.89);claw(89,103,369,-.83,.84)
  }
  if(i===11){
   launch(213,340,93,93,13,.66);
   launch(434,533,99,109,-12,.61,.91);
   launch(645,735,84,98,17,.72,1.86);
   hit(99,109,533,.72);hit(84,98,735,.81);
   for(let n=0;n<3;n++)splash(96,101,[341,534,736][n],.67,6);
   for(let a of [317,527,728])recoilSmoke(x,149,a,.74);
   if(under)wind(128,741,.42,121)
  }
  if(i===12){
   charge(fx+2,fy-3,pulse(t,70,169,183,244),.69);
   launch(226,340,95,104,0,.98);
   if(under)ripple(95,103,339,.93,.92,trim);
   splash(94,104,352,.65,10);signalDrain(374,874,6);
   if(!under)gleam(cx,cy,pulse(t,671,770,805,898),.74)
  }
  if(i===13){
   const v=R(t,240,346),a=pulse(t,154,241,336,502);
   const source=poseAtTime(i,307,rad),X0=source.fx,Y0=source.fy-6;
   if(under){
    hold(X0,Y0,a,.88);
    ripple(X,Y,334,1.22,1,light,391);
    ripple(X,Y,466,.9,1,trim,400)
   }else{
    for(let j=0;j<3;j++){
     const trace=q=>[mix(X0,X,q),mix(Y0,Y,q)+sin(q*9+t*.026+j*TAU/3)*9*sin(q*PI)];
     if(a>.002)ribbon(trace,v,1.1,3.32,j===1?trim:fire,a,j)
    }
    splash(97,98,348,.91,10)
   }
  }
  if(i===14){
   if(under){scour(104,151,320,1.39);splitFloor(107,150,338,1.44);blastRing(98,151,435,1.27)}
   else{splash(104,116,343,1.32,16);fragments(101,137,340,.96,13)}
   venomPool(98,150,413,.98,254)
  }
  return
 }
 if(i===16||i===22){
  const hitNow=i===22,on=hitNow?1-R(t,309,587):pulse(t,127,330,853,1114),q=hitNow?pulse(t,-38,35,104,317):0;
  if(under){
    glow(x,cy,68*z,edge,.58*on);
    if(hitNow)scour(x,151,9,.68);
    else blastRing(x,151,289,.67*z)
  }
  const X=x-p.width*.42,Y=y-p.height*.384;
  if(!under){
    local(X,Y,on,()=>{
     const r=g.createLinearGradient(-26,0,20,0);
     r.addColorStop(0,col(fire,.51));r.addColorStop(1,col(light,.02));
     path('M20 -44 Q-46 -20 -6 28 L14 35 Q-12 7 2 -19Z',r);
     path('M17 -43Q-38 -22 -6 26L11 34Q-21 3 -5 -19Q-1 -27 17 -43Z',col(light,.56),hot,1.12);
     path('M8 -42Q-26 -24 -21 8',null,trim,1.43);
     for(let d=0;d<5;d++){
      const a=d*1.18+.28;
      star(-14+18*cos(a),-7+29*sin(a),2+q*3,.76,white,d*.57+t*.001)
     }
    },z*(.84+q*.066));
    if(hitNow){hit(X-8,Y,0,.92);ripple(X-10,Y,0,.78,.51,trim,265)}
   }
 }
 if(i===17){
   hit(cx-14,cy+3,12,1.04);
   if(under)scour(x,150,240,.73);
   else{claw(cx-10,cy,31,-.81,.69);fragments(cx,cy,13,.6,7)}
 }
 if(i===18){
   const a=pulse(t,78,401,880,1306);
   if(under){
    glow(x,cy,78,aqua,a*.39);blastRing(x,150,457,.73);
    for(let j=0;j<3;j++){
      const u=(t-j*174-181)/732;
      if(u>0&&u<1)ring(x,149-u*77*z,54*z,8*z,col(aqua,sin(u*PI)*.67),1.44)
    }
   }else{
    for(let j=0;j<13;j++){
      let h=mod((t-159)*.001+prng(j),1),xx=x+cos(j*2.4)*(.41+prng(j+83)*.21)*p.width,yy=149-h*104*z;
      local(xx,yy,a*sin(h*PI),()=>{
       path('M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z',j%2?aqua:white);glow(0,0,7,aqua,.5)
      },.69+prng(j+94)*.4)
    }
    glow(cx,cy,24,aqua,.62*a);star(cx,cy,9,a,white,.21)
   }
 }
 if(i===19){
  const a=pulse(t,1128,1447,1870,2272);
  if(under){
   recoilSmoke(x,149,241,1.05);scour(x,151,814,.71);
   glow(x,cy,83,fire,.38*a);
   for(let j=0;j<3;j++){
    const q=(t-1320-j*122)/570;if(q<0||q>1)continue;
    ring(x,149,(31+53*q)*z,8+7*q,col(j===1?trim:light,1-q),1.65)
   }
   for(let n=0;n<9;n++){
    const tilt=(n-4)*.31;
    spark(x+sin(tilt)*73,114-cos(tilt)*59,tilt-PI*.5,29+12*prng(n),1.4,n%2?trim:light,a*.78)
   }
  }else{
   for(let j=0;j<22;j++){
    const q=mod((t-995)*.00097+prng(j+135),1),xx=x+cos(j*2.4)*(.4+prng(j+19)*.33)*p.width;
    if(j%4===0)bead(xx,149-q*108,2.4,a*sin(q*PI));
    else star(xx,148-q*112,2+2.69*prng(j+17),sin(q*PI)*a,j%2?hot:trim,t*.001+j)
   }
   if(t>1370&&t<2070){
    const b=poseAtTime(19,1460,rad);
    for(let j=0;j<3;j++){
     let h=(t-1400-j*128)/436;
     if(h>0&&h<1)local(b.fx,b.fy-7,1-h,()=>{
      const d=(8+35*h)*z;
      ring(0,0,d,d,light,2.61-1.4*h,3.17,4.72);
      ring(0,0,d+2,d+2,hot,.82,3.17,4.72)
     })
    }
   }
  }
 }
 if(i===20){
  if(under){
   recoilSmoke(x,151,132,.67);
   recoilSmoke(x-29*z,151,593,.83);
   recoilSmoke(x,151,1184,.96);
   pool(g,x,150,p.width*.63,z*9,.76*R(t,480,1213))
  }else{
   splash(cx,cy+7,66,.56,6);
   let b=pulse(t,1143,1204,1292,1677);
   if(b>0){
    const u=R(t,1152,1654);
    for(let j=0;j<5;j++){
     const X=x+z*(11+37*prng(j)+u*12);
     ellipse(X,146-18*sin(PI*u)*prng(j),3.42*b,1.04*b,col(mist,b*.39))
    }
   }
  }
 }
 if(i===21){
  const a=pulse(t,138,275,365,537),jam=pulse(t,287,352,561,814),u=R(t,204,344),crack=R(t,319,570),freq=rad?'#7dfcff':'#f7a4ff';
  if(under){
   glow(95,103,55,fire,.61*jam);glow(cx,cy,48,edge,.52*a);
   ripple(98,97,330,.97,.92,freq,350);
   for(const d of [-1,1])for(let n=0;n<3;n++){
    let k=32+10*n;
    ring(98,100,k,k,col(n%2?light:freq,jam*.83),1.04,d>0?-.86:PI-.86,d>0?.86:PI+.86)
   }
  }else{
   const b=poseAtTime(i,309,rad),xx=b.fx,yy=b.fy-4;
   if(a>0){
    const trace=q=>[mix(xx,91,q),mix(yy,104,q)+sin(q*23+t*.024)*8*q];
    ribbon(trace,u,1,2.4,trim,a,0);
    const [ex,ey]=trace(u);star(ex,ey,7,a,hot,t*.003)
   }
   if(jam>0){
    for(let d of [-1,1]){
     local(94+11*d*crack,102+7*d*crack,jam,()=>{
      g.scale(d,1);g.lineJoin='round';
      const waveform='M1 6L6 -12L11 8L17 -4L20 0L34 0';
      path(waveform,null,dark,5);path(waveform,null,d<0?freq:light,2.42);path(waveform,null,white,.68);
      for(let j=0;j<4;j++)spark(8+j*8,8+prng(j+2)*19,0,6+prng(j)*5,.82,light,jam)
     },1,d*crack*.19)
    }
    path('M97 79 L85 103 L96 100 L88 124 L108 94 L98 96 L105 79Z',col(white,jam),col(edge,jam),1.23);
    gust(97,101,(t-340)/371,.73,11)
   }
   signalDrain(461,947,5)
  }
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
  g.fillStyle=rad?'#1905204a':'#04102345';g.fillRect(0,0,360,200);
  const shade=g.createLinearGradient(0,165,0,200);shade.addColorStop(0,'#120f3200');shade.addColorStop(1,'#0c1128bb');g.fillStyle=shade;g.fillRect(0,165,360,35);g.restore()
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
