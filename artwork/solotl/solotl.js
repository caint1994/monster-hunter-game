// Solotl • Ember Crater. Combat resolves once per action.
(() => {
'use strict';
const anchors=[[{"hip":[31.7,39.9],"chest":[-66.3,34.9],"eye":[-61.5,-26.4],"throat":[-82.8,34.2],"mouth":[-91,-8],"head":[-131.4,-18.2],"tail":[122.8,-99.1],"foot":[-173.4,103.1],"heel":[119.2,87.3],"palm":[-59.6,105],"gill":[12.1,-116.3],"bounds":[-179.2,-116.8,179.2,116.8],"width":364.8},{"hip":[34.9,40.8],"chest":[-62.8,32.4],"eye":[-55.4,-28.4],"throat":[-79.3,31.1],"mouth":[-85.8,-11.5],"head":[-125.6,-23.8],"tail":[113,-106],"foot":[-170.2,104.7],"heel":[122.4,88.9],"palm":[-56.4,106.6],"gill":[18.4,-117.4],"bounds":[-173.6,-118.4,173.6,118.4],"width":353.6},{"hip":[28.5,39],"chest":[-69.6,37.4],"eye":[-67,-24],"throat":[-86.1,37.3],"mouth":[-95.8,-4.6],"head":[-136.5,-13.3],"tail":[131.7,-90.9],"foot":[-176.6,100.3],"heel":[116,84.5],"palm":[-62.8,102.2],"gill":[8,-113.5],"bounds":[-184.4,-114,184,114],"width":375.2},{"hip":[33.3,40.3],"chest":[-64.7,35.3],"eye":[-59.9,-26],"throat":[-81.2,34.6],"mouth":[-89.4,-7.6],"head":[-129.8,-17.8],"tail":[120,-101.5],"foot":[-171.8,103.5],"heel":[120.8,87.7],"palm":[-58,105.4],"gill":[12.6,-116.7],"bounds":[-177.6,-117.2,177.6,117.2],"width":361.6},{"hip":[26.5,38.3],"chest":[-71.6,40.2],"eye":[-68.3,-19.8],"throat":[-88.1,40.6],"mouth":[-98.1,-1.9],"head":[-138.3,-12.7],"tail":[135.1,-86.7],"foot":[-172.9,100.3],"heel":[116.6,82.2],"palm":[-72.4,102.2],"gill":[-1.2,-113.3],"bounds":[-185.6,-114,185.2,114],"width":377.6},{"hip":[37.7,39.8],"chest":[-60.1,46.8],"eye":[-62.3,-14.4],"throat":[-76.6,48.1],"mouth":[-89.7,7],"head":[-130.9,1.1],"tail":[120.4,-104.2],"foot":[-159.6,97.1],"heel":[130.5,79],"palm":[-72.5,99],"gill":[8.6,-107.5],"bounds":[-179.2,-110.8,178.8,110.8],"width":364.8},{"hip":[45.7,49.5],"chest":[-51.8,60],"eye":[-56.2,-1.1],"throat":[-68.2,61.8],"mouth":[-82.8,21.2],"head":[-124.2,16.8],"tail":[106.7,-105.1],"foot":[-151.6,100.7],"heel":[129.7,84.9],"palm":[-39.3,102.6],"gill":[13.7,-95.2],"bounds":[-172.4,-114.8,172,114.4],"width":351.2},{"hip":[20.9,50.8],"chest":[-75.7,34],"eye":[-66.8,-28.6],"throat":[-92,31.2],"mouth":[-96.6,-10.7],"head":[-136.8,-21.6],"tail":[135.9,-68.9],"foot":[-173.8,107.5],"heel":[108.4,96.1],"palm":[-47,89.9],"gill":[6.1,-118.7],"bounds":[-184.4,-119.2,184.4,118.8],"width":375.2},{"hip":[19.7,47.5],"chest":[-77.7,35.7],"eye":[-70.9,-26.6],"throat":[-94.1,33.9],"mouth":[-100.4,-4.4],"head":[-140.7,-18.3],"tail":[142.9,-63.1],"foot":[-177.4,108.3],"heel":[111.3,91.4],"gill":[-7.9,-122.4],"palm":[-144.1,48.8],"bounds":[-188,-123.2,188,123.2],"width":382.4},{"hip":[29.7,56.7],"chest":[-65.5,33.1],"eye":[-48.2,-25.3],"throat":[-81.6,29.3],"mouth":[-81.9,-10.3],"head":[-118.1,-33],"tail":[118.9,-83.4],"foot":[-173.8,92.5],"heel":[117.7,104.1],"palm":[-69.9,96.8],"gill":[31.5,-107],"bounds":[-176.8,-117.2,176.8,117.2],"width":360},{"hip":[32.1,51.1],"chest":[-65.3,39.3],"eye":[-52.7,-18.7],"throat":[-81.7,37.5],"mouth":[-85.9,-2.6],"head":[-122.8,-24],"tail":[163.4,-49.2],"foot":[-202.4,70.6],"heel":[127.9,88.7],"palm":[-120.5,77.4],"gill":[21.8,-104.6],"bounds":[-205.6,-108.8,205.2,108.4],"width":417.6},{"hip":[31.7,38.6],"chest":[-65.1,54.2],"eye":[-70.8,-5.9],"throat":[-81.4,56.9],"mouth":[-97.5,16.4],"head":[-138.9,12],"tail":[136.2,-88.9],"foot":[-169.1,85.1],"heel":[124.9,69.3],"palm":[-75.7,87],"gill":[1.3,-98.5],"bounds":[-187.2,-98.8,186.8,98.8],"width":380.8},{"hip":[19.3,60.3],"chest":[-76.3,38.4],"eye":[-61.5,-21.6],"throat":[-92.4,34.8],"mouth":[-94.1,-4.3],"head":[-131.8,-24.4],"tail":[153.4,-36.8],"foot":[-190.9,88.8],"heel":[114.7,99.6],"palm":[-98.5,94.6],"gill":[29.2,-95.2],"bounds":[-194.4,-117.6,194.4,117.2],"width":395.2},{"hip":[39.3,52.7],"chest":[-58.6,46],"eye":[-51.7,-14.5],"throat":[-75.1,45],"mouth":[-82.1,2.3],"head":[-121.8,-9.9],"tail":[154.8,-66.1],"foot":[-199.8,67.4],"heel":[139.1,75.7],"palm":[-119.5,71.5],"gill":[32.9,-95.4],"bounds":[-203.2,-106.4,202.8,106.4],"width":412.8},{"hip":[29.3,17.9],"chest":[-68,30],"eye":[-79.1,-32.7],"throat":[-84.4,32.2],"mouth":[-101.4,-6.1],"head":[-142.9,-3.3],"tail":[147.3,-96.4],"foot":[-106.9,134.1],"heel":[116.8,60.9],"palm":[-15.5,82.4],"gill":[-25.3,-137],"bounds":[-193.6,-138,193.2,137.6],"width":393.6},{"hip":[19.7,55.9],"chest":[-69.3,14.6],"eye":[-41.9,-40.5],"throat":[-84.3,7.8],"mouth":[-77.6,-31],"head":[-109.8,-59],"tail":[167.9,-18.4],"foot":[-199.7,33.6],"heel":[82.7,131.6],"palm":[-77.5,87.6],"gill":[53.3,-104.8],"bounds":[-203.2,-136.4,202.8,136],"width":412.8},{"hip":[36.9,14.7],"chest":[-57.8,40.2],"eye":[-67.2,-18.1],"throat":[-73.7,44.7],"mouth":[-92.4,8.9],"head":[-134.6,2.2],"tail":[129.6,-121.5],"foot":[-180.9,108.9],"heel":[139.6,13.5],"palm":[-87.9,105.7],"gill":[-3,-115.9],"bounds":[-184,-126.8,184,126.8],"width":374.4},{"hip":[38.5,43.9],"chest":[-59.6,42.3],"eye":[-53.6,-17.1],"throat":[-76.1,42.2],"mouth":[-84.4,-0.8],"head":[-123.9,-13.7],"tail":[108.5,-106.9],"foot":[-153.9,101.9],"heel":[123.2,86.1],"palm":[-47.2,103.8],"gill":[33.3,-95.5],"bounds":[-171.2,-115.6,171.2,115.6],"width":348.8},{"hip":[24.5,49.1],"chest":[-72.4,34],"eye":[-58.7,-24.5],"throat":[-88.8,31.5],"mouth":[-91.9,-8.3],"head":[-128.9,-29.7],"tail":[121.3,-86],"foot":[-173.4,107],"heel":[113.5,94.9],"palm":[-70.1,100.3],"gill":[24.6,-104.1],"bounds":[-176.8,-118.4,176.4,118.4],"width":360},{"hip":[42.1,62.6],"chest":[-50.7,30.8],"eye":[-28.4,-25.9],"throat":[-66.4,25.6],"mouth":[-63.3,-13.9],"head":[-97.3,-39.6],"tail":[118.6,-84.1],"foot":[-177.4,62.4],"heel":[134.1,106.9],"palm":[-16,105.7],"gill":[57.1,-101.2],"bounds":[-180.8,-118,180.8,117.6],"width":368},{"hip":[45.7,47.5],"chest":[-51.6,59.6],"eye":[-58.9,-2.1],"throat":[-68,61.8],"mouth":[-83.9,22.1],"head":[-125.5,20.5],"tail":[108.9,-106.2],"foot":[-157.7,101.5],"heel":[139.4,84.3],"palm":[-68.3,103.4],"gill":[3.1,-101.4],"bounds":[-173.6,-115.6,173.2,115.2],"width":353.6},{"hip":[16.5,36.7],"chest":[-81.6,36.9],"eye":[-77.2,-23],"throat":[-98.1,37],"mouth":[-107.4,-5.6],"head":[-147.3,-17.2],"tail":[160.3,-39.6],"foot":[-187.9,99.9],"heel":[107.4,79.9],"palm":[-90.4,101.8],"gill":[-5,-113.3],"bounds":[-194.8,-113.6,194.4,113.6],"width":396},{"hip":[48.5,49.1],"chest":[-49.3,56.1],"eye":[-50.3,-4.5],"throat":[-65.8,57.4],"mouth":[-78.5,15.9],"head":[-119.4,8.6],"tail":[97.7,-109.7],"foot":[-153.5,107.1],"heel":[138.6,91.3],"palm":[-55.4,109],"gill":[20.3,-97.3],"bounds":[-167.2,-121.2,166.8,120.8],"width":340.8},{"hip":[73.3,44.3],"chest":[-21.5,19.1],"eye":[-7.1,-42.5],"throat":[-37.5,15],"mouth":[-38.4,-27.2],"head":[-77.5,-41.5],"foot":[-105.6,96.7],"heel":[103,128.4],"tail":[-77.5,119.1],"palm":[-50.6,71],"gill":[74.4,-125],"bounds":[-124.8,-135.2,124.4,134.8],"width":276.8},{"hip":[100.1,36.7],"chest":[3,23.2],"eye":[11.9,-38.2],"throat":[-13.4,21.1],"mouth":[-18.7,-17.6],"head":[-58.3,-33.6],"foot":[-99.1,87.4],"heel":[96.7,84.2],"tail":[-156.2,71.6],"palm":[5.4,64.8],"gill":[78.6,-131.3],"bounds":[-160,-132,159.6,132],"width":326.4},{"hip":[104.1,33.5],"chest":[6,35.4],"eye":[7.6,-25.6],"throat":[-10.5,35.8],"mouth":[-21.2,-6.1],"head":[-61.9,-14.9],"foot":[-105.7,109.3],"heel":[129.6,105.3],"tail":[-156.4,-17.1],"palm":[-7.9,68.8],"gill":[73.4,-120.6],"bounds":[-160.4,-121.2,160.4,121.2],"width":327.2},{"hip":[33.3,51.5],"chest":[-62.7,31.3],"eye":[-51.6,-30.9],"throat":[-78.9,28],"mouth":[-82,-14.1],"head":[-121.8,-26.3],"tail":[124.3,-87.6],"foot":[-177.9,92.1],"heel":[111.3,106],"palm":[-67.4,87.7],"gill":[32,-112.7],"bounds":[-181.2,-122.4,181.2,122],"width":368.8},{"hip":[22.9,26.6],"chest":[-75.2,26.7],"eye":[-69.2,-32],"throat":[-91.7,26.9],"mouth":[-100.5,-12.5],"head":[-139.5,-29.9],"tail":[139.2,-90.9],"foot":[-168.1,113.5],"heel":[108.6,70.9],"palm":[-121.4,68.4],"gill":[4.2,-120.6],"bounds":[-186.8,-122.4,186.4,122],"width":380},{"hip":[30.5,59.6],"chest":[-65.5,39.4],"eye":[-58.9,-25.4],"throat":[-81.7,36.1],"mouth":[-86.7,-4.5],"head":[-127.8,-11.1],"tail":[151.4,-54.2],"foot":[-188.3,-3.3],"heel":[110.5,102.5],"gill":[19.1,-113.3],"palm":[-106,23.4],"bounds":[-198.4,-113.6,198,113.2],"width":403.2},{"hip":[25.3,36.8],"chest":[-72.4,45.5],"eye":[-78.1,-16.6],"throat":[-88.8,47.1],"mouth":[-103.5,7.1],"head":[-145.1,4.8],"tail":[150.4,-69.3],"foot":[-165.2,90.3],"heel":[102.7,74.5],"gill":[-9.7,-112.2],"palm":[-120.2,66.5],"bounds":[-193.6,-112.8,193.6,112.8],"width":393.6},{"hip":[24.1,41.1],"chest":[-73.4,51.5],"eye":[-82.7,-11.2],"throat":[-89.8,53.4],"mouth":[-106,14.6],"head":[-147.6,16],"tail":[159.2,-49.8],"foot":[-163.8,91.1],"heel":[101.5,75.3],"gill":[-21.7,-111.7],"palm":[-128.2,67.3],"bounds":[-197.2,-112.4,197.2,112.4],"width":400.8},{"hip":[31.7,51],"chest":[-64.3,30.8],"eye":[-47.6,-26.9],"throat":[-80.5,27.5],"mouth":[-80.7,-16.2],"head":[-117.4,-35.8],"tail":[99.6,-100.2],"foot":[-159.4,105.7],"heel":[116.5,97.2],"palm":[-38.3,115.9],"gill":[37.8,-103.8],"bounds":[-164,-121.2,164,121.2],"width":334.4},{"hip":[23.7,70.3],"chest":[-67.9,35.3],"eye":[-42.8,-19.6],"throat":[-83.4,29.5],"mouth":[-77.1,-13.5],"head":[-110.7,-38.1],"tail":[114.4,-68.4],"foot":[-168.7,101.6],"heel":[107,118.2],"palm":[-46.5,115.7],"gill":[63.5,-68.5],"bounds":[-172,-123.2,172,122.8],"width":350.4},{"hip":[30.5,41.3],"chest":[-67.5,44.9],"eye":[-70.6,-17.6],"throat":[-84,45.7],"mouth":[-96.8,5.1],"head":[-138.3,1.4],"tail":[134.9,-87.2],"foot":[-177.7,100.3],"heel":[123.9,80.3],"palm":[-70,102.2],"gill":[-3.5,-113.6],"bounds":[-186.4,-114,186.4,114],"width":379.2},{"hip":[36.1,39.1],"chest":[-61.8,32.5],"eye":[-53.8,-27.4],"throat":[-78.3,31.5],"mouth":[-84.8,-11.6],"head":[-124.1,-25.2],"tail":[109.2,-110.1],"foot":[-164.7,104.7],"heel":[124.2,86.8],"palm":[-53.6,106.6],"gill":[23,-113.7],"bounds":[-171.6,-118.8,171.2,118.4],"width":349.6},{"hip":[17.7,51.9],"chest":[-78.3,31.7],"eye":[-64,-28.2],"throat":[-94.5,28.4],"mouth":[-96.6,-10.9],"head":[-134.3,-31],"tail":[131.3,-69.4],"foot":[-176.2,103.7],"heel":[108.7,97.9],"palm":[-89.7,98.4],"gill":[15.4,-111.4],"bounds":[-181.2,-120.8,180.8,120.4],"width":368.8},{"hip":[19.7,38.4],"chest":[-78.2,43.7],"eye":[-81.2,-18.4],"throat":[-94.7,44.7],"mouth":[-107.8,4],"head":[-149.2,-0.5],"tail":[162.8,-38.2],"foot":[-172.7,97.1],"heel":[106.8,81.3],"palm":[-59,101.2],"gill":[-13.6,-113.8],"bounds":[-197.2,-114.4,196.8,114.4],"width":400.8},{"hip":[22.1,39],"chest":[-75.4,49.4],"eye":[-85.7,-4.4],"throat":[-91.8,51.3],"mouth":[-110.8,19.8],"head":[-152.4,18.2],"tail":[169.2,-25.8],"foot":[-173.8,89.9],"heel":[112,74.1],"palm":[-89.1,91.8],"gill":[-22.6,-103.1],"bounds":[-200.4,-103.6,200,103.6],"width":407.2},{"hip":[28.5,39.1],"chest":[-69,49.6],"eye":[-92.4,10],"throat":[-85.4,51.4],"mouth":[-115.2,36.2],"head":[-156.8,38.3],"tail":[178,-18.2],"foot":[-185.3,81.1],"heel":[124.6,72.6],"palm":[-91.2,83],"gill":[-39.3,-94.4],"bounds":[-206.8,-95.2,206.8,94.8],"width":420},{"hip":[34.5,43.5],"chest":[-63.6,45.4],"eye":[-99.6,16],"throat":[-80.1,45.8],"mouth":[-120.6,43.8],"head":[-161.9,48.8],"tail":[185.3,-13.3],"foot":[-192.1,77.9],"heel":[133.3,70.3],"palm":[-93,79.8],"gill":[-50.2,-90.4],"bounds":[-214,-91.6,214,91.6],"width":434.4},{"hip":[34.1,42.3],"chest":[-63.5,32.2],"eye":[-56.6,-29.5],"throat":[-79.9,30.6],"mouth":[-86.5,-7.9],"head":[-126.6,-22.5],"tail":[114.7,-103.1],"foot":[-165.3,105.5],"heel":[123,89.5],"palm":[-55.6,107.4],"gill":[21.9,-115.8],"bounds":[-174.4,-119.2,174.4,119.2],"width":355.2},{"hip":[37.3,63.1],"chest":[-57.9,39.5],"eye":[-41.6,-19.8],"throat":[-74,35.7],"mouth":[-74.8,-3.6],"head":[-111.7,-25],"tail":[147.5,-61.4],"foot":[-195,60.5],"heel":[132.7,102.7],"gill":[40.7,-100.2],"palm":[-107.6,36.8],"bounds":[-198.4,-113.6,198.4,113.6],"width":403.2},{"hip":[30.5,61.5],"chest":[-63.3,33],"eye":[-44.9,-26.3],"throat":[-79.2,28.3],"mouth":[-78.3,-10.7],"head":[-114.9,-32.8],"tail":[106.6,-85.6],"foot":[-165.7,96.2],"heel":[121.8,107.8],"palm":[-122,48],"gill":[34.5,-108.6],"bounds":[-168.8,-118.4,168.8,118.4],"width":344},{"hip":[38.1,44.4],"chest":[-59.8,49.7],"eye":[-54.8,-7.8],"throat":[-76.3,50.7],"mouth":[-86.5,11.2],"head":[-125.1,-6.9],"tail":[109.5,-105.7],"foot":[-156.1,100.3],"heel":[130.4,84.5],"palm":[-61.7,102.2],"gill":[35.8,-82.2],"bounds":[-172,-114,171.6,114],"width":350.4},{"hip":[28.9,56.6],"chest":[-62.1,20],"eye":[-36,-34.4],"throat":[-77.5,13.9],"mouth":[-71.9,-25.5],"head":[-103.6,-54.1],"tail":[160.3,-45.2],"foot":[-200.2,15.9],"heel":[103.8,114.1],"palm":[-22,102.8],"gill":[53.7,-103.8],"bounds":[-203.6,-125.2,203.2,124.8],"width":413.6}],[{"hip":[32.2,41.2],"chest":[-69.6,32.7],"eye":[-63.7,-31.9],"throat":[-84.9,28.9],"mouth":[-91.7,-13.8],"head":[-130,-23.2],"tail":[109.6,-93.8],"foot":[-174.6,102.8],"heel":[119.2,89.8],"palm":[-62.5,105.2],"gill":[3.6,-116.7],"bounds":[-178.8,-118,178.4,117.6],"width":364},{"hip":[35.8,42.5],"chest":[-65.6,30.5],"eye":[-56.9,-33.6],"throat":[-80.8,26.2],"mouth":[-85.9,-16.9],"head":[-123.6,-28.4],"tail":[100.9,-98.9],"foot":[-171,104.8],"heel":[122.8,91.8],"palm":[-58.9,107.2],"gill":[10.4,-117.4],"bounds":[-173.6,-120,173.6,119.6],"width":353.6},{"hip":[29.4,40.3],"chest":[-72.6,35.4],"eye":[-69,-29.5],"throat":[-88.1,32.1],"mouth":[-96.4,-10.3],"head":[-134.9,-18.4],"tail":[118.2,-87],"foot":[-177.4,100],"heel":[116.4,87],"palm":[-65.3,102.4],"gill":[-0.3,-113.9],"bounds":[-184,-115.2,183.6,114.8],"width":374.4},{"hip":[33.8,41.6],"chest":[-68,33.1],"eye":[-62.1,-31.5],"throat":[-83.3,29.3],"mouth":[-90.1,-13.4],"head":[-128.4,-22.8],"tail":[107,-95.7],"foot":[-173,103.2],"heel":[120.8,90.2],"palm":[-60.9,105.6],"gill":[4.1,-116.9],"bounds":[-177.2,-118.4,177.2,118],"width":360.8},{"hip":[27.4,39.6],"chest":[-74.7,38.2],"eye":[-70.5,-25.3],"throat":[-90.3,35.5],"mouth":[-98.9,-7.6],"head":[-137,-17.7],"tail":[121.3,-83.4],"foot":[-173.7,100],"heel":[117,84.8],"palm":[-74.8,102.4],"gill":[-9.6,-113.1],"bounds":[-185.6,-114.8,185.2,114.8],"width":377.6},{"hip":[38.6,43.1],"chest":[-63.4,47.1],"eye":[-64.9,-17.6],"throat":[-79.1,45.2],"mouth":[-90.9,3.4],"head":[-129.9,-2],"tail":[107.6,-96.2],"foot":[-160.4,98.8],"heel":[131,83.6],"palm":[-75,101.2],"gill":[-0.1,-105.3],"bounds":[-178.8,-114,178.4,113.6],"width":364},{"hip":[46.6,52.9],"chest":[-55.2,60.4],"eye":[-58.9,-4.2],"throat":[-71,59],"mouth":[-84.2,17.7],"head":[-123.4,13.7],"tail":[95.1,-95.1],"foot":[-152.4,102.4],"heel":[130.1,89.4],"palm":[-41.7,104.8],"gill":[4.9,-92.9],"bounds":[-172.4,-117.6,172,117.2],"width":351.2},{"hip":[20.6,52.1],"chest":[-79.4,31.3],"eye":[-68.8,-34.2],"throat":[-94.1,25.7],"mouth":[-97.2,-16.5],"head":[-135.2,-26.6],"tail":[121.3,-66.3],"foot":[-176.1,107.8],"heel":[107.6,98.6],"palm":[-46.8,91.3],"gill":[-2.2,-119],"bounds":[-184,-120.4,184,120],"width":374.4},{"hip":[19.4,48.8],"chest":[-81.5,33.2],"eye":[-73.3,-32.1],"throat":[-96.6,28.4],"mouth":[-101.4,-10.2],"head":[-139.6,-23.4],"tail":[127.9,-61.7],"foot":[-178.8,109.8],"heel":[110.4,93.9],"gill":[-16.2,-122],"palm":[-144.9,51.9],"bounds":[-188,-124.4,188,124.4],"width":382.4},{"hip":[31,58.8],"chest":[-67.3,31.1],"eye":[-48.2,-30.5],"throat":[-81.6,24.4],"mouth":[-80.5,-15.4],"head":[-114.8,-36.9],"tail":[107.2,-76.9],"foot":[-174.5,93.8],"heel":[118.5,107.4],"palm":[-67.9,100],"gill":[24.5,-107.4],"bounds":[-177.2,-119.2,177.2,118.8],"width":360.8},{"hip":[33.8,53.2],"chest":[-67.1,37.6],"eye":[-53.2,-23.9],"throat":[-82.2,32.8],"mouth":[-85,-7.7],"head":[-120,-27.9],"tail":[150.2,-48.2],"foot":[-204.5,70.5],"heel":[128.8,92],"palm":[-119,81.2],"gill":[14.6,-104.5],"bounds":[-207.6,-110.8,207.2,110.8],"width":421.6},{"hip":[33,40],"chest":[-68.3,52.8],"eye":[-73.6,-10.9],"throat":[-84.1,52.3],"mouth":[-98.9,11],"head":[-138.1,7],"tail":[122.7,-85.3],"foot":[-169.5,84.8],"heel":[125.7,71.8],"palm":[-77.7,87.2],"gill":[-7.6,-98.3],"bounds":[-187.2,-99.6,187.2,99.6],"width":380.8},{"hip":[19.4,62.4],"chest":[-79.3,36.4],"eye":[-62.8,-26.7],"throat":[-93.8,30],"mouth":[-94,-9.4],"head":[-129.7,-28.4],"tail":[138.8,-36.2],"foot":[-192.6,90.7],"heel":[114,102.8],"palm":[-97.5,98.5],"gill":[20.7,-96.4],"bounds":[-195.6,-118.8,195.6,118.8],"width":397.6},{"hip":[41.4,53.6],"chest":[-60.2,43.3],"eye":[-52.1,-20.6],"throat":[-75.5,39.3],"mouth":[-81.1,-3.9],"head":[-118.8,-15.3],"tail":[142.2,-64.1],"foot":[-202.1,64.9],"heel":[140.5,77.7],"palm":[-117.7,74.3],"gill":[25.6,-97.1],"bounds":[-204.8,-108,204.4,108],"width":416},{"hip":[30.6,18.8],"chest":[-71.1,28.1],"eye":[-81.3,-37.9],"throat":[-86.8,27.1],"mouth":[-102.4,-11.9],"head":[-141.7,-9.1],"tail":[133.4,-95],"foot":[-104.8,135.2],"heel":[117,63.9],"palm":[-14,83.6],"gill":[-32.7,-135.9],"bounds":[-194.4,-138.4,194,138.4],"width":395.2},{"hip":[19.4,57.6],"chest":[-71.8,11.6],"eye":[-42.1,-46.1],"throat":[-84.6,2.4],"mouth":[-76.3,-36.3],"head":[-106.8,-62.9],"tail":[153.5,-20.4],"foot":[-202.1,34.1],"heel":[80.5,134.9],"palm":[-77.1,90.4],"gill":[45.4,-107.2],"bounds":[-205.2,-139.2,204.8,139.2],"width":416.8},{"hip":[39.8,18],"chest":[-59.6,41.4],"eye":[-69.1,-20.7],"throat":[-75.4,42.5],"mouth":[-93,5.8],"head":[-132.9,-0.6],"tail":[117.9,-114.6],"foot":[-182.6,111.4],"heel":[142.2,17.8],"palm":[-84.7,110.7],"gill":[-10.7,-112.7],"bounds":[-185.2,-129.6,185.2,129.2],"width":376.8},{"hip":[39,47.2],"chest":[-63,42.3],"eye":[-56.1,-20.7],"throat":[-78.5,39],"mouth":[-85.4,-4.5],"head":[-122.9,-16.6],"tail":[96.4,-97.5],"foot":[-155,103.6],"heel":[123.2,90.6],"palm":[-50,106],"gill":[23.9,-95.1],"bounds":[-171.6,-118.4,171.2,118.4],"width":349.6},{"hip":[25.8,50.9],"chest":[-74.5,31.8],"eye":[-59.4,-30],"throat":[-89.4,26.4],"mouth":[-91.2,-13.8],"head":[-126.2,-34.1],"tail":[108.9,-80.8],"foot":[-174.1,107.7],"heel":[114.3,97.8],"palm":[-68.1,103.1],"gill":[16.9,-105.2],"bounds":[-176.8,-120.4,176.8,120],"width":360},{"hip":[43,64.7],"chest":[-52.5,28.5],"eye":[-28.1,-31.2],"throat":[-66.2,20.6],"mouth":[-61.6,-19],"head":[-93.9,-43.3],"tail":[107.4,-76.3],"foot":[-179.1,62.9],"heel":[134.5,110.2],"palm":[-14.9,108],"gill":[50,-102.2],"bounds":[-182,-120.8,181.6,120.4],"width":370.4},{"hip":[47,50.8],"chest":[-54.7,60.1],"eye":[-61.3,-5],"throat":[-70.4,59.1],"mouth":[-85,18.6],"head":[-124.3,17.4],"tail":[97.5,-96.4],"foot":[-158.1,103.2],"heel":[140.4,88.9],"palm":[-70.3,105.6],"gill":[-4.9,-98.5],"bounds":[-174,-118.4,173.6,118],"width":354.4},{"hip":[16.2,38],"chest":[-85.9,34.9],"eye":[-80.6,-28.6],"throat":[-101.4,31.9],"mouth":[-109.3,-11.4],"head":[-147.2,-22.1],"tail":[145,-42.2],"foot":[-189.9,99.6],"heel":[106.6,82.4],"palm":[-94.1,102],"gill":[-14.8,-113.5],"bounds":[-196,-114.8,195.6,114.4],"width":398.4},{"hip":[49.4,52.4],"chest":[-52.6,56.4],"eye":[-52.9,-7.8],"throat":[-68.3,54.5],"mouth":[-79.7,12.3],"head":[-118.5,5.5],"tail":[87,-98.7],"foot":[-154.3,108.8],"heel":[139,95.8],"palm":[-57.8,111.2],"gill":[11.6,-95.2],"bounds":[-167.6,-124,167.2,123.6],"width":341.6},{"hip":[74.2,46],"chest":[-23.6,16.6],"eye":[-7.3,-47.8],"throat":[-37.8,9.7],"mouth":[-37.1,-32.6],"head":[-74.2,-46],"foot":[-106.4,97.7],"heel":[101.1,131.8],"tail":[-76.7,118.6],"palm":[-49,74.8],"gill":[67.4,-125.7],"bounds":[-122.8,-136.8,122.8,136.4],"width":280},{"hip":[101.4,38.8],"chest":[0.8,21.5],"eye":[11.2,-43.1],"throat":[-14.2,16.4],"mouth":[-18,-22.6],"head":[-55.4,-37.8],"foot":[-98.7,89.8],"heel":[93.1,87.7],"tail":[-155.2,71.6],"palm":[7.9,67.8],"gill":[71.8,-130.4],"bounds":[-158,-132.4,158,132],"width":322.4},{"hip":[104.6,34.8],"chest":[2.5,33.4],"eye":[5,-30.9],"throat":[-13.1,30.7],"mouth":[-22.4,-11.8],"head":[-61,-19.9],"foot":[-108.1,110.2],"heel":[126.8,108.8],"tail":[-156.5,-17.9],"palm":[-5.6,72.1],"gill":[64.8,-120.3],"bounds":[-158.8,-122,158.4,121.6],"width":324},{"hip":[34.2,53.2],"chest":[-65,28.9],"eye":[-52.1,-36.2],"throat":[-79.5,22.8],"mouth":[-81.1,-19.5],"head":[-118.8,-30.9],"tail":[111.9,-81.6],"foot":[-179,93.3],"heel":[111.3,108.3],"palm":[-66.1,90.5],"gill":[24.6,-113.5],"bounds":[-181.6,-123.6,181.6,123.2],"width":369.6},{"hip":[23.8,28.3],"chest":[-78.3,25.1],"eye":[-71.4,-37.3],"throat":[-93.8,22.2],"mouth":[-101.3,-17.9],"head":[-138.2,-34.4],"tail":[125.2,-88.3],"foot":[-169,115.3],"heel":[109,73.8],"palm":[-120,72.5],"gill":[-4.5,-120.6],"bounds":[-186.8,-124,186.8,124],"width":380},{"hip":[32.6,60.5],"chest":[-66.6,36.2],"eye":[-58.1,-31.2],"throat":[-81.1,30.1],"mouth":[-84.5,-10.7],"head":[-123.4,-16.7],"tail":[139.1,-52.7],"foot":[-190,-6.1],"heel":[112.1,104.6],"gill":[13.4,-114.3],"palm":[-104.3,27.5],"bounds":[-200.4,-115.2,200.4,114.8],"width":407.2},{"hip":[25.4,36.5],"chest":[-76.5,42.2],"eye":[-81.5,-23.2],"throat":[-92.3,40.6],"mouth":[-105.6,0],"head":[-144.9,-2],"tail":[135.3,-70.1],"foot":[-166.7,88.4],"heel":[102.3,75.4],"gill":[-19,-113.4],"palm":[-119.7,68.4],"bounds":[-194,-114.8,193.6,114.4],"width":394.4},{"hip":[24.6,40.8],"chest":[-77.2,48.4],"eye":[-85.7,-17.7],"throat":[-93,47],"mouth":[-107.7,7.5],"head":[-147.1,9],"tail":[144.3,-52.4],"foot":[-164.9,89.2],"heel":[101.5,76.2],"gill":[-30.2,-112.4],"palm":[-127.4,69.2],"bounds":[-198.8,-114,198.4,114],"width":404},{"hip":[32.2,52.3],"chest":[-67,28],"eye":[-48.6,-32.9],"throat":[-81.5,21.9],"mouth":[-80.3,-22.1],"head":[-115.1,-40.5],"tail":[88.1,-92.5],"foot":[-161.1,106.1],"heel":[116.2,99],"palm":[-37.9,118],"gill":[29.5,-105.5],"bounds":[-164,-123.6,164,123.2],"width":334.4},{"hip":[23.8,71.2],"chest":[-70.4,31.7],"eye":[-43.1,-26.1],"throat":[-83.8,23.4],"mouth":[-76,-19.8],"head":[-107.9,-42.8],"tail":[101.7,-63.1],"foot":[-169.4,102.6],"heel":[105.5,121.2],"palm":[-45.5,117.2],"gill":[55.3,-73.2],"bounds":[-172,-125.6,172,125.2],"width":350.4},{"hip":[31,42.7],"chest":[-71.1,43.1],"eye":[-73.2,-22.8],"throat":[-86.7,40.6],"mouth":[-98.1,-0.5],"head":[-137.3,-3.8],"tail":[120.9,-83.5],"foot":[-178.8,100],"heel":[123.9,82.8],"palm":[-72.9,102.4],"gill":[-12,-113.2],"bounds":[-186.4,-114.8,186,114.8],"width":379.2},{"hip":[36.6,42.5],"chest":[-65,32.2],"eye":[-55.8,-31],"throat":[-80.3,28.1],"mouth":[-85.4,-15.4],"head":[-122.7,-28.1],"tail":[97,-101],"foot":[-165.9,106.4],"heel":[124.2,91.2],"palm":[-56.4,108.8],"gill":[14.4,-112.4],"bounds":[-171.6,-121.6,171.2,121.2],"width":349.6},{"hip":[18.2,54],"chest":[-81,29.7],"eye":[-65,-33.2],"throat":[-95.5,23.6],"mouth":[-96.2,-15.9],"head":[-131.9,-35],"tail":[117.6,-65.7],"foot":[-177.6,104.8],"heel":[108.4,101],"palm":[-88.9,101.8],"gill":[7.6,-111.7],"bounds":[-180.8,-122.4,180.8,122],"width":368},{"hip":[19.4,39.7],"chest":[-82.7,41.9],"eye":[-84.7,-23.5],"throat":[-98.3,39.7],"mouth":[-110,-1.6],"head":[-149.2,-5.6],"tail":[147.3,-40.8],"foot":[-174.6,96.8],"heel":[106,83.8],"palm":[-58.5,103.1],"gill":[-23.1,-113.5],"bounds":[-198,-115.2,198,114.8],"width":402.4},{"hip":[22.2,39.9],"chest":[-79.6,47.4],"eye":[-89.2,-9.7],"throat":[-95.4,46.1],"mouth":[-112.9,13.9],"head":[-152.3,12.6],"tail":[154.3,-30],"foot":[-175.4,89.2],"heel":[111.6,76.2],"palm":[-92.3,91.6],"gill":[-31.7,-102.7],"bounds":[-202,-104.4,201.6,104],"width":410.4},{"hip":[28.6,40.1],"chest":[-73.2,47.6],"eye":[-95.8,4.8],"throat":[-89,46.2],"mouth":[-117.3,30.4],"head":[-156.6,32.5],"tail":[163.2,-23.1],"foot":[-186.9,80.4],"heel":[124.2,74.8],"palm":[-94.4,82.8],"gill":[-47.8,-93.3],"bounds":[-208.8,-96,208.8,95.6],"width":424},{"hip":[33.8,42.8],"chest":[-68.3,41.4],"eye":[-103,9.2],"throat":[-83.9,38.7],"mouth":[-122.8,36.2],"head":[-161.8,41.1],"tail":[169.9,-19.8],"foot":[-194.5,75.6],"heel":[131.9,71.1],"palm":[-97,78],"gill":[-58.4,-90.9],"bounds":[-216,-93.6,215.6,93.2],"width":438.4},{"hip":[34.2,44],"chest":[-67,30.2],"eye":[-58.8,-34.7],"throat":[-82.1,25.6],"mouth":[-87.2,-13.2],"head":[-125.2,-27.1],"tail":[101.8,-96.2],"foot":[-166.9,105.6],"heel":[122.5,92.3],"palm":[-58.8,108],"gill":[13.1,-116.1],"bounds":[-174,-120.4,174,120.4],"width":354.4},{"hip":[39,64.4],"chest":[-59.3,36.7],"eye":[-41.1,-25.7],"throat":[-73.6,30],"mouth":[-72.9,-9.5],"head":[-107.9,-29.8],"tail":[135.2,-58],"foot":[-196.6,59.7],"heel":[133.5,105],"gill":[34.1,-101.6],"palm":[-106.3,41.1],"bounds":[-199.6,-115.6,199.6,115.6],"width":405.6},{"hip":[31,62.8],"chest":[-65.7,30],"eye":[-45.2,-32.2],"throat":[-79.7,22.6],"mouth":[-77.3,-16.6],"head":[-111.9,-37.4],"tail":[94.9,-78.5],"foot":[-166.4,97.4],"heel":[121.5,110.1],"palm":[-121.9,51.8],"gill":[27.2,-109.7],"bounds":[-168.8,-120.8,168.8,120.4],"width":344},{"hip":[39.4,47.7],"chest":[-62.7,49.9],"eye":[-57,-11.4],"throat":[-78.3,47.8],"mouth":[-87.2,7.5],"head":[-123.9,-9.7],"tail":[97.8,-96.5],"foot":[-156.5,102],"heel":[131.2,89],"palm":[-63.8,104.4],"gill":[26.4,-82],"bounds":[-172.4,-116.8,172,116.8],"width":351.2},{"hip":[30.2,59.1],"chest":[-63.2,17.9],"eye":[-35,-39.4],"throat":[-76.5,9.4],"mouth":[-69.4,-30.1],"head":[-99.5,-57.3],"tail":[147.3,-43.4],"foot":[-202,15.7],"heel":[103.8,117.5],"palm":[-20.9,105.6],"gill":[47.1,-105],"bounds":[-205.6,-128.4,205.6,128],"width":417.6}]];
const names=["Stance","Inhale","Exhale","Blink","Ready","Brace low","Coil","Draw forefoot","Palm swipe","Throat pulse","Double palm","Crouch","Launch","Glide","Headbutt","High leap","Diving slam","Gather","Sing softly","Sing high","Land","Tail windup","Tail lift","Tail arc","Tail lash","Follow through","Backstep","Feint","Guard high","Guard low","Absorb","Flinch","Reel","Recover","Mend","Rise","Stagger","Sink","Fall","Defeat","Smile","Cheer","Triumph","Charge","Full chorus"];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Six gills fan out as the light in Solotl’s throat swells.',''],
 ['physical','Cinder Tap','swipe',1,20,100,5,1,'Solotl pounces and plants a fiery forefoot on its target.','A'],
 ['energy','Halo Flare','halo',1,-35,95,5,1,'A ring of light carries a 25% chance to inflict Burn.','H'],
 ['jab','Quick Jab','jab',0,5,100,5,.6,'A quick strike with one forefoot takes priority.','A'],
 ['slam','Surge Slam','dive',1,10,80,12,1.5,'Solotl leaps and slams down with both forefeet.','D'],
 ['breaker','Rift Breaker','pierce',1,-55,90,5,1.55,'Solotl tucks its gills and drives its forehead through Guard.','B'],
 ['spark','Signal Tap','tap',5,30,100,5,.65,'A short hop and a tap restore 30 Signal on contact.','A'],
 ['wave','Warm Current','wave',10,15,95,5,.45,'A wave of hot spring water trades power for 5 extra Signal.','W'],
 ['cleave','Razor Arc','arc',15,-15,95,30,1.15,'A pair of crossing slashes share one 30% critical chance.','AU'],
 ['dash','Flash Strike','dash',20,-20,95,5,1.1,'A low dash and a burst of fire give this strike priority.','A'],
 ['breach','Guard Split','tail',30,-25,100,5,1.05,'A sweep of the tail fin cuts through Guard.','T'],
 ['rush','Beacon Rush','beacon',40,-40,90,5,.55,'A priority hit heals the ally with the lowest HP percentage by up to 8%.','H'],
 ['special','Kindled Chorus','song',50,0,0,0,0,'Once per battle, restore up to 30% of each living ally’s max HP.',''],
 ['burst','Resonance Burst','burst',60,-55,85,10,1.45,'A blast from the throat has a 25% chance to inflict Burn.','H'],
 ['crash','Titan Crash','dive',80,-65,80,15,2.4,'Solotl dives from the top of its leap with its full weight.','D'],
 ['surge','Solar Sanctuary','surge',0,0,0,0,1.8,'Strike with Light, then restore up to 20% of Solotl’s max HP.','H'],
 ['guard','Guard','guard',0,30,0,0,0,'Solotl crouches behind a shield of light and gains 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Solotl flinches, slides back and steadies itself.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Solotl inhales as its throat begins to shine again.',''],
 ['win','Victory','win',0,0,0,0,0,'Two joyful bounds end in a call to the rest of the squad.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Solotl’s legs buckle and its gills droop as it settles.',''],
 ['role','Team Heal','party',0,-40,0,0,0,'Restore up to 15% of each living ally’s max HP before gear.','']
];


const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10 specialty','Level 15','Level 20','Level 30','Level 40 specialty','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Support role'];
const timings={8:[0,208]};
const ends=[2100,1510,1360,814,1190,1130,950,1080,1500,948,1060,1260,1550,1740,1550,3600,1325,760,1212,2400,2050,1450];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=i===16,land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3.0,20:3.1})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],7:['Energy Ripple'],11:['Pulse Rush']})[i]||[]}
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
  band(c,u=>arc(u*.84,27),29,r?gold[1]:p[0],3);
  if(r)band(c,u=>arc(u*.71,-27),26,white,2.8);
  if(d<100)star(c,...arc(.38),1-clamp(Math.abs(d)/112),19,p[0],-rot)
 })
}
function flareTrail(c,x,y,d,rot,p,r,size=1){
 const a=pulse(d,-146,-20,43,214);
 place(c,x,y,a,rot,size,()=>{
  const grad=c.createLinearGradient(-213,0,26,0);grad.addColorStop(0,p[1]+'00');grad.addColorStop(.82,p[1]+'d7');grad.addColorStop(1,white);
  for(const sign of [-1,1]){
   const f=u=>[-260+300*u,sign*(61-54*u+17*Math.sin(tau*u+d*.017))];
   band(c,f,22,grad,11);band(c,f,22,white+'bf',2.5);
   if(r)band(c,u=>[-240+263*u,sign*(10+57*(1-u)**2)],22,gold[1],2.5)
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
function shard(c,x,y,a,col,size,angle){
 place(c,x,y,a,angle,size,()=>{
  halo(c,0,0,21,col[1],'9a');
  point(c,[-8,0,0,-14,8,0,0,14],col[2]);point(c,[-7,0,0,-12,6,0,0,11],col[1]);point(c,[-5,0,0,-11,0,9],col[0])
 })
}
function transfer(c,t,x,y,p,r,gain=false){
 const dur=gain?335:451;
 if(t<0||t>dur+247)return;
 for(let j=0;j<(gain?4:7);j++){
  const u=clamp((t-j*33)/dur),h=Math.sin(Math.PI*u);
  const f=v=>[mix(772,x,v)+Math.cos(t/65+j)*8,mix(367,y,v)-(79+15*(j%3))*Math.sin(v*Math.PI)+19*Math.sin(t*.017+j)];
  const [a,b]=f(u);
  place(c,0,0,h,0,1,()=>band(c,s=>f(u-Math.min(.23,u)*(1-s)),14,(r?p[0]:gold[0])+'bd',3));
  shard(c,a,b,Math.min(1,3*h),r&&j%2?gold:p,1.08,Math.sin(t*.02+j)*.47)
 }
 gather(c,x,y,t,pulse(t,dur-32,dur+68,dur+173,dur+234),r?gold:p,.65)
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
const flame=['#fff2a6','#ff9828','#d94028'],ghostfire=['#d2fdff','#36deff','#7053e6'],aurora=['#f3f0ff','#7cfdde','#7169e0'];
// Small tongues of flame pointed along the motion.
function wisp(c,x,y,alpha,t,p,sz=1,angle=0){
 place(c,x,y,alpha,angle,sz,()=>{
  const s=5*Math.sin(t/69);
  halo(c,0,0,27,p[1]);
  for(const [k,col] of [[1,p[2]],[.84,p[1]],[.52,p[0]],[.29,white]]){
   c.save();c.scale(k,k);c.fillStyle=col;
   c.beginPath();c.moveTo(0,9);
   c.bezierCurveTo(-18,7,-15,-10,-7,-19);c.quadraticCurveTo(-9,-12,-5,-12);
   c.bezierCurveTo(-1,-24,s+2,-20,s,-33);c.bezierCurveTo(s+12,-27,5,-12,8,-11);
   c.quadraticCurveTo(10,-11,12,-17);c.bezierCurveTo(17,-3,13,8,0,9);c.fill();c.restore()
  }
 })
}
function sun(c,x,y,alpha,t,p,r,scale){
 place(c,x,y,alpha,0,scale,()=>{
  halo(c,0,0,112,gold[1]);
  for(let i=0;i<18;i++){
   let u=t/1270+i*tau/18;
   place(c,0,0,.78,u,1,()=>{
    const l=(i%3?55:77)+6*Math.sin(t*.015+i);
    point(c,[34,-9,l,0,34,5],gold[1]);
    point(c,[37,-4,l-4,0,37,3],white)
   })
  }
  let g=c.createRadialGradient(0,0,0,0,0,42);
  g.addColorStop(0,r?'#131132':'#fffef1');g.addColorStop(.82,r?'#231841':'#ffe77a');g.addColorStop(1,r?'#5c3655':'#ff9760');
  oval(c,0,0,41,41,g);oval(c,0,0,42,42,gold[1],7);oval(c,0,0,42,42,white,2.5);
  if(!r)star(c,0,0,1,32,white,.3);
  const theta=-1.6+t/1830;star(c,42*Math.cos(theta),42*Math.sin(theta),1,13,gold[0],.14)
 })
}
// A rising, pointed wave of spring water. The wake stays below the face.
function spring(c,d,p){
 if(d< -271||d>319)return;
 const u=clamp((d+241)/241),x=mix(402,758,u)+Math.max(d,0)*.29,y=475;
 place(c,x,y,pulse(d,-260,-162,65,290),0,.8+u*.2,()=>{
  const cols=['#236da4','#35deed',p[0]];
  for(let j=0;j<3;j++){
   const a=j*8;
   c.fillStyle=cols[j];c.globalAlpha*=.88;c.beginPath();
   c.moveTo(-170,24);c.bezierCurveTo(-74,19,-90,-80,20,-105+a);
   c.bezierCurveTo(64,-117+a,84,-80+a,65,-56+a);c.bezierCurveTo(52,-90+a,20,-65+a,31,-28);
   c.quadraticCurveTo(55,17,83,20);c.quadraticCurveTo(-18,33,-170,24);c.fill()
  }
  for(let j=0;j<9;j++){
   let v=(j*.169+(d+280)/436)%1;
   let dx=22-(60+randLen(j))*v,dy=-70-(64+randLen(j)/3)*Math.sin(Math.PI*v)+72*v;
   oval(c,dx,dy,1+5*(1-v),2+7*(1-v),j%2?white:p[1],0,.45)
  }
  for(let j=0;j<3;j++)band(c,v=>[-168+212*v,17+11*Math.sin(v*6+d/46+j) -j*12],27,j===0?'#b5fffc':white,3);
  wisp(c,-5,-68,1,d,p,.8,.51)
 })
}
const randLen=j=>97*random(j+91);
function flareShot(c,origin,d,p,r,id){
 if(d< -245||d>189)return;
 const rush=id===11,big=id===13;
 const u=clamp((d+226)/226),t=d+226,arc=Math.sin(Math.PI*u);
 const x=mix(origin[0],758,u)+Math.max(d,0)*.14,y=mix(origin[1],370,u)-(rush?78:big?15:37)*arc;
 const angle=Math.atan2(370-origin[1]-(rush?227:88)*Math.cos(u*Math.PI),758-origin[0]);
 place(c,x,y,pulse(d,-240,-170,34,178),angle,rush?.82:big?1.37:1,()=>{
   let grad=c.createLinearGradient(-160,0,0,0);
   grad.addColorStop(0,p[1]+'00');grad.addColorStop(1,p[1]+'ef');
   point(c,[-160,-29,-17,-14,7,0,-17,14,-160,29],grad);
   for(let s of [-1,1])band(c,v=>[-138+142*v,s*(30+7*Math.sin(v*6+4*u))],22,p[0],3);
   if(rush){
     point(c,[-67,-46,41,0,-67,46,-26,0],p[1]);point(c,[-49,-33,34,0,-49,33,-17,0],white);
     star(c,-4,0,1,18,mint[1],0)
   }else if(big){
     for(let i=0;i<3;i++)oval(c,-66+i*26,0,12+i*3,43+7*i,p[i],4);
     sun(c,0,0,1,d,p,r,.69)
   }else{
     halo(c,0,0,63,p[1]);
     oval(c,0,0,32,46,p[2],11);oval(c,0,0,32,46,p[1],7);oval(c,0,0,32,46,white,3);
     for(let j=0;j<6;j++){
      const a=j*tau/6+t*.021;
      wisp(c,32*Math.cos(a),46*Math.sin(a),1,d+j*35,p,.58,a-.35)
     }
     star(c,0,0,1,21,gold[0],t*.006)
   }
 })
}
function plus(c,x,y,amount,p,sz=1){
 place(c,x,y,amount,0,sz,()=>{
   halo(c,0,0,26,p[1]);
   for(let [thick,col] of [[1,p[2]],[.79,p[0]],[.62,white]]) {
    c.save();c.scale(thick,thick);point(c,[-5,-15,5,-15,5,-5,15,-5,15,5,5,5,5,15,-5,15,-5,5,-15,5,-15,-5,-5,-5],col);c.restore()
   }
 })
}
function dome(c,x,y,t,a,p,r,collective=false){
 if(a<=0)return;
 place(c,x,y,a,0,.74+.26*ease(t,0,346),()=>{
  let g=c.createLinearGradient(0,-181,0,0);g.addColorStop(0,p[1]+'3a');g.addColorStop(.41,p[0]+'00');g.addColorStop(1,mint[1]+'27');
  c.beginPath();c.ellipse(0,0,204,246,0,Math.PI,tau);c.ellipse(0,0,204,27,0,0,Math.PI);
  c.fillStyle=g;c.fill();
  for(const [radius,col,w] of [[202,p[1],5],[206,white,2],[220,p[0],1.4]]){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(0,0,radius,radius*1.22,0,Math.PI,tau);c.stroke()
  }
  oval(c,0,0,204,29,p[1],4);oval(c,0,0,211,32,white,1.4);
  for(let j=0;j<16;j++){
   const th=j*tau/16+t/1059;
   star(c,207*Math.cos(th),30*Math.sin(th),1,5.5,j%2?p[0]:white,0)
  }
  for(const j of collective?[-1,0,1]:[0]){
    const b=t-82*(j+1),v=ease(b,-74,302),xx=118*j,yy=-235+44*Math.abs(j)-27*v;
    oval(c,xx,yy,23,23,'#072338ac');oval(c,xx,yy,23,23,mint[1],2.7);
    plus(c,xx,yy,1,mint,1.07)
  }
  for(let i=0;i<8;i++){
    const u=((t+1900)/650+i/8)%1;
    plus(c,(i%2?1:-1)*(76+random(i+6)*95),-24-169*u,Math.sin(Math.PI*u),mint,.68)
  }
 })
}
function beacon(c,d,spot,p){
 if(d<74||d>899)return;
 const v=ease(d,74,350),trace=u=>[mix(760,spot[0],u),mix(371,spot[1],u)-129*Math.sin(u*Math.PI)];
 place(c,0,0,pulse(d,74,116,338,455),0,1,()=>{
   const f=s=>trace(v*Math.min(1,.5+s*.5));
   band(c,f,22,mint[1],8);band(c,f,22,white,3);
   star(c,...trace(v),1,16,p[0],d*.009)
 })
 const a=pulse(d,287,380,580,863);plus(c,spot[0],spot[1]-59*ease(d,288,769),a,mint,1.4)
}
function rays(c,from,t,a,p,r){
 if(a<=0)return;
 const [x,y]=from;
 const end=mix(x+35,778,ease(t,1755,2050));
 place(c,x,y,a,Math.atan2(373-y,end-x),1,()=>{
   const len=Math.hypot(373-y,end-x),width=(.63+.37*ease(t,1830,2070))*(1-.93*ease(t,2129,2390));
   for(const [size,col] of [[55,p[2]+'88'],[43,p[1]+'de'],[31,p[0]],[21,white]]){
    const w=size*width;
    point(c,[0,-w*.46,len,-w,len,w,0,w*.46],col)
   }
   for(const s of [-1,1]){
     const curve=q=>[q*len,s*(12+49*q+9*Math.sin(q*13-t*.027))*width];
     band(c,curve,37,r?gold[1]:p[1],6);band(c,curve,37,white,2)
   }
   for(let j=0;j<5;j++){
    const u=(j/5+t/291)%1;oval(c,len*u,0,6+11*u,(29+36*u)*width,j%2?p[0]:white,2.3)
   }
   star(c,len,0,1,34,p[1],.6);halo(c,len,0,66,p[1]);
 })
}
function sanctuary(c,t,origin,p,r){
 // Six wicks leave the glow and orbit in a rosette before the ray fires.
 const a=pulse(t,80,370,1895,2336);
 if(a>0){
  const gather=ease(t,263,1064),lock=ease(t,1256,1788);
  const cx=mix(origin[0],557,gather),cy=mix(origin[1],289,gather)+79*lock;
  place(c,cx,cy,a,0,1,()=>{
   let r1=12+83*gather-54*lock;
   for(let j=0;j<6;j++){
    let angle=j*tau/6+3.8*gather+1.96*lock+.0011*t;
    const arc=v=>[(r1+13*(1-v))*Math.cos(angle-1.18+v*1.18),(r1+13*(1-v))*Math.sin(angle-1.18+v*1.18)];
    band(c,arc,19,p[1],7);band(c,arc,19,p[0],2.8);
    wisp(c,...arc(1),1,t+37*j,p,.54+.61*gather-.33*lock,angle+Math.PI*.77)
   }
   sun(c,0,0,1,t,p,r,.25+1.01*gather-.49*lock);
  })
 }
 if(t>1410&&t<2360){
  const alpha=pulse(t,1411,1770,2063,2349);
  for(const s of [-1,1]){
    let mid=mix(289,368,ease(t,1256,1788));
    place(c,0,0,alpha,0,1,()=>band(c,v=>[mix(origin[0],557,v),mix(origin[1],mid,v)+s*Math.sin(v*Math.PI)*18],18,p[0],5))
  }
 }
 rays(c,[557,368],t,pulse(t,1747,1830,2201,2363),p,r);
 if(t>2230&&t<2850){
   const v=ease(t,2230,2630),at=q=>[mix(557,origin[0],q),mix(370,origin[1],q)-92*Math.sin(q*Math.PI)];
   place(c,0,0,pulse(t,2230,2280,2633,2809),0,1,()=>{
    band(c,s=>at(v*(.34+.66*s)),19,p[0],9);
    sun(c,...at(v),1,t,p,r,.61-.41*v)
   })
 }
}

// Timelines use whole, held cels. Only position and the effects clock interpolate.
// All points in the atlas are relative to the centre of its current cell.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],A=anchors[+r],end=m.end,p=r?ghostfire:flame,l=r?aurora:gold;
 const rest=ms<0||i===0||ms>=end&&i!==19&&i!==20;
 const id=rest?0:i,t=rest?((ms-(ms>=end&&i?end:0))%2100+2100)%2100:Math.min(ms,end);
 const floor=521;
 const bias=k=>A[k].hip[0]-A[0].hip[0];
 const lift=(k,dy)=>floor-A[k].bounds[3]-dy;
 const aim=(time,k,part,x,y)=>[time,x+A[k][part][0]-bias(k),Math.max(0,lift(k,y-A[k][part][1]))];
 const home=[0,300,0],back=[end,300,0];
 const cels=(...seq)=>{let v=0;for(let j=0;j<seq.length&&t>=seq[j];j+=2)v=seq[j+1];return v};
 let pos=[300,0],k=0,ghost=0;
 const path=(...seq)=>{pos=track(t,[home,...seq,back])};
 const streak=(a,b,c,d)=>ghost+=pulse(t,a,b,c,d);
 switch(id){
  case 0:
   k=cels(0,0,194,1,492,0,732,2,966,0,1105,3,1206,0,1426,1,1700,0,1850,2,2014,0);
   break;
  case 1:{
   k=cels(0,4,54,7,117,5,173,12,247,13,290,8,435,10,536,7,602,26,751,20,893,33,994,2,1113,40,1270,1,1403,0);
   const h=aim(340,8,'palm',750,403);
   path([106,279,0],[192,348,36],[259,476,75],h,[411,h[1]+11,h[2]-4],[582,436,72],[752,317,0],[916,302,0]);
   streak(152,238,339,413);break
  }
  case 2:
   k=cels(0,4,52,17,118,9,253,18,355,9,469,17,579,1,748,33,878,40,1050,0);
   path([93,292,0],[161,318,0],[283,284,0],[402,299,0],[551,291,0],[693,303,0]);break;
  case 7:
   k=cels(0,2,53,5,116,10,220,29,326,5,462,33,591,34,771,1,928,0);
   path([100,293,0],[195,332,19],[267,325,0],[393,309,0],[588,299,0]);break;
  case 11:
   k=cels(0,6,61,43,126,9,256,18,365,5,472,17,576,34,734,35,924,40,1114,0);
   path([93,301,0],[178,332,20],[293,316,0],[401,292,0],[640,297,0]);break;
  case 13:
   k=cels(0,43,75,19,129,44,243,9,382,18,463,9,654,5,847,33,1063,2,1240,1,1411,0);
   path([63,290,0],[174,335,39],[315,294,16],[472,278,0],[627,299,0]);break;
  case 3:case 5:case 6:case 9:{
   const dash=id===9,breaker=id===5,tap=id===6;
   const arm=breaker?14:dash?10:8;
   if(dash)k=cels(0,27,91,26,160,6,217,13,290,10,391,27,490,13,592,26,670,20,787,33,890,0);
   else if(breaker)k=cels(0,4,80,6,140,12,213,13,282,14,450,16,536,26,707,20,801,5,901,33,1013,0);
   else if(tap)k=cels(0,7,73,27,132,12,236,13,288,8,390,7,475,26,594,20,699,1,850,0);
   else k=cels(0,4,76,5,148,7,212,13,280,8,399,27,481,26,572,33,651,4,744,0);
   const h=aim(340,arm,breaker?'head':dash?'foot':'palm',breaker?763:742,tap?375:391);
   if(dash)path([60,328,0],[151,265,3],[218,356,23],h,[401,h[1]+13,h[2]],[533,431,50],[670,303,0],[724,294,0]);
   else if(breaker)path([76,284,0],[178,384,47],h,[417,h[1]+14,h[2]],[575,416,66],[711,295,0],[760,287,0]);
   else path([127,287,0],[210,383,tap?45:24],h,[378,h[1]+4,h[2]],[496,433,tap?61:31],[tap?594:572,300,0]);
   streak(140,237,327,389);break
  }
  case 4:case 14:{
   const crash=id===14,land=crash?920:754;
   k=crash?cels(0,11,61,12,120,15,218,13,280,16,403,20,494,11,593,15,726,26,924,20,1075,5,1210,33,1361,0):
    cels(0,5,66,12,129,15,224,13,287,16,410,20,483,11,569,26,746,20,874,33,1010,0);
   const h=aim(340,16,'foot',747,446);
   path([47,297,0],[164,454,crash?126:94],[212,504,crash?106:89],h,[410,h[1]+12,0],[478,h[1]+5,0],[land-166,435,crash?83:59],[land,312,0],[land+93,297,0]);
   streak(164,267,335,418);break
  }
  case 8:{
   k=cels(0,7,82,5,141,12,234,13,291,8,399,7,488,10,624,12,759,26,930,20,1088,5,1181,1,1320,0);
   path([74,292,0],[200,413,46],aim(340,8,'palm',751,423),[425,493,37],aim(548,10,'foot',758,346),[610,548,71],[759,413,78],[934,309,0],[1065,297,0]);
   streak(144,239,346,409);streak(449,507,553,663);break
  }
  case 10:{
   k=cels(0,21,88,22,177,23,281,24,407,25,509,23,592,22,679,26,747,20,839,33,967,0);
   const h=aim(340,24,'tail',748,418);
   path([81,293,0],[170,386,64],[248,467,79],h,[392,h[1]+10,h[2]],[517,447,85],[620,368,50],[749,314,0],[838,295,0]);
   streak(182,259,335,416);break
  }
  case 12:
   k=cels(0,1,91,17,272,18,454,19,623,44,767,19,883,18,1038,34,1143,35,1264,40,1420,0);
   path([258,294,0],[532,314,0],[689,324,43],[878,312,0],[1131,304,0]);break;
  case 15:{
   k=cels(0,4,114,17,257,6,370,43,539,18,702,9,869,19,1044,18,1181,44,1330,19,1490,43,1611,11,1710,12,1824,19,1937,44,2150,9,2275,18,2406,20,2529,17,2641,34,2811,35,3028,40,3288,1,3480,0);
   path([244,289,0],[488,280,0],[846,312,0],[1210,333,26],[1489,304,0],[1610,294,0],[1841,349,54],[2020,359,64],[2157,322,54],[2406,307,0],[2512,288,0],[2832,301,0]);break
  }
  case 16:k=cels(0,4,95,28,218,29,513,30,681,29,868,28,1016,33,1167,0);
   path([202,309,0],[495,319,0],[628,276,0],[814,295,0]);break;
  case 17:k=cels(0,31,113,32,286,36,404,33,512,5,646,4,722,0);
   path([142,262,33],[277,269,6],[410,285,0],[611,301,0]);break;
  case 18:k=cels(0,2,96,34,375,1,543,35,792,40,960,1,1100,0);break;
  case 19:
   k=cels(0,40,92,5,179,11,271,12,363,41,491,13,624,26,699,20,818,11,935,12,1074,15,1197,41,1341,26,1420,20,1513,35,1644,19,1846,40,1994,42);
   path([162,296,0],[263,305,0],[435,345,67],[691,368,0],[826,360,0],[913,350,0],[1159,299,93],[1420,286,0],[1650,301,0]);break;
  case 20:k=cels(0,31,97,32,239,36,399,33,530,36,681,37,839,38,1031,39);
   pos=track(t,[home,[185,273,16],[301,277,0],[453,305,0],[629,319,0],[833,322,0],[1077,335,0]]);break;
  case 21:k=cels(0,2,136,17,289,34,443,18,571,9,707,18,852,35,1004,40,1147,1,1274,0);break;
 }
 const a=A[k],limit=(v,u,w)=>Math.max(u,Math.min(v,w));
 const x=limit(pos[0]+bias(k),78+a.bounds[2]+ghost*47,1048+a.bounds[0]),y=limit(lift(k,pos[1]),167-a.bounds[1],floor-a.bounds[3]),bottom=y+a.bounds[3];
 const world=(key,q=1)=>[x-a[key][0]*q,y+a[key][1]];
 const surge=id===15,energy=[2,7,11,13].includes(id);
 const landTimes={1:752,4:754,5:711,6:594,8:934,9:670,10:749,14:920,15:2406,17:410,19:1420,20:1031};
 const d=t-m.land;
 function under(c,sheet){
  if(!id)return;
  if(ghost>.01)lines(c,x+10,y+49,ghost*.82,p,.86);
  if(surge){
   c.fillStyle='rgba(14,10,40,'+.5*pulse(t,110,580,2383,3210)+')';c.fillRect(-160,111,1550,520);
   const amp=pulse(t,80,442,2196,2540);
   place(c,x,510,amp,0,1,()=>{
    oval(c,0,0,202,31,p[1]+'49');oval(c,0,0,202,31,p[1],3);
    for(let i=0;i<6;i++){
     const a=i*tau/6+t*.0031;wisp(c,188*Math.cos(a),27*Math.sin(a),1,t+jitter(i),p,1.17);
    }
   })
  }
  function jitter(i){return Math.round(random(i+4)*200)}
  if(id===16||id===18||id===21||id===12)halo(c,x,390,143,id===16?p[1]:mint[1],'97');
  if(id===18)mend(c,x,386,pulse(t,81,236,761,1098),t);
  if(id===4||id===14)dust(c,739,514,t-372,p,id===14?1.33:.88);
  if(id===19)dust(c,350,518,t-699,l,.63);
  if(landTimes[id])dust(c,id===20?351:309,516,t-landTimes[id],p,id===15?1.12:id===17?.57:.73)
 }
 function over(c,sheet,q=1){
  const hot=world('throat',q),head=world('mouth',q);
  if(!id){halo(c,...hot,23+5*Math.sin(t/298),gold[1],'43');return}
  const hitPos=(j)=>id===8?(j?[758,346]:[751,423]):[({5:763,7:756,10:748,15:778})[id]||750,({1:403,2:370,4:446,6:375,7:437,10:418,11:370,13:370,14:446,15:373})[id]||391];
  if(energy){
   const start=id===7?'palm':'throat',origin=world(start,q);
   gather(c,...origin,t,pulse(t,0,78,142,254),l,id===13?.87:.56);
   if(id===7)spring(c,d,p);
   else flareShot(c,origin,d,id===2?p:l,r,id);
   if(id===11)beacon(c,d,hot,l)
  }
  if([1,3,4,5,6,8,9,10,14].includes(id)){
   const [px,py]=hitPos(0),low=id===4||id===14;
   const part=low||[9].includes(id)?'foot':id===10?'tail':id===5?'head':'palm';
   let spot=world(part,q);
   if(id===1||id===6||id===8||id===10)wisp(c,...spot,pulse(t,58,165,341,449),t,p,id===6?.67:1.04,-1.02);
   flareTrail(c,px,py,d,low?.71:id===10?-.64:id===1?-.39:0,id===6?l:p,r,[3,6].includes(id)?.45:.78);
   if([1,4,8,10,14].includes(id))crescent(c,px,py,d,low?.39:id===10?-.47:-.19,p,r,id===1?.72:.83,low?-1:1);
   if(id===8)crescent(c,758,346,d-208,.37,l,r,.85,-1);
   if(id===5||id===10)ward(c,716,392,d,l)
  }
  if(id===6||id===7)transfer(c,t-350,...hot,l,r,true);
  if(surge){
   sanctuary(c,t,hot,p,r);
   dome(c,304,515,t-2428,pulse(t,2428,2640,3020,3462),r?aurora:gold,r);
   if(t>2430)gather(c,...hot,t,pulse(t,2488,2640,2889,3157),mint,.77)
  }
  if(m.land)for(let j=0;j<m.hits.length;j++){
   const age=d-m.hits[j],sz=surge?1.38:id===14?1.09:[2,3,6,7,11].includes(id)?.58:.86;
   burst(c,...hitPos(j),age,id===11?l:p,sz)
  }
  if(id===16){ward(c,451,377,t-520,p);burst(c,454,371,t-520,p,.65)}
  if(id===12||id===21){
   const song=id===12;
   const a=pulse(t,130,338,song?969:801,song?1436:1211);
   gather(c,...hot,t,pulse(t,0,218,441,676),mint,.72);
   dome(c,305,517,t-188,a,song?l:mint,r,true);
   if(song){
    for(let j=0;j<3;j++){
      const age=(t-j*185-340)/520;
      if(age>0&&age<1)place(c,...head,1-age,-.39,1,()=>{
        const w=11+82*age;oval(c,137*age,-22*age,.42*w,w,l[0],3.5);
        star(c,163*age,-30*age,1,12,l[1],.3)
      })
    }
   }
  }
  if(id===18)gather(c,...hot,t,pulse(t,126,294,669,991),mint,.67);
  if(id===19){
   for(let j=0;j<6;j++){
    const u=clamp((t-1490-j*50)/569);
    star(c,x+Math.cos(j*.59)*148,313-50*Math.sin(j*.59)-64*u,Math.sin(Math.PI*u),13,l[0],u*.81)
   }
   star(c,...hot,pulse(t,1534,1696,1867,2127),25,l[0],.1)
  }
  if(id===20){
   const a=ease(t,612,1278);
   place(c,...hot,a,0,1,()=>halo(c,0,0,50,'#281833','cc'));
  }
 }
 return {x,y,k,radiant:r,ghost,under,over,bottom}
}

function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Solotl',radiant,reactionFX:true,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
