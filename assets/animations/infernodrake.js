// Infernodrake • Standard and Radiant battle animation
window.ScanbornRemakes.register('Infernodrake', function(images){
'use strict';
const mkcanvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
const atlas={std:[
  {"name":"alert","rect":[3,3,442,400],"src":"std","size":0.2895927601809955,"mouth":[-59.367,-29.715],"tip":[-36.489,-5.679],"front":[-11.294,45],"back":[30.986,40.367],"tail":[26.932,18.357],"pivot":[229,244.609375],"edge":[-66.317,-70.837,61.394,44.71]},
  {"name":"coil","rect":[451,3,442,301],"src":"std","size":0.3190045248868778,"mouth":[-66.353,18.523],"tip":[-25.839,16.928],"front":[-19.14,45],"back":[28.391,40.215],"tail":[37.962,19.799],"pivot":[229,158.93617021276594],"edge":[-73.052,-50.701,67.629,45]},
  {"name":"leap","rect":[899,3,442,346],"src":"std","size":0.31447963800904977,"mouth":[-52.518,-7.833],"tip":[-25.158,3.803],"front":[-32.077,30.534],"back":[24.529,45],"tail":[30.819,22.672],"pivot":[213,201.90647482014387],"edge":[-66.984,-63.495,71.701,45]},
  {"name":"snap","rect":[1347,3,442,353],"src":"std","size":0.334841628959276,"mouth":[-69.647,-12.258],"tip":[-25.113,1.136],"front":[-2.344,45],"back":[47.882,37.968],"tail":[41.52,7.163],"pivot":[238,216.6081081081081],"edge":[-79.692,-72.529,67.973,45.335]},
  {"name":"clamp","rect":[1795,3,442,346],"src":"std","size":0.334841628959276,"mouth":[-70.652,-12.258],"tip":[-26.452,3.145],"front":[-2.009,45],"back":[46.878,38.303],"tail":[41.186,8.837],"pivot":[238,210.6081081081081],"edge":[-79.692,-70.52,67.973,45]},
  {"name":"rake","rect":[3,451,442,359],"src":"std","size":0.3235294117647059,"mouth":[-42.382,-29.735],"tip":[-27.5,-7.088],"front":[-15.529,45],"back":[39.471,39.5],"tail":[32.676,16.853],"pivot":[253,217.9090909090909],"edge":[-81.853,-70.5,60.824,45.324]},
  {"name":"brace","rect":[451,451,442,361],"src":"std","size":0.3009049773755656,"mouth":[-46.339,20.627],"tip":[-18.355,14.609],"front":[-2.106,45],"back":[35.808,41.088],"tail":[31.896,18.219],"pivot":[237,210.45112781954887],"edge":[-71.314,-63.326,61.385,45]},
  {"name":"shield","rect":[899,451,442,343],"src":"std","size":0.2873303167420814,"mouth":[-36.491,16.554],"tip":[-4.023,9.371],"front":[-32.756,42.989],"back":[29.308,45],"tail":[35.054,20.29],"pivot":[220,185.38582677165354],"edge":[-63.213,-53.267,63.5,45]},
  {"name":"recoil","rect":[1347,451,442,371],"src":"std","size":0.29638009049773756,"mouth":[-32.602,-45.1],"tip":[-30.824,-10.719],"front":[-7.41,45],"back":[30.824,40.258],"tail":[29.934,20.993],"pivot":[229,218.1679389312977],"edge":[-67.871,-64.661,62.833,45]},
  {"name":"proud","rect":[1795,451,442,404],"src":"std","size":0.29638009049773756,"mouth":[-43.864,-50.434],"tip":[-39.419,-16.054],"front":[-5.038,45],"back":[30.824,38.183],"tail":[29.638,15.658],"pivot":[235,251.1679389312977],"edge":[-69.649,-74.441,61.054,45]},
  {"name":"roar","rect":[3,899,442,385],"src":"std","size":0.3054298642533937,"mouth":[-29.321,-49.072],"tip":[-32.986,-11.505],"front":[-2.138,45],"back":[34.514,39.197],"tail":[33.597,18.122],"pivot":[229,236.66666666666669],"edge":[-69.943,-72.285,64.751,45]},
  {"name":"rest","rect":[451,899,442,181],"src":"std","size":0.33031674208144796,"mouth":[-53.181,37.733],"tip":[-13.543,18.905],"front":[-25.765,45],"back":[43.932,41.697],"tail":[47.566,27.163],"pivot":[224,43.76712328767124],"edge":[-73.991,-14.457,71.679,45]},
  {"name":"inhale","rect":[899,899,442,420],"src":"std","size":0.28054298642533937,"mouth":[-58.353,-17],"tip":[-29.457,-1.57],"front":[-9.258,45],"back":[29.457,41.633],"tail":[27.493,17.226],"pivot":[231,258.5967741935484],"edge":[-64.805,-72.548,58.914,45]},
  {"name":"breath","rect":[1347,899,442,323],"src":"std","size":0.32805429864253394,"mouth":[-67.579,-7.817],"tip":[-24.604,10.554],"front":[-9.186,45],"back":[37.07,39.751],"tail":[40.023,18.1],"pivot":[230,184.82758620689654],"edge":[-75.452,-60.633,69.219,45]},
  {"name":"hover","rect":[1795,899,442,407],"src":"std","size":0.25565610859728505,"mouth":[-48.063,-10.477],"tip":[-21.986,0.516],"front":[-16.618,27.104],"back":[11.76,45],"tail":[19.941,20.968],"pivot":[214,230.98230088495575],"edge":[-54.71,-59.052,58.034,44.744]},
  {"name":"dive","rect":[3,1347,442,400],"src":"std","size":0.2692307692307692,"mouth":[-27.731,13.5],"tip":[-8.885,4.885],"front":[-23.962,45],"back":[47.385,-6.154],"tail":[34.731,-23.923],"pivot":[209,231.85714285714286],"edge":[-56.269,-62.423,62.462,45]},
  {"name":"slam","rect":[451,1347,442,311],"src":"std","size":0.3167420814479638,"mouth":[-31.357,19.661],"tip":[-10.769,12.059],"front":[-11.086,45],"back":[42.127,39.299],"tail":[39.91,15.226],"pivot":[224,167.92857142857142],"edge":[-70.95,-53.19,68.733,45]},
  {"name":"rear","rect":[899,1347,442,442],"src":"std","size":0.2828054298642534,"mouth":[-18.665,-45.781],"tip":[-15.271,-23.722],"front":[-30.26,41.889],"back":[20.362,45],"tail":[22.342,25.486],"pivot":[219,281.88],"edge":[-61.934,-79.717,62.783,45]},
  {"name":"ready","rect":[1347,1347,442,442],"src":"std","size":0.2828054298642534,"mouth":[-54.016,-22.873],"tip":[-32.24,-5.057],"front":[-8.484,45],"back":[34.219,40.758],"tail":[29.977,14.174],"pivot":[229,270.88],"edge":[-62.5,-74.061,58.824,45]},
  {"name":"ready-stance","rect":[37,15,313,294],"src":"std2","size":0.405,"mouth":[-55.93,-17.37],"tip":[-32.035,-2.385],"front":[-13,45],"back":[29.525,41.76],"tail":[26.69,13.41],"pivot":[160.09876543209876,177.8888888888889],"edge":[-63.22,-70.425,59.9,45.405]},
  {"name":"deep-inhale","rect":[421,6,330,301],"src":"std2","size":0.406,"mouth":[-54.818,-32.952],"tip":[-40.202,-4.532],"front":[-13,45],"back":[30.036,42.158],"tail":[31.66,13.738],"pivot":[157.0197044334975,185.16256157635468],"edge":[-62.126,-73.552,68.2,45]},
  {"name":"exhale","rect":[792,28,340,277],"src":"std2","size":0.405,"mouth":[-64.435,-8.46],"tip":[-34.06,6.93],"front":[-13,45],"back":[29.12,41.76],"tail":[35.6,14.625],"pivot":[184.09876543209873,160.8888888888889],"edge":[-72.94,-63.54,61.115,45]},
  {"name":"stalk","rect":[1161,83,356,215],"src":"std2","size":0.395,"mouth":[-68.73,26.435],"tip":[-20.935,25.645],"front":[-13.43,45],"back":[36.34,41.84],"tail":[30.415,17.745],"pivot":[199,96.07594936708861],"edge":[-77.025,-36.37,60.04,45]},
  {"name":"claw-raised","rect":[12,346,340,307],"src":"std2","size":0.39,"mouth":[-48.36,-35.34],"tip":[-25.74,-14.28],"front":[-13.65,45],"back":[33.15,41.88],"tail":[28.47,18.48],"pivot":[184,186.6153846153846],"edge":[-70.2,-71.22,58.89,45]},
  {"name":"claw-sweep","rect":[375,355,375,298],"src":"std2","size":0.397,"mouth":[-59.947,-7.801],"tip":[-28.584,8.476],"front":[-3.573,45],"back":[40.097,41.824],"tail":[32.951,19.989],"pivot":[214,179.64987405541564],"edge":[-83.37,-69.733,61.932,45]},
  {"name":"double-lift","rect":[786,346,352,306],"src":"std2","size":0.395,"mouth":[-16.195,-58.095],"tip":[-15.8,-23.73],"front":[-31.995,42.235],"back":[24.49,45],"tail":[28.835,26.04],"pivot":[154,187.0759493670886],"edge":[-59.25,-72.315,76.235,45.395]},
  {"name":"heavy-landing","rect":[1170,369,353,280],"src":"std2","size":0.4,"mouth":[-57.2,20.2],"tip":[-34.4,18.2],"front":[-30.4,45],"back":[42.8,42.2],"tail":[44,4.2],"pivot":[178,162.5],"edge":[-69.6,-63.4,68,45]},
  {"name":"open-jaw","rect":[11,704,359,276],"src":"std2","size":0.414,"mouth":[-74.52,-3.438],"tip":[-28.566,7.326],"front":[-4.14,45],"back":[39.744,42.93],"tail":[32.706,16.848],"pivot":[206,162.30434782608694],"edge":[-83.628,-65.538,61.272,45.414]},
  {"name":"wing-fold","rect":[416,727,333,256],"src":"std2","size":0.39,"mouth":[-44.85,-0.63],"tip":[-24.96,17.31],"front":[-12.09,45],"back":[39.39,41.88],"tail":[37.83,16.14],"pivot":[164,135.6153846153846],"edge":[-62.4,-51.33,63.96,45]},
  {"name":"wing-spread","rect":[777,678,370,308],"src":"std2","size":0.409,"mouth":[-29.039,-57.659],"tip":[-29.857,-17.577],"front":[-2.863,45],"back":[33.947,42.137],"tail":[27.403,14.734],"pivot":[196,192.9755501222494],"edge":[-78.528,-77.291,69.121,45]},
  {"name":"kneel","rect":[1164,779,359,200],"src":"std2","size":0.397,"mouth":[-48.037,34.281],"tip":[-29.378,25.944],"front":[-26.996,45],"back":[25.408,43.015],"tail":[37.318,25.547],"pivot":[176,81.64987405541562],"edge":[-68.284,-30.827,70.666,45]}
],rad:[
  {"name":"alert","rect":[2,2,296,296],"src":"rad","size":0.43243243243243246,"mouth":[-53.622,-32.838],"tip":[-33.73,-9.054],"front":[-9.514,45],"back":[30.703,41.973],"tail":[28.108,12.568],"pivot":[153,184.9375],"edge":[-65.297,-77.378,60.541,45.432]},
  {"name":"coil","rect":[302,2,296,296],"src":"rad","size":0.47635135135135137,"mouth":[-62.402,17.372],"tip":[-24.77,14.037],"front":[-18.578,45],"back":[29.534,39.76],"tail":[35.25,17.372],"pivot":[154,158.53191489361703],"edge":[-72.405,-55.51,66.213,45]},
  {"name":"leap","rect":[602,2,296,296],"src":"rad","size":0.46959459459459457,"mouth":[-52.595,-10.882],"tip":[-21.132,1.797],"front":[-28.176,26.686],"back":[27.706,45],"tail":[30.993,20.581],"pivot":[145,171.1726618705036],"edge":[-67.152,-67.703,69.5,45.47]},
  {"name":"snap","rect":[902,2,296,296],"src":"rad","size":0.5,"mouth":[-68.5,-16],"tip":[-30,-1.5],"front":[-3.5,45],"back":[46.5,38],"tail":[41,12],"pivot":[163,183],"edge":[-80.5,-80.5,65,45]},
  {"name":"clamp","rect":[1202,2,296,296],"src":"rad","size":0.5,"mouth":[-71,-12.5],"tip":[-26,3],"front":[-3,45],"back":[45.5,39.5],"tail":[40,15],"pivot":[163,174],"edge":[-80.5,-72,65,45]},
  {"name":"rake","rect":[2,302,296,296],"src":"rad","size":0.4831081081081081,"mouth":[-43.48,-31.814],"tip":[-27.054,-7.659],"front":[-14.976,45],"back":[36.233,38.72],"tail":[31.885,15.047],"pivot":[169,176.85314685314685],"edge":[-80.679,-73.361,59.905,45]},
  {"name":"brace","rect":[302,302,296,296],"src":"rad","size":0.44932432432432434,"mouth":[-50.324,23.432],"tip":[-20.669,16.693],"front":[-3.595,45],"back":[34.149,41.855],"tail":[30.554,20.736],"pivot":[159,161.84962406015038],"edge":[-70.544,-58.345,60.209,45.449]},
  {"name":"shield","rect":[602,302,296,296],"src":"rad","size":0.42905405405405406,"mouth":[-35.182,11.105],"tip":[-7.294,15.824],"front":[-32.608,43.284],"back":[28.318,45],"tail":[34.324,27.838],"pivot":[147,155.11811023622047],"edge":[-62.213,-52.395,62.642,45.858]},
  {"name":"recoil","rect":[902,302,296,296],"src":"rad","size":0.44256756756756754,"mouth":[-36.733,-42.186],"tip":[-31.865,-7.223],"front":[-8.409,45],"back":[27.882,40.132],"tail":[26.111,20.216],"pivot":[154,164.3206106870229],"edge":[-67.27,-59.889,61.517,45]},
  {"name":"proud","rect":[1202,302,296,296],"src":"rad","size":0.44256756756756754,"mouth":[-45.584,-49.709],"tip":[-41.159,-11.649],"front":[-7.081,45],"back":[29.652,40.132],"tail":[24.341,18.446],"pivot":[157,177.3206106870229],"edge":[-68.598,-71.838,60.189,45.443]},
  {"name":"roar","rect":[2,602,296,296],"src":"rad","size":0.4560810810810811,"mouth":[-30.101,-45.304],"tip":[-30.557,-10.186],"front":[-2.736,45],"back":[32.838,40.895],"tail":[29.189,17.179],"pivot":[159,171.33333333333331],"edge":[-71.605,-67.196,61.115,45.456]},
  {"name":"rest","rect":[302,602,296,296],"src":"rad","size":0.49324324324324326,"mouth":[-50.804,37.601],"tip":[-8.878,20.831],"front":[-25.649,45],"back":[42.419,43.027],"tail":[47.351,27.736],"pivot":[151,112.76712328767124],"edge":[-73.493,-11.23,70.041,45.493]},
  {"name":"inhale","rect":[602,602,296,296],"src":"rad","size":0.4222972972972973,"mouth":[-55.743,-13.699],"tip":[-29.983,-2.72],"front":[-9.291,45],"back":[29.139,42.889],"tail":[28.294,20.929],"pivot":[157,178.44],"edge":[-65.456,-71.976,57.432,45.845]},
  {"name":"breath","rect":[902,602,296,296],"src":"rad","size":0.48986486486486486,"mouth":[-63.193,-7.416],"tip":[-23.024,9.73],"front":[-7.838,45],"back":[38.699,42.061],"tail":[36.25,19.527],"pivot":[152,164.13793103448276],"edge":[-73.48,-61.791,69.071,45.49]},
  {"name":"hover","rect":[1202,602,296,296],"src":"rad","size":0.38513513513513514,"mouth":[-43.52,-7.378],"tip":[-20.412,4.176],"front":[-14.635,25.358],"back":[12.324,45],"tail":[21.182,21.507],"pivot":[145,139.1578947368421],"edge":[-51.223,-52.824,53.149,59.25]},
  {"name":"dive","rect":[2,902,296,296],"src":"rad","size":0.40202702702702703,"mouth":[-30.554,14.044],"tip":[-13.669,3.993],"front":[-24.926,45],"back":[45.831,-4.851],"tail":[30.956,-27.365],"pivot":[142,172.0672268907563],"edge":[-56.284,-65.557,60.706,45.402]},
  {"name":"slam","rect":[302,902,296,296],"src":"rad","size":0.47635135135135137,"mouth":[-30.01,24.517],"tip":[-9.527,11.655],"front":[-5.24,45],"back":[43.824,40.713],"tail":[40.49,21.182],"pivot":[152,158.53191489361703],"edge":[-71.453,-55.51,67.166,45]},
  {"name":"rear","rect":[602,902,296,296],"src":"rad","size":0.42567567567567566,"mouth":[-17.453,-42.264],"tip":[-12.77,-12.892],"front":[-32.351,43.723],"back":[19.155,45],"tail":[24.264,22.439],"pivot":[147,181.28571428571428],"edge":[-61.723,-74.615,62.149,45.426]},
  {"name":"ready","rect":[902,902,296,296],"src":"rad","size":0.43243243243243246,"mouth":[-34.162,-11.649],"tip":[-16.432,11.27],"front":[-3.892,45],"back":[35.892,41.541],"tail":[27.243,18.189],"pivot":[154,142.9375],"edge":[-65.73,-40.622,60.108,44.568]},
  {"name":"ready-stance","rect":[47,9,299,299],"src":"rad2","size":0.412,"mouth":[-55.848,-25.864],"tip":[-36.896,0.092],"front":[-13,45],"back":[28.2,41.292],"tail":[26.552,13.688],"pivot":[155.55339805825244,184.7766990291262],"edge":[-62.44,-74.48,57.04,45]},
  {"name":"deep-inhale","rect":[422,3,322,305],"src":"rad2","size":0.408,"mouth":[-53.8,-41.904],"tip":[-39.928,-3.552],"front":[-13,45],"back":[31.064,41.736],"tail":[30.656,13.992],"pivot":[157.86274509803923,189.70588235294116],"edge":[-62.776,-75.768,65.336,45]},
  {"name":"exhale","rect":[798,20,319,285],"src":"rad2","size":0.409,"mouth":[-66.17,-19.213],"tip":[-39.176,2.055],"front":[-13,45],"back":[27.9,41.728],"tail":[27.491,15.143],"pivot":[182.7848410757946,169.9755501222494],"edge":[-73.123,-67.884,53.667,45]},
  {"name":"stalk","rect":[1165,58,358,230],"src":"rad2","size":0.399,"mouth":[-68.229,16.671],"tip":[-26.733,21.459],"front":[-12.369,45],"back":[37.506,43.005],"tail":[31.122,14.676],"pivot":[196,112.21804511278197],"edge":[-76.608,-43.578,62.643,45]},
  {"name":"claw-raised","rect":[34,346,318,298],"src":"rad2","size":0.393,"mouth":[-25.152,-36.744],"tip":[-20.043,-19.452],"front":[-23.973,45],"back":[33.798,41.856],"tail":[27.903,14.346],"pivot":[157,178.49618320610688],"edge":[-60.522,-68.577,61.308,45]},
  {"name":"claw-sweep","rect":[401,345,339,293],"src":"rad2","size":0.413,"mouth":[-51.625,-17.363],"tip":[-23.954,9.482],"front":[-45.43,42.935],"back":[30.562,45],"tail":[25.606,16.503],"pivot":[186,179.0411622276029],"edge":[-75.166,-72.292,61.124,45]},
  {"name":"double-lift","rect":[794,331,326,311],"src":"rad2","size":0.4,"mouth":[-22.4,-56.6],"tip":[-18,-19.8],"front":[-30.8,43],"back":[22.4,45],"tail":[26.8,15],"pivot":[149,193.5],"edge":[-58,-75.8,68.8,45]},
  {"name":"heavy-landing","rect":[1177,366,338,266],"src":"rad2","size":0.411,"mouth":[-53.43,13.764],"tip":[-30.825,16.23],"front":[-28.359,45],"back":[35.346,40.068],"tail":[34.113,4.311],"pivot":[180,151.5109489051095],"edge":[-72.336,-60.627,62.883,45]},
  {"name":"open-jaw","rect":[14,690,362,286],"src":"rad2","size":0.41,"mouth":[-71.75,-11.99],"tip":[-31.16,7.69],"front":[-2.46,45],"back":[38.95,40.9],"tail":[33.21,16.3],"pivot":[202,171.2439024390244],"edge":[-81.18,-68.57,63.55,45]},
  {"name":"wing-fold","rect":[404,715,344,262],"src":"rad2","size":0.395,"mouth":[-37.13,-7.535],"tip":[-16.59,10.24],"front":[-3.555,45],"back":[37.92,41.84],"tail":[32.39,13.005],"pivot":[181,143.0759493670886],"edge":[-69.915,-54.935,62.805,45]},
  {"name":"wing-spread","rect":[765,672,381,311],"src":"rad2","size":0.4,"mouth":[-30,-62.2],"tip":[-31.2,-17],"front":[1.2,45],"back":[38.8,40.2],"tail":[24,14.2],"pivot":[205,193.5],"edge":[-80.4,-75.8,68.4,45]},
  {"name":"kneel","rect":[1174,750,343,220],"src":"rad2","size":0.408,"mouth":[-49.776,23.784],"tip":[-29.376,23.784],"front":[-23.256,45],"back":[31.008,42.552],"tail":[42.84,20.112],"pivot":[167,104.70588235294117],"edge":[-66.504,-41.088,70.176,45]}
]};
// One fully inked pose per key, no mesh stretch. World origin at the body
// centre with 45 battle units to the supporting foot and a floor at y 151.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=257,Y=106,TX=116,TY=103,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Flame Claw","ms":1880,"pre":320,"impact":660,"aliases":["Claw Strike","Physical Attack"]},
  {"i":2,"name":"Inferno Blast","ms":1760,"pre":320,"impact":660,"aliases":[]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Obsidian Fang","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Inferno Burst","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Obsidian Descent","ms":2040,"pre":320,"impact":660,"aliases":["Titan Crash"]},
  {"i":15,"name":"Obsidian Eruption","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Obsidian Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Fortify","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":[]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Renewal","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Power Strike","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];

const takes={};
function move(id,span,poses,...arcs){takes[id]={span,poses,arcs}}
// Arcs record push-off time, landing time, horizontal endpoint and apex height.
move(1,1100,[19,48,21,96,22,158,23,240,5,327,24,468,26,577,22,667,2,842,22,963,21,1070,19],
 [146,338,187,11],[633,846,X,10]);
move(2,940,[19,49,20,111,21,164,27,415,22,549,21,729,19]);
move(3,793,[19,89,21,188,23,270,24,411,23,508,21,686,19],
 [181,327,203,5],[442,562,X,3]);
move(4,1190,[19,59,22,134,2,207,14,278,2,338,16,498,6,629,8,731,2,883,22,980,21,1109,19],
 [124,340,167,25],[652,891,X,13]);
move(5,1120,[19,75,21,131,22,189,1,272,6,437,16,553,1,674,2,848,22,976,21,1055,19],
 [151,340,178,8],[635,862,X,12]);
move(6,818,[19,124,21,212,23,278,5,398,23,526,21,674,19],
 [218,335,242,1],[422,540,X,1]);
move(7,1080,[19,68,20,164,27,519,21,705,19,876,20,1003,19]);
move(8,1350,[19,52,21,118,22,173,23,269,5,326,24,431,22,515,23,627,5,680,24,816,26,935,22,1012,2,1140,22,1238,21,1320,19],
 [138,340,190,14],[420,538,218,7],[548,681,179,10],[956,1148,X,12]);
move(9,1070,[19,49,21,103,22,202,2,315,5,447,6,562,1,684,2,831,22,960,21,1032,19],
 [188,342,175,20],[634,837,X,13]);
move(10,1160,[19,51,21,112,22,182,2,232,3,338,4,520,3,602,6,722,2,913,22,1006,21,1113,19],
 [160,338,182,10],[701,916,X,12]);
move(11,1150,[19,49,21,115,27,226,22,265,27,356,22,408,27,577,22,717,21,867,19,1011,20,1110,19]);
move(12,1510,[19,54,20,107,21,157,27,912,22,1080,21,1222,19,1357,20,1474,19]);
move(13,1230,[19,52,20,130,21,183,27,546,22,673,21,844,19,982,20,1131,19]);
move(14,1440,[19,44,22,90,2,144,14,224,15,340,26,611,16,736,6,854,2,985,14,1097,2,1160,22,1270,21,1375,19],
 [80,340,169,34],[840,1167,X,24]);
move(21,1220,[19,59,22,115,25,212,17,304,25,339,26,593,6,708,1,813,2,992,22,1065,21,1176,19],
 [138,340,172,13],[777,996,X,10]);
move(15,3520,[19,140,20,316,21,473,22,618,6,780,25,985,17,1347,25,1450,26,1724,16,1941,6,2177,22,2350,21,2527,19,2666,29,2926,20,3070,21,3261,19,3397,20,3480,19]);
move(16,1540,[19,67,21,132,6,210,28,327,7,968,28,1121,6,1244,21,1397,19]);
move(22,1072,[7,435,28,588,6,744,21,897,19]);
move(17,911,[8,211,6,345,22,492,21,729,19],[0,178,271,7],[378,538,X,4]);
move(18,1410,[19,102,21,322,19,469,20,928,19,1103,21,1320,19]);
move(19,2760,[19,107,21,211,22,316,19,447,20,559,29,1623,9,1840,20,2009,19,2240,20,2480,9]);
move(20,2840,[8,225,6,392,22,590,30,1040,11],[0,190,269,6],[233,400,X,0]);
function idle(t,rad){
 const u=mod(t+(rad?45:0),2260);
 return poseAt([19,245,20,777,19,1182,21,1812,19],u);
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
// A second emissive pass lights only the warm ink already drawn on the scales.
// Cache a single mask for each drawing the first time it appears.
const seams={};
function drawBody(g,s,clean){
 const {p,x,y}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.size,y-py*p.size,w*p.size,h*p.size],stamp=p.src+s.k;
 const fade=s.i===20&&s.k===11?R(s.t,1040,2420):0;
 if(clean){g.drawImage(images[p.src],a,b,w,h,...box);return}
 if(!seams[stamp]){
   const tile=mkcanvas(w,h),ctx=tile.getContext('2d',{willReadFrequently:true});
   ctx.drawImage(images[p.src],a,b,w,h,0,0,w,h);
   const m=ctx.getImageData(0,0,w,h),d=m.data;
   for(let j=0;j<d.length;j+=4){
    const red=d[j],green=d[j+1],blue=d[j+2],line=C((red-205)/40)*C((red-blue-68)/62)*C((green-65)/61);
    d[j+3]=Math.round(d[j+3]*line);d[j]=255;d[j+1]=s.rad?249:150;d[j+2]=s.rad?158:33;
   }
   ctx.putImageData(m,0,0);
   seams[stamp]={tile};
 }
 const cache=seams[stamp];
 if(!fade)g.drawImage(images[p.src],a,b,w,h,...box);
 else{
   if(!cache.cool){
     const cool=mkcanvas(w,h),cc=cool.getContext('2d');
     cc.drawImage(images[p.src],a,b,w,h,0,0,w,h);cc.globalCompositeOperation='source-atop';
     cc.fillStyle='#111b3060';cc.fillRect(0,0,w,h);cc.globalAlpha=.78;
     cc.drawImage(cache.tile,0,0);cc.globalCompositeOperation='source-over';
     cc.globalCompositeOperation='source-atop';cc.fillStyle='#162034';cc.globalAlpha=.80;
     const mask=mkcanvas(w,h),mm=mask.getContext('2d');mm.drawImage(cache.tile,0,0);
     mm.globalCompositeOperation='source-in';mm.fillStyle='#151829';mm.fillRect(0,0,w,h);
     cc.drawImage(mask,0,0);cache.cool=cool;
   }
   g.drawImage(images[p.src],a,b,w,h,...box);
   g.save();g.globalAlpha=fade;g.drawImage(cache.cool,...box);g.restore();
 }
 const beat=.5+.5*sin((s.t+(s.rad?45:0))*TAU/2260);
 const amt=(.09+.41*beat+(s.i===15?.4*pulse(s.t,120,1150,2060,2650):0))*(s.i===20?1-R(s.t,445,1404):1);
 if(amt>0){g.save();g.globalCompositeOperation='screen';g.globalAlpha=amt;g.drawImage(cache.tile,...box);g.restore()}
}

// Each form owns both paint passes. All effects track the current drawing's
// mouth, feet or chest and share one clock with the character and sound.
const palettes=[
 ['#fffbed','#fff295','#ffb22e','#ff6417','#d92027','#8d172d'],
 ['#ffffff','#fffdec','#fff18c','#ffbc16','#e37810','#54251f']
];
function effects(g,s,under){
 const {i,t,rad,x,y,mx,my,fx,fy}=s;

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
 function fang(at,size){
  const a=pulse(t,at-116,at-40,at+18,at+196);if(!a||under)return;
  const b=13*(1-R(t,at-89,at))+3*R(t,at+9,at+140);
  local(113,101,a,()=>{
   for(const side of [-1,1]){
    g.save();g.scale(1,side);g.translate(0,-b);
    path('M-28 -4Q-3 -24 22 -9L15 -8L11 4L8 -7L-3 -5Q-6 4 -12 8L-12 -3L-19 0L-18 -5Z',fire,hot,.8);
    path('M-27 -4Q-3 -22 22 -9L12 -10L11 2L10 -10L-5 -8L-11 5L-9 -6Z',white);g.restore()
   }
  },size,-.24)
 }
 function orb(X,Y,v,r=1,style=0){
  if(v<=0)return;
  local(X,Y,v,()=>{
   glow(0,0,23,fire,.8);
   if(style===0) {
    path('M-10 -3Q-6 -12 8 -8L28 -11L17 -5L39 -3L23 1L33 7Q21 5 13 7Q-8 14 -10 -3Z',edge);
    path('M-9 0Q-9 -9 4 -8L17 -7L10 -3L30 -1L12 2L18 5Q-6 12 -9 0',fire);
    path('M-7 -1Q-6 -6 1 -6L11 -5L5 -2L17 .2Q-7 10 -7 -1',hot);
    ball(-2,0,4,white);
   }else{
    ring(0,0,6,18,fire,4);ring(-1,0,5,17,hot,1.6);ring(5,0,5,13,light,1.2);
   }
  },r)
 }
 function plume(){
  const q=C((t-178)/162),a=pulse(t,173,245,784,989);if(a<=0)return;
  const origin=t<880?s:poseAtTime(i,879,rad);
  const ax=origin.mx-2,ay=origin.my,dx=ax-103,dy=104-ay,dist=Math.hypot(dx,dy);
  const len=dist*q,radial=R(t,197,440);
  const sweep=pulse(t,180,340,773,963),tail=R(t,804,938);
  local(ax,ay,a,()=>{
   g.scale(-1,1);
   if(under){
    glow(0,0,35,fire,.58);glow(len*.70,0,53,light,.51);glow(len,0,70,edge,.75);
    for(let j=0;j<13;j++){
     const z=mod((t-147)*.0026+prng(j+75),1),w=z*31;
     const sy=(j%2?-1:1)*w;
     spark(z*len,sy-6*z*sin(z*PI+j),sy*.012,13,1,hot,sin(z*PI))
    }
    return;
   }
   const spread=(7+(rad?26:25)*radial)*(1-.38*tail)*(1+.055*sin(t*.039));
   // The contours of the four flame layers taper back towards the jaw.
   for(let layer=0;layer<4;layer++){
    const h=spread*[1.15,.94,.62,.31][layer],end=len*(1-layer*.028);
    g.beginPath();g.moveTo(tail*end,0);
    for(const side of [-1,1]){
     if(side===1)g.lineTo(end,0);
     for(let z=0;z<=44;z++){
      let f=side<0?z/44:1-z/44,v=tail+(1-tail)*f;
      const wave=sin(v*13-t*.030+layer*.58+side*3.7),chop=cos(v*28-t*.056+side+layer);
      const wid=(.08+.92*v**.94)*(1+.17*wave+.08*chop)*Math.sqrt(Math.max(0,1-f**12));
      const off=3*sin(t*.031-v*10)*v+side*h*wid;
      g.lineTo(end*v,off);
     }
    }
    g.closePath();g.fillStyle=(rad?[fire,light,hot,white]:[edge,fire,light,hot])[layer];g.fill()
   }
   if(t<858){
    local(1,0,1-tail,()=>{ball(0,0,4,white);glow(0,0,12,hot,.85)});
   }
   for(let j=0;j<9;j++){
    const v=mod((t-153)*.0031+prng(j+55),1),sign=j%2?1:-1;
    const yoff=sign*(4+v*spread*.91),distX=(v+tail*(1-v))*len;
    local(distX,yoff,sin(v*PI)*sweep,()=>{
     path('M-14 0Q-2 -2 -5 -6Q9 -5 11 0Q6 7 -7 3Q-3 1 -14 0Z',j%3?fire:hot)
    },.3+.67*v,sign*.19);
   }
  },1,Math.atan2(-dy,dx));
  if(t>=335){
   const explode=pulse(t,335,448,761,1078);
   if(under){
    local(101,104,explode,()=>{
     glow(0,0,70,fire,.85);
     for(let j=0;j<10;j++){
      const u=mod(t/650+prng(j+3),1),th=1.04+prng(j+14)*4.19;
      local(28*u*cos(th),30*u*sin(th)-u*18,sin(PI*u),()=>{
       path('M-24 0Q-14 -6 -11 -17L-2 -11L-7 -31Q7 -18 10 -6Q13 -14 24 -16C18 -7 24 11 6 17C-8 24 -20 10 -24 0Z',fire,edge,1.7);
       path('M-16 -1Q-9 4 -8 -11Q-1 -4 0 -18L6 -4L13 -7Q16 10 1 12Q-11 15 -16 -1',light);
       path('M-8 2L0 -8L5 0L11 -2Q4 17 -8 2Z',hot)
      },.63+u*.43,th+.89)
     }
    });
   }else{
    for(let j=0;j<22;j++){
     const v=mod((t-335)/470+prng(j+78),1),th=prng(j+9)*TAU;
     const dx=cos(th)*(22+v*42),dy=sin(th)*(22+v*35)-18*v;
     spark(99+dx,104+dy,th,4+6*v,1.03,j%2?white:light,explode*sin(PI*v))
    }
   }
  }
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
 function dust(X,Y,start){
  const u=C((t-start)/560);
  if(!under||u===0||u>=1)return;
  for(let j=0;j<12;j++){
   const f=prng(j+108),d=(22+f*42)*(1-(1-u)**3);
   const sign=j%2?-1:1;
   const a=sin(u*PI)*.43;
   ball(X+d*sign,Y-6*u-f*3*sin(u*PI),u*4+f*4,col('#9baec1',a));
   spark(X+d*sign,Y-sin(u*PI)*13*f,sign<0?PI:0,6*f,.63,light,a)
  }
 }
 // Warm light follows the inked seams, with embers lifting off the shoulder.
 function cinders(){
   if(under)return;
   const amt=(i===20?1-R(t,400,1280):1)*(i===15||i===19?1.33:1);
   const {tx,ty}=s;
   local(tx,ty,amt,()=>{
    const ease=.5+.5*sin(t*.0032);
    glow(0,0,12+3*ease,light,.12+.1*ease);
    for(let j=0;j<6;j++){
      const v=mod(t/(907+prng(j+1)*293)+prng(j+9),1);
      const xx=sin(5*v+j)*4+(prng(j+18)-.49)*37,yy=3-32*v-8*prng(j);
      const a=sin(PI*v)*.76;
      if(rad&&j%3===0)star(xx,yy,2*a,a,hot,j+t*.001);
      else spark(xx,yy,-1.53+.32*cos(fx+j+v*5),2+2*prng(j+8),.48+.31*prng(j+99),p[1+j%3],a);
    }
   });
 }
 function claw(at,rot,flip,amp=1){
   if(under)return;
   for(let j=-1;j<=1;j++)slash(113+j*5,105+j*6,at+8*j,rot-.09*j,amp*(j===0?1:.79),flip)
 }
 // Branching cracks grow from the forepaws across the ground plane.
 function fracture(X,Y,at,span,dur,still,off){
   const u=C((t-at)/dur),a=pulse(t,at,at+74,still,off);
   local(X,Y,a,()=>{
     function line(points,f,w){
       if(f<=0)return;
       const last=(points.length-1)*C(f);
       g.beginPath();g.moveTo(...points[0]);
       for(let k=1;k<=Math.ceil(last);k++){
        const [x1,y1]=points[k-1],[x2,y2]=points[k],z=Math.min(1,last+1-k);
        g.lineTo(mix(x1,x2,z),mix(y1,y2,z));
       }
       for(const [color,d] of [['#111025',w*2.45],[edge,1.65*w],[fire,1.32*w],[hot,w*.47]]){
         g.lineWidth=d;g.strokeStyle=color;g.stroke()
       }
     }
     let pts=[[0,0],[-.13,-1],[-.19,4],[-.28,1],[-.33,-3],[-.48,3],[-.54,2],[-.61,-4],[-.7,1],[-.76,2],[-.79,-1],[-.87,2],[-1,0]].map(([v,y])=>[v*span,y]);
     for(let j=0;j<10;j++){
      const [x,y]=pts[j+1],z=(j%2?1:-1)*(11+11*prng(101+j)),w=9+prng(j+2)*20;
      line([[x,y],[x+w*.18,y+.37*z],[x-w*.37,y+.52*z],[x-w*.3,y+.76*z],[x-w,y+z]],(u-j/12)*4,1.24);
     }
     line(pts,u,2.36+.3*sin(t*.025));
     glow(-span*u,1,21,fire,.52);
   });
 }
 function spire(X,Y,H,tilt,at,still,end){
   let a=pulse(t,at,at+104,still,end),f=pulse(t,at,at+130,still,end+135);
   local(X,Y,a,()=>{
     g.scale(.46+.64*f,f);
     path('M-16 2L-12 -25L-3 -59L7 -42L13 -29L16 0L0 3Z','#181423',fire,1.35);
     path('M-16 1L-12 -25L-3 -59L-5 -27L-10 -11Z','#514457');
     path('M-3 -59L7 -42L13 -29L1 -37Z',rad?'#806575':'#805041');
     path('M16 0L0 -3L6 -19L2 -23L13 -29L6 -21L9 -16Z','#423248');
     path('M-12 -23L-6 -17L-5 -28L-1 -36L-3 -55L2 -37L-3 -27L-3 -22L8 -28L-4 -18L-5 -9Z',hot,fire,.59);
     path('M1 2L4 -7L3 -15L7 -8L4 0',light);
   },H/57,tilt);
 }
 // Rotating facets follow ballistic paths with independent horizontal speeds.
 function shards(X,Y,at,n,size){
   for(let j=0;j<n;j++){
    let f=(t-at-153*prng(j+2))/(576+430*prng(j+50));
    if(f<0||f>=1)continue;
    const d=(j%2?-1:1)*(22+prng(j+147)*74),h=(34+prng(j+92)*89)*size;
    const xx=X+d*(f+.16)*size,yy=Y-4*h*f*(1-f);
    local(xx,yy,pulse(f,0,.15,.73,1),()=>{
      path('M-6 -1L-2 -7L7 -3L4 6L-3 4Z','#201b2a',fire,1.2);
      path('M-6 -1L-2 -7L7 -3L-2 -2L-3 4Z','#75564b');
      path('M-6 -1L-2 -7L7 -3L-1 -5Z',hot);
    },(.36+.59*prng(j+25))*size,7*f+3*j);
   }
 }
 function lava(X,Y,at,height,width,angle){
  const f=pulse(t,at,at+177,at+393,at+947);
  local(X,Y,f,()=>{
    g.scale(width,(height/100)*f*(.95+.06*cos(t*.024+X)));
    glow(0,-50,68,fire,.87);
    path('M-25 4Q-6 -17 -29 -64L-14 -54L-25 -108L-7 -71L-4 -101L8 -43L22 -74L14 -26L26 -38L22 0Z',edge);
    path('M-19 3L-9 -23L-22 -51L-10 -44L-19 -92L-3 -55L-4 -81L7 -28L18 -57L9 -14L17 1Z',fire);
    path('M-15 2L-6 -19L-12 -42L-4 -32L-5 -62L5 -24L9 -31L10 1Z',light);
    path('M-8 2L-3 -12L-6 -32L2 -20L6 -26L4 1Z',hot);
  },1,angle);
 }
 function eruption(){
   const darken=pulse(t,145,960,2360,3380),a=pulse(t,1510,1990,2460,3100);
   if(under){
     g.fillStyle=col('#180c1d',darken*.53);g.fillRect(0,0,360,200);
     const press=pulse(t,169,788,1390,1610);
     glow(249,112,91,fire,press*.64);
     for(let j=0;j<3;j++){
      const f=mod(t*.0011+j/3,1);
      ring(250,152,73-49*f,14-6*f,col(j%2?hot:fire,press*sin(f*PI)),1.4)
     }
     hold(239,109,press,.91);
     blastRing(215,149,1450,1.09);dust(214,151,1450);
     fracture(216,151,1450,151,583,2490,3240);
     glow(100,114,102,edge,.77*a);
     local(99,150,a,()=>{
       g.scale(1,.21);glow(0,0,81,fire,.96);
       for(let j=0;j<3;j++)ring(0,0,46+7*j,44+6*j,[fire,light,hot][j],3-j*.61);
     });
     for(let j=0;j<7;j++){
      const side=j-3,high=115-abs(side)*17;
      spire(105+side*17,148+cos(j*3.5)*4,high*.67,side*.18,1811+34*j,2380,2970);
     }
     for(let j=-2;j<=2;j++)lava(104+j*18,146,1865+42*abs(j),119-17*abs(j),j?.78:1,j*.16);
     shards(106,148,1885,34,.95);
     blastRing(109,148,2040,1.36);echo(106,96,2050,570,1.3);
   }else{
     for(let j=0;j<5;j++)spire(62+22*j,156+sin(j*3.8)*6,27+27*prng(20+j),(j-2)*.22,1930+21*j,2380,2920);
     for(let j=0;j<29;j++){
       const f=mod((t-1900)/688+prng(j+56),1),d=prng(j+7);
       spark(103+(d-.5)*(101+34*f),149-127*f,-1.87+d*.61,3+4*prng(j+63),.9,j%3?hot:fire,a*sin(f*PI))
     }
     shards(113,152,2020,15,.74);
   }
   hit(107,96,2050,1.34);
 }
 function shield(){
   const guard=i===16;
   const f=guard?pulse(t,128,337,943,1288):1-R(t,380,710);
   const jolt=guard?0:pulse(t,0,54,98,263);
   if(under){
     local(x,148,f,()=>{
       glow(-21,-38,66,fire,.36);ring(0,0,58,10,light,1.5);
       ring(0,0,51,8,col(hot,.49),.74);
     });
   }else{
     local(x-67-3*f+3*jolt,108,f,()=>{
       g.scale(.85+.15*f,.36+.64*f);
       glow(0,0,45,fire,.25+jolt*.34);
       path('M-19 -24L-4 -42L16 -32L19 6L9 32L-4 42L-18 23L-23 -3Z','#211a2bf0',hot,1.27);
       path('M-19 -24L-4 -42L-9 -13L-23 -3Z','#6a5362');
       path('M-23 -3L-9 -13L-4 42L-18 23Z','#372839');
       path('M16 -32L-4 -42L-9 -13L1 -21L15 -11Z','#4f3b4d');
       path('M-9 -13L-4 42L9 32L0 8L19 6L11 -9L6 1Z','#3e3548');
       path('M-20 -5L-9 -15L-4 -38L-5 -14L7 -24L-4 -10L-3 1L11 10L-2 5L-4 36L-8 9L-17 17L-9 3L-10 -11Z',fire,light,.52);
       path('M-8 -13L-4 -32L-7 -11L-1 -15L-6 -7L-4 27L-9 -5Z',hot);
       star(-8,-8,6+9*jolt,.74,white);
     });
   }
   if(!guard){hit(170,103,0,.85);if(!under)gust(173,101,t/328,.76)}
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 cinders();
 if(t>=0||i===22)switch(i){
 case 1:wind(139,305,.56,110);claw(340,.88,false,.96);hit(113,113,340,.85);break;
 case 3:wind(201,331,.44,81);if(!under)slash(120,112,340,.17,.58);hit(112,111,340,.54);break;
 case 5:wind(160,347,.8,130);split(340,true);if(!under)slash(111,108,340,-.33,1.14,true);hit(117,108,340,.84);break;
 case 6:{
   const f=R(t,296,340),a=pulse(t,228,293,346,399);
   const q=poseAtTime(6,303,rad),px=q.x-(rad?68:72),py=q.y-13;
   if(!under){
    local(px,py,a,()=>{star(0,0,7,1,hot);glow(0,0,10,light,.83)});
    spark(mix(px,119,f),mix(py,108,f)-5*sin(f*PI),PI-.28,13,2,light,a);
   }else echo(119,106,341,356,.46);
   hit(119,108,340,.41);break;
 }
 case 8:{
   wind(147,339,.75,138);wind(518,677,.83,149);
   claw(340,.86,false,.86);claw(680,-.81,true,1);
   if(under){
    echo(116,113,339,366,.69);echo(111,106,683,419,.9);
   }
   hit(114,111,340,.65);hit(111,107,680,.9);break;
 }
 case 9:{
   if(under){
    const a=pulse(t,84,213,312,541);
    for(let j=0;j<7;j++){
     const u=mod(t*.003+j*.145,1);
     const pos=poseAtTime(9,Math.max(135,t-217*u),rad);
     glow(pos.x+7,pos.y+13,34,fire,a*(1-u));
     spark(pos.x+17,pos.y+sin(PI*.85*j)*21,.27*sin(t*.01),37+u*38,4.8, j%2?dark:edge,a*(1-u));
    }
   }
   wind(152,351,.84,165);
   if(!under)slash(116,105,340,-.16,.89);
   hit(112,106,340,.92);break;
 }
 case 10:wind(156,324,.56,123);fang(340,1.09);hit(112,105,340,.92);break;
 case 12:hold(poseAtTime(i,178,rad).mx,poseAtTime(i,178,rad).my,pulse(t,0,94,174,245),.63);plume();hit(100,104,340,1.15);break;
 case 21:{
   wind(154,350,.89,139);
   if(under){
    hold(x-32,y-29,pulse(t,116,191,244,331),.78);
    blastRing(124,149,340,1.29);dust(131,151,362);
    for(let j=0;j<2;j++)echo(125+j*10,140,342+j*35,388,.83);
   }else{
    for(let j=0;j<2;j++){
     const f=R(t,278,340),a=pulse(t,214,272,354,502);
     const xx=s.k===17?x-29+j*43:s.k===25?x-51+19*j:116+j*21;
     const yy=s.k===17?y-57-j*5:s.k===25?y-31-j*10:145;
     local(xx,yy,a,()=>{
      glow(0,0,14,light,.58);
      if(f>0){
       g.save();g.scale(1,.15+.85*f);
       path('M-2 7Q-16 -11 -4 -38L-3 -22L3 -54Q14 -21 -2 7Z',col(fire,.83));
       path('M-1 8Q-8 -9 -1 -28L2 -19L6 -39Q6 -8 -1 8Z',hot);
       g.restore()
      }
      star(0,2,5+6*f,a,white);
     },.88,-.07+j*.17);
     spark(xx,yy,PI/2,30,1.34,light,a*f);
    }
   }
   hit(125,136,340,1.28);break;
 }
 case 15:eruption();break;
 case 16:case 22:shield();break;
 case 17:hit(228,89,0,.85);if(!under)slash(236,88,14,.72,.78);break;
 case 4:case 14:{
   const huge=i===14;
   wind(114,340,huge?1.05:.65,131);
   if(under){
     blastRing(132,149,340,huge?1.34:1.0);
     dust(131,151,346);
     if(huge){
       fracture(142,151,340,103,228,730,1140);
       for(let j=0;j<5;j++)spire(67+21*j,150+4*cos(.85*j),17+prng(21+j)*24,(j-2)*.21,340+22*(4-j),540,790);
       shards(119,150,339,15,.57);
     }
   }else if(huge)shards(126,149,340,9,.39);
   hit(118,121,340,huge?1.18:.9);break;
 }
 case 2:case 7:case 11:case 13:{
  const big=i===13,wave=i===7,rush=i===11,start=rush?135:big?203:186;
  hold(poseAtTime(i,start,rad).mx,poseAtTime(i,start,rad).my,pulse(t,0,99,147,start+56),big?.88:wave?.54:.35);
  if(!under){
   if(rush){
    for(let k=0;k<3;k++){
     const launch=135+145*k,end=340+k*135,u=C((t-launch)/(end-launch)),source=poseAtTime(i,launch,rad);
     const cy=mix(source.my,TY,u)+(k-1)*sin(u*PI)*15;
     orb(mix(source.mx,TX,u),cy,pulse(t,launch,launch+31,end,end+78),.44+.1*k,0);
    }
   }else{
    const f=C((t-start)/(340-start)),origin=poseAtTime(i,start,rad);
    const xx=mix(origin.mx,TX,f),yy=mix(origin.my,TY,f)-sin(PI*f)*(wave?0:9);
    if(wave){
     for(let j=0;j<3;j++)orb(mix(origin.mx,TX,C((t-start-j*26)/(340-start))),mix(origin.my,TY,C((t-start-j*26)/(340-start))),pulse(t,start+j*26-7,start+29+j*26,340+j*31,452+j*31),(.58+.89*f)*(1-j*.18),1)
    }else if(big){
     const a=pulse(t,161,220,358,482);
     local(xx,yy,a,()=>{
      glow(0,0,42,light,.65);ball(0,0,14,fire);ball(0,0,10,hot);ball(0,0,6,white);
      for(let j=0;j<3;j++){
       const r=t*.014+j*2.09;
       ring(0,0,19,19,light,3,r,r+1.7);
       star(19*cos(r),19*sin(r),5,1,white,r)
      }
     },.46+.7*R(t,113,290));
    }else orb(xx,yy,pulse(t,start-10,211,340,411),.63+.38*f)
   }
  }
  if(big||wave){
   if(under)for(let j=0;j<(big?3:2);j++)echo(TX,TY,340+95*j,440,big?1.16:.73);
  }
  hit(TX,TY,340,rush?.48:big?1.13:.75);
  if(rush){hit(TX,TY,475,.44);hit(TX,TY,610,.7)}
  break;
 }
 case 18:case 19:{
  const victory=i===19;
  const a=victory?pulse(t,210,412,1232,1960):pulse(t,151,363,884,1216);
  if(under){
   local(x,123,a,()=>{
    glow(0,-19,60,victory?fire:'#57e5a6',.37);
    if(!victory)for(let j=0;j<2;j++){
     const q=mod(t/790+j*.5,1);ring(0,21-60*q,30+16*q,8+4*q,col('#7fffbf',sin(PI*q)),1.55)
    }
   });
   if(victory){echo(x-4,y-26,559,729,1.39);echo(x-4,y-26,701,782,1.62);blastRing(x,151,548,1.16)}
  }else if(a){
   for(let j=0;j<(victory?15:8);j++){
    const u=mod((t-200)/856+prng(j+11),1),side=j%2?1:-1;
    const xx=x+side*(23+36*prng(j+22)+7*sin(u*5+j)),yy=148-u*92;
    if(victory)star(xx,yy,2+3*sin(PI*u),a*sin(PI*u),j%2?white:light,u);
    else local(xx,yy,a*sin(PI*u),()=>path('M-1 -4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z','#9affd0','#e6fffa',.44))
   }
  }
  break;
 }
 case 20:dust(227,151,590);dust(260,151,1040);break;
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
