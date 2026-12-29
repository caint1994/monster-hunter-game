// Brontide • Beacon Strait. Each move resolves once, even with multiple visual accents.
(() => {
'use strict';
const anchors=[[{"hip":[-38.2,10.5],"eye":[-104.5,12.3],"gem":[-128.1,-2.9],"mouth":[-118.1,35.4],"chest":[-55,15.5],"gill":[-72.2,37.8],"tail":[193.9,-113.2],"fin":[-92.7,-128.1],"head":[-172.9,38.5],"lobe":[-195.1,13.9],"wing":[195.5,58.5],"bounds":[-197.2,-128.8,197.2,128.8],"width":401.44},{"hip":[-40.8,17.2],"eye":[-107.2,16.7],"gem":[-130.2,0.7],"mouth":[-121.6,39.3],"chest":[-57.8,21.6],"gill":[-75.8,43.2],"tail":[180.1,-112.4],"fin":[-83.9,-127.9],"head":[-176.7,38.7],"lobe":[-198.2,13.5],"wing":[200,60.7],"bounds":[-200.3,-128.3,200.3,128.3],"width":407.65},{"hip":[-43.5,-1.9],"eye":[-109.7,2.2],"gem":[-133.8,-12.1],"mouth":[-122.5,25.7],"chest":[-60.1,3.6],"gill":[-76.6,26.5],"tail":[198.2,-115.6],"fin":[-109.1,-125.3],"head":[-176.8,32.1],"lobe":[-199.3,9.3],"wing":[184.9,56.5],"bounds":[-201.2,-125.7,201.2,125.7],"width":409.43},{"hip":[-36.4,16.3],"eye":[-102.7,18.1],"gem":[-126.3,2.9],"mouth":[-116.3,41.2],"chest":[-53.2,21.3],"gill":[-70.5,43.5],"tail":[179.9,-120.9],"fin":[-90.4,-129.2],"head":[-171.1,44.3],"lobe":[-193.1,20.5],"wing":[194.8,51.5],"bounds":[-194.9,-129.7,194.9,129.7],"width":397},{"hip":[-48.8,51.4],"eye":[-114.4,61.3],"gem":[-139.7,49.1],"mouth":[-125.1,85.8],"chest":[-64.9,58.3],"gill":[-79.3,82.6],"tail":[105.7,-131.4],"fin":[-108.4,-90.8],"head":[-179.9,92.9],"lobe":[-201.9,78.3],"wing":[204.1,51.8],"bounds":[-204.3,-134.1,204.3,134.1],"width":415.65},{"hip":[-41.3,42.5],"eye":[-106,56.9],"gem":[-132.1,46.5],"mouth":[-115,82.2],"chest":[-56.8,50.6],"gill":[-69.5,75.7],"tail":[100.1,-150.6],"fin":[-129.3,-61.5],"head":[-166.9,98.2],"lobe":[-192.5,79.3],"wing":[194.7,60.3],"bounds":[-195.4,-153.6,194.9,153.2],"width":397.88},{"hip":[-29.7,13.2],"eye":[-94.9,25.4],"gem":[-120.6,14],"mouth":[-104.8,50.3],"chest":[-45.5,20.7],"gill":[-59.1,45.4],"tail":[168.3,-109.5],"fin":[-109.1,-75.2],"head":[-159.7,57],"lobe":[-177.8,50.7],"wing":[177.1,40],"bounds":[-181.2,-145.7,180.7,145.2],"width":369.46},{"hip":[-56.8,52.3],"eye":[-123.1,49.5],"gem":[-145.6,32.7],"mouth":[-138.3,71.5],"chest":[-73.9,56],"gill":[-92.7,77.1],"tail":[213.4,34.1],"fin":[-89.9,-114.3],"head":[-193.3,65.3],"lobe":[-214.3,41.5],"wing":[160.8,-50.5],"bounds":[-216.3,-115,215.8,115],"width":439.63},{"hip":[-44.8,-27.2],"eye":[-111,-23.1],"gem":[-135.1,-37.5],"mouth":[-123.8,0.4],"chest":[-61.4,-21.7],"gill":[-77.9,1.2],"tail":[184.3,42.5],"fin":[-85.2,-125.3],"head":[-177.6,8.1],"lobe":[-197.7,-10.2],"wing":[199.9,61.8],"bounds":[-200.3,-125.7,200.3,125.2],"width":407.65},{"hip":[-56.8,7.4],"eye":[-123.1,8.1],"gem":[-146.5,-7.5],"mouth":[-137.2,30.9],"chest":[-73.7,12.1],"gill":[-91.4,34.1],"tail":[208,-8.5],"fin":[-49,-96.6],"head":[-192.2,31.7],"lobe":[-212.7,11.2],"wing":[214.8,14.1],"bounds":[-214.9,-97.3,214.9,96.8],"width":436.96},{"hip":[-54.2,25.2],"eye":[-119.9,33.9],"gem":[-144.9,21.3],"mouth":[-131,58.3],"chest":[-70.3,31.9],"gill":[-85.2,55.8],"tail":[211.7,9.3],"fin":[-58.2,-90.6],"head":[-184.5,68.9],"lobe":[-211.1,41.9],"wing":[208.7,-16.5],"bounds":[-213.2,-91,213.2,91],"width":433.41},{"hip":[-57.7,-5],"eye":[-122.2,-20.4],"gem":[-141.1,-41.2],"mouth":[-141.4,-1.7],"chest":[-75.2,-4.6],"gill":[-97.7,12.5],"tail":[211.1,28.7],"fin":[-62.4,-130.9],"head":[-194.8,-15.1],"lobe":[-210.1,-48.1],"wing":[176.2,63.5],"bounds":[-213.2,-131.4,213.2,131],"width":433.41},{"hip":[-30.2,-33.9],"eye":[-92.3,-57],"gem":[-108.5,-79.9],"mouth":[-113.6,-40.8],"chest":[-47.6,-35.6],"gill":[-72,-21.4],"tail":[150.8,123],"fin":[-13.3,-144.8],"head":[-164.5,-62.4],"lobe":[-177,-82.9],"wing":[169.1,118.3],"bounds":[-179.4,-145.7,179,145.2],"width":365.91},{"hip":[-42.2,15.8],"eye":[-108.4,13],"gem":[-130.9,-3.8],"mouth":[-123.6,35.1],"chest":[-59.3,19.6],"gill":[-78.1,40.6],"tail":[198,-91.3],"fin":[-82.8,-123.2],"head":[-178.3,35.3],"lobe":[-199.5,5.9],"wing":[177.9,45.9],"bounds":[-201.6,-123.9,201.2,123.5],"width":410.32},{"hip":[-37.3,65.6],"eye":[-102.9,75.5],"gem":[-128.1,63.3],"mouth":[-113.6,100],"chest":[-53.3,72.6],"gill":[-67.8,96.8],"tail":[193.6,-68.7],"fin":[-92.8,-47.4],"head":[-165.9,113.6],"lobe":[-195,81.9],"wing":[77.7,-131.3],"bounds":[-197.2,-131.9,196.7,131.9],"width":401.44},{"hip":[-54.2,-7.3],"eye":[-108.9,-44.7],"gem":[-119,-70.9],"mouth":[-133.5,-34.1],"chest":[-70.7,-13.1],"gill":[-97.7,-5.2],"tail":[171.9,131.7],"fin":[28.1,-144.6],"head":[-175.1,-70.7],"lobe":[-184.7,-90.3],"wing":[187.5,155.1],"bounds":[-188.3,-165.2,187.8,164.7],"width":383.67},{"hip":[-46.6,35.8],"eye":[-93,83.2],"gem":[-120.5,88.6],"mouth":[-86.8,109.2],"chest":[-55.2,51.1],"gill":[-52.2,79.1],"tail":[153.1,-140.4],"fin":[-129.9,-79.5],"head":[-122,150.7],"lobe":[-159.3,146.1],"wing":[177.4,-154],"bounds":[-181.2,-154.5,181.2,154.5],"width":369.46},{"hip":[-9.1,48.2],"eye":[-39.6,96.3],"gem":[-61.7,105.7],"mouth":[-29.8,117],"chest":[-13.6,62.6],"gill":[-6.1,85.5],"tail":[100.5,-159.7],"fin":[-115.2,-26.1],"head":[-50.8,158.4],"lobe":[-76.4,162.7],"wing":[121,-165.1],"bounds":[-132.9,-165.7,132.9,165.3],"width":337.48},{"hip":[-40.4,61.6],"eye":[-99.2,92.3],"gem":[-127,89],"mouth":[-101.3,119],"chest":[-53.3,73.4],"gill":[-59.1,101],"tail":[46.2,-161.6],"fin":[-132,-43.6],"head":[-149.4,145.4],"lobe":[-184.2,128.4],"wing":[180.7,17.1],"bounds":[-187.4,-164.7,187,164.7],"width":381.9},{"hip":[-52,40.7],"eye":[-117.5,31],"gem":[-138.1,11.9],"mouth":[-135,51.3],"chest":[-69.3,42.7],"gill":[-90.2,61.6],"tail":[203.9,-23.4],"fin":[-92.4,-139.5],"head":[-189,38.9],"lobe":[-204.1,28],"wing":[160.2,42.6],"bounds":[-206,-139.9,205.6,139.9],"width":419.2},{"hip":[-40,-0.1],"eye":[-105.7,8.6],"gem":[-130.7,-4],"mouth":[-116.8,33],"chest":[-56.1,6.6],"gill":[-71,30.5],"tail":[193.3,-130.4],"fin":[-133.3,-92.2],"head":[-170.3,43.5],"lobe":[-193.8,23.3],"wing":[186.9,54.3],"bounds":[-196.3,-131.4,196.3,131.4],"width":399.66},{"hip":[-52,20.7],"eye":[-117.3,31.8],"gem":[-142.8,20],"mouth":[-127.6,56.5],"chest":[-67.9,28],"gill":[-81.9,52.4],"tail":[201,-61.5],"fin":[-134.7,-106.9],"head":[-182,65.5],"lobe":[-207.6,44.4],"wing":[209.2,8.3],"bounds":[-209.6,-107,209.2,106.6],"width":426.31},{"hip":[-32,59.4],"eye":[-95.8,77.2],"gem":[-122.4,68.1],"mouth":[-103.5,102.8],"chest":[-47,68.2],"gill":[-58.4,94],"tail":[112.9,-125.7],"fin":[-89.1,-110.3],"head":[-154.5,121.6],"lobe":[-186.5,94.8],"wing":[186.9,-66.2],"bounds":[-188.7,-130.1,188.3,130.1],"width":384.56},{"hip":[-53.3,12.3],"eye":[-119,3.7],"gem":[-140,-15],"mouth":[-136.1,24.4],"chest":[-70.6,14.6],"gill":[-91.2,33.9],"tail":[-87.7,118.9],"fin":[-71.7,-150.3],"head":[-190.7,18],"lobe":[-209.3,-13.8],"wing":[211.1,-36.1],"bounds":[-211.8,-151,211.4,151],"width":430.75},{"hip":[-18.6,8.7],"eye":[-83.9,-3.3],"gem":[-103.8,-23],"mouth":[-102,16.5],"chest":[-36.1,10.1],"gill":[-57.6,28.3],"tail":[-223.8,54.8],"fin":[-34.5,-114.8],"head":[-155.7,3.1],"lobe":[-172.2,-16.5],"wing":[224.8,-8.8],"bounds":[-225.1,-119.9,225.1,119.5],"width":457.39},{"hip":[-27.5,2.1],"eye":[-93.6,7.4],"gem":[-118,-6.6],"mouth":[-106,31.1],"chest":[-44,7.9],"gill":[-60.1,31.1],"tail":[-193,36.7],"fin":[-79.2,-125.3],"head":[-161,35.3],"lobe":[-185.4,9.8],"wing":[193.7,-26.1],"bounds":[-194.1,-125.7,194.1,125.2],"width":395.22},{"hip":[-33.3,-20.6],"eye":[-98.1,-34.8],"gem":[-117.3,-55.3],"mouth":[-116.9,-15.8],"chest":[-50.8,-19.8],"gill":[-72.9,-2.4],"tail":[167.8,109.6],"fin":[-80.2,-130.3],"head":[-170.2,-30.5],"lobe":[-186.5,-56.1],"wing":[158.4,92],"bounds":[-188.7,-131.4,188.3,131.4],"width":384.56},{"hip":[-46.2,22.9],"eye":[-110.6,38.5],"gem":[-136.9,28.6],"mouth":[-119.2,63.9],"chest":[-61.5,31.3],"gill":[-73.8,56.7],"tail":[200.4,-76.7],"fin":[-98.6,-29.5],"head":[-170.3,81.6],"lobe":[-201.6,53.7],"wing":[125.6,-90.7],"bounds":[-203.8,-91.5,203.8,91],"width":414.76},{"hip":[-59.5,66.9],"eye":[-125.3,58.3],"gem":[-146.2,39.7],"mouth":[-142.3,79],"chest":[-76.8,69.2],"gill":[-97.4,88.5],"tail":[211.3,72.4],"fin":[-105.4,-96.3],"head":[-196.6,68],"lobe":[-212.2,56.1],"wing":[44.4,-127],"bounds":[-214,-127.4,213.6,127.4],"width":435.19},{"hip":[-23.5,8.7],"eye":[-89.3,17.5],"gem":[-114.3,4.8],"mouth":[-100.4,41.8],"chest":[-39.7,15.4],"gill":[-54.6,39.4],"tail":[180.7,-103.4],"fin":[-119.5,-105.5],"head":[-153.1,54.1],"lobe":[-181.3,23.1],"wing":[136.9,62],"bounds":[-183.4,-142.1,183,141.7],"width":373.91},{"hip":[-11.4,27.4],"eye":[-75.1,41.6],"gem":[-100.7,31.4],"mouth":[-83.9,66.5],"chest":[-26.6,35.4],"gill":[-39.2,60.1],"tail":[127.9,-162.8],"fin":[-109.8,-66.6],"head":[-134.8,82.7],"lobe":[-165.5,53.5],"wing":[156.8,84.7],"bounds":[-167.5,-165.7,167.5,165.3],"width":341.93},{"hip":[-26.6,-0.1],"eye":[-91.9,-12.1],"gem":[-111.8,-31.9],"mouth":[-110,7.6],"chest":[-44.1,1.2],"gill":[-65.6,19.4],"tail":[179,-122.6],"fin":[-78.3,-140.9],"head":[-163.5,5.2],"lobe":[-181.1,-36.9],"wing":[183.4,122.3],"bounds":[-183.8,-141.2,183.4,141.2],"width":374.79},{"hip":[-30.6,-17.9],"eye":[-93.2,-40],"gem":[-109.7,-62.6],"mouth":[-114.2,-23.3],"chest":[-48.1,-19.3],"gill":[-72.2,-4.7],"tail":[153.1,135.8],"fin":[-56.8,-137.6],"head":[-166.5,-32.6],"lobe":[-175.9,-83.9],"wing":[177.5,-64.2],"bounds":[-180.7,-138.5,180.3,138.5],"width":368.58},{"hip":[-37.7,10.1],"eye":[-103.3,20],"gem":[-128.6,7.8],"mouth":[-114,44.5],"chest":[-53.8,17.1],"gill":[-68.2,41.3],"tail":[193.2,-124.2],"fin":[-94.5,-80.8],"head":[-168,54.3],"lobe":[-194.4,29.5],"wing":[194.5,24.7],"bounds":[-196.3,-125.2,196.3,124.8],"width":399.66},{"hip":[-33.7,27.4],"eye":[-100,25.7],"gem":[-122.8,9.3],"mouth":[-114.8,48.1],"chest":[-50.8,31.5],"gill":[-69.2,52.8],"tail":[189.4,-98.3],"fin":[-90.3,-124.4],"head":[-170,46],"lobe":[-190.4,23.4],"wing":[174.8,14.7],"bounds":[-192.3,-124.8,192.3,124.3],"width":391.67},{"hip":[-53.3,48.3],"eye":[-117.8,32.9],"gem":[-136.6,12.1],"mouth":[-136.9,51.6],"chest":[-70.8,48.7],"gill":[-93.2,65.8],"tail":[202.9,-11.1],"fin":[-44.3,-132],"head":[-189.2,33.2],"lobe":[-204.2,20.7],"wing":[195.4,75.7],"bounds":[-206,-132.3,206,131.9],"width":419.2},{"hip":[-50.6,11],"eye":[-116.2,20.9],"gem":[-141.4,8.6],"mouth":[-126.9,45.4],"chest":[-66.7,17.9],"gill":[-81.1,42.2],"tail":[203.8,-66.9],"fin":[-123.8,-56.1],"head":[-180.9,55.2],"lobe":[-204.9,35.7],"wing":[196.7,-28.1],"bounds":[-207.4,-77.7,206.9,77.3],"width":421.86},{"hip":[-55.9,-11.7],"eye":[-120.1,5],"gem":[-146.5,-4.5],"mouth":[-128.2,30.5],"chest":[-71.2,-3.1],"gill":[-83,22.5],"tail":[207.4,-48.8],"fin":[-119,-91.3],"head":[-179.6,48.4],"lobe":[-206.8,29],"wing":[153.9,-28.3],"bounds":[-209.6,-91.9,209.6,91.5],"width":426.31},{"hip":[-57.3,0.7],"eye":[-121.7,16.3],"gem":[-148,6.4],"mouth":[-130.3,41.7],"chest":[-72.6,9.1],"gill":[-84.9,34.5],"tail":[210.9,44.4],"fin":[-103.6,-74.5],"head":[-183.2,56.2],"lobe":[-210.1,36.7],"wing":[200.3,-6.4],"bounds":[-212.7,-75,212.7,75],"width":432.52},{"hip":[-71.9,-9.5],"eye":[-135.8,8.3],"gem":[-162.4,-0.7],"mouth":[-143.4,34],"chest":[-87,-0.6],"gill":[-98.4,25.2],"tail":[224,56.6],"fin":[-120.7,-61.8],"head":[-195.2,51.5],"lobe":[-223.4,31.8],"wing":[175.1,5.1],"bounds":[-226,-62.6,226,62.6],"width":459.17},{"hip":[-42.6,12.7],"eye":[-108.9,9.9],"gem":[-131.3,-6.9],"mouth":[-124.1,32],"chest":[-59.7,16.5],"gill":[-78.5,37.5],"tail":[197.6,-94.4],"fin":[-91.5,-126.8],"head":[-179.2,28.5],"lobe":[-198.8,7.6],"wing":[187.9,43.9],"bounds":[-200.7,-127.4,200.7,127],"width":408.54},{"hip":[-31.1,-24.6],"eye":[-94.4,-44.4],"gem":[-111.7,-66.5],"mouth":[-114.7,-27.1],"chest":[-48.6,-25.3],"gill":[-72.2,-9.9],"tail":[157.9,122.6],"fin":[-24,-132.3],"head":[-166,-48.2],"lobe":[-180.4,-67.5],"wing":[177.8,91],"bounds":[-183,-139,183,139],"width":373.02},{"hip":[-56.4,35.4],"eye":[-120,16.6],"gem":[-137.7,-5.1],"mouth":[-140.1,34.4],"chest":[-73.9,34.9],"gill":[-97.2,50.8],"tail":[205.9,7.5],"fin":[-45.4,-140.4],"head":[-191.2,12.8],"lobe":[-205.7,0],"wing":[152.8,99.5],"bounds":[-207.8,-140.8,207.4,140.3],"width":422.75},{"hip":[-32,6.5],"eye":[-97.5,16.4],"gem":[-122.8,4.2],"mouth":[-108.2,41],"chest":[-48,13.5],"gill":[-62.5,37.7],"tail":[170.3,-109.2],"fin":[-114.8,-96.7],"head":[-163.3,46.7],"lobe":[-182.2,37.5],"wing":[184.6,68.5],"bounds":[-185.2,-147,185.2,147],"width":377.46},{"hip":[-56.4,33.6],"eye":[-121.4,20.5],"gem":[-140.9,0.4],"mouth":[-139.9,39.9],"chest":[-73.9,34.7],"gill":[-95.7,52.5],"tail":[207.2,-12.2],"fin":[-80.6,-141.6],"head":[-192.6,22.9],"lobe":[-207.1,14.5],"wing":[148.4,69.8],"bounds":[-209.2,-142.1,208.7,141.7],"width":425.42}],[{"hip":[-37.3,10.1],"eye":[-105.2,12.7],"gem":[-129.3,-1.5],"mouth":[-117.5,35.5],"chest":[-54.1,15],"gill":[-76.1,40.2],"tail":[189.2,-117.8],"fin":[-79.5,-129.1],"head":[-174.6,40.2],"lobe":[-195.3,12.7],"wing":[197.5,39.4],"bounds":[-197.6,-129.7,197.6,129.7],"width":402.33},{"hip":[-40.4,16.7],"eye":[-108.3,17],"gem":[-131.9,2],"mouth":[-121.4,39.3],"chest":[-57.3,21.1],"gill":[-80.2,45.5],"tail":[173.5,-117.5],"fin":[-71.5,-128.3],"head":[-178.9,40.2],"lobe":[-198.7,12.4],"wing":[201.2,41.7],"bounds":[-201.2,-128.8,201.2,128.8],"width":409.43},{"hip":[-40.8,-1.9],"eye":[-108.6,3.1],"gem":[-133.2,-10.2],"mouth":[-120.1,26.3],"chest":[-57.4,3.6],"gill":[-78.6,29.5],"tail":[196.7,-119.1],"fin":[-93.5,-126.7],"head":[-176.7,34.3],"lobe":[-197.9,8.4],"wing":[189.1,37.8],"bounds":[-200.3,-127.4,199.8,127],"width":407.65},{"hip":[-36,15.8],"eye":[-103.8,18.5],"gem":[-127.9,4.3],"mouth":[-116.1,41.3],"chest":[-52.7,20.8],"gill":[-74.7,46],"tail":[173.2,-125.8],"fin":[-77.8,-130],"head":[-173.3,46],"lobe":[-193.7,19.2],"wing":[195.6,32.6],"bounds":[-196.3,-130.6,195.8,130.6],"width":399.66},{"hip":[-47.1,54.9],"eye":[-114.1,65.8],"gem":[-139.7,54.7],"mouth":[-123.5,89.9],"chest":[-63.1,61.9],"gill":[-81.9,89.5],"tail":[103.7,-138],"fin":[-95.5,-88.8],"head":[-180.3,98.9],"lobe":[-201.6,80.9],"wing":[203.3,36.9],"bounds":[-203.8,-141.2,203.4,140.8],"width":414.76},{"hip":[-39.5,46.5],"eye":[-105.6,62],"gem":[-132,52.7],"mouth":[-113.4,86.7],"chest":[-55,54.6],"gill":[-71.8,83.5],"tail":[97.4,-156.5],"fin":[-114.6,-61.2],"head":[-167.4,104.8],"lobe":[-192.3,82.5],"wing":[195,45.6],"bounds":[-194.9,-159.4,194.9,159.4],"width":397},{"hip":[-29.3,13.2],"eye":[-95.9,26.4],"gem":[-121.9,16.2],"mouth":[-104.5,50.8],"chest":[-45.1,20.7],"gill":[-62.9,49],"tail":[178.9,-113.3],"fin":[-95,-79.3],"head":[-161.4,59.5],"lobe":[-179.5,49.5],"wing":[177.9,21.8],"bounds":[-181.6,-147.4,181.6,147],"width":370.35},{"hip":[-60.8,51.8],"eye":[-128.7,49.7],"gem":[-151.8,33.9],"mouth":[-142.6,71.6],"chest":[-77.9,55.6],"gill":[-101.6,79.2],"tail":[219.4,29.3],"fin":[-83.7,-113.9],"head":[-199.9,66.7],"lobe":[-219.1,40.4],"wing":[149.8,-66.5],"bounds":[-222,-114.6,222,114.6],"width":451.17},{"hip":[-46.2,-26.3],"eye":[-113.9,-21.4],"gem":[-138.5,-34.7],"mouth":[-125.4,1.8],"chest":[-62.8,-20.8],"gill":[-83.9,5.1],"tail":[191.6,50],"fin":[-72.6,-126.8],"head":[-181.6,11.2],"lobe":[-200.8,-10.5],"wing":[203,44.1],"bounds":[-202.9,-127.4,202.9,127],"width":412.98},{"hip":[-59.1,7],"eye":[-126.9,8.4],"gem":[-150.8,-6.2],"mouth":[-139.7,31],"chest":[-75.9,11.6],"gill":[-98.4,36.4],"tail":[216.4,-11.1],"fin":[-38,-98.5],"head":[-197,33.3],"lobe":[-216.2,9.7],"wing":[210.8,-4.5],"bounds":[-218.5,-99,218.5,98.6],"width":444.07},{"hip":[-59.1,25.2],"eye":[-126.3,34.9],"gem":[-151.7,23.3],"mouth":[-136.1,58.8],"chest":[-75.2,31.9],"gill":[-94.5,59.2],"tail":[217.6,8.1],"fin":[-50.6,-93.2],"head":[-191.9,71.2],"lobe":[-216.9,41.4],"wing":[198.9,-34.1],"bounds":[-219.4,-93.7,219.4,93.7],"width":445.84},{"hip":[-62.2,-5],"eye":[-128.4,-20.1],"gem":[-148,-40],"mouth":[-146.2,-1.2],"chest":[-79.7,-4.6],"gill":[-107.4,14],"tail":[217.2,26.4],"fin":[-53.7,-128.6],"head":[-202.3,-13.8],"lobe":[-215.1,-48.7],"wing":[175.2,46.4],"bounds":[-219.4,-131,219.4,130.6],"width":445.84},{"hip":[-29.7,-33],"eye":[-93.6,-56],"gem":[-110.7,-78.1],"mouth":[-113.6,-39.5],"chest":[-47.2,-34.7],"gill":[-77,-19.6],"tail":[156.4,133.4],"fin":[0.3,-140.3],"head":[-167.2,-60.5],"lobe":[-177.5,-83.7],"wing":[179.3,103.7],"bounds":[-181.2,-148.8,180.7,148.8],"width":369.46},{"hip":[-38.6,15.4],"eye":[-106.5,13.3],"gem":[-129.6,-2.5],"mouth":[-120.4,35.2],"chest":[-55.7,19.2],"gill":[-79.4,42.7],"tail":[196.2,-96.4],"fin":[-66.5,-123.4],"head":[-177.6,36.8],"lobe":[-196.8,4.7],"wing":[182,27.2],"bounds":[-199.8,-123.9,199.4,123.9],"width":406.77},{"hip":[-34.6,68.2],"eye":[-101.7,79.1],"gem":[-127.3,68],"mouth":[-111.1,103.2],"chest":[-50.7,75.2],"gill":[-69.4,102.9],"tail":[191.8,-69.2],"fin":[-77,-47.5],"head":[-165.7,118.8],"lobe":[-193,84.3],"wing":[71.9,-137],"bounds":[-195.4,-137.7,194.9,137.2],"width":397.88},{"hip":[-56.8,-1],"eye":[-112.7,-38.5],"gem":[-123.8,-63.8],"mouth":[-135.9,-27.4],"chest":[-73.1,-6.8],"gill":[-105.4,0.5],"tail":[177.2,140.9],"fin":[33,-131.1],"head":[-179.7,-63.6],"lobe":[-186.7,-85.2],"wing":[191.2,143.6],"bounds":[-191.9,-165.5,191.5,165.5],"width":390.86},{"hip":[-41.3,39.8],"eye":[-88.3,88.8],"gem":[-115.5,95.4],"mouth":[-81.3,113.8],"chest":[-49.9,55],"gill":[-48.3,88.4],"tail":[166.2,-144],"fin":[-117.1,-83.4],"head":[-117.2,158.1],"lobe":[-155,150.2],"wing":[169.1,-162.6],"bounds":[-180.3,-163.4,180.3,163],"width":367.69},{"hip":[-4.8,49.7],"eye":[-34.8,98.1],"gem":[-55.9,108.2],"mouth":[-24.7,117.3],"chest":[-9.2,63.7],"gill":[-2.1,90.7],"tail":[105.1,-161.9],"fin":[-103.5,-30.4],"head":[-45.3,160.2],"lobe":[-72.1,161.9],"wing":[108.2,-164.9],"bounds":[-132,-165.5,132,165.5],"width":336.95},{"hip":[-37.1,62.4],"eye":[-95.1,93.5],"gem":[-122.2,91.4],"mouth":[-96.2,118.6],"chest":[-49.6,73.8],"gill":[-58.1,105.1],"tail":[40.3,-162.3],"fin":[-115.1,-45.7],"head":[-144.3,146.7],"lobe":[-177.3,127.2],"wing":[173.2,2.5],"bounds":[-181,-165.5,181,165.5],"width":368.93},{"hip":[-56.4,39.4],"eye":[-123.7,30.2],"gem":[-145,12.1],"mouth":[-139.8,50.5],"chest":[-73.8,41.4],"gill":[-99.8,62.3],"tail":[210.1,-26.7],"fin":[-86.2,-138.6],"head":[-196.2,39.2],"lobe":[-210.2,24.9],"wing":[155.9,24.5],"bounds":[-212.3,-139.4,212.3,139],"width":431.63},{"hip":[-37.3,0.7],"eye":[-104.5,10.4],"gem":[-130,-1.1],"mouth":[-114.4,34.4],"chest":[-53.5,7.4],"gill":[-72.7,34.8],"tail":[191.5,-132.7],"fin":[-117,-94.5],"head":[-170.1,46.8],"lobe":[-192.6,23.3],"wing":[190.9,36.4],"bounds":[-194.9,-133.7,194.5,133.7],"width":397},{"hip":[-52.4,20.7],"eye":[-119.2,32.8],"gem":[-145.1,22.1],"mouth":[-128.3,57],"chest":[-68.3,28],"gill":[-86.6,56],"tail":[207.8,-69.6],"fin":[-122.8,-109.2],"head":[-184.7,67.9],"lobe":[-209,43.9],"wing":[205.6,-9.9],"bounds":[-211.4,-109.7,210.9,109.7],"width":429.86},{"hip":[-27.5,61.1],"eye":[-92.7,80.1],"gem":[-119.5,72.2],"mouth":[-99.2,105.2],"chest":[-42.6,70],"gill":[-57.9,99.8],"tail":[123.1,-133.1],"fin":[-74.5,-110.5],"head":[-152.2,126.1],"lobe":[-182.8,96.4],"wing":[181.7,-78.4],"bounds":[-184.7,-135.4,184.3,135],"width":376.57},{"hip":[-49.7,10.5],"eye":[-117.2,2.5],"gem":[-138.8,-15.3],"mouth":[-132.9,23.1],"chest":[-67.1,12.8],"gill":[-92.7,34.2],"tail":[-94,121.6],"fin":[-56.6,-150.3],"head":[-190,17.9],"lobe":[-206.4,-16.2],"wing":[209.8,-55.1],"bounds":[-210,-151,210,150.5],"width":427.19},{"hip":[-12,9.6],"eye":[-78.9,-1.9],"gem":[-99.5,-20.8],"mouth":[-95.7,17.8],"chest":[-29.4,11],"gill":[-56.2,31],"tail":[-227.9,55.1],"fin":[-15.8,-112.4],"head":[-151.9,5.5],"lobe":[-166.7,-16.9],"wing":[229.3,-24.3],"bounds":[-230,-120.8,229.6,120.3],"width":467.16},{"hip":[-20.9,3],"eye":[-88.5,9.1],"gem":[-113.3,-3.7],"mouth":[-99.6,32.5],"chest":[-37.4,8.8],"gill":[-58,35.1],"tail":[-196.6,33.9],"fin":[-59.6,-125.9],"head":[-156.8,38.4],"lobe":[-179.5,10.2],"wing":[197.4,-42.1],"bounds":[-197.6,-126.6,197.6,126.1],"width":402.33},{"hip":[-32.9,-19.2],"eye":[-99.3,-33.1],"gem":[-119.3,-52.7],"mouth":[-116.8,-14],"chest":[-50.3,-18.5],"gill":[-77.8,0.6],"tail":[174.7,119.6],"fin":[-65.6,-127.4],"head":[-172.6,-27.8],"lobe":[-186.8,-55.7],"wing":[165.5,75.8],"bounds":[-190.5,-133.2,190.5,133.2],"width":388.12},{"hip":[-49.3,28.7],"eye":[-115.1,45.4],"gem":[-141.6,36.6],"mouth":[-122.4,70.2],"chest":[-64.7,37.1],"gill":[-81,66.3],"tail":[203.9,-79.6],"fin":[-88.4,-29.3],"head":[-175.7,90.1],"lobe":[-205.4,59.3],"wing":[113.5,-100.3],"bounds":[-207.8,-100.8,207.4,100.4],"width":422.75},{"hip":[-63.5,69.6],"eye":[-130.9,61.5],"gem":[-152.5,43.8],"mouth":[-146.7,82.1],"chest":[-80.8,71.9],"gill":[-106.5,93.3],"tail":[217.6,71.6],"fin":[-98.4,-91.9],"head":[-203.3,72.3],"lobe":[-217.8,57],"wing":[39.5,-129.8],"bounds":[-220.3,-130.6,220.3,130.1],"width":447.62},{"hip":[-28,9.2],"eye":[-95.2,18.9],"gem":[-120.6,7.3],"mouth":[-105,42.8],"chest":[-44.1,15.9],"gill":[-63.4,43.2],"tail":[186.6,-106.2],"fin":[-110.9,-107.5],"head":[-160.1,57],"lobe":[-186.4,23.2],"wing":[133.1,43.8],"bounds":[-188.7,-143.9,188.7,143.4],"width":384.56},{"hip":[-11,30.8],"eye":[-74,45.6],"gem":[-99.1,36.7],"mouth":[-81.4,69.1],"chest":[-25.8,38.5],"gill":[-41.8,66],"tail":[119.5,-162.7],"fin":[-93.8,-64.1],"head":[-132.7,86.7],"lobe":[-160.7,55.9],"wing":[152.2,68.3],"bounds":[-163,-165.5,162.5,165.5],"width":337.77},{"hip":[-28.4,-1.5],"eye":[-95.3,-13],"gem":[-116,-31.9],"mouth":[-112.1,6.7],"chest":[-45.9,-0.1],"gill":[-72.6,19.9],"tail":[177,-134.8],"fin":[-67,-140.4],"head":[-168.5,5.5],"lobe":[-183.3,-38.6],"wing":[187.4,103.1],"bounds":[-187.4,-141.2,187.4,141.2],"width":381.9},{"hip":[-30.2,-21],"eye":[-94.5,-42.9],"gem":[-111.9,-64.7],"mouth":[-114.1,-26],"chest":[-47.6,-22.4],"gill":[-77.2,-6.8],"tail":[158.8,142.1],"fin":[-42.7,-137.3],"head":[-169.5,-34.7],"lobe":[-175.7,-86.9],"wing":[176.9,-81.5],"bounds":[-182.1,-145.2,182.1,145.2],"width":371.24},{"hip":[-36,10.5],"eye":[-103,21.4],"gem":[-128.6,10.3],"mouth":[-112.4,45.5],"chest":[-52,17.5],"gill":[-70.8,45.1],"tail":[190.5,-126.9],"fin":[-79,-83.9],"head":[-168.6,57.1],"lobe":[-193.5,29.5],"wing":[195.3,6.8],"bounds":[-195.8,-127.9,195.4,127.4],"width":398.77},{"hip":[-29.7,26.5],"eye":[-97.7,25.6],"gem":[-121,10.2],"mouth":[-111.1,47.7],"chest":[-46.8,30.6],"gill":[-70,54.6],"tail":[186.5,-104],"fin":[-74.4,-124.9],"head":[-168.6,47.1],"lobe":[-187.5,21.6],"wing":[177.6,-3.1],"bounds":[-190.1,-125.7,189.6,125.2],"width":387.23},{"hip":[-50.2,46.5],"eye":[-116.4,31.4],"gem":[-136,11.5],"mouth":[-134.2,50.3],"chest":[-67.7,46.9],"gill":[-95.4,65.5],"tail":[201.7,-18.4],"fin":[-30.5,-130.3],"head":[-188.9,32.8],"lobe":[-202.5,17.1],"wing":[198.9,55.8],"bounds":[-205.2,-131,204.7,130.6],"width":417.42},{"hip":[-53.7,11.8],"eye":[-120.8,22.7],"gem":[-146.4,11.6],"mouth":[-130.2,46.8],"chest":[-69.8,18.8],"gill":[-88.5,46.5],"tail":[208,-74],"fin":[-113.8,-59.1],"head":[-186.3,58.5],"lobe":[-209.3,35.8],"wing":[188.8,-45],"bounds":[-211.4,-80.8,210.9,80.8],"width":429.86},{"hip":[-60.8,-10.8],"eye":[-126.4,7],"gem":[-153,-1.3],"mouth":[-133.2,32],"chest":[-76.1,-2.2],"gill":[-91.8,27.3],"tail":[212.7,-51.5],"fin":[-110.3,-95.7],"head":[-186.6,51.9],"lobe":[-213.1,29.3],"wing":[146,-45.1],"bounds":[-215.4,-96.4,214.9,95.9],"width":437.85},{"hip":[-62.6,1.6],"eye":[-128.4,18.3],"gem":[-155,9.5],"mouth":[-135.7,43.2],"chest":[-78,10],"gill":[-94.3,39.2],"tail":[216.2,43],"fin":[-95.4,-78.8],"head":[-190.6,59.6],"lobe":[-216.6,37],"wing":[191.6,-23.9],"bounds":[-218.5,-79.5,218.5,79.5],"width":444.07},{"hip":[-77.1,-7.7],"eye":[-142.1,11.2],"gem":[-168.9,3.4],"mouth":[-148.5,36.3],"chest":[-92.1,1.2],"gill":[-107.3,30.8],"tail":[228.5,55.4],"fin":[-111.8,-66.5],"head":[-202.1,55.9],"lobe":[-229.3,33],"wing":[166.8,-11.1],"bounds":[-231.2,-67.3,230.8,67.3],"width":469.53},{"hip":[-39.1,12.3],"eye":[-106.9,10.2],"gem":[-130,-5.6],"mouth":[-120.8,32],"chest":[-56.1,16.1],"gill":[-79.9,39.6],"tail":[195.8,-99.5],"fin":[-75.9,-127],"head":[-178.3,30],"lobe":[-196.4,6.1],"wing":[192.1,25.4],"bounds":[-198.9,-127.4,198.9,127.4],"width":404.99},{"hip":[-31.5,-23.2],"eye":[-96.5,-42.9],"gem":[-114.7,-64.1],"mouth":[-115.6,-25.3],"chest":[-49,-24],"gill":[-78,-7.4],"tail":[163.1,133.2],"fin":[-11.3,-128.1],"head":[-169.4,-45.7],"lobe":[-181.8,-67.7],"wing":[184.7,76.1],"bounds":[-185.2,-140.3,184.7,139.9],"width":377.46},{"hip":[-60.8,35.4],"eye":[-126.2,16.9],"gem":[-144.7,-4],"mouth":[-144.9,34.8],"chest":[-78.3,34.9],"gill":[-107,52.1],"tail":[212.3,7],"fin":[-39.8,-136.8],"head":[-198.5,14.1],"lobe":[-211.4,-1.9],"wing":[151.9,81.5],"bounds":[-214,-141.7,214,141.7],"width":435.19},{"hip":[-32,7],"eye":[-99,17.8],"gem":[-124.6,6.7],"mouth":[-108.4,42],"chest":[-48,13.9],"gill":[-66.8,41.6],"tail":[180.5,-112.2],"fin":[-101.4,-99.3],"head":[-165.5,49.5],"lobe":[-184.2,36.8],"wing":[186.5,50.2],"bounds":[-186.5,-148.8,186.5,148.3],"width":380.12},{"hip":[-60.8,33.2],"eye":[-127.5,20.4],"gem":[-147.8,1.2],"mouth":[-144.7,39.9],"chest":[-78.3,34.2],"gill":[-105.4,53.8],"tail":[213.6,-13.1],"fin":[-74.6,-139.4],"head":[-199.8,23.9],"lobe":[-213.3,12.1],"wing":[146.1,51.8],"bounds":[-215.4,-141.7,215.4,141.2],"width":437.85}]];
const names=["Hover","Inhale","Exhale","Blink","Ready","Dip","Coil","Upstroke","Downstroke","Streamline","Ram","Rise","Launch","Glide","Bank left","High leap","Dive","Strike","Pull out","Discharge","Settle","Tail windup","Tail lift","Tail arc","Tail lash","Follow through","Backstep","Feint","Guard high","Guard low","Absorb","Flinch","Reel","Recover","Mend","Rise charged","Stagger","Sink","Fall","Defeat","Smile","Cheer","Triumph","Charge","Overdrive"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Brontide holds its place with slow strokes of its fins.',''],
 ['physical','Wake Slice','fin',1,20,100,5,1,'A sharp bank sends a blade of seawater off the leading fin.','A'],
 ['energy','Volt Whistle','sonar',1,-35,95,5,1,'Two sonar pulses share a 20% chance to inflict Paralysis.','HH'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'Brontide flicks forward with its curled head fins.','A'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'A high breach ends in a body slam.','D'],
 ['breaker','Rift Breaker','pierce',1,-55,90,5,1.55,'Brontide folds its fins and drives through Guard.','B'],
 ['spark','Signal Tap','tap',5,30,100,5,.65,'A glancing hit brings 30 Signal back to Brontide.','A'],
 ['wave','Energy Ripple','wave',10,10,95,5,.55,'An electric ripple skims the surface and builds 10 Signal.','W'],
 ['cleave','Razor Arc','arc',15,-15,95,30,1.15,'Two fin cuts share one 30% critical chance.','AU'],
 ['dash','Flash Strike','dash',20,-20,95,5,1.1,'A low, fast pass strikes with priority.','A'],
 ['breach','Guard Split','tail',30,-25,100,5,1.05,'Brontide lashes its tail forward to pierce Guard.','T'],
 ['rush','Crest Dash','rush',40,-35,90,5,.75,'A priority hit costs 5 less Signal than Pulse Rush.','H'],
 ['special','Breaker Roll','roll',50,20,0,0,1.1,'A rolling strike builds 20 Signal once per battle.','A'],
 ['burst','Storm Siphon','burst',60,-55,85,10,1.23,'Strip up to 12 Signal on hit, with a 20% chance of Paralysis.','H'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'A steep dive hits with the full weight of a breaking wave.','D'],
 ['surge','Riptide Blitz','surge',0,0,0,0,2.1,'Dive through a charged wave and drop the target’s Speed one stage.','D'],
 ['guard','Guard','guard',0,30,0,0,0,'Brontide cups its fins into a shield and gains 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Brontide reels back and catches itself with a downstroke.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Light runs down Brontide’s back as it steadies itself.',''],
 ['win','Victory','win',0,0,0,0,0,'Brontide rolls over the swell and calls out across the strait.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Brontide settles on the ground as the last spark fades.',''],
 ['role','Power Strike','ram',0,-40,0,0,1.45,'Both fins lock as Brontide rams the target.','A']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15','Level 20','Level 30','Level 40 specialty','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Attacker role'];
const timings={2:[0,196],8:[0,208]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[16,18].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],11:['Pulse Rush'],13:['Resonance Burst']})[i]||[]}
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

const lagoon=['#bcffff','#15f0ee','#157ddb'],swell=['#e3faff','#79ccff','#6050d3'];
const volt=['#ffffae','#ffcd13','#fa8122'],blood=['#ffdad9','#ff2459','#a6094a'];
function band(c,fn,n,fill,w){
 const left=[],right=[];
 for(let j=0;j<=n;j++){
  const u=j/n,[x,y]=fn(u),[b,d]=fn(u+.0005),h=w*Math.sin(u*Math.PI)**.68/(.00001+Math.hypot(b-x,d-y));
  left.push(x-(d-y)*h,y+(b-x)*h);right.push(y-(b-x)*h,x+(d-y)*h)
 }
 point(c,left.concat(right.reverse()),fill)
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
  band(c,u=>arc(u*.84,27),29,r?blood[0]:p[0],3);
  if(r)band(c,u=>arc(u*.71,-27),26,white,2.8);
  if(d<100)star(c,...arc(.38),1-clamp(Math.abs(d)/112),19,p[0],-rot)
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
  shard(c,a,b,Math.min(1,3*h),r&&j%2?blood:p,1.08,Math.sin(t*.02+j)*.47)
 }
 gather(c,x,y,t,pulse(t,dur-32,dur+68,dur+173,dur+234),r?blood:p,.65)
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
// Finite, deterministic strokes ensure a seek and a live frame always match.
function bolt(c,a,b,t,strength,col,w=1,seed=0) {
 if(strength<=0)return;
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.max(1,Math.hypot(dx,dy)),s=Math.floor(t/62)+seed*19;
 const path=[a],n=5+Math.round(len/35);
 for(let i=1;i<n;i++){
   let q=i/n,off=(random(i*23+s)-.5)*Math.min(67,len*.45)*Math.sin(Math.PI*q);
   path.push([a[0]+q*dx+dy/len*off,a[1]+q*dy-dx/len*off])
 }
 path.push(b);
 place(c,0,0,strength,0,1,()=>{
  line(c,path,col[1]+'33',w*19);line(c,path,col[2],w*8);line(c,path,col[1],w*5);line(c,path,white,w*2);
  for(let j=2;j<n-1;j+=4){
   let [x,y]=path[j],z=j%3?1:-1;
   line(c,[[x,y],[x+.12*dx+z*.11*dy,y+.12*dy-z*.11*dx],[x+.14*dx+z*.068*dy,y+.14*dy-z*.068*dx],[x+.2*dx+z*.16*dy,y+.2*dy-z*.16*dx]],col[0],1.6*w)
  }
 })
}
function splash(c,x,y,d,p,s=1) {
 if(d<0||d>=595)return;
 let v=d/595;
 place(c,x,y,1-ease(v,.4,1),0,s,()=>{
  const u=1-(1-v)**3;
  for(let j=0;j<3;j++){
   let w=(184-23*j)*u;
   oval(c,0,0,w,w*.115,j%2?p[1]:white,4-2*v)
  }
  for(let j=1;j<=34;j++){
   let z=j%2?1:-1,speed=18+135*random(j),h=18+99*random(j*21),q=Math.min(1,v*1.38),a=(z*speed*u),b=-h*4*q*(1-q);
   place(c,a,b,1-ease(v,.31,.76),z*(.12+q*1.8),1,()=>{
    if(j<12&&v<.62)band(c,f=>[f*f*11*z,-47*f*(1-v)],12,p[1]+'9e',9*(1-v));
    oval(c,0,0,2+random(j)*4,6+6*random(j),j%3?p[0]:white);oval(c,-1,-2,1.8,4,white)
   })
  }
 })
}
function coil(c,x,y,t,v,col,front,sz=1){
 place(c,x,y,v,-.14,sz,()=>{
  for(let j=0;j<3;j++){
   const shape=u=>{
    const a=(u+.03)*2.85+(front?0:Math.PI);
    return [Math.cos(a)*(156+j*19),Math.sin(a)*(101+j*11)+28*Math.sin(a*2-t/102+j)]
   };
   band(c,shape,35,j===1?white:col[j],j===2?6:3);
   const f=(t/365+j*.32)%1;star(c,...shape(f),Math.sin(Math.PI*f),12,col[0],t/110)
  }
 })
}
function echo(c,a,b,d,p,l,id){
 const v=clamp((d+222)/222),fade=pulse(d,-234,-129,17,131);
 const dest=[mix(a[0],b[0],v),mix(a[1],b[1],v)-57*Math.sin(Math.PI*v)];
 const k=id===13;
 if(!fade)return;
 if(id!==7){
  bolt(c,a,dest,d,fade*.88,l,k?1.28:.72);
  if(k)bolt(c,[a[0]+8,a[1]-12],[dest[0]+6,dest[1]-27],d,fade,l,.7,9)
 }
 place(c,...dest,fade,-.17,1,()=>{
  halo(c,0,0,k?99:62,l[1],'d8');
  if(k){
   for(let j=0;j<4;j++){
    let h=j*1.57+d*.013;
    band(c,z=>[Math.cos(h+z*2.9)*(9+z*59),Math.sin(h+z*2.9)*(9+z*59)],28,j%2?white:l[1],6)
   }
   star(c,0,0,1,36,l[0],.5)
  }else for(let j=0;j<3;j++){
    let e=(51+18*v-j*13);
    oval(c,-23*j,0,e*.39,e,j%2?p[1]:l[1],6);oval(c,-23*j,0,e*.39,e,white,2)
  }
 })
}
// A rolling wall of water. The lip curls in front of the descending ray, then
// collapses into successive foam rings while Brontide pulls out of the dive.
function breaker(c,t,p,l,front){
 const power=pulse(t,55,501,2210,2860);if(!power)return;
 const [x,h,w]=track(t,[[0,294,16,177],[650,357,118,228],[1130,463,226,278],[1570,532,302,307],[1870,635,266,351],[2050,752,213,352],[2260,807,138,316],[2560,761,39,302],[2880,681,0,241]]);
 place(c,x,515,power,0,1,()=>{
  if(front){
   for(let j=0;j<3;j++){
    let q=j*.7+t*.014;
    band(c,u=>[(u-.7)*325,-9-j*7+10*Math.sin(q+u*8)-.21*h*(1-u)**3],32,[p[2],p[1],white][j],12-j*3)
   }
   return
  }
  c.save();c.scale(w/300,h/300);
  let g=c.createLinearGradient(0,-300,0,0);g.addColorStop(0,white);g.addColorStop(.15,p[1]);g.addColorStop(.64,p[2]);g.addColorStop(1,'#102359c9');
  c.fillStyle=g;c.beginPath();c.moveTo(-306,0);c.bezierCurveTo(-150,-17,-138,-278,-22,-294);
  c.bezierCurveTo(99,-317,141,-235,110,-168);c.bezierCurveTo(107,-238,28,-244,16,-157);
  c.bezierCurveTo(-1,-36,124,-27,188,0);c.closePath();c.fill();
  for(let j=0;j<6;j++){
   const z=j/6;
   let edge=u=>{
    const v=1-u;
    return [-306*v**3+3*v*v*u*(-150+110*z)+3*v*u*u*(-138+z*58)+(-22+z*71)*u**3, -3*v*v*u*17-3*v*u*u*(278-z*21)-(294-z*46)*u**3+6*Math.sin(t/123+u*19-j)]
   };
   band(c,edge,38,j===0?white:j%2?p[1]+'b0':p[0]+'de',j===0?10:5);
   if(j%2===0)band(c,u=>[9+159*u**2+z*56,-152*(1-u)**2+z*46*(1-u)-6],26,p[1],4)
  }
  for(let j=0;j<37;j++){
   const a=j*.072-1.94,rad=92+6*Math.sin(t/71+j*1.8);
   const q=(t/430+random(j+91))%1,dx=Math.cos(a)*rad+25,dy=Math.sin(a)*89-210;
   oval(c,dx,dy,12+4*Math.sin(j),12+6*Math.sin(j),j%4?white:p[0]);
   if(j%2===0)oval(c,dx-3,dy+10,8,7,p[1]);
   oval(c,dx+q*37,dy-31*Math.sin(Math.PI*q)+36*q*q,4,5,white)
  }
  c.restore();
  if(t>789){
   for(let j=0;j<2;j++){
    const v=j?.78:1;bolt(c,[-w*v+42,-6],[-w*(1-v)+13,-h*v+16],t,pulse(t,753,1212,2020,2369),l,.86,j*2)
   }
  }
 })
}
function skyfall(c,t,l){
 const q=pulse(t,1834,2008,2112,2294);
 if(!q)return;
 for(const j of [-1,0,1]){
   const a=[643+j*184,183+36*Math.abs(j)],b=[764+13*j,414];
   bolt(c,a,b,t,q,l,j===0?2.92:1.07,j+1);
   star(c,...a,q,14,l[0],.22)
 }
}
function down(c,d,l){
 const v=pulse(d,389,585,846,1185);
 place(c,800,238+ease(d,478,1156)*52,v,0,1,()=>{
  for(let j=0;j<2;j++){
   let h=j*22;
   line(c,[[-26,h],[0,h+15],[26,h]],'#17264c',13);line(c,[[-26,h],[0,h+15],[26,h]],l[0],7)
  }
 })
}

// Independent held drawings with paths set relative to the hip, so an outstretched
// tail cannot drag the body away from a hit. Contact is pinned to a named point.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],A=anchors[+r],end=m.end,p=r?swell:lagoon,l=r?blood:volt;
 const idle=ms<0||i===0||ms>=end&&i!==19&&i!==20;
 const id=idle?0:i,t=idle?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end);
 const floor=521,home=[0,316,354],back=[end,316,354];
 const xBias=k=>A[k].hip[0]-A[0].hip[0],yBias=k=>A[0].hip[1]-A[k].hip[1];
 const aim=(time,k,part,x,y)=>[time,x+A[k][part][0]-xBias(k),y-A[k][part][1]-yBias(k)];
 const cels=(...seq)=>{let v=0;for(let j=0;j<seq.length&&t>=seq[j];j+=2)v=seq[j+1];return v};
 let pos=[316,354],k=0,ghost=0;
 const path=(...seq)=>{pos=track(t,[home,...seq,back])};
 const streak=(a,b,c,d)=>ghost+=pulse(t,a,b,c,d);
 switch(id){
  case 0:
   k=cels(0,0,150,1,476,0,719,2,958,0,1073,3,1175,0,1274,1,1536,0,1730,2,2026,0);
   pos=[316+5*Math.sin(t*tau/2100),354-11*Math.sin(t*tau/1050)];break;
  case 1:
   k=cels(0,4,56,5,111,7,180,12,243,14,326,8,414,13,544,26,701,20,898,33,1057,40,1284,1,1401,0);
   path([81,293,377],[197,397,291],[272,493,321],aim(340,8,'head',748,409),[382,592,395],[603,403,291],[742,333,385],[835,302,391],[1147,318,335]);
   streak(141,247,333,413);break;
  case 2:
   k=cels(0,4,80,43,136,19,270,6,360,19,506,44,595,11,723,33,941,40,1150,0);
   path([100,305,365],[172,356,346],[293,310,374],[376,343,337],[536,292,361],[704,314,322],[874,329,365]);break;
  case 3:case 5:case 6:case 9:case 11:case 21:{
   k=id===3?cels(0,5,70,7,148,13,263,9,403,27,535,26,633,33,721,0):
    id===5?cels(0,4,84,6,144,12,211,9,293,10,447,18,531,26,690,20,862,33,967,0):
    id===6?cels(0,1,68,27,139,12,240,13,294,9,405,11,468,26,647,33,813,0):
    id===9?cels(0,27,86,26,152,6,215,8,271,9,397,27,475,13,596,26,673,20,762,33,854,0):
    id===11?cels(0,43,72,6,140,8,207,13,283,9,397,10,495,11,604,26,728,20,885,33,1016,40,1155,0):
    cels(0,7,83,6,160,8,211,9,297,10,461,18,551,11,696,26,831,20,1022,4,1176,1,1360,0);
   const rush=id===11,pierce=id===5,ram=id===21;
   const h=aim(340,pierce||ram?10:9,'head',pierce?768:749,rush?418:id===6?368:391);
   let fall=({3:529,5:599,6:519,9:496,11:617,21:737})[id];
   path([88,ram?286:303,id===9?323:375],[175,rush?347:371,rush||id===9?402:315],h,[393,h[1]+16,h[2]],[fall,400,rush?299:327],[fall+143,310,384],[fall+228,312,355]);
   streak(rush||id===9?119:167,242,347,440);break
  }
  case 7:
   k=cels(0,6,65,7,165,8,278,19,391,18,496,20,696,33,821,1,931,0);
   path([97,305,336],[189,354,395],[349,307,387],[589,313,348]);break;
  case 4:case 14:{
   const crash=id===14,land=crash?958:766;
   k=crash?cels(0,11,63,12,122,15,195,14,267,16,319,17,405,18,496,20,595,11,713,15,830,26,975,20,1097,5,1247,33,1360,0):
    cels(0,5,58,12,126,15,219,14,279,16,400,18,489,11,590,26,746,20,854,33,1030,0);
   const h=aim(340,crash?17:16,'head',763,486);
   path([46,322,377],[161,444,246],[236,541,277],h,[396,h[1]+8,410],[510,533,391],[land-167,435,273],[land,317,393],[land+91,302,374]);
   streak(168,262,342,406);break
  }
  case 8:{
   k=cels(0,4,84,5,144,12,239,13,306,14,410,7,482,8,614,12,769,26,925,20,1089,5,1193,1,1320,0);
   path([73,297,376],[209,391,314],aim(340,14,'head',751,423),[429,491,394],aim(548,8,'head',754,346),[613,548,328],[761,415,278],[934,318,378],[1089,298,363]);
   streak(150,241,344,407);streak(446,508,556,648);break
  }
  case 10:{
   k=cels(0,21,87,22,171,23,280,24,407,25,514,23,591,22,672,26,758,20,841,33,962,0);
   const h=aim(340,24,'tail',751,417);
   path([77,307,368],[174,388,327],[253,462,313],h,[398,h[1]+10,h[2]],[513,455,331],[624,377,297],[742,329,381],[845,304,366]);
   streak(180,260,339,414);break
  }
  case 12:
   k=cels(0,4,52,5,111,12,167,15,234,14,297,10,413,18,525,8,628,12,749,15,850,26,964,20,1117,34,1260,40,1420,0);
   path([66,302,372],[188,399,275],aim(340,10,'head',752,396),[426,581,392],[553,511,434],[739,393,258],[966,323,389],[1155,307,339]);streak(158,234,337,414);break;
  case 13:
   k=cels(0,43,70,19,134,44,249,9,374,19,465,44,657,5,836,33,1093,2,1219,1,1440,0);
   path([63,307,369],[173,378,318],[318,309,374],[501,326,347],[656,316,380],[875,318,337]);break;
  case 15:{
   k=cels(0,4,105,5,224,6,385,43,507,8,648,13,758,7,888,11,1006,12,1143,15,1250,35,1375,44,1511,7,1618,14,1758,16,1949,17,2137,18,2240,20,2353,8,2440,11,2600,12,2769,13,2914,26,3078,5,3185,20,3305,33,3454,0);
   const h=aim(2050,17,'head',759,488);
   path([221,302,383],[468,324,425],[705,377,395],[938,446,359],[1152,483,285],[1400,500,288],[1622,551,262],[1759,578,286],[1920,634,334],h,[2121,h[1]+9,407],[2271,585,390],[2451,516,402],[2695,440,294],[2921,382,345],[3179,309,402],[3351,305,356]);
   streak(624,869,975,1181);streak(1709,1841,2051,2161);break
  }
  case 16:k=cels(0,4,99,28,220,29,512,30,687,29,867,28,1016,33,1163,0);
   path([198,313,347],[494,319,353],[613,273,372],[826,311,332]);break;
  case 17:k=cels(0,31,108,32,281,36,404,33,516,5,645,4,726,0);
   path([142,271,310],[271,276,381],[420,295,388],[606,322,341]);break;
  case 18:k=cels(0,2,86,34,361,1,537,35,790,40,956,1,1106,0);
   path([122,313,380],[561,335,312],[916,307,357]);break;
  case 19:
   k=cels(0,40,84,5,165,11,247,12,354,15,466,14,586,16,726,18,829,8,951,11,1080,12,1186,15,1316,13,1444,26,1571,41,1650,19,1859,40,2005,42);
   path([118,307,392],[347,414,289],[557,484,316],[788,486,394],[991,428,351],[1179,358,264],[1423,314,349],[1610,328,390],[1844,308,321],[2095,316,353]);break;
  case 20:k=cels(0,31,92,32,168,36,262,33,361,36,479,37,562,38,681,39);
   pos=track(t,[home,[131,284,318],[242,290,359],[345,306,340],[466,316,381],[603,330,491],[671,340,464],[765,343,496]]);break;
 }
 const a=A[k],limit=(v,u,w)=>Math.max(u,Math.min(v,w));
 const x=limit(pos[0]+xBias(k),78+a.bounds[2]+ghost*50,1044+a.bounds[0]),y=limit(pos[1]+yBias(k),165-a.bounds[1],floor-a.bounds[3]),bottom=y+a.bounds[3];
 const world=(key,q=1)=>[x-a[key][0]*q,y+a[key][1]];
 const surge=id===15,energy=[2,7,11,13].includes(id),d=t-m.land;
 const hitPos=j=>id===8?(j?[754,346]:[751,423]):[id===5?768:id===15?759:750,({1:409,2:375,4:486,6:368,7:436,10:417,11:418,12:396,13:371,14:486,15:474})[id]||391];
 function under(c,sheet){
   if(!id)return;
   if(surge){
    c.fillStyle='rgba(12,10,45,'+.49*pulse(t,174,751,2249,3103)+')';c.fillRect(-160,111,1550,520);
    breaker(c,t,p,l,false);skyfall(c,t,l);
    splash(c,366,510,t-668,p,.85);splash(c,741,512,d,p,1.4);splash(c,328,514,t-3180,p,.73);
    coil(c,x,y,t,pulse(t,1241,1451,1613,1795),l,false,.91);
   }
   if(ghost>.01)lines(c,x+14,Math.min(y+18,421),ghost*.79,energy||surge?l:p,.78);
   if(id===12||id===19)coil(c,x,y,t,pulse(t,82,226,id===12?650:713,id===12?887:946),p,false,.93);
   if(id===16||id===18)halo(c,x,390,143,id===16?p[1]:mint[1],'97');
   if(id===18)mend(c,x,386,pulse(t,81,236,761,1098),t);
   if(id===4||id===14)splash(c,747,514,d,p,id===14?1.29:.86);
   if(id===19)splash(c,347,519,t-1648,p,.8);
   if(id===20)splash(c,343,519,t-607,p,.75);
   if(id===11||id===1||id===12||id===9)splash(c,464,515,t-182,p,id===9?.65:1);
 }
 function over(c,sheet,q=1){
  const hot=world('gem',q),head=world('mouth',q),tail=world('tail',q);
  if(!id)return;
  if([2,7,13].includes(id)){
   const src=id===7?world('head',q):head;
   gather(c,...src,t,pulse(t,0,78,142,251),l,id===13?.87:.56);
   echo(c,src,hitPos(0),d,p,id===7?p:l,id);
   if(id===2)echo(c,src,hitPos(0),d-196,p,l,id);
   if(id===13){drain(c,d-90,false,r);bolt(c,[725,311],[825,426],t,pulse(d,0,46,213,336),l,.96)}
  }
  if(id===11||id===9||id===21){
   let v=pulse(t,61,205,321,427),w=id===11?l:id===9?p:gold;
   if(id===11)bolt(c,tail,hot,t,v,l,.91);
   place(c,x,y,v,0,1,()=>{
    for(let j=0;j<4;j++)band(c,u=>[-202+386*u,(1-u**3)*(49+j*18)*(j%2?1:-1)],32,j===2?white:w[1],j===2?6:4);
   });
   star(c,...hot,v,17,w[0],t/130)
  }
  if([1,4,8,10,14].includes(id)){
   const low=id===4||id===14;
   crescent(c,...hitPos(0),d,low?.91:id===10?-.68:-.19,p,r,low?.49:id===10?.80:.91,low?-1:1);
   if(id===8)crescent(c,...hitPos(1),d-208,.37,l,r,.86,-1);
   if(id===10)star(c,...tail,pulse(t,60,145,398,558),11,l[0],.27)
  }
  if(id===5||id===10)ward(c,716,392,d,l);
  if(id===6||id===7||id===12)transfer(c,t-(id===12?560:350),...hot,l,r,true);
  if(id===12||id===19)coil(c,x,y,t,pulse(t,82,226,id===12?650:713,id===12?887:946),id===12?p:l,true,.93);
  if(surge){
   let v=pulse(t,289,723,1372,1724);
   gather(c,...tail,t,v,l,.72);star(c,...tail,pulse(t,1294,1400,1439,1574),39,l[0],.15);
   bolt(c,tail,hot,t,pulse(t,1233,1388,1491,1764),l,1);
   coil(c,x,y,t,pulse(t,1241,1451,1613,1795),p,true,.91);
   if(t>1710&&t<2151)bolt(c,[498,214],hot,t,pulse(t,1710,1881,2050,2151),l,1.18);
   breaker(c,t,p,l,true);splash(c,773,507,d-128,p,1.02);down(c,d,l)
  }
  if(m.land)for(let j=0;j<m.hits.length;j++){
   const age=d-m.hits[j],sz=surge?1.24:id===14?1.02:[2,3,6,7,11].includes(id)?.59:.87;
   const [bx,by]=hitPos(j);c.save();c.translate(bx,by);if(by>=460)c.scale(1,.54);burst(c,0,0,age,energy||surge?l:id===21?gold:p,sz);c.restore()
  }
  if(id===16){ward(c,453,377,t-520,p);burst(c,453,371,t-520,p,.69)}
  if(id===18)gather(c,...hot,t,pulse(t,123,288,663,981),mint,.67);
  if(id===19){
    for(let j=0;j<7;j++){
     const u=clamp((t-1490-j*48)/560);
     star(c,x+Math.cos(j*.51)*155,333-55*Math.sin(j*.51)-65*u,Math.sin(Math.PI*u),13,l[0],u*.81)
    }
    star(c,...tail,pulse(t,1553,1654,1767,1999),15,l[0],.1);
    star(c,...hot,pulse(t,1754,1966,2117,2342),18,l[0],.13)
  }
  if(id===20)star(c,...hot,pulse(t,22,119,160,428),12,l[0],.34)
 }
 return {x,y,k,radiant:r,ghost,under,over,bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Brontide',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
