// Pure renderer for Scanborn's battle-stills host. Numeric battle outcomes belong to the engine.
(() => {
'use strict';
const anchors=[[{"drum":[-34.3,38.2],"eye":[-35.2,-48.3],"front":[-92.9,-24.6],"back":[90.2,63.3],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-139.1,-135.7,134,142.6],"width":290.95},{"drum":[-33,34.4],"eye":[-33.2,-51.9],"front":[-93.4,-31],"back":[93.2,59.8],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-134,-139.7,139.2,142.6],"width":290.95},{"drum":[-35.8,41.5],"eye":[-37.8,-45],"front":[-92.7,-20.5],"back":[88.3,67.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-136.3,-132.2,129.4,142.6],"width":290.95},{"drum":[-34.3,38.6],"eye":[-35.2,-47.8],"front":[-93.6,-25.1],"back":[90.6,62.8],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-136.3,-135.1,134.5,142.6],"width":290.95},{"drum":[-31.7,34.7],"eye":[-32,-51.2],"front":[-95.2,-34.3],"back":[96.1,60.5],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-132.8,-142.6,146,142.6],"width":297.85},{"drum":[-37.1,58],"eye":[-47.8,-27.6],"front":[-100.1,6],"back":[55,78.2],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-136.3,-124.8,116.7,142.6],"width":290.95},{"drum":[-19.4,42],"eye":[-10.3,-43.5],"front":[-65.1,3.5],"back":[72.9,47.6],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-117.3,-129.9,150.7,142.6],"width":307.05},{"drum":[-39.1,41.3],"eye":[-46.4,-45.1],"front":[-152.3,-22.3],"back":[75.4,58.2],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-181.7,-134,127.1,142.6],"width":369.15},{"drum":[-49.5,46.5],"eye":[-64.7,-39.1],"front":[-206.1,-26.9],"back":[98.2,63.5],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-236.9,-132.2,138,142.6],"width":479.55},{"drum":[-44.4,46.7],"eye":[-55.8,-39.3],"front":[-175,-13.1],"back":[84,59.6],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-206.4,-131.1,131.1,142.6],"width":418.6},{"drum":[-21,39.1],"eye":[-7.9,-45.3],"front":[-90.6,-30.6],"back":[118.7,17],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-127.1,-131.7,153,142.6],"width":311.65},{"drum":[-38.7,41.9],"eye":[-44.2,-44.5],"front":[-104.4,-45.3],"back":[-23.2,30.1],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-144.9,-134.5,114.4,142.6],"width":295.55},{"drum":[-52.4,49.5],"eye":[-72.7,-35],"front":[-122.6,55],"back":[-173.6,22.3],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-203.5,-130.5,97.2,142.6],"width":412.85},{"drum":[-44.4,49],"eye":[-56.6,-36.8],"front":[-128.3,-17.7],"back":[-94.8,29.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-169.6,-131.1,100.1,142.6],"width":345},{"drum":[-40.3,63.7],"eye":[-53.6,-22],"front":[-105.3,-8.7],"back":[-1.2,82.6],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-143.2,-116.1,102.9,142.6],"width":292.1},{"drum":[-47.5,44.4],"eye":[-55.5,-42.2],"front":[-104.6,18.2],"back":[-117.1,-31.7],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-149.5,-128.8,105.2,142.6],"width":304.75},{"drum":[-43.3,26.4],"eye":[-33.1,-60],"front":[-95.9,23.2],"back":[-154.1,-104.2],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-186.9,-139.7,127.7,142.6],"width":379.5},{"drum":[-30.2,32.1],"eye":[-27.8,-54.1],"front":[-111.3,-80],"back":[77.7,52.7],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-148.3,-141.5,136.9,142.6],"width":302.45},{"drum":[-38.8,45.2],"eye":[-46.9,-40.6],"front":[-50.1,40.7],"back":[75.9,44.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-124.8,-136.3,136.9,142.6],"width":290.95},{"drum":[-36,36.5],"eye":[-38.8,-49.9],"front":[-88.8,6],"back":[76.1,55.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-149.5,-138.6,130.5,142.6],"width":304.75},{"drum":[-27.3,29.7],"eye":[-20.7,-56.1],"front":[-94.3,-13.6],"back":[86.3,-81],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-140.9,-142.6,139.7,142.6],"width":290.95},{"drum":[-41.3,48.1],"eye":[-54.3,-37],"front":[-106.7,-24.2],"back":[-28.7,48.5],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-144.3,-138,98.9,142.6],"width":294.4},{"drum":[-38.1,38.6],"eye":[-45.1,-47.6],"front":[-98.9,-28.5],"back":[20.7,20.9],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-137.4,-139.1,112.7,142.6],"width":290.95},{"drum":[-30.7,29.3],"eye":[-24.7,-57.4],"front":[-122.1,-97.3],"back":[99.1,-104.9],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-155.2,-140.3,136.9,142.6],"width":316.25},{"drum":[-37.9,50.3],"eye":[-47.1,-35.1],"front":[-69.9,45.8],"back":[-10.8,50.8],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-133.4,-134.5,106.4,142.6],"width":290.95},{"drum":[-35.4,40.8],"eye":[-39.7,-45.5],"front":[-98.9,3],"back":[44.9,29],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-155.8,-135.7,118.5,142.6],"width":317.4},{"drum":[-27.8,41.2],"eye":[-24.6,-44.8],"front":[-80.7,-34.5],"back":[8.3,8.3],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-124.8,-132.2,134.5,142.6],"width":290.95},{"drum":[-34.8,51.4],"eye":[-37.7,-34.1],"front":[-69.9,3],"back":[-18.9,7.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-120.2,-131.1,117.3,142.6],"width":290.95},{"drum":[-20.8,51.2],"eye":[-14.7,-33.6],"front":[-51.7,7.6],"back":[-1.2,9.7],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-117.3,-126.5,142.6,142.6],"width":290.95},{"drum":[-12.2,30.9],"eye":[12,-52.6],"front":[-82.8,-58.4],"back":[125.1,63.3],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-117.3,-125.9,169.1,142.6],"width":343.85},{"drum":[-18.6,45.6],"eye":[-7.7,-39.4],"front":[-74.1,-4.4],"back":[52,76.1],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-129.9,-125.9,153,142.6],"width":311.65},{"drum":[-37.6,50],"eye":[-49,-35.4],"front":[-104.9,24.4],"back":[75.4,72.9],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-162.1,-135.1,124.2,142.6],"width":330.05},{"drum":[-30,32.3],"eye":[-23.2,-54.4],"front":[-121.9,-7.8],"back":[121,36.1],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-148.9,-136.3,155.8,142.6],"width":317.4},{"drum":[-44.5,31.7],"eye":[-49.6,-55],"front":[-149,-48.1],"back":[110.4,-19.8],"feet":[-9.2,121.2],"frontFoot":[-89.2,120.1],"backFoot":[68.5,121.2],"bounds":[-177.7,-142,142,120.8],"width":361.1},{"drum":[-25.9,27.5],"eye":[-15.7,-57.8],"front":[-100.1,-108.1],"back":[63.5,-138.2],"feet":[-9.2,121.2],"frontFoot":[-89.2,120.1],"backFoot":[68.5,121.2],"bounds":[-144.3,-166.7,144.9,120.8],"width":339.25},{"drum":[-47,65.3],"eye":[-65.1,-18.7],"front":[-132.5,74.3],"back":[-69.2,107],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-196.1,-125.9,97.2,142.6],"width":397.9},{"drum":[-40.3,61.5],"eye":[-51.8,-23.9],"front":[-116.4,64.4],"back":[50.6,103.7],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-181.1,-123.6,101.8,142.6],"width":368},{"drum":[-19.6,45.4],"eye":[-7.6,-39.3],"front":[-86.7,41.4],"back":[99.8,84.9],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-151.2,-125.9,153,142.6],"width":311.65},{"drum":[-38.1,65.6],"eye":[-53.2,-18.5],"front":[-126.7,83.5],"back":[58,104.9],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-190.3,-127.1,105.2,142.6],"width":386.4},{"drum":[-51.4,76.9],"eye":[-79,-3.5],"front":[-137.1,108.3],"back":[36.3,107.4],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-194.9,-127.1,97.2,142.6],"width":395.6},{"drum":[-28.4,32.7],"eye":[-18.7,-53.5],"front":[-82.6,-35.6],"back":[47.8,50.1],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-124.8,-135.7,142.6,142.6],"width":290.95},{"drum":[-34.6,29.8],"eye":[-27.8,-56.9],"front":[-117.8,-110.4],"back":[71.8,45.8],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-151.2,-140.9,133.4,142.6],"width":308.2},{"drum":[-39.8,30.9],"eye":[-43.6,-56.1],"front":[-121.7,-60],"back":[81,-134.8],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-155.8,-166.2,117.9,142.6],"width":338.1},{"drum":[-26.2,29.7],"eye":[-13,-56.3],"front":[-135.7,33.6],"back":[126.5,42.6],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-176.5,-134.5,161,142.6],"width":358.8},{"drum":[-41.3,38.1],"eye":[-47.1,-48.4],"front":[-148.1,-54.3],"back":[34,-62.1],"feet":[-9.2,142.8],"frontFoot":[-89.2,141.7],"backFoot":[68.5,142.8],"bounds":[-176,-136.3,112.1,142.6],"width":357.65}],[{"drum":[-32.7,39.3],"eye":[-39.8,-51.3],"front":[-92,-24.6],"back":[68.3,80.3],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-138.6,-140.9,142,142],"width":289.8},{"drum":[-31.4,35.5],"eye":[-37.8,-54.9],"front":[-92.5,-31],"back":[71.3,76.8],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-132.8,-144.9,151.8,142],"width":309.35},{"drum":[-34.1,42.7],"eye":[-42.4,-48],"front":[-91.8,-20.5],"back":[66.5,84.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-135.7,-137.4,138,142],"width":289.8},{"drum":[-32.7,39.8],"eye":[-39.8,-50.8],"front":[-92.7,-25.1],"back":[68.8,79.8],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-135.1,-140.3,144.9,142],"width":295.55},{"drum":[-30.2,35.9],"eye":[-36.8,-53.9],"front":[-94.3,-34.3],"back":[74.3,77.5],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-131.7,-146.6,161.6,142],"width":328.9},{"drum":[-35.4,59],"eye":[-52.8,-29.9],"front":[-99.1,6],"back":[33.1,95.2],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-135.1,-127.6,139.2,142],"width":289.8},{"drum":[-18,43.4],"eye":[-14.7,-46.7],"front":[-64.2,3.5],"back":[51.1,64.6],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-135.1,163.9,142],"width":333.5},{"drum":[-37.4,42.3],"eye":[-51.1,-47.9],"front":[-151.3,-22.3],"back":[75.4,58.2],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-175.4,-138,165,142],"width":356.5},{"drum":[-47.7,47.3],"eye":[-69.6,-41.7],"front":[-205.2,-26.9],"back":[98.2,63.5],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-232.9,-135.7,166.8,142],"width":471.5},{"drum":[-42.6,47.6],"eye":[-60.6,-42],"front":[-174.1,-13.1],"back":[62.1,76.6],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-201.2,-134.5,144.3,142],"width":408.25},{"drum":[-19.7,40.6],"eye":[-12.4,-48.4],"front":[-89.7,-30.6],"back":[118.7,17],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-137.4,165.6,142],"width":336.95},{"drum":[-37,42.9],"eye":[-48.9,-47.2],"front":[-103.5,-45.3],"back":[-23.2,30.1],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-143.7,-138.6,126.5,142],"width":293.25},{"drum":[-50.5,50.2],"eye":[-77.6,-37.4],"front":[-121.7,55],"back":[-173.6,22.3],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-200.7,-134,94.9,142],"width":407.1},{"drum":[-42.6,49.9],"eye":[-61.4,-39.3],"front":[-127.4,-17.7],"back":[-94.8,29.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-168.5,-134.5,112.1,142],"width":342.7},{"drum":[-38.5,64.6],"eye":[-58.5,-24.5],"front":[-104.4,-8.7],"back":[-1.2,82.6],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-142,-119.6,115,142],"width":289.8},{"drum":[-45.8,45.4],"eye":[-60,-45.4],"front":[-103.7,18.2],"back":[-117.1,-31.7],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-152.4,-134.5,118.5,142],"width":310.5},{"drum":[-41.8,27.6],"eye":[-36.8,-64.1],"front":[-95,23.2],"back":[-154.1,-104.2],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-189.7,-146.6,143.8,142],"width":385.25},{"drum":[-28.7,33.3],"eye":[-32.4,-57.1],"front":[-110.4,-80],"back":[77.7,52.7],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-147.2,-146.6,179.4,142],"width":364.55},{"drum":[-37.1,46.3],"eye":[-51.8,-43],"front":[-49.2,40.7],"back":[75.9,44.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-131.7,-139.7,181.1,142],"width":368},{"drum":[-34.4,37.6],"eye":[-43.5,-52.7],"front":[-87.9,6],"back":[76.1,55.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-148.3,-143.2,170.8,142],"width":347.3},{"drum":[-25.8,31],"eye":[-25.2,-59.3],"front":[-93.4,-13.6],"back":[86.3,-81],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-139.7,-148.3,153,142],"width":311.65},{"drum":[-39.6,49],"eye":[-59.3,-39.1],"front":[-105.8,-24.2],"back":[-28.7,48.5],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-143.2,-140.3,109.8,142],"width":292.1},{"drum":[-36.4,39.6],"eye":[-49.9,-50.3],"front":[-98,-28.5],"back":[20.7,20.9],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-136.3,-143.2,127.1,142],"width":292.1},{"drum":[-29.1,30.5],"eye":[-28.8,-61],"front":[-121.2,-97.3],"back":[99.1,-104.9],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-154.1,-146.6,151.8,142],"width":313.95},{"drum":[-36.2,51.3],"eye":[-52.1,-37.3],"front":[-69,45.8],"back":[-10.8,50.8],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-132.2,-137.4,117.9,142],"width":289.8},{"drum":[-33.7,41.9],"eye":[-44.5,-48.3],"front":[-98,3],"back":[44.9,29],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-154.7,-139.7,152.4,142],"width":315.1},{"drum":[-26.3,42.4],"eye":[-29.3,-47.7],"front":[-79.8,-34.5],"back":[8.3,8.3],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-137.4,147.2,142],"width":300.15},{"drum":[-33.3,52.6],"eye":[-42.7,-36.4],"front":[-69,3],"back":[-18.9,7.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-134,129.4,142],"width":289.8},{"drum":[-19.3,52.6],"eye":[-19.6,-36.2],"front":[-50.8,7.6],"back":[-1.2,9.7],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-130.5,154.7,142],"width":315.1},{"drum":[-11,32.4],"eye":[8.9,-57.1],"front":[-81.9,-58.4],"back":[125.1,63.3],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-132.8,186.9,142],"width":379.5},{"drum":[-17.2,47],"eye":[-12.2,-42.5],"front":[-73.1,-4.4],"back":[52,76.1],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-129.4,-131.7,166.2,142],"width":338.1},{"drum":[-35.8,51],"eye":[-54.1,-37.5],"front":[-104,24.4],"back":[53.6,89.9],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-161.6,-138,138,142],"width":328.9},{"drum":[-28.5,33.5],"eye":[-27.2,-58.2],"front":[-121,-7.8],"back":[121,36.1],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-143.2,-142.6,160.4,142],"width":326.6},{"drum":[-42.9,32.7],"eye":[-54.1,-58.1],"front":[-148.1,-48.1],"back":[110.4,-19.8],"feet":[-9.2,121.2],"frontFoot":[-100.7,120.1],"backFoot":[59.8,121.2],"bounds":[-170.2,-147.2,144.9,120.8],"width":346.15},{"drum":[-24.5,28.9],"eye":[-20.1,-61],"front":[-99.1,-108.1],"back":[63.5,-138.2],"feet":[-9.2,121.2],"frontFoot":[-100.7,120.1],"backFoot":[59.8,121.2],"bounds":[-143.7,-166.2,158.7,120.8],"width":338.1},{"drum":[-45.2,66.2],"eye":[-70.3,-20.3],"front":[-131.6,74.3],"back":[-69.2,107],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-195.5,-132.2,94.9,142],"width":396.75},{"drum":[-38.6,62.5],"eye":[-56.8,-26],"front":[-115.5,64.4],"back":[28.8,103.7],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-180.5,-126.5,115,142],"width":366.85},{"drum":[-18.2,46.8],"eye":[-12.1,-42.5],"front":[-85.8,41.4],"back":[78,101.9],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-150.6,-131.7,166.2,142],"width":338.1},{"drum":[-36.4,66.5],"eye":[-58.4,-20],"front":[-125.8,83.5],"back":[36.1,104.9],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-189.7,-134,117.9,142],"width":385.25},{"drum":[-49.6,77.6],"eye":[-84.5,-4],"front":[-136.2,108.3],"back":[36.3,107.4],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-194.4,-138.6,138.6,143.8],"width":394.45},{"drum":[-27,34],"eye":[-22.7,-57.2],"front":[-81.6,-35.6],"back":[47.8,50.1],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-128.8,-142,157.6,142],"width":320.85},{"drum":[-33.1,31],"eye":[-31.8,-60.7],"front":[-116.8,-110.4],"back":[71.8,45.8],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-150.1,-144.9,165,142],"width":335.8},{"drum":[-38.1,31.9],"eye":[-47.8,-59.6],"front":[-120.7,-60],"back":[81,-134.8],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-154.7,-169.6,132.3,142],"width":345},{"drum":[-24.8,31],"eye":[-16.6,-60.5],"front":[-134.8,33.6],"back":[104.7,59.6],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-176,-141.5,163.3,142],"width":357.65},{"drum":[-39.6,39.1],"eye":[-51.8,-51.3],"front":[-147.2,-54.3],"back":[34,-62.1],"feet":[-9.2,142.8],"frontFoot":[-100.7,141.7],"backFoot":[59.8,142.8],"bounds":[-169,-141.5,124.8,142],"width":343.85}]];
const names=["Ready","Inhale","Exhale","Blink","Tilt","Crouch","Load front","Jab extend","Jab hit","Jab pull","Load back","Cross extend","Cross hit","Cross pull","Dip","Uppercut","Uppercut high","Front lift","Front drum","Front bounce","Back lift","Back drum","Back bounce","Both lift","Both drum","Both bounce","Guard up","Guard brace","Guard impact","Recoil","Flinch","Recover","Heal","Leap","Slam windup","Slam impact","Land","Wobble","Kneel","Defeat","Grin","Cheer","Triumph","Roar","Surge"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Tundrum keeps time with a quiet shift of its weight.',''],
 ['physical','Rime Knuckle','jab',1,20,100,5,1,'A straight punch drives a wedge of frost into the target.','L'],
 ['energy','War Drum','drum',1,-35,95,5,1,'A single drumbeat sends a shockwave with a 10% freeze chance.','P'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'The lead fist snaps out first with a priority strike.','L'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'A delayed overhead blow drives the target into the ice.','D'],
 ['breaker','Rift Breaker','pierce',1,-55,90,5,1.55,'A twisting rear punch drives straight through the guard.','B'],
 ['spark','Signal Tap','jab',5,30,100,5,.65,'A light tap draws 30 Signal back to the drum.','L'],
 ['wave','Energy Ripple','drum',10,10,95,5,.55,'A soft beat sends a low ripple and restores 10 Signal.','P'],
 ['cleave','One-Two Break','pair',15,-15,100,20,1.2,'A quick jab sets up a heavy cross. The combo has a 20% critical chance.','LR'],
 ['dash','Flash Strike','upper',20,-20,95,5,1.10,'Tundrum slides in low and lands a priority uppercut.','U'],
 ['breach','Guard Split','pierce',30,-25,100,5,1.05,'A hooked punch breaks through the guard from the side.','B'],
 ['rush','Pulse Rush','drum',40,-40,90,5,.85,'Two sharp drumbeats launch a pair of priority pulses.','PP'],
 ['special','Icebound Heart','healGuard',50,0,0,0,0,'Restore up to 20% of max HP and guard the next hit.',''],
 ['burst','Glacier Roll','spikes',60,-55,85,10,1.16,'A rolling beat raises Defence one stage on the first successful hit.','PPP'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'A two-fisted landing splits the ice in a delayed heavy strike.','D'],
 ['surge','Avalanche Encore','surge',0,0,0,0,2,'A final double beat unleashes an avalanche and guards the next hit.','PPU'],
 ['guard','Guard','guard',0,30,0,0,0,'Both arms close over the drum to soften a blow and gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Tundrum reels back, then plants its feet.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Light travels from the rim of the drum to the gauntlets.',''],
 ['win','Victory','win',0,0,0,0,0,'Two beats ring out before Tundrum raises its fists.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Tundrum drops to one knee as the last echo fades.',''],
 ['role','Fortify','shield',0,-40,0,0,0,'Guard the next hit and recover 15 of the 40 Signal spent.','']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Tank role'];
const timings={8:[0,215],13:[0,190,380],11:[0,210],15:[0,260,570]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=[12,16,21].includes(i),land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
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

const amethyst=['#fff1ff','#d499ff','#6e37cb'],glacier=['#e0fffe','#54ebff','#286ac9'],aurora=['#faffea','#61ffcb','#0ca7bb'];
// Each facet uses a fixed local light direction, so the bands stay legible on phone-sized sprites.
function pillar(c,x,y,w,h,a,col,opacity=1){
 if(h<2)return;
 place(c,x,y,opacity,a,1,()=>{
  const [hi,mid,lo]=col;
  const grad=c.createLinearGradient(0,-h,0,0);
  grad.addColorStop(0,hi);grad.addColorStop(.4,mid);grad.addColorStop(1,lo);
  point(c,[-w,0,-.72*w,-h*.72,w*.13,-h,.82*w,-.68*h,w,0],grad);
  point(c,[-w,0,-.72*w,-h*.72,-w*.08,-h*.55,-.36*w,0],lo+'c3');
  point(c,[-.72*w,-h*.72,.13*w,-h,-.08*w,-.55*h],white);
  point(c,[-.08*w,-.55*h,.13*w,-h,.82*w,-.68*h],hi+'cc');
  point(c,[w*.82,-h*.68,w*.23,-h*.36,w,0],lo+'a7');
  point(c,[-w*.32,-.1*h,.82*w,-.68*h,-w*.08,-h*.55],white+'6e');
  line(c,[[-w,0],[-.72*w,-h*.72],[.13*w,-h],[.82*w,-.68*h],[w,0]],hi,1.7);
 })
}
function chips(c,x,y,d,col,strength=1){
 if(d<0||d>500)return;
 const t=d/500;
 for(let j=0;j<13;j++){
  const v=j+4,h=31+93*random(j+18),vx=(random(v*7)-.5)*330;
  const X=x+vx*t*strength,Y=y-(4*h*t*(1-t)-t*18)*strength;
  pillar(c,X,Y,3+5*random(v+71),7+21*random(j+1),vx*t*.034,col,(1-t*t)*.94)
 }
}
function strokeWave(c,x,y,t,col,size,wide=1){
 if(t<0||t>1)return;
 place(c,x,y,Math.min(1,2.6*(1-t)),0,size,()=>{
  const r=20+100*(1-(1-t)**2);
  halo(c,0,0,r,col[1],'51');
  oval(c,0,0,r*wide,r,col[2]+'b8',11*(1-t));
  oval(c,0,0,r*wide,r,col[0],4*(1-t)+1.5);
  oval(c,0,0,r*.82*wide,r*.82,col[1],2.4*(1-t)+1);
  for(let n=0;n<12;n++){
    let a=n*tau/12;
    place(c,r*wide*Math.cos(a),r*Math.sin(a),1,a,1,()=>{
     point(c,[1,-4,n%3?8:17,0,1,4,-3,0],n%3?col[0]:white)
    })
  }
 })
}
function beat(c,x,y,age,col,power){
 if(age<0||age>310)return;
 const t=age/310;
 strokeWave(c,x,y,t,col,power,.95);
 if(t<.61)star(c,x,y,1-t/.61,32*power*(1-.6*t),col[1],t*2)
}
function echoWave(c,x,y,d,lead,col,size,rad){
 if(d< -lead||d>215)return;
 const p=clamp((d+lead)/lead),X=mix(x,756,p)+d*(d>0?.53:0),Y=mix(y,367,p)-Math.sin(p*Math.PI)*11;
 const fade=1-ease(d,0,215);
 for(let j=2;j>=0;j--){
  if(p<j*.19)continue;
  const r=(44+53*p)*(1-j*.18);
  place(c,X-51*j,Y,fade*(1-.26*j),-.08,size,()=>{
   halo(c,0,0,r*.78,col[1],'83');
   c.beginPath();c.ellipse(0,0,r*.38,r,0,-2.2,2.2);c.lineWidth=12-j*3;c.strokeStyle=col[2];c.stroke();
   c.lineWidth=7-j*2;c.strokeStyle=col[1];c.stroke();c.lineWidth=3;c.strokeStyle=col[0];c.stroke();
   if(rad)for(let k=-2;k<=2;k++)pillar(c,r*.38*Math.cos(k*.63),r*Math.sin(k*.63),6,21+4*j,1.58+k*.6,j===1?aurora:amethyst);
   if(!j)star(c,r*.38,0,.98,13,col[0],p*3)
  })
 }
}
// The guard has two separate halves with the fighter painted between them.
function ward(c,x,y,amp,t,r,back,large=false){
 if(amp<=.002)return;
 const col=r?amethyst:glacier;
 place(c,x,y,amp,0,1,()=>{
  if(back){
   oval(c,0,139,137*amp,20,col[1]+'8a',4);
   for(let j=-2;j<=2;j++){
    const height=(large?244:190)-Math.abs(j)*38;
    pillar(c,j*49,134,29,height*amp,.17*j,r&&j%2?aurora:col,.88)
   }
   return;
  }
  place(c,112,0,1,0,.44+.56*amp,()=>{
   halo(c,0,0,107,col[1],'62');
   const sh=[-57,-81,0,-112,58,-81,56,17,40,66,0,103,-41,66,-56,17];
   point(c,sh,col[2]+'76');point(c,sh,col[1],7);point(c,sh,white,2);
   point(c,[-45,-74,0,-97,0,85,-32,53,-44,9],col[0]+'54');
   point(c,[0,-97,45,-74,42,-31,0,85],col[1]+'45');
   oval(c,0,-12,30,34,col[0],2.5);
   for(let j=0;j<6;j++){
    place(c,0,-12,1,j*Math.PI/3,1,()=>{
     line(c,[[0,0],[0,-41]],white,3);
     line(c,[[-9,-28],[0,-19],[9,-28]],col[0],3)
    })
   }
   star(c,48,-73,.75,12+3*Math.sin(t/65),col[0],t/550)
  });
 })
}
function quake(c,x,y,age,n,col,rad,back,power){
 if(age<0||age>620)return;
 const t=age/620,m=pulse(t,0,.23,.51,1),w=power;
 if(back){
  oval(c,x,y,(30+143*t)*w,19*w,col[1]+'b0',5*(1-t));
  for(let j=0;j<5;j++){
   const off=j-2,up=pulse(age,Math.abs(off)*28,100+Math.abs(off)*28,256+Math.abs(off)*30,592);
   pillar(c,x+off*34*w,y,31*w,(208-Math.abs(off)*38)*w*up,.26*off,rad&&j%2?aurora:col,Math.min(1,2*up))
  }
 }else{
  for(let j=-2;j<=2;j++){
   const up=pulse(age,30+Math.abs(j)*25,111+Math.abs(j)*23,290+Math.abs(j)*20,540);
   pillar(c,x+j*42*w,y+3,23*w,(56+54*random(7*n+j))*w*up,.27*j,rad&&j%2?amethyst:col,m*.95)
  }
  chips(c,x,y-26,age,col,w);
  place(c,x,y,1-t,0,1,()=>{
   for(let j=0;j<9;j++){
    const v=2*random(j+64)-1;
    oval(c,v*w*154*t,-12*Math.abs(v)-24*t,29*(1-t)+3,9*(1-t)+2,col[0]+'b9')
   }
  })
 }
}
function fault(c,t,r,big,back){
 const col=r?amethyst:glacier;
 for(let j=0;j<(big?8:6);j++){
  const q=j/(big?7:5),age=t-q*206;
  if(age<0||age>430)continue;
  const v=pulse(age,0,87,146,430);
  if(!back){
   star(c,412+q*321,507-v*42,.82*v,13,col[0],q);
   continue
  }
  pillar(c,410+q*325,518,32,v*(big?94+75*q:42+56*q),.4,r&&j%2?aurora:col,Math.min(1,2*v))
 }
}
function returnSparks(c,age,from,to,col){
 if(age<0||age>545)return;
 for(let j=0;j<5;j++){
  const u=(age-j*39)/381;
  if(u<0||u>1)continue;
  const x=mix(from[0],to[0],u),y=mix(from[1],to[1],u)-Math.sin(u*Math.PI)*(34+17*j);
  halo(c,x,y,22,col[1]);star(c,x,y,Math.sin(Math.PI*u),12,col[0],u*2)
 }
}

// Keys are held drawings. Only the centre of mass moves between drawings.
const actions=[
 [[0,0],[215,1],[588,0],[770,3],[844,0],[1020,2],[1420,0],[1610,4],[1850,1],[1990,0]],
 [[0,5],[87,6],[221,7],[304,8],[461,9],[547,7],[610,6],[733,5],[970,2],[1125,4],[1330,0]],
 [[0,10],[55,20],[150,21],[257,22],[346,25],[480,43],[659,22],[790,0],[870,1],[1110,0]],
 [[0,6],[176,7],[307,8],[389,9],[454,7],[507,6],[617,0]],
 [[0,14],[82,33],[160,34],[279,44],[320,35],[493,36],[675,5],[802,2],[956,0]],
 [[0,26],[65,10],[231,11],[308,12],[506,13],[650,11],[703,26],[879,0]],
 [[0,4],[92,6],[228,7],[316,8],[395,9],[468,6],[540,19],[622,0],[756,1],[910,0]],
 [[0,4],[60,17],[148,18],[241,19],[335,0],[461,2],[644,1],[879,0]],
 [[0,5],[72,6],[191,7],[300,8],[396,9],[435,10],[484,11],[524,12],[689,13],[782,11],[867,26],[1024,5],[1200,2],[1390,0]],
 [[0,5],[99,14],[259,15],[322,16],[478,15],[532,14],[646,5],[791,0]],
 [[0,10],[144,26],[208,11],[307,12],[425,13],[559,11],[688,10],[826,0]],
 [[0,4],[71,17],[144,18],[248,19],[312,20],[358,21],[479,22],[582,25],[719,43],[937,1],[1090,0]],
 [[0,5],[113,26],[214,23],[389,24],[572,25],[754,32],[1030,26],[1190,27],[1342,26],[1467,0]],
 [[0,17],[119,18],[200,19],[245,20],[307,21],[393,22],[441,23],[501,24],[628,25],[738,43],[940,26],[1050,27],[1345,26],[1485,2],[1612,0]],
 [[0,5],[63,33],[128,34],[242,23],[286,44],[318,35],[548,36],[685,38],[775,36],[948,5],[1152,2],[1324,0]],
 [[0,4],[105,5],[215,17],[349,18],[457,19],[533,20],[663,21],[766,22],[823,17],[928,18],[996,19],[1047,20],[1127,21],[1201,22],[1243,17],[1286,18],[1356,20],[1426,21],[1506,22],[1562,43],[1630,23],[1778,24],[1931,25],[2066,44],[2284,43],[2511,44],[2633,24],[2760,25],[2875,26],[2997,27],[3317,26],[3410,4],[3512,0]],
 [[0,5],[104,26],[232,27],[520,28],[647,27],[969,26],[1118,2],[1241,0]],
 [[0,30],[70,29],[210,30],[303,37],[408,31],[543,5],[628,0]],
 [[0,31],[152,25],[303,32],[682,40],[822,1],[1010,0]],
 [[0,40],[168,17],[324,18],[432,19],[498,20],[612,21],[713,22],[830,5],[939,41],[1120,43],[1270,42],[1640,41],[1832,42]],
 [[0,30],[90,29],[210,30],[345,37],[600,31],[767,37],[893,38],[1210,39]],
 [[0,5],[122,26],[293,27],[582,28],[693,27],[983,26],[1143,1],[1332,0]]
];
const beats={2:[160],7:[155],11:[150,360],12:[410],13:[130,320,510],15:[360,680,940,1140,1300,1440,1800],19:[340,630]};
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],a=anchors[+r],col=r?amethyst:glacier,lead=r?aurora:glacier;
 let k=0,x=300,y=378,ghost=0;const t=ms-m.land;
 if(ms>=m.end&&i!==19&&i!==20)return sample(0,i===0?ms%m.end:0,r);
 for(const [at,n] of actions[i]){if(at>ms)break;k=n}
 const back=[],over=[];
 const pt=(id,q=1)=>[x-a[k][id][0]*q,y+a[k][id][1]];
 const route=keys=>{[x,y]=track(ms,keys)};
 const range=(id,n,goal=744)=>goal+a[n][id][0];
 const slide=(v,n=1)=>{ghost=.86*v;if(v)back.push(c=>lines(c,x+7,y,.6*v,col,n))};
 if(ms>=0&&[1,3,4,5,6,8,9,10,14].includes(i)){
  const straight=[1,3,6,8].includes(i),leap=[4,14].includes(i),R=range(straight?'front':'back',straight?8:12);
  if(leap){
   const high=i===14,aim=high?648:631;
   route([[0,300,378],[58,288,378],[169,437,high?321:338],[229,517,high?327:339],[340,aim,378],[439,aim+3,378],[573,aim-8,378],[high?845:729,414,high?350:363],[high?1001:864,300,378]]);
   slide(pulse(ms,80,150,275,350),.74);
  }else if(i===8){
   route([[0,300,378],[100,281,378],[317,R,378],[370,R+9,378],[451,R-39,378],[545,range('back',12,762),378],[610,range('back',12,765),378],[733,R,378],[916,385,354],[1072,300,378]]);
   slide(pulse(ms,136,212,290,339)+.7*pulse(ms,442,479,518,563));
  }else if(i===9){
   route([[0,300,378],[103,285,378],[230,485,378],[320,range('back',16,744),366],[413,range('back',16,752),349],[530,501,378],[710,300,378]]);
   slide(pulse(ms,121,215,301,365),1.13);
  }else{
   const scale=({1:1.05,3:.66,5:.97,6:.74,10:.88})[i],hold=i===5?143:i===1?98:i===10?70:37;
   route([[0,300,378],[109,300-17*scale,378],[227,371,378],[334,R,378],[340+hold,R+(i===1?14:4),378],[447+hold,R-101,367],[547+hold,371,360],[653+hold,300,378]]);
   slide(pulse(ms,194,260,303,363),scale)
  }
 }
 if(i===16)route([[0,300,378],[520,300,378],[590,289,378],[786,300,378]]);
 if(i===17||i===20)route([[0,300,378],[109,273,373],[239,279,378],[471,296,378],[687,300,378]]);
 if(i===15&&ms<2800){
  const v=pulse(ms,1260,1740,1810,2040);
  back.push(c=>{
   place(c,300,382,pulse(ms,45,500,2590,2760),0,1,()=>{
    halo(c,0,0,234,col[1],'6a');
    for(let j=0;j<25;j++){
     const u=(ms/847+random(j))%1,xx=(random(j+18)-.5)*308;
     star(c,xx,130-u*289,Math.sin(u*Math.PI),3+4*random(j+82),col[0],u*3);
    }
    oval(c,0,133,139+v*20,16,col[1],3);
   })
  });
  over.push((c,s,q)=>gather(c,...pt('drum',q),ms,v,col,1.35));
  for(const name of ['front','back'])over.push((c,s,q)=>{const [u,w]=pt(name,q);star(c,u,w,v,22, name==='back'?col[1]:lead[1],ms/200)})
 }
 if(ms>=0&&(i===17||i===20))over.push(c=>chips(c,390,408,ms,lead,.61));
 for(const [j,at] of (beats[i]||[]).entries()){
  const age=ms-at,p=i===12?mint:i===19?gold:r&&(j%2||i===2||i===15&&j===6)?amethyst:lead;
  if(age>=0&&age<310)over.push((c,s,q)=>beat(c,...pt('drum',q),age,p,i===15&&j===6?1.21:i===7?.44:i===2?.95:.64))
 }
 if([2,7,11,13,15].includes(i)){
  for(let j=0;j<m.hits.length;j++){
   const age=t-m.hits[j],glacial=i===13||i===15,epic=i===15;
   const p=r?(i===2||j%2?amethyst:aurora):glacier;
   if(!glacial){
    if(age> -192&&age<220)over.push(c=>echoWave(c,335,417,age,i===2?180:186,p,i===2?1.14:i===7?.59:.84,r));
   }else{
    const loc=epic?[736,802,844][j]:[728,783,848][j],size=epic?[.85,1,1.35][j]:.69;
    if(age>=-255&&age<650){
     for(const rear of [true,false])(rear?back:over).push(c=>{
      fault(c,age+(epic?245:210),r,epic,rear);
      quake(c,loc,515,age,j,p,r,rear,size);
     });
     if(epic&&j===0)over.push(c=>echoWave(c,335,417,age,250,col,1.16,r));
    }
   }
  }
 }
 for(const [j,offset] of m.hits.entries()){
  const d=t-offset,hand=[1,3,6].includes(i)||i===8&&j===0?'front':'back',power=[14,15].includes(i)?1.12:[3,6,7,13].includes(i)?.58:.84;
  const p=i===6?gold:hand==='front'?lead:col;
  if(d< -246||d>568)continue;
  if(['upper','pierce','jab','pair'].includes(m.kind)){
   const h=pulse(d,-228,-103,6,121);
   over.push((c,s,q)=>{
    const [u,v]=pt(hand,q);
    if(h>0)place(c,u,v,h,0,1,()=>{
      halo(c,0,0,63,p[1],'88');
      star(c,5,-9,.82,17,p[0],ms/166);
      if(r&&hand==='back')for(const z of [-1,0,1])pillar(c,0,z*18,10,56-z*z*18,1.57-.13*z,p,.89)
    });
    if(i===9||i===10||i===5)place(c,696,i===9?384:364,h,0,1,()=>{
      const angle=i===9?1.8-d/165:.38+d/147;
      for(let j=0;j<3;j++){
       c.beginPath();c.ellipse(0,0,69+j*10,87+j*7,.23,angle-1.83,angle);
       c.lineWidth=7-j*2;c.strokeStyle=j===1?white:p[1];c.stroke()
      }
    })
   });
  }
  if(d>=0){
   const Y=m.kind==='dive'?435:i===9?296:i===13?428:i===15?362:360;
   over.push(c=>burst(c,754+9*j,Y,d,p,power));
   if([1,4,5,8,10,14].includes(i))over.push(c=>chips(c,738,Math.max(390,Y),d,p,power));
   if(i===6)over.push((c,s,q)=>returnSparks(c,d,[744,360],pt('drum',q),gold));
   if(m.kind==='dive')for(const rear of [true,false])(rear?back:over).push(c=>quake(c,756,519,d,2,p,r,rear,i===14?1.02:.66))
  }
 }
 const guards={12:[410,739,1180,1440],13:[811,1030,1190,1433],15:[2720,3000,3280,3520],16:[60,278,773,1062],21:[79,315,993,1263]};
 if(guards[i]){
  const v=pulse(ms,...guards[i]);
  if(v)for(const rear of [true,false])(rear?back:over).push(c=>ward(c,x,y,v,ms,r,rear,i===15||i===12));
  if(i===21)over.push((c,s,q)=>returnSparks(c,ms-674,[447,387],pt('drum',q),gold));
  if(i===13)over.push(c=>place(c,265,344,v,0,1,()=>{
   for(let j=0;j<3;j++){let yy=54-j*21-47*ease(ms,840,1310);point(c,[-94,yy,-74,yy-16,-54,yy,-54,yy+9,-74,yy-6,-94,yy+9],white)}
  }))
 }
 if(i===18||i===12){
  const v=i===12?pulse(ms,335,603,1017,1350):pulse(ms,0,251,772,1075);
  back.push(c=>mend(c,x,y,v,ms));
  over.push((c,s,q)=>{
   gather(c,...pt('drum',q),ms,v,mint,.91);
   for(let j of ['front','back'])star(c,...pt(j,q),v,14,mint[0],ms/235)
  })
 }
 if(i===19&&ms>930)over.push((c,s,q)=>{
  const f=pulse(ms,930,1130,1630,2030);
  for(const id of ['front','back'])star(c,...pt(id,q),f,16,gold[1],ms/155);
  for(let j=0;j<10;j++){
   const u=ms/748+j/10,z=(u%1);
   star(c,x+132*Math.cos(5.3*j),492-223*z,Math.sin(Math.PI*z)*f,6,gold[0],j)
  }
 });
 return {x,y,k,radiant:r,ghost,under:(c,im,q=1)=>back.forEach(f=>f(c,im,q)),over:(c,im,q=1)=>over.forEach(f=>f(c,im,q))}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Tundrum',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
