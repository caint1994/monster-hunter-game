// Spartant • Standard and Radiant battle animation
window.ScanbornRemakes.register('Spartant',function(images){
'use strict';
const atlas={std:[
  {"src":"std1","name":"At arms","rect":[0,0,282,316],"pad":5,"width":95,"height":105,"ink":95,"hand":[-35.15,-38.85],"rear":[24.7,-48.3],"mouth":[-2.8500000000000023,-52.5]},
  {"src":"std1","name":"Inhale","rect":[282,0,265,317],"pad":5,"width":93,"height":106,"ink":93,"hand":[-35.34,-44.52],"rear":[23.25,-49.82],"mouth":[-4.649999999999999,-51.94]},
  {"src":"std1","name":"Watch","rect":[547,0,297,309],"pad":5,"width":99,"height":102,"ink":99,"hand":[-34.65,-37.74],"rear":[26.73,-45.9],"mouth":[-3.959999999999998,-48.96]},
  {"src":"std1","name":"Brace","rect":[844,0,276,296],"pad":5,"width":97,"height":99,"ink":97,"hand":[-31.04,-33.66],"rear":[23.279999999999998,-40.59],"mouth":[-4.849999999999999,-46.529999999999994]},
  {"src":"std1","name":"Wind-up","rect":[0,317,292,308],"pad":5,"width":99,"height":103,"ink":99,"hand":[-47.519999999999996,-51.5],"rear":[43.559999999999995,-38.11],"mouth":[4.950000000000005,-52.53]},
  {"src":"std1","name":"Step","rect":[292,317,270,315],"pad":5,"width":96,"height":104,"ink":96,"hand":[-46.08,-46.8],"rear":[43.199999999999996,-47.839999999999996],"mouth":[-2.8800000000000026,-48.879999999999995]},
  {"src":"std1","name":"Bash","rect":[562,317,371,287],"pad":5,"width":116,"height":84,"ink":116,"hand":[-56.839999999999996,-26.879999999999995],"rear":[42.92,-41.16],"mouth":[3.480000000000003,-36.959999999999994]},
  {"src":"std1","name":"Drive","rect":[933,317,328,292],"pad":5,"width":109,"height":92,"ink":109,"hand":[-53.41,-18.399999999999995],"rear":[49.05,-53.36000000000001],"mouth":[5.450000000000005,-42.31999999999999]},
  {"src":"std1","name":"Rebound","rect":[0,632,274,312],"pad":5,"width":94,"height":101,"ink":94,"hand":[-37.6,-39.39],"rear":[23.5,-49.49],"mouth":[-5.64,-48.48]},
  {"src":"std1","name":"March","rect":[274,632,304,294],"pad":5,"width":103,"height":96,"ink":103,"hand":[-45.32,-38.400000000000006],"rear":[22.659999999999997,-49.92],"mouth":[-5.149999999999999,-45.12]},
  {"src":"std1","name":"Stride","rect":[578,632,327,271],"pad":5,"width":113,"height":88,"ink":113,"hand":[-45.2,-32.56],"rear":[23.729999999999997,-41.36],"mouth":[-5.649999999999999,-38.72]},
  {"src":"std1","name":"Low charge","rect":[905,632,357,238],"pad":5,"width":115,"height":71,"ink":115,"hand":[-56.35,-13.489999999999997],"rear":[41.4,-33.37],"mouth":[-3.450000000000003,-26.98]},
  {"src":"std2","name":"Expose","rect":[0,0,316,318],"pad":5,"width":110,"height":105,"ink":110,"hand":[-34.1,-38.85],"rear":[30.800000000000004,-40.95],"mouth":[-1.100000000000001,-46.199999999999996]},
  {"src":"std2","name":"Draw","rect":[316,0,294,325],"pad":5,"width":105,"height":101,"ink":105,"hand":[-24.15,-42.42],"rear":[5.250000000000004,-39.39],"mouth":[-4.1999999999999975,-45.449999999999996]},
  {"src":"std2","name":"Reach","rect":[610,0,338,315],"pad":5,"width":110,"height":95,"ink":110,"hand":[-53.9,-40.85],"rear":[19.800000000000004,-30.399999999999995],"mouth":[4.400000000000004,-40.85]},
  {"src":"std2","name":"Jab","rect":[948,0,363,308],"pad":5,"width":122,"height":93,"ink":122,"hand":[-59.78,-40.919999999999995],"rear":[20.740000000000006,-31.619999999999997],"mouth":[6.100000000000005,-42.779999999999994]},
  {"src":"std2","name":"Withdraw","rect":[0,325,310,318],"pad":5,"width":104,"height":99,"ink":104,"hand":[-52,-44.55],"rear":[12.48,-32.669999999999995],"mouth":[-2.080000000000002,-41.580000000000005]},
  {"src":"std2","name":"First wind","rect":[310,325,292,317],"pad":5,"width":103,"height":98,"ink":103,"hand":[-50.47,-53.900000000000006],"rear":[16.480000000000004,-33.32],"mouth":[-1.030000000000001,-44.099999999999994]},
  {"src":"std2","name":"First cut","rect":[602,325,344,314],"pad":5,"width":119,"height":91,"ink":119,"hand":[-58.31,-20.019999999999996],"rear":[28.56,-39.13],"mouth":[5.9500000000000055,-40.949999999999996]},
  {"src":"std2","name":"Turn","rect":[946,325,306,315],"pad":5,"width":109,"height":99,"ink":109,"hand":[-34.88,-24.75],"rear":[18.530000000000005,-50.49],"mouth":[-1.090000000000001,-45.54]},
  {"src":"std2","name":"Return cut","rect":[0,643,330,323],"pad":5,"width":119,"height":95,"ink":119,"hand":[-59.5,-60.800000000000004],"rear":[26.179999999999996,-30.399999999999995],"mouth":[5.9500000000000055,-41.8]},
  {"src":"std2","name":"Cross","rect":[330,643,293,319],"pad":5,"width":102,"height":96,"ink":102,"hand":[-29.580000000000005,-45.12],"rear":[-25.5,-24.96],"mouth":[0,-41.28]},
  {"src":"std2","name":"Twin thrust","rect":[623,643,348,319],"pad":5,"width":121,"height":92,"ink":121,"hand":[-59.29,-48.760000000000005],"rear":[-59.29,-33.12],"mouth":[6.050000000000005,-44.16]},
  {"src":"std2","name":"Part","rect":[971,643,360,310],"pad":5,"width":110,"height":93,"ink":110,"hand":[-55,-30.689999999999998],"rear":[52.8,-23.25],"mouth":[3.300000000000003,-44.64]},
  {"src":"std3","name":"Close","rect":[0,0,271,314],"pad":5,"width":93,"height":103,"ink":93,"hand":[-34.41,-40.17],"rear":[16.740000000000006,-41.2],"mouth":[-2.7900000000000027,-48.41]},
  {"src":"std3","name":"Latch","rect":[271,0,256,312],"pad":5,"width":89,"height":101,"ink":89,"hand":[-24.92,-36.36],"rear":[5.340000000000005,-37.37],"mouth":[-3.5599999999999983,-45.449999999999996]},
  {"src":"std3","name":"Shield wall","rect":[527,0,240,313],"pad":5,"width":89,"height":99,"ink":89,"hand":[-22.25,-35.64],"rear":[8.899999999999999,-35.64],"mouth":[-5.34,-45.54]},
  {"src":"std3","name":"Absorb","rect":[767,0,264,281],"pad":5,"width":92,"height":86,"ink":92,"hand":[-25.76,-30.959999999999997],"rear":[1.8400000000000016,-31.82],"mouth":[-3.679999999999998,-37.839999999999996]},
  {"src":"std3","name":"Unlock","rect":[0,314,278,314],"pad":5,"width":99,"height":103,"ink":99,"hand":[-35.64,-45.31999999999999],"rear":[35.64,-46.349999999999994],"mouth":[-1.9800000000000018,-48.41]},
  {"src":"std3","name":"Raise","rect":[278,314,302,306],"pad":5,"width":108,"height":109,"ink":108,"hand":[-39.96,-64.31],"rear":[34.559999999999995,-66.49],"mouth":[-1.080000000000001,-53.41]},
  {"src":"std3","name":"Pulse","rect":[580,314,343,293],"pad":5,"width":105,"height":100,"ink":105,"hand":[-43.050000000000004,-56.00000000000001],"rear":[-21,-52],"mouth":[12.6,-46]},
  {"src":"std3","name":"Focus","rect":[923,314,295,297],"pad":5,"width":97,"height":103,"ink":97,"hand":[-34.92,-41.2],"rear":[32.98,-44.290000000000006],"mouth":[1.9400000000000017,-47.379999999999995]},
  {"src":"std3","name":"Crouch","rect":[0,628,312,262],"pad":5,"width":95,"height":79,"ink":95,"hand":[-33.25,-26.859999999999996],"rear":[30.399999999999995,-38.71],"mouth":[0.9500000000000008,-31.6]},
  {"src":"std3","name":"Vault","rect":[312,628,294,317],"pad":5,"width":100,"height":104,"ink":100,"hand":[-40,-71.75999999999999],"rear":[36,-69.67999999999999],"mouth":[-2.0000000000000018,-57.2]},
  {"src":"std3","name":"Descent","rect":[606,628,322,259],"pad":5,"width":111,"height":93,"ink":111,"hand":[-54.39,-6.509999999999995],"rear":[3.3300000000000027,-26.040000000000003],"mouth":[-4.439999999999998,-43.71]},
  {"src":"std3","name":"Slam","rect":[928,628,329,258],"pad":5,"width":112,"height":77,"ink":112,"hand":[-40.32,-17.709999999999997],"rear":[4.480000000000004,-17.709999999999997],"mouth":[-1.120000000000001,-27.72]},
  {"src":"std4","name":"Flinch","rect":[0,0,310,314],"pad":5,"width":99,"height":103,"ink":99,"hand":[-34.65,-51.5],"rear":[37.62,-41.2],"mouth":[0.9900000000000009,-50.47]},
  {"src":"std4","name":"Knockback","rect":[310,0,306,287],"pad":5,"width":101,"height":95,"ink":101,"hand":[-34.339999999999996,-53.2],"rear":[31.310000000000006,-32.3],"mouth":[4.040000000000004,-42.74999999999999]},
  {"src":"std4","name":"Stagger","rect":[616,0,321,268],"pad":5,"width":101,"height":86,"ink":101,"hand":[-37.37,-18.059999999999995],"rear":[32.31999999999999,-41.28],"mouth":[3.030000000000003,-36.980000000000004]},
  {"src":"std4","name":"Regroup","rect":[937,0,319,262],"pad":5,"width":98,"height":90,"ink":98,"hand":[-37.24,-23.400000000000002],"rear":[32.339999999999996,-30.599999999999998],"mouth":[0.9800000000000009,-34.2]},
  {"src":"std4","name":"Rest","rect":[0,314,245,313],"pad":5,"width":94,"height":104,"ink":94,"hand":[-35.72,-31.200000000000003],"rear":[34.78,-31.200000000000003],"mouth":[0,-49.92]},
  {"src":"std4","name":"Renew","rect":[245,314,267,311],"pad":5,"width":98,"height":105,"ink":98,"hand":[-36.26,-46.199999999999996],"rear":[35.28,-45.150000000000006],"mouth":[0.9800000000000009,-52.5]},
  {"src":"std4","name":"Attention","rect":[512,314,253,310],"pad":5,"width":93,"height":107,"ink":93,"hand":[-35.34,-43.870000000000005],"rear":[33.48,-44.940000000000005],"mouth":[-0.9300000000000008,-51.36]},
  {"src":"std4","name":"Salute","rect":[765,314,286,311],"pad":5,"width":101,"height":111,"ink":101,"hand":[-39.39,-37.739999999999995],"rear":[35.349999999999994,-83.25],"mouth":[-6.06,-54.39]},
  {"src":"std4","name":"Triumph","rect":[0,627,332,314],"pad":5,"width":114,"height":108,"ink":114,"hand":[-39.9,-60.480000000000004],"rear":[39.9,-58.32000000000001],"mouth":[0,-52.92]},
  {"src":"std4","name":"Champion","rect":[332,627,284,316],"pad":5,"width":104,"height":107,"ink":104,"hand":[-36.4,-42.800000000000004],"rear":[36.4,-42.800000000000004],"mouth":[-2.080000000000002,-49.22]},
  {"src":"std4","name":"Kneel","rect":[616,627,305,277],"pad":5,"width":98,"height":81,"ink":98,"hand":[-36.26,-17.009999999999998],"rear":[25.48,-22.680000000000003],"mouth":[-1.9600000000000017,-33.21]},
  {"src":"std4","name":"Yield","rect":[921,627,319,257],"pad":5,"width":108,"height":67,"ink":108,"hand":[-38.879999999999995,-10.05],"rear":[37.8,-12.060000000000004],"mouth":[-3.240000000000003,-24.79]}
],rad:[
  {"src":"rad1","name":"At arms","rect":[0,0,302,325],"pad":5,"width":114,"height":126,"ink":114,"hand":[-33.06,-57.959999999999994],"rear":[38.76,-63],"mouth":[1.140000000000001,-57.959999999999994]},
  {"src":"rad1","name":"Inhale","rect":[302,0,301,324],"pad":5,"width":111.6,"height":127.19999999999999,"ink":111.6,"hand":[-34.596,-64.872],"rear":[33.480000000000004,-69.96],"mouth":[2.232000000000002,-61.05599999999999]},
  {"src":"rad1","name":"Watch","rect":[603,0,304,316],"pad":5,"width":118.8,"height":122.39999999999999,"ink":118.8,"hand":[-35.64,-51.408],"rear":[42.768,-55.07999999999999],"mouth":[4.752000000000004,-56.303999999999995]},
  {"src":"rad1","name":"Brace","rect":[907,0,291,308],"pad":5,"width":116.39999999999999,"height":118.8,"ink":116.39999999999999,"hand":[-37.248,-49.896],"rear":[32.592,-51.084],"mouth":[0,-53.459999999999994]},
  {"src":"rad1","name":"Wind-up","rect":[0,325,302,310],"pad":5,"width":118.8,"height":123.6,"ink":118.8,"hand":[-46.332,-59.327999999999996],"rear":[52.27199999999999,-69.21600000000001],"mouth":[7.128000000000006,-58.09199999999999]},
  {"src":"rad1","name":"Step","rect":[302,325,295,313],"pad":5,"width":115.19999999999999,"height":124.8,"ink":115.19999999999999,"hand":[-44.928,-62.4],"rear":[47.232,-66.144],"mouth":[3.4560000000000026,-59.903999999999996]},
  {"src":"rad1","name":"Bash","rect":[597,325,370,295],"pad":5,"width":139.2,"height":100.8,"ink":139.2,"hand":[-68.208,-56.448],"rear":[52.895999999999994,-56.448],"mouth":[1.392000000000001,-42.336000000000006]},
  {"src":"rad1","name":"Drive","rect":[967,325,357,295],"pad":5,"width":130.79999999999998,"height":110.39999999999999,"ink":130.79999999999998,"hand":[-62.78399999999999,-28.703999999999997],"rear":[51.01199999999999,-70.65599999999999],"mouth":[3.924000000000003,-46.368]},
  {"src":"rad1","name":"Rebound","rect":[0,638,299,303],"pad":5,"width":112.8,"height":121.19999999999999,"ink":112.8,"hand":[-32.712,-58.175999999999995],"rear":[34.968,-61.812],"mouth":[0,-54.53999999999999]},
  {"src":"rad1","name":"March","rect":[299,638,303,291],"pad":5,"width":123.6,"height":115.19999999999999,"ink":123.6,"hand":[-48.204,-49.536],"rear":[39.55199999999999,-55.29599999999999],"mouth":[-3.7080000000000033,-52.99199999999999]},
  {"src":"rad1","name":"Stride","rect":[602,638,342,256],"pad":5,"width":135.6,"height":105.6,"ink":135.6,"hand":[-55.596000000000004,-47.519999999999996],"rear":[31.187999999999995,-60.192],"mouth":[-6.7799999999999985,-44.352000000000004]},
  {"src":"rad1","name":"Low charge","rect":[944,638,371,235],"pad":5,"width":138,"height":85.2,"ink":138,"hand":[-67.62,-5.1120000000000045],"rear":[31.74,-45.156000000000006],"mouth":[-5.519999999999997,-34.932]},
  {"src":"rad2","name":"Expose","rect":[0,0,298,315],"pad":5,"width":132,"height":126,"ink":132,"hand":[-66,-66.78],"rear":[-22.439999999999998,-22.680000000000007],"mouth":[1.3200000000000012,-57.959999999999994]},
  {"src":"rad2","name":"Draw","rect":[298,0,295,310],"pad":5,"width":126,"height":121.19999999999999,"ink":126,"hand":[-63,-59.38799999999999],"rear":[-1.2600000000000011,-19.392000000000003],"mouth":[-3.7800000000000034,-58.175999999999995]},
  {"src":"rad2","name":"Reach","rect":[593,0,348,300],"pad":5,"width":132,"height":114,"ink":132,"hand":[-66,-44.46],"rear":[6.600000000000006,-25.08],"mouth":[7.920000000000007,-50.16]},
  {"src":"rad2","name":"Jab","rect":[941,0,369,295],"pad":5,"width":146.4,"height":111.6,"ink":146.4,"hand":[-73.2,-42.408],"rear":[1.4640000000000013,-27.9],"mouth":[10.247999999999994,-49.10399999999999]},
  {"src":"rad2","name":"Withdraw","rect":[0,315,322,299],"pad":5,"width":124.8,"height":118.8,"ink":124.8,"hand":[-62.4,-57.023999999999994],"rear":[-3.7440000000000033,-27.323999999999998],"mouth":[3.7440000000000033,-54.647999999999996]},
  {"src":"rad2","name":"First wind","rect":[322,315,278,300],"pad":5,"width":123.6,"height":117.6,"ink":123.6,"hand":[8.651999999999994,-68.208],"rear":[-7.4159999999999995,-19.992000000000004],"mouth":[0,-49.392]},
  {"src":"rad2","name":"First cut","rect":[600,315,350,296],"pad":5,"width":142.79999999999998,"height":109.2,"ink":142.79999999999998,"hand":[-71.39999999999999,-8.735999999999995],"rear":[12.851999999999993,-17.472000000000005],"mouth":[8.568000000000007,-52.416]},
  {"src":"rad2","name":"Turn","rect":[950,315,342,301],"pad":5,"width":130.79999999999998,"height":118.8,"ink":130.79999999999998,"hand":[-65.39999999999999,-57.023999999999994],"rear":[27.467999999999993,-22.571999999999992],"mouth":[9.155999999999992,-55.836]},
  {"src":"rad2","name":"Return cut","rect":[0,616,340,304],"pad":5,"width":142.79999999999998,"height":114,"ink":142.79999999999998,"hand":[-71.39999999999999,-86.64],"rear":[-5.711999999999996,-33.06],"mouth":[9.995999999999992,-51.3]},
  {"src":"rad2","name":"Cross","rect":[340,616,281,306],"pad":5,"width":122.39999999999999,"height":115.19999999999999,"ink":122.39999999999999,"hand":[-46.512,-59.903999999999996],"rear":[23.255999999999993,-67.968],"mouth":[-2.448000000000002,-50.68799999999999]},
  {"src":"rad2","name":"Twin thrust","rect":[621,616,361,297],"pad":5,"width":145.2,"height":110.39999999999999,"ink":145.2,"hand":[-72.6,-52.992],"rear":[-72.6,-40.848],"mouth":[10.163999999999993,-50.78399999999999]},
  {"src":"rad2","name":"Part","rect":[982,616,350,300],"pad":5,"width":132,"height":111.6,"ink":132,"hand":[-66,-21.203999999999994],"rear":[2.6400000000000023,-5.5800000000000045],"mouth":[2.6400000000000023,-51.33599999999999]},
  {"src":"rad3","name":"Close","rect":[0,0,259,321],"pad":5,"width":111.6,"height":123.6,"ink":111.6,"hand":[-37.943999999999996,-58.09199999999999],"rear":[30.132,-56.855999999999995],"mouth":[-1.116000000000001,-58.09199999999999]},
  {"src":"rad3","name":"Latch","rect":[259,0,247,320],"pad":5,"width":106.8,"height":121.19999999999999,"ink":106.8,"hand":[-25.631999999999998,-55.75199999999999],"rear":[16.020000000000003,-56.96399999999999],"mouth":[-4.271999999999998,-54.53999999999999]},
  {"src":"rad3","name":"Shield wall","rect":[506,0,237,320],"pad":5,"width":106.8,"height":118.8,"ink":106.8,"hand":[-24.563999999999997,-42.768],"rear":[19.224000000000004,-42.768],"mouth":[-4.271999999999998,-51.084]},
  {"src":"rad3","name":"Absorb","rect":[743,0,283,295],"pad":5,"width":110.39999999999999,"height":103.2,"ink":110.39999999999999,"hand":[-24.287999999999997,-31.992000000000008],"rear":[7.727999999999994,-34.056],"mouth":[-2.208000000000002,-45.407999999999994]},
  {"src":"rad3","name":"Unlock","rect":[0,321,281,312],"pad":5,"width":118.8,"height":123.6,"ink":118.8,"hand":[-41.58,-56.855999999999995],"rear":[42.768,-55.61999999999999],"mouth":[3.564000000000003,-59.327999999999996]},
  {"src":"rad3","name":"Raise","rect":[281,321,307,311],"pad":5,"width":129.6,"height":130.79999999999998,"ink":129.6,"hand":[-46.656,-75.864],"rear":[46.656,-73.24799999999999],"mouth":[0,-65.39999999999999]},
  {"src":"rad3","name":"Pulse","rect":[588,321,336,308],"pad":5,"width":126,"height":120,"ink":126,"hand":[-51.660000000000004,-61.2],"rear":[-22.68,-66],"mouth":[20.160000000000004,-51.60000000000001]},
  {"src":"rad3","name":"Focus","rect":[924,321,301,311],"pad":5,"width":116.39999999999999,"height":123.6,"ink":116.39999999999999,"hand":[-43.068,-54.38399999999999],"rear":[39.57599999999999,-54.38399999999999],"mouth":[1.164000000000001,-56.855999999999995]},
  {"src":"rad3","name":"Crouch","rect":[0,633,297,270],"pad":5,"width":114,"height":94.8,"ink":114,"hand":[-42.18,-35.076],"rear":[38.76,-41.711999999999996],"mouth":[1.140000000000001,-36.972]},
  {"src":"rad3","name":"Vault","rect":[297,633,317,313],"pad":5,"width":120,"height":124.8,"ink":120,"hand":[-44.4,-86.112],"rear":[42,-83.61599999999999],"mouth":[-4.799999999999997,-69.888]},
  {"src":"rad3","name":"Descent","rect":[614,633,330,262],"pad":5,"width":133.2,"height":111.6,"ink":133.2,"hand":[-65.26799999999999,-11.159999999999997],"rear":[6.6600000000000055,-29.016],"mouth":[-3.996000000000003,-51.33599999999999]},
  {"src":"rad3","name":"Slam","rect":[944,633,321,265],"pad":5,"width":134.4,"height":92.39999999999999,"ink":134.4,"hand":[-48.384,-20.327999999999996],"rear":[0,-18.479999999999993],"mouth":[-1.3440000000000012,-35.111999999999995]},
  {"src":"rad4","name":"Flinch","rect":[0,0,329,314],"pad":5,"width":118.8,"height":123.6,"ink":118.8,"hand":[-29.7,-81.576],"rear":[35.64000000000001,-55.61999999999999],"mouth":[1.188000000000001,-61.8]},
  {"src":"rad4","name":"Knockback","rect":[329,0,293,276],"pad":5,"width":121.19999999999999,"height":114,"ink":121.19999999999999,"hand":[-30.299999999999997,-71.82000000000001],"rear":[43.63199999999999,-47.88],"mouth":[2.4240000000000017,-51.3]},
  {"src":"rad4","name":"Stagger","rect":[622,0,319,271],"pad":5,"width":121.19999999999999,"height":103.2,"ink":121.19999999999999,"hand":[-31.511999999999997,-48.504],"rear":[41.20799999999999,-23.735999999999997],"mouth":[3.636000000000003,-39.216]},
  {"src":"rad4","name":"Regroup","rect":[941,0,330,268],"pad":5,"width":117.6,"height":108,"ink":117.6,"hand":[-37.632,-38.879999999999995],"rear":[41.16,-38.879999999999995],"mouth":[2.352000000000002,-38.879999999999995]},
  {"src":"rad4","name":"Rest","rect":[0,314,244,309],"pad":5,"width":112.8,"height":124.8,"ink":112.8,"hand":[-40.608,-46.176],"rear":[40.608,-46.176],"mouth":[0,-62.4]},
  {"src":"rad4","name":"Renew","rect":[244,314,278,305],"pad":5,"width":117.6,"height":126,"ink":117.6,"hand":[-39.983999999999995,-59.22],"rear":[38.80799999999999,-56.699999999999996],"mouth":[0,-64.26]},
  {"src":"rad4","name":"Attention","rect":[522,314,286,307],"pad":5,"width":111.6,"height":128.4,"ink":111.6,"hand":[-33.48,-57.779999999999994],"rear":[35.711999999999996,-59.064],"mouth":[0,-65.48400000000001]},
  {"src":"rad4","name":"Salute","rect":[808,314,269,306],"pad":5,"width":121.19999999999999,"height":133.2,"ink":121.19999999999999,"hand":[-41.20799999999999,-106.56],"rear":[42.419999999999995,-54.612],"mouth":[-3.636000000000003,-71.928]},
  {"src":"rad4","name":"Triumph","rect":[0,623,333,318],"pad":5,"width":136.79999999999998,"height":129.6,"ink":136.79999999999998,"hand":[-41.03999999999999,-79.056],"rear":[46.51199999999999,-73.872],"mouth":[-1.368000000000001,-63.504]},
  {"src":"rad4","name":"Champion","rect":[333,623,275,316],"pad":5,"width":124.8,"height":128.4,"ink":124.8,"hand":[-44.928,-60.348],"rear":[41.184,-59.064],"mouth":[-2.496000000000002,-64.2]},
  {"src":"rad4","name":"Kneel","rect":[608,623,297,295],"pad":5,"width":117.6,"height":97.2,"ink":117.6,"hand":[-39.983999999999995,-32.076],"rear":[39.983999999999995,-28.188000000000006],"mouth":[1.176000000000001,-39.852000000000004]},
  {"src":"rad4","name":"Yield","rect":[905,623,334,268],"pad":5,"width":129.6,"height":80.39999999999999,"ink":129.6,"hand":[-38.879999999999995,-14.472000000000003],"rear":[44.06399999999999,-16.079999999999995],"mouth":[-3.8880000000000035,-28.139999999999993]}
]};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[],"hits":[]},
  {"i":1,"name":"Shield Bash","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack","Attack"],"hits":[660]},
  {"i":2,"name":"Chitin Pulse","ms":1760,"pre":320,"impact":660,"aliases":["Elemental Strike","Energy Attack","Energy","Elemental Attack"],"hits":[660]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":8,"name":"Twin Shear","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"],"hits":[660,885]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[],"hits":[660,870]},
  {"i":12,"name":"Shield Lock","ms":2120,"pre":320,"impact":660,"aliases":[],"hits":[],"self":true,"guard":true},
  {"i":13,"name":"Breach Call","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"],"hits":[660]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[],"hits":[660]},
  {"i":15,"name":"Phalanx Rush","ms":4280,"pre":320,"impact":2370,"aliases":[],"hits":[2370,2630,2860]},
  {"i":16,"name":"Guard","ms":2160,"pre":320,"impact":660,"aliases":["Block","Brace","Shield","Firewall"],"hits":[],"self":true,"guard":true},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"],"hits":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Heal Pulse","Healing / Support"],"hits":[],"self":true},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":640,"aliases":["Win"],"hits":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":["Loss"],"hits":[]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":["Role move"],"hits":[],"self":true,"guard":true},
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

// Holds share the game's audio clock. Contact keys position the rim, claw or
// sword on the opponent, independently for each of the two silhouettes.
take(0,[0,481,1,824,0,1280,2,1620,0,2150,1,2541,0,3034,2,3458,3,3735,2,4127,0],
 [[1120,253],[1394,251],[1660,253],[3067,253],[3517,250],[3880,253]]);
// Bash, shield resonance and lower-arm jab.
take(1,[0,133,2,217,3,304,4,429,5,523,9,592,6,763,7,934,8,1138,5,1283,10,1462,3,1586,2,1734,0],
 [[129,253],[312,262],[402,252],[493,208],[638,111,6],[722,111,6],[812,153],[915,162],[1084,180],[1233,210],[1449,257],[1642,253]],
 [[390,575,6],[1179,1462,10]]);
take(2,[0,101,3,222,24,329,29,405,30,623,8,781,28,1021,31,1256,1,1430,0],
 [[96,253],[307,259],[435,238],[674,257],[926,250],[1248,253]]);
take(3,[0,158,2,293,12,366,13,470,5,552,14,620,15,760,16,894,8,1037,5,1173,2,1344,0],
 [[141,253],[333,259],[461,228],[559,183],[638,115,15],[709,115,15],[844,197],[1013,224],[1185,256],[1372,253]],
 [[397,565,4],[944,1173,7]]);
take(4,[0,93,3,171,32,257,33,412,29,498,34,702,35,956,39,1125,8,1261,10,1452,3,1623,0],
 [[129,253],[226,261],[362,232],[461,204],[641,112,34],[689,112,34],[786,165],[946,166],[1154,193],[1457,256],[1633,253]],
 [[212,702,41],[1194,1452,10]]);
take(5,[0,106,31,230,12,342,13,427,9,532,21,607,22,824,23,979,16,1161,28,1296,10,1472,3,1596,2,1724,0],
 [[96,253],[314,263],[419,241],[537,192],[637,108,22],[775,108,22],[886,165],[1061,192],[1199,207],[1466,258],[1632,253]],
 [[375,573,5],[1215,1472,8]]);
take(6,[0,159,2,303,4,414,5,539,9,612,6,771,8,929,10,1103,3,1294,1,1457,0],
 [[122,253],[292,260],[427,231],[637,118,6],[713,118,6],[824,191],[1029,233],[1110,255],[1245,253]],
 [[400,563,6],[840,1103,9]]);
take(7,[0,128,24,236,25,313,29,402,30,614,28,859,31,1057,41,1277,3,1470,2,1649,0],
 [[106,253],[276,256],[454,245],[699,253],[1058,250],[1294,253]]);
// Each side strikes separately. The turn between the two impacts exposes the
// second pair of arms long enough to read the different weapons.
take(8,[0,126,2,242,12,338,13,424,9,518,17,614,18,749,19,840,20,984,21,1123,23,1308,16,1425,5,1575,3,1726,0],
 [[105,253],[306,264],[441,218],[509,185],[639,111,18],[726,111,18],[781,180],[872,108,20],[941,108,20],[1097,165],[1251,184],[1368,202],[1574,256],[1734,253]],
 [[379,543,6],[1357,1575,10]]);
take(9,[0,137,2,225,3,334,32,431,9,512,10,592,11,801,7,948,8,1107,10,1257,3,1424,2,1550,0],
 [[112,253],[357,264],[489,229],[635,105,11],[719,105,11],[851,156],[1017,182],[1137,215],[1260,256],[1454,253]],
 [[441,584,4],[1021,1257,7]]);
take(10,[0,96,2,217,12,326,13,444,5,523,14,603,22,758,23,979,16,1128,5,1274,10,1410,3,1564,2,1668,0],
 [[133,253],[291,261],[452,215],[595,168],[646,112,22],[738,112,22],[865,163],[992,180],[1155,203],[1411,257],[1585,253]],
 [[374,533,5],[1163,1410,11]]);
take(11,[0,77,3,182,31,292,29,404,30,517,28,608,30,770,8,982,31,1165,1,1328,2,1491,0],
 [[126,253],[306,260],[419,240],[535,255],[635,234],[810,258],[1073,252],[1358,253]]);
// Shield Lock restores health and protects the next hit without advancing.
take(12,[0,129,2,229,31,358,24,505,25,636,26,821,27,974,26,1288,25,1474,28,1646,41,1862,1,2005,0],
 [[197,253],[425,251],[614,246],[816,250],[1074,247],[1450,249],[1727,253]]);
take(13,[0,95,3,186,31,302,29,391,30,607,8,742,12,904,29,1107,28,1350,31,1577,2,1743,0],
 [[126,253],[293,260],[428,235],[603,253],[752,245],[943,247],[1232,253]]);
take(14,[0,90,3,164,24,244,25,328,9,410,10,507,33,580,34,703,35,1012,39,1163,8,1329,5,1460,10,1643,32,1760,3,1901,0],
 [[108,253],[249,265],[407,226],[545,184],[653,108,34],[697,108,34],[751,152],[996,152],[1193,175],[1361,197],[1507,234],[1645,257],[1784,253]],
 [[381,462,4],[471,703,21],[1375,1643,12]]);
// Phalanx Rush. Two halves combine, formation closes ranks, then one ram
// and two separate weapon strikes. The last beat raises the guard again.
take(15,[0,135,2,268,3,355,24,559,25,777,26,1024,27,1188,26,1357,28,1508,29,1615,12,1776,4,1918,32,1987,9,2076,10,2163,11,2248,5,2324,6,2433,7,2525,17,2594,18,2714,19,2823,20,2972,23,3094,16,3192,10,3357,3,3420,24,3490,25,3567,26,3795,28,3930,2,4110,0],
 [[167,253],[387,250],[638,248],[854,244],[1119,248],[1427,252],[1656,249],[1856,264],[1984,268],[2091,241],[2201,196],[2357,108,6],[2411,108,6],[2519,170],[2618,111,18],[2686,111,18],[2756,177],[2850,107,20],[2922,107,20],[3036,162],[3136,186],[3364,256],[3470,252],[3618,247],[3833,251],[4038,253]],
 [[2029,2149,4],[2197,2321,4],[3127,3357,13]]);
take(16,[0,179,3,317,24,474,25,638,26,871,27,1118,26,1385,28,1606,2,1894,0],
 [[284,253],[667,247],[888,254],[1142,248],[1512,253]]);
take(17,[0,396,36,547,37,773,38,966,39,1147,3,1287,2,1443,0],
 [[389,253],[595,274],[782,267],[1006,262],[1217,250],[1415,253]],[[489,773,10]]);
take(18,[0,134,38,344,39,498,31,638,40,972,41,1337,42,1522,2,1774,0]);
take(19,[0,141,2,273,31,407,41,538,42,666,43,1126,12,1236,44,1598,43,1847,45,2270,42,2478,44,2809,45],
 [[167,253],[489,251],[766,254],[1152,250],[1366,253],[1610,250],[1963,253]]);
take(20,[0,318,36,479,37,718,38,953,46,1280,47],
 [[301,253],[518,266],[727,260],[935,256],[1290,251]],[[410,718,8]]);
take(21,[0,122,31,284,24,414,25,630,26,844,27,1047,26,1221,28,1404,3,1584,0],
 [[211,253],[471,250],[658,247],[889,250],[1172,248],[1409,253]]);
take(22,[26,477,27,796,26,1028,25,1187,28,1457,3,1593,0],
 [[452,253],[552,266],[756,259],[926,249],[1225,253]]);

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

// Spartant · physical contact. Every trail and chip is a function of the
// playhead. It has the same position on a paused beat or after a rewind.
function spartanMelee(g,s,under){
 const {i,t,rad,mx,my,fx,fy,rx,ry,cx,cy}=s;
 if(![1,3,4,5,6,8,9,10,14].includes(i))return;
 const hit=beats[i],first=hit[0],last=hit[hit.length-1];
 if(t<first-441||t>last+861)return;
 const slam=i===4||i===14,titan=i===14,dash=i===9,tap=i===6;
 const white='#fcffff',mint='#58ffd6',jade='#07856b',gold='#ffcc48',cream='#fff2ad',fire='#ff6435',
       main=rad?gold:mint,light=rad?cream:'#d7fff0',edge=rad?'#ec511f':jade,
       accent=rad?'#ff5045':'#ffb933',steel='#abdcff',slate='#6087d8',boost=rad?1.075:1;
 const alpha=(c,a)=>c+Math.round(255*C(a)).toString(16).padStart(2,'0');
 const hurry=q=>1-(1-C(q))**3;
 function at(x,y,a,fn,turn=0,scale=1){
  if(!(a>.003&&scale>.002))return;
  g.save();g.translate(x,y);g.globalAlpha*=C(a);
  if(turn)g.rotate(turn);if(scale!==1)g.scale(scale,scale);
  fn();g.restore()
 }
 function grad(x,y,u,v,...colors){
  const q=g.createLinearGradient(x,y,u,v);
  colors.forEach((c,n)=>q.addColorStop(n/(colors.length-1),c));return q
 }
 function ink(c,w=0){
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  else{g.closePath();g.fillStyle=c;g.fill()}
 }
 function shape(p,c,w=0){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let n=2;n<p.length;n+=2)g.lineTo(p[n],p[n+1]);ink(c,w)
 }
 function oval(x,y,a,b,c,w,lo=0,hi=TAU,rot=0){
  if(a<.01||b<.01)return;
  g.beginPath();g.ellipse(x,y,a,b,rot,lo,hi);ink(c,w)
 }
 function glow(x,y,r,c,a){
  if(!(a>.002&&r>.002))return;
  const q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,alpha(c,a));q.addColorStop(.36,alpha(c,.48*a));q.addColorStop(1,c+'00');
  g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function star(x,y,r,c,rot=0,a=1){
  at(x,y,a,()=>shape([0,-1,.12,-.12,.86,0,.12,.12,0,1,-.12,.12,-.86,0,-.12,-.12],c),rot,r)
 }
 function shine(x,y,a,k){
  if(!a)return;
  if(under){glow(x,y,21*k,main,.68*a);return}
  at(x,y,a,()=>{
   glow(0,0,14,main,.88);star(0,0,12,main,t*.005);
   star(0,0,8,white,t*.005+.62);star(0,0,5,white,t*.005)
  },0,k)
 }
 // Deliberately unaligned spokes and metal flakes kicked left along the
 // direction of impact. Late sparks fall and go out on the arena floor.
 function strike(x,y,d,force,n){
  const flash=pulse(d,-18,19,53,158),q=C(d/431),p=hurry(q);
  if(under){glow(x,y,61*force,main,.91*flash);return}
  if(flash){
   at(x,y,flash,()=>{
    glow(0,0,37,main,.85);
    for(let j=0;j<11;j++){
     const h=prng(16*j+n+4*i),a=TAU*(j+h*.67)/11;
     const len=(18+h*24)*(1+.37*p);
     at(0,0,1,()=>{
      shape([0,-4.3,len*.41,-2,len,0,2,3.4],j%3?main:accent);
      shape([0,-1.62,len*.92,0,0,1.62],white)
     },a)
    }
    star(0,0,23,white,.31+n);star(0,0,14,white,1+n)
   },0,force*(1-.41*q))
  }
  if(!(q>0&&q<1))return;
  const count=Math.round(12*force);
  for(let j=0;j<count;j++){
   const k=11*i+3*n+j,v=prng(k+205),a=TAU*(j+v*.84)/count,L=(28+prng(k)*39)*force;
   const X=x+L*cos(a)*p-21*q,Y=y+L*sin(a)*.72*p-39*q+71*q*q;
   if(Y>ground+3)continue;
   at(X,Y,pulse(q,0,.044,.55,1),()=>{
    const r=(7+11*v)*(1-q)+1;
    shape([-r,0,.1,-1.65,3.6,0,0,1.5],j%3?main:accent);
    shape([-.83*r,0,0,-.71,3.,0,0,.7],white)
   },Math.atan2(sin(a)*L*.72+55*q*q,cos(a)*L-16*q));
   if(j%4===0)star(X,Y,4.6,white,q*5,1-q)
  }
 }
 function wake(){
  if(!under)return;
  const a=pulse(t,first-317,first-188,first-51,first+90),prev=sample(i,t-63,rad);
  const dx=prev.cx-cx,dy=prev.cy-cy;
  const fast=C(Math.hypot(dx,dy)/15)*a;
  at(cx,cy,fast,()=>{
   const N=dash?15:titan?12:7;
   for(let j=0;j<N;j++){
    const q=j/(N-1)-.5,h=prng(j+53),x=17+h*28,y=67*q;
    const len=(dash?130:titan?107:69)*(.38+.64*prng(j*13)),w=.48+1.56*h;
    const c=j%3===0?accent:main;
    shape([x-14,y,x+4,y-w,x+len,y+q*14,x+4,y+w*.59],grad(x,y,x+len,y,light,c+'b2',c+'00'))
   }
   if(dash||titan){
    for(let m=0;m<2;m++)oval(28+19*m,0,11,35-6*m,m?main:light,1.7-m*.74,1.89,4.39)
   }
  },Math.atan2(dy,dx))
 }
 // A curved compression front sits on the actual leading shield and peels
 // away into pressure waves. The heavy arm follows a steeper angle.
 function rim(x,y,d,k,ang){
  const u=R(d,-139,36),q=hurry(d/319),a=pulse(d,-166,-53,51,337);
  at(x+37*(1-u)-20*q,y,a,()=>{
   if(under){glow(0,0,32,main,.6);return}
   const r=29+13*q;
   g.beginPath();g.moveTo(14,-r);g.bezierCurveTo(-18,-.41*r,-18,.5*r,14,r);
   g.quadraticCurveTo(-14,1,14,-r);
   ink(grad(-11,0,12,0,white,main,edge+'34'));
   g.beginPath();g.moveTo(17,-r);g.bezierCurveTo(-16,-.41*r,-16,.5*r,17,r);ink(white,1.43);
   if(d>=0){
    oval(-7*q,0,5+13*q,11+38*q,light,1.75-q);
    oval(-16*q,0,6+15*q,8+32*q,main,1.39-q,1.53,4.78)
   }
  },ang,boost*k)
 }
 function skid(x,d){
  const a=pulse(d,-206,-65,59,268),u=R(d,-180,186);
  at(x+66-123*u,ground-4,a,()=>{
   if(under){
    shape([-5,-1,114,-7,195,-1,108,2],grad(-5,0,195,0,white,main,main+'00'));
    return
   }
   for(let n=0;n<8;n++){
    const v=C((d+182-n*28)/211);if(v<=0||v>=1)continue;
    at(22+15*n+19*v,-4*v*(1-v)*(5+15*prng(n)),sin(v*PI),()=>{
     shape([-6,0,0,-1.5,9,0,0,1.6],gold);shape([-1,0,0,-1,9,0,0,1],white)
    },v*2-.93)
   }
  });
  if(under)return;
  at(x,125,pulse(d,-96,-35,29,167),()=>{
   shape([-71,0,8,-5,116,0,16,3],grad(-71,0,116,0,main+'00',white,main+'84',main+'00'));
   shape([-48,0,56,0],white,1.13)
  },-.075)
 }
 function signal(x,y,d){
  if(under)return;
  for(let n=0;n<3;n++){
   const age=d-52-n*61,q=C(age/388),a=pulse(age,0,39,360,443);
   if(!a)continue;
   const track=k=>[mix(x,mx,k),mix(y,my,k)-sin(k*PI)*(21+n*16)];
   const p=[];for(let j=0;j<10;j++)p.push(...track(C(q-j*.023)));
   const [X,Y]=track(q);
   shape(p,alpha(mint,.39*a),2.6);shape(p,alpha(white,.93*a),.82);
   at(X,Y,a,()=>{
    glow(0,0,13,mint,.75);
    shape([0,-5,4,0,0,5,-4,0],mint);shape([0,-4.3,3.4,0,0,4.3,-3.4,0,0,-4.3],white,.76)
   },q*PI);
   star(mx,my,11,white,.2,pulse(age,347,383,394,457))
  }
 }
 // Standard closes two curved chitin tips against each other. Guard Split
 // reverses that motion, levering the fractured halves of the guard apart.
 function pincer(x,y,d,angle,size,open=false){
  if(under)return;
  const q=R(d,-113,12),v=R(d,4,224),gap=open?1+21*v:22*(1-q);
  const a=pulse(d,-141,-88,40,open?313:227);
  at(x+22*(1-q)-14*v,y,a,()=>{
   for(let sgn of [-1,1]){
    g.save();g.scale(1,sgn);g.translate(0,-gap);
    g.beginPath();g.moveTo(-25,0);g.quadraticCurveTo(-16,-19,13,-17);g.lineTo(29,-8);
    g.quadraticCurveTo(-1,-13,-25,0);ink(grad(-26,-4,22,-18,white,mint,jade,light));
    g.beginPath();g.moveTo(-25,0);g.quadraticCurveTo(-16,-18,12,-17);ink(white,1.53);
    shape([3,-12,11,-5,11,-11],gold);
    shape([-25,-4,-38,-12,-29,-3],mint);
    g.restore()
   }
   if(!open)star(-24,0,11,white,.83,pulse(d,-14,11,33,100))
  },angle,size)
 }
 // A thin silver core and a second warm cutting edge follow the sword.
 // The first cut hangs in the air until the reversing stroke passes it.
 function saber(x,y,d,ang,len,width,bend,life,weight=1){
  const head=R(d,-118,51),tail=R(d,life>360?169:38,life),a=pulse(d,-129,-54,life*.28,life)*weight;
  if(head-tail<.001||a<.001)return;
  function curve(k,back=false){
   const p=[];
   for(let j=0;j<=23;j++){
    const u=back?1-j/23:j/23,v=mix(tail,head,u),X=2*v-1,Y=bend*X*X;
    const h=width*Math.sqrt(Math.max(0,sin(u*PI)*sin(v*PI)));
    p.push(len*X,Y+h*k)
   }return p
  }
  at(x,y,a,()=>{
   function ribbon(k,w,col){shape([...curve(k),...curve(w,true)],col)}
   if(under){ribbon(-1.57,1.57,fire+'77');return}
   ribbon(-.78,1,grad(-len,0,len,0,fire+'3f',accent,fire,cream));
   ribbon(-.68,.43,grad(-len,0,len,0,gold,gold,white,gold));
   ribbon(-.52,-.1,white);
   shape(curve(-.97),steel,1.26);shape(curve(.14),white,.84);
   const tip=2*head-1;
   star(tip*len,bend*tip*tip,8,white,.47,1-tail);
  },ang)
 }
 function jab(x,y,d,twin){
  if(under)return;
  const u=R(d,-123,6),v=R(d,23,203),c=rad?steel:mint;
  const q=twin?[-1,1]:[0];
  for(const sign of q){
   at(x+32*(1-u)-21*v,y+sign*(14-10*u),pulse(d,-111,-36,36,223),()=>{
    const L=rad?44:25;
    shape([-L,0,10,-5,56,0,11,5],grad(-L,0,56,0,white,c,rad?slate+'00':jade+'00'));
    shape([-L,0,17,-1.6,40,0,13,1.65],white);
    shape([-L,0,-L+18,-3,-L+11,0,-L+18,3],rad?gold:mint);
    if(rad){
     shape([13,-6,33,-2,25,-7,12,-6],gold);shape([13,6,33,2,25,7],gold)
    }
   },sign*.16,boost)
  }
  if(!rad)pincer(x+1,y,d,twin?-.16:.29,twin?1:.74);
  if(twin){
   at(x-40*v,y,pulse(d,-31,3,62,278),()=>{
    oval(0,0,7+5*v,13+20*v,light,1.37);
    for(let n=0;n<5;n++){
     const z=-7-8*prng(n),Y=(n-2)*(6+9*v);
     shape([z,Y,z-17-9*v,Y*(1+v*.63),z+11,Y+1.64],main)
    }
   })
  }
 }
 function split(x,y,d){
  if(under)return;
  const a=pulse(d,-322,-187,93,475),f=R(d,-78,66),p=hurry(d/494);
  if(!a)return;
  for(const sign of [-1,1]){
   at(x+sign*32*p,y+45*p*p-29*p,a,()=>{
    g.scale(sign,1);
    const half=[0,-36,26,-23,23,9,16,23,0,35,3,15,-3,6,4,-7,-3,-16,0,-36];
    shape(half,grad(24,-36,0,35,'#aadaff45','#2e9cf988','#725cec70'));
    shape(half,'#d9faff',1.46);
    shape([0,-36,14,-14,23,9,2,20,0,35],'#bee9ff8a',1);
    shape([3,-8,17,-14,17,-6,3,2],'#d2f5ffab');
    shape([0,35,3,15,-3,6,4,-7,-3,-16,0,-36],alpha(white,f),2.59);
   },sign*.99*p,1-p*.27)
  }
  if(rad){
   for(let sign of [-1,1])saber(x,y,d,PI+sign*.89,47,8,sign*5,307)
  }else pincer(x+7,y,d,PI/2,1.16,true)
 }
 function crash(x,y,d){
  const u=R(d,-181,47),a=pulse(d,-180,-83,-33,113);
  const size=titan?1.21:.9;
  if(!under){
   at(x+52*(1-u),y-44*(1-u),a,()=>{
    for(let sign of (titan?[-1,1]:[-1])){
     g.save();g.translate(sign*11,0);
     g.beginPath();g.moveTo(21,-63);g.quadraticCurveTo(-29,-4,1,32);g.quadraticCurveTo(-11,-12,21,-63);
     ink(grad(0,-63,0,26,main+'00',main,white));
     g.beginPath();g.moveTo(16,-53);g.quadraticCurveTo(-27,-3,1,32);ink(white,1.24);
     g.restore()
    }
   },titan?.15:.47,size)
  }
  if(d<0)return;
  const q=C(d/(titan?762:554)),p=hurry(q),fade=pulse(q,0,.065,.61,1);
  if(!fade)return;
  at(x,ground,fade,()=>{
   const start=under?PI:0;
   for(let n=0;n<(titan?3:2);n++){
    const h=hurry((q-n*.098)*1.4);
    if(h<=0)continue;
    const r=8+74*h;
    oval(0,0,r,r*.21,alpha(n===0?light:main,(1-q)*.99),2.4-1.7*q,start,start+PI)
   }
   if(under){
    glow(0,-6,71,accent,(1-q)*.89);
    for(let n=0;n<15;n++){
     const a=TAU*n/15,dx=(52+21*prng(n+71))*cos(a)*p,dy=sin(a)*21*p;
     shape([0,0,dx*.44+7,dy*.32,dx*.71,dy*.56+2,dx,dy],n%2?edge:main,2.1-1.6*q);
     shape([0,0,dx*.44+7,dy*.32,dx*.71,dy*.56+2,dx,dy],white,.76)
    }
    for(let n=-4;n<=4;n++){
     const r=(31+42*prng(n+8))*pulse(q,0,.148,.163,.56);
     if(r<1)continue;
     const dx=n*10;
     shape([dx-9,0,dx*1.4,-r,dx+8,0],grad(0,-r,0,0,main+'26',gold,white));
    }
   }else{
    for(let n=0;n<(titan?21:12);n++){
     const dir=n%2?1:-1,drift=prng(n+27),z=prng(n+10),h=q*(1+drift*.54);
     const v=h<=1?4*h*(1-h):4*(h-1)*(1.56-h)*.28;
     const r=(18+53*drift)*p;
     at(dir*r,-v*(14+29*z),1,()=>{
      shape([-1,0,-.44,-.7,.71,-.82,1,.22,.17,.71],n%3?'#755442':edge);
      shape([-1,0,-.44,-.7,.71,-.82,0,-.12],n%3?'#e2b878':main);
      shape([-1,0,-.44,-.7,.71,-.82],white,.13)
     },dir*(n+q*6),(2+4.5*z)*(1-.55*q))
    }
   }
  },0,size)
 }
 g.save();g.lineJoin='round';g.lineCap='round';
 wake();
 const prep=pulse(t,first-401,first-238,first-145,first-34);
 if(i!==3&&i!==9){
  shine(fx,fy,prep,tap?.65:.9);
  if([4,5,8,10,14].includes(i))shine(rx,ry,.81*prep,.74)
 }
 for(const [n,beat] of hit.entries()){
  const d=t-beat;if(d< -335||d>816)continue;
  const anchor=sample(i,beat,rad),a=anchor.fx,b=anchor.fy;
  const x=mix(a,TX,.54),y=mix(b,TY,.58);
  let power=.86,bx=a,by=y;
  if(i===1){
   rim(a,b,d,1.14,-.19);by=b;power=.94
  }else if(i===3||i===5){
   const twin=i===5;
   by=twin?y:b;power=twin?.86:.54;
   jab(a,by,d,twin)
  }else if(slam){
   power=titan?1.24:.93;by=Math.max(y,122);
   crash(x,by,d)
  }else if(tap){
   power=.52;by=b;rim(a,b,d,.65,.31);signal(x,b,d)
  }else if(i===8){
   bx=TX;by=TY;power=n?.87:.66;
   if(rad){
    saber(TX,TY,d,n?3.96:2.32,57,10,n?-5:5,n?319:498);
    if(n&&!under)star(TX,TY,29,white,PI*.25,pulse(d,-12,34,83,184))
   }else{
    by+=n?8:-8;pincer(x,by,d,n?-.69:.64,n?1.29:1.08)
   }
  }else if(dash){
   power=.81;by=123;rim(a,by,d,.87,.31);skid(x,d)
  }else if(i===10){
   bx=TX;by=TY;split(TX,TY,d);power=.77
  }
  if(!under)star(a,b,9.5,white,.46,pulse(d,-44,-7,28,126));
  strike(bx,by,d,power*boost,n)
 }
 g.restore()
}

// Spartant's shell percussion, defensive moves and battle reactions.
// All effects are pure functions of the playhead. The two halves of a
// ripple straddle the actor or target rather than passing through the art.
function spartanSpells(g,s,under){
 const {i,t,rad,z,x,cx,cy,mx,my,fx,fy,rx,ry}=s;
 if(![2,7,11,12,13,16,17,18,19,20,21,22].includes(i))return;
 const white='#fffef5',gold='#ffcf53',jade='#0d9a79',mint='#6affcc',ivory='#fff1b3',
  trim=rad?'#ffce48':'#78ffca',light=rad?'#fff49e':'#d8ffed',
  hot=rad?'#ff463f':'#ff9831',chest=rad?'#ff9829':'#0ed297',shell='#07594c';
 const k=1+(z-1)*.72;
 const tint=(c,a)=>c+Math.round(C(a)*255).toString(16).padStart(2,'0');
 const fast=u=>1-(1-C(u))**3;
 function at(X,Y,a,fn,r=0,d=1){
  if(!(a>.002&&d>.002))return;
  g.save();g.globalAlpha*=C(a);g.translate(X,Y);if(r)g.rotate(r);if(d!==1)g.scale(d,d);
  fn();g.restore()
 }
 function ramp(x0,y0,x1,y1,...colors){
  const h=g.createLinearGradient(x0,y0,x1,y1);
  colors.forEach((c,j)=>h.addColorStop(j/(colors.length-1),c));return h
 }
 function ink(c,b,w){
  if(c){g.closePath();g.fillStyle=c;g.fill()}
  if(b&&w){g.strokeStyle=b;g.lineWidth=w;g.stroke()}
 }
 function path(p,c,b,w){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);ink(c,b,w)
 }
 const line=(p,b,w)=>path(p,null,b,w);
 function oval(X,Y,w,h,c,b=0,start=0,end=TAU,rot=0){
  if(!(w>0&&h>0))return;
  g.beginPath();g.ellipse(X,Y,w,h,rot,start,end);ink(b?null:c,c,b)
 }
 function glow(X,Y,r,c,a){
  if(!(r>.01&&a>.001))return;
  const h=g.createRadialGradient(X,Y,0,X,Y,r);
  h.addColorStop(0,tint(c,a));h.addColorStop(.29,tint(c,a*.69));h.addColorStop(1,tint(c,0));
  g.fillStyle=h;g.fillRect(X-r,Y-r,r*2,r*2)
 }
 function star(X,Y,r,c,a=1,th=0){
  at(X,Y,a,()=>path([0,-1,.12,-.14,.78,0,.12,.14,0,1,-.12,.14,-.78,0,-.12,-.14],c),th,r)
 }
 function spark(X,Y,q,r,th,c=trim){
  at(X,Y,1-R(q,.39,1),()=>{
   path([-r*.6,0,0,-r*.2,r,0,.2*r,.2*r],c);
   path([-r*.6,0,0,-r*.2,r,0],white)
  },th)
 }
 function flash(X,Y,age,r,c,d,count=14){
  if(age<0||age>468)return;
  const q=C(age/393);
  if(under){
   glow(X,Y,64*r,d,.8*(1-q));
   oval(X,Y,(5+48*fast(q))*r,(6+43*fast(q))*r,tint(c,.98*(1-q)),2.35);
   return
  }
  at(X,Y,1-R(age,38,151),()=>{
   const p=[];
   for(let j=0;j<20;j++){
    const th=TAU*j/20,w=j%2?8+prng(j)*2:16+prng(j)*17;
    p.push(w*cos(th),w*sin(th))
   }
   glow(0,0,35,c,.81);path(p,tint(d,.73),c,1.5);
   star(0,0,23,white,1,.31);star(0,0,15,white,1,-.31)
  },-.19+q,r*(.8+.29*R(age,0,42)));
  for(let j=0;j<count;j++){
   const u=C(age/(237+222*prng(j+51))),th=(j+prng(j+22)*.51)*TAU/count;
   if(u>=1)continue;
   const len=r*(10+fast(u)*(32+prng(j+7)*19)),v=X+len*cos(th),w=Y+.84*len*sin(th)+15*u*u;
   spark(v,w,u,r*(12-6*u),th+u*.3,j%3?c:d)
  }
 }
 function floorWave(X,u,w,c,a=1){
  if(!(u>0&&u<1))return;
  const th=under?PI:0,r=11+w*fast(u);
  oval(X,ground,r,r*.158,tint(c,a*(1-u)),1.89,th,th+PI);
  oval(X,ground,r*.84,r*.124,tint(white,a*(1-u)**2),1.04,th+.12,th+PI-.12)
 }
 // The raised gold V is the same inlay as the plates on the character.
 function crest(U,V,a,r,c=gold,angle=0){
  at(U,V,a,()=>{
   path([-10,-7,0,-1,10,-7,7,0,0,6,-7,0],c,white,.74);
   path([-10,-7,0,-1,10,-7,0,1],white)
  },angle,r)
 }
 function ring(U,V,h,th,a,c,d,w=1.6,lean=.1){
  const from=under?-PI*.5:PI*.5;
  at(U,V,a,()=>{
   const ww=h*.31;
   oval(0,0,ww,h,tint(d,.37),w*3,from,from+PI);
   oval(0,0,ww,h,c,w,from,from+PI);
   oval(0,0,ww*.91,h*.91,white,.74,from+.21,from+PI-.21);
   for(let n=0;n<4;n++){
    const v=from+PI*((n+th)%4)/4;
    star(ww*cos(v),h*sin(v),2.05+.07*h,white,.93,v)
   }
  },lean)
 }
 function prime(release,index){
  const age=t-release,a=pulse(age,-237,-42,4,99);
  if(a<=.002)return;
  const b=R(age,-231,-13),p=sample(i,Math.min(t,release),rad);
  for(let [n,[U,V]] of [[p.fx,p.fy],[p.rx,p.ry]].entries()){
   const m=1-(i===11&&index!==n?.68:0),c=n?gold:trim;
   if(under){glow(U,V,35*z,c,a*.8*m);continue}
   at(U,V,a*m,()=>{
    glow(0,0,19,c,.67);star(0,0,15*b,white,1,.18+t*.003);
    for(let j=0;j<5;j++){
     const th=TAU*j/5+b*1.2,r=(1-b)*18+5;
     spark(r*cos(th),r*sin(th),b*.7,5.8,th,c)
    }
    oval(0,0,5+12*(1-b),6+15*(1-b),c,1.35,0,TAU,n?-.4:.4)
   },0,z)
  }
 }
 // Signal returns in small V-shaped glints. Its endpoint follows the chest
 // through every held drawing, even if the player jumps directly to a cue.
 function returnSignal(hit,drain){
  if(under)return;
  const dt=t-hit;
  for(let j=0;j<(drain?4:3);j++){
   const q=C((dt-40-j*61)/(drain?461:395)),a=pulse(q,0,.1,.91,1);
   if(!a)continue;
   const c=drain?hot:mint,H=(drain?46:32)+j*7;
   const pt=v=>[mix(TX,mx,v),mix(TY,my,v)-H*sin(PI*v)];
   const p=[];for(let n=0;n<13;n++)p.push(...pt(C(q-n*.014)));
   line(p,tint(c,a*.3),4.19);line(p,tint(c,a),1.58);
   const [U,V]=pt(q);
   glow(U,V,9,c,a*.89);
   crest(U,V,a,.55,c,-PI*.5-.84*cos(PI*q))
  }
  const a=pulse(dt,391,486,657,883);
  glow(mx,my,22,drain?gold:mint,.85*a);star(mx,my,13,white,a,t*.003)
 }
 // A pair of chitin leaves travels rim-first. Thin coaxial pressure rings
 // follow the scale of the whirling shell rather than moving in lockstep.
 function chitin(p,age){
  const v=C(age/235),a=pulse(age,0,32,231,357);
  if(!a)return;
  const U=mix(p.fx,TX,v),V=mix(p.fy,TY,v)-7*sin(PI*v);
  ring(U+7,V,10+22*v,age*.006,a,trim,chest,1.68,.07);
  if(under)return;
  at(U,V,a,()=>{
   glow(0,0,36,trim,.71);
   for(const d of [-1,1]){
    g.save();g.scale(1,d);
    path([0,-1,27,-5,52,-16,23,-13,7,-8],ramp(0,0,52,0,trim,tint(trim,0)));
    g.beginPath();g.moveTo(-10,-.7);g.quadraticCurveTo(-10,-18,13,-26);
    g.quadraticCurveTo(1,-17,15,-6);g.lineTo(3,-.7);
    ink(ramp(-7,-18,11,-7,light,jade,shell),trim,1.19);
    line([-7,-5,-4,-13,4,-13],gold,2.27);
    line([-9,-7,-7,-12,-2,-18,6,-23],white,1.22);
    g.restore()
   }
   star(-6,0,9,white,1,age*.005)
  },.04*cos(age*.015),(.5+.52*R(age,0,195))*k)
 }
 function sound(p,age,j){
  const pair=i===11,srcX=pair&&j?p.rx:p.fx,srcY=pair&&j?p.ry:p.fy;
  const dstY=TY+(pair?(j?10:-10):0);
  const bend=pair?(j?15:-19):-5;
  for(let n=0;n<(pair?2:4);n++){
   const d=age-n*(pair?38:55),v=C(d/235),q=C((d-235)/234);
   const a=pulse(d,0,30,218,425);if(!a)continue;
   const X=mix(srcX,TX,v)-21*fast(q),Y=mix(srcY,dstY,v)+bend*sin(v*PI);
   const c=pair?(j?gold:trim):n%2?mint:trim;
   const h=((pair?6:8)+v*(pair?11:22)+q*13)*(1-.11*n);
   ring(X,Y,h,d*.008,a,c,n%2?jade:chest,n?1.79:2.6,-.13*cos(PI*v));
   if(under||n)continue;
   glow(X,Y,17,c,.63*a);
   if(pair){
    for(let side of [-1,1]){
     const trail=[];
     for(let l=0;l<=12;l++){
      const f=C(v-l*.021);
      trail.push(mix(srcX,TX,f),mix(srcY,dstY,f)+sin(PI*f)*bend+6*sin(l*.66)*side)
     }
     line(trail,tint(c,a),1.31)
    }
    crest(X,Y,a,.74,c,PI*.5)
   }else star(X,Y,7,white,a,d*.003)
  }
 }
 function call(p,age){
  const a=pulse(age,-10,34,223,405),v=C(age/235);
  if(!a)return;
  const U=mix(p.fx,TX,v),V=mix(p.fy,TY,v),h=8+v*33;
  if(under){
   const fan=ramp(U,0,p.fx+1,0,tint(hot,.51),tint(gold,.08));
   path([U,V-h,p.fx+6,p.fy-4,p.fx+6,p.fy+4,U,V+h],fan);
  }
  for(let j=0;j<3;j++){
   const c=j===1?trim:hot,k=1-.26*j;
   ring(mix(p.fx,U,k),mix(p.fy,V,k),h*k,age*.006,a,c,gold,2.35,.04)
  }
  if(under)return;
  for(let n=-1;n<2;n++){
   const wave=[];
   for(let j=0;j<=38;j++){
    const f=j/38,w=sin(PI*f)*sin(f*PI*6-age*.054)*h*.37;
    wave.push(mix(p.fx,U,f),mix(p.fy,V,f)+w*n+n*.36*h*f)
   }
   line(wave,tint(hot,a*.5),3.9);line(wave,tint(n===0?white:gold,a),1.39)
  }
 }
 function breakPlates(dt){
  if(under||dt< -95||dt>520)return;
  const a=pulse(dt,-95,-30,109,457),q=C(dt/489);
  for(let j=0;j<6;j++){
   const th=PI*j/3,b=th+PI/3,mid=th+PI/6;
   const U=TX+cos(mid)*34*fast(q),V=TY+sin(mid)*24*fast(q)+31*q*q;
   at(U,V,a,()=>{
    const v=[0,1,13*cos(th+.26),14*sin(th+.26),21*cos(th),29*sin(th),21*cos(b),29*sin(b),7*cos(b+.36),11*sin(b+.36)];
    path(v,tint('#672942',.57),hot,.94);line(v.slice(4,8),ivory,1.71)
   },q*(j%2?1:-1)*1.92,1-.48*q)
  }
 }
 function pulses(){
  for(const [j,hit] of beats[i].entries()){
   const release=hit-235,age=t-release,dt=t-hit;
   if(age< -240||dt>927)continue;
   prime(release,j);
   const p=sample(i,release,rad);
   if(i===2)chitin(p,age);
   if(i===7||i===11)sound(p,age,j);
   if(i===13){call(p,age);breakPlates(dt)}
   if(i===7||i===13)returnSignal(hit,i===13);
   flash(TX,TY+(i===11?(j?10:-10):0),dt,i===13?1.14:i===11?.68:i===7?.72:.91,i===13?ivory:light,i===13?hot:i===7?jade:chest)
  }
 }
 // These two mirrored leaves form a hovering extension of Spartant's own
 // shell. The shield closes on the metal cue and absorbs hits at the rim.
 function halfPlate(side,join,blink){
  g.save();g.translate(side*15*(1-join),side*12*(1-join));g.scale(side,1);
  g.beginPath();g.moveTo(0,-36);g.lineTo(20,-25);g.quadraticCurveTo(23,13,0,43);
  g.lineTo(0,16);g.lineTo(side*3,7);g.lineTo(-side*3,-3);g.lineTo(0,-13);
  ink(ramp(0,-36,10,43,tint(light,.7),tint(jade,.8),tint(shell,.87)),trim,1.88);
  path([2,-27,16,-20,11,6,0,25,0,16,side*3,7,-side*3,-3,0,-13],tint(jade,.49));
  g.beginPath();g.moveTo(0,-36);g.lineTo(20,-25);g.quadraticCurveTo(23,13,0,43);
  g.quadraticCurveTo(18,12,16,-22);g.lineTo(0,-31);
  ink(ramp(0,-36,0,43,white,trim,gold,white),light,.89);
  g.beginPath();g.moveTo(0,-41);g.lineTo(24,-28);g.quadraticCurveTo(26,11,3,44);
  ink(null,tint(trim,.77),1.07);
  path([0,5,18,-9,17,2,0,13],gold,ivory,.92);
  line([0,5,17,-8],white,1.21);
  line([1,-16,0,-30,12,-23],light,1.26);
  if(blink>.01)glow(4,4,25,white,blink*.82);
  g.restore()
 }
 function strike(U,V,beat,weight){
  const dt=t-beat,a=pulse(dt,-170,-87,-9,49),u=C(1+dt/170);
  if(!under&&a){
   for(let j=-2;j<=2;j++){
    const X=U-(1-u)*(87-prng(j+34)*39),Y=V+6*j;
    at(X,Y,a,()=>{
     path([0,0,-6,-1.34,j?-39:-54,0,-6,1.34],j?hot:gold);
     line([-2,0,-27,0],white,.71)
    },.046+j*.053)
   }
  }
  flash(U,V,dt,weight,ivory,'#ff7e36',17)
 }
 function defence(){
  const blocked=i===22,heal=i===12,fort=i===21;
  const fade=blocked?1-R(t,954,1252):pulse(t,298,589,fort?1092:heal?1346:1388,fort?1476:heal?1687:1726);
  const recoil=blocked?pulse(t,475,524,573,761):0;
  const join=blocked?1:R(t,393,660),blink=blocked?recoil:pulse(t,603,672,704,863);
  const U=x-(48-5*recoil)*k,V=ground-48*k;
  if(fade){
   if(under){
    glow(U,V,62*k,trim,.4*fade);
    oval(x,ground,61*k*fade,10*fade,tint(trim,.78*fade),1.44);
    for(let j=0;j<3;j++){
     const a=TAU*j/3+t*.001;
     oval(x,ground,(65+6*blink)*k,11*k,tint(light,.91*fade),1.58,a,a+.81)
    }
   }else{
    at(U,V,fade,()=>{
     g.scale(1-.19*recoil,.71+.29*fade);
     for(let side of [-1,1])halfPlate(side,join,blink);
     star(0,7,24,white,blink,.08);
     if(join>.98){
      const u=(t-660)/614;
      if(u>0&&u<1)star(-16+16*u,28-61*u,10,white,sin(PI*u),.26);
      const f=(t%806)/806;
      oval(8,1,36+f*13,48+f*4,tint(trim,(1-f)*.84),1.44,2.22,4.11)
     }
    },.088*recoil,k);
    if(!blocked){
     const a=pulse(t,299,594,664,837);
     for(let [n,[A,B]] of [[fx,fy],[rx,ry]].entries()){
      const b=R(t,452,666);
      const X=mix(A,U,b),Y=mix(B,V,b)+sin(b*PI)*(n?18:-18);
      glow(X,Y,14,trim,a*.61);star(X,Y,9,white,a,t*.003)
     }
    }
   }
  }
  if(blocked){
   const Q=sample(22,480,rad);
   strike(Q.x-66*k,V,480,.83);
   floorWave(Q.x,C((t-484)/466),41*k,trim);
   return
  }
  floorWave(x,C((t-605)/534),55*k,trim);
  if(heal)restore(798,true);
  if(fort)fortify()
 }
 function fortify(){
  const a=pulse(t,497,668,1052,1446);
  if(!a)return;
  if(under){
   for(let j=-2;j<3;j++){
    const offset=abs(j)*57,u=R(t,532+offset,750+offset),h=(94-abs(j)*12)*u*k;
    at(x+j*27*k,149,a*u,()=>{
     path([-15,0,-15,-h*.84,0,-h,15,-h*.84,15,0],ramp(0,0,0,-h,tint(jade,.24),tint(shell,.77),tint(trim,.65)),trim,1.28);
     line([-13,-h*.82,0,-h*.96,13,-h*.82],light,1.26);
     if(j)crest(0,-h*.72,.93,.84)
    })
   }
  }else{
   for(let j=0;j<3;j++){
    const q=C((t-684-84*j)/535),p=a*sin(PI*q);
    const X=x+47*k,Y=149-q*64*k;
    glow(X,Y,15,trim,.52*p);crest(X,Y,p,.86,trim,PI)
   }
  }
 }
 function plus(X,Y,a,r){
  at(X,Y,a,()=>{
   glow(0,0,12,mint,.86);
   path([-2,-6,2,-6,2,-2,6,-2,6,2,2,2,2,6,-2,6,-2,2,-6,2,-6,-2,-2,-2],white,jade,.93)
  },0,r)
 }
 function restore(start,lock=false){
  const dt=t-start,a=pulse(dt,-283,-12,lock?564:669,lock?954:1121);
  if(!a)return;
  if(under)glow(cx,cy,78*z,mint,.43*a);
  for(let j=0;j<3;j++)floorWave(x,C((dt+247-j*204)/756),49*k,mint);
  for(let j=0;j<2;j++){
   const p=C((dt+221-207*j)/935),b=a*sin(PI*p);
   if(!b)continue;
   const th=(under?PI:0),path=[];
   for(let n=0;n<=26;n++){
    const h=th+PI*n/26;
    path.push(x+51*k*cos(h),146-p*95*k+10*k*sin(h)+8*k*cos(h))
   }
   line(path,tint(jade,b*.66),3.3);line(path,tint(mint,b),1.44);
   const idx=2*Math.floor(((t/472+.51*j)%1)*26);star(path[idx],path[idx+1],6.7,white,b)
  }
  if(under)return;
  for(let j=0;j<14;j++){
   const q=C((dt+200-j*56)/(514+221*prng(j+26)));
   if(!q||q>=1)continue;
   const U=x+(lock&&j%4!==1?1:j%2?1:-1)*(31+prng(j+6)*31+5*sin(j+q*4))*k,V=144-(68+39*prng(j+17))*k*q;
   if(j%4)plus(U,V,a*sin(PI*q),.57+.55*prng(j));
   else star(U,V,6,mint,a*sin(PI*q),q+j)
  }
  const b=pulse(dt,-91,42,248,539),U=cx+(lock?12*k:0),V=cy+9*k;
  at(U,V,b,()=>{
   glow(0,0,27,mint,.87);
   path([-10,-8,0,-13,10,-8,9,4,0,13,-9,4],tint(shell,.73),mint,1.47);
   plus(0,-.42,1,1.19);star(9,-7,5,white,.84)
  },0,k*(.52+b*.48))
 }
 function dust(beat,size){
  const origin=sample(i,beat,rad),q=C((t-beat)/511);
  if(!q||q>=1)return;
  const b=sin(PI*q);
  for(let j=0;j<19;j++){
   if((j%3===0)!==under)continue;
   const dir=j%2?1:-1,u=C(q*1.21-.2*prng(j)),p=sin(PI*u);
   const U=origin.x+dir*(22+fast(u)*(23+27*prng(j+21)))*size*k;
   const V=ground-(3+17*prng(j+56))*p;
   if(under)glow(U,V,17*size,'#d39c67',b*.27);
   else if(j%4===1)oval(U,V,9*p,4*p,tint('#eacc8e',.28*(1-u)));
   else spark(U,V,u,p*5,dir*q*3.7,tint('#bf7c48',.9))
  }
 }
 function reaction(){
  const down=i===20,beat=down?320:400,origin=sample(i,beat,rad);
  strike(origin.cx-20*z,origin.cy,beat,down?1.06:.89);
  const dt=t-beat;
  if(!under&&dt>=0){
   for(let j=0;j<(down?18:10);j++){
    const u=C((dt-27*j)/(427+prng(j+6)*266));
    if(u<=0)continue;
    const a=down?1-R(t,1614+j*36,2156+j*32):1-R(u,.53,1);
    const U=origin.x+(j%2?1:-1)*(14+sin(u*PI/2)*(16+prng(j)*54))*k;
    const V=mix(origin.cy+15*prng(17+j),ground+4*prng(51+j),u)-(24+prng(j+31)*29)*sin(PI*u);
    const flip=j%2?1:-1;
    at(U,V,a,()=>{
     path([-3,1,-1,-2,4,-1,1,1.7],j%3?jade:hot,light,.42);
     path([-3,1,-1,-2,4,-1],j%3?trim:gold)
    },flip*u*7+j,.53+prng(j+17)*.66)
   }
  }
  if(!down){dust(773,.64);return}
  dust(1280,.94);
  const b=pulse(t,1225,1303,1348,1568);
  if(under)return;
  for(let [n,[U,V]]of [[fx,fy],[rx,ry]].entries()){
   const f=b*.74+pulse(t,1514+n*68,1641+n*68,1660+n*68,1833+n*68)*.4;
   glow(U,V,13,trim,f*.74);star(U,V,8,white,f)
  }
 }
 // A pair of gold laurel branches grows behind the salute, followed by
 // individual leaf glints on the bell and on each of the two chime cues.
 function victory(){
  const a=pulse(t,417,718,2466,3019);
  if(!a)return;
  if(under){
   glow(x,92,95*k,gold,.52*a);
   for(let j=0;j<16;j++){
    const th=TAU*j/16+.12*sin(t*.002);
    at(x,95,a,()=>path([0,4,-7,44,0,j%2?82:64,7,44],ramp(0,0,0,83,tint(gold,.41),tint(gold,0))),th,k)
   }
   for(let side of [-1,1]){
    const point=u=>[x+side*k*(23+57*sin(u*2.09)),147-k*(13*u+78*(1-cos(u*1.57)))];
    const grow=R(t,522,1261),stem=[];
    for(let j=0;j<=25;j++)stem.push(...point(grow*j/25));
    line(stem,tint(gold,a),1.98);
    for(let j=1;j<=11;j++){
     const u=j/11,b=R(grow,u-.12,u);
     if(!b)continue;
     const [X,Y]=point(u);
     const angle=Math.atan2(-13-122*sin(u*1.57),side*119*cos(u*2.09));
     for(let h of [-1,1])at(X,Y,a*b,()=>{
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(3,-6,16,-1);g.quadraticCurveTo(10,5,0,0);
      ink(ramp(0,1,15,-1,hot,gold,ivory),gold,.52);
      line([0,0,11,-.76],ivory,.72)
     },angle+h*.61,b*(.79+.21*sin(u*PI)))
    }
    const peak=point(grow);
    star(...peak,9,white,a*grow,.31)
   }
  }
  floorWave(x,C((t-601)/782),60*k,gold);
  for(let j=0;j<35;j++){
   if((j%3===0)!==under)continue;
   const q=C((t-624-1370*prng(j+53))/(659+312*prng(j+71)));
   if(q<=0||q>=1)continue;
   const X=x+(j%2?1:-1)*(28+prng(j+6)*62+9*sin(q*5+j))*k;
   const Y=130+23*q-(53+prng(j+33)*71)*sin(PI*q);
   if(j%3)star(X,Y,4+prng(j)*6,j%2?gold:white,a*sin(PI*q),q*3+j);
   else spark(X,Y,q,6*sin(PI*q),q*5+j,trim)
  }
  if(!under)for(const [j,[U,V]]of [[fx,fy],[rx,ry]].entries()){
   const b=pulse(t,574,652,735,943)+pulse(t,1231+539*j,1348+539*j,1467+539*j,1771+539*j);
   glow(U,V,20*k,gold,b*.8);star(U,V,14*k,white,b,t*.003)
  }
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 if([2,7,11,13].includes(i))pulses();
 else if([12,16,21,22].includes(i))defence();
 else if(i===18)restore(660);
 else if(i===19)victory();
 else reaction();
 g.restore()
}

function bronzeInk(g){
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
 const {t,rad}=s,{tint,grad,path,at,star,glow}=bronzeInk(g);
 const sun=rad?'#ffb236':'#ffdb86',crest=rad?'#ff6845':'#76ffce';
 const advance=R(t,1720,2460),pan=R(t,640,3174),clear=R(t,2955,3714);
 const rush=pulse(t,1718,2082,2463,2844);
 const kick=beats[15].reduce((v,h,j)=>v+Math.exp(-Math.max(0,t-h)/52)*R(t,h-5,h+13)*(j===0?1.1:.67)*cos((t-h)*.085),0);
 g.save();
 // The colonnade moves behind both battlers. The floor is fixed at the
 // contact line to keep the weight on Spartant's planted foot.
 const off=-23+8*pan+12*advance-6*clear;
 g.drawImage(images.sky,off+kick*2,-9+rush*3+kick*1.4,394,222);
 g.fillStyle=grad(0,0,0,187,'#2a152021','#28153194','#160f20aa','#130d1e47');g.fillRect(0,0,360,200);
 glow(182+off,56,122,sun,.22+Math.abs(kick)*.12);
 for(let j=0;j<65;j++){
  const k=prng(j*8),d=prng(j*13),y=166-((prng(j+88)*202+t*(.012+d*.008))%193);
  const x=(prng(j+37)*415+416+pan*16-(.014+k*.005)*t-advance*145*(.7+k))%415-24;
  const w=.4+k*.78;
  at(x,y,(.44+sin(t*.004+j)*.29)*(1-.4*rush),()=>{
    path([-w,0,.3,-w,3*rush+w,0,.5,w],j%6?sun:crest);
    if(j%13===0)star(0,0,2.4,crest,.82,t*.002)
  })
 }
 if(rush){
  for(let j=0;j<33;j++){
    const yy=prng(j+1)*172+5,r=.5+prng(j*3)*.7,u=(t*.0027+prng(j))%1;
    const x=397-510*u,k=55+95*prng(j*4);
    path([x,yy,x+k,yy-.2-r,x+k+52,yy,x+k,yy+.2],grad(x,yy,x+k,yy,tint(sun,0),tint(j%3?sun:crest,rush*.59),tint(sun,0)))
  }
 }
 g.restore()
}
function phalanx(g,s,under){
 const {t,x,y,z,cx,cy,fx,fy,rx,ry,mx,my,rad}=s;
 if(t<268||t>4045)return;
 const {tint,grad,star,path,ink,at,oval,glow}=bronzeInk(g);
 const light=rad?'#fff5bd':'#c8fff2',main=rad?'#ffce41':'#3dffd3',shade=rad?'#b53919':'#077262',
       hot=rad?'#ff5a32':'#ffae41',gold='#ffcf56',white='#fffff7',slate='#153344',jade='#1aac7a',cream='#fff0c2';
 g.save();g.lineCap='round';g.lineJoin='round';
 // Two separately moving leaves form one curved escutcheon. Keep the gold
 // chevron and the central seam visible at the lower mobile resolution.
 function plate(px,py,scale,a,space,shine){
  at(px,py,a,()=>{
   glow(0,0,54,main,.38);
   for(const dir of [-1,1]){
    g.save();g.scale(dir,1);g.translate(space,0);
    g.beginPath();g.moveTo(.6,-38);g.quadraticCurveTo(13,-33,30,-30);
    g.bezierCurveTo(34,8,26,24,.6,40);g.closePath();
    ink(grad(4,-31,22,38,'#148f76b9','#132e3cd9','#067767e1'),rad?gold:cream,2.35);
    g.beginPath();g.moveTo(4,-31);g.lineTo(26,-25);g.quadraticCurveTo(27,17,4,31);g.closePath();
    ink(null,main,1);
    path([1,-1,27,-16,26,-8,1,12],grad(1,0,28,-12,white,gold,hot),cream,.64);
    path([1,0,26,-15,19,-8,1,4],cream);
    path([1,-37,29,-29,27,-23,1,-29],tint(light,.34));
    g.beginPath();g.moveTo(6,25);g.quadraticCurveTo(21,15,23,1);ink(null,tint(main,.73),1.13);
    for(let j=0;j<3;j++)oval(20-4*j,5+j*6,1.2,1.2,cream);
    g.restore()
   }
   const q=1-C(space/10);
   star(0,5,10*shine*q,white,q,.27);star(1,-36,11*shine,main,1,.36);
   glow(0,3,32,main,shine*q*.42)
  },-.058,scale)
 }
 function ring(xx,yy,r,u,c,a=1){
   if(u<=0||u>=1)return;
   const ang=under?PI:0,dist=(1-(1-u)**3)*r;
   at(xx,yy,a*(1-u),()=>{
    oval(0,0,dist,dist*.18,c,1.7,ang,ang+PI);
    oval(0,0,dist*.82,dist*.145,white,.91,ang+.32,ang+PI-.32)
   })
 }
 function wreath(px,py,r,u,a){
  if(!under||a<=0)return;
  for(const d of [-1,1])at(px,py,a,()=>{
   g.scale(d,1);
   const q=R(u,0,1);
   oval(0,0,r,r,gold,1.1,PI/2-q*2.47,PI/2);
   for(let j=0;j<11;j++){
    const th=PI*.5-j*.214-.156,v=C(u*13-j);
    at(r*cos(th),r*sin(th),v,()=>{
     path([0,0,1,-4,10,-10,8,-4],grad(0,0,8,-9,hot,gold,white));
     path([0,0,-4,-5,-4,-11,-1,-7],grad(0,0,0,-11,gold,cream))
    },th,v)
   }
  })
 }
 const lock=pulse(t,309,729,1326,1641),finish=pulse(t,3305,3596,3798,4002);
 const centre=x-47*z;
 if(under&&(lock||finish)){
  const a=lock||finish;
  glow(x,cy,82*z,main,a*.46);
  const q=lock?R(t,410,918):R(t,3280,3627);
  wreath(x,cy,58*z,q,a*.94);
  for(let j=0;j<16;j++){
   const th=j*TAU/16,k=45+20*prng(j+94);
   star(x+k*z*cos(th),cy+k*z*sin(th),2.1+3*prng(j+15),j%2?white:gold,(.5+.43*sin(j+t*.013))*a,th)
  }
 }
 if(!under&&(lock||finish)){
   const k=lock?R(t,462,813):R(t,3300,3570),a=lock||finish;
   plate(centre,ground-43*z,.93*z,a*.95,(1-k)*21,.4+.6*sin(t*.014)**2);
   for(let j=0;j<2;j++){
    const f=j?[rx,ry]:[fx,fy];star(f[0],f[1],7,light,a,t*.005);glow(f[0],f[1],14,main,a*.63)
   }
 }
 for(const h of [365,601,818,3567])ring(x,ground,64*z,C((t-h)/508),h===818?gold:main);
 // A receding line of shield bearers closes ranks just before the charge.
 // Each draws an earlier step so the footfalls travel down the formation.
 const flight=pulse(t,1475,1862,2327,2635);
 if(under&&flight){
  for(let n=3;n>=1;n--){
   const run=R(t,1860+n*27,2398+n*32),d=n*27+9;
   const a=sample(15,t-30*n,rad),k=1-n*.128;
   const q=Math.min(340-(3-n)*26,a.x+d+run*n*8);
   at(q,ground-7*n,flight*(.8-n*.107),()=>{
    g.scale(k,k);
    oval(0,0,40,6,tint(main,.5),1.32);
    glow(0,-45,60,main,.65);
    const p=(t<1976)?(rad?atlas.rad:atlas.std)[26]:a.p;
    paintPose(g,{p,x:0,y:0});
    g.globalCompositeOperation='lighter';
    glow(3,-37,52,main,.58);
    star(-20,-45,9,cream,1,t*.005+jitter(n))
   })
  }
 }
 function jitter(n){return n*1.26}
 const stream=pulse(t,1876,2104,2334,2528);
 if(stream&&under){
   at(x,cy,stream,()=>{
    for(let j=0;j<16;j++){
     const yy=-46+6.3*j,d=75+prng(j+74)*97,xx=prng(j*13)*45;
     const c=j%3?main:hot;
     path([xx-5,yy,xx+22,yy-2,d,yy,xx+26,yy+2],grad(xx,0,d,0,white,c,tint(c,0)));
    }
   });
   for(let j=0;j<18;j++){
    const u=C((t-1801-27*j)/358),y=ground-4*u*(1-u)*prng(j)*11;
    if(u===0||u===1)continue;
    at(sample(15,1801+27*j,rad).x+12+22*u,y,(1-u)*stream,()=>{
     oval(0,0,12*u+2,3+u*5,tint('#ffb878',.53));star(3,0,3,cream,1,u)
    })
   }
 }
 // Contact one: a solid, forward-facing shield strike. Contacts two and
 // three have a closed pincer or an elongated silver cutting edge.
 function sweep(x,y,u,ang,life,polarity){
   const f=R(u,-102,54),b=R(u,13,life),a=pulse(u,-105,-44,49,life);
   if(!a||b>=f)return;
   at(x,y,a,()=>{
    function edge(w,rev=false){
     const pts=[];
     for(let j=0;j<=28;j++){
      const v=rev?1-j/28:j/28,k=mix(b,f,v),q=k*2-1;
      pts.push(q*(rad?78:63),q*q*polarity*(rad?18:31)+w*Math.sqrt(Math.max(0,sin(PI*k)*sin(PI*v))))
     }
     return pts
    }
    function strip(lo,hi,c){path([...edge(lo),...edge(hi,true)],c)}
    if(under){strip(-15,15,tint(hot,.5));return}
    strip(-11,11,grad(-62,0,62,0,shade,main,hot,cream));
    strip(-9,3,grad(-62,0,62,0,main,light,white,main));
    strip(-6,-2,white);
    if(rad){
     strip(-3,3,grad(-43,0,45,0,'#a9faff','#eaf2ff','#8ca8eb',white));
     path(edge(8),null,hot,2.24)
    }else{
     const hinge=polarity*(1-R(u,-79,45))*26;
     g.save();g.translate(5,hinge);
     strip(10,14,main);path(edge(9),null,white,1.2);g.restore()
    }
    path(edge(-11),null,white,1.06);
    star((2*f-1)*54,polarity*(f-.5)**2*73,8,white,.94,.56)
   },ang)
 }
 for(const [n,h] of beats[15].entries()){
  const dt=t-h,last=n===2;
  if(dt< -211||dt>732)continue;
  const atHit=sample(15,h,rad);
  const hx=mix(atHit.fx,TX,.73)-n*2,hy=mix(atHit.fy,TY,.77);
  const spark=pulse(dt,-7,29,56,last?227:168),approach=pulse(dt,-174,-70,-22,99);
  const elapsed=C(dt/(last?588:380)),pop=1-(1-elapsed)**3;
  if(approach&&!under){
   glow(fx,fy,24,main,.91*approach);star(fx,fy,10,white,approach,t*.009)
  }
  if(n===0){
   if(!under){
    const a=pulse(dt,-143,-51,14,182);
    const v=R(dt,-134,105);
    at(hx+41-48*v,hy,a,()=>{
      const r=25+24*v;
      glow(0,0,r,main,.54);
      oval(0,0,r*.43,r,main,4);oval(0,0,r*.38,r*.97,white,1.3);
      for(const dir of [1,-1])path([-4,0,16,dir*23,13,dir*12,6,0],gold)
    },.16)
   }
   ring(hx,ground,81,elapsed,main);
  }else{
   sweep(hx,hy,dt,n===1?2.33:3.92,n===1?475:361,n===1?1:-1);
   if(last)ring(hx,ground,88,elapsed,gold)
  }
  if(under&&spark){
   glow(hx,hy,90,main,.73*spark);
   for(let j=0;j<12;j++){
    const angle=j*TAU/12;
    at(hx,hy,spark,()=>{
     const len=23+45*prng(j+56);
     path([0,-7,14,-4,len+12,0,0,5],grad(0,0,len,0,white,hot,tint(main,0)))
    },angle+n)
   }
  }
  if(!under&&dt>=0&&elapsed<1){
   glow(hx,hy,33,light,spark*.76);
   star(hx,hy,(last?44:28)*spark,white,spark,PI*.25);star(hx,hy,17*spark,main,spark,.04);
   for(let j=0;j<(last?29:17);j++){
    const th=j*2.4+.261*n;
    const r=(last?93:67)*(.46+.54*prng(22+j*n+4*j))*pop;
    const xx=hx+cos(th)*r,yy=hy+.72*sin(th)*r+elapsed**2*48;
    if(yy>161)continue;
    at(xx,yy,(1-elapsed)*.99,()=>{
     path([-6,0,0,-1.45,4,0,0,1.47],j%4?gold:main);
     path([-6,0,0,-1.45,4,0],white)
    },th+elapsed*3,.61+prng(j*7))
   }
  }
 }
 g.restore()
}

function effects(g,s,under){
 g.save();
 if(s.i===15)phalanx(g,s,under);
 else{spartanMelee(g,s,under);spartanSpells(g,s,under)}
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
 const trailing=[5,6,7,9,10,11,14,15,18,20,22,34,35].includes(k);
 const groundX=x+p.width*(trailing?.092:-.017);
 shadow(g,groundX,Math.min(61*z,p.width*.56)-lift*.36,.94-lift*.015);
 if(!clean&&((i===9&&t>=416&&t<720)||(i===4&&t>=446&&t<672)||(i===14&&t>=379&&t<680)||(i===15&&t>1970&&t<2370))){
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
 const ac=i===15?pulse(t,241,807,3593,4079):0;
 if(ac>.0001){g.save();g.globalAlpha=ac;arena(g,s);g.restore()}
}
return {X,ground,actions,sample:liveSample,drawBody,effects,scenery};
});
