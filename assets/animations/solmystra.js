// Solmystra • Standard and Radiant battle animation
window.ScanbornRemakes.register('Solmystra', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={
 std:[
  {"name":"hover","threshold":128,"src":"std1","rad":false,"rect":[247,5,193,341],"pivot":[42.849999999999994,143.86],"size":0.27627627627627627,"pitch":0.372972972972973,"edge":[-14.489999999999998,-38.64,54.510000000000005,53.35999999999999],"head":[1.3800000000000063,-17.480000000000004]},
  {"name":"breathe","threshold":128,"src":"std1","rad":false,"rect":[445,5,196,340],"pivot":[41.60000000000002,143.44],"size":0.27710843373493976,"pitch":0.3723404255319149,"edge":[-14.000000000000007,-38.64,55.999999999999986,53.36],"head":[2.0999999999999948,-17.48]},
  {"name":"blink","threshold":128,"src":"std1","rad":false,"rect":[851,5,203,330],"pivot":[46.89999999999998,139.24],"size":0.2857142857142857,"pitch":0.3641025641025641,"edge":[-15.61999999999999,-38.64,55.38,53.35999999999999],"head":[2.1300000000000083,-17.48]},
  {"name":"turn","threshold":128,"src":"std1","rad":false,"rect":[646,5,200,336],"pivot":[46.24000000000001,145.04],"size":0.2804878048780488,"pitch":0.3645833333333333,"edge":[-15.400000000000002,-39.56,54.599999999999994,52.440000000000005],"head":[2.0999999999999965,-18.4]},
  {"name":"gather","threshold":128,"src":"std1","rad":false,"rect":[5,355,174,329],"pivot":[73.72,145.24],"size":0.2803738317757009,"pitch":0.3313253012048193,"edge":[-23.1,-39.6,31.900000000000002,50.39999999999999],"head":[-7.700000000000004,-11.700000000000005]},
  {"name":"expand","threshold":128,"src":"std1","rad":false,"rect":[651,355,232,326],"pivot":[37.60000000000002,105.75999999999999],"size":0.2830188679245283,"pitch":0.3482142857142857,"edge":[-11.700000000000008,-28.799999999999997,66.29999999999998,61.2],"head":[14.81999999999998,-13.499999999999996]},
  {"name":"recoil","threshold":128,"src":"std1","rad":false,"rect":[463,355,183,327],"pivot":[46,106.07999999999998],"size":0.2727272727272727,"pitch":0.3485714285714286,"edge":[-14.64,-27.839999999999993,46.36,59.16],"head":[14.030000000000001,-13.04999999999999]},
  {"name":"serene","threshold":128,"src":"std1","rad":false,"rect":[184,355,274,327],"pivot":[78.48000000000002,106.07999999999998],"size":0.27899686520376177,"pitch":0.3233082706766917,"edge":[-24.080000000000005,-28.479999999999997,61.91999999999999,60.52000000000001],"head":[12.900000000000029,-13.34999999999999]},
  {"name":"exult","threshold":128,"src":"std1","rad":false,"rect":[5,5,237,345],"pivot":[81.86000000000001,105.10000000000002],"size":0.26706231454005935,"pitch":0.314410480349345,"edge":[-24.480000000000004,-27.000000000000007,47.519999999999996,62.99999999999999],"head":[10.79999999999999,-12.600000000000017]},
  {"name":"weaken","threshold":128,"src":"std1","rad":false,"rect":[888,355,202,323],"pivot":[77.72000000000003,136.29999999999995],"size":0.2857142857142857,"pitch":0.31958762886597936,"edge":[-23.560000000000006,-37.79999999999998,38.43999999999999,52.20000000000001],"head":[-7.440000000000009,-12.599999999999973]},
  {"name":"slump","threshold":128,"src":"std1","rad":false,"rect":[5,689,282,239],"pivot":[97.15999999999997,121.80999999999995],"size":0.3116883116883117,"pitch":0.3357664233576642,"edge":[-31.279999999999987,-36.719999999999985,60.720000000000006,35.280000000000015],"head":[-12.880000000000004,-11.519999999999976]},
  {"name":"fallen","threshold":128,"src":"std1","rad":false,"rect":[292,689,330,146],"pivot":[119.92000000000007,107.5],"size":0.30434782608695654,"pitch":0.30745341614906835,"edge":[-35.64000000000002,-31.500000000000004,63.359999999999985,10.5],"head":[-19.80000000000003,-5.879999999999981]},
  {"name":"sweep","threshold":128,"src":"std2","rad":false,"rect":[304,662,273,278],"pivot":[78.19999999999999,144.4],"size":0.3148148148148148,"pitch":0.3132075471698113,"edge":[-23.239999999999995,-44.2,59.76,40.8],"head":[-4.1499999999999995,-22.100000000000005]},
  {"name":"channel","threshold":128,"src":"std2","rad":false,"rect":[547,5,225,328],"pivot":[49.56999999999999,128.8],"size":0.290625,"pitch":0.31797235023041476,"edge":[-14.489999999999998,-36.27,54.510000000000005,56.730000000000004],"head":[9.660000000000016,-22.320000000000004]},
  {"name":"jab","threshold":128,"src":"std2","rad":false,"rect":[582,662,287,275],"pivot":[79.33000000000004,137.5],"size":0.32209737827715357,"pitch":0.3225806451612903,"edge":[-24.30000000000001,-43,65.69999999999999,43],"head":[-3.6000000000000263,-20.639999999999997]},
  {"name":"dive","threshold":128,"src":"std2","rad":false,"rect":[317,339,284,312],"pivot":[103.3599999999999,213.76],"size":0.29605263157894735,"pitch":0.2971014492753623,"edge":[-29.519999999999968,-62.099999999999994,52.480000000000025,27.900000000000002],"head":[-9.01999999999997,-16.2]},
  {"name":"dash","threshold":128,"src":"std2","rad":false,"rect":[874,662,321,195],"pivot":[85.38,123.68000000000006],"size":0.2994652406417112,"pitch":0.3450479233226837,"edge":[-28.08,-35.84000000000002,79.92,20.15999999999998],"head":[-8.639999999999997,-17.360000000000024]},
  {"name":"bank","threshold":128,"src":"std2","rad":false,"rect":[606,339,200,311],"pivot":[107.68000000000006,122.17000000000002],"size":0.297029702970297,"pitch":0.3541666666666667,"edge":[-36.72000000000003,-35.1,31.27999999999998,54.89999999999999],"head":[-6.800000000000017,-19.800000000000008]},
  {"name":"rise","threshold":128,"src":"std2","rad":false,"rect":[777,5,244,321],"pivot":[77.15999999999997,113.55000000000001],"size":0.28753993610223644,"pitch":0.3177966101694915,"edge":[-23.24999999999999,-31.500000000000004,51.75000000000001,58.5],"head":[5.25000000000003,-18.900000000000006]},
  {"name":"plunge","threshold":128,"src":"std2","rad":false,"rect":[5,662,294,282],"pivot":[106.96000000000004,146.48000000000002],"size":0.30656934306569344,"pitch":0.32517482517482516,"edge":[-33.48000000000001,-43.68000000000001,59.51999999999998,40.31999999999999],"head":[-15.810000000000038,-15.120000000000015]},
  {"name":"flare","threshold":128,"src":"std2","rad":false,"rect":[5,339,307,318],"pivot":[117.62,90.79999999999995],"size":0.2838709677419355,"pitch":0.2976588628762542,"edge":[-33.82000000000001,-24.639999999999986,55.18,63.360000000000014],"head":[8.01,-12.319999999999993]},
  {"name":"thrust","threshold":128,"src":"std2","rad":false,"rect":[811,339,299,299],"pivot":[97.12,149.5],"size":0.281786941580756,"pitch":0.32989690721649484,"edge":[-30.720000000000002,-41,65.28,41],"head":[-10.559999999999997,-15.57999999999999]},
  {"name":"crash","threshold":128,"src":"std2","rad":false,"rect":[305,5,237,329],"pivot":[116.21000000000004,222.27999999999997],"size":0.29595015576323985,"pitch":0.314410480349345,"edge":[-35.280000000000015,-64.59999999999998,36.71999999999999,30.400000000000006],"head":[-12.96000000000001,-15.200000000000003]},
  {"name":"crown","threshold":128,"src":"std2","rad":false,"rect":[5,5,295,329],"pivot":[115.93000000000006,119.55999999999995],"size":0.2803738317757009,"pitch":0.3170731707317073,"edge":[-35.49000000000002,-32.399999999999984,55.509999999999984,57.60000000000001],"head":[4.549999999999971,-17.99999999999998]},
  {"name":"upper","threshold":128,"src":"std3","rad":false,"rect":[5,539,312,184],"pivot":[156,92],"size":0.0625,"pitch":0.08223684210526316,"edge":[-12.5,-5.5,12.5,5.5],"head":[0,0]},
  {"name":"lower","threshold":128,"src":"std3","rad":false,"rect":[5,1062,313,142],"pivot":[156.5,71],"size":0.08955223880597014,"pitch":0.08196721311475409,"edge":[-12.499999999999998,-6,12.499999999999998,6],"head":[0,0]},
  {"name":"pinch","threshold":128,"src":"std3","rad":false,"rect":[322,539,302,182],"pivot":[151,91],"size":0.07471264367816093,"pitch":0.08503401360544217,"edge":[-12.5,-6.500000000000001,12.5,6.500000000000001],"head":[0,0]},
  {"name":"point","threshold":128,"src":"std3","rad":false,"rect":[5,909,331,148],"pivot":[165.5,74],"size":0.07857142857142857,"pitch":0.08359133126934984,"edge":[-13.499999999999998,-5.5,13.499999999999998,5.5],"head":[0,0]},
  {"name":"fist","threshold":128,"src":"std3","rad":false,"rect":[310,728,253,171],"pivot":[126.5,85.5],"size":0.09202453987730061,"pitch":0.07346938775510205,"edge":[-9,-7.5,9,7.5],"head":[0,0]},
  {"name":"claw","threshold":128,"src":"std3","rad":false,"rect":[328,293,327,201],"pivot":[163.5,100.5],"size":0.07772020725388601,"pitch":0.07523510971786834,"edge":[-12,-7.5,12,7.5],"head":[0,0]},
  {"name":"stop","threshold":128,"src":"std3","rad":false,"rect":[330,5,291,266],"pivot":[145.5,133],"size":0.08139534883720931,"pitch":0.07420494699646643,"edge":[-10.5,-10.5,10.5,10.5],"head":[0,0]},
  {"name":"blade","threshold":128,"src":"std3","rad":false,"rect":[323,1062,333,133],"pivot":[166.5,66.5],"size":0.08,"pitch":0.07692307692307693,"edge":[-12.5,-5,12.5,5],"head":[0,0]},
  {"name":"open","threshold":128,"src":"std3","rad":false,"rect":[341,909,321,144],"pivot":[160.5,72],"size":0.08823529411764706,"pitch":0.07667731629392971,"edge":[-12,-6,12,6],"head":[0,0]},
  {"name":"scoop","threshold":128,"src":"std3","rad":false,"rect":[5,728,300,176],"pivot":[150,88],"size":0.09523809523809523,"pitch":0.07191780821917808,"edge":[-10.5,-8,10.5,8],"head":[0,0]},
  {"name":"wide","threshold":128,"src":"std3","rad":false,"rect":[5,5,320,283],"pivot":[160,141.5],"size":0.07272727272727272,"pitch":0.07371794871794872,"edge":[-11.5,-10,11.5,10],"head":[0,0]},
  {"name":"limp","threshold":128,"src":"std3","rad":false,"rect":[5,293,318,241],"pivot":[159,120.5],"size":0.06437768240343347,"pitch":0.06451612903225806,"edge":[-10,-7.5,10,7.5],"head":[0,0]}
 ],
 rad:[
  {"name":"hover","threshold":128,"src":"rad1","rad":true,"rect":[469,5,230,320],"pivot":[55.06,147.52],"size":0.3538461538461538,"pitch":0.37297297297297294,"edge":[-19.044,-50.784,63.75599999999999,59.61599999999999],"head":[4.139999999999998,-20.976000000000003]},
  {"name":"breathe","threshold":128,"src":"rad1","rad":true,"rect":[5,5,227,322],"pivot":[54.370000000000005,148.44],"size":0.35159235668789807,"pitch":0.3835616438356164,"edge":[-19.32,-50.784,64.67999999999999,59.616],"head":[4.200000000000017,-20.976]},
  {"name":"blink","threshold":128,"src":"rad1","rad":true,"rect":[511,332,223,309],"pivot":[51.299999999999955,142.46],"size":0.3667774086378737,"pitch":0.39627906976744187,"edge":[-18.743999999999982,-50.784,66.45600000000002,59.61599999999999],"head":[5.964000000000027,-20.976000000000003]},
  {"name":"turn","threshold":128,"src":"rad1","rad":true,"rect":[704,5,227,313],"pivot":[52.180000000000064,144.3],"size":0.36196721311475405,"pitch":0.3835616438356164,"edge":[-18.48000000000002,-50.784,65.51999999999997,59.615999999999985],"head":[5.8799999999999715,-20.976000000000003]},
  {"name":"gather","threshold":128,"src":"rad1","rad":true,"rect":[5,332,196,312],"pivot":[71.68,149.91999999999996],"size":0.35526315789473684,"pitch":0.35106382978723405,"edge":[-23.76,-51.83999999999998,42.24,56.16000000000001],"head":[-7.920000000000001,-17.279999999999994]},
  {"name":"expand","threshold":128,"src":"rad1","rad":true,"rect":[739,332,288,308],"pivot":[90.80000000000001,106],"size":0.36,"pitch":0.33428571428571424,"edge":[-29.016,-36.72,64.58399999999999,71.28],"head":[7.48800000000001,-14.04]},
  {"name":"recoil","threshold":128,"src":"rad1","rad":true,"rect":[5,649,225,303],"pivot":[79.95000000000005,86.60000000000002],"size":0.35389830508474573,"pitch":0.33732718894009217,"edge":[-25.620000000000015,-29.232000000000006,47.579999999999984,75.16799999999999],"head":[15.371999999999979,-13.572000000000006]},
  {"name":"serene","threshold":128,"src":"rad1","rad":true,"rect":[206,332,300,309],"pivot":[85.75999999999999,97.31],"size":0.3548172757475083,"pitch":0.35342465753424657,"edge":[-28.895999999999997,-33.108000000000004,74.304,73.69200000000001],"head":[14.448000000000038,-16.020000000000014]},
  {"name":"exult","threshold":128,"src":"rad1","rad":true,"rect":[237,5,227,321],"pivot":[95.98000000000002,94.76999999999998],"size":0.3450479233226837,"pitch":0.3945205479452054,"edge":[-36.288000000000004,-31.319999999999993,50.11199999999999,76.68],"head":[15.551999999999992,-15.119999999999978]},
  {"name":"weaken","threshold":128,"src":"rad1","rad":true,"rect":[235,649,218,303],"pivot":[88,139.70000000000005],"size":0.36610169491525424,"pitch":0.35428571428571426,"edge":[-29.759999999999998,-49.680000000000014,44.63999999999999,58.319999999999986],"head":[-9.672000000000004,-17.280000000000015]},
  {"name":"slump","threshold":128,"src":"rad1","rad":true,"rect":[458,649,299,242],"pivot":[111.66999999999996,130.36],"size":0.3692307692307692,"pitch":0.37938144329896906,"edge":[-40.847999999999985,-46.656,69.552,39.74399999999999],"head":[-17.66399999999998,-15.552]},
  {"name":"fallen","threshold":128,"src":"rad1","rad":true,"rect":[762,649,342,145],"pivot":[134.26,97.15999999999997],"size":0.3678832116788321,"pitch":0.35568862275449104,"edge":[-46.332,-34.271999999999984,72.468,16.12800000000001],"head":[-26.136000000000006,-5.5439999999999765]},
  {"name":"sweep","threshold":128,"src":"rad2","rad":true,"rect":[5,664,294,281],"pivot":[92.66,165.07],"size":0.37362637362637363,"pitch":0.3482517482517482,"edge":[-30.875999999999994,-60.18,68.72399999999999,41.82],"head":[-6.971999999999998,-23.459999999999997]},
  {"name":"channel","threshold":128,"src":"rad2","rad":true,"rect":[334,5,269,330],"pivot":[87.51999999999998,136.02],"size":0.346583850931677,"pitch":0.3172413793103448,"edge":[-26.49599999999999,-45.756,56.304,65.844],"head":[13.247999999999996,-25.668]},
  {"name":"jab","threshold":128,"src":"rad2","rad":true,"rect":[642,664,343,251],"pivot":[101.14999999999998,137.65],"size":0.4246913580246914,"pitch":0.32238805970149254,"edge":[-31.319999999999993,-56.760000000000005,76.68,46.44],"head":[-5.4,-23.736000000000008]},
  {"name":"dive","threshold":128,"src":"rad2","rad":true,"rect":[608,5,276,324],"pivot":[97.79999999999995,225.2],"size":0.34177215189873417,"pitch":0.3671641791044776,"edge":[-34.439999999999976,-75.6,63.96000000000001,32.400000000000006],"head":[-9.839999999999982,-16.199999999999992]},
  {"name":"dash","threshold":128,"src":"rad2","rad":true,"rect":[990,664,339,190],"pivot":[99.99,115.01999999999998],"size":0.36923076923076925,"pitch":0.3915407854984894,"edge":[-37.583999999999996,-40.992,92.01599999999999,26.20800000000001],"head":[-14.255999999999998,-14.783999999999988]},
  {"name":"bank","threshold":128,"src":"rad2","rad":true,"rect":[558,342,259,290],"pivot":[129.5,125.25999999999999],"size":0.3829787234042553,"pitch":0.3250996015936255,"edge":[-40.8,-46.44,40.8,61.56],"head":[-10.607999999999999,-20.519999999999992]},
  {"name":"rise","threshold":128,"src":"rad2","rad":true,"rect":[5,342,247,317],"pivot":[82.87,112.14999999999998],"size":0.34951456310679613,"pitch":0.37656903765690375,"edge":[-29.7,-37.79999999999999,60.3,70.20000000000002],"head":[10.799999999999981,-21.599999999999984]},
  {"name":"plunge","threshold":128,"src":"rad2","rad":true,"rect":[822,342,301,281],"pivot":[109.48000000000002,162.34000000000003],"size":0.3692307692307692,"pitch":0.38088737201365186,"edge":[-40.176,-58.464000000000006,71.42399999999999,42.335999999999984],"head":[-16.740000000000016,-19.152]},
  {"name":"flare","threshold":128,"src":"rad2","rad":true,"rect":[889,5,296,323],"pivot":[84.63999999999999,101.64999999999998],"size":0.3352380952380952,"pitch":0.37083333333333335,"edge":[-29.903999999999996,-32.73599999999999,76.89600000000002,72.864],"head":[16.020000000000007,-14.784000000000008]},
  {"name":"thrust","threshold":128,"src":"rad2","rad":true,"rect":[304,664,333,272],"pivot":[121,138.64],"size":0.3727272727272727,"pitch":0.35446153846153844,"edge":[-41.471999999999994,-50.18399999999999,73.728,48.216],"head":[-13.824,-23.616000000000003]},
  {"name":"crash","threshold":128,"src":"rad2","rad":true,"rect":[257,342,296,312],"pivot":[110.55999999999995,232],"size":0.375,"pitch":0.3,"edge":[-31.967999999999982,-85.5,54.432000000000016,28.5],"head":[-7.775999999999987,-22.799999999999983]},
  {"name":"crown","threshold":128,"src":"rad2","rad":true,"rect":[5,5,324,332],"pivot":[111.44000000000005,110.91999999999996],"size":0.3333333333333333,"pitch":0.34556962025316457,"edge":[-37.12800000000002,-35.639999999999986,72.07199999999999,72.36000000000001],"head":[10.91999999999997,-18.359999999999975]},
  {"name":"upper","threshold":128,"src":"rad3","rad":true,"rect":[315,653,315,138],"pivot":[157.5,69],"size":0.10153846153846154,"pitch":0.09771986970684039,"edge":[-15,-6.6,15,6.6],"head":[0,0]},
  {"name":"lower","threshold":128,"src":"rad3","rad":true,"rect":[5,653,305,143],"pivot":[152.5,71.5],"size":0.10666666666666666,"pitch":0.10101010101010101,"edge":[-15,-7.199999999999999,15,7.199999999999999],"head":[0,0]},
  {"name":"pinch","threshold":128,"src":"rad3","rad":true,"rect":[647,291,280,175],"pivot":[140,87.5],"size":0.09341317365269461,"pitch":0.11029411764705882,"edge":[-15,-7.8,15,7.8],"head":[0,0]},
  {"name":"point","threshold":128,"src":"rad3","rad":true,"rect":[585,484,318,143],"pivot":[159,71.5],"size":0.09777777777777777,"pitch":0.10451612903225806,"edge":[-16.2,-6.6,16.2,6.6],"head":[0,0]},
  {"name":"fist","threshold":128,"src":"rad3","rad":true,"rect":[5,484,234,164],"pivot":[117,82],"size":0.11538461538461539,"pitch":0.09557522123893804,"edge":[-10.799999999999999,-9,10.799999999999999,9],"head":[0,0]},
  {"name":"claw","threshold":128,"src":"rad3","rad":true,"rect":[314,291,328,187],"pivot":[164,93.5],"size":0.1005586592178771,"pitch":0.09,"edge":[-14.399999999999999,-9,14.399999999999999,9],"head":[0,0]},
  {"name":"stop","threshold":128,"src":"rad3","rad":true,"rect":[5,5,284,281],"pivot":[142,140.5],"size":0.0923076923076923,"pitch":0.09130434782608696,"edge":[-12.6,-12.6,12.6,12.6],"head":[0,0]},
  {"name":"blade","threshold":128,"src":"rad3","rad":true,"rect":[635,653,328,133],"pivot":[164,66.5],"size":0.096,"pitch":0.09375,"edge":[-15,-6,15,6],"head":[0,0]},
  {"name":"open","threshold":128,"src":"rad3","rad":true,"rect":[244,484,336,153],"pivot":[168,76.5],"size":0.0993103448275862,"pitch":0.08780487804878048,"edge":[-14.399999999999999,-7.199999999999999,14.399999999999999,7.199999999999999],"head":[0,0]},
  {"name":"scoop","threshold":128,"src":"rad3","rad":true,"rect":[5,291,304,188],"pivot":[152,94],"size":0.10666666666666666,"pitch":0.08513513513513513,"edge":[-12.599999999999998,-9.6,12.599999999999998,9.6],"head":[0,0]},
  {"name":"wide","threshold":128,"src":"rad3","rad":true,"rect":[294,5,311,274],"pivot":[155.5,137],"size":0.09022556390977443,"pitch":0.09108910891089109,"edge":[-13.799999999999999,-12,13.799999999999999,12],"head":[0,0]},
  {"name":"limp","threshold":128,"src":"rad3","rad":true,"rect":[610,5,282,247],"pivot":[141,123.5],"size":0.07531380753138076,"pitch":0.08759124087591241,"edge":[-12,-9,12,9],"head":[0,0]}
 ]
};
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=253,Y=85,TX=105,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Solar Sweep","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Sunbeam Nova","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Solar Echo","ms":1840,"pre":320,"impact":660,"aliases":["Energy Ripple"]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Guard Split","ms":1800,"pre":320,"impact":660,"aliases":[]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Solar Flare","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Solar Renewal","ms":1920,"pre":320,"impact":660,"aliases":["Resonance Burst"]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Solar Thread","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Solar Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Team Heal","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];
const takes={};
// Body keys and trajectories. The anchor is the jewel in the collar, at x,y.
// Each cel remains rigid. A curved path specifies the lift between two keys.
function move(i,poses,...path){takes[i]={poses,path:[[0,0,0],...path]}}
const swipes=[1,3,4,5,6,8,9,10,14];
move(1,[0,52,3,109,4,160,17,234,14,281,12,424,21,492,14,607,5,742,3,925,0],
 [115,7,2],[179,-9,-3],[331,-71,1,5],[396,-69,2],[511,-55,5],[676,-8,-4,4],[897,0,0]);
move(2,[0,43,2,120,5,199,13,615,1,762,3,926,0],
 [118,4,2],[222,-4,0],[374,1,0],[576,3,-3],[866,0,0]);
move(3,[0,51,4,112,12,182,16,239,14,410,12,484,5,634,3,803,0],
 [94,5,1],[196,-17,0],[319,-66,2],[375,-65,2],[506,-21,-3],[722,0,0]);
move(4,[0,52,4,114,18,181,12,239,15,427,19,538,14,663,5,790,3,922,0],
 [82,3,3],[146,-14,-22,5],[205,-36,-31,4],[337,-77,13],[400,-74,12],[519,-62,7],[690,-19,-2,6],[890,0,0]);
move(5,[0,50,4,124,17,201,16,264,19,433,21,555,12,717,3,880,0],
 [112,6,3],[208,-29,-1],[327,-84,2,4],[430,-81,3],[566,-47,5],[746,-5,1,7],[875,0,0]);
move(6,[0,67,2,137,4,206,1,251,3,439,1,571,5,700,0],
 [120,6,3],[316,-66,-1,5],[398,-62,-2],[541,-18,-6],[744,0,0]);
move(7,[0,65,2,141,4,203,5,423,13,556,5,776,2,927,0],
 [145,3,1],[249,-2,-4],[341,-4,-2],[486,1,-3],[571,-2,-3],[814,0,0]);
move(8,[0,45,3,102,19,145,21,211,12,256,17,427,12,511,14,615,5,794,3,885,0],
 [104,6,2],[225,-36,-6],[326,-71,-2],[429,-65,2],[536,-53,5],[755,-6,0,6],[931,0,0]);
move(9,[0,43,3,96,4,159,14,229,16,392,14,468,5,611,1,738,0],
 [116,6,0],[177,-4,-4],[330,-87,-8,3],[367,-90,-8],[489,-41,-4],[714,0,0,4]);
move(10,[0,37,5,104,4,182,17,241,21,445,14,542,5,654,4,780,3,936,0],
 [109,6,0],[186,-24,2],[336,-74,6,4],[432,-70,6],[609,-26,1,8],[839,0,0]);
move(11,[0,45,4,137,13,219,1,467,5,589,3,835,0],
 [128,6,1],[276,-11,-4],[347,-13,-4],[446,4,-2],[744,0,0]);
move(12,[0,54,2,119,13,191,18,598,20,729,7,951,1,1166,0],
 [124,3,2],[234,0,-3],[548,1,-5],[839,-2,-4],[1104,0,0]);
move(13,[0,48,4,112,2,183,18,240,20,520,13,680,5,815,3,1037,1,1217,0],
 [141,2,3],[278,-4,-3],[496,-2,-5],[675,-6,1],[918,-1,-4],[1169,0,0]);
move(14,[0,43,4,90,18,146,12,220,15,272,22,466,19,562,14,673,5,849,3,1015,0],
 [65,3,3],[113,-5,-14],[193,-31,-40,6],[252,-52,-26],[337,-81,17],[455,-74,14],[538,-51,8],[732,-20,-1,8],[932,0,0]);
move(15,[0,110,2,251,4,400,13,596,1,776,5,955,3,1166,13,1456,18,1700,2,1817,4,1932,23,2310,13,2476,5,2699,7,3039,1,3219,2,3449,3,3637,0],
 [219,0,2],[522,4,-3],[1030,0,-1],[1480,3,-4],[1840,5,3],[1998,-5,-3],[2180,-4,-1],[2351,1,0],[2691,3,-5],[3256,0,3],[3582,0,0]);
move(16,[0,62,2,119,3,207,4,889,3,1044,1,1201,0],[234,1,3],[880,1,2],[1140,0,0]);
move(17,[6,188,5,310,9,451,4,567,3,780,0],[96,15,0,4],[235,9,2],[378,6,6],[529,2,1],[782,0,0]);
move(18,[0,91,4,288,2,496,7,910,2,1059,1,1231,0],[201,0,3],[539,0,-4],[866,0,-4],[1190,0,0]);
move(19,[0,70,2,156,4,301,18,489,13,641,20,799,8,1320,23,1530,7,1730,1,1920,3,2120,2,2324,0],
 [168,0,5],[421,-2,-15,4],[801,0,-15],[1224,0,-10,4],[1540,1,-7],[1866,0,-3],[2115,0,2],[2420,0,0]);
move(20,[6,181,5,326,3,446,9,863,10,1460,11],[131,10,-2],[415,5,1],[864,1,2],[1428,0,0]);
move(21,[0,80,4,158,2,282,23,586,8,865,23,1046,1,1172,3,1270,0],[178,0,3],[375,0,-4],[681,0,-2],[968,0,-4],[1273,0,0]);
move(22,[4,417,3,611,1,811,0],[96,7,4],[237,3,2],[605,0,0]);
function route(t,path){
 let x=0,y=0;
 for(let j=1;j<path.length;j++){
  const [b,tx,ty,lift=0]=path[j],[a,ox,oy]=path[j-1];
  if(t>=b){x=tx;y=ty;continue}
  const q=C((t-a)/(b-a)),v=step(q);
  x=mix(ox,tx,v);y=mix(oy,ty,v)-4*q*(1-q)*lift;break
 }
 return [x,y]
}
// Each hand has its own floating joint. A gesture describes x and y relative
// to the collar, the wrist drawing and angle. Palm centres are also FX sockets.
const contacts={
 1:[7,77,.67,[-15,26,1,-.4]], 3:[4,94,0,[-14,20,4,-.2]],
 4:[4,116,-.79,[-35,25,4,-.7]],5:[3,92,.18,[-30,26,6,-.4]],
 6:[2,102,-.36,[-21,-21,0,.3]],8:[7,116,-.63,[-33,-12,7,.3]],
 9:[3,80,.07,[-33,21,7,-.15]],10:[6,90,.1,[-51,21,6,-.2]],
 14:[4,121,-1.06,[-34,26,4,-1.2]]
};
function blend(a,b,f){
 return [mix(a[0],b[0],f),mix(a[1],b[1],f),f<.48?a[2]:b[2],mix(a[3],b[3],f)]
}
function palms(i,t,x,y,z,rad){
 const phase=TAU*t/2300;
 const Z=Math.sin(phase),T=Math.cos(phase);
 let A=[-37+Z*3,-12+T*2,0,.07*Z],B=[-26-Z*3,18-T*2,1,-.07*Z];
 const set=(f,a,b)=>{A=blend(A,a,C(f));B=blend(B,b,C(f))};
 const attack=contacts[i];
 if(attack){
   const [art,dy,rot,other]=attack;
   const wind=pulse(t,2,107,156,291),strike=pulse(t,133,321,389,540),recovery=pulse(t,412,556,643,884);
   const high=i===4||i===14,arc=i===1||i===8,reach=i===9;
   const flip=i===8||i===6;
   set(wind,high?[-32,-26,4,.74]:arc?[-7,-32,7,1.31]:[-13,-4,4,.39],high?[11,-37,4,1.07]:[-20,20,9,-.28]);
   const lead=[(124-x)/z+(high?2:0),(dy-y)/z,art,rot];
   if(arc){lead[1]+=(i===1?1:-1)*39*(R(t,272,413)-.5);lead[3]+=(i===1?-1:1)*.7*(R(t,272,413)-.5)}
   set(strike,flip?other:lead,flip?lead:other);
   set(recovery,[-26,-18,reach?5:0,.25],[-16,24,1,-.19]);
 }else if([2,7,11,12,13].includes(i)){
   const v=R(t,184,326);
   set(pulse(t,2,144,173,260),[-22,-2,5,-.43],[-21,15,9,.26]);
   if(i===2)set(pulse(t,131,226,569,790),[-43,-8,6,.02],[-43,15,6,.13]);
   if(i===7){
    set(pulse(t,119,244,554,797),[-42+5*cos(t*.031),-12,2,.01],[-40-7*cos(t*.031),13,2,.03]);
   }
   if(i===11)set(pulse(t,103,232,407,611),[-46,-3,3,.01],[-26,19,7,-.16]);
   if(i===12){
    set(pulse(t,79,221,522,683),[-49,-33,0,.63],[-43,-6,8,.42]);
    set(pulse(t,542,736,883,1121),[-14,1,0,-.37],[13,9,1,-.28]);
   }
   if(i===13){
    set(pulse(t,105,230,475,625),[-45,-16,10,.07],[-42,17,8,-.31]);
    set(pulse(t,459,629,908,1175),[-39,-10,8,.48],[22,-26,8,-.62]);
   }
 }else if(i===15){
   const theta=t*.0055,osc=sin(theta);
   set(pulse(t,38,246,292,514),[-16,0,2,-.32],[-13,12,1,.27]);
   set(pulse(t,259,518,955,1250),[-42+sin(theta)*15,-19+cos(theta)*6,2,-.13],[-40-sin(theta)*14,17-cos(theta)*8,9,.26]);
   set(pulse(t,890,1197,1576,1911),[-45-5*osc,-27+7*cos(theta),0,.28],[-42+5*osc,22-7*cos(theta),8,-.1]);
   set(pulse(t,1443,1789,1824,1996),[-30,-7,5,-.47],[-29,9,9,.29]);
   set(pulse(t,1792,1963,2177,2550),[-47,-16,10,.06],[-49,16,6,-.22]);
   set(pulse(t,2171,2442,2560,2946),[-36,-5,2,.06],[-34,12,1,-.14]);
   set(pulse(t,2496,2817,3078,3558),[-15,5,1,.31],[15,5,1,-.31]);
 }else if(i===16||i===22){
   const guard=i===22?1-R(t,370,706):pulse(t,31,214,863,1117);
   set(guard,[-32,-13,6,-.05],[-30,11,6,.06])
 }else if(i===17||i===20){
   set(pulse(t,-1,78,141,453),[-31,-24,10,.84],[21,18,5,-.91]);
   if(i===17)set(pulse(t,176,351,400,732),[-24,9,11,-.4],[-12,26,11,-.68]);
   if(i===20){
     const fall=C((t-144)/536),bump=sin(PI*C((t-680)/197))*3.8;
     const h=ground-7.5*z-bump;
     set(fall*fall,[(X-56*z-x)/z,(h-y)/z,11,0],[(X+51*z-x)/z,(h-y)/z,11,0])
   }
 }else if(i===18){
  set(pulse(t,24,324,466,702),[-18,8,9,.02],[18,8,9,-.3]);
  set(pulse(t,413,691,866,1190),[-34,-14,8,.48],[34,-14,8,-.48])
 }else if(i===19){
  set(pulse(t,5,147,180,428),[-16,11,9,0],[16,11,9,0]);
  set(pulse(t,176,694,1260,1950),[-41,-34+3*Z,8,.61],[41,-34-3*Z,8,-.61]);
  set(pulse(t,1391,1749,1838,2222),[-43,-2,8,.18],[43,-2,8,-.18])
 }else if(i===21){
  set(pulse(t,23,145,181,274),[-12,1,2,0],[12,2,2,0]);
  set(pulse(t,135,311,975,1276),[-40,-16+10*sin(t*.011),8,.31],[40,-16-10*sin(t*.011),8,-.31])
 }
 return [A,B].map(([a,b,k,rot],n)=>[x+a*z,y+b*z,k,rot,bothSides(i,t,n,a)])
}
function bothSides(i,t,n,a){return n===1&&a>0&&[15,17,18,19,20,21,13].includes(i)}
function sample(i,t,rad=false){
 const z=rad?1.2:1,sheet=atlas[rad?'rad':'std'];
 let k=0,x=X,y=Y;
 if(i===0){
  const u=mod(t,4600);
  k=poseAt([0,450,1,906,3,1124,2,1248,3,1450,1,1877,0,2590,1,3000,3,3300,1,3600,0,3840,2,3970,3,4232,0],u);
  x+=1.5*sin(u*TAU/4600);y+=3.5*sin(u*TAU/2300);
 }else if(t<0){if(i===22)k=4;y-=1.5*sin(PI*t/Math.max(actions[i].pre,1))}
 else{
  const q=takes[i], [dx,dy]=route(t,q.path);
  k=poseAt(q.poses,t);x+=dx;y+=dy;
  const tail=q.poses.at(-2);
  if(i!==20&&t>tail){
   const f=C((t-tail)/(actions[i].ms-actions[i].pre-tail));y-=2.1*sin(PI*f);
   if(f>.34&&f<.73&&actions[i].ms-actions[i].pre-tail>405)k=1;
  }
 }
 const p=sheet[k];
 if(i===20&&t>397){
  const q=C((t-397)/531);y=mix(y,ground-p.edge[3],q*q);
 }
 const cy=Math.min(y,ground-p.edge[3]-(i===20?0:6));y=cy;
 const hands=palms(i,t,x,y,z,rad),[a,b]=hands;
 const mid=[(a[0]+b[0])*.5-2*z,(a[1]+b[1])*.5];
 const source=(i===8||i===6)?b:a;
 const guard=i===16?pulse(t,58,223,854,1093):i===22?1-R(t,355,610):0;
 const dim=i===20?R(t,162,1264):0;
 const tilt=i===17||i===20?.33*pulse(t,-1,104,197,465):0;
 const spin=t*TAU/4600*.25+tilt+guard*.82+(i===19?R(t,132,1545)*PI*.75:i===15?R(t,110,2080)*PI*1.5:0);
 const ringX=mix(x+p.head[0]+2.25*z,x-48*z,guard),ringY=mix(y+p.head[1]-2.4*z,y+2,guard);
 const disc=[ringX,ringY,spin,z*(1-.56*dim),guard,dim];
 const key=rad?'rad':'std';
 return {i,t,p,k,z,rad,x,y,cx:x,cy,fx:source[0]-10*z,fy:source[1],hx:mid[0],hy:mid[1],lift:ground-(cy+p.edge[3]),hands,disc,gloves:hands.map(h=>sheet[h[2]+24])}
}

const disks=new Map();
// Both halos are rendered once at high resolution. Their metal and fine
// corona rotate as a separate layer behind the crown.
function disk(rad){
 if(disks.has(rad))return disks.get(rad);
 const b=mkcanvas(460,460),g=b.getContext('2d');
 g.translate(230,230);g.scale(6,6);
 function stroke(r,c,w,a=0,e=TAU){arc(g,0,0,r,r,c,w,a,e)}
 function path(d,fill,c,w){const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}}
 const gold=(x,y,u,v)=>{
   const m=g.createLinearGradient(x,y,u,v);
   ['#924017','#ffc54d','#fffbd6','#ffe582','#d78019','#ffe98b','#fff0c5','#bb6218'].forEach((c,i)=>m.addColorStop(i/7,c));return m
 };
 if(!rad){
  const hue=gold(-21,-23,18,22);
  for(let n=0;n<8;n++){
    const a=TAU*n/8;
    stroke(22.2,'#4a2140',5.9,a+.083,a+.7);
    stroke(22.2,'#b16b12',5.1,a+.091,a+.695);
    stroke(22.2,hue,4.15,a+.094,a+.69);
    stroke(23.94,'#ffec92',.6,a+.1,a+.689);
    stroke(20.65,'#ffce49',.35,a+.14,a+.61);
    g.save();g.rotate(a);
    path('M17.9 0 L23.5 -3.15 L33 0 L23.5 3.15 Z','#e87511','#53172c',.65);
    path('M18.7 0 L23.5 -2.6 L32.4 0 L23.6 1.07Z','#ffd552');
    path('M32.4 0 L23.8 -.12 L23.4 -2.72Z','#fffadb');
    path('M18.8 .2 L23.8 0 L23.5 2.58Z','#bf6519');
    path('M31 .2 L24.2 .6 L23.8 2.7Z','#ffa420');
    g.restore();
  }
 }else{
  let flare=g.createRadialGradient(0,0,21,0,0,34);
  flare.addColorStop(0,'#fff3ba');flare.addColorStop(.31,'#ffb947d7');flare.addColorStop(.6,'#ff962946');flare.addColorStop(1,'#b6672900');
  g.fillStyle=flare;g.fillRect(-35,-35,70,70);
  for(let j=0;j<224;j++){
   g.save();g.rotate(j*TAU/224);
   const h=(j%14===0?32:26)+prng(j+103)*2.1;
   path('M19 -1.09 L'+h+' 0L19 1.08Z',j%7?'#ffe89f9b':'#fffbd5');g.restore()
  }
  let black=g.createRadialGradient(-4,2,1,0,0,22.85);
  black.addColorStop(0,'#060410');black.addColorStop(.76,'#13071e');black.addColorStop(.91,'#3e211e');black.addColorStop(1,'#ec913c');
  g.fillStyle=black;g.beginPath();g.arc(0,0,23,0,TAU);g.fill();
  stroke(23.1,'#ffeeb9',1.38);stroke(23.4,'#ffffdb',.64);
  stroke(29.8,'#472131',1.23);stroke(29.8,gold(-28,-10,26,10),.8);
  for(let j=0;j<8;j++){
   g.save();g.rotate(TAU*j/8);
   path('M27.9 0L29.8 -1.22L32.1 0L29.8 1.22Z','#ffe7a1','#ffaf5f',.34);
   g.restore();
  }
  stroke(24,'#ffffff',.68,.92,1.69);
 }
 disks.set(rad,b);return b;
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
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,z,rad,hands,gloves,lift}=s;
 const [ox,oy,angle,q,guard,dim]=s.disc;
 g.save();
 if(!clean){
   pool(g,x+7*z,ground-2,(42+lift*.26)*z,8*z,Math.max(.19,.84-lift*.016));
   if(i===20&&t>=580)for(const [u,v] of hands)pool(g,u,ground-1,17*z,3*z,.87*R(t,580,675));
   if(i===20&&t>1240)pool(g,x,ground-1.5,56*z,5*z,.93*R(t,1260,1450))
 }
 if(dim<.997){
   g.save();g.translate(ox,oy);g.rotate(angle);
   g.globalAlpha=1-dim;
   const h=q*38.333*(1+.25*guard);
   g.drawImage(disk(rad),-h,-h,h*2,h*2);g.restore()
 }
 castImage(g,p,x,y);
 for(let n=0;n<2;n++){
   let [a,b,key,theta,flipped]=hands[n];
   castImage(g,gloves[n],a,b,theta,flipped)
 }
 g.restore();
}

const palettes=[
 ['#ffffff','#fff8c9','#ffdf73','#f89e3b','#9a5af4','#351536'],
 ['#ffffff','#fff6c0','#ffd987','#b284ff','#754bea','#161539']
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
 function sun(X,Y,r,amount,disc=true){
  local(X,Y,amount,()=>{
   glow(0,0,65,fire,.92);glow(0,0,39,light,.82);
   for(let j=0;j<16;j++){
    const angle=TAU*j/16+t*.00047;
    const len=(j%4===0?29:j%2===0?16:8)+3.1*sin(t*.011+j);
    spark(17*cos(angle),17*sin(angle),angle+PI,len,j%2?1.3:2.8,j%2?light:hot,.87);
   }
   ring(0,0,17,17,light,1.02);ring(0,0,19,19,hot,.46);
   for(let j=0;j<5;j++){const angle=j*TAU/5-t*.001;
    ring(0,0,24,24,trim,.85,angle,angle+.77);star(cos(angle)*24,sin(angle)*24,2.8,1,white,.12)}
   if(disc){
    const grad=g.createRadialGradient(-2,-1,1,0,0,14);
    grad.addColorStop(0,white);grad.addColorStop(.48,hot);grad.addColorStop(1,fire);
    ball(0,0,14,grad);ring(0,0,14,14,white,1.15);
    star(0,0,19,.92,white,-.07)
   }
  },r/14)
 }
 function cross(X,Y,sz,a,c=white,outline=aqua){
  if(a<.02)return;
  local(X,Y,a,()=>{glow(0,0,2.4,outline,.71);path('M-.32 -1H.32V-.32H1V.32H.32V1H-.32V.32H-1V-.32H-.32Z',c,outline,.15)},sz)
 }
 // There is one continuous path from the target to the star on the shoulder.
 function restore(at,span,density=18,power=1){
  const v=(t-at)/span;
  if(v<=0||v>=1)return;
  if(under){glow(cx,cy,43*power,light,.69*pulse(v,.46,.68,.82,1));return}
  for(let j=0;j<density;j++){
   const u=C((v-.31*prng(j+333))/.63);
   if(u<=0||u>=1)continue;
   const p=step(u),a=sin(u*PI),sy=95+47*(prng(40+j)-.4),sx=92+42*(prng(234+j)-.5);
   const U=mix(sx,cx,p),V=mix(sy,cy,p)+a*(prng(j+44)-.63)*110*power;
   if(j%4===0)star(U,V,5.9*power,a,hot,.58-u);
   else {ball(U,V,1.5*a,j%3?light:white);spark(U,V,(prng(j+44)-.63)*2.2*cos(PI*u),7*a,1,j%2?light:hot,.75*a)}
  }
  const a=pulse(v,.43,.68,.8,1);
  gleam(cx,cy,a,1.42);cross(cx-31,cy+4-28*R(v,.53,.98),6.2,a);
 }

// Solar Thread. Light escapes the spindle, knots around the target and
// collapses into a tiny sun. Radiant eclipses it before the knot breaks.
function solarThread(){
 if(t<0||t>=3550)return;
 const ox=96,oy=100,cream='#fff7ca',gold='#ffca50',peach='#ff8651',night='#0b0620',lilac='#c29afa',teal='#70ffce';
 const tint=rad?lilac:gold,heat=rad?'#9347fa':'#ff6a21',inner=rad?night:cream;
 const hands=s.hands||[[hx,hy-18],[hx,hy+18]];
 const point=(r,a)=>[r*cos(a),r*sin(a)];
 function facet(X,Y,r,a,u,clr){
  local(X,Y,a,()=>{
   path('M0 -1L.36 -.12L0 1L-.36 .12Z',clr,cream,.085);
   path('M0 -1L.36 -.12L0 .32L-.36 .12Z',white);
   path('M-.36 .12L0 .32L0 1Z',heat);
  },r,u)
 }
 // Preserve the black silhouette by laying its dark silk between
 // gold edging and a fine moving highlight.
 function silk(samplePoint,n,a,weight,index,returning=false){
  if(a<=.005||weight<.025)return;
  const edgeTone=returning?teal:rad?gold:[gold,'#ff9666',gold][index];
  const cord=returning?cream:inner;
  g.save();g.lineJoin='round';g.lineCap='round';
  const points=[];
  g.beginPath();
  for(let j=0;j<=n;j++){
   const p=samplePoint(j/n);
   points.push(p);g.lineTo(p[0],p[1])
  }
  function strand(width,c,l){
   g.strokeStyle=col(c,l*a);g.lineWidth=width*weight;g.stroke()
  }
  strand(7,returning?teal:heat,.23);
  strand(rad&&!returning?4.4:3.6,edgeTone,.94);
  strand(rad&&!returning?2.7:1.65,cord,1);
  if(rad&&!returning)strand(.54,index===1?gold:lilac,.86);
  const travel=mod(t*.00234+index*.39,1);
  const at=Math.round(travel*n);
  for(let j=0;j<at&&j<n*.25;j++){
   const [u,v]=points[at-j];
   ball(u,v,weight*(1.3-4.65*j/n),col(white,a*sin(PI*travel)));
  }
  star(...points[at],weight*5.8,a*sin(PI*travel),white,.12);
  g.restore()
 }
 function sunCore(X,Y,r,a,flare){
  if(a<.002||r<.1)return;
  local(X,Y,a,()=>{
   glow(0,0,62,heat,.76);glow(0,0,40,gold,.94);
   // Coronal arcs stream to one side with a second, finer white edge.
   for(let j=0;j<11;j++){
    const theta=j*TAU/11+t*.00164;
    local(0,0,1,()=>{
     const top=23+5*sin(.009*t+2.09*j)+3*prng(41+j);
     g.beginPath();g.moveTo(15,-3);g.quadraticCurveTo(top+6,-12,top,1);
     g.bezierCurveTo(top-4,-6,20,-6,16,5);
     g.fillStyle=col(j%2?heat:gold,.8);g.fill();
     g.beginPath();g.moveTo(17,0);g.quadraticCurveTo(top,-10,top-1,-3);
     g.strokeStyle=j%3?tint:cream;g.lineWidth=.83;g.stroke();
    },1,theta);
   }
   for(let j=0;j<36;j++){
    const th=j*2.39996+t*.00045;
    const len=(9+prng(j+317)*16+9*sin(t*.009+j))*(j%6?.69:1.24)*(1+.52*flare);
    const p=point(18,th);
    spark(...p,th+PI,len,j%5?.72:2.1,j%4?gold:tint,.87);
    if(!(j%5))spark(...p,th+PI,len*.7,.64,white,.85);
   }
   const disk=g.createRadialGradient(-2,-4,0,0,0,18);
   for(const [v,c]of rad?[[0,'#060314'],[.73,'#100623'],[.92,'#29104c'],[1,'#8f397c']]:[[0,white],[.52,cream],[.83,gold],[1,peach]])disk.addColorStop(v,c);
   ball(0,0,18,disk);ring(0,0,18,18,cream,1.32);
   ring(0,0,19.45,19.45,gold,.8);
   if(!rad){
    star(0,0,18,.92,white,t*.001);
    for(let j=0;j<7;j++){
     const th=t*.002+TAU*j/7;
     ring(0,0,14+sin(j+t*.017),14+sin(j+t*.017),white,.72,th,th+.43)
    }
   }
   const th=-1.19+(t-1750)*.004;
   const [u,v]=point(18,th);
   ring(0,0,18,18,white,2.65,th-.4,th+.54);
   glow(u,v,16,cream,.98);star(u,v,17+7*flare,1,white,.12);
   spark(u,v,PI,35+22*flare,1.1,white,.93);spark(u,v,0,29,1.1,white,.93);
  },r/18);
 }
 // The floating hands braid the seed between the palms.
 const load=pulse(t,25,367,1590,1900),power=pulse(t,42,495,920,1430);
 if(load>.001){
  if(under){
   glow(hx,hy,62,heat,.49*load);
   glow(cx,cy,79,tint,.31*power);
   for(let j=0;j<24;j++){
    const q=mod(t/661+prng(j+91),1),th=j*2.4+q*.87;
    const d=(1-q*q)*(43+26*prng(j+144))+9;
    spark(hx+d*cos(th),hy+d*sin(th),th-.27,3+10*q,.95,j%3?gold:white,load*sin(PI*q));
   }
  }else{
   for(let j=0;j<2;j++){
    const [ux,uy]=hands[j];
    silk(q=>[mix(ux,hx,q)+(j?1:-1)*sin(q*PI)*(10+4*sin(t*.012+q*4)),mix(uy,hy,q)],12,load,.52,j);
    star(ux,uy,5.4,load,white,.08)
   }
   const spin=t*.003;
   for(let j=0;j<3;j++){
    const th=spin+PI*j/3;
    local(hx,hy,power,()=>{
     ring(0,0,21,7,col(j===1?gold:tint,.92),1);
     const p=spin*1.6+j*TAU/3;
     facet(21*cos(p),7*sin(p),3.7,1,p,tint)
    },.48+.52*power,th)
   }
   sunCore(hx,hy,3.5+6.8*power,load,.04);
  }
 }
 const close=R(t,1640,1935),brace=pulse(t,945,1200,1750,2030);
 if(under&&brace>.005){
  glow(ox,oy,73,heat,.56*brace);
  local(ox,148,brace,()=>{
   const r=55-39*close;
   ring(0,0,r,r*.173,cream,1.2);ring(0,0,r+4,r*.22,gold,.66);
   for(let j=0;j<12;j++){
    const th=TAU*j/12+t*.0027;
    star((r+1)*cos(th),r*.19*sin(th),j%3?2.3:4.6,1,tint,.1)
   }
  })
 }
 // Each knot starts exactly at the end of a ribbon. Back and front
 // half-turns render on opposite sides of Frosthorn.
 for(let j=0;j<3;j++){
  const off=j*83,lead=R(t,775+off,1075+off);
  if(lead<.002||t>2010)continue;
  const phi=(j-1)*.92+(t-1390)*.00148-.28*close;
  const radius=(54-j*2.5)*(1-.78*close),height=(15+5*j)*(1-.78*close);
  function loop(f){
   const th=TAU*f;
   const a=radius*cos(th),b=height*sin(th);
   return [ox+a*cos(phi)-b*sin(phi),oy+b*cos(phi)+a*sin(phi)]
  }
  const [U,V]=loop(0),loom=pulse(t,761+off,919+off,1520,1840);
  if(!under&&loom>.005){
   const curve=q=>{
    const f=q*lead,arc=sin(f*PI),wiggle=sin(t*.0104-f*5+j*TAU/3);
    return [mix(hx,U,f)+arc*6*wiggle,mix(hy,V,f)+arc*((j-1)*26+wiggle*18)*(1-close)]
   };
   silk(curve,31,loom,1.01-.18*j,j);
   if(lead<1){star(...curve(1),7,loom,white,.07);glow(...curve(1),9,gold,loom*.83)}
  }
  const wound=R(t,1075+off,1500+off);
  const a=pulse(t,1058+off,1151+off,1810,1970);
  if(wound<=0||a<.001)continue;
  const back=under?.5:0,len=Math.min(.5,wound-back);
  if(len<=0)continue;
  silk(q=>loop(back+q*len),36,a,1.04-.29*close,j);
  if(wound<1&&wound<=back+.5){
   const tip=loop(wound);
   glow(...tip,14,tint,.93*a);star(...tip,9,1,white,.15)
  }
  for(let k=0;k<3;k++){
   const fraction=mod(t*.00119+k/3+j*.11,1);
   if(fraction<back||fraction>back+len)continue;
   const p=loop(fraction);facet(...p,4.15,a,fraction*TAU+phi,tint)
  }
 }
 const gather=pulse(t,1500,1800,1990,2102);
 if(!under&&gather>.003){
  const r=R(t,1510,1840),th=(t-1780)*.009;
  for(let j=0;j<15;j++){
   const n=TAU*j/15+th*.22;
   const d=20+61*(1-close);
   spark(ox+d*cos(n),oy+d*sin(n),n-.24,18*(1-close)+8,1.32,j%2?gold:white,gather);
  }
  const factor=1-.16*R(t,1900,2011)+.34*R(t,2011,2050);
  sunCore(ox,oy,19.3*r*factor,gather,R(t,1830,2050));
 }
 if(t<2009)return;
 const v=C((t-2050)/550),fade=1-v,spread=1-fade**3;
 const flash=pulse(t,2010,2050,2095,2270);
 if(under){
  const a=pulse(t,2010,2050,2130,2560);
  glow(ox,oy,123,heat,.95*a);glow(ox,oy,74,gold,.87*a);
  if(a>0){
   for(let j=0;j<29;j++){
    const th=j*TAU/29+.07*spread;
    const len=(.36+prng(j+52)*.67)*(73+69*spread);
    spark(ox+9*cos(th),oy+9*sin(th),th+PI,len,1+6.8*prng(j+128),j%3?gold:tint,a);
    spark(ox+11*cos(th),oy+11*sin(th),th+PI,len*.9,.8,cream,a)
   }
  }
  if(t>=2050&&fade>0){
   for(let j=0;j<8;j++){
    const th=j*TAU/8+.27*spread;
    const r=26+65*spread;
    ring(ox,oy,r,r,col(j%2?tint:gold,fade),2+4*fade,th,th+.69);
    ring(ox,oy,r-5,r-5,col(cream,fade),1.1,th+.03,th+.76)
   }
  }
 }else{
  if(flash>.001){
   glow(ox,oy,49,cream,flash);
   star(ox,oy,58*flash,flash,white,.11);star(ox,oy,32*flash,flash,cream,.88);
   spark(ox,oy,PI,155,1.67,white,flash);spark(ox,oy,0,100,1.67,white,flash);
  }
  if(t>2050&&v<1){
   ring(ox,148,9+82*spread,4+12*spread,col(cream,fade),1.53*fade);
   ring(ox,148,5+75*spread,3+10*spread,col(tint,fade),2.9*fade);
  }
  for(let j=0;j<41;j++){
   const q=C((t-2050-prng(j+11)*74)/(528+prng(j+513)*451));
   if(q<=0||q>=1)continue;
   const u=1-(1-q)**3,n=j*2.4;
   const d=u*(35+prng(j+430)*64);
   const X=ox+d*cos(n)+17*q,Y=oy+d*.8*sin(n)+44*q*q;
   const a=pulse(q,0,.08,.43,1);
   if(j%3===0)facet(X,Y,(4+4*prng(j))*(1-.46*q),a,n+q*4,rad?night:gold);
   else if(q<.46)spark(X,Y,n,23*(1-q/.46),1.45,j%3===1?tint:gold,a);
   star(X,Y,4*(1-.47*q),a*.81,j%2?cream:tint,q)
  }
 }
 // The spent thread unwinds in reverse, taking health back into the
 // brooch. Keep the outgoing and restorative effects visually distinct.
 if(t<2290)return;
 const receive=pulse(t,2720,2960,3150,3480);
 if(under){
  glow(cx,cy,67,teal,.58*receive);
  if(receive>.005){
   for(let j=0;j<3;j++){
    const q=mod((t-2710)/710+j/3,1);
    ring(cx,146-57*q,39+24*q,7+10*q,col(j?teal:cream,receive*sin(q*PI)),1.3);
   }
  }
  return
 }
 for(let j=0;j<3;j++){
  const u=(t-2290-88*j)/557;
  const a=pulse(u,0,.14,.81,1.32),front=R(u,0,1),tail=R(u,.23,1.32);
  if(a<.001||front<=tail)continue;
  const curve=q=>{
   const f=mix(tail,front,q),w=sin(PI*f);
   return [mix(ox,cx,f),mix(oy,cy,f)+w*((j-1)*23-22+sin(f*7-j*1.86+t*.006)*16)]
  };
  const [X,Y]=curve(1);
  silk(curve,38,a,j===0?1:.7,j,true);
  glow(X,Y,17,teal,.85*a);star(X,Y,8.8,a,white,u*1.7);
 }
 if(receive>.01){
  glow(cx,cy,25,teal,.79*receive);star(cx,cy,15,receive,white,-.13);
  for(let j=0;j<12;j++){
   const q=C((t-2720-prng(271+j)*273)/492);
   if(q<=0||q>=1)continue;
   const X=cx+(j%2?1:-1)*(24+prng(140+j)*28),Y=cy+29+18*prng(j+19)-70*q;
   const a=sin(PI*q);
   if(j%3===0)cross(X,Y,5.7,a,white,teal);else star(X,Y,4.4,a,j%2?teal:cream,q)
  }
 }
}

 function well(start,stop,power=1){
  if(t<start||t>stop)return;
  const u=(t-start)/(stop-start),a=sin(PI*u);
  if(under){
   glow(x,117,70*power,aqua,a*.65);
   for(let j=0;j<3;j++){
    const q=mod(u*1.82+j*.333,1);
    ring(x,ground-3-q*52,41*z*power+10*q,8+q*5,col(aqua,a*(1-q)),.8+2*(1-q));
   }
   ring(x,ground-1,53*z*power,9,col(light,a),1.5)
  }
  for(let j=0;j<19;j++){
   if(under!==(j%2===1))continue;
   const f=mod(u*1.22+prng(j+254),1),dx=(j%2===0?-1:1)*(18+37*prng(j+64))*z*power;
   let X=x+dx+sin(f*6+j)*7,Y=ground-5-f*95*z;
   if(j%4===0)cross(X,Y,3+2*prng(j+9),a*sin(PI*f));
   else star(X,Y,2+prng(j+62)*3,a*sin(PI*f),j%2?white:aqua,.13)
  }
  if(!under)gleam(cx,cy,a*.8,power)
 }
 function team(){
  const spectrum=[hot,light,aqua,white,light,trim,aqua];const amt=pulse(t,66,322,1040,1335);
  if(!amt)return;
  if(under){
   glow(x,ground-29,90,fire,.28*amt);
   ring(x,ground-6,101,12,col(aqua,.63*amt),1.02);
   for(let j=0;j<2;j++){
    const f=mod(t/660+j*.5,1);
    ring(x,ground-5,10+f*112,2+f*15,col(light,amt*(1-f)),2.7)
   }
  }
  const points=[[x-89,91],[x+83,68],[x+97,122]];
  for(const [m,[tx,ty]] of points.entries()){
   let at=400+m*300,u=C((t-at+239)/235),v=C((t-at)/340),p=pulse(t,at-332,at-131,at+216,at+382);
   if(!p)continue;
   if(under){
     local(tx,ty,p,()=>{
      glow(0,0,38,aqua,.5+.35*v);
      g.beginPath();g.moveTo(-13,-7);g.lineTo(0,-15);g.lineTo(13,-7);g.lineTo(13,7);g.lineTo(0,15);g.lineTo(-13,7);g.closePath();
      g.fillStyle='#11515f';g.fill();g.strokeStyle=aqua;g.lineWidth=1.1;g.stroke();
      ring(0,0,16+v*20,16+v*20,col(white,1-v),1.5*(1-v));
      cross(0,0,5.8+2*sin(v*PI),.45+.55*u,white,aqua)
     });
     for(let j=0;j<=13;j++){
      const f=Math.max(0,u-j*.025);
      const [u0,v0]=s.hands[+(m>0)],xx=mix(u0,tx,f),yy=mix(v0,ty,f)-sin(f*PI)*38;
      ball(xx,yy,(1-j/15)*3,col(j<4?white:spectrum[(m+j)%7],p*(1-v)));
      if(j===0)gleam(xx,yy,p*(1-v),1.12)
     }
    }else{
     gust(tx,ty,v,.49,8);if(v>0)star(tx+9,ty-9-12*v,5,1-v,hot,.1)
    }
  }
  if(!under)gleam(cx,cy,amt,1.2);
 }
 const spectrum=[hot,light,trim,white,fire,light,hot];
 const [ox,oy,spin,sz,guard,dim]=s.disc;
 function spindle(a){
  if(under||a<.01)return;
  const [A,B]=s.hands, u=TAU*t/2300;
  local(hx,hy,a,()=>{
   const h=(B[1]-A[1])/(2*z);
   const X=(A[0]-hx)/z-7,Y=(B[0]-hx)/z-7;
   if(!rad){
    const d='M'+X+' '+(-h+2)+' C'+(X-11)+' '+(h*.41)+' 14 '+(-h*.45)+' '+Y+' '+(h-3);
    path(d,null,col(fire,.37),3.8);path(d,null,light,1.74);path(d,null,white,.7);
    glow(-1,0,12,light,.88);star(-1,0,5+sin(2*u),1,white,u*.5)
   }else{
    for(let j=0;j<2;j++){
     local(-1,0,1,()=>{ring(0,0,10,3.7,j?light:'#ffd28c',.68);ball(cos(u+j*PI)*10,sin(u+j*PI)*3.7,1.06,white)},1,j?-1.01:.15)
    }
    glow(-1,0,10,light,.84);glow(-1,0,6,hot,.93);ball(-1,0,2.64+.41*sin(u*2),hot);star(-1,0,4.03,.9,white,-.1);
   }
  },z)
 }
 const end=actions[i].ms-actions[i].pre;
 spindle(i===0?1:i===22?R(t,630,808):1-R(t,-5,94)+(i===20?0:R(t,end-441,end-238)));
 if(i===0||t<0&&i!==22)return;
 if(i===15){solarThread();return}
 if(i===18){well(30,1320);return}
 if(i===21){team();return}
 if(i===20){
   hit(238,79,0,.77);
   if(under){
    for(let j=0;j<18;j++){
      const v=C((t-12-j*29)/803),th=j*TAU/18;
      star(ox+z*(31+v*13)*cos(th),Math.min(ground-3,oy+z*31*sin(th)+83*v*v),4*(1-v),sin(v*PI),j%2?light:fire,th+v)
    }
    blastRing(x,148,1460,.57);
    for(let a of s.hands)blastRing(a[0],149,680,.24);
   }
   return;
 }
 if(i===19){
   let q=pulse(t,208,685,1484,2146);
   if(under){
    sun(ox,oy,29*z*q,.86*q,false);glow(cx,cy,96,fire,q*.44);
    for(let j=0;j<30;j++){
     let a=prng(j+99),u=mod(t/1444+a,1);
     star(x+(j%2?1:-1)*(22+42*a+22*u),152-123*u,(2+prng(4+j)*4)*z,sin(PI*u)*q,j%3?light:white,.47*u);
    }
   }else{
    gleam(x,y,q*R(t,488,734),1.4);
    for(let [a,b] of s.hands)star(a-3,b-6,8,q,hot,t*.002);
   }
   return;
 }
 if(i===17){hit(X-11,Y-4,0,.93);return}
 if(i===16||i===22){
   const q=guard,h=i===22?pulse(t,-20,17,49,339):0;
   if(under){glow(ox,oy,69*z,fire,.5*q);ring(x,ground-4,64*z,11,col(light,q*.67),1.1)}
   else local(ox,oy,q,()=>{
     const r=41+5*h;
     ball(0,0,r,col(light,.07+.34*h));ring(0,0,r,r,hot,1.03+2*h);
     for(let n=0;n<8;n++){
      let f=n*PI/4+spin,d=f+PI/4;
      join(r*cos(f),r*sin(f),r*cos(d),r*sin(d),light,.75,.81);
      star(r*cos(f),r*sin(f),4.4,.89,hot,f);
     }
     ring(0,0,44,44,light,2,PI-.86,PI+.86);
   },sz);
   if(i===22)hit(X-88*z,Y+3,0,1.04);return
 }
 // Sunbeam, delayed second ring, psi pulse, flare and ally mend.
 if([2,7,11,12,13].includes(i)){
   const ax=i===11?fx:hx-6,ay=i===11?fy:hy;
   const power=i===12?1.22:i===7?.8:1;
   hold(ax,ay,pulse(t,9,153,199,328),.83*power);
   if(i===7){
     for(let j=0;j<3;j++){
      const dt=148*j,u=C((t-171-dt)/218),v=pulse(t,136+dt,216+dt,331+dt,442+dt);
      let X=mix(ax,77,u),Y=mix(ay,101,u);
      if(!under&&v>0){
       for(let m=0;m<4;m++){
        let a=9+19*u-m*2;
        ring(X+7*m,Y,a*.52,a,m===0?white:m%2?light:fire,(2.7-.69*m)*v)
       }
       gleam(X,Y,v,.84);gleam(ax,ay,v,.67);
      }
      hit(104,101,340+dt,j?.77:.87);
     }return
   }
   if(!under){
    let f=R(t,189,340),a=pulse(t,182,314,i===2?494:378,i===2?686:548);
    let U=mix(ax,103,f),V=mix(ay,102,f);
    if(i===11){
     for(let j=-1;j<=1;j++){
       const L=12*j*4*f*(1-f);
       spark(U,V+L,PI,47,5,edge,a);spark(U,V+L,PI,36,2.3,j===0?white:light,a);
       star(U,V+L,5,a,white,.38);
     }
    }else if(i===13){
      for(let j of [-1,1])for(let l=0;l<20;l++){
       const p=C(f-.02*l),xx=mix(ax,103,p),yy=mix(ay,102,p)+j*14*sin(p*PI*2);
       ball(xx,yy,3.7-l*.17,col(j>0?light:mist,a*(1-l/20)));
       if(l===0)star(xx,yy,6,a,white)
      }
    }else{
     for(let [w,c,opacity] of [[28,fire,.16],[16,fire,.54],[9,light,.92],[4,white,1]])ray(ax,ay,U,V,w*a*power,c,a*opacity);
     if(i===2)for(let j=0;j<3;j++){
       let p=mod(t/289+j/3,1)*f;
       local(mix(ax,103,p),mix(ay,102,p),a,()=>ring(0,0,7,20,hot,1.2),.73+p*.31,-.14)
     }
    }
    if(i===12)sun(ax,ay,13*z*pulse(t,30,213,417,637),pulse(t,16,181,450,660));
    else gleam(ax,ay,pulse(t,48,193,316,467),power);
   }
   hit(104,101,340,power);
   if(i===12){restore(428,740,21,.87);well(625,1138,.62)}
   if(i===13&&!under&&t>340&&t<703){
    const u=R(t,340,632), [dx,dy]=s.hands[1],a=pulse(t,340,407,600,703);
    for(let n=0;n<34;n++){
     const f=C(u-.016*n),xx=mix(104,dx,f),yy=mix(101,dy,f)-sin(f*PI)*42;
     ball(xx,yy,2.1*(1-n/34),col(n<4?white:n<15?light:aqua,a));
     if(n<1)gleam(xx,yy,a,.86);
    }
   }
   if(i===13&&t>=454&&t<1214){
    let m=pulse(t,455,639,925,1213),[b,c]=s.hands[1],p=R(t,551,796),u=R(t,796,1149);
    if(under){
      glow(322,61,34,aqua,m*.57);
      ring(322,61,17+18*u,17+18*u,col(aqua,(1-u)*m),1.3);
      ring(322,61,14,14,col(light,m),1.5);
      ball(322,61,13,col('#11515f',m))
    }else{
      for(let j=0;j<24;j++){
       const q=C(p-j*.026),X=mix(b,322,q),Y=mix(c,61,q)-sin(q*PI)*28;
       ball(X,Y,(1-j/24)*3.5,col(j<3?white:aqua,m*(1-u)));
       if(!j)gleam(X,Y,m*(1-u),.92)
      }
      cross(322,61,7.1+3*sin(PI*u),(.39+.61*p)*m);gust(322,61,u,.52,10)
    }
   }
   return;
 }
 const m=sample(i,340,rad),U=m.fx,V=m.fy,hitY=V;
 function ghost(dt,a){
  if(!under||a<.01)return;
  const m=sample(i,t-dt,rad);local(0,0,a,()=>drawBody(g,m,true))
 }
 function shatter(X,Y){
  const v=C((t-341)/422),a=pulse(t,170,295,392,735);
  if(!under&&a>0) for(let j=0;j<8;j++){
   let angle=TAU*j/8,belly=27+v*(15+26*prng(j)),U=X+cos(angle)*belly,V=Y+sin(angle)*belly+30*v*v;
   local(U,V,a,()=>{path('M0 -11L12 -7L6 7L-17 0Z',col(light,.32),trim,1)},1-v*.58,angle+v*(j%2?2:-2))
  }
 }
 function blade(x,y,rot,size,at=340){
  const u=C((t-at+92)/287),a=pulse(u,0,.28,.47,1);
  if(under||a<.001)return;
  local(x,y,a,()=>{
   for(let j=0;j<7;j++){
    const hue=spectrum[j];
    g.save();g.translate(0,1.25*j);path('M-53 17 Q-7 -19 56 0 Q-5 -14 -53 17Z',hue);g.restore();
   }
   path('M-53 17 Q-7 -21 56 0 Q-5 -18 -53 17Z',white);
   star(52-95*u,-6+12*u*u,6,a,white,.23)
  },size*(.64+.36*a),rot+(u-.4)*.53)
 }
 switch(i){
 case 1: wind(169,348,.61);blade(U,hitY-8,1.18,1.16);hit(U,hitY,340,.93);break;
 case 3: if(!under&&t>=230&&t<425)for(let j=-1;j<=1;j++)spark(fx,fy+j*4,PI,39-12*abs(j),1.26,j?light:white,pulse(t,230,308,341,425));
   hit(U,hitY,340,.75);break;
 case 4:wind(103,361,1.04);if(!under)slash(U,hitY-12,323,-1.08,1.07);blastRing(U,150,341,1.25);hit(U,hitY-8,340,1.11);break;
 case 5:wind(131,351,.67);if(!under){gleam(fx,fy,pulse(t,188,258,365,478));slash(U,hitY-5,330,.89,1.04,true)}
   shatter(U,hitY-7);hit(U,hitY,340,1.03);break;
 case 6:if(!under){const v=pulse(t,208,313,357,521);gleam(fx,fy,v,1.07);for(let j=0;j<3;j++){const a=C((t-326-j*49)/286);ring(U,V-20*a,12+10*a,6+14*a,col(spectrum[j*2],sin(a*PI)),1.47)}}
   hit(U,hitY,340,.75);break;
 case 8:wind(182,396,1.1);blade(U,hitY-9,-.86,1.04,321);blade(U,hitY,1.31,.89,383);hit(U,hitY,340,1.08);break;
 case 9:ghost(95,.20*pulse(t,187,254,340,436));ghost(47,.37*pulse(t,183,253,346,418));wind(139,361,1.04);
    if(!under){spark(U+10,V,PI,133,2.35,white,pulse(t,258,325,360,430));slash(U,V,357,-.63,.88,true)}
    hit(U,hitY,340,1.16);break;
 case 10: wind(119,333,.79);shatter(U,V);if(!under)slash(U,V,339,-1.48,1.07);
    hit(U,V,340,1.22);blastRing(U,151,402,.87);break;
 case 14: wind(135,341,1.34,180);blastRing(U,149,340,1.66);hit(U,hitY,340,1.47);
    if(under){const v=C((t-323)/543);for(let j=0;j<9;j++){
     const p=prng(j+97),sx=110+(j-4)*16,ht=(32+p*67)*sin(PI*v);
     spark(sx,147-ht,-PI*.5,ht,3+prng(j)*4,spectrum[j%7],.97*sin(PI*v))
    }}
    break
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
