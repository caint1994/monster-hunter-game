// Pure renderer for Scanborn's battle-stills host. Numeric battle outcomes belong to the engine.
(() => {
'use strict';
const anchors=[[{"wingRoot":[-89.5,27.4],"chest":[-87.2,43.7],"eye":[-136.4,32.9],"wing":[120.5,-78.4],"claw":[-136.4,100.7],"claw2":[-158.5,89.2],"tip":[176.2,2.1],"feet":[-55.4,85.3],"bounds":[-176.3,-100.7,176.3,101.1],"width":357.93},{"wingRoot":[-89.5,27.4],"chest":[-86.9,43.7],"eye":[-136.1,33],"wing":[56.1,-157.3],"claw":[-140.7,100.1],"claw2":[-165.6,87.6],"tip":[171.6,-15],"feet":[-57.2,86.9],"bounds":[-175.6,-157.8,171.9,100.4],"width":356.58},{"wingRoot":[-89.5,27.4],"chest":[-87.2,43.7],"eye":[-136.3,32.5],"wing":[130.4,-55.9],"claw":[-138.3,100.3],"claw2":[-161.8,88.2],"tip":[178.6,10.8],"feet":[-55.4,85.3],"bounds":[-186,-89.6,178.6,100.4],"width":377.4},{"wingRoot":[-89.5,27.4],"chest":[-87.5,43.7],"eye":[-136.7,33.2],"wing":[145.5,36.6],"claw":[-130,101.1],"claw2":[-149.9,89.8],"tip":[181.8,30.8],"feet":[-52.6,82.4],"bounds":[-206.2,-48.4,182,101.4],"width":417.69},{"wingRoot":[-89.5,27.4],"chest":[-87.5,43.7],"eye":[-136.6,32.4],"wing":[139.9,-24.5],"claw":[-133.9,100.7],"claw2":[-154.3,89.2],"tip":[180.2,21.9],"feet":[-54.2,84],"bounds":[-182.7,-72.5,180.3,101.1],"width":370.69},{"wingRoot":[-89.5,27.4],"chest":[-87.2,43.7],"eye":[-136.4,32.9],"wing":[108.3,-99.8],"claw":[-136.4,100.7],"claw2":[-158.5,89.2],"tip":[177.1,4.4],"feet":[-55.9,85.7],"bounds":[-176.3,-106.4,177.3,101.1],"width":359.94},{"wingRoot":[-89.5,27.4],"chest":[-85.5,43.4],"eye":[-135.3,36.3],"wing":[137.9,-32.5],"claw":[-139.7,102.7],"claw2":[-157.6,94.8],"tip":[179.3,-1.4],"feet":[-68.6,75.5],"bounds":[-176.3,-95.4,179.3,103.1],"width":363.97},{"wingRoot":[-89.5,27.4],"chest":[-90,43.9],"eye":[-138.1,29.4],"wing":[112.6,-92.8],"claw":[-113.8,93.7],"claw2":[-174.3,72.9],"tip":[172.1,15.7],"feet":[-42.7,83.4],"bounds":[-179.3,-105.4,172.2,93.7],"width":363.97},{"wingRoot":[-89.5,27.4],"chest":[-85.5,43.4],"eye":[-134.9,34.4],"wing":[143.5,-4.3],"claw":[-176,73.1],"claw2":[-137.3,96.3],"tip":[185.4,25.2],"feet":[-58.6,79.8],"bounds":[-176.3,-105.8,185.3,96],"width":376.06},{"wingRoot":[-89.5,27.4],"chest":[-83.3,42.7],"eye":[-133.2,39.5],"wing":[137.9,-32.5],"claw":[-124.9,109.6],"claw2":[-175.6,89.5],"tip":[186.5,-6.8],"feet":[-63.7,75],"bounds":[-204.8,-92.7,186.7,109.8],"width":415.01},{"wingRoot":[-89.5,27.4],"chest":[-86.3,43.6],"eye":[-135.6,33.5],"wing":[96.5,-116.6],"claw":[-176.5,74],"claw2":[-191.3,56],"tip":[184.3,11.9],"feet":[-57.5,87.4],"bounds":[-191.4,-116.8,184.3,87],"width":388.15},{"wingRoot":[-89.5,27.4],"chest":[-89.8,43.9],"eye":[-137.8,29.1],"wing":[135.7,-40.4],"claw":[-119.4,95.5],"claw2":[-144.3,82],"tip":[173.5,33.3],"feet":[-40.2,80.3],"bounds":[-178.3,-107.1,173.6,95.7],"width":361.96},{"wingRoot":[-89.5,27.4],"chest":[-84.6,43.1],"eye":[-134.2,36],"wing":[145.6,24.3],"claw":[-172.7,79.6],"claw2":[-155.7,97.8],"tip":[186.9,13.3],"feet":[-68.6,78],"bounds":[-173.3,-107.1,187,97.7],"width":379.42},{"wingRoot":[-89.5,27.4],"chest":[-81,41.5],"eye":[-130.8,45.8],"wing":[139.9,-24.5],"claw":[-156.7,99.3],"claw2":[-129.7,111.4],"tip":[182.1,-38.7],"feet":[-57.2,71.9],"bounds":[-174.6,-98,182.3,111.1],"width":370.01},{"wingRoot":[-89.5,27.4],"chest":[-90.9,43.8],"eye":[-137.3,24.3],"wing":[88.7,-126.1],"claw":[-153.4,87.4],"claw2":[-168.2,73.3],"tip":[173.3,43],"feet":[-51.3,91.1],"bounds":[-173.9,-126.6,173.3,93.7],"width":353.23},{"wingRoot":[-89.5,27.4],"chest":[-92.6,43.6],"eye":[-137.5,21.1],"wing":[145.6,24.3],"claw":[-173,67.1],"claw2":[-161.1,69.9],"tip":[171.9,56.1],"feet":[-63.4,97.7],"bounds":[-173.3,-105.8,171.9,98],"width":351.88},{"wingRoot":[-89.5,27.4],"chest":[-81.7,41.9],"eye":[-131.8,44.4],"wing":[114.7,-89.3],"claw":[-100.9,110.8],"claw2":[-154.3,106.1],"tip":[183.6,-25],"feet":[-56.1,63.6],"bounds":[-206.2,-98,183.7,110.8],"width":417.69},{"wingRoot":[-89.5,27.4],"chest":[-88.9,43.9],"eye":[-137.4,30.2],"wing":[46.3,-164.6],"claw":[-126.5,98.1],"claw2":[-169.4,79.5],"tip":[180.4,62.6],"feet":[-42.7,84.8],"bounds":[-177.3,-165.2,180.3,98.4],"width":365.99},{"wingRoot":[10.6,27.4],"chest":[14.6,43.4],"eye":[-35.5,37.4],"wing":[-109.6,-174.7],"claw":[-41.5,102],"claw2":[-70.7,88.5],"tip":[284,11.4],"feet":[33.2,72.6],"bounds":[-109.8,-175.9,284.1,102.4],"width":573.49},{"wingRoot":[10.6,27.4],"chest":[15.4,43.1],"eye":[-34.5,37.1],"wing":[-223.8,46.8],"claw":[-46.2,100.8],"claw2":[-68.8,91.8],"tip":[284.3,8.4],"feet":[32.4,76.6],"bounds":[-225,-100.7,284.4,101.1],"width":574.16},{"wingRoot":[-89.5,27.4],"chest":[-86.9,43.7],"eye":[-136.2,33.3],"wing":[99,-113.3],"claw":[-158.1,90.4],"claw2":[-168.7,86],"tip":[186.2,70.2],"feet":[-63.7,90.6],"bounds":[-203.5,-113.8,186,99.1],"width":412.32},{"wingRoot":[-89.5,27.4],"chest":[-85.8,43.4],"eye":[-135.4,35.1],"wing":[71.7,-143.9],"claw":[-114.3,104.3],"claw2":[-160.4,93],"tip":[139.7,-83.6],"feet":[-59.9,80.8],"bounds":[-177.6,-144.4,140,104.4],"width":360.61},{"wingRoot":[-89.5,27.4],"chest":[-89.8,43.9],"eye":[-137.8,29.1],"wing":[145.5,36.6],"claw":[-117.4,95.2],"claw2":[-150.8,81.9],"tip":[22.7,-36.4],"feet":[-39,78.4],"bounds":[-178.3,-98,146.1,109.8],"width":361.96},{"wingRoot":[-64.2,27.4],"chest":[-64.7,43.9],"eye":[-112,26.5],"wing":[169.6,53],"claw":[-102.2,95.5],"claw2":[-124.6,80.9],"tip":[-130.4,120.4],"feet":[-23.1,89.4],"bounds":[-149.4,-105.8,170.2,166.5],"width":345.84},{"wingRoot":[-64.2,27.4],"chest":[-63.6,43.9],"eye":[-112.1,30.5],"wing":[170.8,36.6],"claw":[-103.2,98.1],"claw2":[-145.6,78.7],"tip":[-203.1,79.9],"feet":[-18.5,86],"bounds":[-203.1,-107.4,171.6,140],"width":411.65},{"wingRoot":[-64.2,27.4],"chest":[-62.4,43.8],"eye":[-111.5,32.4],"wing":[170.6,40.7],"claw":[-120.9,96.6],"claw2":[-148.5,80.4],"tip":[-235,93.5],"feet":[-32.6,86.8],"bounds":[-235,-107.4,171.2,134.3],"width":475.45},{"wingRoot":[-64.2,27.4],"chest":[-60.7,43.5],"eye":[-109.8,32.8],"wing":[166,-20.5],"claw":[-104.9,104],"claw2":[-133,92.9],"tip":[-201.7,117.7],"feet":[-35.2,80.9],"bounds":[-201.8,-99.7,166.9,147.7],"width":408.96},{"wingRoot":[-89.5,27.4],"chest":[-90.9,43.8],"eye":[-138,26.5],"wing":[139.9,-24.5],"claw":[-162.2,81.6],"claw2":[-186.7,58.1],"tip":[168.2,106],"feet":[-56.7,94.9],"bounds":[-186.7,-96.4,168.2,139],"width":378.74},{"wingRoot":[10.6,52.9],"chest":[10.9,69.4],"eye":[-37.6,56],"wing":[-29.2,-178.9],"claw":[-23.8,122.9],"claw2":[-49.7,109.4],"tip":[273.5,101.9],"feet":[43.2,121],"bounds":[-78.6,-180,273.3,131.6],"width":552},{"wingRoot":[10.6,27.4],"chest":[14.6,43.4],"eye":[-35,35.1],"wing":[-206.3,118.3],"claw":[-11,104.3],"claw2":[-30.1,94.9],"tip":[285.6,36.5],"feet":[30.1,88.6],"bounds":[-207.5,-118.9,285.4,118.2],"width":576.18},{"wingRoot":[10.6,27.4],"chest":[15.4,43.1],"eye":[-34.1,35.6],"wing":[-187.2,154.5],"claw":[2.3,101.9],"claw2":[-24.7,96.3],"tip":[281.2,19.4],"feet":[30.7,88.9],"bounds":[-188.4,-114.5,281.4,154.5],"width":568.12},{"wingRoot":[-89.5,27.4],"chest":[-90.6,43.8],"eye":[-134.4,19.4],"wing":[144,-0.2],"claw":[-176.2,63.5],"claw2":[-182.3,64.3],"tip":[166.3,6.8],"feet":[-59.9,96.7],"bounds":[-182.7,-107.4,166.5,97],"width":370.69},{"wingRoot":[-89.5,27.4],"chest":[-93.2,43.4],"eye":[-132,11.9],"wing":[138.4,85.3],"claw":[-177.2,59.2],"claw2":[-194,32.5],"tip":[169.5,57.8],"feet":[-73.8,101.2],"bounds":[-194.1,-107.8,169.6,117.5],"width":393.52},{"wingRoot":[-89.5,27.4],"chest":[-88.9,43.9],"eye":[-136.2,26.5],"wing":[133.2,-48.2],"claw":[-150.1,92.9],"claw2":[-176.6,74.9],"tip":[179.9,30.9],"feet":[-50.5,91.7],"bounds":[-191.1,-74.2,180,93.3],"width":387.47},{"wingRoot":[-89.5,27.4],"chest":[-86.3,43.6],"eye":[-135.4,32.7],"wing":[65.6,-149.4],"claw":[-122.8,103.8],"claw2":[-152.5,93.2],"tip":[180.6,11.1],"feet":[-58.5,88],"bounds":[-173.6,-150.1,180.6,104.1],"width":366.66},{"wingRoot":[-89.5,27.4],"chest":[-90,43.9],"eye":[-136.2,23.6],"wing":[127.4,-63.5],"claw":[-158.5,85.9],"claw2":[-169,75.9],"tip":[175.9,27.7],"feet":[-58.5,96.1],"bounds":[-173.9,-83.3,175.9,96.4],"width":357.26},{"wingRoot":[-89.5,27.4],"chest":[-84.9,43.2],"eye":[-135.2,42.8],"wing":[144.5,3.9],"claw":[-105.5,104.2],"claw2":[-141.2,98.6],"tip":[186.4,87.2],"feet":[-73.8,82.6],"bounds":[-211.5,-61.1,186.4,110.5],"width":428.44},{"wingRoot":[-89.5,27.4],"chest":[-85.5,43.4],"eye":[-135.7,39.7],"wing":[143.5,-4.3],"claw":[-137,103.6],"claw2":[-153.4,95.8],"tip":[185.7,88.6],"feet":[-66,86.3],"bounds":[-206.2,-59.8,185.7,112.1],"width":417.69},{"wingRoot":[-89.5,27.4],"chest":[-84.9,43.2],"eye":[-135,44.7],"wing":[145.6,24.3],"claw":[-149.1,98.8],"claw2":[-162.6,94.6],"tip":[188.2,74.9],"feet":[-68.8,77.4],"bounds":[-216.2,-36.3,188.4,100.4],"width":437.84},{"wingRoot":[-89.5,27.4],"chest":[-84.4,43.1],"eye":[-134.2,47.1],"wing":[145.6,32.5],"claw":[-158.9,90.5],"claw2":[-171.1,90.7],"tip":[188.8,73.4],"feet":[-65.5,74.4],"bounds":[-222.9,-27.5,188.7,98.7],"width":451.27},{"wingRoot":[-89.5,27.4],"chest":[-87.7,43.8],"eye":[-135.7,28.7],"wing":[112.6,-92.8],"claw":[-144.4,97.3],"claw2":[-170.2,82.7],"tip":[178.6,14.5],"feet":[-46.1,88.8],"bounds":[-172.2,-105.4,178.6,97.7],"width":362.63},{"wingRoot":[-89.5,27.4],"chest":[-90,43.9],"eye":[-134.4,20.7],"wing":[101.4,-110],"claw":[-165.8,79.7],"claw2":[-193.1,45.3],"tip":[169.5,7],"feet":[-61.5,97.5],"bounds":[-193.1,-110.5,169.6,97.7],"width":391.5},{"wingRoot":[-89.5,27.4],"chest":[-91.2,43.8],"eye":[-133.8,17.5],"wing":[144.7,48.9],"claw":[-166.7,77.1],"claw2":[-192.9,22.8],"tip":[165,11.1],"feet":[-63.9,98.3],"bounds":[-193.1,-87.6,165.2,109.8],"width":391.5},{"wingRoot":[-89.5,27.4],"chest":[-88.6,43.8],"eye":[-135.7,26.3],"wing":[77.5,-138.1],"claw":[-164.3,82.9],"claw2":[-176.5,75.9],"tip":[182.4,45.9],"feet":[-51.7,92.6],"bounds":[-189.4,-138.7,182.3,93],"width":384.12},{"wingRoot":[-89.5,27.4],"chest":[-85.5,43.4],"eye":[-135,34.8],"wing":[80.4,-135.2],"claw":[-146.7,99.6],"claw2":[-178.2,81.9],"tip":[178,-16.6],"feet":[-59,80.2],"bounds":[-178.6,-135.6,178,100.1],"width":362.63}],[{"wingRoot":[-91.3,26.3],"chest":[-79.5,43.7],"eye":[-120.9,54],"wing":[98.3,-79.5],"claw":[-138.3,94],"claw2":[-165.8,87.8],"tip":[178.6,-85.9],"feet":[-60.7,75.1],"bounds":[-176.2,-90.4,178.3,94],"width":361.42},{"wingRoot":[-91.3,26.3],"chest":[-79.2,43.5],"eye":[-120.6,53.9],"wing":[35.9,-149.7],"claw":[-140.4,91.3],"claw2":[-169.7,83.7],"tip":[167.9,-103.5],"feet":[-61.8,76.3],"bounds":[-169.5,-149.6,167.7,91.6],"width":343.89},{"wingRoot":[-91.3,26.3],"chest":[-79.5,43.7],"eye":[-121,53.7],"wing":[108.3,-59.1],"claw":[-139.4,92.8],"claw2":[-167.9,85.7],"tip":[184.4,-76.6],"feet":[-60.7,75.1],"bounds":[-186.1,-80.4,184.3,93.1],"width":377.13},{"wingRoot":[-91.3,26.3],"chest":[-79.8,43.9],"eye":[-121.1,54.5],"wing":[125.8,25.7],"claw":[-134.6,97.3],"claw2":[-160.3,91.5],"tip":[194.6,-55.1],"feet":[-58.7,72.9],"bounds":[-202.2,-55,194.3,97.3],"width":409.16},{"wingRoot":[-91.3,26.3],"chest":[-79.8,43.9],"eye":[-121.3,53.8],"wing":[118.3,-30.5],"claw":[-137.1,95.3],"claw2":[-163.4,89.3],"tip":[189.7,-64.9],"feet":[-59.9,74.2],"bounds":[-183.4,-65.3,189.5,95.5],"width":383.78},{"wingRoot":[-91.3,26.3],"chest":[-79.5,43.7],"eye":[-120.9,54],"wing":[86.2,-98.7],"claw":[-138.3,94],"claw2":[-165.8,87.8],"tip":[180.5,-83.4],"feet":[-61,75.4],"bounds":[-169.8,-98.8,180.4,94],"width":365.65},{"wingRoot":[-91.3,26.3],"chest":[-77.7,42.3],"eye":[-118.3,55.7],"wing":[116.2,-37.8],"claw":[-135.6,94.4],"claw2":[-162.9,91.9],"tip":[181.5,-88.5],"feet":[-64.5,66.3],"bounds":[-163.2,-88.5,181.3,94.6],"width":367.46},{"wingRoot":[-91.3,26.3],"chest":[-82.7,45.5],"eye":[-124.3,52.7],"wing":[90.5,-92.5],"claw":[-125.9,101],"claw2":[-178.6,69],"tip":[178.3,-73.1],"feet":[-62.1,72.9],"bounds":[-178.3,-92.8,178.3,100.9],"width":361.42},{"wingRoot":[-91.3,26.3],"chest":[-77.7,42.3],"eye":[-119.1,51.8],"wing":[122.4,-12],"claw":[-159.2,77.5],"claw2":[-148.4,100.8],"tip":[197.3,-59.8],"feet":[-54.3,70],"bounds":[-159.3,-91.9,197,100.9],"width":398.89},{"wingRoot":[-91.3,26.3],"chest":[-75.6,40.3],"eye":[-115.5,54.4],"wing":[116.2,-37.8],"claw":[-125.7,99.7],"claw2":[-165.1,93.5],"tip":[190.2,-92],"feet":[-60.3,64.5],"bounds":[-201.3,-91.9,189.8,100],"width":407.35},{"wingRoot":[-91.3,26.3],"chest":[-78.6,43],"eye":[-120.3,51.6],"wing":[74.7,-113.7],"claw":[-161.1,83.3],"claw2":[-178.4,67.3],"tip":[192.4,-74.5],"feet":[-61.9,76.6],"bounds":[-178.3,-113.6,191.9,85.5],"width":388.62},{"wingRoot":[-91.3,26.3],"chest":[-82.4,45.3],"eye":[-124.2,52.3],"wing":[113.8,-45],"claw":[-130,99.8],"claw2":[-159,87.2],"tip":[185.2,-54],"feet":[-60.1,70.6],"bounds":[-161.7,-96.1,184.9,100],"width":374.72},{"wingRoot":[-91.3,26.3],"chest":[-76.9,41.6],"eye":[-117.8,52.6],"wing":[125.5,14.3],"claw":[-156.2,82.6],"claw2":[-140.1,97.4],"tip":[196,-71.8],"feet":[-64.2,67.8],"bounds":[-156.2,-96.1,195.8,97.3],"width":396.47},{"wingRoot":[-91.3,26.3],"chest":[-73.6,37.7],"eye":[-110.9,57.6],"wing":[118.3,-30.5],"claw":[-140.2,97.6],"claw2":[-119.8,108.1],"tip":[176.8,-123.4],"feet":[-55.2,60.4],"bounds":[-149,-123.3,176.5,107.9],"width":357.79},{"wingRoot":[-91.3,26.3],"chest":[-83.7,45.9],"eye":[-126.2,48.7],"wing":[67.1,-122.2],"claw":[-153.1,80.3],"claw2":[-176.4,71.2],"tip":[188.5,-44.1],"feet":[-50.1,79.5],"bounds":[-176.2,-122.1,188.3,80.4],"width":381.36},{"wingRoot":[-91.3,26.3],"chest":[-85.8,46.6],"eye":[-128.2,46.5],"wing":[125.5,14.3],"claw":[-161.6,64.2],"claw2":[-173.9,70.2],"tip":[191.9,-30.3],"feet":[-59.7,86.2],"bounds":[-174.1,-91.9,191.6,86.4],"width":388.01},{"wingRoot":[-91.3,26.3],"chest":[-74.3,38.6],"eye":[-111.5,59.3],"wing":[92.5,-89.3],"claw":[-106.3,108.1],"claw2":[-154.8,98.9],"tip":[181.6,-110.2],"feet":[-54.7,54.5],"bounds":[-202.2,-110.3,181.3,108.2],"width":409.16},{"wingRoot":[-91.3,26.3],"chest":[-81.4,44.8],"eye":[-123.2,52.7],"wing":[26.5,-156.1],"claw":[-134.2,98],"claw2":[-174.6,76.2],"tip":[203.1,-20.7],"feet":[-62,74.6],"bounds":[-174.4,-155.9,202.8,98.2],"width":410.37},{"wingRoot":[-4.3,26.3],"chest":[9.2,42.3],"eye":[-31,56.7],"wing":[-123.1,-155.5],"claw":[-49.4,93.6],"claw2":[-83.3,82],"tip":[278.4,-74.7],"feet":[23.7,64.1],"bounds":[-123,-155.3,278.3,93.7],"width":561.47},{"wingRoot":[-4.3,26.3],"chest":[10,41.6],"eye":[-30.2,55.8],"wing":[-219.8,53.3],"claw":[-49.2,92],"claw2":[-80.9,84.8],"tip":[277.7,-77.4],"feet":[23.4,66.7],"bounds":[-219.4,-90.4,277.4,92.2],"width":559.66},{"wingRoot":[-91.3,26.3],"chest":[-79.2,43.5],"eye":[-120.5,54.2],"wing":[77.1,-110.8],"claw":[-145.6,83.7],"claw2":[-171.4,81.3],"tip":[212.8,-9.7],"feet":[-66.7,79.3],"bounds":[-200.4,-110.6,212.4,84],"width":429.71},{"wingRoot":[-91.3,26.3],"chest":[-78,42.6],"eye":[-118.9,54.9],"wing":[50.7,-138],"claw":[-121.2,104.3],"claw2":[-165.1,89.6],"tip":[109.6,-169.1],"feet":[-55.3,71],"bounds":[-179.2,-168.9,109.4,104.3],"width":363.23},{"wingRoot":[-91.3,26.3],"chest":[-82.4,45.3],"eye":[-124.2,52.3],"wing":[125.8,25.7],"claw":[-128.5,100.4],"claw2":[-163.8,84.7],"tip":[23.8,-84.6],"feet":[-59.2,69],"bounds":[-165,-84.6,125.7,100.6],"width":334.83},{"wingRoot":[-6.4,26.3],"chest":[2.2,45.5],"eye":[-40.1,50.1],"wing":[210.2,40.8],"claw":[-51.5,96.6],"claw2":[-78.6,84.3],"tip":[-123.4,115.5],"feet":[18.1,77.7],"bounds":[-123.3,-91.9,210,166.2],"width":424.88},{"wingRoot":[-6.4,26.3],"chest":[3.5,44.8],"eye":[-38.2,53.1],"wing":[210.7,25.7],"claw":[-50.7,97.1],"claw2":[-90.5,74.9],"tip":[-200.1,59.2],"feet":[22,75.5],"bounds":[-200,-94.9,210.6,131.2],"width":426.09},{"wingRoot":[-6.4,26.3],"chest":[4.8,44.1],"eye":[-36.7,53.9],"wing":[210.7,29.5],"claw":[-59.8,87.4],"claw2":[-90.4,75.1],"tip":[-234,78.2],"feet":[22.2,76.5],"bounds":[-234.2,-96.1,210.3,121.2],"width":473.23},{"wingRoot":[-6.4,26.3],"chest":[6.6,42.8],"eye":[-34.8,53.1],"wing":[204.1,-26.8],"claw":[-48,97.6],"claw2":[-79.2,90.4],"tip":[-203,109.4],"feet":[29,71.2],"bounds":[-203.1,-84.9,203.7,140.5],"width":412.19},{"wingRoot":[-91.3,26.3],"chest":[-83.7,45.9],"eye":[-125.8,50.6],"wing":[118.3,-30.5],"claw":[-155.6,75.7],"claw2":[-184.1,52.6],"tip":[204.5,105.2],"feet":[-54,82.9],"bounds":[-184,-81,204.3,135.1],"width":413.4},{"wingRoot":[-4.3,32],"chest":[5.2,50.7],"eye":[-36.4,58.9],"wing":[-50.1,-180.2],"claw":[-45.7,104.6],"claw2":[-75.4,92.6],"tip":[285.8,0.3],"feet":[33.5,88.4],"bounds":[-79.5,-180.1,285.6,104.6],"width":575.97},{"wingRoot":[-4.3,26.3],"chest":[9.2,42.3],"eye":[-31.6,54.7],"wing":[-200.9,118.6],"claw":[-31.4,105.3],"claw2":[-55.5,102.4],"tip":[287.8,-47.3],"feet":[24.4,77.2],"bounds":[-201,-106.1,287.7,118.2],"width":580.2},{"wingRoot":[-4.3,26.3],"chest":[10,41.6],"eye":[-30.5,54.5],"wing":[-181.9,151.3],"claw":[-19.3,108.1],"claw2":[-49.9,105.2],"tip":[276.8,-65.6],"feet":[25.1,76.8],"bounds":[-182.2,-101.8,276.5,151.1],"width":557.84},{"wingRoot":[-91.3,26.3],"chest":[-83.4,45.8],"eye":[-125.9,43.6],"wing":[123.1,-8.3],"claw":[-158.1,64],"claw2":[-182.6,59.1],"tip":[168.4,-82.7],"feet":[-56.2,84.5],"bounds":[-182.5,-94.9,168.3,84.9],"width":369.88},{"wingRoot":[-91.3,26.3],"chest":[-86.5,46.8],"eye":[-128,37.3],"wing":[121.2,70.9],"claw":[-163.2,58.7],"claw2":[-185.1,28.9],"tip":[189.7,-28.8],"feet":[-67.8,90],"bounds":[-185.2,-95.5,189.5,103.3],"width":383.78},{"wingRoot":[-91.3,26.3],"chest":[-81.4,44.8],"eye":[-123.8,49.5],"wing":[111.2,-52.1],"claw":[-148.3,84.2],"claw2":[-178.2,69.8],"tip":[192.7,-55.9],"feet":[-68.5,79.8],"bounds":[-190.1,-66.8,192.5,84.3],"width":389.82},{"wingRoot":[-91.3,26.3],"chest":[-78.6,43],"eye":[-120,53.3],"wing":[44.9,-142.8],"claw":[-128.2,101],"claw2":[-160.7,93],"tip":[186.9,-75.7],"feet":[-62.6,77.1],"bounds":[-161.7,-142.6,186.8,101.2],"width":378.34},{"wingRoot":[-91.3,26.3],"chest":[-82.7,45.5],"eye":[-125.3,47.5],"wing":[105.2,-66],"claw":[-152.7,79.5],"claw2":[-175.8,73.3],"tip":[186.9,-60.2],"feet":[-54.9,83.7],"bounds":[-176.2,-74.6,186.8,84],"width":378.34},{"wingRoot":[-91.3,26.3],"chest":[-77.2,41.9],"eye":[-115.3,60.5],"wing":[123.6,-4.5],"claw":[-113.2,106.9],"claw2":[-150.7,100.9],"tip":[225.4,80.3],"feet":[-55.3,71.7],"bounds":[-206.4,-55,225.1,107],"width":455.1},{"wingRoot":[-91.3,26.3],"chest":[-77.7,42.3],"eye":[-117.1,58.5],"wing":[122.4,-12],"claw":[-136.1,93.6],"claw2":[-159.8,97.8],"tip":[225,81.5],"feet":[-59.6,75.3],"bounds":[-202.2,-53.8,224.5,98.2],"width":453.89},{"wingRoot":[-91.3,26.3],"chest":[-77.2,41.9],"eye":[-114.4,61.9],"wing":[125.5,14.3],"claw":[-137.9,90.4],"claw2":[-164.6,93],"tip":[227.7,60.4],"feet":[-64.4,67.6],"bounds":[-209.4,-33.2,227.5,93.4],"width":459.93},{"wingRoot":[-91.3,26.3],"chest":[-76.6,41.4],"eye":[-112.7,63.2],"wing":[125.8,21.9],"claw":[-140,84.4],"claw2":[-167.8,86.4],"tip":[228.1,59.3],"feet":[-61.9,64.7],"bounds":[-213.6,-25.7,227.9,87],"width":460.54},{"wingRoot":[-91.3,26.3],"chest":[-80.1,44.1],"eye":[-122.3,50.7],"wing":[90.5,-92.5],"claw":[-143.7,88.7],"claw2":[-173.4,78.3],"tip":[185.6,-73],"feet":[-64.8,78],"bounds":[-173.2,-94.6,185.2,88.8],"width":375.32},{"wingRoot":[-91.3,26.3],"chest":[-82.7,45.5],"eye":[-125.2,44.5],"wing":[79.4,-107.8],"claw":[-154.8,74.8],"claw2":[-181.5,40.6],"tip":[172.4,-82.2],"feet":[-57.2,85],"bounds":[-181.6,-107.9,172.2,85.2],"width":368.07},{"wingRoot":[-91.3,26.3],"chest":[-84,46],"eye":[-126.4,42.1],"wing":[125.6,37.1],"claw":[-157.4,72.2],"claw2":[-175,23],"tip":[168.2,-78.4],"feet":[-59.4,86.3],"bounds":[-175.6,-78.3,168,95.8],"width":355.98},{"wingRoot":[-91.3,26.3],"chest":[-81,44.6],"eye":[-123.5,49],"wing":[56.4,-132.9],"claw":[-151.3,77.7],"claw2":[-177.7,70.7],"tip":[200.3,-39.1],"feet":[-69.5,80.4],"bounds":[-188.9,-133,200,80.1],"width":404.93},{"wingRoot":[-91.3,26.3],"chest":[-77.7,42.3],"eye":[-118.6,54.4],"wing":[59.1,-130.3],"claw":[-138.3,91.2],"claw2":[-173.1,74],"tip":[175.9,-104.3],"feet":[-54.6,70.3],"bounds":[-174.7,-130.2,175.6,91.6],"width":355.98}]];
const names=["Hover","Upstroke","Midstroke","Sweep down","Recover","Blink","Lean","Draw claw","Jab","Slash","Crosscut","Tuck","Launch","Dive","Pull up","Bank","Wheel","Wing lift","Wing slash","Wing follow","Wing burst","Tail lift","Tail coil","Tail arc","Tail thrust","Tail pierce","Tail follow","Recoil","Guard up","Cover","Absorb","Flinch","Reel","Righting","Mend","Rise","Falter","Land","Collapse","Defeat","Smile","Cheer","Triumph","Crown flare","All out"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Four wings beat in pairs as Maplance holds its ground in midair.',''],
 ['physical','Needle Pass','tail',1,20,100,5,1,'Maplance banks sharply and drives its tail lance forward.','T'],
 ['energy','Maple Volley','fan',1,-35,95,5,1,'A fan of leaves has a 30% chance to block switching for two actions.','FFF'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'A quick flick of the leading claw strikes with priority.','L'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'Maplance folds its wings and drops into a delayed body slam.','D'],
 ['breaker','Rift Breaker','pierce',1,-55,90,5,1.55,'A twisting thrust drives the lance through Guard.','T'],
 ['spark','Signal Tap','jab',5,30,100,5,.65,'A glancing claw strike draws 30 Signal back into the wings.','L'],
 ['wave','Energy Ripple','wave',10,10,95,5,.55,'One wingbeat sends a low energy wave and restores 10 Signal.','P'],
 ['cleave','Crosswind Cut','pair',15,-15,100,20,1.2,'Two crossing wing cuts share a single roll with a 20% critical chance.','CU'],
 ['dash','Slipstream','dash',20,-20,95,5,.88,'A priority dash raises Attack one stage on its first hit each battle.','U'],
 ['breach','Guard Split','pierce',30,-25,100,5,1.05,'The lance slips under Guard and splits it from below.','U'],
 ['rush','Pulse Rush','pulse',40,-40,90,5,.85,'A pair of tight wingbeats sends two pulses with priority.','PP'],
 ['special','Snap Turn','bank',50,20,0,0,1.10,'Once per battle, strike on the rebound and gain 20 Signal for free.','U'],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'A burst of Leaf energy has a 30% chance to block switching.','P'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'Maplance dives from above for a powerful, delayed crash.','D'],
 ['surge','Falling Crown','surge',0,0,0,0,2.25,'Two wing cuts set up a lance strike that keeps 80% damage through Guard.','CUT'],
 ['guard','Guard','guard',0,30,0,0,0,'Fold the wings into a shield to soften a blow and gain 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Maplance tumbles back, then rights itself with a wingbeat.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Green light runs from the thorax to the four wingtips.',''],
 ['win','Victory','win',0,0,0,0,0,'A rising turn scatters maple leaves above the clearing.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The wings miss a beat. Maplance lands and lowers its head.',''],
 ['role','Power Strike','heavy',0,-40,0,0,1.45,'Both front claws close in a single heavy strike.','H']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20 specialty','Level 30','Level 40','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={2:[0,110,220],8:[0,208],11:[0,210],15:[0,260,570]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],9:['Flash Strike'],8:['Razor Arc']})[i]||[]}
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

const scarlet=['#ffefab','#ff763b','#b51335'],sunleaf=['#fff9cd','#ffcd40','#d6590a'],pearl=['#edffff','#8cefff','#5240e3'],fern=['#edffae','#90ec59','#008362'];
function maple(c,x,y,u,angle,rad,pal,detail=true){
 place(c,x,y,u,angle,rad/20,()=>{
  point(c,[0,16,-3,11,-14,12,-11,8,-21,0,-14,-1,-14,-8,-7,-4,-10,-16,-5,-13,0,-23,5,-13,10,-16,7,-4,14,-8,14,-1,21,0,11,8,14,12,3,11],pal[2]);
  point(c,[0,14,-12,11,-9,8,-19,1,-13,1,-13,-6,-5,-2,-8,-14,-4,-10,0,-21,4,-10,8,-14,5,-2,13,-6,13,1,19,1,9,8,12,11],pal[1]);
  point(c,[0,14,-9,11,-4,7,-15,2,-11,3,-11,-3,-2,5,-6,-9,0,-18],pal[0]+'88');
  if(detail&&rad>=9){
   line(c,[[0,20],[0,-13]],pal[0],1.45);
   for(const a of [-1,1])line(c,[[0,11],[a*12,0]],pal[0],1.15)
  }
 })
}
function scatter(c,x,y,t,pal,n=12,size=1,dur=660){
 if(t<0||t>=dur)return;
 const u=t/dur,d=1-(1-u)**3;
 for(let j=0;j<n;j++){
  const a=2.4*j+.18,r=d*(48+random(j+13)*117)*size,r0=random(19+j);
  maple(c,x+Math.cos(a)*r+13*Math.sin(t*.007+j),y+Math.sin(a)*r*.61-37*d+94*u*u,(1-ease(u,.5,1))*.94,a+u*4+Math.sin(t*.008),size*(4+9*r0),pal)
 }
}
function arcEdge(c,x,y,age,angle,pal,rad=1,r=false){
 const v=clamp((age+72)/346);
 place(c,x,y,pulse(v,0,.18,.51,1),angle,rad,()=>{
  const w=175+55*v;
  function slice(d,h,col){
   c.beginPath();c.moveTo(-w,d+35);c.quadraticCurveTo(-18,d-33-h,w,d+6);
   c.quadraticCurveTo(-23,d-22,w*-1,d+35);c.fillStyle=col;c.fill()
  }
  slice(-1,27,pal[2]);slice(0,23,pal[1]);slice(0,11,white);
  if(r){slice(22,4,pearl[1]);slice(22,0,white)}
  star(c,mix(-154,128,ease(v,0,.36)),0,1-v,23,pal[0],-.3)
 })
}
function needleFX(c,x,y,t,a,pal,sz,r){
 const v=clamp((t+96)/383);
 place(c,x,y,pulse(v,0,.23,.45,.99),a,sz,()=>{
  const w=177+v*133,z=-68+ease(v,0,.44)*155;
  let grad=c.createLinearGradient(-w,0,z,0);grad.addColorStop(0,pal[1]+'00');grad.addColorStop(.8,pal[1]);grad.addColorStop(1,white);
  for(let d of (r?[-1,1]:[0])){
   point(c,[-w,d*29-9,-11,d*6-15,z,0,-16,d*6+15,-w,d*29+6],grad);
   point(c,[-w*.64,22*d,-20,5*d-6,z+8,0,-20,5*d+6],white)
  }
  for(let s of [-1,1])point(c,[z-57,4*s,z-121,31*s,z-66,6*s,z-111,3*s],pal[0])
 })
}
function spiral(c,x,y,t,opacity,pal,r,front){
 if(opacity<.01)return;
 for(let j=0;j<24;j++){
  const u=(t/1100+j*.1763)%1,a=2.4*j+t*.005+2*u*u;
  if((Math.sin(a)>0)!==front)continue;
  const dx=(210-92*u)*Math.cos(a);
  const dy=128-232*u+24*Math.sin(a);
  const v=Math.sin(Math.PI*u)*opacity;
  if(j%4===0)star(c,x+dx,y+dy,v,10,pal[1],a);
  else maple(c,x+dx,y+dy,v,a+u*6,6+9*random(j),r&&j%5===1?pearl:pal)
 }
}
function corona(c,x,y,t,a,pal,r,scale=1){
 place(c,x,y,a,0,scale,()=>{
  halo(c,0,1,159,pal[1],'b8');
  for(let j=0;j<2;j++)oval(c,0,0,112+21*j,112+21*j,pal[0]+'a0',j?1.6:3);
  for(let j=0;j<(r?10:7);j++){
   const b=j*tau/(r?10:7)+.0013*t;
   place(c,0,0,.91,b,1,()=>{
    point(c,[-17,-110,0,-167,17,-110,0,-80],j%2&&r?pearl[1]:pal[1]);
    point(c,[-8,-111,0,-161,9,-110,0,-95],pal[0]);
    star(c,0,-126,.9,10,white,b);
   })
  }
 })
}
function projectile(c,i,j,d,pal,r){
 if(d<-264||d>42)return;
 const v=clamp((d+246)/246),w=Math.sin(v*Math.PI),x=364+404*v;
 let lane=i===2?[-1,1,0][j]:i===11?j*2-1:0;
 const y=364+lane*(94*w+16)+((i===7)?45*w:0),a=lane*.83*Math.cos(v*Math.PI);
 place(c,x,y,pulse(d,-252,-193,0,42),a,i===13?1.48:i===7?.65:1,()=>{
   const grad=c.createLinearGradient(-158,0,23,0);
   grad.addColorStop(0,pal[1]+'00');grad.addColorStop(1,pal[1]+'cf');
   halo(c,0,0,71,pal[1]);
   point(c,[-165,-15,7,-22,29,0,7,22,-165,13],grad);
   if(i===2){
     for(let k of [-1,1]){
      point(c,[-102,k*30,-15,14*k,18,10*k],pal[0]);
      if(r)star(c,-44,24*k,1,8,white,d/52)
     }
     maple(c,0,0,1,Math.PI/2+Math.sin(d*.02)*.43,31,pal)
   }else{
     oval(c,0,0,17,52,pal[0],4,.16);oval(c,-19,0,15,43,pal[1],3,.16);oval(c,0,0,23,24,pal[0]);star(c,0,0,1,39,white,d/84);
     if(i===13)for(let k=0;k<6;k++)maple(c,36*Math.sin(d/60+k),37*Math.cos(d/60+k),1,k,13,pal);
   }
 })
}
function chargeReturn(c,x,y,t,rise){
 const u=clamp(t/462);
 place(c,x,y,pulse(u,0,.23,.58,1),0,1,()=>{
  const p=rise?scarlet:mint;
  for(const sign of [-1,1]){
   const dx=100*sign;
   for(let j=0;j<2;j++){
    let y=112-124*u-36*j;
    if(rise){
     point(c,[dx-22,y,dx,y-24,dx+22,y,dx+22,y+12,dx,y-3,dx-22,y+12],p[1]);
     line(c,[[dx-22,y],[dx,y-24],[dx+22,y]],p[0],4)
    }else star(c,dx,y,1,14,p[1],u)
   }
  }
 })
}
function dust(c,x,y,t,pal,r,strength){
 if(t<0||t>=640)return;
 const v=t/640,d=1-(1-v)**3;
 place(c,x,y,1-ease(v,.25,1),0,strength,()=>{
  oval(c,0,0,24+172*d,11+19*d,pal[0],3);
  for(let j=0;j<18;j++){
   const dx=(j%2?1:-1)*(42+114*random(j))*d,dy=-(22+98*random(j+2))*Math.sin(v*Math.PI);
   if(j%3!==0)maple(c,dx,dy,1,j+6*v,7+5*random(j+6),pal);
   else point(c,[dx-6,dy,dx,dy-8,dx+13,dy+7],r?pearl[0]:pal[0])
  }
 })
}

// Local action time starts after the entrance hold. Keep the thorax stable across
// hand-drawn crops, then aim the active edge at Frillure's near-side hit box.
function sample(i,ms,radiant=false){
 const m=moves[i],r=radiant,A=anchors[+r],end=m.end,pal=r?sunleaf:scarlet,wind=r?pearl:mint;
 const idle=ms<0||!i||(ms>=end&&i!==19&&i!==20);
 const t=idle?((ms+(ms>=end&&i?-end:0))%2100+2100)%2100:Math.min(ms,end);
 const id=idle?0:i,center=350,b=[0,300,center],z=[end,300,center];
 const H=t=>[0,1,2,3,4,2][Math.floor(t/70)%6];
 const cel=(...seq)=>{let k=0;for(let j=0;j<seq.length&&t>=seq[j];j+=2)k=seq[j+1];return k};
 let pos=[300,center],k=0,ghost=0;
 const fly=(...keys)=>{pos=track(t,[b,...keys,z])};
 const dash=(a,b,c,d)=>{ghost=pulse(t,a,b,c,d)};
 const crop=k=>A[k].chest[0]-A[0].chest[0];
 const strike=(t,k,spot,x,y)=>[t,x+A[k][spot][0]-crop(k),y-A[k][spot][1]];
 switch(id){
 case 0:
   k=t>=1330&&t<1410?5:H(t);
   pos=[300+3*Math.sin(t*tau/2100),350-9*Math.sin(t*tau/1050)-2*Math.sin(t*tau/420)];break;
 case 1:case 5:case 10:{
   const split=id===10,deep=id===5;
   k=cel(0,6,58,21,128,22,187,23,242,24,303,25,473,26,561,23,636,22,724,27,830,14,985,2);
   if(t>980)k=H(t-980);
   const aim=strike(340,25,'tip',deep?777:757,split?401:376);
   fly([102,277,deep?321:346],[201,311,split?385:328],[269,376,split?354:310],aim,[407,aim[1]+8,aim[2]-(split?29:0)],[544,416,300],[721,310,360],[839,288,377]);
   dash(163,240,323,432);break
 }
 case 2:case 7:case 11:case 13:{
   const fan=id===2,long=id===11,heavy=id===13;
   k=fan?cel(0,17,95,20,174,17,238,20,294,17,352,20,463,3,560,14,686,4):
     long?cel(0,1,87,20,200,17,324,20,470,3,580,4):
     cel(0,heavy?44:17,104,20,235,3,377,27,521,4,635,2);
   if(t>720)k=H(t-720);
   fly([98,318,332],[174,292,350],[294,321,339],[397,287,364],[535,296,354],[745,314,337]);break
 }
 case 3:case 6:case 21:{
   const heavy=id===21,tap=id===6,arm=heavy?10:8;
   k=cel(0,6,90,heavy?11:7,199,12,284,arm,heavy?488:418,heavy?9:6,heavy?612:501,14,heavy?855:628,4);
   if(t>900)k=H(t-900);
   const aim=strike(340,arm,'claw',heavy?761:750,tap?389:380);
   fly([154,279,heavy?363:335],[226,354,306],aim,[388,aim[1]+5,aim[2]+4],[heavy?560:481,473,332],[heavy?806:675,309,368]);
   dash(171,255,325,388);break
 }
 case 4:case 14:{
   const large=id===14;
   k=cel(0,14,90,15,160,13,305,large?9:13,461,27,613,14,754,6,891,4);
   if(t>970)k=H(t-970);
   fly([111,350,273],[176,385,282],[255,512,306],[340,612,371],[418,614,397],[591,472,324],[773,337,311],[914,285,359]);dash(147,225,345,408);break
 }
 case 8:
   k=cel(0,6,73,17,163,12,212,18,312,19,416,18,509,19,661,20,780,16,918,14,1097,4);
   if(t>1110)k=H(t-1110);
   fly([107,291,385],[223,390,369],strike(340,19,'wing',745,378),[409,421,331],[478,378,346],strike(548,19,'wing',759,362),[648,486,328],[804,408,321],[970,297,360],[1165,286,333]);
   dash(110,205,305,380);ghost+=pulse(t,444,481,542,600);break;
 case 9:case 12:{
   const turn=id===12;
   k=turn?cel(0,16,91,15,180,14,224,12,299,10,407,15,540,16,668,14,824,35,983,2):
   cel(0,6,62,11,135,12,292,8,395,15,481,14,585,44,740,4);
   if(t>990)k=H(t-990);
   fly([90,turn?382:281,turn?401:379],[173,turn?320:304,turn?308:364],[228,turn?383:377,turn?305:342],strike(340,turn?10:8,'claw',763,373),[416,549,282],[turn?585:530,384,321],[turn?798:640,300,357],[turn?988:750,291,341]);
   dash(143,220,389,495);break
 }
 case 15:{
   k=cel(0,6,127,1,232,3,355,17,490,3,589,1,696,43,846,44,968,17,1060,3,1146,1,1240,2,1302,20,1371,17,1456,43,1625,11,1748,13,1863,12,1956,18,2023,19,2136,18,2264,19,2383,22,2444,23,2523,24,2590,25,2782,26,2920,23,3040,27,3150,14,3322,4);
   if(t>3370)k=H(t-3370);
   const aim=strike(2620,25,'tip',780,374);
   fly([199,335,369],[550,316,344],[831,304,326],[1304,335,336],[1512,331,311],[1645,303,295],[1773,341,281],[1906,399,307],[1982,409,349],strike(2050,19,'wing',753,375),[2153,423,338],[2215,382,347],strike(2310,19,'wing',764,359),[2453,330,329],[2524,374,304],aim,[2703,aim[1]+12,aim[2]-6],[2850,460,306],[3012,339,347],[3200,289,372],[3394,310,342]);
   dash(1658,1854,2002,2133);ghost+=pulse(t,2440,2535,2612,2773);break
 }
 case 16:
   k=cel(0,6,129,28,221,29,520,30,736,29,886,28,963,14,1104,4);
   fly([210,293,367],[505,292,360],[594,265,376],[847,298,367],[1042,306,339]);break;
 case 17:
   k=cel(0,31,76,32,249,33,370,1,433,3,529,4,607,2);
   fly([143,264,310],[316,280,374],[498,301,357],[614,302,340]);break;
 case 18:
   k=cel(0,5,132,34,351,17,520,35,647,43,846,40,980,2);
   fly([166,295,379],[412,307,335],[640,311,319],[960,300,361]);break;
 case 19:
   k=cel(0,40,122,14,247,15,347,16,450,13,583,14,717,41,889,42,1138,43,1377,40,1567,41,1644,42,1873,40,2059,35,2183,40);
   pos=track(t,[b,[115,312,372],[270,360,283],[448,423,324],[596,383,387],[744,314,359],[946,320,303],[1230,312,329],[1503,291,343],[1721,301,310],[1923,302,340],[2400,300,351]]);break;
 case 20:
   k=cel(0,31,115,32,242,33,358,36,477,4,538,36,612,37,794,38,1048,39);
   pos=track(t,[b,[142,265,306],[324,287,348],[423,294,350],[612,303,521-A[37].bounds[3]],[1160,316,520-A[39].bounds[3]]]);
   if(t>=612)pos[1]=521-A[k].bounds[3];break
 }
 const a=A[k],limit=(f,min,max)=>Math.max(min,Math.min(max,f));
 // Keep silhouettes inside the active arena, including the raised forewings.
 const x=limit(pos[0]+crop(k),66+a.bounds[2],1046+a.bounds[0]),y=limit(pos[1],(id===18?185:158)-a.bounds[1],524-a.bounds[3]);
 const world=(part,q=1)=>[x-a[part][0]*q,y+a[part][1]];
 const surge=id===15,contact=t-m.land,fan=id===2,plant=[2,7,11,13].includes(id);
 const col=plant?(r?sunleaf:fern):pal;
 function under(c){
  if(!id)return;
  if(ghost>0)lines(c,x+24,y+46,ghost*.94,wind,1.53);
  if(surge){
   const u=pulse(t,0,530,2450,3190);
   c.fillStyle='rgba(14,9,35,'+(.38*u)+')';c.fillRect(48,135,1028,459);
   const v=pulse(t,235,1035,1595,1850);
   corona(c,x+20,Math.max(334,y+25),t,v,pal,r);
   spiral(c,x+20,y+18,t,pulse(t,86,488,1600,1775),pal,r,false);
   if(t>1510&&t<2140)lines(c,x+114,y+49,pulse(t,1521,1732,1994,2131),pal,1.63);
   if(t>=2545&&t<3060)corona(c,785,361,t,pulse(t,2545,2670,2728,3050),pal,r,.84+ease(t,2580,3040)*.28);
  }
  if(plant)spiral(c,x+50,y+16,t,pulse(t,0,120,246,489),col,r,false);
  if(id===12)arcEdge(c,384,360,t-130,-.78,wind,.59,r);
  if(id===19)spiral(c,x+40,y+19,t,pulse(t,90,447,1573,2211),pal,r,false);
  if(id===16)halo(c,x+40,y+28,134,wind[1],'72');
  if(id===18)mend(c,x+26,y+23,pulse(t,0,219,755,1136),t);
  if(id===20)dust(c,306,517,t-612,pal,r,.89);
  if([4,14].includes(id))dust(c,745,506,t-340,pal,r,id===14?1.28:.86)
 }
 function over(c,sheet,q=1){
  if(!id)return;
  if(plant)for(const [j,h] of m.hits.entries())projectile(c,id,j,contact-h,col,r);
  if([1,5,10].includes(id)||surge){
   const d=surge?t-2620:contact;
   if(d>=-137&&d<202)star(c,...world('tip',q),pulse(d,-137,-44,34,202),r?29:20,pal[0],d*.009);
   needleFX(c,754,id===10?397:375,d,id===10?-.37:-.12,pal,surge?1.32:id===5?1.08:.92,r)
  }
  if(id===8||surge){
    arcEdge(c,752,363,contact*.67,-.72,pal,surge?1.16:1,r);
    arcEdge(c,754,364,contact-m.hits[1],.72,r?pearl:scarlet,surge?1.12:1,r)
  }
  if([4,14].includes(id))needleFX(c,733,411,contact,.72,pal,id===14?1.05:.75,r);
  if([3,6,9,12,21].includes(id)){
   arcEdge(c,746,378,contact,id===21?.45:-.4,id===6?mint:id===12||id===9?wind:pal,id===3||id===6?.46:.95,r);
   if(id===21)arcEdge(c,751,386,contact,-.44,pal,.95,r);
  }
  if([6,7,9,12].includes(id))chargeReturn(c,x+21,y,t-(id===9?530:id===12?571:398),id===9);
  if([5,10].includes(id)&&contact>-66&&contact<324){
    const u=ease(contact,0,321);
    for(let j of [-1,1])place(c,729,371+j*(22+53*u),1-u,j*.65*u,j===1?1:.98,()=>{
     point(c,[-43,0,-29,-36*j,15,-42*j,48,-10*j,21,0,4,-9*j,-8,5*j],wind[0]+'b7',3)
    })
  }
  if(surge){
   spiral(c,x+22,y+25,t,pulse(t,20,512,1501,1777),pal,r,true);
   star(c,...world('eye',q),pulse(t,1366,1511,1544,1701),32,pal[0],.22);
   if(t>=2610)scatter(c,785,378,t-2620,pal,r?23:19,1.33,875);
  }
  if(m.land)for(let [j,h] of m.hits.entries()){
   const d=contact-h,final=surge&&j===2;
   const px=fan?776:752,py=fan?364+(j===0?-16:j===1?16:0):id===10?392:id===4||id===14?419:375;
   const size=final?1.41:fan?.55:id===14?1.17:[3,6,7,11].includes(id)?.62:id===8||surge?.83:1;
   burst(c,px,py,d,col,size);
   if(!final)scatter(c,px,py,d,plant&&id!==2?col:pal,fan?7:id===14?19:11,size,fan?435:574)
  }
  if(id===16){
    const a=pulse(t,155,292,707,918);
    place(c,450,379,a,0,1,()=>{
      point(c,[0,-101,41,-45,41,45,0,99,-36,50,-36,-54],wind[2]+'41');
      point(c,[0,-101,41,-45,41,45,0,99,-36,50,-36,-54],wind[0],3);
      maple(c,4,0,1,.26,26,pal)
    });
    burst(c,454,378,t-520,wind,.76);
  }
  if(id===17||id===20)scatter(c,388,369,t,pal,13,.83,472);
  if(id===18){
    const v=pulse(t,100,374,737,987);
    gather(c,...world('chest',q),t,v,mint,.58);
    star(c,...world('wing',q),v,20,mint[1],t/218)
  }
  if(id===19){
    const u=pulse(t,550,850,1690,2100);
    spiral(c,x+50,y+26,t,u,pal,r,true);
    star(c,...world('claw',q),u,19,pal[0],t/230);
    if(r)star(c,...world('claw2',q),u,14,pearl[1],t/230);
    scatter(c,376,332,t-766,pal,17,1.1,1200)
  }
 }
 return {x,y,k,radiant:r,ghost,under,over}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Maplance',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
