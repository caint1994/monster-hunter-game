// Ferravex • Standard and Radiant battle animation
window.ScanbornRemakes.register('Ferravex', function(images){
'use strict';
const atlas={
 std:[
  {"name":"Ready","src":"std1","threshold":110,"rect":[5,364,477,261],"pivot":[238.5,257],"width":130,"height":70,"pitch":0.2771855010660981,"size":0.2766798418972332,"edge":[-65,-70,65,0],"horn":[-65,-59.5],"core":[35.1,-53.2],"paw":[-57.2,-14.699999999999998]},
  {"name":"Alert","src":"std1","threshold":110,"rect":[866,5,472,295],"pivot":[236,291],"width":130,"height":78,"pitch":0.2801724137931034,"size":0.27177700348432055,"edge":[-65,-78,65,0],"horn":[-65,-77.22],"core":[36.400000000000006,-59.28],"paw":[-55.9,-17.939999999999998]},
  {"name":"Focus","src":"std1","threshold":110,"rect":[5,630,492,246],"pivot":[246,242],"width":131,"height":64,"pitch":0.2706611570247934,"size":0.2689075630252101,"edge":[-65.5,-64,65.5,0],"horn":[-65.5,-47.36],"core":[36.68000000000001,-48],"paw":[-53.71,-11.520000000000003]},
  {"name":"Coil","src":"std1","threshold":110,"rect":[502,630,453,229],"pivot":[226.5,225],"width":125,"height":60,"pitch":0.2808988764044944,"size":0.27149321266968324,"edge":[-62.5,-60,62.5,0],"horn":[-62.5,-44.4],"core":[36.25000000000001,-46.2],"paw":[-19.999999999999996,-3.0000000000000027]},
  {"name":"Cross guard","src":"std1","threshold":110,"rect":[958,364,459,247],"pivot":[229.5,243],"width":127,"height":67,"pitch":0.28159645232815966,"size":0.2803347280334728,"edge":[-63.5,-67,63.5,0],"horn":[-63.5,-46.9],"core":[35.56,-54.27],"paw":[-34.29,-34.17]},
  {"name":"Recoil","src":"std1","threshold":110,"rect":[421,5,440,304],"pivot":[220,300],"width":116,"height":79,"pitch":0.26851851851851855,"size":0.2668918918918919,"edge":[-58,-79,58,0],"horn":[-58,-78.21],"core":[30.16,-48.98],"paw":[-25.519999999999996,-22.12]},
  {"name":"Salute","src":"std1","threshold":110,"rect":[5,5,411,354],"pivot":[205.5,350],"width":105,"height":84,"pitch":0.26054590570719605,"size":0.24277456647398843,"edge":[-52.5,-84,52.5,0],"horn":[-52.5,-83.16],"core":[27.3,-51.24],"paw":[-50.4,-47.040000000000006]},
  {"name":"Kneel","src":"std1","threshold":110,"rect":[487,364,466,257],"pivot":[233,253],"width":127,"height":69,"pitch":0.27729257641921395,"size":0.27710843373493976,"edge":[-63.5,-69,63.5,0],"horn":[-63.5,-22.08],"core":[31.75,-52.44],"paw":[-36.830000000000005,-12.420000000000003]},
  {"name":"Fallen","src":"std1","threshold":110,"rect":[960,630,491,169],"pivot":[245.5,165],"width":135,"height":46,"pitch":0.2795031055900621,"size":0.2857142857142857,"edge":[-67.5,-46,67.5,0],"horn":[-67.5,-4.139999999999999],"core":[36.45,-29.900000000000002],"paw":[-8.1,-3.219999999999998]},
  {"name":"Reach","src":"std2","threshold":110,"rect":[468,344,468,253],"pivot":[234,249],"width":134,"height":71,"pitch":0.29130434782608694,"size":0.2897959183673469,"edge":[-67,-71,67,0],"horn":[-67,-53.96],"core":[36.18,-55.38],"paw":[-65.66,-14.199999999999998]},
  {"name":"Bound","src":"std2","threshold":110,"rect":[5,604,461,245],"pivot":[230.5,241],"width":131,"height":69,"pitch":0.2891832229580574,"size":0.2911392405063291,"edge":[-65.5,-69,65.5,0],"horn":[-65.5,-48.3],"core":[36.68000000000001,-52.44],"paw":[-30.13,-17.25]},
  {"name":"Dash","src":"std2","threshold":110,"rect":[963,604,503,184],"pivot":[251.5,180],"width":143,"height":58,"pitch":0.28888888888888886,"size":0.32954545454545453,"edge":[-71.5,-58,71.5,0],"horn":[-71.5,-30.740000000000002],"core":[38.61,-46.400000000000006],"paw":[-58.63,-6.379999999999999]},
  {"name":"Jab","src":"std2","threshold":110,"rect":[425,5,484,271],"pivot":[242,267],"width":139,"height":75,"pitch":0.2920168067226891,"size":0.28517110266159695,"edge":[-69.5,-75,69.5,0],"horn":[-55.6,-60],"core":[33.36,-57],"paw":[-68.11,-42.75000000000001]},
  {"name":"Sweep","src":"std2","threshold":110,"rect":[941,344,442,250],"pivot":[221,246],"width":134,"height":73,"pitch":0.3087557603686636,"size":0.30165289256198347,"edge":[-67,-73,67,0],"horn":[-67,-62.05],"core":[30.819999999999997,-56.21],"paw":[-32.16,-6.569999999999998]},
  {"name":"Pinch","src":"std2","threshold":110,"rect":[5,344,458,255],"pivot":[229,251],"width":121,"height":69,"pitch":0.2688888888888889,"size":0.2793522267206478,"edge":[-60.5,-69,60.5,0],"horn":[-60.5,-51.75],"core":[30.25,-52.44],"paw":[-33.88,-24.15]},
  {"name":"Uppercut","src":"std2","threshold":110,"rect":[5,5,415,334],"pivot":[207.5,330],"width":111,"height":88,"pitch":0.2727272727272727,"size":0.26993865030674846,"edge":[-55.5,-88,55.5,0],"horn":[-55.5,-87.12],"core":[22.199999999999996,-53.68],"paw":[-53.28,-44]},
  {"name":"Pierce","src":"std2","threshold":110,"rect":[914,5,491,258],"pivot":[245.5,254],"width":129,"height":70,"pitch":0.2670807453416149,"size":0.28,"edge":[-64.5,-70,64.5,0],"horn":[-64.5,-0.7000000000000006],"core":[18.060000000000002,-53.9],"paw":[-30.959999999999997,-2.8000000000000025]},
  {"name":"Landing","src":"std2","threshold":110,"rect":[471,604,487,229],"pivot":[243.5,225],"width":137,"height":66,"pitch":0.2860125260960334,"size":0.2986425339366516,"edge":[-68.5,-66,68.5,0],"horn":[-68.5,-40.26],"core":[26.029999999999994,-51.480000000000004],"paw":[-64.39,-11.880000000000003]},
  {"name":"Launch","src":"std3","threshold":110,"rect":[414,5,452,299],"pivot":[226,295],"width":118,"height":83,"pitch":0.26576576576576577,"size":0.2852233676975945,"edge":[-59,-83,59,0],"horn":[-59,-83],"core":[30.68,-60.589999999999996],"paw":[-51.92,-34.86000000000001]},
  {"name":"Leap","src":"std3","threshold":110,"rect":[5,632,418,239],"pivot":[209,235],"width":121,"height":67,"pitch":0.2951219512195122,"size":0.29004329004329005,"edge":[-60.5,-67,60.5,0],"horn":[-60.5,-51.59],"core":[29.04,-52.93],"paw":[-13.309999999999999,-10.720000000000002]},
  {"name":"Dive","src":"std3","threshold":110,"rect":[923,632,497,229],"pivot":[248.5,225],"width":126,"height":79,"pitch":0.25766871165644173,"size":0.3574660633484163,"edge":[-63,-79,63,0],"horn":[-63,-5.529999999999996],"core":[22.680000000000007,-68.73],"paw":[-17.64,-2.370000000000002]},
  {"name":"Charge","src":"std3","threshold":110,"rect":[871,5,393,298],"pivot":[196.5,294],"width":108,"height":84,"pitch":0.2805194805194805,"size":0.2896551724137931,"edge":[-54,-84,54,0],"horn":[-54,-81.48],"core":[32.400000000000006,-50.4],"paw":[-36.72,-47.040000000000006]},
  {"name":"Cast","src":"std3","threshold":110,"rect":[5,333,426,294],"pivot":[213,290],"width":132,"height":79,"pitch":0.3157894736842105,"size":0.2762237762237762,"edge":[-66,-79,66,0],"horn":[-66,-74.25999999999999],"core":[33,-50.56],"paw":[-64.67999999999999,-52.13999999999999]},
  {"name":"Fire","src":"std3","threshold":110,"rect":[428,632,490,238],"pivot":[245,234],"width":133,"height":67,"pitch":0.27593360995850624,"size":0.29130434782608694,"edge":[-66.5,-67,66.5,0],"horn":[-66.5,-50.92],"core":[27.929999999999996,-53.6],"paw":[-59.85,-8.04]},
  {"name":"Stomp","src":"std3","threshold":110,"rect":[436,333,475,264],"pivot":[237.5,260],"width":131,"height":73,"pitch":0.28051391862955033,"size":0.28515625,"edge":[-65.5,-73,65.5,0],"horn":[-65.5,-54.75],"core":[26.199999999999996,-55.480000000000004],"paw":[-56.33,-2.190000000000002]},
  {"name":"Spread","src":"std3","threshold":110,"rect":[5,5,404,323],"pivot":[202,319],"width":113,"height":92,"pitch":0.28535353535353536,"size":0.2920634920634921,"edge":[-56.5,-92,56.5,0],"horn":[-55.37,-90.16],"core":[27.119999999999997,-57.96],"paw":[-55.37,-67.16]},
  {"name":"Clamp","src":"std3","threshold":110,"rect":[916,333,482,246],"pivot":[241,242],"width":130,"height":68,"pitch":0.2742616033755274,"size":0.2857142857142857,"edge":[-65,-68,65,0],"horn":[-65,-41.48],"core":[23.400000000000006,-54.400000000000006],"paw":[-53.300000000000004,-24.48]}
 ],
 rad:[
  {"name":"Ready","src":"rad1","threshold":110,"rect":[5,330,486,265],"pivot":[243,261],"width":156,"height":84,"pitch":0.3263598326359833,"size":0.32684824902723736,"edge":[-78,-84,78,0],"horn":[-78,-56.279999999999994],"core":[40.56,-57.959999999999994],"paw":[-71.76,-8.399999999999999]},
  {"name":"Alert","src":"rad1","threshold":110,"rect":[911,5,472,280],"pivot":[236,276],"width":156,"height":93.6,"pitch":0.33620689655172414,"size":0.34411764705882353,"edge":[-78,-93.6,78,0],"horn":[-78,-81.43199999999999],"core":[40.56,-60.839999999999996],"paw":[-76.44,-9.359999999999998]},
  {"name":"Focus","src":"rad1","threshold":110,"rect":[5,600,495,238],"pivot":[247.5,234],"width":157.2,"height":76.8,"pitch":0.3227926078028747,"size":0.33391304347826084,"edge":[-78.6,-76.8,78.6,0],"horn":[-78.6,-44.544000000000004],"core":[39.3,-49.92],"paw":[-75.45599999999999,-6.911999999999997]},
  {"name":"Coil","src":"rad1","threshold":110,"rect":[505,600,474,226],"pivot":[237,222],"width":150,"height":72,"pitch":0.3218884120171674,"size":0.3302752293577982,"edge":[-75,-72,75,0],"horn":[-75,-43.92],"core":[42.00000000000001,-46.08],"paw":[-58.5,-5.759999999999997]},
  {"name":"Cross guard","src":"rad1","threshold":110,"rect":[987,330,476,244],"pivot":[238,240],"width":152.4,"height":80.39999999999999,"pitch":0.32564102564102565,"size":0.3406779661016949,"edge":[-76.2,-80.39999999999999,76.2,0],"horn":[-76.2,-55.47599999999999],"core":[38.1,-53.063999999999986],"paw":[-36.576,-40.199999999999996]},
  {"name":"Recoil","src":"rad1","threshold":110,"rect":[477,5,429,296],"pivot":[214.5,292],"width":139.2,"height":94.8,"pitch":0.33064133016627073,"size":0.32916666666666666,"edge":[-69.6,-94.8,69.6,0],"horn":[-69.6,-93.85199999999999],"core":[34.8,-56.879999999999995],"paw":[-62.63999999999999,-14.220000000000002]},
  {"name":"Salute","src":"rad1","threshold":110,"rect":[5,5,467,320],"pivot":[233.5,316],"width":126,"height":100.8,"pitch":0.27450980392156865,"size":0.3230769230769231,"edge":[-63,-100.8,63,0],"horn":[-47.88,-99.792],"core":[32.76,-54.432],"paw":[-63,-70.55999999999999]},
  {"name":"Kneel","src":"rad1","threshold":110,"rect":[496,330,486,264],"pivot":[243,260],"width":152.4,"height":82.8,"pitch":0.3188284518828452,"size":0.3234375,"edge":[-76.2,-82.8,76.2,0],"horn":[-76.2,-17.387999999999998],"core":[30.479999999999993,-58.788],"paw":[-67.056,-7.451999999999997]},
  {"name":"Fallen","src":"rad1","threshold":110,"rect":[984,600,500,182],"pivot":[250,178],"width":162,"height":55.199999999999996,"pitch":0.32926829268292684,"size":0.3172413793103448,"edge":[-81,-55.199999999999996,81,0],"horn":[-81,-8.280000000000001],"core":[35.63999999999999,-29.808],"paw":[-61.56,-2.208000000000002]},
  {"name":"Reach","src":"rad2","threshold":110,"rect":[897,5,504,266],"pivot":[252,262],"width":160.79999999999998,"height":85.2,"pitch":0.32419354838709674,"size":0.3302325581395349,"edge":[-80.39999999999999,-85.2,80.39999999999999,0],"horn":[-69.14399999999999,-57.083999999999996],"core":[40.199999999999996,-61.344],"paw":[-78.79199999999999,-21.3]},
  {"name":"Bound","src":"rad2","threshold":110,"rect":[5,622,457,243],"pivot":[228.5,239],"width":157.2,"height":82.8,"pitch":0.35011135857461023,"size":0.35234042553191486,"edge":[-78.6,-82.8,78.6,0],"horn":[-78.6,-57.13199999999999],"core":[39.3,-57.959999999999994],"paw":[-55.019999999999996,-12.420000000000002]},
  {"name":"Dash","src":"rad2","threshold":110,"rect":[975,622,503,191],"pivot":[251.5,187],"width":171.6,"height":69.6,"pitch":0.3466666666666667,"size":0.380327868852459,"edge":[-85.8,-69.6,85.8,0],"horn":[-85.8,-36.192],"core":[34.31999999999999,-44.544],"paw":[-82.368,-7.655999999999999]},
  {"name":"Jab","src":"rad2","threshold":110,"rect":[5,351,491,266],"pivot":[245.5,262],"width":166.79999999999998,"height":90,"pitch":0.34534161490683224,"size":0.3488372093023256,"edge":[-83.39999999999999,-90,83.39999999999999,0],"horn":[-65.05199999999999,-69.3],"core":[43.367999999999995,-64.8],"paw":[-81.73199999999999,-50.400000000000006]},
  {"name":"Sweep","src":"rad2","threshold":110,"rect":[435,5,457,276],"pivot":[228.5,272],"width":160.79999999999998,"height":87.6,"pitch":0.35812917594654786,"size":0.32686567164179103,"edge":[-80.39999999999999,-87.6,80.39999999999999,0],"horn":[-67.53599999999999,-69.204],"core":[46.632,-63.94799999999999],"paw":[-78.79199999999999,-62.19599999999999]},
  {"name":"Pinch","src":"rad2","threshold":110,"rect":[977,351,463,252],"pivot":[231.5,248],"width":145.2,"height":82.8,"pitch":0.3191208791208791,"size":0.33934426229508197,"edge":[-72.6,-82.8,72.6,0],"horn":[-72.6,-45.54],"core":[31.943999999999992,-57.959999999999994],"paw":[-62.43599999999999,-26.495999999999995]},
  {"name":"Uppercut","src":"rad2","threshold":110,"rect":[5,5,425,341],"pivot":[212.5,337],"width":133.2,"height":105.6,"pitch":0.3194244604316546,"size":0.3171171171171171,"edge":[-66.6,-105.6,66.6,0],"horn":[-62.60399999999999,-104.544],"core":[25.30799999999999,-58.08],"paw":[-66.6,-45.408]},
  {"name":"Pierce","src":"rad2","threshold":110,"rect":[501,351,471,264],"pivot":[235.5,260],"width":154.79999999999998,"height":84,"pitch":0.334341252699784,"size":0.328125,"edge":[-77.39999999999999,-84,77.39999999999999,0],"horn":[-77.39999999999999,-0.8400000000000007],"core":[26.316000000000003,-60.48],"paw":[-26.315999999999995,-1.6800000000000015]},
  {"name":"Landing","src":"rad2","threshold":110,"rect":[467,622,503,234],"pivot":[251.5,230],"width":164.4,"height":79.2,"pitch":0.33212121212121215,"size":0.3504424778761062,"edge":[-82.2,-79.2,82.2,0],"horn":[-82.2,-43.56],"core":[32.879999999999995,-54.647999999999996],"paw":[-77.268,-5.543999999999996]},
  {"name":"Launch","src":"rad3","threshold":110,"rect":[5,5,443,314],"pivot":[221.5,310],"width":141.6,"height":99.6,"pitch":0.3255172413793103,"size":0.3254901960784313,"edge":[-70.8,-99.6,70.8,0],"horn":[-70.8,-98.604],"core":[33.983999999999995,-55.776],"paw":[-66.55199999999999,-25.896]},
  {"name":"Leap","src":"rad3","threshold":110,"rect":[996,623,432,236],"pivot":[216,232],"width":145.2,"height":80.39999999999999,"pitch":0.3424528301886792,"size":0.3526315789473684,"edge":[-72.6,-80.39999999999999,72.6,0],"horn":[-72.6,-57.08399999999999],"core":[42.108000000000004,-55.47599999999999],"paw":[-52.27199999999999,-5.627999999999996]},
  {"name":"Dive","src":"rad3","threshold":110,"rect":[838,5,473,297],"pivot":[236.5,293],"width":151.2,"height":94.8,"pitch":0.3251612903225806,"size":0.32802768166089963,"edge":[-75.6,-94.8,75.6,0],"horn":[-75.6,-10.427999999999999],"core":[25.704000000000004,-68.256],"paw":[-58.967999999999996,-1.8960000000000017]},
  {"name":"Charge","src":"rad3","threshold":110,"rect":[5,324,373,294],"pivot":[186.5,290],"width":129.6,"height":100.8,"pitch":0.3550684931506849,"size":0.35244755244755244,"edge":[-64.8,-100.8,64.8,0],"horn":[-64.8,-99.792],"core":[33.696,-59.47200000000001],"paw":[-47.952,-69.55199999999999]},
  {"name":"Cast","src":"rad3","threshold":110,"rect":[383,324,442,270],"pivot":[221,266],"width":158.4,"height":94.8,"pitch":0.3649769585253456,"size":0.3618320610687023,"edge":[-79.2,-94.8,79.2,0],"horn":[-63.36000000000001,-92.904],"core":[41.184000000000005,-55.93200000000001],"paw":[-76.032,-77.736]},
  {"name":"Fire","src":"rad3","threshold":110,"rect":[497,623,494,249],"pivot":[247,245],"width":159.6,"height":80.39999999999999,"pitch":0.32839506172839505,"size":0.33360995850622405,"edge":[-79.8,-80.39999999999999,79.8,0],"horn":[-79.8,-53.063999999999986],"core":[36.708,-56.27999999999999],"paw":[-68.628,-10.452]},
  {"name":"Stomp","src":"rad3","threshold":110,"rect":[830,324,476,261],"pivot":[238,257],"width":157.2,"height":87.6,"pitch":0.33589743589743587,"size":0.34624505928853755,"edge":[-78.6,-87.6,78.6,0],"horn":[-78.6,-56.94],"core":[39.3,-61.31999999999999],"paw":[-61.308,-4.3800000000000034]},
  {"name":"Spread","src":"rad3","threshold":110,"rect":[453,5,380,310],"pivot":[190,306],"width":135.6,"height":110.39999999999999,"pitch":0.36451612903225805,"size":0.36556291390728474,"edge":[-67.8,-110.39999999999999,67.8,0],"horn":[-58.308,-109.29599999999999],"core":[32.544,-62.928000000000004],"paw":[-62.376,-72.86399999999999]},
  {"name":"Clamp","src":"rad3","threshold":110,"rect":[5,623,487,257],"pivot":[243.5,253],"width":156,"height":81.6,"pitch":0.325678496868476,"size":0.32771084337349393,"edge":[-78,-81.6,78,0],"horn":[-78,-31.823999999999998],"core":[40.56,-54.67199999999999],"paw":[-68.64,-19.584]}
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
  {"i":1,"name":"Rivet Pinch","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Metal Spark","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Alloy Cutter","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Steel Fury","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Magnetic Break","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Magnetic Clamp","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Fortify","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support","Renewal","Focus","Amplify","Battery","Accelerate"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];
const takes={};
// Deliberate holds on whole illustrations. Positions always describe the floor contact.
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const active=[1,3,4,5,6,8,9,10,14];
take(1,[0,46,2,94,3,167,9,212,10,262,12,307,14,440,13,526,10,663,17,766,2,944,0],
[103,7,0],[195,-18,4],[303,-69,6,.99],[373,-68,8,1],[442,-66,1,.96],[516,-49,1,.54],[583,-35,13],[679,-9,0],[888,0,0]);
take(2,[0,51,2,106,21,206,22,281,23,522,1,622,3,733,2,901,0],
[120,4,0],[241,-7,0],[325,-4,0],[407,7,0],[580,1,0],[761,0,0]);
take(3,[0,29,2,90,3,146,9,201,11,271,12,386,9,451,10,574,17,717,2,838,0],
[94,7,0],[172,-11,1],[251,-54,10,.84],[317,-69,4,1],[371,-68,4,1],[470,-23,6,.28],[546,-3,0],[716,0,0]);
take(4,[0,40,3,91,18,154,19,227,20,407,17,581,7,666,9,761,2,927,0],
[62,4,0],[110,-5,19],[177,-28,53],[216,-42,48],[290,-66,28,.88],[339,-79,9,1],[396,-76,5,.98],[412,-74,0,.96],[520,-64,0,.45],[668,-17,10],[756,-5,0],[926,0,0]);
take(5,[0,52,2,121,15,181,10,245,11,294,16,404,24,467,17,559,9,634,10,765,3,913,0],
[127,9,0],[189,-13,9],[238,-42,17,.24],[326,-70,20,1],[366,-68,17,1],[414,-64,0,.98],[538,-55,0,.47],[665,-25,11],[758,-6,0],[922,0,0]);
take(6,[0,47,2,127,3,193,10,273,9,427,12,506,10,600,17,686,2,805,0],
[111,5,0],[165,-12,0],[228,-48,10,.5],[304,-69,0,1],[395,-69,0,1],[478,-47,0,.44],[533,-21,8],[611,-4,0],[764,0,0]);
take(7,[0,54,2,136,3,188,25,277,21,417,22,551,21,694,1,814,0],
[137,6,0],[251,-5,0],[391,2,0],[469,-3,0],[655,2,0],[832,0,0]);
take(8,[0,42,2,94,3,151,15,227,10,259,12,311,13,405,16,478,17,589,10,710,9,761,2,916,0],
[107,6,0],[167,-12,1],[256,-48,20,.62],[325,-68,12,1],[387,-69,11,1],[454,-70,3,.95],[498,-63,0,.73],[635,-22,12],[714,-7,0],[897,0,0]);
take(9,[0,28,2,80,3,130,9,175,10,216,11,404,17,501,9,587,10,651,9,723,2,822,0],
[93,9,0],[167,-7,3],[257,-45,17,.5],[311,-75,19,1],[384,-79,18,1],[425,-79,0,.98],[489,-68,0,.6],[611,-32,12],[716,-5,0],[821,0,0]);
take(10,[0,52,2,105,3,161,9,224,11,270,16,319,15,424,25,547,21,645,9,775,2,968,0],
[101,6,0],[166,-9,0],[260,-54,13,.63],[328,-68,0,1],[385,-65,0,1],[510,-52,0,.65],[617,-43,0],[709,-21,6],[763,-7,0],[924,0,0]);
take(11,[0,47,2,129,3,173,18,253,19,302,10,447,23,574,17,727,2,864,0],
[101,7,0],[171,-2,6],[251,-12,23],[326,-24,16],[391,-22,13],[473,-8,0],[806,0,0]);
take(12,[0,58,2,137,3,185,21,258,25,306,22,571,23,742,24,835,17,955,1,1120,0],
[110,6,0],[272,-10,0],[347,-7,0],[409,7,0],[593,-8,0],[748,-1,0],[1044,0,0]);
take(13,[0,38,2,103,3,162,21,245,25,308,1,465,22,576,23,722,17,815,2,974,0],
[128,4,0],[237,-6,0],[334,-3,0],[410,7,0],[586,-5,0],[729,4,0],[873,0,0]);
take(14,[0,29,3,84,18,125,19,207,20,274,16,319,17,492,7,599,3,662,10,809,9,870,2,1049,0],
[48,6,0],[101,-9,29],[171,-28,73],[203,-41,71],[258,-58,55,.39],[306,-67,22,.94],[338,-71,0,1],[452,-74,0,.96],[559,-66,0,.49],[643,-33,4],[723,-15,21],[804,-7,0],[1034,0,0]);
take(15,[0,92,2,208,3,387,21,623,15,842,25,976,23,1176,22,1526,25,1691,21,1842,22,1977,26,2261,23,2416,17,2580,2,2763,21,2981,1,3212,2,3430,0],
[272,4,0],[644,-1,0],[1030,-9,0],[1297,-3,0],[1639,3,0],[1837,-4,0],[2032,-17,0],[2162,-13,0],[2390,5,0],[2730,-5,0],[3114,1,0],[3443,0,0]);
take(16,[0,45,2,132,3,215,4,1004,3,1147,2,1283,0],[234,-5,0],[926,-5,0],[1251,0,0]);
take(17,[5,147,1,236,17,318,7,432,3,544,2,798,0],[105,19,14],[164,15,8],[237,9,0],[310,5,0],[661,0,0]);
take(18,[0,105,2,217,3,359,21,534,1,851,21,982,2,1174,0],[90,-1,0],[765,1,0],[1142,0,0]);
take(19,[0,79,2,146,3,247,18,401,15,528,19,640,10,708,17,824,2,931,6,1510,25,1671,1,1891,21,2133,1,2383,0],
[157,2,0],[247,0,5],[416,-3,33],[474,-4,34],[532,-2,29],[626,1,17],[714,3,0],[907,0,0]);
take(20,[5,155,1,244,2,343,3,502,0,632,2,744,7,1088,3,1255,7,1434,8],
[108,16,11],[142,14,8],[226,12,0],[627,6,0],[761,3,0],[1078,3,0],[1447,-2,0]);
take(21,[0,55,2,123,3,162,21,255,15,313,24,469,22,612,23,784,3,935,2,1131,0],
[118,6,0],[217,-1,0],[307,-9,0],[398,-6,0],[524,0,0],[726,4,0],[1001,0,0]);
take(22,[4,449,3,600,2,760,0],[78,8,0],[252,4,0],[651,0,0]);
function route(t,path){
 let x=0,y=0,d=0;
 for(let j=1;j<path.length;j++){
  const [b,bx,by,bd=0]=path[j],[a,ax,ay,ad=0]=path[j-1];
  if(t>=b){x=bx;y=by;d=bd;continue}
  const q=R(t,a,b);x=mix(ax,bx,q);y=mix(ay,by,q);d=mix(ad,bd,q);break
 }
 return [x,y,d]
}
function sample(i,t,rad=false,signalTaken=25){
 let k=0,dx=0,lift=0,f=0;
 if(!i)k=poseAt([0,472,1,773,0,1500,2,1842,0,2624,1,2910,0,3708,2,4160,0],mod(t,4600));
 else if(t<0){if(i===22)k=4}
 else{
  const q=takes[i];k=poseAt(q.poses,t);[dx,lift,f]=route(t,q.path);
 }
 const z=rad?1.2:1,p=atlas[rad?'rad':'std'][k];
 const x=mix(X+dx,p.width/2+(i===1?89:i===8?96:i===10?103:i===3?106:100),f);
 const y=ground-lift;
 let pt=([a,b])=>[x+a,y+b];
 const [hx,hy]=pt(p.horn),[cx,cy]=pt(p.core),[ax,ay]=pt(p.paw);
 const [fx,fy]=[1,3,6,8,10,14].includes(i)?[ax,ay]:[hx,hy];
 return {i,k,t,rad,p,x,y,z,hx,hy,fx,fy,ax,ay,cx,cy,lift,f,signalTaken:Math.max(0,Math.min(25,Number(signalTaken)||0))}
}

function castImage(g,p,x,y,angle=0,flip=false){
 const [u,v]=p.pivot;
 g.save();g.translate(x,y);if(flip)g.scale(-1,1);if(angle)g.rotate(angle);
 g.drawImage(images[p.src],...p.rect,-u*p.pitch,-v*p.size,p.rect[2]*p.pitch,p.rect[3]*p.size);g.restore()
}
function pool(g,x,y,r,d,a){
 g.save();g.translate(x,y);g.scale(r,d);
 const sh=g.createRadialGradient(0,0,0,0,0,1);
 sh.addColorStop(0,'rgba(0,3,15,'+a+')');sh.addColorStop(.5,'rgba(5,3,21,'+a*.66+')');sh.addColorStop(1,'rgba(5,3,21,0)');
 g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore();
}
function drawBody(g,s,clean=false){
 const {x,y,p,lift,i,t,z}=s;
 if(!clean){
  const settle=i===20?R(t,1350,1460):0;
  pool(g,x+5*z,ground-3,p.width*(.5+settle*.09),z*10,.87-.6*C(lift/38));
  if(lift<4)pool(g,x+7*z,ground-1,p.width*.38,4.8*z,.77-.14*lift);
 }
 castImage(g,p,x,y);
}

const palettes=[
 ['#ffffff','#fff1cc','#ffd282','#ff4c4c','#ae233e','#351536'],
 ['#ffffff','#d9fff5','#69ffbd','#19c2b0','#09786f','#161539']
];
function effects(g,s,under,scenery=false){
 const {i,t,rad,x,y,fx,fy,cx,cy,k,z}=s;
 const [white,hot,light,fire,edge,dark]=palettes[+rad];
 const trim=rad?'#ffe697':'#fff7dd',mist=rad?'#c1dcff':'#fff2bc';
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=sample(i,tn,rad);positions.push([q.x+13,q.cy])}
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

 function bolt(X,Y,U,V,amp,tint,alpha,seed=0){
  if(alpha<.01)return;
  let l=X,h=Y;
  const d=Math.atan2(V-Y,U-X)+PI/2;
  for(let j=1;j<=9;j++){
   let u=j/9,q=amp*sin(u*PI)*(prng(j+seed+Math.floor(t/64)*52)-.5)*2;
   let x=mix(X,U,u)+cos(d)*q,y=mix(Y,V,u)+sin(d)*q;
   join(l,h,x,y,tint,1.15,alpha);ray(l,h,x,y,.53,white,alpha);
   l=x;h=y;
  }
 }
 function motes(fromX,fromY,toX,toY,fraction,total,alpha=1){
  if(fraction<=0||fraction>=1||!total)return;
  for(let j=0;j<total;j++){
   const u=(fraction-j/total*.52)/.51;
   if(u<0||u>1)continue;
   let d=j%2===0?-1:1,tint=j%2===0?'#71fcea':'#ffe486';
   function point(a){return [mix(fromX,toX,a),mix(fromY,toY,a)+d*(j%2===0?36:24)*sin(a*PI)+3*sin(4*PI*a+j)*sin(a*PI)]}
   const [a,b]=point(u),br=alpha*pulse(u,0,.12,.85,1);
   for(let n=0;n<9;n++){let m=Math.max(0,u-.018*n);ray(...point(m),...point(Math.max(0,m-.019)),2.4-.225*n,tint,br*(1-n/9))}
   glow(a,b,9,tint,br*.9);star(a,b,4.3,br,white,.25);ball(a,b,1.9,col(white,br))
  }
 }
 function jaw(sign,position,dy,u,shut,q,a){
  const tint=sign<0?fire:(rad?'#ffb646':'#4cbcff'),rim=sign<0?light:(rad?'#ffefbb':'#9bfcff');
  const blades=g.createLinearGradient(0,-48,0,48);
  for(let [i,c] of [[0,white],[.16,'#a0b1cc'],[.265,'#202539'],[.38,'#45537b'],[.54,'#f4fcff'],[.685,'#748ab6'],[.73,'#303957'],[.91,'#dceaff'],[1,white]])blades.addColorStop(i,c);
  g.save();g.translate(position,dy);g.rotate(.69*(1-u)-.085*shut+.32*q);
  g.scale(sign*1,1);g.translate(59-9*u-41*shut+22*q,0);g.scale(.67+.33*u,.67+.33*u);g.globalAlpha*=a;
  glow(-7,0,34,tint,.54);
  path('M-27 -48 L9 -32 15 -13 21 -9 21 10 15 15 9 32 -27 48 -9 23 -9 -23Z',blades,'#0c1023',2.3);
  path('M-27 -48 L9 -32 12 -24 -4 -26Z M-27 48 L9 32 12 24 -4 26Z',rim,trim,.82);
  path('M-6 -27 L10 -21 14 -12 19 -8 19 8 14 12 10 21 -6 27 0 8 0 -8Z','#27203a',trim,.85);
  path('M-4 -26 L6 -21 12 -11 12 11 6 21 -4 26 2 10 2 -10Z',tint);
  path('M-28 -48 Q-15 -30 -12 -14 L-4 -21Z M-28 48 Q-15 30 -12 14 L-4 21Z',white,rim,.6);
  path('M-12 -20 L-12 20 -6 14 -6 9 -9 6 -9 -6 -6 -9 -6 -14Z',rim,white,.9);
  for(const v of [-1,1]){g.save();g.scale(1,v);path('M10 12 L18 14 9 28 4 27Z',blades,'#101c31',.95);g.restore()}
  ball(8,0,8,dark);ring(8,0,7.4,7.4,trim,1.45);ball(8,0,5.7,tint);path('M4 0L9 -4L9 4Z',white);
  local(0,0,shut,()=>{glow(-9,0,26,rim,.7);spark(-11,0,PI/2,53,1.8,white,1);spark(-11,0,-PI/2,53,1.8,white,1)});
  g.restore()
 }
 function clamp(){
  const r=pulse(t,110,515,952,1330),launch=R(t,950,1310),open=pulse(t,985,1260,2123,2317),shut=.28*R(t,1680,1887)+.72*R(t,1901,2050),q=R(t,2110,2330);
  const tx=mix(187,96,launch),ty=mix(84,101,launch)+sin(launch*PI)*-23;
  const focus=pulse(t,689,1074,1908,2091),charge=pulse(t,588,842,1050,1268);
  const intensity=s.signalTaken/25,send=pulse(t,2260,2441,3007,3200)*intensity;
  const arcTint=rad?'#ffdc6b':'#52c9ff';
  if(under){
   const a=pulse(t,90,500,3000,3660);
   for(let j=0;j<30;j++){
    let v=prng(j+68),u=mod(t*.00047+prng(j+61),1);
    spark(360*v+sin(u*6+j)*6,166-u*138,-1.28,2+3*prng(j),.8,j%3?light:trim,a*sin(u*PI)*.75)
   }
   hold(cx,cy,r,1.25);hold(hx,hy,charge,.95);
   local(x,149,r,()=>{
    for(let j=0;j<3;j++)ring(0,-3*j,75-7*j,14-j,j===1?light:fire,j===1?1.25:.8);
    for(let j=0;j<8;j++){const m=t*.004+j*TAU/8;ring(0,-.5,71,12.5,hot,2,m,m+.39)}
   });
   local(tx,ty,open,()=>{
    glow(0,0,92,fire,.55);
    for(let j=0;j<3;j++){
     const h=t*.002+j*TAU/3,r=65-j*3-18*shut;
     ring(0,0,r,r,light,.9,h,h+1.81);ring(0,0,r-4,r-4,trim,2.7,h+.88,h+1.52);
     for(let l=0;l<10;l++){let v=h+l*.19;ray((r-1)*cos(v),(r-1)*sin(v),(r+(l%2?1:4))*cos(v),(r+(l%2?1:4))*sin(v),1,hot,.9)}
    }
    for(let d of [-1,1])for(let j=0;j<3;j++){
     let rw=(70-j*5)+3*sin(j+t*.008)-24*shut;
     ring(0,d*4,rw,31+12*j, d===1?arcTint:light,1.1,j*.27+d*PI,j*.29+d*PI+2.53);
    }
   });
   if(focus>0)for(let d of [-1,1]){
    const [ax,ay]=[x-32,y-35];
    bolt(ax,ay,tx,ty+d*(34-19*shut),9+7*shut,d>0?light:arcTint,.82*focus,35*d);
    ray(ax,ay,tx,ty+d*(34-19*shut),5,fire,.24*focus);
   }
   if(open>0)blastRing(96,151,1282,1.06);
   if(send>0)glow(cx,cy,56,aqua,.69*send);
  }else{
   gleam(cx,cy,.7*r,1.1);
   gleam(hx,hy,charge,1.26);
   if(charge>.01){
    glow(hx,hy,25,light,.7*charge);ball(hx,hy,4*charge,white);
    for(let d of [-1,1]){const ang=t*.006+(d===1?0:PI);ring(hx,hy,7+charge*5,7+charge*5,d===1?arcTint:light,1.3,ang,ang+2)}
   }
   if(open>.01)for(let d of [-1,1])jaw(d,tx,ty,launch,shut,q,open);
   const pull=pulse(t,1310,1599,2020,2122);
   if(pull>0)for(let d of [-1,1]){
    for(let j=0;j<4;j++){
     const u=mod(t*.0024+j*.25,1);
     local(96+d*(84-20*u-38*shut),101,pull*sin(u*PI),()=>{
      if(d<0)g.scale(-1,1);path('M0 0L8 -7 6 0 8 7Z',hot)
     },.9)
    }
   }
   const b=pulse(t,2025,2064,2080,2261);gleam(96,99,b,2.6);
   if(b>.001){glow(96,99,59,light,b);star(96,100,63*b,b,white,.05);star(96,100,26,b,hot,.8)}
   if(intensity>0){
    motes(96,99,cx,cy,(t-2274)/855,Math.ceil(s.signalTaken/3));
    const a=pulse(t,2510,2810,3086,3320)*Math.sqrt(intensity);
    glow(cx,cy,19,aqua,a*.8);gleam(cx,cy,a,1.5);
    if(a>0)ring(cx,cy,7+R(t,2910,3244)*18,7+R(t,2910,3244)*18,col(aqua,a),1.25);
   }
  }
  hit(96,100,2050,1.79);
  if(t>2050&&t<2570){
   if(under)blastRing(96,150,2050,1.54);
   else{
    const f=(t-2050)/520;
    for(let j=0;j<19;j++){
     const d=j*2.4,r=(.6+.56*prng(j+86))*(1-(1-f)**3)*76;
     local(96+r*cos(d),100+r*sin(d)*.83+f*f*30,1-f,()=>{
      path('M-6 -2 L5 0 -1 3Z',j%3?light:arcTint,white,.75);path('M-6 -2 L5 0 0 1Z',white)
     },(1-.7*f)*(.49+prng(j+40)),d+f*4)
    }
   }
  }
 }
 if(i===15){clamp();return}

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
 if(i===0){
  if(!under){
   const a=mod(t,4600),u=R(a,874,1407);
   gleam(hx+z*31*(1-u),hy+z*4*(1-u),sin(u*PI)*.87,.68);
   if(rad)gleam(cx,cy,.66*(pulse(a,1492,1734,1740,1953)+pulse(a,3832,3970,3992,4170)),.8)
  }return;
 }
 if(active.includes(i)){
  const m=sample(i,340,rad),slam=i===4||i===14;
  const U=i===8?(rad?111:119):m.fx,V=i===8?(rad?92:114):m.fy;
  const energy=({1:1.03,3:.77,4:1.26,5:1.3,6:.74,8:1.07,9:.95,10:1.2,14:1.47})[i];
  wind(slam?174:109,345,i===9?1.35:energy,i===9?186:126);
  if(!under){
   gleam(fx,fy,pulse(t,57,132,207,331),.84);
   if(rad)gleam(cx,cy,pulse(t,64,138,188,265),.8);
  }
  hit(U,V,340,energy);
  if(i===1&&!under){
   for(let d of [-1,1])slash(U-3,V+d*7,340,.10+d*.44,.69,d===1);
   local(U,V,pulse(t,230,291,350,472),()=>{
    for(let d of [-1,1]){
     g.save();g.scale(1,d);g.translate(0,17*(1-R(t,268,341)));path('M-21 5Q-6 24 17 7L10 7Q-6 14 -21 5Z',light,trim,.98);g.restore();
    }
   })
  }
  if(i===3&&!under)spark(U,V,PI,60,1.3,hot,pulse(t,290,337,345,455));
  if(slam){
   if(under){
    blastRing(X,150,73,.64);blastRing(105,150,340,i===14?1.6:1.14);
    if(i===14)blastRing(99,148,435,1.2)
   }
   splitFloor(106,151,340,i===14?1.34:1);fragments(105,132,348,energy);
   if(!under&&i===14){
    let f=R(t,312,540),a=pulse(t,299,345,358,566);
    for(let j=0;j<8;j++){
     const n=prng(j+50),xx=110+(j%2?1:-1)*(11+f*64*n);
     spark(xx,145-(17+34*n)*f,-PI/2+n-.5,(44+25*n)*(1-.54*f),2.3*n+.9,j%3?light:hot,a)
    }
   }
  }
  if(i===5){hold(hx,hy,pulse(t,5,115,142,215),.71);splitGuard(U,V-9,340,.96);splitFloor(U,150,353);if(!under)slash(U,V,340,-.46,1.02)}
  if(i===6&&!under){
   for(let n=0;n<3;n++)ripple(U,V,340+111*n,.73,.98,n%2?aqua:light,287);
   gleam(cx,cy,pulse(t,609,699,771,891),.86)
  }
  if(i===8&&!under){
   slash(U,V,334,.89,1.11);slash(U,V-4,407,-.5,.93,true);fragments(U,V,408,.77,7)
  }
  if(i===9){
   if(!under){slash(U,V,340,.35,1.1);gleam(U,V,pulse(t,256,331,380,462),1.76)}
   if(under){
    for(let j=0;j<6;j++)spark(100+j*29,98+20*sin(j*4.5),PI,84,1.1,j%2?hot:light,pulse(t,136+13*j,260,352,461));
    blastRing(136,150,419,.74)
   }
  }
  if(i===10){
   splitGuard(U+1,V,340,1.04);
   if(!under){
    slash(U,V,340,-1,1.14);slash(U-1,V+1,424,1.43,.92,true);
    gleam(cx,cy,pulse(t,501,603,762,917),1.11);
   }else{
    let q=R(t,518,878),a=sin(q*PI);
    for(let j=0;j<7;j++)spark(x+17*j-49,148-83*q*(.55+prng(j+3)*.58),-PI/2,31,1.55,j%2?hot:light,a)
   }
  }
  return;
 }
 if([2,7,11,12,13,21].includes(i)){
  let isWave=i===7||i===11,isJam=i===21,isBreak=i===12;
  let U=isJam?97:105,V=isJam?91:99;
  const u=R(t,158,340),charge=pulse(t,47,161,205,345),amp=i===2?.67:isBreak?1.09:i===13?.96:.78;
  const p=sample(i,211,rad),sx=p.hx,sy=p.hy;
  hold(hx,hy,charge,amp);
  if(!under)gleam(hx,hy,charge,amp);
  hit(U,V,340,amp*1.15);
  if(!under){
   function boltShot(time,weight,vertical,color){
    let v=(t-time+166)/166;
    if(v<0||v>1.25)return;
    const w=C(v),c=sample(i,time-166,rad);
    const a=pulse(v,0,.22,.95,1.25),xx=mix(c.hx,U,w),yy=mix(c.hy,V+vertical,w)-11*sin(w*PI);
    glow(xx,yy,20*weight,color,.76*a);
    for(let n=0;n<8;n++){
     let f=C(v-n*.044),x=mix(c.hx,U,f),y=mix(c.hy,V+vertical,f)-11*sin(f*PI);
     ball(x,y,4.4*weight*(1-n/8),col(color,a*(1-n/8)));
    }
    if(isWave)local(xx,yy,a,()=>{
     ring(0,0,5,15,color,2.65);ring(-2,0,5,17,white,1)
    },weight,.08);
    else spark(xx,yy,Math.PI-.13,16*weight,3.5*weight,white,a);
    star(xx,yy,6*weight,a,hot,.27);
   }
   if(i===2){
    boltShot(340,1.08,0,light);
    const a=pulse(t,189,288,366,517);
    bolt(hx,hy,mix(hx,U,u),mix(hy,V,u),10,light,a,5);
    for(let j=0;j<4;j++){
     const v=j*PI/2+.6;
     bolt(U,V,U+31*cos(v),V+30*sin(v),9,j%2?light:trim,pulse(t,340,366,418,637),9*j)
    }
    fragments(U,V,340,.77,8);gleam(U,V,pulse(t,548,608,618,725),.47)
   }
   if(isWave)for(let n=0;n<3;n++){
    let at=340+(i===7?122:83)*n,clr=n%2?trim:light;
    boltShot(at,i===7?1.3:1,i===7?0:n===0?0:n===1?-14:14,clr);
    ripple(U,V,at,i===7?1.23:.9,i===7?.81:.99,clr,i===7?410:297);
    if(i===11&&n)gust(U,V+(n===1?-14:14),(t-at)/252,.65,8)
   }
   if(isBreak){
    for(const d of [-1,1]){
     let clr=d===1?light:(rad?'#ffc55b':'#82ddff');
     bolt(hx,hy,mix(hx,U,u),mix(hy,V+d*11,u),13,clr,pulse(t,164,259,408,557),d*45);
     const stage=R(t,132,340);
     local(U+d*(35-26*stage),V,pulse(t,132,283,350,502),()=>{
      if(d<0)g.scale(-1,1);path('M-3 -39L14 -21 14 16 -3 39 5 14 5 -16Z',clr,white,1)
     },1,.29*(1-stage))
    }
    splitGuard(U,V,340,1.28);ripple(U,V,347,1.44,.95,fire,538);slash(U,V,402,-.92,1.24)
   }
   if(i===13){
    const a=pulse(t,112,277,344,510);
    for(let d of [-1,1]){
     let q=mix(hx,U,u);
     for(let n=1;n<=20;n++){
      let p=mix(hx,q,(n-1)/20),r=mix(hx,q,n/20),v=f=>mix(hy,V,f/20)+sin(f*PI/20)*sin(t*.014+f*.51)*14*d;
      ray(p,v(n-1),r,v(n),2,d<0?light:hot,a)
     }
    }
    for(let j=0;j<3;j++)ripple(U,V,340+j*71,1.42-j*.16,1,j%2?trim:light,465);
    gust(U,V,(t-350)/453,1.43,19)
   }
   if(isJam){
    let v=pulse(t,148,306,501,729),end=mix(hx,U,u);
    for(let j=0;j<29;j++){
     const xx=mix(hx,end,j/28),yy=mix(hy,V,j/28),d=1+u*(2+12*prng(j+Math.floor(t/69)))*sin(PI*j/28);
     ray(xx,yy-d,xx,yy+d,1.7,j%3?light:hot,v*.9)
    }
    bolt(hx,hy,end,mix(hy,V,u),6,light,v*.84);
    local(U,43,pulse(t,311,449,887,1069),()=>{
     glow(0,0,25,fire,.63);ball(0,0,16,'#0a1726');ring(0,0,16,16,light,1.42);
     for(let j=0;j<4;j++){
      let ok=t<464+j*65,hh=5+j*3;
      ray(-7+j*4.5,7,-7+j*4.5,7-hh,2.8,ok?white:'#8e90aa',1)
     }
     ray(-12,-12,12,12,5,dark,R(t,389,581));ray(-12,-12,12,12,2.7,'#ff5f6a',R(t,389,581))
    });
    for(let n=0;n<5;n++)gust(U,53,(t-470-n*69)/220,.49,4)
   }
  }
  if(i===13&&under)blastRing(U,150,346);
  return;
 }
 if(i===16||i===22){
  const block=i===22;
  const a=block?1-R(t,248,588):pulse(t,105,310,944,1172);
  const xx=x-57*z,yy=y-36*z;
  if(under){
   glow(xx,yy,39,fire,a*.48);
   if(block){
    const q=R(t,-206,0);
    spark(xx-99*(1-q),yy-35*(1-q),.30,63,2.7,hot,pulse(t,-213,-96,0,73))
   }
  }else{
   local(xx,yy,a,()=>{
    g.scale(.42+.11*a,1);
    const d='M0 -45L31 -29 29 12 14 36 0 47 -14 36 -29 12 -31 -29Z';
    path(d,col(fire,.22),light,2.15);
    g.save();g.scale(.86,.87);path(d,null,white,1.54);g.restore();
    for(let j=-1;j<=1;j++)path('M-19 '+(j*12+2)+'l19 -9 19 9 0 4 -19 -8 -19 8Z',light);
    star(1,-44,6,.95,white);star(0,47,4,.85,white)
   },z*(.83+.17*a),.1);
   gleam(cx,cy,pulse(t,block?-92:673,block?9:732,block?55:796,block?181:924),.87);
  }
  if(block)hit(X-67*z,yy,0,.89);else if(!under)ripple(xx,yy,288,1.02,.46,hot,400);
  return
 }
 if(i===17||i===20){
  const xx=X-25*z,Y=113;
  if(!under&&t<0){
   let u=R(t,-218,0);
   spark(xx-97*(1-u),Y-38*(1-u),.29,59,2.1,hot,sin(u*PI))
  }
  hit(xx,Y,0,1);fragments(xx,Y,0,.72,9);
  if(i===17){if(under)blastRing(x,150,235,.73)}
  else{
   if(under){blastRing(x-12,150,738,.52);blastRing(x+3,150,1444,.85)}
   if(!under){
    const a=pulse(t,334,373,413,605)+.65*pulse(t,671,762,786,845);
    bolt(cx,cy,cx-21,cy+21,4,light,a,11);
    gleam(cx,cy,a,.7);
    if(t>1400){
     gust(x-15,145,(t-1451)/356,.51,7);
     for(let n=0;n<2;n++)gleam(cx,cy,.56*pulse(t-227*n,1801,1875,1881,1981),.56-n*.19)
    }
   }
  }
  return
 }
 if(i===18){
  let a=pulse(t,107,400,889,1241);
  if(under){
   glow(x,116,67,'#00d5a2',a*.53);
   for(let j=0;j<3;j++){
    let f=mod(t/698+j/3,1);
    ring(x,149-f*f*74,58-f*7,9,col(aqua,a*(1-f)),1.5)
   }
  }else{
   for(let j=0;j<11;j++){
    let v=prng(j+68),u=mod(t/795+prng(j+41),1);
    let U=x+(v-.5)*140,V=150-u*97;
    let q=a*sin(u*PI);
    if(j%2===0)local(U,V,q,()=>{
     glow(0,0,13,aqua,.7);
     path('M-1.4 -5L1.4 -5L1.4 -1.4L5 -1.4L5 1.4L1.4 1.4L1.4 5L-1.4 5L-1.4 1.4L-5 1.4L-5 -1.4L-1.4 -1.4Z',aqua,white,.64)
    },.62+.55*v);
    else star(U,V,4.2,q,white,.1)
   }
   glow(cx,cy,21,aqua,a*.57);gleam(cx,cy,pulse(t,399,647,758,942),.79)
  }
  return
 }
 if(i===19){
  const a=pulse(t,710,984,1552,2202);
  if(under){
   blastRing(X,151,245,.61);blastRing(X,151,711,1.15);
   local(X,109,a,()=>{
    glow(0,0,77,fire,.57);
    for(let j=0;j<11;j++){
     let th=(j/10)*PI+PI;
     spark(68*cos(th),68*sin(th),th,38+17*prng(j+3),1.36,j%2?trim:light,.76);
    }
   })
  }else{
   for(let j=0;j<17;j++){
    let f=mod(t*.001+prng(j),1);
    star(x+81*cos(j*2.4),148-f*105,2+3*prng(j+37),a*sin(f*PI),j%2?white:light,j*.32+f)
   }
   gleam(hx,hy,pulse(t,925,1155,1212,1429),1.13);gleam(cx,cy,pulse(t,1541,1710,1777,1947),.98);
  }
 }
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

function scenery(g,{i,t,rad}){
 if(i!==15||!images.sky)return;
 const ac=pulse(t,30,510,3191,3810);
 if(ac>0){g.save();g.globalAlpha=ac;g.drawImage(images.sky,0,-3,360,203);
 const grad=g.createLinearGradient(0,170,0,200);grad.addColorStop(0,'#10192a00');grad.addColorStop(1,'#10192a');g.fillStyle=grad;g.fillRect(0,169,360,32);g.restore()}
}
// The battle clock includes the lead-in. Internal effect samples use local action time.
function frame(i,ms,rad,signalTaken){
 const state=sample(i,ms-actions[i].pre,rad,signalTaken);
 state.pose=state.p.name;
 return state;
}
return {X,ground,actions,sample:frame,drawBody,effects,scenery};
});
