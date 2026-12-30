// Tideclaw • Standard and Radiant battle animation
window.ScanbornRemakes.register('Tideclaw', function(images){
'use strict';
const atlas={std:[
  {"name":"alert","rect":[3,3,442,438],"src":"std","size":0.2579185520361991,"mouth":[-23.471,-42.176],"tip":[-36.882,-14.837],"front":[-37.398,44.742],"back":[33.529,45],"tail":[40.493,-26.186],"pivot":[195,263.5263157894737],"edge":[-50.294,-67.968,63.448,44.742]},
  {"name":"coil","rect":[451,3,442,275],"src":"std","size":0.2986425339366516,"mouth":[-53.158,-4.575],"tip":[23.891,-4.276],"front":[-35.837,42.611],"back":[32.253,45],"tail":[42.109,-22.792],"pivot":[217,124.31818181818181],"edge":[-64.805,-37.127,66.896,44.701]},
  {"name":"leap","rect":[899,3,442,328],"src":"std","size":0.31221719457013575,"mouth":[-38.09,-30.869],"tip":[-59.009,-18.068],"front":[-36.217,21.584],"back":[46.208,45],"tail":[47.457,-20.253],"pivot":[222,183.8695652173913],"edge":[-69.312,-57.407,68.376,44.688]},
  {"name":"snap","rect":[1347,3,442,300],"src":"std","size":0.32805429864253394,"mouth":[-37.398,-23.563],"tip":[-63.971,-14.05],"front":[-51.176,40.079],"back":[47.568,45],"tail":[41.007,-29.796],"pivot":[235,162.82758620689654],"edge":[-77.093,-53.416,67.579,44.672]},
  {"name":"clamp","rect":[1795,3,442,300],"src":"std","size":0.32805429864253394,"mouth":[-38.71,-25.86],"tip":[-63.314,-14.706],"front":[-50.848,39.751],"back":[48.224,45],"tail":[40.679,-29.468],"pivot":[235,162.82758620689654],"edge":[-77.093,-53.416,67.579,44.672]},
  {"name":"rake","rect":[3,451,442,308],"src":"std","size":0.31221719457013575,"mouth":[-25.602,-23.376],"tip":[-61.819,-23.063],"front":[-41.525,39.692],"back":[43.086,45],"tail":[40.276,-27.122],"pivot":[237,163.8695652173913],"edge":[-73.995,-51.163,63.692,44.688]},
  {"name":"brace","rect":[451,451,442,397],"src":"std","size":0.2828054298642534,"mouth":[-31.957,-34.468],"tip":[-50.339,-12.127],"front":[-44.966,44.152],"back":[42.986,45],"tail":[38.179,-25.419],"pivot":[217,237.88],"edge":[-61.369,-67.274,63.348,44.717]},
  {"name":"shield","rect":[899,451,442,417],"src":"std","size":0.2669683257918552,"mouth":[-15.751,-27.615],"tip":[-11.48,-34.023],"front":[-42.448,44.199],"back":[43.783,45],"tail":[30.968,-26.014],"pivot":[213,248.4406779661017],"edge":[-56.864,-66.326,60.869,44.733]},
  {"name":"recoil","rect":[1347,451,442,439],"src":"std","size":0.2579185520361991,"mouth":[-1.548,-52.751],"tip":[-38.172,-27.475],"front":[-38.688,43.195],"back":[34.819,45],"tail":[45.394,-23.864],"pivot":[201,264.5263157894737],"edge":[-51.842,-68.226,61.9,44.742]},
  {"name":"proud","rect":[1795,451,411,442],"src":"std","size":0.26277372262773724,"mouth":[-14.19,-55.38],"tip":[-36.526,-3.613],"front":[-36.788,43.949],"back":[32.058,45],"tail":[30.745,-26.212],"pivot":[186,270.75],"edge":[-48.876,-71.146,58.861,44.737]},
  {"name":"cheer","rect":[3,899,416,442],"src":"std","size":0.2620192307692308,"mouth":[-11.267,-46.445],"tip":[-31.442,-58.76],"front":[-37.993,44.214],"back":[35.373,45],"tail":[30.918,-23.125],"pivot":[191,270.25688073394497],"edge":[-50.046,-70.813,58.692,44.738]},
  {"name":"rest","rect":[451,899,442,161],"src":"std","size":0.31221719457013575,"mouth":[-47.145,35.321],"tip":[-41.525,39.068],"front":[-41.213,44.376],"back":[29.348,45],"tail":[44.023,44.063],"pivot":[207,16.86956521739131],"edge":[-64.629,-5.267,73.059,44.688]},
  {"name":"charge","rect":[899,899,376,442],"src":"std","size":0.2632978723404255,"mouth":[-15.008,-43.205],"tip":[-16.324,-28.723],"front":[-33.702,42.367],"back":[33.439,45],"tail":[25.803,-30.303],"pivot":[175,271.09090909090907],"edge":[-46.077,-71.378,52.66,44.737]},
  {"name":"release","rect":[1347,899,442,359],"src":"std","size":0.3076923076923077,"mouth":[-26.462,-35],"tip":[-59.077,-31],"front":[-43.692,41.308],"back":[50.154,45],"tail":[31.385,-28.231],"pivot":[233,212.75],"edge":[-71.692,-65.462,64,44.692]},
  {"name":"jump","rect":[1795,899,342,442],"src":"std","size":0.24561403508771928,"mouth":[-17.193,-25.737],"tip":[-21.368,-52.754],"front":[-19.895,33.211],"back":[0.246,45],"tail":[23.333,-21.07],"pivot":[138,258.7857142857143],"edge":[-33.895,-63.561,49.86,44.754]},
  {"name":"landing","rect":[3,1347,442,340],"src":"std","size":0.2986425339366516,"mouth":[-32.851,-15.027],"tip":[-30.462,37.833],"front":[-49.575,44.403],"back":[40.018,45],"tail":[42.109,-41.905],"pivot":[211,189.3181818181818],"edge":[-63.014,-56.538,68.688,44.701]},
  {"name":"spread","rect":[451,1347,442,409],"src":"std","size":0.27828054298642535,"mouth":[-18.645,-39.597],"tip":[-50.369,-23.457],"front":[-41.742,44.165],"back":[44.803,45],"tail":[28.106,-31.527],"pivot":[229,247.2926829268293],"edge":[-63.726,-68.817,58.995,44.722]},
  {"name":"clap","rect":[899,1347,442,431],"src":"std","size":0.2647058823529412,"mouth":[-23.824,-37.853],"tip":[-46.059,-27],"front":[-45.794,44.735],"back":[38.118,45],"tail":[26.206,-33.353],"pivot":[224,261],"edge":[-59.294,-69.088,57.441,44.735]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.2579185520361991,"mouth":[-26.824,-37.792],"tip":[-41.009,-13.805],"front":[-38.172,40.615],"back":[39.977,45],"tail":[41.783,-23.864],"pivot":[201,260.5263157894737],"edge":[-50.552,-61.52,60.869,44.742]},
  {"name":"ready-stance","rect":[4,4,345,327],"src":"std2","size":0.35,"mouth":[-21,-40.75],"tip":[-40.6,-13.45],"front":[-39.2,45],"back":[39.2,45],"tail":[43.75,-25],"pivot":[155,193.42857142857142],"edge":[-52.85,-66.65,64.75,45.35]},
  {"name":"inhale","rect":[353,4,355,329],"src":"std2","size":0.35,"mouth":[-19.075,-47.05],"tip":[-43.575,-17.65],"front":[-39.025,45],"back":[39.025,45],"tail":[48.475,-32],"pivot":[159.5,195.42857142857142],"edge":[-54.775,-67,67.025,45.35]},
  {"name":"exhale","rect":[712,4,360,298],"src":"std2","size":0.35,"mouth":[-32.025,-27.45],"tip":[-49.875,-5.75],"front":[-38.675,45],"back":[38.675,45],"tail":[45.675,-16.95],"pivot":[173.5,164.42857142857142],"edge":[-59.675,-56.15,63.525,45]},
  {"name":"low-crouch","rect":[1076,4,356,275],"src":"std2","size":0.364,"mouth":[-46.228,-4.504],"tip":[-35.308,36.992],"front":[-34.216,45],"back":[38.22,37.72],"tail":[24.388,-38.72],"pivot":[173,146.37362637362637],"edge":[-56.42,-51.824,65.156,45.364]},
  {"name":"high-guard","rect":[4,337,326,316],"src":"std2","size":0.36,"mouth":[-20.88,-36],"tip":[-42.12,-15.12],"front":[-39.96,45],"back":[37.8,45],"tail":[30.6,-27],"pivot":[153,186],"edge":[-53.64,-65.52,60.48,45.36]},
  {"name":"fin-sweep","rect":[334,337,391,276],"src":"std2","size":0.368,"mouth":[-39.008,-26.76],"tip":[-64.4,-14.616],"front":[-50.416,45],"back":[53.36,45],"tail":[33.488,-33.384],"pivot":[209,148.7173913043478],"edge":[-75.44,-53.624,65.504,45.368]},
  {"name":"jab","rect":[729,337,351,299],"src":"std2","size":0.365,"mouth":[-18.615,-36.395],"tip":[-49.275,-23.985],"front":[-39.785,45],"back":[40.15,45],"tail":[39.42,-29.095],"pivot":[167,170.71232876712327],"edge":[-59.86,-60.85,65.335,45.365]},
  {"name":"palm-cast","rect":[1084,337,354,281],"src":"std2","size":0.368,"mouth":[-16.56,-28.6],"tip":[-43.792,-20.136],"front":[-47.104,45],"back":[47.84,44.632],"tail":[36.064,-29.336],"pivot":[171,153.7173913043478],"edge":[-61.456,-55.096,65.504,45]},
  {"name":"tucked-leap","rect":[4,657,264,355],"src":"std2","size":0.346,"mouth":[-20.76,-37.002],"tip":[-2.768,-64.682],"front":[-26.642,12.822],"back":[-1.038,25.278],"tail":[18.338,42.924],"pivot":[121,220.9421965317919],"edge":[-40.482,-75.408,48.094,44.654]},
  {"name":"crossed-wrists","rect":[272,657,350,303],"src":"std2","size":0.361,"mouth":[-16.606,-25.395],"tip":[-29.602,-27.2],"front":[-46.93,45],"back":[42.959,45],"tail":[35.378,-25.034],"pivot":[170,173.34626038781164],"edge":[-60.287,-61.134,63.536,45]},
  {"name":"salute","rect":[626,657,324,348],"src":"std2","size":0.352,"mouth":[-11.264,-48.984],"tip":[-47.168,-34.552],"front":[2.816,45],"back":[2.816,45],"tail":[29.92,-29.272],"pivot":[165,215.1590909090909],"edge":[-56.672,-74.68,54.56,45]},
  {"name":"kneel","rect":[954,657,341,207],"src":"std2","size":0.368,"mouth":[-34.592,13.352],"tip":[-40.848,37.64],"front":[-42.32,43.528],"back":[34.224,45],"tail":[40.848,-7.624],"pivot":[147,76.71739130434783],"edge":[-52.624,-27.128,69.92,46.104]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.42567567567567566,"mouth":[-49.378,-16.723],"tip":[-18.73,33.507],"front":[-19.155,45],"back":[45.547,40.743],"tail":[34.905,-45.243],"pivot":[153,170.28571428571428],"edge":[-64.277,-63.973,59.595,44.574]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.46621621621621623,"mouth":[-44.291,16.095],"tip":[-29.372,36.608],"front":[-29.372,45],"back":[32.635,35.209],"tail":[48.02,-11.878],"pivot":[149,124.47826086956522],"edge":[-68.534,-23.068,67.135,44.534]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.4864864864864865,"mouth":[-46.703,7.541],"tip":[-46.703,22.135],"front":[-45.73,33.324],"back":[48.649,45],"tail":[50.108,-21.162],"pivot":[147,140.5],"edge":[-70.541,-37.703,71.027,44.514]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.49324324324324326,"mouth":[-46.858,-2.845],"tip":[-51.791,11.953],"front":[-35.02,29.216],"back":[53.27,45],"tail":[47.845,-27.014],"pivot":[152,147.76712328767124],"edge":[-73.986,-44.77,69.547,44.507]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.49324324324324326,"mouth":[-47.845,-5.311],"tip":[-52.777,11.459],"front":[-34.527,28.23],"back":[54.257,45],"tail":[47.351,-28.493],"pivot":[152,148.76712328767124],"edge":[-73.986,-45.757,69.547,44.507]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.47635135135135137,"mouth":[-35.25,-11.209],"tip":[-62.402,-22.166],"front":[-22.865,45],"back":[56.686,43.571],"tail":[37.155,-32.169],"pivot":[154,157.53191489361703],"edge":[-72.405,-54.081,66.213,44.524]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.4391891891891892,"mouth":[-49.628,18.209],"tip":[-20.203,34.899],"front":[-21.081,45],"back":[38.649,36.655],"tail":[36.453,-40.642],"pivot":[154,167.53846153846155],"edge":[-66.318,-62.162,61.047,44.561]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.4189189189189189,"mouth":[-15.919,-28.311],"tip":[-12.149,-42.135],"front":[-41.892,42.486],"back":[37.703,45],"tail":[43.568,-30.824],"pivot":[133,181.5806451612903],"edge":[-54.878,-73.135,67.027,45]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.40878378378378377,"mouth":[-0.818,-48.203],"tip":[-39.243,-26.128],"front":[-39.243,41.73],"back":[30.25,45],"tail":[53.142,-11.821],"pivot":[124,168.91735537190084],"edge":[-49.872,-62.51,69.084,45]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.40202702702702703,"mouth":[-9.649,-57.115],"tip":[-35.378,-2.841],"front":[-33.368,43.794],"back":[30.554,45],"tail":[48.243,-21.334],"pivot":[125,182.0672268907563],"edge":[-46.233,-72.392,64.324,44.598]},
  {"name":"cheer","rect":[2,602,296,296],"src":"rad","size":0.40540540540540543,"mouth":[-8.108,-50.27],"tip":[-28.378,-64.865],"front":[-34.865,43.378],"back":[32.027,45],"tail":[44.189,-20.27],"pivot":[129,183],"edge":[-45.811,-73.378,60.811,44.595]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.46283783783783783,"mouth":[-40.73,37.595],"tip":[-41.193,39.909],"front":[-40.73,45],"back":[18.514,43.149],"tail":[46.747,40.372],"pivot":[137,89.77372262773723],"edge":[-62.483,-1.284,72.203,54.257]},
  {"name":"charge","rect":[602,602,296,296],"src":"rad","size":0.3952702702702703,"mouth":[-16.997,-42.355],"tip":[-21.345,-28.52],"front":[-30.831,44.209],"back":[30.831,45],"tail":[39.132,-33.264],"pivot":[124,179.15384615384616],"edge":[-42.689,-70.024,61.267,45]},
  {"name":"release","rect":[902,602,296,296],"src":"rad","size":0.4527027027027027,"mouth":[-24.899,-41.466],"tip":[-52.514,-32.412],"front":[-38.48,41.378],"back":[38.48,45],"tail":[39.385,-39.655],"pivot":[161,172.59701492537312],"edge":[-71.98,-67.27,59.757,44.547]},
  {"name":"jump","rect":[1202,602,296,296],"src":"rad","size":0.36824324324324326,"mouth":[-13.993,-23.861],"tip":[-21.358,-54.426],"front":[-18.044,28.797],"back":[-1.473,45],"tail":[30.932,-26.807],"pivot":[118,171.7981651376147],"edge":[-32.774,-62.527,54.5,44.632]},
  {"name":"landing","rect":[2,902,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-30.554,-30.486],"tip":[-27.409,33.318],"front":[-48.078,38.709],"back":[38.642,40.956],"tail":[48.527,-48.459],"pivot":[140,169.84962406015038],"edge":[-62.007,-64.635,68.747,44.551]},
  {"name":"spread","rect":[302,902,296,296],"src":"rad","size":0.4155405405405405,"mouth":[-16.206,-43.51],"tip":[-50.28,-32.291],"front":[-41.139,44.169],"back":[43.216,45],"tail":[39.476,-48.912],"pivot":[149,181.7073170731707],"edge":[-61.084,-73.429,59.838,44.584]},
  {"name":"clap","rect":[602,902,296,296],"src":"rad","size":0.39864864864864863,"mouth":[-19.932,-38.716],"tip":[-42.257,-31.142],"front":[-39.865,43.804],"back":[34.284,45],"tail":[36.277,-45.493],"pivot":[142,181.1186440677966],"edge":[-54.615,-71.405,59,44.601]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.4358108108108108,"mouth":[-46.632,6.213],"tip":[-18.74,37.155],"front":[-19.176,45],"back":[48.375,37.591],"tail":[41.402,-33.446],"pivot":[152,149.74418604651163],"edge":[-65.372,-46.956,61.449,45]},
  {"name":"ready-stance","rect":[4,4,317,304],"src":"rad2","size":0.371,"mouth":[-21.147,-36.991],"tip":[-40.439,-15.473],"front":[-36.729,45],"back":[36.729,45],"tail":[46.746,-52.202],"pivot":[144,177.70619946091642],"edge":[-52.311,-64.445,62.328,45]},
  {"name":"inhale","rect":[325,4,327,316],"src":"rad2","size":0.368,"mouth":[-9.936,-45.16],"tip":[-40.848,-11.672],"front":[-34.592,45],"back":[34.592,45],"tail":[47.104,-55.832],"pivot":[147,188.7173913043478],"edge":[-52.624,-67.976,64.4,45]},
  {"name":"exhale","rect":[656,4,342,279],"src":"rad2","size":0.373,"mouth":[-24.991,-22.14],"tip":[-50.728,-4.609],"front":[-36.927,45],"back":[36.927,45],"tail":[48.49,-43.401],"pivot":[168,153.35656836461126],"edge":[-61.545,-55.71,63.037,45]},
  {"name":"low-crouch","rect":[1002,4,337,279],"src":"rad2","size":0.388,"mouth":[-47.336,6.2],"tip":[-47.724,37.628],"front":[-47.336,45],"back":[40.74,43.836],"tail":[41.128,-48.12],"pivot":[175,158.02061855670104],"edge":[-63.244,-60.148,60.916,45]},
  {"name":"high-guard","rect":[4,324,304,312],"src":"rad2","size":0.374,"mouth":[-23.936,-35.41],"tip":[-2.992,-61.964],"front":[-37.026,45],"back":[41.888,45],"tail":[43.384,-47.378],"pivot":[140,186.67914438502675],"edge":[-50.864,-68.696,59.466,45]},
  {"name":"fin-sweep","rect":[312,324,367,294],"src":"rad2","size":0.395,"mouth":[-35.55,-30.05],"tip":[-68.73,-21.755],"front":[-39.105,45],"back":[52.535,44.605],"tail":[39.895,-55.725],"pivot":[205,175.0759493670886],"edge":[-79.395,-67.97,62.015,45.395]},
  {"name":"jab","rect":[683,324,334,289],"src":"rad2","size":0.381,"mouth":[-22.098,-33.105],"tip":[-55.245,-24.723],"front":[-36.195,45],"back":[35.052,45],"tail":[43.434,-50.631],"pivot":[177,165.88976377952756],"edge":[-65.913,-61.68,57.912,45]},
  {"name":"palm-cast","rect":[1021,324,341,291],"src":"rad2","size":0.382,"mouth":[-16.044,-30.254],"tip":[-46.986,-22.996],"front":[-48.514,45],"back":[49.66,44.618],"tail":[44.694,-48.208],"pivot":[171,168.19895287958116],"edge":[-63.794,-62.724,63.03,45]},
  {"name":"tucked-leap","rect":[4,640,284,330],"src":"rad2","size":0.353,"mouth":[-19.768,-33.366],"tip":[-10.237,-64.077],"front":[-21.886,25.232],"back":[3.883,44.647],"tail":[39.183,-36.543],"pivot":[126,198.52124645892349],"edge":[-43.066,-68.666,54.009,44.647]},
  {"name":"crossed-wrists","rect":[292,640,322,296],"src":"rad2","size":0.385,"mouth":[-15.785,-30.845],"tip":[-30.415,-29.305],"front":[-44.275,43.46],"back":[46.2,45],"tail":[48.51,-41.625],"pivot":[151,174.11688311688312],"edge":[-56.98,-65.495,63.91,45]},
  {"name":"salute","rect":[618,640,343,344],"src":"rad2","size":0.356,"mouth":[-17.088,-50.052],"tip":[-48.416,-35.812],"front":[3.56,45],"back":[3.56,45],"tail":[43.076,-38.304],"pivot":[167,212.59550561797752],"edge":[-58.384,-74.616,60.876,45]},
  {"name":"kneel","rect":[965,640,343,215],"src":"rad2","size":0.394,"mouth":[-44.916,11.51],"tip":[-50.826,37.514],"front":[-48.856,43.424],"back":[-11.82,45],"tail":[47.674,-14.494],"pivot":[167,95.78680203045685],"edge":[-64.222,-36.558,67.374,45]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=259,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Fin Snap","ms":1880,"pre":320,"impact":660,"aliases":["Physical Attack"]},
  {"i":2,"name":"Bubble Jet","ms":1760,"pre":320,"impact":660,"aliases":[]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Tidal Bastion","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Tidal Pincer","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Healing Wave","ms":2120,"pre":320,"impact":660,"aliases":[],"self":true},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Tidal Vice","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Crossed Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Fortify","ms":1720,"pre":320,"impact":660,"aliases":[],"self":true,"guard":true},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Arcs record push-off time, landing time, horizontal endpoint and apex height.
// Keys 19–30 are drawn for this remake. A low, three-point crouch
// separates grounded martial arts from the longer diving lunges.
move(1,1080,[19,50,21,104,23,213,16,277,23,312,24,453,25,527,22,621,21,686,27,776,22,876,21,984,19],
 [146,338,183,11],[593,808,X,10]);
move(2,1010,[19,50,21,100,12,171,26,468,12,588,21,739,19,877,20,985,19]);
move(3,768,[19,82,21,204,12,285,25,407,12,503,21,628,19],
 [209,326,197,3],[425,550,X,2]);
move(4,1210,[19,60,21,114,22,166,14,277,27,339,15,533,22,674,21,756,14,908,22,1013,21,1150,19],
 [135,340,164,22],[668,913,X,11]);
move(5,1100,[19,66,21,129,22,211,28,302,26,474,28,571,22,687,27,786,22,887,21,1012,19],
 [164,336,175,7],[608,821,X,9]);
move(6,783,[19,117,21,204,12,297,25,392,12,527,21,640,19],
 [227,320,247,1],[427,519,X,1]);
move(7,1050,[19,46,20,109,12,172,26,508,16,633,21,828,19,925,20,1022,19]);
move(8,1350,[19,47,21,107,28,209,7,279,28,337,26,495,28,624,7,754,28,867,22,963,14,1065,22,1169,21,1284,19],
 [179,338,190,7],[867,1066,X,9]);
move(9,1060,[19,54,21,110,22,167,1,232,2,323,24,449,15,551,22,654,27,794,22,921,21,1007,19],
 [195,335,172,13],[625,829,X,14]);
move(10,1160,[19,56,21,107,12,181,16,340,17,562,12,689,22,767,14,913,22,1005,21,1113,19],
 [178,339,186,9],[705,917,X,11]);
move(11,1110,[19,45,12,116,26,218,12,266,26,366,12,412,26,574,12,742,21,887,19]);
move(12,1480,[19,64,21,123,12,403,16,562,9,962,12,1144,21,1289,19,1377,20,1452,19]);
move(13,1200,[19,49,21,96,12,188,26,479,16,670,12,801,21,961,19,1102,20,1182,19]);
move(14,1430,[19,45,21,84,22,122,14,164,27,279,14,340,15,584,22,726,21,816,22,893,14,1010,27,1129,22,1212,21,1370,19],
 [92,340,161,43],[846,1135,X,19]);
move(21,1377,[19,59,21,117,12,222,28,337,7,691,28,872,7,1018,28,1117,21,1234,19,1310,20,1363,19]);
move(15,3660,[19,106,21,264,22,401,28,602,12,915,16,1164,23,1350,16,2050,17,2448,26,2563,12,2907,9,3155,20,3350,21,3490,19,3570,20,3644,19]);
move(16,1450,[19,66,21,138,28,294,7,979,28,1130,21,1250,19,1327,20,1418,19]);
move(22,1030,[7,397,28,561,12,666,21,791,19,896,20,995,19]);
move(17,904,[8,193,22,345,28,509,21,696,19],[0,146,270,5],[336,506,X,2]);
move(18,1360,[19,83,21,205,12,444,20,815,19,935,21,1165,19,1268,20,1332,19]);
move(19,2700,[19,88,21,157,28,281,12,424,20,555,29,1098,14,1244,10,1754,29,2149,12,2296,19,2418,9],[1099,1416,X,7]);
move(20,2840,[8,219,28,360,21,465,22,590,30,1040,11],[0,182,269,4],[234,385,X,0]);
function idle(t,rad){
 const u=mod(t+(rad?57:0),1980);
 return poseAt([19,194,20,639,19,964,21,1512,19],u);
}
function poseAtTime(i,t,rad){
 let clip=takes[i],sheet=rad?atlas.rad:atlas.std,k=19,x=X,y=Y;
 if(i===22&&t<0)k=7;
 else if(!clip||t<0||t>=clip.span&&i!==19&&i!==20){
  k=idle(t<0?t:i===0?t:t-clip.span,rad);
 }else{
  k=poseAt(clip.poses,t);
  for(const [a,b,x2,h] of clip.arcs){
   if(t<=a)break;
   if(t>=b){x=x2;continue}
   const f=C((t-a)/(b-a));
   x=mix(x,x2,.5*f+.5*step(f));y-=h*4*f*(1-f);break
  }
  if(i===22)x+=6*pulse(t,0,76,114,337);
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1]};
}
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size];
 const lift=Y-y;
 if(lift>.2&&!clean){
  g.save();g.translate(x,151);g.scale(1,.175);
  const size=40-lift*.32;
  const sh=g.createRadialGradient(0,0,0,0,0,size);
  sh.addColorStop(0,'#0309139e');sh.addColorStop(1,'#03091300');
  g.fillStyle=sh;g.fillRect(-size,-size,size*2,size*2);g.restore();
 }
 g.drawImage(images[p.src],a,b,w,h,...box);
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#c7fff5','#53f8e3','#19bbdc','#1767c5','#073988'],
 ['#ffffff','#e3fcff','#7cddff','#1f98ff','#3942d3','#342182']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#ff7495':'#ffe6a3',mist=rad?'#dfcaff':'#86fff0';

 const p=i===17?['#ffffff','#fff3cf','#ff9180','#ff5141','#b81847','#8f1347']:palettes[+rad],[white,hot,light,fire,edge,dark]=p;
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=poseAtTime(i,tn,rad);positions.push([q.x+13,q.y-4])}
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
 function split(at,broken){
  const u=R(t,at,at+392),a=pulse(t,at-232,at-82,at+28,at+444);
  if(!a||!under)return;
  local(115,105,a,()=>{
   for(const sign of [1,-1]){g.save();g.scale(sign,1);g.translate(-u*24,u*7);g.rotate(-u*.61);
    path('M0 -34L-24 -25L-26 -6Q-24 18 0 31L-5 8L2 -1L-6 -11L2 -17Z',col(light,.15),col(hot,.85),1.5);
    path('M-5 -26L-19 -20L-20 -9M-18 4Q-14 14 -7 19',null,fire,2.3);g.restore()
   }
   if(broken&&t>at)for(let j=0;j<14;j++){
    const th=j*2.4,r=u*(32+22*prng(j+2));
    local(cos(th)*r,sin(th)*r+u*15,1-u,()=>{path('M-6 4L-2 -8L4 3Z',j%2?fire:light,hot,.6)},.64+.32*prng(j+12),th+u*2)
   }
  })
 }
 function echo(X,Y,start,duration,power=1){
  const u=(t-start)/duration;if(u<0||u>=1)return;
  const v=1-(1-u)**2;
  local(X,Y,(1-u)**.76,()=>{
   ring(0,0,10+32*v,10+32*v,fire,4*(1-u));
   ring(0,0,13+32*v,13+32*v,hot,1.5*(1-u));
   for(let j=0;j<5;j++){
    const angle=TAU*j/5+u*2;
    ring(0,0,18+34*v,18+34*v,light,1,angle,angle+.68)
   }
  },power)
 }
 function bubble(X,Y,r,a,heal=false){
  local(X,Y,a,()=>{
    const blue=heal?'#1fc9a7':fire,pale=heal?'#a6ffbe':light;
    const grad=g.createRadialGradient(-.25,-.35,.05,.03,.02,1.13);
    grad.addColorStop(0,col(hot,.43));grad.addColorStop(.46,col(blue,.29));grad.addColorStop(.78,col(blue,.94));grad.addColorStop(.94,pale);
    ball(0,0,1,grad);ring(0,0,1,1,hot,.093);
    ring(0,0,.72,.72,white,.172,3.64,4.55);
    ring(0,0,.83,.83,pale,.09,.17,1.28);ball(-.17,-.49,.13,white);ball(.54,.28,.11,hot);
  },r)
 }
 function drop(X,Y,angle,r,a,c=light){
   local(X,Y,a,()=>{
     path('M-3.3 0Q-1.5 -.25 -.32 -.88A1 1 0 1 1 -.32 .88Q-1.9 .18 -3.3 0',c);
     path('M-1.9 -.17Q-.7 -.67 .18 -.69Q1 -.38 .45 -.27Z',hot)
   },r,angle)
 }
 function splash(X,Y,start,amp=1){
   const u=(t-start)/745;
   if(u<0||u>=1)return;
   const a=pulse(u,0,.094,.35,.94),f=1-(1-u)**3;
   local(X,Y,a,()=>{
    if(under){
     glow(0,0,64,fire,.31);
     for(let side of [-1,1])for(let j=0;j<4;j++){
       const z=C((u-.032*j)/.59),r=prng(j+47);
       g.save();g.scale(side,1);g.translate((9+8*j)*f,0);
       g.scale(.26+.73*f,(.49+.43*r)*sin(PI*z)**.8);
       if(z>0&&z<1){
        path('M0 0 Q16 -7 18 -29L22 -21Q23 -37 37 -45Q29 -32 34 -27 Q39 -35 56 -35Q43 -31 38 -18L49 -20Q32 0 18 1Z',col(edge,.82));
        path('M5 0Q16 -3 20 -24L24 -17Q22 -34 36 -44Q30 -27 33 -24Q39 -33 52 -34Q40 -30 36 -15L45 -17Q28 -1 5 0Z',fire);
        path('M12 0Q28 -11 23 -27Q25 -36 37 -45Q29 -33 32 -21Q42 -34 54 -35Q41 -31 36 -20Q30 -7 12 0Z',light);
        path('M23 -24Q22 -37 37 -45Q27 -36 27 -24Q35 -29 34 -23Q44 -37 55 -35Q41 -32 37 -23Q32 -15 33 -19L24 -12Z',white);
       }
       g.restore()
     }
    }
    ring(0,1,16+52*f,4+9*f,col(light,under?.84:.73),1.9,under?PI:0,under?TAU:PI);
    ring(0,2,5+51*f,3+8*f,col(hot,.76),1,under?PI:0,under?TAU:PI);
   },amp);
   for(let j=0;j<(under?21:16);j++){
    const seed=under?j:j+31,dx=(j%2?-1:1)*(27+prng(seed)*57);
    const v=C((u-.093*prng(seed+66))/(.65+.2*prng(seed+251)));
    const h=(9+prng(seed+44)*(under?50:25))*amp;
    const xx=X+dx*amp*(.112+v),yy=Y-h*4*v*(1-v);
    drop(xx,yy,Math.atan2(-4*h*(1-2*v),dx),(.64+1.46*prng(seed+55))*amp,sin(v*PI),j%2?light:fire)
   }
 }
 function ambient(){
   if(under)return;
   const a=i===20?1-R(t,355,1075):1;
   if(!a)return;
   if(rad){
    glow(bx,by,14,light,a*(.18+.10*cos(t*.006)));
    star(bx,by,3.1,a*(.5+.45*sin(t*.004)),hot,t*.0008)
   }
   if(i!==0&&t>0&&![19,18,12].includes(i))return;
   for(let j=0;j<4;j++){
    const u=mod(t/(1300+prng(j)*260)+prng(j+2),1);
    bubble(x+45+10*sin(4*u+j)+5*prng(j+2),147-u*41,1.1+1.3*prng(j+42),.65*a*sin(u*PI));
   }
 }
 function glint(A,B,amt=1){
   if(under)return;
   local(tx,ty,pulse(t,A,A+45,B,B+112),()=>{
     glow(0,0,14,fire,.74);star(0,0,7,1,white,t*.002)
   },amt)
 }
 function jets(){
   const big=i===13,rush=i===11,stream=i===2;
   const launch=rush?135:big?203:186,origin=poseAtTime(i,launch,rad);
   const X=origin.tx-1,Y=origin.ty;
   const charge=pulse(t,8,launch-63,launch,launch+118);
   if(under){
    hold(X,Y,charge,big?.84:.53);
    if(!rush)glow(X,Y,28,fire,charge*.76);
   }else if(s.k===26){
    let power=rush?Math.max(...[135,280,425].map(v=>pulse(t,v-22,v,v+14,v+66))):pulse(t,launch-18,launch+3,launch+51,launch+121);
    glow(X,Y,15,light,power*.76);
    star(X,Y,8,power,white,.17);
   }
   if(i===2){
    const u=R(t,launch,340),a=pulse(t,launch-4,launch+29,389,503);
    if(under){
      local(X,Y,a,()=>{
       g.rotate(Math.atan2(TY-Y,TX-X));
       const w=Math.hypot(TX-X,TY-Y)*u;
       for(let j=0;j<3;j++){
        const sy=j===0?0:j===1?1:-1;
        g.beginPath();g.moveTo(0,0);
        for(let k=0;k<=33;k++){
          const f=k/33;
          g.lineTo(f*w,f*(sin(f*10-t*.029)*3+5*sy))
        }
        g.strokeStyle=[fire,hot,light][j];g.lineWidth=[6,1.4,1.8][j];g.stroke();
       }
      });
    }else {
     for(let j=0;j<13;j++){
       const v=C((t-launch-j*14)/154),amt=pulse(t,launch+j*14-8,launch+j*14+20,340+j*14,395+j*14);
       const r=2.05+3.7*prng(j+11)+(j===0?4:0);
       const xx=mix(X,TX,v),yy=mix(Y,TY,v)+sin(j*7+v*6)*sin(PI*v)*(3+7*prng(j));
       bubble(xx,yy,r,amt);
     }
     for(let j=0;j<16;j++){
       const v=C((t-319-7*j)/340),h=j*2.4,r=(10+28*prng(j+33))*v;
       bubble(TX+r*cos(h),TY+r*sin(h)-v*20,prng(j+18)*3.3+1,sin(PI*v));
     }
    }
    hit(TX,TY,340,.93);return;
   }
   if(rush){
    for(let j=0;j<3;j++){
     const st=135+j*145,end=340+j*135;
     const v=C((t-st)/(end-st)),a=pulse(t,st-8,st+18,end,end+53);
     const s1=poseAtTime(i,st,rad),yoff=(j-1)*19;
     const xx=mix(s1.tx,TX,v),yy=mix(s1.ty,TY,v)+sin(PI*v)*yoff;
     if(!under){
      local(xx,yy,a,()=>{
        glow(0,0,19,fire,.73);
        path('M-9 0Q-5 -11 11 -6L7 -3L30 -4L19 1L28 4Q0 11 -9 0Z',edge);
        path('M-8 0Q-4 -6 9 -5L4 -2L22 -3Q9 3 21 3Q-1 9 -8 0Z',light);
        path('M-7 0Q-5 -4 13 -.35Q-2 7 -7 0Z',white);ball(-3,0,3.1,hot);
      },.74+.11*j,-Math.atan2(TY-s1.ty+cos(v*PI)*PI*yoff,s1.tx-TX));
     }
     hit(TX,TY,end,.48+.12*j);
    }
    return;
   }
   // The wavefronts leave the same palm one after another.
   for(let j=0;j<(big?4:3);j++){
    const st=launch+j*26,dt=340-launch,u=C((t-st)/dt);
    const a=pulse(t,st-9,st+21,st+dt,st+dt+77);
    const xx=mix(X,TX,u),yy=mix(Y,TY,u);
    if(!under)local(xx,yy,a,()=>{
      const size=(big?31:19)*(.33+.82*u)*(1-j*.095);
      glow(0,0,size*1.4,fire,.41);
      ring(0,0,.39*size,size,edge,4.7);
      ring(0,0,.39*size,size,light,2.88);
      ring(-.82,0,.39*size,size,white,.94);
      if(big){
       for(let n=0;n<6;n++){
        const angle=n*1.047+t*.011;
        star(size*.4*cos(angle),size*sin(angle),3.15,1,n%3?white:trim,angle)
       }
      }
    },1,big?.23*sin(t*.009):0)
   }
   if(under){
    echo(TX,TY,340,454,big?1.25:.76);echo(TX,TY,429,462,big?1.08:.59);
    if(big)splash(102,149,365,.84);
   }
   hit(TX,TY,340,big?1.18:.72);
 }

 function line(x1,y1,x2,y2,w,c){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function palm(st,duration,hx,hy,size=1){
  if(under)return;
  const u=C((t-st)/duration),a=pulse(t,st-5,st+16,340,430);
  const o=poseAtTime(i,st+duration,rad),X=mix(o.tx,hx,u),Y=mix(o.ty,hy,u);
  local(X,Y,a,()=>{
   const w=Math.hypot(X-o.tx,Y-o.ty);
   for(let j=-1;j<=1;j++){
    line(0,0,w,j*5*size,(j===0?6:1.2)*size,j===0?fire:light)
   }
   line(0,0,w,0,2*size,white);
   star(w,0,7*size,1,hot,.4);ball(0,0,size*3,hot);
  },1,Math.atan2(o.ty-hy,o.tx-hx))
 }
 function guard(){
  const moving=i===8,block=i===22;
  const a=block?1-R(t,247,533):moving?pulse(t,106,195,653,848):pulse(t,131,292,917,1120);
  const X=x-(moving?39:36),Y=y-6;
  if(!a)return;
  local(X,Y,a,()=>{
   if(under){
    glow(2,0,58,fire,.46);
    ring(7,49,38,6,col(light,.71),1.65);
   }else{
    const c=g.createLinearGradient(-28,1,14,1);
    c.addColorStop(0,col(light,.84));c.addColorStop(.35,col(fire,.51));c.addColorStop(1,col(edge,.05));
    if(moving){
     path('M24 -56 Q-24 -44 -28 -8 Q-31 24 16 54 Q-6 10 24 -56Z',c,light,1);
     path('M26 -59 Q-28 -40 -22 -4 Q-16 -24 -1 -18 Q-18 -7 -14 18 Q-26 12 -28 -1 Q-22 34 13 54 Q-39 26 -31 -12 Q-25 -48 26 -59Z',light);
     path('M16 -54 Q-40 -25 -19 7 Q-24 -23 -7 -19 Q-17 -18 -16 -6 L-11 -15 Q-7 -19 -3 -18 Q-24 -26 -23 -4 Q-34 -28 16 -54Z',white);
     path('M-30 -23Q-48 13 2 51Q-43 12 -30 -23',hot)
    }else{
     path('M5 -43L-16 -34Q-29 -2 -16 22L5 44Q21 28 24 -13L19 -34Z',c,light,1.4);
     path('M5 -38L-13 -31Q-26 1 -12 21L5 39Q19 20 20 -14L16 -31Z',null,hot,1);
     path('M-13 2L0 -14L10 1L0 17Z',col(edge,.56),light,1.3);
     path('M-8 1L0 -8L6 1L0 10Z',hot);
    }
    for(let k=0;k<8;k++){
     const f=mod(k/8+t/656,1),u=f*2-1;
     bubble((moving?-35:-25)+(moving?42:24)*u*u+4*sin(k),-u*48,1+prng(k+7)*2.3,sin(PI*f))
    }
   }
  },(.73+.27*a)*(moving?1:.93))
 }
 function armour(){
   const u=R(t,95,358),a=u*(1-R(t,902,1150));
   if(!a)return;
   local(x,y,a,()=>{
    if(under){
     glow(0,0,70,fire,.6);
     ring(0,44,49,8,light,1.7);
     for(let j=0;j<16;j++){
      const f=mod(prng(j+7)+t*.0015,1);
      drop((j%2?1:-1)*(30+prng(j+8)*19),45-89*f,-PI/2,1.4,sin(PI*f))
     }
    }else{
     for(let sign of [-1,1]){
      g.save();g.scale(sign,1);g.translate(0,21*(1-u));
      for(let j=0;j<3;j++){
       g.save();g.translate(5*j,-j*12+6);
       const c=g.createLinearGradient(14,0,46,0);
       c.addColorStop(0,col(edge,.24));c.addColorStop(.67,col(fire,.8));c.addColorStop(1,light);
       path('M8 -5L24 -14 L38 -5 L33 5 L42 11 L23 9 L13 15 L16 3Z',c,light,1.1);
       path('M8 -5L24 -14L38 -5 L26 -9Z',hot);
       path('M22 1L34 -2 L31 3 L37 8 L23 5 L16 9 Z',col(dark,.48));
       g.restore()
      }
      g.restore()
     }
     path('M-21 -9L0 -4L21 -9 L15 13L0 26L-15 13Z',col(edge,.37),light,1.3);
     path('M-14 -4L0 4L14 -4L0 11Z',light);
     star(0,5,6,.95,white);
     const z=pulse(t,573,699,878,1039);
     local(65,-25-18*R(t,560,912),z,()=>{
      glow(0,0,22,light,.6);
      for(let q=0;q<2;q++){g.translate(0,-7);path('M-9 5L0 -1L9 5L9 10L0 4L-9 10Z',q?hot:light)}
      g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle=white;g.fillText('+15',0,31)
     });
    }
   },.93+.07*u);
   if(under)blastRing(x,150,658,.91);
 }
 function cross(X,Y,r,a){
  local(X,Y,a,()=>{
   glow(0,0,2.3,'#47ffb4',.75);
   path('M-.32 -1H.32V-.32H1V.32H.32V1H-.32V.32H-1V-.32H-.32Z','#afffbb',white,.105)
  },r)
 }
 function recover(at,full,drain=false){
   const length=drain?608:full?1125:885,d=(t-at)/length;
   if(d<=0||d>=1)return;
   const a=pulse(d,0,.23,.64,1),sz=full?1:.81;
   local(x,150,a,()=>{
    if(under){
     glow(0,-39,72,'#14e1ac',.52);
     ring(0,0,54,10,'#aaffd9',1.2);ring(0,0,47,8,light,2);
     for(let j=0;j<16;j++){
      const u=mod(prng(j+36)+d*.77,1);
      bubble((j%2?1:-1)*(20+prng(j+7)*36),-110*u,1.2+prng(j+2)*2.8,sin(u*PI),true)
     }
    }
    if(full)for(let j=0;j<3;j++){
      const u=mod(d*1.06+j/3,1),h=-108*u;
      const opacity=sin(PI*u)**.66;
      local(0,h,opacity,()=>{
       g.rotate(-.14+.06*sin(6*u));
       if(under)g.scale(1,-1);
       const c=g.createLinearGradient(-55,0,55,0);
       c.addColorStop(0,col(fire,.7));c.addColorStop(.46,col('#41f0c3',.28));c.addColorStop(.85,col(light,.87));c.addColorStop(1,hot);
       path('M-57 0 C-49 20 40 3 52 -1 Q55 -6 49 -7 Q63 -8 56 3 C47 18 -27 23 -49 13 Q-62 9 -57 0Z',c);
       path('M-57 1 C-44 19 47 5 55 -3 Q44 6 -14 12 Q-54 15 -57 1Z',white);
       path('M-53 11C-23 26 45 12 57 1C51 10 22 19 2 17Q-32 23 -53 11Z','#84ffdb');
       star(54*cos(u*6),8*sin(u*6),4,.88,white);
      },.92+.08*sin(PI*u))
    }
    if(!under)for(let j=0;j<(full?9:6);j++){
      const u=mod(d+j*.173,1);
      const xx=(j%2?1:-1)*(22+prng(j+4)*29)+sin(u*PI*2+j)*5;
      cross(xx,-6-96*u,2.7+2.1*prng(j+58),sin(u*PI))
    }
   },sz)
 }
 function pincer(hero){
  const at=hero?2050:340,start=hero?1040:113;
  const arrive=R(t,start,hero?1485:248),shut=R(t,hero?1814:248,at),release=R(t,at+75,at+(hero?516:343));
  const a=arrive*(1-release),v=1-shut;
  if(a<.001)return;
  const X=hero?98:105,Y=hero?101:95;
  local(X,Y,a,()=>{
   if(under){
    glow(0,0,84,fire,.45);
    for(let j=0;j<3;j++){
     let r=74-9*j+3*sin(t*.009)-shut*24;
     const q=t*.004+j*2.1;
     ring(0,0,r,r,j?light:hot,1.5,q,q+1.1);
    }
   }
   for(const sign of [-1,1]){
    g.save();g.scale(sign,1);
    const gap=29+29*v+release*5;
    g.translate(gap,-3+11*(1-arrive)+release*8);
    g.rotate(.32*v-.13*shut+.47*release);
    if(!under){
     const body=g.createLinearGradient(28,19,-19,-13);
     body.addColorStop(0,col(dark,.8));body.addColorStop(.31,col(edge,.96));body.addColorStop(.69,fire);body.addColorStop(.88,light);body.addColorStop(1,hot);
     glow(0,0,48,fire,.59);
     path('M19 13Q33 39 20 58L19 47Q9 60 -9 59Q5 55 6 40L-6 46Q2 35 -8 19Z',body,light,1.2);
     path('M14 30Q32 3 23 -27Q14 -54 -21 -62Q-2 -45 -6 -31L-12 -37L-11 -23L-19 -27L-13 -13L-7 -9Q-3 6 -16 2Q-24 -3 -25 -27Q-48 -2 -20 24Q-3 38 14 30Z',body,hot,1.55);
     path('M-21 -62 Q24 -52 26 -10Q15 -47 -21 -62Z',white);
     path('M-18 -59 Q3 -44 -3 -20 Q8 -30 16 -12 Q12 -39 -18 -59Z',light);
     path('M-24 -26Q-43 1 -13 22Q-35 -2 -24 -26Z',light);
     path('M-24 -21Q-21 8 -9 4 Q-23 12 -24 -21Z',white);
     path('M21 -10Q32 24 0 28L9 21Q-4 22 -10 15 Q12 16 21 -10Z',col(edge,.78));
     path('M14 -20Q18 -7 6 -3 Q17 -5 18 12 Q26 -9 14 -20Z',hot);
     path('M7 36Q18 43 0 56Q9 54 11 48L16 50 Q22 38 17 29Z',light);
     ring(0,15,8,8,trim,1.7);
     star(0,15,9,1,white,.17+t*.002);
     star(-18,-59,7,1,white,.45);
    }
    for(let k=0;k<9;k++){
      const u=mod(t*.0017+prng(k+27),1);
      bubble(20+13*prng(k+5)+6*cos(8*u),55-111*u,1+2.1*prng(k+16),sin(u*PI))
    }
    g.restore()
   }
  },(hero?.95:.56)*(.52+.48*arrive),hero?0:-PI/2)
 }
 function vice(){
  const a=pulse(t,130,878,2225,2965);
  if(under){
    g.fillStyle=col('#051431',a*.26);g.fillRect(0,0,360,200);
    hold(x-17,y-13,pulse(t,133,586,960,1344),1.09);
    for(let j=0;j<23;j++){
      const u=mod(t*.001+prng(j+4),1),theta=j*2.4+u*3.5;
      const m=R(t,953+3*j,1562+5*j);
      const xx=mix(x,98,m)+cos(theta)*(52+18*u),yy=150-u*124;
      bubble(xx,yy,1.6+2.15*prng(j+55),a*sin(PI*u));
    }
    blastRing(x,151,1086,1.01);
    echo(98,103,2050,594,1.47)
   }
   glint(606,830,1.26);
   if(!under){
    const strength=pulse(t,908,1030,1070,1195),q=R(t,1030,1400);
    const X=210-112*q,Y=82+17*q-28*sin(PI*q);
    bubble(X,Y,6+3*strength,pulse(t,881,982,1330,1486));
    star(X,Y,8,strength,white,.04);
    if(s.k===16&&t>=1350){
      const a=pulse(t,1340,1480,1812,2050);
      const high=rad?52:56,low=rad?93:102;
      for(const h of [high,low]){
       glow(210,h,16,fire,.67*a);star(210,h,7,a,white,t*.002)
      }
      for(let j=0;j<6;j++){
       const u=mod(t*.002+j/6,1);
       bubble(208+3*sin(u*6),mix(high,low,u),.9+prng(j+3)*1.6,a*sin(PI*u));
      }
    }
   }
   pincer(true);
   if(!under){
    const f=pulse(t,2041,2050,2084,2262);
    star(98,101,50,f,hot,0);star(98,101,37,f,white,.68)
   }
   hit(98,101,2050,1.61);splash(98,151,2050,1.05);
   if(!under)for(let j=0;j<3;j++){
    const v=(t-2190-j*115)/452;
    if(v<=0||v>1.33)continue;
    const x0=101,Y0=105,dx=x-12-x0,k=[43,-23,20][j];
    const pt=w=>[x0+w*dx,Y0-16*w-k*4*w*(1-w)];
    for(let z=13;z>0;z--){
     let w=v-z*.024;if(w<0||w>1)continue;
     line(...pt(w),...pt(Math.min(w+.03,1)),(1-z/14)*6,col(j===1?light:'#6affca',.74*(1-z/14)));
     line(...pt(w),...pt(Math.min(w+.03,1)),(1-z/14)*1.34,white);
    }
    if(v<=1){
     const [xx,yy]=pt(v);
     bubble(xx,yy,5,1,true);
     star(xx,yy,7,1,white,v*PI)
    }
   }
   if(!under)glow(x-9,94,34,'#62ffd6',pulse(t,2532,2640,2840,3122)*.64);
   recover(2480,false,true)
 }
 function win(){
  const a=pulse(t,388,582,2029,2645);
  if(under){
   glow(x,99,66,fire,a*.43);
   blastRing(x,150,535,.97);
   for(let j=0;j<15;j++){
     const u=mod(t*.00083+prng(j+19),1),v=j*2.4+3*u;
     const xx=x+58*cos(v),yy=152-u*119;
     if(j%2)bubble(xx,yy,2.3+1.55*prng(j),a*sin(u*PI));
     else star(xx,yy,2+3.8*prng(j+51),a*sin(PI*u),j%4?trim:hot,PI*u)
   }
  }
  glint(525,810,.83);glint(1742,1959,.72);
  splash(x,151,1201,.59)
 }

 g.save();g.lineCap='round';g.lineJoin='round';
 ambient();
 if(t>=0||i===22)switch(i){
  case 1:
   wind(146,339,.79,138);
   if(!under)for(let n=-1;n<=1;n++)slash(113+n*8,95+n*6,340+11*n,-.55,n?.84:1.04);
   hit(115,96,340,.89);break;
  case 2:case 7:case 11:case 13:jets();break;
  case 3:wind(210,326,.39,87);palm(287,53,124,87,.79);hit(124,87,340,.64);break;
  case 4:wind(135,340,.88,161);hit(121,116,340,.99);splash(124,150,340,.74);break;
  case 5:wind(174,340,.81,134);split(340,true);hit(116,98,340,1.07);palm(302,38,116,98,1.1);break;
  case 6:palm(301,39,120,92,.48);hit(120,92,340,.45);if(under)echo(120,92,340,233,.44);break;
  case 8:wind(179,337,.75,120);guard();hit(121,97,340,.96);splash(133,150,337,.71);break;
  case 9:
   if(under){
    for(let j=3;j>0;j--){
     local(0,0,pulse(t,200,291,343,486)*(.27-.048*j),()=>{
      drawBody(g,poseAtTime(i,t-37*j,rad),true)
     })
    }
   }else slash(111,96,340,.16,1.18,true);
   wind(180,340,1.33,193);hit(111,96,340,.91);break;
  case 10:
   wind(178,340,.61,135);split(340,true);pincer(false);hit(105,95,340,.98);break;
  case 12:recover(134,true);if(under)blastRing(x,151,339,.91);break;
  case 14:
   wind(114,343,1.08,186);
   if(under){blastRing(126,151,340,1.34);blastRing(126,151,451,1.08)}
   hit(120,119,340,1.32);splash(128,150,340,1.31);break;
  case 15:vice();break;
  case 16:guard();break;
  case 17:hit(239,92,0,.97);break;
  case 18:recover(142,false);break;
  case 19:win();break;
  case 20:
   if(!under)gust(242,86,t/312,.89,11);
   splash(238,151,590,.31);splash(247,151,1040,.46);break;
  case 21:armour();break;
  case 22:guard();hit(204,94,0,.82);break;
 }
 g.restore()
}

// The clip clock includes the lead-in. Effect landmarks use action-relative time.
function sample(i,ms,rad){
 const s=poseAtTime(i,ms-actions[i].pre,rad);
 s.pose=s.p.name;
 return s;
}
return {X,ground,actions,sample,drawBody,effects};
});
