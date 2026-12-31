// Glacierfang • Standard and Radiant battle animation
window.ScanbornRemakes.register('Glacierfang', function(images){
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
  {"name":"ready","src":"std2","rect":[646,347,325,302],"pivot":[162,163],"size":0.3333333333333333,"pitch":0.3753943217665615,"edge":[-59.312,-53,59.312,44.667],"mouth":[-47.45,-5.143],"tip":[-45.077,6.577],"front":[-48.636,38.807],"tail":[5.931,-29.56],"core":[-14.235,12.788],"back":[47.45,44.667],"soles":[{"left":-58.9369,"right":-34.1609,"y":-4.3333},{"left":-21.7729,"right":17.6435,"y":-0.3333},{"left":34.1609,"right":56.6845,"y":-4}]},
  {"name":"inhale","src":"std2","rect":[5,347,305,311],"pivot":[152,174.62135922330097],"size":0.33993399339933994,"pitch":0.4006734006734007,"edge":[-59.3,-58,59.3,44.66],"mouth":[-54.556,-21.042],"tip":[-49.812,-7.697],"front":[-47.44,38.5],"tail":[7.116,-32.335],"core":[-16.367,2.611],"back":[47.44,44.66],"soles":[{"left":-59.2997,"right":-32.8552,"y":-2.3795},{"left":-22.037,"right":20.835,"y":0},{"left":34.8586,"right":58.899,"y":-2.0396}]},
  {"name":"blink","src":"std2","rect":[5,663,320,260],"pivot":[159.5,131.3846153846154],"size":0.3611111111111111,"pitch":0.3814102564102564,"edge":[-59.309,-46,59.309,44.639],"mouth":[-52.192,-5.213],"tip":[-48.634,8.383],"front":[-47.447,39.201],"tail":[5.931,-29.685],"core":[-15.658,12.734],"back":[47.447,44.639],"soles":[{"left":-58.9279,"right":-34.5176,"y":-4.3333},{"left":-23.0753,"right":17.3542,"y":0},{"left":31.8478,"right":54.351,"y":-4.3333}]},
  {"name":"crouch","src":"std2","rect":[380,928,342,214],"pivot":[170.5,89.61038961038963],"size":0.3737864077669903,"pitch":0.3772455089820359,"edge":[-62.811,-32,62.811,44.626],"mouth":[-52.762,18.573],"tip":[-46.48,34.665],"front":[-50.249,41.561],"tail":[7.537,-18.974],"core":[-15.828,27.952],"back":[50.249,44.626],"soles":[{"left":-62.8114,"right":-32.6317,"y":-3.3641},{"left":-25.4641,"right":15.6557,"y":0},{"left":28.8593,"right":51.494,"y":-2.2427}]},
  {"name":"stride","src":"std2","rect":[667,663,345,243],"pivot":[178.72,117.44827586206895],"size":0.3702127659574468,"pitch":0.4094955489614243,"edge":[-71.547,-42,66.043,44.63],"mouth":[-56.412,3.914],"tip":[-52.284,14.309],"front":[-60.54,36.833],"tail":[-2.752,-30.738],"core":[-16.924,18.572],"back":[52.835,44.63],"soles":[{"left":-71.1376,"right":-44.1109,"y":-3.7021},{"left":-27.731,"right":7.0761,"y":0},{"left":49.2541,"right":65.2245,"y":-8.8851}]},
  {"name":"leap","src":"std2","rect":[5,928,370,225],"pivot":[195.32999999999993,98.9375],"size":0.3686635944700461,"pitch":0.4171270718232044,"edge":[-79.809,-35,70.774,44.631],"mouth":[-55.716,1.63],"tip":[-52.704,13.575],"front":[-67.762,15.964],"tail":[7.529,-19.074],"core":[-16.715,17.111],"back":[56.619,44.631],"soles":[{"left":38.238,"right":70.3568,"y":0}]},
  {"name":"guard","src":"std2","rect":[330,663,332,254],"pivot":[165.5,122.75862068965512],"size":0.35365853658536583,"pitch":0.3888888888888889,"edge":[-62.806,-42,62.806,44.646],"mouth":[-43.964,2.19],"tip":[-36.427,5.655],"front":[-51.501,41.18],"tail":[7.537,-33.335],"core":[-13.189,17.474],"back":[50.244,44.646],"soles":[{"left":-62.8056,"right":-33.25,"y":-2.122},{"left":-18.8611,"right":23.1389,"y":0},{"left":37.5278,"right":58.9167,"y":-2.122}]},
  {"name":"howl","src":"std2","rect":[315,347,326,303],"pivot":[165.67000000000007,172.57142857142856],"size":0.3559322033898305,"pitch":0.36477987421383645,"edge":[-58.974,-60,56.661,44.644],"mouth":[-49.723,-40.118],"tip":[-53.192,-25.467],"front":[-46.254,37.319],"tail":[2.313,-38.025],"core":[-14.917,-9.603],"back":[45.329,44.644],"soles":[{"left":-58.974,"right":-35.2633,"y":-3.9153},{"left":-23.9551,"right":18.3594,"y":0},{"left":31.8562,"right":53.0135,"y":-2.8475}]},
  {"name":"recoil","src":"std2","rect":[5,5,316,337],"pivot":[154.42999999999998,193.33018867924534],"size":0.3221884498480243,"pitch":0.36038961038961037,"edge":[-54.213,-61,56.426,44.678],"mouth":[-40.937,-26.126],"tip":[-32.085,-16.615],"front":[-47.575,0.293],"tail":[17.702,-33.524],"core":[-12.281,-0.637],"back":[45.141,44.678],"soles":[{"left":-28.6257,"right":-3.3985,"y":-6.766},{"left":9.2152,"right":30.4781,"y":0}]},
  {"name":"dive","src":"std2","rect":[681,5,361,322],"pivot":[187.03999999999996,179.47058823529414],"size":0.3248407643312102,"pitch":0.35694050991501414,"edge":[-65.334,-57,60.309,44.675],"mouth":[-47.744,21.29],"tip":[-38.949,30.441],"front":[-57.796,40.608],"tail":[15.077,-31.581],"core":[-14.323,29.709],"back":[48.247,44.675],"soles":[{"left":-65.3344,"right":-42.1333,"y":-0.3248},{"left":-37.493,"right":-13.935,"y":-2.2739}]},
  {"name":"triumph","src":"std2","rect":[326,5,350,334],"pivot":[184.73000000000002,204.61538461538464],"size":0.3588957055214724,"pitch":0.3538011695906433,"edge":[-63.942,-72,56.704,44.641],"mouth":[-30.162,-51.005],"tip":[-34.987,-35.841],"front":[-55.497,-35.841],"tail":[4.826,-39.34],"core":[-9.048,-16.572],"back":[45.363,44.641],"soles":[{"left":-32.4542,"right":7.5254,"y":-0.3589},{"left":29.461,"right":49.9815,"y":-2.1534}]},
  {"name":"fallen","src":"std2","rect":[727,928,355,149],"pivot":[177,35.60344827586209],"size":0.41134751773049644,"pitch":0.4409221902017291,"edge":[-76.28,-13,76.28,44.589],"mouth":[-68.652,36.526],"tip":[-56.447,42.285],"front":[-32.037,39.982],"tail":[6.102,-2.058],"core":[-20.595,39.429],"back":[61.024,44.589],"soles":[{"left":-76.2795,"right":75.8386,"y":0}]},
  {"name":"bite","src":"std3","rect":[5,673,381,265],"pivot":[190,131.0561797752809],"size":0.3463035019455253,"pitch":0.3726541554959786,"edge":[-69.314,-44,69.314,44.654],"mouth":[-55.451,-4.992],"tip":[-58.223,4.76],"front":[-59.61,34.015],"tail":[-2.773,-6.765],"core":[-16.635,12.88],"back":[55.451,44.654],"soles":[{"left":-69.3137,"right":-45.0912,"y":-8.6576},{"left":-38.3834,"right":-2.9812,"y":0},{"left":13.0429,"right":30.185,"y":-9.0039},{"left":50.3083,"right":68.941,"y":-4.5019}]},
  {"name":"stalk","src":"std3","rect":[5,368,313,300],"pivot":[149.92000000000007,156.2127659574468],"size":0.3219178082191781,"pitch":0.40327868852459015,"edge":[-58.846,-49,63.75,44.678],"mouth":[-45.361,-4.971],"tip":[-45.361,6.27],"front":[-50.265,26.879],"tail":[3.678,-22.77],"core":[-13.608,12.902],"back":[51,44.678],"soles":[{"left":-52.7972,"right":-47.5546,"y":-12.8767},{"left":-23.7612,"right":23.0191,"y":-0.3219},{"left":37.5372,"right":60.1208,"y":-2.8973}]},
  {"name":"maul","src":"std3","rect":[700,673,348,222],"pivot":[166.72000000000003,94.53846153846155],"size":0.3644859813084112,"pitch":0.40588235294117647,"edge":[-66.045,-33,71.549,44.636],"mouth":[-55.038,20.569],"tip":[-53.662,33.767],"front":[-57.79,40.754],"tail":[4.128,-12.038],"core":[-16.511,29.233],"back":[57.239,44.636],"soles":[{"left":-66.0452,"right":-27.4864,"y":-1.4579},{"left":-23.8334,"right":-5.5687,"y":-8.3832},{"left":-0.2922,"right":26.9019,"y":0},{"left":48.4136,"right":71.5489,"y":-3.6449}]},
  {"name":"jump","src":"std3","rect":[965,5,317,304],"pivot":[154.92000000000007,168.11881188118812],"size":0.34121621621621623,"pitch":0.3948220064724919,"edge":[-59.587,-56,62.019,44.659],"mouth":[-47.426,-16.743],"tip":[-48.642,-7.684],"front":[-47.426,10.435],"tail":[6.08,-31.842],"core":[-14.228,5.362],"back":[49.615,44.659],"soles":[{"left":23.7209,"right":35.5656,"y":-9.2128},{"left":38.3293,"right":58.4652,"y":-0.3412}]},
  {"name":"rear","src":"std3","rect":[5,5,285,358],"pivot":[130.95999999999998,220.52542372881362],"size":0.33714285714285713,"pitch":0.37906137184115524,"edge":[-48.126,-73,56.495,44.663],"mouth":[-16.739,-42.408],"tip":[-17.786,-32.995],"front":[-41.848,-28.288],"tail":[12.555,-35.348],"core":[-5.022,-11.062],"back":[45.196,44.663],"soles":[{"left":-35.6166,"right":-6.4289,"y":-1.3486},{"left":24.6542,"right":47.7769,"y":0}]},
  {"name":"jab","src":"std3","rect":[663,368,373,288],"pivot":[186,147.0434782608695],"size":0.32857142857142857,"pitch":0.39452054794520547,"edge":[-71.803,-47,71.803,44.671],"mouth":[-30.157,-7.581],"tip":[-35.901,-2.081],"front":[-64.622,-0.248],"tail":[5.744,-13.998],"core":[-9.047,11.23],"back":[57.442,44.671],"soles":[{"left":-16.5699,"right":26.8274,"y":-0.3286},{"left":50.8932,"right":71.8027,"y":-2.9571}]},
  {"name":"gather","src":"std3","rect":[391,673,304,242],"pivot":[145.60000000000002,111.13253012048193],"size":0.3547008547008547,"pitch":0.39864864864864863,"edge":[-56.449,-38,61.153,44.645],"mouth":[-43.512,7.455],"tip":[-45.865,15.719],"front":[-17.64,38.86],"tail":[1.176,-19.818],"core":[-13.054,20.843],"back":[48.922,44.645],"soles":[{"left":-28.9419,"right":40.0243,"y":0}]},
  {"name":"land","src":"std3","rect":[1041,368,345,273],"pivot":[168.63999999999987,140.77419354838707],"size":0.35094339622641507,"pitch":0.3916913946587537,"edge":[-64.488,-48,67.12,44.649],"mouth":[-32.902,31.678],"tip":[-28.954,41.87],"front":[-55.275,37.237],"tail":[9.213,-22.058],"core":[-9.871,36.348],"back":[53.696,44.649],"soles":[{"left":-64.4881,"right":15.0253,"y":-0.3509},{"left":43.2271,"right":64.7701,"y":-9.8264}]},
  {"name":"rake","src":"std3","rect":[611,5,349,310],"pivot":[167.2,159.8709677419355],"size":0.3079470198675497,"pitch":0.40762463343108507,"edge":[-66.524,-48,72.068,44.692],"mouth":[-24.947,0.2],"tip":[-22.175,8.542],"front":[-56.823,38.204],"tail":[5.544,-29.462],"core":[-7.484,16.217],"back":[57.654,44.692],"soles":[{"left":-66.1167,"right":-31.4686,"y":-0.3079},{"left":-3.3425,"right":19.0768,"y":-6.4669},{"left":48.8334,"right":71.6604,"y":-4.0033}]},
  {"name":"proud","src":"std3","rect":[295,5,311,330],"pivot":[145.94000000000005,190.57943925233644],"size":0.33229813664596275,"pitch":0.38283828382838286,"edge":[-54.34,-62,61.277,44.668],"mouth":[-43.935,-34.266],"tip":[-48.559,-22.533],"front":[-46.247,36.134],"tail":[9.249,-27.866],"core":[-13.18,-5.85],"back":[49.022,44.668],"soles":[{"left":-53.9572,"right":-28.3071,"y":-4.3199},{"left":-19.8846,"right":20.3134,"y":0},{"left":34.4784,"right":58.2144,"y":-3.9876}]},
  {"name":"cast","src":"std3","rect":[323,368,335,296],"pivot":[167,161.09090909090912],"size":0.34375,"pitch":0.382262996941896,"edge":[-62.309,-54,62.309,44.656],"mouth":[-51.093,-24.403],"tip":[-54.832,-12.564],"front":[-52.339,38.737],"tail":[4.985,-20.457],"core":[-15.328,0.458],"back":[49.847,44.656],"soles":[{"left":-60.0153,"right":-32.8746,"y":-3.4375},{"left":-18.3486,"right":23.318,"y":0},{"left":38.9908,"right":61.1621,"y":-2.4063}]},
  {"name":"buckle","src":"std3","rect":[1053,673,335,213],"pivot":[153.96000000000004,82.63013698630141],"size":0.35609756097560974,"pitch":0.43119266055045874,"edge":[-64.662,-28,75.907,44.644],"mouth":[-39.359,34.474],"tip":[-35.142,43.191],"front":[-57.633,38.832],"tail":[7.028,-9.839],"core":[-11.808,38.135],"back":[60.726,44.644],"soles":[{"left":-64.6617,"right":56.9347,"y":0},{"left":66.8521,"right":69.4393,"y":-10.3268}]}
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
  {"name":"ready","src":"rad2","rect":[688,341,338,259],"pivot":[155.34,158.95408163265307],"size":0.4685258964143426,"pitch":0.4327272727272727,"edge":[-65.489,-72.6,76.878,44.531],"mouth":[-48.405,-7.006],"tip":[-35.592,16.42],"front":[-58.371,39.846],"tail":[4.271,-46.831],"core":[-14.521,11.547],"back":[61.503,44.531],"soles":[{"left":-65.4889,"right":-42.9871,"y":-0.4685},{"left":-15.7253,"right":4.6129,"y":-0.4685},{"left":8.9401,"right":26.2492,"y":-5.6223},{"left":49.6165,"right":66.9256,"y":-2.3426}]},
  {"name":"inhale","src":"rad2","rect":[1027,5,333,292],"pivot":[140.08000000000004,184.60194174757282],"size":0.4352112676056338,"pitch":0.4393846153846153,"edge":[-59.791,-78.6,82.569,44.565],"mouth":[-45.555,-24.407],"tip":[-35.59,-2.238],"front":[-48.403,39.638],"tail":[12.812,-42.882],"core":[-13.667,0.423],"back":[66.055,44.565],"soles":[{"left":-59.7915,"right":-36.5041,"y":-0.8704},{"left":-10.5804,"right":9.6313,"y":-0.4352},{"left":16.2221,"right":32.9187,"y":-5.6577},{"left":46.1002,"right":64.115,"y":-3.0465},{"left":67.6301,"right":78.6147,"y":-9.1394}]},
  {"name":"blink","src":"rad2","rect":[5,620,330,232],"pivot":[138.81999999999994,135.69230769230768],"size":0.4875,"pitch":0.44347826086956516,"edge":[-59.79,-64.2,82.567,44.513],"mouth":[-46.978,-4.408],"tip":[-31.318,19.509],"front":[-49.825,40.164],"tail":[-1.424,-47.893],"core":[-14.093,13.203],"back":[66.053,44.513],"soles":[{"left":-59.7897,"right":-36.2854,"y":-0.4875},{"left":-9.2332,"right":11.1668,"y":0},{"left":15.6016,"right":32.4537,"y":-5.85},{"left":48.419,"right":66.6016,"y":-1.95}]},
  {"name":"crouch","src":"rad2","rect":[340,620,352,230],"pivot":[158.3499999999999,117.88311688311688],"size":0.4162162162162162,"pitch":0.4395348837209302,"edge":[-67.842,-47.4,82.918,44.584],"mouth":[-55.781,19.748],"tip":[-45.228,35.385],"front":[-57.289,40.904],"tail":[4.523,-29.003],"core":[-16.734,28.689],"back":[66.335,44.584],"soles":[{"left":-67.4027,"right":46.8764,"y":0}]},
  {"name":"stride","src":"rad2","rect":[1031,341,344,237],"pivot":[164.8,134.29310344827582],"size":0.4558951965065502,"pitch":0.4928571428571428,"edge":[-79.251,-59.4,85.856,44.544],"mouth":[-62.741,4.006],"tip":[-52.834,23.755],"front":[-70.996,40.386],"tail":[-8.255,-21.98],"core":[-18.822,18.6],"back":[68.685,44.544],"soles":[{"left":-79.2514,"right":-39.8229,"y":-0.4559},{"left":-28.4871,"right":-10.7443,"y":-5.4707},{"left":34.5986,"right":54.3129,"y":-0.4559},{"left":66.6343,"right":80.9271,"y":-9.1179}]},
  {"name":"leap","src":"rad2","rect":[697,620,377,193],"pivot":[188,102.28125],"size":0.518918918918919,"pitch":0.49105691056910566,"edge":[-90.354,-51,90.354,44.481],"mouth":[-61.441,7.243],"tip":[-52.406,21.566],"front":[-79.512,18.701],"tail":[-9.035,-29.039],"core":[-18.432,20.649],"back":[72.284,44.481],"soles":[{"left":-78.078,"right":-35.3561,"y":-2.5946},{"left":21.1154,"right":27.4992,"y":-12.973},{"left":39.2846,"right":84.4618,"y":0}]},
  {"name":"guard","src":"rad2","rect":[344,341,339,272],"pivot":[155.79999999999995,154.20689655172418],"size":0.39545454545454545,"pitch":0.456797583081571,"edge":[-69.342,-59.4,81.401,44.605],"mouth":[-49.745,19.643],"tip":[-34.671,29.004],"front":[-58.79,40.444],"tail":[1.507,-21.958],"core":[-14.924,28.629],"back":[65.121,44.605],"soles":[{"left":-69.3419,"right":10.1409,"y":0},{"left":13.7953,"right":33.8944,"y":-4.7455},{"left":54.4503,"right":75.9198,"y":-2.3727}]},
  {"name":"howl","src":"rad2","rect":[5,341,334,274],"pivot":[150.25,175],"size":0.47368421052631576,"pitch":0.4269938650306748,"edge":[-62.448,-81,76.325,44.526],"mouth":[-37.469,-54.639],"tip":[-54.121,-28.279],"front":[-51.346,39.505],"tail":[5.551,-50.874],"core":[-11.241,-18.94],"back":[61.06,44.526],"soles":[{"left":-62.4479,"right":-38.1092,"y":-0.9474},{"left":-15.9055,"right":22.9509,"y":-0.4737},{"left":41.3117,"right":59.6724,"y":-1.8947}]},
  {"name":"recoil","src":"rad2","rect":[359,5,320,303],"pivot":[147.06,194.63679245283015],"size":0.4311864406779661,"pitch":0.4269230769230769,"edge":[-61.076,-82.2,71.697,44.569],"mouth":[-37.176,-36.563],"tip":[-18.588,-27.689],"front":[-53.109,-11.209],"tail":[11.95,-26.422],"core":[-11.153,-7.356],"back":[57.358,44.569],"soles":[{"left":-60.6487,"right":-31.6179,"y":-0.8624},{"left":-7.2833,"right":22.6013,"y":0}]},
  {"name":"dive","src":"rad2","rect":[5,5,349,331],"pivot":[163.79999999999995,208.25],"size":0.3789473684210526,"pitch":0.44340175953079175,"edge":[-70.856,-77.4,79.901,44.621],"mouth":[-42.212,14.116],"tip":[-30.151,28.758],"front":[-60.303,39.74],"tail":[-3.015,-38.353],"core":[-12.664,25.098],"back":[63.921,44.621],"soles":[{"left":-70.8556,"right":-45.5817,"y":0},{"left":-31.8362,"right":-9.6662,"y":-7.2}]},
  {"name":"triumph","src":"rad2","rect":[684,5,338,302],"pivot":[155.34000000000003,203.76923076923072],"size":0.4775510204081633,"pitch":0.43999999999999995,"edge":[-66.59,-95.4,78.17,44.522],"mouth":[-28.952,-74.412],"tip":[-36.19,-53.423],"front":[-57.904,-50.625],"tail":[7.238,-42.229],"core":[-8.686,-31.595],"back":[62.536,44.522],"soles":[{"left":-39.7496,"right":-15.5496,"y":0},{"left":-1.4696,"right":17.8904,"y":-4.7755},{"left":47.3704,"right":65.8504,"y":-1.9102}]},
  {"name":"fallen","src":"rad2","rect":[1079,620,371,120],"pivot":[181.3800000000001,43.586206896551744],"size":0.6214285714285713,"pitch":0.5057851239669421,"edge":[-89.716,-24.6,93.378,44.379],"mouth":[-73.238,29.203],"tip":[-62.252,42.309],"front":[-80.561,41.619],"tail":[5.493,-5.286],"core":[-21.971,34.666],"back":[74.702,44.379],"soles":[{"left":-89.7162,"right":92.8723,"y":0}]},
  {"name":"bite","src":"rad3","rect":[343,633,359,264],"pivot":[179,152.13483146067415],"size":0.4171875,"pitch":0.4752136752136752,"edge":[-83.162,-61.8,83.162,44.583],"mouth":[-64.867,-5.417],"tip":[-69.856,12.668],"front":[-71.52,38.2],"tail":[1.663,-14.992],"core":[-19.46,12.583],"back":[66.53,44.583],"soles":[{"left":-83.1624,"right":-48.4718,"y":-2.5031},{"left":-31.8393,"right":3.3265,"y":0},{"left":27.5624,"right":39.4427,"y":-7.5094},{"left":63.6786,"right":81.2615,"y":-4.1719}]},
  {"name":"stalk","src":"rad3","rect":[5,633,333,271],"pivot":[156.27999999999997,162.07978723404256],"size":0.42889733840304184,"pitch":0.45415384615384613,"edge":[-69.159,-67.8,77.987,44.571],"mouth":[-52.973,-4.872],"tip":[-44.144,15.355],"front":[-61.801,20.973],"tail":[1.471,-30.718],"core":[-15.892,12.927],"back":[62.39,44.571],"soles":[{"left":-62.3462,"right":-59.6213,"y":-12.438},{"left":-33.7345,"right":-7.3936,"y":0},{"left":-4.6687,"right":11.6808,"y":-9.4357},{"left":36.6593,"right":56.1879,"y":-5.1468}]},
  {"name":"maul","src":"rad3","rect":[5,909,384,258],"pivot":[180.25,133.8076923076923],"size":0.37439999999999996,"pitch":0.4404255319148936,"edge":[-77.625,-48.6,87.535,44.626],"mouth":[-59.457,25.98],"tip":[-52.851,39.032],"front":[-66.064,40.897],"tail":[3.303,-14.107],"core":[-17.837,32.693],"back":[70.028,44.626],"soles":[{"left":-77.1846,"right":12.2218,"y":-0.3744},{"left":28.958,"right":44.3729,"y":-7.1136},{"left":63.3112,"right":81.3686,"y":-6.3648}]},
  {"name":"jump","src":"rad3","rect":[747,345,308,277],"pivot":[150.51,173.1237623762376],"size":0.45055762081784384,"pitch":0.48800000000000004,"edge":[-71.497,-76.2,74.415,44.549],"mouth":[-56.906,-29.108],"tip":[-53.987,-10.995],"front":[-59.824,2.287],"tail":[16.05,-52.05],"core":[-17.072,-2.591],"back":[59.532,44.549],"soles":[{"left":13.4151,"right":30.0071,"y":-4.5056},{"left":33.4231,"right":51.4791,"y":0}]},
  {"name":"rear","src":"rad3","rect":[5,5,310,335],"pivot":[142.45999999999998,227.08050847457628],"size":0.4330275229357798,"pitch":0.41721854304635764,"edge":[-57.768,-96.6,67.815,44.567],"mouth":[-18.837,-59.897],"tip":[-16.326,-48.603],"front":[-48.977,-51.427],"tail":[15.07,-57.073],"core":[-5.651,-22.29],"back":[54.252,44.567],"soles":[{"left":-39.8277,"right":-13.1257,"y":-1.7321},{"left":34.02,"right":54.8809,"y":-0.433}]},
  {"name":"jab","src":"rad3","rect":[707,633,377,259],"pivot":[184.32000000000005,152.69021739130437],"size":0.4398406374501992,"pitch":0.46829268292682924,"edge":[-84.443,-65.4,87.889,44.56],"mouth":[-37.913,-6.022],"tip":[-29.296,1.676],"front":[-75.826,7.174],"tail":[13.787,-30.213],"core":[-11.374,12.188],"back":[70.311,44.56],"soles":[{"left":-23.0962,"right":6.8745,"y":0},{"left":12.9623,"right":31.694,"y":-5.2781},{"left":66.816,"right":86.9526,"y":-1.3195}]},
  {"name":"gather","src":"rad3","rect":[748,909,327,239],"pivot":[153.46000000000004,130.63253012048187],"size":0.43116883116883115,"pitch":0.44388714733542317,"edge":[-66.343,-54.6,74.813,44.569],"mouth":[-53.639,16.802],"tip":[-50.816,34.652],"front":[-33.877,39.61],"tail":[0,-20.883],"core":[-16.092,26.798],"back":[59.85,44.569],"soles":[{"left":-35.7152,"right":24.6535,"y":0}]},
  {"name":"land","src":"rad3","rect":[662,5,368,300],"pivot":[179.91000000000008,178.25806451612902],"size":0.3821917808219178,"pitch":0.44,"edge":[-77.4,-66.6,80.56,44.618],"mouth":[-41.07,31.272],"tip":[-30.012,41.281],"front":[-64.764,39.057],"tail":[3.159,-26.562],"core":[-12.321,36.076],"back":[64.448,44.618],"soles":[{"left":-76.9604,"right":-7.0004,"y":-1.5288},{"left":-3.9204,"right":21.1596,"y":0}]},
  {"name":"rake","src":"rad3","rect":[5,345,371,283],"pivot":[177.76,168.11290322580646],"size":0.4058181818181818,"pitch":0.4595041322314049,"edge":[-79.843,-66.6,86.497,44.594],"mouth":[-28.278,-5.443],"tip":[-19.961,7.9],"front":[-71.526,33.475],"tail":[11.644,-31.018],"core":[-8.483,12.57],"back":[69.198,44.594],"soles":[{"left":-79.8434,"right":-52.2732,"y":-5.2756},{"left":-24.7029,"right":7.0028,"y":0},{"left":10.2194,"right":25.383,"y":-10.1455},{"left":61.2243,"right":79.145,"y":-6.0873}]},
  {"name":"proud","src":"rad3","rect":[320,5,337,306],"pivot":[151.60000000000002,197.5607476635514],"size":0.43087248322147653,"pitch":0.4231003039513678,"edge":[-62.45,-83.4,76.327,44.569],"mouth":[-48.572,-55.247],"tip":[-48.572,-33.492],"front":[-54.123,35.611],"tail":[11.102,-43.73],"core":[-14.572,-19.313],"back":[61.062,44.569],"soles":[{"left":-62.4496,"right":-37.4867,"y":-2.5852},{"left":-28.1785,"right":-5.7542,"y":-0.4309},{"left":3.1309,"right":20.9012,"y":-8.6174},{"left":45.8641,"right":65.3267,"y":-3.0161}]},
  {"name":"cast","src":"rad3","rect":[381,345,361,280],"pivot":[165.91999999999996,172.969696969697],"size":0.43676470588235294,"pitch":0.42492917847025496,"edge":[-68.805,-73.8,80.771,44.563],"mouth":[-58.334,-18.169],"tip":[-61.326,-1.598],"front":[-56.839,37.461],"tail":[7.479,-32.373],"core":[-17.5,4.414],"back":[64.616,44.563],"soles":[{"left":-66.255,"right":-39.4844,"y":-3.9309},{"left":-6.3399,"right":29.779,"y":-0.4368},{"left":51.8754,"right":70.9972,"y":-4.8044}]},
  {"name":"buckle","src":"rad3","rect":[394,909,349,239],"pivot":[157,116.33561643835617],"size":0.3792207792207792,"pitch":0.49618768328445745,"edge":[-75.917,-42.6,92.787,44.621],"mouth":[-59.046,35.899],"tip":[-50.611,43.749],"front":[-65.794,40.26],"tail":[6.748,-5.095],"core":[-17.714,39.039],"back":[74.23,44.621],"soles":[{"left":-75.9167,"right":64.0082,"y":-0.3792}]}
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
  {"i":1,"name":"Glacier Bite","ms":1880,"pre":320,"impact":660,"aliases":["Attack","Physical Attack"]},
  {"i":2,"name":"Ice Lance","ms":1760,"pre":320,"impact":660,"aliases":["Energy","Elemental Attack"]},
  {"i":3,"name":"Quick Jab","ms":1520,"pre":320,"impact":660,"aliases":[]},
  {"i":4,"name":"Surge Slam","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":5,"name":"Rift Breaker","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":6,"name":"Signal Tap","ms":1640,"pre":320,"impact":660,"aliases":[]},
  {"i":7,"name":"Energy Ripple","ms":1840,"pre":320,"impact":660,"aliases":[]},
  {"i":8,"name":"Glacial Rake","ms":1920,"pre":320,"impact":660,"aliases":["Razor Arc"]},
  {"i":9,"name":"Flash Strike","ms":1680,"pre":320,"impact":660,"aliases":[]},
  {"i":10,"name":"Ice Bastion","ms":1800,"pre":320,"impact":660,"aliases":["Guard Split"]},
  {"i":11,"name":"Pulse Rush","ms":1720,"pre":320,"impact":660,"aliases":[]},
  {"i":12,"name":"Frozen Fang","ms":2120,"pre":320,"impact":660,"aliases":[]},
  {"i":13,"name":"Resonance Burst","ms":1920,"pre":320,"impact":660,"aliases":[]},
  {"i":14,"name":"Titan Crash","ms":2040,"pre":320,"impact":660,"aliases":[]},
  {"i":15,"name":"Whiteout Hunt","ms":4280,"pre":320,"impact":2370,"aliases":[]},
  {"i":16,"name":"Mantle Guard","ms":2160,"pre":320,"impact":660,"aliases":["Guard","Block","Brace","Shield","Firewall"]},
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
// The bite starts with an arch of the spine and finishes in a low clamp.
move(1,[19,51,32,95,22,155,23,202,24,264,31,338,33,462,22,536,37,635,23,794,32,961,19],
 [121,4,0],[192,-14,0],[302,-56,0,7],[343,-64,0],[457,-64,0],[533,-57,0],[661,-21,0,7],[807,0,0]);
move(2,[19,55,20,115,22,161,41,435,21,549,20,792,19],[100,3,0],[189,-6,0],[443,-6,0],[612,0,0]);
// Front paw jab and distinct crouching leap.
move(3,[19,64,32,152,22,210,23,285,36,395,32,511,23,641,19],
 [136,3,0],[216,-12,0],[319,-58,0],[387,-58,0],[486,-40,0],[641,0,0]);
move(4,[19,41,22,122,34,226,28,340,38,474,22,542,37,636,23,752,32,861,19],
 [121,4,0],[340,-68,0,29],[480,-68,0],[542,-62,0],[642,-32,0,7],[788,0,0]);
move(5,[19,54,20,127,22,184,23,247,31,314,33,436,39,519,25,595,37,702,23,874,19],
 [135,6,0],[226,-14,0],[340,-62,0],[423,-63,0],[538,-56,0],[594,-51,0],[712,-26,0,6],[845,0,0]);
move(6,[19,80,21,150,22,208,32,403,22,551,20,740,19],
 [117,2,0],[225,-7,0],[411,-7,0],[624,0,0]);
move(7,[19,49,20,103,22,161,26,416,41,530,20,717,19],[113,2,0],[211,-3,0],[481,-3,0],[694,0,0]);
// Glacial Rake. The near paw extends diagonally across the opponent.
move(8,[19,46,32,124,22,196,35,289,39,413,38,505,22,547,37,671,23,778,32,974,19],
 [137,8,0],[221,-15,0],[332,-64,0,7],[443,-64,0],[546,-58,0],[680,-27,0,8],[833,0,0]);
move(9,[19,43,22,127,23,198,24,385,38,479,37,584,23,746,20,893,19],
 [113,6,0],[190,-1,0],[340,-64,4,6],[388,-73,0],[478,-60,0],[585,-36,0,6],[745,0,0]);
// Ice Bastion follows its guard-piercing strike with a one-use defence buff.
move(10,[19,53,32,119,22,188,23,217,24,301,33,417,38,473,37,564,23,669,25,1026,40,1198,19],
 [131,7,0],[210,-7,0],[304,-56,0,6],[336,-65,0],[422,-65,0],[469,-58,0],[577,-20,0,9],[678,0,0]);
move(11,[19,49,20,149,41,218,20,272,41,344,20,388,41,544,21,642,20,789,19],
 [110,1,0],[180,-6,0],[239,1,0],[285,-5,0],[347,1,0],[397,-7,0],[731,0,0]);
move(12,[19,56,32,125,22,206,41,272,31,437,33,546,22,628,23,775,40,958,21,1146,19],
 [135,3,0],[213,-6,0],[335,-33,0],[462,-33,0],[598,-22,0],[773,0,0]);
move(13,[19,60,22,113,32,161,26,438,41,599,20,864,19],
 [117,-4,0],[206,-7,0],[344,3,0],[659,0,0]);
move(14,[19,52,22,107,35,181,34,254,28,340,38,530,25,685,37,816,23,932,32,1061,19],
 [173,1,0],[245,-39,40,9],[340,-69,0,6],[583,-69,0],[676,-64,0],[822,-18,0,10],[965,0,0]);
move(21,[19,52,32,124,22,195,41,419,26,581,20,767,19],
 [97,3,0],[213,-10,0],[418,-10,0],[719,0,0]);
// Whiteout Hunt. A stalk, cover in a squall, a single sabre-tooth ambush,
// then a backward bound and a landing with weight on the forelimbs.
move(15,[19,122,32,309,23,452,22,620,25,783,22,1590,34,1685,24,1848,31,1971,28,2050,33,2231,38,2362,25,2489,22,2618,37,2820,28,2970,38,3127,22,3269,32,3412,40,3666,19],
 [122,0,0],[292,-6,0],[476,-18,0],[815,-18,0],[1093,10,0],[1590,10,0],[1875,-17,30,13],[2050,-64,0,5],[2232,-70,0],[2525,-70,0],[2618,-66,0],[2970,0,0,21]);
move(16,[19,67,32,132,22,228,25,1000,22,1133,20,1344,19],[118,0,0],[221,-4,0],[980,-4,0],[1194,0,0]);
move(22,[25,430,22,549,32,791,19],[87,6,0],[296,2,0],[558,0,0]);
move(17,[27,216,42,369,22,502,32,676,20,837,19],[166,15,0],[286,13,0],[532,6,0],[767,0,0]);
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
 return {x,y,k,p,i,t,rad,hidden:i===15&&t>=865&&t<1590,mx:x+p.mouth[0],my:y+p.mouth[1],fx:x+p.front[0],fy:y+p.front[1],tx:x+p.tip[0],ty:y+p.tip[1],bx:x+p.tail[0],by:y+p.tail[1],cx:x+p.core[0],cy:y+p.core[1]};
}
// Find the bottoms of real paws in each transparent cel, so the ambient
// shadow spans both front and rear feet, with contact at each paw pad.
function drawBody(g,s,clean){
 const {p,x,y,k,i,t,rad}=s,[a,b,w,h]=p.rect,[px,py]=p.pivot;
 const box=[x-px*p.pitch,y-py*p.size,w*p.pitch,h*p.size];
 const lift=Y-y,z=rad?1.2:1;
 if(s.hidden&&!clean)return;
 g.save();
 if(!clean&&i===15)g.globalAlpha*=(t<1590?1-R(t,698,865):.78+.22*R(t,1590,1640));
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
 ['#ffffff','#e6fcff','#78edff','#3974ec','#0e49b6','#101f55'],
 ['#ffffff','#ebfdff','#9ca4ff','#7438ed','#5530aa','#15134a']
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
 function shell(begin,end){
  const a=pulse(t,begin-151,begin,end,end+189);
  if(!a)return;
  if(under){
   glow(x-24*z,104,76,fire,.51*a);
   if(i===16)spray(x-48,149,169,11,.45)
  }else{
   const edge=x-54*z,drift=(1-a)*23*z;
   local(edge,149,a,()=>{
    // The mantle's staggered plates overlap from shoulder down to paw.
    for(let j=0;j<6;j++){
     const p= i===22?1:R(t,131+19*j,249+j*19);
     const u=(j-2.5)*.26,xx=17-Math.cos(u)*30+j*2,yy=-6-10*j;
     local(xx+5*j*p,yy-(1-p)*28,p,()=>{
      path('M-13 -19L-3 -15L21 -19L29 -6L11 -3L-6 11L-17 15L-14 -4Z',col(deep,.73),azure,1.3);
      path('M-13 -19L10 -12L29 -6L-3 -4L-17 15L-6 -9Z',col(sky,.89));
      path('M-13 -19L-1 -14L-6 -9L-17 15Z',hot);
      path('M-17 15L-3 -4L28 -6L11 -3Z',col(light,.91));
      path('M-17 15L-3 -5L-4 -11L1 -5L24 -7L-3 -3Z',white);
      star(-13,-13,3,.81,hot,.16)
     },.97,-.12+.064*j)
    }
    glow(-6,-33,16,azure,.57);
    path('M-3 -52L9 -38L-1 -14L-16 -37Z',col(deep,.76),white,.9);
    flake(-3,-36,10,1,.19,white);
    if(i===22)local(-5,-30,pulse(t,-2,9,94,330),()=>path('M-6 -21L3 -11L1 -2L7 4L0 15L4 21M1 -2L-10 3M3 -11L13 -16',null,white,1.6))
   },z*(.78+.22*a),-.035)
  }
 }
 function armour(){
  const v=pulse(t,530,745,970,1225);if(!v)return;
  if(under){
   glow(x,96,83,azure,.46*v);blastRing(x,151,603,.82);
   for(let j=0;j<7;j++){
    const f=R(t,520+22*j,725+31*j);
    spark(x+(j-3)*15*z,144-f*73,-1.6,15,1.6,j%2?light:azure,sin(PI*f))
   }
  }else{
   const d=s.p.edge,cy=y+d[1],ch=d[3]-d[1],cw=d[2]-d[0];
   const xx=q=>x+d[0]+q*cw,yy=q=>cy+q*ch;
   for(let j=0;j<4;j++){
    const a=R(t,535+39*j,625+39*j);
    const h=[.636,.544,.45,.356][j];
    local(xx(h),yy([.37,.34,.39,.475][j])-18*(1-a),a*v,()=>{
     path('M-11 -11L-1 -16L10 -10L8 6L1 14L-10 8Z',deep,hot,1.2);
     path('M-11 -11L-1 -16L10 -10L-2 -4Z',white);
     path('M-10 -10L-2 -5L1 12L-9 6Z',sky);
     path('M-1 -5L10 -10L7 4L1 12Z',light);
     path('M-2 -5L10 -10L3 0L1 12Z',azure);
     path('M-11 -11L-2 -5L1 13L-4 -4Z',hot);
     star(-5,-11,4.4,.88,white,.4)
    },z*.84,-.59+.13*j);
   }
   local(x-70*z,74-11*v,v,()=>{
    glow(0,0,20,azure,.6);
    path('M0 -14L11 -9L10 2Q8 8 0 14Q-8 8 -10 2L-11 -9Z',deep,white,1.4);
    path('M0 -9L7 0H3V7H-3V0H-7Z',azure)
   },z)
  }
 }
 function send(from,to,mode,off=0,lift=0){
  if(under||t<from-55||t>=to+36)return;
  const q=sample(i,from,rad),u=C((t-from)/(to-from)),v=pulse(t,from-55,from,to-3,to+36);
  const [x0,y0]=mode==='tap'?[q.fx,q.fy]:mode==='horn'?[q.tx,q.ty]:[q.mx,q.my];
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
  if(!under||!large)return;
  for(let j=0;j<7;j++){
   const u=pulse(t,330+21*j,428+24*j,567+24*j,810+28*j);
   prism(138-j*14,148,11,([32,49,62,81,74,53,36][j])*u,-.14-.041*j,u,j,j%3===1)
  }
 }
 function disrupt(){
  send(224,340,'horn',-6,7);
  hit(104,98,340,.63);
  if(under)return;
  star(tx,ty,11,pulse(t,130,221,239,309),hot,.4);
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
 // A moving veil of crosswind with fine and coarse snow at separate depths.
 function squall(){
  const a=pulse(t,210,711,1990,2964),b=pulse(t,458,850,984,1259),shadow=pulse(t,692,1119,1495,1777);
  if(!a)return;
  if(scenery){
    g.save();
    const clarity=1-.68*R(t,1530,1860);
    const grad=g.createRadialGradient(239,94,5,239,103,260);
    grad.addColorStop(0,col('#102044',.87*a*clarity));grad.addColorStop(.5,col('#183b65',.83*a*clarity));grad.addColorStop(1,col('#09142c',a*.86*clarity));
    g.fillStyle=grad;g.fillRect(-45,-50,455,270);
    for(let j=0;j<12;j++){
     const f=mod(t*(.00061+prng(j)*.00048)+prng(j+26),1);
     const xx=430-f*494,yy=20+110*prng(j+11)+9*sin(5*f+j);
     g.save();g.translate(xx,yy);g.scale(2.5,.58);glow(0,0,60+49*prng(j),j%2?light:azure,.13*a);g.restore();
    }
    if(shadow){
     const fog=g.createRadialGradient(221,91,24,221,91,198);
     fog.addColorStop(0,col('#040620',shadow));fog.addColorStop(.69,col('#0a0b27',shadow*.97));fog.addColorStop(1,col('#0c1333',shadow*.18));
     g.fillStyle=fog;g.fillRect(-45,-42,470,271)
    }
    g.restore()
  }
  if(scenery)return;
  if(!under&&b){
   const haze=g.createRadialGradient(225,111,24,225,111,259);
   haze.addColorStop(0,col('#effcff',b*.96));haze.addColorStop(.55,col('#95e6ff',b*.77));haze.addColorStop(1,col('#6c9dda',b*.12));
   g.fillStyle=haze;g.fillRect(-45,-52,465,279)
  }
  for(let n=0;n<(under?61:43);n++){
   const seed=n+(under?4:88),speed=.5+prng(seed)*.83,fade=under?.7:.94;
   let h=prng(seed+26);
   const u=mod(t*.00141*speed+prng(seed+3),1),xx=425-u*474;
   const yy=-42+204*h+u*46+8*sin(u*5.1+n);
   const intensity=(.26+prng(seed+13)*.56)*fade*a*(1-.48*shadow);
   if(n%7===0)flake(xx,yy,under?1.8:3.79,intensity,h*9+u*4,hot);
   else if(n%3===1)ball(xx,yy,prng(n+4)*1.22+.24,col(n%2?hot:azure,intensity));
   else spark(xx,yy,PI-.093+.053*cos(u*5+n),(9+prng(n+5)*18)*(under?.7:1.24),1.01*speed,n%3?white:azure,intensity);
  }
  if(!under){
   let v=pulse(t,247,727,979,1431)+pulse(t,1390,1680,1834,2118);
   if(v>0)for(let j=0;j<6;j++){
    let f=mod(t*.00111+prng(j),1),yy=4+prng(j+1)*164;
    local(367-f*467,yy,v*(.32+.38*prng(j+90)),()=>{
     path('M-121 12Q-43 -6 -11 -4T93 -18Q32 8 -22 -1T-121 12Z',col(hot,.73));
     path('M-51 6Q11 -1 103 -12Q25 7 -51 6',col(azure,.43))
    },.64+.68*prng(j+3),-.07)
   }
  }
 }
 function eyes(){
   const a=pulse(t,1062,1139,1479,1578);
   if(under||!a)return;
   const h=R(t,1090,1513);
   local(242-43*h,99-6*h+2*sin(PI*h),a,()=>{
    glow(0,2,57,'#030621',.99);
    for(let sign of [-1,1]){
     g.save();g.scale(sign,1);
     glow(19,1,24,rad?azure:'#8a4bff',.69);
     path('M4 3L37 -10L31 1L14 9Z','#121630');
     path('M5 3Q19 -.8 36 -10Q29 6 15 6Z',rad?'#26e9ff':'#cc83ff',hot,.58);
     path('M9 2L31 -6L23 1L15 4Z',white);
     path('M18 -1L21 -2L18 5L17 2Z','#110d36');
     star(26,-3,4.5+a,1,white,-.14);
     spark(25,-2,-.28,19+13*h,.69,azure,.69);
     g.restore();
    }
    if(h>.58){
     const f=R(h,.64,1);
     local(0,4,f*.81,()=>{
      path('M-16 9Q-15 24 -10 31L-9 9ZM16 9Q15 24 10 31L9 9Z',col(azure,.71),light,.57);
     })
    }
   },(.56+.48*h)*(rad?1.18:1),-.101)
 }
 function slow(){
  const q=pulse(t,2112,2350,2793,3170);if(!q)return;
  if(under){
   glow(97,137,68,deep,q*.75);
   ring(96,149,58*q,9*q,col(azure,q),1.7);
   ring(96,149,52*q,7*q,col(light,q),.8)
  }
  for(let n=0;n<9;n++){
   if(under!==(n%2===0))continue;
   const d=n-4,xx=96+d*12;
   const r=pulse(t,2120+19*abs(d),2286+19*abs(d),2698+27*n,3025+20*n);
   prism(xx,149+(under?-3:2),9,r*(14+20*prng(n+33)),d*.166,r,n,n%3===0)
  }
  if(!under){
   for(let n=0;n<8;n++){
    const u=prng(n+77),v=mod(t/712+u,1);
    star(48+99*u,147-27*v,4*q,q*sin(v*PI),hot,u)
   }
   local(52,88+7*R(t,2182,2469),q,()=>{
    glow(0,0,24,deep,.81);ring(0,0,14,14,hot,1);
    ball(0,0,13,col(dark,.86));
    for(let j=0;j<3;j++)line(-10+j*2,-5+j*4,-4+j*2,-5+j*4,1.45,azure)
    path('M0 -8H5V0H10L3 8L-4 0H0Z',azure,white,.85)
   },1.03)
  }
 }
 function hunt(){
  squall();eyes();
  for(let at of [355,602]){
   const c=sample(i,at,rad);spray(c.x-39,149,at,8,.5,1);
   if(!under)vapour(c.x+21,150,at,426,1,.69)
  }
  if(t>595&&t<994&&under)blastRing(226,151,613,1.2);
  const leap=pulse(t,1522,1718,1996,2185);
  if(under&&leap){
   const xx=x+4,yy=y+5;
   glow(xx,yy,78,fire,.66*leap);
   local(xx,yy,leap,()=>{
    for(let n=-3;n<=3;n++){
     const k=n*7.5,reach=115-abs(n)*10;
     const q=g.createLinearGradient(0,k,reach,k-10);
     q.addColorStop(0,n%2?azure:light);q.addColorStop(.61,col(n%2?fire:edge,.7));q.addColorStop(1,col(deep,0));
     path('M-5 '+(k+5)+' Q49 '+(k-7)+' '+reach+' '+(k+9)+' Q43 '+(k+6)+' -5 '+(k+9)+'Z',q)
    }
   },1,-.21);
   for(let n=0;n<3;n++)spark(xx-22,yy-18+n*9,PI-.16,123-12*n,.98,azure,.62*leap)
  }
  if(!under&&leap){
   const q=pulse(t,1590,1742,1922,2026);
   star(tx,ty,q*9,q,white,.48);
   glow(tx,ty,14,azure,q*.41);
   for(let n=0;n<2;n++)spark(tx+6,ty+n*5,PI-.125,29,1.04,azure,q)
  }
  if(t>1836&&t<2554){
   const v=pulse(t,1860,2004,2092,2297),cl=R(t,1910,2050);
   if(!under&&v){
    local(98,100,.96*v,()=>{
     for(let sign of [-1,1]){
      g.save();g.scale(1,sign);
      g.translate(0,-(32-27*cl));
      path('M-44 0Q-10 -24 40 -6L23 -4L-16 -7Z',col(light,.85),hot,1);
      for(let j=-1;j<=1;j+=2){
       const dx=22*j;
       local(dx,-7,1,()=>{
        path('M-6 0L6 -1Q6 17 -2 31L-1 10Z',azure,hot,.83);
        path('M6 -1Q6 15 -2 31L2 3Z',fire);
        path('M-6 0L6 -1L0 4Z',white)
       },1,.17*j)
      }
      g.restore()
     }
    },1,-.17)
   }
   const f=C((t-2050)/476);
   if(under&&f>0){
    glow(108,104,104,fire,.7*(1-f));
    for(let j=0;j<16;j++){
     const phi=j*TAU/16,r=26+38*prng(j+5);
     spark(99+f*r*cos(phi),99+f*r*sin(phi),phi,22*(1-f),2.2,j%2?light:hot,1-f);
    }
   }
   hit(103,107,2050,1.58);
   if(!under){
    slash(102,104,2050,.61,1.17);slash(102,104,2086,-1.26,1);
    echo(102,105,2050,482,1.27)
   }
   spray(103,130,2050,21,1.15,0,480)
  }
  slow();
  if(!under)blastRing(X,151,2970,.75);
  spray(X,150,2970,14,.66);if(!under)vapour(X+15,148,2970,437,1,.68)
 }
 if(scenery){squall();return}
 g.save();g.lineCap=g.lineJoin='round';
 switch(i){
  case 0:coldBreath();break;
  case 1:{
   wind(135,292,.58);const b=sample(1,340,rad);
   const h=pulse(t,216,298,352,506),s=1-R(t,265,340);
   if(!under&&h)local(111,111,h,()=>{
    for(let n of [-1,1]){
     local(0,n*(9+15*s),1,()=>{
      path('M-32 1Q-10 -10 19 0L27 -5L24 2L2 0L-20 3Z',azure,hot,.64);
      path('M-16 0L-11 -1L-7 13L-14 6ZM4 -1L12 0L8 16Z',white,sky,.68)
     },1,-n*.21+(n===1?PI:0))
    }
   },.97,-.12);
   hit(104,111,340,.9);spray(107,120,342,9,.74);
   if(!under)vapour(121,119,355,400,-1,.82,.45);break}
  case 2:
   send(175,340,'lance',0,1);hit(TX,TY,340,.86);
   if(!under)slash(104,100,340,-.2,.69);
   spray(101,107,340,15,.71);break;
  case 3:{
   const a=sample(i,340,rad);
   wind(184,343,.43);
   if(!under){
    const e=pulse(t,254,334,368,490);
    for(let k=-1;k<=1;k++)spark(a.fx-4,a.fy+k*6,PI,34-abs(k)*10,k?1:1.9,k?light:hot,e)
   }
   hit(a.fx,a.fy,340,.63);break}
  case 4:slam(false);break;
  case 5:{
   wind(152,349,.94);
   const b=sample(i,340,rad);
   const q=pulse(t,187,312,355,551),h=R(t,250,489);
   if(!under&&q){
    local(b.tx+8,b.ty,q,()=>{
     path('M-51 0L10 -14L-4 0L10 14Z',col(sky,.67));
     path('M-51 0L10 -7L-4 0L10 7Z',light);
     path('M-51 0L10 -3L-4 0L10 3Z',white)
    });
    for(let n=0;n<3;n++)ring(b.tx-7-h*27+n*8,b.ty,6+h*3,23+h*13,col(n?azure:light,q),1.6);
   }
   hit(b.tx-3,b.ty,340,.84);spray(114,132,341,11,.74);break}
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
   split(340,true);hit(112,b.ty,340,.98);
   if(!under){slash(109,103,340,1.17,.76);slash(112,103,340,-1.2,.8);echo(108,108,340,404,.91)}
   spray(109,131,342,17,1.06);armour();break}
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
  case 15:hunt();break;
  case 16:shell(288,975);break;
  case 22:
   shell(-520,393);hit(X-65*z,105,0,.84);spray(X-59*z,123,0,12,.63);break;
  case 17:
   hit(X-28*z,82,0,.71);spray(X+8,150,191,11,.62);
   if(!under)vapour(X+7,149,198,426,1,.92);break;
  case 18:warmth();break;
  case 19:crown();break;
  case 20:
   spray(X-34,145,516,7,.44);spray(X-17,148,1009,12,.78);blastRing(X-5,151,1011,.8);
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
