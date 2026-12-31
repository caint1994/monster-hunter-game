// Sicklecap • Standard and Radiant battle animation
window.ScanbornRemakes.register('Sicklecap',function(images){
'use strict';
const atlas={std:[
  {"src":"std1","name":"Watch","rect":[0,0,298,320],"pad":5,"width":94.74957720012527,"height":102,"ink":94.74957720012527,"hand":[-32.21485624804259,-7.139999999999995],"rear":[18.949915440025052,-5.100000000000005],"mouth":[-25.582385844033826,-52.02]},
  {"src":"std1","name":"Inhale","rect":[298,0,302,316],"pad":5,"width":100.61120629481567,"height":104,"ink":100.61120629481567,"hand":[-49.29949108445968,-19.759999999999994],"rear":[21.128353321911288,-5.200000000000005],"mouth":[-30.1833618884447,-54.08]},
  {"src":"std1","name":"Flex","rect":[600,0,310,316],"pad":5,"width":96.8743933216851,"height":100,"ink":96.8743933216851,"hand":[-39.71850126189089,-8.999999999999996],"rear":[30.031061929722387,-8.999999999999996],"mouth":[-30.031061929722384,-42.00000000000001]},
  {"src":"std1","name":"Coil","rect":[910,0,321,287],"pad":5,"width":96.18568541211165,"height":89,"ink":96.18568541211165,"hand":[-30.77941933187573,-2.6700000000000026],"rear":[30.779419331875726,-3.560000000000003],"mouth":[-29.817562477754613,-27.590000000000003]},
  {"src":"std1","name":"Wind-up","rect":[0,320,311,313],"pad":5,"width":103.3123948156405,"height":104,"ink":103.3123948156405,"hand":[-47.52370161519463,-11.439999999999998],"rear":[50.62307345966384,-59.28000000000001],"mouth":[-29.960594496535748,-53.04]},
  {"src":"std1","name":"Jab","rect":[311,320,341,302],"pad":5,"width":108.11586358846633,"height":92,"ink":108.11586358846633,"hand":[-52.9767731583485,-29.439999999999994],"rear":[52.9767731583485,-11.96],"mouth":[-17.298538174154608,-45.08]},
  {"src":"std1","name":"Carve","rect":[652,320,338,317],"pad":5,"width":98.50921037852409,"height":90,"ink":98.50921037852409,"hand":[-48.2695130854768,-0.9000000000000008],"rear":[45.31423677412108,-37.800000000000004],"mouth":[-31.52294732112771,-41.4]},
  {"src":"std1","name":"Reverse","rect":[990,320,349,308],"pad":5,"width":110.7787698878303,"height":93,"ink":110.7787698878303,"hand":[-54.28159724503684,-44.64],"rear":[46.52708335288873,-17.669999999999995],"mouth":[-6.646726193269817,-52.080000000000005]},
  {"src":"std1","name":"Uppercut","rect":[0,637,323,305],"pad":5,"width":106.04137690022715,"height":98,"ink":106.04137690022715,"hand":[-51.9602746811113,-77.42],"rear":[33.93324060807268,-13.72],"mouth":[-16.96662030403634,-77.42]},
  {"src":"std1","name":"Low sweep","rect":[323,637,376,287],"pad":5,"width":99.52004762270528,"height":78,"ink":99.52004762270528,"hand":[-48.764823335125584,-9.36],"rear":[43.78882095399032,-15.599999999999996],"mouth":[-31.84641523926569,-34.31999999999999]},
  {"src":"std1","name":"Twin cut","rect":[699,637,346,292],"pad":5,"width":99.73269403655979,"height":84,"ink":99.73269403655979,"hand":[-48.8690200779143,-23.520000000000003],"rear":[-40.890404554989516,-11.760000000000002],"mouth":[-26.927827389871144,-43.68]},
  {"src":"std1","name":"Follow-through","rect":[1045,637,353,305],"pad":5,"width":100.24012263550645,"height":90,"ink":100.24012263550645,"hand":[49.11766009139816,-25.200000000000003],"rear":[49.11766009139816,-45.9],"mouth":[-30.072036790651936,-47.7]},
  {"src":"std2","name":"Spring","rect":[0,0,336,280],"pad":5,"width":96.13383383383385,"height":77,"ink":96.13383383383385,"hand":[44.22156356356356,-9.24],"rear":[47.10557857857859,-29.26],"mouth":[-30.76282682682683,-21.560000000000002]},
  {"src":"std2","name":"Bound","rect":[336,0,303,327],"pad":5,"width":92.50881122905085,"height":93,"ink":92.50881122905085,"hand":[45.329317502234915,-30.689999999999998],"rear":[29.602819593296267,-17.669999999999995],"mouth":[-31.452995817877287,-50.220000000000006]},
  {"src":"std2","name":"Overhead","rect":[639,0,299,287],"pad":5,"width":112.24211060932588,"height":100,"ink":112.24211060932588,"hand":[-54.998634198569675,-68],"rear":[31.427790970611248,-98],"mouth":[-31.427790970611248,-55.00000000000001]},
  {"src":"std2","name":"Dive","rect":[938,0,315,296],"pad":5,"width":94.41976566479877,"height":88,"ink":94.41976566479877,"hand":[-46.2656851757514,-4.400000000000004],"rear":[-21.716546102903717,-1.7600000000000016],"mouth":[-22.660743759551703,-34.32]},
  {"src":"std2","name":"Land","rect":[0,327,297,306],"pad":5,"width":82.23693100995732,"height":82,"ink":82.23693100995732,"hand":[-37.82898826458037,-0.8200000000000007],"rear":[-4.111846550497865,-0.8200000000000007],"mouth":[-24.671079302987195,-34.440000000000005]},
  {"src":"std2","name":"Dash","rect":[297,327,347,273],"pad":5,"width":105.99724941347787,"height":88,"ink":105.99724941347787,"hand":[51.938652212604154,-42.239999999999995],"rear":[51.938652212604154,-22.880000000000003],"mouth":[-37.099037294717256,-39.599999999999994]},
  {"src":"std2","name":"Pivot","rect":[644,327,350,317],"pad":5,"width":103.43475391979221,"height":94,"ink":103.43475391979221,"hand":[-50.68302942069818,-40.42],"rear":[50.68302942069818,-40.42],"mouth":[-27.927383558343898,-64.86]},
  {"src":"std2","name":"Aerial turn","rect":[994,327,288,294],"pad":5,"width":94.04434191355026,"height":89,"ink":94.04434191355026,"hand":[-46.08172753763962,-36.49],"rear":[33.85596308887809,-46.28],"mouth":[-23.511085478387564,-58.739999999999995]},
  {"src":"std2","name":"Cap dip","rect":[0,644,273,285],"pad":5,"width":88.17693779904306,"height":92,"ink":88.17693779904306,"hand":[-12.34477129186603,-0.9200000000000008],"rear":[13.226540669856462,-0.9200000000000008],"mouth":[-22.044234449760765,-36.800000000000004]},
  {"src":"std2","name":"Spore bloom","rect":[273,644,326,304],"pad":5,"width":116.50407478427611,"height":105,"ink":116.50407478427611,"hand":[-57.0869966442953,-7.349999999999995],"rear":[41.9414669223394,-7.349999999999995],"mouth":[-23.300814956855223,-79.8]},
  {"src":"std2","name":"Aim","rect":[599,644,354,285],"pad":5,"width":123.66381625441696,"height":99,"ink":123.66381625441696,"hand":[-60.59526996466431,-71.28],"rear":[45.75561201413427,-9.899999999999999],"mouth":[-17.312934275618375,-65.33999999999999]},
  {"src":"std2","name":"Gather","rect":[953,644,273,302],"pad":5,"width":87.02273032500672,"height":95,"ink":87.02273032500672,"hand":[-6.961818426000539,-13.3],"rear":[-6.961818426000539,-13.3],"mouth":[-24.366364491001885,-50.35]},
  {"src":"std3","name":"Cross guard","rect":[0,0,302,320],"pad":5,"width":97.8775118142593,"height":103,"ink":97.8775118142593,"hand":[-33.278354016848155,-40.17],"rear":[17.617952126566678,-42.230000000000004],"mouth":[-27.405703307992603,-58.71000000000001]},
  {"src":"std3","name":"Brace","rect":[302,0,309,282],"pad":5,"width":91.3196363141216,"height":89,"ink":91.3196363141216,"hand":[-40.1806399782135,-8.009999999999998],"rear":[23.743105441671617,-10.68],"mouth":[-26.482694531095266,-39.16]},
  {"src":"std3","name":"Flinch","rect":[611,0,332,308],"pad":5,"width":106.42109043568044,"height":97,"ink":106.42109043568044,"hand":[-52.146334313483415,-28.130000000000003],"rear":[24.4768508002065,-15.520000000000003],"mouth":[-32.990538035060936,-64.99]},
  {"src":"std3","name":"Knockback","rect":[943,0,340,278],"pad":5,"width":114.39734660033166,"height":92,"ink":114.39734660033166,"hand":[-56.05469983416251,-39.56],"rear":[27.455363184079598,-13.800000000000002],"mouth":[-24.02344278606965,-57.96]},
  {"src":"std3","name":"Stagger","rect":[0,320,281,300],"pad":5,"width":87.28271956254882,"height":91,"ink":87.28271956254882,"hand":[-32.29460623814306,-0.9100000000000008],"rear":[41.89570539002343,-23.66],"mouth":[-27.057643064390135,-41.86]},
  {"src":"std3","name":"Kneel","rect":[281,320,270,283],"pad":5,"width":75.78251837647811,"height":82,"ink":75.78251837647811,"hand":[-33.34430808565037,-2.460000000000002],"rear":[34.10213326941515,-1.6400000000000015],"mouth":[-18.187804410354744,-34.440000000000005]},
  {"src":"std3","name":"Fallen","rect":[551,320,346,214],"pad":5,"width":98.28500414250207,"height":60,"ink":98.28500414250207,"hand":[-48.15965202982601,-1.200000000000001],"rear":[39.31400165700083,-1.200000000000001],"mouth":[-22.605550952775477,-12.599999999999998]},
  {"src":"std3","name":"Restore","rect":[897,320,281,309],"pad":5,"width":91.33946488294315,"height":102,"ink":91.33946488294315,"hand":[-32.882207357859535,-6.120000000000005],"rear":[19.181287625418058,-6.120000000000005],"mouth":[-27.401839464882944,-58.14000000000001]},
  {"src":"std3","name":"Challenge","rect":[0,629,314,298],"pad":5,"width":109.63725490196077,"height":106,"ink":109.63725490196077,"hand":[-53.72225490196078,-74.19999999999999],"rear":[26.312941176470584,-6.360000000000006],"mouth":[-26.312941176470584,-73.14]},
  {"src":"std3","name":"Leap","rect":[314,629,300,252],"pad":5,"width":121.56879050787009,"height":95,"ink":121.56879050787009,"hand":[-59.56870734885634,-65.55],"rear":[58.35301944377764,-46.55],"mouth":[-24.31375810157402,-62.699999999999996]},
  {"src":"std3","name":"Triumph","rect":[614,629,333,300],"pad":5,"width":114.65616476327753,"height":103,"ink":114.65616476327753,"hand":[-53.888397438740434,-8.239999999999997],"rear":[45.86246590531101,-8.239999999999997],"mouth":[-26.37091789555383,-64.89]},
  {"src":"std3","name":"Salute","rect":[947,629,306,320],"pad":5,"width":100.26568820661757,"height":105,"ink":100.26568820661757,"hand":[19.050480759257333,-31.500000000000004],"rear":[44.116902810911725,-64.05],"mouth":[-28.07439269785292,-52.5]}
],rad:[
  {"src":"rad1","name":"Watch","rect":[0,0,297,319],"pad":5,"width":113.69949264015032,"height":122.39999999999999,"ink":113.69949264015032,"hand":[-45.479797056060136,-3.672000000000003],"rear":[36.3838376448481,-3.672000000000003],"mouth":[-31.835857939242093,-62.424]},
  {"src":"rad1","name":"Inhale","rect":[297,0,313,319],"pad":5,"width":120.7334475537788,"height":124.8,"ink":120.7334475537788,"hand":[-59.15938930135161,-27.455999999999996],"rear":[37.42736874167144,-2.496000000000002],"mouth":[-35.01269979059586,-66.144]},
  {"src":"rad1","name":"Flex","rect":[610,0,300,313],"pad":5,"width":116.24927198602212,"height":120,"ink":116.24927198602212,"hand":[-45.33721607454863,-8.399999999999995],"rear":[45.33721607454863,-11.999999999999996],"mouth":[-34.87478159580664,-52.8]},
  {"src":"rad1","name":"Coil","rect":[910,0,305,294],"pad":5,"width":115.42282249453397,"height":106.8,"ink":115.42282249453397,"hand":[-42.70644432297757,-3.204000000000003],"rear":[50.78604189759494,-4.272000000000004],"mouth":[-27.70147739868815,-34.175999999999995]},
  {"src":"rad1","name":"Wind-up","rect":[0,319,310,312],"pad":5,"width":123.9748737787686,"height":124.8,"ink":123.9748737787686,"hand":[-43.391205822569006,-6.2400000000000055],"rear":[59.50793941380893,-59.903999999999996],"mouth":[-33.47321592026752,-58.656]},
  {"src":"rad1","name":"Jab","rect":[310,319,358,296],"pad":5,"width":129.7390363061596,"height":110.39999999999999,"ink":129.7390363061596,"hand":[-63.5721277900182,-36.431999999999995],"rear":[54.490395248587035,-6.624000000000005],"mouth":[-19.46085544592394,-57.407999999999994]},
  {"src":"rad1","name":"Carve","rect":[668,319,335,300],"pad":5,"width":118.2110524542289,"height":108,"ink":118.2110524542289,"hand":[-57.923415702572164,-1.080000000000001],"rear":[55.55919465348758,-27],"mouth":[-35.46331573626867,-45.36000000000001]},
  {"src":"rad1","name":"Reverse","rect":[1003,319,366,296],"pad":5,"width":132.93452386539636,"height":111.6,"ink":132.93452386539636,"hand":[-65.13791669404421,-59.148],"rear":[45.19773811423476,-6.696000000000006],"mouth":[-9.305416670577745,-64.72800000000001]},
  {"src":"rad1","name":"Uppercut","rect":[0,631,331,301],"pad":5,"width":127.24965228027257,"height":117.6,"ink":127.24965228027257,"hand":[-62.35232961733356,-92.904],"rear":[36.90239916127905,-12.935999999999998],"mouth":[-22.90493741044906,-84.672]},
  {"src":"rad1","name":"Low sweep","rect":[331,631,357,292],"pad":5,"width":119.42405714724633,"height":93.6,"ink":119.42405714724633,"hand":[-58.5177880021507,-6.551999999999995],"rear":[56.12930685920577,-21.528],"mouth":[-19.10784914355941,-35.568]},
  {"src":"rad1","name":"Twin cut","rect":[688,631,346,294],"pad":5,"width":119.67923284387174,"height":100.8,"ink":119.67923284387174,"hand":[-58.642824093497154,-29.232000000000003],"rear":[-47.871693137548704,-13.104],"mouth":[-21.54226191189691,-47.376]},
  {"src":"rad1","name":"Follow-through","rect":[1034,631,322,303],"pad":5,"width":120.28814716260774,"height":108,"ink":120.28814716260774,"hand":[58.94119210967779,-51.839999999999996],"rear":[56.53542916642564,-27],"mouth":[-39.69508856366055,-59.400000000000006]},
  {"src":"rad2","name":"Spring","rect":[0,0,344,269],"pad":5,"width":115.3606006006006,"height":92.39999999999999,"ink":115.3606006006006,"hand":[50.75866426426426,-3.696000000000003],"rear":[56.526694294294295,-14.784],"mouth":[-32.300968168168176,-24.948]},
  {"src":"rad2","name":"Bound","rect":[344,0,337,317],"pad":5,"width":111.01057347486102,"height":111.6,"ink":111.01057347486102,"hand":[54.3951810026819,-42.408],"rear":[43.2941236551958,-21.203999999999994],"mouth":[-34.413277777206915,-53.568]},
  {"src":"rad2","name":"Overhead","rect":[681,0,326,273],"pad":5,"width":134.69053273119104,"height":120,"ink":134.69053273119104,"hand":[-65.9983610382836,-78],"rear":[65.9983610382836,-86.39999999999999],"mouth":[-25.591201218926297,-56.4]},
  {"src":"rad2","name":"Dive","rect":[1007,0,336,312],"pad":5,"width":113.30371879775852,"height":105.6,"ink":113.30371879775852,"hand":[-55.518822210901675,-3.168000000000003],"rear":[-35.12415282730514,-2.112000000000002],"mouth":[-29.458966887417215,-44.352000000000004]},
  {"src":"rad2","name":"Land","rect":[0,317,325,314],"pad":5,"width":98.68431721194878,"height":98.39999999999999,"ink":98.68431721194878,"hand":[-48.355315433854905,-0.9840000000000008],"rear":[-0.9868431721194887,-0.9840000000000008],"mouth":[-19.736863442389758,-37.391999999999996]},
  {"src":"rad2","name":"Dash","rect":[325,317,328,292],"pad":5,"width":127.19669929617345,"height":105.6,"ink":127.19669929617345,"hand":[62.32638265512499,-39.071999999999996],"rear":[58.510481676239785,-24.287999999999997],"mouth":[-38.15900978885203,-48.57599999999999]},
  {"src":"rad2","name":"Pivot","rect":[653,317,350,321],"pad":5,"width":124.12170470375065,"height":112.8,"ink":124.12170470375065,"hand":[-60.81963530483782,-50.75999999999999],"rear":[60.81963530483782,-49.63199999999999],"mouth":[-38.4777284581627,-74.448]},
  {"src":"rad2","name":"Aerial turn","rect":[1003,317,339,300],"pad":5,"width":112.8532102962603,"height":106.8,"ink":112.8532102962603,"hand":[-55.29807304516755,-50.196],"rear":[54.16954094220494,-22.427999999999997],"mouth":[-16.92798154443905,-70.48799999999999]},
  {"src":"rad2","name":"Cap dip","rect":[0,638,302,314],"pad":5,"width":105.81232535885167,"height":110.39999999999999,"ink":105.81232535885167,"hand":[-14.813725550239235,-2.208000000000002],"rear":[9.523109282296646,-2.208000000000002],"mouth":[-19.0462185645933,-52.992]},
  {"src":"rad2","name":"Spore bloom","rect":[302,638,351,308],"pad":5,"width":139.80488974113132,"height":126,"ink":139.80488974113132,"hand":[-68.50439597315435,-25.199999999999996],"rear":[47.533662511984645,-16.38],"mouth":[-19.572684563758386,-88.19999999999999]},
  {"src":"rad2","name":"Aim","rect":[653,638,363,293],"pad":5,"width":148.39657950530034,"height":118.8,"ink":148.39657950530034,"hand":[-72.71432395759716,-89.1],"rear":[63.81052918727915,-20.196000000000005],"mouth":[-11.871726360424029,-83.16]},
  {"src":"rad2","name":"Gather","rect":[1016,638,295,316],"pad":5,"width":104.42727639000806,"height":114,"ink":104.42727639000806,"hand":[-11.487000402900886,-10.259999999999996],"rear":[-6.265636583400483,-10.259999999999996],"mouth":[-25.062546333601933,-59.28]},
  {"src":"rad3","name":"Cross guard","rect":[0,0,311,324],"pad":5,"width":117.45301417711114,"height":123.6,"ink":117.45301417711114,"hand":[-46.98120567084446,-30.9],"rear":[23.490602835422223,-30.9],"mouth":[-29.363253544277786,-66.744]},
  {"src":"rad3","name":"Brace","rect":[311,0,293,307],"pad":5,"width":109.5835635769459,"height":106.8,"ink":109.5835635769459,"hand":[-39.450082887700525,-18.156000000000002],"rear":[38.35424725193106,-23.495999999999995],"mouth":[-27.395890894236476,-43.788000000000004]},
  {"src":"rad3","name":"Flinch","rect":[604,0,343,309],"pad":5,"width":127.70530852281652,"height":116.39999999999999,"ink":127.70530852281652,"hand":[-62.57560117618009,-34.92],"rear":[39.58864564207313,-16.296],"mouth":[-45.973911068213944,-62.856]},
  {"src":"rad3","name":"Knockback","rect":[947,0,349,280],"pad":5,"width":137.27681592039798,"height":110.39999999999999,"ink":137.27681592039798,"hand":[-67.265639800995,-44.16],"rear":[45.30134925373133,-3.3120000000000025],"mouth":[-19.21875422885572,-66.24]},
  {"src":"rad3","name":"Stagger","rect":[0,324,314,319],"pad":5,"width":104.73926347505858,"height":109.2,"ink":104.73926347505858,"hand":[-40.84831275527285,-1.092000000000001],"rear":[50.274846468028116,-22.931999999999995],"mouth":[-29.326993773016405,-51.324]},
  {"src":"rad3","name":"Kneel","rect":[314,324,277,308],"pad":5,"width":90.93902205177373,"height":98.39999999999999,"ink":90.93902205177373,"hand":[-44.56012080536913,-0.9840000000000008],"rear":[41.83195014381592,-0.9840000000000008],"mouth":[-22.734755512943433,-39.36]},
  {"src":"rad3","name":"Fallen","rect":[591,324,357,223],"pad":5,"width":117.94200497100249,"height":72,"ink":117.94200497100249,"hand":[-57.79158243579122,-0.7200000000000006],"rear":[53.07390223695111,-0.7200000000000006],"mouth":[-27.12666114333057,-15.119999999999997]},
  {"src":"rad3","name":"Restore","rect":[948,324,286,322],"pad":5,"width":109.60735785953177,"height":122.39999999999999,"ink":109.60735785953177,"hand":[-42.746869565217395,-4.896000000000004],"rear":[35.07435451505016,-4.896000000000004],"mouth":[-29.59398662207358,-72.21600000000001]},
  {"src":"rad3","name":"Challenge","rect":[0,646,320,316],"pad":5,"width":131.5647058823529,"height":127.19999999999999,"ink":131.5647058823529,"hand":[-64.46670588235293,-90.31199999999998],"rear":[55.25717647058823,-7.632000000000006],"mouth":[-18.419058823529408,-80.136]},
  {"src":"rad3","name":"Leap","rect":[320,646,338,251],"pad":5,"width":145.88254860944411,"height":114,"ink":145.88254860944411,"hand":[-71.48244881862762,-63.84],"rear":[71.48244881862762,-68.39999999999999],"mouth":[-23.341207777511055,-68.39999999999999]},
  {"src":"rad3","name":"Triumph","rect":[658,646,356,321],"pad":5,"width":137.58739771593304,"height":123.6,"ink":137.58739771593304,"hand":[-64.66607692648853,-18.540000000000003],"rear":[64.66607692648853,-18.540000000000003],"mouth":[-38.524471360461256,-72.924]},
  {"src":"rad3","name":"Salute","rect":[1014,646,307,321],"pad":5,"width":120.31882584794107,"height":126,"ink":120.31882584794107,"hand":[15.64144736023234,-18.900000000000002],"rear":[19.251012135670575,-114.66000000000001],"mouth":[-27.673329945026445,-61.74]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Frost Carve","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660,838,1024]},
  {"i":2,"name":"Spore Burst","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Crosscut","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"],"hits":[660,866]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,889]},
  {"i":12,"name":"Switchback","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[660,1193]},
  {"i":13,"name":"Venom Hook","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660,1144]},
  {"i":15,"name":"Whiteout Waltz","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370,2521,2701]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":840,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[660]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":480,"impact":480,"aliases":["Guard Hit"],"hits":[]}
];
// All positions are on the game's shared 360 x 200 stage and its audio clock.
const X=253,ground=151,TX=96,TY=103;
const C=u=>Math.max(0,Math.min(1,u)),mix=(a,b,t)=>a+(b-a)*t,step=u=>(u=C(u),u*u*(3-2*u));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2;
const prng=n=>((sin(n*56.913+18.443)*41925)%1+1)%1;

const beats=Object.fromEntries(actions.map(a=>[a.i,a.hits]));
const takes={};
// Each hold is a separate complete drawing, no part of it is bent or stretched.
// A position key is [time, centre] or [time, point on target, contact cel].
function poseAt(q,t){let k=q[0];for(let j=1;j<q.length;j+=2){if(t<q[j])break;k=q[j+1]}return k}
function take(i,poses,travel=[],jumps=[]){takes[i]={poses,path:[[0,X],...travel],jumps}}
function character(i,t,rad){
 const {poses,path,jumps}=takes[i],k=poseAt(poses,t),set=rad?atlas.rad:atlas.std,p=set[k],z=rad?1.2:1;
 const center=key=>key[1]-(key.length>2?set[key[2]].hand[0]:0);
 let x=center(path[0]),lift=0;
 for(let j=1;j<path.length;j++){
  const lo=path[j-1],hi=path[j];
  if(t>=hi[0]){x=center(hi);continue}
  x=mix(center(lo),center(hi),R(t,lo[0],hi[0]));break
 }
 for(const [a,b,h] of jumps)if(t>a&&t<b){const u=(t-a)/(b-a);lift=h*4*u*(1-u)}
 const y=ground-lift,fx=x+p.hand[0],fy=y+p.hand[1],rx=x+p.rear[0],ry=y+p.rear[1],mx=x+p.mouth[0],my=y+p.mouth[1];
 const cx=x+p.mouth[0]*.23,cy=y-p.height*.48;
 return {i,k,t,rad,p,x,y,z,cx,cy,fx,fy,rx,ry,mx,my,lift}
}
function sample(i,t,rad){
 return character(i,t,rad)
}

// All cue times and contact offsets use the same clock as the game's sound bank.
// Watch, flex, rock onto the leading leg, settle. The cries play one after the other.
take(0,[0,437,1,818,0,1124,2,1454,1,1749,0,2222,1,2702,0,2996,2,3408,3,3593,2,3927,1,4227,0],
 [[2996,253],[3500,250],[3731,251],[3980,253]]);
// Frost Carve: R L R. Half-steps between cuts.
take(1,[0,147,2,249,3,379,17,504,4,614,6,750,18,806,7,913,3,987,6,1117,11,1262,12,1372,13,1573,16,1667,2,1765,0],
 [[175,253],[311,259],[478,202],[632,113,6],[713,113,6],[774,167],[822,113,7],[869,113,7],[951,174],[1011,110,6],[1093,110,6],[1233,174],[1342,178],[1575,256],[1724,253]],[[341,560,5],[1338,1573,14]]);
// Toxic gills open towards the target, then fold back into the cap.
take(2,[0,87,23,203,20,364,21,741,22,951,20,1149,2,1342,1,1494,0],
 [[77,253],[234,258],[418,242],[617,249],[926,246],[1138,256],[1344,253]]);
take(3,[0,214,2,324,3,420,17,548,5,735,11,855,13,1044,12,1145,2,1288,0],
 [[210,253],[332,261],[464,220],[623,114,5],[697,114,5],[811,179],[1034,255],[1216,253]],[[356,563,5],[800,1044,11]]);
take(4,[0,91,12,219,13,329,14,534,15,714,16,964,3,1136,13,1359,12,1484,1,1632,0],
 [[109,253],[208,261],[432,209],[524,194],[649,112,15],[698,112,15],[779,162],[1075,172],[1356,257],[1545,253]],[[177,714,41],[1084,1359,16]]);
take(5,[0,103,4,244,23,349,22,547,11,777,35,984,23,1246,2,1543,0],
 [[101,253],[255,261],[393,236],[589,257],[977,249],[1410,253]]);
take(6,[0,125,1,276,12,385,13,544,5,746,3,892,18,1037,17,1189,2,1366,0],
 [[194,253],[324,263],[500,185],[630,119,5],[701,119,5],[836,186],[982,221],[1174,258],[1353,253]],[[325,623,14],[830,1174,6]]);
take(7,[0,133,20,258,23,361,21,608,31,802,23,1062,35,1277,1,1504,0],
 [[101,253],[268,251],[388,244],[544,253],[889,254],[1146,253]]);
take(8,[0,183,3,285,4,424,17,547,4,617,6,736,18,827,7,996,11,1180,18,1344,13,1564,16,1690,2,1816,0],
 [[174,253],[302,263],[478,196],[638,113,6],[698,113,6],[770,174],[848,109,7],[942,109,7],[1129,173],[1277,184],[1571,257],[1749,253]],[[364,572,7],[1294,1564,14]]);
take(9,[0,178,2,286,3,376,12,485,17,598,9,802,11,972,18,1084,17,1258,3,1437,0],
 [[184,253],[399,265],[483,236],[637,110,9],[705,110,9],[793,119,9],[945,176],[1090,206],[1263,257],[1416,253]],[[461,628,3],[990,1255,6]]);
take(10,[0,143,3,250,12,379,17,502,9,615,8,836,4,1001,11,1218,13,1388,16,1518,2,1635,0],
 [[164,253],[310,261],[501,180],[639,110,8],[705,110,8],[915,175],[1138,196],[1388,259],[1556,253]],[[349,555,5],[1151,1388,13]]);
take(11,[0,111,23,225,4,353,22,478,18,574,5,805,11,963,35,1203,2,1419,0],
 [[139,253],[261,260],[393,238],[494,253],[621,228],[855,255],[1173,251],[1356,253]]);
// Switchback: bounce out of the first hook, turn in the air and double back.
take(12,[0,106,2,200,3,321,17,489,12,591,8,754,13,878,19,1022,15,1249,16,1422,3,1560,13,1737,12,1853,1,1968,0],
 [[150,253],[262,264],[487,178],[625,113,8],[705,113,8],[934,223],[1022,209],[1184,111,15],[1234,111,15],[1348,167],[1508,181],[1746,258],[1917,253]],[[289,478,7],[602,1249,36],[1501,1737,13]]);
take(13,[0,111,20,265,23,378,17,491,4,583,8,803,7,1018,11,1144,18,1293,13,1445,12,1572,23,1737,0],
 [[111,253],[302,262],[476,192],[635,114,8],[765,114,8],[832,121,7],[997,178],[1132,190],[1444,255],[1577,250],[1720,253]],[[334,573,6],[1191,1445,11]]);
take(14,[0,145,3,267,12,392,17,531,9,613,8,731,13,813,14,1011,15,1198,16,1448,3,1553,13,1738,12,1845,2,1948,0],
 [[158,253],[306,264],[506,182],[626,109,8],[694,109,8],[879,186],[1000,182],[1138,110,15],[1196,110,15],[1279,158],[1508,172],[1735,258],[1922,253]],[[337,527,6],[676,1198,45],[1514,1738,12]]);
// Whiteout Waltz. Conjure frost at 351, spores at 794, turn into the gale
// at 1259. Two aerial feints at 1877 and 2026 precede the three real hits.
take(15,[0,153,2,309,23,538,20,765,21,1035,35,1214,18,1397,12,1534,13,1671,19,1833,7,1977,18,2115,19,2209,4,2324,6,2443,18,2498,7,2590,14,2650,15,2764,16,2999,3,3133,13,3345,12,3493,35,3702,34,3964,1,4084,0],
 [[144,253],[397,252],[603,256],[822,243],[1044,253],[1271,245],[1441,254],[1758,238],[1895,213],[2029,231],[2195,207],[2358,112,6],[2408,112,6],[2460,171],[2513,111,7],[2563,111,7],[2613,175],[2698,107,15],[2761,107,15],[2843,156],[3054,169],[3345,258],[3519,253]],[[1498,2324,31],[2559,2764,13],[3072,3345,17]]);
take(16,[0,188,2,347,23,518,24,831,25,1024,24,1437,23,1661,2,1844,0],[[388,253],[580,249],[864,255],[1116,250],[1563,253]]);
take(17,[0,391,26,503,27,728,28,913,3,1086,2,1294,0],
 [[382,253],[592,273],[737,266],[900,261],[1135,250],[1334,253]],[[433,728,13]]);
take(18,[0,125,28,380,20,545,23,784,31,1186,1,1470,34,1707,0]);
take(19,[0,131,2,293,32,421,12,510,13,601,33,907,13,1020,16,1166,3,1324,32,1576,35,1773,34,2143,32,2445,34],
 [[335,253],[679,249],[1031,254],[1307,253]],[[510,1020,31]]);
take(20,[0,310,26,487,27,729,28,931,29,1240,30],
 [[300,253],[545,267],[731,263],[917,257],[1218,250]],[[379,729,11]]);
take(21,[0,112,2,230,23,326,3,422,17,532,4,607,10,874,11,1033,18,1165,13,1335,16,1458,1,1592,0],
 [[187,253],[326,263],[482,199],[632,108,10],[824,108,10],[1000,176],[1132,190],[1335,254],[1455,253]],[[373,583,10],[1112,1335,13]]);
take(22,[24,479,25,763,24,1009,23,1259,2,1442,0],
 [[469,253],[559,266],[722,261],[951,250],[1301,253]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Contact effects for Sicklecap. The cut detaches from the blade on impact.
// Sample the same cel again for the origin so that rewinding a hit is exact.
function sickleMelee(g,s,under){
 const {i,t,rad,cx,cy,fx,fy,rx,ry}=s;
 if(![1,3,4,6,8,9,10,12,13,14,21].includes(i))return;
 const hits=beats[i],first=hits[0],last=hits[hits.length-1];
 if(t<first-475||t>last+879)return;
 const white='#fbffff',light=rad?'#b4fdff':'#d3faff',ice=rad?'#41ecff':'#74dfff',
       blue=rad?'#505dff':'#167ef5',deep=rad?'#381ea8':'#143893',
       venom=rad?'#ff2794':'#b0f613',sugar=rad?'#ffb5eb':'#f6ff9d',
       sap=rad?'#a00074':'#40ba44',mint='#71ffce',boost=rad?1.085:1;
 const tint=(c,a)=>c+Math.round(C(a)*255).toString(16).padStart(2,'0');
 function layer(x,y,a,draw,angle=0,scale=1){
  if(a<.003||scale<.003)return;
  g.save();g.globalAlpha*=C(a);g.translate(x,y);
  if(angle)g.rotate(angle);
  if(scale!==1)g.scale(scale,scale);
  draw();g.restore()
 }
 function pen(c,w){
  if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=c;g.fill()}
 }
 function path(c,w,...points){
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
  if(!w)g.closePath();
  pen(c,w)
 }
 function loop(x,y,rx,ry,c,w=0,from=0,to=TAU,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,from,to);pen(c,w)
 }
 function ramp(x1,y1,x2,y2,...colors){
  const f=g.createLinearGradient(x1,y1,x2,y2);
  colors.forEach((c,j)=>f.addColorStop(j/(colors.length-1),c));return f
 }
 function bloom(x,y,r,c,a){
  if(a<.003||r<=0)return;
  const q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,tint(c,a));q.addColorStop(.28,tint(c,a*.78));q.addColorStop(1,c+'00');
  g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function glint(x,y,r,c,angle=0,a=1){
  layer(x,y,a,()=>path(c,0,0,-1,.11,-.13,.74,0,.11,.13,0,1,-.11,.13,-.74,0,-.11,-.13),angle,r)
 }
 function splinter(x,y,r,angle,a,hue=false){
  layer(x,y,a,()=>{
   path(hue?sap:blue,0,-.73,.13,-.16,-.32,1,-.04,-.25,.44);
   path(hue?venom:ice,0,-.73,.13,-.16,-.32,1,-.04,-.34,.06);
   path(white,0,-.73,.13,-.16,-.32,.51,-.17,-.23,-.15);
   path(hue?sugar:light,0,-.34,.06,1,-.04,-.25,.44)
  },angle,r)
 }
 // A brief glint at the tip of the actual blade telegraphs the next swing.
 function prime(x,y,amount,power,toxic){
  if(!amount)return;
  const h=toxic?venom:ice;
  if(under){bloom(x,y,22*power,h,amount*.6);return}
  layer(x,y,amount,()=>{
   bloom(0,0,12,h,.78);
   glint(0,0,10,toxic?sugar:light,t*.0035);glint(0,0,6,white,t*.0035+.79);
   for(let n=0;n<4;n++){
    const th=n*1.57+t*.008,r=19-10*amount;
    splinter(cos(th)*r,sin(th)*r,2.7,th+1,1,toxic)
   }
  },0,power)
 }
 // Motion lines follow the direction of travel. The jump and the second
 // slash of Switchback each get their own short, discontinuous wake.
 function wake(){
  if(!under)return;
  const dash=i===9,lightHit=i===3||i===6;
  const pass=hits.length===2&&(i===12||i===14)&&t>first+147?last:first;
  const a=pulse(t,pass-287,pass-135,pass-25,pass+127);
  if(a<=0)return;
  const prev=sample(i,t-68,rad),dx=prev.cx-cx,dy=s.lift-prev.lift;
  const dist=Math.hypot(dx,dy),count=dash?13:lightHit?4:8;
  if(dist<1)return;
  layer(cx,cy,a*C(dist*.099)*(dash?.98:.75),()=>{
   for(let j=0;j<count;j++){
    const q=j/(count-1)-.5,h=prng(j+41),r=prng(j+7);
    const len=(dash?120:lightHit?59:86)*(.54+h*.56);
    const x=17+25*r,y=q*(lightHit?34:dash?61:67),w=.75+1.7*h;
    const c=i===13||j%6===4?venom:ice;
    path(ramp(x,y,x+len,y,light,c+'cb',c+'00'),0,x-13,y,x+5,y-w,x+len,y*1.28,x+3,y+w*.79);
    if(j%3===1)splinter(x+16+26*h,y+3,5.5+r*3,0,.86,i===13)
   }
   if(dash)for(let j=0;j<2;j++)loop(42+20*j,0,10,37-j*5,light,1.1,1.8,4.5)
  },Math.atan2(dy,dx))
 }
 // Grow a bent, faceted strip from hilt to tip, then erode it in the
 // same direction. A hairline of venom shows through the frozen edge.
 function cut(x,y,dt,angle,length,width,bend,life=288,toxic=false,opacity=1){
  const head=R(dt,-117,78),tail=R(dt,life>400?144:24,life),a=pulse(dt,-116,-57,life*.26,life);
  if(head-tail<.005||!a)return;
  const primary=toxic?venom:ice,edge=toxic?sugar:light,shade=toxic?sap:blue,mark=toxic?ice:venom;
  const pos=(v,k)=>{
   const u=mix(tail,head,v),p=u*2-1;
   const w=width*Math.sqrt(Math.max(0,sin(PI*v)*sin(PI*u)));
   return [p*length,bend*p*p+k*w]
  };
  function edgePath(k,rev=false){
   const a=[];
   for(let j=0;j<=24;j++)a.push(...pos(rev?1-j/24:j/24,k));
   return a
  }
  layer(x-10*R(dt,30,life),y,a*opacity,()=>{
   if(under){
    path(tint(shade,.43),0,...edgePath(-1.16),...edgePath(1.16,true));
    return
   }
   const gradient=(c,v)=>ramp(-length,0,length,0,c+'44',v,c,v,c+'44');
   path(gradient(shade,primary),0,...edgePath(-.45),...edgePath(.61,true));
   path(gradient(primary,edge),0,...edgePath(-.46),...edgePath(.09,true));
   path(white,0,...edgePath(-.45),...edgePath(-.23,true));
   path(mark,0,...edgePath(.17),...edgePath(.34,true));
   path(white,.84,...edgePath(-.04));
   for(let j=1;j<=6;j++){
    const v=j/7;
    path(tint(edge,.78),0,...pos(v-.053,.10),...pos(v+.046,.12),...pos(v,.57));
    if(rad&&j%2===0)path(primary,0,...pos(v-.074,.35),...pos(v,.41),...pos(v-.149,.98))
   }
   if(head<.997){
    const [x,y]=pos(1,0);
    bloom(x,y,10,primary,.86);glint(x,y,7.5,white,.45)
   }
   g.translate(0,-width*.74);
   path(tint(edge,.86),.95,...edgePath(-.09))
  },angle,boost)
 }
 // Ice chips turn over as they fall. Use the hit number as part of the
 // seed, so the second and third strikes don't repeat the same fan.
 function shatter(x,y,dt,k,n,toxic=false){
  const a=pulse(dt,-16,19,41,155),scatter=pulse(dt,0,26,196,471);
  if(!a&&!scatter)return;
  const col=toxic?venom:ice;
  layer(x,y,1,()=>{
   if(under){bloom(0,0,56,col,.86*a);return}
   const q=C(dt/469),v=1-(1-q)**2;
   if(a){
    bloom(0,0,26,col,.73*a);
    layer(0,0,a,()=>{
     for(let j=0;j<8;j++){
      const d=(j%2?15:27)*(1+.66*v);
      layer(0,0,1,()=>path(j%3?toxic?sugar:light:col,0,1,-2.9,d,0,1,2.9),j*PI/4+.4*n+.18*i)
     }
     glint(0,0,21,white,.72+n);glint(0,0,15,white,n)
    })
   }
   const count=k>.92?13:k>.7?9:6;
   for(let j=0;j<count&&scatter;j++){
    const h=prng(n*19+i+j*11),r=prng(14*n+j*17);
    const angle=(j+.67*h)*TAU/count+n*2.31,d=(37+43*r)*v;
    const px=cos(angle)*d*.79-12*v,py=sin(angle)*d*.73-22*v+57*q*q;
    splinter(px,py,(4.2+6.4*h)*(1-q*.39),angle+q*(j%2?6:-4),scatter,toxic||j%6===2);
    if(j%2===1)glint(px+8,py-5,4*(1-q),white,q,scatter)
   }
  },0,k*boost)
 }
 function jab(x,y,dt,charge){
  if(under)return;
  const q=R(dt,-100,49),p=R(dt,-40,178),c=charge?mint:ice;
  layer(x+45*(1-q)-18*p,y,pulse(dt,-113,-24,39,179),()=>{
   path(ramp(-24,0,62,0,light,c,blue+'00'),0,-29,0,3,-6,64,0,3,6);
   path(white,0,-29,0,2,-1.46,57,0,2,1.46);
   for(let n of [-1,1])path(c,1.24,-12,0,6,10*n,24,7*n);
   loop(7+15*p,0,3+6*p,10+17*p,light,1.35);
   if(charge)loop(7+22*p,0,5+6*p,17+20*p,mint,1)
  },-.08,boost)
 }
 // Signal follows the retreating fighter on three offset paths.
 function siphon(x,y,dt,poison){
  if(under)return;
  const color=poison?venom:mint;
  for(let n=0;n<3;n++){
   const age=dt-49-76*n,u=C(age/424),a=pulse(age,0,56,391,465);
   if(!a)continue;
   const xy=v=>[mix(x,cx-9,v),mix(y,cy+9,v)-sin(v*PI)*(24+13*n)];
   const points=[];
   for(let j=0;j<9;j++)points.push(...xy(C(u-j*.022)));
   const [px,py]=xy(u);
   path(tint(color,a*.67),1.97,...points);
   layer(px,py,a,()=>{
    bloom(0,0,14,color,.8);loop(0,0,4.4,4.4,color);loop(0,0,4.5,4.5,white,.87);
    glint(0,0,5,white,.14)
   });
   glint(cx-9,cy+9,10,white,.31,pulse(age,355,422,430,465))
  }
 }
 function hook(x,y,dt){
  const spin=R(dt,-152,247),a=pulse(dt,-187,-65,110,380);
  if(under){bloom(x,y,42,venom,.67*a);return}
  layer(x+22*(1-a),y,a,()=>{
   g.beginPath();g.moveTo(40,14);g.bezierCurveTo(-8,32,-54,-1,-23,-39);
   g.bezierCurveTo(-31,-5,4,4,43,2);g.closePath();
   pen(ramp(-32,0,43,0,sugar,venom,sap+'64'));pen(sugar,1.44);
   g.beginPath();g.moveTo(-23,-39);g.bezierCurveTo(-38,-2,-9,20,39,9);pen(white,1.8);
   for(let j=0;j<(rad?3:1);j++){
    const p=2+11*j;
    path(sugar,0,p,2,p-9,-7-2*j,p+8,3)
   }
  },.97-1.62*spin,(.83+.19*a)*boost);
  const cloud=pulse(dt,14,72,272,552);
  if(cloud)for(let j=0;j<9;j++){
   const u=C(dt/547),th=j*2.4,r=(17+19*prng(j))*Math.sqrt(u);
   const px=x-11+r*cos(th),py=y+r*sin(th)-27*u;
   layer(px,py,cloud,()=>{
    bloom(0,0,15,venom,.45);loop(0,0,4,4,tint(venom,.72));loop(-1,-1,1.33,1.33,sugar)
   },0,.58+.83*prng(j+20))
  }
  siphon(x,y,dt,true)
 }
 // A visible shield cracks at the hook, and its panels fall separately.
 function split(x,y,dt){
  if(under)return;
  const a=pulse(dt,-304,-151,86,409),p=R(dt,0,412),u=R(dt,-56,52);
  layer(x,y,a,()=>{
   const edge=[[0,-34],[24,-21],[23,8],[15,23],[0,33],[-15,23],[-23,8],[-24,-21],[0,-34]];
   for(let n=0;n<8;n++){
    const [x0,y0]=edge[n],[x1,y1]=edge[n+1],d=n<4?1:-1;
    layer((x0+x1)*p*.52+12*d*p,(y0+y1)*p*.44+41*p*p,1,()=>{
     path(ramp(0,0,x0,y0,deep+'45',blue+'55',ice+'88'),0,0,0,x0,y0,x1,y1);
     path(light,1.64,x0,y0,x1,y1);
     path(tint(white,.31+.61*u),.76,x0,y0,0,0)
    },p*(n%2?1:-1)*1.13,1-p*.5)
   }
   if(p<.14&&u>0)path(white,1.86,0,33,-3,14*u,4,3*u,-7,-12*u,0,-34*u)
  })
 }
 function impact(x,dt,titan){
  const a=pulse(dt,-12,41,201,titan?630:462);
  if(!a)return;
  const q=C(dt/(titan?630:462)),v=1-(1-q)**3,r=16+60*v;
  layer(x,ground,a,()=>{
   if(under){
    bloom(0,-14,71,ice,.7*(1-q));
    const count=titan?4:3;
    for(let n=-count;n<=count;n++){
     const d=n/count;
     const h=(titan?83:59)*(1-.42*abs(d))*pulse(q,0,.251,.48,.968)*(n%2?.85:1);
     if(h<2)continue;
     layer(d*r*.63,0,1,()=>{
      path(ramp(0,0,0,-h,deep+'33',blue,ice,white),0,-8,0,-10,-h*.55,0,-h,8,-h*.37,7,0);
      path(ice,0,-10,-h*.55,0,-h,-2,-h*.28);
      path(light,0,-2,-h*.28,0,-h,8,-h*.37);
      path(white,1,-8,0,-10,-h*.55,0,-h);
      path(rad?venom:ice,1.25,-2,0,-2,-h*.28,8,-h*.37)
     },d*.81)
    }
   }else{
    for(let j=0;j<(titan?13:8);j++){
     const x=(.5-prng(j+15))*r*2,y=-4*q*(1-q)*(23+21*prng(j+9))+9*q;
     splinter(x,y,4+3*prng(j),j*.86+6*q,1,j%7===0)
    }
   }
   const angle=under?PI:0;
   loop(0,0,r,3+v*11,light,1.79,angle,angle+PI);
   loop(0,0,r*.83,2+v*9,ice,1.27,angle,angle+PI)
  },0,boost*(titan?1.08:.89))
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 wake();
 const amount=pulse(t,first-404,first-272,first-208,first-61);
 if(i!==3&&i!==9){
  prime(fx,fy,amount,boost,i===13);
  if([1,4,8,14,21].includes(i))prime(rx,ry,amount*.9,boost*.91,false)
 }
 for(let n=0;n<hits.length;n++){
  const dt=t-hits[n],final=n===hits.length-1;
  if(dt< -308||dt>724)continue;
  const point=sample(i,hits[n],rad),tip=point.fx,high=point.fy;
  // In a complete swing the tip finishes near the floor or above the
  // target. The cut crosses the torso while the glint rides the tip.
  const x=mix(tip,TX,.6),y=i===8?TY:i===9?124:mix(high,TY,.72);
  let weight=.84;
  if(i===1){
   weight=final?.9:.63;
   cut(x,y,dt,[2.40,4.03,2.86][n],final?54:45,final?13:9,n===1?-14:14,final?296:224)
  }else if(i===3||i===6){
   weight=.54;jab(tip,high,dt,i===6);
   if(i===6)siphon(x,y,dt,false)
  }else if(i===8){
   weight=final?1:.75;
   // Keep the first incision bright until the reverse edge meets it.
   cut(x,y,dt,n?4.04:2.24,57,12,n?-6:6,n?329:487);
   if(n===1&&!under)glint(x,y,29,white,.79,pulse(dt,4,38,68,206))
  }else if(i===9){
   cut(x,y,dt,3.25,73,10,-11,228);
   cut(x+9,y+5,dt-29,3.29,61,4,-12,211,false,.72);
   if(!under)layer(x-8,y,pulse(dt,-86,-23,16,133),()=>{
    path(ramp(-78,0,119,0,ice+'00',white,light,ice+'00'),0,-78,0,2,-3,119,0,2,3);
    path(white,1,-54,0,71,0)
   },.103)
  }else if(i===10){
   split(x,TY,dt);
   cut(x,y,dt,4.47,53,14,-18,318)
  }else if(i===13){
   hook(x,y,dt);cut(x,y,dt,3.97,41,7,-19,232,true,.78)
  }else if(i===21){
   weight=1.05;
   const off=21*(1-R(dt,-110,4));
   for(let d of [-1,1])cut(x,y+d*off,dt,PI+d*.37,52,12,d*24,341);
   if(!under)layer(x,y,pulse(dt,-17,12,46,229),()=>{
    const p=R(dt,0,239);loop(0,0,9+32*p,9+32*p,light,2-p)
   })
  }else if(!final){
   weight=.8;
   cut(x,y,dt,4.235,54,13,-17,301);
   if(i===14)cut(x+7,y,dt-26,4.31,52,6,-22,323,false,.8)
  }else{
   // Surge Slam has a single heavy arc. The two-hit launches end with
   // paired downward edges and an expanding, grounded ice fan.
   const titan=i===14;weight=titan?1.09:i===4?.98:.84;
   cut(x,y,dt,2.07,titan?61:54,titan?15:13,16,306);
   if(i!==4)cut(x+9,y,dt-11,1.84,52,titan?11:7,-9,272);
   impact(x,dt,titan);
   if(i===12)siphon(x,y,dt,false)
  }
  if(!under)glint(tip,high,8,white,.33,pulse(dt,-31,0,52,124));
  const burstY=i===3||i===6?high:mix(high,y,.70);
  shatter(tip,burstY,dt*(final?1:1.32),weight,n,i===13)
 }
 g.restore()
}

// Sicklecap. Split foreground and background arcs at the plane of the actor.
// All launches use the release drawing's anchor, including when scrubbing.
function sickleSpells(g,s,under){
 const {i,t,z,rad,x,cx,cy,mx,my,fx,fy,rx,ry}=s;
 if(![2,5,7,11,16,17,18,19,20,22].includes(i))return;
 const white='#fbffff',snow=rad?'#d1ffff':'#def9ff',ice=rad?'#5bfff9':'#80e7ff',
   blue=rad?'#2d9aff':'#289ae7',deep=rad?'#5043ce':'#1953aa',ink='#1a3378',
   fizz=rad?'#ffd2f4':'#f6ffae',sap=rad?'#ff4fbd':'#c9ff37',venom=rad?'#cd1788':'#71bc23',
   pine=rad?'#810d72':'#23855f',gold='#ffda67',mint='#77ffda',teal='#058b83';
 const tint=(c,a)=>c+Math.round(C(a)*255).toString(16).padStart(2,'0');
 const speed=q=>1-(1-C(q))**3;
 function at(X,Y,a,fn,rot=0,scale=1){
  if(!(a>.002&&scale>.001))return;
  g.save();g.globalAlpha*=C(a);g.translate(X,Y);if(rot)g.rotate(rot);if(scale!==1)g.scale(scale,scale);
  fn();g.restore()
 }
 function poly(p,c,edge,w){
  g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(c){g.closePath();g.fillStyle=c;g.fill()}
  if(edge&&w){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
 }
 const line=(p,c,w)=>poly(p,null,c,w);
 function oval(X,Y,w,h,c,b=0,a=0,d=TAU,rot=0){
  if(!(w>.004&&h>.004))return;
  g.beginPath();g.ellipse(X,Y,w,h,rot,a,d);
  if(b){g.strokeStyle=c;g.lineWidth=b;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function glow(X,Y,r,c,a=1){
  if(!(r>.001&&a>.002))return;
  const l=g.createRadialGradient(X,Y,0,X,Y,r);
  l.addColorStop(0,tint(c,a));l.addColorStop(.35,tint(c,.55*a));l.addColorStop(1,tint(c,0));
  g.fillStyle=l;g.fillRect(X-r,Y-r,r*2,r*2)
 }
 function glint(X,Y,d,c=white,a=1,rot=0){
  at(X,Y,a,()=>poly([0,-1,.126,-.18,.72,0,.126,.18,0,1,-.126,.18,-.72,0,-.126,-.18],c),rot,d)
 }
 function flake(X,Y,d,c,a,rot){
  at(X,Y,a,()=>{
   for(let n=0;n<6;n++){
    line([0,0,1,0],c,.13);
    line([.8,-.21,.56,0,.8,.21],c,.105);
    g.rotate(PI/3)
   }
   poly([0,-.32,.32,0,0,.32,-.32,0],white)
  },rot,d)
 }
 function chip(X,Y,d,a,rot,hue=ice){
  at(X,Y,a,()=>{
   poly([-.64,.02,.06,-.35,.54,-.22,.15,.32],hue,snow,.06);
   poly([-.64,.02,.54,-.22,.15,.32],blue);
   poly([-.64,.02,.06,-.35,.54,-.22],white)
  },rot,d)
 }
 function spore(X,Y,d,a,rot){
  at(X,Y,a,()=>{
   glow(0,0,2.35,sap,.55);
   oval(0,0,1,.83,pine);oval(-.08,-.08,.92,.72,venom);
   oval(-.14,-.22,.77,.53,sap);oval(-.4,-.43,.38,.19,white,0,0,TAU,-.32);
   oval(.46,.22,.16,.15,fizz)
  },rot,d)
 }
 function spark(X,Y,age,size,c,d){
  if(age<0||age>490)return;
  const q=C(age/319),v=speed(q);
  if(under){
   glow(X,Y,62*size,d,.83*(1-q));
   oval(X,Y,(10+49*v)*size,(8+37*v)*size,tint(c,1-q),1.9);
   return
  }
  at(X,Y,1-R(age,43,155),()=>{
   const rays=[];
   for(let n=0;n<20;n++){
    const theta=TAU*n/20,r=(n%2?7+5*prng(n):19+18*prng(n));
    rays.push(r*cos(theta),r*sin(theta))
   }
   glow(0,0,35,c,.9);poly(rays,tint(d,.72),c,1.35);
   glint(0,0,23,white,1,.36);glint(0,0,16,white,1,-.36)
  },-.24+q*.48,size*(.76+.39*R(age,0,55)));
  for(let n=0;n<12;n++){
   const p=C(age/(261+213*prng(n+91))),theta=(n+.44*prng(n+27))*TAU/12,
     r=(9+speed(p)*(27+22*prng(n+15)))*size,a=1-R(p,.32,1);
   const U=X+r*cos(theta),V=Y+r*.84*sin(theta)+12*p*p;
   if(n%4===1)glint(U,V,6.3*size,c,a,theta+p);
   else at(U,V,a,()=>poly([0,0,-6,-1.36,-22*(1-p),0,-6,1.36],n%2?c:white),theta,size)
  }
 }
 function charge(time,cap,c,d,k=1){
  const a=pulse(t,time-185,time-22,time+10,time+97);
  if(a<=.002)return;
  const u=R(t,time-188,time),q=sample(i,Math.min(t,time),rad);
  const X=cap?q.mx:q.fx,Y=cap?q.my:q.fy;
  if(under){glow(X,Y,33*z*k,d,a*.72);return}
  at(X,Y,a,()=>{
   glow(0,0,15,d,.87);
   for(let n=0;n<7;n++){
    const theta=t*.006+n*TAU/7,r=5+(1-u)*(16+8*prng(14+n));
    if(cap)spore(r*cos(theta),r*sin(theta),2.4,1,theta);
    else chip(r*cos(theta),r*sin(theta),5,1,theta)
   }
   glint(0,0,6+6*u,c,1,t*.003)
  },0,k*z)
 }
 // A loose corkscrew of spores spreads into a two-layer poison cloud.
 function burst(){
  const hit=beats[i][0],time=hit-265,src=sample(i,time,rad),age=t-time;
  charge(time,true,fizz,sap);
  if(age<0||age>1170)return;
  const v=C(age/265);
  if(!under&&age<484)for(let side of [-1,1]){
   const pts=[],a=pulse(age,0,39,260,484);
   for(let n=0;n<=27;n++){
    const q=v*n/27;
    pts.push(mix(src.mx,TX,q),mix(src.my,TY,q)+q*side*16*sin(7*q-age*.009)-9*sin(PI*q))
   }
   line(pts,tint(venom,a*.39),5);line(pts,tint(sap,a*.93),1.64)
  }
  for(let j=0;j<21;j++){
   if((j%3!==0)!==under)continue;
   const q=C((age-prng(110+j)*117)/(236+prng(141+j)*70)),p=C((age-279-prng(j+38)*116)/(407+341*prng(j+73)));
   const a=R(q,0,.24)*(1-R(p,.23,1));if(a<=.002)continue;
   const U=mix(src.mx,TX-36+73*prng(j+36),q)-13*p+sin(j+6*p)*6*p;
   const V=mix(src.my,TY-26+47*prng(j+29),q)-32*p*p-8*sin(q*PI);
   const d=(8+10*prng(j+59))*(.27+.73*q)*(1+.34*p);
   at(U,V,a,()=>{
    glow(0,0,2*d,venom,under?.61:.3);
    oval(0,0,d,.91*d,tint(j%2?sap:venom,under?.47:.25));
    oval(0,0,d,.91*d,tint(fizz,.4),.89,3.15,5.09);
    oval(-d*.37,-d*.56,d*.13,d*.075,fizz,0,0,TAU,-.58)
   })
  }
  for(let j=0;j<37;j++){
   if((j%4===0)!==under)continue;
   const q=C((age-149*prng(j+51))/(231+78*prng(j+102))),p=C((age-307-79*prng(j+13))/(367+224*prng(j+70)));
   const a=R(q,0,.16)*(1-R(p,.19,1));if(a<=.002)continue;
   const theta=j*2.39+q*.41+p,amp=q*(14+37*prng(j+19));
   const U=mix(src.mx,TX,q)+cos(theta)*amp-p*11;
   const V=mix(src.my,TY,q)+sin(theta)*amp*.8-10*sin(q*PI)-41*p;
   if(j%3===0)glint(U,V,4.3,fizz,a,theta);
   else spore(U,V,1.6+3.32*prng(j+17),a,theta)
  }
  spark(TX,TY,t-hit,.88,fizz,venom)
 }
 // Pass the back of each expanding wave behind the target. The return
 // current follows the moving gills, including through the recovery drawing.
 function ripple(){
  const hit=beats[i][0],time=hit-265,src=sample(i,time,rad);
  charge(time,true,fizz,sap,.85);
  for(let j=0;j<3;j++){
   const age=t-time-j*62,a=pulse(age,-6,37,257,503);
   if(a<=.002)continue;
   const q=C(age/265),b=speed((age-265)/245);
   const X=mix(src.mx,TX,q)-27*b,Y=mix(src.my,TY,q)-7*sin(q*PI),H=(8+21*q+16*b)*(1-j*.12);
   const start=under?-PI/2:PI/2;
   at(X,Y,a,()=>{
    oval(0,0,H*.34,H,tint(j===1?blue:venom,.42),6,start,start+PI);
    oval(0,0,H*.34,H,j===1?ice:sap,2.92,start,start+PI);
    oval(0,0,H*.34,H,white,.95,start,start+PI);
    for(let n=0;n<5;n++){
     const theta=start+((n/5+age*.0018)%1)*PI;
     glint(cos(theta)*H*.34,sin(theta)*H,3.55,j===1?white:fizz,1,theta)
    }
   },-.13);
   if(!under){
    glow(X,Y,15,j===1?ice:sap,a*.67);
    spore(X,Y,5.2-j*.73,a,q*2.5)
   }
  }
  spark(TX,TY,t-hit,.72,fizz,venom);
  if(under)return;
  for(let j=0;j<3;j++){
   const u=C((t-hit-34-52*j)/405),a=pulse(u,0,.09,.88,1);
   if(a<=.002)continue;
   const point=v=>[mix(TX,mx,v),mix(TY,my,v)-(29+13*j)*sin(v*PI)];
   const path=[];
   for(let n=0;n<=10;n++)path.push(...point(C(u-n*.017)));
   line(path,tint(mint,a*.71),1.62);
   at(...point(u),a,()=>{
    glow(0,0,12,mint,.84);
    poly([-5,-5,2,-5,6,0,2,5,-5,5,-1,0],mint,teal,.64);
    line([-2,-3,1,0,-2,3],white,1.2)
   },-.51*cos(u*PI))
  }
  const b=pulse(t-hit,407,481,558,725);
  glow(mx,my,19,mint,b*.75);glint(mx,my,8,white,b,t*.002)
 }
 // Tip is at the origin. Facets, barbs and the toxic seam echo the sickles.
 function spear(X,Y,rot,k,a){
  at(X,Y,a,()=>{
   glow(20,0,29,ice,.56);
   for(let side of [-1,1]){
    g.save();g.scale(1,side);
    poly([9,0,29,-10,44,-10,35,-2],blue,ice,.85);
    poly([9,0,38,-8,28,-2],ice);g.restore()
   }
   poly([0,0,26,-8,39,-5,43,0,36,6,24,8],blue,snow,1.17);
   poly([0,0,26,-8,33,-4,21,0],snow);
   poly([0,0,21,0,36,6,24,8],deep);
   poly([0,0,21,0,33,-4,43,0,35,3],ice);
   poly([7,0,29,-2.3,40,.2,29,1.3],sap);
   line([1,0,28,-.64,40,.2],white,.86);
   poly([33,-4,39,-5,43,0],white);glint(27,-6,5.3,white,1,.24)
  },rot,k)
 }
 function fracture(age){
  if(under||age< -173||age>519)return;
  const a=pulse(age,-173,-41,73,477),q=C(age/399),push=speed(q),K=.55+.45*R(age,-173,-36);
  for(let n=0;n<6;n++){
   const theta=n*PI/3,b=theta+PI/3,p=theta+PI/6;
   const dx=cos(p)*(21+13*prng(n+22))*push,dy=sin(p)*push*27+q*q*24;
   at(112+dx,TY+dy,a,()=>{
    const u=19*cos(theta),v=35*sin(theta),U=19*cos(b),V=35*sin(b);
    poly([0,0,8*cos(p+.29),17*sin(p+.29),u,v,U,V,7*cos(p+1.31),15*sin(p+1.31)],
      tint(blue,.24+.28*push),tint(ice,.32+.53*push),.97);
    line([u,v,U,V],snow,1.75)
   },(n%2?1:-1)*q*1.65,K)
  }
 }
 function launch(){
  const pair=i===11;
  for(const [j,hit] of beats[i].entries()){
   const time=hit-265,age=t-time,src=sample(i,time,rad),k=pair?.71:1.14,
     U=TX+(pair?0:3),V=TY+(pair?(j?8:-8):0),bow=pair?(j?15:-26):-6;
   charge(time,false,ice,blue,k);
   if(!pair)fracture(t-hit);
   if(age<0||age>881)continue;
   const point=q=>[mix(src.fx,U,q),mix(src.fy,V,q)+bow*sin(PI*q)];
   const v=C(age/265),a=pulse(age,0,41,265,355);
   if(a>.002){
    const [P,Q]=point(v),rot=Math.atan2(src.fy-V-PI*bow*cos(PI*v),src.fx-U);
    if(under)glow(P,Q,31*k,ice,a*.79);
    else {
     const q=R(age,0,80);
     for(let n=-1;n<=1;n++){
      const p=[];
      for(let b=0;b<=20;b++){
       const u=C(v-(20-b)*.029),[A,B]=point(u);
       p.push(A,B+n*5.4*k*sin(PI*b/20))
      }
      line(p,tint(n?ice:blue,a*(n?.79:.62)),n?1.1:5.2*k);
      if(!n)line(p,tint(snow,a),1.73)
     }
     spear(P-13*R(age,265,356),Q,rot,k*(.19+.81*q),a)
    }
   }
   spark(U,V,t-hit,k,snow,blue);
   if(!under)for(let n=0;n<(pair?8:17);n++){
    const u=C((t-hit-29*prng(n))/(313+228*prng(n+24))),alpha=pulse(u,0,.095,.49,1);
    const theta=n*2.39,r=(12+49*prng(n+9))*speed(u)*k;
    chip(U+cos(theta)*r-15*u,V+sin(theta)*r*.78+17*u*u,k*(5+9*prng(n+13)),alpha,theta+u*4)
   }
  }
 }
 function blow(X,Y,time,size){
  const age=t-time,u=C((age+199)/199),a=pulse(age,-197,-120,-20,38);
  if(!under&&a>.002)for(let n=-2;n<=2;n++){
   const U=X-(1-u)*(93-3*n),V=Y+6*n;
   at(U,V,a,()=>{
    poly([0,0,-10,-1.6,n===0?-56:-38,0,-10,1.6],n%2?gold:'#ff9251');
    line([0,0,-26,0],white,.9)
   },.079+n*.022)
  }
  spark(X,Y,age,size,'#ffe1a7','#ff7445')
 }
 function landing(start,width,strong=false){
  const q=C((t-start)/470);if(q<=0||q>=1)return;
  const source=sample(i,start,rad).x;
  if(under){
   oval(source,150,(18+width*speed(q))*z,3+8*speed(q),tint(ice,(1-q)*.89),1.55);
   for(let j=0;j<13;j++){
    const X=source+(j%2?-1:1)*(24+width*q+16*prng(121+j))*z,Y=149-sin(PI*q)*(7+13*prng(j+27));
    glow(X,Y,7+q*8,blue,(1-q)*.54)
   }
   return
  }
  for(let n=0;n<(strong?16:9);n++){
   const u=C(q*1.35-prng(n)*.17),a=sin(PI*u);
   const X=source+(n%2?-1:1)*z*(19+speed(u)*width*(.65+.59*prng(n+61)));
   const Y=150-sin(u*PI)*(9+16*prng(n+15));
   chip(X,Y,5+3*prng(n+93),a,3*u+n)
  }
 }
 // Two inward-pointing blades lock around the snowflake on a faceted shield.
 function guard(){
  const block=i===22,k=1+(z-1)*.78;
  const a=block?1-R(t,927,1240):pulse(t,225,478,1341,1675);
  if(a<.002)return;
  const recoil=block?pulse(t,474,528,613,837):0,X=x-(48-4*recoil)*k,Y=97-5*(z-1);
  if(under){
   glow(X,Y,65*k,blue,.72*a);
   oval(x,ground,61*k*a,10*a,tint(ice,.86*a),1.48);
   for(let j=0;j<6;j++){
    const theta=t*.0016+j*PI/3;
    oval(x,ground,65*k*a,12*a,tint(snow,a),1.2,theta,theta+.49)
   }
  }else at(X,Y,a,()=>{
   g.scale(.48+.52*a-.14*recoil,.47+.53*a);
   const v=[-2,-49,24,-24,21,22,-2,49,-27,23,-29,-23];
   poly(v,tint(ink,.74),ice,2.41);
   for(let j=0;j<6;j++){
    const b=(j+1)%6,u=v[j*2],w=v[j*2+1],U=v[b*2],W=v[b*2+1];
    poly([-4,0,u,w,U,W],tint(j%2?blue:deep,.5),tint(ice,.77),.84);
    poly([u,w,U,W,U*.8,W*.8,u*.8,w*.8],tint([ice,blue,snow,deep,blue,snow][j],.71));
    line([u,w,U,W],snow,1.11)
   }
   for(let side of [-1,1]){
    at(-2,0,1,()=>{
     g.beginPath();g.moveTo(15,22);g.bezierCurveTo(26,-6,19,-27,-4,-38);
     g.lineTo(-1,-22);g.lineTo(-6,-23);g.lineTo(-1,-16);
     g.bezierCurveTo(13,-11,18,-3,15,22);
     g.closePath();g.fillStyle=ice;g.fill();g.strokeStyle=white;g.lineWidth=1;g.stroke();
     poly([15,14,10,-12,-1,-20,-4,-31,13,-16,18,-5],blue);
     poly([16,3,12,-12,-1,-24,14,-13],sap)
    },side===1?0:PI)
   }
   glow(-3,0,21,ice,.8);flake(-3,0,12.8,white,1,PI/6);
   if(block&&recoil>0)glow(-17,0,46,white,recoil*.84);
   if(!block)glint(-23+8*sin(t*.007),-39+78*R(t,473,1078),10,white,pulse(t,401,563,1020,1194),.16);
   for(let j=0;j<2;j++){
    const q=(t/862+j*.5)%1;
    oval(8,0,40+q*11,51+q*6,tint(ice,(1-q)*.96),1.5,2.23,4.08)
   }
  },0,k);
  if(block){
   const origin=sample(22,480,rad).x-74*k;
   blow(origin,Y,480,.83);
   if(!under)for(let n=0;n<12;n++){
    const q=C((t-480-42*prng(n))/(296+157*prng(n+41))),a=pulse(q,0,.08,.44,1);
    const th=2+prng(n+33)*2.4,d=speed(q)*(24+23*prng(n+12));
    chip(origin+d*cos(th),Y+d*sin(th)+11*q*q,4+6*prng(n+51),a,th-q*4)
   }
  }
 }
 function restore(){
  const a=pulse(t,271,589,1276,1725);if(a<=.002)return;
  if(under){
   glow(cx,cy,84*z,mint,.54*a);
   for(let n=0;n<3;n++){
    const q=C((t-275-222*n)/706),r=speed(q);
    oval(x,ground,(23+39*r)*z,5+7*r,tint(mint,sin(PI*q)*a),2.18)
   }
  }
  for(let j=0;j<2;j++){
   const h=((t-174)/952+j*.5)%1,path=[];
   for(let n=0;n<36;n++){
    const th=(under?PI:0)+n*PI/35;
    path.push(x+cos(th)*55*z,149-h*96*z+sin(th)*10*z+cos(th)*9*z)
   }
   const u=a*sin(PI*h),k=2*Math.floor(((t/603+j*.41)%1)*36);
   line(path,tint(teal,.66*u),3.21);line(path,tint(mint,u),1.53);
   glint(path[k],path[k+1],6.2,white,u)
  }
  if(under)return;
  const cross=()=>poly([-2.2,-7,2.2,-7,2.2,-2.2,7,-2.2,7,2.2,2.2,2.2,2.2,7,-2.2,7,-2.2,2.2,-7,2.2,-7,-2.2,-2.2,-2.2],white,teal,.85);
  for(let n=0;n<16;n++){
   const q=C((t-304-55*n)/(518+178*prng(n+29)));
   const U=x+(n%2?-1:1)*(36+28*prng(n+11)+7*sin(n+q*4))*z,V=146-(68+28*prng(n+24))*q*z;
   at(U,V,a*sin(PI*q),()=>{
    glow(0,0,17,mint,.83);
    if(n%3===0)flake(0,0,7,mint,1,q+n);else cross()
   },0,.63+.38*prng(n))
  }
  const live=pulse(t,526,673,995,1320);
  at(cx,cy+14*z,live,()=>{
   glow(0,0,29,mint,.83);
   const pts=[];
   for(let n=0;n<6;n++)pts.push(13*cos(n*PI/3),13*sin(n*PI/3));
   poly(pts,tint(teal,.78),mint,1.68);cross();glint(-8,-6,5.6,white,1,t*.002)
  },0,z*(.6+live*.4))
 }
 // Prisms fan out from the landing, with staggered blade glints at the finish.
 function win(){
  const a=pulse(t,475,665,2430,2945),k=1+(z-1)*.55;
  if(a<=.002)return;
  landing(510,42);landing(1020,53,true);
  if(under){
   glow(x,94,90*k,gold,.49*a);
   for(let n=0;n<14;n++){
    const theta=n*TAU/14+.15*sin(t*.0016);
    at(x,93,a,()=>poly([0,9,-5,41,0,(n%2?56:78)*k,5,41],tint(gold,.18)),theta)
   }
   for(let side of [-1,1])for(let n=0;n<5;n++){
    const u=R(t,965+74*n,1295+74*n),d=1-R(t,2310+47*n,2661+47*n);
    const h=(47+n*9)*(1+.031*sin(n+t*.004));
    at(x+side*(39-2*n)*k,148,a*u*d,()=>{
     poly([0,0,-9,-h*.52,0,-h,8,-h*.4],tint(blue,.77),ice,1.33);
     poly([0,0,0,-h,8,-h*.4],tint(deep,.77));
     poly([-9,-h*.52,0,-h,-3,-h*.37],snow);
     poly([0,-h,1,-h*.6,8,-h*.4],ice);
     glint(0,-h,7,gold,.64+.36*sin(t*.012+n),n+t*.002)
    },side*(1.28-.225*n),k*(.31+.69*u)*(.43+.57*d))
   }
  }
  for(let n=0;n<37;n++){
   if((n%3===0)!==under)continue;
   const q=C((t-559-1163*prng(n+18))/(812+327*prng(n+45)));if(q<=0||q>=1)continue;
   const X=x+(n%2?-1:1)*(29+67*prng(n+32)+16*sin(4*q+n))*k;
   const Y=134+32*q-(66+66*prng(n+39))*sin(PI*q);
   const b=a*sin(PI*q);
   if(n%4===1)flake(X,Y,4+4*prng(n),snow,b,q*3+n);
   else if(n%4===2)spore(X,Y,2.1+1.9*prng(n),b,n+q);
   else glint(X,Y,5+5*prng(n),n%4?gold:white,b,n+q*2)
  }
  if(!under)for(const [n,[X,Y]] of [[fx,fy],[rx,ry]].entries()){
   const age=t-174*n,b=pulse(age,580,726,816,1052)+pulse(age,1267,1509,1671,1957)+pulse(age,2043,2220,2332,2614);
   glow(X,Y,19*k,sap,b*.79);glint(X,Y,12*k,white,b,t*.003+n)
  }
 }
 function stagger(){
  const down=i===20,hit=down?320:400,origin=sample(i,hit,rad);
  blow(origin.cx-21*z,origin.cy,hit,down?1.1:.91);
  if(!down)landing(728,32);
  else landing(1240,50,true);
  const count=down?21:9;
  for(let n=0;n<count;n++){
   if((n%4===0)!==under)continue;
   const start=hit+27+n*(down?24:12),q=C((t-start)/((down?694:303)+249*prng(n+81)));
   if(q<=0)continue;
   const a=R(q,0,.12)*(down?1-R(t,1760+n*32,2322+n*29):1-R(q,.62,1));
   const side=n%2?-1:1,w=origin.x+side*z*(33+45*prng(n+21));
   const d=(down?22:11)+prng(n+16)*29;
   const X=mix(origin.x+side*22*z,w,sin(PI*q/2)),Y=mix(origin.my-17+11*prng(n+11),150+(n%4)*1.6,q)-d*sin(PI*q);
   if(n%4===1)spore(X,Y,1.7+2*prng(n+54),a,n+q*3);
   else chip(X,Y,5+6*prng(n+31),a,n+q*4)
  }
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 if(i===2)burst();
 if(i===5||i===11)launch();
 if(i===7)ripple();
 if(i===16||i===22)guard();
 if(i===17||i===20)stagger();
 if(i===18)restore();
 if(i===19)win();
 g.restore()
}

function frostInk(g){
 const tint=(c,a)=>c+Math.round(C(a)*255).toString(16).padStart(2,'0');
 const at=(x,y,a,fn,r=0,k=1)=>{
  if(!(a>.002&&k>.001))return;
  g.save();g.translate(x,y);g.globalAlpha*=C(a);if(r)g.rotate(r);if(k!==1)g.scale(k,k);fn();g.restore()
 };
 const grad=(x,y,u,v,...cols)=>{
  const o=g.createLinearGradient(x,y,u,v);cols.forEach((c,j)=>o.addColorStop(j/(cols.length-1),c));return o
 };
 const ink=(c,e,w)=>{if(c){g.fillStyle=c;g.fill()}if(e&&w){g.strokeStyle=e;g.lineWidth=w;g.stroke()}};
 const path=(p,c,e,w)=>{
  g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);if(c)g.closePath();ink(c,e,w)
 };
 const oval=(X,Y,W,H,c,w=0,a=0,b=TAU,th=0)=>{
  if(!(W>0&&H>0))return;
  g.beginPath();g.ellipse(X,Y,W,H,th,a,b);ink(w?null:c,c,w)
 };
 const glow=(x,y,r,c,a)=>{
  if(a<.002||r<.003)return;
  const f=g.createRadialGradient(x,y,0,x,y,r);
  f.addColorStop(0,tint(c,a));f.addColorStop(.3,tint(c,a*.56));f.addColorStop(1,tint(c,0));
  g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
 };
 const star=(x,y,r,c,a=1,th=0)=>at(x,y,a,()=>path([0,-1,.15,-.15,.8,0,.15,.15,0,1,-.15,.15,-.8,0,-.15,-.15],c),th,r);
 return {tint,at,grad,ink,path,oval,glow,star}
}
function arena(g,s){
 const {t,rad}=s,{at,grad,path,star,glow}=frostInk(g);
 const wind=pulse(t,1090,1762,2580,3788);
 const flick=beats[15].map((time,n)=>(n===2?.4:.15)*pulse(t,time-12,time+41,time+69,time+(n===2?293:114))).reduce((a,b)=>a+b,0);
 g.save();
 // Hold the horizon below the silhouettes as the distant pass drifts into view.
 const progress=R(t,190,3653);
 g.drawImage(images.sky,-23+16*progress,-1-progress*2,384,215);
 g.fillStyle=grad(0,0,0,178,'#06224815','#08103782','#06133790','#07123540');g.fillRect(0,0,360,200);
 const color=rad?'#ff89ff':'#cbff84';
 glow(188,45,135,color,.16*wind);
 glow(121,159,132,'#68ddff',.19*wind);
 const gust=317*R(t,1133,2630)+76*R(t,2486,3610);
 for(let j=0;j<119;j++){
  const q=prng(1+j*44),a=prng(5+j*2),r=.28+.91*q;
  const y=((a*220+t*(.015+.029*q)+21*sin(t*.0022+a*321))%223)-7;
  const x=(prng(j+221)*410+848-gust*(.6+q)+10*sin(j*14+t*.002)-t*.015)%410-20;
  at(x,y,.37+.53*q,()=>{
   if(j%11===3)star(0,0,1.4+r*2.24,'#dbffff',1,t*.002+j);
   else path([0,0,1.6,-r,2+(wind*(3+11*q)),-wind*2,.25,r],'#e1faff')
  })
 }
 if(flick>0){g.globalAlpha*=flick;g.fillStyle='#d9ffff';g.fillRect(0,0,360,200)}
 g.restore()
}
function waltz(g,s,under){
 const {t,rad,cx,cy,fx,fy,rx,ry,x,y,mx,my}=s;
 if(t<244||t>3981)return;
 const {at,grad,path,star,glow,tint,ink,oval}=frostInk(g);
 const white='#f6ffff',sky='#a8faff',blue=rad?'#624afc':'#176cfc',ice=rad?'#00d9ff':'#19b8fb',
       toxic=rad?'#ff2caa':'#c2ff35',core=rad?'#ffadfb':'#eeff9b',night=rad?'#520475':'#15358f';
 g.save();g.lineJoin='round';g.lineCap='round';
 // Frozen edges with the same venom seam as the two sickles.
 function crescent(x,y,r,rot,a,flip){
  at(x,y,a,()=>{
   if(flip)g.scale(-1,1);
   glow(0,0,1.43,ice,.47);
   g.beginPath();g.moveTo(-.8,-.78);g.lineTo(-.28,-1);g.bezierCurveTo(.51,-.97,1,.16,.41,1.21);
   g.quadraticCurveTo(.5,.49,-.04,.02);g.lineTo(-.43,-.09);g.lineTo(-.54,-.42);g.lineTo(-.87,-.52);g.closePath();
   ink(grad(-.34,-1,.33,1,white,ice,blue,sky),white,.054);
   path([-.79,-.77,-.29,-.97,-.36,-.51,-.61,-.45],sky);
   path([-.35,-.52,-.29,-.98,.35,-.36,-.11,-.32],blue);
   path([.33,-.44,.6,.27,-.09,-.25],sky);
   g.beginPath();g.moveTo(-.49,-.5);g.quadraticCurveTo(.32,-.36,.435,.96);g.quadraticCurveTo(.49,-.32,-.49,-.5);ink(toxic,core,.028);
   star(-.34,-.97,.2,white)
  },rot,r)
 }
 function flake(x,y,r,c,a,rot){
  at(x,y,a,()=>{
   for(let j=0;j<6;j++){
    g.rotate(PI/3);
    path([0,0,0,-.96],null,c,.043);
    path([-.21,-.79,0,-.59,.21,-.79],null,c,.038);
    path([0,-.89,-.061,-.96,0,-1.06,.061,-.96],white)
   }
  },rot,r)
 }
 const op=pulse(t,292,613,2110,2474),bloom=pulse(t,731,964,1371,1831);
 if(under&&op){
  glow(248,ground-16,86,ice,op*.46);
  const a=R(t,284,796);
  at(249,ground,op,()=>{
   g.scale(1,.236);
   flake(0,0,59*a,sky,.9,-.0013*t);
   oval(0,0,60*a,60*a,'#88ebff',1.25);
   oval(0,0,54*a,54*a,white,1.2);
   for(let n=0;n<3;n++)oval(0,0,69*a,69*a,toxic,2.6,n*TAU/3+t*.004,n*TAU/3+t*.004+1.14)
  })
 }
 if(!under&&op){
  for(let [x,y] of [[fx,fy],[rx,ry]]){
   glow(x,y,19,ice,.87*op);star(x,y,(7+2*cos(t*.015)),white,.86*op,t*.004);star(x,y,5,toxic,op,t*.004+.785)
  }
 }
 if(bloom){
  const source=sample(15,815,rad);
  for(let n=0;n<40;n++){
   if((n%3===1)!==under)continue;
   const u=C((t-747-prng(n*6+2)*270)/794),th=2.4+n*2.4+u*4,dist=30+prng(n+1)*65;
   const x=mix(source.mx,238,u)+dist*u*cos(th),y=mix(source.my,86,u)+u*dist*.67*sin(th);
   const r=1+prng(n+123)*2;
   at(x,y,bloom*sin(PI*u),()=>{
    glow(0,0,r*3.2,toxic,.52);
    oval(0,0,r,r,tint(toxic,.7));oval(0,0,r,r,core,.73);star(-r*.4,-r*.5,r*.69,white)
   })
  }
 }
 // Tilted orbits have two passes. A blade disappears behind the cap, then
 // breaks in front of the fighter before leaving on an individual tangent.
 const wind=pulse(t,1036,1386,2197,2437);
 const whirl=R(t,1057,2279),radius=R(t,1004,1436);
 if(wind){
  const ax=250-38*R(t,1604,2053),ay=100-20*R(t,1430,1781);
  for(let n=0;n<6;n++){
   const beat=beats[15][n%3];
   const phase=n*TAU/6+whirl*8.2+1.63*R(t,1902,2403);
   const r0=(rad?82:76)*radius,sy=sin(phase);
   const a=wind*(.6+.4*R(t,1133,1439));
   const q=R(t,2111+n*23,beat);
   if(under!==(sy<0))continue;
   const get=j=>{
    let b=phase-j;
    return [mix(ax+r0*cos(b),TX+22*cos(phase*2),q),mix(ay+37*sin(b)*radius-14*cos(b),TY-31+q*45,q)]
   }
   const [ex,ey]=get(0);
   for(let k=1;k<=14;k++){
    let [x0,y0]=get((k-1)*.054),[x1,y1]=get(k*.054);
    const w=1-k/15;
    path([x0,y0,x1,y1],null,tint(ice,a*w*.42),w*5);
    path([x0,y0,x1,y1],null,tint(n%2?white:core,a*w),w*1.24)
   }
   crescent(ex,ey,(10.7+sy*2.1)*radius,phase+1.44,a,false)
  }
 }
 // Two anticipatory sweeps are audible in the game before contact.
 for(let [n,start]of [1877,2026].entries()){
  const dt=t-start,amount=pulse(dt,-84,9,52,227);
  if(!amount)continue;
  const u=R(dt,-68,220);
  at(221-16*u,83,amount,()=>{
   const th=under?PI:0;
   oval(0,0,64+15*u,15+4*u,sky,1.65,th,th+PI);
   oval(0,0,59+15*u,12+5*u,toxic,1.08,th,th+PI)
  },n?.39:-.42)
 }
 function skate(x,y,ang,dt,len,bend,w){
  const head=R(dt,-95,73),tail=R(dt,34,353),a=pulse(dt,-92,-12,95,339);
  if(a<=0||head<=tail)return;
  at(x,y,a,()=>{
   function edge(d,back){
    const p=[];
    for(let j=0;j<=28;j++){
     const v=back?1-j/28:j/28,q=mix(tail,head,v),u=2*q-1;
     p.push(u*len,bend*u*u+w*Math.sqrt(Math.max(0,sin(PI*v)*sin(PI*q)))*d)
    }return p
   }
   const fill=(d,e,c)=>path([...edge(d),...edge(e,true)],c);
   if(under){fill(-1.8,1.8,tint(blue,.56));return}
   fill(-1.02,.84,grad(-len,0,len,0,ice,white,blue,sky));
   fill(-.82,-.04,grad(0,-w,0,w,sky,white,ice));fill(.11,.47,toxic);
   path(edge(-1),null,white,1.4);path(edge(.52),null,sky,1.1);
   const h=2*head-1;star(h*len,bend*h*h,10,white,1,PI/4)
  },ang)
 }
 for(const [n,beat]of beats[15].entries()){
  const dt=t-beat;
  if(dt< -110||dt>870)continue;
  const final=n===2,q=C(dt/(final?695:484)),a=pulse(dt,-9,32,56,final?354:148);
  const x=TX-5*n,y=TY+2-n*6;
  if(under){
   glow(x,y,90,sky,a*.87);
   for(let j=0;j<(final?16:7);j++){
    const th=j*TAU/(final?16:7)+.3*n;
    const r=(24+prng(j*8+n)*65)*R(dt,-20,final?191:98);
    at(x,y,a,()=>{
     path([0,-7,r,-.5,r+12,0,0,6],grad(0,0,r,0,white,ice,tint(blue,0)))
    },th)
   }
  }
  if(n<2)skate(x,y,n?3.91:2.36,dt,83,n?-19:22,13);
  else{
   skate(x,y,1.22,dt,92,16,18);skate(x+11,y-2,1.91,dt-13,86,-24,14);
   if(under){
    for(let j=-4;j<=4;j++){
     const d=j/4,m=C((dt-abs(j)*21)/727);
     const H=(57+44*prng(j*3))*pulse(m,0,.22,.51,1);
     if(H<1)continue;
     at(x+d*34,ground,1-m*m,()=>{
      path([-13,1,-10,-H*.5,0,-H,9,-H*.43,12,1],grad(0,0,0,-H,night,blue,ice,sky,white),sky,.8);
      path([-10,-H*.5,0,-H,-3,-H*.3,0,0],sky);
      path([-3,-H*.3,0,-H,9,-H*.43],white);
      path([-3,-H*.3,9,-H*.43,0,0],ice);
      path([-3,-H*.3,3,-.42*H,0,-.19*H],toxic)
     },d*.64)
    }
   }else{
    const vv=1-(1-q)**3;
    oval(x,ground,1+84*vv,1+15*vv,tint(sky,(1-q)**2),2.7);
    flake(x,y,64*R(dt,0,197),white,pulse(dt,4,64,139,487),.19+q*.92);
   }
  }
  if(!under){
   glow(x,y,final?48:26,white,.93*a);
   star(x,y,a*(final?56:27),white,.85*a,(n-1)*.62);
   for(let k=0;k<(final?27:13);k++){
    const angle=prng(k+28*n)*TAU,v=.3+prng(k*7)*.93,r=(final?102:70)*v*(1-(1-q)**3);
    const xx=x+cos(angle)*r,yy=y+sin(angle)*r*.7-21*4*q*(1-q)+q*q*41;
    if(yy>170)continue;
    at(xx,yy,(1-q*q)*R(dt,0,32),()=>{
     path([-1,0,-.18,-.32,1,0,.07,.28],k%5?ice:toxic);
     path([-1,0,-.18,-.32,1,0],white)
    },angle+k*q,2+prng(k)*6)
   }
  }
 }
 const snow=pulse(t,2716,3067,3510,3941);
 if(snow){
  for(let k=0;k<28;k++){
   if(under!==(k%3===0))continue;
   const u=(t-2716)/1250,x=79+prng(k*3)*229-48*u+7*sin(k+u*8),y=-53+166*prng(k+91)+u*122;
   if(k%4===2)flake(x,y,3+prng(k*41)*5,sky,snow*.85,u+k);
   else star(x,y,1.5+prng(k*4)*2,k%6===1?core:white,snow,t*.002+k)
  }
 }
 g.restore()
}

function effects(g,s,under){
 g.save();
 if(s.i===15)waltz(g,s,under);
 else{sickleMelee(g,s,under);sickleSpells(g,s,under)}
 g.restore()
}
function shadow(g,x,w,f){
 g.save();g.translate(x,ground);g.scale(w,5.7);g.globalAlpha*=f;
 const shade=g.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#010414ee');shade.addColorStop(.55,'#010512bd');shade.addColorStop(1,'#02051200');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore()
}
function paintPose(g,{p,x,y}){
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-2*d),dh=p.height/(h-2*d);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh)
}
function drawBody(g,s,clean=false){
 const {i,k,t,rad,x,z,lift,p}=s;
 const trailing=[5,6,7,8,9,10,11,13,15,16,17,22].includes(k);
 const groundX=x+p.width*(trailing?.092:-.017);
 shadow(g,groundX,Math.min(61*z,p.width*.56)-lift*.36,.94-lift*.015);
 if(!clean&&((i===9&&t>=416&&t<720)||(i===4&&t>=446&&t<672)||(i===14&&t>918&&t<1144||i===12&&t>949&&t<1193)||(i===15&&t>1970&&t<2370))){
  for(const dt of [99,49]){
   const q=sample(i,t-dt,rad);
   if(Math.hypot(q.x-x,q.y-s.y)<9)continue;
   g.save();g.globalAlpha*=dt===49?.20:.10;paintPose(g,q);g.restore()
  }
 }
 paintPose(g,s)
}
function liveSample(i,t,rad){
 const s=sample(i,t,rad);
 s.pose=s.p.name;
 return s;
}
function scenery(g,s){
 const {i,t}=s;
 const ac=i===15?pulse(t,245,756,3468,3967):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
