// Cindercub • Standard and Radiant battle animation
window.ScanbornRemakes.register('Cindercub', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"src":"std1","name":"Boxing stance","rect":[0,0,308,383],"pad":5,"width":89,"height":104,"hand":[-24.92,-44.720000000000006],"tip":[11.57,-44.720000000000006],"core":[-2.67,-49.92],"crest":[-20.47,-63.44]},
  {"src":"std1","name":"Inhale","rect":[308,0,308,390],"pad":5,"width":89,"height":107,"hand":[-27.59,-49.22],"tip":[13.350000000000001,-49.22],"core":[-2.67,-51.36],"crest":[-20.47,-65.27]},
  {"src":"std1","name":"Exhale","rect":[616,0,311,358],"pad":5,"width":89,"height":101,"hand":[-31.15,-41.410000000000004],"tip":[9.79,-39.39],"core":[-2.67,-48.48],"crest":[-20.47,-61.61]},
  {"src":"std1","name":"Bob","rect":[0,390,318,338],"pad":5,"width":94.93031358885017,"height":96,"hand":[-32.276306620209056,-39.36],"tip":[7.59442508710801,-36.480000000000004],"core":[-2.847909407665505,-46.08],"crest":[-21.833972125435537,-58.56]},
  {"src":"std1","name":"Wind up","rect":[318,390,346,365],"pad":5,"width":98.09827949734334,"height":94,"hand":[-35.3153806190436,-44.18],"tip":[26.486535464282703,-49.82],"core":[-2.9429483849203,-45.12],"crest":[-22.562604284388968,-57.339999999999996]},
  {"src":"std1","name":"Jab","rect":[664,390,393,380],"pad":5,"width":108.53273696231443,"height":102,"hand":[-39.07178530643319,-53.04],"tip":[16.279910544347167,-46.919999999999995],"core":[-3.255982108869433,-48.96],"crest":[-24.962529501332316,-62.22]},
  {"src":"std1","name":"Straight","rect":[0,770,428,401],"pad":5,"width":109.232255314468,"height":100,"hand":[-40.415934466353164,-56.00000000000001],"tip":[25.12341872232764,-49],"core":[-3.2769676594340402,-48],"crest":[-25.12341872232764,-61]},
  {"src":"std1","name":"Hook","rect":[428,770,337,400],"pad":5,"width":83.949478654338,"height":96,"hand":[-27.703327955931535,-52.800000000000004],"tip":[31.061307102105058,-47.04],"core":[-2.51848435963014,-46.08],"crest":[-19.30838009049774,-58.56]},
  {"src":"std1","name":"Uppercut","rect":[765,770,327,417],"pad":5,"width":95.82038018880122,"height":116,"hand":[-31.6207254623044,-102.08],"tip":[21.080483641536265,-53.36],"core":[-2.8746114056640364,-55.68],"crest":[-22.03868744342428,-70.76]},
  {"src":"std2","name":"Coil","rect":[0,0,387,310],"pad":5,"width":91.96919905771496,"height":70,"hand":[-29.430143698468786,-11.200000000000003],"tip":[13.795379858657245,-11.200000000000003],"core":[-2.759075971731449,-33.6],"crest":[-21.152915783274437,-42.699999999999996]},
  {"src":"std2","name":"Spring","rect":[387,0,310,396],"pad":5,"width":82.9126887884467,"height":98,"hand":[-27.361187300187407,-44.099999999999994],"tip":[22.38642597288061,-52.92],"core":[-2.487380663653401,-47.04],"crest":[-19.06991842134274,-59.78]},
  {"src":"std2","name":"Pounce","rect":[697,0,441,335],"pad":5,"width":116.05829933644631,"height":87,"hand":[-44.1021537478496,-45.24],"tip":[30.175157827476042,-55.68],"core":[-3.481748980093389,-41.76],"crest":[-26.69340884738265,-53.07]},
  {"src":"std2","name":"Dive","rect":[0,396,344,383],"pad":5,"width":80.85113568662496,"height":83,"hand":[-29.106408847184984,-19.09],"tip":[-3.234045427464997,-9.959999999999999],"core":[-2.4255340705987485,-39.839999999999996],"crest":[-18.59576120792374,-50.629999999999995]},
  {"src":"std2","name":"Land","rect":[344,396,391,326],"pad":5,"width":94.33687414335242,"height":74,"hand":[-31.131168467306296,-12.580000000000004],"tip":[31.131168467306296,-39.96],"core":[-2.8301062243005726,-35.519999999999996],"crest":[-21.697481052971053,-45.14]},
  {"src":"std2","name":"Apex","rect":[735,396,325,348],"pad":5,"width":101.22487714371678,"height":99,"hand":[-34.4164582288637,-79.2],"tip":[32.39196068598937,-81.18],"core":[-3.0367463143115034,-47.519999999999996],"crest":[-23.28172174305486,-60.39]},
  {"src":"std2","name":"Hammer","rect":[0,779,342,355],"pad":5,"width":108.81521739130436,"height":108,"hand":[-36.997173913043476,-90.72],"tip":[34.820869565217386,-91.8],"core":[-3.2644565217391306,-51.839999999999996],"crest":[-25.0275,-65.88]},
  {"src":"std2","name":"Slam","rect":[342,779,392,365],"pad":5,"width":80.456279342723,"height":75,"hand":[-28.159697769953045,-12.000000000000002],"tip":[4.827376760563384,-12.000000000000002],"core":[-2.4136883802816897,-36],"crest":[-18.504944248826288,-45.75]},
  {"src":"std2","name":"Sprint","rect":[734,779,397,351],"pad":5,"width":95.92595993093431,"height":81,"hand":[35.49260517444569,-48.6],"tip":[35.49260517444569,-48.6],"core":[-2.877778797928029,-38.879999999999995],"crest":[-22.06297078411489,-49.41]},
  {"src":"std3","name":"Gather","rect":[0,0,323,396],"pad":5,"width":83.52902924785634,"height":99,"hand":[22.552837896921215,-34.65],"tip":[28.399869944271153,-52.470000000000006],"core":[-2.50587087743569,-47.519999999999996],"crest":[-19.211676727006957,-60.39]},
  {"src":"std3","name":"Thrust","rect":[323,0,371,391],"pad":5,"width":92.86732117346091,"height":95,"hand":[-32.50356241071132,-44.65],"tip":[-16.71611781122296,-38.95],"core":[-2.7860196352038273,-45.6],"crest":[-21.359483869896007,-57.949999999999996]},
  {"src":"std3","name":"Exhale fire","rect":[694,0,344,347],"pad":5,"width":101.86703487075692,"height":100,"hand":[26.4854290663968,-40],"tip":[36.672132553472494,-47],"core":[-3.0560110461227077,-48],"crest":[-38.70947325088763,-50]},
  {"src":"std3","name":"Guard","rect":[0,396,300,388],"pad":5,"width":75.36037400541217,"height":95,"hand":[-25.622527161840136,-45.6],"tip":[-5.275226180378852,-45.6],"core":[-2.260811220162365,-45.6],"crest":[-17.332886021244796,-57.949999999999996]},
  {"src":"std3","name":"Absorb","rect":[300,396,309,334],"pad":5,"width":78.19857956483186,"height":85,"hand":[-26.58751705204283,-28.9],"tip":[-5.47390056953823,-28.049999999999997],"core":[-2.345957386944956,-40.8],"crest":[-17.985673299911326,-51.85]},
  {"src":"std3","name":"Brace","rect":[609,396,349,390],"pad":5,"width":90.41136668005892,"height":101,"hand":[-21.69872800321414,-48.48],"tip":[12.65759133520825,-49.49],"core":[-2.7123410004017674,-48.48],"crest":[-20.79461433641355,-61.61]},
  {"src":"std3","name":"Fortify","rect":[0,786,306,426],"pad":5,"width":79.06178000743219,"height":106,"hand":[-12.649884801189149,-46.63999999999999],"tip":[7.906178000743218,-46.63999999999999],"core":[-2.3718534002229656,-50.879999999999995],"crest":[-18.184209401709403,-64.66]},
  {"src":"std3","name":"Recoil","rect":[306,786,384,409],"pad":5,"width":100.09347558422239,"height":104,"hand":[-29.027107919424495,-66.56],"tip":[36.03365121032006,-59.28000000000001],"core":[-3.0028042675266717,-49.92],"crest":[-23.021499384371147,-63.44]},
  {"src":"std3","name":"Stagger","rect":[690,786,348,385],"pad":5,"width":79.79541376228775,"height":83,"hand":[-23.14066999106345,-27.389999999999997],"tip":[14.3631744772118,-14.940000000000005],"core":[-2.3938624128686325,-39.839999999999996],"crest":[-18.352945165326183,-50.629999999999995]},
  {"src":"std4","name":"Recover","rect":[0,0,280,399],"pad":5,"width":81.9523037373937,"height":102,"hand":[-27.863783270713856,-22.439999999999998],"tip":[22.1271220090963,-22.439999999999998],"core":[-2.458569112121811,-48.96],"crest":[-18.849029859600552,-62.22]},
  {"src":"std4","name":"Proud","rect":[280,0,290,398],"pad":5,"width":91.73374306106265,"height":109,"hand":[-29.35479777954005,-31.610000000000003],"tip":[26.60278548770817,-28.34],"core":[-2.7520122918318797,-52.32],"crest":[-21.098760904044408,-66.49]},
  {"src":"std4","name":"Roar","rect":[570,0,382,385],"pad":5,"width":112.96373958333335,"height":109,"hand":[-40.66694625,-52.32],"tip":[41.79658364583334,-56.68],"core":[-3.3889121875000003,-52.32],"crest":[-25.981660104166668,-66.49]},
  {"src":"std4","name":"Bellow","rect":[0,399,369,339],"pad":5,"width":109.38569735000758,"height":96,"hand":[16.40785460250114,-48.96],"tip":[35.00342315200242,-43.199999999999996],"core":[-3.281570920500227,-46.08],"crest":[-25.15871039050174,-58.56]},
  {"src":"std4","name":"Salute","rect":[369,399,301,391],"pad":5,"width":95.80299212598425,"height":118,"hand":[-31.614987401574798,-100.3],"tip":[31.614987401574798,-44.84],"core":[-2.8740897637795273,-56.64],"crest":[-22.034688188976375,-71.98]},
  {"src":"std4","name":"Triumph","rect":[670,399,344,379],"pad":5,"width":117.16666666666667,"height":123,"hand":[-42.18,-104.55],"tip":[39.836666666666666,-103.32],"core":[-3.515,-59.04],"crest":[-26.94833333333333,-75.03]},
  {"src":"std4","name":"Kneel","rect":[0,790,350,395],"pad":5,"width":82.72179008326765,"height":90,"hand":[-29.779844429976354,-12.600000000000001],"tip":[9.09939690915944,-11.700000000000001],"core":[-2.481653702498029,-43.199999999999996],"crest":[-19.02601171915156,-54.9]},
  {"src":"std4","name":"Weaken","rect":[350,790,349,388],"pad":5,"width":80.86807427373465,"height":86,"hand":[-29.92118748128182,-9.459999999999999],"tip":[4.043403713686736,-9.459999999999999],"core":[-2.4260422282120393,-41.28],"crest":[-18.599657082958966,-52.46]},
  {"src":"std4","name":"Embers out","rect":[699,790,376,332],"pad":5,"width":85.83065027253137,"height":78,"hand":[-30.899034098111294,-10.14],"tip":[1.716613005450629,-9.36],"core":[-2.5749195081759413,-37.44],"crest":[-19.741049562682214,-47.58]}
],rad:[
  {"src":"rad1","name":"Boxing stance","rect":[0,0,361,398],"pad":5,"width":106.8,"height":124.8,"hand":[-32.04,-49.92],"tip":[30.972,-54.91199999999999],"core":[-3.2039999999999997,-59.903999999999996],"crest":[-24.563999999999997,-76.128]},
  {"src":"rad1","name":"Inhale","rect":[361,0,366,397],"pad":5,"width":106.8,"height":128.4,"hand":[-34.176,-68.052],"tip":[27.768,-65.48400000000001],"core":[-3.2039999999999997,-61.632],"crest":[-24.563999999999997,-78.324]},
  {"src":"rad1","name":"Exhale","rect":[727,0,361,382],"pad":5,"width":106.8,"height":121.19999999999999,"hand":[-33.108,-47.268],"tip":[29.904000000000003,-47.268],"core":[-3.2039999999999997,-58.175999999999995],"crest":[-24.563999999999997,-73.93199999999999]},
  {"src":"rad1","name":"Bob","rect":[0,398,359,346],"pad":5,"width":113.9163763066202,"height":115.19999999999999,"hand":[-30.757421602787453,-40.31999999999999],"tip":[29.618257839721252,-47.232],"core":[-3.4174912891986056,-55.29599999999999],"crest":[-26.200766550522644,-70.27199999999999]},
  {"src":"rad1","name":"Wind up","rect":[359,398,391,344],"pad":5,"width":117.717935396812,"height":112.8,"hand":[-37.66973932697984,-34.968],"tip":[36.49255997301172,-64.296],"core":[-3.5315380619043597,-54.144],"crest":[-27.075125141266756,-68.80799999999999]},
  {"src":"rad1","name":"Jab","rect":[750,398,398,365],"pad":5,"width":130.2392843547773,"height":122.39999999999999,"hand":[-42.978963837076506,-58.751999999999995],"tip":[39.0717853064332,-55.07999999999999],"core":[-3.907178530643319,-58.751999999999995],"crest":[-29.955035401598778,-74.66399999999999]},
  {"src":"rad1","name":"Straight","rect":[0,763,425,382],"pad":5,"width":131.0787063773616,"height":120,"hand":[-44.56676016830294,-58.8],"tip":[36.702037785661254,-53.99999999999999],"core":[-3.9323611913208483,-57.599999999999994],"crest":[-30.14810246679317,-73.2]},
  {"src":"rad1","name":"Hook","rect":[425,763,366,401],"pad":5,"width":100.73937438520558,"height":115.19999999999999,"hand":[-26.19223734015345,-62.208],"tip":[33.24399354711784,-55.29599999999999],"core":[-3.0221812315561674,-55.29599999999999],"crest":[-23.170056108597283,-70.27199999999999]},
  {"src":"rad1","name":"Uppercut","rect":[791,763,375,428],"pad":5,"width":114.98445622656146,"height":139.2,"hand":[-33.34549230570283,-108.576],"tip":[34.49533686796845,-44.54399999999999],"core":[-3.4495336867968436,-66.81599999999999],"crest":[-26.446424932109135,-84.91199999999999]},
  {"src":"rad2","name":"Coil","rect":[0,0,398,293],"pad":5,"width":110.36303886925796,"height":84,"hand":[-35.316172438162546,-15.120000000000005],"tip":[32.005281272084815,-15.120000000000005],"core":[-3.310891166077739,-40.32],"crest":[-25.38349893992933,-51.24]},
  {"src":"rad2","name":"Spring","rect":[398,0,354,386],"pad":5,"width":99.49522654613604,"height":117.6,"hand":[-33.82837702568625,-54.096],"tip":[24.87380663653401,-57.623999999999995],"core":[-2.984856796384081,-56.44799999999999],"crest":[-22.883902105611288,-71.73599999999999]},
  {"src":"rad2","name":"Pounce","rect":[752,0,430,323],"pad":5,"width":139.26995920373557,"height":104.39999999999999,"hand":[-47.35178612927009,-41.76],"tip":[48.74448572130745,-62.63999999999999],"core":[-4.1780987761120665,-50.111999999999995],"crest":[-32.03209061685918,-63.68399999999999]},
  {"src":"rad2","name":"Dive","rect":[0,386,389,370],"pad":5,"width":97.02136282394994,"height":99.6,"hand":[-32.987263360142975,-23.903999999999996],"tip":[0,-15.936000000000002],"core":[-2.9106408847184984,-47.80799999999999],"crest":[-22.314913449508484,-60.75599999999999]},
  {"src":"rad2","name":"Land","rect":[389,386,432,324],"pad":5,"width":113.2042489720229,"height":88.8,"hand":[-36.22535967104733,-15.984000000000004],"tip":[39.62148714020801,-55.943999999999996],"core":[-3.3961274691606866,-42.623999999999995],"crest":[-26.036977263565262,-54.168]},
  {"src":"rad2","name":"Apex","rect":[821,386,404,364],"pad":5,"width":121.46985257246014,"height":118.8,"hand":[-40.08505134891184,-87.91199999999999],"tip":[26.723367565941228,-86.72399999999999],"core":[-3.644095577173804,-57.023999999999994],"crest":[-27.93806609166583,-72.468]},
  {"src":"rad2","name":"Hammer","rect":[0,756,389,370],"pad":5,"width":130.5782608695652,"height":129.6,"hand":[-43.09082608695652,-89.42399999999999],"tip":[40.47926086956522,-92.01599999999999],"core":[-3.917347826086956,-62.208],"crest":[-30.032999999999998,-79.056]},
  {"src":"rad2","name":"Slam","rect":[389,756,395,370],"pad":5,"width":96.54753521126759,"height":90,"hand":[-28.964260563380275,-13.500000000000002],"tip":[9.654753521126757,-13.500000000000002],"core":[-2.8964260563380275,-43.199999999999996],"crest":[-22.205933098591544,-54.9]},
  {"src":"rad2","name":"Sprint","rect":[784,756,406,331],"pad":5,"width":115.11115191712118,"height":97.2,"hand":[36.83556861347877,-56.37600000000001],"tip":[36.83556861347877,-56.37600000000001],"core":[-3.453334557513635,-46.656],"crest":[-26.47556494093787,-59.292]},
  {"src":"rad3","name":"Gather","rect":[0,0,358,407],"pad":5,"width":100.2348350974276,"height":118.8,"hand":[17.039921966562698,-40.391999999999996],"tip":[29.06810217825401,-65.34],"core":[-3.007045052922828,-57.023999999999994],"crest":[-23.054012072408348,-72.468]},
  {"src":"rad3","name":"Thrust","rect":[358,0,408,405],"pad":5,"width":111.44078540815309,"height":114,"hand":[-39.00427489285358,-50.16],"tip":[-12.258486394896838,-49.02],"core":[-3.3432235622445927,-54.72],"crest":[-25.631380643875207,-69.53999999999999]},
  {"src":"rad3","name":"Exhale fire","rect":[766,0,372,356],"pad":5,"width":122.2404418449083,"height":120,"hand":[-44.006559064166986,-33.6],"tip":[34.227323716574325,-42],"core":[-3.667213255347249,-57.599999999999994],"crest":[-48.89617673796332,-58.8]},
  {"src":"rad3","name":"Guard","rect":[0,407,332,403],"pad":5,"width":90.4324488064946,"height":114,"hand":[-24.416761177753546,-45.6],"tip":[3.6172979522597872,-44.46],"core":[-2.712973464194838,-54.72],"crest":[-20.799463225493756,-69.53999999999999]},
  {"src":"rad3","name":"Absorb","rect":[332,407,342,372],"pad":5,"width":93.83829547779824,"height":102,"hand":[-24.397956824227542,-31.620000000000005],"tip":[11.26059545733579,-29.580000000000005],"core":[-2.8151488643339473,-48.96],"crest":[-21.582807959893593,-62.22]},
  {"src":"rad3","name":"Brace","rect":[674,407,363,403],"pad":5,"width":108.4936400160707,"height":121.19999999999999,"hand":[-23.86860080353555,-56.96399999999999],"tip":[18.443918802732025,-55.75199999999999],"core":[-3.254809200482121,-58.175999999999995],"crest":[-24.95353720369626,-73.93199999999999]},
  {"src":"rad3","name":"Fortify","rect":[0,810,333,424],"pad":5,"width":94.87413600891861,"height":127.19999999999999,"hand":[-22.769792642140466,-54.696],"tip":[13.282379041248607,-54.696],"core":[-2.8462240802675582,-61.05599999999999],"crest":[-21.82105128205128,-77.59199999999998]},
  {"src":"rad3","name":"Recoil","rect":[333,810,406,411],"pad":5,"width":120.11217070106687,"height":124.8,"hand":[-38.4358946243414,-76.128],"tip":[31.22916438227739,-57.407999999999994],"core":[-3.603365121032006,-59.903999999999996],"crest":[-27.62579926124538,-76.128]},
  {"src":"rad3","name":"Stagger","rect":[739,810,391,383],"pad":5,"width":95.7544965147453,"height":99.6,"hand":[-28.72634895442359,-38.844],"tip":[10.532994616621982,-16.932000000000002],"core":[-2.872634895442359,-47.80799999999999],"crest":[-22.023534198391417,-60.75599999999999]},
  {"src":"rad4","name":"Recover","rect":[0,0,366,400],"pad":5,"width":98.34276448487243,"height":122.39999999999999,"hand":[-30.486256990310455,-29.375999999999998],"tip":[30.48625699031046,-29.375999999999998],"core":[-2.950282934546173,-58.751999999999995],"crest":[-22.61883583152066,-74.66399999999999]},
  {"src":"rad4","name":"Proud","rect":[366,0,385,400],"pad":5,"width":110.08049167327516,"height":130.79999999999998,"hand":[-36.3265622521808,-34.007999999999996],"tip":[35.225757335448044,-34.007999999999996],"core":[-3.302414750198255,-62.78399999999999],"crest":[-25.318513084853286,-79.78799999999998]},
  {"src":"rad4","name":"Roar","rect":[751,0,425,394],"pad":5,"width":135.5564875,"height":130.79999999999998,"hand":[-47.444770625,-57.551999999999985],"tip":[46.08920575,-60.167999999999985],"core":[-4.066694625,-62.78399999999999],"crest":[-31.177992125,-79.78799999999998]},
  {"src":"rad4","name":"Bellow","rect":[0,400,415,351],"pad":5,"width":131.26283682000908,"height":115.19999999999999,"hand":[-49.87987799160345,-48.384],"tip":[44.62936451880309,-61.056],"core":[-3.9378851046002725,-55.29599999999999],"crest":[-30.190452468602086,-70.27199999999999]},
  {"src":"rad4","name":"Salute","rect":[415,400,354,410],"pad":5,"width":114.96359055118108,"height":141.6,"hand":[-36.78834897637795,-107.616],"tip":[35.638713070866146,-41.064],"core":[-3.4489077165354325,-67.96799999999999],"crest":[-26.44162582677165,-86.37599999999999]},
  {"src":"rad4","name":"Triumph","rect":[769,400,406,406],"pad":5,"width":140.6,"height":147.6,"hand":[-44.992,-107.74799999999999],"tip":[40.774,-109.22399999999999],"core":[-4.218,-70.848],"crest":[-32.337999999999994,-90.036]},
  {"src":"rad4","name":"Kneel","rect":[0,810,372,389],"pad":5,"width":99.26614809992118,"height":108,"hand":[-30.772505910975568,-20.519999999999996],"tip":[22.83121406298187,-20.519999999999996],"core":[-2.977984442997635,-51.839999999999996],"crest":[-22.83121406298187,-65.88]},
  {"src":"rad4","name":"Weaken","rect":[372,810,375,381],"pad":5,"width":97.0416891284816,"height":103.2,"hand":[-32.02375741239892,-14.448000000000002],"tip":[14.556253369272241,-14.448000000000002],"core":[-2.9112506738544477,-49.536],"crest":[-22.319588499550765,-62.952]},
  {"src":"rad4","name":"Embers out","rect":[747,810,375,353],"pad":5,"width":102.99678032703764,"height":93.6,"hand":[-33.988937507922415,-14.976000000000003],"tip":[5.149839016351887,-14.976000000000003],"core":[-3.089903409811129,-44.928],"crest":[-23.689259475218655,-57.096]}
]};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=255,Y=151,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};

const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Cinder Paw","ms":1880,"pre":320,"impact":760,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Coal Shot","ms":1760,"pre":320,"impact":960,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":560,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":880,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":840,"aliases":[]},
  {"i":6,"name":"Ember Pounce","ms":1640,"pre":320,"impact":840,"aliases":["Signal Tap"]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":920,"aliases":[]},
  {"i":8,"name":"Cinder Fury","ms":1920,"pre":320,"impact":560,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":680,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":860,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":640,"aliases":[]},
  {"i":12,"name":"Volcanic Guard","ms":2120,"pre":320,"impact":720,"aliases":[],"guard":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":1000,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":1080,"aliases":[]},
  {"i":15,"name":"Coalheart Roar","ms":4280,"pre":320,"impact":2440,"aliases":[]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":480,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":640,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":800,"aliases":["Heal","Heal Pulse","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":720,"aliases":["Win"]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":800,"aliases":["Tank","Role move"],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":840,"aliases":["Guard Hit"]}
];
const takes={};
function take(i,poses,...path){takes[i]={poses,path:[[0,0,0,0],...path]}}
const beats={1:[760],2:[960],3:[560],4:[880],5:[840],6:[840],7:[920],8:[560,800,1080],9:[680],10:[860],11:[640,900],12:[720],13:[1000],14:[1080],15:[2440]};
take(0,[0,392,1,686,0,976,2,1181,0,1594,1,1898,0,2138,2,2340,0,2723,1,3041,0,3337,2,3552,0,3921,1,4210,0,4401,2,4567,0]);
take(1,[0,254,2,367,3,473,4,603,5,700,6,869,7,966,3,1105,2,1307,0],[285,0,0],[499,7,0],[635,0,0,.47],[753,0,0,1],[874,0,0,.96],[990,0,0,.8],[1285,0,0]);
take(2,[0,260,2,372,18,580,28,667,20,1045,2,1249,0],[210,0,0],[591,7,0],[675,-7,0],[845,2,0],[1174,0,0]);
take(3,[0,288,3,405,2,491,5,621,21,736,3,948,0],[260,0,0],[363,2,0],[547,0,0,1],[606,0,0,1],[795,0,0,.27],[928,0,0]);
take(4,[0,238,3,382,9,526,10,648,15,771,12,871,13,1066,9,1198,3,1399,0],[280,0,0],[481,4,0],[580,0,0,.15],[705,0,0,.51],[865,0,0,1],[1074,0,0,.94],[1210,0,0,.58],[1440,0,0]);
take(5,[0,286,3,425,17,586,9,703,4,796,8,965,7,1100,3,1333,0],[272,0,0],[380,5,0],[581,0,0,.62],[750,0,0,.9],[824,0,0,1],[988,0,0,.93],[1111,0,0,.87],[1390,0,0]);
take(6,[0,221,3,335,9,471,10,617,11,795,12,942,13,1029,9,1181,3,1390,0],[207,0,0],[404,5,0],[629,0,0,.52],[857,0,0,1],[980,0,0,.91],[1081,0,0,.72],[1338,0,0]);
take(7,[0,259,1,382,18,581,19,784,18,897,19,1067,7,1168,2,1361,0],[299,0,0],[504,7,0],[652,-9,0],[830,4,0],[928,-8,0],[1181,0,0]);
take(8,[0,185,3,291,4,389,17,510,5,634,4,739,7,908,3,1013,8,1192,6,1317,3,1532,0],[208,0,0],[340,5,0],[555,0,0,.93],[670,0,0,.78],[796,0,0,.985],[956,0,0,.84],[1073,0,0,1],[1199,0,0,.92],[1381,0,0,.48],[1542,0,0]);
take(9,[0,205,2,315,9,477,17,621,6,765,17,868,13,982,3,1283,0],[259,0,0],[429,7,0],[548,0,0,.29],[664,0,0,1],[801,0,0,1.09],[926,0,0,.91],[1256,0,0]);
take(10,[0,227,21,411,4,552,17,682,15,801,7,965,6,1108,21,1233,2,1431,0],[293,0,0],[452,3,0],[725,0,0,.64],[838,0,0,1],[1013,0,0,.97],[1183,0,0,.63],[1393,0,0]);
take(11,[0,209,2,303,4,403,17,581,6,727,3,820,19,1022,21,1191,2,1368,0],[241,0,0],[355,4,0],[624,0,0,1],[764,0,0,.71],[895,0,0,1],[1014,0,0,.95],[1332,0,0]);
take(12,[0,220,21,407,22,524,4,645,6,827,7,923,3,1072,23,1482,21,1668,2,1844,0],[330,0,0],[487,5,0],[710,0,0,1],[839,0,0,.93],[1097,0,0]);
take(13,[0,219,27,382,18,573,24,708,19,1009,28,1160,2,1428,0],[301,0,0],[582,6,0],[764,-11,0],[929,5,0],[1311,0,0]);
take(14,[0,234,3,350,9,488,10,659,14,828,15,977,12,1066,16,1283,9,1420,3,1659,0],[286,0,0],[427,2,0],[710,0,0,.34],[917,0,0,.61],[1072,0,0,.95],[1238,0,0,.93],[1459,0,0,.49],[1664,0,0]);
take(15,[0,264,2,389,9,557,24,767,28,1028,29,1322,28,1558,29,1835,30,2040,29,2220,30,2697,20,2902,3,3182,28,3425,1,3803,0],[311,0,0],[961,-3,0],[1266,2,0],[1779,5,0],[1960,-3,0],[2142,5,0],[2342,-11,0],[2667,-7,0],[3092,0,0]);
take(16,[0,247,3,405,21,825,22,963,21,1511,3,1688,2,1864,0]);
take(17,[0,388,2,555,21,631,25,829,26,1114,3,1328,0],[605,0,0],[742,19,0],[870,17,0],[1276,0,0]);
take(18,[0,235,26,438,27,971,1,1256,28,1510,0]);
take(19,[0,236,3,403,28,551,31,922,32,1526,31,1764,32,2370,29,2620,1,2886,0]);
take(20,[0,275,25,533,26,804,33,1231,34,1746,35],[266,0,0],[454,11,0],[768,2,0],[1066,0,0]);
take(21,[0,271,3,409,28,553,23,735,24,1037,23,1257,21,1400,2,1560,0]);
take(22,[21,828,22,1044,21,1298,3,1484,0],[815,0,0],[945,9,0],[1171,0,0]);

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
 let [dx,lift,f]=route(t,q.path);
 const airborne=(start,end,height)=>{const u=C((t-start)/(end-start));return 4*u*(1-u)*height};
 if(i===4)lift=airborne(522,871,24);
 if(i===6)lift=airborne(460,957,39)+airborne(1082,1186,6);
 if(i===14)lift=airborne(482,1077,44);
 if(i===17)lift=airborne(621,847,7);
 if(i===20)lift=airborne(266,540,4);
 // Match distance from leading edge of the gloves to the defending monster.
 const edge=({1:91,3:102,4:100,5:90,6:89,8:86,9:91,10:89,11:94,12:96,14:103}[i]||101);
 const target=([1,3,5,8,9,10,11,12].includes(i)&&[5,6,7,8,19].includes(k))?edge-p.hand[0]+30:edge+p.width*.456+19;
 const x=mix(X+dx,target,f),y=ground-lift;
 const pt=([a,b])=>[x+a,y+b];
 const [fx,fy]=pt(p.hand),[cx,cy]=pt(p.core),[hx,hy]=pt(p.crest),[rx,ry]=pt(p.tip);
 return {i,k,t,rad,p,x,y,z,fx,fy,cx,cy,hx,hy,rx,ry,lift,f}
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
  ct.fillStyle=q.rad?'#ff5a9abc':'#ff8030bc';ct.fillRect(0,0,w,h);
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
  if(i===9&&t>432&&t<911){
   speedEcho(g,s,109,.16);speedEcho(g,s,65,.27);speedEcho(g,s,31,.39)
  }
 }
 const [a,b,w,h]=p.rect,d=p.pad,dw=p.width/(w-d*2),dh=p.height/(h-d*2);
 g.drawImage(images[p.src],a,b,w,h,x-p.width/2-d*dw,y-p.height-d*dh,w*dw,h*dh);
}
const palettes=[['#ffffff','#fff5c4','#ffd058','#ff7825','#c42a24','#381724'],['#ffffff','#ffefd5','#ffbb86','#ff3b92','#9127bf','#1f103e']];
function effects(g,s,under){
const {i,t,rad,x,y,fx,fy,cx,cy,k,z,p,rx,ry}=s;
const [white,hot,light,fire,edge,dark]=palettes[+rad],trim=rad?'#ec8bff':'#ffaa5c',alloy=rad?'#ffd1e8':'#ffbf69',gold='#ffdf7e';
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
function burn(U,V,w,theta,alpha,colour=fire,seed=0){
 if(alpha<.01||w<=0)return;
 const flick=sin(t*.027+seed)*.15;
 local(U,V,alpha,()=>{
  const grad=g.createLinearGradient(0,3,0,-33);
  grad.addColorStop(0,col(edge,.12));grad.addColorStop(.48,colour);grad.addColorStop(1,light);
  path('M-7 4 Q-14 -3 -8 -17 Q-9 -10 -5 -8 C-8 -20 7 -23 1 -34 C16 -22 -2 -17 5 -12 L9 -20 Q14 -3 5 3 Z',grad);
  path('M-5 3 Q-9 -6 -5 -11 L-3 -7 Q-4 -15 4 -22 Q0 -16 5 -9 Q10 -3 3 3 Z',light);
  path('M-2 3 Q-5 -4 1 -12 C0 -5 6 -3 3 3 Z',hot);
 },w*(1+flick),theta+.12*sin(.019*t+seed*.7));
}
function cinder(U,V,r,seed,str=1){
 const a=.69+.22*sin(t*.033+seed)+.09*sin(t*.071+seed);
 if(str<=0)return;
 if(under){
   glow(U,V,32*r,fire,.58*a*str);
   for(let k=0;k<3;k++){
    burn(U+(k-1)*6*r,V-7*r,(.46+.17*a-.09*abs(k-1))*r*str,.29+(k-1)*.25,.93,fire,seed+k*13);
   }
 }else{
   glow(U,V,16*r,fire,(.18+.13*a)*str);
   for(let j=0;j<4;j++){
     const u=mod(prng(j+seed)+t*.00174,1);
     const px=U+(sin(5.1*j+seed+u*5)*7+5*u)*r,py=V-(6+u*24)*r;
     spark(px,py,-1.32,1.5+2*prng(j+113),.4+j*.16,j%2?hot:light,str*sin(u*PI)*.92)
   }
   if(a>.55)star(U+sin(seed)*4,V-4,3.4*r,(a-.55)*1.59*str,hot,seed+t*.002)
 }
}
function eruption(X,Y,at,pow=1){
 if(!under)return;
 const u=C((t-at)/565),a=pulse(u,0,.083,.4,1);
 if(a===0)return;
 for(let j=-3;j<=3;j++){
   const s=prng(j+11);
   let h=pow*(2.15-abs(j)*.26)*(.62+.36*s)*a,dx=12*j*(1+u);
   burn(X+dx,Y-3,h,.18*j,a,fire,j);
 }
 for(let j=0;j<22;j++){
   let d=prng(j+331)*2-1;
   spark(X+65*d*u*pow,Y-sin(u*PI)*pow*(21+68*prng(j)),Math.atan2(-cos(u*PI)*3,d),5,.88,j%2?light:white,a)
 }
 glow(X,Y-21,64*pow,fire,a*.51)
}
function signal(U,V,at,len,colour='#93ffdf'){
 if(under)return;
 for(let j=0;j<3;j++){
    let u=C((t-at-j*91)/len);
    local(U,V-33*u,.93*sin(PI*u),()=>{
      path('M-9 1 L0 -5 L9 1 L9 5 L0 -.5 L-9 5Z',colour,'#1c3849',.8);
      path('M-8 1 L0 -4 L8 1',null,white,.86)
    },.89);
 }
}
function wall(U,V,power,hard=0,deflect=0){
 if(!power)return;
 local(U+5*deflect,V,power,()=>{
   if(under){
     glow(0,0,54,fire,.49);
     ring(0,0,19,54,light,1.12);
     for(let j=-3;j<=3;j++){
       const f=j*PI/8;star(19*cos(f),54*sin(f),4,.89,hot,f)
     }
     return
   }
   const gradient=g.createLinearGradient(-20,0,29,0);
   gradient.addColorStop(0,col(fire,.57));gradient.addColorStop(1,col(edge,.05));
   path('M5 -60Q-15 -52 -23 -34Q-25 24 3 60Q23 34 25 -23L22 -42Z',gradient,light,1.31);
   path('M4 -56Q-15 -46 -19 -33Q-21 17 3 54Q20 32 22 -26L20 -39Z',null,hot,.94);
   path('M4 -56Q-16 -42 -18 -30L-15 1L-10 -23Z',col(hot,.68));
   if(hard){
     for(let d of [-1,1])for(let j=0;j<3;j++){
       local(0,0,1,()=>{
         g.scale(1,d);
         path('M-24 4 L-32 -1 L-31 -15 L-24 -22 L-16 -14 L-15 3 Z','#372136',light,1);
         path('M-31 -12L-26 -16L-23 -8L-15 -4L-24 -5Z',fire,light,.5);
         path('M-31 -15L-24 -22L-16 -14L-25 -17Z','#956073');
       },1,j*d*.446)
     }
   }
   local(-1,0,1,()=>{g.scale(.64,.94);path('M-1 -21Q6 -7 13 -5Q19 6 0 18Q-15 9 -13 -4L-8 -1Q-10 -13 -1 -21Z',edge,light,1.24);
   path('M1 -12Q0 -5 6 1L9 -1Q10 8 0 15Q-10 5 -4 -2L-2 2Z',hot)});
   if(deflect>0)glow(-14,0,34,hot,deflect*.52)
 },.33+.67*power,-.061);
}
const power=i===20?1-R(t,832,1597):i===19?1+.46*pulse(t,491,927,2280,2674):i===15?1+pulse(t,439,1027,2600,3040):1;
const r=z*(rad?1.08:.94)*(i===0||i===19||i===21?1:.85);
if(k!==35){
 cinder(fx,fy,r,18,power);
 if(Math.abs(fx-rx)+Math.abs(fy-ry)>12)cinder(rx,ry,r,7,power)
}
if(i===0)return;
if(i===16||i===22||i===12){
 const special=i===12,parry=i===22;
 let a=special?pulse(t,963,1164,1533,1850):parry?(1-R(t,1211,1509)):pulse(t,283,550,1372,1706);
 const push=parry?pulse(t,803,852,873,1080):0;
 const U=255-63*z,V=95;
 wall(U,V,a,special,push);
 if(special){scour(X,149,1086,.81);if(under)splitFloor(X,149,1077,.87)}
 if(parry){
   if(!under&&t<862){
    let u=R(t,402,835);spark(U-128*(1-u)-18,V-18*(1-u),.17,47,3.5,hot,u);spark(U-128*(1-u)-18,V-18*(1-u),.17,39,1.3,white,u)
   }
   hit(U-19,V,840,1.36);
   if(!under){fragments(U-21,V,851,.9,10);ripple(U-16,V,841,.96,.59,light,351)}
 }
 if(!special)return;
}
if(i===21){
 const a=pulse(t,355,705,1142,1498);
 const U=(fx+rx)*.5,V=(fy+ry)*.5;
 if(under){
   glow(x,105,76,fire,.47*a);
   splitFloor(x,150,541,1.57);
   for(let side of [-1,1]){
     for(let j=0;j<3;j++){
       let h=R(t,467+j*91,723+j*91)*(1-R(t,1103+j*46,1362+j*66)),w=side*(48+14*j)*z;
       local(x+w,151,h,()=>{
         g.scale(side,1);
         path('M-14 0L-15 -34L-4 -60L10 -49L13 -4Z',dark,fire,1.35);
         path('M-14 -34L-4 -60L10 -49L-4 -38Z','#86516c',alloy,1);
         path('M-3 -38L9 -49L13 -5L-8 -1L3 -18L-3 -29Z','#492837');
         path('M-13 -34L-2 -29L-6 -18L9 -10L0 -17L2 -31Z',fire,light,.7)
       },h*(1.22-j*.25),side*(.14+j*.058))
     }
   }
 }else{
   local(x,146,a,()=>{
     ring(0,0,87,15,light,1.5,0,PI);
     ring(0,0,79,13,hot,.8,0,PI);
     for(let j=0;j<13;j++){const h=j/12*PI;star(86*cos(h),15*sin(h),2.36,1,light,h)}
   },z);
   if(t>724&&t<1035){gleam(U,V,pulse(t,721,786,871,1020),1.19);ripple(U,V,773,.87,1,light,258)}
 }
 signal(x+75*z,94,796,414);
 scour(x,149,546,1.2);hit(x-13,94,797,.64);return
}
if(i===17||i===20){
 const u=i===17?640:285;
 if(!under&&i===17)slash(x-34,93,u,.28,.98);
 if(i===17)hit(x-32,90,u,1.02);
 if(i===20){
  scour(x,151,822,.88);scour(x-19,151,1240,.46);
  if(!under)for(let j=0;j<13;j++){
    const v=C((t-1310-351*prng(j))/893);
    let d=j%2?1:-1;
    let xx=x+d*(21+prng(32+j)*14)+v*(5+9*sin(v*4+j)),yy=137-v*(23+prng(j+9)*41);
    glow(xx,yy,3.8+3*v,'#b5abbc',sin(v*PI)*.21);
    spark(xx,yy,-1.4,1.45,.57,fire,sin(v*PI))
  }
 }return
}
if(i===18){
 const a=pulse(t,361,806,1206,1641);
 if(under){glow(x,101,70,aqua,.66*a);blastRing(x,149,702,1.04)}
 for(let j=0;j<12;j++){
   let u=mod(t*.0011+prng(j+12),1),theta=j*2.4+u*2;
   if((sin(theta)<0)!==under)continue;
   local(x+cos(theta)*64,151-u*101+sin(theta)*7,a*sin(u*PI),()=>{
     path('M-2 -6H2V-2H6V2H2V6H-2V2H-6V-2H-2Z',aqua,white,.71)
   },.56+prng(j+3)*.52);
 }
 if(!under)ripple(x,109,762,1.11,.92,aqua,496);
 return
}
if(i===19){
 const a=pulse(t,310,900,2292,2722);
 if(under){
   glow(x,95,97,fire,.53*a);
   local(x,96,a,()=>{
    for(let j=0;j<19;j++){
      let h=TAU*j/19+.04*sin(.002*t);
      local(0,0,.92,()=>{
        path('M-8 -35L0 -94L9 -35L1 -19Z',col(fire,.42));
        path('M-4 -44L0 -82L5 -42Z',col(light,.77));
        star(0,-87,4,1,hot,h)
      },.79+.21*prng(j),h)
    }
   });
   for(let j=0;j<44;j++){
     let v=mod(t*.00089+prng(j+5),1);
     let xx=x+sin(j*6.9)*(59+prng(j+2)*80),yy=157-v*167;
     spark(xx,yy,-1.52,6+10*prng(j+3),1.04,j%2?light:hot,sin(v*PI)*a);
     if(j%5===1)star(xx,yy,3+a*3,sin(v*PI)*a,hot,v*2.8)
   }
 }else{
   for(let [xx,yy] of [[fx,fy],[rx,ry]]){
     gleam(xx,yy,pulse(t,905,1002,1061,1273)+pulse(t,1764,1850,1917,2131),1.21)
   }
 }
 scour(x,150,969,.96);scour(x,150,1816,.65);return
}

if(i===15){
 const intro=pulse(t,323,783,1039,1470), inrush=R(t,1969,2460),vanish=R(t,2485,2897);
 const appearance=R(t,793,1335);
 const alive=appearance*(1-vanish),amp=rad?1.07:1;
 const sc=(.39+.61*appearance+.135*inrush+.07*vanish)*amp;
 const U=235-17*appearance-128*inrush-14*vanish,V=111-60*appearance+28*inrush+sin(t*.009)*2;
 if(under){
   glow(x,80,117,edge,.71*intro);
   splitFloor(x,150,567,1.19);hold(x,92,intro,1.46);
   for(let j=0;j<46;j++){
    let u=mod(t*.00074+prng(j+39),1),xx=prng(j)*439-45;
    spark(xx+u*29,166-219*u,-1.24,2.3+9*prng(j+15),.57+prng(j+7),j%4?light:hot,sin(PI*u)*pulse(t,220,833,2851,3451))
   }
   for(let j=0;j<3;j++){
    let th=j*TAU/3-.6*t*.004;
    for(let n=0;n<16;n++){
     let step=th+n*.068,r=70-15*intro;
     spark(x+r*cos(step),90+44*sin(step),step+PI/2,8,.15+1.6*n/16,n<10?fire:hot,intro*n/16)
    }
   }
   glow(U,V,131*sc,fire,alive*.73);
   if(alive>.001){
     local(U,V,alive,()=>{
       for(let j=0;j<7;j++)burn(51+14*cos(j*2),-44+16*j,.95+prng(j+3),1.04+.15*j,.67,fire,j);
       g.drawImage(images[rad?'moon':'sun'],-99,-84,198,168);
       let whiteEye=pulse(t,1122,1350,1609,1821)+pulse(t,1841,1982,2270,2511);
       gleam(-51,-18,whiteEye,1.37);
       for(let n=0;n<5;n++){
         let t1=mod(t*.002+prng(n),1);
         spark(63+71*t1,2+(prng(n+30)-.5)*116+.7*sin(n+t*.011),-.16,38,.89,light,sin(t1*PI))
       }
     },sc,-.081+.152*inrush);
   }
   scour(96,149,2440,1.48);splitFloor(96,149,2429,1.55);
   eruption(94,148,2457,1.49)
 }else{
   for(let j=0;j<3;j++){
     let q=C((t-1216-242*j)/680);
     let v=sin(q*PI);
     local(mix(162,72,q),96,v,()=>{
       g.scale(.53,1);
       ring(0,0,19+47*q,20+45*q,fire,5.1);
       ring(0,0,19+47*q,20+45*q,hot,2.3);
       ring(0,0,27+47*q,29+45*q,light,1.09);
     },1,-.157)
   }
   if(t>2000&&t<2581)for(let j=-2;j<=2;j++){
     const q=R(t,2050,2513),a=pulse(t,2080,2280,2439,2570);
     spark(190-q*124,79+j*23+q*24,2.93,161*prng(j+12),.73+prng(j+7)*1.53,j%2?fire:hot,a)
   }
   ripple(97,99,2438,1.82,.89,light,493);
   ripple(96,96,2576,1.32,1,fire,427);
   const sweep=pulse(t,2368,2441,2477,2600);
   glow(93,97,99,hot,sweep*.62);
   for(let j=0;j<5;j++)star(89+prng(j+16)*32,82+prng(j+44)*38,24+prng(j)*31,sweep*.86,j%2?hot:white,prng(j)*3.23);
   for(let j=0;j<3;j++){
     let a=C((t-2677-j*76)/560);
     let u=mix(97,x,a),v=mix(112,88,a)-sin(a*PI)*(59+j*13);
     spark(u,v,Math.atan2(-23-(59+j*13)*PI*cos(a*PI),x-97),22,1.73,light,sin(a*PI));
     star(u,v,7,sin(a*PI),hot,t*.01)
   }
   signal(x+64,92,2997,455,light);
 }
 hit(94,99,2440,1.99);hit(97,115,2557,1.16);
 return
}

if(i===2){
 const a=poseAtTime(i,674,rad);
 const X0=a.hx,Y0=a.hy,u=C((t-680)/280),chargeup=pulse(t,292,576,671,733);
 charge((fx+rx)*.5,(fy+ry)*.5,chargeup,.98);
 let v=Y0+(96-Y0)*u-11*sin(u*PI),w=mix(X0,104,u);
 let f=pulse(t,655,703,969,1040);
 if(!under&&f){
   local(w,v,f,()=>{
     burn(10,0,1.15,1.5,1,fire,4);
     glow(0,0,28,fire,.89);ball(0,0,11,light);
     path('M-10 -4 L-4 -10L6 -9L10 -2L8 5L1 10L-7 7Z',dark,hot,1.05);
     path('M-4 -9L1 -5L7 -7L3 -1L5 6L-2 3L-7 6L-4 1L-9 -4L-2 -3Z',fire,light,.77);
     star(0,-1,7,.91,hot,-t*.007)
   },1.06,.25-.47*u)
 }
 hit(104,96,960,1.21);if(!under){fragments(107,95,975,.91);ripple(103,94,966,.93,.83,light,422)}
 return
}
if(i===7||i===13){
 const burst=i===13,at=burst?1000:920,start=burst?720:597;
 const a=poseAtTime(i,start,rad);
 const U=a.fx-12,V=a.fy;
 const e=pulse(t,344,start-117,start,start+99);
 charge((fx+rx)/2,(fy+ry)/2,e,burst?1.21:.81);
 for(let j=0;j<3;j++){
   let st=burst?start:start+135*j,fin=burst?at:at+102*j,u=C((t-st)/(fin-st)),p1=C((t-fin)/190),pow=pulse(t,st-11,st+52,fin,fin+179);
   let xx=mix(U,101,u)-p1*19,yy=mix(V,95,u)+(burst?(j-1)*48:6)*sin(PI*u);
   if(!burst){
     let r=13+u*19+p1*8;
     if(!under)local(xx,yy,pow,()=>{
       ring(0,0,r*.44,r,j===1?fire:light,4.3);
       ring(0,0,r*.44,r,hot,1.41);
       ring(0,0,r*.44+3,r+4,trim,.8);
       for(let k=0;k<4;k++)star(r*.44*cos(k*PI/2+t*.008),r*sin(k*PI/2+t*.008),4.5,1,hot,.21)
     },1,.12);
     else glow(xx,yy,r,fire,.81*pow)
   }else if(!under){
     const pts=tt=>[mix(U,101,tt),mix(V,95,tt)+(j-1)*48*sin(tt*PI)];
     let from=pts(Math.max(0,u-.46));
     for(let m=1;m<=11;m++){
       let r0=pts(Math.max(0,u-.46+m*.46/11));
       join(...from,...r0,j===1?hot:fire,m*.34,pow*m/11);from=r0
     }
     glow(xx,yy,24,fire,pow*.79);
     star(xx,yy,j===1?13:9,pow,hot,t*.012)
   }
 }
 const e2=burst?1.48:.94;
 hit(101,95,at,e2);
 if(!under){
   ripple(102,95,at,e2,.83,light,424);ripple(102,95,at+140,e2,.81,trim,379);
   if(burst){fragments(99,92,at+32,1.22,16);for(let j=0;j<7;j++){let theta=j*TAU/7+t*.001;bolt(99,93,99+52*sin(theta),93+52*cos(theta),tick+j,fire,1.64,pulse(t,962,1021,1091,1264))}}
 }
 return
}
if(i===4||i===14||i===6){
 const pounce=i===6,high=i===14,at=beats[i][0],floorTime=pounce?960:at;
 const mag=high?1.38:pounce?.83:1.04;
 wind(high?701:pounce?473:490,at,mag*.77,142);
 if(!under){
   if(pounce){
      const m=pulse(t,587,748,830,986);
      gleam(fx,fy,m);
      slash(119,101,at,.79,1.03);ripple(111,101,at,.93,.81,light,309)
   }else{
      const a=pulse(t,at-200,at-79,at,at+91);
      for(let j=-3;j<=3;j++){
        let d=prng(j+21);
        spark(x+j*11,y-48-d*43,2.07,16+22*d,1.25,j%2?hot:fire,a)
      }
      fragments(114,132,at+37,mag,16);
      slash(117,104,at-31,-.98,mag,true)
   }
 }
 hit(113,pounce?101:125,at,mag*1.16);
 scour(129,149,floorTime,mag*1.08);splitFloor(134,149,floorTime,mag*1.29);
 eruption(99,146,floorTime,mag);
 if(high){
   blastRing(103,149,1147,1.67);hit(103,105,1180,1.13);
   if(!under)ripple(109,134,1081,1.38,1,hot,458)
 }
 if(pounce)signal(x+49*z,88,977,316);
 return
}
if(i===9){wind(414,752,1.14,177);
 if(!under){
  for(let j=-2;j<=2;j++)spark(100,101+j*10,-3.12,112-abs(j)*17,1.31,j%2?hot:light,pulse(t,524,651,724,938));
  gleam(100,101,pulse(t,609,665,732,866),1.87)
 }
 scour(158,150,872,.69)
}
if(i===10)splitGuard(113,93,861,1.27);
if(i===12&&t<537){
 wall(255-63*z,95,pulse(t,131,250,389,530),0,.74);
 hit(233-63*z,90,399,.83)
}
for(let [j,at] of beats[i].entries()){
 let d=t-at;
 if(d<-259||d>508)continue;
 const m=poseAtTime(i,at,rad);
 const U=Math.min(m.fx-8,121),V=Math.max(62,Math.min(118,m.fy+4)),v=i===5?.74:i===8&&j===2?.9:.12;
 const mag=i===3?.68:i===8?(.71+.2*j):i===5?1.27:i===10?1.12:i===11?(.72+j*.35):.97;
 if(i!==9)wind(at-199,at+6,.72*mag,114);
 hit(U,V,at,mag);
 if(!under){
   let a=pulse(d,-167,-29,42,169);
   if(i===5||(i===8&&j===2)){
      const h=R(d,-108,134);
      local(U+19,V+34,a,()=>{
        path('M12 29 Q-58 8 -18 -50 Q-43 -5 12 26Z',fire,light,1.66);
        path('M12 29 Q-45 0 -17 -51 Q-37 -1 12 29Z',hot)
      },mag,.39*h);
      slash(U,V+24,at,1.16,mag,true)
   }else if(i===11||i===12){
     ripple(U,V,at,mag,.57,hot,313);
     gleam(U,V,a,mag)
   }else if(i!==9){
     slash(U,V,at,(i===10?-.82:j===1?.61:-.13),mag,!j)
   }
   if(i===10)fragments(112,104,at+24,1.21,18)
   if(i===1){
     local(U,V,a,()=>{
       for(let j=-1;j<=1;j++){
         path('M-22 '+(j*9-15)+'Q3 '+(j*9+4)+' 31 '+(j*9-1)+'Q2 '+(j*9+11)+' -22 '+(j*9-15)+'Z',j?light:hot)
       }
     },.81,-.89)
   }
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
