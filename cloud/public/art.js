'use strict';

// Only static artwork is encoded. Saved names are lookup keys, never markup.
globalThis.packwellArt = (() => {
const scene=`<svg class="scene" viewBox="0 0 380 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#f9dfb6" d="M0 0H380V120H0Z"/><circle cx="260" cy="42" r="29" fill="#ed794b"/><path fill="#7aa59b" d="M0 45L95 51 198 81 320 55 380 41V120H0Z"/><path fill="#377f83" d="M0 80H380V120H0Z"/><path stroke="#ffdfab" stroke-width="2" d="M228 87h54m-41 7h30m-40 7h27m-22 8h36"/><path stroke="#943b29" stroke-width="2" fill="none" d="M141 74L380 60M180 88V26Q265 89 336 18V84M180 26Q155 58 105 62M336 18Q350 34 380 40M181 36v35m15-33v32m20-23v23m20-17v15m20-14v13m20-14v12m20-20v19m20-28v27"/>${[[-8,36,63],[45,57,52],[92,71,62],[147,99,50],[297,92,55],[340,71,51]].map(([x,y,w],i)=>`<g transform="translate(${x} ${y})"><path fill="${['#fffbdb','#e9a847','#f4d3ac'][i%3]}" d="M0 0h${w}v90H0Z"/><path fill="#ba492c" d="M-4 0L10 -14H${w-10}L${w+4} 0Z"/><path stroke="#204d49" stroke-width="7" d="M12 9v13m14-13v13m14-13v13M12 32v13m14-13v13m14-13v13"/></g>`).join('')}<path fill="#174c46" d="M0 86Q14 62 30 92Q57 73 77 120H0ZM380 99Q362 84 349 104Q325 89 316 120H380Z"/></svg>`
function printScene(sky,body){
 return '<svg class="scene" viewBox="0 0 380 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="380" height="120" fill="'+sky+'"/>'+body+'</svg>'
}
function roofs(x,y,n,colors){
 return Array.from({length:n},(_,i)=>{
 const h=[0,7,-6,3,11,-3][i%6]
 return `<g transform="translate(${x+i*26} ${y+h})"><path fill="${colors[i%colors.length]}" d="M0 0H27V75H0Z"/><path fill="#374753" d="M-1 0L4 -10H22L28 0Z"/><path stroke="#344550" stroke-width="3.8" d="M6 5v6m7-6v6m7-6v6M6 17v6m7-6v6m7-6v6M6 29v6m7-6v6m7-6v6"/></g>`
 }).join('')
}
const paris=printScene('#fbdcce',`
<circle cx="105" cy="42" r="25" fill="#f39375"/><path fill="#d7a6aa" d="M0 57Q89 40 190 72T380 49V120H0Z"/>
${roofs(-6,76,16,['#ecd7bd','#d4b7ad','#efc493'])}
<path fill="#374453" fill-rule="evenodd" d="M223 9H226Q228 67 263 102H245A22 22 0 0 0 204 102H186Q221 67 223 9ZM224 44L217 73H232Z"/><path stroke="#374453" stroke-width="4" d="M213 49H236M204 73H245M185 101H265"/><path stroke="#374453" stroke-width="1.4" d="M224 2V18"/>
<path fill="#50756c" d="M0 87Q25 37 54 78Q70 59 100 97H149Q165 76 192 105H247Q268 73 285 88Q308 50 332 77Q348 35 380 57V120H0Z"/>
<path fill="#718fa4" d="M0 102H380V120H0Z"/><path d="M0 119Q42 93 89 119Q135 92 177 119Q217 92 267 119L267 125H0Z" fill="#718fa4"/><path fill="#9c5852" d="M0 92H288V120H266Q218 86 184 120H168Q130 86 94 120H79Q41 86 5 120H0Z"/><path stroke="#ffe5cc" stroke-width="2" d="M0 92H288M308 109h48m-38 5h30"/>`)
const tokyo=printScene('#fce5d4',`
<circle cx="257" cy="42" r="31" fill="#e36157"/><path fill="#8e9ebd" d="M0 81L81 58 150 19H168L230 58 355 96V120H0Z"/><path fill="#fff9ed" d="M105 44L150 19H168L207 44 176 35 173 44 157 32 134 49 139 36Z"/>
<path fill="#697590" d="M0 87Q50 53 137 76T306 64L380 79V120H0Z"/>
<g fill="#ad3831"><path d="M293 19H296L300 46H289Z"/><path d="M255 49Q281 46 294 34Q307 46 333 49L325 54H263ZM249 66Q275 64 294 52Q312 64 339 66L331 72H257ZM243 84Q274 81 294 69Q315 81 345 84L337 90H251Z"/><path d="M268 52h52v10h-52zM263 71h62v9h-62zM259 90h70v27h-70z"/></g>
<path stroke="#442e43" stroke-width="3" d="M294 9V33M257 53H331M252 70H336M247 88H341M265 96H323M276 96V114M291 96V114M308 96V114"/>
<path fill="#334762" d="M0 99Q50 63 97 94Q120 74 152 102Q188 76 218 104L380 112V120H0Z"/>
<path stroke="#543246" stroke-width="6" fill="none" d="M-10 62Q45 64 88 25L120 13M45 50L51 11M64 41L103 49"/>
${[[8,39],[32,27],[54,21],[84,28],[104,16],[112,49],[18,62],[55,49],[365,89],[345,102],[374,68]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="13" fill="#eb98a1"/><circle cx="7" cy="-6" r="9" fill="#f7b4b4"/><circle cx="-9" cy="-7" r="8" fill="#ffcccc"/></g>`).join('')}`)
const porto=printScene('#c1deed',`
<circle cx="288" cy="38" r="22" fill="#fff0bf"/><path fill="#799f9e" d="M0 84L380 45V115H0Z"/><path fill="#46869a" d="M0 91H380V120H0Z"/>
${roofs(-5,45,3,['#fde3c2','#edb852','#c76c52'])}${roofs(44,72,4,['#e99b65','#ffedc5','#e1bb75'])}${roofs(314,60,3,['#e2a086','#fae4b0'])}
<g stroke="#283f4a" fill="none"><path stroke-width="5" d="M60 40H380M113 91H358M126 105Q224 -16 334 105"/><path stroke-width="2" d="M60 32H380M148 40V90M168 40V90M193 40V90M217 40V90M244 40V90M269 40V90M292 40V90M310 40V90M126 111Q224 -9 334 111"/></g>
<path stroke="#f6d7a8" stroke-width="2" d="M170 101h35m-12 6h35m58 7h63"/><path fill="#263e49" d="M31 104H117L101 114H47Z"/><path fill="#fff4d6" d="M75 102V62L99 102Z"/>`)
const scenes=new Map([['lisbon',scene],['lisboa',scene],['paris',paris],['porto',porto],['oporto',porto],['tokyo',tokyo],['東京',tokyo]])
function artFor(city){return scenes.get(city.toLowerCase().split(',')[0].trim())||''}
// Small flat illustrations share the wardrobe's ink and warm paper.
const travelArt=(()=>{
 const ink='#393735',paper='#fffaf0',blue='#9dbed2',navy='#49617b',mint='#93b6a8',green='#567a69',
 pink='#dca89e',red='#b85940',gold='#e6b565',tan='#c99a70',cream='#e9d7bb',gray='#b1b1ae',lilac='#b4acd0'
 const p=(d,fill='none',stroke=ink,w=1.55)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
 const r=(x,y,w,h,fill,rx=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
 const c=(x,y,a,fill='none',stroke=ink,w=1.55)=>`<circle cx="${x}" cy="${y}" r="${a}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
 const rot=(a,s)=>`<g transform="rotate(${a} 24 24)">${s}</g>`
 const bottle=(color,cap,mark)=>r(19,4,10,8,cap,1.5)+r(14,11,20,32,color,5)+r(14,19,20,15,paper,1)+mark
 const tube=(color,mark)=>p('M12 5H36L32 36H16Z',color)+r(16,36,16,7,paper,1)+p('M13 9H35M18 40H30')+mark
 const pouch=(color,mark)=>r(4,13,40,27,color,6)+p('M5 20H43M35 20V26M32 26H38')+mark
 const pants=(color,wide)=>p(wide?'M12 5H36L40 43H27L24 20L21 43H8Z':'M11 5H37L33 43H26L24 19L22 43H15Z',color)+p('M12 10H36M24 10V19')+(wide?p('M10 22H19V30H10M29 22H38V30H29M9 39H21M27 39H39'):p('M13 12L20 16M35 12L28 16', 'none',paper,1.2))
 const top=(color,type)=>p('M17 8L10 11L3 33L10 36L15 23L14 42H34L33 23L38 36L45 33L38 11L31 8Z',color)+p('M17 8Q24 20 31 8M14 38H34M5 30L11 32M37 32L43 30')+type
 const plus=p('M21 19H27V24H32V30H27V35H21V30H16V24H21Z',paper)
 const bolt=p('M26 14L18 26H23L22 34L30 22H25Z',gold)
 const a={
 'Toothbrush':rot(31,r(20,5,5,38,mint,2)+r(23,5,8,13,paper,1)+p('M24 8H30M24 11H30M24 14H30M22 29V37','none',navy,1.15)),
 'Toothpaste':rot(-16,tube(paper,p('M14 18Q20 24 34 15L33 25Q27 31 15 27Z',blue))),
 'Floss':r(8,11,32,30,mint,8)+p('M9 22H39M26 14Q21 2 35 5Q43 6 42 12')+c(24,31,5,paper),
 'Makeup bag':pouch(pink,p('M9 27v7m6-7v7m6-7v7m6-7v7m6-5v5','none',paper,2)),
 'Makeup remover':bottle('#f4dfd8',pink,c(24,26,4,pink)),
 'Toiletry kit':p('M17 13V8H31V13','none',ink,3)+pouch(mint,r(10,25,18,10,cream,2)),
 'Sunscreen':tube(gold,c(24,22,5,paper)+p('M24 13V15M24 29V31M15 22H17M31 22H33M18 16L19 17M29 27L30 28M18 28L19 27M29 17L30 16')),
 'Deodorant':r(14,5,20,38,paper,7)+p('M14 19V13Q14 5 21 5H27Q34 5 34 13V19Z',blue)+p('M15 36H33M21 40H27')+p('M18 24Q24 30 30 24V29Q24 34 18 29Z',mint),
 'Hairbrush':rot(32,r(21,22,6,23,tan)+r(13,3,22,26,tan,10)+r(16,6,16,20,cream,7)+p('M20 10V22M24 10V22M28 10V22','none',ink,2.2).replace('/>',' stroke-dasharray=".5 5"/>')),
 'Hair ties':c(17,19,11,'none',ink,5)+c(17,19,11,'none',pink,2.5)+c(29,27,11,'none',ink,5)+c(29,27,11,'none',lilac,2.5),
 'Hiking shoes':p('M5 10H20L23 20L31 26L40 28Q45 29 44 38H4Z',tan)+p('M4 34H44V40H4Z',navy)+p('M6 16H17L22 27M19 21L24 18M22 25L27 22M26 28L30 25M9 39V41M15 39V41M24 39V41M32 39V41M39 39V41'),
 'Socks':rot(18,p('M22 4H37V29L21 39Q10 44 7 36Q5 31 14 27L22 23Z',blue)+p('M22 10H37M22 14H37M9 29L17 39M37 23Q29 23 29 34')),
 'Underwear':p('M4 12Q24 16 44 12L42 23Q31 22 28 36H20Q17 22 6 23Z',pink)+p('M5 17Q24 21 43 17'),
 'Sports bras':p('M10 6H16Q15 22 24 22Q33 22 32 6H38L42 29L39 40H9L6 29Z',lilac)+p('M8 34H40M11 12L9 25M37 12L39 25'),
 'Sunglasses':p('M3 17Q12 14 21 18V24Q19 35 9 31Q3 29 3 17ZM45 17Q36 14 27 18V24Q29 35 39 31Q45 29 45 17Z',navy)+p('M21 21Q24 18 27 21M1 17H5M43 17H47','none',ink,2.5)+p('M7 24L12 19M31 24L36 19','none',paper),
 'Belt':c(23,24,17,tan)+c(23,24,10,paper)+r(19,29,25,9,'#a4704e',1)+r(16,27,13,13,gold,2)+r(19,30,7,7,tan,1)+p('M24 33H29M33 33h1m5 0h1'),
 'Book':rot(-12,r(9,5,30,38,paper,2)+r(9,5,30,34,red,2)+p('M14 6V38M18 13H34M21 17H31','none',paper)+p('M28 35H34V45L31 42L28 45Z',gold)),
 'Headphones':p('M7 30V22Q7 6 24 6Q41 6 41 22V30','none',ink,5)+p('M7 30V22Q7 6 24 6Q41 6 41 22V30','none',gray,2)+r(4,23,11,17,gray,5)+r(33,23,11,17,gray,5)+r(11,21,6,21,navy)+r(31,21,6,21,navy),
 'Rain jacket':top(gold,p('M15 10Q16 2 24 2Q32 2 33 10L24 17Z','#f6cc79')+p('M24 16V42M16 32l5-5M32 32l-5-5')),
 'Fleece':top(cream,p('M17 5H31V12L24 16L17 12Z',green)+p('M24 10V26')+r(26,18,6,7,green,1)),
 'Swimsuit':p('M12 5H17Q24 26 31 5H36L39 17Q31 21 36 31Q29 32 26 43H22Q19 32 12 31Q17 21 9 17Z',red)+p('M14 21Q24 28 34 21M14 26Q24 33 34 26','none',paper,1.5),
 'Swim goggles':p('M4 26Q3 8 24 11Q45 8 44 26M17 24H31','none',navy,3)+r(3,19,17,14,blue,6)+r(28,19,17,14,blue,6)+p('M7 26l4-4M32 26l4-4','none',paper,2),
 'Hiking pants':pants('#b0a784',true),'Thermal leggings':pants('#777d8b',false),'Thermal shirt':top(blue,p('M14 13L20 19M34 13L28 19','none',navy)),
 'First aid kit':p('M17 12V7H31V12','none',ink,3)+r(4,12,40,29,red,5)+plus,
 'Personal medication':r(14,9,20,33,tan,4)+r(12,5,24,9,paper,2)+r(14,20,20,14,paper,1)+p('M19 25H29M19 29H25'),
 'Phone charger':r(6,14,19,19,paper)+p('M11 14V7M20 14V7M15 33Q15 41 27 41T39 30V20','none',ink,2)+r(36,14,6,9,gray,1)+p('M38 13V10M40 13V10'),
 'Laptop charger':r(7,8,28,27,paper,5)+p('M7 16H3M7 26H3M35 22Q45 22 44 31Q44 41 34 41H21','none',ink,2)+r(14,38,9,6,gray,1)+p('M23 12L16 23H21L20 31L28 19H22Z',gold),
 'Power bank':rot(12,r(11,4,26,40,blue,5)+bolt+p('M16 9H17M21 9H22M26 9H27M31 9H32')),
 'Passport':rot(-9,r(9,4,30,40,navy,2)+c(24,23,8,'none',gold)+p('M17 11H31M17 23H31M24 15Q16 23 24 31Q32 23 24 15M20 37H28','none',gold,1.5)),
 'Laundry bag':p('M16 12L12 5H36L32 12Q46 28 40 40Q24 46 8 40Q2 28 16 12Z',cream)+p('M14 12H34L41 19M20 14L16 23M29 14L32 22')+c(24,30,6,paper),
 'Water bottle':r(18,4,12,12,gray)+r(14,12,20,32,mint,6)+p('M15 20H33M15 38H33M20 8H28M30 8Q41 8 35 17')
 }
 const stripes=p('M18 24H30M20 28H28'),jar=color=>r(8,15,32,23,color,6)+r(7,11,34,9,paper)+stripes
 const towel=color=>r(6,10,36,30,color,4)+p('M7 30H41M7 34H41M16 10V39')
 const iron=(color,d)=>rot(30,r(20,4,8,35,color)+d+r(19,25,10,17,navy)+c(24,30,1,paper))
 const flat=color=>rot(22,r(14,4,20,40,color,10)+r(17,14,14,26,cream,7))
 const boot=color=>p('M6 5H23L22 23L30 27Q44 27 44 38H5Z',color)+r(5,36,39,6,ink,1)+p('M6 11H22M16 16H22M16 21H23')
 const bag=(color,w)=>p('M14 18Q14 1 24 4Q34 4 34 18','none',ink,3)+r(24-w,16,w*2,25,color,5)+r(21,20,6,6,gold,1)
 const glove=color=>rot(18,p('M13 37V26Q0 13 8 13L15 19V10Q15 2 24 2Q34 2 34 11V37Z',color)+r(13,33,21,9,cream))
 const pack=color=>r(19,3,10,9,gray)+r(9,7,30,37,color,10)+r(12,25,24,16,cream,4)+p('M12 30H36M20 15H28')
 const laptop=color=>r(5,8,38,28,gray)+r(8,11,32,22,color,1)+p('M5 35H43L47 40H1Z',paper)
 const shoe=color=>p('M4 18Q13 25 19 13L32 25Q46 26 45 36H3Z',color)+r(3,34,42,5,paper)+p('M23 17L18 22M27 21L22 26M31 25L26 30')
 Object.assign(a,{
 Retainer:r(5,8,38,33,lilac,12)+p('M12 17Q24 10 36 17L34 31Q30 37 29 27V22H19V27Q18 37 14 31Z',paper),
 'jar':jar(pink),'cleanser':a['Makeup remover'],'packet':r(3,11,42,26,pink)+r(12,16,24,16,paper,6)+p('M17 24H31'),Makeup:a['Makeup bag'],
 Towel:towel(blue),'sunblock':a.Sunscreen,tube:rot(14,tube(lilac,stripes)),
 'spray':bottle(pink,navy,stripes)+p('M17 4H34V7H17Z',navy),
 dryer:r(19,18,10,26,gray)+c(24,15,13,pink)+c(24,15,7,paper),'nozzle':rot(22,r(17,22,14,19,gray)+p('M6 8H42L31 26H17Z',pink)),
 'brush':a.Hairbrush,'linen':towel(pink),'clip':p('M5 31Q6 5 24 16Q42 5 43 31L36 26L32 33L27 26L22 33L16 26L11 33Z',tan)+c(24,18,4,gold),
 Straightener:iron(pink,p('M21 30L9 9L14 6L25 25Z',pink)),'wand':iron(gray,p('M30 9V23L36 29')),
 Shampoo:bottle(mint,cream,stripes),Conditioner:bottle(cream,mint,stripes),
 sneaker:shoe(blue),trainer:shoe(cream),'thong':flat(mint)+p('M11 20L27 12L35 25','none',green,3),'flats':flat(pink),Sandals:flat(tan)+rot(22,r(13,12,22,6,tan)+r(13,24,22,6,tan)),
 Heels:p('M4 10Q11 8 19 22Q26 35 32 27Q45 27 45 37H26L10 20L9 38H6Z',red),'linedBoot':boot(navy)+r(5,4,19,8,cream),'boot':boot(tan),'platform':boot('#60585b'),
 'liner':p('M8 24L28 18Q38 29 39 17Q47 32 37 35H10Q0 32 8 24Z',paper),'wool':a.Socks.replaceAll(blue,pink)+rot(18,r(20,4,19,10,cream)),'grip':a.Socks.replaceAll(blue,lilac)+p('M10 32L26 27','none',ink,2),
 'underwire':p('M5 25V7H9L12 23M43 25V7H39L36 23')+p('M3 20Q14 15 24 28Q34 15 45 20V32Q33 42 24 32Q15 42 3 32Z',pink),
 scarf:rot(14,r(14,4,12,40,red)+r(24,6,11,35,gold)+p('M14 37H26M25 34H35')),mittens:glove(lilac),Hat:c(24,9,6,cream)+p('M7 33Q8 10 24 10Q40 10 41 33Z',mint)+r(5,29,38,10,green),
 'headband':rot(-14,r(4,15,40,19,lilac,8)+p('M6 21H42')),Cap:p('M5 29Q5 8 22 8Q36 8 37 28L46 35H30L24 29Z',navy)+p('M22 9Q15 15 16 28M25 29H37'),
 'discs':c(17,20,12,cream)+c(31,28,12,tan),'pin':rot(36,r(17,4,14,39,paper,7)+r(16,5,16,9,gray)+c(24,36,3,gray)),'roll':c(24,24,18,cream)+c(24,24,10,paper),
 Jewelry:p('M7 8Q8 33 24 33Q40 33 41 8','none',tan,3)+c(24,36,6,gold),'purse':bag(tan,14),'handbag':bag(navy,20),'waistbag':r(2,14,44,11,navy)+r(9,13,30,23,mint,10)+p('M11 21H37M31 21V26'),
 'mask':p('M3 18Q24 8 45 18Q43 44 24 29Q5 44 3 18Z',lilac)+p('M9 23Q14 28 19 23M29 23Q34 28 39 23'),
 wrapper:rot(14,r(7,7,34,34,blue)+c(24,24,12,paper)),gel:bottle(lilac,paper,c(24,26,4,blue)),
 Puffer:top(navy,p('M24 12V42M14 23H34M14 30H34M13 16H35')),'shell':a['Rain jacket'].replaceAll(gold,green),Coat:top(tan,p('M15 8L24 25L33 8M24 25V42M14 28H34')),
 'hydration':pack(blue)+p('M24 8Q45 5 41 29','none',navy,3),'snowwear':pants(navy,true),Umbrella:p('M3 22Q24 -10 45 22Z',red)+p('M24 22V38Q18 46 16 37','none',ink,2),
 Handwarmers:r(10,7,28,35,gold,7)+p('M17 33Q12 29 17 24T17 14M25 33Q20 29 25 24T25 14M33 33Q28 29 33 24T33 14'),
 'glove':glove(navy),Crampons:p('M4 20L12 11L17 22H30L36 10L44 22L38 36L34 28H14L9 36Z',gray),'backpack':pack(red),'First aid':a['First aid kit'],pot:jar(blue),
 'laptop':laptop(navy),'computer':laptop(mint),tablet:r(8,4,32,40,navy)+r(11,7,26,33,blue),Phone:r(13,3,22,42,navy,5)+r(16,6,16,35,mint)+p('M21 8H27'),
 Mouse:r(11,4,26,40,paper,13)+p('M11 19H37M24 4V19')+r(22,9,4,7,gray),'battery':a['Power bank']+p('M22 43Q44 51 43 19','none',ink,2),'adapter':rot(25,r(19,3,10,10,gray)+r(13,12,22,25,paper)+r(17,29,14,5,navy)),
 Wallet:r(4,10,40,29,tan,5)+r(27,19,18,10,cream)+c(33,24,2,gold),Keys:c(16,14,10,gold)+c(16,14,4,paper)+p('M19 24L36 42L43 35L38 30L34 33L25 20Z',gold),tracker:c(24,24,18,paper)+c(24,24,13,gray),
 earbuds:r(5,15,38,27,paper,10)+p('M6 25H42')+c(24,31,1,green)+c(15,12,6,paper)+c(33,12,6,paper),
 'loops':a['Hair ties'],'ball':p(Array.from({length:32},(_,i)=>{let d=i%2?15:22;return (i?'L':'M')+(24+d*Math.cos(i*Math.PI/16))+' '+(24+d*Math.sin(i*Math.PI/16))}).join('')+'Z',mint)+c(24,24,7,green),
 'sachet':rot(21,r(16,3,16,42,blue,1)+p('M16 9H32M16 39H32')+bolt),
 'washbag':a['Toiletry kit'],case:pouch(pink,c(24,30,5,cream)),'pouch':pouch(tan,stripes),'electronics':pouch(navy,bolt),
 'sweatshirt':top(gray,p('M18 21H30','none',red,3)),'activewear':a['Sports bras'],skirt:p('M12 10H36L43 37H5Z',ink)+p('M12 15H36','none',gray),'thermal leggings':a['Thermal leggings'],'layers':a.Fleece,'jogger':pants(paper,false)
 })

 return new Map(Object.entries(a).map(([name,body])=>[name.toLowerCase(),'<svg class="piece" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="'+ink+'" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>']))
})()
const sectionIcons=[
 'M3 17L12 11L21 17V19H3ZM12 11V9a3 3 0 1 0-3-3',
 'M12 5C7 1 2 5 4 11S6 21 8 21S9 14 12 14S14 21 16 21S18 17 20 11S17 1 12 5ZM12 5L15 6',
 'M5 21V10H12V21ZM6 10V5L11 2V10M16 21V8H20V21ZM5 14H12',
 'M5 21V11Q5 8 8 8H12Q15 8 15 11V21ZM10 8V3H17V5M7 3H10M5 13H15M5 17H15M19 13Q23 18 19 18Q15 18 19 13Z',
 'M9 15Q5 15 5 10V6Q5 2 12 2T19 6V10Q19 15 15 15H14V21H10V15ZM9 6V11M12 6V11M15 6V11',
 'M2 10L5 6L9 9L12 7L18 13L22 14V18H2ZM2 15H22M12 11L14 9M15 13L17 12',
 'M4 3H10V12L4 16Q1 19 5 21L16 15V3H10M4 7H10M16 3H21V16L13 21H10',
 'M2 9H9V13Q9 18 5 17Q2 16 2 9ZM22 9H15V13Q15 18 19 17Q22 16 22 9ZM9 11Q12 9 15 11',
 'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21',
 'M9 3H15L20 6L22 16L18 17L16 10V21H8V10L6 17L2 16L4 6ZM9 3L12 8L15 3M12 8V21',
 'M2 14Q4 11 7 14T12 14T17 14T22 14M2 19Q4 16 7 19T12 19T17 19T22 19M4 10L10 6L15 10M10 6L7 3M20 7a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 'M2 20L11 4L16 13L19 9L23 20ZM7 11L10 13L12 10L15 12',
 'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',
 'M8 3V8M16 3V8M5 8H19V11Q19 17 12 17Q5 17 5 11ZM12 17V21',
 'M3 7H21V20H3ZM9 7V4H15V7M7 7V20M17 7V20'
]

 const categories = ['Outfits to pack','Dental','Makeup','Toiletries','Hair','Shoes',
   'Undergarments','Accessories','Miscellaneous','Outerwear','Swim','Outdoors','Medicine','Tech','Other']
 const normalize = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g,' ')
 const uri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))
 const images = new Map([...travelArt].map(([name,svg]) => [normalize(name), uri(svg)]))
 // Match common terms, including plurals, without maintaining a list of owned items.
 const patterns = [
   [/balm|cream/, 'jar'], [/remov/, 'makeup remover'], [/wipes/, 'packet'],
   [/sunscreen|sunblock/, 'sunscreen'], [/towel/, 'towel'], [/protectant|spray/, 'spray'],
   [/attachment|nozzle/, 'nozzle'], [/dryer/, 'dryer'], [/brush/, 'hairbrush'], [/clip/, 'clip'],
   [/curl/, 'wand'], [/flop/, 'thong'], [/flats/, 'flats'], [/hiking.*shoe/, 'hiking shoes'],
   [/boot/, 'boot'], [/shoe|running|trainers/, 'sneaker'], [/socks?/, 'socks'], [/bra[s]?$|sports top/, 'sports bras'],
   [/glove/, 'mittens'], [/purse|handbag/, 'purse'], [/mask/, 'mask'], [/tape/, 'roll'],
   [/pins/, 'pin'], [/scarf|scarves/, 'scarf'], [/band/, 'hair ties'], [/fanny|waist/, 'waistbag'],
   [/shell|jacket/, 'rain jacket'], [/snow.*pant/, 'snowwear'], [/pant/, 'hiking pants'],
   [/goggle/, 'swim goggles'], [/fleece/, 'fleece'], [/legging/, 'thermal leggings'], [/shirt|top/, 'thermal shirt'],
   [/aid|medical/, 'first aid kit'], [/backpack|rucksack/, 'backpack'], [/laptop.*charg/, 'laptop charger'],
   [/laptop|computer/, 'laptop'], [/tablet|pad$/, 'tablet'], [/charger|battery/, 'power bank'],
   [/adapter|adaptor/, 'adapter'], [/tag$/, 'tracker'], [/pods|buds/, 'earbuds'], [/ball/, 'ball'],
   [/water.*bottle/, 'water bottle'], [/makeup/, 'makeup bag'], [/toiletr/, 'toiletry kit']
 ]
 function item(name, kit=false) {
   const key = normalize(name)
   const match = patterns.find(([pattern]) => pattern.test(key))
   return globalThis.packwellWardrobe.image(key) || images.get(key)
     || images.get(match?.[1]) || images.get(kit ? 'toiletry kit' : 'pouch')
 }
 function sceneFor(city) {
   const svg = artFor(city || '')
   return svg ? uri(svg) : null
 }
 function category(name) {
   const index = categories.findIndex(label => normalize(label) === normalize(name).replace(/ gear$/, ""))
   return sectionIcons[index < 0 ? categories.length - 1 : index]
 }
 const mountains = uri(`<svg viewBox="0 0 112 80">
   <rect width="112" height="80" fill="#c3c8c4"/>
   <path fill="#a7aba2" d="M0 43L24 27L38 39L64 18L98 43L112 33V80H0Z"/>
   <path fill="#fcf1df" d="M0 43L24 27L38 39L25 32L21 39L16 36ZM35 42L64 18L62 36L55 33L51 39L47 37Z"/>
   <path fill="#828e80" d="M0 37L19 43L36 52L59 45L82 32L102 42L112 39V80H0Z"/>
   <path fill="#647360" d="M0 40L19 58L23 51L37 66L60 55L79 62L112 56V80H0Z"/>
 </svg>`)
 return {item, category, sceneFor, mountains}
})()
