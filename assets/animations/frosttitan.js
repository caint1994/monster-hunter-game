// Frosttitan • Standard and Radiant battle animation
window.ScanbornRemakes.register('Frosttitan', function(images){
'use strict';
const atlas={
 std:[
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  {"name":"ready","src":"std2","rect":[365,339,325,312],"pivot":[162,185.85714285714283],"size":0.3684210526315789,"pitch":0.3753943217665615,"edge":[-59.312,-67,59.312,44.632],"mouth":[-49.822,-25.696],"tip":[-46.264,-24.58],"front":[-49.822,35.701],"tail":[17.794,-48.023],"core":[-14.947,-0.378],"back":[47.45,44.632],"soles":[{"left":-58.9369,"right":-34.5363,"y":-7},{"left":-27.7792,"right":26.653,"y":-0.3684},{"left":38.6656,"right":59.3123,"y":-7.7368}]},
  {"name":"inhale","src":"std2","rect":[581,5,325,314],"pivot":[162,188.141592920354],"size":0.369281045751634,"pitch":0.3753943217665615,"edge":[-59.312,-68,59.312,44.631],"mouth":[-47.45,-40.969],"tip":[-43.891,-38.716],"front":[-49.822,35.62],"tail":[17.794,-48.853],"core":[-14.235,-10.153],"back":[47.45,44.631],"soles":[{"left":-58.9369,"right":-35.2871,"y":-7.0163},{"left":-28.1546,"right":25.1514,"y":-0.3693},{"left":38.2902,"right":58.9369,"y":-7.7549}]},
  {"name":"blink","src":"std2","rect":[695,339,324,311],"pivot":[161.5,185.25892857142856],"size":0.3696369636963696,"pitch":0.37658227848101267,"edge":[-59.312,-67,59.312,44.63],"mouth":[-51.008,-20.115],"tip":[-46.263,-20.115],"front":[-49.822,35.7],"tail":[17.794,-48.023],"core":[-15.302,3.193],"back":[47.449,44.63],"soles":[{"left":-59.3117,"right":-34.8339,"y":-7.3927},{"left":-28.0554,"right":26.1725,"y":-0.3696},{"left":38.9763,"right":59.3117,"y":-7.7624}]},
  {"name":"crouch","src":"std2","rect":[348,656,343,267],"pivot":[167.66000000000008,136.31521739130437],"size":0.3552123552123552,"pitch":0.3761194029850746,"edge":[-61.556,-47,64.068,44.645],"mouth":[-54.018,12.569],"tip":[-48.993,12.569],"front":[-46.481,33.647],"tail":[15.075,-22.256],"core":[-16.205,24.116],"back":[51.255,44.645],"soles":[{"left":-55.5378,"right":-29.5856,"y":-6.749},{"left":-25.8244,"right":28.713,"y":-0.3552},{"left":42.2533,"right":63.6921,"y":-8.8803}]},
  {"name":"stride","src":"std2","rect":[696,656,344,261],"pivot":[174.85,143.14999999999998],"size":0.3952569169960474,"pitch":0.40773809523809523,"edge":[-69.662,-55,66.93,44.605],"mouth":[-56.003,-7.19],"tip":[-51.905,-6.194],"front":[-61.467,26.676],"tail":[6.83,-30.099],"core":[-16.801,11.456],"back":[53.544,44.605],"soles":[{"left":-69.2543,"right":-57.0222,"y":-11.4625},{"left":-29.296,"right":3.3231,"y":0},{"left":33.0879,"right":43.2814,"y":-11.8577}]},
  {"name":"leap","src":"std2","rect":[339,957,355,226],"pivot":[177,111.77528089887642],"size":0.40825688073394495,"pitch":0.43515850144092216,"edge":[-75.282,-44,75.282,44.592],"mouth":[-51.192,-9.449],"tip":[-48.181,-11.221],"front":[-64.743,6.497],"tail":[7.528,-27.168],"core":[-15.358,10.006],"back":[60.226,44.592],"soles":[{"left":39.1643,"right":58.7464,"y":0},{"left":63.9683,"right":72.6715,"y":-12.656}]},
  {"name":"guard","src":"std2","rect":[5,957,329,252],"pivot":[164,129.9354838709677],"size":0.38114754098360654,"pitch":0.3894080996884735,"edge":[-62.305,-48,62.305,44.619],"mouth":[-24.922,19.612],"tip":[-19.938,24.243],"front":[-47.352,40.914],"tail":[9.969,-24.845],"core":[-7.477,28.614],"back":[49.844,44.619],"soles":[{"left":-61.9159,"right":23.3645,"y":0},{"left":40.8879,"right":62.3053,"y":-5.3361}]},
  {"name":"howl","src":"std2","rect":[5,656,338,296],"pivot":[168.5,169.7358490566038],"size":0.3680555555555556,"pitch":0.36666666666666664,"edge":[-60.317,-61,60.317,44.632],"mouth":[-53.079,-30.367],"tip":[-48.253,-33.536],"front":[-50.666,35.125],"tail":[13.27,-41.986],"core":[-15.924,-3.367],"back":[48.253,44.632],"soles":[{"left":-60.3167,"right":-35.0167,"y":-5.1528},{"left":-25.85,"right":27.3167,"y":0},{"left":40.5167,"right":60.3167,"y":-7.7292}]},
  {"name":"recoil","src":"std2","rect":[297,5,279,323],"pivot":[136.3,191.2972972972973],"size":0.3523809523809524,"pitch":0.3985239852398524,"edge":[-52.725,-66,54.877,44.648],"mouth":[-33.356,-31.699],"tip":[-32.28,-26.167],"front":[-40.889,-6.25],"tail":[6.456,-41.658],"core":[-10.007,-4.214],"back":[43.901,44.648],"soles":[{"left":-40.769,"right":-3.3077,"y":-4.2286},{"left":17.4155,"right":45.3122,"y":-0.3524}]},
  {"name":"dive","src":"std2","rect":[5,339,355,312],"pivot":[180.46000000000004,182.49541284403665],"size":0.35855263157894735,"pitch":0.3746397694524496,"edge":[-66.109,-64,63.516,44.641],"mouth":[-40.184,12.049],"tip":[-33.703,13.135],"front":[-57.035,32.691],"tail":[2.593,-12.939],"core":[-12.055,23.782],"back":[50.813,44.641],"soles":[{"left":-66.1089,"right":-45.5037,"y":-8.2467},{"left":-42.8813,"right":-8.4144,"y":-0.3586}]},
  {"name":"triumph","src":"std2","rect":[5,5,287,329],"pivot":[140.22000000000003,208.50806451612902],"size":0.3862928348909657,"pitch":0.3906810035842294,"edge":[-53.219,-79,55.391,44.614],"mouth":[-16.291,-64.166],"tip":[-17.377,-69.111],"front":[-43.444,-56.75],"tail":[20.636,-41.916],"core":[-4.887,-25.006],"back":[44.313,44.614],"soles":[{"left":-45.7956,"right":-9.853,"y":-1.9315},{"left":26.4804,"right":55.0001,"y":-0.3863}]},
  {"name":"fallen","src":"std2","rect":[699,957,366,156],"pivot":[178.93000000000006,30.909090909090878],"size":0.3716216216216216,"pitch":0.4301675977653631,"edge":[-75.249,-10,78.321,44.628],"mouth":[-49.142,37.527],"tip":[-39.928,38.619],"front":[-64.499,35.888],"tail":[10.75,5.842],"core":[-14.743,40.083],"back":[62.656,44.628],"soles":[{"left":-75.2492,"right":78.3206,"y":0}]},
  {"name":"bite","src":"std3","rect":[747,654,365,262],"pivot":[182,138.9375],"size":0.3779527559055118,"pitch":0.3865546218487395,"edge":[-68.807,-51,68.807,44.622],"mouth":[-49.541,-10.839],"tip":[-50.917,-12.751],"front":[-56.422,32.191],"tail":[5.505,-26.138],"core":[-14.862,9.127],"back":[55.045,44.622],"soles":[{"left":-68.8067,"right":21.6471,"y":0},{"left":48.3193,"right":68.4202,"y":-9.0709}]},
  {"name":"stalk","src":"std3","rect":[741,355,334,292],"pivot":[163.25,163.92233009708738],"size":0.3626760563380282,"pitch":0.37116564417177916,"edge":[-59.108,-58,61.521,44.637],"mouth":[-43.426,-18.998],"tip":[-41.014,-18.998],"front":[-50.664,16.925],"tail":[6.031,-37.473],"core":[-13.028,3.911],"back":[49.217,44.637],"soles":[{"left":-27.1879,"right":9.9287,"y":0},{"left":15.8673,"right":34.7968,"y":-6.8908}]},
  {"name":"maul","src":"std3","rect":[5,654,357,269],"pivot":[174.51999999999998,140.0531914893617],"size":0.36015325670498083,"pitch":0.3868194842406877,"edge":[-65.96,-49,68.653,44.64],"mouth":[-36.346,15.611],"tip":[-33.653,14.675],"front":[-52.499,39.021],"tail":[8.077,-23.717],"core":[-10.904,26.062],"back":[54.922,44.64],"soles":[{"left":-65.9605,"right":18.753,"y":-0.3602},{"left":45.4436,"right":68.6527,"y":-6.4828}]},
  {"name":"jump","src":"std3","rect":[603,5,309,297],"pivot":[151,176.88392857142856],"size":0.3875432525951557,"pitch":0.38870431893687707,"edge":[-57.14,-67,59.472,44.612],"mouth":[-44.312,-44.678],"tip":[-44.312,-45.794],"front":[-48.977,-19.007],"tail":[3.498,-53.607],"core":[-13.294,-12.533],"back":[47.577,44.612],"soles":[{"left":11.6611,"right":32.2625,"y":0},{"left":41.2027,"right":59.4718,"y":-0.7751}]},
  {"name":"rear","src":"std3","rect":[5,5,265,345],"pivot":[124.32,213.563025210084],"size":0.35311572700296734,"pitch":0.3852140077821012,"edge":[-46.349,-74,52.266,44.647],"mouth":[-6.903,-45.525],"tip":[-8.875,-47.898],"front":[-15.778,-65.695],"tail":[16.765,-37.219],"core":[-2.071,-13.063],"back":[41.813,44.647],"soles":[{"left":-46.3489,"right":-13.991,"y":-1.4125},{"left":16.0557,"right":47.2581,"y":0}]},
  {"name":"jab","src":"std3","rect":[367,654,375,262],"pivot":[201.64,141.36734693877554],"size":0.3858267716535433,"pitch":0.40054495912806537,"edge":[-79.164,-53,67.436,44.614],"mouth":[-24.922,-24.692],"tip":[-23.456,-24.692],"front":[-71.834,-13.954],"tail":[29.32,-32.501],"core":[-7.477,0.258],"back":[53.949,44.614],"soles":[{"left":-45.5179,"right":-7.0656,"y":0},{"left":40.1987,"right":67.0352,"y":-0.3858}]},
  {"name":"gather","src":"std3","rect":[5,928,262,257],"pivot":[125.44000000000005,129.86813186813185],"size":0.3654618473895582,"pitch":0.38188976377952755,"edge":[-46.377,-46,50.241,44.635],"mouth":[-37.681,2.036],"tip":[-36.715,2.943],"front":[-27.053,11.1],"tail":[12.56,-26.06],"core":[-11.304,17.372],"back":[40.193,44.635],"soles":[{"left":-15.4436,"right":26.1824,"y":0}]},
  {"name":"land","src":"std3","rect":[613,928,358,246],"pivot":[178.5,128.063829787234],"size":0.3949579831932773,"pitch":0.3914285714285714,"edge":[-68.304,-49,68.304,44.605],"mouth":[-36.884,23.076],"tip":[-30.054,23.076],"front":[-57.376,40.861],"tail":[8.197,-19.982],"core":[-11.065,30.826],"back":[54.643,44.605],"soles":[{"left":-68.3043,"right":-31.51,"y":-2.3697},{"left":-29.1614,"right":30.7271,"y":0},{"left":37.3814,"right":66.3471,"y":-4.7395}]},
  {"name":"rake","src":"std3","rect":[374,355,362,292],"pivot":[187.56,166.28571428571433],"size":0.36971830985915494,"pitch":0.384180790960452,"edge":[-70.52,-60,65.096,44.63],"mouth":[-24.411,-15.009],"tip":[-25.767,-18.148],"front":[-58.315,37.306],"tail":[10.849,-35.935],"core":[-7.323,6.461],"back":[52.076,44.63],"soles":[{"left":-70.5202,"right":-37.8649,"y":0},{"left":-13.6615,"right":36.282,"y":-2.2183},{"left":44.3498,"right":65.0956,"y":-10.3521}]},
  {"name":"proud","src":"std3","rect":[275,5,323,319],"pivot":[161,190.0446428571429],"size":0.36012861736334406,"pitch":0.3682539682539683,"edge":[-57.816,-67,57.816,44.64],"mouth":[-48.565,-33.508],"tip":[-45.096,-30.159],"front":[-45.096,39.058],"tail":[10.407,-45.788],"core":[-14.57,-5.375],"back":[46.253,44.64],"soles":[{"left":-54.5016,"right":-29.4603,"y":-6.8424},{"left":-20.6222,"right":17.3079,"y":0},{"left":35.3524,"right":57.8159,"y":-7.9228}]},
  {"name":"cast","src":"std3","rect":[5,355,364,294],"pivot":[177.95000000000005,168.58490566037733],"size":0.3706293706293706,"pitch":0.36235955056179775,"edge":[-63.032,-61,65.605,44.629],"mouth":[-51.455,-19.805],"tip":[-51.455,-26.142],"front":[-47.596,31.954],"tail":[10.291,-35.649],"core":[-15.437,3.392],"back":[52.484,44.629],"soles":[{"left":-62.3077,"right":-36.2178,"y":-9.2657},{"left":-14.4763,"right":28.2822,"y":0},{"left":44.226,"right":65.6052,"y":-9.2657}]},
  {"name":"buckle","src":"std3","rect":[272,928,336,255],"pivot":[160.96000000000004,137.5816326530612],"size":0.3967611336032389,"pitch":0.39634146341463417,"edge":[-62.21,-53,67.394,44.603],"mouth":[-41.473,26.059],"tip":[-37.585,28.011],"front":[-50.545,34.843],"tail":[5.184,-19.815],"core":[-12.442,32.735],"back":[53.915,44.603],"soles":[{"left":-61.8134,"right":67.3939,"y":0}]}
 ],
 rad:[
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  {"name":"ready","src":"rad2","rect":[628,5,304,318],"pivot":[145.60000000000002,210.20535714285717],"size":0.43354838709677423,"pitch":0.4824324324324324,"edge":[-68.312,-89.4,74.005,44.566],"mouth":[-34.156,-58.588],"tip":[-31.31,-58.588],"front":[-41.272,-21.077],"tail":[28.464,-66.626],"core":[-10.247,-21.452],"back":[59.204,44.566],"soles":[{"left":-54.8043,"right":-21.5165,"y":-0.4335},{"left":17.5605,"right":51.8132,"y":-0.4335}]},
  {"name":"inhale","src":"rad2","rect":[319,5,304,320],"pivot":[145.60000000000002,212.46017699115043],"size":0.43461538461538457,"pitch":0.4824324324324324,"edge":[-68.312,-90.6,74.005,44.565],"mouth":[-31.31,-67.622],"tip":[-28.464,-68.974],"front":[-41.272,-23.017],"tail":[28.464,-67.622],"core":[-9.393,-27.234],"back":[59.204,44.565],"soles":[{"left":-54.3219,"right":-21.0341,"y":-0.4346},{"left":17.5605,"right":51.8132,"y":-0.4346}]},
  {"name":"blink","src":"rad2","rect":[5,337,303,314],"pivot":[145.12,207.54464285714286],"size":0.4392156862745098,"pitch":0.4840677966101694,"edge":[-68.312,-89.4,74.004,44.561],"mouth":[-34.156,-53.231],"tip":[-32.733,-54.57],"front":[-41.272,-19.74],"tail":[28.463,-66.627],"core":[-10.247,-18.026],"back":[59.203,44.561],"soles":[{"left":-52.8215,"right":-19.9049,"y":0},{"left":19.3046,"right":53.1894,"y":-0.4392}]},
  {"name":"crouch","src":"rad2","rect":[684,656,332,282],"pivot":[162.26999999999998,166.31521739130434],"size":0.4029197080291971,"pitch":0.4666666666666666,"edge":[-73.859,-65.4,76.874,44.597],"mouth":[-45.22,-2.702],"tip":[-40.698,-1.602],"front":[-60.293,13.798],"tail":[22.61,-39.001],"core":[-13.566,14.326],"back":[61.499,44.597],"soles":[{"left":-62.1927,"right":-53.326,"y":-10.8788},{"left":-42.126,"right":-3.8593,"y":0},{"left":9.2073,"right":13.4073,"y":-12.0876},{"left":25.074,"right":76.874,"y":-0.4029}]},
  {"name":"stride","src":"rad2","rect":[5,656,328,298],"pivot":[160.31,185.25],"size":0.41379310344827586,"pitch":0.51375,"edge":[-80.304,-75,83.582,44.586],"mouth":[-55.721,-37.928],"tip":[-54.082,-39.124],"front":[-67.193,-5.64],"tail":[11.472,-52.279],"core":[-16.716,-8.223],"back":[66.866,44.586],"soles":[{"left":-58.7268,"right":-11.4618,"y":0}]},
  {"name":"leap","src":"rad2","rect":[329,959,391,253],"pivot":[198.81999999999994,145.7696629213483],"size":0.4359183673469388,"pitch":0.47310704960835503,"edge":[-92.171,-61.8,88.556,44.564],"mouth":[-37.953,-27.763],"tip":[-37.953,-30.954],"front":[-75.905,-16.063],"tail":[10.844,-46.909],"core":[-11.386,-1.726],"back":[70.845,44.564],"soles":[{"left":41.2455,"right":70.105,"y":0}]},
  {"name":"guard","src":"rad2","rect":[5,959,319,273],"pivot":[155.89999999999998,162.14516129032256],"size":0.42113207547169806,"pitch":0.48231511254019294,"edge":[-73.264,-66.6,76.254,44.579],"mouth":[-34.389,-6.563],"tip":[-34.389,-1.004],"front":[-38.875,3.443],"tail":[14.952,-38.805],"core":[-10.317,11.848],"back":[61.003,44.579],"soles":[{"left":-64.582,"right":-20.209,"y":0},{"left":38.1511,"right":76.254,"y":-1.2634}]},
  {"name":"howl","src":"rad2","rect":[338,656,341,297],"pivot":[166.68000000000006,190.7594339622641],"size":0.44013840830449824,"pitch":0.436036036036036,"edge":[-70.934,-82.2,73.83,44.56],"mouth":[-46.324,-46.707],"tip":[-46.324,-50.51],"front":[-56.458,-3.609],"tail":[17.372,-55.58],"core":[-13.897,-13.851],"back":[59.064,44.56],"soles":[{"left":-54.801,"right":-19.0461,"y":0},{"left":33.2783,"right":68.5972,"y":-0.4401}]},
  {"name":"recoil","src":"rad2","rect":[313,337,293,306],"pivot":[143.16,201.32432432432427],"size":0.44697986577181203,"pitch":0.45473684210526316,"edge":[-63.281,-88.2,65.864,44.553],"mouth":[-6.457,-68.287],"tip":[-5.166,-68.287],"front":[-30.995,-45.719],"tail":[27.121,-56.339],"core":[-1.937,-27.665],"back":[52.691,44.553],"soles":[{"left":-63.2812,"right":-32.3591,"y":-3.1289},{"left":-6.8938,"right":31.3041,"y":0}]},
  {"name":"dive","src":"rad2","rect":[611,337,384,301],"pivot":[195.25,196.197247706422],"size":0.4464163822525597,"pitch":0.4148936170212766,"edge":[-79.348,-85.8,76.237,44.554],"mouth":[-38.896,1.537],"tip":[-35.785,-1.07],"front":[-65.346,17.179],"tail":[-9.335,-32.355],"core":[-11.669,17.023],"back":[60.989,44.554],"soles":[{"left":-44.0824,"right":-8.8165,"y":0}]},
  {"name":"triumph","src":"rad2","rect":[5,5,309,327],"pivot":[151,226.5282258064516],"size":0.46645768025078366,"pitch":0.4345514950166112,"edge":[-63.879,-103.8,66.486,44.534],"mouth":[-11.733,-81.55],"tip":[-14.34,-83.033],"front":[-53.45,-81.55],"tail":[28.68,-63.75],"core":[-3.52,-36.16],"back":[53.189,44.534],"soles":[{"left":-58.6645,"right":-26.0731,"y":0},{"left":14.3402,"right":47.8007,"y":0}]},
  {"name":"fallen","src":"radRest","rect":[5,5,1758,478],"pivot":[861.5,153.54545454545456],"size":0.14042553191489363,"pitch":0.10559999999999999,"edge":[-90.55199999999999,-21.000000000000004,94.14239999999998,44.85957446808511],"mouth":[-62.84784,42.225191489361706],"tip":[-68.38867199999999,41.566595744680846],"front":[-77.62339199999998,42.883787234042565],"tail":[-5.592575999999991,-4.535106382978726],"core":[-1.8986880000000017,15.881361702127665],"back":[66.43823999999998,43.5423829787234],"soles":[{"left":-90.552,"right":94.1424,"y":-0.1404}]},
  {"name":"bite","src":"rad3","rect":[1022,668,363,249],"pivot":[173.92000000000002,150.859375],"size":0.4780082987551867,"pitch":0.4664788732394366,"edge":[-79.264,-70.2,85.869,44.522],"mouth":[-47.889,-20.87],"tip":[-47.889,-23.164],"front":[-67.705,27.314],"tail":[14.862,-47.256],"core":[-14.367,2.671],"back":[68.696,44.522],"soles":[{"left":-78.7976,"right":-62.9373,"y":-4.7801},{"left":-36.348,"right":32.6908,"y":-3.3461},{"left":59.2801,"right":85.8694,"y":0}]},
  {"name":"stalk","src":"rad3","rect":[5,355,340,308],"pivot":[162.88,194.7766990291262],"size":0.412,"pitch":0.4373493975903614,"edge":[-69.486,-78.6,75.277,44.588],"mouth":[-40.534,-36.716],"tip":[-36.191,-36.716],"front":[-56.457,-12.078],"tail":[20.267,-57.658],"core":[-12.16,-7.447],"back":[60.221,44.588],"soles":[{"left":-37.1222,"right":-13.9427,"y":-6.18},{"left":27.1681,"right":60.4067,"y":0}]},
  {"name":"maul","src":"rad3","rect":[293,668,359,267],"pivot":[175.5,159.6755319148936],"size":0.4355212355212355,"pitch":0.46153846153846156,"edge":[-79.154,-67.8,82.385,44.564],"mouth":[-45.231,2.99],"tip":[-43.615,5.237],"front":[-66.231,34.452],"tail":[12.923,-44.203],"core":[-13.569,17.957],"back":[65.908,44.564],"soles":[{"left":-79.1538,"right":18.2308,"y":0},{"left":51.9231,"right":82.3846,"y":-2.6131}]},
  {"name":"jump","src":"rad3","rect":[350,355,305,307],"pivot":[152,202.55357142857144],"size":0.448,"pitch":0.4727272727272728,"edge":[-69.964,-89.4,69.964,44.552],"mouth":[-29.385,-57.252],"tip":[-29.385,-63.949],"front":[-62.967,-57.252],"tail":[11.194,-63.949],"core":[-8.815,-20.602],"back":[55.971,44.552],"soles":[{"left":33.5636,"right":57.2,"y":-0.448}]},
  {"name":"rear","src":"rad3","rect":[5,5,279,345],"pivot":[133.60000000000002,234.80252100840335],"size":0.4237388724035608,"pitch":0.43837638376383764,"edge":[-56.814,-97.8,61.548,44.576],"mouth":[-5.918,-66.477],"tip":[-5.918,-69.325],"front":[-23.672,-86.41],"tail":[22.489,-49.392],"core":[-1.775,-26.498],"back":[49.238,44.576],"soles":[{"left":-56.8136,"right":-19.1132,"y":-1.2712},{"left":29.1082,"right":61.548,"y":0}]},
  {"name":"jab","src":"rad3","rect":[660,355,386,300],"pivot":[203.80999999999995,184.26530612244892],"size":0.4027397260273972,"pitch":0.4666666666666667,"edge":[-93.245,-72.6,82.689,44.597],"mouth":[-21.112,-40.957],"tip":[-17.593,-38.613],"front":[-84.448,-29.237],"tail":[40.465,-51.504],"core":[-6.334,-10.157],"back":[66.151,44.597],"soles":[{"left":-49.8447,"right":-9.2447,"y":0},{"left":47.222,"right":82.6887,"y":-2.0137}]},
  {"name":"gather","src":"rad3","rect":[5,668,283,270],"pivot":[132.77999999999997,158.032967032967],"size":0.416793893129771,"pitch":0.42327272727272724,"edge":[-54.509,-64.2,61.468,44.583],"mouth":[-25.515,-7.633],"tip":[-26.675,-5.457],"front":[-46.391,-2.194],"tail":[12.757,-43.531],"core":[-7.654,11.165],"back":[49.174,44.583],"soles":[{"left":-21.4938,"right":27.1826,"y":0}]},
  {"name":"land","src":"rad3","rect":[657,668,360,260],"pivot":[179.5,155.468085106383],"size":0.4476190476190476,"pitch":0.46704545454545454,"edge":[-81.966,-67.8,81.966,44.552],"mouth":[-39.344,9.723],"tip":[-37.705,10.847],"front":[-70.491,35.564],"tail":[14.754,-41.959],"core":[-11.803,22.262],"back":[65.573,44.552],"soles":[{"left":-81.4994,"right":26.3881,"y":-0.4476},{"left":48.3392,"right":81.9665,"y":-2.2381}]},
  {"name":"rake","src":"rad3","rect":[609,5,357,314],"pivot":[174.52,200.71428571428567],"size":0.4117647058823529,"pitch":0.467621776504298,"edge":[-79.739,-81,82.994,44.588],"mouth":[-19.528,-43.324],"tip":[-22.783,-48.347],"front":[-65.093,23.238],"tail":[16.273,-53.371],"core":[-5.858,-11.675],"back":[66.395,44.588],"soles":[{"left":-79.2712,"right":-72.2569,"y":-8.2353},{"left":-69.4512,"right":-62.4369,"y":-5.3529},{"left":-57.293,"right":-51.6816,"y":-6.1765},{"left":-42.7967,"right":-4.9194,"y":0},{"left":47.4543,"right":80.6554,"y":-3.2941}]},
  {"name":"proud","src":"rad3","rect":[289,5,315,327],"pivot":[153.94000000000005,216.19196428571433],"size":0.42131661442006274,"pitch":0.4534201954397394,"edge":[-67.986,-89.4,70.761,44.579],"mouth":[-31.912,-63.944],"tip":[-33.299,-62.604],"front":[-55.499,-2.314],"tail":[16.65,-66.624],"core":[-9.574,-24.876],"back":[56.609,44.579],"soles":[{"left":-52.5695,"right":-16.7493,"y":-0.4213},{"left":19.5243,"right":53.0774,"y":-0.4213}]},
  {"name":"cast","src":"rad3","rect":[971,5,332,312],"pivot":[159.03999999999996,200.4528301886793],"size":0.4184210526315789,"pitch":0.47777777777777775,"edge":[-74.075,-82.2,80.248,44.582],"mouth":[-64.815,-46.701],"tip":[-64.815,-50.505],"front":[-49.383,6.547],"tail":[21.605,-53.04],"core":[-19.445,-13.839],"back":[64.198,44.582],"soles":[{"left":-54.9636,"right":-16.7413,"y":-0.4184},{"left":37.7253,"right":72.6031,"y":0}]},
  {"name":"buckle","src":"rad3","rect":[1051,355,343,294],"pivot":[171,180.5612244897959],"size":0.4111888111888112,"pitch":0.46567164179104475,"edge":[-77.767,-72.6,77.767,44.589],"mouth":[-34.218,9.432],"tip":[-31.107,7.088],"front":[-65.324,32.87],"tail":[7.777,-35.1],"core":[-10.265,22.089],"back":[62.214,44.589],"soles":[{"left":-77.3015,"right":-38.1851,"y":-2.4671},{"left":-33.5284,"right":77.3015,"y":-0.4112}]}
 ]
};
// Each pose is drawn independently. No mesh, body warp or live deformation.
const C=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,step=t=>(t=C(t),t*t*(3-2*t));
const R=(t,a,b)=>step((t-a)/(b-a)),pulse=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const {sin,cos,PI,abs}=Math,TAU=PI*2,mod=(x,n)=>((x%n)+n)%n;
const prng=n=>mod(sin(n*56.913+18.443)*41925,1);
const X=247,Y=106,TX=110,TY=101,ground=151;
const poseAt=(seq,t)=>{let key=seq[0];for(let j=1;j<seq.length;j+=2){if(t<seq[j])break;key=seq[j+1]}return key};
const actions=[
  {"i":0,"name":"Idle","ms":4600,"pre":0,"impact":0,"aliases":[]},
  {"i":1,"name":"Glacier Crush","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Frozen Tempest","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Razor Arc","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Glacial Rampart","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Frozen Fang","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Permafrost Crush","ms":2040,"pre":320,"impact":660,"aliases":["Titan Crash"]},
  {"i":15,"name":"Polar Citadel","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Boulder Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
  {"i":17,"name":"Taking damage","ms":1640,"pre":400,"impact":400,"aliases":["Hit","Recoil"]},
  {"i":18,"name":"Healing","ms":2080,"pre":320,"impact":660,"aliases":["Heal","Reconstruct","Reboot","Healing / Support"]},
  {"i":19,"name":"Victory","ms":3080,"pre":320,"impact":320,"aliases":[]},
  {"i":20,"name":"Defeat","ms":3160,"pre":320,"impact":320,"aliases":[]},
  {"i":21,"name":"Signal Jam","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":22,"name":"Guarded hit","ms":1760,"pre":320,"impact":320,"aliases":[]}
];
const takes={};
// Each path key specifies elapsed ms, x offset, y lift, optional airborne
// parabola. The last column allows a continuous running stride.
function move(id,poses,...path){takes[id]={poses,path:[[0,0,0],...path]}}
// Both front limbs hit together on the fourth beat of Glacier Crush.
move(1,[19,42,32,104,22,162,23,207,24,263,28,340,33,490,38,585,22,639,37,763,23,912,32,1067,19],
 [105,6,0],[173,-9,0],[252,-41,9,3],[340,-68,0,3],[495,-68,0],[625,-63,0],[771,-24,0,6],[943,0,0]);
move(2,[19,44,20,112,22,156,41,431,26,535,20,824,19],
 [96,4,0],[189,-5,0],[418,-5,0],[659,0,0]);
// The jab reaches out from a short stride, shoulder following fist.
move(3,[19,49,32,129,22,190,23,269,36,412,32,527,23,698,19],
 [120,5,0],[220,-22,0],[324,-60,0],[411,-60,0],[538,-40,0],[692,0,0]);
move(4,[19,31,22,122,34,226,28,340,38,520,22,591,37,734,23,840,32,993,19],
 [117,4,0],[340,-65,0,27],[507,-65,0],[589,-62,0],[742,-26,0,7],[908,0,0]);
move(5,[19,43,32,105,22,166,23,242,24,303,36,434,39,532,25,623,22,702,23,927,19],
 [115,6,0],[208,-13,0],[339,-61,0],[440,-61,0],[563,-56,0],[685,-49,0],[843,-12,0],[951,0,0]);
move(6,[19,69,21,131,32,188,36,383,22,508,20,715,19],
 [117,2,0],[225,-6,0],[382,-6,0],[681,0,0]);
move(7,[19,46,20,106,22,155,26,388,41,557,20,743,19],
 [127,2,0],[231,-3,0],[430,-3,0],[694,0,0]);
move(8,[19,52,32,111,22,161,23,207,35,286,39,431,38,529,22,584,37,706,23,830,32,981,19],
 [115,6,0],[230,-20,0],[326,-64,0],[485,-64,0],[581,-58,0],[710,-27,0,7],[864,0,0]);
move(9,[19,37,22,114,23,173,24,301,32,395,38,485,37,622,23,786,20,935,19],
 [103,5,0],[173,-1,0],[296,-66,0,5],[361,-74,0],[442,-69,0],[484,-62,0],[621,-38,0,6],[823,0,0]);
// Glacial Rampart exchanges a penetrating gauntlet blow for a wall of plates.
move(10,[19,55,32,117,22,173,23,212,24,309,36,425,38,515,37,609,23,689,25,1065,40,1263,19],
 [126,5,0],[204,-8,0],[305,-60,0,5],[340,-67,0],[425,-67,0],[510,-61,0],[610,-19,0,10],[697,0,0]);
move(11,[19,41,20,154,41,219,20,272,41,344,20,385,41,532,21,664,20,801,19],
 [105,1,0],[173,-7,0],[229,1,0],[288,-6,0],[342,0,0],[399,-7,0],[689,0,0]);
move(12,[19,59,32,131,22,190,41,246,31,430,33,554,22,676,23,829,40,1016,20,1257,19],
 [135,4,0],[213,-6,0],[334,-32,0],[462,-32,0],[581,-23,0],[796,0,0]);
move(13,[19,59,22,108,32,159,26,437,41,593,20,863,19],
 [117,-4,0],[201,-7,0],[366,3,0],[669,0,0]);
// Permafrost Crush. Tuck on the apex, then drive the ice beneath the opponent.
move(14,[19,49,22,101,35,166,34,211,37,249,28,340,38,512,33,642,22,735,37,892,23,1045,32,1197,19],
 [165,1,0],[238,-36,40,5],[340,-69,0,3],[635,-69,0],[735,-66,0],[892,-21,0,10],[1078,0,0]);
move(21,[19,46,20,108,25,190,36,310,39,483,25,612,32,767,19],
 [103,3,0],[203,-11,0],[415,-11,0],[783,0,0]);
// Polar Citadel. Weight comes down in three beats, with a sustained brace at the end.
move(15,[19,103,32,201,38,336,22,454,40,531,26,749,35,851,33,1040,22,1178,40,1404,35,1530,26,1755,41,1975,39,2050,38,2230,22,2400,32,2624,25,3290,22,3454,40,3745,19],
 [111,0,0],[222,-7,0],[350,-7,0],[535,1,0],[733,1,0],[865,-7,0],[1052,-7,0],[1256,0,0],[1455,0,0],[1625,-5,0],[1910,-5,0],[2050,-15,0],[2260,-15,0],[2453,-9,0],[2634,0,0]);
move(16,[19,69,32,132,22,221,25,1000,22,1133,20,1344,19],[118,0,0],[221,-4,0],[980,-4,0],[1194,0,0]);
move(22,[25,430,22,549,32,791,19],[87,6,0],[296,2,0],[558,0,0]);
move(17,[27,216,42,369,22,502,32,676,20,837,19],[166,11,0],[286,9,0],[532,4,0],[767,0,0]);
move(18,[19,88,21,192,22,298,20,495,40,940,20,1199,19]);
move(19,[19,92,32,248,22,377,40,518,26,650,29,1530,26,1772,40,2082,20,2401,40]);
move(20,[27,205,32,360,22,515,42,1010,30],[179,8,0],[370,4,0],[558,3,0],[981,2,0],[1041,-1,0]);
function sample(i,t,rad){
 const sheet=rad?atlas.rad:atlas.std;
 let k=19,x=X,y=Y;
 if(!i){
  const time=mod(t,2300);
  k=poseAt([19,507,20,1152,19,1492,21,1674,19],time);
 }else if(t<0){if(i===22)k=25}
 else{
  const {poses,path}=takes[i];k=poseAt(poses,t);
  for(let j=1;j<path.length;j++){
   const [b,dx,dy,lift=0,linear=0]=path[j],[a,ox,oy]=path[j-1];
   if(t>=b){x=X+dx;y=Y-dy;continue}
   const f=(t-a)/(b-a),v=linear?f:step(f);
   x=X+mix(ox,dx,v);y=Y-mix(oy,dy,v)-4*lift*f*(1-f);break
  }
 }
 const p=sheet[k];
 return {x,y,k,p,i,t,rad,hidden:false,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1],cx:x+p.core[0],cy:y+p.core[1]};
}
// Find the bottoms of real paws in each transparent cel, so the ambient
// shadow spans both front and rear feet, with contact at each paw pad.
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.pitch,y-py*p.size,w*p.pitch,h*p.size];
 const lift=Y-y,z=rad?1.2:1;
 if(s.hidden&&!clean)return;
 g.save();
 if(!clean){
  function pool(x,y,r,d,a){
   g.save();g.translate(x,y);g.scale(r,d);
   const sh=g.createRadialGradient(0,0,0,0,0,1);
   sh.addColorStop(0,'rgba(0,5,17,'+a+')');sh.addColorStop(.53,'rgba(2,6,16,'+a*.75+')');sh.addColorStop(1,'rgba(4,9,21,0)');
   g.fillStyle=sh;g.fillRect(-1,-1,2,2);g.restore()
  }
  const [l,top,r]=p.edge;
  pool(x+(l+r)*.5,ground-2.5*z,Math.max((r-l)*.62-lift*.3,35*z),z*(8+lift*.043),.89-.012*lift);
  if(lift<6){
   for(const a of p.soles){
    const b=a.right-a.left,base=ground+Math.min(.1,a.y);
    pool(x+(a.left+a.right)*.5,base-1.4*z,.69*b+5*z,3.4*z,.98*(1-lift/6))
   }
  }
 }
 g.drawImage(images[p.src],...p.rect,...box);
 g.restore();
}

const silhouettes=new WeakMap();
// Each form owns both paint passes. All effects track the current drawing's
// jaws, tail or chest and share one clock with the character and sound.
const palettes=[
 ['#ffffff','#e6fcff','#acf0ff','#449fcb','#41608b','#213457'],
 ['#ffffff','#ebfdff','#53dafa','#1262df','#113b92','#061f59']
];
function effects(g,s,under,scenery=false){
 const {i,t,rad,x,y,mx,my,fx,fy,tx,ty,bx,by}=s;
 const trim=rad?'#57faff':'#56d9ff',mist=rad?'#7de8fb':'#e0faff';

 const p=i===17?['#ffffff','#fff3cf','#ff9180','#ff5141','#b81847','#8f1347']:i===21?['#ffffff','#e8d7ff','#cd9fff','#9951ff','#4e1fb6','#170c3e']:palettes[+rad],[white,hot,light,fire,edge,dark]=p;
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
  const positions=[];for(let j=0;j<=10;j++){const tn=Math.max(start,t-depth*j/10);const q=sample(i,tn,rad);positions.push([q.x+13,q.y-4])}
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
 function line(x1,y1,x2,y2,w,c){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function cross(X,Y,r,a){
  local(X,Y,a,()=>{
   glow(0,0,2.3,'#47ffb4',.75);
   path('M-.32 -1H.32V-.32H1V.32H.32V1H-.32V.32H-1V-.32H-.32Z','#afffbb',white,.105)
  },r)
 }
 const z=rad?1.2:1,azure=rad?'#59fcff':'#92f6ff',sky=rad?'#02bbff':'#45c3ff',deep=rad?'#171d6c':'#084ba8',rim=rad?'#ddfcff':'#f3fdff';
 // The near and far faces of the prism meet along a bright edge. The
 // highlights run along the same side of each face across both palettes.
 function prism(x,y,w,h,tilt=0,a=1,phase=0,flip=false){
  if(h<=.06||a<=0)return;
  local(x,y,a,()=>{
   g.scale(w,h);
   const d=flip?sky:fire,l=flip?azure:light;
   path('M-1 -.04L-.8 -.62L-.17 -1L.69 -.7L.96 -.2L.66 0L-.47 .025Z',deep);
   path('M-.8 -.62L-.17 -1L.69 -.7L.06 -.44Z',l);
   path('M-1 -.04L-.8 -.62L.06 -.44L-.47 .025Z',d);
   path('M-.17 -1L.05 -.44L-.8 -.62Z',rim);
   path('M.05 -.44L.69 -.7L.96 -.2L.66 0Z',d);
   path('M.05 -.44L.66 0L-.47 .025Z',l);
   path('M-.81 -.62L-.16 -1L-.61 -.52L-.96 -.06Z',l);
   path('M.63 -.72L.05 -.44L.26 -.9Z',col(white,.51));
   path('M-.16 -1L.13 -.46L.6 -.7L.07 -.408L-.46 .022L-.021 -.446Z',white);
   path('M-.82 -.626L-.17 -1L.69 -.70L-.13 -.929L-.71 -.59L-.98 -.04Z',white);
   path('M-.9 -.23L.22 -.54L.7 -.48L-.602 -.12Z',col(white,.21));
  },1,tilt);
  const fl=.5+.5*sin(t*.009+phase*3.5);
  if(h>14)star(x+h*sin(tilt)-.16*w,y-h*cos(tilt),1+4*fl,fl*a,rim,.19);
 }
 function flake(x,y,r,alpha,rot=0,c=hot){
  local(x,y,alpha,()=>{
   for(let j=0;j<6;j++){
    g.rotate(TAU/6);path('M-.032 0L-.049 -.54L-.24 -.72L-.21 -.78L-.045 -.66L0 -1L.045 -.66L.21 -.78L.24 -.72L.049 -.54L.032 0Z',c)
   }
   path('M0 -.42L.36 -.21L.36 .21L0 .42L-.36 .21L-.36 -.21Z',null,c,.068)
  },r,rot)
 }
 // A ballistic spray of refrozen splinters, heavier pieces fall first.
 function spray(xx,yy,at,n=10,power=1,dir=0,dur=458,frontOnly=false){
  const u=(t-at)/dur;if(u<0||u>1)return;
  for(let k=0;k<n;k++){
   if(frontOnly?under:under===!!(k%2))continue;
   const r=prng(k+51),v=prng(k+74),f=C(u*(.81+.71*r));if(f===1)continue;
   const dist=power*(28+67*v)*(1.5*f-.5*f*f);
   const xx1=xx+dist*(dir||((k%4)<2?-1:1))*(.3+prng(k+71)*.82);
   const yy1=yy-power*(12+45*prng(k+24))*4*f*(1-f)+f*3;
   const b=(1-R(f,.57,1))*(1-C((xx1-341)/19));
   if(k%4===1)star(xx1,yy1,(1+3*r)*power,b,azure,f*2+k);
   else if(k%5===3)flake(xx1,yy1,(3+2*r)*power,b,f*2+k,hot);
   else prism(xx1,yy1,(1+2.4*r)*power,(4+6*r)*power,f*(k%2?5:-7)+k*4,b,k,k%3!==0)
  }
 }
 function vapour(xx,yy,at,life=470,dir=-1,r=1,lift=1){
  const u=((i===0?mod(t,2300):t)-at)/life;if(u>1||u<0)return;
  for(let j=0;j<11;j++){
   const k=prng(j+11),v=C(u*1.34-prng(j+10)*.34),f=1-(1-v)**1.5;
   const ax=xx+dir*r*(9+f*(13+38*k)),ay=yy-r*f*(8+prng(j+5)*18)*lift+8*(prng(j+62)-.5)*v;
   const h=sin(PI*v);
   if(j%3)glow(ax,ay,r*(3+16*v),j%2?hot:azure,.29*h);
   else star(ax,ay,(1.3+1.7*prng(j+36))*r,h*.8,hot,k+v*1.2)
  }
 }
 function coldBreath(){
  const time=mod(t,2300);
  if(time<440||time>=1480||under)return;
  const a=sample(0,750,rad);
  vapour(a.mx,a.my+1,509,783,-1,.95*z,.44);
  vapour(a.mx,a.my+1,682,716,-1,.67*z,.63);
  const f=R(time,518,1234);
  const v=pulse(time,507,659,1000,1160);
  line(a.mx,a.my,a.mx-7*z,a.my+1,1.5,col(hot,.52*v));
  flake(a.mx-(9+29*f)*z,a.my-(3+6*f*f)*z,3.2*z,v*.81,.4+f,azure);
  star(a.tx,a.ty,5*z,sin(PI*f),hot,.2+f*.41)
 }
 function warmth(){
  const v=pulse(t,142,356,772,1134);
  if(!v)return;
  if(under){
   glow(x,102,74,'#49ffca',v*.57);
   for(let j=0;j<3;j++){
    let a=C((t-163-99*j)/558);
    ring(x,151-a*82,47*z,9,col('#adffdb',sin(PI*a)),1.4)
   }
  }else{
   for(let j=0;j<11;j++){
    const a=C((t-171-52*j)/480),b=(j%2?-1:1)*(33+16*prng(j+5))*z;
    if(a>0&&a<1)cross(x+b+5*sin(j+a*4),145-62*a*z,(3+prng(j+81)*3)*z,sin(PI*a));
   }
   star(s.cx,s.cy,9*pulse(t,262,345,440,788),v,'#eeffbd',t*.003)
  }
 }
 function guardPlates(start,lock,release,end,royal=false){
  const a=pulse(t,start,lock,release,end);
  if(!a)return;
  const f=R(t,start,lock),b=R(t,release,end);
  if(under){
   glow(x,93,98,azure,.54*a);
   for(let n=-2;n<=2;n++){
     const dt=abs(n)*38;
     const rise=pulse(t,start+dt,lock+dt,release,end);
     const l=rad?1.05:1;
     prism(x+n*29*l,148,15*z,(106-abs(n)*13)*rise*z,n*.10,rise*.93,n,n%2)
   }
   return
  }
  // Crystals slot over the existing shoulder blocks, sliding along the pauldron.
  for(let j=0;j<4;j++){
   const u=R(t,start+j*36,lock+j*24);
   const w=x+s.p.edge[0],wide=s.p.edge[2]-s.p.edge[0];
   const y0=y+s.p.edge[1],h=s.p.edge[3]-s.p.edge[1];
   const xx=w+wide*(.7-.11*j)+(1-u)*z*(j>1?-37:34),yy=y0+(.24+.05*j)*h-22*(1-u)+20*b;
   local(xx,yy,u*a,()=>{
    path('M-14 -6L-7 -16L8 -13L15 -2L10 9L0 14L-12 7Z','#103561',hot,1.24);
    path('M-11 -6L-7 -15L8 -13L14 -2L-2 1Z',sky);
    path('M-11 -7L-7 -15L8 -13L-2 -5L-5 -7Z',white);
    path('M-12 -6L-1 -3L9 -9L5 -2L-5 5L-12 3Z',azure);
    path('M-10 5L-2 9L11 2L0 13Z',light);
    star(-5,-9,3.2,.9,white,.4);
   },z*(royal?.88:.73),-.42+.025*j)
  }
  if(i===10&&!royal){
   local(x-68*z,72-11*a,a,()=>{
    glow(0,0,20,azure,.64);path('M0 -14L11 -9L10 2Q8 8 0 14Q-8 8 -10 2L-11 -9Z',deep,white,1.4);
    path('M0 -9L7 0H3V7H-3V0H-7Z',azure)
   },z)
  }
 }
 function shell(begin,end){
  const a=pulse(t,begin-161,begin,end,end+189);
  if(!a)return;
  if(under){glow(x-30*z,107,69,fire,.5*a);return}
  const contact=i===22?pulse(t,-5,17,101,275):0;
  const u=(1-a)*15;
  local(x-(52+u)*z,112+u*.6,a,()=>{
    g.scale(.94-contact*.12,1);g.rotate(.115*contact);
    glow(0,0,38,sky,.47+.42*contact);
    path('M-25 -30L-3 -47L23 -39L30 -17L20 22L1 40L-19 33L-32 1Z',col(deep,.85),hot,1.6);
    path('M-25 -30L-3 -47L23 -39L-1 -27L-17 -19Z',light);
    path('M-25 -30L-30 4L-14 28L0 37L-9 4Z',sky);
    path('M23 -39L27 -15L16 19L0 37L9 6L10 -23Z',fire);
    for(let j=0;j<4;j++){
      const k=R(a,.025+.13*j,.47+.13*j);
      local((1-k)*(j%2?15:-18),j*15-28,k,()=>{
       path('M-23 -9L-5 -1L22 -13L21 0L-4 10L-23 2Z',col('#274773',.95),light,.69);
       path('M-21 -8L-5 -4L19 -12L12 -5L-4 3Z',azure);
       path('M-23 -9L-5 -1L20 -12L-5 -5Z',white)
      },1-.09*abs(j-1))
    }
    path('M-4 -27L14 -8L9 13L-3 23L-19 8L-19 -12Z',col(dark,.88),hot,1.3);
    flake(-3,-3,13,1,.01,azure);star(-21,-29,5,.97,white,t*.002);
    if(contact){
     local(0,0,contact,()=>path('M-23 -25L-7 -18L-15 -7L-2 -1L-7 11L3 22L2 36M-7 11L-17 14M-2 -1L16 -10',null,white,1.6))
    }
  },z*(.86+.14*a),-.11)
 }
 function crush(){
  wind(127,333,.8);spray(247,151,151,9,.62,1);
  const A=sample(i,340,rad),l=A.fx+5;
  const d=pulse(t,226,306,354,463);
  if(under){
    for(let k=-2;k<=2;k++)spark(l+10*k+8,106+9*abs(k),2.06,48,2.63-abs(k)*.51,k%2?light:hot,d);
    if(d)glow(l,139,36,sky,.6*d);
  }else{
    if(rad&&d)for(let k=0;k<2;k++){
     const old=sample(i,Math.min(t,340),rad);
     ring(old.fx+26*k+5,old.fy-13,15,8,col(azure,d),1.3,.08,3.4)
    }
    slash(104,109,340,-1.18,.82);
  }
  fault(l,148,340,95,.97,208);
  hit(110,118,340,1.02);blastRing(l,150,340,.92);
  spray(l,142,340,14,.87);rubble(l,148,343,.82);
  for(let j=0;j<4;j++){
   const v=pulse(t,311+j*20,386+j*23,474+j*21,661+j*25);
   if(under===!!(j%2))prism(l-j*15,149,11,v*(23+j*9),-.21-.08*j,v,j,j%2===1)
  }
 }
 function tempest(){
  if(!under){
   const v=pulse(t,121,188,408,651);
   const q=sample(i,175,rad),u=R(t,142,344);
   if(v){
    for(let n=0;n<3;n++){
     const c=C(u*1.13-.066*n);
     const X=mix(q.mx,102,c),Y=mix(q.my,103,c);
     const colour=n?hot:sky;
     g.beginPath();
     for(let j=0;j<=31;j++){
      const h=j/31,th=t*.026+h*TAU*1.1+n*TAU/3;
      const xx=mix(q.mx,X,h)+6*h*cos(th),yy=mix(q.my,Y,h)+sin(th)*29*h;
      g.lineTo(xx,yy)
     }
     g.strokeStyle=col(colour,v*.82);g.lineWidth=n?.95:3.2;g.stroke()
    }
    for(let n=0;n<26;n++){
     const k=prng(n+10),d=C(1.4*u-k*.42+.14*sin(n+t*.022)),th=TAU*k+t*.027,
      e=14+19*prng(n+44),xx=mix(q.mx,96,d)+cos(th)*e*.52*d,yy=mix(q.my,99,d)+sin(th)*e*d;
     if(n%5===0)flake(xx,yy,4.3,v,th);
     else if(n%3)prism(xx,yy,2.35,7+6*k,-1.7+sin(th)*.51,v,k,n%2);
     else ball(xx,yy,1.3,col(hot,v))
    }
   }
   vapour(q.mx,q.my,146,414,-1,1.19,.35)
  }
  hit(103,104,340,.83);spray(104,101,341,16,.96);
 }
 function breaker(){
  wind(142,335,.99);split(340,true);
  const a=pulse(t,159,289,345,504),u=R(t,168,334);
  if(!under&&a){
   local(mix(205,100,u),100,a,()=>{
     glow(0,0,43,sky,.61);
     path('M-33 0L4 -18L25 -12L34 3L25 14L4 16Z',edge,hot,1);
     path('M-33 0L7 -18L24 -12L-12 -4Z',white);
     path('M-33 0L23 -3L5 12Z',azure);
     for(let j=-1;j<=1;j++){
      const angle=.05+mod(j*2.2+t*.030,6.28);
      ring(j*14+7,0,6,14+5*j,hot,1.81,angle,angle+4.1);
      stone(j*14+7,cos(angle)*(14+5*j),.47,angle,.99)
     }
   },.77+.23*u,-.12)
  }
  hit(106,99,340,.92);rubble(104,115,342,.9);spray(105,128,340,12,.76)
 }
 function send(from,to,mode,off=0,lift=0){
  if(under||t<from-55||t>=to+36)return;
  const q=sample(i,from,rad),u=C((t-from)/(to-from)),v=pulse(t,from-55,from,to-3,to+36);
  const [x0,y0]=mode==='tap'?[q.fx,q.fy]:mode==='horn'?[q.fx,q.fy]:[q.mx,q.my];
  const pos=f=>[mix(x0,TX,f),mix(y0,TY+off,f)-4*f*(1-f)*lift];
  const [cx,cy]=pos(u);
  for(let j=0;j<11;j++){
   const f=C(u-.028*j),a=pos(f),b=pos(C(f-.031));
   line(...a,...b,(mode==='puff'?8:3)*(1-j/11),col(j%3?azure:light,v*(1-j/11)*.7))
  }
  const angle=Math.atan2(y0-TY-off+4*(1-2*u)*lift,x0-TX);
  local(cx,cy,v,()=>{
   glow(0,0,mode==='tap'?10:21,sky,.79);
   if(mode==='dart'){
    path('M-16 0L1 -5L15 0L2 5Z',fire,hot,.8);
    path('M-17 0L0 -5L7 0L1 1Z',azure);
    path('M-17 0L2 -2L11 0L2 1Z',white)
      }else if(mode==='lance'){
    glow(0,0,24,'#8e5bff',.63);
    path('M-32 0L6 -9L19 -6L33 0L17 6L5 9Z',deep,hot,.69);
    path('M-32 0L6 -9L16 -7L4 -3Z',hot);
    path('M-32 0L5 -4L24 0L1 5Z','#23144f');
    path('M-31 0L4 -2L20 1L4 2Z','#bc77ff');
    path('M-32 0L4 3L19 5L5 9Z',azure);
    path('M-10 -5L14 -14L3 -7ZM-3 7L14 13L8 7Z',light,hot,.44);
    ring(10,0,4.1,14,col(azure,.87),.8);
    star(-30,0,5,.92,hot,.12)
}else if(mode==='puff'){
    for(let j=0;j<15;j++){
     const rx=8+prng(j+33)*12,ry=6+prng(j+48)*13;
     const ax=cos(j*2.4)*rx*u,ay=sin(j*2.4)*ry*u;
     if(j%3===1)flake(ax,ay,4.5+2*u,.92,j+u,hot);
     else glow(ax,ay,8+3*u,j%3?white:azure,.73);
    }
    flake(0,0,10,.92,u*1.5,hot)
   }else if(mode==='wave'||mode==='horn'){
    for(let j=0;j<3;j++){
     const b=(1-j*.19)*(8+u*21);
     ring(13*j,0,b*.35,b,j===1?light:azure,2.2-j*.37,PI*.39,1.6*PI);
     ring(13*j-1,0,b*.35,b,hot,.84)
    }
    if(mode==='horn')for(let q=0;q<3;q++)line(-14,-7+q*7,22,-7+q*7,1.2,q%2?hot:light)
   }else{
    star(0,0,mode==='tap'?7:14,1,hot,t*.003);
    flake(0,0,mode==='tap'?5:10,1,t*.003,white);
    ball(0,0,3,white)
   }
  },.6+.4*v,angle)
 }
 function fang(big){
  const a=big?142:226;
  const f=pulse(t,a,a+75,365,510),cl=R(t,big?225:277,340);
  if(f&&!under){
   local(99,101,f,()=>{
    glow(0,0,53,sky,.52);
    for(let sign of [-1,1]){
     g.save();g.scale(1,sign);
     g.translate(0,13+20*(1-cl));g.rotate(-.07*(1-cl));
     path('M-44 -8Q-40 22 -16 26L-1 31L20 25Q43 15 46 -9L40 2L26 5L19 11L-16 10L-29 5L-38 2Z',col(edge,.87),light,1.5);
     path('M-43 -6L-34 10L-16 18L-1 20L16 16L36 7L45 -8L34 14L10 22L-5 28L-32 16Z',azure);
     for(let j=-3;j<=3;j++){
      const px=j*11+(sign===-1?2:-2),h=abs(j)===2?(sign===-1?34:21):abs(j)===3?12:12+abs(j)*2;
      local(px,13-j*j*.98,1,()=>{
       path('M-5.4 1L-5.3 -4L0 -'+h+'L5.2 -4L5.4 1L0 4Z',light,hot,.86);
       path('M-5 0L0 -'+h+'L.5 3Z',hot);
       path('M0 -'+h+'L5 -4L1 2Z',sky)
      },1,-j*.098)
     }
     path('M-45 -8Q-31 27 0 22Q32 22 45 -8',null,white,1.2);
     g.restore()
    }
   },(big?1.07:.64)*(.67+.33*f),-.13)
  }
  hit(104,102,340,big?.89:.62);spray(102,114,342,big?14:6,big?.88:.51);
  if(big){
   const p=pulse(t,351,585,850,1268);
   if(p>0){
    if(under)for(let j=-2;j<=2;j++){
     const u=R(t,360+j*18,548+j*21);
     prism(95+j*15,150,13,u*(110-abs(j)*18),j*.15,.83*p,j,j%2===0)
    }
    else{
     local(96,150,p,()=>{
      g.scale(1,.32+.68*p);
      const ice=g.createLinearGradient(30,-100,-30,0);
      ice.addColorStop(0,col(light,.86));ice.addColorStop(.44,col(azure,.36));ice.addColorStop(1,col(fire,.67));
      path('M-40 0L-52 -42L-41 -83L-11 -108L26 -101L51 -68L47 -23L32 0Z',ice,rim,1.3);
      path('M-41 -83L-12 -108L25 -100L-5 -83L-28 -50Z',col(hot,.59));
      path('M-51 -42L-27 -50L-10 -15L-40 -1Z',col(light,.64));
      path('M50 -68L35 -48L32 0L47 -23Z',col(fire,.68));
      path('M-41 -83L-5 -83L26 -101M-10 -108L-5 -83L-28 -50L-52 -42M-28 -50L-10 -15L32 0L35 -48L50 -68L-5 -83M-40 0L-10 -15L-8 0',null,col(white,.86),1);
      path('M-33 -65L-8 -81L35 -68L-25 -33ZM-16 -30L38 -63L34 -54L-10 -26Z',col(white,.28));
      glow(0,-55,22,deep,.59);flake(0,-55,18,1,.12,white);
      star(-40,-77,8,.96,white,.3);star(39,-39,6,.9,hot,.4)
     });
     for(let k=-2;k<3;k++)prism(96+k*18,150,9,(22+8*cos(k*3))*p,k*.18,p,k,k%2)
    }
   }
   spray(93,133,929,14,.85)
  }
 }
 function slam(large){
  const power=large?1.12:.78;
  wind(large?174:110,320,power*.8,121);spray(245,150,large?179:110,7,.54,1);
  if(large&&under)for(let j=-2;j<=2;j++){
   const k=pulse(t,193,258,340,490);
   spark(133+j*13,118-16*abs(j),1.67+.12*j,54*k,2.6-abs(j)*.62,j%2?light:azure,.9*k);
  }
  hit(119,129,340,power);spray(124,150,340,large?24:14,power);blastRing(132,149,340,power);
  fault(121,150,340,large?112:82,large?1.18:.84,257);rubble(123,150,341,large?1.09:.77);if(!under||!large)return;
  for(let j=0;j<7;j++){
   const u=pulse(t,330+21*j,428+24*j,567+24*j,810+28*j);
   prism(138-j*14,148,11,([32,49,62,81,74,53,36][j])*u,-.14-.041*j,u,j,j%3===1)
  }
 }
 function disrupt(){
  const cast=pulse(t,134,210,355,516);
  if(!under&&cast){
    const a=sample(i,225,rad);
    local(a.fx,a.fy,cast,()=>{
      glow(0,0,18,edge,.88);
      for(let j=0;j<6;j++){
       const angle=j*TAU/6+t*.007;
       ring(0,0,13,17,light,1.53,angle,angle+.61);
       star(12*cos(angle),17*sin(angle),2.7,1,hot,angle)
      }
      path('M-5 -1L-2 -1L2 -9L0 -2L6 -2L-4 9L-1 2Z',white,hot,.6)
    })
  }
  send(224,340,'horn',-6,7);
  hit(104,98,340,.63);
  if(under)return;
  star(sample(i,225,rad).fx,sample(i,225,rad).fy,11,pulse(t,130,221,239,309),hot,.4);
  const u=R(t,339,712),a=pulse(t,298,341,508,795);
  if(!a)return;
  local(96,99,a,()=>{
   for(let j=0;j<9;j++){
    const angle=PI*2*j/9+u*.49;
    const c=j%2?azure:light;
    ring(0,0,31+14*u,31+14*u,c,2.4,angle,angle+.47);
    spark((36+10*u)*cos(angle),(36+10*u)*sin(angle),angle,11,.84,c,1)
   }
   glow(0,0,35,deep,.78);
   for(let j=-9;j<=9;j++){
    const h=2+15*prng(j+Math.floor(t/50))*(1-abs(j/15));
    line(j*3,-h,j*3,h,1.55,j%2?light:azure)
   }
   path('M-23 22L-3 -2L2 3L23 -21',null,dark,5);
   path('M-23 22L-3 -2L2 3L23 -21',null,white,2.2)
  })
 }
 function crown(){
  const v=pulse(t,462,782,1489,2044);
  if(!v)return;
  if(under){
   glow(x,92,110,fire,v*.4);glow(x,107,75,azure,.22*v);
   for(let sign of [-1,1])for(let d=0;d<4;d++){
    const a=pulse(t,531+51*d,806+d*78,1433+d*71,1820+76*d);
    prism(x+sign*(16+16*d)*z,151,(10+d)*z,a*z*(79-11*d),sign*(.08+.157*d),a,d,d%2);
   }
   blastRing(x,151,651,1.16);
   for(let m=0;m<24;m++){
    const w=mod((t-615)/928+prng(m+2),1),d=.5+.5*prng(m+41);
    const xx=x+(m%2?-1:1)*(44+52*d)*z,yy=151-w*(122*d);
    if(m%4===0)flake(xx,yy,4*d+3,v*sin(PI*w),w*1.7+prng(m));
    else star(xx,yy,2+4*d,v*sin(PI*w),m%3?light:azure,m+w)
   }
  }else{
   for(let j=0;j<3;j++){
    const r=C((t-654-j*157)/645);
    if(!r||r===1)continue;
    ring(mx,my,15+r*61,16+r*51,col(hot,sin(PI*r)*.84),1.5*(1-r),2.09,4.11);
    ring(mx,my,13+r*56,15+r*52,col(azure,sin(PI*r)*.77),1.2*(1-r),2.29,4.36);
   }
   star(tx,ty,6*v,pulse(t,644,844,996,1346),white,t*.004);
   for(let j=-1;j<=1;j+=2){
    const a=x+j*(60*z+3),b=R(t,675,1030);
    prism(a,152,11,25*b,j*.41,v,j,j<0)
   }
  }
 }
  // Splits propagate out from the strike. Fine secondary cracks follow the main seam.
 function fault(xx,yy,at,span,power=1,hold=410){
  const q=R(t,at,at+154),brightness=pulse(t,at-25,at+80,at+hold,at+hold+305);
  if(!under||!brightness)return;
  local(xx,yy,brightness,()=>{
   for(let j=0;j<10;j++){
    const th=j*TAU/10+.15,dist=(.58+.36*prng(j+2))*span,c=cos(th),s=sin(th)*.23;
    const tx=q*dist*c,ty=q*dist*s;
    let last=[0,0];
    for(let a=1;a<=6;a++){
      const dx=sin(th)*sin(a*6.4+j)*9*c,dy=(a%2?2.9:-2)*q;
      const now=[tx*a/6+dx,ty*a/6+dy],w=(7-a)/5;
      line(...last,...now,3*w+1,'#060e21');
      line(...last,...now,w*2,fire);line(...last,...now,w*.95,hot);
      if(a===3||a===5)line(...now,now[0]+c*16,now[1]-6*Math.sign(s),1.03,light);
      last=now;
    }
   }
  },power);
 }
 // The silhouette of a glacial keep, each turret capped by a luminous ice spire.
 function spire(cx,level,height,width,rise,shutter,small=false){
  if(rise<.012)return;
  local(cx,level,Math.min(1,rise*3),()=>{
   const H=height*rise,w=width;
   g.save();g.translate(0,-H);g.scale(w/20,1);
   const a=rad?'#0b2262':'#173960',b=rad?'#114898':'#2c73a1';
   const face=g.createLinearGradient(-19,0,19,26);
   face.addColorStop(0,b);face.addColorStop(.19,sky);face.addColorStop(.33,edge);face.addColorStop(.79,deep);face.addColorStop(1,fire);
   path('M-15 2L-22 '+H+'H22L15 2Z',face,light,1.1);
   path('M-1 3L-6 '+H+'H21L15 3Z',col(a,.62));
   path('M-15 0L-21 '+H+'L-11 '+H+'L-9 0Z',col(azure,.5));
   path('M13 0L15 '+H+'H20L15 0Z',sky);
   for(let k=23;k<H;k+=23){
    path('M-16 '+(k-3)+'L1 '+(k+2)+'L17 '+(k-3)+'L17 '+k+'L1 '+(k+5)+'L-16 '+k+'Z',b,light,.56);
    if(k<H-23){
     for(let j=-1;j<=1;j+=2){
      local(j*7,k+11,.92,()=>{
       path('M-2.2 8L-2.2 0L0 -5L2.2 0L2.2 8Z',a,light,.48);
       path('M-.91 7L-.91 0L0 -2L.91 0L.91 7Z',hot)
      })
     }
    }
   }
   path('M-20 -3V-9H-13V-2H-8V-11H-1V-3H4V-12H10V-3H15V-10H21V4L0 14L-20 5Z',b,azure,1.2);
   path('M-21 -9L-12 -11L-13 -4L-17 -5L-19 -1ZM-9 -10L-1 -12V-7L-7 -6ZM3 -12L11 -14V-8H3ZM14 -10L21 -12L20 -6L15 -6Z',white);
   path('M-21 1L1 7L20 0L20 4L1 12L-21 5Z',azure);
   path('M-21 1L-1 9L-19 4Z',white);
   const v=small?18:28;
   g.save();g.scale(1,rise);
   path('M-16 -10L-7 -25L0 -'+(v+19)+'L8 -26L16 -10L0 -2Z',sky,hot,1);
   path('M0 -'+(v+19)+'L8 -26L16 -10L0 -3Z',fire);
   path('M0 -'+(v+19)+'L-10 -13L0 -7Z',hot);
   path('M-14 -11L0 -24L10 -12L0 -6Z',col(azure,.66));
   path('M0 -'+(v+19)+'L-2 -2L1 -3Z',white);
   glow(0,-22,21,azure,.36);star(0,-(v+19),3.6,.96,hot,0);
   g.restore();
   if(H>34)flake(0,21,7,.92,.14,hot);
   g.restore();
  },shutter)
 }
 function castle(){
  const r=R(t,826,1236),fold=R(t,2200,2850),q=r*(1-fold);
  if(!q)return;
  if(under){
    glow(X,77,121,sky,.7*q);
    const dazzle=pulse(t,940,1150,1420,2210);
    const a=1-.71*fold;
    for(let side of [-1,1]){
     for(let j=0;j<5;j++){
      const grow=R(t,913+j*25,1153+j*27)*(1-fold);
      const w=side*(37+13*j)*a;
      prism(X+w,146,18,(99-12*j)*grow,side*(.04+.078*j),.84*q,j,j%2)
     }
    }
    spire(X,146,113,26,q,a);
    for(let sign of [-1,1]){
      spire(X+sign*48*a,149,99,19,R(t,864,1194)*(1-fold),a);
      spire(X+sign*83*a,150,78,15,R(t,986,1257)*(1-fold),a,true);
    }
    for(let j=-6;j<=6;j++)if(j!==0){
      const h=R(t,940+abs(j)*29,1176+abs(j)*26)*(1-fold);
      prism(X+j*15*a,151,11,(56-abs(j)*3)*h,.047*j,h,j,j%2===0);
    }
    ring(X,148,117*q,20*q,col(azure,dazzle),1.7);
    ring(X,148,114*q,18*q,col(light,dazzle),1);
    for(let j=0;j<4;j++){
     const phi=j*PI/2+t*.0025;
     spark(X+116*q*cos(phi),147+q*19*sin(phi),.14,27,1.3,hot,dazzle)
    }
  }else{
    // Small gatehouses move inward as the citadel condenses on the shoulders.
    for(let sign of [-1,1]){
     const spread=(rad?88:76)*(1-fold*.76);
     for(let j=0;j<=2;j++){
      const h=R(t,993+j*45,1190+j*44)*(1-fold);
      prism(X+sign*(spread-8*j),152-57*fold,9-1.3*j,h*(40-11*j),sign*(.2+.05*j),q,j,j===0)
     }
     if(fold>.025){
      for(let j=0;j<=4;j++){
       const u=R(fold,j*.071,.69+j*.071);
       local(mix(X+sign*89,X+sign*20,u),mix(142-22*j,99,u)-18*sin(PI*u),sin(PI*u),()=>{
        path('M0 -12L6 -4L4 5L0 9L-6 3L-6 -5Z',sky,white,1.08);
        path('M0 -12V9L-6 3L-6 -5Z',light)
       },1,sign*(1.7*u-.6))
      }
     }
    }
  }
 }
 function blizzard(){
  const v=pulse(t,280,860,2550,3340);
  if(!v)return;
  if(scenery){
    g.save();
    const q=g.createLinearGradient(0,-28,8,198);
    q.addColorStop(0,col('#061132',.96*v));q.addColorStop(.48,col(rad?'#134c88':'#176586',.47*v));q.addColorStop(1,col('#143454',.27*v));
    g.fillStyle=q;g.fillRect(-50,-60,470,310);
    for(let n=0;n<3;n++){
      const c=g.createLinearGradient(0,-24,0,57);
      c.addColorStop(0,col(azure,0));c.addColorStop(.88,col(n===1?'#78ffc8':sky,.29*v));c.addColorStop(1,col(light,0));
      g.translate(0,10*sin(n*2+t*.002));g.fillStyle=c;g.beginPath();g.moveTo(-50,-40);
      for(let u=-50;u<=420;u+=5)g.lineTo(u,36+10*sin(t*.003+u*.024+1.3*n)+11*sin(u*.032+.00091*t+n));
      g.lineTo(420,-40);g.closePath();g.fill();
    }
    g.restore()
  }
  if(scenery)return;
  const wind=pulse(t,1300,1770,2180,2560);
  for(let n=0;n<(under?51:25);n++){
    const q=n+34*+under,w=prng(q+13),f=mod(t*(.000451+w*.00064)+prng(q+33),1);
    const xx=mod(prng(q+14)*458-72*f-263*R(t,1431,2498)+28*sin(f+q),450)-42;
    const yy=-34+f*261-36*wind;
    const b=sin(f*PI)*v*(.27+.66*prng(q+6));
    if(q%6===2)flake(xx,yy,under?2.6:4.6,b,t*.0023+q,hot);
    else if(n%3===1||wind>.8)spark(xx,yy,PI-.82+.57*wind,3+13*wind,.58+w*.55,hot,b);
    else ball(xx,yy,.34+1.09*w,col(white,b))
  }
 }
 function stone(xx,yy,scale,rot,opacity,snow=false){
  local(xx,yy,opacity,()=>{
    path('M-12 1L-7 -9L4 -12L13 -3L10 8L-2 12L-10 8Z',snow?sky:'#364561',hot,.73);
    path('M-12 1L-7 -9L4 -12L13 -3L5 -3L-5 1Z',snow?rim:'#afa698');
    path('M-10 8L-6 .5L5 -3L2 7L-2 12Z',snow?light:'#697487');
    path('M5 -3L13 -3L10 8L2 7Z',snow?fire:'#4e5967');
    path('M-10 -3L-7 -9L4 -12L11 -5L5 -6L0 -2L-3 -5Z',white);
    path('M-11 1L-6 0L0 -2L-4 2L-3 7L-7 2Z',azure);
  },scale,rot)
 }
 function rubble(X,Y,at,weight=1,num=13){
  const u=(t-at)/552;
  if(u<0||u>1)return;
  for(let k=0;k<num;k++){
    if(under!==!!(k%2))continue;
    const a=C(u*(1.34-.35*prng(k+6))),h=12+51*prng(k+84);
    const dx=(a*(1.5-.5*a))*(k%4<2?1:-1)*(22+46*prng(k+62))*weight;
    stone(X+dx,Y-weight*h*4*a*(1-a),(.13+.39*prng(k+31))*weight*(1-.4*a),k+a*7*(k%2?1:-1),1-R(a,.56,1),k%3===1)
  }
 }
 function avalanche(){
   const start=R(t,1430,1710),fall=R(t,2038,2384),foam=pulse(t,1433,1620,2147,2570);
   if(!foam)return;
   // A first line of jagged ice and a following bank of powder fall from the gate.
   const p=C((t-1494)/556),dist=p*p*(1.6-.6*p);
   const xx=208-dist*132-fall*34,yy=151-41*(1-p);
   if(under){
    local(xx,yy,foam,()=>{
     g.scale(.65+.52*start,.36+start*.75-.83*fall);
     const grad=g.createLinearGradient(0,-94,4,3);
     grad.addColorStop(0,hot);grad.addColorStop(.33,rad?azure:light);grad.addColorStop(.87,sky);grad.addColorStop(1,deep);
     path('M-31 0Q-13 -15 -29 -28L-16 -22Q-18 -68 1 -63L-3 -77Q32 -74 57 -106L57 -86Q81 -81 94 -117Q139 -88 147 0Z',grad,hot,1.2);
     for(let n=0;n<8;n++){
      let xx=mod(n*17-t*.16,130);
      const hh=xx*.42+34;
      path('M'+xx+' -5l16 -'+hh+'l-4 22l22 -14l-36 '+(hh-8)+'Z',col(n%2?fire:hot,.45));
     }
    });
   }
   for(let j=0;j<(under?18:10);j++){
    const q=1-mod(t*(.0018+prng(24+j)*.0013)+j*.661,1);
    const spread=(under?141:87)*q,dx=xx+spread-13-26*fall;
    const yb=yy-(under?33:8)+(2*prng(j+4)-1)*18-q*(under?44:12);
    const height=mix(yb,151,fall*.94);
    const a=sin(q*PI)**.73*foam;
    if(j%3===0)stone(dx,height-10,.95-prng(j+5)*.6,(j%2?-1:1)*6*q,a,j%2);
    else{
      const r=(5+prng(j+5)*12)*(.67+start*.36)*(1-.25*fall);
      glow(dx,height,r*1.82,sky,.77*a);glow(dx+1,height-4,r*1.7,light,.86*a);
      glow(dx-3,height-7,r*1.29,hot,.96*a);glow(dx-6,height-12,r+17,rim,.42*a)
    }
   }
   if(!under){

    // Angular slabs at the leading edge of the moving bank of snow.
    for(let j=0;j<12;j++){
      const u=mod(t*.0022+prng(j+128),1),r=prng(j+1);
      const a=sin(u*PI)**.61*foam*(1-fall);
      const ix=xx+63-93*u+25*(r-.5),iy=yy-17-(1-u)*(77*r+23);
      local(ix,iy,a,()=>{
        path('M-14 0L-2 -11L8 -7L21 -16L15 2L-3 6L-7 3Z',j%2?fire:sky,hot,.89);
        path('M-14 0L-2 -11L8 -7L21 -16L4 -3L-3 -1Z',hot);
        path('M-14 0L4 -3L15 2L8 4L-3 6Z',light);
        path('M-14 0L7 -5L-7 3Z',white);
      },.3+.47*r, .26-.95*u-.2*r);
    }
    for(let j=0;j<9;j++){
      const u=mod(t*.0024+prng(j+219),1),a=sin(u*PI)*foam*(1-fall),h=prng(j+32);
      local(xx+84-107*u,yy-h*66-24*(1-u),a,()=>{
        path('M-27 4 Q-4 0 24 -14L19 -9L37 -13 Q23 -5 -6 2L1 -3Z',hot);
      },.43+.61*h,-.22*(1-u));
    }
    for(let j=0;j<66;j++){
     const u=mod(t*.0031+prng(18+j),1);
     const m=prng(j+5),l=22+66*prng(j+17);
     let xx1=xx+78-110*u+32*(m-.5),yy1=153-(1-fall*.88)*l*(1.12-u*.73)+6*sin(j+u*11);
     const b=sin(PI*u)*foam;
     if(j%4)ball(xx1,yy1,.44+m*1.23,col(hot,b));
     else spark(xx1,yy1,2.72,14+7*m,1.6,hot,b);
    }
   }
 }
 function citadel(){
  blizzard();
  blastRing(X-21,150,201,.95);
  spray(X-24,148,201,11,.65);
  if(!under&&t>494&&t<1032){
   let mo=sample(15,590,rad);
   for(let n=0;n<3;n++){
    let a=C((t-522-n*69)/347);
    ring(mo.mx+3,mo.my,8+62*a,5+52*a,col(azure,sin(a*PI)),2*(1-a)+.58,2.24,4.34);
    ring(mo.mx+3,mo.my,6+63*a,4+52*a,col(white,sin(a*PI)),.8,2.24,4.34)
   }
   vapour(mo.mx,mo.my+1,518,510,-1,1.2,.9)
  }
  fault(X-22,151,775,168,1.24,1449);rubble(X-38,150,842,1.02,20);
  blastRing(X,148,852,1.45);spray(X,149,859,24,1.23);
  castle();avalanche();
  hit(96,99,2050,1.63);blastRing(96,151,2050,1.5);rubble(88,148,2041,1.13,19);
  spray(91,134,2051,31,1.21);
  if(!under){
   const f=pulse(t,1998,2050,2085,2254);
   glow(98,99,85,hot,.41*f);
   for(let q of [-1,1])slash(94,107,2050,q*.62,1.14,q>0);
   for(let j=-4;j<=4;j++){
    const v=pulse(t,2050+18*abs(j),2182+17*abs(j),2342+j*12,2655+j*13);
    prism(96+j*13,152,11,(16+19*prng(j+4))*v,j*.132,v,j,j%2)
   }
  }
  if(t>2522){
   shell(2842,3248);
   guardPlates(2600,2802,3248,3565,true);
   if(under)blastRing(x,150,2782,1.22);
  }
 }
 if(scenery){blizzard();return}
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:coldBreath();break;
  case 1:crush();break;
  case 2:tempest();break;
  case 3:{
   const a=sample(i,340,rad);
   wind(184,343,.43);
   if(!under){
    const e=pulse(t,254,334,368,490);
    for(let k=-1;k<=1;k++)spark(a.fx-4,a.fy+k*6,PI,34-abs(k)*10,k?1:1.9,k?light:hot,e)
   }
   hit(a.fx,a.fy,340,.63);break}
  case 4:slam(false);break;
  case 5:breaker();break;
  case 6:{
   send(236,340,'tap',0,18);
   if(!under){const a=sample(i,236,rad);star(a.fx,a.fy,8,pulse(t,166,219,257,335),hot);echo(107,101,340,289,.47)}
   hit(TX,TY,340,.44);break}
  case 7:
   send(175,340,'wave',0,5);hit(TX,TY,340,.55);
   if(!under)for(let n=0;n<3;n++)echo(104,104,336+n*67,436,.8-n*.11);break;
  case 8:{
   wind(149,332,.54);
   const t0=R(t,254,372);
   const v=pulse(t,236,309,377,657);
   if(!under&&v)for(let j=-1;j<=1;j++){
    local(103+j*13,99+j*6,v,()=>{
     const m=R(t,242+7*j,361+7*j);
     g.beginPath();g.rect(-55,-60,132,125*m);g.clip();
     path('M29 -55Q-12 -25 -28 56Q-12 17 -4 7L-12 12Q-7 -6 4 -15L-4 -13Q5 -31 29 -55Z',col(edge,.75),light,1);
     path('M27 -53Q-8 -20 -28 56Q-12 -13 12 -36Z',azure);
     path('M29 -55Q-4 -29 -28 56Q-16 -19 29 -55Z',white);
     star(20-41*t0,-45+96*t0,5,v,white,j)
    },.83,.26);
   }
   hit(110,103,340,.74);spray(105,124,312,13,.77);break}
  case 9:{
   const a=sample(i,340,rad);
   wind(108,343,1.14,181);spray(246,150,111,9,.82,1);
   if(!under){
    for(let j=-2;j<=2;j++)spark(a.mx+6,a.my+j*7,PI,66-abs(j)*12,1.79-.5*abs(j),j%2?azure:white,pulse(t,245,313,376,440));
    slash(a.mx,a.my,341,.14,.91)
   }
   hit(a.mx,a.my,340,.76);break}
  case 10:{
   const b=sample(i,340,rad);
   wind(144,340,.79);
   split(340,true);hit(112,103,340,.98);
   if(!under){slash(109,103,340,1.17,.76);slash(112,103,340,-1.2,.8);echo(108,108,340,404,.91)}
   spray(109,131,342,17,1.06);guardPlates(515,735,1014,1238);break}
  case 11:
   for(let j=0;j<3;j++){
    const at=340+j*110,h=[-18,14,-3][j];
    send(at-165,at,'dart',h,[15,-11,0][j]);hit(TX,TY+h,at,.48+j*.082)
   }break;
  case 12:fang(true);break;
  case 13:
   send(175,340,'crystal',0,-9);hit(TX,TY,340,.99);
   if(!under){
    echo(104,101,340,498,1.17);echo(104,101,425,436,.91);
    for(let j=0;j<12;j++){
     const ang=TAU*j/12+t*.001,rad=18+35*R(t,337,604);
     const v=pulse(t,343,489,560,722);
     prism(104+rad*cos(ang),101+rad*sin(ang),3.7,(j%2?11:20)*v,ang+PI/2,v,j,j%2);
    }
   }break;
  case 14:slam(true);break;
  case 15:citadel();break;
  case 16:shell(288,975);guardPlates(165,337,892,1105);break;
  case 22:
   guardPlates(-555,-341,378,562);shell(-520,393);hit(X-65*z,105,0,.84);spray(X-59*z,123,0,12,.63);break;
  case 17:
   hit(X-28*z,82,0,.71);spray(X+8,150,191,11,.62);
   if(!under)vapour(X+7,149,198,426,1,.92);break;
  case 18:warmth();break;
  case 19:crown();break;
  case 20:
   spray(X-34,145,516,7,.44);spray(X-17,148,1009,12,.78);blastRing(X-5,151,1011,.8);rubble(X,149,1010,.48,8);
   if(!under)for(let q of [-1,1])vapour(X+36*q,152,1007,615,q,1,.74);break;
  case 21:disrupt();break;
 }
 g.restore()
}

const arc=(g,x,y,rx,ry,col,weight=1,a=0,b=Math.PI*2)=>{g.strokeStyle=col;g.lineWidth=weight;g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.stroke()};
function line(g,x,y,x2,y2,color,lw=1){g.lineWidth=lw;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}

function scenery(g,s){if(s.i===15)effects(g,s,true,true)}
// The battle clock includes the lead-in. Internal effect samples use local action time.
function frame(i,ms,rad,signalTaken){
 const state=sample(i,ms-actions[i].pre,rad,signalTaken);
 state.pose=state.p.name;
 return state;
}
return {X,ground,actions,sample:frame,drawBody,effects,scenery};
});
