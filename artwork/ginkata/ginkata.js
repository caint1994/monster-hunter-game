// Scanborn • Ginkata. Render-only definitions. Combat rules remain in the game.
(() => {
'use strict';
const anchors=[[{"left":[-131.9,-21.9],"right":[124,63.4],"foot":[-45.7,72.9],"pivot":[-16.1,146.3],"face":[-41.2,-48.5],"bounds":[-140.4,-141,146.9,147.5],"width":301.45},{"left":[-131.9,-21.9],"right":[124,63.4],"foot":[-45.7,72.9],"pivot":[-16.1,146.3],"face":[-40.7,-49.4],"bounds":[-140.4,-140.4,146.9,147.5],"width":301.45},{"left":[-131.9,-21.9],"right":[124,63.4],"foot":[-45.7,72.9],"pivot":[-16.1,146.3],"face":[-41.8,-47.3],"bounds":[-140.4,-142,146.9,147.5],"width":301.45},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[104.4,-47.2],"face":[-44.4,-35.6],"left":[-131.6,77.7],"bounds":[-142.8,-128,147.7,142.2],"width":302.03},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[135.2,-17.3],"face":[-26.2,-34.3],"left":[-110.9,-15.3],"bounds":[-132.3,-125.8,159.8,142.2],"width":326.2},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[121.1,45.8],"face":[-48.2,-36.7],"left":[-146.7,-80.6],"bounds":[-170.2,-131.2,143.9,142.2],"width":347.07},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[102,-28.9],"face":[-59.1,-28.4],"left":[-183.7,1.3],"bounds":[-186.2,-127.4,125.8,142.2],"width":378.92},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[93.9,-75.1],"face":[-67.6,-10.4],"left":[-157.6,75.7],"bounds":[-166.9,-146.1,118.1,142.2],"width":340.48},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[130,1.8],"face":[-54.2,-32.2],"left":[-116.5,86.5],"bounds":[-136.2,-130.1,140,142.2],"width":291.05},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-45.7,-35.8],"right":[-118.9,50],"left":[8.2,104.3],"bounds":[-129.6,-129.1,145.5,142.2],"width":297.64},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-52.8,-33.9],"right":[-164.2,-7.6],"left":[115.6,45.3],"bounds":[-168,-134,138.9,142.2],"width":342.67},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-39.5,-50],"right":[-137,-92],"left":[119.6,48.5],"bounds":[-154.3,-139.5,149.9,142.2],"width":315.21},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[123.2,10.9],"face":[-59.1,-30.2],"left":[-176.4,-8.3],"bounds":[-179,-129.1,134,142.2],"width":364.64},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-48.1,-32.3],"right":[-110.7,44.7],"left":[-111.9,-24.7],"bounds":[-134,-129.6,146.1,142.2],"width":298.74},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-50.8,-32],"right":[-146.6,45.5],"left":[-169.9,-30.4],"bounds":[-181.8,-131.8,144.4,142.2],"width":370.13},{"pivot":[2.1,140.4],"foot":[-63.7,82.4],"right":[107.9,-43.4],"face":[-26.6,-43.9],"left":[-110.5,68.1],"bounds":[-129.1,-129.6,159.8,142.2],"width":326.2},{"pivot":[-2.1,140.4],"foot":[64.5,63.4],"right":[-131.3,-32.2],"face":[35,-44.8],"left":[22.7,86.1],"bounds":[-153.8,-133.4,78,142.2],"width":314.12},{"pivot":[2.1,140.4],"foot":[49.6,82.5],"right":[144.2,8.1],"face":[-29.4,-48.4],"left":[-135,-3.2],"bounds":[-140,-145.5,148.3,142.2],"width":303.13},{"pivot":[2.1,140.4],"foot":[-87.6,5.6],"right":[132.6,-62.1],"face":[-12.4,-54.5],"left":[-15.2,89.9],"bounds":[-96.1,-132.3,168.6,142.2],"width":343.77},{"pivot":[2.1,140.4],"foot":[-140.9,-23.2],"right":[148.2,-46.5],"face":[7,-53.3],"left":[58.3,71.1],"bounds":[-146.6,-119.7,182.9,142.2],"width":372.33},{"pivot":[2.1,140.4],"foot":[-130.9,35.2],"right":[137.4,-16.4],"face":[-12.1,-50.8],"left":[84.8,71.9],"bounds":[-136.2,-131.2,159.3,142.2],"width":325.1},{"pivot":[53.1,140.4],"foot":[-68,136.9],"right":[99.1,-52.1],"face":[-53.1,-16.8],"left":[-152.7,50.9],"bounds":[-158.2,-111.5,140,142.2],"width":322.9},{"pivot":[2.1,140.4],"foot":[-136.3,6.9],"right":[139.7,-27],"face":[-14.4,-48.5],"left":[62.8,90.5],"bounds":[-142.2,-132.9,170.8,142.2],"width":348.16},{"pivot":[76.3,88],"foot":[-71.5,93.6],"right":[95.8,-88.5],"face":[-49.3,-44.4],"left":[-138.9,-67.1],"bounds":[-151.6,-142.8,145,108.2],"width":309.72},{"pivot":[45,115.3],"foot":[-113,-57.9],"right":[133.5,-35],"face":[-25.9,-49.1],"left":[73.2,79.9],"bounds":[-119.2,-139.5,162.5,123],"width":331.69},{"pivot":[53.1,140.4],"foot":[-96.1,136.9],"right":[72.4,-38.7],"face":[-64.6,-12.1],"left":[-179.1,96.3],"bounds":[-181.8,-108.7,123.6,142.2],"width":370.13},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[120.5,52.2],"face":[-46.5,-25.7],"left":[-122.2,64.9],"bounds":[-135.1,-118.1,146.1,142.2],"width":298.74},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[152.3,-44.5],"face":[-39.8,-51.6],"left":[-174.5,-31.4],"bounds":[-176.8,-149.4,156.5,142.2],"width":360.24},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-48.2,-42.2],"right":[-103.3,51.2],"left":[-150.3,-48.2],"bounds":[-158.2,-136.7,145,142.2],"width":322.9},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[111.8,-51.2],"face":[-53.8,-36],"left":[-174,23.5],"bounds":[-180.1,-132.9,140,142.2],"width":366.83},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[96.6,98],"face":[-29.4,-43.9],"left":[-106,93.9],"bounds":[-132.3,-131.8,157.6,142.2],"width":321.8},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[151.1,9.5],"face":[-34.5,-52.8],"left":[-161.6,4.8],"bounds":[-168,-146.6,154.9,142.2],"width":342.67},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[129.1,-91.9],"face":[-38.4,-50.2],"left":[-153.4,-89.8],"bounds":[-167.5,-149.9,152.7,142.2],"width":341.57},{"pivot":[2.1,140.4],"foot":[-29.1,87.8],"right":[88.4,-128.2],"face":[-44.3,-49.6],"left":[-121.4,-124.2],"bounds":[-153.8,-152.1,149.9,142.2],"width":314.12},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-48.3,-28],"right":[-110,32.2],"left":[-123.5,-3.7],"bounds":[-138.9,-126.3,146.1,142.2],"width":298.74},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-27.9,-35.7],"right":[-103.9,48.3],"left":[-108.1,8.8],"bounds":[-123.6,-114.8,156,142.2],"width":318.51},{"pivot":[53.1,140.4],"foot":[-58.5,101.3],"right":[143.1,54.4],"face":[-9.5,-43.4],"left":[-93.7,72.9],"bounds":[-96.1,-125.8,173,142.2],"width":352.56},{"pivot":[50.9,139.7],"foot":[-64,136.9],"right":[119.9,79.8],"face":[-60.2,15.6],"left":[-133.4,113.3],"bounds":[-137.8,-121.9,135.1,143.3],"width":293.25},{"pivot":[65.6,139],"foot":[-62.3,136.9],"right":[108.8,106.1],"face":[-67.1,41.5],"left":[-149.8,124],"bounds":[-152.1,-115.9,126.3,145],"width":310.82},{"pivot":[24.5,140.4],"foot":[-46.7,136.9],"face":[-38.7,-52.2],"right":[-69.2,-56.5],"left":[-82.3,-50.3],"bounds":[-90.6,-146.1,151.6,142.2],"width":309.72},{"pivot":[24.5,140.4],"foot":[-46.7,136.9],"face":[-66.3,-12.4],"right":[-110.4,-10.2],"left":[-129.1,-13.9],"bounds":[-131.2,-153.2,125.2,142.2],"width":313.02},{"pivot":[101.3,94.1],"foot":[-90.7,120.7],"right":[110.5,-21.9],"face":[-65.3,-15.7],"left":[-152.9,13],"bounds":[-155.4,-144.4,117.5,142.2],"width":317.41},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[117.9,-65.7],"face":[-48.2,-38.1],"left":[-117.8,19.6],"bounds":[-120.3,-132.9,145,142.2],"width":296.54},{"pivot":[-2.1,140.4],"foot":[88.5,81],"right":[-135.3,-40.4],"face":[14.6,-47.7],"left":[126.8,-5.6],"bounds":[-166.4,-125.8,129.1,142.2],"width":339.38},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-56.8,-32.5],"right":[-133.5,31.8],"left":[-142,-25.8],"bounds":[-164.7,-130.1,136.2,142.2],"width":336.08},{"pivot":[53.1,140.4],"foot":[-72,136.9],"right":[83.2,-66.8],"face":[-67.6,-12.3],"left":[-180.4,17.6],"bounds":[-182.9,-134,108.2,142.2],"width":372.33},{"pivot":[2.1,140.4],"foot":[-60.5,107.4],"right":[127.9,-27.5],"face":[-32.8,-39.4],"left":[-101,84.5],"bounds":[-108.7,-139.5,158.2,142.2],"width":322.9},{"pivot":[2.1,140.4],"foot":[-73.2,84.5],"right":[127,-66],"face":[-40.9,-46.9],"left":[-133.9,-75.8],"bounds":[-144.4,-147.7,150.5,142.2],"width":307.53},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[135.9,41.2],"face":[-52.9,-19.6],"left":[-147.4,89.3],"bounds":[-158.7,-113.7,140.6,142.2],"width":324},{"pivot":[34.2,140.4],"foot":[-46.7,136.9],"right":[116.6,39.9],"face":[-38.7,-47.7],"left":[-121.6,58.3],"bounds":[-125.2,-141.7,151.6,142.2],"width":309.72}],[{"left":[-125.1,81.5],"right":[133.2,-85.8],"foot":[-35.1,126.8],"pivot":[-11.1,132.2],"face":[-40.3,-36.3],"bounds":[-141.7,-142.8,150.6,147.2],"width":307.73},{"left":[-125.1,81.5],"right":[133.2,-85.8],"foot":[-35.1,126.8],"pivot":[-11.1,132.2],"face":[-39.8,-37.3],"bounds":[-141.7,-142.8,150.6,147.2],"width":307.73},{"left":[-125.1,81.5],"right":[133.2,-85.8],"foot":[-35.1,126.8],"pivot":[-11.1,132.2],"face":[-40.8,-35],"bounds":[-141.7,-142.8,150.6,147.2],"width":307.73},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[119.5,-59.9],"face":[-53.3,-26.7],"left":[-148.8,87.3],"bounds":[-159.3,-121.4,137.3,139.5],"width":325.1},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[153.7,-24],"face":[-36.7,-27.6],"left":[-124.9,-29.3],"bounds":[-153.2,-121.4,159.3,139.5],"width":325.1},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[140.5,48.9],"face":[-56.6,-27.4],"left":[-159.9,-95.3],"bounds":[-190.6,-125.2,149.4,139.5],"width":387.7},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[118.3,-39.9],"face":[-65.9,-17.8],"left":[-203.4,2.3],"bounds":[-208.1,-123.6,131.8,139.5],"width":422.85},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[106.9,-90],"face":[-72.7,1],"left":[-175.3,84.3],"bounds":[-184,-115.9,131.2,139.5],"width":374.52},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[149.3,-2.7],"face":[-61.7,-22.1],"left":[-130.7,100.2],"bounds":[-152.1,-126.3,153.2,139.5],"width":313.02},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-54.4,-26.7],"right":[-125,84.3],"left":[-130.4,69.2],"bounds":[-146.1,-122.5,104.3,139.5],"width":298.74},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-60.4,-23.9],"right":[-187.3,-53.2],"left":[-98.8,98.2],"bounds":[-201.5,-131.8,102.1,139.5],"width":409.67},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-48.9,-41.7],"right":[-110.2,-96.8],"left":[-152.8,4.4],"bounds":[-160.4,-133.4,97.2,139.5],"width":327.3},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[142.7,14],"face":[-65.9,-19.7],"left":[-196.2,-8.3],"bounds":[-204.3,-125.2,150.5,139.5],"width":415.16},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-56.4,-22.9],"right":[-125.2,58.2],"left":[-125.6,-38.9],"bounds":[-154.9,-125.8,104.3,139.5],"width":316.31},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-58.7,-22.2],"right":[-163.6,55.4],"left":[-187,-40.3],"bounds":[-204.8,-130.1,103.8,139.5],"width":416.26},{"pivot":[2.1,140.4],"foot":[-63.7,82.4],"right":[122.8,-56.4],"face":[-37.2,-37.2],"left":[-124.9,81.6],"bounds":[-145.5,-125.2,141.7,139.5],"width":297.64},{"pivot":[-2.1,140.4],"foot":[64.5,63.4],"right":[-150.2,-37.6],"face":[44.9,-37],"left":[15.6,104.6],"bounds":[-155.4,-128,75.8,139.5],"width":317.41},{"pivot":[2.1,140.4],"foot":[49.6,82.5],"right":[163.5,12.2],"face":[-39.8,-41.3],"left":[-154.2,1.3],"bounds":[-158.7,-140.6,173.5,139.5],"width":353.66},{"pivot":[2.1,140.4],"foot":[-87.6,5.6],"right":[151,-69.1],"face":[-24,-49.8],"left":[-19.7,109.1],"bounds":[-94.5,-129.6,156.5,139.5],"width":319.61},{"pivot":[2.1,140.4],"foot":[-140.9,-23.2],"right":[166.1,-54.8],"face":[-5.3,-51.4],"left":[71,86.3],"bounds":[-142.8,-117.5,173,139.5],"width":352.56},{"pivot":[2.1,140.4],"foot":[-130.9,35.2],"right":[157.1,-15.4],"face":[-23.6,-46.2],"left":[100.7,83.5],"bounds":[-135.6,-128,163.6,139.5],"width":333.89},{"pivot":[53.1,140.4],"foot":[-68,136.9],"right":[111.3,-67.7],"face":[-60.9,-6.9],"left":[-171.8,55.6],"bounds":[-176.8,-104.9,139.5,139.5],"width":360.24},{"pivot":[2.1,140.4],"foot":[-136.3,6.9],"right":[158.8,-31.8],"face":[-25.8,-43.5],"left":[79,101.8],"bounds":[-138.9,-130.1,165.3,139.5],"width":337.18},{"pivot":[76.3,88],"foot":[-71.5,93.6],"right":[107.7,-104.3],"face":[-57.4,-34.8],"left":[-155.8,-77.2],"bounds":[-174.1,-139.5,137.3,104.9],"width":354.75},{"pivot":[45,115.3],"foot":[-113,-57.9],"right":[152.7,-39.8],"face":[-36.5,-42.5],"left":[89.4,91.2],"bounds":[-117,-135.6,157.1,123.6],"width":320.71},{"pivot":[53.1,140.4],"foot":[-96.1,136.9],"right":[85.4,-53.6],"face":[-70.6,-1.1],"left":[-197.6,103.1],"bounds":[-204.3,-103.2,109.8,139.5],"width":415.16},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[139.1,58.6],"face":[-55.1,-16.5],"left":[-138.8,75.6],"bounds":[-152.1,-111.5,151,139.5],"width":310.82},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[171.6,-48.6],"face":[-49,-43.1],"left":[-194.3,-31.8],"bounds":[-200.4,-146.1,175.2,139.5],"width":407.47},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-56.6,-32.8],"right":[-121.2,59.5],"left":[-168.8,-54.9],"bounds":[-181.8,-130.7,103.8,139.5],"width":370.13},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[129.7,-59.5],"face":[-61.4,-26],"left":[-192.9,28.9],"bounds":[-198.2,-128,136.7,139.5],"width":403.08},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[107.6,114.3],"face":[-39.8,-36.8],"left":[-118.4,109.2],"bounds":[-146.1,-126.9,145,139.5],"width":298.74},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[170.5,12.9],"face":[-44.3,-45],"left":[-180.5,10.6],"bounds":[-186.2,-141.7,179.6,139.5],"width":378.92},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[145.3,-103.3],"face":[-47.7,-41.9],"left":[-169.8,-100.8],"bounds":[-190.6,-149.9,159.8,139.5],"width":387.7},{"pivot":[2.1,140.4],"foot":[-29.1,87.8],"right":[96.1,-146.3],"face":[-52.8,-40.5],"left":[-131.5,-141.1],"bounds":[-172.4,-160.4,142.8,139.5],"width":351.46},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-56.6,-18.6],"right":[-126.2,43.5],"left":[-139.4,-15.3],"bounds":[-161.5,-123,104.3,139.5],"width":329.49},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-38.5,-28.9],"right":[-120,59.6],"left":[-124.1,-2.8],"bounds":[-146.1,-109.8,102.7,139.5],"width":298.74},{"pivot":[53.1,140.4],"foot":[-58.5,101.3],"right":[159.2,65.7],"face":[-21.2,-39.2],"left":[-110.8,82.7],"bounds":[-116.4,-123.6,180.1,139.5],"width":366.83},{"pivot":[50.9,139.7],"foot":[-64,136.9],"right":[137.9,87.8],"face":[-65.9,26.6],"left":[-148.6,126],"bounds":[-152.7,-98.8,146.1,141.7],"width":311.92},{"pivot":[65.6,139],"foot":[-62.3,136.9],"right":[127.9,110.9],"face":[-70.8,53.3],"left":[-168.8,129.1],"bounds":[-175.7,-74.7,135.6,143.9],"width":358.05},{"pivot":[24.5,140.4],"foot":[-46.7,136.9],"face":[-48.1,-43.9],"right":[-78.8,-73.8],"left":[-93.6,-66.5],"bounds":[-101,-140.6,104.3,139.5],"width":287.76},{"pivot":[24.5,140.4],"foot":[-46.7,136.9],"face":[-71,-0.8],"right":[-128.9,-16.9],"left":[-147,-22.2],"bounds":[-155.4,-127.4,100.5,139.5],"width":317.41},{"pivot":[101.3,94.1],"foot":[-90.7,120.7],"right":[126.2,-33.8],"face":[-71,-4.4],"left":[-171.3,20],"bounds":[-177.9,-116.4,130.1,139.5],"width":362.44},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[132.1,-79.4],"face":[-56.6,-28.8],"left":[-137.2,22.7],"bounds":[-144.4,-126.9,135.1,139.5],"width":295.44},{"pivot":[-2.1,140.4],"foot":[88.5,81],"right":[-154,-46.8],"face":[26.1,-42.6],"left":[146.5,-4.5],"bounds":[-159.8,-122.5,151,139.5],"width":326.2},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"face":[-64,-22.2],"right":[-148.2,45],"left":[-155.4,-40.2],"bounds":[-185.1,-125.2,102.7,139.5],"width":376.72},{"pivot":[53.1,140.4],"foot":[-72,136.9],"right":[96.7,-81.3],"face":[-72.7,-0.9],"left":[-200.1,16.9],"bounds":[-208.1,-117.5,119.2,139.5],"width":422.85},{"pivot":[2.1,140.4],"foot":[-60.5,107.4],"right":[146.9,-32.9],"face":[-42.7,-31.9],"left":[-112.9,100.3],"bounds":[-115.3,-134.5,151.6,139.5],"width":309.72},{"pivot":[2.1,140.4],"foot":[-73.2,84.5],"right":[143.2,-77.3],"face":[-49.8,-38.3],"left":[-151.5,-84.8],"bounds":[-166.9,-148.3,157.6,139.5],"width":340.48},{"pivot":[53.1,140.4],"foot":[-46.7,136.9],"right":[155.2,45.6],"face":[-60.7,-9.7],"left":[-164.6,98.8],"bounds":[-175.2,-106.5,165.3,141.7],"width":356.95},{"pivot":[34.2,140.4],"foot":[-46.7,136.9],"right":[134.6,48],"face":[-48.1,-39.4],"left":[-137.3,70.1],"bounds":[-141.7,-136.2,142.8,139.5],"width":292.15}]];
const names=["Ready","Breathe","Watch","Gather","Draw","High cut","Sweep","Low cut","Recoil","Second draw","Backhand","Reverse lift","Thrust","Cross","Double edge","Chamber","Pivot","Turn away","Heel up","Whirl contact","Heel through","Land","Side kick","Jump","Axe","Hammer","Root","Unfurl","Sow","Send","Low guard","Open","Raise","Gale","Fan wall","Brace","Tumble","Kneel","Down","Salute","Bow","Flash","Snap","Spin sweep","Bladed cross","Bladed lunge","Back sweep","Float","Gust","Rest"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Ginkata watches its opponent over its leading fan.',''],
 ['physical','Fan Slash','slash',1,20,100,5,1,'A quick step and a sweeping cut with the edge of one fan.','L'],
 ['energy','Razor Leaves','leaf',1,-35,95,5,1,'Three leaves fly in an arc. A hit has a 30% chance to root.','PPP'],
 ['jab','Quick Jab','slash',0,5,100,5,.60,'A short thrust with a folded fan takes priority.','L'],
 ['slam','Surge Slam','leap',1,10,80,12,1.5,'A jumping heel strike lands late in the turn.','D'],
 ['breaker','Rift Breaker','kick',1,-55,90,5,1.55,'Ginkata springs forwards with a straight side kick.','K'],
 ['spark','Signal Tap','slash',5,30,100,5,.65,'A flick of a fan restores 30 Signal.','L'],
 ['wave','Energy Ripple','leaf',10,10,95,5,.55,'A gust rolls out from the fans and restores 10 Signal.','P'],
 ['cleave','Whirl Kick','kick',15,-15,100,20,1.20,'Ginkata pivots on one foot and whips its heel round.','U'],
 ['dash','Flash Strike','slash',20,-20,95,5,1.10,'Ginkata darts in with a low rising slash. This move takes priority.','U'],
 ['breach','Guard Split','slash',30,-25,100,5,1.05,'An outward sweep of both fans splits the opposing guard.','B'],
 ['rush','Pulse Rush','leaf',40,-40,90,5,.85,'Ginkata casts two quick gusts. This move takes priority.','PP'],
 ['special','Healing Winds','wind',50,0,0,0,0,'Both fans lift a wind that restores up to 30% HP to each living ally.',''],
 ['burst','Fan Flurry','combo',60,-55,85,10,1.16,'Three cuts mend one ally by up to 8% HP. Radiant crosses its blades.','LRU'],
 ['crash','Titan Crash','leap',80,-65,80,15,2.4,'Ginkata drops into a heavy overhead fan strike.','D'],
 ['surge','Autumn Tempest','surge',0,0,0,0,1.8,'Two fan cuts and a spinning kick restore up to 20% of Ginkata’s HP.','LRU'],
 ['guard','Guard','guard',0,30,0,0,0,'Ginkata crosses its fans to catch the incoming blow.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Ginkata rocks back and regains its balance.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Ginkata regains HP and returns to its stance.',''],
 ['win','Victory','win',0,0,0,0,0,'Ginkata flourishes both fans and bows.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Ginkata sinks to one knee, fans touching the ground.',''],
 ['role','Team Heal','wind',0,-40,0,0,0,'Ginkata sweeps both fans out to restore up to 15% HP to each living ally.','']
];

const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Support role'];
const timings={2:[0,83,163],8:[0],11:[0,210],13:[0,238,469],15:[0,257,535]};
const ends=[2100,1270,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2312,1190];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=[16].includes(i),land=chain?(i===15?2050:340):0;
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
function contact(c,x,y,t,col,n=1,tilt=0){
 if(t< -22||t>316)return;
 const q=clamp(t/316),z=1-(1-q)**3;
 place(c,x,y,1-ease(q,.34,1),tilt,n,()=>{
  halo(c,0,0,97*(1-q),col[1]);
  if(q<.52){
   let r=1-q*1.87;
   point(c,[-52*r,-4,-15*r,-12,-10*r,-47*r,8*r,-16,76*r,-28*r,28*r,0,67*r,26*r,0,16,-27*r,56*r,-18*r,7],col[1]);
   star(c,0,0,1,36*r,col[0],.47)
  }
  oval(c,7*z,0,19+38*z,16+94*z,col[0],(1-q)*3,.14);
  for(let j=0;j<14;j++){
    let a=2.4*j,d=(49+random(j)*70)*z;
    place(c,18*z+d*cos(a),d*sin(a)*.8,1,a,1-q,()=>{
      point(c,[-18,0,3,-3,26,0,4,4],col[j%2]);point(c,[-9,0,1,-1,21,0,0,2],white)
    })
  }
 })
}
const leafPal=['#f8ffc0','#b5f143','#297c34'],sunset=['#fffac2','#ffae1f','#ec3f29'];
// Rounded bilobate ginkgo and thin willow blades are painted in flight.
function leaf(c,x,y,a,angle,size,p,sharp=false){
 place(c,x,y,a,angle,size,()=>{
  if(sharp){
    point(c,[-31,1,-11,-10,11,-9,31,-3,6,10,-9,9],p[2]);
    point(c,[-31,1,-11,-10,11,-9,31,-3],p[1]);
    point(c,[-25,1,1,-3,33,-4,3,0],p[0]);
    point(c,[-30,2,4,7,34,-4,9,11,-13,9],p[0]+'ce')
  }else{
   c.beginPath();c.moveTo(-17,0);c.lineTo(4,-15);c.bezierCurveTo(18,-20,24,-4,11,0);c.bezierCurveTo(24,5,18,20,4,15);c.closePath();c.fillStyle=p[1];c.fill();
   point(c,[-17,0,14,1,5,14],p[2]+'a3');line(c,[[-21,0],[-11,0],[9,-8]],p[0],1.6);line(c,[[-11,0],[9,7]],p[0],1.5)
  }
 })
}
function scatter(c,x,y,t,p,z=1){
 if(t<0||t>=415)return;
 const u=t/415,f=1-(1-u)**3;
 for(let h=0;h<9;h++){
  const s=h*2.4,o=(57+79*random(h+8))*f*z;
  leaf(c,x+o*cos(s),y+o*sin(s)*.68+54*u*u,1-ease(u,.44,1),s+u*6,.27+.27*random(h),p,h%3===1)
 }
}
// Arc follows the leading edge of the fan. Radial glints mark individual blade tips.
function sweep(c,X,Y,t,p,side,r,size=1,kick=false){
 if(t< -140||t>335)return;
 let b=ease(t,-127,40),u=ease(t,0,300),w=pulse(t,-130,-38,68,311);
 if(kick){
  place(c,X+32*u,Y,w,side*.14,size,()=>{
    // A heel trail follows the foot across the target instead of tracing a fan edge.
    const z=1-b;
    for(let j=0;j<3;j++){
      const h=j*19-25+z*49;
      c.beginPath();c.moveTo(-232,h+52);c.quadraticCurveTo(-115,h-41,32,h+2);c.quadraticCurveTo(-122,h-14,-232,h+52);
      c.fillStyle=[p[2]+'99',p[1],p[0]][j];c.fill()
    }
    for(let j=0;j<5;j++)leaf(c,-175+36*j,28*cos(j+t/54),1-u,t/99+j,.46,p)
  })
 }else place(c,X-62+u*26,Math.min(382,Y),w,side*.43,size*.94,()=>{
  let mid=side*((1-b)*1.93-.18);
  function ribbon(rad,max,wide,col,d=0) {
   c.beginPath();
   for(let i=0;i<=24;i++){const k=i/24,h=mid+side*(k-.5)*max,rr=rad+d; c[i?'lineTo':'moveTo'](cos(h)*rr,sin(h)*rr*1.28)}
   for(let i=24;i>=0;i--){const k=i/24,h=mid+side*(k-.5)*max,rr=rad+d-wide*sin(k*PI);c.lineTo(cos(h)*rr,sin(h)*rr*1.28)}
   c.fillStyle=col;c.fill()
  }
  const radius=96+u*45;
  ribbon(radius,2.88,38,p[2]+'8d');
  ribbon(radius,2.66,20,p[1]);ribbon(radius+2,2.38,9,p[0]);
  if(r&&!kick){
   ribbon(radius+16,2.89,5,steel[0]);ribbon(radius-31,2.32,4,steel[1]);
   for(let i=0;i<5;i++){
    const a=mid+(i-2)*.45;
    place(c,cos(a)*radius,1.28*sin(a)*radius,1-u,a,.86,()=>{
      point(c,[-23,-9,40,-15,4,9,-20,16],steel[1]);point(c,[-19,-6,40,-15,1,1],white)
    })
   }
  }else ribbon(radius-32,2.22,5,p[0]+'b5')
 })
 if(t>=0){contact(c,X,Y,t,r&&!kick?steel:p,.78*size,side*.5);scatter(c,X,Y,t,p,size)}
}
function spiral(c,x,y,t,amount,p,front,high,rad){
 if(amount<=.002)return;
 let drift=high?1:.78;
 for(let j=0;j<3;j++){
  let u=(t/829+j/3)%1;if(u<0)u++;
  let phase=6.28*(t/665+j*.31),R=(91+82*sin(u*PI))*drift;
  let level=y+124-u*235*drift;
  const position=(s)=>[x+R*cos(s),level+R*.19*sin(s)-13*(s-phase)];
  let a=sin(PI*u)*amount;
  place(c,0,0,a,0,1,()=>{
   for(let n=0;n<44;n++){
    let s=phase+n*.106;
    if((sin(s)>0)!==front)continue;
    const h=sin(n/44*PI),q=position(s),v=position(s+.109);
    point(c,[q[0],q[1]-6*h,v[0],v[1]-7*h,v[0],v[1]+5*h,q[0],q[1]+6*h],mint[1]+'86');
    line(c,[q,v],mint[0],Math.max(.2,2.1*h));
    if(n%11===0)leaf(c,...q,1,s+t/111,.61,n%2?mint:p)
   }
  })
 }
 if(front){
   for(let h=0;h<9;h++){
    const v=(t/739+h*.11)%1;
    if(v<=0)continue;
    let l=x+(h%2?-1:1)*(75+random(h+8)*72),b=y+126-v*268;
    place(c,l,b,amount*sin(v*PI),0,.86+.21*sin(h),()=>{
     halo(c,0,0,28,mint[1]);
     point(c,[-3,-12,3,-12,3,-3,12,-3,12,3,3,3,3,12,-3,12,-3,3,-12,3,-12,-3,-3,-3],mint[0])
    })
   }
 }else place(c,x,511,amount,0,1,()=>{
  oval(c,0,0,153,29,'#46ffbf24');oval(c,0,0,155,29,mint[1],2.2);oval(c,0,0,133,24,mint[0],1.7);
  for(let h=0;h<8;h++){const a=h*.7854+t/720;star(c,143*cos(a),26*sin(a),.83,6,p[0],0)}
 })
}
function wheel(c,x,y,t,q,front,r,p){
 if(!q)return;
 place(c,x,y,q,-.19,1,()=>{
   for(let j=0;j<48;j++){
    const a=(j/48)*tau+t/72;
    if((sin(a)>0)!==front)continue;
    const rad=163+sin(t/66)*12;
    let u=cos(a)*rad,v=sin(a)*rad*.32;
    const z=j%24/24;
    point(c,[u,v,cos(a+.14)*rad,sin(a+.14)*rad*.32,cos(a+.14)*(rad-10*z),sin(a+.14)*rad*.32+14*z,u,v+14*z],(r?steel[1]:p[1])+'9e');
    line(c,[[u,v],[cos(a+.14)*rad,sin(a+.14)*rad*.32]],p[0],3*z+.2);
    if(j%6===0)leaf(c,u,v,1,a+t/199,.56,p,true)
   }
 })
}
function gust(c,x,y,t,h,p,i,r){
 const travel=i===2?264:169; if(t< -travel||t>280)return;
 const v=ease(t,-travel,0),q=ease(t,0,245),angle=(h-1)*.57;
 let a=x+(748-x)*v+q*74,dy=mix(y,357+(h-1)*32,v)+Math.sin(v*PI)*angle*149+q*37*angle;
 place(c,a,dy,pulse(t,-travel,-travel+45,-12,104),angle*cos(v*PI)*.89,.9+.23*v,()=>{
   for(let s of [-1,0,1]){
     let n=s?60:127;
     point(c,[-n,s*17,-9,s*6-5,20,1+s*7,-23,s*10+3],s?p[0]+'d9':p[1]+'a1')
   }
   if(i===2){leaf(c,0,0,1,t*.022,1.26,p,true);star(c,18,-5,.87,8,white,t/73)}
   else{
    for(let s of [-1,1]){let d=s*9;c.beginPath();c.moveTo(d-39,-82);c.quadraticCurveTo(d+43,0,d-39,82);c.quadraticCurveTo(d+16,0,d-39,-82);c.fillStyle=s>0?p[1]:p[0];c.fill()}
    for(let j=-1;j<=1;j++)leaf(c,-18+9*cos(j),j*34,.95,t*.018+j,.71,p)
   }
 })
 if(t>=0){burst(c,748,357+(h-1)*32,t,p,.68);scatter(c,748,349,t,p,.66)}
}

// A move has one gameplay result. Multiple impacts inside a combination are presentation only.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],t=ms-m.land,a=anchors[+r],p=r?sunset:leafPal,v=r?steel:amber;
 const under=[],above=[];
 let x=300,y=378,k=0,ghost=0,lift=0;
 const pt=(part,s=1,j=k)=>[x-a[j][part][0]*s,y+a[j][part][1]];
 function choose(keys,clock=ms){k=0;for(let [stamp,j] of keys)if(clock>=stamp)k=j}
 function course(keys,clock=ms){[x,lift]=track(clock,keys.map(([f,h,w=0])=>[f,h,w]))}
 const reach=(j,part='left',to=737)=>to+a[j][part][0];
 function gleam(where,f,col=v,n=14){
  if(f<.01)return;
  above.push((c,sheet,s)=>{const [ax,ay]=pt(where,s);place(c,ax,ay,f,0,1,()=>{halo(c,0,0,n*2,col[1]);star(c,0,0,1,n,col[0],ms/304)})})
 }
 function run(f,z=1){
  ghost=Math.max(ghost,f*.54);
  under.push(c=>lines(c,x-19,y,.64*f,p,z))
 }
 function chips(loc,when,n=1,dir=1){under.push(c=>dust(c,loc,ms-when,p,n,dir))}
 function wind(begin,peak,hold,end,high=true){
  const q=pulse(ms,begin,peak,hold,end);
  if(q<.005)return;
  for(let f of [false,true])(f?above:under).push(c=>spiral(c,x,377,ms-begin,q,p,f,high,r))
 }
 function spin(begin,peak,hold,end){
  let q=pulse(ms,begin,peak,hold,end);
  if(q<.005)return;
  for(let f of [false,true])(f?above:under).push(c=>wheel(c,x,y+24,ms-begin,q,f,r,p))
 }
 function strike(when,j,side,n=1,hand='left',jump=0){
  const age=ms-when,sy=clamp(.5+a[j][hand][1]/290)*290+237-jump;
  const kick=hand==='foot';
  above.push(c=>sweep(c,736,Math.min(453,Math.max(307,sy)),age,p,side,r,n,kick))
 }
 if(ms<0||i===0){
  choose([[329,1],[820,0],[1315,2],[1677,0]],ms%2100);
  if(ms>=0){gleam('left',pulse(ms,90,390,437,740),v,10);gleam('right',pulse(ms,1078,1374,1465,1697),v,9)}
 }else if(m.kind==='slash'){
  const jab=i===3,low=i===9,def=i===10,tap=i===6;
  const hit=jab?12:low?45:def?14:6;
  const dx=reach(hit),q=low?1:tap?.64:1;
  if(jab)choose([[25,49],[94,42],[173,4],[221,42],[280,12],[415,42],[533,49],[675,1],[740,0]]);
  else if(low)choose([[21,26],[91,4],[139,42],[198,41],[291,45],[407,6],[493,5],[591,31],[707,3],[851,0]]);
  else if(def)choose([[25,3],[82,34],[163,13],[251,44],[318,14],[423,44],[541,28],[731,3],[873,1],[955,0]]);
  else if(tap)choose([[32,3],[112,42],[175,3],[230,29],[308,6],[418,8],[546,3],[717,0]]);
  else choose([[25,3],[116,4],[176,27],[229,5],[300,6],[401,7],[508,8],[638,3],[806,31],[943,1],[1076,0]]);
  course([[0,300],[111,278],[182,317,2],[269,dx-70,low?9:5],[340,dx],[391,dx+9],[494,dx-24,4],[609,422,15],[771,302],[901,300]],jab&&ms>382?382+(ms-382)*1.21:ms);
  run(pulse(t,-176,-65,0,86)*(low?1:.71));chips(287,158,.66);chips(dx,355,.62);
  gleam('left',pulse(t,-190,-76,10,105));
  if(jab){above.push(c=>{contact(c,737,363,t,v,.75);scatter(c,737,362,t,p,.72)})}
  else{strike(340,hit,low?-1:1,q);if(def)strike(340,hit,-1,.86,'right')}
 }else if(m.kind==='kick'){
  const round=i===8,hit=round?19:22,dx=reach(hit,'foot',744);
  choose(round?[[17,3],[56,15],[102,16],[148,17],[205,46],[257,18],[313,19],[441,20],[542,15],[678,21],[856,3],[984,31],[1163,1],[1344,0]]:
    [[34,3],[114,15],[219,18],[293,22],[454,20],[560,15],[687,21],[876,3],[975,0]]);
  course([[0,300],[70,294],[181,404,7],[270,dx-32,3],[340,dx],[439,dx],[549,dx-53,8],[739,382,13],[888,300],[1171,300]]);
  if(round)spin(71,145,294,503);
  chips(287,116,.8);chips(dx-12,336,.92);chips(371,728,.7,-1);
  run(pulse(t,-154,-82,-25,81)*.67);
  strike(340,hit,-1,1,'foot');gleam('foot',pulse(t,-102,-23,10,54),amber,19)
 }else if(m.kind==='leaf'){
  const razor=i===2,dbl=i===11;
  choose(dbl?[[24,42],[107,30],[177,29],[303,8],[395,28],[461,10],[551,11],[664,31],[877,1],[960,0]]:
   [[24,3],[89,26],[139,27],[177,28],[244,29],[387,razor?28:48],[532,8],[690,31],[857,3],[1012,0]]);
  course([[0,300],[96,274],[222,348,2],[381,320],[512,dbl?348:309],[791,296],[939,300]]);
  gleam('left',pulse(ms,63,119,187,263),p);gleam('right',pulse(ms,121,172,245,338),v);
  above.push(c=>{
   for(let [j,h] of m.hits.entries()){
     const u=razor?j:1,src=dbl&&j?'right':'left',s=dbl&&j?10:28;
     const X=338-a[s][src][0],Y=376+a[s][src][1];
     gust(c,X,Y,t-h,u,p,i,r)
   }
  })
 }else if(m.kind==='wind'){
  const main=i===12;
  choose(main?[[31,3],[135,30],[265,31],[398,32],[521,33],[868,47],[1034,32],[1181,31],[1321,3],[1442,1],[1533,0]]:
    [[30,3],[99,39],[235,30],[368,31],[467,27],[676,32],[811,31],[930,3],[1080,0]]);
  wind(102,main?481:420,main?1063:693,main?1511:1076,main);
  gleam('left',pulse(ms,170,408,541,697),mint);
  gleam('right',pulse(ms,286,439,586,757),mint);
  above.push(c=>{
   let u=ms-(main?564:524),q=pulse(u,-135,36,242,510);
   if(q)for(let j=-1;j<=1;j++){
    const f=clamp((u+135)/645);
    place(c,x+167*j*f+45*j,435-193*f+43*Math.abs(j),q,0,j===0?1:.76,()=>{
      halo(c,0,0,42,mint[1]);star(c,0,0,1,21,mint[0],0);
      leaf(c,17,-4,.91,-.72,.81,p)
    })
   }
  })
 }else if(i===13){
  const first=reach(6),second=reach(10,'right'),last=reach(r?45:14);
  choose(r?[[30,4],[111,42],[173,41],[246,5],[309,6],[396,7],[453,9],[521,10],[650,11],[713,44],[784,45],[888,14],[983,31],[1079,32],[1243,31],[1390,3],[1529,1],[1654,0]]:
  [[28,4],[106,27],[208,5],[311,6],[416,7],[463,9],[553,10],[636,11],[733,13],[786,14],[903,27],[1044,31],[1179,32],[1288,31],[1397,3],[1572,1],[1678,0]]);
  course([[0,300],[116,271],[236,first-104,12],[340,first],[394,first+9],[480,first-31,8],[578,second],[657,second-6],[733,last-38,6],[809,last],[872,last+6],[1044,400,19],[1225,301],[1410,300]]);
  for(let [j,h]of m.hits.entries()){
   const d=t-h;
   run(pulse(d,-130,-64,-21,63)*.50);
   gleam(j===1?'right':'left',pulse(d,-152,-80,0,90),v,15);
   strike(h+340,j===0?6:j===1?10:r?45:14,j===1?-1:1,j===2?1.06:.88,j===1?'right':'left');
  }
  if(r)strike(809,44,-1,1.11,'right');
  chips(321,180,.8);chips(last-9,803,.87);
  wind(924,1087,1258,1530,false);
 }else if(m.kind==='leap'){
  const heavy=i===14,hit=heavy?25:21,dx=heavy?reach(25):reach(21,'foot',725);
  choose(heavy?[[25,3],[87,26],[149,23],[205,32],[256,5],[308,25],[473,7],[630,30],[801,3],[976,1],[1200,0]]:
     [[15,3],[76,15],[127,23],[192,24],[264,20],[320,21],[465,3],[623,31],[791,3],[971,0]]);
  course([[0,300],[94,285],[179,394,56],[239,dx-81,65],[301,dx-6,24],[340,dx],[418,dx-3],[583,dx-52,11],[832,319,2],[990,300]]);
  chips(305,119,.8);run(pulse(t,-193,-65,-23,74)*.75);
  under.push(c=>{shock(c,725,t,p,heavy?1.2:.95);dust(c,731,t,v,1,-1)});
  above.push(c=>{contact(c,739,456,t,p,heavy?1.18:.98,.3);scatter(c,729,439,t,p)})
 }else if(i===15){
  const first=reach(6),second=reach(10,'right'),last=reach(19,'foot',748);
  choose([[47,1],[214,49],[346,39],[510,40],[679,30],[854,31],[976,32],[1194,33],[1422,47],[1570,3],[1663,4],[1788,41],[1902,5],[2012,6],[2100,7],[2180,9],[2263,10],[2350,r?44:11],[2395,43],[2447,17],[2503,18],[2551,19],[2682,20],[2773,21],[2874,27],[2976,32],[3089,33],[3216,32],[3327,31],[3438,1],[3520,0]]);
  course([[0,300],[459,287],[1030,302],[1489,301],[1650,277],[1834,394,14],[2050,first],[2122,first+5],[2190,first-23,8],[2307,second],[2369,second-7],[2458,last-29,15],[2585,last],[2658,last+2],[2764,506,27],[2938,300],[3175,301],[3401,300]]);
  const charge=pulse(ms,194,902,1522,1964);
  for(let front of [false,true])(front?above:under).push(c=>{
    for(let h=0;h<21;h++){
     let b=(ms/1056+h/21)%1,l=ms/185+h*2.4;
     if((sin(l)>0)!==front)continue;
     leaf(c,x+(101+b*108)*cos(l),510-312*b+19*sin(l),charge*sin(PI*b),l+b*6,.52+random(h)*.46,h%2?p:v,h%5===0)
    }
  });
  run(pulse(ms,1562,1774,2015,2124));spin(2269,2405,2527,2688);
  for(let [j,h]of m.hits.entries()){
   let d=t-h;
   strike(2050+h,[6,10,19][j],j===1?-1:1,j===2?1.17:1.02,['left','right','foot'][j]);
   gleam(['left','right','foot'][j],pulse(d,-123,-69,-13,62),v,19);
   if(j!==2)above.push(c=>gust(c,x+92,381,d,2*j,p,2,r))
  }
  if(r)strike(2307,44,1,.93);
  chips(293,1706,1);chips(last-27,2585,.84);
  under.push(c=>shock(c,740,t-535,p,1.17));wind(2713,2936,3165,3516)
 }else if(i===16){
  choose([[45,3],[160,13],[264,34],[511,35],[703,34],[851,13],[969,3],[1142,0]]);
  x+=16*pulse(ms,0,268,487,624)-19*pulse(ms,505,598,642,826);chips(262,542,.8);
  gleam('left',pulse(ms,190,271,401,562),p)
 }else if(i===17){
  choose([[0,36],[159,21],[281,3],[403,49],[615,1],[726,0]]);
  x-=37*pulse(ms,0,67,156,394);lift=10*pulse(ms,0,51,78,183);chips(264,190,.65)
 }else if(i===18){
  choose([[46,3],[176,30],[329,31],[611,27],[807,3],[969,1],[1072,0]]);
  above.push(c=>mend(c,x,y,pulse(ms,47,283,746,1090),ms));
  gleam('face',pulse(ms,188,439,547,828),mint)
 }else if(i===19){
  choose([[89,1],[172,3],[330,27],[466,32],[644,33],[911,31],[1085,49],[1248,39],[1390,40],[1742,39],[1840,49],[1915,1],[1991,0]]);
  gleam('left',pulse(ms,348,503,750,942),v,17);gleam('right',pulse(ms,493,730,817,1050),v,17);
  above.push(c=>{for(let h=0;h<13;h++){
    const d=clamp((ms-261-h*29)/1195),u=sin(d*PI);
    leaf(c,x+(h%2?-1:1)*(57+122*random(h+37))*u,389-193*u+122*d+44*random(h+3),u,h+d*5,.78,p)
  }})
 }else if(i===20){
  choose([[0,36],[145,26],[291,37],[617,38]]);
  x-=37*pulse(ms,0,102,267,606);chips(247,297,.87);under.push(c=>shock(c,302,ms-573,p,.51))
 }
 const baseY=524-a[k].bounds[3];
 y=Math.max(157-a[k].bounds[1],Math.min(baseY, [23,24,41].includes(k)?378:baseY)-lift);
 x=Math.max(x,68+a[k].bounds[2]);x=Math.min(x,1046+a[k].bounds[0]);
 function draw(list){return(g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(under),over:draw(above)}
}

function localScale(g){
 const {a,d}=g.getTransform();
 return Math.abs(d/a)||1;
}
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Ginkata',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i,sheet){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,Math.round(ms*1e6)/1e6,radiant);
    const width=sizeOf(radiant,s.k);return {ownEffects:true,reactionFX:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g,sheet,localScale(g))],fx:[()=>s.over(g,sheet,localScale(g))]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
