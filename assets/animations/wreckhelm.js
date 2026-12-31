// Wreckhelm • Standard and Radiant battle animation
window.ScanbornRemakes.register('Wreckhelm',function(images){
'use strict';
const atlas={std:[
  {"src":"std1","name":"Watch","rect":[0,0,265,306],"pad":5,"width":88.10247016497017,"height":101,"ink":88.10247016497017,"hand":[-30.83586455773956,-37.37],"rear":[19.382543436293435,-38.38],"mouth":[-8.810247016497016,-62.62]},
  {"src":"std1","name":"Inhale","rect":[265,0,248,311],"pad":5,"width":84.6522401367115,"height":103,"ink":84.6522401367115,"hand":[-32.16785125195037,-45.31999999999999],"rear":[11.85131361913961,-41.2],"mouth":[-11.85131361913961,-71.07]},
  {"src":"std1","name":"Ready","rect":[513,0,261,282],"pad":5,"width":91.55354349186483,"height":93,"ink":91.55354349186483,"hand":[-36.62141739674593,-30.689999999999998],"rear":[16.479637828535672,-27.900000000000006],"mouth":[-15.56410239361702,-46.5]},
  {"src":"std1","name":"Reach","rect":[774,0,296,277],"pad":5,"width":97.20521901970365,"height":91,"ink":97.20521901970365,"hand":[-38.88208760788146,-14.560000000000002],"rear":[21.3851481843348,-31.849999999999998],"mouth":[-17.496939423546657,-43.68]},
  {"src":"std1","name":"Coil","rect":[0,311,246,290],"pad":5,"width":90.65131643100925,"height":101,"ink":90.65131643100925,"hand":[18.130263286201846,-55.550000000000004],"rear":[4.532565821550467,-35.349999999999994],"mouth":[-16.317236957581663,-67.66999999999999]},
  {"src":"std1","name":"Spirit punch","rect":[246,311,326,277],"pad":5,"width":106.10729485869936,"height":86,"ink":106.10729485869936,"hand":[-44.56506384065373,-37.839999999999996],"rear":[22.28253192032686,-35.260000000000005],"mouth":[-13.793948331630917,-48.160000000000004]},
  {"src":"std1","name":"Palm thrust","rect":[572,311,310,295],"pad":5,"width":101.04015192620727,"height":93,"ink":101.04015192620727,"hand":[-39.40565925122084,-45.57],"rear":[24.249636462289743,-38.13],"mouth":[-9.093613673358657,-58.59]},
  {"src":"std1","name":"Uppercut","rect":[882,311,264,299],"pad":5,"width":90.05950154306555,"height":100,"ink":90.05950154306555,"hand":[-36.02380061722622,-87],"rear":[9.906545169737209,-44.99999999999999],"mouth":[-8.105355138875902,-74]},
  {"src":"std1","name":"Dash","rect":[0,610,275,278],"pad":5,"width":96.07756858859231,"height":84,"ink":96.07756858859231,"hand":[25.940943518919926,-33.6],"rear":[24.01939214714808,-32.76],"mouth":[-25.940943518919926,-42.84]},
  {"src":"std1","name":"Launch","rect":[275,610,266,288],"pad":5,"width":83.69458827842185,"height":94,"ink":83.69458827842185,"hand":[-34.31478119415296,-75.2],"rear":[10.880296476194841,-38.540000000000006],"mouth":[-10.04335059341062,-69.56]},
  {"src":"std1","name":"Dive","rect":[541,610,315,241],"pad":5,"width":106.12696209642775,"height":79,"ink":106.12696209642775,"hand":[-42.4507848385711,-13.430000000000003],"rear":[26.531740524106937,-34.76],"mouth":[-20.164122798321273,-33.970000000000006]},
  {"src":"std1","name":"Land","rect":[856,610,277,271],"pad":5,"width":95.76050574712643,"height":86,"ink":95.76050574712643,"hand":[-37.34659724137931,-4.300000000000004],"rear":[22.024916321839076,-36.980000000000004],"mouth":[-18.194496091954022,-36.120000000000005]},
  {"src":"std2","name":"Draw back","rect":[0,0,289,307],"pad":5,"width":97.94754098360656,"height":99,"ink":97.94754098360656,"hand":[-36.24059016393443,-38.61],"rear":[44.076393442622944,-50.49],"mouth":[-10.77422950819672,-59.4]},
  {"src":"std2","name":"Wind up","rect":[289,0,272,314],"pad":5,"width":94.67513687742847,"height":103,"ink":94.67513687742847,"hand":[-35.97655201342282,-40.17],"rear":[35.02980064464853,-71.07],"mouth":[-17.98827600671141,-61.8]},
  {"src":"std2","name":"Overhead","rect":[561,0,244,316],"pad":5,"width":90.34907902554961,"height":105,"ink":90.34907902554961,"hand":[-35.23614081996435,-31.500000000000004],"rear":[5.420944741532981,-84],"mouth":[-18.973306595365422,-50.4]},
  {"src":"std2","name":"Cast","rect":[805,0,321,291],"pad":5,"width":103.469811003174,"height":90,"ink":103.469811003174,"hand":[-16.555169760507837,-23.400000000000002],"rear":[-45.52671684139656,-38.7],"mouth":[-12.41637732038088,-49.50000000000001]},
  {"src":"std2","name":"Follow through","rect":[0,316,284,280],"pad":5,"width":89.23851851851852,"height":88,"ink":89.23851851851852,"hand":[9.816237037037036,-14.080000000000002],"rear":[-38.37256296296296,-11.440000000000001],"mouth":[-16.955318518518517,-44.88]},
  {"src":"std2","name":"Retract","rect":[284,316,292,291],"pad":5,"width":95.5097926984048,"height":90,"ink":95.5097926984048,"hand":[-18.146860612696912,-48.6],"rear":[-37.24881915237787,-38.7],"mouth":[-1.9101958539680977,-66.6]},
  {"src":"std2","name":"Take aim","rect":[576,316,259,297],"pad":5,"width":96.0900497932315,"height":98,"ink":96.0900497932315,"hand":[-24.98341294624019,-39.2],"rear":[-43.24052240695418,-50.96],"mouth":[-9.609004979323148,-59.78]},
  {"src":"std2","name":"Recoil","rect":[835,316,295,286],"pad":5,"width":99.21140939597315,"height":92,"ink":99.21140939597315,"hand":[-26.78708053691275,-38.64],"rear":[-43.653020134228186,-44.16],"mouth":[-7.936912751677854,-56.12]},
  {"src":"std2","name":"Hoist","rect":[0,613,278,286],"pad":5,"width":95.80780632411067,"height":105,"ink":95.80780632411067,"hand":[18.203483201581022,-29.400000000000002],"rear":[-29.700419960474306,-94.5],"mouth":[-6.706546442687747,-71.39999999999999]},
  {"src":"std2","name":"Plunge","rect":[278,613,285,299],"pad":5,"width":93.46980501262507,"height":94,"ink":93.46980501262507,"hand":[28.975639553913776,-39.480000000000004],"rear":[-40.19201615542878,-20.679999999999996],"mouth":[-13.085772701767512,-48.88]},
  {"src":"std2","name":"Seabed","rect":[563,613,298,264],"pad":5,"width":96.38437773403325,"height":86,"ink":96.38437773403325,"hand":[4.819218886701667,-6.879999999999996],"rear":[-40.48143864829397,-8.599999999999998],"mouth":[-14.45765666010499,-35.260000000000005]},
  {"src":"std2","name":"Beacon","rect":[861,613,318,299],"pad":5,"width":103.57722251796645,"height":98,"ink":103.57722251796645,"hand":[-38.32357233164758,-72.52],"rear":[22.786988953952616,-27.44],"mouth":[-6.214633351077986,-67.61999999999999]},
  {"src":"std3","name":"Salute","rect":[0,0,284,316],"pad":5,"width":89.62061403508773,"height":102,"ink":89.62061403508773,"hand":[-30.471008771929824,-68.33999999999999],"rear":[12.546885964912283,-38.76],"mouth":[-13.443092105263162,-67.32]},
  {"src":"std3","name":"Guard","rect":[284,0,256,309],"pad":5,"width":79.95268010485402,"height":94,"ink":79.95268010485402,"hand":[-27.183911235650367,-33.839999999999996],"rear":[5.596687607339778,-25.380000000000003],"mouth":[-11.193375214679564,-48.88]},
  {"src":"std3","name":"Brace","rect":[540,0,246,301],"pad":5,"width":77.90672296556262,"height":89,"ink":77.90672296556262,"hand":[-8.569739526211887,-23.14],"rear":[3.1162689186225077,-18.689999999999998],"mouth":[-16.360411822768153,-39.16]},
  {"src":"std3","name":"Restore","rect":[786,0,315,323],"pad":5,"width":100.85940899875813,"height":99,"ink":100.85940899875813,"hand":[-40.343763599503255,-59.4],"rear":[17.146099529788884,-43.559999999999995],"mouth":[-12.103129079850975,-70.28999999999999]},
  {"src":"std3","name":"Stagger","rect":[0,323,314,310],"pad":5,"width":103.66512820512821,"height":94,"ink":103.66512820512821,"hand":[-35.24614358974359,-56.4],"rear":[12.439815384615384,-41.35999999999999],"mouth":[0,-69.56]},
  {"src":"std3","name":"Dazed","rect":[314,323,272,296],"pad":5,"width":85.11488511488511,"height":96,"ink":85.11488511488511,"hand":[-29.790209790209786,-60.480000000000004],"rear":[18.725274725274723,-38.400000000000006],"mouth":[-12.767232767232768,-47.04]},
  {"src":"std3","name":"Kneel","rect":[586,323,256,272],"pad":5,"width":84.5415417121047,"height":83,"ink":84.5415417121047,"hand":[-29.589539599236645,-7.469999999999997],"rear":[13.526646673936755,-29.049999999999997],"mouth":[-14.372062091057797,-39.839999999999996]},
  {"src":"std3","name":"Stranded","rect":[842,323,353,171],"pad":5,"width":104.032474503489,"height":50,"ink":104.032474503489,"hand":[-38.49201556629093,-6.5],"rear":[8.322597960279115,-8.000000000000002],"mouth":[-18.72584541062802,-17]},
  {"src":"std3","name":"Oath","rect":[0,633,256,324],"pad":5,"width":85.60470951553755,"height":103,"ink":85.60470951553755,"hand":[-32.52978961590427,-48.41],"rear":[13.696753522486011,-42.230000000000004],"mouth":[-13.696753522486006,-69.00999999999999]},
  {"src":"std3","name":"Triumph","rect":[256,633,259,317],"pad":5,"width":90.57193536943271,"height":104,"ink":90.57193536943271,"hand":[-36.22877414777309,-85.28],"rear":[5.434316122165967,-41.6],"mouth":[-7.245754829554618,-74.88]},
  {"src":"std3","name":"Leap","rect":[515,633,282,294],"pad":5,"width":97.46159886146145,"height":95,"ink":97.46159886146145,"hand":[-38.98463954458458,-58.9],"rear":[24.365399715365363,-49.4],"mouth":[-8.771543897531533,-69.35]},
  {"src":"std3","name":"Command","rect":[797,633,315,318],"pad":5,"width":100.6055087296809,"height":98,"ink":100.6055087296809,"hand":[-43.26036875376279,-49],"rear":[22.133211920529796,-36.26],"mouth":[-7.042385611077664,-60.76]}
],rad:[
  {"src":"rad1","name":"Watch","rect":[0,0,282,318],"pad":5,"width":105.7229641979642,"height":121.19999999999999,"ink":105.7229641979642,"hand":[41.23195603720604,-43.63199999999999],"rear":[-45.46087460512461,-32.724],"mouth":[-28.545200333450335,-75.14399999999999]},
  {"src":"rad1","name":"Inhale","rect":[282,0,277,323],"pad":5,"width":101.58268816405379,"height":123.6,"ink":101.58268816405379,"hand":[-2.031653763281078,-60.56399999999999],"rear":[-44.69638279218367,-39.55199999999999],"mouth":[-16.253230106248605,-91.464]},
  {"src":"rad1","name":"Ready","rect":[559,0,305,292],"pad":5,"width":109.86425219023779,"height":111.6,"ink":109.86425219023779,"hand":[2.197285043804758,-37.943999999999996],"rear":[-46.14298591989987,-25.667999999999996],"mouth":[-31.860633135168964,-55.8]},
  {"src":"rad1","name":"Reach","rect":[864,0,304,286],"pad":5,"width":116.64626282364438,"height":109.2,"ink":116.64626282364438,"hand":[-27.99510307767465,-12.011999999999999],"rear":[-48.991430385930634,-24.023999999999997],"mouth":[-31.494490962383985,-55.692]},
  {"src":"rad1","name":"Coil","rect":[0,323,289,303],"pad":5,"width":108.7815797172111,"height":121.19999999999999,"ink":108.7815797172111,"hand":[17.40505275475378,-70.296],"rear":[-46.77607927840077,-35.148],"mouth":[-29.371026523647,-81.20399999999998]},
  {"src":"rad1","name":"Spirit punch","rect":[289,323,349,274],"pad":5,"width":127.32875383043923,"height":103.2,"ink":127.32875383043923,"hand":[-53.47807660878447,-43.34400000000001],"rear":[-21.645888151174667,-19.607999999999993],"mouth":[-21.645888151174667,-59.85600000000001]},
  {"src":"rad1","name":"Palm thrust","rect":[638,323,336,301],"pad":5,"width":121.24818231144872,"height":111.6,"ink":121.24818231144872,"hand":[-48.499272924579486,-51.33599999999999],"rear":[-29.09956375474769,-27.9],"mouth":[-13.337300054259357,-68.076]},
  {"src":"rad1","name":"Uppercut","rect":[974,323,283,306],"pad":5,"width":108.07140185167866,"height":120,"ink":108.07140185167866,"hand":[-43.22856074067147,-108],"rear":[-36.74427662957074,-49.2],"mouth":[-14.049282240718226,-96]},
  {"src":"rad1","name":"Dash","rect":[0,629,323,251],"pad":5,"width":115.29308230631077,"height":100.8,"ink":115.29308230631077,"hand":[39.199647984145656,-48.384],"rear":[-41.505509630271874,-18.144000000000005],"mouth":[-35.74085551495634,-51.408]},
  {"src":"rad1","name":"Launch","rect":[323,629,280,324],"pad":5,"width":100.43350593410621,"height":112.8,"ink":100.43350593410621,"hand":[-39.16906731430142,-93.624],"rear":[-34.147392017596104,-39.48],"mouth":[-14.06069083077487,-85.728]},
  {"src":"rad1","name":"Dive","rect":[603,629,368,272],"pad":5,"width":127.35235451571329,"height":94.8,"ink":127.35235451571329,"hand":[-31.838088628928322,-7.583999999999996],"rear":[-49.667418261128184,-26.544],"mouth":[-39.47922989987112,-40.764]},
  {"src":"rad1","name":"Land","rect":[971,629,311,260],"pad":5,"width":114.91260689655171,"height":103.2,"ink":114.91260689655171,"hand":[-4.596504275862066,-6.1920000000000055],"rear":[-48.26329489655171,-19.607999999999993],"mouth":[-28.728151724137927,-44.376000000000005]},
  {"src":"rad2","name":"Draw back","rect":[0,0,327,315],"pad":5,"width":117.53704918032787,"height":118.8,"ink":117.53704918032787,"hand":[-44.66407868852459,-46.332],"rear":[47.01481967213115,-38.01599999999999],"mouth":[-21.156668852459017,-68.90400000000001]},
  {"src":"rad2","name":"Wind up","rect":[327,0,301,308],"pad":5,"width":113.61016425291416,"height":123.6,"ink":113.61016425291416,"hand":[-43.17186241610738,-49.44],"rear":[44.30796405863652,-87.75599999999999],"mouth":[-21.58593120805369,-76.63199999999999]},
  {"src":"rad2","name":"Overhead","rect":[628,0,294,307],"pad":5,"width":108.41889483065954,"height":126,"ink":108.41889483065954,"hand":[-41.19918003565063,-32.76],"rear":[-26.020534759358288,-117.17999999999999],"mouth":[-27.104723707664885,-60.48]},
  {"src":"rad2","name":"Cast","rect":[922,0,363,306],"pad":5,"width":124.1637732038088,"height":108,"ink":124.1637732038088,"hand":[53.39042247763779,-44.28],"rear":[-54.63206020967587,-45.36000000000001],"mouth":[-14.899652784457055,-60.480000000000004]},
  {"src":"rad2","name":"Follow through","rect":[0,315,314,310],"pad":5,"width":107.08622222222222,"height":105.6,"ink":107.08622222222222,"hand":[40.69276444444444,-39.071999999999996],"rear":[-43.905351111111116,-11.615999999999998],"mouth":[-18.204657777777776,-60.192]},
  {"src":"rad2","name":"Retract","rect":[314,315,330,296],"pad":5,"width":114.61175123808574,"height":108,"ink":114.61175123808574,"hand":[-19.483997710474576,-54],"rear":[-49.28305303237687,-34.559999999999995],"mouth":[-5.730587561904286,-74.52]},
  {"src":"rad2","name":"Take aim","rect":[644,315,326,299],"pad":5,"width":115.30805975187779,"height":117.6,"ink":115.30805975187779,"hand":[-31.133176133007005,-47.04],"rear":[-51.88862688834501,-62.328],"mouth":[-10.377725377669003,-71.73599999999999]},
  {"src":"rad2","name":"Recoil","rect":[970,315,345,308],"pad":5,"width":119.05369127516778,"height":110.39999999999999,"ink":119.05369127516778,"hand":[-28.572885906040266,-47.472],"rear":[-51.19308724832214,-54.096],"mouth":[-14.286442953020133,-65.13600000000001]},
  {"src":"rad2","name":"Hoist","rect":[0,625,273,318],"pad":5,"width":114.9693675889328,"height":126,"ink":114.9693675889328,"hand":[18.39509881422925,-30.24],"rear":[-37.93989130434782,-115.92],"mouth":[-24.14356719367589,-83.16]},
  {"src":"rad2","name":"Plunge","rect":[273,625,317,306],"pad":5,"width":112.16376601515009,"height":112.8,"ink":112.16376601515009,"hand":[38.135680445151024,-42.864],"rear":[-45.98714406621154,-21.431999999999995],"mouth":[-14.581289581969513,-56.4]},
  {"src":"rad2","name":"Seabed","rect":[590,625,329,298],"pad":5,"width":115.6612532808399,"height":103.2,"ink":115.6612532808399,"hand":[16.192575459317588,-6.1920000000000055],"rear":[-42.794663713910765,-5.160000000000005],"mouth":[-17.349187992125987,-45.407999999999994]},
  {"src":"rad2","name":"Beacon","rect":[919,625,337,322],"pad":5,"width":124.29266702155974,"height":117.6,"ink":124.29266702155974,"hand":[37.28780010646793,-94.08],"rear":[-50.95999347883949,-24.695999999999994],"mouth":[-18.643900053233963,-72.91199999999999]},
  {"src":"rad3","name":"Salute","rect":[0,0,272,314],"pad":5,"width":107.54473684210527,"height":122.39999999999999,"ink":107.54473684210527,"hand":[1.0754473684210537,-85.67999999999999],"rear":[-46.244236842105266,-34.272],"mouth":[-26.886184210526316,-78.336]},
  {"src":"rad3","name":"Guard","rect":[272,0,270,306],"pad":5,"width":95.94321612582483,"height":112.8,"ink":95.94321612582483,"hand":[-13.432050257615478,-43.992],"rear":[-29.7423969990057,-41.736],"mouth":[-22.06693970893971,-62.040000000000006]},
  {"src":"rad3","name":"Brace","rect":[542,0,275,292],"pad":5,"width":93.48806755867514,"height":106.8,"ink":93.48806755867514,"hand":[-12.153448782627768,-27.768],"rear":[-26.17665891642904,-25.631999999999998],"mouth":[-24.306897565255536,-45.92400000000001]},
  {"src":"rad3","name":"Restore","rect":[817,0,330,311],"pad":5,"width":121.03129079850974,"height":118.8,"ink":121.03129079850974,"hand":[42.360951779478405,-43.955999999999996],"rear":[-44.7815775954486,-55.836],"mouth":[-13.31344198783607,-79.59599999999999]},
  {"src":"rad3","name":"Stagger","rect":[0,314,320,270],"pad":5,"width":124.39815384615385,"height":112.8,"ink":124.39815384615385,"hand":[27.36759384615384,-46.248000000000005],"rear":[-54.73518769230769,-56.4],"mouth":[-6.219907692307691,-85.728]},
  {"src":"rad3","name":"Dazed","rect":[320,314,244,283],"pad":5,"width":102.13786213786213,"height":115.19999999999999,"ink":102.13786213786213,"hand":[0,-80.63999999999999],"rear":[-44.94065934065934,-28.799999999999997],"mouth":[-23.49170829170829,-59.903999999999996]},
  {"src":"rad3","name":"Kneel","rect":[564,314,256,234],"pad":5,"width":101.44985005452564,"height":99.6,"ink":101.44985005452564,"hand":[0,-8.963999999999997],"rear":[-40.57994002181026,-13.944],"mouth":[-27.391459514721923,-46.812]},
  {"src":"rad3","name":"Stranded","rect":[820,314,339,172],"pad":5,"width":124.8389694041868,"height":60,"ink":124.8389694041868,"hand":[-18.725845410628022,-8.4],"rear":[-54.92914653784219,-9.600000000000001],"mouth":[-43.693639291465374,-22.8]},
  {"src":"rad3","name":"Oath","rect":[0,597,271,307],"pad":5,"width":102.72565141864506,"height":123.6,"ink":102.72565141864506,"hand":[1.0272565141864516,-54.38399999999999],"rear":[-44.172030110017374,-40.788],"mouth":[-20.545130283729012,-86.52]},
  {"src":"rad3","name":"Triumph","rect":[271,597,292,313],"pad":5,"width":108.68632244331924,"height":124.8,"ink":108.68632244331924,"hand":[10.868632244331922,-99.84],"rear":[-47.821981875060466,-37.440000000000005],"mouth":[-17.389811590931075,-84.86399999999999]},
  {"src":"rad3","name":"Leap","rect":[563,597,324,297],"pad":5,"width":116.95391863375374,"height":114,"ink":116.95391863375374,"hand":[44.44248908082643,-79.8],"rear":[-50.29018501251411,-72.96000000000001],"mouth":[-10.52585267703784,-86.64]},
  {"src":"rad3","name":"Command","rect":[887,597,331,312],"pad":5,"width":120.72661047561708,"height":117.6,"ink":120.72661047561708,"hand":[-50.70517639975917,-56.44799999999999],"rear":[19.316257676098736,-35.28],"mouth":[-9.658128838049368,-77.61599999999999]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Anchor Strike","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660]},
  {"i":2,"name":"Phantom Pulse","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Breakwater","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"],"hits":[660,1142]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,855]},
  {"i":12,"name":"Harbour Guard","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[],"self":true,"guard":true},
  {"i":13,"name":"Lifeline","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660,1225]},
  {"i":15,"name":"Safe Harbour","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":840,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[],"self":true},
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
 const drift=rad?(5+1.8*sin(t*.005))*(i===20?1-R(t,400,1164):1):0;
 const y=ground-lift-drift,fx=x+p.hand[0],fy=y+p.hand[1],rx=x+p.rear[0],ry=y+p.rear[1],mx=x+p.mouth[0],my=y+p.mouth[1];
 const cx=x+p.mouth[0]*.23,cy=y-p.height*.48;
 return {i,k,t,rad,p,x,y,z,cx,cy,fx,fy,rx,ry,mx,my,lift}
}
function sample(i,t,rad){
 const s=character(i,t,rad);
 s.weapon=anchorAt(s);return s
}

// Watch, lunge and weapon work. Times are milliseconds from clip start.
take(0,[0,487,1,863,0,1313,2,1601,0,2233,1,2580,0,2976,2,3301,3,3530,2,3870,0,4202,1,4460,0],
 [[3100,253],[3440,251],[3800,253]]);
take(1,[0,142,12,294,13,420,14,507,15,723,16,886,17,1152,2,1400,0],
 [[99,253],[300,258],[552,225],[726,222],[955,251],[1144,257],[1317,253]]);
take(2,[0,93,4,217,3,342,6,728,4,892,1,1100,0],
 [[111,253],[259,261],[388,238],[529,254],[773,253]]);
take(3,[0,220,2,325,4,445,8,560,5,731,4,900,8,1030,11,1201,0],
 [[256,253],[382,262],[470,229],[635,117,5],[693,117,5],[827,197],[1042,255],[1211,253]],[[375,609,7],[800,1030,7]]);
take(4,[0,102,2,227,9,328,20,465,21,638,22,820,16,966,17,1177,10,1365,11,1497,2,1660,0],
 [[131,253],[292,236],[446,216],[642,183],[775,182],[990,198],[1118,212],[1372,255],[1546,253]],[[178,642,49],[1092,1367,15]]);
take(5,[0,147,3,269,18,463,19,620,15,748,19,866,17,1179,12,1360,2,1530,0],
 [[197,253],[410,262],[576,215],[692,210],[875,243],[1131,257],[1390,253]]);
take(6,[0,183,2,302,3,390,4,495,8,574,6,777,3,901,8,1092,1,1254,0],
 [[178,253],[356,259],[422,243],[641,117,6],[705,117,6],[828,188],[1114,255],[1300,253]],[[372,623,10],[787,1092,8]]);
take(7,[0,107,2,208,1,337,6,668,35,883,3,1117,2,1254,0],
 [[106,253],[248,256],[438,237],[696,249],[988,253]]);
take(8,[0,170,3,278,4,423,8,567,5,736,12,851,13,974,15,1189,16,1321,17,1516,8,1648,11,1816,0],
 [[143,253],[287,262],[461,214],[636,117,5],[689,117,5],[823,191],[914,219],[1101,195],[1190,193],[1412,209],[1653,257],[1791,253]],[[334,629,9],[1410,1651,13]]);
take(9,[0,130,2,270,3,352,8,501,4,573,5,704,7,843,9,885,10,1054,11,1197,2,1391,0],
 [[184,253],[305,262],[520,169],[634,115,5],[680,115,5],[719,116,7],[831,195],[1054,256],[1322,253]],[[290,511,4],[628,1053,29]]);
take(10,[0,113,2,250,4,403,8,543,6,814,4,952,3,1105,8,1264,11,1428,0],
 [[190,253],[304,264],[456,204],[636,111,6],[760,111,6],[942,174],[1056,185],[1264,253]],[[333,632,9],[1058,1264,11]]);
take(11,[0,102,3,234,4,366,6,480,4,563,6,887,35,1031,3,1219,2,1394,0],
 [[160,253],[279,260],[414,236],[518,251],[611,234],[724,254],[921,251],[1131,253]]);
take(12,[0,168,2,330,24,492,23,689,27,882,24,1014,25,1366,26,1498,25,1718,2,1890,0],
 [[268,253],[667,251],[920,253],[1140,250],[1410,255],[1780,253]]);
take(13,[0,88,2,175,4,274,3,351,6,741,35,881,23,1084,27,1392,24,1563,1,1707,0],
 [[144,253],[279,259],[392,237],[497,250],[653,253],[889,247],[1107,253]]);
take(14,[0,96,2,227,4,387,8,517,3,574,5,705,7,793,9,871,20,1037,21,1213,22,1359,16,1497,17,1630,10,1789,11,1937,0],
 [[126,253],[262,261],[469,178],[632,113,5],[685,113,5],[731,115,7],[829,182],[962,212],[1081,201],[1225,174],[1345,176],[1487,194],[1604,207],[1792,252],[1937,253]],[[337,499,7],[638,1213,45],[1522,1787,14]]);
// Safe Harbour. A watchman signals, calls the storm, lands a deep-sea anchor, and takes the beacon home.
take(15,[0,155,2,304,24,526,35,734,23,1057,27,1297,12,1483,13,1704,18,1871,9,1954,13,2104,14,2180,15,2437,16,2572,17,2845,11,2995,32,3130,27,3433,23,3661,24,3835,1,4011,0],
 [[203,253],[423,250],[765,251],[1147,254],[1467,259],[1619,253],[1859,244],[1998,234],[2173,213],[2343,198],[2414,200],[2596,227],[2844,254],[3090,253]],
 [[1833,2496,31],[2591,2845,11]]);
take(16,[0,141,2,291,24,488,25,861,26,1061,25,1488,24,1671,2,1865,0],
 [[383,253],[531,250],[871,254],[1215,251],[1725,253]]);
take(17,[0,396,28,599,29,819,30,996,11,1121,2,1346,0],
 [[389,253],[506,270],[670,263],[842,260],[1092,250],[1334,253]],[[391,604,8]]);
take(18,[0,156,29,310,30,517,2,723,27,1207,32,1451,1,1701,0]);
take(19,[0,175,2,308,32,514,33,691,34,972,11,1191,24,1434,35,1743,32,2058,33,2390,32,2617,33],
 [[301,253],[658,252],[1021,254],[1333,253]],[[518,974,25]]);
take(20,[0,315,28,528,29,846,30,1314,31],
 [[308,253],[433,266],[624,262],[998,255],[1300,250]],[[314,531,7]]);
take(21,[0,103,2,220,24,405,23,623,27,882,23,1031,35,1248,32,1421,1,1584,0],
 [[174,253],[480,251],[807,253],[968,252],[1335,253]]);
take(22,[25,469,26,755,25,1034,24,1282,2,1453,0],
 [[455,253],[546,264],[697,261],[966,250],[1284,253]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Foam and hot rivets on the chain, discharge rings on the spectral launcher.
// Set the clock from each actual contact. Breakwater and Titan Crash have two.
function wreckMelee(g,s,under){
 const {i,t,rad,cx,cy,fx,fy,rx,ry,weapon}=s;
 const actions={1:'A',3:'J',4:'D',5:'B',6:'P',8:'JS',9:'U',10:'G',14:'UD'}[i];
 if(!actions)return;
 const strikes=beats[i],first=strikes[0],last=strikes[strikes.length-1];
 if(t<first-452||t>last+774)return;
 const sea=rad?'#4e9cff':'#24cdc2',dark=rad?'#29409b':'#105b79',tide=rad?'#7cffff':'#81ffda';
 const brass=rad?'#ffcf47':'#ff9c39',light=rad?'#fff79a':'#ffdb7e',white='#fffefa',ice='#bcffff';
 const {cos,sin,PI}=Math,tau=2*PI;
 function tint(c,a){return c+Math.round(C(a)*255).toString(16).padStart(2,'0')}
 function layer(x,y,alpha,draw,angle=0,k=1){
  if(!(alpha>.001&&k>.001))return;
  g.save();g.translate(x,y);g.globalAlpha*=C(alpha);
  if(angle)g.rotate(angle);
  if(k!==1)g.scale(k,k);
  draw();g.restore()
 }
 function ink(c,w=0){if(w>0){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function ramp(x,y,u,v,...colors){
  const grad=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,n)=>grad.addColorStop(n/(colors.length-1),c));return grad
 }
 function path(c,w,...p){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(!w)g.closePath();ink(c,w)
 }
 function hoop(x,y,a,b,c,w=1,rot=0,start=0,end=tau){
  if(a<.1||b<.1)return;g.beginPath();g.ellipse(x,y,a,b,rot,start,end);ink(c,w)
 }
 function bloom(x,y,r,c,a){
  if(a<.003||r<.25)return;
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,tint(c,a));grad.addColorStop(.46,tint(c,.39*a));grad.addColorStop(1,c+'00');
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function foam(x,y,r,a){
  layer(x,y,a,()=>{
   hoop(0,0,1,1,sea+'51',0);hoop(0,0,1,1,tide,.22);hoop(0,0,.76,.76,white,.29,0,-2.72,-1.62)
  },0,r)
 }
 function star(x,y,r,col,a=1,rot=0){
  layer(x,y,a,()=>path(col,0,0,-1,.14,-.16,.76,0,.14,.16,0,1,-.14,.16,-.76,0,-.14,-.16),rot,r)
 }
 function spray(x,y,d,count,force,angle,hot=false){
  for(let n=0;n<count;n++){
   const f=prng(n+i+83),b=prng(n*57+29),h=prng(n+421);
   const q=C((d-38*h)/(374+206*b)),v=q*(2-q),a=pulse(q,0,.051,.55,1);
   if(!a)continue;
   const theta=angle+(f-.5)*3.01,r=(38+42*b)*force,dx=r*cos(theta)*v,dy=r*sin(theta)*v+force*(74*q*q-21*q);
   if(hot&&(n%3===0||rad&&n%2)){
    layer(x+dx,y+dy,a,()=>{
     path(brass,0,-11,-.7,1,-1.7,4,0,-2,1.6);path(white,0,-10,0,2,-.85,4,0,1,.88)
    },Math.atan2(r*sin(theta)*(1-q)+74*q-10,r*cos(theta)*(1-q)),(.51+.48*h)*(1-q*.55))
   }else if(n%3===1)foam(x+dx,y+dy,1.4+1.7*h,a);
   else layer(x+dx,y+dy,a,()=>{
    g.beginPath();g.moveTo(-6,0);g.bezierCurveTo(6,-8,6,7,-6,0);ink(tide);
    path(white,0,-3,0,1,-1.5,2,-.2)
   },Math.atan2(r*sin(theta)*(1-q)+74*q-10,r*cos(theta)*(1-q)),.38+.55*h)
  }
 }
 function burst(x,y,d,k,iron){
  const a=pulse(d,-23,14,44,168),q=R(d,-12,204),halo=pulse(d,-12,22,101,284);
  const col=iron?light:tide;
  if(under){bloom(x,y,54*k,iron?brass:sea,a*.93);return}
  layer(x,y,halo,()=>{
   const r=13+q*31;
   for(let n=0;n<4;n++){
    const h=n*PI/2+.41;
    hoop(0,0,r,r,col,(1.8-q)*1.24,0,h,h+1.04);
    if(iron)hoop(0,0,r+3,r+3,white,1.12,0,h+.32,h+1.05)
   }
  },d*.002,k);
  layer(x,y,a,()=>{
   bloom(0,0,25,col,.71);
   for(let n=0;n<9;n++){
    const r=(n%2?13:23)*(.79+prng(n+233)*.54)*(1+q),angle=n*tau/9+i*.61;
    layer(0,0,1,()=>{
     path(n%3?col:white,0,4,-2.3,r,0,5,3);path(white,0,0,-1,r*.76,0,0,2)
    },angle)
   }
   star(0,0,17,white,1,.45);star(0,0,14,white,1,1.21)
  },0,k);
  spray(x,y,d,iron?13:7,.94*k,-2.41,iron)
 }
 // Jets stream behind the moving diver. The uppercut travels up through them.
 function slipstream(){
  if(!under||i===1||i===5)return;
  const fast=i===9,heavy=i===14||i===4,a=pulse(t,first-312,first-112,first-8,first+121);
  layer(cx,cy,a*(fast?.9:heavy?.67:.42),()=>{
   const count=fast?11:heavy?8:5;
   for(let n=0;n<count;n++){
    const y=(n/(count-1)-.5)*(fast?82:61),h=prng(n+97),x=15+18*h,L=(fast?112:75)*(.4+.57*prng(n+109));
    path(ramp(x,y,x+L,y,rad&&n%3===0?light:tide,sea+'90',sea+'00'),0,x,y-1.3,x+L,y*.96,x-14,y+1.4);
    if(n%2===0)foam(x+L*.43,y-1,1.5+2.1*h,.8)
   }
   if(fast)for(let n=0;n<3;n++)hoop(50+26*n,0,12,36-6*n,ice,.94,.21,1.8,4.48)
  },fast?.23:i===4?-.29:0)
 }
 function launch(d,move){
  if(!weapon||d< -437||d>212)return;
  const {x,y}=weapon;
  const dive=move==='D',q=pulse(d,-413,-269,-217,-108),p=pulse(d,-244,-167,-72,49);
  const angle=Math.atan2(y-ry,x-rx);
  if(!rad){
   if(under)bloom(x,y,24,tide,q*.65);
   else{
    star(x+5,y-2,10,light,q,d*.008);
    for(let j=0;j<4;j++)foam(x+5*j,y+6*j,1+j*.52,p*(.74-.1*j))
   }
   return
  }
  if(under){bloom(rx,ry,32,brass,q*.73+p*.93);bloom(x,y,21,sea,p*.69);return}
  layer(rx,ry,q,()=>{
   for(let n=0;n<5;n++){
    const a=d*.009+n*tau/5,r=19-8*q;
    hoop(0,0,r,r,light,1.2,0,a,a+.64);
    star(cos(a)*r,sin(a)*r,4,white)
   }
   star(0,0,12,white,q,.58)
  });
  // Gold powder flash at the launch aperture. Leave the moving anchor clear.
  layer(rx,ry,p,()=>{
   const length=Math.min(Math.hypot(x-rx,y-ry)*.53,37);
   for(const n of [-1,1]){
    path(ramp(0,0,length,0,white,light,brass+'00'),0,1,0,5,n*9,length,n*19,15,n*4,28,n*5,4,n*1.1);
    path(white,1.06,2,n*2,8,n*7,21,n*12)
   }
   for(let j=0;j<2;j++)hoop(7+j*8,0,3.3,12+j*4,j?light:white,j?1.2:1.85,0,-1.63,1.63)
  },angle,dive?1.05:.94)
 }
 // A narrow punch and pressure ring. The lunge itself uses the hand anchor.
 function jab(x,y,d,palm=false){
  if(under)return;
  const u=R(d,-112,51),q=R(d,-86,179);
  layer(x+35-49*u,y,pulse(d,-136,-26,35,148),()=>{
   path(ramp(-25,0,57,0,white,palm?tide:ice,sea+'00'),0,-19,0,14,-4.8,59,0,12,5.2);
   path(white,0,-19,0,6,-1.62,42,0,7,1.6);
   hoop(7+8*q,0,3+q*5,11+q*15,palm?tide:ice,1.6);
   hoop(15+8*q,0,2+q*4,8+q*12,palm?light:sea,1.22)
  },palm?-.12:.04)
 }
 function upper(x,y,d,flash){
  const q=R(d,-148,138),a=pulse(d,-143,-35,48,259);
  layer(x,y,a,()=>{
   if(under){
    for(let j=0;j<4;j++){
     const px=6+j*8,b=55*q;
     path(ramp(px,37,px,-b,sea+'00',sea,tide),0,px,44,px-12,-b*(1-.13*j),px+4,7)
    }
    return
   }
   for(let n=0;n<2;n++){
    const u=1-q,v=R(d,58,267),span=1-u-v;
    if(span<.012)continue;
    const curve=(f,w)=>{
     const p=v+span*f;
     return [32*(p*2-1)**2-10+8*n+w*Math.sin(PI*f),37-92*p+4*n]
    };
    const A=[],B=[],K=[];
    for(let j=0;j<=18;j++){A.push(...curve(j/18,0));B.push(...curve(1-j/18,n?3:9));K.push(...curve(j/18,2))}
    path(n?light:ramp(0,34,0,-52,sea+'20',tide,white),0,...A,...B);
    if(!n)path(white,1.34,...K)
   }
   if(flash)path(ramp(-66,0,129,0,ice+'00',white,ice+'00'),0,-66,-14,0,-19,129,-26,0,-14)
  },-.09);
  if(!under)for(let n=0;n<7;n++){
   const u=C((d+76-18*n)/338);
   foam(x+26*prng(n+172)-13-18*u,y+22-78*u,1.22+1.48*prng(n+319),sin(PI*u))
  }
 }
 // Signal visibly returns to the palm after the small priority strike.
 function recall(x,y,d){
  if(under)return;
  for(let n=0;n<3;n++){
   const dt=d-87*n,u=C(dt/368),a=pulse(dt,0,51,321,411);
   if(!a)continue;
   const pos=k=>[mix(x,fx,k),mix(y,fy,k)-4*k*(1-k)*(29+11*n)];
   const [px,py]=pos(u),tail=[];
   for(let j=0;j<8;j++)tail.push(...pos(C(u-j*.026)));
   path(tint(tide,a*.82),1.74,...tail);
   layer(px,py,a,()=>{
    bloom(0,0,12,tide,.66);hoop(0,0,5,5,white,.9);
    path(ice,0,-1,-6,3,-6,0,-1,3,-1,-3,6,-1,1,-4,1)
   },.23);
   star(fx,fy,9,tide,pulse(dt,311,365,396,452),d*.002)
  }
 }
 // Guard Split parts two interlocking plates. Rift Breaker punctures and
 // shatters a different, violet fault in the air in front of the opponent.
 function plates(d){
  if(under)return;
  const q=R(d,0,348),u=R(d,-42,51),a=pulse(d,-263,-123,109,376);
  layer(TX+10,TY-2,a,()=>{
   for(const h of [-1,1]){
    layer(h*22*q,25*q*q,1,()=>{
     g.scale(h,1);
     const border=[0,-35,20,-25,27,-21,25,8,17,23,0,37,-5*h,11,4*h,2,-2*h,-8,4*h,-17,0,-35];
     path(ramp(0,-35,0,37,'#88baff93','#416ab76d','#172b6baf'),0,...border);
     path('#bbd3ef',1.31,...border.slice(0,12));
     path('#81a6d9',1.02,3,-29,22,-18,20,7,14,19,3,28);
     for(const [x,y] of [[17,-13],[15,8]])hoop(x,y,1.74,1.74,'#ffdd88',0);
     if(u)path(tint(light,u),2.1,...border.slice(10));
     if(u>.04)path(white,1.1,0,-22,11,-14,7,-9,24,4)
    },h*q*.85)
   }
   if(u)star(0,0,29,white,u*(1-q),.14)
  },.06,.78+.23*R(d,-259,-100))
 }
 function fissure(d){
  const q=R(d,-12,441),a=pulse(d,-221,-63,146,455);
  layer(TX+6,TY,a,()=>{
   const hue='#c084fd',rim='#f3ccff';
   if(under){bloom(0,0,65,hue,.82);return}
   for(let n=0;n<9;n++){
    const angle=n*tau/9-.81;
    layer(0,0,1,()=>{
     const r=30+prng(n+71)*10;
     layer(14*q+(n%2?29:15)*q,-8*q+38*q*q*sin(angle),1,()=>{
      const k=3+26*q;
      path(ramp(0,0,r,0,'#41125404','#600fab66',hue+'ab'),0,k,0,r,-10,r+6,3,r,10);
      path(hue,1.7,r,-10,r+6,3,r,10);
      if(q>.001)path(rim,1.16,k,0,r,-10,r+6,3)
     },q*(n%2?1.71:-1.04))
    },angle)
   }
   if(d<160){
    const p=pulse(d,-143,-4,56,156);
    path(tint(white,p),1.86,-5,-43,3,-18,-4,-10,6,0,-3,9,4,21,-2,40);
    star(0,0,34,rim,p,.12)
   }
  },-.23,.79+.25*R(d,-226,-84))
 }
 // A pair of upward breaking water jets spreading out from the point of impact.
 function broadside(d,titan){
  const k=titan?1.14:.92,a=pulse(d,-11,45,252,titan?699:557);
  const q=C(d/(titan?701:557)),u=1-(1-q)**3;
  layer(TX,ground,a,()=>{
   const stop=under?PI:0,w=14+u*62;
   hoop(0,0,w,2+u*10,ice,1.88,.015,stop,stop+PI);
   hoop(0,0,w*.84,1+u*9,sea,1.34,.015,stop,stop+PI);
   if(under){
    bloom(0,-8,71,sea,.74*(1-q));
    for(const h of [-1,1])for(let j=0;j<3;j++){
     const p=C((d-12*j)/(titan?642:508));
     const l=(titan?103:76)*(1-.21*j)*pulse(p,0,.27,.39,.97);if(l<1)continue;
     layer(h*(9+(j+1)*u*14),0,1,()=>{
      g.scale(h,1);
      g.beginPath();g.moveTo(-15,1);
      g.bezierCurveTo(-4,-l*.21,-13,-l*.84,12,-l);
      g.bezierCurveTo(0,-l*.65,12,-l*.78,12,-l*.63);
      g.bezierCurveTo(14,-l*.71,23,-l*.82,27,-l*.79);
      g.bezierCurveTo(9,-l*.54,15,-l*.22,10,1);
      ink(ramp(0,1,7,-l,dark+'30',sea+'e0',tide,white));
      g.beginPath();g.moveTo(-15,1);g.bezierCurveTo(-4,-l*.21,-13,-l*.84,12,-l);ink(ice,1.36);
      g.beginPath();g.moveTo(-8,2);g.quadraticCurveTo(-1,-l*.55,5,-l*.71);ink(ice,1.18);
      if(l>23)foam(16,-l-4,1.6+.4*j,1)
     },h*(.11+.09*j))
    }
   }else{
    for(const h of [-1,1]){
     spray(h*4,-8,d-31,titan?9:6,titan?1.15:.93,-PI*.5+h*.66,titan);
     layer(h*24*u,-1,.9,()=>{
      g.scale(h,1);
      const h0=(titan?34:26)*pulse(q,0,.22,.38,.9);
      if(h0<1)return;
      g.beginPath();g.moveTo(-29,2);g.quadraticCurveTo(-2,-3,14,-h0*.98);
      g.quadraticCurveTo(12,-h0*.39,24,-h0*.52);
      g.quadraticCurveTo(16,-h0*.18,31,2);
      ink(ramp(0,3,0,-h0,dark+'28',sea,tide));
      g.beginPath();g.moveTo(-29,2);g.quadraticCurveTo(-2,-3,14,-h0*.98);ink(ice,1.6)
     })
    }
   }
  },0,k)
 }
 function breaker(d){
  const q=R(d,-81,455),a=pulse(d,-110,17,206,473);
  // The spilled wave sweeps past the target after the blade makes contact.
  layer(TX+43-82*q,ground-3,a,()=>{
   if(under){
    g.beginPath();g.moveTo(64,0);
    g.bezierCurveTo(18,-12,9,-91,-45,-52);
    g.bezierCurveTo(7,-62,-47,0,-62,1);
    g.closePath();ink(ramp(0,0,0,-65,dark+'10',sea+'e7',tide));
    g.beginPath();g.moveTo(64,0);g.bezierCurveTo(18,-12,9,-91,-45,-52);ink(white,2.8);
    g.beginPath();g.moveTo(-24,-52);g.bezierCurveTo(16,-52,7,-17,28,-10);ink(ice,1.32)
   }else{
    layer(-4,0,1,()=>{
     // Bright foam breaks across the feet, below the sweep's contact.
     g.beginPath();g.moveTo(71,0);
     g.bezierCurveTo(20,-4,-12,-63,-40,-28);
     g.bezierCurveTo(-14,-44,-22,-3,-60,2);g.closePath();
     ink(ramp(0,0,0,-39,dark+'22',sea+'ce',tide));
     g.beginPath();g.moveTo(71,0);g.bezierCurveTo(20,-4,-12,-63,-40,-28);ink(white,2.64);
     g.beginPath();g.moveTo(-40,-28);g.bezierCurveTo(-14,-44,-22,-3,-60,2);ink(tide,1.72);
     g.beginPath();g.moveTo(-24,-30);g.quadraticCurveTo(-9,-34,23,-12);ink(ice,1.18)
    });
    for(let j=0;j<8;j++)foam(-5-j*5,(-24-41*prng(j+14))*sin(.38+q*2.46),1.4+2*prng(j+78),.82);
    hoop(0,-2,46,5,ice,1.53,-.056,0,PI)
   }
  },0,.47+.56*pulse(d,-106,93,248,476))
 }
 g.save();g.lineJoin='round';g.lineCap='round';slipstream();
 const lead=pulse(t,first-428,first-294,first-202,first-96);
 if(lead&&'JGUP'.includes(actions[0])){
  if(under)bloom(fx,fy,19,sea,.84*lead);
  else{
   star(fx,fy,9,ice,lead,t*.005);
   for(let n=0;n<3;n++){
    const h=n*tau/3+t*.011,r=12+4*(1-lead);
    foam(fx+r*cos(h),fy+r*sin(h),1.61,lead)
   }
  }
 }
 for(let n=0;n<strikes.length;n++){
  const d=t-strikes[n],mode=actions[n];if(d< -440||d>750)continue;
  const iron='ABDS'.includes(mode),titan=i===14;
  const x=TX+(iron?6:13),y=mode==='D'?123:mode==='B'?95:TY-(mode==='U'?R(d,1,146)*(titan?23:19):0);
  if(iron)launch(d,mode);
  if(mode==='B')fissure(d);
  if(mode==='G')plates(d);
  if(mode==='D')broadside(d,titan);
  if(mode==='S')breaker(d);
  if(mode==='J'||mode==='P'||mode==='G')jab(x,y,d,mode!=='J');
  if(mode==='U')upper(x,y,d,i===9);
  if(mode==='P')recall(x,y,d);
  const k={A:.98,B:.86,D:titan?1.24:.99,S:1.09,J:.64,P:.61,U:titan?.85:.92,G:.79}[mode];
  burst(x,y,d,k*(rad?1.065:1),iron);
 }
 g.restore()
}

// Hand-drawn sea glass, the watchman's light, rescue floats and a riveted
// porthole. Drawn on the stage clock, split behind and in front of each fighter.
function wreckSpells(g,s,under){
 const {i,t,rad,x,y,z,cx,cy,fx,fy}=s;
 if(![2,7,11,12,13,16,17,18,19,20,21,22].includes(i))return;
 const {sin,cos,PI,atan2}=Math,tau=PI*2;
 const lo=n=>Math.min(1,Math.max(0,n)),mix=(a,b,q)=>a+(b-a)*q;
 const rand=n=>{let v=sin(52.18*n+32.8)*10513.82;return v-Math.floor(v)};
 const smooth=(t,a,b)=>{let u=lo((t-a)/(b-a));return u*u*(3-2*u)};
 const gate=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d)),out=q=>1-(1-lo(q))**3;
 const dim=(c,a)=>c+Math.round(255*lo(a)).toString(16).padStart(2,'0');
 const snow='#f8ffff',navy='#102439',depth='#033a52',light=rad?'#fff6ba':'#d8fffb',
  spark=rad?'#ffdb6e':'#63ffe6',ocean=rad?'#368dff':'#06b6c4',sea=rad?'#174b91':'#06596e',
  gold='#ffbd51',brass='#9a502b',mint='#47ffb7',foam='#d5fff0',jade='#00876d',red='#ff5933';
 function at(X,Y,a,draw,rot=0,k=1){
  if(a<.002||k<.002)return;
  g.save();g.globalAlpha*=lo(a);g.translate(X,Y);if(rot)g.rotate(rot);if(k!==1)g.scale(k,k);draw();g.restore()
 }
 function paint(c,e,w){
  if(c){g.fillStyle=c;g.fill()}
  if(e&&w){g.strokeStyle=e;g.lineWidth=w;g.stroke()}
 }
 function poly(p,c,e,w){
  g.beginPath();g.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  if(c)g.closePath();paint(c,e,w)
 }
 const line=(p,c,w)=>poly(p,null,c,w);
 function arc(X,Y,W,H,c,w=0,lo=0,hi=tau,rot=0){
  if(W<.003||H<.003)return;
  g.beginPath();g.ellipse(X,Y,W,H,rot,lo,hi);paint(w?null:c,c,w)
 }
 function glow(X,Y,R,c,a){
  if(a<.002||R<.002)return;
  const d=g.createRadialGradient(X,Y,0,X,Y,R);
  d.addColorStop(0,dim(c,a));d.addColorStop(.35,dim(c,a*.69));d.addColorStop(1,dim(c,0));
  g.fillStyle=d;g.fillRect(X-R,Y-R,2*R,2*R)
 }
 function star(X,Y,r,c,a=1,rot=0){
  at(X,Y,a,()=>poly([0,-1,.15,-.18,.78,0,.15,.18,0,1,-.15,.18,-.78,0,-.15,-.18],c),rot,r)
 }
 function bubble(X,Y,r,a,c=spark){
  at(X,Y,a,()=>{
   arc(0,0,r,r,dim(ocean,.27));arc(0,0,r,r,c,Math.min(.89,r*.27));
   arc(0,0,.64*r,.64*r,snow,.22*r,3.7,4.79);arc(.52*r,.51*r,.16*r,.16*r,snow)
  })
 }
 function cross(X,Y,r,a,c=mint){
  at(X,Y,a,()=>{
   glow(0,0,17,c,.83);
   poly([-2.3,-7,2.3,-7,2.3,-2.3,7,-2.3,7,2.3,2.3,2.3,2.3,7,-2.3,7,-2.3,2.3,-7,2.3,-7,-2.3,-2.3,-2.3],foam,jade,1.07)
  },0,r)
 }
 // Short orange cylinder sections are laced together by rope.
 function buoy(X,Y,r,a,theta,heal=false){
  at(X,Y,a,()=>{
   glow(0,0,25,mint,.45);
   arc(0,0,12.9,12.9,navy,1.96);arc(0,0,12.9,12.9,gold,.87);
   arc(0,0,10,10,navy,7);arc(0,0,10,10,'#adbccd',5.35);arc(0,-.5,10,10,snow,4.11);
   for(let k=0;k<4;k++){
    const v=theta+k*PI/2;
    g.lineCap='butt';arc(0,0,10,10,'#ac2f24',5.28,v-.38,v+.38);arc(0,-.53,10,10,red,4.22,v-.38,v+.38);
    arc(0,-.77,10.4,10.4,'#ffb575',.85,v-.29,v+.26);g.lineCap='round';
    line([11*cos(v),11*sin(v),13.4*cos(v),13.4*sin(v)],gold,1.18)
   }
   if(heal)cross(0,0,.8,1)
  },0,r)
 }
 function burst(X,Y,dt,K,hit=false){
  if(dt<0||dt>574)return;
  const q=lo(dt/369),r=out(q),hot=1-smooth(dt,37,182),c=hit?gold:spark,d=hit?red:ocean;
  if(under){
   glow(X,Y,67*K,d,.88*(1-q));
   arc(X,Y,(9+46*r)*K,(7+43*r)*K,dim(c,.93*(1-q)),1.16+1.44*(1-q));return
  }
  at(X,Y,hot,()=>{
   glow(0,0,42,c,.87);
   const rays=[];
   for(let n=0;n<24;n++){const th=n*tau/24,r=n%2?7+rand(n)*6:18+rand(n)*19;
    rays.push(cos(th)*r,sin(th)*r)}
   poly(rays,dim(d,.84),c,1.47);star(0,0,31,snow,1,.42);star(0,0,19,snow,1,-.28)
  },-.3+.34*q,K*(.68+.39*smooth(dt,0,61)));
  for(let j=0;j<19;j++){
   const v=lo(dt/(318+248*rand(j+26))),a=1-smooth(v,.4,1);
   const th=(j+rand(j+35)*.75)*tau/19,D=(6+out(v)*(36+24*rand(j+17)))*K;
   const px=X+D*cos(th),py=Y+D*.83*sin(th)+v*v*15;
   if(j%3===0&&!hit)bubble(px,py,1.8+rand(j)*2.8,a);
   else if(j%4===1)star(px,py,6*K,c,a,th+v*2);
   else at(px,py,a,()=>poly([0,0,-7,-1.49,-22*(1-v),0,-7,1.49],j%2?snow:c),th,K)
  }
 }
 function charge(release,K){
  const a=gate(t,release-198,release-25,release+9,release+93);
  if(!a)return;
  const q=smooth(t,release-182,release),hand=sample(i,Math.min(t,release),rad);
  at(hand.fx,hand.fy,a,()=>{
   if(under){glow(0,0,37,ocean,.83);return}
   glow(0,0,22,spark,.85);
   for(let n=0;n<9;n++){
    const th=n*tau/9+t*.005,r=6+(1-q)*(20+4*sin(th));
    if(n%3===0)star(r*cos(th),r*sin(th),4,snow,1,th);
    else bubble(r*cos(th),r*sin(th),1.7+.87*rand(n),1)
   }
   star(0,0,3+9*q,snow,1,.33)
  },0,z*K)
 }
 // A curling ghost light takes the expression of the helmet. Streamers
 // behind it shrink at release so they never pass through the caster's arm.
 function wisp(X,Y,a,k,rot,q,n){
  at(X,Y,a,()=>{
   if(under){glow(0,0,42,ocean,.82);return}
   const wave=sin(t*.021+n*3),c=n?mint:spark;
   glow(0,0,24,c,.8);
   for(let j=-1;j<=1;j++){
    const p=[];
    for(let h=0;h<=15;h++){
     const u=h/15;
     p.push(5+u*(43-7*j*j)*smooth(q,0,.42),j*(6+u*6)+sin(u*6-t*.026+j)*u*5)
    }
    line(p,dim(ocean,.68),j?4.1:7);line(p,j?c:light,j?1.25:2.42)
   }
   g.beginPath();g.moveTo(-15,0);g.bezierCurveTo(-15,-12,-3,-18,10,-14);
   g.quadraticCurveTo(24,-8,30,-19+wave*3);g.quadraticCurveTo(28,-6,17,-5);
   g.quadraticCurveTo(31,5,39,wave*6);g.quadraticCurveTo(24,12,15,7);
   g.quadraticCurveTo(14,15,22,17);g.bezierCurveTo(7,14,2,18,-6,14);
   g.quadraticCurveTo(-16,10,-15,0);paint(ocean,c,1.64);
   arc(-2,.7,11.7,11.3,navy);arc(-2,.7,11.7,11.3,c,1.04);
   poly([-11,-2,-5,.51,-7,4,-10,3.3],snow);poly([-3,.52,6,-4,4,2,1,4],snow);
   arc(-2,0,13.8,13.35,snow,1.48,3.63,4.89);
   star(8,-9,5,light,.94,.34)
  },rot,k)
 }
 function ripple(h,src){
  // Spray and opposing halves of each pulse pass around the target.
  for(let m=0;m<3;m++){
   const v=t-h-m*52,q=lo(1+v/258),u=out(v/284),a=gate(v,-258,-194,3,271);
   if(!a)continue;
   const X=mix(src.fx,96,q)-u*9,Y=mix(src.fy,104,q),r=(8+22*q+12*u-3*m)*z;
   at(X,Y,a,()=>{
    const start=under?-PI*.5:PI*.5;
    arc(0,0,r*.39,r,dim(ocean,.66),6,start,start+PI,.085);
    arc(0,0,r*.39,r,spark,2.3,start,start+PI,.085);
    arc(-1,0,r*.39,r,snow,.78,start,start+PI,.085);
    for(let n=0;n<6;n++){
     const th=start+PI*((t/481+n/6)%1);
     const W=cos(th)*r*.46,H=sin(th)*r;
     glow(W,H,9,ocean,.68);bubble(W,H,1.62+rand(n+11),.93)
    }
   })
  }
  if(under)return;
  // Return the small Signal gain to the hand.
  for(let n=0;n<3;n++){
   const q=lo((t-h-43-58*n)/421);
   if(!q||q>=1)continue;
   const pt=u=>[mix(96,fx,u),mix(104,fy,u)-sin(PI*u)*(26+11*n)];
   const [X,Y]=pt(q),path=[],a=gate(q,0,.07,.89,1);
   for(let j=0;j<=10;j++)path.push(...pt(lo(q-j*.019)));
   line(path,dim(spark,.66*a),1.47);
   at(X,Y,a,()=>{
    glow(0,0,15,spark,.81);poly([-6,-5,0,-5,6,0,0,5,-6,5,-1,0],spark);
    line([-4,-4,1,0,-4,4],snow,1.43)
   },-.59*cos(q*PI))
  }
 }
 function lifeline(h){
  const u=lo((t-h-31)/481),a=gate(t,h+27,h+59,h+504,h+628);
  // Send the rescue ring past the battler, towards the wounded teammate.
  const pos=v=>[mix(96,328,v),mix(103,92,v)-61*sin(PI*v)];
  if(!under&&a){
   const [X,Y]=pos(u),path=[];
   for(let n=0;n<=36;n++)path.push(...pos(lo(u-(1-n/36)*.39)));
   line(path,dim(jade,.77*a),4);line(path,dim(foam,a),1.52);
   for(let n=0;n<10;n++){
    const [A,B]=pos(lo(u-.032*n));star(A,B,3.42,mint,a*(1-n*.091),u+n)
   }
   buoy(X,Y,.76+.29*u,a,t*.007,true)
  }
  const on=gate(t,h+448,h+529,h+736,h+1066);
  if(!on)return;
  const U=328,V=92-19*smooth(t,h+521,h+854);
  if(under){glow(U,V,41,mint,.7*on);return}
  cross(U,V,1.61,on);
  for(let j=0;j<7;j++){
   const q=lo((t-h-465-j*21)/460),x=U+17*cos(j*tau/7)*out(q),y=V+21*sin(j*tau/7)*out(q)-q*17;
   if(j%2===0)star(x,y,6,foam,sin(q*PI),q*1.7);
   else bubble(x,y,2.98,sin(q*PI),mint)
  }
 }
 function cast(){
  for(const [j,h] of beats[i].entries()){
   const frame=h-(i===11?249:i===7?258:271),src=sample(i,frame,rad);
   const dt=t-h,q=lo((t-frame)/(h-frame)),a=gate(t,frame,frame+34,h,h+63);
   const K=i===11?.69:i===7?.78:1,ty=i===11?(j?112:87):103;
   charge(frame,K);
   if(i===7)ripple(h,src);
   else if(a){
    const bend=i===11?(j?27:-23):i===13?-20:-11;
    const X=mix(src.fx,96,q),Y=mix(src.fy,ty,q)+sin(q*PI)*bend;
    const angle=atan2(src.fy-ty-PI*bend*cos(q*PI),src.fx-96);
    if(i===13){
     if(under){glow(X,Y,33,ocean,.9*a);continue}
     const rope=[];
     for(let n=0;n<=32;n++){
      const u=lo(q-.37*(1-n/32));rope.push(mix(src.fx,96,u),mix(src.fy,ty,u)+sin(u*PI)*bend+sin(n*.49)*2)
     }
     line(rope,dim(navy,a),4.8);line(rope,dim(gold,a),2.8);
     for(let n=0;n<32;n+=3)line(rope.slice(n*2,n*2+4),dim(brass,a),2.7);
     buoy(X,Y,.71+.39*q,a,t*.009);star(X,Y,8,light,a,t*.006)
    }else wisp(X,Y,a,(.62+.43*q)*K*z,angle,q,j)
   }
   burst(96,ty,dt,K);if(i===13)lifeline(h)
  }
 }
 function incoming(X,Y,b,K){
  const dt=t-b,a=gate(dt,-216,-141,-21,21);
  if(!under&&a){
   const q=1-lo(1+dt/209);
   at(X-108*q,Y,a,()=>{
    for(let j=-2;j<=2;j++){
     const p=-Math.abs(j)*7,h=j*5;
     poly([p,h,p-17,h-1.5,p-(j?33:49),h,p-17,h+1.5],j%2?gold:red);
     line([p,h,p-25,h],snow,1.1)
    }
   },-.045,K)
  }
  burst(X,Y,dt,K,true)
 }
 function guard(){
  const block=i===22,special=i===12;
  const a=block?1-smooth(t,938,1232):special?gate(t,681,1032,1544,1844):gate(t,276,536,1366,1633);
  if(!a)return;
  const r=block?gate(t,477,546,583,836):0;
  const K=(special?1.13:.98)*(1+.61*(z-1));
  const X=x-K*(special?60:55)+5*r,Y=94+(rad?-4:1);
  if(under){
   glow(X,Y,62*K,ocean,.64*a);glow(cx,cy,78*K,spark,.22*a);
   for(let j=0;j<3;j++){
    const v=(t*.0015+j/3)%1;
    arc(X,150,(9+36*v)*K,4+6*v,dim(spark,(1-v)*a),1.71)
   }
  }else at(X,Y,a,()=>{
   g.scale(.47+.53*a-r*.13,.41+.59*a);
   const rim=g.createLinearGradient(-17,-48,15,48);
   for(const [u,c] of [[0,'#fefadd'],[.23,gold],[.43,'#fff7cb'],[.48,'#ba6d35'],[.7,'#f5b353'],[1,'#723321']])rim.addColorStop(u,c);
   const pane=g.createLinearGradient(3,-44,-7,45);
   for(const [u,c] of [[0,'#91f8fecc'],[.44,dim(sea,.91)],[1,dim(ocean,.93)]])pane.addColorStop(u,c);
   arc(4,0,24,47,navy);arc(3,0,24,46,brass);arc(0,0,24,46,pane);
   arc(0,0,24,46,navy,8.7);arc(0,0,24,46,rim,6.43);
   arc(0,0,20,40,snow,.87,2.35,5.04);arc(0,0,28,50,light,1.02,2.73,5.78);
   for(let j=0;j<10;j++){
    const theta=tau*j/10,X=cos(theta)*24,Y=sin(theta)*46;
    arc(X,Y,1.81,2.47,brass);arc(X,Y-.54,1.57,1.91,light);arc(X,Y-.1,1.3,1.42,gold)
   }
   // The compass on a normal block becomes a fouled anchor on Harbour Guard.
   if(special){
    for(const [w,c] of [[5.3,navy],[3.04,light]]){
     arc(0,-20,4,6,c,w*.78);line([0,-14,0,23],c,w);
     line([-9,-9,9,-9],c,.86*w);
     g.beginPath();g.moveTo(-14,6);g.quadraticCurveTo(-11,19,0,23);g.quadraticCurveTo(11,19,14,6);
     paint(null,c,w)
    }
    for(let d of [-1,1])poly([d*17,12,d*14,-2,d*8,10],light)
    star(0,24,6,gold)
   }else{
    arc(0,0,14,27,dim(navy,.37));arc(0,0,14,27,light,1.15);
    for(let n=0;n<4;n++)at(0,0,1,()=>{
     const u=n%2===0?1:.54;
     poly([0,-34*u,-5,0,0,-5],spark);poly([0,-34*u,5,0,0,-5],snow)
    },n*PI/2);
    arc(0,0,4,6,navy);arc(0,0,2.9,4,gold)
   }
   arc(-.7,-1,18,39,dim(snow,.62),2.48,3.53,4.26);
   const gleam=((t-(block?0:special?683:276))%820)/820;
   star(-19*sin(gleam*PI),-38*cos(gleam*PI),10,snow,sin(gleam*PI),.27);
   for(let j=0;j<2;j++){
    const v=(t/656+j*.5)%1;
    arc(7,0,37+v*10,47+v*5,dim(spark,(1-v)*.85),1.65,2.25,4.1)
   }
   if(r){glow(-13,0,46,snow,.73*r);arc(0,0,24,46,dim(snow,r*.44))}
  },-.084,K);
  if(block)incoming(sample(i,480,rad).x-80*K,Y,480,.83)
 }
 function heal(){
  const team=i===21,b=i===12?640:team?740:850;
  const dt=t-b,a=gate(dt,-413,-107,team?413:i===12?170:391,team?748:i===12?487:819);
  if(!a)return;
  const W=team?85:47*z;
  if(under){
   glow(cx,cy,93*z,mint,a*.37);
   if(team)for(let j=-1;j<=1;j++)at(x+j*78,151,a,()=>{
    const k=g.createLinearGradient(0,0,0,-115);
    k.addColorStop(0,dim(mint,.67));k.addColorStop(1,dim(mint,0));
    poly([-9,0,-24,-115,24,-115,9,0],k);
    arc(0,0,18,5,mint,1.6)
   });
   for(let j=0;j<3;j++){
    const q=lo((dt+377-j*172)/699);
    arc(x,151,(12+W*out(q)),3+10*out(q),dim(mint,a*sin(q*PI)),1.74)
   }
  }
  // Separate far and near parts of two rising currents. Star leads each one.
  for(let j=0;j<2;j++){
   const q=((dt+496)/933+.5*j)%1,p=[],A=a*sin(q*PI)*(under?1:1-.78*smooth(q,.38,.55));
   for(let n=0;n<=35;n++){
    const th=(under?PI:0)+PI*n/35;
    p.push(x+W*cos(th),148-q*(96*z)+10*sin(th)+9*cos(th+.002*t))
   }
   line(p,dim(jade,A*.63),3);line(p,dim(mint,A*.95),1.32);
   const idx=2*Math.floor(((t/641+.5*j)%1)*35);
   star(p[idx],p[idx+1],6,snow,A,.3)
  }
  if(under)return;
  for(let j=0;j<14;j++){
   const q=lo((dt+365-j*53)/(545+213*rand(j+32)));
   const X=x+(j%2?1:-1)*(33+22*rand(j+72)+sin(q*6+j)*6)*z,Y=147-q*(74+33*rand(j))*z;
   const v=a*sin(q*PI);
   if(j%3===1)cross(X,Y,.56+rand(j+17)*.3,v);
   else bubble(X,Y,1.56+rand(j+39)*3,v,mint)
  }
  const k=gate(dt,-147,0,team?354:155,team?589:404);
  if(team){
   for(let j=-1;j<=1;j++){
    const Y=134-55*smooth(dt,-247,122)+36*(1-Math.abs(j))+4*sin(t*.005+j);
    const X=x+j*78;
    buoy(X,Y,(.73+.3*k)*(j?1:1.1),k,t*.001+j*.7,true);
    star(X-9,Y-8,6,snow,k,j+t*.001)
   }
  }else{
   const U=cx,V=cy+17*z;
   at(U,V,k,()=>{
    arc(0,0,11,11,dim(jade,.78));arc(0,0,11,11,foam,1.2);cross(0,0,1.15,1)
   },0,z*(.66+.34*k))
  }
 }
 function win(){
  const a=gate(t,379,680,2481,2882),K=1+(z-1)*.46;
  if(!a)return;
  if(under){
   glow(x,94,81*K,gold,.58*a);
   // The ship's signal flags are raised on two curved halyards.
   for(let side of [-1,1]){
    const k=smooth(t,455,1109);
    const path=(u)=>[x+side*(20+80*u)*K,119-(21+65*k)*u*u+5*sin(t*.005+4*u)*u];
    const p=[];
    for(let j=0;j<=27;j++)p.push(...path(j/27));
    line(p,dim(navy,a),3.08);line(p,dim(gold,a),1.54);
    for(let j=0;j<5;j++){
     const u=.26+j*.147,[A,B]=path(u),[C,D]=path(u+.14);
     at(A,B,a,()=>{
      const w=side*(16+4*sin(t*.009+j)),h=15+3*cos(t*.005+j);
      const cloth=[0,0,C-A,D-B,w,h];
      poly(cloth,[red,ocean,gold][j%3],navy,1.09);
      poly([0,0,C-A,D-B,(w+C-A)*.38,h*.43],dim(snow,.67))
     })
    }
    star(...path(1),8,gold,a,.16+t*.003)
   }
  }
  for(let j=0;j<4;j++){
   const age=t-604-j*421,q=lo(age/923);
   if(q<=0||q>=1)continue;
   const U=x+(j%2?1:-1)*(67+rand(j+45)*17)*K,V=49+rand(j)*31;
   const c=[mint,gold,spark,red][j];
   if(under)glow(U,V,42,c,a*(1-q));
   for(let m=0;m<14;m++){
    if(under!==(m%3===0))continue;
    const th=m*tau/14,R=(22+21*rand(m+43))*out(q);
    const px=U+cos(th)*R,py=V+sin(th)*R+65*q*q,A=a*(1-smooth(q,.47,1));
    if(m%4===0)star(px,py,6,c,A,th+q*2);
    else if(m%4===3)bubble(px,py,2.3,A,c);
    else at(px,py,A,()=>poly([-1,-2,1,-2,1,4,-1,4],m%2?snow:c),th+q*7)
   }
  }
  if(!under){
   const k=gate(t,941,1156,2269,2558);
   for(let j=-1;j<=1;j++){
    const U=x+j*21*K,V=143+7*Math.abs(j);
    glow(U,V,22,gold,.85*k);star(U,V,j?10:15,gold,k);star(U,V,j?5.3:8,snow,k)
   }
  }
 }
 function fall(){
  const lose=i===20,b=lose?320:400,d=sample(i,b,rad);
  incoming(d.cx-19*z,d.cy,b,lose?1.04:.88);
  if(!lose)return;
  if(under){
   for(let j=0;j<2;j++){
    const q=lo((t-1180-j*144)/546);
    arc(x,151,(24+44*out(q))*z,4+8*out(q),dim(ocean,sin(q*PI)),1.53)
   }
  }
  for(let j=0;j<18;j++){
   if(under!==(j%3===0))continue;
   const begin=773+j*48+rand(j+38)*243,p=sample(i,begin,rad);
   const q=lo((t-begin)/(716+411*rand(j+16)));
   if(q<=0||q>=1)continue;
   const X=p.mx+(rand(j+19)-.45)*46+q*(39+18*sin(q*6+j));
   const Y=p.my-11-q*(60+34*rand(j+61));
   const a=sin(q*PI)*(1-smooth(t,1974,2674));
   if(j%3===2)star(X,Y,5.5,spark,a,.21+q);else bubble(X,Y,1.5+3.2*rand(j),a)
  }
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 if([2,7,11,13].includes(i))cast();
 if([12,18,21].includes(i))heal();
 if([12,16,22].includes(i))guard();
 if(i===17||i===20)fall();
 if(i===19)win();
 g.restore()
}

// Measure the pivot and crown of each original weapon independently. The
// swivel at the end of the tether and the flukes rotate as one rigid part.
const steel=[
 {pivot:[917,906],tip:[1043,1173],tile:448,pad:3,dim:442,src:'std'},
 {pivot:[319,839],tip:[191,1138],tile:300,pad:2,dim:296,src:'rad'}
];
function heading(a,b,t){return a+Math.atan2(sin(b-a),cos(b-a))*t}
function anchorAt(s){
 const {t,rad,i,k,x,y,z,rx,ry,lift}=s;
 const active=[1,4,5,8,14,15].includes(i),d=active?t-beats[i].at(-1):2000;
 const dive=i===4||i===14,smash=i===15,cut=i===8,stab=i===5;
 const special=smash?pulse(d,-683,-308,196,548):0;
 const len=(rad?24.8:23.5)*z*(1+.38*special);
 // Resting pendulum angles follow the pose of the shoulder socket.
 const std=[.94,1.01,.88,.75,.88,.52,1.1,1.02,.15,.97,.27,.71,.59,-.45,-1.71,3.08,2.67,2.79,3.07,3.02,-2.04,2.57,2.89,.89,.88,.61,.51,.94,.94,1.06,.68,.11,1,1.09,.73,.93];
 const sp=[2.31,2.18,2.41,2.48,2.43,2.67,2.52,2.14,2.71,2.09,2.68,2.58,.31,-.62,-1.94,3.08,2.57,2.64,3.21,3.12,-1.97,2.49,2.68,2.51,2.25,2.21,2.27,3.1,2.99,2.34,2.63,3.13,2.18,2.39,3.25,.83];
 let a=(rad?sp:std)[k]+(rad?.026:k===31?0:.105)*sin(t*.007 - .43);
 let rest=rad?0:k===31?15:k===22?13:19;
 let X=rx+(len+rest)*cos(a),Y=ry+(len+rest)*sin(a);
 if(!rad&&Y>y-1){const v=Math.max(0,y-1-ry),h=Math.sqrt((len+rest)**2-v*v);X=rx+(cos(a)>0?h:-h);Y=ry+v;a=Math.atan2(v,X-rx)}
 let bend=rad?0:4;
 if(active&&d>=-450&&d<=592){
  const hx=smash?103:stab?96:106,hy=dive?125:smash?108:stab?94:102;
  const impact=dive?2.12:cut?3.49:stab?3.19:smash?2.54:2.89;
  if(rad){
   // A piston drives the harpoon straight out, then a winch pulls it back.
   const lock=pulse(d,-287,-153,68,355),u=pulse(d,-174,-4,55,365);
   const direction=Math.atan2(hy-ry,hx-rx);
   a=heading(a,direction,lock);
   X=mix(rx+len*cos(a),hx,u);Y=mix(ry+len*sin(a),hy,u);
   bend=4*u+10*pulse(d,71,147,215,328);
  }else{
   // Standard builds angular momentum in the shoulder. Chain falls into
   // slack under gravity on recall. Key positions are the tip, not the eye.
   const overhead=Math.max(-4,y-119);
   const back=x+71;
   const flight=stab||cut?
    [[-396,back,113,.3],[-285,back,136,1.05],[-178,x-1,146,2.07],[-92,x-54,130,2.84]]:
    [[-396,back,dive?61:92,dive?-.81:0],[-306,dive?x-11:back-6,dive?overhead:61,dive?-1.67:-.75],[-219,dive?x-38:x+17,overhead,dive?-2.11:-1.36],[-147,x-42,overhead-3,-2.24],[-63,hx+19,hy-(dive?61:46),-3.06]];
   const ret=[55,hx,hy,impact];
   const keys=[[-450,X,Y,a],...flight,[0,hx,hy,impact],ret,[162,hx+32,hy+14,2.27],[267,x-44,135,1.96],[384,x+5,136,1.25],[489,x+37,131,.67],[592,X,Y,a]];
   let j=1;while(j<keys.length-1&&keys[j][0]<d)j++;
   const p=keys[j-1],q=keys[j],r=keys[Math.max(j-2,0)],b=keys[Math.min(j+1,keys.length-1)];
   const u=C((d-p[0])/(q[0]-p[0]));
   function tween(n){
    const A=p[n],B=q[n],t0=(A===B||A===r[n])?0:(B-r[n])*.38,t1=(B===A||B===b[n])?0:(b[n]-A)*.38;
    return mix(A,B,step(u))+u*(1-u)*(t0*(1-u)-t1*u);
   }
   X=tween(1);Y=tween(2);a=heading(p[3],q[3],u);
   bend=5-18*pulse(d,-279,-198,-83,-16)+16*pulse(d,45,189,253,436);
  }
 }
 return {x:X,y:Y,angle:a,ex:X-cos(a)*len,ey:Y-sin(a)*len,bend,len,d,special}
}
function drawIron(g,s,clean){
 const {rad,t,i,rx,ry,weapon:w,z}=s;
 const {ex,ey,x,y,bend,angle,len,d,special}=w,def=steel[+rad];
 const flight=pulse(d,-234,-133,-9,83);
 g.save();g.lineJoin=g.lineCap='round';
 function line(path,c,l){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(...path[0]);for(let p of path.slice(1))g.lineTo(...p);g.stroke()}
 if(!clean&&flight>0){
  const n=9,ps=[];
  for(let j=n;j>=0;j--){
   let a=anchorAt(character(i,t-j*(rad?8:10),rad));
   ps.push([a.x,a.y])
  }
  for(let m=1;m<=n;m++){
   const a=m/n;
   g.globalAlpha=a*flight*.45;
   line([ps[m-1],ps[m]],rad?'#277af5':'#0aa594',a*14);
   line([ps[m-1],ps[m]],rad?'#ffe679':'#98fff8',a*6);
   line([ps[m-1],ps[m]],'#fffdf6',a*2);
  }
  g.globalAlpha=1
 }
 const dist=Math.hypot(ex-rx,ey-ry);
 if(dist>1.4){
  const n=Math.max(2,Math.ceil(dist/(5.25*z)));
  const points=Array.from({length:n+1},(_,j)=>{const a=j/n;return [mix(rx,ex,a),mix(ry,ey,a)+bend*4*a*(1-a)]});
  if(rad){
   line(points,'#072247',6.2);line(points,'#349beb',4.3);line(points,'#92fffc',2.3);line(points,'#fff',.68);
   for(let j=0;j<n;j+=2){
    const v=points[j],q=points[j+1];g.save();g.translate(...v);g.rotate(Math.atan2(q[1]-v[1],q[0]-v[0]));
    line([[-1,-2.8],[-1,2.8]],'#272135',3.1);line([[-1,-2.4],[-1,2.4]],'#ffc75b',1.65);g.restore()
   }
  }else{
   for(let j=0;j<n;j++){
    let v=points[j],q=points[j+1],ang=Math.atan2(q[1]-v[1],q[0]-v[0]),a=Math.hypot(q[0]-v[0],q[1]-v[1])*.5+1.3;
    g.save();g.translate((v[0]+q[0])*.5,(v[1]+q[1])*.5);g.rotate(ang);
    if(j%2){line([[-a,0],[a,0]],'#0a0f23',4.6);line([[-a,0],[a,0]],'#66728a',2.84);line([[-a+.6,-.6],[a-.6,-.6]],special?'#8afee8':'#c7d1e4',.8)}
    else{arc(g,0,0,a,2.4,'#090e1c',3.56);arc(g,0,0,a,2.4,'#626a85',2.04);arc(g,0,0,a,2.3,special?'#8afee8':'#cbd9ed',.9,3.6,5.7)}
    g.restore()
   }
  }
 }
 const [u,v]=def.pivot,[a,b]=def.tip,scale=len/Math.hypot(a-u,b-v);
 g.translate(ex,ey);g.rotate(angle-Math.atan2(b-v,a-u));g.scale(scale,scale);
 g.drawImage(images[def.src],def.pad,3*def.tile+def.pad,def.dim,def.dim,-u,-v,1254,1254);
 g.restore()
}

// Safe Harbour. Lighthouse, sea spray, bell echoes and rescue signal.
// Kinematics share the contact and recovery beats with the battle clock.
function lanternInk(g){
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
 const {t,rad}=s,{tint,at,grad,path,oval,glow,star}=lanternInk(g);
 const bell=pulse(t,744,1017,1062,1432),hit=pulse(t,2363,2417,2474,2716),heal=pulse(t,2781,3170,3354,3795);
 const fire=rad?'#ffcc55':'#ffd276',green=rad?'#67cfff':'#67ffe5',white='#fffbea';
 g.save();g.drawImage(images.sky,0,0,360,200);
 // Keep the shore dark enough to separate the unlit side of the fighters.
 g.fillStyle=grad(0,0,0,170,'#0514382b','#05132e97','#03173352');g.fillRect(0,0,360,200);
 g.globalCompositeOperation='lighter';g.lineCap='round';
 const sweep=R(t,679,2030)*.36+R(t,2406,3137)*.38+R(t,3397,3932)*.26;
 const aim=2.87-sweep*2.43;
 at(202,24,.56+bell*.43+heal*.25,()=>{
  const cone=grad(0,0,219,0,'#fffac2ee','#ffbb585f','#ffb04804');
  path([0,-4,228,-41,228,44,0,4],cone);
  path([0,-1.5,198,-8,198,12,0,2],grad(0,0,194,0,'#fffedd90','#fffde102'))
 },aim);
 glow(202,24,23+23*bell+14*heal,fire,.64+.3*bell);
 star(202,24,6+12*bell+5*heal,white,.92,.11);
 oval(202,24,20+bell*63,1.13,dimWhite());
 function dimWhite(){return tint(white,.23+.50*bell)}
 // Twin peals radiate from the lantern room on the bell cue.
 for(let j=0;j<3;j++){
  const q=C((t-968-j*129)/676);
  if(!q||q>=1)continue;
  for(const side of [0,PI]){
   const r=12+q*59;
   oval(202,24,r,r*.88,tint(fire,(1-q)*.8),2.03-1.5*q,side-.71,side+.71);
   oval(202,24,r-3.6,(r-3.6)*.88,tint(white,(1-q)*.68),.61,side-.61,side+.61)
  }
 }
 // The beacon reflection rocks in the foreground. Thin distant crests
 // move across the harbour at a different speed from the nearer ripples.
 for(let j=0;j<58;j++){
  let r=prng(j+13),q=(t*.00072+prng(j+721))%1,gleam=sin(q*PI)**2;
  const X=j%3===0?202+(prng(j+31)-.5)*(18+36*r):360*prng(j+123);
  const Y=114+r*81+1.2*sin(q*TAU+j);
  oval(X+4*sin(q*TAU),Y,1.15+(3.7+5.3*r)*gleam,.2+r*.33,
    tint(j%3===0?fire:green,gleam*(j%3===0?.41+bell*.38:.19)))
 }
 for(let j=0;j<16;j++){
  const q=(prng(j+63)+t*.00063)%1;
  const X=134+prng(j+326)*25+q*31,Y=78+prng(2*j)*8-(12+25*prng(j+66))*sin(PI*q);
  oval(X,Y,.69,.76,tint(white,sin(PI*q)*.57))
 }
 if(hit){glow(102,112,148,green,hit*.68);glow(231,61,177,fire,hit*.18)}
 g.restore()
}
function harbour(g,s,under){
 const {i,t,x,y,rad,z,fx,fy,cx,cy}=s;
 if(i!==15||t<207||t>3910)return;
 const {tint,at,grad,ink,path,oval,glow,star}=lanternInk(g);
 const white='#fffff4',light='#fff3a0',gold=rad?'#ffbf3d':'#ffd16d',sea=rad?'#3773ff':'#00aecc',
  dark=rad?'#132c98':'#085783',foam=rad?'#99ffff':'#a5ffeb',mint='#46ffc8';
 const H=2370,dt=t-H,k=rad?1.12:1;
 const wave=u=>1-(1-C(u))**3;
 function circle(U,V,W,D,c,w,phase=0){
  const start=under?PI:0;
  oval(U,V,W,D,c,w,start+phase,start+PI+phase)
 }
 function ray(U,V,r,c,a,th){
  at(U,V,a,()=>path([0,-1,.15,-.32,.12,0,0,.16,-.11,0,-.08,-.33],c),th,r)
 }
 function summon(){
  const a=pulse(t,278,914,1147,1470),draw=pulse(t,1120,1711,1960,2275);
  if(!a&&!draw)return;
  if(under){
   glow(x,137,79,sea,.62*(a+draw));glow(fx,fy,49,gold,a*.9);
   for(let j=0;j<3;j++){
    const u=C((t-352-j*206)/752);
    oval(x,151,9+wave(u)*77,4+wave(u)*10,tint(foam,sin(PI*u)*a),1.73)
   }
  }else{
   at(fx,fy,a,()=>{
    const v=R(t,374,1005);
    glow(0,0,19,gold,.77);star(0,0,5+9*v,white,1,t*.0014);
    for(let j=0;j<7;j++){
     const theta=j*TAU/7+t*.0049,r=(1-v)*21+8;
     star(cos(theta)*r,sin(theta)*r,3,light,1,theta)
    }
   })
  }
  for(let j=0;j<2;j++){
   const q=C((t-1184-j*272)/721),theta=(under?PI:0)+t*.003+j;
   const A=draw*sin(PI*q);
   if(A<=0)continue;
   const y=150-q*(98*z),W=47*z+7*sin(PI*q);
   circle(x,y,W,9,tint(sea,A*.73),4.7);
   circle(x,y,W,9,tint(foam,A*.93),1.57);
   const u=(theta%PI)+(under?PI:0);
   star(x+cos(u)*W,y+sin(u)*9,7.1,gold,A,u)
  }
  // Wind gathering at the weapon rather than around the visor.
  if(draw>0)for(let n=0;n<19;n++){
   if(under!==(n%3===1))continue;
   const q=C((t-1212-prng(n+18)*591)/(412+147*prng(n+67))),a=sin(q*PI)*draw;
   if(!a)continue;
   const U=mix(211+prng(n+28)*110,s.rx,q),V=mix(149,s.ry,q)-sin(q*PI)*(16+prng(n)*54);
   star(U,V,2+4*prng(n+18),n%2?foam:light,a,q+n)
  }
 }
 function launch(){
  const a=pulse(dt,-558,-271,-112,169);
  if(!a)return;
  if(under){
   for(let j=0;j<10;j++){
    const q=((dt+620)/298+prng(j+92))%1;
    const U=x+q*116,V=cy-31+prng(j+37)*69;
    path([U,V,U+8,V-2,U+39,V-2,U+8,V+1],tint(j%3===0?light:foam,a*sin(PI*q)*.61))
   }
  }
  const level=R(dt,-494,-178);
  for(let j=0;j<2;j++){
   const r=level*(39+14*j),p=(under?PI:0);
   oval(103,151,r,r*.21,tint(j?foam:gold,a),1.58,p,p+PI)
  }
 }
 // Two near crests and the higher, darker plumes behind the opponent.
 // Each has its own trajectory and folds under a bright lip as it falls.
 function breaker(side,n){
  const q=C((dt-15-n*33+(under?12:0))/(under?639:528));
  if(q<=0||q>=1)return;
  const a=pulse(q,0,.14,.69,1);
  const d=wave(q/.81),h=sin(PI*(q**.71));
  const U=103+side*(5+21*d+13*n)*k,V=151+3*n;
  const W=(under?44:42)*d*k*(1-n*.22),H=(under?112:34)*h*(1-.25*n)*k;
  if(!W||!H)return;
  at(U,V,a,()=>{
   g.scale(side,1);
   const body=grad(0,0,0,-H,tint(dark,.23),tint(sea,.92),foam);
   g.beginPath();g.moveTo(-24,0);
   g.bezierCurveTo(W*.08,-H*.18,-2,-H*.78,W*.93,-H);
   g.quadraticCurveTo(W*.53,-H*.77,W*.65,-H*.56);
   g.quadraticCurveTo(W*.8,-H*.72,W*1.21,-H*.64);
   g.bezierCurveTo(W*.96,-H*.53,W*.62,-H*.19,W*1.37,0);
   g.closePath();ink(body);
   g.beginPath();g.moveTo(-23,0);
   g.bezierCurveTo(W*.08,-H*.18,-2,-H*.78,W*.93,-H);
   g.quadraticCurveTo(W*.53,-H*.77,W*.65,-H*.56);
   g.quadraticCurveTo(W*.8,-H*.72,W*1.21,-H*.64);ink(null,white,1.85);
   g.beginPath();g.moveTo(0,-3);
   g.quadraticCurveTo(W*.17,-H*.5,W*.51,-H*.71);
   g.quadraticCurveTo(W*.12,-H*.21,W*.47,-.06*H);ink(tint(foam,.64));
   for(let j=0;j<7;j++){
    const jx=prng(j+6),jy=prng(j+39);
    oval(W*(.78+jx*.58),-H*(.66+jy*.49),1+jx,1+2.6*jy,j%2?foam:white,0,0,TAU,.74)
   }
  })
 }
 function strike(){
  if(dt<0||dt>866)return;
  const U=103,V=108;
  if(under){
   glow(U,V,92*k,sea,.82*(1-R(dt,82,613)));
   const a=pulse(dt,0,53,166,639);
   at(U,V,a,()=>{
    for(let n=0;n<14;n++){
     const th=n*TAU/14+d*.32;ray(0,0,(48+prng(n)*47)*k,n%2?light:foam,.54,th)
    }
   })
  }
  for(let j=0;j<3;j++){
   const q=C((dt-j*79)/617),r=(7+(74-j*9)*wave(q))*k;
   if(q>0&&q<1)circle(U,151,r,3+r*.126,tint(j===0?white:foam,1-q),2.27-1.55*q)
  }
  for(let side of [-1,1]){
   breaker(side,0);if(under)breaker(side,1)
  }
  const hit=1-R(dt,41,237);
  if(!under)at(U,V,hit,()=>{
   glow(0,0,51,gold,.95);
   const p=[];
   for(let j=0;j<24;j++){
    const th=j*TAU/24,r=j%2===0?24+27*prng(j):10+6*prng(j);
    p.push(cos(th)*r,sin(th)*r)
   }
   path(p,tint(gold,.8),light,1.62);star(0,0,32,white,1,.46);star(0,0,26,white,1,-.31)
  },.23*hit,k*(.67+.47*R(dt,0,54)));
  for(let n=0;n<34;n++){
   if(under!==(n%3===0))continue;
   const q=C((dt-27-prng(n)*95)/(384+345*prng(n+143)));
   if(!(q>0&&q<1))continue;
   const side=n%2===0?-1:1;
   const X=U+side*(18+prng(277+n)*65)*wave(q);
   const Y=126+24*q-(17+prng(n+60)*92)*sin(PI*q);
   const a=sin(q*PI);
   if(n%3===0)star(X,Y,3+prng(n)*6,light,a,q*3);
   else oval(X,Y,1+prng(n+1)*1.5,2+prng(n)*2,tint(n%3===1?white:foam,a),0,0,TAU,side*(1-2*q))
  }
 }
 function rescue(){
  const b=t-3170,a=pulse(b,-329,-24,231,664),K=rad?1.12:1;
  if(b< -707||b>716)return;
  for(let j=0;j<5;j++){
   const q=C((b+677-j*62)/596);
   if(!(q>0&&q<1))continue;
   const pos=u=>[mix(98,cx,u),mix(114,cy+20,u)-(39+prng(122+j)*50)*sin(PI*u)];
   const [U,V]=pos(q),e=pulse(q,0,.14,.87,1);
   if(under){glow(U,V,19,gold,e*.73);continue}
   const p=[];
   for(let n=0;n<=13;n++)p.push(...pos(C(q-.017*(13-n))));
   path(p,null,tint(gold,e*.84),2.24);path(p,null,tint(white,e),.85);
   star(U,V,6.33,j%2?foam:light,e,q*PI)
  }
  if(!a)return;
  if(under){
   glow(x,102,84*K,mint,.61*a);
   at(x,151,a,()=>{
    path([-32,0,-52,-137,52,-137,32,0],grad(0,0,0,-124,'#52fcc797','#9bffff00'));
    for(let j=0;j<13;j++){
     const th=j*TAU/13+t*.00071;
     ray(0,-46,(51+20*prng(j))*K,j%2?gold:foam,.24,th)
    }
   })
  }
  for(let j=0;j<2;j++){
   const q=C((b+301-j*132)/788),r=(23+37*wave(q))*K,A=sin(q*PI)*a;
   circle(x,151,r,r*.17,tint(mint,A),2);
   const Y=148-R(q,.15,.97)*107*K;
   circle(x,Y,r,r*.21,tint(foam,A*.79),1.12)
  }
  if(under)return;
  for(let j=0;j<12;j++){
   const q=C((b+305-j*41)/(463+135*prng(j+133)));
   const X=x+(j%2?1:-1)*(34+25*prng(j+13))*K,Y=149-q*(62+36*prng(j+31))*K;
   const v=a*sin(q*PI);
   star(X,Y,3+4*prng(j+75),j%3?foam:light,v,j+q*1.3)
  }
  const show=pulse(b,-126,-4,242,511);
  at(cx,cy+22*z,show,()=>{
   glow(0,0,26,mint,.94);oval(0,0,12,12,'#03696e');oval(0,0,12,12,gold,2.07);
   oval(0,0,10,10,foam,.71);
   path([-2.52,-7,2.52,-7,2.52,-2.52,7,-2.52,7,2.52,2.52,2.52,2.52,7,-2.52,7,-2.52,2.52,-7,2.52,-7,-2.52,-2.52,-2.52],white);
   star(-8,-9,6,white,1,t*.002)
  },0,(.56+.51*show)*K)
 }
 const d=C(dt/568);
 g.save();g.lineJoin='round';g.lineCap='round';summon();launch();strike();rescue();g.restore()
}

function effects(g,s,under){
 g.save();
 if(s.i===15)harbour(g,s,under);
 else{wreckMelee(g,s,under);wreckSpells(g,s,under)}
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
 const trailing=[5,12,13,14,16,17,19,25,26,27].includes(k);
 const groundX=x+p.width*(trailing?.092:-.017);
 if(!clean)shadow(g,groundX,Math.min(61*z,p.width*.56)-lift*.36,.94-lift*.015);
 if(!clean&&((i===9&&t>=416&&t<720)||(i===4&&t>=446&&t<672)||(i===14&&t>863&&t<1054)||(i===15&&t>1970&&t<2370))){
  for(const dt of [99,49]){
   const q=sample(i,t-dt,rad);
   if(Math.hypot(q.x-x,q.y-s.y)<9)continue;
   g.save();g.globalAlpha*=dt===49?.20:.10;paintPose(g,q);g.restore()
  }
 }
 paintPose(g,s);drawIron(g,s,clean)
}
function liveSample(i,t,rad){
 const s=sample(i,t,rad);
 s.pose=s.p.name;
 return s;
}
function scenery(g,s){
 const {i,t}=s;
 const ac=i===15?pulse(t,146,722,3491,3975):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
