// Psionyx • Standard and Radiant battle animation
window.ScanbornRemakes.register('Psionyx', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Ready","rect":[0,0,315,380],"pad":5,"width":105,"height":109,"hand":[-45.1185,-4.676100000000005],"tip":[-35.6475,-49.4424],"core":[-6.3,-46.87],"crest":[-42.231,-76.6924]},
  {"src":"std1","name":"Inhale","rect":[315,0,308,388],"pad":5,"width":104,"height":111,"hand":[-46.072,-4.817399999999999],"tip":[-38.2096,-50.4828],"core":[-6.24,-47.73],"crest":[-42.3488,-80.5305]},
  {"src":"std1","name":"Blink","rect":[623,0,352,365],"pad":5,"width":107,"height":106,"hand":[-43.763000000000005,-4.9289999999999985],"tip":[-33.7906,-44.424600000000005],"core":[-6.42,-45.58],"crest":[-47.9146,-66.8224]},
  {"src":"std1","name":"Set","rect":[0,388,338,322],"pad":5,"width":110,"height":95,"hand":[-47.74,-6.764000000000004],"tip":[-25.432000000000002,-22.657500000000006],"core":[-6.6,-40.85],"crest":[-46.86,-44.30800000000001]},
  {"src":"std1","name":"Brace","rect":[338,388,368,330],"pad":5,"width":111,"height":94,"hand":[-49.250699999999995,-6.749199999999997],"tip":[-24.752999999999997,-28.717],"core":[-6.66,-40.42],"crest":[-43.4343,-48.9834]},
  {"src":"std1","name":"Crouch","rect":[706,388,365,314],"pad":5,"width":112,"height":85,"hand":[-48.775999999999996,-5.805500000000002],"tip":[-17.180799999999998,-10.998999999999997],"core":[-6.72,-36.55],"crest":[-42.537600000000005,-25.057999999999996]},
  {"src":"std1","name":"Deflect","rect":[0,718,395,340],"pad":5,"width":113,"height":91,"hand":[-50.1607,-7.5166],"tip":[-28.0353,-40.5496],"core":[-6.779999999999999,-39.13],"crest":[-31.2558,-67.02149999999999]},
  {"src":"std1","name":"Recoil","rect":[395,718,378,373],"pad":5,"width":109,"height":111,"hand":[-48.5704,-50.260799999999996],"tip":[-26.7704,-69.4638],"core":[-6.54,-47.73],"crest":[-17.4182,-97.4358]},
  {"src":"std1","name":"Stagger","rect":[773,718,424,257],"pad":5,"width":120,"height":73,"hand":[-47.087999999999994,-7.6212000000000035],"tip":[-20.808,-29.7037],"core":[-7.199999999999999,-31.39],"crest":[-40.620000000000005,-45.4717]},
  {"src":"std2","name":"Draw back","rect":[0,0,352,367],"pad":5,"width":108,"height":106,"hand":[-47.5308,-47.3502],"tip":[-19.839599999999997,-40.576800000000006],"core":[-6.4799999999999995,-45.58],"crest":[-32.907599999999995,-66.9284]},
  {"src":"std2","name":"Swipe","rect":[352,0,447,338],"pad":5,"width":136,"height":94,"hand":[-60.2208,-41.078],"tip":[-11.532799999999998,-31.311399999999995],"core":[-8.16,-40.42],"crest":[-30.0288,-55.225]},
  {"src":"std2","name":"Follow","rect":[799,0,395,313],"pad":5,"width":125,"height":92,"hand":[-54.4375,-6.568800000000001],"tip":[-15.05,-25.953200000000002],"core":[-7.5,-39.56],"crest":[-41.9125,-49.946799999999996]},
  {"src":"std2","name":"Jab","rect":[0,367,370,363],"pad":5,"width":119,"height":108,"hand":[-51.729299999999995,-49.1292],"tip":[-11.673900000000003,-49.1292],"core":[-7.14,-46.44],"crest":[-28.286300000000004,-72.71640000000001]},
  {"src":"std2","name":"Sprint","rect":[370,367,465,265],"pad":5,"width":153,"height":77,"hand":[-68.85000000000001,-11.827199999999998],"tip":[-33.874199999999995,-22.8228],"core":[-9.18,-33.11],"crest":[-56.2887,-40.1478]},
  {"src":"std2","name":"Raise","rect":[835,367,339,382],"pad":5,"width":108,"height":115,"hand":[-45.1872,-98.01450000000001],"tip":[-22.0428,-66.723],"core":[-6.4799999999999995,-49.449999999999996],"crest":[-18.575999999999997,-93.0695]},
  {"src":"std2","name":"Slash","rect":[0,749,417,351],"pad":5,"width":124,"height":98,"hand":[-54.9196,-6.301400000000003],"tip":[-7.973200000000003,-19.9528],"core":[-7.4399999999999995,-42.14],"crest":[-30.119600000000002,-33.9472]},
  {"src":"std2","name":"Uppercut","rect":[417,749,418,410],"pad":5,"width":119,"height":113,"hand":[-53.9665,-82.7273],"tip":[-20.301399999999997,-66.9977],"core":[-7.14,-48.589999999999996],"crest":[-16.898000000000003,-97.2591]},
  {"src":"std2","name":"Smash","rect":[835,749,389,414],"pad":5,"width":109,"height":112,"hand":[-47.491299999999995,-11.603200000000003],"tip":[-10.126099999999997,-20.395200000000003],"core":[-6.54,-48.16],"crest":[-27.25,-31.595200000000002]},
  {"src":"std3","name":"Focus","rect":[0,0,339,345],"pad":5,"width":107,"height":104,"hand":[-37.064800000000005,-5.200000000000005],"tip":[-17.9653,-30.8256],"core":[-6.42,-44.72],"crest":[-38.5949,-35.6616]},
  {"src":"std3","name":"Aim","rect":[339,0,369,360],"pad":5,"width":110,"height":102,"hand":[-48.719,-5.100000000000005],"tip":[-29.853999999999996,-42.2586],"core":[-6.6,-43.86],"crest":[-40.469,-69.21719999999999]},
  {"src":"std3","name":"Cast","rect":[708,0,396,348],"pad":5,"width":119,"height":98,"hand":[-51.9911,-6.732599999999998],"tip":[-18.920999999999996,-28.498399999999997],"core":[-7.14,-42.14],"crest":[-40.5433,-54.46840000000001]},
  {"src":"std3","name":"Gather","rect":[0,360,387,251],"pad":5,"width":125,"height":78,"hand":[-54.9125,-5.319600000000003],"tip":[-17.412499999999998,-12.870000000000003],"core":[-7.5,-33.54],"crest":[-42.8625,-27.697799999999997]},
  {"src":"std3","name":"Absorb","rect":[387,360,273,363],"pad":5,"width":91,"height":110,"hand":[-28.4921,-5.401000000000003],"tip":[-22.267699999999998,-59.862],"core":[-5.46,-47.3],"crest":[-21.940099999999997,-92.76299999999999]},
  {"src":"std3","name":"Restore","rect":[660,360,395,387],"pad":5,"width":112,"height":116,"hand":[-48.5296,-71.98960000000001],"tip":[-21.7952,-69.9132],"core":[-6.72,-49.88],"crest":[-24.192000000000004,-98.9132]},
  {"src":"std3","name":"Channel","rect":[0,747,344,438],"pad":5,"width":98,"height":113,"hand":[-42.777,-58.115899999999996],"tip":[-25.323199999999996,-52.872699999999995],"core":[-5.88,-48.589999999999996],"crest":[-30.2134,-81.51820000000001]},
  {"src":"std3","name":"Levitate","rect":[344,747,289,450],"pad":5,"width":83,"height":118,"hand":[-36.7607,-40.2144],"tip":[-28.751200000000004,-81.84479999999999],"core":[-4.9799999999999995,-50.74],"crest":[-24.9,-108.3358]},
  {"src":"std3","name":"Release","rect":[633,747,411,428],"pad":5,"width":110,"height":110,"hand":[-46.354,-74.822],"tip":[-23.573,-59.862],"core":[-6.6,-47.3],"crest":[-21.604000000000003,-87.813]},
  {"src":"std4","name":"Spring","rect":[0,0,424,387],"pad":5,"width":117,"height":104,"hand":[-52.0884,-62.4],"tip":[-22.7682,-54.6],"core":[-7.02,-44.72],"crest":[-25.272000000000002,-79.4872]},
  {"src":"std4","name":"Tuck","rect":[424,0,364,296],"pad":5,"width":119,"height":92,"hand":[-26.941599999999998,-11.831200000000004],"tip":[-31.927699999999998,-28.253200000000003],"core":[-7.14,-39.56],"crest":[-54.5615,-43.36880000000001]},
  {"src":"std4","name":"Pounce","rect":[788,0,381,392],"pad":5,"width":111,"height":109,"hand":[-47.6856,-8.948899999999995],"tip":[-16.8498,-18.301100000000005],"core":[-6.66,-46.87],"crest":[-35.042699999999996,-33.47390000000001]},
  {"src":"std4","name":"Land","rect":[0,392,409,335],"pad":5,"width":121,"height":90,"hand":[-52.719699999999996,-6.795000000000001],"tip":[-14.689400000000001,-12.617999999999999],"core":[-7.26,-38.7],"crest":[-36.7356,-25.227]},
  {"src":"std4","name":"Rebound","rect":[409,392,365,344],"pad":5,"width":108,"height":101,"hand":[-44.0532,-20.917099999999994],"tip":[-35.7048,-44.732899999999994],"core":[-6.4799999999999995,-43.43],"crest":[-46.126799999999996,-74.6693]},
  {"src":"std4","name":"Proud","rect":[774,392,348,362],"pad":5,"width":105,"height":108,"hand":[-46.2525,-5.0112],"tip":[-39.133500000000005,-50.91120000000001],"core":[-6.3,-46.44],"crest":[-41.9055,-81.3888]},
  {"src":"std4","name":"Triumph","rect":[0,754,388,430],"pad":5,"width":108,"height":114,"hand":[-48.9888,-40.709399999999995],"tip":[-30.466800000000003,-68.8104],"core":[-6.4799999999999995,-49.019999999999996],"crest":[-30.088799999999996,-95.2698]},
  {"src":"std4","name":"Weaken","rect":[388,754,434,247],"pad":5,"width":124,"height":71,"hand":[-36.3444,-15.719400000000004],"tip":[-10.428400000000002,-30.9347],"core":[-7.4399999999999995,-30.53],"crest":[-32.760799999999996,-31.949999999999996]},
  {"src":"std4","name":"Rest","rect":[822,754,402,190],"pad":5,"width":129,"height":59,"hand":[-49.2393,-11.015299999999998],"tip":[-22.7685,-17.582],"core":[-7.739999999999999,-25.37],"crest":[-44.5953,-25.429000000000002]}
],rad:[
  {"src":"rad1","name":"Ready","rect":[0,0,379,353],"pad":5,"width":126,"height":130.79999999999998,"hand":[-54.684,-9.639959999999997],"tip":[-43.155,-56.897999999999996],"core":[-7.56,-56.24399999999999],"crest":[-55.60380000000001,-88.08071999999999]},
  {"src":"rad1","name":"Inhale","rect":[379,0,378,360],"pad":5,"width":124.8,"height":133.2,"hand":[-51.991679999999995,-9.723599999999992],"tip":[-43.91712,-70.83576000000001],"core":[-7.4879999999999995,-57.275999999999996],"crest":[-46.16352,-101.61828]},
  {"src":"rad1","name":"Blink","rect":[757,0,388,335],"pad":5,"width":128.4,"height":127.19999999999999,"hand":[-53.645520000000005,-9.272879999999995],"tip":[-42.410520000000005,-54.97584],"core":[-7.704,-54.69599999999999],"crest":[-58.79436,-82.40015999999999]},
  {"src":"rad1","name":"Set","rect":[0,360,374,337],"pad":5,"width":132,"height":114,"hand":[-57.5652,-10.271399999999995],"tip":[-26.188800000000004,-26.2998],"core":[-7.92,-49.019999999999996],"crest":[-55.175999999999995,-40.264799999999994]},
  {"src":"rad1","name":"Brace","rect":[374,360,382,337],"pad":5,"width":133.2,"height":112.8,"hand":[-58.63463999999999,-8.606640000000004],"tip":[-25.854119999999998,-31.764479999999995],"core":[-7.991999999999999,-48.504],"crest":[-51.40188,-53.32056]},
  {"src":"rad1","name":"Crouch","rect":[756,360,390,296],"pad":5,"width":134.4,"height":102,"hand":[-58.67904,-8.486400000000005],"tip":[-25.710720000000006,-8.119200000000001],"core":[-8.064,-43.86],"crest":[-46.08576,-25.428599999999996]},
  {"src":"rad1","name":"Deflect","rect":[0,697,406,316],"pad":5,"width":135.6,"height":109.2,"hand":[-59.89451999999999,-11.422320000000003],"tip":[-36.17808,-56.390879999999996],"core":[-8.136,-46.956],"crest":[-40.62575999999999,-88.5066]},
  {"src":"rad1","name":"Recoil","rect":[406,697,381,370],"pad":5,"width":130.79999999999998,"height":133.2,"hand":[-59.043119999999995,-66.48012],"tip":[-25.139759999999995,-94.54535999999999],"core":[-7.847999999999999,-57.275999999999996],"crest":[-16.66392,-120.17303999999999]},
  {"src":"rad1","name":"Stagger","rect":[787,697,426,254],"pad":5,"width":144,"height":87.6,"hand":[-55.512,-10.05648],"tip":[-34.704,-41.776439999999994],"core":[-8.64,-37.668],"crest":[-54.475199999999994,-54.97775999999999]},
  {"src":"rad2","name":"Draw back","rect":[0,0,364,337],"pad":5,"width":129.6,"height":127.19999999999999,"hand":[-58.203359999999996,-57.23999999999999],"tip":[-28.499039999999997,-54.06],"core":[-7.776,-54.69599999999999],"crest":[-45.67104,-83.58312]},
  {"src":"rad2","name":"Swipe","rect":[364,0,445,304],"pad":5,"width":163.2,"height":112.8,"hand":[-69.11519999999999,-53.17392],"tip":[-14.198400000000003,-47.940000000000005],"core":[-9.792,-48.504],"crest":[-44.58624,-69.69912]},
  {"src":"rad2","name":"Follow","rect":[809,0,398,307],"pad":5,"width":150,"height":110.39999999999999,"hand":[-66.435,-11.00688],"tip":[-21.435000000000002,-39.6888],"core":[-9,-47.471999999999994],"crest":[-51.434999999999995,-63.66768]},
  {"src":"rad2","name":"Jab","rect":[0,337,389,364],"pad":5,"width":142.79999999999998,"height":129.6,"hand":[-60.66143999999999,-67.57343999999999],"tip":[-15.66516,-67.11984],"core":[-8.567999999999998,-55.727999999999994],"crest":[-34.58616,-89.33328]},
  {"src":"rad2","name":"Sprint","rect":[389,337,482,240],"pad":5,"width":183.6,"height":92.39999999999999,"hand":[-79.33355999999999,-17.565240000000003],"tip":[-44.59644,-35.463119999999996],"core":[-11.016,-39.73199999999999],"crest":[-72.13644000000001,-54.691559999999996]},
  {"src":"rad2","name":"Raise","rect":[871,337,350,370],"pad":5,"width":129.6,"height":138,"hand":[-52.30656,-126.64259999999999],"tip":[-20.82672,-89.562],"core":[-7.776,-59.339999999999996],"crest":[-27.30672,-120.198]},
  {"src":"rad2","name":"Slash","rect":[0,707,429,360],"pad":5,"width":148.79999999999998,"height":117.6,"hand":[-64.29647999999999,-6.714960000000004],"tip":[-2.127839999999997,-28.56504],"core":[-8.927999999999999,-50.568],"crest":[-37.735679999999995,-38.21999999999999]},
  {"src":"rad2","name":"Uppercut","rect":[429,707,430,387],"pad":5,"width":142.79999999999998,"height":135.6,"hand":[-61.51823999999999,-103.15091999999999],"tip":[-30.330719999999992,-92.49275999999999],"core":[-8.567999999999998,-58.308],"crest":[-31.35888,-117.19908000000001]},
  {"src":"rad2","name":"Smash","rect":[859,707,396,433],"pad":5,"width":130.79999999999998,"height":134.4,"hand":[-53.87651999999999,-13.641600000000006],"tip":[-11.955119999999996,-31.43616],"core":[-7.847999999999999,-57.792],"crest":[-34.77972,-43.464960000000005]},
  {"src":"rad3","name":"Focus","rect":[0,0,362,355],"pad":5,"width":128.4,"height":124.8,"hand":[-24.075000000000003,-5.353920000000006],"tip":[-22.701120000000003,-30.750719999999994],"core":[-7.704,-53.664],"crest":[-45.748920000000005,-40.559999999999995]},
  {"src":"rad3","name":"Aim","rect":[362,0,406,350],"pad":5,"width":132,"height":122.39999999999999,"hand":[-57.6708,-6.5851199999999945],"tip":[-38.3988,-55.23912],"core":[-7.92,-52.632],"crest":[-47.322,-87.68735999999998]},
  {"src":"rad3","name":"Cast","rect":[768,0,418,326],"pad":5,"width":142.79999999999998,"height":117.6,"hand":[-62.73204,-8.819999999999995],"tip":[-32.129999999999995,-39.901680000000006],"core":[-8.567999999999998,-50.568],"crest":[-50.99387999999999,-76.44]},
  {"src":"rad3","name":"Gather","rect":[0,355,412,271],"pad":5,"width":150,"height":93.6,"hand":[-65.01,-9.322560000000001],"tip":[-32.940000000000005,-10.988639999999995],"core":[-9,-40.248],"crest":[-52.184999999999995,-40.6224]},
  {"src":"rad3","name":"Absorb","rect":[412,355,278,377],"pad":5,"width":109.2,"height":132,"hand":[-25.25796,-19.918800000000005],"tip":[-27.212639999999997,-76.4808],"core":[-6.552,-56.76],"crest":[-26.43732,-115.61880000000001]},
  {"src":"rad3","name":"Restore","rect":[690,355,407,384],"pad":5,"width":134.4,"height":139.2,"hand":[-55.198080000000004,-97.82976],"tip":[-15.361920000000003,-94.33583999999999],"core":[-8.064,-59.855999999999995],"crest":[-13.439999999999998,-127.24271999999999]},
  {"src":"rad3","name":"Channel","rect":[0,739,346,389],"pad":5,"width":117.6,"height":135.6,"hand":[-51.63816,-74.09183999999999],"tip":[-31.422719999999998,-71.19],"core":[-7.055999999999999,-58.308],"crest":[-40.677839999999996,-101.21184]},
  {"src":"rad3","name":"Levitate","rect":[346,739,340,441],"pad":5,"width":99.6,"height":141.6,"hand":[-34.20264,-50.06976],"tip":[-33.48552,-100.12536],"core":[-5.975999999999999,-60.888],"crest":[-32.06124,-128.95512]},
  {"src":"rad3","name":"Release","rect":[686,739,432,406],"pad":5,"width":132,"height":132,"hand":[-57.5124,-97.11240000000001],"tip":[-24.0372,-87.6876],"core":[-7.92,-56.76],"crest":[-25.4628,-117.38759999999999]},
  {"src":"rad4","name":"Spring","rect":[0,0,416,392],"pad":5,"width":140.4,"height":124.8,"hand":[-61.354800000000004,-73.09536],"tip":[-33.85044,-74.88],"core":[-8.424,-53.664],"crest":[-43.846920000000004,-100.28927999999999]},
  {"src":"rad4","name":"Tuck","rect":[416,0,389,251],"pad":5,"width":142.79999999999998,"height":110.39999999999999,"hand":[-37.427879999999995,-16.8912],"tip":[-34.871759999999995,-38.87183999999999],"core":[-8.567999999999998,-47.471999999999994],"crest":[-66.13068,-58.50096]},
  {"src":"rad4","name":"Pounce","rect":[805,0,401,371],"pad":5,"width":133.2,"height":130.79999999999998,"hand":[-58.035239999999995,-7.939559999999996],"tip":[-24.255719999999997,-30.358679999999993],"core":[-7.991999999999999,-56.24399999999999],"crest":[-46.140480000000004,-43.90955999999999]},
  {"src":"rad4","name":"Land","rect":[0,392,403,334],"pad":5,"width":145.2,"height":108,"hand":[-62.740919999999996,-7.689600000000004],"tip":[-16.07364,-14.612399999999997],"core":[-8.712,-46.44],"crest":[-45.63636,-29.224799999999995]},
  {"src":"rad4","name":"Rebound","rect":[403,392,379,315],"pad":5,"width":129.6,"height":121.19999999999999,"hand":[-51.52896,-23.80368],"tip":[-42.742079999999994,-60.599999999999994],"core":[-7.776,-52.11599999999999],"crest":[-56.60927999999999,-92.63315999999999]},
  {"src":"rad4","name":"Proud","rect":[782,392,375,341],"pad":5,"width":126,"height":129.6,"hand":[-48.1824,-7.426080000000002],"tip":[-45.498599999999996,-70.5672],"core":[-7.56,-55.727999999999994],"crest":[-49.0896,-106.32384]},
  {"src":"rad4","name":"Triumph","rect":[0,733,379,394],"pad":5,"width":129.6,"height":136.79999999999998,"hand":[-59.240159999999996,-42.886799999999994],"tip":[-40.26671999999999,-87.71615999999999],"core":[-7.776,-58.82399999999999],"crest":[-35.17343999999999,-122.80535999999998]},
  {"src":"rad4","name":"Weaken","rect":[379,733,391,248],"pad":5,"width":148.79999999999998,"height":85.2,"hand":[-49.95215999999999,-22.211640000000003],"tip":[-19.135679999999997,-38.339999999999996],"core":[-8.927999999999999,-36.636],"crest":[-42.512159999999994,-35.29836]},
  {"src":"rad4","name":"Rest","rect":[770,733,401,175],"pad":5,"width":154.79999999999998,"height":70.8,"hand":[-54.73728,-14.591879999999996],"tip":[-16.037280000000003,-24.454320000000003],"core":[-9.287999999999998,-30.444],"crest":[-45.34092,-29.006759999999996]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Orb Bump","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Star Flicker","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Mindflash","ms":1720,"pre":320,"impact":660,"aliases":["Pulse Rush"]},
  {"i":12,"name":"Starfall Shift","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Mindshift","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Gravity Ripple","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":515,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":810,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":1049,"aliases":["Win"]},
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
take(7,[0,48,1,103,18,176,24,432,20,565,19,662,18,811,1,925,0],
 [116,2,0],[191,-8,0],[308,-11,0],[415,-8,0],[598,1,0],[782,0,0]);
take(8,[0,42,3,99,9,183,14,279,15,416,11,526,30,688,3,838,31,985,0],
 [91,3,0],[148,-5,0],[213,-25,0,.32],[283,-57,0,.76],[320,-76,0,1],[427,-70,0,.86],[498,-56,0,.45],[571,-41,0],[669,-24,0],[783,-5,0],[928,0,0]);
take(9,[0,42,3,94,21,144,31,195,13,259,12,303,13,409,10,481,15,562,30,667,31,775,3,924,0],
 [74,4,0],[143,4,0],[187,-13,5,.06],[265,-63,8,.86],[323,-74,2,1],[397,-66,0,.92],[473,-58,0,.61],[558,-30,0],[681,-6,0],[825,0,0]);
take(10,[0,49,3,102,4,154,9,225,14,322,10,422,17,578,30,679,31,780,3,928,1,1051,0],
 [104,5,0],[153,-7,0],[209,-29,0,.21],[266,-46,0,.53],[324,-74,0,1],[388,-64,0,.81],[469,-75,0,1],[540,-68,0,.74],[630,-43,0,.57],[740,-8,0],[901,0,0]);
take(11,[0,45,3,80,18,148,19,478,20,556,3,665,1,815,0],
 [118,4,0],[198,-12,0],[262,-14,0],[401,-6,0],[550,3,0],[709,0,0]);
take(12,[0,59,2,140,18,288,22,761,24,914,32,1193,1,1406,0],[137,0,0],[536,0,0],[1233,0,0]);
take(13,[0,56,1,103,18,159,24,227,20,427,19,562,24,719,32,940,1,1114,0],
 [90,2,0],[154,4,0],[237,-6,0],[357,-9,0],[456,2,0],[695,0,0]);
take(14,[0,28,21,70,27,126,28,214,29,283,17,327,30,554,21,662,8,776,3,909,31,1125,0],
 [46,3,0],[103,-9,31],[169,-28,61,.07],[199,-41,55,.19],[249,-55,38,.41],[296,-72,15,.89],[329,-88,0,1],[528,-84,0,.96],[632,-67,0,.57],[724,-41,0,.38],[794,-18,0],[976,0,0]);
take(15,[0,96,1,198,18,321,24,428,25,1120,26,1419,25,1763,26,2134,25,2420,26,2642,25,2916,28,3006,30,3179,31,3347,32,3540,1,3673,0],
 [171,2,0],[298,0,0],[420,0,7],[710,-4,25],[1034,-5,31],[1251,-10,27],[1450,-6,30],[1736,-3,34],[1904,-10,30],[2050,-19,21],[2178,-12,26],[2452,-7,23],[2699,-4,25],[2841,-2,22],[2930,-1,15],[3040,0,0],[3381,0,0]);
take(16,[0,64,3,145,4,268,5,910,4,1098,3,1256,1,1417,0],[208,-3,0],[936,-3,0],[1303,0,0]);
take(17,[8,42,7,219,31,289,8,432,3,551,31,708,0],[76,13,4],[124,12,3],[198,8,0],[253,6,0],[402,3,0],[677,0,0]);
take(18,[0,84,2,141,18,335,24,679,1,830,32,1038,1,1206,0],[152,-2,0],[612,0,0]);
take(19,[0,121,1,279,24,478,18,652,32,833,27,1022,25,1283,33,1935,25,2121,31,2228,32,2542,1,2678,0],
 [227,0,0],[724,0,0],[893,0,5],[1111,0,18],[1390,0,24],[1669,0,21],[1895,0,24],[2032,0,11],[2142,0,0],[2614,0,0]);
take(20,[8,56,7,222,31,338,8,509,3,601,34,1187,35],
 [99,10,2],[147,13,0],[221,8,0],[407,4,0],[570,0,0],[866,-1,0],[1170,-1,0],[1219,-4,0]);
take(21,[0,41,2,93,18,170,24,300,23,870,24,993,32,1132,1,1278,0],[100,0,0],[1042,0,0]);
take(22,[6,242,5,468,4,619,3,762,1,918,0],[58,8,0],[129,7,0],[281,3,0],[629,0,0]);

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
 if(!i)k=poseAt([0,677,1,1094,0,1659,2,1788,0,2713,1,3141,0,3995,2,4112,0],mod(t,4600));
 else if(t<0){if(i===22)k=5}
 else{const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path)}
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const edge=({1:98,3:94,4:84,5:87,6:90,8:86,9:84,10:89,14:83}[i]||100);
 const x=mix(X+dx,p.width/2+edge,f),y=ground-lift;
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
  ct.fillStyle=q.rad?'#56fcecbc':'#f255ffbc';ct.fillRect(0,0,w,h);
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
const palettes=[['#ffffff','#fff1ff','#ffb1ff','#da65fa','#6c2799','#210c3f'],['#ffffff','#eefff5','#a7ffdc','#35f5b3','#1375a1','#130f37']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad];
const trim=rad?'#ffad69':'#ad9aff',alloy=rad?'#fff7c6':'#ffd7ff',mist=rad?'#96f4ff':'#ced2ff',gold=rad?'#ffd486':'#fac6ff';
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

function gem(u,v,sz,angle,a,glint=0){
 local(u,v,a,()=>{
   if(glint>.025)glow(0,0,16,fire,.54*glint);
   if(rad){
    path('M-15 0L3 -3.3L12 -2.3L7 -.1L15 1L-2 2.85Z','#102139','#102139',1.13);
    path('M-15 0L3 -3.3L12 -2.3L5 -.1L14 1L-2 2.85Z',edge);
    path('M-14.3 .1L2 -2.9L10 -2.3L5 -.1L-2 2.6Z',fire);
    path('M-14 0L2 -2.8L-1 -.6L8 -2L5 -.1Z',hot);
    path('M-2 2.5L-1 -.6L5 -.1Z','#148567');
    path('M-2 2.5L5 -.1L13.5 .96Z',light);
    path('M2 -3.2L11.4 -2.3L1 -1.86Z',gold)
   }else{
    path('M-12 0L-2 -3.75L12 0L2 3.75Z','#29103f','#150d29',1.23);
    path('M-12 0L-2 -3.75L12 0L-.4 -.4Z',trim);
    path('M-12 0L-2 -3.75L-4.3 -.2Z',light);
    path('M-4.3 -.2L-2 -3.75L3.8 -.3L2 3.75Z',edge);
    path('M-4.3 -.2L-2 -3.75L3.8 -.3Z',fire);
    path('M-4.3 -.2L3.8 -.3L2 3.75Z',light);
    path('M-2 -3.75L3.8 -.3L5 -.3Z',white);
    path('M2 3.75L5 -.3L12 0Z','#421a6f');
    path('M-12 0L-4.3 -.2L2 3.75Z','#6a3088')
   }
   if(glint>.02)star(-3,-1.1,6.3,glint,white,.17)
 },sz,angle)
}
function sat(j,n){
 const u=mod(t,4600)*TAU/4600,phi=j*TAU/n;
 const rest=(rad?[[76,-70,.88,-.03,5,14],[-78,-77,.95,-.21,5,14],[9,-76,.85,-.14,11,9]]:
 [[74,-71,.78,-.05,6,15],[10,-74,1.08,-.15,9,8],[-77,-66,.68,-.1,7,7],[-70,-87,.62,-.11,6,7],[61,-49,.55,-.19,12,6]])[j];
 const phase=u+phi;
 let dx=rest[0]+rest[4]*cos(phase),dy=rest[1]+rest[5]*sin(phase)+1.8*sin(phase*2);
 let ang=rest[3]+.14*sin(phase+.67);
 let f=rest[2]*(1+.11*cos(phase)),fade=1,shine=Math.max(0,cos(2*u+phi))**16;
 let back=!rad&&j===4;
 const turn=(a,b,w,d=ang,h=1)=>{dx=mix(dx,a,w);dy=mix(dy,b,w);ang=mix(ang,d,w);f=mix(f,h,w);if(w>.32)back=false;shine=Math.max(shine,w*.63)};
 const m=j-(n-1)*.5,side=m*2/(n-1);
 if(i===16||i===22){
   let shield=i===16?pulse(t,43,281,864,1245):1-R(t,273,691);
   turn(-74+17*side*side,-46+side*41,shield,PI/2-.67*side,1.04)
 }else if(i===19){
   let crown=pulse(t,714,1302,1830,2142);
   const mid=poseAtTime(19,1420,rad),u=(mid.hx-mid.x+.083*mid.p.width)/z;
   turn(u+side*26,-114-Math.max(0,1-side*side)*10,crown,PI/2+.61*side,1-.39*abs(side))
 }else if(i===20&&t>0){
   let q=R(t,396+81*j,946+92*j),bounce=sin(PI*R(t,946+92*j,1198+92*j))*5;
   turn(side*70+4,-1.5,q,.14*sin(phi),.67);dy-=bounce;fade=1-R(t,1204+90*j,1820+82*j);shine=0
 }else if(i===12){
   let q=pulse(t,76,322,521,855);
   const h=-PI/2+side*1.43,r=74-69*R(t,303+j*34,528+j*37);
   turn((rx-x)/z+cos(h)*r,(ry-y)/z+sin(h)*r,q,h,.82);fade=1-.97*pulse(t,394+37*j,530+37*j,737,1026)
 }else if(i===21){
   let q=pulse(t,115,398,816,1188);
   turn(79*side,-77-24*(1-side*side)+sin(t*.012+j)*4,q,-side*.75,.77);if(q>.55&&abs(side)<.9)back=true
 }else if(i===15){
   const q=pulse(t,148,659,2494,3089),a=phi+t*.003+2*R(t,700,1164);
   turn(cos(a)*63,-53+sin(a)*48,q,a+PI/2,.84);if(q>.8)back=sin(a)<0;
 }else if([2,7,11,13].includes(i)){
   const a=pulse(t,32,159,322,678);
   turn(-54+side*side*20,-62+side*36,a,-.14-.53*side,.76);
   if(i!==11)fade=1-pulse(t,120,202,385,701)
 }else if(i>=1&&i<=14){
   const w=pulse(t,90,263,452,765);
   turn(p.width*.44/z+side*16,-p.height*.58/z+side*20,w,-.135*side,.78);
   if(w>.5)back=j%2===1
 }
 if(back===under)gem(x+dx*z,y+dy*z,f*z,ang,fade,shine)
}
function stones(){const n=rad?3:5;for(let j=0;j<n;j++)sat(j,n)}
function flight(guide,t0,t1,sz=1,mode=0){
 const u=C((t-t0)/(t1-t0)),a=pulse(t,t0-29,t0+37,t1-17,t1+44);if(a<=0)return;
 const [xx,yy]=guide(u),[xp,yp]=guide(u-.014);
 if(under){glow(xx,yy,20*sz,fire,.64*a);return}
 ribbon(guide,u,.69,4.7*sz,fire,.83*a,mode);
 ribbon(guide,u,.43,1.7*sz,trim,a,mode+PI);
 for(let j=1;j<6;j++){
  if(u<j*.081)break;
  const [uu,vv]=guide(u-j*.081);
  star(uu,vv+sin(j*6.8+mode)*5,sz*(3.3-j*.5),a,hot,mode+j)
 }
 if(mode===-1){star(xx,yy,9.1*sz,a,hot,t*.006);star(xx,yy,6*sz,a,light,t*.006+.78)}
 else gem(xx,yy,sz,Math.atan2(yp-yy,xp-xx),a,1)
}
function flashCore(a,scale=1){
 if(a<=0)return;
 if(under)glow(rx,ry,55*scale,fire,.75*a);
 else {glow(rx,ry,14*scale,light,.85*a);star(rx,ry,10*scale,a,white,.11);star(rx,ry,5*scale,a,hot,.85)}
}
function arrows(X,Y,at,direction,scale=1){
 if(under)return;
 for(let j=0;j<3;j++){
  const u=C((t-at-j*66)/534),a=sin(PI*u);
  local(X,Y+direction*(38*u-16),a,()=>{
    g.scale(1,direction);
    path('M-11 -6L0 -1L11 -6L11 -1L0 5L-11 -1Z',direction===1?trim:fire,dark,1.4);
    path('M-11 -6L0 -1L11 -6L11 -4.8L0 1.6L-11 -4.8Z',white)
  },scale)
 }
}

function well(A,B,sz,opaque,inFront){
 local(A,B,opaque,()=>{
   if(!inFront){
    glow(0,0,71,edge,.78);glow(0,0,41,fire,.8);
    for(let j=0;j<3;j++){
     const off=t*.003+j*TAU/3;
     ring(0,0,24+j*2,24+j*2,col(j===1?hot:light,.75),.72,off,off+1.72)
    }
    ball(0,0,21.2,fire);ball(0,0,19.9,hot);ball(0,0,18,'#0d0726');
    ring(0,0,17.2,17.2,col(fire,.88),1.2,.1,3.04);
    ring(0,0,15.1,15.1,col(edge,.86),.93,.31,2.83);
    ball(0,0,14,'#05051c');glow(0,0,15,'#00010a',1)
   }
   g.scale(1,.229);g.beginPath();g.rect(-105,inFront?-2:-75,210,inFront?79:76);g.clip();
   if(!inFront){g.beginPath();g.rect(-100,-89,200,180);g.ellipse(0,0,18,80,0,0,TAU);g.clip('evenodd')}
   for(let j=0;j<22;j++){
    let a=t*(.0027+prng(j+443)*.004)+2.4*j,w=19+j*1.76;
    ring(0,0,w,w,col([light,fire,trim,hot][j%4],.83-j/39),1.9+prng(j+82)*2.2,a,a+2.85)
   }
   ring(0,0,29,29,hot,4);ring(0,0,24,24,white,2.4);ring(0,0,43,43,col(mist,.61),1.1);ring(0,0,64,64,col(fire,.88),2.1)
 },sz,-.25)
}
if(i===15){
 const ax=103,ay=48+42*R(t,1612,2040);
 const build=pulse(t,706,1289,1768,2050);
 const peak=pulse(t,295,823,2554,3103),implosion=R(t,1787,2048);
 const radius=.035+build*(1.08+.078*sin(t*.013));
 const power=pulse(t,127,553,1103,1325)+pulse(t,1446,1808,1996,2110)*.55;
 const clock=pulse(t,243,667,2950,3336);
 if(under){
  local(252,149,clock,()=>{
   g.scale(1,.192);
   for(let j=0;j<3;j++){
    let r=59-j*6;ring(0,0,r,r,j===1?col(trim,.87):light,j===1?2.7:1.45)
   }
   for(let j=0;j<12;j++){
    let a=j*PI/6+t*.001;
    ray(44*cos(a),44*sin(a),56*cos(a),56*sin(a),1.39,hot);
    if(j%2===0)ray(52*cos(a),52*sin(a),52*cos(a+2.094),52*sin(a+2.094),1.21,light,.9)
   }
  },.75+.24*clock);
  glow(x,y-54,75,fire,.46*peak);
  for(let j=0;j<43;j++){
   let q=mod(t*.00058+prng(j+146),1),xx=180+176*cos(2.4*j),yy=157-169*q;
   star(xx,yy,1.38+prng(j+43)*2.47,peak*sin(q*PI),j%3?light:gold,.11)
  }
  if(build>.01){
   for(let j=0;j<29;j++){
    const q=mod(t*.00091+prng(j+425),1),spin=(1.86*q+1.77*q*q+2.4*j);
    let r=105*(1-q)**1.25+29,xx=ax+cos(spin)*r,yy=ay+sin(spin)*r*.56;
    const a=build*sin(PI*q);
    spark(xx,yy,spin+2.05,(7+12*q),.9,j%2?fire:light,a);
    if(j%4===0)gem(xx,yy,.5,spin,a,0)
   }
   for(let j=0;j<14;j++){
    let q=mod(t*.0011+prng(j+332),1),xx=mix(45+prng(j+201)*110,ax,q)+sin(q*4+j)*13,yy=mix(152,ay,q*q);
    local(xx,yy,build*sin(PI*q),()=>{
      path('M-4 -1L-1 -4L4 -2L2 3L-2 4Z','#2b244c',trim,.7);
      path('M-4 -1L-1 -4L4 -2L0 0Z',light)
    },.48+prng(j+123)*.68,t*.005+j)
   }
  }
 }
 if(!under&&t>780&&t<1430){
  const start=poseAtTime(15,1130,rad);
  for(let j=-1;j<=1;j++){
   let trace=q=>[curve(start.fx,147,ax,q),curve(start.fy,25+j*44,ay,q)];
   flight(trace,887+(j+1)*88,1210+(j+1)*85,.86,j+1)
  }
 }
 if(!under&&build>.007){
  well(ax,ay,radius,build,false);well(ax,ay,radius,build,true);
  star(ax-27*radius,ay+5.5*radius,7,build,white,.54);
  gleam(ax,ay,implosion*build,1.7)
 }
 if(under&&t>=2050&&t<2710){
  const u=C((t-2050)/660),r=115*(1-(1-u)**3);
  glow(ax,ay,133,light,.93*(1-u)**3);
  for(let j=0;j<3;j++){
    const w=r-j*7;
    if(w>0)ring(ax,ay,w,w*.83,col([light,hot,fire][j],.95*(1-u)),(1-u)*(4-j))
  }
  for(let j=0;j<18;j++){const a=j*TAU/18+t*.001;star(ax+cos(a)*r,ay+sin(a)*r*.83,4,1-u,white,a)}
 }
 if(!under){
  let q=R(t,2044,2295);
  if(q>0&&q<1){
   spark(107,90,.08,164*q,2.04*(1-q),white,1-q);
   spark(107,90,PI+.08,164*q,2.04*(1-q),hot,1-q)
  }
  for(let j=0;j<3;j++){
   let dt=t-2050-j*230;if(dt<0||dt>504)continue;
   let u=dt/504;
   local(97,77+71*u,sin(u*PI),()=>{
    ring(0,0,54-9*u,11,light,2.51,.05,PI-.05);
    ring(0,-3,54-9*u,11,hot,.93,.05,PI-.05);
    star(36-8*u,8,5,1,white)
   })
  }
  arrows(55,88,2280,1,1.08)
 }
 stones();flashCore(power*.87,1.37);
 hit(105,94,2050,1.66);hit(105,113,2340,.7);hit(92,119,2580,.55);
 if(under){blastRing(101,145,2080,1.6);blastRing(101,148,2340,1.28);blastRing(101,148,2580,1);blastRing(252,149,3003,.85)}
 return
}

function restore(A,B,sz,a,ang=0){
 local(A,B,a,()=>{
   glow(0,0,16,'#60ffce',.75);
   path('M-2.2 -7L2.2 -7L2.2 -2.2L7 -2.2L7 2.2L2.2 2.2L2.2 7L-2.2 7L-2.2 2.2L-7 2.2L-7 -2.2L-2.2 -2.2Z','#a2ffdf','#157770',1.4);
   path('M-1 -6L1 -6L1 -1L6 -1L6 1L1 1L1 6L-1 6L-1 1L-6 1L-6 -1L-1 -1Z',white)
 },sz,ang)
}
function healSigns(X,Y,at,len,width,count=9){
 if(under)return;
 for(let j=0;j<count;j++){
  const u=C((t-at-prng(51+j)*201)/len),m=(j%2?1:-1),l=(width+prng(211+j)*23)*m;
  if(u<=0||u>=1)continue;
  const xx=X+l+5*sin(PI*u*1.5+j),yy=Y-79*u-19*prng(j+11);
  if(j%3===2)star(xx,yy,5.1,sin(u*PI),hot,.07);
  else restore(xx,yy,.67+prng(83+j)*.41,sin(PI*u),.08*cos(j+3*u))
 }
}
function pulseGate(X,Y,at,length,color,r=1){
 const u=C((t-at)/length),a=sin(PI*Math.sqrt(u)),m=(1-(1-u)**2)*r;
 if(a<.002)return;
 if(under){
   local(X,Y,a,()=>{
    g.scale(1,.204);
    ring(0,0,104*m,104*m,color,4.2);ring(0,0,98*m,98*m,hot,1.34);
    for(let j=0;j<9;j++){
      let th=j*TAU/9+t*.002;ring(0,0,93*m,93*m,light,2.8,th,th+.39)
    }
   })
 }else{
  for(let j=0;j<8;j++){
    const d=TAU*j/8+.14,xx=X+cos(d)*102*m,yy=Y+sin(d)*20*m;
    star(xx,yy,4.7*r,a,white,.22)
  }
 }
}
if(i===0||t<0&&i!==22){
 stones();
 if(!i){
  flashCore(.68*(pulse(t,361,852,936,1380)+pulse(t,2434,2858,2961,3366)),.74);
  if(!under)gleam(hx,hy,pulse(t,1868,2018,2054,2330),.69)
 }
 return
}
if(i===21){
 const a=pulse(t,141,346,858,1136);
 if(under){
   glow(x,92,86,'#64ffd5',.57*a);
   for(let j=0;j<36;j++){
    let q=mod(t*.0014+prng(j+94),1),xx=x+(.5-prng(j+33))*203,yy=153-126*q;
    spark(xx,yy,-1.49,2.9+prng(j+20)*10,.66,j%3?light:aqua,a*sin(PI*q))
   }
 }
 for(let j=0;j<3;j++){
  const at=380+j*200,d=C((t-at)/510),radius=33+99*R(t,at,at+512),a=pulse(t,at-18,at+75,at+248,at+504);
  pulseGate(x,148,at-30,574,j===1?fire:aqua,1.27);
  if(!under&&a>.01){
   for(let m of [-1,1]){
    const spot=77+j*19;
    local(x,spot,a,()=>{
      let h=radius*1.09,w=radius*.6;
      const s=m<0?PI:0;
      ring(0,0,h,w,col(aqua,.88),1.49,s-.72,s+.72);
      ring(0,0,h-4,w-2,hot,.78,s-.63,s+.63);
      for(let b of [-1,1])star(m*h*cos(.61),w*b*sin(.61),5.6,1,white,.01);
      restore(m*h,-d*10,1.06,1)
    })
   }
  }
 }
 stones();flashCore(.92*a,1.2);healSigns(x,148,432,660,58,9);
 if(!under&&k===23)for(let [xx,yy] of [[fx,fy],[x+p.width*(rad?.217:.198),y-p.height*(rad?.641:.632)]]){
  glow(xx,yy,14,aqua,a*.77);star(xx,yy,5.7,a,white,t*.004)
 }
 return
}
if(i===12){
 const q=poseAtTime(i,500,rad);
 for(let j=0;j<7;j++){
  let m=j-3,xx=q.rx+40*m+19,yy=-7+abs(m)*3,fin=470+j*43;
  const trace=a=>[curve(xx,q.rx+m*28,q.rx,a),curve(yy,q.ry*.77,q.ry,a)];
  flight(trace,fin-410,fin,.89,-1)
 }
 if(under){
  let a=pulse(t,144,389,705,1078);
  glow(x,y-36,72,fire,a*.65);
  for(let j=0;j<6;j++){
   let a0=j*PI/3+t*.0018,r=62;
   join(x+r*cos(a0),88+r*sin(a0),x+r*cos(a0+PI/3),88+r*sin(a0+PI/3),trim,.82,a*.77);
   star(x+r*cos(a0),88+r*sin(a0),6,a,hot,.43)
  }
 }else{
  ripple(q.rx,q.ry,470,.87,1,light,352);
  gleam(rx,ry,pulse(t,396,495,579,744),1.3);
  for(let j=0;j<3;j++){
    const u=C((t-622-j*84)/520);
    local(x+68,136-69*u,sin(PI*u),()=>{
     path('M2 -11L-8 1L-1 1L-5 11L8 -3L1 -3L6 -11Z',gold,dark,1);
     path('M3 -9L-6 0L1 0L-3 7L5 -2L0 -2Z',hot)
    },.79)
  }
 }
 pulseGate(x,149,477,697,light,.84);healSigns(x-29,147,566,652,34,5);
 stones();flashCore(pulse(t,316,470,650,952),1.22);return
}
if(i===18){
 pulseGate(x,148,446,589,aqua,.86);
 if(under)glow(x,109,69,aqua,.56*pulse(t,284,456,621,906));
 healSigns(x,144,255,778,39,10);stones();flashCore(pulse(t,252,484,563,809),.86);return
}
if(i===16||i===22){
 let a=i===16?pulse(t,43,281,864,1245):1-R(t,273,691),push=i===22?pulse(t,-12,26,46,259):0;
 const xx=x-74*z,yy=y-46*z;
 local(xx,yy,a,()=>{
   if(under){glow(13,0,66,fire,.51);return}
   path('M30 -53Q-32 0 30 53L46 39Q15 0 46 -39Z',col(fire,.14+.22*push));
   path('M29 -54Q-31 0 29 54',null,light,2);
   path('M27 -54Q-35 0 27 54',null,hot,1);
   path('M28 -44Q-20 0 28 44',null,col(trim,.78),1.28);
   for(let j=-3;j<=3;j++){
    const yy=j*11;
    path('M'+(yy*yy*.01)+' '+yy+'l10 -5l8 5l-10 5Z',col(fire,.14+.31*push),col(light,.84),.65)
   }
 },z);
 if(i===22){
  let u=R(t,-213,4);
  if(!under)slash(xx-21,yy,-26,.22,.78);
  if(t<=12&&!under)gem(xx-86+u*86,yy-4,.93,3.11,1,1);
  hit(xx,yy,0,1.16);
  if(!under){fragments(xx,yy,24,.74,8);ripple(xx,yy,0,.89,.53,light,342)}
 }
 stones();return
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
      star(x+sin(2.4*j)*62,139-49*v,1.9+prng(j)*2.1,sin(v*PI)*sin(u*PI),j%2?trim:light,.32)
    }
   }
 }
 hit(220,106,0,i===17?.87:.64);if(i===20&&under)blastRing(x,150,1179,.63);
 stones();return
}
if(i===19){
 const a=pulse(t,595,1304,1738,2160),win=poseAtTime(i,1420,rad);
 if(under){
  glow(x,y-65,79,fire,.62*a);
  for(let j=0;j<18;j++){
    let d=j*2.4+.00053*t,u=prng(j+73);
    spark(x+cos(d)*66,y-56+sin(d)*63,d,28+u*24,.93+u*2,j%2?fire:gold,.42*a)
  }
  for(let j=0;j<37;j++){
    let phase=mod(t*.00082+prng(j+52),1);
    let u=x+sin(j*2.4)*(68+prng(j+66)*58),v=156-161*phase;
    star(u,v,2+prng(j)*4.5,sin(phase*PI)*a,j%3===0?gold:hot,j*.39+phase*.78)
  }
 }else{
   local(win.hx+.083*win.p.width,y-115*z,pulse(t,1177,1362,1792,2040),()=>{
     path('M-30 -5L-21 7Q0 1 21 7L30 -5L24 10Q0 6 -24 10Z',gold,dark,.98);
     path('M-24 3Q0 -4 24 3L21 6Q0 0 -21 6Z',hot);
     star(-26,0,5.5,1,white,.14);star(26,0,5.5,1,white,.14)
   },z)
 }
 pulseGate(x,149,848,764,trim,1.05);pulseGate(x,149,2083,558,light,.86);
 stones();flashCore(a*.8,1.1);return
}
stones();
if(i===2||i===7){
 const n=i===2?5:3,A=poseAtTime(i,185,rad);
 const a=pulse(t,53,144,173,342);
 if(!under)gleam(hx,hy,a,.95);
 charge(A.hx-2,A.hy,a,.61);
 for(let j=0;j<n;j++){
   const m=j-(n-1)/2,ex=103+cos(2*j)*6,ey=99+11*m;
   const fn=v=>[curve(A.hx-4,157,ex,v),curve(A.hy+m*7,79+(i===2?33:18)*m,ey,v)];
   flight(fn,123+abs(m)*26,340+abs(m)*32,i===2?.64:.81,j);
   if(i===2&&m!==0)hit(ex,ey,340+abs(m)*32,.39)
 }
 hit(102,99,340,i===2?.79:1);
 if(i===7&&!under)for(let j=0;j<3;j++)ripple(104,100,331+j*110,1.48,.69,j%2?trim:light,504);
 return
}
if(i===11){
 const a=pulse(t,37,118,161,251),beam=pulse(t,169,306,368,471);
 charge(hx,hy,a,.76);
 if(!under){
  const q=R(t,152,340),u=mix(hx,97,q),v=mix(hy,97,q);
  ray(hx,hy,u,v,22*beam,edge,.52*beam);
  ray(hx,hy,u,v,11*beam,fire,.94*beam);
  ray(hx,hy,u,v,4.67*beam,light,beam);
  ray(hx,hy,u,v,1.84*beam,white,beam);
  for(let m of [-1,1])ray(hx-4,hy+m*4,u,v+9*m,.91*beam,hot,.92*beam);
  for(let l=0;l<4;l++){
   let r=mod(t*.005+l*.25,1);
   local(mix(hx,u,r),mix(hy,v,r),beam,()=>{
    ring(0,0,4+3*r,16+11*r,l%2?hot:trim,1.14);
    star(0,16+11*r,3.2,1,white)
   },beam,Math.atan2(hy-v,hx-u))
  }
  gleam(hx,hy,beam,1.4);gleam(u,v,beam,1.3);
  ripple(102,99,340,1.2,.52,light,321)
 }
 hit(102,99,340,1.08);return
}
if(i===13){
 const ringIn=pulse(t,98,258,526,792);
 if(under){
   glow(102,102,66,fire,.94*ringIn);
   for(let m=0;m<6;m++){
    let th=m*TAU/6+.002*t;
    join(102+cos(th)*53,103+sin(th)*53,102+cos(th+2.094)*53,103+sin(th+2.094)*53,light,.91,ringIn);
    star(102+cos(th)*53,103+sin(th)*53,6,ringIn,hot)
   }
 }
 for(let j=0;j<3;j++){
  let a=j*TAU/3+.27,b=102+cos(a)*55,h=101+sin(a)*54;
  const at=[340,497,635][j];
  const trace=q=>[curve(b,b-27*sin(a),102,q),curve(h,h+27*cos(a),99,q)];
  flight(trace,at-173,at,.94,j);
  hit(102,99,at,j===2?1.17:.74)
 }
 if(!under){
  gleam(hx,hy,pulse(t,97,167,308,420),.95);
  ripple(102,99,636,1.48,1,light,422);arrows(309,91,568,-1,1)
 }
 return
}
const impact=poseAtTime(i,340,rad);
const px=impact.fx,py=impact.fy;
const u=pulse(t,116,232,339,482);
if(i===1){
 wind(160,343,.62);
 const q=pulse(t,108,241,325,423),bx=mix(fx,px,R(t,289,344)),by=mix(fy,py,R(t,289,344));
 if(!under){
  local(bx,by,q,()=>{
    glow(0,0,30,fire,.91);ball(0,0,15,col(edge,.76));
    ring(0,0,14.3,14.3,light,1.71);ring(0,0,19,6,hot,.87);
    ball(0,0,8,light);star(0,0,15,1,white,t*.004);
    for(let j=0;j<3;j++)star(cos(j*2.094)*17,sin(j*2.094)*17,3.29,1,hot)
  },q*z,t*.005);
  ripple(px,py,340,1,1,light,379)
 }
 hit(px,py,340,1.1);return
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
