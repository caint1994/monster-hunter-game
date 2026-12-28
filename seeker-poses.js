/* Seeker command stills. Each pose is assembled in one pass from matching
   illustrated cels. No interpolation, rigging or changes to the saved look. */
(function(root){
"use strict";
// Jacket, body type, pose. Each record contains the crop, neck, scanner,
// belt and two palm centres in the original illustration.
const bodies=[
  [
    [
      [109,5,288,255,247,8,377,198,256,247,369,230,165,229],
      [580,5,287,245,703,8,779,139,713,247,760,174,716,118],
      [1088,5,287,245,1211,8,1289,148,1216,247,1269,181,1236,136],
      [100,264,299,232,246,267,319,389,238,493,280,382,131,455],
      [539,264,432,232,681,267,873,320,676,493,907,341,570,455],
      [1038,264,472,232,1188,267,1410,321,1175,493,1445,341,1069,455]
    ],
    [
      [136,518,243,243,246,521,358,703,254,754,353,734,182,732],
      [598,518,247,239,700,521,769,645,709,754,755,679,716,624],
      [1109,518,249,239,1209,521,1287,652,1222,754,1267,686,1233,643],
      [117,775,251,236,241,778,306,893,245,1008,270,879,146,973],
      [544,774,405,237,671,777,857,830,676,1008,892,847,571,973],
      [1050,774,435,237,1185,777,1391,829,1181,1008,1420,847,1077,975]
    ]
  ],
  [
    [
      [94,6,288,253,234,9,362,198,247,245,356,230,148,227],
      [563,6,283,247,687,9,763,140,692,246,747,175,702,114],
      [1075,6,283,247,1198,9,1275,145,1204,246,1255,180,1218,134],
      [85,263,293,240,224,266,299,390,226,495,259,381,116,454],
      [522,263,435,240,652,266,858,319,657,495,892,339,554,454],
      [1035,263,458,240,1165,266,1393,319,1169,495,1427,339,1066,454]
    ],
    [
      [115,516,255,248,236,519,348,703,242,758,344,736,162,733],
      [565,516,261,246,688,519,755,648,681,754,741,681,696,618],
      [1077,517,263,245,1200,520,1271,651,1194,754,1255,683,1215,641],
      [102,776,254,238,222,779,287,892,230,1005,252,879,131,967],
      [524,776,410,238,650,779,842,830,650,1005,873,849,554,967],
      [1036,776,439,238,1162,779,1379,829,1163,1005,1412,848,1066,967]
    ]
  ],
  [
    [
      [102,4,295,256,237,7,375,198,246,248,369,230,159,228],
      [567,4,288,247,697,7,772,139,701,248,754,174,723,119],
      [1054,4,289,247,1185,7,1260,148,1193,248,1240,184,1209,138],
      [91,262,297,241,238,265,314,391,236,499,274,380,123,457],
      [521,262,448,241,668,265,869,319,664,499,904,340,552,457],
      [1000,262,481,241,1152,265,1382,320,1142,499,1415,340,1031,460]
    ],
    [
      [124,517,255,245,242,520,357,703,251,757,353,734,171,733],
      [583,517,253,244,698,520,765,645,704,757,749,677,714,622],
      [1075,517,264,244,1189,520,1266,651,1199,757,1248,685,1216,644],
      [102,774,255,241,232,777,297,893,231,1011,264,880,132,969],
      [525,774,425,241,662,777,856,829,659,1011,888,849,555,970],
      [1014,774,454,241,1154,777,1371,829,1150,1011,1406,848,1045,974]
    ]
  ],
  [
    [
      [109,5,289,255,247,8,377,198,252,250,370,231,165,228],
      [578,5,290,249,701,8,779,138,709,251,761,174,723,118],
      [1065,5,285,249,1185,8,1260,148,1193,251,1240,183,1208,135],
      [99,262,300,239,243,265,318,390,244,498,278,380,130,456],
      [538,262,432,239,677,265,871,320,678,498,906,339,569,457],
      [1035,262,474,239,1170,265,1410,320,1173,498,1444,339,1067,460]
    ],
    [
      [133,517,246,245,246,520,357,703,257,757,354,735,181,734],
      [593,517,250,244,700,520,770,645,714,757,754,678,713,622],
      [1104,517,252,244,1207,520,1287,651,1220,757,1268,685,1238,644],
      [115,773,248,239,240,776,306,893,246,1009,272,880,145,969],
      [543,774,405,238,669,777,857,830,673,1009,888,849,573,970],
      [1048,774,434,238,1171,777,1390,829,1176,1009,1421,849,1079,975]
    ]
  ],
  [
    [
      [108,5,289,254,245,8,377,198,254,247,370,230,164,228],
      [575,4,291,246,700,7,779,139,712,247,760,174,720,116],
      [1058,5,290,245,1181,8,1258,147,1189,247,1238,183,1207,136],
      [99,262,300,236,243,265,319,390,241,494,278,380,129,456],
      [537,262,437,236,679,265,872,320,678,495,907,339,567,459],
      [1007,262,476,236,1156,265,1381,320,1150,495,1415,339,1037,461]
    ],
    [
      [134,516,246,245,247,519,358,702,260,754,355,734,180,733],
      [592,516,253,241,700,519,770,644,710,754,754,677,712,622],
      [1076,516,252,241,1182,519,1256,651,1193,754,1236,685,1207,641],
      [117,773,251,238,240,776,306,892,250,1008,272,879,147,967],
      [544,773,408,238,671,776,858,829,675,1008,890,848,574,968],
      [1019,773,437,238,1153,776,1359,829,1154,1008,1393,847,1049,972]
    ]
  ],
  [
    [
      [111,5,287,255,247,8,377,198,251,247,370,231,165,228],
      [576,5,287,246,703,8,779,138,712,248,761,173,724,116],
      [1087,5,286,247,1210,8,1288,146,1218,249,1268,183,1241,134],
      [99,263,290,235,245,266,318,388,242,495,278,380,129,457],
      [538,263,434,235,681,266,873,320,677,495,906,340,568,458],
      [1037,263,474,236,1185,266,1410,320,1181,496,1444,340,1068,460]
    ],
    [
      [137,518,243,244,247,521,358,702,244,754,354,734,182,732],
      [595,517,249,241,701,520,769,644,710,755,754,677,719,622],
      [1104,517,251,242,1209,520,1286,651,1217,755,1268,685,1242,640],
      [116,774,244,237,241,777,306,893,244,1008,272,880,147,968],
      [543,774,407,236,671,777,857,830,674,1007,888,849,573,972],
      [1049,774,436,237,1180,777,1390,829,1182,1007,1423,848,1079,974]
    ]
  ]
];
// Body type, haircut, expression. Crop, neck joint and crown height.
// Hair beyond the crown (e.g. a ponytail) is included in the crop.
const faces=[
  [
    [[17,1,341,345,177,328,285],[387,1,333,344,528,333,289],[734,6,338,339,912,329,283],[1099,5,339,341,1280,324,283]],
    [[43,372,301,318,179,669,286],[409,368,301,319,528,675,290],[752,377,310,312,915,669,278],[1119,372,313,318,1280,666,278]],
    [[49,729,287,327,178,1037,287],[421,733,278,321,527,1040,288],[759,735,294,317,917,1033,281],[1119,735,295,320,1277,1031,281]],
    [[32,2,328,325,182,310,286],[392,4,323,326,535,318,295],[743,0,335,325,909,309,285],[1104,0,335,326,1271,309,285]],
    [[51,362,288,314,180,662,287],[415,358,284,322,534,668,297],[757,358,291,319,908,663,292],[1118,358,289,320,1270,663,292]],
    [[28,718,327,368,182,1019,286],[384,723,325,343,533,1032,296],[742,719,326,365,911,1019,285],[1104,718,329,366,1273,1019,285]]
  ],
  [
    [[32,5,310,342,175,283,270],[384,5,313,342,525,295,281],[736,5,319,344,909,284,270],[1096,6,320,343,1267,283,270]],
    [[37,362,295,293,175,642,272],[393,365,301,301,521,657,283],[739,364,313,294,907,647,274],[1102,364,313,298,1268,647,274]],
    [[31,670,307,405,175,945,267],[397,670,294,408,526,959,280],[737,669,316,410,910,949,271],[1097,669,319,413,1270,949,271]],
    [[28,2,324,362,214,296,232],[385,4,323,360,560,309,244],[735,6,331,353,942,301,237],[1094,6,332,356,1302,299,237]],
    [[63,367,266,362,189,610,235],[421,367,262,364,534,627,251],[775,367,271,364,921,617,242],[1136,370,272,362,1283,619,242]],
    [[47,735,292,289,193,1014,269],[400,736,294,310,530,1033,288],[757,736,296,295,921,1023,278],[1119,736,298,296,1283,1023,278]]
  ]
];
const gear={
  headband:[10,106,504,369], goggles:[558,145,430,210],
  headset:[97,504,380,438], cap:[512,552,492,317],
  scarf:[22,1030,491,429], pouch:[574,1065,408,317]
};
const expressions=[0,1,1,2,3,2];
const hair=[[117,70,44],[46,49,58],[196,155,75],[167,86,55],[161,168,184],[62,77,124]];
const skin=[[251,194,163],[255,206,179],[242,180,130],[221,150,107],[171,103,70],[111,60,43]];
const eyes=[[112,63,32],[181,113,33],[83,142,74],[62,113,185],[120,75,165],[112,128,143]];

// Two active combatants require at most four portrait/costume sheets and
// one accessory sheet. Keep the decoded working set bounded across matches.
const sheets=new Map(),pending=new Map(),layers=new Map();
function touch(cache,key){
  const item=cache.get(key);
  if(item){cache.delete(key);cache.set(key,item);}
  return item;
}
function trim(cache,limit){
  while(cache.size>limit){
    const key=cache.keys().next().value;
    if(cache===layers){const c=cache.get(key);c.width=c.height=0;}
    cache.delete(key);
  }
}
root.addEventListener?.("pagehide",()=>trim(layers,0));
function files(s){
  const ids=["pose-"+s.jacket,"face-"+(s.sex*2+(s.hair>=3?1:0))];
  if(s.headgear!=="none"||s.neck==="scarf"||s.waist==="pouch")ids.push("equipment");
  return ids;
}
function fetchSheet(id){
  if(touch(sheets,id))return;
  if(!pending.has(id)){
    const job=new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>{sheets.set(id,image);trim(sheets,5);resolve();};
      image.onerror=()=>reject(new Error("Missing Seeker illustration: "+id));
      image.src=new URL("assets/seeker/"+id+".webp",document.baseURI).href;
    });
    pending.set(id,job.finally(()=>pending.delete(id)));
  }
  return pending.get(id);
}
function load(s){
  return Promise.all(files(s).map(fetchSheet));
}

// Preserve the light, shadow and ink of the drawings while replacing the
// keyed pigments with the same six choices as the profile editor.
function pigment(d,i,target,light,specular=0){
  d[i]=target[0]*light+specular;
  d[i+1]=target[1]*light+specular;
  d[i+2]=target[2]*light+specular;
}
function tintFace(d,s){
  const dye=hair[s.hairColor],iris=eyes[s.eyeColor],tone=skin[s.skinColor];
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<12){d[i+3]=0;continue;}
    const r=d[i],g=d[i+1],b=d[i+2];
    if(b>r+4&&b>g){
      const value=(r*2+g*3+b)/6;
      pigment(d,i,dye,Math.min(1.32,value/78),Math.max(0,value-92)*.78);
    }else if(g>r+3&&g>b+4){
      pigment(d,i,iris,g/148);
    }else if(r>g+10&&g>b+3&&r>55){
      pigment(d,i,tone,(r+g)/(251+194),Math.max(0,g-198)*.52);
    }
  }
}
function tintBody(d,s,rect,frame){
  const tone=skin[s.skinColor],gloves=s.gloves==="fingerless";
  const [left,top,w,,,,,,,,x1,y1,x2,y2]=rect;
  const radius=s.sex?22:25;
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<12){d[i+3]=0;continue;}
    const r=d[i],g=d[i+1],b=d[i+2];
    if(g<=r+3||g<=b+6)continue;
    if(gloves){
      const x=left+(i/4)%w,y=top+Math.floor(i/(4*w));
      // Keep the projecting fingers and the scanner face clear of the cuffs.
      const a=x-x1+(frame>=4?5:0),c=y-y1-(frame===1||frame===2?-6:0);
      const u=x-x2+(frame===1||frame===2?6:0),v=y-y2;
      if(a*a+c*c<radius*radius||u*u+v*v<radius*radius){
        const gold=Math.abs((a*a+c*c<u*u+v*v?c+.42*a:v-.42*u)+5)<2;
        pigment(d,i,gold?[220,173,94]:[48,43,56],g/200,Math.max(0,r-170)*.8);
        continue;
      }
    }
    pigment(d,i,tone,g/218,Math.max(0,r-174)*.55);
  }
}
function layer(id,image,rect,state,frame){
  const cached=touch(layers,id);
  if(cached)return cached;
  const [x,y,w,h]=rect,canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,x,y,w,h,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h);
  if(frame===undefined)tintFace(pixels.data,state);
  else tintBody(pixels.data,state,rect,frame);
  ctx.putImageData(pixels,0,0);
  layers.set(id,canvas);trim(layers,20);
  return canvas;
}
function headwear(ctx,s,equipment,expression,x,y,h){
  if(s.headgear==="none")return;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(h,h);
  ctx.translate(.04,-.59);
  ctx.rotate(expression===1?.28:expression===0?.06:0);
  const fit={
    headband:[-.81,-.315,1.25,.75],goggles:[-.50,-.36,.96,.42],
    headset:[-.38,-.45,.85,.97],cap:[-.61,-.65,1.35,.715]
  };
  ctx.drawImage(equipment,...gear[s.headgear],...fit[s.headgear]);
  ctx.restore();
}
function paint(ctx,s,frame){
  const [body,head,items]=files(s);
  const garment=touch(sheets,body),portrait=touch(sheets,head),equipment=touch(sheets,items);
  if(!garment||!portrait||(items&&!equipment))return null;
  const expression=expressions[frame],b=bodies[s.jacket][s.sex][frame],f=faces[s.sex][s.hair][expression];
  const [left,top,width,,nx,ny,sx,sy,bx,by]=b;
  const torso=layer([body,s.sex,s.skinColor,s.gloves,frame].join("/"),garment,b,s,frame);
  const face=layer([head,s.hair,s.hairColor,s.skinColor,s.eyeColor,expression].join("/"),portrait,f,s);
  // Register both pointing drawings to the same shoulder. Leave space for
  // the longer reach so the chin stays level and both fingertips fit.
  const reach=r=>(r[0]+r[2]-r[4])/(r[9]-r[5]);
  const poses=bodies[s.jacket][s.sex];
  const arm=Math.max(reach(poses[4]),reach(poses[5]));
  const length=frame<4?320:Math.min(300,405/arm);
  const scale=length/(by-ny);
  const x=frame<4?[183,189,189,177][frame]:Math.min(130,507-arm*length);
  // The opponent sits higher than the near platform. Mount the two
  // pointing cels on the same incline, keeping the gaze level.
  const y=frame<4?518-length:209,angle=frame<4?0:-.31;
  const h=164,ratio=h/f[6],chin=y+(expression===1?.16:.12)*h;
  ctx.save();
  ctx.imageSmoothingQuality="high";
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.drawImage(torso,(left-nx)*scale,(top-ny)*scale,width*scale,b[3]*scale);
  if(s.waist==="pouch")ctx.drawImage(equipment,...gear.pouch,(bx-nx)*scale-89,length-70,88,68);
  ctx.restore();
  if(s.neck==="scarf")ctx.drawImage(equipment,...gear.scarf,x-105,y-7,178,132);
  ctx.drawImage(face,x+(f[0]-f[4])*ratio,chin+(f[1]-f[5])*ratio,f[2]*ratio,f[3]*ratio);
  headwear(ctx,s,equipment,expression,x,chin,h);
  ctx.restore();
  const dx=(sx-nx)*scale,dy=(sy-ny)*scale;
  return frame===0?[]:[x+dx*Math.cos(angle)-dy*Math.sin(angle),y+dx*Math.sin(angle)+dy*Math.cos(angle)];
}
root.ScanbornSeekerPoses=Object.freeze({load,paint});
})(globalThis);
