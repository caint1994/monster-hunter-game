// Knockturn • Standard and Radiant battle animation
window.ScanbornRemakes.register('Knockturn',function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Guard stance","rect":[0,0,274,312],"pad":5,"width":90.41033374860665,"height":106,"ink":90.41033374860665,"hand":[-33.45182348698446,-75.25999999999999],"rear":[-1.8082066749721346,-75.25999999999999],"mouth":[-14.46565339977706,-76.32]},
  {"src":"std1","name":"Heel lift","rect":[274,0,290,319],"pad":5,"width":92.19255663430421,"height":106,"ink":92.19255663430421,"hand":[-34.111245954692556,-72.08],"rear":[0,-72.08],"mouth":[-16.594660194174757,-79.5]},
  {"src":"std1","name":"Low bounce","rect":[564,0,264,288],"pad":5,"width":91.75312047182042,"height":99,"ink":91.75312047182042,"hand":[-44.0414978264738,-61.38],"rear":[-6.4227184330274305,-63.36],"mouth":[-23.85581132267331,-65.33999999999999]},
  {"src":"std1","name":"Feint","rect":[828,0,304,309],"pad":5,"width":102.78376811594204,"height":104,"ink":102.78376811594204,"hand":[-50.3640463768116,-69.67999999999999],"rear":[6.167026086956528,-70.72],"mouth":[-12.334052173913044,-70.72]},
  {"src":"std1","name":"Step in","rect":[0,319,248,315],"pad":5,"width":81.99370318097927,"height":105,"ink":81.99370318097927,"hand":[-40.17691455867984,-71.39999999999999],"rear":[-5.739559222668549,-72.44999999999999],"mouth":[-21.31836282705461,-73.5]},
  {"src":"std1","name":"Dash","rect":[248,319,307,278],"pad":5,"width":103.28380158033363,"height":91,"ink":103.28380158033363,"hand":[-44.41203467954346,-56.42],"rear":[-8.262704126426692,-58.24],"mouth":[-22.722436347673398,-59.15]},
  {"src":"std1","name":"Shuffle back","rect":[555,319,237,318],"pad":5,"width":75.3956430666108,"height":104,"ink":75.3956430666108,"hand":[-36.94386510263929,-71.75999999999999],"rear":[-4.523738583996648,-73.84],"mouth":[-19.602867197318808,-74.88]},
  {"src":"std1","name":"Weave","rect":[792,319,279,255],"pad":5,"width":91.29667867146858,"height":83,"ink":91.29667867146858,"hand":[-35.60570468187275,-44.82],"rear":[-6.390767507002802,-44.82],"mouth":[-20.99823609443777,-46.480000000000004]},
  {"src":"std1","name":"High guard","rect":[0,637,273,324],"pad":5,"width":83.89353406678248,"height":104,"ink":83.89353406678248,"hand":[-26.845930901370394,-76.96],"rear":[-3.3557413626712975,-76.96],"mouth":[-13.422965450685195,-62.4]},
  {"src":"std1","name":"Guard recoil","rect":[273,637,341,321],"pad":5,"width":107.21442728374888,"height":99,"ink":107.21442728374888,"hand":[-17.154308365399817,-71.28],"rear":[3.216432818512469,-65.33999999999999],"mouth":[1.0721442728374897,-70.28999999999999]},
  {"src":"std1","name":"Parry","rect":[614,637,315,318],"pad":5,"width":102.49837662337661,"height":103,"ink":102.49837662337661,"hand":[-50.22420454545454,-49.44],"rear":[12.299805194805193,-71.07],"mouth":[-3.074951298701301,-70.03999999999999]},
  {"src":"std1","name":"Rear wind-up","rect":[929,637,282,312],"pad":5,"width":93.05820571192052,"height":105,"ink":93.05820571192052,"hand":[-36.29270022764901,-60.900000000000006],"rear":[15.819894971026493,-89.25],"mouth":[-21.403387313741717,-69.3]},
  {"src":"std2","name":"Quick jab","rect":[0,0,306,307],"pad":5,"width":97.35913357317467,"height":103,"ink":97.35913357317467,"hand":[-47.70597545085559,-63.86],"rear":[5.841548014390486,-63.86],"mouth":[-11.68309602878096,-66.95]},
  {"src":"std2","name":"Full extension","rect":[306,0,348,304],"pad":5,"width":113.79698637134035,"height":100,"ink":113.79698637134035,"hand":[-55.760523321956775,-62],"rear":[12.517668500847437,-65],"mouth":[-5.689849318567016,-65]},
  {"src":"std2","name":"Body shot","rect":[654,0,345,254],"pad":5,"width":113.04480595516895,"height":83,"ink":113.04480595516895,"hand":[-55.39195491803279,-35.690000000000005],"rear":[10.174032535965202,-47.31],"mouth":[-13.565376714620275,-42.33]},
  {"src":"std2","name":"Rear cross","rect":[999,0,322,304],"pad":5,"width":108.46382828993667,"height":102,"ink":108.46382828993667,"hand":[-53.147275862068966,-66.3],"rear":[19.523489092188605,-63.24],"mouth":[-10.846382828993665,-70.38]},
  {"src":"std2","name":"Hook","rect":[0,307,302,301],"pad":5,"width":98.29244351831542,"height":99,"ink":98.29244351831542,"hand":[-48.163297323974554,-59.4],"rear":[14.743866527747315,-57.42000000000001],"mouth":[-8.84631991664839,-65.33999999999999]},
  {"src":"std2","name":"Dip","rect":[302,307,253,285],"pad":5,"width":88.24422498364945,"height":98,"ink":88.24422498364945,"hand":[-39.70990124264225,-54.88],"rear":[17.648844996729885,-42.14000000000001],"mouth":[-14.11907599738391,-59.78]},
  {"src":"std2","name":"Rising uppercut","rect":[555,307,266,293],"pad":5,"width":97.72497902737881,"height":105,"ink":97.72497902737881,"hand":[-43.97624056232046,-78.75],"rear":[9.772497902737879,-60.900000000000006],"mouth":[-12.704247273559245,-74.55]},
  {"src":"std2","name":"Flying uppercut","rect":[821,307,265,320],"pad":5,"width":91.86792744512007,"height":114,"ink":91.86792744512007,"hand":[-34.90981242914563,-106.02],"rear":[6.4307549211584005,-70.67999999999999],"mouth":[-3.674717097804801,-86.64]},
  {"src":"std2","name":"Overhand wind-up","rect":[0,627,249,340],"pad":5,"width":82.88631978953522,"height":114,"ink":82.88631978953522,"hand":[-13.261811166325634,-106.02],"rear":[4.144315989476765,-70.67999999999999],"mouth":[-6.630905583162819,-78.66]},
  {"src":"std2","name":"Overhand slam","rect":[249,627,346,269],"pad":5,"width":109.54174992112735,"height":85,"ink":109.54174992112735,"hand":[-53.6754574613524,-22.950000000000003],"rear":[4.381669996845098,-46.75000000000001],"mouth":[-21.90834998422547,-48.45]},
  {"src":"std2","name":"Flying straight","rect":[595,627,392,224],"pad":5,"width":122.32677197915805,"height":73,"ink":122.32677197915805,"hand":[-59.94011826978745,-37.230000000000004],"rear":[9.78614175833264,-40.88],"mouth":[-22.01881895624845,-41.61000000000001]},
  {"src":"std2","name":"Ground smash","rect":[987,627,319,250],"pad":5,"width":108.50944148936169,"height":79,"ink":108.50944148936169,"hand":[-53.16962632978723,-9.48],"rear":[13.021132978723402,-42.660000000000004],"mouth":[-15.191321808510638,-40.29]},
  {"src":"std3","name":"Gather","rect":[0,0,262,295],"pad":5,"width":89.51249145591251,"height":103,"ink":89.51249145591251,"hand":[-30.43424709501025,-58.71000000000001],"rear":[-6.265874401913877,-58.71000000000001],"mouth":[-15.217123547505125,-66.95]},
  {"src":"std3","name":"Inhale","rect":[262,0,279,298],"pad":5,"width":99.86421009771986,"height":108,"ink":99.86421009771986,"hand":[-48.93346294788273,-59.400000000000006],"rear":[22.968768322475565,-58.32000000000001],"mouth":[-18.974199918566775,-85.32000000000001]},
  {"src":"std3","name":"Mouth shot","rect":[541,0,277,295],"pad":5,"width":94.40698280354351,"height":105,"ink":94.40698280354351,"hand":[-44.37128191766545,-45.150000000000006],"rear":[29.266164669098494,-46.199999999999996],"mouth":[-18.881396560708705,-78.75]},
  {"src":"std3","name":"Sustained roar","rect":[818,0,298,293],"pad":5,"width":111.4871489678259,"height":104,"ink":111.4871489678259,"hand":[-52.39896001487817,-61.36000000000001],"rear":[36.790759159382546,-58.24000000000001],"mouth":[-12.263586386460847,-87.36]},
  {"src":"std3","name":"Recoil","rect":[0,298,308,293],"pad":5,"width":107.11574654558811,"height":101,"ink":107.11574654558811,"hand":[-52.48671580733817,-65.65],"rear":[22.4943067745735,-50.5],"mouth":[-4.284629861823523,-82.82000000000001]},
  {"src":"std3","name":"Winded","rect":[308,298,247,288],"pad":5,"width":79.86699982574494,"height":93,"ink":79.86699982574494,"hand":[-20.765419954693684,-40.919999999999995],"rear":[-0.7986699982574501,-40.919999999999995],"mouth":[-19.966749956436235,-46.5]},
  {"src":"std3","name":"Exhausted","rect":[555,298,243,284],"pad":5,"width":75.0565433670156,"height":89,"ink":75.0565433670156,"hand":[-24.768659311115147,-22.25],"rear":[3.752827168350784,-21.36],"mouth":[-17.263004974413587,-45.39]},
  {"src":"std3","name":"Buckling","rect":[798,298,285,259],"pad":5,"width":82.84304014476879,"height":78,"ink":82.84304014476879,"hand":[-34.79407686080289,-6.239999999999997],"rear":[-2.485291204343066,-31.200000000000003],"mouth":[-19.882329634744508,-28.86]},
  {"src":"std3","name":"Kneeling","rect":[0,591,272,234],"pad":5,"width":79.89253419452888,"height":71,"ink":79.89253419452888,"hand":[-39.14734175531915,-8.52],"rear":[-0.7989253419452895,-7.809999999999999],"mouth":[-18.375282864741642,-25.56]},
  {"src":"std3","name":"Salute","rect":[272,591,274,327],"pad":5,"width":96.83422014135687,"height":115,"ink":96.83422014135687,"hand":[-35.82866145230204,-105.80000000000001],"rear":[10.651764215549253,-67.85000000000001],"mouth":[-11.620106416962823,-80.5]},
  {"src":"std3","name":"Victory leap","rect":[546,591,255,333],"pad":5,"width":88.98861232872513,"height":111,"ink":88.98861232872513,"hand":[-43.60442004107531,-102.12],"rear":[23.137039205468533,-96.57],"mouth":[-14.238177972596018,-82.14]},
  {"src":"std3","name":"Champion","rect":[801,591,297,322],"pad":5,"width":105.65953267162945,"height":118,"ink":105.65953267162945,"hand":[-42.263813068651785,-108.56],"rear":[27.471478494623657,-107.38000000000001],"mouth":[-11.622548593879237,-84.96]}
],rad:[
  {"src":"rad1","name":"Guard stance","rect":[0,0,262,313],"pad":5,"width":108.49240049832797,"height":127.19999999999999,"ink":108.49240049832797,"hand":[-40.14218818438135,-87.76799999999999],"rear":[2.1698480099665614,-87.76799999999999],"mouth":[-14.104012064782637,-90.31199999999998]},
  {"src":"rad1","name":"Heel lift","rect":[262,0,265,316],"pad":5,"width":110.63106796116504,"height":127.19999999999999,"ink":110.63106796116504,"hand":[-47.571359223300966,-86.49599999999998],"rear":[1.1063106796116515,-90.31199999999998],"mouth":[-18.807281553398056,-97.94399999999999]},
  {"src":"rad1","name":"Low bounce","rect":[527,0,276,293],"pad":5,"width":110.1037445661845,"height":118.8,"ink":110.1037445661845,"hand":[-47.344610163459336,-76.032],"rear":[-5.505187228309224,-73.65599999999999],"mouth":[-25.323861250222432,-78.40799999999999]},
  {"src":"rad1","name":"Feint","rect":[803,0,308,310],"pad":5,"width":123.34052173913044,"height":124.8,"ink":123.34052173913044,"hand":[-60.43685565217391,-82.368],"rear":[7.4004313043478325,-83.61599999999999],"mouth":[-16.034267826086957,-86.112]},
  {"src":"rad1","name":"Step in","rect":[0,316,246,312],"pad":5,"width":98.39244381717512,"height":126,"ink":98.39244381717512,"hand":[-43.29267527955705,-86.94],"rear":[-1.9678488763435042,-89.46],"mouth":[-21.646337639778523,-94.5]},
  {"src":"rad1","name":"Dash","rect":[246,316,326,282],"pad":5,"width":123.94056189640035,"height":109.2,"ink":123.94056189640035,"hand":[-54.53384723441616,-60.06000000000001],"rear":[-13.633461808604038,-68.796],"mouth":[-30.98514047410009,-66.612]},
  {"src":"rad1","name":"Shuffle back","rect":[572,316,231,320],"pad":5,"width":90.47477167993296,"height":124.8,"ink":90.47477167993296,"hand":[-43.427890406367816,-87.36],"rear":[-3.6189908671973163,-87.36],"mouth":[-18.094954335986593,-92.352]},
  {"src":"rad1","name":"Weave","rect":[803,316,291,265],"pad":5,"width":109.5560144057623,"height":99.6,"ink":109.5560144057623,"hand":[-41.631285474189674,-59.75999999999999],"rear":[-13.146721728691475,-53.784],"mouth":[-21.911202881152462,-61.751999999999995]},
  {"src":"rad1","name":"High guard","rect":[0,636,266,340],"pad":5,"width":100.67224088013897,"height":124.8,"ink":100.67224088013897,"hand":[-35.23528430804864,-92.352],"rear":[-4.026889635205557,-92.352],"mouth":[-14.094113723219458,-77.376]},
  {"src":"rad1","name":"Guard recoil","rect":[266,636,346,315],"pad":5,"width":128.65731274049864,"height":118.8,"ink":128.65731274049864,"hand":[-24.444889420694743,-83.16],"rear":[2.5731462548099753,-74.844],"mouth":[3.8597193822149625,-84.348]},
  {"src":"rad1","name":"Parry","rect":[612,636,328,328],"pad":5,"width":122.99805194805194,"height":123.6,"ink":122.99805194805194,"hand":[-60.26904545454545,-56.855999999999995],"rear":[12.299805194805192,-81.576],"mouth":[-3.6899415584415616,-85.28399999999999]},
  {"src":"rad1","name":"Rear wind-up","rect":[940,636,289,330],"pad":5,"width":111.66984685430462,"height":126,"ink":111.66984685430462,"hand":[-40.201144867549665,-75.6],"rear":[16.750477028145696,-98.28],"mouth":[-22.333969370860927,-85.67999999999999]},
  {"src":"rad2","name":"Quick jab","rect":[0,0,271,302],"pad":5,"width":116.8309602878096,"height":123.6,"ink":116.8309602878096,"hand":[-57.247170541026705,-77.868],"rear":[9.346476823024764,-77.868],"mouth":[-14.019715234537152,-79.104]},
  {"src":"rad2","name":"Full extension","rect":[271,0,340,303],"pad":5,"width":136.5563836456084,"height":120,"ink":136.5563836456084,"hand":[-66.91262798634811,-75.6],"rear":[19.11789371038518,-78],"mouth":[-8.193383018736505,-76.8]},
  {"src":"rad2","name":"Body shot","rect":[611,0,341,255],"pad":5,"width":135.65376714620274,"height":99.6,"ink":135.65376714620274,"hand":[-66.47034590163933,-43.82399999999999],"rear":[16.278452057544328,-53.784],"mouth":[-12.20883904315825,-53.784]},
  {"src":"rad2","name":"Rear cross","rect":[952,0,319,300],"pad":5,"width":130.156593947924,"height":122.39999999999999,"ink":130.156593947924,"hand":[-63.77673103448276,-82.00799999999998],"rear":[26.031318789584795,-77.112],"mouth":[-10.412527515833922,-85.67999999999999]},
  {"src":"rad2","name":"Hook","rect":[0,303,287,292],"pad":5,"width":117.9509322219785,"height":118.8,"ink":117.9509322219785,"hand":[-57.795956788769466,-81.972],"rear":[16.51313051107699,-76.032],"mouth":[-9.436074577758282,-83.16]},
  {"src":"rad2","name":"Dip","rect":[287,303,265,288],"pad":5,"width":105.89306998037934,"height":117.6,"ink":105.89306998037934,"hand":[-44.47508939175932,-41.16],"rear":[12.70716839764552,-72.91199999999999],"mouth":[-20.119683296272076,-71.73599999999999]},
  {"src":"rad2","name":"Rising uppercut","rect":[552,303,276,288],"pad":5,"width":117.26997483285456,"height":126,"ink":117.26997483285456,"hand":[-55.11688817144164,-99.54],"rear":[16.41779647659964,-76.86],"mouth":[-11.726997483285453,-94.5]},
  {"src":"rad2","name":"Flying uppercut","rect":[828,303,257,323],"pad":5,"width":110.24151293414408,"height":136.79999999999998,"ink":110.24151293414408,"hand":[-52.91592620838916,-124.48799999999999],"rear":[12.126566422755849,-87.55199999999999],"mouth":[-9.92173616407297,-99.86399999999999]},
  {"src":"rad2","name":"Overhand wind-up","rect":[0,626,237,321],"pad":5,"width":99.46358374744226,"height":136.79999999999998,"ink":99.46358374744226,"hand":[-42.76934101140017,-127.22399999999998],"rear":[3.9785433498976936,-91.65599999999998],"mouth":[-14.919537562116341,-97.12799999999999]},
  {"src":"rad2","name":"Overhand slam","rect":[237,626,339,267],"pad":5,"width":131.4500999053528,"height":102,"ink":131.4500999053528,"hand":[-64.41054895362286,-29.580000000000005],"rear":[10.516007992428218,-67.32],"mouth":[-22.346516983909975,-62.22]},
  {"src":"rad2","name":"Flying straight","rect":[576,626,364,236],"pad":5,"width":146.79212637498966,"height":87.6,"ink":146.79212637498966,"hand":[-71.92814192374493,-53.43599999999999],"rear":[10.275448846249269,-55.187999999999995],"mouth":[-14.679212637498964,-53.43599999999999]},
  {"src":"rad2","name":"Ground smash","rect":[940,626,353,245],"pad":5,"width":130.21132978723404,"height":94.8,"ink":130.21132978723404,"hand":[-63.80355159574468,-9.479999999999997],"rear":[9.114793085106376,-56.879999999999995],"mouth":[-16.927472872340424,-46.452]},
  {"src":"rad3","name":"Gather","rect":[0,0,273,318],"pad":5,"width":107.414989747095,"height":123.6,"ink":107.414989747095,"hand":[-32.2244969241285,-69.21600000000001],"rear":[-3.222449692412853,-69.21600000000001],"mouth":[-15.038098564593302,-76.63199999999999]},
  {"src":"rad3","name":"Inhale","rect":[273,0,291,317],"pad":5,"width":119.83705211726382,"height":129.6,"ink":119.83705211726382,"hand":[-58.72015553745927,-66.096],"rear":[26.364151465798038,-67.392],"mouth":[-19.17392833876221,-90.71999999999998]},
  {"src":"rad3","name":"Mouth shot","rect":[564,0,271,313],"pad":5,"width":113.28837936425221,"height":126,"ink":113.28837936425221,"hand":[-52.112654507556016,-52.92],"rear":[38.518048983845745,-55.43999999999999],"mouth":[-20.391908285565396,-83.16]},
  {"src":"rad3","name":"Sustained roar","rect":[835,0,331,295],"pad":5,"width":133.7845787613911,"height":124.8,"ink":133.7845787613911,"hand":[-65.55444359308163,-69.888],"rear":[45.486756778872966,-66.144],"mouth":[-17.391995238980844,-101.08800000000001]},
  {"src":"rad3","name":"Recoil","rect":[0,318,308,289],"pad":5,"width":128.53889585470571,"height":121.19999999999999,"ink":128.53889585470571,"hand":[-59.12789209316463,-73.93199999999999],"rear":[42.41783563205288,-59.38799999999999],"mouth":[7.712333751282349,-105.44399999999999]},
  {"src":"rad3","name":"Winded","rect":[308,318,260,299],"pad":5,"width":95.84039979089393,"height":111.6,"ink":95.84039979089393,"hand":[-21.08488795399666,-50.21999999999999],"rear":[1.9168079958178803,-49.10399999999999],"mouth":[-21.08488795399666,-64.72800000000001]},
  {"src":"rad3","name":"Exhausted","rect":[568,318,245,291],"pad":5,"width":90.06785204041873,"height":106.8,"ink":90.06785204041873,"hand":[-31.523748214146554,-22.427999999999997],"rear":[9.00678520404187,-21.359999999999996],"mouth":[-18.013570408083748,-57.672000000000004]},
  {"src":"rad3","name":"Buckling","rect":[813,318,268,263],"pad":5,"width":99.41164817372255,"height":93.6,"ink":99.41164817372255,"hand":[-48.71170760512405,-8.423999999999996],"rear":[2.982349445211679,-12.168],"mouth":[-19.88232963474451,-41.18399999999999]},
  {"src":"rad3","name":"Kneeling","rect":[0,617,264,245],"pad":5,"width":95.87104103343465,"height":85.2,"ink":95.87104103343465,"hand":[-46.97681010638298,-8.519999999999998],"rear":[0,-7.6679999999999975],"mouth":[-22.050339437689967,-32.376000000000005]},
  {"src":"rad3","name":"Salute","rect":[264,617,279,326],"pad":5,"width":116.20106416962824,"height":138,"ink":116.20106416962824,"hand":[-48.80444695124386,-124.2],"rear":[11.620106416962821,-59.34],"mouth":[-12.782117058659106,-89.7]},
  {"src":"rad3","name":"Victory leap","rect":[543,617,266,313],"pad":5,"width":106.78633479447015,"height":133.2,"ink":106.78633479447015,"hand":[-52.325304049290374,-119.88],"rear":[33.103763786285754,-119.88],"mouth":[-16.017950219170526,-99.89999999999999]},
  {"src":"rad3","name":"Champion","rect":[809,617,280,320],"pad":5,"width":126.79143920595533,"height":141.6,"ink":126.79143920595533,"hand":[-50.716575682382135,-127.44],"rear":[29.162031017369724,-127.44],"mouth":[-11.411229528535983,-100.53599999999999]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Shade Jab","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660]},
  {"i":2,"name":"Shadow Pulse","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660,890]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Inside Flurry","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"],"hits":[660,828,1006]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Rising Uppercut","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,784]},
  {"i":12,"name":"Bell Ringer","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[660,866,1104]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660,970]},
  {"i":15,"name":"Midnight Counter","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370,2554,2731,2938]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[660]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":480,"impact":480,"aliases":["Guard Hit"],"hits":[]}
];
// Each hold selects a complete painted pose. The travel keys track the
// fighter's centre of balance. An airborne hop follows a ballistic arc.
const X=253,Y=151,TX=96,TY=103,ground=151;
const C=u=>Math.max(0,Math.min(1,u)),mix=(a,b,t)=>a+(b-a)*t,step=u=>(u=C(u),u*u*(3-2*u));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2;
const prng=n=>((sin(n*56.913+18.443)*41925)%1+1)%1;

const beats=Object.fromEntries(actions.map(a=>[a.i,a.hits]));
const takes={};
function take(i,poses,travel=[],jumps=[]){takes[i]={poses,path:[[0,X],...travel],jumps}}
function poseAt(q,t){let k=q[0];for(let j=1;j<q.length;j+=2){if(t<q[j])break;k=q[j+1]}return k}
// Idle, a spring on the back foot, two heel checks and a short feint.
take(0,[0,390,2,555,0,885,1,1040,0,1440,2,1600,0,1920,3,2050,0,2460,2,2610,0,2920,1,3090,0,3480,2,3630,0,4110,1,4270,0],
 [[720,253],[930,256],[1100,253],[1810,253],[1970,250],[2100,253],[2840,253],[3000,256],[3180,253],[3960,253],[4170,256],[4360,253]]);
// Each melee key containing a pose ID is solved relative to the front
// of that pose's glove so Standard and Radiant strike the same spot.
take(1,[0,133,2,271,4,398,5,512,3,591,13,758,3,851,8,952,6,1140,2,1293,0],
 [[169,253],[301,258],[448,231],[636,111,13],[725,111,13],[861,197],[920,200],[1150,249],[1270,253]],[[321,571,6],[913,1140,7]]);
take(2,[0,135,24,262,25,358,26,768,24,983,2,1188,0],
 [[129,253],[301,258],[390,249],[440,256],[704,256],[961,253]]);
take(3,[0,202,1,347,4,461,3,566,12,727,3,802,6,994,2,1129,0],
 [[194,253],[341,256],[517,211],[625,117,12],[702,117,12],[798,211],[983,250],[1120,253]],[[317,563,5],[783,994,6]]);
take(4,[0,121,7,257,4,361,20,549,21,743,23,897,7,1010,2,1083,6,1323,2,1494,0],
 [[126,253],[272,258],[543,172],[653,111,21],[773,111,23],[948,174],[1040,189],[1329,250],[1490,253]],[[276,717,30],[1057,1320,9]]);
take(5,[0,153,2,298,4,408,5,526,17,599,14,744,11,833,15,1029,8,1149,6,1366,2,1521,0],
 [[180,253],[313,256],[509,207],[649,112,14],[699,112,14],[779,188],[873,109,15],[963,109,15],[1089,187],[1155,191],[1367,250],[1500,253]],[[331,540,6],[1130,1364,7]]);
take(6,[0,260,3,364,5,475,7,596,14,751,7,870,6,1041,2,1184,0],
 [[222,253],[335,238],[489,200],[641,122,14],[714,122,14],[846,204],[1040,248],[1160,253]],[[857,1050,6]]);
take(7,[0,113,2,170,24,272,25,355,26,736,25,898,24,1090,0],
 [[145,253],[253,256],[390,249],[504,257],[801,255],[1100,253]]);
take(8,[0,112,4,260,2,337,5,487,7,587,14,724,3,791,12,888,11,967,16,1112,8,1245,6,1477,2,1625,0],
 [[132,253],[259,260],[479,191],[643,112,14],[707,112,14],[758,182],[821,111,12],[861,111,12],[916,181],[997,109,16],[1061,109,16],[1150,180],[1245,192],[1474,252],[1610,253]],[[290,486,7],[1229,1473,8]]);
take(9,[0,167,2,290,7,410,5,521,22,772,5,868,7,991,6,1191,2,1368,0],
 [[190,253],[365,264],[473,246],[646,102,22],[714,102,22],[853,176],[931,183],[1190,251],[1310,253]],[[447,845,15],[971,1188,13]]);
take(10,[0,122,8,243,7,353,5,480,17,589,18,745,19,897,18,998,2,1103,6,1327,2,1512,0],
 [[131,253],[290,259],[463,178],[638,115,18],[714,115,18],[795,110,19],[890,110,19],[1020,170],[1101,180],[1332,248],[1508,253]],[[685,994,19],[1094,1331,8]]);
take(11,[0,123,3,198,24,285,25,357,26,495,27,851,24,1032,2,1215,0],
 [[221,253],[405,249],[461,256],[518,249],[569,258],[853,254],[1090,253]]);
take(12,[0,161,24,277,4,400,5,510,17,587,14,737,11,810,15,944,7,1009,17,1066,18,1182,19,1346,2,1450,6,1663,2,1836,0],
 [[175,253],[285,261],[487,186],[644,108,14],[705,108,14],[780,188],[858,109,15],[915,109,15],[984,170],[1088,116,18],[1144,116,18],[1240,110,19],[1350,168],[1436,178],[1663,252],[1794,253]],[[328,520,7],[1158,1346,13],[1436,1663,7]]);
take(13,[0,108,24,215,2,298,25,358,27,933,26,1030,25,1210,24,1375,2,1625,0],
 [[119,253],[307,258],[441,248],[508,257],[882,258],[1090,253]]);
take(14,[0,128,2,216,11,337,5,471,11,580,15,756,7,849,17,908,18,1009,19,1127,20,1221,23,1371,7,1456,6,1682,2,1840,0],
 [[136,253],[261,262],[444,201],[648,108,15],[714,108,15],[838,166],[945,110,18],[994,110,18],[1046,115,19],[1100,115,19],[1192,168],[1270,116,23],[1425,182],[1683,251],[1840,253]],[[304,503,11],[988,1223,24],[1446,1685,8]]);
// The full cinematic shares the original four-punch sound and contact clock.
take(15,[0,170,2,347,8,656,9,787,24,1140,8,1312,7,1508,10,1607,7,1814,11,1943,4,2050,5,2207,3,2301,13,2434,17,2507,14,2611,11,2679,15,2802,17,2884,18,2979,19,3143,18,3211,7,3317,6,3542,2,3668,8,3945,0],
 [[290,253],[539,255],[763,261],[941,253],[1230,253],[1410,242],[1544,258],[1730,245],[1918,265],[2010,262],[2211,204],[2353,113,13],[2413,113,13],[2475,181],[2540,110,14],[2597,110,14],[2647,187],[2718,106,15],[2770,106,15],[2842,171],[2921,110,18],[2964,110,18],[3018,115,19],[3033,115,19],[3170,168],[3280,179],[3549,250],[3652,253]],
 [[1992,2228,7],[2955,3213,24],[3296,3542,13]]);
take(16,[0,120,2,241,10,321,8,1446,10,1603,2,1730,0],[[120,253],[243,248],[385,254],[1477,254],[1592,249],[1740,253]]);
take(17,[0,388,28,562,29,805,30,984,2,1131,0],[[397,253],[465,273],[605,269],[854,256],[1113,253]],[[400,601,6]]);
take(18,[0,168,2,287,24,742,25,1237,24,1432,1,1585,0]);
take(19,[0,193,2,350,24,514,33,659,34,1001,33,1333,24,1537,35],[[214,253],[711,250],[1091,253]],[[563,998,18]]);
take(20,[0,306,28,495,29,746,30,957,31,1240,32],[[320,253],[440,268],[665,260],[987,256],[1212,249]],[[325,538,5]]);
take(21,[0,122,2,192,11,356,4,479,5,597,16,783,11,923,10,1002,6,1208,2,1340,0],
 [[105,253],[360,261],[488,209],[649,111,16],[748,111,16],[910,185],[1002,199],[1217,250],[1340,253]],[[364,572,5],[992,1211,5]]);
take(22,[8,464,9,726,8,980,10,1111,2,1290,0],[[470,253],[535,265],[696,261],[802,253],[1027,251],[1205,253]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// The bell tower is painted once per palette. Moving hands, bouncing crowd
// lights, punch trails and impacts are sampled directly from the combat clock.
const knockFX=(()=>{
 const {sin,cos,PI,abs,sqrt}=Math,tau=2*PI,white='#fffdff',gold='#ffce72',hot='#fff4c8';
 const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,u)=>a+(b-a)*u;
 const ease=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)};
 const pulse=(v,a,b,c,d)=>ease(v,a,b)*(1-ease(v,c,d));
 const ran=n=>{let x=sin(n*47.52+26.334)*19683.615;return x-Math.floor(x)};
 const palettes=[['#ffe7ff','#dfaaff','#ab43ff','#6f31ec','#ff629f','#1d0c42'],['#f1ffff','#76fff7','#1bcfe8','#2061da','#68aaff','#091e55']];
 const boards=[];
 function pen(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function local(x,y,a,fn,scale=1,angle=0){
   if(!(a>.003&&scale>.002))return;
   g.save();g.translate(x,y);g.globalAlpha*=clamp(a);if(angle)g.rotate(angle);if(scale!==1)g.scale(scale,scale);fn();g.restore();
  }
  function paint(c,sw=0){if(sw){g.lineWidth=sw;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
  function shape(c,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();paint(c)}
  function line(c,w,...p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);paint(c,w)}
  function oval(x,y,rx,ry,c,w=0,l=0,r=tau,theta=0){if(rx<=0||ry<=0)return;g.beginPath();g.ellipse(x,y,rx,ry,theta,l,r);paint(c,w)}
  function fade(x,y,u,v,...stops){let f=g.createLinearGradient(x,y,u,v);stops.forEach((c,i)=>f.addColorStop(i/(stops.length-1),c));return f}
  function glow(x,y,r,c,a=1){
   if(a<.005||r<.05)return;
   const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(.36,c+'79');f.addColorStop(1,c+'00');
   g.save();g.globalAlpha*=clamp(a);rect(x-r,y-r,r*2,r*2,f);g.restore()
  }
  function star(x,y,r,c,theta=0,a=1){
   local(x,y,a,()=>{g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.09,-.08,0,-1.45);g.quadraticCurveTo(.12,-.10,1,0);g.quadraticCurveTo(.12,.06,0,1.45);g.quadraticCurveTo(-.09,.11,-1,0);paint(c)},r,theta)
  }
  return {rect,local,shape,line,oval,fade,glow,star,paint};
 }
 function hall(rad){
  const cv=mkcanvas(1080,600),g=cv.getContext('2d');
  const [frost,light,mid,edge,ember,shadow]=palettes[+rad],{rect,local,shape,line,oval,fade,glow,star,paint}=pen(g);
  g.scale(3,3);
  rect(0,0,360,200,fade(0,0,0,109,'#05081d',rad?'#0d2761':'#311853',rad?'#126094':'#853967',mid));
  // The upper balconies frame the celestial dial.
  glow(180,45,103,mid,.45);
  for(let n=0;n<154;n++){
   const x=ran(n)*360,y=ran(n+97)*85;
   if(n%9===0)star(x,y,ran(n+34)*1.93+.12,frost,n,.69);
   else rect(x,y,.27+n%3*.18,.26+n%3*.19,light+'aa')
  }
  for(let j=0;j<28;j++){
   const x=ran(j+90)*412-39,y=29+ran(j+61)*60,length=38+ran(j+29)*51;
   shape(fade(x,y,x+length,y,edge+'00',light+'28',edge+'00'),x,y,x+length*.51,y-3,x+length*.49,y-1,x+length,y-4,x+length*.89,y,x,y+2);
  }
  for(const side of [-1,1]){
   g.save();g.translate(180,0);g.scale(side,1);
   for(let i=0;i<15;i++){
    const x=17+12*i,y=75+14*ran(i+67)-x*.19,w=6+7*ran(i+7),h=5+21*ran(i*4);
    rect(x,y,w,53,'#0e1134');shape('#0e1134',x-2,y+1,x+w*.5,y-h,x+w+2,y+1);
    line(mid+'82',.55,x,y+1,x+w*.5,y-h-1);rect(x+w*.5,y-h-4,.36,5,light+'80');
    for(let k=0;k<4;k++)rect(x+1+k*w*.22,y+3,.76,3+k%2,ran(k+i)>.5?gold+'88':light+'99');
   }
   // Metal trusses hung with boxed arc lights.
   shape('#090e2c',17,0,180,0,180,42,158,37,145,27,121,27,89,15,54,11);
   for(let d=0;d<3;d++)line([mid,shadow,light][d],d===1?2:.6,34,4+d,106,17+d,180,41+d);
   for(let n=0;n<13;n++){
    const x=47+n*11,y=5+(x-47)*.19+Math.max(0,x-106)*.12;
    line('#25264f',1.25,x,y,x+7,y-8,x+11,y+2.5)
   }
   for(const n of [0,1,2,3]){
    const x=71+n*29,y=9+n*6.2+n*n*.92;
    local(x,y,1,()=>{
     rect(-8,-4,16,8,'#060c22');rect(-8,3,16,.75,mid);
     for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j+=2){
      const v=k*4.7;glow(v,j*1.72,5,light,.69);rect(v-1.5,j*1.72-1,3,2.35,frost);
     }
    },1,.19+.05*n);
    shape(fade(x,y,x,108,light+'5c',light+'0e',light+'00'),x-8,y,x+8,y+2,x-13,113,x-108,113);
    glow(x,y,16,light,.56);
   }
   g.restore()
  }
  // A moon behind an astrolabe. Keep the centre empty for the moving hands.
  local(180,43,1,()=>{
   glow(0,0,59,light,.78);oval(0,0,32,32,shadow);
   const grad=fade(-15,-29,12,26,frost,light,mid);
   oval(0,0,28,28,grad);
   for(let n=0;n<33;n++){
    const th=n*2.4,u=ran(87+n)*21,r=.65+ran(n*6)*5;
    oval(cos(th)*u,sin(th)*u,r,r*.9,edge+'32')
   }
   oval(0,0,22.9,22.9,shadow+'be');
   for(let d of [24,29.7,31.6,34.6,38,42])oval(0,0,d,d,d===29.7?hot:d>33?light+'74':gold,d===29.7?.87:.39);
   for(let k=0;k<60;k++)local(0,0,1,()=>{
    if(k%5===0){
     shape(gold,0,-21,-1.66,-25,0,-29,1.66,-25);
     shape(shadow,0,-24,-.71,-25,0,-28,.71,-25);
     line(hot,.57,0,-32,0,-37);star(0,-38,k%15?1.4:3.2,hot)
    }else line(white,.48,0,-28,0,-26.5)
   },1,tau*k/60);
   star(0,-29,4.2,white,.03)
  });
  for(let row=0;row<4;row++){
   const y=78+11*row;
   g.beginPath();g.moveTo(0,y-23);g.quadraticCurveTo(180,y+20,360,y-23);g.lineTo(360,155);g.lineTo(0,155);paint(fade(0,y-10,0,114,'#160e36','#070c25'));
   for(let n=0;n<128;n++){
    const x=2.87*n+ran(n)*2,yy=y-(x-180)**2*.00068+ran(n*5+row)*5;
    const col=ran(n+row*71)>.79?gold:light;
    if(row>1&&n%2===0){
     const r=1.55+ran(n+116);oval(x,yy,r,r*1.23,shadow);oval(x,yy,r,r*1.23,mid+'70',.41,3.23,5.74);
     for(let q of [-1,1])oval(x+q*.68,yy,.33,.48,col+'bc');
    }
    if(n%5===0)glow(x,yy-2,2.66,col,.46);
    line(col+(n%3?'ac':'54'),.67,x+1,yy+1,x+2.4*ran(n),yy-2.9)
   }
   g.beginPath();g.moveTo(0,y-15);g.quadraticCurveTo(180,y+29,360,y-15);paint(mid+'92',.8)
  }
  // Padded corner posts and three tensioned ropes in forced perspective.
  for(let d=0;d<3;d++){
   const y=79+15*d;
   for(const [c,w,offset] of [['#060926',3,1],[mid+'b0',1.4,0],[frost+'cb',.42,-.56]]){
    g.beginPath();g.moveTo(0,y+offset-3);g.quadraticCurveTo(180,y+offset+9,360,y+offset-3);paint(c,w);
   }
  }
  for(let side of [-1,1]){
   const x=180+side*161;
   rect(x-3,61,6,64,'#060925');oval(x,61,3,2,mid);
   for(let d=0;d<3;d++){
    const y=70+15*d;rect(x-6,y,12,13,fade(x-6,0,x+6,0,shadow,mid,shadow));
    rect(x-6,y,12,.7,light);rect(x-4,y+1,2,10,light+'4b');star(x,y+6,2.2,white)
   }
  }
  rect(0,122,360,78,fade(0,122,0,200,mid,shadow,'#04061e'));
  for(let d=0;d<10;d++)line(light+'1c',.5,-20,124+d*d*1.05,390,124+d*d*1.05);
  for(let n=-13;n<=13;n++)line(light+'1d',.48,180+14*n,122,180+42*n,200);
  rect(0,121,360,1.22,light);
  for(const r of [40,46,100,105,140,150,154])oval(180,154,r,r*.244,light+(r===150?'92':'55'),r===150?1.4:.55);
  for(let n=0;n<36;n++){
   const t=n*tau/36;
   line(light+'94',n%3?.48:1.2,180+108*cos(t),154+26*sin(t),180+(n%3?117:136)*cos(t),154+(n%3?29:33)*sin(t))
  }
  rect(0,60,360,140,fade(0,60,0,200,'#07091c00','#05042877','#080e2170'));
  return cv
 }
 function arena(g,s){
  const {rad,t}=s,idx=+rad;
  if(!boards[idx])boards[idx]=hall(rad);
  const [ice,light,mid,edge,pink,dark]=palettes[idx],{rect,local,shape,line,oval,fade,glow,star}=pen(g);
  g.save();g.drawImage(boards[idx],0,0,360,200);
  const clock=ease(t,390,2265),strike=pulse(t,2240,2374,2411,2770);
  // Converge on midnight a frame before the flurry connects.
  local(180,43,1,()=>{
   const tick=.018*sin(6.28318*t/210)*(1-clock);
   for(const [len,angle,c]of [[15,-.58*(1-clock),gold],[22,(clock-1)*6.88+tick,white]]){
    local(0,0,1,()=>{
     shape(dark,0,6,-2,-len*.7,0,-len-1,2,-len*.7);
     shape(c,0,5,-1.35,-len*.7,0,-len,1.35,-len*.7);
     line(c,.63,0,4,0,-len+3)
    },1,angle)
   }
   oval(0,0,2.3,2.3,gold);oval(0,0,1.2,1.2,white);
   for(let n=0;n<12;n++){
    const theta=tau*n/12-PI*.5,r=34.8+1.4*sin(.003*t);
    star(r*cos(theta),r*sin(theta),1.8+2.1*strike,white,t*.003+n,.34+.56*cos(t*.004-n*PI/6)**4)
   }
   star(0,-26,10,white,0,strike);glow(0,0,55,gold,strike*.61);
   if(strike>.01)oval(0,0,30+ease(t,2250,2790)*67,30+ease(t,2250,2790)*67,hot+'8f',strike)
  });
  for(let n=0;n<17;n++){
   const x=(ran(n*4+56)*316+22),y=84+ran(n*2.5+64)*30-.00066*(x-180)**2;
   const a=Math.pow(abs(cos(t*.004+ran(n+86)*12)),28);
   if(a>.02){glow(x,y,7,light,a*.52);star(x,y,3.3,white,.63,a*.88)}
  }
  for(let n=0;n<25;n++){
   const q=(t/1360+ran(n+27))%1,x=22+313*ran(n+81)+cos(n+q*6.28)*7;
   star(x,166-99*q,.65+1.13*ran(n+82),n%3?light:gold,n+q,Math.sin(PI*q)*.69)
  }
  for(const side of [-1,1]){
   const x=180+side*132,y=23,d=180+side*80*sin(t*.0024);
   shape(fade(x,y,x,170,light+'35',light+'14',mid+'00'),x-4,y,x+4,y,d+48,163,d-48,163);
   glow(x,y,10,white,.66);star(x,y,4.8,white,.24,.66+.25*sin(t*.008))
  }
  const rush=pulse(t,1780,2280,2930,3250);
  if(rush){
   rect(0,0,360,200,'rgba(4,2,25,'+.31*rush+')');
   for(let n=0;n<31;n++){
    const q=(t/285+ran(n+97))%1,x=360-q*440,y=ran(n+11)*196;
    local(x,y,rush*.53,()=>{
     const length=24+ran(2*n+11)*120;
     shape(fade(0,0,length,0,n%2?light:white,mid+'00'),0,0,length,-.2,length,1+n%3*.58)
    })
   }
  }
  g.restore()
 }
 const hits={1:[660],3:[660],4:[660],5:[660,890],6:[660],8:[660,828,1006],9:[660],10:[660],12:[660,866,1104],14:[660,970],15:[2370,2554,2731,2938],21:[660]};
 const rhythm={1:'J',3:'J',4:'S',5:'BC',6:'B',8:'BJC',9:'C',10:'U',12:'BCU',14:'CU',15:'JBCU',21:'C'};
 function melee(g,s,under){
  const {i,t,rad,z,x,y,fx,fy,cx,cy,rx,ry}=s;
  if(!hits[i])return;
  const [ice,light,mid,edge,pink,dark]=palettes[+rad],{rect,local,shape,line,oval,fade,glow,star,paint}=pen(g);
  const radiant=rad?1.13:1;
  const big=[4,10,12,14,15,21].includes(i),tone=i===12?gold:i===15?hot:i===6?'#9effcf':ice;
  g.save();g.lineJoin='round';g.lineCap='round';
  function orbit(X,Y,amt,r,charge){
   if(amt<=.004)return;
   local(X,Y,amt,()=>{
    if(under){glow(0,0,r*2.7,edge,.68);glow(0,0,r*1.65,mid,.61)}
    else{
     for(let j=0;j<3;j++){
      const a=j*tau/3+t*.013;
      oval(0,0,r,r*.88,j?light:white,j?1.18:1.6,a,a+1.62,-.4)
     }
     glow(0,0,r*1.67,light,.28);
     star(r*-.72,-r*.65,r*.35,white,t*.002)
    }
    if(charge)for(let n=0;n<7;n++){
     const u=(t/370+ran(n*9))%1,a=n*3.73+u*2.3,l=r*(2.8-2*u);
     star(cos(a)*l,sin(a)*l,1.2+1.6*u,n%2?ice:pink,a,sin(PI*u))
    }
   })
  }
  function gust(X,Y,amt,length,spread=33,n=12){
   if(!under||amt<=.003)return;
   local(X,Y,amt,()=>{
    for(let j=0;j<n;j++){
     const dy=(j/(n-1)-.5)*spread*2,x0=ran(j+71)*19;
     const len=length*(.32+.68*ran(j+9));
     const width=(1.8+3.8*ran(j+98));
     const f=fade(x0,0,x0+len,0,j%3?light:ice,j%2?mid+'93':pink+'70',mid+'00');
     shape(f,x0,dy,x0+len,dy*1.08+1,x0,dy+width)
    }
   })
  }
  // Tapered, perspective-aware boxing trails. The thin second pass sits
  // outside the original glove silhouette to keep the punch readable.
  function swing(X,Y,type,u,a,r){
   if(a<=0)return;
   const upper=type==='U',body=type==='B',smash=type==='S',cross=type==='C';
   const delta=upper?66:smash?-47:body?16:cross?-21:-3,reach=upper?39:smash?63:body?58:cross?75:61;
   local(X,Y,a,()=>{
    for(let lane=-1;lane<=1;lane++){
     if(lane===0&&!under||lane!==0&&under)continue;
     const w=lane?1.8:10;
     const path=(v,side)=>{
      const dx=reach*v+(upper?-9:3)*sin(v*PI),dy=delta*v+(body?-9:cross?12:upper?26:smash?-8:1.5)*sin(v*PI);
      const offset=lane*(10-6*v)+(side*w)*(1-v);
      return [dx-(upper?offset:0),dy+(upper?.34:1)*offset]
     };
     const f=fade(0,0,reach,delta,lane?(rad?white:ice):light,lane?mid+'cc':edge+'cd',dark+'00');
     g.beginPath();
     for(let j=0;j<=14;j++)g.lineTo(...path(mix(u,1,j/14),1));
     for(let j=14;j>=0;j--)g.lineTo(...path(mix(u,1,j/14),-1));
     paint(f)
    }
   },r)
  }
  function burst(X,Y,dt,r,angle,seed){
   if(dt<0||dt>=485)return;
   const q=clamp(dt/430),out=1-(1-q)**3,flash=1-ease(dt,13,156),fadeOut=1-ease(dt,66,377);
   local(X,Y,1,()=>{
    if(under){
     glow(0,0,62,mid,fadeOut*.87);glow(0,0,39,light,flash*.89);
     if(big)glow(0,0,82,edge,flash*.42);
    }else{
     local(0,0,flash,()=>{
      for(const [size,c]of [[1,edge],[.92,tone],[.66,white]]){
       g.beginPath();
       for(let n=0;n<24;n++){
        const a=tau*n/24,r=n%2?7.4:(n%6?12+ran(n+9)*16:31);
        g.lineTo(r*cos(a)*size,r*sin(a)*size*.89)
       }
       paint(c)
      }
      star(0,0,17,white,.85)
     },.78+.43*out);
     if(fadeOut>.01){
      const ring=9+out*27;
      oval(0,0,ring,ring*.81,light,1.6*fadeOut,.3,2.55,angle);
      oval(0,0,ring,ring*.81,white,1.9*fadeOut,3.3,5.9,angle);
     }
    }
    for(let n=under?0:1;n<(big?21:14);n+=2){
     const a=n*2.4+seed,w=ran(n+13),l=(14+39*w)*out,d=1.8+9*w;
     local(cos(a)*l,sin(a)*l*.94+q*q*(15+w*8),1-ease(q,.28,.95),()=>{
      shape(n%3?light:tone,-d*.8,0,0,-1.23,d*.64,0,0,1.17);
      shape(white,-d*.6,0,1,0,d*.33,0,0,.58)
     },1-q*.52,a+q*1.2)
    }
   },r,angle)
  }
  function ripple(X,Y,dt,size,c){
   const q=dt/420;
   if(!(q>0&&q<1))return;
   const radius=(9+44*(1-(1-q)**2))*size;
   local(X,Y,1-ease(q,.15,1),()=>{
    oval(0,0,radius*.54,radius,c,2.4*(1-q)+.18,under?-1.46:1.77,under?1.34:4.53,.21);
    oval(0,0,radius*.45,radius*.83,ice,.88*(1-q)+.16,under?-1.31:1.96,under?1.12:4.21,.21)
   })
  }
  function groundWave(X,dt,r){
   if(dt<0||dt>=559)return;
   const q=clamp(dt/546),u=1-(1-q)**3,a=1-ease(q,.28,1);
   local(X,151,a,()=>{
    if(under){
     oval(0,0,60*u,9*u,mid+'65');oval(0,0,77*u,13*u,light,1.9*(1-q)+.2);
     for(let n=0;n<11;n++){
      const theta=n*tau/11,dx=cos(theta)*u*65,dy=sin(theta)*u*20;
      line(n%3?mid:light,1,0,0,dx*.33,dy*.56,dx*.59-4,dy*.45,dx,dy)
     }
    }else{
     oval(0,0,63*u,10*u,white,1.27*(1-q)+.08,0,PI);
     for(let n=0;n<16;n++){
      const sign=n%2?-1:1,len=10+45*ran(n*3),lift=sin(PI*q)*(13+35*ran(n+71));
      local(sign*len*u,-lift,1,()=>{
       shape(dark,-3,-1,0,-3,3,1,0,2);shape(n%3?mid:ice,-3,-1,0,-3,2,0);
      },.4+ran(n+121),n+q*6)
     }
    }
   },r)
  }
  function fractured(X,Y,dt){
   const a=pulse(dt,-236,-92,51,374),v=ease(dt,0,366);
   if(a<.004)return;
   local(X,Y,a,()=>{
    for(let n=0;n<6;n++){
     const ang=n*tau/6,dx=cos(ang),dy=sin(ang),h=29*v;
     local(dx*h,dy*h+9*v*v,1,()=>{
      shape(edge+'a4',1,0,29,-16,29,16);
      shape(light+'76',7,0,26,-11,26,11);
      line(hot,1.47,29,-16,29,16);
      line(frostTint(),.77,29,16,1,0,29,-16)
     },1,ang+v*(n%2?1.8:-1.6))
    }
   },.96,.14)
  }
  function frostTint(){return rad?'#b5fff4':'#ffe4ff'}
  function cutter(X,Y,amt,rot,sz,colour){
   local(X,Y,amt,()=>{
    g.beginPath();g.moveTo(-2,-36);g.quadraticCurveTo(-34,0,2,36);g.quadraticCurveTo(-15,-2,-2,-36);paint(colour);
    g.beginPath();g.moveTo(-2,-36);g.quadraticCurveTo(-34,0,2,36);g.quadraticCurveTo(-26,-3,-2,-36);paint(white)
   },sz,rot)
  }
  function toll(X,Y,dt){
   const a=pulse(dt,-77,14,182,548),v=ease(dt,12,460);
   if(under||a<.004)return;
   local(X,Y-v*13,a,()=>{
    glow(0,0,24,gold,.46);
    oval(0,0,16,16,gold,1.1,-2.72,-.38);
    for(let side of [-1,1])line(white,1.44,10*side,-7,13*side,-8,14*side,-7);
    oval(0,-10,2,2,hot,1.3);oval(0,8,2.2,2.1,gold);
    g.beginPath();g.moveTo(-10,6);g.bezierCurveTo(-4,2,-10,-8,0,-8);g.bezierCurveTo(10,-8,4,2,10,6);g.closePath();
    paint(fade(-8,0,8,0,'#ffc746',white,gold,'#bf5029'));paint('#58335d',.91);
    oval(0,6.5,10,1.5,hot);star(-4,-3,4,white,.3);
   },.82+.44*v,.35*sin(.035*dt)*(1-v))
  }
  function midnightGuard(){
   const start=pulse(t,330,537,1010,1394),end=pulse(t,3370,3570,3980,4210),a=Math.max(start,end);
   if(!(a>0))return;
   const X=cx-37*z,Y=cy-1;
   local(X,Y,a,()=>{
    if(under){glow(0,0,65,mid,.8);oval(0,0,30,36,mid+'42');return}
    // The same guard motif brackets the counter and identifies its protection.
    const size=1.03+.04*cos(t*.012);
    local(0,0,.9,()=>{
     g.beginPath();g.moveTo(0,-33);g.lineTo(21,-23);g.quadraticCurveTo(24,17,0,34);g.quadraticCurveTo(-24,17,-21,-23);g.closePath();
     paint(fade(-22,-2,21,0,edge+'e1',mid+'55',light+'44'));paint(light,1.43);
     line(hot,1.18,-17,-20,0,-29,17,-20,16,0,11,15,0,28,-11,15,-16,0,-17,-20);
     oval(0,-3,12,12,light,1.25);oval(0,-3,9,9,dark+'a2');
     for(let j=0;j<12;j++)line(j%3?white:gold,j%3?.56:1.6,11*cos(j*PI/6),-3+11*sin(j*PI/6),9*cos(j*PI/6),-3+9*sin(j*PI/6));
     const angle=-PI/2+(end?0:-.84*(1-ease(t,435,1056)));
     line(white,1.22,0,0,0,-3,8*cos(angle),-3+8*sin(angle));star(0,-3,3,hot,0);
     star(-16,-21,5,white,.25,.72+.21*sin(t*.016));star(0,29,4,gold);
     for(let side of [-1,1])line(mid,1.33,side*23,-18,side*27,-21,side*25,1,side*21,9);
    },size)
   },z*.93)
  }
  const combo=hits[i],A=combo[0],B=combo[combo.length-1];
  const travel=pulse(t,A-(i===15?416:239),A-75,A+8,A+150);
  if(i===15){
   midnightGuard();
   const charge=pulse(t,680,1040,1710,2130);
   if(charge){
    orbit(fx+8*z,fy,charge,13*z,true);
    orbit(rx,ry,charge*.93,12*z,true);
    if(under){
     for(let n=0;n<6;n++){
      const angle=t*.006+n*PI/3,L=48-19*ease(t,850,1740);
      local(cx,cy,charge*.92,()=>{
       oval(0,0,L+5,L+3,n%2?mid:gold,1.23,angle-.67,angle);
       star((L+5)*cos(angle),(L+3)*sin(angle),3.1,white,angle)
      })
     }
    }
   }
   if(under&&t>1020&&t<1930){
    // Two incoming streaks cut above the ducking fighter.
    for(const [tick,Y]of [[1420,63],[1708,73]]){
     const v=ease(t,tick-211,tick+195);
     local(39+v*294,Y,pulse(t,tick-216,tick-87,tick+71,tick+185),()=>{
      shape(fade(-140,0,0,0,pink+'00',pink+'d4',hot),-146,-2,0,-5,9,0,-14,3,-134,5);
      line(hot,1,-41,-1,2,-1);oval(0,0,7,11,hot,1.46,-2,2);
      for(let n=0;n<3;n++)line(pink,1,-11*n-12,9+n*3,-61-13*n,10+n*3)
     },1,Y===63?.025:-.1)
    }
   }
   gust(cx+8,cy,travel,140,47,17);
   if(!under){
    const q=pulse(t,2590,2850,2983,3302),v=ease(t,2910,3310);
    if(q)for(let n=0;n<12;n++){
      const angle=t*.005+n*tau/12;
      star(107+cos(angle)*(43+48*v),78+sin(angle)*(40+34*v),2.1+n%3,gold,angle,q*(1-.67*v))
    }
   }
  }else{
   gust(cx+9,cy,travel*(i===3?.28:.76),i===9?116:i===1?89:i===3?44:68,i===3?18:33,i===9?16:9);
   if(i===1||i===21||i===10||i===14||i===12){
    const charge=pulse(t,196,392,520,669);
    orbit(fx+10*z,fy,charge,(i===21?17:i===1?11:13)*z,i!==1);
    if(i===12||i===14)orbit(rx,ry,charge*.72,11*z,false)
   }
  }
  for(const [j,at] of combo.entries()){
   const dt=t-at,final=j===combo.length-1;
   if(dt< -272||dt>=675)continue;
   const type=rhythm[i][j],upper=type==='U',body=type==='B',slam=type==='S';
   const point=typeof sample==='function'?sample(i,at,rad):null;
   const X=point?.fx??112,Y=(point?.fy??(upper?74:body?117:91))-(upper?ease(dt,0,112)*(i===15||i===14?33:21):0);
   const size=radiant*(final?({1:.84,3:.62,4:1.06,5:.94,6:.58,8:.91,9:.85,10:1,12:1,14:1.24,15:1.37,21:1.12})[i]:.64);
   const angle=upper?-.27:body?.34:slam?.65:j*.26-.08;
   const follow=pulse(dt,-134,-41,12,179),start=ease(dt,15,170);
   if(follow){
    const reach=ease(dt,-125,3),ox=mix(Math.min(fx+6,X+59),X,reach),oy=mix(fy,Y,reach);
    swing(ox,oy,type,start,follow,Math.max(.75,size));
    if(!under&&i!==3)glow(ox+6,oy,17*size,light,.44*follow)
   }
   if(!under){
    const t1=ease(dt,-2,270),trail=pulse(dt,-26,26,79,257);
    if(i===1||i===3){
     cutter(X-9*t1,Y,trail,.08,i===3?.51:.92,mid);
     if(i===1)cutter(X-17*t1,Y,.66*trail,-.13,1.13,edge)
    }
    if(i===5&&j===1)fractured(X-9,Y,dt);
    if(i===6&&dt>=0){
     // The tap returns three pips along different arcs into the gloves.
     for(let n=0;n<3;n++){
      const q=clamp((dt-62*n)/408),u=ease(q,0,1),swing=sin(q*PI);
      const a=mix(X,fx+8*z,u),b=mix(Y,fy,u)-(22+n*13)*swing;
      local(a,b,pulse(q,0,.15,.84,1),()=>{
       glow(0,0,9,'#62ffb7',.87);shape('#7cffcb',-3,0,0,-5,3,0,0,5);star(0,0,2.5,white,.05)
      })
     }
    }
    if(i===8||i===15&&!final){
     cutter(X-17*t1,Y,trail,j%2?-.76:.56,.7,j%2?mid:light);
    }
    if(i===9){
     const a=pulse(dt,-111,-27,26,186);
     local(X,Y,a,()=>{
      shape(fade(-75,0,118,0,light+'00',white,light+'00'),-80,0,-19,-1,0,-4,18,-1,117,-1,2,3);
      line(light,.84,26,7,111,7);line(white,.66,-31,-6,69,-6)
     },1,-.18);
    }
    if(upper){
     // Follow the lifting fist with a crescent split into two luminous edges.
     const q=ease(dt,-111,151),h=1-ease(dt,89,337);
     local(X,Y,h,()=>{
      for(let n=0;n<3;n++){
       const x=n*7;
       g.beginPath();g.moveTo(x+25,65);g.quadraticCurveTo(x-37*q,25,x+6,q*-102+62);
       g.quadraticCurveTo(x-20*q,25,x+25,65);paint(fade(0,66,0,-23,mid+'00',n===1?white:light,n===1?hot:light+'00'));
      }
     },size,.05)
    }
    if(i===21){
     local(X,Y,trail,()=>{
      for(let n=0;n<6;n++){
       const ang=tau*n/6+.08;
       local(0,0,1,()=>{
        line(gold,2.25,18,0,29,-3,34,1,44+18*t1,-6);line(white,.85,18,0,29,-3,34,1,44+18*t1,-6)
       },1,ang)
      }
     })
    }
   }
   if(i===12){
    ripple(X,Y,dt,.83+.19*j,gold);ripple(X,Y,dt-100,.69+.11*j,hot);
    if(final)toll(X-23,Y-23,dt)
   }
   if(i===4||i===14&&final)groundWave(X-10,dt,i===4?.91:1.24);
   if(i===15&&final){
    ripple(X,Y,dt,1.16,light);ripple(X,Y,dt-79,1.33,gold);
    if(under)groundWave(X,dt+36,1.24);
    if(!under){
     const q=ease(dt,2,488);
     local(X,Y,pulse(dt,8,61,176,559),()=>{
      for(let n=0;n<12;n++){
       const a=tau*n/12+.6*q;
       local(0,0,1,()=>{
        const d=23+q*53;
        shape(n%3?light:gold,0,-d-7,-1.97,-d,0,-d+7,1.97,-d);
        star(0,-d-4,1.95,white,.22)
       },1,a)
      }
     })
    }
   }
   burst(X,Y,dt*(final?1:1.49),size,angle,j+.3*i)
  }
  g.restore()
 }
 return {arena,melee}
})();
function arena(g,s){knockFX.arena(g,s)}
function melee(g,s,under){knockFX.melee(g,s,under)}

// Hand-painted pressure fronts and corner effects. All times follow the move clock.
function knockoutSpells(g,s,under){
 const {i,t,rad,z,x,y,cx,cy,mx,my,fx,fy,rx,ry}=s;
 const cast=i===2||i===7||i===11||i===13;
 if(!cast&&!(i>=16&&i<=20)&&i!==22)return;
 const {sin,cos,PI,hypot,atan2}=Math,tw=2*PI,cap=v=>Math.min(1,Math.max(0,v));
 const ease=(v,a,b)=>{v=cap((v-a)/(b-a));return v*v*(3-2*v)};
 const bell=(v,a,b,c,d)=>ease(v,a,b)*(1-ease(v,c,d));
 const rng=j=>{const a=sin((j+727)*115.91)*53693.29;return a-Math.floor(a)};
 const white='#fffefc',hot=rad?'#e0ffff':'#fff2ff',lit=rad?'#65fff3':'#e4a4ff';
 const ink=rad?'#09174d':'#210e36',mid=rad?'#0674f7':'#9336df',hue=rad?'#0cebd8':'#df5fff',trim=rad?'#95c9ff':'#ff8ccd';
 const tint=(c,a)=>c+Math.round(255*cap(a)).toString(16).padStart(2,'0');
 function at(X,Y,A,fn,ang=0,k=1){
  if(!(A>.002)||k<.001)return;
  g.save();g.translate(X,Y);if(ang)g.rotate(ang);if(k!==1)g.scale(k,k);
  g.globalAlpha*=cap(A);fn();g.restore();
 }
 function shape(d,fill,edge,lw=1){
  const path=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(edge&&lw>0){g.lineWidth=lw;g.strokeStyle=edge;g.stroke(path)}
 }
 function oval(X,Y,W,H,color,lw=0,beg=0,end=tw,ang=0){
  if(!(W>.01&&H>.01))return;
  g.beginPath();g.ellipse(X,Y,W,H,ang,beg,end);
  if(lw>0){g.lineWidth=lw;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
 }
 function haze(X,Y,r,c,A=1){
  if(A<.003||r<=0)return;
  const gr=g.createRadialGradient(X,Y,0,X,Y,r);
  gr.addColorStop(0,tint(c,A));gr.addColorStop(.5,tint(c,.41*A));gr.addColorStop(1,tint(c,0));g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2)
 }
 function flare(X,Y,size,c,a=1,ang=0){
  at(X,Y,a,()=>{shape('M0 -1Q.08 -.1 .85 0Q.08 .1 0 1Q-.09 .1 -.85 0Q-.1 -.12 0 -1Z',c);oval(0,0,.14,.14,white)},ang,size)
 }
 function ray(X,Y,ang,len,w,color,a){
  if(len<.01||w<.01)return;
  at(X,Y,a,()=>{g.scale(len,w);shape('M0 0L-.25 -1L-1 0L-.25 .72Z',color)},ang)
 }
 function beamLine(nodes,thick,color,light,alpha=1){
  if(alpha<.005||thick<=0)return;
  g.beginPath();g.moveTo(...nodes[0]);for(let u=1;u<nodes.length;u++)g.lineTo(...nodes[u]);
  for(const [h,c,a] of [[2.7,color,.25],[1,color,.97],[.38,light,1]]){g.lineWidth=thick*h;g.strokeStyle=tint(c,a*alpha);g.stroke()}
 }
 function burst(X,Y,b,k,c=lit,v=mid){
  const dt=t-b;
  if(dt<-1||dt>520)return;
  const q=cap(dt/390),u=1-(1-q)**3;
  if(under){
   haze(X,Y,64*k,v,(1-q)*.87);
   oval(X,Y,8+u*44*k,7+u*37*k,tint(c,.86*(1-q)),1.6,0,tw,-.4);
   return;
  }
  haze(X,Y,36*k,c,1-ease(q,.05,.48));
  at(X,Y,1-ease(q,.05,.41),()=>{
   shape('M-28 -20L-8 -7L-5 -23L0 -11L14 -33L10 -5L28 -13L14 1L31 18L11 10L11 22L-2 12L-14 27L-10 7L-34 10L-13 -1Z',tint(v,.70),c,.8);
   flare(0,0,30,hot,1,.39);flare(0,0,23,white,1,1.12)
  },-.25,q<.11?k*(.77+q*3):k);
  for(let h=0;h<17;h++){
   const ph=tw*(h+.4*rng(h))/17,hq=cap(dt/(254+258*rng(h+16))),d=(6+53*(1-(1-hq)**2))*(.53+.67*rng(h+55))*k;
   const px=X+d*cos(ph),py=Y+d*sin(ph)*.88+20*hq*hq,op=(1-ease(hq,.43,1))*bell(py,4,13,153,176);
   if(h%4===1)flare(px,py,4*k,c,op,ph+q);
   else ray(px,py,ph,(6+18*rng(h+4))*k*(1-hq),k*(1.05+2*rng(h+341))*(1-.49*hq),h%3===0?white:h%3===1?v:c,op)
  }
 }
 function ranged(){
  const rip=i===7,rush=i===11,beam=i===13;
  const launch=rush?406:beam?449:389,release=rush?launch+124:beam?768:launch;
  const scale=beam?1.23:rush?.76:1;
  const a=bell(t,230,launch-10,release+5,release+100);
  const X=mx-2*z,Y=my;
  const U=96,V=103;
  if(t<225||t>1390)return;
  if(under){
   haze(X,Y,32*z*scale,hue,.9*a);
   if(beam)haze(cx,cy,69*z,mid,a*.71)
  }else if(a>.001){
   const spin=t*.011;
   at(X,Y,a,()=>{
    const w=(5+2.5*ease(t,302,launch))*scale;
    haze(-4,0,w*2.9,hue,.7);oval(-2,0,w*.93,w,mid);oval(-2,0,w*.73,w*.73,lit);oval(-2,0,w*.48,w*.47,white);
    for(let j=0;j<(rad?8:6);j++){
     const b=(t/293+j/6)%1,angle=j*2.4+b*1.1+spin*.12,l=(1-b)*23+6;
     flare(-2+l*cos(angle),l*sin(angle),3.9*Math.sin(PI*b),j%2?hot:lit,.9,angle)
    }
    for(let j=0;j<2;j++)oval(-3,0,11,11,j?lit:white,1.3,j*PI+spin,j*PI+spin+1.87)
   },0,z*(.38+.62*a))
  }
  const angle=atan2(V-Y,U-X),D=hypot(V-Y,U-X);
  if(rip){
   // Triple air rings expand into progressively larger recoiling ripples.
   for(let j=0;j<3;j++){
    const q=cap((t-373-j*67)/287),age=t-(660+j*67);
    if(q===0||age>270)continue;
    const x1=X+(U-X)*q-16*ease(age,0,205),y1=Y+(V-Y)*q;
    const k=bell(t,363+j*67,417+j*67,671+j*67,915+j*67)*(1-j*.13);
    const h=6+26*q+14*ease(age,0,220)-j*2.8;
    at(x1,y1,k,()=>{
     const u=atan2(V-Y,U-X)+PI;
     g.rotate(u);
     // Split each ring at the fighter's silhouette.
     const from=under?-.5*PI:.5*PI;
     oval(0,0,h*.42,h,tint(mid,.36),7,from,from+PI);
     oval(0,0,h*.42,h,lit,3.3,from,from+PI);
     oval(0,0,h*.42,h,white,1.1,from,from+PI);
     oval(3,0,h*.32,h*.81,hue,1.1,from,from+PI);
     for(let p=0;p<3;p++){
      const phi=from+PI*((t*.003+p/3)%1);
      flare(h*.42*cos(phi),h*sin(phi),rad?4:3,hot,.93,phi)
     }
     if(!under&&j===0){
      for(let k of [-1,1])ray(0,h*.43*k,PI+.07*k,24*q,1.8,trim,.75)
     }
    })
   }
   if(!under){
    for(let j=0;j<2;j++){
     const q=cap((t-660-81*j)/380);if(q<=0||q>=1)continue;
     oval(U,149,(12+q*51)*z,2+q*11,tint(j?white:lit,1-q),1.56)
    }
   }
   burst(U,V,660,.66);
  }else if(rush){
   // Two gloved pressure bolts hook to the chin and the body in quick succession.
   for(let n=0;n<2;n++){
    const b=660+124*n,q=cap((t-b+254)/254),side=n?1:-1;
    const tx=U+1,ty=V+side*9;
    const pos=u=>[X+(tx-X)*u,Y+(ty-Y)*u+side*(rad?22:16)*sin(PI*u)];
    const A=bell(t,b-254,b-214,b+5,b+85);
    if(A>0){
     const pts=Array.from({length:19},(_,l)=>pos(Math.max(0,q-(1-l/18)*.54)));
     const [px,py]=pts[18];
     if(under)haze(px,py,25,mid,A*.91);
     else{
      for(let j=0;j<3;j++){
       const part=pts.slice(j*6,j*6+7);
       beamLine(part,2+3*j,n?hue:mid,n?white:lit,(.46+.27*j)*A);
       if(rad)beamLine(part.map(([a,b])=>[a,b+side*6]),1.2,lit,white,.74*A)
      }
      at(px,py,A,()=>{
       haze(0,0,21,hue,.9);
       shape('M9 -5L12 -5L12 5L6 5Q2 10 -6 8Q-12 6 -10 -2Q-9 -11 0 -9Q5 -9 8 -4Z',mid,lit,1.3);
       shape('M-8 -1Q-8 -8 -1 -7L5 -5Q-5 -4 -7 2Z',white);
       shape('M4 3Q3 -3 -1 0Q-4 3 0 6L5 5Z',hue,hot,.7);
       shape('M8 -5L8 5M10 -5L10 5',null,hot,.84)
      },atan2(pts[16][1]-py,pts[16][0]-px),z*.89);
     }
    }
    burst(tx,ty,b,n?.77:.52)
   }
  }else if(beam){
   const q=cap((t-launch)/211),A=bell(t,launch,launch+40,734,893);
   if(A>.002){
    const Len=D*q,w=(6+3.4*ease(t,555,682))*(1-ease(t,745,887));
    at(X,Y,A,()=>{
     if(under){
      for(let j=0;j<3;j++)haze(Len*(.2+.33*j),0,36,mid,.77);
     }else{
      // Bright central note with a double helix of visible harmonics.
      for(let [thick,colour] of [[2.5,tint(mid,.34)],[1.45,mid],[.96,lit],[.48,white]]){
       g.beginPath();g.moveTo(0,0);g.lineTo(Len,w*thick);g.lineTo(Len,-w*thick);g.closePath();g.fillStyle=colour;g.fill()
      }
      for(let d of [-1,1]){
       const wave=Array.from({length:37},(_,j)=>{const u=j/36;return [Len*u,d*sin(u*13.8-t*.024)*(w+8)*Math.sqrt(u)]});
       beamLine(wave,1.8,d<0?trim:hue,white,.94)
      }
      for(let j=0;j<(rad?5:3);j++){
       const u=((t-launch)/317+j/(rad?5:3))%1,h=(10+w*1.7)*u;
       oval(Len*u,0,h*.29,h,tint(hot,.74),1.4);
      }
      haze(Len,0,w*3.1,lit,.9);flare(Len,0,w*1.8,white,1,t*.003)
     }
    },angle)
   }
   burst(U,V,660,1.19);
   if(!under){
    const u=cap((t-717)/505);
    if(u>0&&u<1)for(let n=0;n<3;n++){
     const a=n*tw/3+t*.003;
     oval(U,V,23+42*u,17+35*u,tint(lit,1-u),2.7*(1-u),a,a+1.55)
    }
   }
  }else{
   const q=cap((t-launch)/(660-launch)),activity=bell(t,launch,launch+29,666,750);
   const W=X+(U-X)*q,H=Y+(V-Y)*q,spin=t*.017;
   if(activity>.001){
    if(under)haze(W,H,37,mid,activity);
    else at(W,H,activity,()=>{
     const L=Math.min(70,D*q);
     for(let j=0;j<5;j++){
      const w=(j-2)*3.8;
      g.beginPath();g.moveTo(0,w-1.7);g.quadraticCurveTo(-L*.45,w+sin(t/59+j)*12,-L*(1-.13*(j%3)),w*.33);
      g.lineTo(0,w+1.7);g.fillStyle=tint(j%2?hue:mid,.66);g.fill()
     }
     haze(0,0,30,hue,.82);
     const orb=g.createRadialGradient(0,0,1,0,0,14);
     orb.addColorStop(0,ink);orb.addColorStop(.73,ink);orb.addColorStop(.96,mid);orb.addColorStop(1,lit);
     oval(0,0,14,14,orb,0);oval(0,0,14,14,hot,1.1);
     for(let j=0;j<(rad?3:2);j++){
      const a=spin+tw*j/(rad?3:2);
      oval(0,0,17,17,j===0?white:lit,1.8,a,a+1.45);
      flare(cos(a)*17,sin(a)*17,3,hot,1,a)
     }
     g.rotate(-angle);
     for(let j of [-1,1])at(0,0,1,()=>{g.scale(j,1);shape('M1 2L9 -3Q7 5 1 2Z',rad?lit:'#ffbb42',hot,.6)});
    },angle,z*(.57+.43*q))
   }
   burst(U,V,660,.92);
   if(under){
    const u=cap((t-689)/405);
    if(u>0&&u<1)for(let j=0;j<6;j++){
     const th=j*tw/6-u*.91;
     at(U+29*u*cos(th),V+29*u*sin(th),.87*(1-u),()=>shape('M-5 5Q-10 -13 0 -22Q-3 -6 7 0Q5 7 -5 5Z',ink,hue,1.1),th+PI*.5,1+u)
    }
   }
  }
 }
 function defend(){
  const blocked=i===22,A=blocked?1-ease(t,903,1198):bell(t,180,365,1308,1592);
  if(A<.003)return;
  const hit=blocked?bell(t,464,506,551,799):0;
  const X=x-(48-hit*5)*z,Y=y-57*z;
  if(under){
   haze(X,Y,54*z,hue,.57*A);
   oval(x,y-1,54*z,9*z,tint(lit,.81*A),1.1);
   for(let n=0;n<3;n++){
    const phi=t/782+n*tw/3;oval(x,y-1,59*z,10*z,tint(hot,.86*A),1.4,phi,phi+1)
   }
  }else{
   at(X,Y,A,()=>{
    // A corner crest made of three taut ring ropes, lit from the impact side.
    g.scale(.80+.20*A-.14*hit,.42+.58*A);
    const crest='M-22 -26Q-10 -30 0 -41Q8 -32 22 -29L20 3Q20 26 1 43Q-20 27 -22 2Z';
    const grad=g.createLinearGradient(-22,0,22,0);
    grad.addColorStop(0,tint(lit,.84));grad.addColorStop(.16,tint(mid,.6));grad.addColorStop(.68,tint(ink,.74));grad.addColorStop(1,tint(hue,.16));
    shape(crest,grad,tint(ink,.79),3.5);
    shape(crest,null,lit,1.86);
    at(0,0,1,()=>shape(crest,null,hot,.78),0,.89);
    for(let n=-1;n<=1;n++){
     g.beginPath();g.moveTo(-18,-11+7*n);g.quadraticCurveTo(-7+hit*12,1+7*n,19,-10+7*n);g.lineWidth=1.42;g.strokeStyle=tint(lit,.75);g.stroke()
    }
    haze(-2,0,18,lit,.61);
    at(-1,0,1,()=>{
     shape('M-6 6Q-8 4 -10 -2Q-12 -13 -2 -13Q8 -14 8 -6C13 -6 14 -1 10 2L7 6L7 12L-5 12Z',mid,white,1.52);
     shape('M-7 -3Q-10 -11 -2 -11Q-6 -9 -7 -3M7 -5Q3 -2 6 0Q2 -5 7 -5Z',hot);
     shape('M-6 6L7 6M-6 9L7 9',null,white,1.2)
    },-.15);
    for(let j=0;j<(rad?3:1);j++)at(j*7-(rad?7:0),-23+(rad?Math.abs(j-1)*3:0),1,()=>shape('M0 -4L2 0L0 4L-2 0Z',hot));
    const shine=bell(t,384,612,756,1065);
    if(!blocked)flare(-21,21-48*ease(t,410,1030),8,white,shine,t*.002);
    if(hit>0){shape(crest,tint(white,hit*.48));flare(-6,0,14,hot,hit,.35)}
    for(let j=0;j<2;j++){
     const q=(t/945+j*.5)%1;
     oval(0,0,26+q*13,43+q*10,tint(lit,(1-q)*.79),1,2,4.43);
    }
   },-.07,z)
  }
  if(blocked){
   if(!under)for(let n=0;n<3;n++){
    const q=cap((t-251-n*22)/209);
    ray(X-z*(20+(1-q)*82),Y+(n-1)*8,0,36,2,n===1?'#ff9e54':white,bell(t,260,370,469,509))
   }
   burst(X-22*z,Y,480,.73,'#ffda86','#ef733c')
  }
 }
 function mend(){
  const a=bell(t,203,495,1193,1686);if(a<=0)return;
  const green=rad?'#68ffbe':'#7bffda',deep='#00b9a8';
  if(under){
   haze(x,y-49*z,78*z,deep,.57*a);
   for(let h=0;h<2;h++){
    const q=((t-200)/844+h*.5)%1;
    oval(x,y-2,(36+23*q)*z,(7+5*q)*z,tint(green,(1-q)*a),1.73)
   }
  }
  for(let b=0;b<2;b++){
   const q=((t-190)/1230+b*.5)%1;
   const a1=PI*(under?1:0);
   const nodes=Array.from({length:23},(_,j)=>{
    const th=a1+PI*j/22,w=(45+5*sin(q*tw))*z;
    return [x+cos(th)*w,y-(q*87+8)*z+sin(th)*8*z+cos(th)*10*z]
   });
   beamLine(nodes,under?2:1.01,green,white,a*sin(PI*q)*(under?.86:.57))
  }
  if(under)return;
  for(let j=0;j<(rad?14:10);j++){
   const q=cap((t-226-j*49)/(642+254*rng(j)));
   const X=x+(j%2?-1:1)*(31+23*rng(j+43)+4*cos(j+6*q))*z,Y=y-z*q*(82+22*rng(j+2))-4;
   at(X,Y,sin(PI*q)*a,()=>{
    haze(0,0,12,green,.88);
    if(j%3===2)flare(0,0,6,white,1,t*.003);
    else shape('M-1.3 -5H1.3V-1.2H5V1.2H1.3V5H-1.3V1.2H-5V-1.2H-1.3Z',white,deep,.85)
   },0,.57+.56*sin(PI*q))
  }
  const a2=bell(t,470,660,796,1087);
  at(cx,cy,a2,()=>{
   haze(0,0,27,green,.96);oval(0,0,11,11,'#086a6e',0);oval(0,0,11,11,hot,1.25);
   shape('M-2 -7H2V-2H7V2H2V7H-2V2H-7V-2H-2Z',green,white,.73)
  },0,z*(.4+.6*a2))
 }
 function react(){
  const lost=i===20,beat=lost?320:400,b=t-beat;
  const X=cx-13*z,Y=cy-4*z;
  if(b>-270&&b<90&&!under){
   const q=cap((b+232)/232);
   for(let n=0;n<5;n++)ray(X-(1-q)*108-4*Math.abs(n-2),Y+(n-2)*6,.12,(n===2?66:41)*(1-.4*q),n===2?3:1.5,n%2?'#ffae62':white,bell(b,-240,-133,0,42))
  }
  burst(X,Y,beat,lost?1.08:.81,'#ffd495','#ff4467');
  if(!lost)return;
  if(under){
   const q=cap((t-1199)/596);
   if(q>0&&q<1){
    oval(x,y,(12+43*q)*z,(3+7*q)*z,tint(trim,(1-q)*.81),1.5);
    for(let j=0;j<15;j++){
     const w=(j%2?1:-1)*z,d=rng(j+12);
     oval(x+w*(18+q*39*d),y-1-(4+d*7)*sin(q*PI),.8+2*q,1+q,tint(hot,.62*(1-q)))
    }
   }
  }
  // Fragments of the glove light peel off and dim before the final held pose.
  if(t>=1250&&t<2510){
   for(let h=0;h<14;h++){
    if(under!==!!(h%3))continue;
    const q=cap((t-1250-h*43)/(525+145*rng(h+4)));
    if(q>0&&q<1){
     const a=h%2?-1:1;
     const X=x+a*(24+15*rng(h+8)+q*14)*z,Y=y-z*(6+q*(29+38*rng(h+11)));
     at(X,Y,.86*sin(PI*q),()=>{
      haze(0,0,9,hue,.53);
      shape('M0 -7Q-1 -2 3 0Q4 3 0 4Q-5 4 -3 -1Z',ink,lit,.65)
     },a*(.17+.48*q),.48+.73*rng(h+3))
    }
   }
  }
 }
 function triumph(){
  const a=bell(t,407,892,2112,2801);if(a<=0)return;
  const gold='#ffca57',peach='#fff2c1';
  if(under){
   // Twin sweeping spotlights, held low behind the victor.
   for(const side of [-1,1]){
    const U=x+side*(100+28*sin(t/590)),V=y-174;
    const grd=g.createLinearGradient(U,V,x,y);
    grd.addColorStop(0,tint(side===1?lit:gold,.48*a));grd.addColorStop(1,tint(hot,.025*a));
    g.beginPath();g.moveTo(U-5,V);g.lineTo(U+6,V);g.lineTo(x+47,y);g.lineTo(x-58,y);g.closePath();g.fillStyle=grd;g.fill();
    oval(x,y,57*z,8*z,tint(side===1?lit:gold,a*.17))
   }
   haze(x,y-61*z,78*z,hue,.52*a);
   const b=bell(t,827,1014,1230,1770);
   for(let n=0;n<20;n++){
    const th=n*tw/20;
    ray(x+74*z*cos(th),y-55*z+70*z*sin(th),th,23+16*rng(n),1.7,n%3?gold:lit,.82*b)
   }
  }
  for(let n=0;n<(rad?44:32);n++){
   if(under!==(n%4!==0))continue;
   const q=(t-750-563*rng(n+1))/(1058+555*rng(n+24));
   if(q<0||q>1)continue;
   const d=rng(n+15),side=n%2?-1:1;
   const U=x+side*z*((45+42*d)*(1-Math.pow(1-q,4))+8*sin(n+q*9)),V=y-z*(25+(79+33*d)*sin(q*PI*.97));
   const c=[peach,lit,gold,trim][n%4];
   at(U,V,bell(q,0,.13,.68,.99),()=>{
    if(n%5===0)flare(0,0,6,c);
    else{g.scale(.62+.38*sin(n+q*24),1);shape('M-1 -3L2 -2L1 3L-2 2Z',c)}
   },q*7+n,1.09)
  }
  if(!under){
   for(const [u,v] of [[fx,fy],[rx,ry]]){
    const shine=bell(t,930,1114,1272,1472)+bell(t,1600,1766,1947,2210);
    haze(u,v,22*z,gold,.46*shine);
    flare(u-6*z,v-6*z,10*z,white,shine,t*.004)
   }
   const A=bell(t,1440,1712,2140,2624);
   at(x,y+2,A,()=>{
    for(let j=-1;j<=1;j++){
     const h=j===0?1:.65;
     at(17*j,-4+3*Math.abs(j),1,()=>{
      haze(0,0,16,gold,.89);
      shape('M0 -9L2.6 -3L9 -2L4 2L5 8L0 5L-5 8L-4 2L-9 -2L-2.6 -3Z',gold,peach,1.1)
     },j*.25,h);
    }
   },0,.7+.3*A)
  }
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 if(cast)ranged();
 else if(i===16||i===22)defend();
 else if(i===17||i===20)react();
 else if(i===18)mend();
 else if(i===19)triumph();
 g.restore()
}

function sample(i,t,rad){
 const {poses,path,jumps}=takes[i],k=poseAt(poses,t),set=rad?atlas.rad:atlas.std,p=set[k],z=rad?1.2:1;
 const center=key=>key[1]-(key.length>2?set[key[2]].hand[0]:0);
 let x=center(path[0]),lift=0;
 for(let j=1;j<path.length;j++){
  const lo=path[j-1],hi=path[j];
  if(t>=hi[0]){x=center(hi);continue}
  x=mix(x,center(hi),R(t,lo[0],hi[0]));break
 }
 if(k<=3||k===8||k===24){
  const bias=(rad?[-.42,-.44,-.43,-.50,0,0,0,0,-.46]:[-.38,-.35,-.39,-.51,0,0,0,0,-.43])[k]??(rad?-.42:-.45);
  x+=((rad?-.42:-.38)-bias)*p.width
 }
 for(const [a,b,H] of jumps)if(t>a&&t<b){const u=(t-a)/(b-a);lift=H*u*(1-u)*4}
 const y=ground-lift,fx=x+p.hand[0],fy=y+p.hand[1],rx=x+p.rear[0],ry=y+p.rear[1],mx=x+p.mouth[0],my=y+p.mouth[1];
 const cx=x+(mx-x)*.42,cy=y-p.height*.54,hx=mx+6*z,hy=my-6*z;
 return {i,k,t,rad,p,x,y,z,cx,cy,hx,hy,fx,fy,rx,ry,mx,my,lift}
}
function effects(g,s,under){g.save();melee(g,s,under);knockoutSpells(g,s,under);g.restore()}
function shadow(g,x,w,f){
 g.save();g.translate(x,ground);g.scale(w,5.8);g.globalAlpha*=f;
 const shade=g.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#010414eb');shade.addColorStop(.55,'#010512b5');shade.addColorStop(1,'#02051200');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
function paintPose(g,{p,x,y}){
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-2*d),dh=p.height/(h-2*d);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh)
}
function drawBody(g,s,clean=false){
 const {i,k,t,rad,x,z,lift,p}=s;
 const footX=x+((k===0||k===2||k===8)?(rad?-.08:-.11):-.04)*p.width;
 shadow(g,footX,Math.min(61*z,p.width*.53)-lift*.28,.84-lift*.013);
 if(!clean&&((i===9&&t>=452&&t<730)||(i===15&&t>=2082&&t<2370))){
  for(const dt of [112,60]){
   const q=sample(i,t-dt,rad);
   if(q.x-x<6)continue;
   g.save();g.globalAlpha*=dt===60?.21:.105;paintPose(g,q);g.restore()
  }
 }
 paintPose(g,s);
}
function liveSample(i,t,rad){
 const s=sample(i,t,rad);
 s.pose=s.p.name;
 return s;
}
function scenery(g,s){
 const {i,t}=s;
 const ac=i===15?pulse(t,110,600,3500,4100):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
