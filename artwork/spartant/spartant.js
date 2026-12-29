// Scanborn • Spartant. Render-only animation definitions. No damage side effects.
(() => {
'use strict';
const anchors=[[{"edge":[-144.9,33.9],"lock":[-8.6,30.3],"left":[-53.1,61.5],"right":[8.1,59],"face":[-46.2,-32],"crest":[0,-137.3],"bounds":[-143.7,-159.7,150.6,145.8],"width":325.74},{"edge":[-144.9,33.9],"lock":[-8.6,30.3],"left":[-53.1,61.5],"right":[8.1,59],"face":[-46,-32.7],"crest":[4.8,-135.9],"bounds":[-143.7,-158.1,150.6,145.8],"width":322.55},{"edge":[-144.9,33.9],"lock":[-8.6,30.3],"left":[-53.1,61.5],"right":[8.1,59],"face":[-46.5,-31.2],"crest":[-5.1,-138.5],"bounds":[-145.8,-161.3,150.6,145.8],"width":328.93},{"edge":[-149.9,49],"lock":[-115.7,44.5],"left":[-43.9,94.1],"right":[17.3,71.3],"face":[-40,-18],"crest":[-5,-127.5],"bounds":[-156,-150.6,156,145.8],"width":318.29},{"edge":[-106.4,10.9],"lock":[-72.7,18.4],"left":[-32.8,87.5],"right":[30.6,77.6],"face":[-14.5,-22],"crest":[39,-123.8],"bounds":[-115.5,-145.8,164.5,144.8],"width":335.32},{"edge":[-178.3,50.1],"lock":[-144.3,44.8],"left":[-83.6,85.6],"right":[-19.7,87.1],"face":[-62,-18.4],"crest":[-38.6,-131],"bounds":[-184.7,-155.4,147.4,145.8],"width":375.77},{"edge":[-214.3,61.3],"lock":[-177.3,61.8],"left":[-58.5,103.8],"right":[-6.5,59.6],"face":[-80.6,-11.4],"crest":[-57.3,-124],"bounds":[-220.4,-148.5,133.6,148],"width":447.09},{"edge":[-218.8,74],"lock":[-181.8,73.4],"left":[-33.7,54.9],"right":[0,21.3],"face":[-89.1,-5.1],"crest":[-69.7,-118.4],"bounds":[-224.6,-143.2,126.7,153.3],"width":455.61},{"edge":[-186,31.3],"lock":[-151.6,31.4],"left":[-85,86.1],"right":[-21.4,91.9],"face":[-57.4,-17.8],"crest":[-20.5,-126.7],"bounds":[-191.6,-149.6,146.9,145.8],"width":389.61},{"left":[-32.5,92.7],"right":[-8.3,79.7],"lock":[-70.5,31.3],"edge":[-147.3,20.6],"face":[-52,-25.3],"crest":[-9.5,-132.2],"bounds":[-150.6,-154.9,151.2,145.8],"width":316.16},{"left":[-28.8,100.8],"right":[-4.6,87.8],"lock":[-89.9,43.8],"edge":[-159.5,41],"face":[-48.4,-16.9],"crest":[-7.8,-124.5],"bounds":[-161.3,-147.4,154.4,145.8],"width":328.93},{"left":[-32,98.4],"right":[-8,84.7],"lock":[-99.1,43],"edge":[-161.5,40.4],"face":[-53.4,-18.8],"crest":[-16.5,-127.7],"bounds":[-163.4,-150.6,151.2,145.8],"width":333.19},{"left":[-26.5,101.8],"right":[-1.5,92.9],"lock":[-77.8,33.1],"edge":[-141.2,19.3],"face":[-38.3,-13.7],"crest":[-5.3,-123.9],"bounds":[-144.2,-147.4,158.1,146.9],"width":322.55},{"left":[-82.4,78.4],"right":[-18.9,86.4],"lock":[-72.3,34],"edge":[-149.4,33.6],"face":[-51.6,-25],"crest":[-9.1,-131.9],"bounds":[-151.2,-154.4,150.1,145.8],"width":315.09},{"edge":[-128.5,-8.6],"lock":[-94.9,-1.4],"left":[-44.2,80.3],"right":[18,61.7],"face":[-35.4,-31.4],"crest":[7.2,-138.2],"bounds":[-137.9,-160.7,155.4,145.8],"width":327.87},{"edge":[-99.6,11.3],"lock":[-65.8,18.2],"left":[-86.4,-32.6],"right":[-0.3,45.3],"face":[-21.7,-25.9],"crest":[30,-128.6],"bounds":[-117.1,-150.6,157.5,144.8],"width":321.48},{"edge":[-140.8,10.7],"lock":[-106.6,15.4],"right":[-14.7,39.6],"left":[-162,30.4],"face":[-51.4,-24.8],"crest":[-10.7,-132.3],"bounds":[-166.1,-154.9,151.7,143.7],"width":338.51},{"edge":[-136.1,50.2],"lock":[-101.6,48.8],"right":[-28.3,40.7],"left":[-195.6,44],"face":[-80.2,-12.5],"crest":[-58.8,-125.5],"bounds":[-196.9,-150.1,134.1,148],"width":400.26},{"edge":[-165.9,30.7],"lock":[-131.8,35.5],"left":[-139.8,59.1],"right":[-44.6,44.9],"face":[-72.7,-8.6],"crest":[-63.2,-123.2],"bounds":[-177.8,-149,138.9,145.8],"width":361.93},{"edge":[-141.3,13.5],"lock":[-107.3,18.9],"left":[-66.4,46],"right":[-88.9,57.8],"face":[-51.2,-17.5],"crest":[-18.1,-127.7],"bounds":[-152.8,-151.2,149.6,144.8],"width":311.9},{"edge":[-135.8,45.3],"lock":[-101.4,44.6],"left":[-58.1,35.7],"right":[-156.5,52.9],"face":[-77.7,-16.3],"crest":[-50.5,-128],"bounds":[-180.4,-152.2,135.2,145.8],"width":367.26},{"edge":[-153.9,7.9],"lock":[-119.7,12.2],"left":[-67.7,16.9],"right":[-131.7,36.8],"face":[-64.5,-30.7],"crest":[-14.6,-134.3],"bounds":[-161.3,-156.5,139.5,145.8],"width":328.93},{"edge":[-162.7,21.5],"lock":[-128.7,26.9],"right":[-0.5,13.5],"left":[-188.3,43.8],"face":[-67.3,-19.5],"crest":[-26.6,-127],"bounds":[-191.6,-149.6,141.6,145.8],"width":389.61},{"edge":[-134.8,53.1],"lock":[-100.4,52.1],"left":[-192.9,35.8],"right":[-151.4,71],"face":[-77.8,-9.2],"crest":[-52.5,-121.4],"bounds":[-198,-145.8,135.7,149],"width":402.38},{"edge":[-145.2,15.1],"lock":[-111.1,19.8],"left":[-168.5,27.4],"right":[-122.8,49.3],"face":[-55.8,-20.3],"crest":[-15.1,-127.9],"bounds":[-173.5,-150.6,147.4,145.8],"width":353.42},{"edge":[-109.7,-5.4],"lock":[-83.9,-28.3],"left":[-73.7,72],"right":[-12.8,91.6],"face":[-27.3,-25.8],"crest":[34.9,-122.6],"bounds":[-133.1,-144.2,154.9,145.8],"width":316.16},{"edge":[-120.2,-18.7],"lock":[-95.1,-42.3],"left":[-34.3,75.3],"right":[-9,69.7],"face":[-37.3,-44.8],"crest":[31.4,-136.9],"bounds":[-145.3,-158.6,149.6,129.3],"width":323.61},{"left":[-38.5,91.4],"right":[-17.1,70.7],"lock":[-100.3,52.7],"edge":[-161.8,66.6],"face":[-75.3,-19.9],"crest":[-73.9,-134.9],"bounds":[-181,-161.3,138.4,128.3],"width":368.32},{"left":[-37.1,121.1],"right":[-16.8,98.1],"lock":[-133.6,63.2],"edge":[-199,59.7],"face":[-78.9,9.7],"crest":[-73.4,-105.2],"bounds":[-201.2,-131.5,136.8,145.8],"width":408.77},{"left":[-29.3,102.7],"right":[-7.5,82.7],"lock":[-112.9,36.7],"edge":[-174.1,38],"face":[-64.1,-13.5],"crest":[-32.9,-124.2],"bounds":[-176.2,-148,148.5,145.8],"width":358.74},{"left":[-32.6,99.8],"right":[-11.2,79.1],"lock":[-117.1,35],"edge":[-178.3,36.8],"face":[-69,-16.3],"crest":[-37.9,-127],"bounds":[-180.4,-150.6,144.2,144.8],"width":367.26},{"left":[-28.2,100.9],"right":[-5.8,82.4],"lock":[-110.2,32.3],"edge":[-171.4,32.9],"face":[-59.7,-15.8],"crest":[-26.6,-126],"bounds":[-173.5,-149.6,151.2,145.8],"width":353.42},{"left":[-33.6,96.4],"right":[-12.9,74.2],"lock":[-119.7,34.3],"edge":[-180.8,36.7],"face":[-73.4,-19],"crest":[-44.2,-130.2],"bounds":[-182.6,-153.8,141.6,142.1],"width":371.51},{"edge":[-134.8,-21.3],"lock":[-100.5,-24.5],"left":[-36.1,81.9],"right":[27.6,77.8],"face":[-8.8,-29.4],"crest":[74.9,-108.3],"bounds":[-140.5,-130.9,174,148.5],"width":354.48},{"edge":[-129.3,70.1],"lock":[-95.1,74.5],"left":[-46,125.1],"right":[3.3,106.5],"face":[-65.7,8.7],"crest":[-60.3,-106.1],"bounds":[-171.4,-132,148,148.5],"width":349.16},{"edge":[-129.7,87.4],"lock":[-95.3,89.1],"left":[-42.3,133.4],"right":[3.7,107],"face":[-75.3,20.2],"crest":[-87.9,-94.1],"bounds":[-181,-125.6,142.1,163.4],"width":368.32},{"edge":[-141.2,-16.4],"lock":[-108.2,-6.5],"left":[-116.6,12.7],"right":[80.5,29.3],"face":[-37.9,-35.8],"crest":[22.6,-133.6],"bounds":[-152.2,-155.4,150.1,145.8],"width":317.22},{"edge":[-164.4,-2.4],"lock":[-130.7,-9.8],"left":[-110.8,17.2],"right":[90.1,41.4],"face":[-43.3,-33.8],"crest":[12,-134.6],"bounds":[-171.4,-156.5,151.7,145.8],"width":349.16},{"left":[-99.2,60.8],"right":[-35.2,54.5],"lock":[-92.8,28],"edge":[-168.6,7.5],"face":[-54.8,-19.4],"crest":[-12.2,-126.3],"bounds":[-172.5,-149,150.6,145.8],"width":351.29},{"edge":[-174.7,23.9],"lock":[-141.7,13.9],"left":[-116.9,35.2],"right":[84.6,36.7],"face":[-57.5,-24.4],"crest":[-2.3,-125.3],"bounds":[-183.1,-146.9,148,145.8],"width":372.58}],[{"edge":[-123.7,-1.5],"lock":[6.9,33],"left":[-146.4,-37.4],"right":[-81.7,94.2],"face":[-19.9,-33.9],"crest":[22.6,-121],"bounds":[-146.4,-159.1,143.2,144.8],"width":324.68},{"edge":[-123.7,-1.5],"lock":[6.9,33],"left":[-146.4,-37.4],"right":[-81.7,94.2],"face":[-19.5,-34.7],"crest":[26.8,-119.8],"bounds":[-146.4,-157.5,143.2,144.8],"width":321.48},{"edge":[-123.7,-1.5],"lock":[6.9,33],"left":[-146.4,-37.4],"right":[-81.7,94.2],"face":[-20.4,-33.2],"crest":[18.2,-122.1],"bounds":[-146.4,-161.3,143.2,144.8],"width":328.93},{"edge":[-142.7,52.8],"lock":[-100.2,47.2],"left":[-115,-19.4],"right":[-50,88.6],"face":[-14.1,-19.7],"crest":[19.2,-110.8],"bounds":[-142.6,-150.6,160.2,144.8],"width":326.8},{"edge":[-99,11.8],"lock":[-57.2,21.1],"left":[-96.7,-31.4],"right":[-38,91.2],"face":[12.1,-22],"crest":[60.6,-106],"bounds":[-104.9,-143.7,175.6,144.2],"width":357.68},{"edge":[-171.1,54.1],"lock":[-128.8,47.5],"left":[-155.6,21.6],"right":[-93,131.4],"face":[-36.7,-22],"crest":[-13.2,-116],"bounds":[-170.9,-158.1,151.2,143.7],"width":348.09},{"edge":[-207.8,63.9],"lock":[-161.8,64.5],"left":[-141.4,0.9],"right":[-71.5,83.1],"face":[-55.7,-16],"crest":[-32.2,-110.1],"bounds":[-209.2,-152.2,137.9,144.8],"width":424.74},{"edge":[-212.3,76.8],"lock":[-166.3,76.1],"left":[-103.3,-6.4],"right":[-50.6,126.9],"face":[-64.5,-10.2],"crest":[-44.3,-105],"bounds":[-213.4,-148,130.9,147.4],"width":433.26},{"edge":[-178.9,34],"lock":[-136.1,34.2],"left":[-155.3,19.9],"right":[-95.9,133.7],"face":[-31.5,-20.7],"crest":[3.3,-111.1],"bounds":[-180.4,-150.6,151.2,144.8],"width":367.26},{"left":[-132.1,56.6],"right":[-83.9,100.6],"lock":[-55,34],"edge":[-131.8,23.3],"face":[-25.9,-28],"crest":[13.6,-116.6],"bounds":[-134.1,-155.4,154.9,144.8],"width":317.22},{"left":[-128.4,64.7],"right":[-80.2,108.7],"lock":[-74.4,46.5],"edge":[-144,43.7],"face":[-22.4,-19.6],"crest":[15.5,-108.8],"bounds":[-145.8,-148,158.6,144.8],"width":323.61},{"left":[-131.8,63],"right":[-83.5,106.1],"lock":[-83.6,45.7],"edge":[-146,43.1],"face":[-27.6,-21.7],"crest":[7.3,-112.1],"bounds":[-148,-151.7,154.9,144.8],"width":316.16},{"left":[-124.8,62.4],"right":[-77.5,110.8],"lock":[-62.3,35.8],"edge":[-125.7,22],"face":[-12.5,-15.5],"crest":[19.2,-107.1],"bounds":[-128.8,-147.4,161.8,145.8],"width":330},{"left":[-151.6,11.2],"right":[-94,127],"lock":[-56.8,36.7],"edge":[-133.9,36.3],"face":[-25.5,-27.6],"crest":[14,-116.1],"bounds":[-151.2,-154.9,153.8,144.8],"width":316.16},{"edge":[-121.2,-7.7],"lock":[-79.4,1.3],"left":[-113,-35.1],"right":[-49.8,77.8],"face":[-9.2,-32.6],"crest":[30.3,-121.1],"bounds":[-127.2,-159.7,159.7,144.8],"width":325.74},{"edge":[-92.3,12.3],"lock":[-50.3,20.9],"left":[-107.5,-77],"right":[-63.4,111.2],"face":[4.8,-25.9],"crest":[51.8,-110.7],"bounds":[-108,-148.5,161.8,144.2],"width":330},{"edge":[-133.5,12.3],"lock":[-91.1,18.1],"right":[-72.1,109.6],"left":[-205.9,25.1],"face":[-25.3,-27.5],"crest":[12.6,-116.7],"bounds":[-205.5,-156,155.4,143.2],"width":417.29},{"edge":[-128.9,53.2],"lock":[-86.1,51.6],"right":[-79.3,122],"left":[-230.6,77.9],"face":[-55.3,-17.2],"crest":[-33.4,-111.6],"bounds":[-230.5,-154.4,138.4,144.8],"width":467.32},{"edge":[-158.7,32.3],"lock":[-116.3,38.2],"left":[-172.9,25.1],"right":[-117,87.6],"face":[-48,-12.4],"crest":[-36.1,-108.6],"bounds":[-173,-153.8,142.6,144.8],"width":352.35},{"edge":[-134,14.9],"lock":[-91.8,21.6],"left":[-147.3,36],"right":[-115.4,149],"face":[-25.3,-19.8],"crest":[6.3,-111.5],"bounds":[-146.9,-151.7,153.3,147.4],"width":312.97},{"edge":[-128.7,48.1],"lock":[-85.9,47.3],"left":[-134.7,4.8],"right":[-205.8,35.9],"face":[-52.5,-20.6],"crest":[-25.7,-113.8],"bounds":[-204.9,-155.4,138.9,144.8],"width":416.22},{"edge":[-146.7,9.5],"lock":[-104.2,14.9],"left":[-149.7,18.4],"right":[-182.2,-38],"face":[-38.2,-33.6],"crest":[7.4,-119.2],"bounds":[-181.5,-157,143.2,144.8],"width":369.38},{"edge":[-155.4,22.9],"lock":[-113.2,29.6],"right":[-82.8,113.8],"left":[-230.3,45.9],"face":[-41.4,-23.1],"crest":[-3.5,-112.3],"bounds":[-229.9,-151.2,145.3,144.8],"width":466.25},{"edge":[-127.7,56.1],"lock":[-84.9,54.8],"left":[-226.6,58.1],"right":[-198.8,97.3],"face":[-52.8,-13.7],"crest":[-27.6,-107.3],"bounds":[-226.2,-149,140,144.8],"width":458.8},{"edge":[-138,16.7],"lock":[-95.6,22.5],"left":[-198.2,47],"right":[-166.9,125.5],"face":[-29.8,-23.1],"crest":[8.2,-112.3],"bounds":[-198,-151.2,151.2,144.8],"width":402.38},{"edge":[-100.4,2.9],"lock":[-68.4,-25.6],"left":[-137.7,-0.9],"right":[-90.5,125.3],"face":[-0.3,-26.2],"crest":[55.3,-105.6],"bounds":[-137.3,-142.6,159.1,144.8],"width":324.68},{"edge":[-110.8,-10.3],"lock":[-79.6,-39.6],"left":[-131.5,33.3],"right":[-85.3,85.1],"face":[-10.1,-45.7],"crest":[51,-121],"bounds":[-130.9,-157.5,153.8,124],"width":321.48},{"left":[-140.4,62.1],"right":[-91.5,97.5],"lock":[-84.8,55.4],"edge":[-146.3,69.3],"face":[-51,-24.2],"crest":[-45.9,-121],"bounds":[-151.2,-168.2,142.6,129.9],"width":342.77},{"left":[-139.6,93.8],"right":[-90.8,126.7],"lock":[-118.1,65.9],"edge":[-183.5,62.4],"face":[-54.6,4.8],"crest":[-46.1,-91.7],"bounds":[-185.8,-137.9,141,146.4],"width":377.9},{"left":[-131,72.7],"right":[-82,108.9],"lock":[-97.4,39.4],"edge":[-158.6,40.7],"face":[-38.7,-17.8],"crest":[-8.7,-110],"bounds":[-160.7,-150.6,152.8,144.8],"width":327.87},{"left":[-134.5,70.5],"right":[-85.6,105.8],"lock":[-101.6,37.7],"edge":[-162.8,39.5],"face":[-43.8,-20.8],"crest":[-13.7,-112.9],"bounds":[-164.5,-153.8,148.5,143.7],"width":335.32},{"left":[-129.5,69.5],"right":[-80.6,107.4],"lock":[-94.7,35],"edge":[-155.9,35.6],"face":[-34.2,-19.8],"crest":[-2.5,-111.4],"bounds":[-157.5,-151.7,155.4,144.8],"width":321.48},{"left":[-135.9,68.5],"right":[-87,102.2],"lock":[-104.2,37],"edge":[-165.3,39.5],"face":[-48.3,-23.8],"crest":[-19.9,-116.5],"bounds":[-167.1,-157.5,145.3,137.3],"width":340.64},{"edge":[-127.6,-17.8],"lock":[-85,-21.8],"left":[-96.6,-39.1],"right":[-41.5,89.7],"face":[18.9,-28.4],"crest":[92.1,-92],"bounds":[-127.7,-129.3,179.9,145.8],"width":366.19},{"edge":[-122.1,71.7],"lock":[-79.6,77.2],"left":[-137.2,39.9],"right":[-77.4,80.4],"face":[-41.3,4.4],"crest":[-32.8,-92.1],"bounds":[-138.9,-138.4,152.2,144.8],"width":310.84},{"edge":[-122.5,89.6],"lock":[-79.8,91.8],"left":[-137.8,54.4],"right":[-78.5,84.3],"face":[-52,14.8],"crest":[-58.7,-81.9],"bounds":[-150.1,-132.5,146.4,158.6],"width":323.61},{"edge":[-133.7,-16.1],"lock":[-92.7,-3.8],"left":[-125.8,-91.2],"right":[54.1,-93.2],"face":[-11,-36.8],"crest":[43.3,-117.1],"bounds":[-141.6,-153.8,154.4,144.8],"width":315.09},{"edge":[-157,2.1],"lock":[-115.2,-7.1],"left":[-126.1,-57.6],"right":[-43.5,7.6],"face":[-16.6,-35.5],"crest":[33.4,-118.6],"bounds":[-156.5,-156,157,144.8],"width":320.42},{"left":[-161.2,43.6],"right":[-86.7,106.4],"lock":[-77.3,30.7],"edge":[-153.1,10.2],"face":[-28.7,-22.5],"crest":[10.8,-111],"bounds":[-160.7,-150.1,154.4,144.8],"width":327.87},{"edge":[-167.2,29],"lock":[-126.2,16.6],"left":[-136.4,-37.6],"right":[-51.3,10.8],"face":[-31,-27.7],"crest":[18.9,-110.7],"bounds":[-166.6,-148,152.2,144.8],"width":339.58}]];
const names=['Ready','Watch','Breathe','Brace','Load bash','Step','Bash','Drive','Rebound','Close','Latch','Wall','Absorb','Part','Open','Draw','First swing','First contact','Reverse','Second swing','Second contact','Finish','Reach','Thrust','Pull back','High guard','Leap','Descent','Crush','Strut','Stride','Run','Vault','Jolt','Kneel','Exhausted','Salute','Spread','Pulse','Roar'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'Spartant shifts its weight behind the two shields.',''],
 ['physical','Shield Bash','bash',1,20,100,5,1,'A step forward drives the rim of one shield into the target.','S'],
 ['energy','Chitin Pulse','pulse',1,-35,95,5,1,'A pulse from the shields has a 25% chance to inflict Armour Break.','P'],
 ['jab','Quick Jab','combo',0,5,100,5,.60,'A quick pincer jab or sword thrust takes priority.','L'],
 ['slam','Surge Slam','leap',1,10,80,12,1.5,'A jumping shield slam lands late in the turn.','D'],
 ['breaker','Rift Breaker','combo',1,-55,90,5,1.55,'Both lower arms thrust through the target’s defences.','B'],
 ['spark','Signal Tap','bash',5,30,100,5,.65,'A glancing hit with the shield rim restores 30 Signal.','S'],
 ['wave','Energy Ripple','pulse',10,10,95,5,.55,'A ripple from the shells restores 10 Signal.','P'],
 ['cleave','Twin Shear','combo',15,-15,100,20,1.20,'Standard snaps both pincers in turn. Radiant crosses two sword cuts.','LR'],
 ['dash','Flash Strike','bash',20,-20,95,5,1.10,'A low shield charge takes priority.','U'],
 ['breach','Guard Split','combo',30,-25,100,5,1.05,'Paired pincers or twin blades prise open the target’s guard.','B'],
 ['rush','Pulse Rush','pulse',40,-40,90,5,.85,'Two quick pulses of sound take priority.','PP'],
 ['special','Shield Lock','wall',50,0,0,0,0,'Locks the shields, restores 20% of maximum HP and guards the next hit.',''],
 ['burst','Breach Call','pulse',60,-55,85,10,1.23,'Drains up to 12 enemy Signal and can inflict Armour Break.','P'],
 ['crash','Titan Crash','leap',80,-65,80,15,2.4,'Spartant charges behind both shields and slams them down.','D'],
 ['surge','Phalanx Rush','surge',0,0,0,0,2,'A shield charge, two quick cuts and a guard against the next hit.','SLR'],
 ['guard','Guard','wall',0,30,0,0,0,'Spartant interlocks its shields to brace for the incoming hit.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'Spartant staggers back and regains its footing.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Spartant recovers HP and raises its guard.',''],
 ['win','Victory','win',0,0,0,0,0,'Spartant opens its shields and raises a salute.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'Its shields drop as Spartant sinks to one knee.',''],
 ['role','Fortify','wall',0,-40,0,0,0,'Spartant guards and recovers 15 Signal after paying the cost.','']
];

const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30','Level 40','Level 50 • Once per battle','Level 60 specialty','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Tank role'];
const timings={8:[0,225],11:[0,210],15:[0,260,490]};
const ends=[2100,1270,1360,814,1190,1130,950,1080,1500,948,1060,1260,995,1430,1550,3600,1325,760,1212,2400,2312,1190];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=[12,16,21].includes(i),land=chain?(i===15?2050:340):0;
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
function slash(c,x,y,t,p,side,r,weight=1){
 if(t< -124||t>300)return;
 const d=ease(t,-115,49),z=ease(t,0,300),a=pulse(t,-124,-47,56,300);
 place(c,x-137*(1-d)+17*z,y+(1-d)*side*55,a,side*(r?.83:.68),weight,()=>{
   function curve(off,w,h,col){
    c.beginPath();c.moveTo(off-82,-h);c.bezierCurveTo(off+74,-.46*h,off+54,.57*h,off-95,h);
    c.bezierCurveTo(off+34-w,.43*h,off+56-w,-.57*h,off-82,-h);c.fillStyle=col;c.fill()
   }
   if(r){
    curve(1,23,153,red[2]+'99');curve(3,10,154,amber[1]);curve(-1,-10,149,white);
    curve(-46,-15,111,steel[1]+'cd')
   }else{
    for(let j of [-1,1]){
      let off=(1-ease(t,-117,60))*33*j;
      curve(off+15*j,8,103,j<0?p[2]:p[1]);curve(off+13*j,-9,108,p[0])
    }
   }
 });
 if(t>=0)burst(c,x,y,t,p,.65*weight)
}
function latch(c,x,y,t,p,n=1){
 if(t< -53||t>486)return;
 let u=clamp(t/486);
 place(c,x,y,pulse(t,-53,1,111,470),0,n,()=>{
   halo(c,0,0,83,p[1]);
   const h=12+ease(t,-49,70)*66;
   point(c,[0,-h,-5,-11,-26,0,-5,9,0,h,5,9,26,0,5,-11],p[1]);point(c,[0,-h,3,-5,22,0,3,6,0,h,-3,6,-22,0,-3,-6],white);
   for(let j=0;j<8;j++){let z=j*.786+.3,b=19+69*(1-(1-u)**3);star(c,cos(z)*b,sin(z)*b,1,8*(1-u),p[j%2],z+3*u)}
 })
}
function crest(c,x,y,t,col,n){
 place(c,x,y,pulse(t,-96,92,445,613),0,n,()=>{
  const e=1-ease(t,270,613);
  let path=[0,-99,80,-59,73,18,47,65,0,99,-47,65,-73,18,-80,-59];
  point(c,path,col[1]+'15');point(c,path,col[0]+'c9',2.8);
  for(let j=0;j<2;j++)place(c,0,-43+24*j,1,0,e,()=>point(c,[-27,-13,0,0,27,-13,0,10],col[0]))
 })
}
function wave(c,x,y,t,p,n,kind){
 if(t< -175||t>305)return;
 let f=ease(t,-175,0),u=clamp(t/305),b=1-(1-u)**2;
 const dx=mix(x,751,f)+76*b,dy=mix(y,358,f);
 place(c,dx,dy,pulse(t,-176,-121,40,289),0,n*(.63+.37*f),()=>{
  const h=61+41*b;
  for(let j=2;j>=0;j--){
    let d=-j*29;
    c.beginPath();c.moveTo(d-24,-h);c.quadraticCurveTo(d+51,0,d-24,h);c.quadraticCurveTo(d+22,0,d-24,-h);
    c.fillStyle=[white,p[1],p[2]+'ad'][j];c.fill();
    if(j===1)oval(c,d-21,0,19,78,p[0],1.6);
  }
  if(kind===13||kind===2){
    point(c,[-53,-32,24,0,-53,32,-23,0],p[1]+'cc');
    point(c,[-24,-14,19,0,-24,14,0,0],p[0])
  }
 });
 if(t>=0)burst(c,752,357,t,p,n*.82);
 if(kind===13&&t>=0){
   for(let j=0;j<7;j++){
    const z=clamp((t-j*11)/236),dy=sin(z*PI+j)*51;
    star(c,mix(772,x,z),mix(357,y,z)+dy,sin(z*PI),10,p[1],j+z)
   }
 }
}
function spear(c,x,y,t,p,n=1){
 place(c,x,y,pulse(t,-110,-25,28,192),0,n*ease(t,-110,-12),()=>{
  point(c,[-151,-23,-77,-22,-112,-49,25,-3,52,0,-94,42,-73,21,-154,30,-19,0],p[1]+'d5');
  point(c,[-135,-27,46,0,-131,28,-16,0],white)
 })
}

// A move has one gameplay result. Multiple impacts inside a combination are presentation only.
function sample(i,ms,radiant=false){
 const r=radiant,m=moves[i],t=ms-m.land,a=anchors[+r],p=r?amber:jade,v=r?steel:amber;
 const under=[],above=[];
 let x=300,y=378,k=0,ghost=0,lift=0;
 const pt=(part,s=1,j=k)=>[x-a[j][part][0]*s,y+a[j][part][1]];
 function choose(keys,clock=ms){k=0;for(let [stamp,j] of keys)if(clock>=stamp)k=j}
 function course(keys,clock=ms){[x,lift]=track(clock,keys.map(([f,h,w=0])=>[f,h,w]))}
 const reach=(j,part='edge',to=729)=>to+a[j][part][0];
 function gleam(where,f,col=p,n=13){
  if(f<.01)return;
  above.push((c,sheet,s)=>{const [ax,ay]=pt(where,s);place(c,ax,ay,f,0,1,()=>{halo(c,0,0,n*2,col[1]);star(c,0,0,1,n,col[0],ms/304)})})
 }
 function run(f,z=1){
  ghost=Math.max(ghost,f*.58);
  under.push(c=>lines(c,x-19,y,.63*f,p,z))
 }
 function snap(time,n=1){
   above.push((c,im,s)=>{if(k>=9&&k<=13||k>=27&&k<=32)latch(c,...pt('lock',s),ms-time,p,n)})
 }
 function chips(loc,when,n=1,dir=1){under.push(c=>dust(c,loc,ms-when,p,n,dir))}
 function strike(d,hand,z,n=1){
   const dest=hand===0?741:754,side=hand===0?-1:1;
   above.push(c=>{
     slash(c,dest,Math.min(z,411),d,r?steel:jade,side,r,n*(r?.91:1));
     if(!r&&d> -55&&d<124){
      const q=ease(d,-55,12);
      place(c,dest,z,pulse(d,-55,-6,52,124),side*.44,n,()=>{
       for(let j of [-1,1]){
        const cy=j*(49-38*q);
        point(c,[-43,cy+j*32,-25,cy+j*3,18,cy-j*14,41,cy-j*8,9,cy-j*6,-18,cy+j*17],p[0])
       }
      })
     }
   })
 }
 if(ms<0||!i){
  choose([[340,1],[827,0],[1283,2],[1670,0]],ms%2100);
  if(ms>=0){gleam('edge',pulse(ms,390,661,742,955),p,9);gleam('left',pulse(ms,1186,1431,1510,1717),v,r?11:7)}
 }else if(m.kind==='bash'){
  const dash=i===9,tap=i===6,hit=dash?30:tap?8:6,dx=reach(hit),dy=378+a[hit].edge[1];
  choose(dash?[[24,3],[77,9],[135,11],[177,29],[228,32],[268,31],[308,30],[432,29],[497,13],[570,5],[675,3],[836,0]]:
    tap?[[29,1],[103,4],[182,3],[267,5],[323,8],[414,5],[516,3],[708,1],[834,0]]:
    [[21,3],[85,4],[185,5],[252,8],[314,6],[431,7],[523,8],[643,5],[771,3],[941,1],[1110,0]]);
  course([[0,300],[124,dash?293:277],[199,339,3],[295,dx-37,6],[340,dx,0],[395,dx+13],[500,dx-14],[639,427,9],[795,321,0],[884,300]],tap?ms<340?ms:340+(ms-340)*1.14:ms);
  run(pulse(t,-193,-77,-22,94)*(dash?1:.67),dash?1.28:.87);chips(282,172,.73);chips(dx-28,341,.68);
  gleam('edge',pulse(ms,175,291,346,449),p,14);
  above.push(c=>{contact(c,729,dy,t,p,tap?.75:.94,dash?-.22:.13)});
  if(dash)snap(129,.79)
 }else if(m.kind==='combo'){
  const twin=i===8,jab=i===3,breaker=i===5,first=reach(17,'left',741),second=reach(20,'right',754);
  if(twin){
   choose([[22,14],[96,15],[221,16],[309,17],[406,18],[466,19],[542,20],[628,21],[737,19],[838,14],[994,3],[1192,1],[1350,0]]);
   course([[0,300],[115,280],[210,390,10],[340,first],[389,first+4],[469,first-26,4],[565,second],[622,second+3],[718,second-44,6],[913,411,14],[1128,309],[1264,300]]);
   run(Math.max(pulse(t,-176,-84,-27,63),pulse(t,119,182,218,287))*.69);
   gleam('left',pulse(t,-231,-129,-18,82),v);gleam('right',pulse(t,51,127,229,325),v);
   strike(t,0,378+a[17].left[1],1);strike(t-225,1,378+a[20].right[1],1.03);
   chips(293,152,.61);chips(second-25,574,.65);
  }else{
   const idx=jab?22:23,dx=reach(idx,'left',jab?737:757),dy=378+a[idx].left[1];
   choose(jab?[[53,3],[155,14],[229,16],[298,22],[414,16],[471,14],[608,1],[702,0]]:
    [[31,14],[117,15],[212,19],[276,16],[322,23],[439,breaker?18:24],[546,14],[677,3],[835,1],[931,0]]);
   course([[0,300],[144,284],[235,401,7],[340,dx],[404,dx+2],[550,453,9],[734,302],[831,300]],jab&&ms>340?340+(ms-340)*1.29:ms);
   run(pulse(t,-171,-63,-7,83)*.83);chips(310,195,.66);
   gleam('left',pulse(t,-178,-66,-4,63),v);if(!jab)gleam('right',pulse(t,-158,-59,10,70),v);
   above.push(c=>{
     spear(c,jab?737:757,dy,t,v,jab?.65:1);
     if(!jab)spear(c,728,378+a[23].right[1],t-14,p,.77);
     contact(c,747,dy,t,p,jab?.61:.89);
     if(!jab&&!breaker)for(let j=0;j<2;j++)slash(c,757,dy-20,t-45,p,j?1:-1,r,.8)
   })
  }
 }else if(m.kind==='wall'){
  const heal=i===12,role=i===21,join=heal?280:role?295:205,receive=role?675:520;
  choose(heal?[[18,3],[90,9],[192,38],[234,10],[275,11],[810,10],[853,13],[915,3],[984,0]]:
   [[27,3],[join-142,9],[join-57,10],[join-4,11],[receive-12,12],[receive+158,11],[role?952:875,10],[role?990:956,13],[role?1063:1058,3],[role?1154:1163,0]]);
  x+=15*pulse(ms,0,join,join+147,heal?925:1087);
  if(!heal)x-=21*pulse(ms,receive-3,receive+67,receive+126,receive+296);
  snap(join,1);
  if(heal||role)above.push((c,im,s)=>{
    const [u,w]=pt('lock',s);crest(c,u,w,ms-join,p,1.08);
    if(heal)mend(c,x+44,y-15,pulse(ms,209,367,653,907),ms-129)
  });
  if(!heal){
   chips(257,receive,.7);above.push(c=>contact(c,449,392,ms-receive,v,.76))
  }
 }else if(m.kind==='pulse'){
  const double=i===11,big=i===13;
  choose([[19,14],[72,9],[128,10],[160,11],[249,38],[332,39],[437,double?9:37],[484,double?11:14],[543,double?39:3],[696,double?37:1],[791,1],[990,0]]);
  course([[0,300],[121,281],[228,313],[336,299],[479,318],[648,306],[939,300]]);
  snap(165,.83);if(double)snap(475,.69);
  above.push((c,im,s)=>{
   let [u,w]=pt(big?'face':'lock',s);
   if(!big){u=x+81;w=y+10}
   gather(c,u,w,ms,pulse(ms,31,134,209,354),p,big?1.03:.62);
   m.hits.forEach((h,j)=>wave(c,u,w,t-h,j?v:p,big?1.39:double?.75:i===7?.69:1,i))
  })
 }else if(m.kind==='leap'){
  const crash=i===14,dx=reach(28,'edge',749);
  choose(crash?[[11,3],[53,9],[90,10],[125,11],[182,30],[238,32],[280,27],[333,28],[537,12],[697,11],[781,13],[893,3],[1088,1],[1289,0]]:
   [[27,3],[104,25],[158,26],[256,27],[324,28],[467,12],[605,13],[773,3],[992,0]]);
  course([[0,300],[99,284],[178,351,crash?6:34],[235,448,crash?23:56],[288,dx-54,crash?15:34],[340,dx],[424,dx+1],[574,dx-35],[814,377,11],[1060,300]]);
  run(pulse(t,-197,-64,-20,73)*.73);chips(297,132,.78);
  if(crash)snap(130,.7);
  under.push(c=>{shock(c,730,t,p,crash?1.18:.88);dust(c,735,t,v,1.03,-1)});
  above.push(c=>contact(c,749,435,t,p,crash?1.19:.99,.22))
 }else if(i===15){
  const dx=reach(30,'edge',735),first=reach(17,'left',741),second=reach(20,'right',754);
  choose([[60,1],[217,14],[395,3],[481,9],[591,38],[636,10],[676,11],[1239,12],[1412,11],[1510,29],[1588,32],[1647,30],[1718,31],[1781,29],[1857,32],[1934,31],[2015,30],[2131,13],[2196,15],[2254,16],[2294,17],[2391,18],[2467,19],[2510,20],[2606,21],[2713,14],[2764,9],[2837,10],[2874,11],[3144,12],[3240,13],[3366,3],[3480,1],[3559,0]]);
  course([[0,300],[381,293],[686,315],[1287,273],[1511,277],[1653,331,9],[1787,403],[1880,457,8],[2050,dx],[2108,dx+13],[2192,first-32],[2310,first],[2370,first+2],[2452,first-22,6],[2540,second],[2612,second+3],[2772,454,16],[2880,311],[3072,297],[3381,300]]);
  snap(680,1.14);snap(2880,1.12);
  const charge=pulse(ms,195,834,1450,1780);
  under.push(c=>{
   place(c,x,507,charge,0,1,()=>{
     for(let j=0;j<3;j++){
       const q=(ms/850+j/3)%1;
       oval(c,0,0,81+89*q,10+25*q,p[1],3*(1-q))
     }
     for(let j=0;j<16;j++){
       const q=(ms/880+j/16)%1,b=(j%2?1:-1)*(76+random(j+41)*67);
       place(c,b*(1-q*.34),-q*276,sin(q*PI),0,1,()=>point(c,[-4,0,0,-27,3,0,0,10],p[j%2]))
     }
   })
  });
  run(pulse(ms,1472,1755,2005,2160),1.21);
  for(let [u,w]of [[273,1503],[319,1647],[385,1781],[473,1934],[539,2050],[296,2884]])chips(u,w,.91);
  above.push((c,sh,s)=>{
   let [u,w]=pt('lock',s);
   if(ms>665&&ms<1505)crest(c,u,w,(ms-700)*.76,p,1.12);
   if(ms>=2860&&ms<3240)crest(c,u,w,(ms-2870)*1.67,p,.97);
   if(ms>1550&&ms<2100)place(c,u,w,pulse(ms,1550,1818,2028,2100),0,1,()=>{
    for(let j=0;j<3;j++){
     const dx=-71*j;
     point(c,[dx-45,-68,dx+23,0,dx-45,68,dx+5,0],p[0]+'cc')
    }
   });
   contact(c,735,414,t,p,1.08);shock(c,731,t,p,1.06)
  });
  strike(t-260,0,378+a[17].left[1],1.03);strike(t-490,1,378+a[20].right[1],1.08);
  gleam('left',pulse(ms,2216,2274,2343,2380),v,14);gleam('right',pulse(ms,2428,2499,2568,2640),v,14)
 }else if(i===17){
  choose([[0,33],[187,4],[292,3],[506,1],[650,0]]);
  x-=34*pulse(ms,0,62,161,407);lift=11*pulse(ms,0,61,74,173);chips(270,170,.63)
 }else if(i===18){
  choose([[50,3],[198,14],[413,37],[710,14],[889,2],[1041,0]]);
  above.push(c=>mend(c,x,y,pulse(ms,19,254,708,1068),ms));
  gleam('face',pulse(ms,168,478,530,808),mint)
 }else if(i===19){
  choose([[66,1],[225,3],[363,37],[513,36],[1117,39],[1390,37],[1762,14],[1994,1],[2180,0]]);
  gleam('left',pulse(ms,545,799,993,1081),v,14);gleam('right',pulse(ms,588,883,984,1113),v,14);
  above.push(c=>{for(let j=0;j<9;j++){
    star(c,x+(j%2?1:-1)*(85+random(j)*81),y+7-random(j+57)*124,pulse(ms,407+j*82,596+j*82,739+j*82,1056+j*82),10,p[0],j+ms/477)
  }})
 }else if(i===20){
  choose([[0,33],[157,4],[326,34],[576,35]]);
  x-=43*pulse(ms,0,92,246,671);
  chips(248,365,.67);under.push(c=>shock(c,346,ms-541,p,.53))
 }
 y=Math.min(378.4,524-a[k].bounds[3])-lift;
 y=Math.max(y,154-a[k].bounds[1]);
 function draw(list){return(g,sheet,sx=1)=>{g.save();for(const f of list)f(g,sheet,sx);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(under),over:draw(above)}
}

function localScale(g){
 const {a,d}=g.getTransform();
 return Math.abs(d/a)||1;
}
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Spartant',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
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
