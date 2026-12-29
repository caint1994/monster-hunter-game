// Galemur • Cloudwalk. The host engine resolves one damage roll for each action.
(() => {
'use strict';
const anchors=[[{"hip":[-21.1,63.6],"chest":[-25.2,13.7],"eye":[-56.9,-31],"palm":[-148.9,-7.3],"fist":[17.1,35],"foot":[-134.1,128],"heel":[100.7,127.1],"tail":[18.3,-73.5],"bounds":[-150.9,-136.4,150.5,136.1],"width":307.97},{"hip":[-20.7,69.4],"chest":[-22.2,19.4],"eye":[-51.9,-26.6],"palm":[-145.1,0.5],"fist":[17.9,35.2],"foot":[-132.1,136.6],"heel":[100.9,134.3],"tail":[11.2,-84.8],"bounds":[-147,-144.6,147,144.6],"width":300.17},{"hip":[-19.9,59.7],"chest":[-26.6,10],"eye":[-60.7,-32.9],"palm":[-151.9,0.7],"fist":[15.4,37.3],"foot":[-135,121.6],"heel":[102.3,120.9],"tail":[25.9,-58.6],"bounds":[-153.2,-130.2,153.2,129.8],"width":312.64},{"hip":[-20.3,66.3],"chest":[-24.4,16.4],"eye":[-55.8,-28.5],"palm":[-148.2,-4.6],"fist":[17.9,37.8],"foot":[-133.3,130.7],"heel":[101.5,129.8],"tail":[15.8,-76.8],"bounds":[-150.1,-138.8,149.7,138.8],"width":306.41},{"hip":[-32,65.1],"chest":[-43,16.3],"eye":[-76.6,-26.9],"palm":[-152.8,-13.2],"fist":[-22.7,30.8],"foot":[-145,129.6],"heel":[89.8,128.6],"tail":[27.9,-80.9],"bounds":[-158.3,-137.6,157.9,137.6],"width":322.78},{"hip":[-35.1,62],"chest":[-53.6,15.5],"eye":[-92.9,-22.5],"palm":[-172.9,22.9],"fist":[-38.8,28.6],"foot":[-162.5,115.1],"heel":[92.5,114.6],"tail":[52.9,-72.2],"bounds":[-176.2,-123.2,176.2,123.2],"width":358.64},{"hip":[-44.8,79.5],"chest":[-68.9,35.6],"eye":[-108.2,-1.2],"palm":[-179.5,58.9],"fist":[-23.8,42.7],"foot":[-172.6,125.4],"heel":[87.4,123.4],"tail":[77.7,-107.1],"bounds":[-181.3,-134.1,181.3,133.7],"width":368.78},{"hip":[-26.1,54.6],"chest":[-24.1,4.6],"eye":[-53.4,-41.4],"palm":[-119.9,-20.1],"fist":[0.5,33.6],"foot":[-133.1,129.7],"heel":[88.9,126.8],"tail":[10.1,-53.8],"bounds":[-134.5,-138.4,134.1,138],"width":283.02},{"hip":[-24.2,58.1],"chest":[-46.7,13.4],"eye":[-85.9,-24],"palm":[-172.7,-1.7],"fist":[-3.8,18.3],"foot":[-124.8,132.8],"heel":[84.9,143],"tail":[46.6,-94.4],"bounds":[-173.9,-145.8,173.9,145.4],"width":353.97},{"hip":[-30.4,50.3],"chest":[-50.6,4.5],"eye":[-86.1,-35.9],"palm":[-172.5,-20.6],"fist":[-92.5,24.3],"foot":[-143.4,114.8],"heel":[91.3,113.8],"tail":[51.6,-63],"bounds":[-175.4,-123.2,175.4,122.8],"width":357.08},{"hip":[-35.5,64.3],"chest":[-49.9,16.4],"eye":[-86.8,-24],"palm":[-175,8.7],"fist":[-93.2,26.6],"foot":[-148.5,128.8],"heel":[86.3,127.8],"tail":[54.6,-94.7],"bounds":[-176.2,-137.2,175.8,136.8],"width":358.64},{"hip":[-30,72.9],"chest":[-54.1,29],"eye":[-96.3,-5.4],"palm":[-171.3,64.1],"fist":[-17.7,27],"foot":[-153.1,117.6],"heel":[104.6,111.5],"tail":[56.3,-81.7],"bounds":[-179.7,-126.3,179.3,125.9],"width":365.66},{"hip":[-52.2,42.5],"chest":[-74,-2.6],"eye":[-111.7,-41.2],"palm":[-192.1,-15.7],"fist":[-6,13.4],"foot":[-142.7,105.1],"heel":[26.6,123.6],"tail":[103.7,-101.6],"bounds":[-194.5,-125.1,194.1,124.7],"width":395.29},{"hip":[-24.2,60.4],"chest":[-39.4,12.7],"eye":[-78.8,-25.4],"palm":[-130.2,-17.2],"fist":[-40.4,35.8],"foot":[-63.5,123.6],"heel":[6.7,113.8],"tail":[15.4,-42.1],"bounds":[-136.4,-129.8,136.1,129.4],"width":279.12},{"hip":[-13.6,63.2],"chest":[-15.2,13.1],"eye":[-45.3,-32.5],"palm":[-138.4,-9.2],"fist":[28.1,35.2],"foot":[-155.7,47.8],"heel":[-2.3,132.4],"tail":[25.7,-73.9],"bounds":[-157.9,-136.8,157.9,136.4],"width":322},{"hip":[-54.6,43.3],"chest":[-39.7,-4.5],"eye":[-56.5,-56.3],"palm":[-148.6,-34.9],"fist":[32.8,24.9],"foot":[-174.3,-27.2],"heel":[-23.9,135.7],"tail":[69.7,-101.7],"bounds":[-178.5,-137.2,178.5,136.8],"width":363.32},{"hip":[-51.1,54.2],"chest":[-65.5,6.2],"eye":[-101.6,-34.8],"palm":[-184,-21],"fist":[-13.2,-88.1],"foot":[-192.1,78.8],"heel":[-9.5,129.3],"tail":[109.7,-109.3],"bounds":[-195.7,-129.8,195.3,129.8],"width":397.63},{"hip":[26.5,55.4],"chest":[-12.8,24.4],"eye":[-66.1,12],"palm":[-107.9,81.6],"fist":[16,-9],"foot":[-32.5,154.3],"heel":[96.4,89.4],"tail":[2.7,-40.8],"bounds":[-120.1,-156.7,120.1,156.7],"width":319.66},{"hip":[53.4,-39],"chest":[50.6,11],"eye":[76.6,59.2],"palm":[173.1,27.3],"fist":[45.5,-42.5],"foot":[184.5,-28.8],"heel":[-20,-122.2],"tail":[-78.5,35.8],"bounds":[-186.3,-123.6,186.3,123.2],"width":378.92},{"hip":[-87.7,6.3],"chest":[-65.6,-38.7],"eye":[-60.7,-92.8],"palm":[-153.5,-117.7],"fist":[-54.1,21.9],"foot":[-153,-120],"heel":[-104.1,106],"tail":[103.6,-4.7],"bounds":[-163.7,-136.4,163.3,136.4],"width":333.69},{"hip":[-50.3,71.4],"chest":[-78.1,29.7],"eye":[-125.2,1.9],"palm":[-162.4,113.8],"fist":[-2.7,19.7],"foot":[-175.2,123.7],"heel":[84.8,108.6],"tail":[84,-107],"bounds":[-183.2,-132.2,182.8,131.8],"width":372.68},{"hip":[-27.3,49.9],"chest":[-26.2,-0.2],"eye":[-51.8,-48.6],"palm":[-131,-43.7],"fist":[-23.9,33.8],"foot":[-141.3,117.9],"heel":[95.2,112.8],"tail":[33.8,-34.1],"bounds":[-142.7,-126.3,142.3,125.9],"width":291.59},{"hip":[6.6,86.6],"chest":[-15.1,41.5],"eye":[-55.5,4.9],"palm":[-136,43.4],"fist":[25.6,73.6],"foot":[-115.6,144.1],"heel":[135.8,137.4],"tail":[-21.9,-94.7],"bounds":[-137.6,-151.6,137.2,151.3],"width":309.53},{"hip":[-12.1,6.2],"chest":[-41.3,-34.4],"eye":[-85.9,-65.2],"palm":[-145.6,-55.9],"fist":[21.4,-46.7],"foot":[-118.9,45.2],"heel":[15.1,53.7],"tail":[-22.7,58.7],"bounds":[-152.4,-136.4,152,136.1],"width":311.08},{"hip":[56.9,25.3],"chest":[40.8,-22.1],"eye":[4,-62.4],"palm":[-68.8,-58.9],"fist":[112.9,-27.8],"foot":[-38,71.9],"heel":[80.2,74.3],"tail":[-154.2,75.7],"bounds":[-155.2,-130.2,155.2,129.8],"width":316.54},{"hip":[46.8,26.1],"chest":[38.3,-23.2],"eye":[7.8,-68.6],"palm":[-70.3,-48.2],"fist":[82.7,16.5],"foot":[-60.6,67.7],"heel":[80.9,95.9],"tail":[-136,34.5],"bounds":[-138.4,-131.8,138,131.8],"width":283.02},{"hip":[-21.4,48.7],"chest":[-11.7,-0.4],"eye":[-35.4,-49.1],"palm":[-121,-4.7],"fist":[-5.8,22.5],"foot":[-137.3,109.4],"heel":[75.4,140.8],"tail":[15.1,-58.6],"bounds":[-138.8,-143.8,138.4,143.5],"width":293.93},{"hip":[-39.4,62.4],"chest":[-58.7,16.2],"eye":[-94.4,-24.3],"palm":[-181.2,-8.8],"fist":[-10.7,28.1],"foot":[-140.1,125.4],"heel":[74.4,138.7],"tail":[72.1,-108.9],"bounds":[-183.2,-143.1,183.2,143.1],"width":372.68},{"hip":[-20.7,64],"chest":[-29.1,14.6],"eye":[-66,-25.7],"palm":[-112.1,-38.2],"fist":[-32.9,29.6],"foot":[-133.7,128.4],"heel":[101.1,127.4],"tail":[4.1,-57.3],"bounds":[-135.3,-136.4,134.9,136.4],"width":279.12},{"hip":[-36.3,71],"chest":[-54.8,24.4],"eye":[-97,-10.5],"palm":[-154.2,-4.8],"fist":[-64.6,43.2],"foot":[-155.9,127.5],"heel":[93.6,122.8],"tail":[31,-84.6],"bounds":[-159.4,-136.1,159.1,135.7],"width":325.12},{"hip":[-20.3,64.3],"chest":[-22.7,14.3],"eye":[-60.1,-23.8],"palm":[-110,-22.7],"fist":[-28.8,34.5],"foot":[-141.1,125.5],"heel":[103,125.8],"tail":[12.1,-59.6],"bounds":[-142.3,-133.7,142.3,133.7],"width":290.81},{"hip":[-13.6,61.2],"chest":[-8.2,11.4],"eye":[-25.4,-40.4],"palm":[-132.4,2.5],"fist":[79,33.9],"foot":[-126.7,125.7],"heel":[108.1,124.7],"tail":[17,-48.4],"bounds":[-141.9,-134.1,141.9,133.7],"width":290.03},{"hip":[-58.9,44.9],"chest":[-38.3,-0.8],"eye":[-40.1,-55.5],"palm":[-132.8,36.5],"fist":[41.5,15.6],"foot":[-183.2,112],"heel":[47.8,122.4],"tail":[90.9,-102.3],"bounds":[-184.8,-127.5,184.8,127.5],"width":375.8},{"hip":[-40.2,68.2],"chest":[-53.7,20],"eye":[-93.7,-17.3],"palm":[-170,48.4],"fist":[-9.3,49.9],"foot":[-163.4,123.4],"heel":[86.2,120.7],"tail":[57.1,-91.4],"bounds":[-176.2,-132.2,175.8,131.8],"width":358.64},{"hip":[-13.3,62.8],"chest":[-23.4,13.7],"eye":[-59.3,-27.7],"palm":[-135.7,18.6],"fist":[-29.5,47.1],"foot":[-126.3,127.2],"heel":[108.5,126.3],"tail":[10.1,-47.4],"bounds":[-136.8,-135.3,136.4,135.3],"width":279.9},{"hip":[-22.2,65.5],"chest":[-20.2,15.5],"eye":[-42.4,-34.6],"palm":[-140.8,-15.1],"fist":[79.6,13.9],"foot":[-129.7,141.8],"heel":[90.4,141.4],"tail":[5.4,-90.7],"bounds":[-142.7,-150.5,142.3,150.1],"width":307.19},{"hip":[-52.6,44.8],"chest":[-72,-1.4],"eye":[-116.7,-32.8],"palm":[-153.3,83.4],"fist":[-30.7,46.9],"foot":[-168.2,107.8],"heel":[72.5,100.1],"tail":[69.3,-75.9],"bounds":[-180.9,-116.2,180.9,115.8],"width":368},{"hip":[-79.5,34.3],"chest":[-107.3,-7.3],"eye":[-155.9,-32.7],"palm":[-172,91.6],"fist":[-82.6,35.1],"foot":[-188.6,98.6],"heel":[41.2,88.7],"tail":[148.1,-39.3],"bounds":[-203.5,-105.6,203.1,105.3],"width":413.22},{"hip":[-64.7,20.7],"chest":[-104.6,-9.7],"eye":[-158.5,-19.3],"palm":[-204.3,69.4],"fist":[-114,54.8],"foot":[-167.8,76],"heel":[55.3,86.3],"tail":[194.5,-70.3],"bounds":[-226.1,-93.9,226.1,93.9],"width":458.44},{"hip":[-62.4,2.3],"chest":[-110.5,-11.7],"eye":[-164.6,-5.6],"palm":[-210.2,65],"fist":[-149.7,25.7],"foot":[-177.4,64.2],"heel":[53.7,71.1],"tail":[179.5,-64.1],"bounds":[-235.8,-81.9,235.8,81.5],"width":477.93},{"hip":[-26.5,58.5],"chest":[-28,8.4],"eye":[-56.6,-38.3],"palm":[-140.1,-23.8],"fist":[15.2,30.5],"foot":[-139.5,122.9],"heel":[95.2,122],"tail":[19.2,-58.6],"bounds":[-146.2,-131.4,146.2,131],"width":298.61},{"hip":[-48.7,52.3],"chest":[-48.5,2.2],"eye":[-75,-45.8],"palm":[-157.3,-22.3],"fist":[14.5,-85.6],"foot":[-145,114],"heel":[26.7,134.2],"tail":[37.9,-87.6],"bounds":[-161.4,-137.6,161.4,137.2],"width":329.02},{"hip":[-33.9,49.5],"chest":[-31.1,-0.5],"eye":[-52.8,-50.7],"palm":[-147.5,-41.6],"fist":[-6.9,-102.9],"foot":[-144.8,122.5],"heel":[81.3,120.6],"tail":[26,-63.7],"bounds":[-151.3,-130.6,150.9,130.6],"width":308.75},{"hip":[-12.5,65.1],"chest":[-23.5,16.3],"eye":[-54.7,-28.4],"palm":[-137.3,56.3],"fist":[66.8,25.8],"foot":[-118,140.6],"heel":[103.3,134.6],"tail":[21.5,-88],"bounds":[-156.3,-147.7,156.3,147.4],"width":318.88},{"hip":[-51.8,51.9],"chest":[-59.5,2.4],"eye":[-92,-41.7],"palm":[-176,-42.8],"fist":[-3.7,-91.2],"foot":[-190.1,15.1],"heel":[-32.2,127.6],"tail":[103.5,-107.6],"bounds":[-192.6,-129.8,192.6,129.8],"width":391.39}],[{"hip":[-20.4,51.5],"chest":[-29,13.5],"eye":[-58.3,-30.6],"palm":[-146,-8.5],"fist":[8.6,28.5],"foot":[-139,119.6],"heel":[99.3,120.5],"tail":[49.8,-48.7],"bounds":[-147.5,-127.8,147.1,127.8],"width":301.21},{"hip":[-18.9,55.1],"chest":[-25.5,16.6],"eye":[-52.7,-28.7],"palm":[-143,-4.1],"fist":[17.1,25],"foot":[-139,125.6],"heel":[99.6,125.9],"tail":[41,-56.3],"bounds":[-144.3,-133.7,144.3,133.7],"width":294.92},{"hip":[-18.9,48],"chest":[-29.4,10.4],"eye":[-60.9,-32],"palm":[-149.5,-1.4],"fist":[14.3,28],"foot":[-142.6,113.3],"heel":[100.2,115.1],"tail":[60.3,-41.4],"bounds":[-150.6,-121.5,150.6,121.5],"width":307.5},{"hip":[-18.9,53.5],"chest":[-27.5,15.4],"eye":[-56.4,-28.9],"palm":[-146.1,-7.6],"fist":[16.7,28.3],"foot":[-140.6,121.3],"heel":[99.8,122.9],"tail":[47.3,-50.7],"bounds":[-147.1,-129.4,146.7,129.4],"width":300.42},{"hip":[-30.7,50],"chest":[-44.5,13.5],"eye":[-76,-29.1],"palm":[-150.7,-18],"fist":[-19,20.2],"foot":[-152.3,117.7],"heel":[88,119.3],"tail":[53.7,-50.8],"bounds":[-154.9,-125.8,154.5,125.8],"width":316.15},{"hip":[-33.8,45.6],"chest":[-53.2,11.8],"eye":[-90.4,-25.9],"palm":[-168.3,14.8],"fist":[-33.1,16.4],"foot":[-170,102],"heel":[90.7,104],"tail":[73.2,-39.9],"bounds":[-171.4,-110.1,171.4,110.1],"width":349.18},{"hip":[-38.9,61.8],"chest":[-62.2,30.5],"eye":[-100.1,-5.7],"palm":[-169.7,51.6],"fist":[-18.3,28.1],"foot":[-175.4,110.8],"heel":[90.2,111.3],"tail":[74.1,-65.1],"bounds":[-176.9,-119.5,176.9,119.1],"width":360.19},{"hip":[-21.2,43.3],"chest":[-25.1,4.5],"eye":[-51.5,-41],"palm":[-116.4,-21.4],"fist":[5.1,25.3],"foot":[-136.8,121.8],"heel":[90.6,121.5],"tail":[50.1,-45.5],"bounds":[-138,-130.5,138,130.2],"width":282.33},{"hip":[-23.6,40.1],"chest":[-45.8,8.1],"eye":[-83.4,-28.7],"palm":[-168.3,-10.3],"fist":[-3.7,4.8],"foot":[-132.8,118.3],"heel":[82.2,131.1],"tail":[66.7,-62.7],"bounds":[-169.5,-134.1,169.5,133.7],"width":345.25},{"hip":[-29.9,36.2],"chest":[-50.4,3],"eye":[-84.6,-36.6],"palm":[-169,-24.6],"fist":[-79.7,15.6],"foot":[-151.6,104],"heel":[88.7,105.6],"tail":[78.5,-36.9],"bounds":[-171.1,-112.5,171.1,112.1],"width":348.39},{"hip":[-33,47.6],"chest":[-49.3,12.2],"eye":[-84.1,-27.8],"palm":[-170,1.2],"fist":[-79.3,17.8],"foot":[-154.7,115.4],"heel":[85.6,117],"tail":[68.3,-56.9],"bounds":[-171.1,-123.5,171.1,123.5],"width":348.39},{"hip":[-29.5,56.3],"chest":[-52.8,25],"eye":[-93.2,-9.1],"palm":[-166.3,55.2],"fist":[-16.4,14.6],"foot":[-161.3,104.1],"heel":[102.1,100.5],"tail":[70.7,-45.4],"bounds":[-173,-112.9,173,112.5],"width":352.33},{"hip":[-50.3,28.3],"chest":[-72,-4.1],"eye":[-108.2,-42],"palm":[-186.7,-20.6],"fist":[-8.6,2.1],"foot":[-149.2,94.3],"heel":[25,115.4],"tail":[92.1,-58.9],"bounds":[-188.4,-117.2,188,116.8],"width":383},{"hip":[-25.6,49.6],"chest":[-42.5,14.4],"eye":[-79.5,-23.5],"palm":[-129.6,-18.4],"fist":[-35.6,29],"foot":[-72.9,116],"heel":[1.4,108.7],"tail":[48.8,-36.6],"bounds":[-134.5,-121.9,134.1,121.9],"width":275.25},{"hip":[-6.7,52.7],"chest":[-13.3,14.3],"eye":[-40.8,-30.8],"palm":[-130.9,-19.9],"fist":[30.9,15.9],"foot":[-158.4,42.3],"heel":[-8.3,119.3],"tail":[63.6,-47.5],"bounds":[-160.8,-126.6,160.8,126.6],"width":327.95},{"hip":[-46,28.3],"chest":[-39.7,-10.2],"eye":[-53.8,-60.7],"palm":[-142.9,-40.5],"fist":[30.7,12.1],"foot":[-174.4,-40],"heel":[-19.3,126.9],"tail":[79.3,-60],"bounds":[-178.5,-127.8,178.5,127.8],"width":363.34},{"hip":[-42.1,35.4],"chest":[-58.4,0],"eye":[-92.5,-40.5],"palm":[-173.1,-29.7],"fist":[-7.6,-85.3],"foot":[-192,63],"heel":[-4.4,116.4],"tail":[99.2,-71.2],"bounds":[-195.4,-117.6,195.4,117.2],"width":397.15},{"hip":[23.2,43.7],"chest":[-10.5,24],"eye":[-61.8,10.8],"palm":[-104.2,75.1],"fist":[14.4,-14.2],"foot":[-40.7,150.3],"heel":[93.7,84.7],"tail":[29.1,-67.6],"bounds":[-115.2,-152.6,114.8,152.6],"width":311.43},{"hip":[42.9,-35],"chest":[46.1,3.9],"eye":[69.6,51.2],"palm":[162.3,24.3],"fist":[33.1,-38.8],"foot":[183.2,-25.4],"heel":[-25.7,-123],"tail":[-93.1,-11.2],"bounds":[-184.8,-124.3,184.8,123.9],"width":375.92},{"hip":[-74.7,1.6],"chest":[-62.5,-35.4],"eye":[-56.9,-87.9],"palm":[-145.6,-113.6],"fist":[-43.3,16.2],"foot":[-147.7,-129.7],"heel":[-98,102.5],"tail":[75.5,29.7],"bounds":[-154.1,-139.6,153.7,139.2],"width":314.58},{"hip":[-44,53.9],"chest":[-70,24.8],"eye":[-114.9,-3.3],"palm":[-150.8,102.9],"fist":[-1.8,8.6],"foot":[-177.7,109.5],"heel":[88.1,96.8],"tail":[78.5,-65.4],"bounds":[-178.9,-118,178.5,117.6],"width":364.12},{"hip":[-22.4,38.9],"chest":[-27,0.2],"eye":[-50.4,-47.3],"palm":[-127.8,-44.2],"fist":[-15.6,26.2],"foot":[-145,110.3],"heel":[97,107.8],"tail":[71,-35.4],"bounds":[-146.3,-118.8,146.3,118.4],"width":298.85},{"hip":[6.3,71.2],"chest":[-15.4,38.7],"eye":[-53.9,2.6],"palm":[-132.7,37.3],"fist":[25.4,59],"foot":[-124.6,132],"heel":[132.4,127.8],"tail":[4.9,-60.8],"bounds":[-133.7,-139.2,133.7,139.2],"width":284.69},{"hip":[-18.1,-1.6],"chest":[-45,-29.8],"eye":[-87.9,-60.2],"palm":[-148,-53.5],"fist":[12.1,-48.3],"foot":[-133.5,40.5],"heel":[5.1,51.6],"tail":[-4.4,73.3],"bounds":[-153.7,-142,153.4,141.6],"width":313.79},{"hip":[69.2,16.9],"chest":[51.7,-17.9],"eye":[16.8,-57.7],"palm":[-54.9,-57],"fist":[118.7,-29.5],"foot":[-34.2,66.7],"heel":[88.5,71.7],"tail":[-141.4,84.5],"bounds":[-142.3,-134.9,142.3,134.5],"width":290.98},{"hip":[44.8,11.4],"chest":[33,-25.8],"eye":[4.4,-70.3],"palm":[-72.3,-51.9],"fist":[78.7,2.5],"foot":[-71.2,56.1],"heel":[75.1,87.2],"tail":[-117.7,53.6],"bounds":[-120.3,-141.6,119.9,141.2],"width":289.41},{"hip":[-16.5,36.2],"chest":[-14.3,-2.7],"eye":[-35,-50.6],"palm":[-117.3,-8.8],"fist":[0.9,15.1],"foot":[-141,100.2],"heel":[77,134.4],"tail":[55.1,-52.2],"bounds":[-142.7,-137.6,142.7,137.2],"width":291.77},{"hip":[-37.4,42.9],"chest":[-57.3,9.3],"eye":[-91.5,-30.4],"palm":[-176.1,-18.9],"fist":[-10.3,12],"foot":[-146.6,109.3],"heel":[73.2,125.2],"tail":[73.6,-70.1],"bounds":[-177.3,-130.2,176.9,129.8],"width":360.98},{"hip":[-15.7,52.7],"chest":[-27.6,15.6],"eye":[-61.8,-24.6],"palm":[-107,-39.3],"fist":[-22.4,24.6],"foot":[-137.4,120.5],"heel":[102.9,122.1],"tail":[44.3,-43.4],"bounds":[-138.8,-128.6,138.8,128.6],"width":283.91},{"hip":[-30.3,54.7],"chest":[-49.6,20.8],"eye":[-89.4,-14.1],"palm":[-145.5,-11.7],"fist":[-50.5,31.7],"foot":[-158.6,114.4],"heel":[96.5,112.3],"tail":[56.6,-51.1],"bounds":[-160,-122.7,160,122.7],"width":326.37},{"hip":[-14.9,52.3],"chest":[-22.2,14],"eye":[-56.2,-24.4],"palm":[-104.9,-25.1],"fist":[-18.5,28.3],"foot":[-144.4,116.8],"heel":[105.3,119.6],"tail":[51.7,-43.2],"bounds":[-145.9,-125.8,145.5,125.4],"width":298.06},{"hip":[-14.2,50.4],"chest":[-15.3,11.4],"eye":[-30.9,-39.2],"palm":[-133.1,-1.2],"fist":[66.6,26.8],"foot":[-135.8,118.1],"heel":[104.5,119.7],"tail":[51.9,-40.3],"bounds":[-141.2,-126.2,141.2,126.2],"width":288.62},{"hip":[-50.7,26.8],"chest":[-39.8,-10.7],"eye":[-40.2,-63.7],"palm":[-126.9,23],"fist":[36.4,1.1],"foot":[-183.8,97.3],"heel":[52.7,110.4],"tail":[87.9,-63.1],"bounds":[-185.2,-115.2,184.8,115.2],"width":376.71},{"hip":[-37.7,51.1],"chest":[-53.4,15.4],"eye":[-90.8,-21.9],"palm":[-164.9,40],"fist":[-8.3,34.3],"foot":[-169.7,109.6],"heel":[85.6,109.4],"tail":[67.9,-52.9],"bounds":[-171.1,-118,170.7,118],"width":348.39},{"hip":[-13.4,51.9],"chest":[-26.5,15.2],"eye":[-60,-25.8],"palm":[-134,16.7],"fist":[-23.7,39.3],"foot":[-135,119.7],"heel":[105.3,121.3],"tail":[45.7,-40.6],"bounds":[-136.4,-127.8,136.4,127.8],"width":279.19},{"hip":[-20.1,51.5],"chest":[-23.9,12.7],"eye":[-44.2,-36.2],"palm":[-138.8,-20.1],"fist":[68.3,7.3],"foot":[-136.2,131.3],"heel":[89.3,133.4],"tail":[35.7,-61.7],"bounds":[-140,-139.6,139.6,139.6],"width":286.26},{"hip":[-49.9,37.7],"chest":[-69.9,4.2],"eye":[-112,-27.6],"palm":[-147.4,82.2],"fist":[-28.3,38.9],"foot":[-174.2,104],"heel":[72.1,98.8],"tail":[79.4,-29.2],"bounds":[-175.8,-112.9,175.8,112.5],"width":357.83},{"hip":[-81.4,29.9],"chest":[-107.4,0.8],"eye":[-153.6,-25.1],"palm":[-170,92.2],"fist":[-80.7,29.5],"foot":[-199,97.6],"heel":[36.2,90.1],"tail":[152.4,-13.3],"bounds":[-203.3,-110.5,202.9,110.5],"width":412.88},{"hip":[-68.8,17.7],"chest":[-102.8,-1.4],"eye":[-154.7,-12.1],"palm":[-201,71.6],"fist":[-108.5,46.2],"foot":[-180.5,76.3],"heel":[48,89.2],"tail":[190.1,-42.1],"bounds":[-221.8,-94.4,221.4,94.4],"width":449.84},{"hip":[-64.5,0],"chest":[-103.1,-5.6],"eye":[-155.7,-0.7],"palm":[-204,64.7],"fist":[-135.9,19.4],"foot":[-188.2,65.2],"heel":[48.4,74.7],"tail":[179.2,-38.7],"bounds":[-230,-83,230,82.6],"width":466.36},{"hip":[-23.2,46.8],"chest":[-29.8,8.4],"eye":[-56,-37.6],"palm":[-137.8,-24.5],"fist":[15.3,22.1],"foot":[-144.9,114.6],"heel":[95.4,116.2],"tail":[56.2,-42.1],"bounds":[-146.3,-122.7,145.9,122.7],"width":298.85},{"hip":[-42.9,34.2],"chest":[-48.1,-4.4],"eye":[-72.3,-51.5],"palm":[-152,-30.6],"fist":[12.9,-82.3],"foot":[-147.7,99.3],"heel":[29.1,122.3],"tail":[61.7,-55.9],"bounds":[-161.2,-125.4,161.2,125],"width":328.73},{"hip":[-30.7,38.2],"chest":[-33.9,-0.7],"eye":[-53.7,-49.9],"palm":[-145.1,-43.2],"fist":[-5.8,-91],"foot":[-150.2,114.5],"heel":[81.4,115.2],"tail":[61.3,-44],"bounds":[-151.4,-122.7,151,122.7],"width":309.07},{"hip":[-12.6,51.1],"chest":[-26.4,14.7],"eye":[-55.8,-29.2],"palm":[-135.1,49.3],"fist":[56.9,17.1],"foot":[-126.6,130],"heel":[100,126.6],"tail":[49.3,-59.2],"bounds":[-152.6,-136.8,152.2,136.8],"width":311.43},{"hip":[-43.3,36.2],"chest":[-54.5,-1.2],"eye":[-84.7,-44.7],"palm":[-167,-47.9],"fist":[-0.5,-85.3],"foot":[-190.4,1.9],"heel":[-27.6,117.9],"tail":[95.9,-65.9],"bounds":[-192.7,-120.7,192.7,120.3],"width":391.65}]];
const names=["Stance","Breathe in","Breathe out","Blink","Ready","Brace low","Coil","Draw palm","Palm strike","Palm burst","Cross guard","Crouch","Launch","Tuck","Side kick","High kick","Sweep kick","Spin start","Inverted spin","Spin finish","Landing","Tail windup","Tail lift","Tail arc","Tail lash","Whip through","Backstep","Feint","Guard high","Guard low","Absorb","Flinch","Reel","Recover","Mend","Rise","Stagger","Kneel","Fall","Defeat","Smirk","Cheer","Triumph","Charge","Flying kick"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Galemur watches its opponent over the edge of an open palm.',''],
 ['physical','Gale Heel','kick',1,20,100,5,1,'A springing side kick sends a crescent of wind off the heel.','K'],
 ['energy','Echo Palm','palm',1,-35,95,5,1,'Two pressure waves share one 25% chance to cause Confusion.','PP'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'A short palm jab strikes with priority.','L'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'Galemur springs high and drops a heel onto the target.','D'],
 ['breaker','Rift Breaker','pierce',1,-55,90,5,1.55,'A twisting punch breaks through Guard.','B'],
 ['spark','Signal Tap','jab',5,30,100,5,.65,'A quick touch sends 30 Signal back to the wrist bands.','L'],
 ['wave','Energy Ripple','wave',10,10,95,5,.55,'A low wave skims the stones and restores 10 Signal.','P'],
 ['cleave','Razor Arc','pair',15,-15,95,30,1.15,'A sweep and a rising kick share a 30% critical chance.','KU'],
 ['dash','False Step','dash',20,-15,95,5,1,'A decoy draws the eye as Galemur darts in for a priority hit.','L'],
 ['breach','Ringtail Sweep','tail',30,-25,100,5,.95,'A tail lash pierces Guard and strips up to 12 Signal from a survivor.','T'],
 ['rush','Pulse Rush','pulse',40,-40,90,5,.85,'Two quick palm pulses strike with priority.','PP'],
 ['special','Vanishing Act','feint',50,0,0,0,1.05,'Once per battle, slip out of sight and strike away up to 30 Signal.','U'],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'A compressed shockwave has a 25% chance to cause Confusion.','P'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'A full rotation puts the force of the fall behind one heel.','D'],
 ['surge','Cyclone Heist','surge',0,0,0,0,2.05,'A tail lash, palm strike and flying kick steal up to 25 Signal.','TUK'],
 ['guard','Guard','guard',0,30,0,0,0,'Galemur sinks into a low guard and gains 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'The tail swings back to catch Galemur’s balance.',''],
 ['heal','Healing','heal',0,0,0,0,0,'A quiet breath and a pulse of green light steady Galemur.',''],
 ['win','Victory','win',0,0,0,0,0,'One last flip ends with a grin and a raised fist.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Galemur stumbles to one knee. Its tail drops to the stones.',''],
 ['role','Signal Jam','jam',0,-40,0,0,.85,'Drain up to 35 Signal and block an eligible target’s level 50 special.','P']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15','Level 20 specialty','Level 30 specialty','Level 40','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Disruptor role'];
const timings={2:[0,186],8:[0,208],11:[0,210],15:[0,260,570]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],9:['Flash Strike'],10:['Guard Split']})[i]||[]}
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

// Effects are drawn from the same event clock as the impacts and foley.
// The two forms share hitboxes. Radiant's second ribbon curls in the opposite direction.
const jade=['#dafffa','#47f6e1','#077aa0'],rouge=['#ffdfd2','#ff3758','#980837'],volt=['#fff5b7','#ffbf3d','#e66519'];
function band(c,fn,n,fill,w){
 const left=[],right=[];
 for(let j=0;j<=n;j++){
  const u=j/n,[x,y]=fn(u),[b,d]=fn(u+.0005),h=w*Math.sin(u*Math.PI)**.68/(.00001+Math.hypot(b-x,d-y));
  left.push(x-(d-y)*h,y+(b-x)*h);right.push(y-(b-x)*h,x+(d-y)*h)
 }
 point(c,left.concat(right.reverse()),fill)
}
function breeze(c,x,y,time,alpha,col,r,sz=1,rot=0){
 place(c,x,y,alpha,rot,sz,()=>{
  for(let j=0;j<(r?3:2);j++){
    const spin=(r&&j===2?-1:1),a=spin*(time*.008+j*2.64);
    const tip=u=>{
     const b=a+spin*u*3.12,w=79+42*u;
     return [Math.cos(b)*w,Math.sin(b)*w*.94]
    };
    band(c,tip,33,j===2?gold[1]:col[2],10);band(c,tip,33,j===2?gold[0]:col[1],7);band(c,tip,33,white,2.4)
  }
 })
}
function crescent(c,x,y,d,rot,p,r,sz=1,dir=1){
 const v=clamp((d+127)/427);
 place(c,x,y,pulse(v,0,.29,.53,1),rot,sz,()=>{
  const sweep=ease(v,0,.63);
  const arc=(u,k=0)=>{
   let a=dir*(1.1-.84*sweep-u*1.95+.31);
   return [-191+Math.cos(a)*(199+k)+61*(v-.3),Math.sin(a)*(142+k)]
  };
  band(c,arc,29,p[2],17);
  band(c,arc,29,p[1],13);
  band(c,u=>arc(u,3),29,white,6);
  band(c,u=>arc(u*.84,27),29,r?gold[1]:p[0],3);
  if(r)band(c,u=>arc(u*.71,-27),26,white,2.8);
  if(d<100)star(c,...arc(.38),1-clamp(Math.abs(d)/112),19,p[0],-rot)
 })
}
function heelJet(c,x,y,d,rot,p,r,size=1){
 const a=pulse(d,-146,-20,43,214);
 place(c,x,y,a,rot,size,()=>{
  const grad=c.createLinearGradient(-213,0,26,0);grad.addColorStop(0,p[1]+'00');grad.addColorStop(.82,p[1]+'d7');grad.addColorStop(1,white);
  for(const sign of [-1,1]){
   const f=u=>[-260+300*u,sign*(61-54*u+17*Math.sin(tau*u+d*.017))];
   band(c,f,22,grad,11);band(c,f,22,white+'bf',2.5);
   if(r)band(c,u=>[-240+263*u,sign*(10+57*(1-u)**2)],22,volt[1],2.5)
  }
  star(c,0,0,.93,27,p[0],.45)
 })
}
function dust(c,x,y,d,p,strength=1){
 if(d<0||d>496)return;
 const t=d/496,u=1-(1-t)**3;
 place(c,x,y,1-ease(t,.15,1),0,strength,()=>{
  oval(c,0,0,25+144*u,4+19*u,p[0],3.8*(1-t));
  for(let j=0;j<14;j++){
   const a=(j%2?1:-1),dx=a*(33+(56+75*random(j+1))*u),dy=-(14+55*random(j+15))*Math.sin(t*3.34);
   if(j%3)place(c,dx,dy,.75,d/133+j,.6+random(j),()=>point(c,[-6,0,-4,-4,4,-4,6,0,2,4,-5,3],j%4?'#c6e7ea':'#644b55'));
   else band(c,s=>[dx+s*a*30,dy+(s-.5)**2*35],10,white,3)
  }
 })
}
function palms(c,id,d,j,p,r,source){
 if(d < -223||d>70)return;
 const u=clamp((d+205)/205),f=id===7?64:id===2?(j?18:-25):id===11?(j?36:-36):0;
 const x=mix(source[0],755,u),y=mix(source[1],366+(id===7?52:0),u)+f*Math.sin(Math.PI*u);
 const size=id===13?1.28:id===11?.68:id===7?.61:id===2&&j?.78:.89;
 place(c,x,y,pulse(d,-223,-157,-3,63),f*.008*Math.cos(Math.PI*u),size,()=>{
   const t=c.createLinearGradient(-177,0,10,0);
   t.addColorStop(0,p[1]+'00');t.addColorStop(.86,p[1]+'bc');t.addColorStop(1,p[0]);
   point(c,[-180,-22,0,-43,28,0,0,43,-180,22],t);
   for(let k of [-1,1])band(c,q=>[-168+181*q,k*(9+28*q+10*Math.sin(q*tau+d*.031))],24,white,2.8);
   halo(c,0,0,68,p[1]);
   oval(c,-31,0,16,55,p[0],4);
   oval(c,0,0,33,63,p[2],7);
   oval(c,0,0,33,63,p[1],4);
   oval(c,0,0,28,57,p[0],3);
   c.save();c.scale(.66,1);breeze(c,0,0,d*2,.94,p,r,.4);c.restore();
   star(c,1,1,1,27,p[0],d/98);if(r)star(c,-53,-26,.88,13,volt[0],d/84)
 })
}
// Project the helix into its near and far halves so Galemur passes between them.
function twister(c,x,y,t,a,p,r,front,s=1){
 place(c,x,y,a,0,s,()=>{
   for(let j=0;j<5;j++){
    const u=((t+1200)/944+j/5)%1;
    const radius=63+124*u;
    const path=q=>{
     const z=(front?0:Math.PI)+Math.PI*q;
     const w=radius+15*Math.cos(2*z+t*.012);
     return [w*Math.cos(z)+12*Math.sin(t/117+u*3),121-246*u+29*Math.sin(z)+11*Math.cos(z+t*.008)]
    };
    const pulseAlpha=Math.sin(u*Math.PI);
    c.save();c.globalAlpha*=pulseAlpha*(front?.57:.94);
    band(c,path,27,p[2],11);band(c,path,27,j%2&&r?volt[1]:p[1],7);band(c,q=>[path(q)[0],path(q)[1]-2],27,white,2.6);
    c.restore()
   }
   for(let i=0;i<19;i++){
    const u=(i*.19+t*.0011)%1,th=i*4.43+t*.008;
    if((Math.sin(th)>0)!==front)continue;
    const dx=(76+u*123)*Math.cos(th),dy=132-u*269+18*Math.sin(th);
    if(i%3===0)star(c,dx,dy,Math.sin(u*Math.PI),9,r?volt[1]:p[1],th);
    else place(c,dx,dy,Math.sin(u*Math.PI),th*.18,1,()=>point(c,[-14,1,6,-3,16,0,0,2],p[0]))
   }
 })
}
function shard(c,x,y,a,col,size,angle){
 place(c,x,y,a,angle,size,()=>{
  halo(c,0,0,21,col[1],'9a');
  point(c,[-8,0,0,-14,8,0,0,14],col[2]);point(c,[-7,0,0,-12,6,0,0,11],col[1]);point(c,[-5,0,0,-11,0,9],col[0])
 })
}
// The upward path of a successful transfer differs from a disrupted meter breaking apart.
function transfer(c,t,x,y,p,r,gain=false){
 const dur=gain?335:451;
 if(t<0||t>dur+247)return;
 for(let j=0;j<(gain?4:7);j++){
  const u=clamp((t-j*33)/dur),h=Math.sin(Math.PI*u);
  const f=v=>[mix(772,x,v)+Math.cos(t/65+j)*8,mix(367,y,v)-(79+15*(j%3))*Math.sin(v*Math.PI)+19*Math.sin(t*.017+j)];
  const [a,b]=f(u);
  place(c,0,0,h,0,1,()=>band(c,s=>f(u-Math.min(.23,u)*(1-s)),14,(r?p[0]:volt[0])+'bd',3));
  shard(c,a,b,Math.min(1,3*h),r&&j%2?volt:p,1.08,Math.sin(t*.02+j)*.47)
 }
 gather(c,x,y,t,pulse(t,dur-32,dur+68,dur+173,dur+234),r?volt:p,.65)
}
function drain(c,d,jam,r){
 const a=pulse(d,0,92,268,513);
 const col=r?['#ffe996','#ffa014','#9d3254']:['#ebd8ff','#c28bff','#5834be'];
 place(c,816,269,a,0,1,()=>{
  if(jam){oval(c,0,0,48,48,'#29123dbd');oval(c,0,0,48,48,col[1],5)}
  const prog=ease(d,94,371);
  for(let j=0;j<4;j++){
   const x=-24+16*j,w=11,h=12+10*j;
   place(c,x,19,1,.05,1,()=>{
    c.fillStyle='#341e42';c.fillRect(-w/2-1,-h-1,w+2,h+2);
    c.fillStyle=col[0];c.fillRect(-w/2,-h*(1-prog),w,h*(1-prog));
    if(!jam)shard(c,(j-1.5)*21*prog,-h-prog*31,prog,col,.75,j+prog*3)
   })
  }
  if(jam){line(c,[[-33,-33],[33,33]],col[1],8);line(c,[[-33,-33],[33,33]],white,2)}
 });
 if(!jam&&d>62&&d<515){
  const u=(d-62)/453;
  for(let j=0;j<8;j++)shard(c,771+Math.cos(j*2.4)*(20+71*u),354+Math.sin(j*2.4)*(19+77*u)+41*u*u,1-u,col,.77,j+4*u)
 }
}
function ward(c,x,y,d,p){
 place(c,x,y,pulse(d,-370,-183,148,382),-.1,1,()=>{
  for(let j=0;j<6;j++){
   const a=tau*j/6+.52,u=47+72*ease(d,0,255),b=tau/12;
   const at=z=>[Math.cos(z)*u*.61,Math.sin(z)*u*1.4];
   const [dx,dy]=at(a);
   const gap=ease(d,0,290)*.24;
   point(c,[dx*gap,dy*gap,...at(a-b+.03),...at(a+b-.03)],p[1]+'38');
   line(c,[at(a-b+.02),at(a+b-.02)],p[0],4)
  }
 })
}

// Local milliseconds exclude the lead-in. Position keys track the hips on
// the ground, then follow a jump in stage units above the same floor.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],A=anchors[+r],end=m.end,p=r?rouge:jade,accent=r?volt:sky;
 const rest=ms<0||i===0||ms>=end&&i!==19&&i!==20;
 const id=rest?0:i,t=rest?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end);
 const floor=521;
 const bias=k=>(k>=17&&k<=19||k===38||k===39)?0:A[k].hip[0]-A[0].hip[0];
 const lift=(k,dy)=>floor-A[k].bounds[3]-dy;
 const aim=(when,k,part,x,y)=>[when,x+A[k][part][0]-bias(k),Math.max(0,lift(k,y-A[k][part][1]))];
 const home=[0,300,0],back=[end,300,0];
 const cels=(...seq)=>{let v=0;for(let j=0;j<seq.length&&t>=seq[j];j+=2)v=seq[j+1];return v};
 let pos=[300,0],k=0,ghost=0;
 const path=(...seq)=>{pos=track(t,[home,...seq,back])};
 const streak=(a,b,c,d)=>ghost+=pulse(t,a,b,c,d);
 switch(id){
  case 0:
   k=cels(0,0,195,1,479,0,724,2,1002,0,1123,3,1197,0,1447,1,1691,0,1853,2,2025,0);
   break;
  case 1:{
   k=cels(0,5,56,11,120,12,188,13,263,14,457,16,531,13,675,12,766,20,936,5,1098,33,1237,4,1358,0);
   const h=aim(340,14,'foot',760,375);
   path([72,305,0],[156,366,40],[243,476,74],h,[407,h[1]+9,h[2]-4],[590,448,64],[770,323,0],[969,306,0]);
   streak(155,228,334,411);break
  }
  case 2:case 7:case 11:case 13:{
   const double=id===2||id===11,heavy=id===13;
   k=double?cels(0,4,51,7,116,9,243,7,314,10,471,9,644,4,842,1,1060,0):
    cels(0,heavy?43:5,67,7,122,9,298,10,436,5,612,33,841,0);
   path([90,288,0],[157,321,0],[257,298,0],[354,321,0],[474,294,0],[692,301,0]);break
  }
  case 3:case 5:case 6:case 9:case 12:case 21:{
   const dash=id===9,stealth=id===12,jam=id===21,breaker=id===5,strong=stealth||breaker;
   const arm=strong?10:jam?9:8;
   if(stealth)k=cels(0,40,68,27,127,26,181,13,239,12,302,10,447,9,544,17,607,18,716,19,842,13,938,20,1095,33,1230,40,1388,0);
   else if(dash)k=cels(0,27,97,26,160,6,218,12,292,8,399,27,491,13,596,12,670,20,784,33,880,0);
   else if(breaker)k=cels(0,6,70,17,151,18,219,19,285,10,487,8,565,26,684,12,780,20,912,4,1048,0);
   else if(jam)k=cels(0,43,103,7,173,6,228,12,304,9,487,10,592,26,716,12,842,20,975,4,1091,1,1300,0);
   else k=cels(0,4,91,7,170,5,236,12,291,8,394,27,467,26,557,33,669,4,736,0);
   const h=aim(340,arm,'palm',strong?786:755,stealth?349:381);
   if(dash||stealth){
     path([78,365,0],[147,267,6],[216,stealth?399:345,stealth?74:14],h,[407,h[1]+8,h[2]],[stealth?670:532,423,stealth?65:39],[stealth?944:671,300,0],[stealth?1140:765,290,0]);
   }else if(breaker)path([67,319,7],[174,426,81],h,[413,h[1]+6,0],[661,361,36],[780,293,0]);
   else path([152,286,0],[234,362,jam?31:10],h,[382,h[1]+3,h[2]],[jam?638:521,430,jam?23:4],[jam?847:672,297,0]);
   streak(153,253,344,397);break
  }
  case 4:case 14:{
   const crash=id===14,land=crash?916:752;
   k=crash?cels(0,11,48,17,132,18,203,19,273,15,320,16,498,6,571,13,711,12,911,20,1075,5,1210,33,1352,0):
    cels(0,5,47,12,117,13,222,15,296,16,443,11,537,13,656,12,748,20,858,33,1010,0);
   const h=aim(340,16,'foot',759,417);
   path([42,314,0],[153,438,83],[232,507,74],h,[415,h[1]+8,0],[land-156,434,54],[land,312,0],[land+120,295,0]);
   streak(185,270,338,428);break
  }
  case 8:{
   k=cels(0,11,89,12,176,13,264,16,392,17,474,15,646,14,733,13,868,12,963,20,1127,5,1249,4,1399,0);
   path([73,307,0],[207,437,58],aim(340,16,'foot',749,428),[436,487,37],aim(548,15,'foot',757,328),[625,588,14],[749,465,74],[969,311,0],[1115,290,0]);
   streak(124,249,339,409);streak(446,489,568,672);break
  }
  case 10:{
   k=cels(0,21,92,22,183,23,296,24,409,25,507,23,587,22,684,12,738,20,831,33,961,0);
   const h=aim(340,24,'tail',749,418);
   path([87,273,5],[193,363,35],[258,478,63],h,[396,h[1]+9,65],[511,445,61],[621,349,31],[737,303,0],[840,296,0]);
   streak(180,272,336,398);break
  }
  case 15:{
   k=cels(0,5,67,21,196,43,406,6,552,11,660,17,747,18,838,19,940,13,1002,17,1065,18,1136,19,1222,13,1305,15,1392,43,1579,11,1654,12,1746,13,1845,22,1933,23,2014,24,2112,25,2207,7,2265,8,2372,17,2442,18,2519,19,2584,44,2784,14,2890,13,3048,4,3158,13,3254,12,3338,20,3450,33,3543,0);
   path([258,318,0],[535,284,0],[660,313,19],[834,343,79],[1091,325,84],[1298,343,58],[1459,327,0],[1606,286,0],[1700,341,38],[1826,430,68],[1955,469,51],
    aim(2050,24,'tail',755,418),[2159,526,45],aim(2310,8,'palm',744,367),
    [2432,449,73],[2518,464,82],aim(2620,44,'foot',779,352),[2708,623,29],[2887,459,67],[3060,340,34],[3174,322,55],[3340,306,0],[3455,292,0]);
   streak(1638,1765,2021,2130);streak(2491,2579,2642,2761);break
  }
  case 16:k=cels(0,4,94,28,218,29,516,30,674,29,872,28,1003,33,1153,0);
   path([202,307,0],[505,309,0],[618,274,0],[791,290,0]);break;
  case 17:k=cels(0,31,115,32,289,36,404,33,511,5,648,4,714,0);
   path([155,268,34],[278,263,8],[404,278,0],[611,306,0]);break;
  case 18:k=cels(0,2,103,34,375,1,533,35,808,40,964,1,1083,0);break;
  case 19:k=cels(0,40,91,41,230,5,313,11,399,12,504,17,637,18,788,19,923,13,1030,12,1169,20,1331,35,1458,40,1581,41,1762,42,1972,40,2115,42);
   path([176,313,19],[306,289,0],[513,346,52],[719,388,87],[972,365,65],[1169,313,0],[1347,300,0],[1622,323,22],[1780,308,0]);break;
  case 20:k=cels(0,31,103,32,275,36,412,33,482,36,603,37,848,38,965,39);
   pos=track(t,[home,[175,273,22],[310,272,0],[450,290,0],[600,328,0],[811,370,0],[973,346,0],[1282,337,0]]);break;
 }
 const a=A[k],limit=(v,u,w)=>Math.max(u,Math.min(v,w));
 const x=limit(pos[0]+bias(k),68+a.bounds[2],1048+a.bounds[0]),y=limit(lift(k,pos[1]),161-a.bounds[1],floor-a.bounds[3]),bottom=y+a.bounds[3];
 const world=(key,q=1)=>[x-a[key][0]*q,y+a[key][1]];
 const surge=id===15,energy=[2,7,11,13].includes(id);
 const landTimes={1:770,4:752,5:780,8:969,9:671,10:737,12:944,14:916,15:3340,17:406,19:1169,20:965,21:842};
 const d=t-m.land;
 function under(c,sheet){
  if(!id)return;
  if(ghost>0)lines(c,x-2,y+33,ghost*.94,p,1.35);
  if(id===9||id===12){
   const doubles=id===12?[[83,27,348],[208,12,440]]:[[122,27,334]];
   for(const [time,n,ax] of doubles){
    const u=t-time;
    place(c,ax,521-A[n].bounds[3],pulse(u,-47,20,116,346)*.53,0,1,()=>{
      const w=sizeOf(r,n),tile=r?300:448,buf=r?2:3;
      c.save();c.scale(-1,1);c.drawImage(sheet,n%5*tile+buf,Math.floor(n/5)*tile+buf,tile-2*buf,tile-2*buf,-w/2,-w/2,w,w);c.restore();
      breeze(c,0,12,u,1,p,r,1.02)
    })
   }
  }
  if(surge){
   c.fillStyle='rgba(12,14,41,'+.49*pulse(t,61,578,2674,3225)+')';c.fillRect(53,139,1011,456);
   const v=pulse(t,114,665,1462,1823);
   twister(c,332,362,t,v,p,r,false,1.08);
   breeze(c,341,358,t,v*.94,p,r,1.41);
   if(t>=1660)twister(c,765,362,t,pulse(t,1660,2020,2672,3043),p,r,false,1.15);
   if(t>2490)breeze(c,774,357,t,pulse(t,2490,2640,2769,3090),p,r,1.52)
  }
  if(energy&&id===13)breeze(c,349,372,t,pulse(t,0,86,207,494),p,r,1.24);
  if(id===16||id===18)halo(c,337,393,122,id===16?p[1]:mint[1],'76');
  if(id===18)mend(c,327,370,pulse(t,81,236,761,1098),t);
  if(id===19)breeze(c,x,355,t,pulse(t,307,488,910,1210),p,r,1.39);
  if(id===4||id===14)dust(c,746,510,t-338,p,id===14?1.34:.88);
  if(id===20)dust(c,323,515,t-603,p,.62);
  if(landTimes[id])dust(c,id===20?380:308,517,t-landTimes[id],p,id===15?1.25:id===17?.57:.79)
 }
 function over(c,sheet,q=1){
  if(!id)return;
  const hitPos=(j)=>{
   if(surge)return [[753,418],[754,366],[774,352]][j];
   if(id===8)return j?[756,328]:[750,425];
   return [({12:777,5:781})[id]||755,({1:375,2:366,4:417,7:418,10:418,11:366,12:349,13:366,14:417})[id]||381]
  };
  if(energy){
   let z=A[9],origin=[321+bias(9)-z.palm[0]*q,521-z.bounds[3]+z.palm[1]];
   if(id===7)origin[1]+=55;
   gather(c,...origin,t,pulse(t,0,83,136,284),r?volt:p,id===13?.9:.57);
   for(const [j,h] of m.hits.entries())palms(c,id,d-h,j,p,r,origin)
  }
  if(id===1||id===8||id===4||id===14){
   const [px,py]=hitPos(0),low=id===4||id===14;
   heelJet(c,px,py,d,low?.63:-.34,p,r,low?.88:1);
   crescent(c,px,py,d,low?.48:-.17,p,r,id===8?.76:.83,low?-1:1);
   if(id===8)crescent(c,755,344,d-208,.38,p,r,.95,-1);
  }
  if(id===10||surge){
   const dt=surge?t-2050:d;
   if(dt>-127&&dt<=220)star(c,...world('tail',q),pulse(dt,-125,-48,70,210),27,p[0],-.45);
   crescent(c,752,401,dt,-.51,p,r,.76);
   heelJet(c,754,412,dt,-.34,p,r,.8);
  }
  if(id===5||id===10)ward(c,715,id===5?383:406,d,accent);
  if([3,5,6,9,12,21].includes(id)){
   const [px,py]=hitPos(0);
   heelJet(c,px,py,d,id===12?-.34:0,id===21?accent:p,r,[3,6].includes(id)?.52:.76);
   if(id===12||id===9)crescent(c,px,py,d,-.22,accent,r,.66)
  }
  if(id===10||id===12||id===21)drain(c,d,id===21,r);
  if(id===6||id===7)transfer(c,t-384,422,377,p,r,true);
  if(surge){
   twister(c,332,362,t,pulse(t,33,582,1514,1779),p,r,true,1.08);
   if(t>1650)twister(c,765,362,t,pulse(t,1620,2039,2656,2940)*.42,p,r,true,1.15);
   if(t>1300)star(c,...world('eye',q),pulse(t,1388,1515,1541,1666),25,sky[0],.12);
   heelJet(c,751,365,t-2310,-.16,p,r,.87);
   heelJet(c,774,352,t-2620,.23,p,r,1.29);
   crescent(c,774,358,t-2620,.27,p,r,.94,-1);
   if(t>2720)transfer(c,t-2758,417,377,p,r)
  }
  if(m.land)for(let j=0;j<m.hits.length;j++){
   const age=d-m.hits[j],sz=surge?(j===2?1.39:.86):id===14?1.2:[2,3,6,7,11].includes(id)?.61:.9;
   burst(c,...hitPos(j),age,id===21?accent:p,sz)
  }
  if(id===16){
   ward(c,449,364,t-520,p);
   burst(c,454,365,t-520,p,.68)
  }
  if(id===18)gather(c,...world('chest',q),t,pulse(t,126,294,669,991),mint,.67);
  if(id===19){
   star(c,...world('eye',q),pulse(t,1310,1469,1531,1620),16,p[0],.2);
   star(c,...world('fist',q),pulse(t,1654,1765,1932,2167),22,volt[0],.34)
  }
 }
 return {x,y,k,radiant:r,ghost,under,over,bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Galemur',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const width=sizeOf(radiant,s.k);return {freeFlight:true,ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet)],fx:[()=>s.over(g,sheet,Math.abs(g.getTransform().d/g.getTransform().a)||1)]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
