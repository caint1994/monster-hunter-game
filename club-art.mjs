// The six badges share their device with the pennant over the club hall.
// Only the keys below select artwork. Never insert player text in SVG.
const emblems = {
  sun: ["#e96915", "#701135", "#fff78d",
    '<path d="M0-20 4-11 14-14 11-4 20 0 11 4 14 14 4 11 0 20-4 11-14 14-11 4-20 0-11-4-14-14-4-11Z"/><circle r="9.5" fill="#ad3f13"/><circle r="7.2"/>'],
  wave: ["#00bfe9", "#142460", "#a6fff7",
    '<path d="M-19 7C-8 7-11-12 6-14Q16-15 20-4C12-9 5-6 5 0Q4 7 17 5C9 17-4 11-10 9L-19 8ZM-14 11Q5 17 17 9Q6 23-14 11Z"/><path fill="#1075a4" d="M-12 7Q-4 5-3-3T7-11Q-2-7 0 1T7 8Q1 6-12 7Z"/>'],
  bolt: ["#9668fa", "#31156c", "#ffeb66",
    '<path d="M-1-17H14L3-4H15L-9 21-4 4H-15Z"/><path fill="#ffad31" d="M0 0H10L-9 21Z"/>'],
  leaf: ["#3ad388", "#064251", "#e0ff83",
    '<path d="M-11 10C-21-11-3-7 14-18Q19 11-6 12L-12 18-15 15 10-10Z"/><path d="M-6 5 10-10Q5 5-6 5Z" fill="#59d577"/>'],
  moon: ["#567ced", "#1e1648", "#cdfbff",
    '<path d="M2-17A17 17 0 1 0 16 8C-1 15-13-7 2-17Z"/><path d="M10-16 12-9 18-7 12-5 10 2 8-5 2-7 8-9Z"/>'],
  flame: ["#ff4b37", "#7c123b", "#ffdc67",
    '<path d="M-9 13Q-19 6-11-9Q-11-4-7-3Q-2-8-4-20Q9-12 9-3L13-8Q19 10 5 15C10 7 4 4 2 2Q2 8-4 9Q-6 11-5 15Z"/>']
};

let serial = 0;
function palette(key) {
  return typeof key === "string" && Object.hasOwn(emblems, key) ? emblems[key] : emblems.sun;
}
function gradient(id, colors, horizontal = false) {
  return `<linearGradient id="${id}" ${horizontal ? "" : 'x2="0" y2="1"'}>${
    colors.map(([offset,color,opacity=1])=>`<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join("")
  }</linearGradient>`;
}

export function crest(emblem = "sun") {
  const [bright, dark, light, device] = palette(emblem);
  const id = "sbBadge" + ++serial;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      ${gradient(id+"gold", [[0,"#fffcce"],[.32,"#ffca68"],[.58,"#bd611e"],[.87,"#ffdd7d"],[1,"#fff8be"]])}
      ${gradient(id+"base", [[0,bright],[.93,dark]])}
    </defs>
    <path fill="#111a34" stroke="#10182b" stroke-width="2" d="M5 10 20 9 32 2 44 9H59L55 37Q53 50 32 62 11 50 9 37Z"/>
    <path fill="url(#${id}gold)" d="M5 9H20L32 1 44 9H59L55 35Q54 47 32 61 10 47 9 35Z"/>
    <path fill="${dark}" d="M9 12H22L32 6 42 12H55L52 34Q50 45 32 56 14 45 12 34Z"/>
    <path fill="url(#${id}base)" d="M11 13H22L32 7 42 13H53L50 34Q48 44 32 54 16 44 14 34Z"/>
    <path fill="${light}" opacity=".28" d="M11 13H22L32 7 42 13H53Q18 19 14 34Z"/>
    <path fill="#141733" opacity=".35" d="M16 38 32 45 48 38 32 54Z"/>
    <g transform="translate(32 30) scale(.94)" stroke-linejoin="round">
      <g fill="${light}" stroke="${dark}" stroke-width="1" paint-order="stroke">${device}</g>
      <g transform="translate(0 -1)" opacity=".28" fill="#fff">${device}</g>
    </g>
    <path fill="url(#${id}gold)" stroke="#2b1933" stroke-width=".8" d="M0 17 9 20 12 35 3 29 9 29 2 25ZM64 17 55 20 52 35 61 29 55 29 62 25Z"/>
    <path fill="#ffefa5" d="M5 9 1 6 5 7 7 3 8 7 15 9 8 10 7 15Z"/>
    <path fill="${bright}" d="m32 53 3 2-3 3-3-3Z"/>
  </svg>`;
}

export function banner(emblem = "sun") {
  const id = "sbHall" + ++serial;
  const [bright, dark, light, device] = palette(emblem);
  const use = (part,x,y,size=1) => `<use href="#${id}${part}" transform="translate(${x} ${y}) scale(${size})"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-hidden="true" focusable="false">
    <defs>
      ${gradient(id+"sky", [[0,"#172a6b"],[.29,"#1869b4"],[.5,"#45c5de"],[.62,"#fae6b6"],[.74,"#f89f83"],[1,"#ffcb87"]])}
      ${gradient(id+"sea", [[0,"#5198b7"],[.25,"#28629d"],[.8,"#192957"],[1,"#101932"]])}
      ${gradient(id+"cloudTint", [[0,"#b2f8ff"],[.48,"#fafaff"],[1,"#efb9cd"]])}
      ${gradient(id+"roof", [[0,"#44eff3"],[.26,"#119fcb"],[.7,"#165094"],[1,"#242558"]])}
      ${gradient(id+"spire", [[0,"#aceefa"],[.35,"#1bafbd"],[.54,"#2278b1"],[1,"#312452"]],true)}
      ${gradient(id+"rock", [[0,"#693e5e"],[.34,"#302454"],[1,"#0b1637"]])}
      ${gradient(id+"wall", [[0,"#cd774c"],[.5,"#fdba61"],[1,"#ad614c"]])}
      ${gradient(id+"gold", [[0,"#fffcc6"],[.39,"#ffce53"],[1,"#fa7b30"]])}
      ${gradient(id+"shade", [[0,"#06142d"],[.27,"#071b39",.94],[.44,"#091d41",.83],[.6,"#102044",0],[1,"#102044",0]],true)}
      ${gradient(id+"foot", [[0,"#05112d",0],[.72,"#05112d",0],[1,"#07152d",.9]])}
      <radialGradient id="${id}halo">
        <stop stop-color="#fffccd"/><stop offset=".44" stop-color="#ffe690" stop-opacity=".86"/>
        <stop offset="1" stop-color="#fbb66f" stop-opacity="0"/>
      </radialGradient>
      <g id="${id}star" fill="#ebfffe">
        <path d="M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"/>
      </g>
      <g id="${id}cloud">
        <path fill="url(#${id}cloudTint)" d="M0 0Q9-5 21-4Q22-12 34-12Q39-21 50-18Q64-50 89-34Q106-28 104-13Q117-15 121-7L152 0Z"/>
        <path fill="#fed9bd" d="M10 0Q23-7 45-6Q57-14 64-12Q68-25 84-21Q103-18 96-4L146 0Z"/>
      </g>
      <g id="${id}isles">
        <path fill="#4a70a2" d="M-59 0V-3L-47-9-43-27-39-26-37-42-32-50-29-39-26-16-20-17-15-37-13-60-10-71-6-59-5-34 0-32 2-48 8-54 12-47 14-26 20-29 22-24 24-44 27-51 32-43 33-17 40-16 49-3 59 0Z"/>
        <path fill="#777eb3" d="M-37-41-32-51-28-31-31-14-32-40ZM-13-58-10-71-6-59-9-50-10-19-12-47ZM2-46 8-56 9-22 6-45ZM26-51 32-42 30-35Z"/>
        <path fill="#29598a" d="M-62 1-58-7-30-10-22-18-14-18-4-9 2-14 8-13 11-19 29-21 34-12 51-9 53-4 68 1Z"/>
      </g>
      <g id="${id}fir">
        <path fill="#142d58" d="M0-53-8-32-5-32-13-21-8-21-15-10-11-11-18-2 0 1 18-2 11-11 15-10 8-21 12-20 5-32 8-32Z"/>
        <path fill="#126782" d="M0-53-8-32-5-32-13-21-8-21-15-10-11-11-18-2-7-5 2-13-7-12 2-24-3-23 2-36-2-36Z"/>
        <path fill="#6deaba" d="M0-53-8-32-4-34ZM-5-32-13-21-8-23ZM-9-20-15-10-10-13ZM-11-11-18-2-13-4Z"/>
      </g>
      <g id="${id}light">
        <circle r="14" fill="url(#${id}halo)" opacity=".72"/>
        <path fill="#773e3b" d="m0-7-4 3v7l4 3 4-3v-7Z"/>
        <path fill="#fff78d" d="M-3-4H3V2L0 4-3 2Z"/>
      </g>
      <g id="${id}window">
        <path fill="#492644" d="M-6 0V-13Q-6-19 0-21Q6-19 6-13V0Z"/>
        <path fill="url(#${id}gold)" d="M-4-3V-12Q-4-16 0-18Q4-16 4-12V-3Z"/>
        <path stroke="#873742" stroke-width="1.5" d="M-5-11H5M0-18V-2"/>
        <path fill="#ffb644" d="M-8 0H8V2H-8Z"/>
      </g>
    </defs>
    <svg width="100%" height="100%" viewBox="0 0 640 240" preserveAspectRatio="none">
      <path fill="url(#${id}sky)" d="M0 0H640V240H0Z"/>
      <g opacity=".16" fill="#61fff3">
        <path d="M302 138Q402 51 559 0H516Q381 53 302 138ZM226 125Q308 57 477 0H429Q280 61 226 125Z"/>
        <path d="M246 147Q395 77 640 8V30Q400 72 246 147Z"/>
      </g>
      <path opacity=".5" stroke="#beffff" fill="none" d="M273 126Q393 40 583-6M243 87Q305 39 449-2"/>
      <path fill="#fff9b7" d="M323 46 434 1 335 44 328 48Z"/>
      ${[[325,46,1.4],[381,59,.86],[400,10,.74],[304,16,1.1],[530,9,.8],[551,31,1.3],[585,16,.8],[506,52,.5],[462,35,1],[616,40,1],[350,60,.65],[264,42,1],[244,80,1.25],[290,73,.55],[522,23,.55],[563,67,.7],[594,52,.55]].map(a=>use("star",...a)).join("")}
      <g opacity=".96">
        ${use("cloud",235,131,1.15)}${use("cloud",523,135,1.3)}
        ${use("cloud",563,100,.95)}${use("cloud",334,122,.44)}
        <path fill="#ffe6c9" d="M251 126H396L323 132H595L640 127V153H239Z"/>
      </g>
      <path fill="#9490bd" d="M0 161 215 101 266 131 277 111 282 115 292 105 305 121 347 140 419 119 510 137 540 124 556 126 606 109 633 124 640 120V170H0Z"/>
      <g opacity=".9">${use("isles",313,160,.78)}${use("isles",586,157,.64)}${use("isles",648,157,1.14)}</g>
      <path fill="url(#${id}sea)" d="M0 155H640V240H0Z"/>
      <path fill="#ffe2a9" d="M220 155H640V156H220ZM291 165H387V166H291ZM531 163H606V164H531ZM609 167H640V169H609ZM554 183H617V184H554ZM367 174H325V176H367Z"/>
      <path fill="#83f5f9" d="M552 161H595V162H552ZM583 175H621V176H583ZM591 190H640V192H591ZM540 197H602V198H540ZM262 174H352V175H262ZM285 180H373V181H285ZM296 208H342V210H296Z"/>
      <path fill="#112448" d="M0 140H197L221 122 231 141 256 133 268 151 272 154 287 157 296 168 355 176 358 189 369 202 371 248H0ZM530 225 568 203 597 197 601 188 626 186 640 175V240H530Z"/>
      <g opacity=".84">${use("fir",620,199,.6)}${use("fir",637,197,1.06)}${use("fir",267,170,1.23)}${use("fir",286,175,.9)}</g>
    </svg>
    <svg x="47%" width="54%" height="100%" viewBox="0 0 340 240" preserveAspectRatio="xMidYMax meet" overflow="visible">
      <circle cx="83" cy="112" r="94" fill="url(#${id}halo)"/>
      <circle cx="83" cy="112" r="38" fill="#fffada"/>
      <path fill="#d99bb1" d="M66 116H119V119H66ZM2 120H81V122H2ZM30 129H111V133H30Z"/>
      <path fill="#17376f" d="M38 70Q44 68 49 73Q52 67 60 67Q52 69 50 76Q46 72 38 70ZM68 58Q72 57 75 60Q78 55 84 56Q78 58 76 63Q72 60 68 58ZM268 67Q274 64 279 69Q282 64 289 66Q282 66 280 72Q274 67 268 67Z"/>
      ${use("fir",86,163,1.48)}${use("fir",65,163,.96)}
      ${use("fir",256,162,1.3)}${use("fir",280,168,1.7)}${use("fir",306,175,1.1)}
      <!-- Sea wall and landing -->
      <path fill="url(#${id}rock)" d="M25 187 37 172 81 162 230 158 282 164 304 175 317 184 310 209 338 231 275 239 208 219 59 242 28 227Z"/>
      <path fill="#244581" d="M183 173 271 173 255 183 245 212 246 181 204 191 201 224 196 188 182 196ZM275 182 307 178 294 190 290 201 287 191 270 194ZM45 185 83 178 76 195 59 197 54 212 48 207Z"/>
      <path fill="#24636f" d="M26 183 44 167 101 152 222 152 294 164 312 179 288 182 279 178 255 182 220 181 204 187 179 198 100 194 87 189 53 189Z"/>
      <path fill="#4bc4a9" d="M26 182 44 167 101 152 222 152 294 164 308 175 270 171 257 177 229 176 214 181 137 180 94 176 62 182Z"/>
      <path fill="#273358" d="M68 171V156L94 145H225L260 157V174L230 179H93Z"/>
      <path fill="#af5445" d="M66 165 240 162 257 157 262 168 224 176 88 176Z"/>
      <path fill="#ffce6b" d="M66 165H237L260 159V164L237 170H66Z"/>
      <!-- Clock tower, pennant and brass lantern -->
      <g transform="translate(20 0)">
      <path stroke="#322948" stroke-width="4" d="M207 7V55"/>
      <path stroke="#ffc451" stroke-width="2" d="M206 7V55"/>
      <path fill="${dark}" stroke="#ffc75f" stroke-width="2" d="M208 13Q228 3 247 12T279 9L269 25 281 36Q265 44 248 36T208 37Z"/>
      <path fill="${bright}" d="M209 14Q229 4 250 14L246 34Q227 27 209 35ZM255 17Q264 20 275 13L267 25 277 35Q268 40 255 37Z"/>
      <g transform="translate(228 21) scale(.54)" fill="${light}">${device}</g>
      <path fill="#ffdf69" d="m207 2 4 6-4 5-4-5Z"/>
      <path fill="#162549" d="M179 162V79H236V162Z"/>
      <path fill="url(#${id}wall)" d="M181 82H208V157H181Z"/>
      <path fill="#804663" d="M208 82H232V159H208Z"/>
      <path fill="#2d2850" d="M174 83Q201 68 207 37Q216 69 241 83V91H174Z"/>
      <path fill="url(#${id}spire)" d="M175 83Q201 65 207 35Q214 66 240 83Z"/>
      <path fill="none" stroke="#ffe49a" stroke-width="2" d="M175 83Q201 65 207 35Q214 66 240 83M193 83Q205 66 207 35Q210 69 221 83"/>
      <path fill="url(#${id}gold)" d="M201 49H213V52H201ZM171 82H243V86H171ZM175 120H237V124H175Z"/>
      <circle cx="207" cy="103" r="16.5" fill="#283556" stroke="#ffcb64" stroke-width="3"/>
      <circle cx="207" cy="103" r="10.8" fill="#fff5be" stroke="#fc8530" stroke-width="2"/>
      <path stroke="#623448" stroke-width="2.7" stroke-linecap="round" fill="none" d="M201 100 207 104 212 96"/>
      </g>
      <!-- Main hall -->
      <path fill="#86364b" stroke="#2c2449" stroke-width="3" d="M84 149V121L119 84H192L200 115 255 131V161H86Z"/>
      <path fill="#ef9260" d="M92 158V124H182V158Z"/>
      <path fill="#563357" d="M174 130H254V160H174Z"/>
      <path fill="#492344" d="M80 133Q103 117 116 79H180Q188 99 217 126L213 132H80Z"/>
      <path fill="url(#${id}roof)" d="M79 127Q110 100 116 77H177Q186 102 217 126Z"/>
      <path fill="none" stroke="#78e4e0" stroke-width="1.7" opacity=".8" d="M109 91H181M100 105H193M89 118H205"/>
      <path fill="none" stroke="#ffc25d" stroke-width="4" d="M76 127H217M116 78H179M115 80Q108 105 76 127M178 79Q191 111 217 126"/>
      ${use("window",100,156,1.05)}${use("window",195,156)}${use("window",220,156)}${use("window",240,156)}
      <path fill="#d37643" stroke="#392442" stroke-width="4" d="M113 165V107L144 78 175 109V166Z"/>
      <path fill="#382547" d="M118 158V121H170V165H118Z"/>
      <path fill="#ffce5e" d="M124 165V143Q124 128 143 122Q163 127 163 143V165Z"/>
      <path fill="#fff7bf" d="M129 165V144Q129 135 143 130Q157 135 157 144V165Z"/>
      <path fill="#813642" d="M141 128H145V166H141ZM125 143H163V147H125Z"/>
      <path fill="#522341" d="M101 119Q121 101 143 56Q165 101 187 119L185 125 143 88 103 125Z"/>
      <path fill="url(#${id}roof)" stroke="#ffd272" stroke-width="3.4" d="M100 117Q125 98 143 55Q161 98 187 117L181 117 143 81 107 117Z"/>
      <path fill="#672e45" d="M134 67 143 46 152 67Z"/>
      <path fill="url(#${id}gold)" d="M143 41 146 51 157 55 146 58 143 70 140 58 129 55 140 51Z"/>
      <circle cx="143" cy="107" r="15" fill="#382047" stroke="#ffeb8b" stroke-width="3"/>
      <path fill="#64f0ec" d="m143 95 3 8 8 4-8 3-3 9-3-9-8-3 8-4Z"/>
      <path fill="#ffcd66" d="M72 161H249V164H72ZM113 120H119V164H113ZM168 120H174V164H168Z"/>
      ${use("light",115,133,1.13)}${use("light",171,133,1.13)}
      <path fill="#763e51" d="M125 161H162L187 190H87Z"/>
      <path fill="#fbaf57" d="M123 162H164L167 166H119ZM113 170H171L174 174H107ZM101 179H179L183 183H95Z"/>
      <!-- Bunting over the headland -->
      <path fill="none" stroke="#182142" stroke-width="2" d="M251 117Q276 151 313 114M311 172V109"/>
      <path fill="#ffd55c" d="m259 125 9 4-7 10Zm23 6 8-4-1 12Z"/>
      <path fill="#f86259" d="m270 130 9 1-4 10Zm23-3 8-4v12Z"/>
      ${use("light",311,109)}
      ${use("fir",60,181,1.15)}${use("fir",40,179,.74)}${use("fir",77,179,.69)}${use("fir",273,179,.91)}
      <!-- Timber approach with rope rail and lamps -->
      <path fill="#3d2444" d="M88 185H188L136 241H-52Z"/>
      <path fill="#8c504d" d="M89 185H181L112 242H-36Z"/>
      <path fill="none" stroke="#402948" stroke-width="3" d="M77 191H183M58 199H167M38 207H149M16 218H140M-19 232H129"/>
      <path fill="none" stroke="#da8d5a" stroke-width="3" d="M73 193H176M54 201H159M35 209H149M8 221H139M-25 235H120"/>
      <path fill="none" stroke="#232144" stroke-width="3" d="M92 165Q48 203-17 207M189 166Q180 202 140 216"/>
      <path fill="#262041" stroke="#e89442" stroke-width="1.4" d="M85 165H94V191H85ZM182 165H191V193H182ZM132 212H148V241H132Z"/>
      ${use("light",89,160,1.4)}${use("light",187,160,1.4)}${use("light",140,205,1.9)}
      ${use("star",226,33,1.52)}${use("star",142,55,1.35)}${use("star",89,157,1.4)}${use("star",258,119,1.15)}
    </svg>
    <rect width="100%" height="100%" fill="url(#${id}shade)"/>
    <rect width="100%" height="100%" fill="url(#${id}foot)"/>
  </svg>`;
}
