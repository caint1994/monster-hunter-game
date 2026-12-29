// Scanborn • Wickid. Render-only definitions. Combat rules remain in the game.
(() => {
'use strict';
const anchors=[[{"glass":[41.3,71],"grin":[41.5,57.7],"hand":[-14,86.6],"stinger":[52.4,141.6],"eye":[-61.5,-44],"wing":[81.9,-78.8],"wingRoot":[-3.6,-20.6],"light":0,"hook":[-123,27.1],"claw":[-91.9,54.6],"free":false,"bounds":[-134,-132.2,142.4,141.2],"width":291.97},{"glass":[49,66.7],"grin":[47.8,53.4],"hand":[-4.4,87.9],"stinger":[67.4,135.7],"eye":[-62.6,-42.4],"wing":[62.3,-100.6],"wingRoot":[-3.9,-21.1],"light":0,"hook":[-122.7,28.9],"claw":[-89.5,57.2],"free":false,"bounds":[-133.4,-151.4,132.8,135.8],"width":309.95},{"glass":[37.3,72.9],"grin":[38.2,59.6],"hand":[-18.7,85.6],"stinger":[44.7,144],"eye":[-60.4,-45.2],"wing":[93.6,-56.2],"wingRoot":[-3.4,-20.4],"light":0,"hook":[-123.7,25.2],"claw":[-98.5,47.4],"free":false,"bounds":[-134,-131.6,153.8,144.2],"width":314.75},{"glass":[32.2,74.4],"grin":[34.1,61.2],"hand":[-24.5,83.1],"stinger":[34.7,145.8],"eye":[-61.5,-44.2],"wing":[78.9,-83],"wingRoot":[-3.4,-20.4],"light":0.07,"hook":[-125.3,22.1],"claw":[-95.9,50.4],"free":false,"bounds":[-134,-133.4,142.4,145.4],"width":297.96},{"glass":[43.1,71.7],"grin":[42.8,58.4],"hand":[-11.6,89.1],"stinger":[56.6,141.8],"eye":[-58.6,-47.2],"wing":[61.6,-100.5],"wingRoot":[-3.1,-19.9],"light":0,"hook":[-123.9,23.4],"claw":[-89.4,56.2],"free":false,"bounds":[-134.6,-152.6,132.2,141.8],"width":312.35},{"glass":[39.9,75.9],"grin":[39.9,62.6],"hand":[-15.1,92.4],"stinger":[52.3,146.3],"eye":[-56.2,-50.3],"wing":[66.6,-95.1],"wingRoot":[-2.3,-18],"light":-0.38,"hook":[-114.8,26.2],"claw":[-80.7,60.5],"free":false,"bounds":[-133.4,-144.8,143.6,146],"width":299.16},{"glass":[42,73.8],"grin":[41.8,60.5],"hand":[-12.7,91.3],"stinger":[55.6,144],"eye":[-55.4,-50.4],"wing":[84.8,-74],"wingRoot":[-2.6,-18.8],"light":-0.62,"hook":[-120.1,24.7],"claw":[-78,63],"free":false,"bounds":[-134.6,-131,146,144.2],"width":299.16},{"glass":[21.1,77.9],"grin":[24.8,65.1],"hand":[-36.3,78.6],"stinger":[13.5,149],"eye":[-57.1,-48.6],"wing":[94.6,-53.7],"wingRoot":[-3,-19.6],"light":0.21,"hook":[-129.2,8.3],"claw":[-112.3,23.1],"free":false,"bounds":[-134.6,-130.4,155.6,148.4],"width":318.35},{"glass":[-1.1,79.4],"grin":[5.9,68.1],"hand":[-56.5,64.3],"stinger":[-28,145.6],"eye":[-57.8,-48.7],"wing":[78.7,-82.5],"wingRoot":[-2.5,-18.6],"light":0.44,"hook":[-130.4,-0.9],"claw":[-113.3,20.3],"free":false,"bounds":[-134.6,-134.6,140.6,144.8],"width":296.77},{"glass":[-21.3,75.6],"grin":[-11.6,66.5],"hand":[-70.9,46.6],"stinger":[-64.4,132.6],"eye":[-54.8,-51.6],"wing":[70.7,-90.9],"wingRoot":[-2.1,-17.5],"light":0.86,"hook":[-130.7,-13],"claw":[-117.3,3],"free":false,"bounds":[-134,-138.2,143,131],"width":293.17},{"glass":[34.7,70.7],"grin":[36.3,57.5],"hand":[-21.9,80.4],"stinger":[38.3,142.1],"eye":[-64.8,-39.1],"wing":[85.9,-72.4],"wingRoot":[-4.4,-21.9],"light":0.17,"hook":[-117.5,38.3],"claw":[-89.9,57.3],"free":false,"bounds":[-131,-131.6,141.8,141.8],"width":290.77},{"glass":[50.5,64.9],"grin":[49.1,51.7],"hand":[-2.5,87.1],"stinger":[70.1,133.6],"eye":[-63.1,-41.4],"wing":[37.5,-116.2],"wingRoot":[-4.2,-21.6],"light":0.06,"hook":[-122.9,29.5],"claw":[-102.3,42.8],"free":false,"bounds":[-132.2,-176.6,115.4,133.4],"width":360.31},{"glass":[25,77.4],"grin":[28,64.4],"hand":[-32.3,81.1],"stinger":[21.2,148.8],"eye":[-58.9,-47.2],"wing":[99.8,-30.8],"wingRoot":[-3,-19.6],"light":0.14,"hook":[-128.4,11.7],"claw":[-109.2,30.5],"free":false,"bounds":[-135.2,-132.8,164,148.4],"width":335.13},{"glass":[42.1,71.6],"grin":[42.1,58.3],"hand":[-12.9,88.2],"stinger":[54.4,142],"eye":[-58.9,-46.7],"wing":[40,-114],"wingRoot":[-3.3,-20.1],"light":0.02,"hook":[-128.7,10.8],"claw":[-111.9,23.9],"free":false,"bounds":[-134,-173.6,120.8,141.8],"width":354.32},{"glass":[45.3,64.9],"grin":[45,51.6],"hand":[-9.4,82.4],"stinger":[58.8,135.1],"eye":[-64.5,-38.6],"wing":[96.3,-42.9],"wingRoot":[-5.1,-22.8],"light":0.12,"hook":[-119.6,37.2],"claw":[-95.5,52],"free":false,"bounds":[-129.8,-128.6,159.8,134.6],"width":326.74},{"glass":[43.1,68.9],"grin":[43.1,55.5],"hand":[-11.9,85.4],"stinger":[55.4,139.3],"eye":[-61.5,-43.3],"wing":[81.4,-79.6],"wingRoot":[-4,-21.4],"light":0.21,"hook":[-124.2,26.3],"claw":[-104.7,39],"free":false,"bounds":[-132.8,-129.8,138.8,139.4],"width":285.97},{"glass":[64.5,52.5],"grin":[60.4,39.9],"hand":[17.3,85.2],"stinger":[98,115.7],"eye":[-65,-37.7],"wing":[34.7,-118.4],"wingRoot":[-5.3,-23],"light":-0.19,"hook":[-87.7,58.7],"claw":[-5,71.9],"free":false,"bounds":[-124.4,-179,124.4,116],"width":365.11},{"glass":[49.5,67.7],"grin":[48.1,54.5],"hand":[-3.5,89.9],"stinger":[69.1,136.4],"eye":[-60.7,-45],"wing":[75.5,-87.2],"wingRoot":[-3.4,-20.4],"light":0.13,"hook":[-128.8,2.1],"claw":[-53.1,73.9],"free":false,"bounds":[-132.2,-132.2,128.6,136.4],"width":279.98},{"glass":[54.4,61.2],"grin":[52.3,48.1],"hand":[2.7,86.1],"stinger":[77.6,128.8],"eye":[-63.3,-40.5],"wing":[82.7,-77.5],"wingRoot":[-4.7,-22.3],"light":0.12,"hook":[-122.8,30.4],"claw":[-112.1,20.7],"free":false,"bounds":[-131,-128.6,143,129.2],"width":293.17},{"glass":[70.8,43],"grin":[65.4,30.8],"hand":[27.3,80.4],"stinger":[110.7,102.2],"eye":[-68.6,-30.5],"wing":[39.8,-116.8],"wingRoot":[-6.7,-24.5],"light":0.06,"hook":[-93.8,64.1],"claw":[-84.9,63.1],"free":false,"bounds":[-129.2,-175.4,128,102.2],"width":357.92},{"glass":[16.1,80.4],"grin":[20.4,67.8],"hand":[-41.3,78.1],"stinger":[4.8,151],"eye":[-55.7,-50.4],"wing":[79.8,-81.1],"wingRoot":[-2.5,-18.6],"light":0.25,"hook":[-130.2,1.9],"claw":[-103.7,39.4],"free":false,"bounds":[-135.2,-132.2,140.6,150.2],"width":307.56},{"glass":[2.5,80.5],"grin":[9,68.8],"hand":[-53.6,68.3],"stinger":[-20.8,148],"eye":[-57.2,-49.4],"wing":[69.1,-92.9],"wingRoot":[-2.4,-18.3],"light":0.48,"hook":[-130.6,-6.4],"claw":[-115.6,12.2],"free":false,"bounds":[-134,-141.2,138.8,147.2],"width":301.56},{"glass":[43.9,73.8],"grin":[43.2,60.5],"hand":[-10.2,93.1],"stinger":[59.9,143.4],"eye":[-56,-50.4],"wing":[72.9,-89.1],"wingRoot":[-2.4,-18.3],"light":-0.22,"hook":[-119.5,23.2],"claw":[-73.4,64.7],"free":false,"bounds":[-134.6,-134.6,134,143.6],"width":294.37},{"glass":[15.5,81.4],"grin":[19.8,68.8],"hand":[-41.9,79.1],"stinger":[4.2,152],"eye":[-55.3,-51],"wing":[97,-46.9],"wingRoot":[-2.3,-18],"light":0.12,"hook":[-130.8,-6.3],"claw":[-116,10.5],"free":false,"bounds":[-134.6,-133.4,158.6,151.4],"width":324.34},{"glass":[-2.7,79.7],"grin":[4.5,68.5],"hand":[-57.8,63.6],"stinger":[-30.7,145.4],"eye":[-56.3,-50.1],"wing":[66.5,-95.4],"wingRoot":[-2.4,-18.3],"light":0.27,"hook":[-130.2,1.3],"claw":[-114.2,17.3],"free":false,"bounds":[-135.2,-144.8,138.2,144.8],"width":296.77},{"glass":[3.4,78.9],"grin":[9.8,67.3],"hand":[-52.7,66.7],"stinger":[-20,146.5],"eye":[-56.7,-49.3],"wing":[94.3,-54.8],"wingRoot":[-2.7,-19.1],"light":0.19,"hook":[-130.1,0.9],"claw":[-111.6,24.8],"free":false,"bounds":[-134.6,-131.6,154.4,146],"width":315.95},{"glass":[7.9,83],"grin":[13.3,70.8],"hand":[-49.1,75.7],"stinger":[-9.5,152.3],"eye":[-52.2,-53.5],"wing":[82.5,-76.8],"wingRoot":[-2,-17.2],"light":0.43,"hook":[-130,-0.9],"claw":[-109.7,28.2],"free":false,"bounds":[-136.4,-131.6,140.6,151.4],"width":309.95},{"glass":[27.1,78],"grin":[29.7,64.9],"hand":[-30,83.7],"stinger":[25.8,149.4],"eye":[-57.6,-48.6],"wing":[87.5,-69.6],"wingRoot":[-2.7,-19.1],"light":0.38,"hook":[-123.8,20.9],"claw":[-88.9,55.9],"free":false,"bounds":[-135.2,-132.8,146.6,149],"width":305.16},{"glass":[61.1,56.2],"grin":[57.7,43.3],"hand":[12.3,86.3],"stinger":[91.3,121],"eye":[-64.6,-38.8],"wing":[49.5,-110.5],"wingRoot":[-4.9,-22.6],"light":-0.47,"hook":[-117.8,39.6],"claw":[-67.9,72.1],"free":false,"bounds":[-130.4,-167,122.6,121.4],"width":341.13},{"glass":[13.4,77.8],"grin":[18.4,65.5],"hand":[-43.8,72.5],"stinger":[-1.5,147.7],"eye":[-57.4,-48.1],"wing":[64.4,-98.2],"wingRoot":[-3.1,-19.9],"light":0.51,"hook":[-127.8,14.3],"claw":[-107.1,34.5],"free":false,"bounds":[-134.6,-148.4,133.4,147.2],"width":303.96},{"glass":[24.2,76.5],"grin":[27.4,63.6],"hand":[-33.1,79.2],"stinger":[19.1,147.8],"eye":[-58.3,-47.2],"wing":[87,-70.6],"wingRoot":[-3.3,-20.1],"light":0.68,"hook":[-119.9,29.8],"claw":[-88.2,57.4],"free":false,"bounds":[-133.4,-130.4,146,147.2],"width":301.56},{"glass":[59.8,47.7],"grin":[56.8,34.7],"hand":[9.9,76.2],"stinger":[87.6,113.5],"eye":[-69.7,-25.4],"wing":[9,-127.8],"wingRoot":[-8.6,-25.9],"light":-0.04,"hook":[-83.1,73.8],"claw":[-8.1,79.4],"free":false,"bounds":[-130.4,-192.1,122,113.6],"width":391.49},{"glass":[-29,72.8],"grin":[-18.4,64.8],"hand":[-75.3,38.8],"stinger":[-77.8,125],"eye":[-51.5,-54.1],"wing":[84.6,-73.6],"wingRoot":[-1.9,-16.9],"light":0.22,"hook":[-131,-9.9],"claw":[-116.9,6.2],"free":false,"bounds":[-135.2,-131.6,138.2,128.6],"width":283.58},{"glass":[-47.7,62.4],"grin":[-35.2,57.6],"hand":[-82.8,17],"stinger":[-109,99.1],"eye":[-46.2,-57.7],"wing":[79.7,-79.2],"wingRoot":[-1.5,-15.2],"light":0.45,"hook":[-130.7,-18.2],"claw":[-117.7,1.1],"free":false,"bounds":[-134.6,-129.8,138.2,120.8],"width":283.58},{"glass":[17.1,78.3],"grin":[21.5,65.7],"hand":[-40.2,76],"stinger":[5.9,148.8],"eye":[-61,-45],"wing":[63.1,-99.1],"wingRoot":[-3,-19.6],"light":-0.15,"hook":[-104.7,39],"claw":[-45.7,73.7],"free":false,"bounds":[-129.8,-150.2,140,148.4],"width":307.56},{"glass":[-3.7,81.2],"grin":[3.6,70],"hand":[-58.8,65.1],"stinger":[-31.6,147],"eye":[-58.2,-48.5],"wing":[94.3,-54.9],"wingRoot":[-2.1,-17.5],"light":0.17,"hook":[-101.8,30.3],"claw":[-53.4,69.8],"free":false,"bounds":[-129.2,-138.8,154.4,146],"width":315.95},{"glass":[19.5,85.8],"grin":[22.5,72.8],"hand":[-37.8,89.5],"stinger":[15.7,157.1],"eye":[-42.8,-58.9],"wing":[87.9,-67],"wingRoot":[-1.4,-14.9],"light":-0.55,"hook":[-124.2,1.9],"claw":[-76.9,58.6],"free":false,"bounds":[-135.8,-125.6,147.2,156.8],"width":320.75},{"glass":[54.3,55.5],"grin":[52.4,42.3],"hand":[2.1,79.5],"stinger":[76.3,123.4],"eye":[-70.5,-25.7],"wing":[81.5,-78.3],"wingRoot":[-6.9,-24.7],"light":-0.45,"hook":[-95.7,64.1],"claw":[-23.3,80.6],"free":false,"bounds":[-130.4,-135.8,136.4,123.8],"width":279.98},{"glass":[30.7,77.6],"grin":[32.6,64.5],"hand":[-26,86.3],"stinger":[33.1,149.1],"eye":[-55.1,-50.6],"wing":[77.5,-84.2],"wingRoot":[-2.6,-18.8],"light":0.19,"hook":[-130.2,1],"claw":[-109.6,29.4],"free":false,"bounds":[-134.6,-130.4,140,149],"width":305.16},{"glass":[39.6,74.8],"grin":[39.8,61.5],"hand":[-15.7,90.4],"stinger":[50.7,145.4],"eye":[-55.4,-50.4],"wing":[62.1,-99.4],"wingRoot":[-2.6,-18.8],"light":0.26,"hook":[-130.1,-6.7],"claw":[-115.9,10.3],"free":false,"bounds":[-133.4,-151.4,134,145.4],"width":309.95},{"glass":[69,43.7],"grin":[64,31.3],"hand":[24.2,79.6],"stinger":[106.8,104.3],"eye":[-70.7,-24.8],"wing":[54.7,-107.7],"wingRoot":[-7.2,-24.9],"light":0.15,"hook":[-95.7,64.9],"claw":[-21.6,80.7],"free":false,"bounds":[-130.4,-161,134,104.6],"width":329.14},{"glass":[64,43.9],"grin":[60.1,31.2],"hand":[16.2,75.8],"stinger":[96.3,107.6],"eye":[-71.5,-20.2],"wing":[78.6,-81.2],"wingRoot":[-8.8,-26.1],"light":-0.61,"hook":[-62,74.3],"claw":[-14.2,81.5],"free":false,"bounds":[-131,-132.2,132.8,107.6],"width":272.78},{"glass":[73.8,30.1],"grin":[67.6,18.4],"hand":[33,70.5],"stinger":[117.8,86.5],"eye":[-72.3,-11.5],"wing":[73.1,-88.1],"wingRoot":[-10.3,-27],"light":-0.93,"hook":[-46.5,75.3],"claw":[15.5,69.9],"free":false,"bounds":[-130.4,-129.8,130.4,87.2],"width":267.99},{"glass":[14.4,81],"grin":[19,68.4],"hand":[-42.9,77.7],"stinger":[1.9,151.3],"eye":[-56.3,-50.1],"wing":[62.4,-98.9],"wingRoot":[-2.4,-18.3],"light":-0.65,"hook":[-130.5,-0.8],"claw":[-109.9,28.6],"free":false,"bounds":[-135.2,-150.8,132.8,150.8],"width":308.76},{"glass":[64.8,54.5],"grin":[60.4,41.9],"hand":[18.2,88],"stinger":[99.4,117.1],"eye":[-63.9,-40.3],"wing":[57.5,-104.7],"wingRoot":[-4.4,-21.9],"light":0.29,"hook":[-122.5,30.6],"claw":[-104.3,39.8],"free":false,"bounds":[-132.2,-158,129.8,117.2],"width":323.14}],[{"glass":[67,61.5],"grin":[-2.7,70.2],"hand":[-14,86.6],"stinger":[44.4,141.6],"eye":[-46.4,-53.1],"wing":[81,-75.3],"wingRoot":[6.2,-19.1],"light":0,"hook":[-123.9,10.9],"claw":[-97.9,44.4],"free":false,"bounds":[-126.8,-132.2,138.8,141.2],"width":289.57},{"glass":[73.8,55.2],"grin":[5.3,71.1],"hand":[-4.2,88.7],"stinger":[59.6,137.3],"eye":[-47.9,-51.6],"wing":[62.3,-94.1],"wingRoot":[5.9,-19.5],"light":0,"hook":[-123.8,12.4],"claw":[-95.9,47.6],"free":false,"bounds":[-126.2,-163.4,129.2,140.6],"width":333.94},{"glass":[63.5,64.4],"grin":[-6.6,69.4],"hand":[-18.8,85.2],"stinger":[36.7,143.2],"eye":[-45.1,-54.3],"wing":[92.5,-55.3],"wingRoot":[6.4,-18.9],"light":0,"hook":[-124.2,8.8],"claw":[-103.4,35.4],"free":false,"bounds":[-129.8,-131.6,162.2,143],"width":331.54},{"glass":[58.7,67.3],"grin":[-11.5,67.4],"hand":[-24.8,82.3],"stinger":[26.5,144.1],"eye":[-46.2,-53.2],"wing":[78.1,-78.9],"wingRoot":[6.4,-18.9],"light":0.07,"hook":[-125.2,4.5],"claw":[-101.2,39.2],"free":false,"bounds":[-137,-137,138.8,144.2],"width":295.57},{"glass":[68.8,61.1],"grin":[-0.5,72.1],"hand":[-11.3,89],"stinger":[49,141.9],"eye":[-42.9,-56.2],"wing":[61.8,-94],"wingRoot":[6.6,-18.5],"light":0,"hook":[-124.2,7.2],"claw":[-95.6,46.5],"free":false,"bounds":[-126.8,-164,128.6,141.8],"width":335.13},{"glass":[66.4,64.8],"grin":[-3.1,74.7],"hand":[-14.1,91.3],"stinger":[45.2,145.3],"eye":[-39.4,-58.7],"wing":[66.5,-89.5],"wingRoot":[7.5,-16.9],"light":-0.38,"hook":[-115.1,15.9],"claw":[-87.3,52.9],"free":false,"bounds":[-126.2,-157.4,140,145.4],"width":321.95},{"glass":[68.1,62.7],"grin":[-1.2,73.8],"hand":[-12,90.6],"stinger":[48.3,143.6],"eye":[-39,-59.1],"wing":[83.9,-71.1],"wingRoot":[7.2,-17.6],"light":-0.62,"hook":[-120.6,11.4],"claw":[-85,56.2],"free":false,"bounds":[-126.8,-128.6,143.6,143.6],"width":294.37},{"glass":[48.1,73.5],"grin":[-21.4,63.8],"hand":[-36.6,76.7],"stinger":[5.5,145],"eye":[-41.1,-57.5],"wing":[93.6,-53.1],"wingRoot":[6.8,-18.2],"light":0.21,"hook":[-126.1,-12.4],"claw":[-112.8,6.9],"free":false,"bounds":[-150.2,-128.6,163.4,145.4],"width":333.94},{"glass":[25.7,80.5],"grin":[-38.5,52],"hand":[-56.7,60.2],"stinger":[-35,137.5],"eye":[-41.3,-57.3],"wing":[78,-78.6],"wingRoot":[7.3,-17.3],"light":0.44,"hook":[-125.4,-22.5],"claw":[-113.3,3.7],"free":false,"bounds":[-167,-137.6,136.4,137.6],"width":341.13},{"glass":[3.9,81.4],"grin":[-50.8,37.3],"hand":[-70.5,40.6],"stinger":[-69.5,120.8],"eye":[-37.7,-59.9],"wing":[70.4,-85.8],"wingRoot":[7.7,-16.4],"light":0.86,"hook":[-122.7,-35.9],"claw":[-113.9,-15.4],"free":false,"bounds":[-171.2,-151.4,138.8,133.4],"width":349.52},{"glass":[60.6,64],"grin":[-9.6,65.3],"hand":[-22.6,80.5],"stinger":[29.7,141.3],"eye":[-50.7,-48.4],"wing":[84.9,-69.5],"wingRoot":[5.4,-20.1],"light":0.17,"hook":[-120.1,24.3],"claw":[-96.3,47.7],"free":false,"bounds":[-134.6,-133.4,147.2,141.2],"width":301.56},{"glass":[75,53.4],"grin":[6.9,70.5],"hand":[-2.4,88.2],"stinger":[62.3,135.7],"eye":[-48.7,-50.7],"wing":[39.3,-107.2],"wingRoot":[5.6,-19.9],"light":0.06,"hook":[-124.1,12.3],"claw":[-106.4,29.8],"free":false,"bounds":[-126.2,-185,123.8,141.8],"width":377.1},{"glass":[52,71.8],"grin":[-18,65.8],"hand":[-32.5,79.5],"stinger":[13.2,145.5],"eye":[-43,-56.1],"wing":[99.2,-32.7],"wingRoot":[6.8,-18.2],"light":0.14,"hook":[-126.3,-7.9],"claw":[-111.1,15.4],"free":false,"bounds":[-146,-132.2,176,145.4],"width":359.12},{"glass":[67.9,61.5],"grin":[-1.7,71.4],"hand":[-12.7,88],"stinger":[46.6,142],"eye":[-43.4,-55.8],"wing":[41.7,-105.3],"wingRoot":[6.5,-18.7],"light":0.02,"hook":[-126,-9.9],"claw":[-112.6,7.8],"free":false,"bounds":[-124.4,-182.6,117.8,141.8],"width":372.31},{"glass":[70.2,55.8],"grin":[0.8,66.9],"hand":[-9.9,83.7],"stinger":[50.3,136.7],"eye":[-51,-48.1],"wing":[95.6,-43.3],"wingRoot":[4.7,-20.9],"light":0.12,"hook":[-122.2,20.8],"claw":[-101.1,40.9],"free":false,"bounds":[-125,-129.8,170,136.4],"width":347.13},{"glass":[68.5,59.3],"grin":[-1,69.2],"hand":[-12,85.8],"stinger":[47.3,139.9],"eye":[-46.9,-52.6],"wing":[80.6,-75.9],"wingRoot":[5.8,-19.7],"light":0.21,"hook":[-124.8,8.5],"claw":[-108.1,25.3],"free":false,"bounds":[-125.6,-131,138.2,140],"width":287.17},{"glass":[86.4,37.9],"grin":[23.3,68.8],"hand":[17.9,88],"stinger":[91,121.1],"eye":[-51.7,-47.3],"wing":[36.7,-108.9],"wingRoot":[4.6,-21],"light":-0.19,"hook":[-89.9,56.2],"claw":[-9.8,81],"free":false,"bounds":[-118.4,-186.8,133.4,159.8],"width":380.7},{"glass":[74.4,55.6],"grin":[6.3,72.7],"hand":[-3,90.3],"stinger":[61.7,137.9],"eye":[-45.4,-54],"wing":[74.9,-82.6],"wingRoot":[6.4,-18.9],"light":0.13,"hook":[-123.5,-20.8],"claw":[-61.1,72.9],"free":false,"bounds":[-120.8,-143.6,126.8,143.6],"width":294.37},{"glass":[78.3,49.1],"grin":[11.1,69.7],"hand":[2.8,87.9],"stinger":[69.9,131.9],"eye":[-49.4,-49.9],"wing":[81.8,-74],"wingRoot":[5.1,-20.5],"light":0.12,"hook":[-124,12.4],"claw":[-112,4.4],"free":false,"bounds":[-125,-129.2,141.8,146],"width":299.16},{"glass":[90.9,27.6],"grin":[31.4,64.9],"hand":[28.1,84.5],"stinger":[104.3,109.8],"eye":[-56.6,-40],"wing":[41.4,-107.6],"wingRoot":[3.2,-22.2],"light":0.06,"hook":[-98.8,58.3],"claw":[-92.1,54.8],"free":false,"bounds":[-118.4,-184.4,137,164],"width":375.9},{"glass":[43.5,76.6],"grin":[-25.5,63.3],"hand":[-41.3,75.4],"stinger":[-2.8,145.8],"eye":[-39.1,-59],"wing":[79,-77.3],"wingRoot":[7.3,-17.3],"light":0.25,"hook":[-126,-19],"claw":[-107.1,25.8],"free":true,"bounds":[-124.4,-135.8,136.4,146],"width":299.16},{"glass":[29.7,80.3],"grin":[-36,55.3],"hand":[-53.7,64.4],"stinger":[-28,140.5],"eye":[-40.5,-57.9],"wing":[68.9,-87.6],"wingRoot":[7.4,-17.1],"light":0.48,"hook":[-124.1,-28.9],"claw":[-114,-5.4],"free":true,"bounds":[-122,-153.8,135.2,140.6],"width":314.75},{"glass":[69.9,61.7],"grin":[1,75.2],"hand":[-9.2,92.4],"stinger":[52.9,143.3],"eye":[-39.3,-58.9],"wing":[72.5,-84.3],"wingRoot":[7.4,-17.1],"light":-0.22,"hook":[-119.6,10.5],"claw":[-80.6,58.9],"free":false,"bounds":[-126.8,-147.8,130.4,143],"width":302.76},{"glass":[43.1,77.4],"grin":[-25.9,64.1],"hand":[-41.7,76.2],"stinger":[-3.2,146.6],"eye":[-38.4,-59.5],"wing":[96,-47.2],"wingRoot":[7.5,-16.9],"light":0.12,"hook":[-124.5,-28.4],"claw":[-114.1,-7.3],"free":true,"bounds":[-122,-131.6,168.2,146.6],"width":343.53},{"glass":[24.1,81],"grin":[-39.6,51.4],"hand":[-57.9,59.3],"stinger":[-37.6,137],"eye":[-39.6,-58.6],"wing":[66.4,-89.7],"wingRoot":[7.4,-17.1],"light":0.27,"hook":[-126,-19.3],"claw":[-113.7,0.4],"free":true,"bounds":[-124.4,-157.4,134,137],"width":321.95},{"glass":[30.2,79.1],"grin":[-35.4,54],"hand":[-53.1,63.2],"stinger":[-27.4,139.2],"eye":[-40.5,-58.1],"wing":[93.2,-54.2],"wingRoot":[7,-17.8],"light":0.19,"hook":[-125.3,-20.9],"claw":[-112.5,8.8],"free":true,"bounds":[-123.2,-130.4,162.8,139.4],"width":332.74},{"glass":[35.7,80.5],"grin":[-31.9,61.3],"hand":[-48.7,72],"stinger":[-16.5,145.5],"eye":[-34.8,-61.7],"wing":[81.6,-73.6],"wingRoot":[7.8,-16.2],"light":0.43,"hook":[-125.8,-20.7],"claw":[-111.2,12.7],"free":true,"bounds":[-125,-129.8,138.8,146],"width":299.16},{"glass":[54.2,71.4],"grin":[-16,67.8],"hand":[-30,82],"stinger":[18,146.4],"eye":[-41.4,-57.3],"wing":[86.5,-67.2],"wingRoot":[7,-17.8],"light":0.38,"hook":[-123.7,5.3],"claw":[-95,46.3],"free":true,"bounds":[-127.4,-131.6,149,146.6],"width":305.16},{"glass":[83.8,42.2],"grin":[19.1,69.8],"hand":[12.8,88.7],"stinger":[84.1,125.5],"eye":[-50.9,-48.2],"wing":[50.4,-102.4],"wingRoot":[4.9,-20.7],"light":-0.47,"hook":[-120.8,24.7],"claw":[-76.2,67.9],"free":false,"bounds":[-125,-176.6,131,156.2],"width":360.31},{"glass":[40.3,75.8],"grin":[-27.8,58.9],"hand":[-44.3,70.1],"stinger":[-9.5,142.5],"eye":[-41.6,-57.1],"wing":[64.4,-92.1],"wingRoot":[6.6,-18.5],"light":0.51,"hook":[-126.2,-5],"claw":[-109.8,20],"free":false,"bounds":[-157.4,-160.4,129.8,142.4],"width":327.94},{"glass":[51,71.5],"grin":[-18.8,64.3],"hand":[-33.6,77.8],"stinger":[10.9,144.5],"eye":[-42.7,-56.3],"wing":[85.9,-68.1],"wingRoot":[6.5,-18.7],"light":0.68,"hook":[-121.2,15.9],"claw":[-94.6,48.1],"free":false,"bounds":[-146.6,-129.2,148.4,144.8],"width":303.96},{"glass":[82.2,36.8],"grin":[16.6,62],"hand":[9.6,80.7],"stinger":[79.6,120],"eye":[-59.2,-34.9],"wing":[13.1,-116.2],"wingRoot":[1.5,-23.4],"light":-0.04,"hook":[-89.1,70.1],"claw":[-14.5,88.2],"free":false,"bounds":[-116,-196.3,129.8,144.8],"width":399.88},{"glass":[-4.8,80.4],"grin":[-54.6,30.8],"hand":[-74.5,32],"stinger":[-81.9,111.9],"eye":[-33.9,-62.2],"wing":[83.7,-70.8],"wingRoot":[7.9,-15.9],"light":0.22,"hook":[-124.4,-31.5],"claw":[-114.2,-12],"free":false,"bounds":[-169.4,-129.2,142.4,130.4],"width":345.93},{"glass":[-26.9,73.9],"grin":[-61.1,12.5],"hand":[-80.5,8.1],"stinger":[-109.7,82.9],"eye":[-27.6,-65.2],"wing":[79.1,-75.7],"wingRoot":[8.4,-14.5],"light":0.45,"hook":[-122.8,-39.6],"claw":[-114,-17.6],"free":false,"bounds":[-156.8,-135.2,134,119.6],"width":320.75},{"glass":[44.2,74.9],"grin":[-24.8,61.6],"hand":[-40.6,73.7],"stinger":[-2.1,144.2],"eye":[-45.3,-53.8],"wing":[63.2,-92.8],"wingRoot":[6.8,-18.2],"light":-0.15,"hook":[-105.7,32.4],"claw":[-53.2,74.3],"free":false,"bounds":[-153.8,-162.2,135.8,144.2],"width":331.54},{"glass":[23.5,82.2],"grin":[-40.3,52.6],"hand":[-58.6,60.5],"stinger":[-38.2,138.2],"eye":[-41.2,-56.6],"wing":[93.2,-54.3],"wingRoot":[7.7,-16.4],"light":0.17,"hook":[-100.9,25.6],"claw":[-60.5,68.5],"free":false,"bounds":[-168.2,-138.2,162.2,138.2],"width":343.53},{"glass":[48.2,78.4],"grin":[-21.8,72.4],"hand":[-36.3,86.1],"stinger":[9.4,152.1],"eye":[-23.9,-66.3],"wing":[87,-65],"wingRoot":[8.4,-14.2],"light":-0.55,"hook":[-121.3,-12.8],"claw":[-83,51.7],"free":false,"bounds":[-149.6,-122,148.4,152],"width":311.15},{"glass":[77.7,45.2],"grin":[10.2,64.6],"hand":[1.6,82.6],"stinger":[67.9,127.9],"eye":[-58.9,-35.1],"wing":[80.7,-74.6],"wingRoot":[3,-22.4],"light":-0.45,"hook":[-101.2,57.3],"claw":[-30.9,86.3],"free":false,"bounds":[-119,-138.8,141.2,139.4],"width":289.57},{"glass":[57.7,69.8],"grin":[-12.5,69.9],"hand":[-25.8,84.9],"stinger":[25.5,146.6],"eye":[-38.6,-59.3],"wing":[76.8,-80],"wingRoot":[7.2,-17.6],"light":0.19,"hook":[-125.6,-20.4],"claw":[-111.3,14],"free":false,"bounds":[-138.2,-140,136.4,146.6],"width":300.36},{"glass":[65.9,64.4],"grin":[-3.8,73.1],"hand":[-15.1,89.5],"stinger":[43.3,144.6],"eye":[-39,-59.1],"wing":[62.3,-93.2],"wingRoot":[7.2,-17.6],"light":0.26,"hook":[-123.1,-29.8],"claw":[-113.9,-7.4],"free":false,"bounds":[-126.8,-162.8,130.4,144.8],"width":332.74},{"glass":[89.6,29.1],"grin":[28.8,64.3],"hand":[24.8,83.9],"stinger":[100,111.7],"eye":[-59.3,-34.1],"wing":[55.3,-100],"wingRoot":[2.8,-22.5],"light":0.15,"hook":[-101.4,57.8],"claw":[-29.2,86.7],"free":false,"bounds":[-118.4,-171.2,135.2,161],"width":349.52},{"glass":[85.5,31.9],"grin":[21.9,61.6],"hand":[16.2,80.8],"stinger":[88.7,115.1],"eye":[-61.3,-29.4],"wing":[78,-77],"wingRoot":[1.3,-23.5],"light":-0.61,"hook":[-63.8,76.9],"claw":[-21.4,89.2],"free":false,"bounds":[-117.2,-136.4,137.6,150.8],"width":308.76},{"glass":[92.6,15.8],"grin":[35.8,57.2],"hand":[33.9,77.1],"stinger":[111.6,96.9],"eye":[-63.2,-20.3],"wing":[72.7,-82.9],"wingRoot":[-0.1,-24.2],"light":-0.93,"hook":[-45.7,80.5],"claw":[12.4,83.1],"free":false,"bounds":[-116.6,-140,140,161.6],"width":330.34},{"glass":[41.9,77.4],"grin":[-26.8,62.9],"hand":[-42.8,74.8],"stinger":[-5.6,145.8],"eye":[-39.6,-58.6],"wing":[62.5,-92.7],"wingRoot":[7.4,-17.1],"light":-0.65,"hook":[-125.7,-22],"claw":[-111.4,13.1],"free":true,"bounds":[-123.8,-162.8,129.2,146],"width":332.74},{"glass":[86.7,39],"grin":[24.2,70.9],"hand":[19.2,90.2],"stinger":[92.9,122],"eye":[-49.7,-49.7],"wing":[57.9,-97.6],"wingRoot":[5.4,-20.1],"light":0.29,"hook":[-123.9,13.5],"claw":[-107.8,26.1],"free":true,"bounds":[-125.6,-168.8,133.4,121.4],"width":344.73}]];
const names=["Hover","Rise","Downbeat","Follow","Listen","Gather","Faint","Spark","Raise lantern","Beacon","Settle","Wing lift","Wing snap","Wings high","Wings level","Shake","Coil","Draw hooks","Slash high","Slash down","Uppercut","Rip","Curl","Unseal","Reach","Grip","Pull","Reel in","Feint","Glint","Feed","Swoop","Stinger","Hammer","Cover","Brace","Jolt","Droop","Mend","Salute","Bow","Falter","Dark","Eclipse","Pierce"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Wickid hovers, testing the air with its antennae.',''],
 ['physical','Hook Slash','slash',1,20,100,5,1,'A hooked swipe opens the attack. Radiant follows with its shadow claw.','LR'],
 ['energy','Lantern Flash','flash',1,-35,95,5,1,'One bright burst from the lantern has a 25% chance to blind.','P'],
 ['jab','Quick Jab','slash',0,5,100,5,.60,'A quick thrust with the leading hook takes priority.','L'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'Wickid swings its heavy lantern down late in the turn.','D'],
 ['breaker','Rift Breaker','slash',1,-55,90,5,1.55,'A pointed shadow pierces the target’s defences.','B'],
 ['spark','Signal Tap','slash',5,30,100,5,.65,'A glancing hook flick restores 30 Signal.','L'],
 ['wave','Energy Ripple','rattle',10,10,95,5,.55,'A ripple from the wings restores 10 Signal.','P'],
 ['cleave','Wing Rattle','rattle',15,-15,100,20,1.2,'Three beats of Wickid’s wings send out a concussive wave.','PPP'],
 ['dash','Flash Strike','slash',20,-20,95,5,1.10,'Wickid darts forward with a rising hook. This strike takes priority.','U'],
 ['breach','Guard Split','slash',30,-25,100,5,1.05,'Two hooks sweep apart to split the opposing guard.','B'],
 ['rush','Pulse Rush','rattle',40,-40,90,5,.85,'Two fast pulses from the wings take priority.','PP'],
 ['special','False Beacon','lure',50,0,0,0,1.05,'A decoy lantern draws the target in and drains up to 30 Signal.','P'],
 ['burst','Shadow Snare','grab',60,-55,85,10,1.23,'Drain up to 12 Signal with a shadow bind or Radiant’s grasping claw.','G'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'Wickid dives stinger first, scattering fragments of light.','D'],
 ['surge','Lights Out','surge',0,0,0,0,1.9,'A flash, a slash and a shadow grab steal up to 25 Signal.','PLG'],
 ['guard','Guard','guard',0,30,0,0,0,'Wickid folds its hooks over the lantern to absorb a blow.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'The lantern swings back as Wickid reels.',''],
 ['heal','Healing','heal',0,0,0,0,0,'The lantern warms as Wickid recovers HP.',''],
 ['win','Victory','win',0,0,0,0,0,'Wickid loops upward and tips its lantern in a bow.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The glow fades as Wickid settles on the ground.',''],
 ['role','Signal Jam','jam',0,-40,0,0,.85,'Drains up to 35 Signal and can block specials for two actions.','P']
];

const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Disruptor role'];
const timings={1:[0,232],8:[0,122,244],11:[0,210],15:[0,260,570]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2312,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=[16].includes(i),land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],13:['Resonance Burst'],8:['Razor Arc']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const sizeOf=(r,k)=>anchors[+r][k].width;
const mint=['#d1ffe8','#47fcd3','#1089aa'],sky=['#d1fcff','#65dfff','#4274e7'],gold=['#fff2ad','#ffba48','#ee6541'],whitecap='#f4ffff';
function place(c,x,y,a,angle,size,fn) {
 if(a<.002||size<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.globalAlpha*=clamp(a);fn();c.restore();
}
function point(c,pts,color,stroke=0){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c[j?'lineTo':'moveTo'](pts[j],pts[j+1]);
 c.closePath();
 if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function oval(c,x,y,w,h,col,st=0,rot=0){
 if(w<.01||h<.01)return;
 c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);
 if(st){c.strokeStyle=col;c.lineWidth=st;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,color,opacity='99'){
 if(r<=0)return;
 const t=c.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,color+opacity);t.addColorStop(1,color+'00');
 c.fillStyle=t;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,a,rad,col,r=0){
 place(c,x,y,a,r,rad,()=>{
  point(c,[-1,0,-.19,-.19,0,-1.4,.19,-.19,1,0,.19,.19,0,1.4,-.19,.19],col);
  point(c,[-.75,0,-.11,-.11,0,-1.2,.11,-.11,.75,0,.11,.11,0,1.2,-.11,.11],white)
 })
}
function lines(c,x,y,t,col,n=1){
 if(!t)return;
 place(c,x,y,t,0,1,()=>{
  for(let j=0;j<8;j++){
   let dy=(j-3.5)*29,b=(95+100*random(j+22))*n;
   const grad=c.createLinearGradient(-b,0,0,0);grad.addColorStop(0,col[1]+'00');grad.addColorStop(1,(j%2?col[1]:white)+'af');
   point(c,[-12,dy+1,-b,dy+6,-12,dy+7,26,dy+4],grad)
  }
 })
}
function mend(c,x,y,a,t){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   oval(c,0,119,111,23,'#72ffdb',3);
   for(let j=0;j<8;j++){
    const p=(t/840+j/8)%1,dy=122-p*243,dx=(j%2?1:-1)*(46+85*random(j+26));
    place(c,dx,dy,Math.sin(Math.PI*p),0,.75+.4*random(j),()=>{
     halo(c,0,0,25,'#2cedb0');
     point(c,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3], '#acffe3')
    })
   }
 })
}


const mix=(x,y,v)=>x+(y-x)*v;
function line(c,p,colour,w){
 c.lineWidth=w;c.strokeStyle=colour;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(...p[0]);
 for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.stroke()
}
function gather(c,x,y,t,a,col,n=1){
 place(c,x,y,a,0,n,()=>{
   halo(c,0,0,66,col[1]);oval(c,0,0,18,18,col[0]+'a2');star(c,0,0,.95,17,col[0],t/316);
   for(let j=0;j<8;j++){
    const u=(t/550+j/8)%1,z=j*2.4+t/500,r=87-66*u;
    star(c,r*Math.cos(z),r*Math.sin(z),Math.sin(u*Math.PI),6,col[0],z)
   }
 })
}
function burst(c,x,y,t,col,size=1){
 if(t<0||t>327)return;
 const v=t/327,p=1-(1-v)**3;
 place(c,x,y,1-ease(v,.42,1),0,size,()=>{
   halo(c,0,0,95*(1-v),col[1]);star(c,0,0,1-clamp(3*v),48-97*v,col[0],.53);
   if(v<.8)oval(c,0,0,15+92*p,15+87*p,col[0],3*(1-v));
   for(let i=0;i<14;i++){
    let b=2.398*i,r=25+(58+random(i+35)*53)*p;
    let u=r*Math.cos(b),w=r*Math.sin(b)*.81+40*v*v;
    if(i%3===0)star(c,u,w,1-v,9,col[0],b+t/130);
    else place(c,u,w,1,b+.26*v,1-v*.76,()=>{
     point(c,[-11,0,9,-5,30,0,7,5],col[1]);point(c,[-9,0,7,-2,27,0,7,2],white)
    })
   }
 })
}
// Shape-preserving cubic timing, using the preceding and following key velocities.
function track(t,keys){
 let j=0;while(j<keys.length-2&&t>keys[j+1][0])j++;
 const a=keys[j],b=keys[j+1],h=b[0]-a[0],u=clamp((t-a[0])/h);
 return a.slice(1).map((v,k)=>{
  let i=k+1;
  function slope(p){
    if(!p||p===keys.length-1)return 0;
    const [l,s,r]=[keys[p-1],keys[p],keys[p+1]];
    const x=(s[i]-l[i])/(s[0]-l[0]),y=(r[i]-s[i])/(r[0]-s[0]);
    return x*y<=0?0:2*x*y/(x+y);
  }
  return v+(b[i]-v)*u*u*(3-2*u)+h*u*(1-u)*((1-u)*slope(j)-u*slope(j+1))
 })
}

const jade=['#dcfff8','#54efb8','#008975'],amber=['#fff6c8','#ffb933','#d05a21'],red=['#fff1bd','#ff8652','#e63929'],steel=['#f6ffff','#aee6ff','#6386db'];
const {PI,sin,cos}=Math;
function dust(c,x,t,p,n=1,d=1){
 if(t<0||t>=465)return;
 let u=t/465,b=1-(1-u)**3;
 place(c,x,521,1-ease(u,.27,1),0,n,()=>{
  for(let j=0;j<9;j++){
   const k=random(j+41),dx=-d*(22+111*k)*b,v=5+(5+12*random(j+3))*(1-u);
   const y=-6-4*u*(1-u)*(8+24*random(j+63));
   point(c,[dx-1.28*v,y+6,dx-.8*v,y-.4*v,dx+.2*v,y-.71*v,dx+1.04*v,y+.1*v,dx+1.2*v,y+7],p[1]+'42');
   point(c,[dx,y-8,dx+16*d,y-6,dx+8*d,y-4],p[0]+'ab')
  }
  oval(c,-59*d*b,0,21+83*b,5,p[1]+'32')
 })
}
function shock(c,x,t,p,n=1){
 if(t<0||t>416)return;
 let u=t/416,b=1-(1-u)**3;
 place(c,x,517,1-ease(u,.15,1),0,n,()=>{
  oval(c,0,0,15+142*b,4+25*b,p[1],3*(1-u));oval(c,0,0,11+111*b,4+18*b,p[0],2*(1-u));
  for(let j=0;j<10;j++){
   const z=j*2.4,d=40+random(j+2)*88;
   const dx=cos(z)*d*b,dy=sin(z)*17*b-4*u*(1-u)*(29+random(j+1)*55);
   place(c,dx,dy,1,z+u*2,1-u,()=>point(c,[-5,0,1,-14,5,4,0,9],p[j%2]))
  }
 })
}
// A narrow fan of light expands from the glass. There is no full-screen flash.
function beacon(c,x,y,t,p,n=1){
 if(t<-213||t>698)return;
 const q=pulse(t,-125,-24,41,276),m=pulse(t,-194,-20,32,345);
 const dx=807-x,dy=352-y;
 place(c,x,y,q,Math.atan2(dy,dx),1,()=>{
  const d=Math.hypot(dx,dy)*ease(t,-127,-12),w=99*n;
  if(d<1)return;
  const g=gradient(c,0,0,d+110,0,'#fffbe3','#ffd3539c','#ffa51e54','#ffdd6f00');
  point(c,[0,-16,d+109,-w*1.27,d+109,w*1.27,0,16],g);
  for(let j=-2;j<=2;j++){
    let a=j*w*.4;
    point(c,[0,j*3-3,d,a-21,d+75,a*1.16,d,a+5,0,j*3+3],gradient(c,0,0,d+70,0,'#fffbce','#fff9bc87','#fff4c000'))
  }
 });
 place(c,x,y,m,t*.0015,1,()=>{
   halo(c,0,0,120,amber[1],'ee');
   for(let j=0;j<12;j++){
    c.rotate(PI/6);const d=(j%2?53:101)*(.62+.38*q);
    point(c,[-13,0,1,-d,13,0],j%2?p[0]:amber[0]);
   }
   star(c,0,0,1,67,white,-.45)
 });
 burst(c,800,357,t,gold,n);
 place(c,802,322,pulse(t,64,158,430,659),0,.94,()=>{
   halo(c,0,0,84,gold[1]);oval(c,0,0,67,43,'#291831cf');
   const d=(1-ease(t,77,195))*24;
   shape(c,[[-49,-9],[0,19-2*d,49,-9],[0,41+2*d,-49,-9]],amber[0]);
   for(let j=-1;j<=1;j++)line(c,[[j*27,13-j*j*8],[j*34,25-j*j*9]],gold[1],5);
   if(d>2)oval(c,0,5,9,d*.76,ink);star(c,55,-25,.88,18,amber[0],.3)
 })
}
function vibration(c,x,y,t,p,size){
 if(t< -286||t>244)return;
 const v=ease(t,-286,80),q=pulse(t,-286,-167,4,230),h=mix(y,368,v);
 place(c,mix(x,845,v),h,q,0,size*(.53+.59*v),()=>{
   halo(c,-4,0,102,p[1],'6a');
   for(let j=0;j<3;j++){
    let a=85+j*18,b=41+j*14;
    place(c,34-j*35,0,1-j*.2,0,1,()=>{
     shape(c,[[-32,-a],[b+18,-a*.65,b+18,a*.65,-32,a],[b-12,a*.48,b-12,-a*.48,-32,-a]],p[1]+'a6');
     shape(c,[[-32,-a],[b+19,-a*.65,b+19,a*.65,-32,a],[b+9,a*.52,b+9,-a*.52,-32,-a]],p[0])
    })
   }
   for(let j=-3;j<=3;j++){
    const q=33-j*j*5;
    point(c,[q-113,j*15,q,j*15-3,q+6,j*15,q,j*15+3],p[0]+'b2')
   }
 });
 burst(c,794,359,t,p,.68*size)
}
function cut(c,t,x,y,ang,p,n=2,size=1,shade=false){
 if(t<-103||t>301)return;
 const q=pulse(t,-103,-5,34,266),v=ease(t,-116,122);
 place(c,x,y,q,ang,size*(.57+.48*ease(t,-96,16)),()=>{
  for(let j=0;j<n;j++){
   place(c,(v-.5)*90-j*11,(j-(n-1)/2)*27,1-j*.06,-j*.065,1-j*.096,()=>{
     shape(c,[[-191,8],[-59,-42,64,-33,154,8],[-14,-8,-46,-10,-191,8]],shade?ink:p[2],3,p[1]);
     shape(c,[[-194,8],[-13,-30,71,-16,158,8],[-18,-7,-65,3,-194,8]],p[1]);
     shape(c,[[-172,7],[7,-22,82,-8,158,8],[-3,-9,-44,6,-172,7]],white)
   })
  }
 });
 burst(c,x,y,t,p,.85*size)
}
function grin(c,x,y,f,p,size,z){
 place(c,x,y,f,z,size,()=>{
  halo(c,0,0,110,p[1],'d9');
  oval(c,0,0,64,60,ink);oval(c,0,0,63,59,p[1],2.5);
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    shape(c,[[7,-3],[26,-14,45,-19,49,-33],[41,4,25,6,7,-3]],'#fff099');c.restore()
  }
  point(c,[-48,4,-20,20,-14,13,0,22,13,13,20,20,48,4,25,34,19,27,9,39,0,31,-10,39,-19,27,-26,34],'#ffbf35');
  point(c,[-17,-57,-13,-69,13,-69,17,-57],ink);
  star(c,47,-34,1,12,amber[0])
 })
}
function scramble(c,x,y,t,p){
 const q=pulse(t,-138,-13,223,499);
 place(c,x,y,q,0,1,()=>{
   for(let j=0;j<8;j++){
    const w=(j%2?1:-1)*18*sin(t*.034+j),h=j*21-65;
    point(c,[w-122,h,w+111,h-17,w+65,h-4,w+88,h-4,w-107,h+12],j%2?ink+'d7':p[1]+'ae')
   }
   oval(c,0,0,56,56,ink);oval(c,0,0,55,55,p[1],3);
   for(let j=0;j<4;j++)line(c,[[j*14-22,22],[j*14-22,10-j*13]],p[0],8);
   line(c,[[-48,-39],[43,44]],ink,16);line(c,[[-48,-39],[43,44]],'#ffb641',7)
 })
}

// All geometry is measured in arena units. The rear fingers are painted below
// the target. The palm, thumb and highlights are painted over it.
const violet=['#fff1ff','#ec9aff','#883cde'],aqua=['#dffffb','#73f8f2','#00a8d5'],ink='#110c23';
function shape(c,pts,paint,border=0,outline=ink){
 c.beginPath();let open=false;for(const p of pts){
  if(p.length===2)c[open?'lineTo':'moveTo'](...p);
  if(p.length===4)c.quadraticCurveTo(...p);
  if(p.length===6)c.bezierCurveTo(...p);
  open=true
 }
 c.closePath();c.fillStyle=paint;c.fill();
 if(border){c.lineWidth=border;c.strokeStyle=outline;c.lineJoin='round';c.stroke()}
}
function gradient(c,x,y,X,Y,...arr){const g=c.createLinearGradient(x,y,X,Y);arr.forEach((s,i)=>g.addColorStop(i/(arr.length-1),s));return g}
function digit(c,x,y,z,len,curl,dir,number){
 c.save();c.translate(x,y);c.rotate(z);c.scale(len,dir*len);
 const a=1-curl,u=20-15*curl,b=19+12*curl;
 const dark=gradient(c,-4,-20,15,27,'#e599ff','#763798','#331543','#1c0d2c','#a3497d');
 shape(c,[[-23,14],[-3,-28,37,-24,57,-13],[61,10],[36,6,18,4,2,18],[-17,25]],dark,3);
 shape(c,[[-8,-1],[11,-21,38,-19,54,-12],[18,-13,12,-4,-8,-1]],'#d788f5');
 c.translate(44,-4);c.rotate(.20+1.11*curl);
 shape(c,[[-14,-8],[-6,-27,34,-20,47,-11],[64,-2],[57,17],[41,18,20,6,6,10],[-11,11,-15,4,-14,-8]],dark,3);
 shape(c,[[0,-15],[26,-18,39,-11],[12,-14,-10,2]],'#ebadff');
 c.translate(41,0);c.rotate(.18+curl*.66);
 const nail=gradient(c,18,-18,37,34,'#fffde6','#ffb13e','#aa422d','#59214f','#f98c43','#fff28a');
 shape(c,[[-13,9],[0,-24,22,-19,35,-10],[54,0,59,27,51,44],[38,19,33,8,1,15]],nail,3);
 shape(c,[[6,-11],[37,-24,59,11,51,42],[40,8,9,19,6,-11]],gradient(c,18,-11,46,14,'#965598','#3c204e','#190d28'));
 shape(c,[[2,-12],[20,-19,35,-8],[16,-14,8,-7]],'#fff6ce');c.restore()
}
function claw(c,x,y,X,Y,angle,clench,amount,front,scale=1){
 const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),s=scale*amount;
 if(amount<.01)return;
 if(!front){
   place(c,X,Y,1,angle,s,()=>{
    digit(c,-7,-23,-.53,.96,clench,1,1);
    digit(c,17,24,.46,1.06,clench,-1,1)
   });
   return;
 }
 // A dark tapered arm, with reflected orange on the underside.
 place(c,x,y,1,a,1,()=>{
   const w=26*scale,q=Math.min(1,d/212);
   const fore=gradient(c,0,-w*1.24,0,w*1.78,'#482059','#9053a0','#371841','#180e25','#7d324f','#e07c22');
   const top=-14-15*q;
   shape(c,[[-11,-13],[d*.18,6,d*.27,-w-36*q,d*.51,-w*.82],[d*.82,6,d*.81,-w-12,d+4,-w*s],[d+11,w*s],[d*.77,55*q,d*.75,21,d*.49,w*.88],[d*.32,w*.5,d*.16,w+18*q,-10,14]],fore,2.8);
   shape(c,[[0,-9],[d*.18,6,d*.28,-w-31*q,d*.5,-w*.7],[d*.33,-w+1,d*.22,13,0,-9]],'#d886fe');
   shape(c,[[0,11],[d*.21,w+14*q,d*.31,w*.5,d*.49,w*.88],[d*.33,9,d*.22,w+3*q,0,11]],'#ffbc62');
   shape(c,[[d*.43,-17],[d*.67,13,d*.82,-22,d,-w*s],[d*.71,6,d*.68,11,d*.43,-17]],'#a362b9');
   shape(c,[[d*.52,22],[d*.73,17,d*.85,41*q,d,18*s],[d*.84,29*q,d*.69,9,d*.52,22]],'#ff9f46')
 });
 place(c,X,Y,1,angle,s,()=>{
   const hand=gradient(c,-22,-50,27,44,'#be75d0','#502665','#2c113a','#130e22','#8e335f');
   shape(c,[[-55,25],[-41,3,-41,-14,-26,-33],[-14,-60,10,-49,25,-39],[44,-33,56,-12,49,10],[41,44,17,52,-7,39],[-27,24,-47,31,-55,25]],hand,3);
   shape(c,[[-35,-5],[-25,-56,6,-42,19,-33],[-18,-39,-21,-20,-35,-5]],'#bd75e1');
   digit(c,7,-26,-.70,.82,clench*.84,1,0);
   digit(c,31,-7,-.24,.97,clench,1,1);
   digit(c,1,27,.77,.86,clench*.98,-1,2);
   shape(c,[[-36,21],[-15,7,7,10,13,15],[0,14,-13,24,-36,21]],'#863e7d');
   shape(c,[[-27,25],[-11,30,-7,36],[-29,30]],'#ffb84a')
 })
}
function ribbon(c,pts,w,col,rim,streak){
 const along=[],inside=[];
 for(let j=0;j<pts.length;j++){
  const q=pts[j],r=pts[Math.min(pts.length-1,j+1)],l=pts[Math.max(0,j-1)],a=Math.atan2(r[1]-l[1],r[0]-l[0]);
  let width=(.27+.73*Math.pow(Math.sin(Math.PI*j/pts.length),.49))*w;
  along.push([q[0]-sin(a)*width,q[1]+cos(a)*width]);inside.push([q[0]+sin(a)*width,q[1]-cos(a)*width])
 }
 shape(c,[...along,...inside.reverse()],col,2.2,rim);line(c,along,streak,1.15)
}
function bind(c,x,y,X,Y,t,extend,curl,front,p,n=1){
 if(extend<.01)return;
 let mid=mix(x,X,extend),h=mix(y,Y,extend);
 for(let s of [-1,1]){
  const knots=[];
  for(let j=0;j<=23;j++){
   let k=j/23,b=sin(PI*k);
   knots.push([mix(x,mid,k),mix(y,h,k)+s*(28+30*b)*k+sin(t/113+k*7+s)*23*b+53*b])
  }
  if(!front){
   ribbon(c,knots,12*n,ink,p[2],p[1]);
  }
  const ring=[];
  for(let j=0;j<=23;j++){
   const v=j/23,b=(front?0:PI)+PI*v;
   ring.push([mid+cos(b)*(148-39*curl)*extend*n,h+sin(b)*32+cos(b)*s*41+s*16]);
  }
  if(extend>.72)place(c,0,0,ease(extend,.72,.99),0,1,()=>ribbon(c,ring,13*n,ink,p[2],p[1]))
 }
 if(front){
  for(let j=0;j<3;j++){
   const u=(t/520+j/3)%1;
   if(u>0)star(c,mid+70*cos(u*tau)*n,h+57*sin(u*tau),sin(u*PI)*curl,10,p[0],t/270+j)
  }
 }
}
// Bright wisps break off the enemy meter. Only the surge deposits them.
function drain(c,ax,ay,X,Y,t,p,steal=false,span=574){
 if(t<0||t>span+238)return;
 const q=pulse(t,0,102,span-65,span+171);
 const ix=steal?ax:mix(X,ax,.61),iy=steal?ay:ay+34;
 for(let j=0;j<8;j++){
  const f=clamp((t-j*38)/(span*.78)),z=sin(PI*f);
  if(!z)continue;
  let path=v=>[mix(X,ix,v),mix(Y,iy,v)+sin(v*PI)*(j%2?75:-69)+19*sin(8*v+j)];
  const [x,y]=path(f),angle=Math.atan2(path(f+.02)[1]-y,path(f+.02)[0]-x);
  place(c,x,y,Math.min(1,z*2.8),angle,.79+.25*cos(j),()=>{
    halo(c,0,0,31,p[1]);point(c,[-49,0,-5,-5,-5,5],p[1]+'ad');
    point(c,[-14,0,0,-9,14,0,0,9],p[1]);point(c,[-10,0,0,-5,10,0,0,5],white)
  })
 }
 if(!steal){
  for(let j=0;j<6;j++){
   const f=clamp((t-span*.54-j*27)/346);
   star(c,ix+61*f*cos(j*2),iy+48*f*sin(j*2)-26*f,sin(PI*f),9,p[0],j+f*3)
  }
 }else gather(c,ax,ay,t,pulse(t,span*.48,span*.81,span+.06,span+200),p,.8)
}

// The same timed keys drive the side-by-side film, move viewer and host renderer.
// A sequence of hits on screen resolves as one action in battle.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],t=ms-m.land,a=anchors[+r],p=r?violet:aqua;
 const under=[],above=[];
 let x=300,y=343,k=0,ghost=0,ext=0,clench=0,orient=-.33,tx=704,ty=370,scale=.86;
 const pt=(part,s=1,j=k)=>[x-a[j][part][0]*s,y+a[j][part][1]];
 function choose(keys,clock=ms){k=0;for(let [stamp,j] of keys)if(clock>=stamp)k=j}
 function course(keys,clock=ms){[x,y]=track(clock,keys)}
 const reach=(j,part='hook',to=752)=>to+a[j][part][0];
 const glint=(where,n=18,alpha=1,col=amber)=>{
  above.push((c,im,s)=>{const [u,v]=pt(where,s);
   place(c,u,v,alpha,ms/282,1,()=>{halo(c,0,0,n*2,col[1]);star(c,0,0,1,n,col[0])})})
 };
 const move=(v,n=.84)=>{ghost=.82*v;under.push(c=>lines(c,x-25,y,.69*v,p,n))};
 function flare(time,n=1){
   under.push((c,im,s)=>gather(c,...pt('glass',s),ms,pulse(time,-294,-192,-111,-53),amber,n));
   above.push((c,im,s)=>beacon(c,...pt('glass',s),time,p,n))
 }
 function whip(u,boost=false){
   const e=pulse(u,-176,-4,402,665),c=pulse(u,-16,93,409,554),tug=pulse(u,94,174,366,466);
   ext=e;clench=.77*c;orient=mix(-.28,.035,e)+.06*sin(u*.041)*c;
   tx=733-18*c-9*tug;ty=382-19*c-4*sin(u*.046)*c;scale=(boost?.94:.87)+.06*c;
   if(!r){
    for(let front of [false,true])(front?above:under).push((g,im,s)=>bind(g,...pt('grin',s),802-33*c,365-14*c,u+267,e,c,front,p,boost?1.06:.94))
   }
   above.push((g,im,s)=>{
     burst(g,790,373,u,p,.66);
     drain(g,...pt('glass',s),767,365,u-(boost?121:95),boost?amber:p,boost,boost?502:542)
   })
 }
 function slash(u,rad=false,up=false){
   ext=pulse(u,-122,3,51,209);orient=-.22+.74*ease(u,-70,79)*(up?-1:1);
   ty=(up?446:309)+(up?-138:138)*ease(u,-96,81);tx=707;
   above.push(c=>cut(c,u,791,355,up?-.74:.71,rad?violet:amber,rad?3:2,1,rad))
 }
 const idle=()=>{const b=(ms%1050+1050)%1050;
  y=343-8*sin(b*tau/1050);x=300+3*sin(b*tau/1050);
  choose([[0,0],[106,1],[202,2],[306,3],[409,4],[508,2],[608,1],[728,0],[809,2],[916,3]],b)
 };
 if(ms<0||i===0||(ms>=m.end&&i!==19&&i!==20))idle();
 else if(i===2){
  choose([[55,5],[128,6],[214,7],[251,8],[304,9],[509,8],[641,7],[768,10],[916,1],[1104,2],[1245,0]]);
  course([[0,300,343],[168,257,360],[336,379,321],[479,349,319],[720,310,354],[1020,287,335],[1325,300,343]]);
  flare(t)
 }else if([7,8,11].includes(i)){
  const stop=m.hits.at(-1),v=pulse(t,-314,-243,stop+14,stop+273);
  course([[0,300,343],[170,332,320],[340+stop,307,331],[660+stop,285,358],[m.end,300,343]]);
  const phase=Math.floor((ms+39)/61);
  choose([[0,4],[65,[11,12,13,14][phase%4]],[stop+397,15],[stop+513,10],[stop+662,2],[stop+783,3],[stop+923,0]]);
  y+=v*sin((ms+17)*PI/61)*3;
  under.push((c,im,s)=>{
   const [ax,ay]=pt('wingRoot',s);
   for(let j=0;j<5;j++){
    const rot=-.32+j*.24+.07*sin(ms/22),w=151-9*(j%2);
    place(c,ax,ay,v*(j%2?.21:.35),rot,1,()=>{
     shape(c,[[0,0],[-29,-24,-121,-28,-w,-8],[-119,7,-71,23,0,0]],p[1]+'95',1.15,p[0])
    })
   }
  });
  for(let dt of m.hits)above.push((c,im,s)=>vibration(c,...pt('wingRoot',s),t-dt,p,i===8?1.04:i===11?.9:.74))
 }else if(i===1){
  choose([[44,16],[181,17],[287,18],[364,19],[446,20],[558,21],[693,20],[802,23],[861,10],[1002,4],[1120,2],[1290,3],[1405,0]]);
  course([[0,300,343],[112,259,352],[340,reach(18),340],[410,590,371],[488,535,362],[596,602,317],[773,543,328],[1129,281,351],[1384,304,337],[1500,300,343]]);
  move(pulse(t,-206,-143,-56,19)+pulse(t,443,596,656,790));
  above.push(c=>cut(c,t,769,357,.65,amber,1,1.05));
  glint('hook',15,pulse(t,-205,-139,-20,97));
  slash(t-232,r,true);
  if(!r)under.push((c,im,s)=>bind(c,...pt('claw',s),745,378,t+600,pulse(t,84,206,277,402),.09,false,p,.51))
 }else if([3,6,9,10].includes(i)){
  const up=i===9,split=i===10,last=m.end;
  choose([[34,16],[163,up?19:17],[281,up?20:18],[343,up?21:split?17:19],[434,10],[last-263,1],[last-141,2],[last-64,0]]);
  course([[0,300,343],[126,262,355],[246,450,up?388:318],[344,reach(18,'hook',i===3?766:731),up?345:336],[422,578,up?306:356],[last-132,281,333],[last,300,343]]);
  move(pulse(t,-216,-156,-49,29)+pulse(t,123,193,231,last-409));
  glint('hook',16,pulse(t,-206,-141,-14,95));
  if(up)slash(t,r,true);
  else above.push(c=>{
   if(i===3){
    place(c,731,359,pulse(t,-64,-6,31,145),-.04,1,()=>{point(c,[-52,-4,20,-14,146,0,14,11],amber[1]);point(c,[-42,0,23,-8,147,0,43,5],white)});
    burst(c,780,357,t,amber,.76)
   }else{
    cut(c,t,779,355,-.76,p,1,.79,split);if(split)cut(c,t-18,771,359,.76,amber,1,1)
   }
  });
  if(i===6)above.push((c,im,s)=>gather(c,...pt('glass',s),ms,pulse(t,130,265,382,553),gold,.86));
 }else if(i===13){
  choose([[44,22],[112,5],[153,23],[241,24],[380,25],[526,26],[666,25],[801,26],[932,27],[1012,30],[1179,7],[1349,10],[1534,1],[1633,0]]);
  course([[0,300,343],[155,266,351],[338,397,319],[462,376,332],[602,313,324],[748,295,335],[906,342,332],[1146,278,354],[1477,305,339],[1715,300,343]]);
  whip(t);
  glint('eye',13,pulse(t,-314,-270,-163,50),p)
 }else if(i===15){
  choose([[47,1],[164,4],[279,22],[439,5],[624,6],[826,28],[1061,43],[1312,22],[1510,6],[1678,7],[1802,8],[1934,9],[2119,20],[2250,21],[2378,20],[2440,23],[2517,24],[2663,25],[2789,26],[2937,25],[3063,26],[3182,27],[3293,30],[3409,8],[3502,10],[3571,0]]);
  course([[0,300,343],[323,331,325],[820,278,363],[1116,318,325],[1527,286,349],[1833,310,331],[2054,395,319],[2153,337,361],[2310,568,338],[2470,451,345],[2635,419,317],[2895,313,332],[3091,289,347],[3233,320,315],[3456,297,355],[3595,300,343]]);
  const dark=pulse(ms,236,859,1590,2018);
  under.push((c,im,s)=>{
   const [u,v]=pt('glass',s);
   place(c,502,364,dark,0,1,()=>{
    oval(c,0,0,309,133,ink+'4d');
    for(let j=0;j<4;j++){
     const d=1-(ms/940+j/4)%1;
     oval(c,0,0,151+157*d,76+67*d,p[1]+(j%2?'53':'ab'),2)
    }
   });
   grin(c,545,347,pulse(ms,528,1081,1528,1877),p,1.07+.62*dark,-.13+.09*sin(ms/177));
   gather(c,u,v,ms,pulse(ms,251,763,1675,1921),p,.98)
  });
  flare(t,1.07);
  if(t<386){
   slash(t-260,r,false);
   if(t>306)ext=1-.57*ease(t,306,386)
  }else{
   whip(t-570,true);
   ext=Math.max(ext,.43*(1-ease(t,386,497)));
   orient+=.79*(1-ease(t,386,516));ty+=64*(1-ease(t,386,500))
  }
  const drawIn=pulse(t,411,561,1025,1271);
  under.push(c=>place(c,784,365,drawIn,.03,1,()=>{
    halo(c,0,0,207,p[2],'e3');
    for(let j=0;j<10;j++){
     place(c,0,0,.92,j*PI/5+t/399,1,()=>{
       shape(c,[[129,46],[170,9,128,-63],[154,-2,129,46]],ink,2,p[1]);
       point(c,[147,-6,154,6,147,19,142,6],amber[0])
     })
    }
  }));
  move(pulse(t,89,154,208,280));
  glint('glass',36,pulse(t,1007,1201,1298,1444),gold)
 }else if(i===5){
  choose([[63,5],[164,23],[270,44],[433,27],[558,10],[799,3],[932,2],[1047,0]]);
  course([[0,300,343],[136,268,370],[340,474,322],[554,356,331],[886,289,347],[1098,300,343]]);
  ext=.74*pulse(t,-180,-24,33,203);tx=604;ty=366;orient=-.05;clench=.42;
  above.push((c,im,s)=>{
   const [ax,ay]=pt(r?'hand':'grin',s),v=pulse(t,-145,0,49,224);
   place(c,ax,ay,v,Math.atan2(357-ay,879-ax),1,()=>{
    const w=(872-ax)*v;
    shape(c,[[0,4],[w*.58,-18],[w*.52,-41],[w,0],[w*.55,36],[w*.62,19]],ink,3,p[1]);
    point(c,[21,4,w*.74,-8,w,0,w*.62,5],p[0])
   });burst(c,789,362,t,p,1.15)
  })
 }else if(i===12||i===21){
  const jam=i===21;
  choose([[39,28],[128,6],[202,29],[300,jam?22:9],[465,8],[577,15],[752,5],[878,30],[1034,1],[1175,2],[1275,3],[1371,0]]);
  course([[0,300,343],[137,260,366],[340,364,324],[749,301,343],[988,277,331],[1315,305,348],[m.end,300,343]]);
  above.push((c,im,s)=>{
   const [u,v]=pt('glass',s);
   if(!jam){
    for(let j=-1;j<=1;j++){
     const b=ease(t,-273,-13),f=pulse(t,-284,-127,29+j*48,269+j*45),rev=ease(t,-19,264);
     grin(c,mix(u,725+52*j,b)+52*rev,mix(v,339+j*71,b)-j*60*rev,f,p,(j?.54:.78)*(1-rev*.54),-.14+j*.23)
    }
   }else{
    const b=ease(t,-177,-18);
    place(c,0,0,pulse(t,-187,-66,129,350),0,1,()=>{
     for(let j=-1;j<=1;j++){
      let pts=[];
      for(let k=0;k<=18;k++)pts.push([mix(u,792,k/18*b),mix(v,347,k/18)+sin(k*2+ms*.029)*13+j*16]);
      line(c,pts,ink,8);line(c,pts,p[1],2.3)
     }
    });scramble(c,791,354,t,p)
   }
   burst(c,799,352,t,jam?p:gold,.82);
   drain(c,u,v,801,366,t-83,jam?violet:aqua,false,605)
  })
 }else if(i===4||i===14){
  const heavy=i===14;
  choose([[42,16],[113,31],[229,32],[307,33],[457,32],[588,31],[701,10],[875,4],[985,2],[1122,0],[1278,3],[1409,0]]);
  course([[0,300,343],[117,312,305],[225,475,311],[357,reach(33,'stinger',764),419],[451,591,394],[690,408,318],[949,273,367],[1162,300,343],[m.end,300,343]]);
  move(pulse(t,-197,-104,-49,62),1.25);
  glint('stinger',26,pulse(t,-131,-67,8,144));
  under.push(c=>{for(let d of [-1,1])dust(c,734,t,amber,heavy?1.23:.8,d);shock(c,734,t,p,heavy?1.36:1)});
  above.push(c=>burst(c,767,421,t,heavy?gold:p,heavy?1.4:.9))
 }else if(i===16){
  choose([[93,22],[197,34],[462,35],[694,34],[941,10],[1106,2],[1217,0]]);
  course([[0,300,343],[381,319,341],[520,311,346],[568,261,354],[986,321,337],[1300,300,343]]);
  above.push(c=>place(c,x+132,y+18,pulse(ms,192,419,718,974),0,1,()=>{
    shape(c,[[-7,-112],[24,-60,57,-76],[62,52,0,106],[-51,52,-64,-76],[-22,-59,-7,-112]],p[2]+'68',4,p[1]);
    line(c,[[-45,-52],[-5,-66],[39,-52],[37,3],[3,69],[-34,10],[-45,-52]],p[0],2)
  }))
 }else if(i===17){
  choose([[0,36],[142,37],[322,10],[512,1],[627,2],[716,0]]);
  course([[0,300,343],[107,224,332],[274,252,377],[548,310,331],[760,300,343]])
 }else if(i===18){
  choose([[83,22],[224,38],[451,7],[679,38],[895,1],[1025,2],[1150,0]]);
  y+=13*pulse(ms,0,183,248,376)-16*pulse(ms,323,669,783,1127);
  above.push(c=>mend(c,x,y,pulse(ms,45,214,843,1143),ms))
 }else if(i===19){
  choose([[54,4],[175,13],[261,14],[358,39],[619,11],[819,2],[951,39],[1136,40],[1477,39],[1745,3],[1893,0]]);
  course([[0,300,343],[158,284,357],[381,342,323],[670,397,346],[920,330,352],[1060,300,331],[1322,287,362],[1583,309,327],[1871,300,343]]);
  glint('hook',22,pulse(ms,263,417,515,710));glint('glass',23,pulse(ms,1039,1244,1468,1647));
  under.push(c=>{for(let j=0;j<11;j++){
   let f=clamp((ms-253-47*j)/812);
   star(c,336+(j%2?1:-1)*(81+random(j)*84),451-f*216,sin(f*PI),10,p[0],f*5)
  }})
 }else if(i===20){
  choose([[0,36],[175,37],[296,4],[470,6],[712,37],[886,41],[1164,42]]);
  course([[0,300,343],[144,234,320],[315,266,369],[532,278,327],[767,298,354],[952,281,427],[1055,276,366],[1262,272,431]]);
  under.push(c=>dust(c,283,ms-945,steel,.7));
  glint('glass',11,pulse(ms,541,659,732,892))
 }
 y=Math.max(155-a[k].bounds[1],Math.min(524-a[k].bounds[3],y));
 x=Math.min(1046+a[k].bounds[0],Math.max(x,69+a[k].bounds[2]));
 let detail;
 if(a[k].free){
  const arm=(c,s,front)=>{
   const [u,v]=pt('hand',s);
   claw(c,u,v,mix(u+58*s,tx,ext),mix(v+8,ty,ext),orient,clench,1,front,scale)
  };
  for(const front of [false,true])(front?above:under).unshift((c,im,s)=>arm(c,s,front));
  // The extended claw is part of Wickid even in the scanner and Training Centre.
  const palm=mix(58-a[k].hand[0],tx-x,ext);
  detail={reach:Math.max(1,palm+167*scale-a[k].width/2),draw(c){arm(c,1,false);arm(c,1,true)}};
 }
 function draw(list){return(g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,detail,under:draw(under),over:draw(above)}
}

function localScale(g){
 const {a,d}=g.getTransform();
 return Math.abs(d/a)||1;
}
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Wickid',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const width=sizeOf(radiant,s.k);return {detail:s.detail,freeFlight:true,ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet,localScale(g))],fx:[()=>s.over(g,sheet,localScale(g))]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
