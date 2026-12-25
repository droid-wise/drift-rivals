{
const W=1200,H=800,HW=56,STEP=8;
/* Map sizes (x the normal 1200 x 800 world; 7x is 1050 x 700 m in a Blender map) and the most points a track may have. */
const SIZES=[1,1.5,2,3,5,7],MAXP=120;
/* W,H = screen units. WW,WH = this track's world size (map size 1x, 1.5x or 2x); Z = screen units per world unit. */
let WW=W,WH=H,WS=1,Z=1,BR=1;
/* 2D view camera: on maps bigger than the screen the 2D view stays at normal scale and scrolls (V2 = top-left corner in world units). */
const V2={ox:0,oy:0,init:0};
const $=s=>document.querySelector(s);
const cv=$('#cv'),cx=cv.getContext('2d');let R=1;
const bg=document.createElement('canvas');bg.width=W;bg.height=H;
const skid=document.createElement('canvas');skid.width=W;skid.height=H;const sk=skid.getContext('2d');
const brg=document.createElement('canvas');brg.width=W;brg.height=H;let BRG=false;
const MINI=document.createElement('canvas');MINI.width=240;MINI.height=160;
/* 3D ground: the painted track without trees/flags (gbase), plus skid marks, composited into gcan for the texture. */
const gbase=document.createElement('canvas');gbase.width=W;gbase.height=H;const gb=gbase.getContext('2d');
const gcan=document.createElement('canvas');gcan.width=W;gcan.height=H;const gc=gcan.getContext('2d');
const COLS=['#e8402a','#2f7cf0','#f2c230','#3fb34f','#a35be8','#f08a24','#22c7c9','#eeeeee'];
const CPU=['VIPER','DUKE','ROCKO','MAXINE','TURBO','GIZMO','BLAZE'];
const TRACKS=[
 {name:'Harbour Loop',ctrl:[[220,190],[600,135],[980,190],[1075,400],[980,615],[600,670],[220,615],[125,400]],oil:[[.3,-18],[.72,22]]},
 {name:'Hairpin Hill',hidden:true,ctrl:[[160,160],[500,130],[620,300],[760,150],[1050,170],[1080,370],[850,450],[1060,690],[640,690],[490,500],[320,670],[130,560],[230,380]],oil:[[.2,0],[.55,-20],[.86,15]]},
 {name:'Snake Pass',ctrl:[[150,150],[420,145],[470,335],[600,400],[730,335],[780,145],[1050,150],[1075,390],[985,505],[1050,610],[950,670],[720,660],[575,595],[430,660],[150,645],[230,420]],oil:[[.13,10],[.48,-15],[.78,0]]},
 {name:'Zoom',ctrl:[[250,114],[566,109],[1047,116],[1069,137],[1093,152],[1098,214],[1098,345],[941,381],[826,300],[734,429],[793,496],[879,578],[628,698],[260,600],[187,607],[97,688],[91,282],[129,169]],oil:[]},
 {name:'N8',ctrl:[[564,386],[354,208],[568,89],[810,198],[602,361],[354,552],[585,701],[809,556]],oil:[]},
 {name:'D#aster',ctrl:[[107,394],[124,107],[366,108],[583,116],[526,413],[725,420],[791,119],[1079,106],[1092,202],[927,292],[1103,454],[1027,686],[594,630],[204,673],[340,338]],oilXY:[[550,368],[1016,259],[296,656]]},
 {name:'Cactus',ctrl:[[443,421],[457,131],[576,86],[685,133],[709,456],[788,531],[918,425],[1003,405],[1095,439],[1091,672],[918,707],[556,706],[198,703],[100,639],[109,408],[265,413],[367,524]],oil:[]},
 {name:'Long way home',size:2,ctrl:[[1696,1482],[1826,1201],[2186,1443],[2060,800],[2197,554],[2017,205],[1755,196],[1698,574],[779,202],[396,205],[229,600],[658,493],[548,889],[123,1012],[308,1410],[1155,1130]],oil:[]},
 /* Monza at a scale of about 1:2.1 (2.8 km a lap), on the Epic map. Outline from the f1-circuits GeoJSON data
    (github.com/bacinger/f1-circuits, MIT licence), turned to fit the map (main straight along the bottom) and simplified to 105 points. */
 {name:"Monza (scaled)",size:7,ctrl:[[5176,5052],[4978,5024],[3108,4762],[2910,4734],[2882,4726],[2868,4706],[2865,4682],[2873,4599],[2842,4566],[2824,4562],[2805,4561],[2433,4638],[2332,4647],[2242,4647],[1667,4574],[1518,4535],[1358,4466],[1278,4422],[1189,4359],[1116,4295],[1033,4209],[962,4117],[896,4015],[788,3785],[723,3531],[705,3382],[698,3182],[687,2836],[680,2636],[678,2436],[675,2067],[673,1867],[662,1844],[643,1824],[560,1796],[537,1784],[522,1766],[484,1529],[431,1336],[304,880],[251,687],[240,627],[243,572],[256,519],[273,482],[322,414],[371,373],[410,351],[456,336],[507,330],[707,321],[1182,301],[1382,292],[1431,296],[1489,321],[1533,388],[1620,568],[1957,1264],[2044,1444],[2101,1556],[2180,1682],[2243,1774],[2622,2263],[2861,2555],[2985,2712],[3517,3386],[3641,3543],[3687,3594],[3717,3614],[3786,3621],[3869,3613],[3979,3616],[4058,3639],[4110,3662],[4161,3700],[4214,3749],[4287,3849],[4312,3873],[4346,3892],[4410,3911],[5018,4017],[5216,4048],[7737,4445],[7935,4476],[7982,4490],[8030,4517],[8101,4592],[8133,4647],[8151,4706],[8160,4774],[8153,4831],[8138,4884],[8111,4944],[8081,5003],[8003,5098],[7935,5155],[7810,5226],[7650,5278],[7564,5296],[7381,5308],[6780,5289],[6584,5275],[6386,5245],[5719,5143],[5521,5113]],oil:[]},
 /* Ušće street circuit in New Belgrade (the park by the Sava and Danube), on the Vast map, about 700 x 400 m and 1.8 km a lap.
    Traced from a published circuit map. The real hairpin at the west end turns on the two carriageways of Bulevar Nikole Tesle;
    here the two legs are pulled 27 m apart so drivers cannot cut across. */
 {name:"Ušće (scaled)",size:5,ctrl:[[4569,3147],[4730,3029],[5433,2517],[5595,2399],[5727,2282],[5800,2165],[5741,2048],[5375,1666],[4935,1263],[4730,1095],[4349,897],[3726,604],[3213,516],[2846,530],[2692,626],[2634,860],[2650,1060],[2683,1467],[2699,1666],[2795,2326],[2773,2509],[2648,2619],[2223,2619],[2023,2619],[884,2619],[684,2619],[332,2634],[200,2729],[332,2839],[684,2839],[884,2839],[2390,2839],[2590,2839],[3029,2854],[3432,2971],[3762,3206],[3997,3426],[4143,3484],[4312,3389]],oil:[]}
,
 {name:'Salt Flats',size:3,ctrl:[[600,250],[1690,190],[2840,280],[3240,525],[3220,880],[2670,1050],[2550,1390],[3130,1740],[3030,2070],[2260,2150],[1610,1960],[1200,1690],[540,2000],[230,1570],[345,775]],oil:[]},
 {name:'Ridge Relay',size:2,ctrl:[[360,205],[1380,175],[1910,210],[2150,430],[2030,730],[1630,800],[1420,1050],[1650,1280],[1300,1395],[790,1330],[510,1190],[250,840],[460,650],[770,570],[660,390],[320,395]],oil:[]}
 ,
 /* Banked: a made-up 2 km seaside circuit in the spirit of Zandvoort, on the Vast map: a long home straight along the bottom,
    two chicanes and a hairpin at the back, and corners that lean inwards. The left-hand bowl (corner 3) and the 180 degree last corner,
    in the bottom right corner of the map, lean 18 degrees. */
 {name:'Banked',rev:6,size:5,terr:'seaside',ctrl:[[2991,3805],[2503,3805],[2079,3805],[1799,3804],[1627,3768],[1536,3707],[1488,3589],[1466,3391],[1474,3103],[1502,2899],[1569,2791],[1678,2745],[1853,2727],[2116,2728],[2298,2670],[2398,2558],[2436,2412],[2384,2271],[2285,2181],[2130,2144],[1923,2127],[1774,2074],[1686,1974],[1666,1817],[1737,1666],[1861,1583],[2066,1548],[2313,1542],[2473,1547],[2563,1581],[2608,1645],[2636,1745],[2670,1824],[2750,1875],[2909,1888],[3058,1867],[3133,1808],[3158,1725],[3190,1626],[3244,1570],[3345,1544],[3512,1543],[3767,1566],[3978,1654],[4078,1796],[4092,2003],[4043,2179],[3945,2270],[3755,2330],[3452,2351],[3172,2363],[2997,2374],[2886,2417],[2841,2482],[2840,2553],[2889,2624],[2985,2662],[3145,2675],[3336,2681],[3461,2709],[3517,2752],[3545,2835],[3569,2936],[3617,2999],[3725,3049],[3901,3062],[4157,3060],[4341,3059],[4460,3070],[4527,3110],[4576,3192],[4629,3307],[4699,3359],[4802,3372],[4969,3374],[5233,3373],[5489,3372],[5648,3388],[5748,3464],[5788,3592],[5750,3712],[5651,3789],[5509,3807],[5277,3805],[4909,3805],[4429,3805],[3949,3805],[3471,3805]],hgt:[3,3,3,3,3.5,3.5,4,4,4.5,5,5,5,5,4.5,4,4,4,4,4,5,5,5,5.5,6,5.5,5,4.5,4,3.5,3,2.5,2.5,2,2,2,2,2,2.5,3,3,3,3.5,3.5,3.5,4,4.5,5,5,5,4.5,4,3.5,3.5,3.5,3.5,3.5,3.5,4,4,4,4,4,4,4,4,4,4,4,3.5,3.5,3.5,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],bank:[0,0,0,7,11,13,12,6,0,0,0,0,-2,-10,-16,-18,-18,-18,-16,-10,-3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,9,14,15,13,14,12,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,17,18,18,18,17,11,0,0,0,0,0],oil:[]},
 /* Rallycross: based on the rallycross layout of Lydden Hill in England at half size, on the Giant map (900 m a lap).
    The first half of the lap was traced from OpenStreetMap ((c) OpenStreetMap contributors, ODbL). The chicane on the
    climb, the jump on the back straight and the banked left-hander after it are made up, and so are the heights there. */
 {name:'Rallycross',rev:3,size:3,ctrl:[[1339,1570],[1207,1512],[1086,1471],[1009,1415],[887,1325],[795,1225],[769,1134],[792,1050],[852,1000],[968,972],[1063,983],[1114,1021],[1158,1105],[1243,1220],[1418,1317],[1623,1406],[1755,1464],[1837,1522],[1907,1557],[1980,1553],[2025,1523],[2054,1459],[2062,1360],[2072,1270],[2112,1212],[2175,1175],[2218,1125],[2230,1050],[2234,940],[2236,800],[2238,660],[2245,540],[2268,435],[2315,372],[2375,370],[2423,420],[2438,510],[2440,620],[2440,730],[2440,820],[2440,865],[2440,910],[2440,955],[2440,985],[2440,1040],[2440,1110],[2440,1200],[2440,1310],[2440,1410],[2450,1495],[2485,1570],[2548,1623],[2630,1648],[2730,1654],[2825,1672],[2892,1725],[2916,1805],[2890,1892],[2820,1955],[2710,1982],[2530,1978],[2330,1950],[2141,1910],[2002,1880],[1829,1845],[1680,1758],[1604,1667],[1552,1607],[1499,1593],[1420,1599]],road:Array.from({length:70},(_,i)=>i>1&&i<16||i>53&&i<68?'gravel':''),hgt:[1,0.5,0.5,0,0,0.5,1.5,2.5,3,2.5,2.5,2,1,0.5,0.5,1,1,1.5,1.5,1.5,1.5,1.5,1.8,2.2,2.6,3,3.5,4,5,6.5,8,9,9.5,10,10,9.7,9,8,7.2,6.8,7,7.7,8.7,8.5,6.8,5.6,5,4.5,4,4,4,4,4,3.5,3,3,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2,2,1.5,1,1,1,1],bank:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-6,-14,-17,-17,-12,-3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],oil:[]},
 /* Rally: a made-up 3 km gravel stage through a forest, on the Vast map, that climbs to 20 m and drops back down again and again. */
 {name:'Rally',size:5,terr:'forest',ctrl:[[1426,3422],[1849,3437],[2265,3417],[2658,3322],[2932,3198],[3222,3231],[3484,3383],[3873,3421],[4286,3381],[4677,3298],[4945,3253],[5109,3191],[5198,3124],[5223,3059],[5184,2990],[5084,2912],[4889,2870],[4579,2832],[4239,2755],[4004,2592],[3808,2560],[3672,2638],[3494,2721],[3253,2691],[3096,2546],[3081,2366],[3130,2123],[3236,1979],[3474,1916],[3846,1959],[4251,2056],[4669,2122],[4972,2111],[5154,2031],[5229,1932],[5205,1792],[5106,1706],[4912,1658],[4632,1590],[4455,1473],[4394,1345],[4443,1221],[4589,1101],[4834,1063],[5025,987],[5127,898],[5140,814],[5075,695],[4895,600],[4569,579],[4156,632],[3851,694],[3696,803],[3635,914],[3660,1003],[3747,1108],[3802,1288],[3756,1445],[3585,1543],[3295,1504],[3080,1299],[3050,1064],[2963,778],[2745,602],[2421,599],[2220,734],[2163,890],[2229,1032],[2391,1197],[2559,1342],[2606,1535],[2550,1671],[2368,1766],[2073,1710],[1792,1443],[1673,1200],[1705,980],[1682,794],[1524,618],[1226,576],[937,659],[803,852],[811,1031],[961,1206],[1176,1290],[1316,1403],[1369,1568],[1303,1693],[1129,1817],[886,1898],[742,2076],[745,2278],[894,2437],[1183,2495],[1586,2443],[1969,2443],[2198,2528],[2304,2647],[2310,2755],[2222,2877],[2021,2942],[1702,2924],[1291,2875],[988,2941],[814,3038],[746,3151],[780,3297],[889,3373],[1101,3413]],road:Array(109).fill('gravel'),hgt:[1,1,1,1.5,2,3,4,7,10,13.5,15.5,17,18,18.5,19.5,20,20,19,16.5,14,11.5,9.5,6.5,3.5,1.5,0.5,0,0.5,2.5,6.5,11,15,17.5,19,20,20,19,17.5,13.5,11,9,7,4.5,2,0.5,0,0,0,1,4,9.5,13,15,17,18,19,20,19.5,18,14,9.5,6,2,0,1.5,4.5,7,9,12.5,16,18,19.5,19.5,17,12,8,5,2,0,1,4.5,7.5,10,13,15.5,18,19.5,20,19,16.5,13.5,10,7,3,1,2,5,7,8.5,10.5,9.5,7,3,1,0.5,0,0,0.5,1],oil:[]}
];
const DEFKEYS={p1:{gas:'ArrowUp',brake:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'},p2:{gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD'}};
const cfg={kb:JSON.parse(JSON.stringify(DEFKEYS)),col1:-1,col2:-1,cpRings:1,skidSnd:1,name1:'',name2:'',size:0,look1:1,look2:2,p:1,cpu:3,laps:5,lapsSel:5,lapsC:20,track:0,skill:1,oil:1,ghost:1,view:1,gfx:0};
let onlineRace=null;
let rec={};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('slw94cfg')||'{}'));rec=JSON.parse(localStorage.getItem('slw94rec')||'{}')}catch(e){}
if(![5,10,0].includes(cfg.lapsSel))cfg.lapsSel=5;
{const ok=o=>o&&['gas','brake','left','right'].every(a=>typeof o[a]==='string'&&o[a].length<32);if(!cfg.kb||!ok(cfg.kb.p1)||!ok(cfg.kb.p2))cfg.kb=JSON.parse(JSON.stringify(DEFKEYS))}cfg.cpu=Math.max(0,Math.min(4,cfg.cpu|0));
const savedIndex=(value,max,fallback)=>Number.isFinite(value)?Math.max(0,Math.min(max,Math.trunc(value))):fallback;
cfg.look1=savedIndex(cfg.look1,4,1);
cfg.look2=savedIndex(cfg.look2,4,2);
cfg.skill=savedIndex(cfg.skill,2,1);
cfg.gfx=cfg.gfx===1?1:0;
delete cfg.size; /* Old saves held a fixed pixel width; the game now always fits the window. */
const save=()=>{try{localStorage.setItem('slw94cfg',JSON.stringify(onlineRace?{...cfg,...onlineRace.saved}:cfg))}catch(e){}};
let CUSTOM=[];try{CUSTOM=JSON.parse(localStorage.getItem('slw94tracks')||'[]').filter(t=>t&&t.id&&Array.isArray(t.ctrl)&&t.ctrl.length>=4)}catch(e){}
const saveTracks=()=>{try{localStorage.setItem('slw94tracks',JSON.stringify(CUSTOM))}catch(e){}};
const allT=()=>TRACKS.concat(CUSTOM);
const tk=i=>i<TRACKS.length?i:(allT()[i]||{}).id;
const curName=()=>(allT()[cfg.track]||TRACKS[0]).name;
const seedFor=i=>{if(i<TRACKS.length)return i*977+5;let h=7;for(const ch of String(tk(i)))h=(h*31+ch.charCodeAt(0))|0;return h};
let recs={},ghosts={};
try{recs=JSON.parse(localStorage.getItem('slw94recs')||'{}');for(const k in rec)if(typeof rec[k]==='number'&&!(recs[k]&&recs[k].length))recs[k]=[{t:rec[k],n:'PLAYER',d:''}];
 for(let t=0;t<allT().length;t++){const g=localStorage.getItem('slw94g'+tk(t));if(g)ghosts[tk(t)]=JSON.parse(g)}}catch(e){}
/* A custom track with a built-in layout is folded into that built-in, unless it has its own road surface, terrain, heights or banking. */
{const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);let moved=false;
 CUSTOM=CUSTOM.filter(t=>{const b=TRACKS.findIndex(x=>same(x.ctrl,t.ctrl));if(b<0||t.road||t.terr||t.hgt||t.bank)return true;moved=true;
  if(recs[t.id]){recs[b]=(recs[b]||[]).concat(recs[t.id]).sort((x,y)=>x.t-y.t).slice(0,10);delete recs[t.id]}
  if(ghosts[t.id]&&(!ghosts[b]||ghosts[t.id].t<ghosts[b].t))ghosts[b]=ghosts[t.id];delete ghosts[t.id];
  try{localStorage.removeItem('slw94g'+t.id);if(ghosts[b])localStorage.setItem('slw94g'+b,JSON.stringify(ghosts[b]))}catch(e){}
  if(cfg.trackKey===t.id){cfg.track=b;cfg.trackKey=b}return false});
 if(typeof cfg.trackKey==='string'){const i=CUSTOM.findIndex(t=>t.id===cfg.trackKey);cfg.track=i>=0?TRACKS.length+i:0}
 cfg.track=Math.max(0,Math.min(allT().length-1,cfg.track|0));if(allT()[cfg.track].hidden)cfg.track=0;
 if(moved){saveTracks();try{localStorage.setItem('slw94recs',JSON.stringify(recs))}catch(e){};save()}}
const best=t=>recs[t]&&recs[t].length?recs[t][0].t:0;
const saveRecs=()=>{try{localStorage.setItem('slw94recs',JSON.stringify(recs))}catch(e){}};
const saveGhost=t=>{try{if(ghosts[t])localStorage.setItem('slw94g'+t,JSON.stringify(ghosts[t]));else localStorage.removeItem('slw94g'+t)}catch(e){}};
/* Live lap timer. Each human lap keeps split times at LTK evenly spaced points round the lap (c.spl). The timer at
   the top left compares the time so far with where each reference lap was at the same point:
   magenta = ahead of the track record (best lap stored on this track, by any driver), red = ahead of this driver's
   all-time best, green = ahead of their best this session, grey = behind all of them. Personal bests are kept per
   track and driver name in slw94pb; session bests live only until the page is closed. */
const LTK=100,SESS={};let PB={};try{PB=JSON.parse(localStorage.getItem('slw94pb')||'{}')||{}}catch(e){}
const savePB=()=>{try{localStorage.setItem('slw94pb',JSON.stringify(PB))}catch(e){}};
/* A built-in track whose layout has changed carries a rev number. Laps stored on an earlier layout are cleared once. */
{let R={};try{R=JSON.parse(localStorage.getItem('slw94rev')||'{}')||{}}catch(e){}let ch=false;
 TRACKS.forEach((t,i)=>{if(!t.rev||R[i]===t.rev)return;R[i]=t.rev;ch=true;delete recs[i];delete ghosts[i];delete PB[i];saveGhost(i)});
 if(ch){savePB();saveRecs();try{localStorage.setItem('slw94rev',JSON.stringify(R));const q=JSON.parse(localStorage.getItem('slw94rec')||'{}');for(const i in R)delete q[i];localStorage.setItem('slw94rec',JSON.stringify(q))}catch(e){}}}
const LTC={rec:'#ff4fd8',pb:'#ff3b3b',ses:'#3dff6a',slow:'#a0a4ad',none:'#ffffff'};
/* Split times for a stored lap without its own: from the ghost if it is that lap (else see lapRefs). */
const ghostSpl=new WeakMap();
function splitsOf(r,t){if(r.s&&r.s.length)return r.s;const g=ghosts[t];if(!g||Math.abs(g.t-r.t)>.005||!N)return null;
 if(ghostSpl.has(g))return ghostSpl.get(g);const f=g.f,s=[];let p=null,pi=0;
 for(let j=0;j+2<f.length;j+=3){const i=near(f[j],f[j+1]).i;if(p===null)p=i<N/2?i:i-N;else{let d=i-pi;if(d>N/2)d-=N;else if(d<-N/2)d+=N;p+=d}pi=i;
  const b=Math.floor(p/N*LTK);while(s.length<=b&&s.length<LTK)s.push(j/3/20)}
 const out=s.length>LTK/2?s:null;ghostSpl.set(g,out);return out}
function refAt(r,s,p){if(!s)return r.t*p/N;const f=p/N*LTK,k=Math.min(LTK-1,Math.floor(f)),a=s[k]!=null?s[k]:r.t*k/LTK,b=k+1<s.length?s[k+1]:r.t;return a+(b-a)*(f-k)}
function lapRefs(c){const t=tk(cfg.track),R=[],r=recs[t]&&recs[t][0],pb=PB[t]&&PB[t][c.name],ss=SESS[t+'|'+c.name];
 if(r)R.push(['rec',r,splitsOf(r,t)]);if(pb)R.push(['pb',pb,splitsOf(pb,t)]);if(ss)R.push(['ses',ss,ss.s]);
 /* A lap stored without splits borrows the shape of one that has them, stretched to its own time. */
 const sh=R.find(x=>x[2]);if(sh)for(const x of R)if(!x[2])x[2]=sh[2].map(v=>v*x[1].t/sh[1].t);return R}
function lapColour(c,lt,p){const R=lapRefs(c);if(!R.length)return['none',0];let worst=null;
 for(const[k,r,s]of R){const d=lt-(p>=N?r.t:refAt(r,s,p));if(d<=0)return[k,d,k];if(!worst||d<worst[1])worst=['slow',d,k]}return worst}
function splitRec(c,lt){if(c.done<0)return;const p=c.dist-c.done*N;if(p<0)return;const b=Math.min(LTK-1,Math.floor(p/N*LTK));while(c.spl.length<=b)c.spl.push(Math.round(lt*100)/100)}
/* Called when a counted lap is finished, before the records are updated, so the flash shows how it compared. */
function lapSplits(c,lt){let s=c.spl.slice(0,LTK);const t=tk(cfg.track);if(s.length<LTK/2)s=null;else{
 const last=s.length?s[s.length-1]:0,n0=s.length;for(let k=n0;k<LTK;k++)s.push(Math.round((last+(lt-last)*(k-n0+1)/(LTK-n0+1))*100)/100)}
 const[k,d,w]=lapColour(c,lt,N);c.lapFl={t:lt,k,d,w,until:raceT+3};
 const ss=SESS[t+'|'+c.name];if(!ss||lt<ss.t)SESS[t+'|'+c.name]={t:lt,s};
 const P=PB[t]=PB[t]||{};if(!P[c.name]||lt<P[c.name].t){P[c.name]={t:lt,s};savePB()}return s}
function lapTimerHUD(){if(state!=='race'&&state!=='done'&&state!=='count')return;let y=10;
 for(const c of cars){if(!c.human)continue;let lt,k,d,w,lbl='';
  if(c.lapFl&&raceT<c.lapFl.until&&state!=='count'){({t:lt,k,d,w}=c.lapFl);lbl='LAP '}
  else if(c.fin||state!=='race'||c.done<0){lt=state==='race'&&!c.fin?raceT-c.lapStart:0;k='none';d=0;if(c.fin){lt=c.best;lbl='BEST '}}
  else{lt=raceT-c.lapStart;[k,d,w]=lapColour(c,lt,clamp(c.dist-c.done*N,0,N))}
  const h=cfg.p>1?'P'+c.human+' ':'',col=LTC[k];cx.fillStyle='rgba(0,0,0,.55)';cx.beginPath();cx.roundRect(12,y,284,k==='none'?34:52,8);cx.fill();
  txt(h+lbl+fmt(lt),24,y+26,16,col,'left');
  if(k!=='none'){const tag={rec:'RECORD',pb:'YOUR BEST',ses:'SESSION BEST'}[w];txt((d>0?'+':'-')+Math.abs(d).toFixed(2)+' '+tag,24,y+44,9,col,'left')}
  y+=k==='none'?42:60}}
const esc=v=>String(v).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
const pname=h=>(String(cfg['name'+h]||'').trim().toUpperCase().slice(0,12))||'PLAYER '+h;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function lapDone(c,lt,s){
 if(onlineRace){
  if(onlineRace.mode==='time'){
   const frames=c.rec.slice(),fly=c.done>=1;
   if(!onlineRace.peerName&&!G&&frames.length>=9)G={t:lt,f:frames,fly,look:c.look,paint:c.paint};
   dispatchEvent(new CustomEvent('drift-online-lap',{detail:{track:cfg.track,seconds:lt,frames,fly,look:c.look}}));
  }
  return;
 }
 const t=tk(cfg.track),prev=best(t),list=recs[t]=recs[t]||[],d=new Date();
 list.push({t:lt,n:c.name,h:c.human,s:s||undefined,d:d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()});list.sort((a,b)=>a.t-b.t);if(list.length>10)list.length=10;saveRecs();
 if(!prev||lt<prev){newRec=c.name+' set a new lap record: '+fmt(lt);c.recMsg=2.5;beep(990,.12,'square',.08)}
 if(c.rec.length>6&&(!ghosts[t]||lt<ghosts[t].t)){ghosts[t]={t:lt,n:c.name,fly:c.done>=1,look:c.look,paint:c.paint,f:c.rec.slice()};saveGhost(t)}}
let seed=1;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI};
const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
const fmt=t=>t>=1e9?'--':Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
let S=[],AN=[],N=0,OIL=[],GATES=[],FLAGPOS=null,GOK=[];
let TREES=[],gDirty=true,sceneDirty=true;
const passed=(c,L)=>{let k=0;for(const g of GATES)if(c.gates.get(g)===L)k++;return k};

let curSeed=5;
function build(tr,sd,forceOil){
 WS=SIZES.includes(tr.size)?tr.size:1;WW=W*WS;WH=H*WS;Z=1/WS;TER=terrOf(tr.terr)||null;mapUse(tr);
 const p=tr.ctrl,n=p.length,raw=[];
 for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let k=0;k<24;k++){const t=k/24;raw.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)])}}
 S=[raw[0].slice()];SEG=[0];SET=[0];let acc=0,next=STEP;
 for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(next<=acc+L){const t=(next-acc)/L;S.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);SEG.push(i/24|0);SET.push((i%24+t)/24);next+=STEP}acc+=L}
 const z=S[S.length-1];if(Math.hypot(z[0]-S[0][0],z[1]-S[0][1])<STEP*.6){S.pop();SEG.pop();SET.pop()}
 {const mx=(p[0][0]+p[1][0])/2,my=(p[0][1]+p[1][1])/2;let bi=0,bd=1e12;S.forEach((q,i)=>{const d=(q[0]-mx)**2+(q[1]-my)**2;if(d<bd){bd=d;bi=i}});S=S.slice(bi).concat(S.slice(0,bi));SEG=SEG.slice(bi).concat(SEG.slice(0,bi));SET=SET.slice(bi).concat(SET.slice(0,bi))}
 {const rd=roadsOf(tr.road,n);SRF=SEG.map(k=>ROADS[rd[k]]||null)}
 N=S.length;NG=null;nearBuild();AN=S.map((q,i)=>{const a=S[(i+N-1)%N],b=S[(i+1)%N];return Math.atan2(b[1]-a[1],b[0]-a[0])});
 OIL=!(cfg.oil||forceOil)?[]:tr.oilXY?tr.oilXY.map(([x,y])=>({x,y,r:22})):(tr.oil||[]).map(([f,o])=>{const i=Math.floor(f*N),q=S[i];return{x:q[0]-Math.sin(AN[i])*o,y:q[1]+Math.cos(AN[i])*o,r:22}});
 {const K=AN.map((_,i)=>Math.abs(wrap(AN[(i+6)%N]-AN[(i-6+N)%N])));GATES=[];
  for(let i=0;i<N;i++){if(K[i]<.45)continue;let mx=true;for(let j=-14;j<=14;j++){const v=K[(i+j+N)%N];if(v>K[i]||(v===K[i]&&j<0))mx=false}
   if(mx&&GATES.every(g=>Math.min(Math.abs(g-i),N-Math.abs(g-i))>25))GATES.push(i)}GATES.sort((a,b)=>a-b)}
 crossings(tr.xing);relief(tr);for(const o of OIL)o.h=hAt(near(o.x,o.y).i,o.x,o.y);
 curSeed=sd;V2.init=0;sizeWorld();paint(sd);sk.setTransform(BR,0,0,BR,0,0);sk.clearRect(0,0,WW,WH);gDirty=true;
}
/* Crossings. XS lists every place the lap crosses itself: i and j are the two passes (track indices), th the crossing
   angle. A crossing is flat unless the track's xing list holds an overpass for it: [x,y,deg], where deg is the heading
   (mod 180) of the road that goes over. That road then rises to BH on ramps (ELV per track index, UPB = which overpass). */
const BH=22,BRM=18,cdist=(a,b)=>{const d=Math.abs(a-b)%N;return Math.min(d,N-d)},smooth=t=>t*t*(3-2*t);
let XS=[],ELV=new Float32Array(0),UPB=new Int16Array(0);
const xdeg=a=>Math.round(((a*180/Math.PI)%180+180)%180);
function crossings(xg){XS=[];
 for(let i=0;i<N;i++){const a=S[i],b=S[(i+1)%N],js=[];cellsNear(a[0],a[1],20,j=>{if(j>=i+40&&N-(j-i)>=40)js.push(j)});js.sort((p,q)=>p-q);for(const j of js){const c=S[j];if(Math.abs(a[0]-c[0])>20||Math.abs(a[1]-c[1])>20)continue;const d=S[(j+1)%N];
  if(segX(a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1])&&!XS.some(x=>cdist(x.i,i)<30&&cdist(x.j,j)<30)){const v=Math.abs(wrap(AN[i]-AN[j]));XS.push({i,j,x:(a[0]+c[0])/2,y:(a[1]+c[1])/2,th:Math.min(v,Math.PI-v),up:-1,lo:-1,P:0})}}}
 const used=new Set();
 for(const s of Array.isArray(xg)?xg:[]){let bx=null,bd=80;for(const x of XS){const d=Math.hypot(x.x-s[0],x.y-s[1]);if(d<bd&&!used.has(x)){bd=d;bx=x}}if(!bx)continue;used.add(bx);
  const sd=s[2]*Math.PI/180,df=k=>{const v=Math.abs(wrap(AN[k]-sd));return Math.min(v,Math.PI-v)};bx.up=df(bx.i)<=df(bx.j)?bx.i:bx.j;bx.lo=bx.up===bx.i?bx.j:bx.i;
  bx.P=Math.min(45,Math.ceil(((HW+10)*(1+Math.cos(bx.th))+24)/Math.max(.4,Math.sin(bx.th))/STEP)+2)}
 ELV=new Float32Array(N);UPB=new Int16Array(N).fill(-1);
 XS.forEach((x,q)=>{if(x.up<0)return;const L=x.P+BRM;for(let t=-L;t<=L;t++){const k=(x.up+t+N)%N,a=Math.abs(t),h=a<=x.P?BH:BH*smooth((L-a)/BRM);if(h>=ELV[k]){ELV[k]=h;UPB[k]=q}}})}
/* Height of the road at track index k, smoothed between samples using the point (x,y) on it. */
function hAt(k,x,y){if(!N||UPB[k]<0)return 0;const a=AN[k],f=clamp((Math.cos(a)*(x-S[k][0])+Math.sin(a)*(y-S[k][1]))/STEP,-1,1),k2=(k+(f<0?-1:1)+N)%N;return ELV[k]+(ELV[k2]-ELV[k])*Math.abs(f)}
/* Road height and banking. A custom track's hgt and bank lists hold one value per track point: metres above the ground
   (0 to HMAX) and degrees of lean (- left side low, + right side low). Between points they change smoothly. RZ and RB
   are the height of the middle of the road, in game units, and the lean, as a slope, at every track index (null on a
   track without any). RF is the ground those make: a height grid that holds the road at its height and lean out to the
   kerbs and falls away to the flat ground beyond. GH reads it like the terrain of a 3D map, so everything that follows
   the ground follows it too. A track with a 3D map takes its heights from that map instead. */
const HMAX=20,BMAX=20,REDGE=HW+6,BNK=1.25,BPULL=900,OFFSL=.25,FLY=1.5;
let SET=[],RZ=null,RB=null,RF=null;
const numsOf=(v,n,lo,hi)=>Array.from({length:n},(_,i)=>{const q=Array.isArray(v)?+v[i]:0;return isFinite(q)?clamp(q,lo,hi):0});
/* One value per track point to one per track index, without overshooting between points (monotone cubic). */
function alongTrack(v){const n=v.length,dl=v.map((a,i)=>v[(i+1)%n]-a),m=v.map((_,i)=>{const p=dl[(i+n-1)%n],q=dl[i];return p*q<=0?0:2*p*q/(p+q)});
 return Float32Array.from(SEG,(k,i)=>{const t=SET[i],u=1-t,k2=(k+1)%n;return v[k]*(1+2*t)*u*u+m[k]*t*u*u+v[k2]*t*t*(3-2*t)-m[k2]*t*t*u})}
function relief(tr){RZ=RB=RF=null;if(tr.map)return;const n=tr.ctrl.length,h=numsOf(tr.hgt,n,0,HMAX),b=numsOf(tr.bank,n,-BMAX,BMAX);
 if(!h.some(Boolean)&&!b.some(Boolean))return;RZ=alongTrack(h.map(v=>v*MPU));RB=alongTrack(b.map(v=>Math.tan(v*Math.PI/180)));
 /* Where roads cross, both are brought to one height and levelled out: halfway for a flat crossing, the height of the road
    underneath for an overpass (whose deck then rises from there). */
 for(const x of XS){const over=x.up>=0,P=over?x.P+BRM:Math.min(45,Math.ceil(((HW+10)*(1+Math.cos(x.th))+24)/Math.max(.4,Math.sin(x.th))/STEP)+2),M=26,z=over?RZ[x.lo]:(RZ[x.i]+RZ[x.j])/2;
  for(const c of[x.i,x.j])for(let t=-P-M;t<=P+M;t++){const k=((c+t)%N+N)%N,w=smooth(clamp((P+M-Math.abs(t))/M,0,1));RZ[k]+=(z-RZ[k])*w;RB[k]*=1-w}}
 reliefGrid()}
/* Each grid cell takes its height from the nearest stretch of road, blended with a second stretch if one is near, and
   with the flat ground as it gets further from the road. The land stays close to the road's own height beside it. By the
   sea it does so for the first few metres and then drops to the shore, so the water stays flat. */
function reliefGrid(){const sea=TER==='seaside',RM=sea?BEACH-REDGE-4:800,L0=400,R=REDGE+RM,cs=Math.max(8,2*WS),mg=Math.ceil((sea?420:RM+80)/cs),x0=-mg*cs,gw=Math.round(WW/cs)+1+2*mg,gh=Math.round(WH/cs)+1+2*mg,n=gw*gh;
 const d=new Float32Array(n),D1=new Float32Array(n).fill(1e12),D2=new Float32Array(n).fill(1e12),I1=new Int32Array(n).fill(-1),I2=new Int32Array(n).fill(-1);
 const rows=(i,f)=>{const[x,y]=S[i];for(let j=Math.max(0,Math.ceil((y-R-x0)/cs)),j1=Math.min(gh-1,Math.floor((y+R-x0)/cs));j<=j1;j++){const dy=x0+j*cs-y;f(j,dy,Math.sqrt(Math.max(0,R*R-dy*dy)),x)}};
 const cols=(x,lo,hi,j,f)=>{for(let q=Math.max(0,Math.ceil((x+lo-x0)/cs)),q1=Math.min(gw-1,Math.floor((x+hi-x0)/cs));q<=q1;q++)f(j*gw+q,x0+q*cs-x)};
 for(let i=0;i<N;i++)rows(i,(j,dy,w,x)=>cols(x,-w,w,j,(k,dx)=>{const e=dx*dx+dy*dy;if(e<D1[k]){D1[k]=e;I1[k]=i}}));
 /* The second stretch: only points of the road straight abreast of the cell count, so a road never blends with itself. */
 for(let i=0;i<N;i++){const c=Math.cos(AN[i]),s=Math.sin(AN[i]);rows(i,(j,dy,w,x)=>{let lo=-w,hi=w;if(Math.abs(c)>.05){const a=(-21-s*dy)/c,b=(21-s*dy)/c;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))}
  cols(x,lo,hi,j,(k,dx)=>{const e=dx*dx+dy*dy;if(e<D2[k]&&Math.abs(c*dx+s*dy)<=STEP*.6*(1+Math.sqrt(e)/150)&&cdist(i,I1[k])>6){D2[k]=e;I2[k]=i}})})}
 const val=(i,x,y)=>{const c=Math.cos(AN[i]),s=Math.sin(AN[i]),dx=x-S[i][0],dy=y-S[i][1],f=clamp((c*dx+s*dy)/STEP,-1,1),k=(i+(f<0?-1:1)+N)%N,u=Math.abs(f);
  return RZ[i]+(RZ[k]-RZ[i])*u-(RB[i]+(RB[k]-RB[i])*u)*clamp(c*dy-s*dx,-REDGE,REDGE)};
 const wt=e=>{const u=1-e/RM;if(u<=0)return 0;if(!sea)return(u*L0/e)**2;const s=smooth(Math.min(1,u*RM/(RM-30)));return s>=1?1e6/(e*e):s/(1-s)};
 for(let k=0;k<n;k++){if(I1[k]<0)continue;const x=x0+k%gw*cs,y=x0+Math.floor(k/gw)*cs,d1=Math.sqrt(D1[k]),d2=Math.sqrt(D2[k]),h1=val(I1[k],x,y),two=I2[k]>=0,h2=two?val(I2[k],x,y):0;
  if(d1<=REDGE){if(two&&d2<REDGE){const a=(REDGE+1-d1)**2,b=(REDGE+1-d2)**2;d[k]=(a*h1+b*h2)/(a+b)}else d[k]=h1}
  else{const a=wt(d1-REDGE),b=two?wt(d2-REDGE):0;d[k]=(a*h1+b*h2)/(a+b+1)}}
 /* Smooth the ground beside the road, never the road itself. */
 for(let r=0;r<(sea?2:16);r++){const o=d.slice();for(let j=1;j<gh-1;j++)for(let q=1;q<gw-1;q++){const k=j*gw+q;if(I1[k]<0||D1[k]<=REDGE*REDGE)continue;d[k]=(o[k]*4+(o[k-1]+o[k+1]+o[k-gw]+o[k+gw])*2+o[k-gw-1]+o[k-gw+1]+o[k+gw-1]+o[k+gw+1])/16}}
 let hi=0;for(let k=0;k<n;k++){const q=k%gw-mg,j=Math.floor(k/gw)-mg;if(d[k]<0&&(q<0||j<0||q*cs>WW||j*cs>WH))d[k]=0;if(d[k]>hi)hi=d[k]}
 RF={x0,gw,gh,cs,mg,d,hi}}
/* What banking does to the tyres in a turn: q = how steeply the road falls towards the inside of the turn (negative if it
   leans the wrong way). 20 degrees gives about 45% more or less cornering grip. */
const bankGrip=q=>clamp(1+BNK*q,.5,1.5);
/* The share of its usual bend speed a CPU car keeps for the banking at track index k, turning by tw. */
const bankPace=(k,tw)=>RB?Math.sqrt(bankGrip(RB[k]*clamp(tw*3,-1,1))):1;
function localAt(x,y,k0){let bi=k0,bd=1e12;for(let j=-20;j<=20;j++){const i=(k0+j+N)%N,dx=S[i][0]-x,dy=S[i][1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=i}}return bi}
const segX=(ax,ay,bx,by,cx_,cy_,dx,dy)=>{const o=(px,py,qx,qy,rx,ry)=>Math.sign((qx-px)*(ry-py)-(qy-py)*(rx-px));const a=o(ax,ay,bx,by,cx_,cy_),b=o(ax,ay,bx,by,dx,dy),c=o(cx_,cy_,dx,dy,ax,ay),d=o(cx_,cy_,dx,dy,bx,by);return a!==b&&c!==d};
/* Nearest track sample. The samples are kept in a grid of NGC-unit cells, searched ring by ring outwards, so this stays
   fast on long laps: once a sample is found within r rings, nothing in a further ring can be closer. */
const NGC=64;let NG=null;
function nearBuild(){const gw=Math.ceil(WW/NGC)+1,gh=Math.ceil(WH/NGC)+1,cells=new Array(gw*gh);
 for(let i=0;i<N;i++){const k=clamp(Math.floor(S[i][1]/NGC),0,gh-1)*gw+clamp(Math.floor(S[i][0]/NGC),0,gw-1);(cells[k]||(cells[k]=[])).push(i)}NG={gw,gh,cells}}
function cellsNear(x,y,r,f){const{gw,gh,cells}=NG,i0=Math.max(0,Math.floor((x-r)/NGC)),i1=Math.min(gw-1,Math.floor((x+r)/NGC)),j0=Math.max(0,Math.floor((y-r)/NGC)),j1=Math.min(gh-1,Math.floor((y+r)/NGC));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=cells[j*gw+i];if(c)for(const q of c)f(q)}}
function near(x,y){let bi=0,bd=1e18;
 if(!NG){for(let i=0;i<N;i++){const dx=S[i][0]-x,dy=S[i][1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=i}}return{i:bi,d:Math.sqrt(bd)}}
 const{gw,gh,cells}=NG,cx=clamp(Math.floor(x/NGC),0,gw-1),cy=clamp(Math.floor(y/NGC),0,gh-1),R=Math.max(gw,gh);let found=false;
 for(let r=0;r<=R;r++){for(let j=cy-r;j<=cy+r;j++){if(j<0||j>=gh)continue;const edge=j===cy-r||j===cy+r;
   for(let i=cx-r;i<=cx+r;i+=edge?1:2*r){if(i<0||i>=gw)continue;const c=cells[j*gw+i];if(!c)continue;
    for(const q of c){const dx=S[q][0]-x,dy=S[q][1]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=q;found=true}}}}
  if(found&&bd<=r*NGC*r*NGC)break}
 return{i:bi,d:Math.sqrt(bd)}}
function local(c){let bi=c.idx,bd=1e12;for(let j=-20;j<=20;j++){const i=(c.idx+j+N)%N,dx=S[i][0]-c.x,dy=S[i][1]-c.y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=i}}return bi}
function slot(k){const row=k>>1,side=k%2?1:-1,i=((N-4-row*7-(k%2)*3)%N+N)%N,a=AN[i];return{i,a,x:S[i][0]-Math.sin(a)*side*22,y:S[i][1]+Math.cos(a)*side*22}}

/* Track and skid canvases: R pixels per world unit, capped at ~4 MP so big maps stay fast to draw every frame. */
function sizeWorld(){BR=Math.min(R,Math.sqrt(4.2e6/(WW*WH)));const w=Math.round(WW*BR),h=Math.round(WH*BR);if(bg.width!==w||bg.height!==h){bg.width=w;bg.height=h}if(skid.width!==w||skid.height!==h){skid.width=w;skid.height=h}}
/* Terrain around the track (a custom track's terr; without one it is the classic grass and trees). TER is the theme of the
   track being shown. A theme sets the ground, verge, water and sky colours and scatters its own scenery (PROPS). It is
   only looks: like the classic trees, cars drive through it, so changing it keeps a track's records. */
const TERR={
 forest:{n:'Forest',base:'#2f6b33',cols:['#285d2c','#3a7a3b','#4d5a2c'],verge:['#9c8558','#8a7449','#ad9668'],sky:'#a9c8c0',dust:'#5a4224'},
 mountain:{n:'Mountain',base:'#76805a',cols:['#687250','#858d68','#7d7d74'],verge:['#a39a86','#928a77','#b3ab98'],sky:'#b4cbe2',dust:'#7d7564'},
 city:{n:'City',tile:96,base:'#8f9399',cols:['#878b91','#989ca2','#8b8f96'],verge:['#bdb8ac','#aea99d','#cac6bb'],sky:'#b9c6d6',dust:'#9a9a98'},
 seaside:{n:'Seaside',base:'#e6d5a2',cols:['#d8c48d','#f0e2b8','#dfcc97'],verge:['#c4a868','#b39757','#d2b87a'],water:['#2f8fc0','#3a9bca','#2883b3','#6bbcdc'],sky:'#8fd0ee',dust:'#cdb47c'},
 futuristic:{n:'Futuristic',tile:96,base:'#161c3c',cols:['#1a2146','#131834','#1d2550'],verge:['#3b3168','#332a5c','#473b7a'],sky:'#2b1c5c',dust:'#5a6ad0'}};
let TER=null,PROPS=[];
/* Road surfaces. A custom track's road lists one surface per section, the stretch from each track point to the next;
   '' or no list is asphalt. SEG and SRF give the section and surface (null = asphalt) at every track index. grip scales
   the cornering, braking and acceleration of asphalt on the road itself; kerbs, verge and oil are the same on every surface. Unlike the terrain
   it changes lap times, so changing it clears a track's records. */
const ROADS={
 gravel:{grip:.75,base:'#94836a',cols:['#7d6d56','#ab9a7f','#6f614d'],line:'rgba(255,255,255,.16)',mark:'rgba(255,255,255,.6)',skid:'rgba(62,46,26,.32)',dust:'#b8a684'},
 snow:{grip:.5,base:'#e4ebf2',cols:['#d3dde8','#f6f9fc','#c8d5e3'],line:'rgba(70,100,140,.3)',mark:'rgba(50,75,115,.6)',skid:'rgba(80,105,140,.34)',dust:'#ffffff'}};
let SEG=[],SRF=[];
const roadOf=v=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(ROADS,v)?v:'';
const roadsOf=(v,n)=>Array.from({length:n},(_,i)=>roadOf(Array.isArray(v)?v[i]:''));
/* Stretches of one surface along the road from track index a to b, as [from,to,surface]. */
function roadRuns(a,b){const L=[];for(let k=a;k<b;k++){const s=SRF[(k%N+N)%N],l=L[L.length-1];if(l&&l[2]===s)l[1]=k+1;else L.push([k,k+1,s])}return L}
/* The surface under a car: that of the nearest road, or of the car's own road where an overpass runs above or below it. */
const roadAt=(c,i)=>SRF[Math.abs(ELV[i]-(c.h||0))<8?i:c.idx];
const terrOf=v=>typeof v==='string'&&Object.prototype.hasOwnProperty.call(TERR,v)?v:'';
/* Seaside: how far the beach reaches from the middle of the road; beyond it is water. */
const BEACH=HW+128;
function tileCanvas(base,cols,n,size=64,over){const c=document.createElement('canvas');c.width=c.height=size;const q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,size,size);if(hqSoft)q.globalAlpha=.25;for(let i=0;i<n;i++){q.fillStyle=cols[i%cols.length];q.fillRect(rnd()*size|0,rnd()*size|0,2,2)}q.globalAlpha=1;if(over)over(q);return c}
/* The repeating ground tile of a theme; city streets and the futuristic grid run along its edges. */
function terrTile(id){const t=TERR[id];
 if(id==='city')return tileCanvas(t.base,t.cols,900,96,q=>{for(const[w,c]of[[9,'#c2c3c1'],[7,'#5f636b']]){q.fillStyle=c;q.fillRect(0,0,96,w);q.fillRect(0,96-w,96,w);q.fillRect(0,0,w,96);q.fillRect(96-w,0,w,96)}q.fillStyle='#5f636b';q.fillRect(0,0,96,7);q.fillRect(0,89,96,7)});
 if(id==='futuristic')return tileCanvas(t.base,t.cols,700,96,q=>{q.fillStyle='rgba(70,120,220,.35)';q.fillRect(47,0,2,96);q.fillRect(0,47,96,2);q.fillStyle='#2fb8d8';q.fillRect(0,0,96,1);q.fillRect(0,95,96,1);q.fillRect(0,0,1,96);q.fillRect(95,0,1,96)});
 return tileCanvas(t.base,t.cols,420)}
const waterTile=()=>{const w=TERR.seaside.water;return tileCanvas(w[0],w.slice(1,3),160,64,q=>{q.fillStyle=w[3];for(let i=0;i<9;i++)q.fillRect(rnd()*56|0,rnd()*64|0,8,1)})};
/* Pick the scenery inside the map, clear of the road. r = footprint radius, v = a random number for its variations. */
function scatter(){const id=TER,A=WS*WS,room=(x,y)=>near(x,y).d-HW-46,put=(k,x,y,r)=>PROPS.push({k,x,y,r,v:rnd()});
 const each=(n,f)=>{for(let k=0;k<n;k++){const x=16+rnd()*(WW-32),y=16+rnd()*(WH-32);f(x,y,room(x,y))}};
 const cells=f=>{for(let y=48;y<WH-40;y+=96)for(let x=48;x<WW-40;x+=96)f(x,y,room(x,y))};
 if(id==='forest')each(Math.min(760*A,7000),(x,y,d)=>{const r=9+rnd()*11;if(d>r)put(rnd()<.65?'pine':'tree',x,y,r)});
 else if(id==='mountain'){
  each(Math.min(70*A,1300),(x,y,d)=>{const r=Math.min(d,x-6,y-6,WW-x-6,WH-y-6,55+rnd()*95);if(r>34)put('peak',x,y,r)});
  each(Math.min(190*A,3500),(x,y,d)=>{const r=8+rnd()*8;if(d>r)put('pine',x,y,r)});
  each(Math.min(110*A,2000),(x,y,d)=>{const r=4+rnd()*9;if(d>r)put('rock',x,y,r)})}
 else if(id==='city')cells((x,y,d)=>{const r=Math.min(27+rnd()*10,d/1.3);if(r>15&&rnd()>.1)put('bldg',x,y,r);else for(const[a,b]of[[-20,-18],[18,-22],[0,20]])if(room(x+a,y+b)>9)put('tree',x+a,y+b,9)});
 else if(id==='seaside'){const land=(x,y,r)=>HM||near(x,y).d<BEACH-r-6;
  each(Math.min(260*A,4500),(x,y,d)=>{const r=9+rnd()*6,k=rnd();if(d>r&&land(x,y,r))put(k<.5?'palm':k<.75?'umb':k<.88?'hut':'rock',x,y,r)});
  if(!HM)each(Math.min(14*A,260),(x,y,d)=>{if(d>BEACH-HW-10&&Math.min(x,y,WW-x,WH-y)>24)put('boat',x,y,13+rnd()*6)})}
 else if(id==='futuristic')cells((x,y,d)=>{const r=Math.min(18+rnd()*14,d/1.3),k=rnd();if(r>13&&k<.75)put(k<.4?'tower':k<.6?'spire':'orb',x,y,r);else if(d>8)put('pylon',x,y,6)})}
/* One piece of scenery seen from above, for the 2D view, the editor and the minimap. */
function drawProp(g,{k,x,y,r,v}){
 const disc=(c,dx,dy,q)=>{g.fillStyle=c;g.beginPath();g.arc(x+dx,y+dy,q,0,7);g.fill()},rect=(c,dx,dy,w,h)=>{g.fillStyle=c;g.fillRect(x+dx-w/2,y+dy-h/2,w,h)},SH='rgba(0,0,0,.28)';
 const star=(c,q,n,inner,a0=0)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=a0+i*Math.PI/n,d=i%2?q*inner:q;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.closePath();g.fill()};
 if(k==='tree'){disc(SH,5,6,r);disc('#22592a',0,0,r);disc('#2f7a33',-r*.25,-r*.25,r*.66)}
 else if(k==='pine'){disc(SH,5,6,r*.9);star('#17452a',r,8,.72,v);star('#20583a',r*.66,8,.7,v+.3);star('#2f7049',r*.32,8,.7,v)}
 else if(k==='rock'){disc(SH,3,4,r);star('#7b7a75',r,4,.85,v*6);star('#9b9a94',r*.6,4,.85,v*6)}
 else if(k==='peak'){const n=7,a0=v*6,pt=(i,q)=>[x+Math.cos(a0+i*6.2832/n)*q,y+Math.sin(a0+i*6.2832/n)*q];disc('rgba(0,0,0,.2)',r*.12,r*.14,r*.95);
  for(const[q,lo,hi]of r>62?[[r,86,150],[r*.36,200,250]]:[[r,86,150]])for(let i=0;i<n;i++){const m=a0+(i+.5)*6.2832/n,l=Math.round(lo+(hi-lo)*(.5-.5*Math.cos(m-Math.PI/4)));g.fillStyle=g.strokeStyle=`rgb(${l},${l},${Math.round(l*.97)})`;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(...pt(i,q));g.lineTo(...pt(i+1,q));g.closePath();g.fill();g.stroke()}}
 else if(k==='bldg'){const w=r*2,h=r*(1.6+.4*((v*7)%1)),c=BLD[Math.floor(v*97)%BLD.length];rect('rgba(0,0,0,.35)',8,10,w,h);rect(shade(c,-.25),0,0,w,h);rect(c,0,0,w-6,h-6);rect('#6d7178',-r*.3,-r*.2,r*.5,r*.4);rect('#d5d7d8',r*.35,r*.25,r*.3,r*.3)}
 else if(k==='palm'){g.save();g.translate(5,6);star(SH,r,7,.3,v*6);g.restore();star('#2c8a3c',r,7,.3,v*6);star('#4cae4d',r*.7,7,.3,v*6+.4);disc('#7a5630',0,0,2)}
 else if(k==='umb'){disc(SH,4,5,r*.75);for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':UMB[Math.floor(v*97)%UMB.length];g.beginPath();g.moveTo(x,y);g.arc(x,y,r*.75,i*Math.PI/4,(i+1)*Math.PI/4);g.closePath();g.fill()}}
 else if(k==='hut'){const w=r*1.7;rect(SH,4,5,w,w);rect('#a86a3c',0,0,w,w);rect('#c98a52',-w/4,0,w/2,w)}
 else if(k==='boat'){g.save();g.translate(x,y);g.rotate(v*6.28);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r*.3,0,r*1.25,r*.5,0,0,7);g.fill();g.fillStyle='#f4f4f0';g.beginPath();g.ellipse(0,0,r,r*.36,0,0,7);g.fill();g.fillStyle=UMB[Math.floor(v*97)%UMB.length];g.beginPath();g.moveTo(r*.5,0);g.lineTo(-r*.6,-r*.1);g.lineTo(-r*.5,r*.5);g.closePath();g.fill();g.restore()}
 else{const c=NEON[Math.floor(v*97)%NEON.length];
  if(k==='tower'){rect('rgba(0,0,0,.4)',7,9,r*2,r*2);rect(c,0,0,r*2,r*2);rect('#232b60',0,0,r*2-4,r*2-4);rect(c,0,0,r*.5,r*.5)}
  else if(k==='spire'){disc('rgba(0,0,0,.4)',7,9,r*.8);disc(c,0,0,r*.8);disc('#2a3270',0,0,r*.8-2.5);disc(c,0,0,r*.25)}
  else if(k==='orb'){disc('rgba(0,0,0,.4)',7,9,r*.7);disc('#2a3270',0,0,r*.75);disc(c,0,0,r*.6);disc('rgba(255,255,255,.55)',-r*.2,-r*.2,r*.18)}
  else{disc('#2a3270',0,0,4);disc(c,0,0,2.4)}}}
const BLD=['#b7a58c','#9aa7b5','#c4bdb0','#a5705a','#7f8c9c','#d0c9b8'],UMB=['#e8402a','#2f7cf0','#f2c230','#f08a24','#22a7a9'],NEON=['#35e0ff','#ff4fd8','#8d6bff','#4dffb0'];
function paintBase(g,iso){
 const pat=(...a)=>g.createPattern(tileCanvas(...a),'repeat'),th=TER?TERR[TER]:null;
 const grass=th?g.createPattern(terrTile(TER),'repeat'):pat('#3c8a3a',['#357c33','#46993f','#2f6f2d'],420),sand=th?pat(th.verge[0],th.verge.slice(1),300):pat('#cdb47c',['#bba066','#dcc592'],300),tar=pat('#4a4d55',['#42454c','#555862','#3c3f45'],520);
 /* The loose surfaces' patterns leave the random sequence alone, so the trees stay put when a surface changes. */
 const top=new Map();{const s0=seed;for(const s of new Set(SRF))if(s)top.set(s,pat(s.base,s.cols,520));seed=s0}
 g.setLineDash([]);g.fillStyle=grass;g.fillRect(0,0,WW,WH);
 const path=r=>{g.beginPath();if(r){secPath(g,r[0],r[1]);return}g.moveTo(S[0][0],S[0][1]);for(let i=1;i<N;i++)g.lineTo(S[i][0],S[i][1]);g.closePath()};
 g.lineJoin='round';
 const st=(w,s,dash,r)=>{g.setLineDash(dash||[]);g.lineCap=dash||r?'butt':'round';g.lineWidth=w;g.strokeStyle=s;path(r);g.stroke()};
 /* Asphalt with its centre line (colour c), then any gravel and snow stretches over it. */
 const lay=(r,c)=>{st(2*HW,tar,null,r);if(!top.size){st(2,c,[20,24],r);return}
  for(const[a,b,s]of roadRuns(...(r||[0,N]))){if(s)st(2*HW,top.get(s),null,[a,b]);st(2,s?s.line:c,[20,24],[a,b])}};
 const road=r=>{st(2*(HW+26),sand,null,r);st(2*HW+12,'#d63a2a',null,r);st(2*HW+12,'#f4f4f4',[16,16],r);lay(r,'rgba(255,255,255,.26)')};
 /* Seaside: the land is a beach that follows the road, with shallows and foam where it meets the sea. */
 if(TER==='seaside'&&!HM){g.fillStyle=g.createPattern(waterTile(),'repeat');g.fillRect(0,0,WW,WH);st(2*BEACH+56,'rgba(120,214,226,.35)');st(2*BEACH+28,'rgba(140,224,230,.5)');st(2*BEACH+8,'#f2fbf8');st(2*BEACH,'#cdb888');st(2*BEACH-14,grass)}
 st(2*(HW+28),'rgba(0,0,0,.15)');road();
 /* Start line, grid boxes and oil. Drawn again after the overpasses, but only those on the matching level:
    on the bridge for the flat 2D view, on the ground for the 3D ground texture. */
 const marks=f=>{g.setLineDash([]);
 if(f(0)){g.save();g.translate(S[0][0],S[0][1]);g.rotate(AN[0]);
 for(let y=-HW,k=0;y<HW;y+=8,k++)for(let x=0;x<2;x++){g.fillStyle=(k+x)%2?'#111':'#fff';g.fillRect(-8+x*8,y,8,8)}g.restore()}
 g.lineWidth=2;
 for(let k=0;k<8;k++){const s=slot(k);if(!f(s.i))continue;g.strokeStyle=SRF[s.i]?SRF[s.i].mark:'rgba(255,255,255,.55)';g.save();g.translate(s.x,s.y);g.rotate(s.a);g.beginPath();g.moveTo(-14,-11);g.lineTo(18,-11);g.moveTo(18,-11);g.lineTo(18,11);g.moveTo(18,11);g.lineTo(-14,11);g.stroke();g.restore()}
 for(const o of OIL){if(!f(-1,o))continue;const r=g.createRadialGradient(o.x,o.y,2,o.x,o.y,o.r);r.addColorStop(0,'rgba(8,8,12,.95)');r.addColorStop(.7,'rgba(22,18,34,.85)');r.addColorStop(1,'rgba(22,18,34,0)');g.fillStyle=r;g.beginPath();g.ellipse(o.x,o.y,o.r,o.r*.75,o.x,0,7);g.fill();g.strokeStyle='rgba(150,100,230,.4)';g.beginPath();g.ellipse(o.x+3,o.y-2,o.r*.5,o.r*.28,o.y,0,7);g.stroke()}};
 marks(()=>true);
 /* Overpasses. Flat 2D: the raised road is redrawn on top as a bridge with parapets and a shadow. 3D ground texture:
    the raised road is grassed over (its deck is a mesh) and the road underneath is redrawn so it runs on unbroken. */
 for(const x of XS){if(x.up<0)continue;const L=x.P+BRM,u=[x.up-L,x.up+L];
  if(iso){st(2*(HW+28)+4,grass,null,[x.up-L+5,x.up+L-5]);st(2*(HW+28),'rgba(0,0,0,.15)',null,[x.lo-L,x.lo+L]);road([x.lo-L,x.lo+L])}
  else{g.save();g.translate(10,14);st(2*HW+18,'rgba(0,0,0,.32)',null,[x.up-x.P-8,x.up+x.P+8]);g.restore();bridgeDeck(u,lay,st)}}
 if(XS.some(x=>x.up>=0)){const hi=(i,o)=>o?(o.h||0)>3:UPB[i]>=0&&ELV[i]>3;marks(iso?(i,o)=>{const k=o?near(o.x,o.y).i:i;return!hi(i,o)&&XS.some(x=>x.up>=0&&cdist(k,x.lo)<=x.P+BRM)}:hi)}
}
function secPath(g,k0,k1){for(let t=k0;t<=k1;t++){const q=S[(t+N)%N];if(t===k0)g.moveTo(q[0],q[1]);else g.lineTo(q[0],q[1])}}
function bridgeDeck(r,lay,st){st(2*HW+18,'#55575e',null,r);st(2*HW+12,'#cfccc2',null,r);st(2*HW+12,'#a9a69c',[4,10],r);lay(r,'rgba(255,255,255,.5)')}
/* Hill shading of the track's own heights and banking, over the painted circuit. */
function shadeRelief(g,al){const s=RF.shade||(RF.shade=shadeOf(RF.d,RF.gw,RF.gh,RF.cs));g.save();g.globalAlpha=al;g.globalCompositeOperation='overlay';g.imageSmoothingEnabled=true;g.drawImage(s,RF.x0-RF.cs/2,RF.x0-RF.cs/2,RF.gw*RF.cs,RF.gh*RF.cs);g.restore()}
function paint(sd){
 seed=sd;const g=bg.getContext('2d');g.setTransform(BR,0,0,BR,0,0);paintBase(g);TREES=[];PROPS=[];
 /* 3D map: hill shading over the painted circuit, and the footprints of its solid objects. A map that brings its own
    trackside objects replaces the generated trees. */
 if(RF)shadeRelief(g,1);
 if(HM){g.save();g.globalCompositeOperation='overlay';g.imageSmoothingEnabled=true;g.drawImage(HM.shade,0,0,(HM.gw-1)*HCS,(HM.gh-1)*HCS);g.restore();
  g.lineJoin='round';for(const s of HM.sol){g.beginPath();s.p.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle='rgba(0,0,0,.25)';g.save();g.translate(4,5);g.fill();g.restore();g.fillStyle='#5b5146';g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1.5;g.stroke()}}
 if(TER){if(!(HM&&HM.props))scatter();for(const p of PROPS)drawProp(g,p)}
 else if(!(HM&&HM.props))for(let k=0;k<Math.min(300*WS*WS,6000);k++){const x=16+rnd()*(WW-32),y=16+rnd()*(WH-32),r=9+rnd()*11;if(near(x,y).d<HW+46+r)continue;TREES.push([x,y,r]);
  g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.arc(x+5,y+6,r,0,7);g.fill();g.fillStyle='#22592a';g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.fillStyle='#2f7a33';g.beginPath();g.arc(x-r*.25,y-r*.25,r*.66,0,7);g.fill();g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.arc(x-r*.4,y-r*.4,r*.3,0,7);g.fill()}
 flags(g);gateOK();gDirty=true;sceneDirty=true;
 BRG=XS.some(x=>x.up>=0);if(BRG){if(brg.width!==bg.width||brg.height!==bg.height){brg.width=bg.width;brg.height=bg.height}const q=brg.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,brg.width,brg.height);
  q.setTransform(BR,0,0,BR,0,0);q.lineJoin='round';q.lineCap='butt';q.lineWidth=2*HW+18;q.strokeStyle='#000';for(const x of XS)if(x.up>=0){const L=x.P+BRM;q.beginPath();secPath(q,x.up-L,x.up+L);q.stroke()}
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.drawImage(bg,0,0);q.globalCompositeOperation='source-over'}
 {const m=MINI.getContext('2d');m.clearRect(0,0,240,160);m.drawImage(bg,0,0,240,160)}
}
/* 3D ground texture: the same painted circuit at one texel per world unit, without the flat trees and flags. */
/* GT = texels per world unit: 1 up to Huge maps, less on bigger ones so the texture stays around 12 MP and within the GPU's limit. */
let GT=1,gFull=true;const GTL=256,gTiles=new Set();
function paintGround(){GT=Math.min(HQ?2:1,Math.sqrt((HQ?24e6:12e6)/(WW*WH)),((ren&&ren.capabilities.maxTextureSize)||8192)/Math.max(WW,WH));const w=Math.round(WW*GT),h=Math.round(WH*GT);
 if(gbase.width!==w||gbase.height!==h){gbase.width=gcan.width=w;gbase.height=gcan.height=h;if(gTex)gTex.dispose()}
 const s0=seed;seed=curSeed;gb.setTransform(GT,0,0,GT,0,0);hqSoft=HQ;paintBase(gb,true);hqSoft=false;if(HQ)paintIds();if(RF)shadeRelief(gb,.35);seed=s0;gDirty=true;gFull=true;gTiles.clear()}
/* Skid marks reach the 3D ground texture tile by tile: only the 256-texel tiles a skid touched are redrawn and sent to the GPU. */
function gMark(x,y){const a=Math.floor((x-3)*GT/GTL),b=Math.floor((x+3)*GT/GTL),c=Math.floor((y-3)*GT/GTL),d=Math.floor((y+3)*GT/GTL);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)if(i>=0&&j>=0)gTiles.add(j*10000+i)}
const gpc=document.createElement('canvas'),gpq=gpc.getContext('2d');
function gUpTiles(){const W2=gcan.width,H2=gcan.height,sx=BR/GT,v=new T.Vector2();let left=gTiles.size;
 for(const t of gTiles){gTex.generateMipmaps=HQ&&!--left;const x0=(t%10000)*GTL,y0=Math.floor(t/10000)*GTL,w=Math.min(GTL,W2-x0),h=Math.min(GTL,H2-y0);if(w<=0||h<=0)continue;
  gc.drawImage(gbase,x0,y0,w,h,x0,y0,w,h);gc.drawImage(skid,x0*sx,y0*sx,w*sx,h*sx,x0,y0,w,h);
  if(gpc.width!==w||gpc.height!==h){gpc.width=w;gpc.height=h}gpq.drawImage(gcan,x0,y0,w,h,0,0,w,h);
  v.set(x0,H2-y0-h);ren.copyTextureToTexture(v,{image:gpc},gTex)}
 gTex.generateMipmaps=HQ;gTiles.clear()}
function flagPos(gi,sd){const a=AN[gi],b0=Math.atan2(Math.cos(a)*sd,-Math.sin(a)*sd);
 for(let r=HW+20;r<=320;r+=2)for(let k=0;k<=34;k++){const b=b0+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/60,x=S[gi][0]+Math.cos(b)*r,y=S[gi][1]+Math.sin(b)*r;
  if(x<8||y<8||x>WW-8||y>WH-8)continue;const n=near(x,y),di=Math.abs(n.i-gi),an=AN[n.i],q=S[n.i],lat=-Math.sin(an)*(x-q[0])+Math.cos(an)*(y-q[1]);if(Math.min(di,N-di)<50&&Math.abs(n.d-(HW+27))<1.5&&Math.sign(lat)===sd)return[x,y]}
 return[S[gi][0]+Math.cos(b0)*(HW+27),S[gi][1]+Math.sin(b0)*(HW+27)]}
function gateOK(){GOK=[];for(let q=0;q+1<FLAGPOS.length;q+=2){const A=FLAGPOS[q],B=FLAGPOS[q+1],g=A[0];let ok=false;for(let k=-30;k<30&&!ok;k++){const p=S[(g+k+N)%N],r=S[(g+k+1+N)%N];if(segX(A[2],A[3],B[2],B[3],p[0],p[1],r[0],r[1]))ok=true}GOK.push(ok)}}
function flags(g){FLAGPOS=[];for(const gi of GATES){for(const sd of[-1,1]){const[x,y]=flagPos(gi,sd);FLAGPOS.push([gi,sd,x,y]);
 g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+4,y+5,9,4,0,0,7);g.fill();
 g.fillStyle='#1f5fe0';g.beginPath();g.moveTo(x,y-14);g.quadraticCurveTo(x+8,y-17,x+15,y-11);g.quadraticCurveTo(x+8,y-8,x,y-5);g.closePath();g.fill();
 g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.strokeStyle='#222';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y-15);g.stroke();
 g.fillStyle='#ddd';g.beginPath();g.arc(x,y-15,2,0,7);g.fill()}}}
const LOOKS=[{n:'R4',c:'#8e9399',base:'#8e9399'},{n:'R5',c:'#d32b22',base:'#d32b22'},{n:'M3',c:'#3a3d44',base:'#1d1f23'},{n:'Bunta',c:'#f2f2f0',base:'#f2f2f0'},{n:'Kart',c:'#2fa84f',base:'#2fa84f'}];
const PAINT=[{n:'White',c:'#f2f2f0'},{n:'Silver',c:'#9aa0a6'},{n:'Black',c:'#1d1f23'},{n:'Red',c:'#d32b22'},{n:'Orange',c:'#f07a1a'},{n:'Yellow',c:'#f2c230'},{n:'Green',c:'#2fa84f'},{n:'Blue',c:'#2f6fd8'}];
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),ch=[n>>16,n>>8&255,n&255].map(v=>Math.round(f>=0?v+(255-v)*f:v*(1+f)));return'#'+ch.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('')};
const paintOf=h=>{const v=cfg['col'+h];return v>=0&&PAINT[v]?PAINT[v].c:null};
function lookSprite(id,sc,col){sc=sc||R;const B=col||LOOKS[id].base,sh=f=>shade(B,f);const c=document.createElement('canvas');c.width=40*sc;c.height=24*sc;const g=c.getContext('2d');g.scale(sc,sc);
 const rr=(x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},fr=(f,...a)=>{g.fillStyle=f;g.fillRect(...a)},dot=(f,x,y,r)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const wheels=()=>{for(const[x,y]of[[7,2],[25,2],[7,18],[25,18]])fr('#111',x,y,8,4)},glass='#16202c';
 if(id===0){wheels();rr(4,5,32,14,3,B);fr('rgba(0,0,0,.18)',4,5,32,1.5);fr('rgba(0,0,0,.18)',4,17.5,32,1.5);
  rr(27,6,8,12,2,sh(.07));fr('#cfd3d6',35,6.5,1,11);dot('#fff8d0',34.3,8,1.3);dot('#fff8d0',34.3,16,1.3);
  rr(23,6.5,4,11,1,glass);fr('rgba(255,255,255,.35)',24,7.5,1,9);rr(8.5,6,14.5,12,1.5,sh(.2));for(const y of[8.8,11.6,14.4])fr(sh(.08),9,y,13.5,.8);
  rr(5.4,7,3,10,1,glass);fr('#cfd3d6',4,6.5,1,11);fr('#555',24,3.8,2,1.4);fr('#555',24,18.8,2,1.4)}
 else if(id===1){wheels();rr(4,5,32,14,6,B);fr('#222',9,5,22,1);fr('#222',9,18,22,1);
  rr(33.6,5.4,2.4,13.2,1.5,'#1a1a1a');rr(4,5.4,2.4,13.2,1.5,'#1a1a1a');fr('#fff3b0',32.4,7,1.4,2.6);fr('#fff3b0',32.4,14.4,1.4,2.6);
  rr(27,6.5,5,11,2,sh(-.06));rr(21.8,6.5,4.6,11,2,glass);fr('rgba(255,255,255,.35)',22.8,7.6,1,8.8);rr(11,6,10.8,12,3,sh(.14));rr(6.6,6.6,4.4,10.8,2,glass);fr('#333',23,3.8,2,1.4);fr('#333',23,18.8,2,1.4)}
 else if(id===2){wheels();rr(6,4.6,9.5,14.8,2,sh(-.1));rr(24.5,4.6,9.5,14.8,2,sh(-.1));rr(4,5,32,14,2,B);
  fr('rgba(255,255,255,.12)',6,7,28,.8);fr(sh(.1),27,6,.8,12);rr(21.8,6.5,4.6,11,1,'#0b1016');fr('rgba(255,255,255,.3)',22.8,7.6,1,8.8);
  rr(12.8,6,9,12,1.5,sh(.06));rr(9.6,6.5,3.2,11,1,'#0b1016');fr('#0a0a0a',4.4,5.6,1.6,12.8);fr('#0a0a0a',35,9.6,1,2);fr('#0a0a0a',35,12.4,1,2);
  fr('#e8f0ff',34.6,6.2,1.4,2.6);fr('#e8f0ff',34.6,15.2,1.4,2.6);fr('#111',23,3.8,2,1.4);fr('#111',23,18.8,2,1.4)}
 else if(id===3){wheels();rr(4,5,32,14,3,B);fr('#151515',4,5,32,1.7);fr('#151515',4,17.3,32,1.7);rr(34,5.4,2,13.2,1,'#151515');rr(4,5.4,1.8,13.2,1,'#151515');
  fr(sh(-.12),30,6.8,3,3);fr(sh(-.12),30,14.2,3,3);fr(sh(-.08),26.5,6.6,.8,10.8);rr(21.8,6.5,4.6,11,1,glass);fr('rgba(255,255,255,.4)',22.8,7.6,1,8.8);
  rr(11.5,6,10.3,12,1.5,sh(.3));rr(7,6.5,4.3,11,1,glass);fr('#151515',5.6,6,1.2,12);fr('#222',23,3.8,2,1.4);fr('#222',23,18.8,2,1.4)}
 else{fr('#0d0d0d',5,1.5,8,5.5);fr('#0d0d0d',5,17,8,5.5);fr('#0d0d0d',27,2.5,6,4.5);fr('#0d0d0d',27,17,6,4.5);
  fr('#8a8a8a',8.5,6,1.4,12);fr('#8a8a8a',29.4,6.5,1.2,11);rr(7.5,8,25,8,2,'#2b2b2b');fr('#777',4,13.5,4,4);
  rr(13,4.4,11,3,1.5,B);rr(13,16.6,11,3,1.5,B);rr(31,7,5,10,2.5,B);fr('#111',22.5,8.6,1.5,6.8);
  rr(11.5,8.4,7.5,7.2,2,'#111');rr(13.5,7.6,6,8.8,2.5,'#2f5fd0');dot('#f2c230',16.2,12,3.4);fr('#1d2b3a',18.2,10.4,1.3,3.2);fr('rgba(255,255,255,.5)',14.6,10.4,1.2,1.2)}
 return c}
/* Ghost car look: keep only ~15% of the original colour, the rest goes to a cool grey. */
function greyify(cv0){try{const g=cv0.getContext('2d'),d=g.getImageData(0,0,cv0.width,cv0.height),p=d.data;for(let k=0;k<p.length;k+=4){const l=.3*p[k]+.59*p[k+1]+.11*p[k+2],L=60+l*.75;p[k]=p[k]*.15+L*.85;p[k+1]=p[k+1]*.15+L*.85;p[k+2]=p[k+2]*.15+(L+12)*.85}g.putImageData(d,0,0)}catch(e){}return cv0}
function sprite(col){const c=document.createElement('canvas');c.width=40*R;c.height=24*R;const g=c.getContext('2d');g.scale(R,R);
 g.fillStyle='#111';for(const[x,y]of[[7,2],[25,2],[7,18],[25,18]])g.fillRect(x,y,8,4);
 g.fillStyle=col;g.beginPath();g.roundRect(4,5,32,14,5);g.fill();
 g.fillStyle='rgba(0,0,0,.3)';g.fillRect(4,4,4,16);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(9,11,11,2);
 g.fillStyle='#16202c';g.beginPath();g.roundRect(19,7,8,10,2);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(21,8,2,8);
 g.fillStyle='#fff3b0';g.fillRect(34,6,2,3);g.fillRect(34,15,2,3);return c}

let G=null,gT0=-1,gSpr=null;
let cars=[],state='menu',raceT=0,countT=0,goT=0,paused=false,firstFin=-1,endT=0,parts=[],lastBeep=4,newRec=null;
function mk(k,human,name,col){const s=slot(k);return{x:s.x,y:s.y,a:s.a,vx:0,vy:0,idx:s.i,dist:s.i-N,human,name,col,spr:sprite(col),done:-1,lapStart:0,best:1e9,fin:false,finT:0,skill:1,pow:1,h:0,up:false,lane:(rnd()-.5)*HW*.7,stuck:0,rev:0,xt:0,pw:null,bumpT:0,slip:0,sd:0,gates:new Map(),miss:0,rec:[],spl:[],recMsg:0}}
function setup(demo){
 build(allT()[cfg.track],seedFor(cfg.track));seed=(Date.now()%1e6)|0;cars=[];let k=0;
 const pl=[cfg.look1,cfg.look2].slice(0,demo?0:cfg.p),free=[0,1,2,3,4].filter(l=>!pl.includes(l));let fi=0;
 const lk=(c,l,p)=>{c.look=l;c.paint=p||null;c.col=p?(p==='#1d1f23'?'#3a3d44':p):LOOKS[l].c;c.spr=lookSprite(l,0,c.paint);return c};
 if(!demo&&onlineRace){
  const slot=onlineRace.slot||0;
  cars.push(lk(mk(slot,1,onlineRace.nickname,COLS[slot]),pl[0],paintOf(1)));
  if(onlineRace.peerName){const peer=lk(mk(1-slot,0,onlineRace.peerName,COLS[1-slot]),(pl[0]+1)%5);
   peer.remote=true;cars.push(peer)}
 }else if(!demo)for(let h=1;h<=cfg.p;h++)cars.push(lk(mk(k++,h,pname(h),COLS[h-1]),pl[h-1],paintOf(h)));
 const nc=demo?4:cfg.cpu,base=[.86,.95,.99][cfg.skill];
 for(let j=0;j<nc;j++){const c=lk(mk(k++,0,CPU[j],COLS[(demo?j:cfg.p+j)%8]),(free.length?free:[0,1,2,3,4])[fi++%(free.length||5)]);c.skill=demo?.95:base*(.95+rnd()*.05);c.pow=demo?1:(.93+.06*cfg.skill+rnd()*.03);cars.push(c)}
 parts=[];raceT=0;firstFin=-1;endT=0;paused=false;newRec=null;
}
const raceActive=()=>state==='count'||state==='race';
let setupTab='local',playMode='local',poseSentAt=0;
function menuTab(tab){
 setupTab=tab;
 const play=tab==='local'||tab==='online',records=tab==='records';
 if(play)playMode=tab;
 $('#gameLayout').dataset.menu=tab;
 $('#playMenu').hidden=!play;
 $('#onlinePanel').hidden=tab!=='online'&&!records;
 $('#onlineHeading').textContent=records?'Online leaderboard':'Online play';
 $('#onlineRacing').hidden=records;
 $('#onlineLeaderboard').hidden=!records;
 $('#recordsPanel').hidden=!records;
 $('#settingsPanel').hidden=tab!=='settings';
 $('#setupSec').hidden=tab!=='local';
 const selected={playTab:play,localTab:tab==='local',onlineTab:tab==='online',recordsTab:records,
  edBtn:tab==='editor',settingsTab:tab==='settings'};
 for(const [id,active] of Object.entries(selected))$('#'+id).setAttribute('aria-pressed',String(active));
 if(tab==='online'||records)dispatchEvent(new Event('drift-open-online'));
}
function openMenu(tab){
 if(raceActive()||onlineRace||mapWait||(state==='edit'&&tab==='editor'))return;
 if(state==='edit')edClose();
 if(state==='done')toMenu();
 recClose(false);
 if($('#keycfg').classList.contains('on'))kcClose(false);
 menuTab(tab);
 if(tab==='editor')edOpen();
}
for(const tab of ['local','online','records','settings'])$('#'+tab+'Tab').addEventListener('click',()=>openMenu(tab));
$('#playTab').addEventListener('click',()=>openMenu(playMode));
$('#edBtn').addEventListener('click',()=>openMenu('editor'));
function lockDeck(locked){
 const deck=$('#deck');deck.inert=locked;deck.classList.toggle('lock',locked);
 $('.game-menu').inert=locked||!!onlineRace;
 $('#gameLayout').classList.toggle('is-racing',locked||state==='done');
 if(locked)sizeUI();
}
function startOnline(options){
 if(raceActive()||state==='edit'||onlineRace||!TRACKS[options.track]||TRACKS[options.track].hidden)return false;
 const saved={track:cfg.track,trackKey:cfg.trackKey,p:cfg.p,cpu:cfg.cpu,oil:cfg.oil,laps:cfg.laps};
 onlineRace={...options,saved,returnTab:setupTab==='records'?'records':'online'};poseSentAt=0;
 Object.assign(cfg,{track:options.track,trackKey:options.track,p:1,cpu:0,oil:0});
 menuTab('race');$('#exitOnlineRace').hidden=false;
 start();
 return true;
}
function sendPose(force=false){
 if(!onlineRace?.peerName||(!force&&raceT-poseSentAt<.08))return;
 poseSentAt=raceT;
 const {x,y,a,vx,vy,h,dist,done,fin,finT,best}=cars[0];
 dispatchEvent(new CustomEvent('drift-online-pose',{detail:{x,y,a:wrap(a),vx,vy,h,dist,done,fin,finT,best}}));
}
function movePeer(car,dt){
 const target=car.target;if(!target)return;
 const blend=Math.min(1,dt*18);
 car.x+=(target.x-car.x)*blend;car.y+=(target.y-car.y)*blend;
 car.a+=wrap(target.a-car.a)*blend;car.h+=(target.h-car.h)*blend;if(RF)rise(car,dt);
 for(const key of ['vx','vy','dist','done','fin','finT','best'])car[key]=target[key];
 if(car.fin&&firstFin<0&&onlineRace.mode==='race')firstFin=raceT;
}
window.driftGame={
 tracks:TRACKS.map((track,id)=>({id,name:track.name,hidden:track.hidden})).filter(track=>!track.hidden),
 startOnline,
 leaveOnline(){if(onlineRace)toMenu()},
 remotePose(pose){const peer=cars.find(car=>car.remote);if(peer)peer.target=pose},
};
$('#exitOnlineRace').addEventListener('click',()=>window.driftGame.leaveOnline());
function start(){if(raceActive())return;
 /* A track with a 3D map waits for the map to finish loading, so the cars never jump onto the hills mid-race. */
 {const t=allT()[cfg.track],k=t&&t.map&&t.map.k;if(k&&MAPOK()&&mapBad!==k&&!(MAP&&MAP.k===k)){if(!mapWait){mapWait=1;hud();mapFetch(k).then(()=>{mapWait=0;start()})}return}}if(document.activeElement)document.activeElement.blur();cfg.laps=onlineRace?.laps||(cfg.lapsSel||clamp(cfg.lapsC|0||1,1,99));audio();setup(false);G=onlineRace?(onlineRace.ghost||null):(cfg.ghost&&cfg.cpu===0&&ghosts[tk(cfg.track)]?ghosts[tk(cfg.track)]:null);gT0=-1;gSpr=null;killGhost();$('#recs').classList.remove('on');state='count';countT=onlineRace?.countdown||3;lastBeep=4;$('#res').classList.remove('on');lockDeck(true);engines(true);if(document.activeElement)document.activeElement.blur();const r=$('.screen').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('.screen').scrollIntoView({block:'nearest',behavior:'smooth'})}
function toMenu(){
 if(onlineRace){
  const {saved,returnTab}=onlineRace;
  Object.assign(cfg,saved);onlineRace=null;$('#exitOnlineRace').hidden=true;$('#again').hidden=false;
  syncDeck();menuTab(returnTab);dispatchEvent(new Event('drift-online-exit'));
 }else if(setupTab==='editor')menuTab('local');
 state='menu';engines(false);$('#res').classList.remove('on');lockDeck(false);setup(true);
}

const keys=new Set(),codes=new Set(),touch=[0,0,0,0];
const kn=e=>{const key=e.key||'';return key.length===1?key.toLowerCase():key};
addEventListener('keydown',e=>{if(e.target?.closest?.('#onlinePanel')||kcCapture(e))return;const k=kn(e);if(!e.repeat)codes.add(e.code);
 if($('#recs').classList.contains('on')&&k==='Escape'){recClose();return}
 if($('#keycfg').classList.contains('on')){if(k==='Escape')kcClose();return}
 if(document.activeElement&&document.activeElement.tagName==='INPUT'&&document.activeElement.type!=='range'&&k!=='Enter')return;
 if(state==='edit'){if((k==='Delete'||k==='Backspace')&&edSel>=0){e.preventDefault();edDelPt()}else if(k==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();edUndo()}else if(k==='m')mute();else if(k==='3')viewT();else if(k==='f')fsT();else if(k==='h')keysT();return}
 if(state!=='menu'&&(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)||boundCodes().has(e.code)))e.preventDefault();
 keys.add(k);
 if(k==='Enter'&&setupTab==='local'&&(state==='menu'||state==='done')&&!e.repeat&&!e.target?.closest?.('button,summary,input,select,textarea,a')&&!$('#recs').classList.contains('on')&&!$('#keycfg').classList.contains('on')){e.preventDefault();start()}
 else if((k==='Escape'||k==='p')&&raceActive()&&!onlineRace){paused=!paused;engines(!paused)}
 else if(k==='q'&&(paused||onlineRace))toMenu();
 else if(k==='m')mute();
 else if(k==='3')viewT();else if(k==='f')fsT();
 else if(k==='h')keysT();
});
addEventListener('keyup',e=>{keys.delete(kn(e));codes.delete(e.code)});
addEventListener('blur',()=>{keys.clear();codes.clear()});
for(const b of document.querySelectorAll('#touch button')){const t=+b.dataset.t;const on=v=>e=>{e.preventDefault();touch[t]=v};b.addEventListener('pointerdown',on(1));for(const ev of['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,on(0))}
const ACTS=['gas','brake','left','right'];
function input(h){const K=cfg.kb['p'+h],O=cfg.p===1&&h===1?cfg.kb.p2:null;
 const on=a=>codes.has(K[a])||(O&&codes.has(O[a]))||(h===1&&!!touch[ACTS.indexOf(a)]);
 return{gas:on('gas'),brake:on('brake'),steer:(on('right')?1:0)-(on('left')?1:0)}}
function ai(c,dt){
 const sp=Math.hypot(c.vx,c.vy),q0=S[c.idx],off=Math.hypot(q0[0]-c.x,q0[1]-c.y)>HW-6,look=off?5:Math.round(9+sp/22),i=(c.idx+look)%N,an=AN[i],ln=off?0:c.lane;
 const tx=S[i][0]-Math.sin(an)*ln,ty=S[i][1]+Math.cos(an)*ln;
 const diff=wrap(Math.atan2(ty-c.y,tx-c.x)-c.a),steer=clamp(diff*2.8,-1,1);
 let curv=0,cw=0;for(let j=8;j<=44;j+=6){const w=wrap(AN[(c.idx+look+j)%N]-AN[(c.idx+look)%N]);if(Math.abs(w)>curv){curv=Math.abs(w);cw=w}}
 let lim=c.skill*Math.max(110,420-curv*260)*bankPace((c.idx+look+8)%N,cw);
 // Brake before sharp bends, accounting for both the bend speed and the distance to it.
 // The slipperiest surface on the way there sets how hard it can brake.
 let hold=SRF[c.idx]?SRF[c.idx].grip:1;
 for(let j=8;j<=48;j+=8){
  const at=(c.idx+j)%N;if(SRF[at])hold=Math.min(hold,SRF[at].grip);const tw=wrap(AN[(at+12)%N]-AN[at]),turn=Math.abs(tw);
  const bend=c.skill*Math.max(100,420-turn*290)*bankPace((at+6)%N,tw);
  /* Braking downhill takes longer, uphill it is shorter. */
  const drop=RZ?2*GSL*(RZ[c.idx]-RZ[at]):0;
  lim=Math.min(lim,Math.sqrt(Math.max(bend*bend*.5,bend*bend+2*470*hold*j*STEP-drop)));
 }
 /* On a straight the pace limit rises with the extra top speed; bends are taken as before. */
 const cap=c.skill*420;if(lim>cap*.98)lim*=1+c.xt;
 if(off)lim=Math.min(lim,155);
 for(const other of cars){
  if(other===c||Math.abs(other.h-c.h)>10)continue;
  const ahead=(other.idx-c.idx+N)%N*STEP;
  if(ahead>0&&ahead<90&&Math.hypot(other.x-c.x,other.y-c.y)<95){
   const gap=Math.hypot(other.vx,other.vy)+ahead*1.25;
   lim=Math.min(lim,Math.max(105,gap));
  }
 }
 if(c.rev>0){c.rev-=dt;return{gas:0,brake:1,steer:-steer}}
 if(sp<8){if((c.stuck+=dt)>1.2){c.rev=.9;c.stuck=0}}else c.stuck=0;
 if(rnd()<.002)c.lane=clamp(c.lane+(rnd()-.5)*30,-HW*.45,HW*.45);
 return{gas:sp<lim?1:0,brake:sp>lim+45?1:0,steer,cap,full:lim>cap*.98}}

/* Extra top speed. A car that reaches its top speed gains another XRATE of it per second while it stays flat out, up to
   XMAX, and loses the extra when it drops clearly below top speed. Top speed is where engine, drag and slope balance on
   the surface it is on; downhill it never has to beat the flat-road figure. CPU cars have a pace limit (u.cap) that is
   lower than that on asphalt, so for them the limit counts as top speed. */
const XRATE=.01,XMAX=.03,DRAG1=.35,DRAG2=.00212;
const topOf=a=>(Math.sqrt(DRAG1*DRAG1+4*DRAG2*Math.max(a,0))-DRAG1)/(2*DRAG2);
/* Updates c.xt, the extra as a share of top speed, and returns the acceleration that takes the car there. */
function extraTop(c,u,vf,slope,push,road,dt){
 if(!road||vf<90){c.xt=0;return 0}
 /* Within a step the engine acts before the drag, so cars settle one step of engine power below the balance point. */
 const pull=GSL*slope,flat=topOf(push)-push*dt,top=Math.max(0,topOf(push-pull)-push*dt),ref=Math.min(flat,top,u.cap||1e9);
 if(vf<ref*.98)c.xt=0;
 const go=(u.cap?u.full:u.gas)&&c.xt<XMAX&&vf>=ref*.995&&vf<=Math.max(flat,top)*(1.01+c.xt);
 if(go)c.xt=Math.min(XMAX,c.xt+XRATE*dt);
 if(!u.gas||!c.xt)return 0;
 let p=push;for(let k=0;k<3;k++){const t=top*(1+c.xt)+p*dt;p=DRAG1*t+DRAG2*t*t+pull}
 return p-push+(go?XRATE*top:0)}

/* Height of a car on a track with road heights. gz = its height, vz = its speed upwards, air = how far it is above the
   ground. Where the ground drops away faster than the car falls (over a jump or a sharp crest) it flies until it lands.
   Up to FLY units it still counts as touching the ground, as if on its springs. Returns how hard it landed, or 0. */
function rise(c,dt){const g=GH(c.x,c.y),was=c.air||0;if(c.gz===undefined){c.gz=g;c.vz=c.air=0;return 0}
 const v=(c.vz||0)-GSL*dt,z=c.gz+v*dt;if(z>g){c.gz=z;c.vz=v;c.air=z-g;return 0}
 c.gz=g;c.vz=(g-GH(c.x-c.vx*dt,c.y-c.vy*dt))/dt;c.air=0;return was>FLY?Math.max(0,c.vz-v):0}
const NOKEYS={gas:0,brake:0,steer:0};
function phys(c,u,dt){
 /* In the air the tyres do nothing: no engine, brakes, steering or grip until the car lands. Air drag is
    left out too, as there is no engine to work against it, so a jump costs only a few percent of the speed. */
 const thr=u.gas,fly=!!RF&&c.air>FLY;if(fly)u=NOKEYS;
 const ca=Math.cos(c.a),sa=Math.sin(c.a);let vf=c.vx*ca+c.vy*sa,vr=-c.vx*sa+c.vy*ca;
 const n=near(c.x,c.y);let oil=false;for(const o of OIL)if((c.x-o.x)**2+(c.y-o.y)**2<o.r*o.r&&Math.abs((c.h||0)-(o.h||0))<8)oil=true;
 const surf=n.d<HW+6?0:n.d<HW+28?1:2,loose=surf===0?roadAt(c,n.i):null,hold=loose?loose.grip:1,drag=fly?.05:[DRAG1,4.3,6.57][surf];
 if(c.human&&u.gas&&u.steer&&vf>90&&(c.slip===0||u.steer===c.sd)){c.sd=u.steer;c.slip=Math.min(1,c.slip+dt*1.5)}
 else c.slip=Math.max(0,c.slip-dt*(u.steer&&u.steer!==c.sd?2.78:u.gas?.96:1.91));
 /* Raised or banked road: gx,gy = slope of the ground. Banking that leans into the turn holds the tyres better, leaning
    away it holds them worse; the way the car slides (vr) tells which way it is turning. */
 let gx=0,gy=0,bk=1;if(RF&&!fly){const q=RF.cs;gx=(GH(c.x+q,c.y)-GH(c.x-q,c.y))/(2*q);gy=(GH(c.x,c.y+q)-GH(c.x,c.y-q))/(2*q);if(surf<2){const lean=(sa*gx-ca*gy)*clamp(-vr/30,-1,1);bk=bankGrip(lean);
  /* Leaning into the turn, the slope itself also pulls the car round, which costs no speed. */
  if(lean>0)vr-=Math.sign(vr)*Math.min(Math.abs(vr),BPULL*lean*dt)}}
 const grip=(oil?.145:[3.33,2.05,7.7][surf]*hold)*(1-.85*c.slip)*bk*(fly?0:1);
 c.thr=thr;const push=568*c.pow*(surf===2?.75:1)*hold;let sx=gx,sy=gy;
 if(HM&&surf===0){sx=(GH(c.x+HCS,c.y)-GH(c.x-HCS,c.y))/(2*HCS);sy=(GH(c.x,c.y+HCS)-GH(c.x,c.y-HCS))/(2*HCS)}
 const extra=extraTop(c,u,vf,ca*sx+sa*sy,push,surf===0,dt);if(u.gas)vf+=(push+extra)*dt;
 if(u.brake){if(vf>8)vf-=760*hold*dt;else vf=Math.max(vf-300*hold*dt,-150)}
 vf-=(vf*drag+(fly?0:vf*Math.abs(vf)*DRAG2))*dt;if(!u.gas&&!u.brake&&Math.abs(vf)<6)vf*=.9;
 const sp=Math.hypot(vf,vr);c.a+=u.steer*3.68*clamp(vf/90,-1,1)*(1-.3*Math.min(1,sp/380))*dt+(fly?0:c.sd*c.slip*c.slip*5.2*clamp(vf/220,0,1)*dt);
 vr*=Math.exp(-grip/1.15*(.45+.55*Math.min(1,Math.abs(vr)/70))*dt);c.vx=ca*vf-sa*vr;c.vy=sa*vf+ca*vr;
 const cb=Math.cos(c.a),sb=Math.sin(c.a),rx=c.x-cb*9,ry=c.y-sb*9,ox=-sb*7,oy=cb*7,w1=[rx+ox,ry+oy],w2=[rx-ox,ry-oy];
 const slide=Math.abs(vr);c.skid=(slide>55||(u.brake&&vf>120))&&!oil&&!fly;c.sq=oil||fly||surf!==0||loose?0:Math.max(clamp((slide-45)/180,0,1),u.brake&&vf>120?.55:0);c.scr=(surf===1||loose)&&!fly&&sp>40?clamp((slide+sp*.15)/220,0,1):0;
 if(c.skid&&c.pw&&!(c.h>2)){sk.strokeStyle=surf===2?'rgba(70,45,15,.35)':loose?loose.skid:'rgba(12,12,12,.3)';sk.lineWidth=3;sk.beginPath();sk.moveTo(c.pw[0][0],c.pw[0][1]);sk.lineTo(w1[0],w1[1]);sk.moveTo(c.pw[1][0],c.pw[1][1]);sk.lineTo(w2[0],w2[1]);sk.stroke();gDirty=true;gMark(w1[0],w1[1]);gMark(w2[0],w2[1]);
  if((slide>110||c.slip>.4)&&rnd()<.3+c.slip*.4&&parts.length<260)parts.push({x:rx,y:ry,h:(c.h||0)+(c.gz||0),vx:(rnd()-.5)*30,vy:(rnd()-.5)*30,life:1,r:4,a:.45,col:surf===2?(TER?TERR[TER].dust:'#8a6a3a'):loose?loose.dust:'#d8d8d8'})}
 if(surf===2&&!fly&&sp>70&&rnd()<.2&&parts.length<260)parts.push({x:rx,y:ry,h:c.gz||0,vx:-c.vx*.1,vy:-c.vy*.1,life:1,r:3,a:.6,col:TER?TERR[TER].dust:'#6b4a22'});
 if(loose&&!fly&&sp>110&&rnd()<.12&&parts.length<200)parts.push({x:rx,y:ry,h:(c.h||0)+(c.gz||0),vx:-c.vx*.1,vy:-c.vy*.1,life:.8,r:3,a:.4,col:loose.dust});
  /* 3D map: gravity pulls the car down the slope it is on. */
 if(HM){const g1=GH(c.x+HCS,c.y)-GH(c.x-HCS,c.y),g2=GH(c.x,c.y+HCS)-GH(c.x,c.y-HCS);c.vx-=GSL*g1/(2*HCS)*dt;c.vy-=GSL*g2/(2*HCS)*dt}
 /* Road heights: uphill slows the car and downhill speeds it up. On the road the tyres hold it against the banking; on the
    grass it slides down whichever way the ground falls. A slope beside the road never pulls
    harder than OFFSL, or a car that ran off could not climb back up a steep bank. */
 else if(RF&&!fly){const k=GSL*dt*(surf?Math.min(1,OFFSL/(Math.hypot(gx,gy)||1)):1);if(surf<2){const g=k*(ca*gx+sa*gy);c.vx-=g*ca;c.vy-=g*sa}else{c.vx-=k*gx;c.vy-=k*gy}}
 c.pw=[w1,w2];const ox0=c.x,oy0=c.y;c.x+=c.vx*dt;c.y+=c.vy*dt;
 if(FLAGPOS)for(const f of FLAGPOS){if(Math.abs(c.x-f[2])>40||Math.abs(c.y-f[3])>40)continue;
  for(const o of[-9,9]){const ca2=Math.cos(c.a),sa2=Math.sin(c.a),px=c.x+ca2*o,py=c.y+sa2*o,dx=px-f[2],dy=py-f[3],d=Math.hypot(dx,dy);
   if(d<13&&d>.01){const nx=dx/d,ny=dy/d;c.x+=nx*(13-d);c.y+=ny*(13-d);const vn=c.vx*nx+c.vy*ny;
    if(vn<0){c.vx-=1.5*vn*nx;c.vy-=1.5*vn*ny;c.vx*=.9;c.vy*=.9;c.a+=(ca2*o*ny-sa2*o*nx)*(-vn)*.00025;bump(c,-vn)}}}}
 /* Solid objects of a 3D map: both ends of the car bounce off their footprint, like the flag poles. */
 if(HM&&HM.sol.length&&!(c.h>3)){const gz=GH(c.x,c.y);for(const o of[-9,9]){const ca2=Math.cos(c.a),sa2=Math.sin(c.a),hit=solidHit(c.x+ca2*o,c.y+sa2*o,8,gz);if(!hit)continue;const[nx,ny,pen]=hit;c.x+=nx*pen;c.y+=ny*pen;const vn=c.vx*nx+c.vy*ny;
  if(vn<0){c.vx-=1.5*vn*nx;c.vy-=1.5*vn*ny;c.vx*=.9;c.vy*=.9;c.a+=(ca2*o*ny-sa2*o*nx)*(-vn)*.00025;bump(c,-vn)}}}
 const m=near(c.x,c.y);
  c.x=clamp(c.x,12,WW-12);c.y=clamp(c.y,12,WH-12);
 const uw=x=>x>N/2?x-N:x<-N/2?x+N:x;let i=m.i;if(Math.abs(uw(i-c.idx))>30)i=local(c);const d=uw(i-c.idx);if(FLAGPOS){const dn=c.dist+d;for(let q=0;q+1<FLAGPOS.length;q+=2){const A=FLAGPOS[q],B=FLAGPOS[q+1],g=A[0];
  const ux=B[2]-A[2],uy=B[3]-A[3],ul=Math.hypot(ux,uy)||1,ex=ux/ul*12,ey=uy/ul*12;
  const hit=GOK[q>>1]?segX(ox0,oy0,c.x,c.y,A[2]-ex,A[3]-ey,B[2]+ex,B[3]+ey):(d>0&&(g-c.idx+N)%N>0&&(g-c.idx+N)%N<=d);
  if(hit){let cand=Math.floor(dn/N)*N+g;if(cand>dn+N/2)cand-=N;else if(cand<dn-N/2)cand+=N;const L=Math.floor(cand/N);
   if(c.gates.get(g)!==L){c.gates.set(g,L);if(c.human&&state==='race'&&!c.fin&&L===c.done)beep(1250,.05,'square',.04)}}}}
 c.idx=i;c.dist+=d;
 /* Overpasses: a car on the raised road is held on the deck by its parapets; a car on any other road bounces off the
    sides of the ramps. Cars on different levels never touch (see collide). */
 c.up=UPB[i]>=0;c.h=hAt(i,c.x,c.y);
 if(!RF)c.gz=GH(c.x,c.y);else{const hit=rise(c,dt);if(hit>25){bump(c,hit*2);for(let k=0;k<6&&parts.length<260;k++)parts.push({x:c.x,y:c.y,h:(c.h||0)+c.gz,vx:(rnd()-.5)*70,vy:(rnd()-.5)*70,life:1,r:4,a:.4,col:loose?loose.dust:surf===2?(TER?TERR[TER].dust:'#8a6a3a'):'#c8c8c8'})}}
 const wall=(px,py,nx,ny,pen)=>{c.x+=nx*pen;c.y+=ny*pen;const vn=c.vx*nx+c.vy*ny;if(vn<0){c.vx-=1.5*vn*nx;c.vy-=1.5*vn*ny;c.vx*=.94;c.vy*=.94;bump(c,-vn)}};
 if(c.h>3){const q=S[i],nx=-Math.sin(AN[i]),ny=Math.cos(AN[i]),lat=nx*(c.x-q[0])+ny*(c.y-q[1]),lim=HW-9;if(Math.abs(lat)>lim){const sg=Math.sign(lat);wall(0,0,-nx*sg,-ny*sg,Math.abs(lat)-lim)}}
 else if(BRG){const r=near(c.x,c.y),e=ELV[r.i];if(e>6&&e<BH-.5&&cdist(r.i,i)>30&&r.d<HW+8&&r.d>.01){const q=S[r.i];wall(0,0,(c.x-q[0])/r.d,(c.y-q[1])/r.d,HW+8-r.d)}}
 /* Finish line as a real line: crossing it forwards with every checkpoint of this lap passed always completes the
    lap, even if the progress tracker has fallen behind (it is then re-synced). */
 if(state==='race'&&c.done>=0&&!c.fin){const a0=AN[0],q0=S[0],fw=(x,y)=>Math.cos(a0)*(x-q0[0])+Math.sin(a0)*(y-q0[1]),lat=-Math.sin(a0)*(c.x-q0[0])+Math.cos(a0)*(c.y-q0[1]);
  if(Math.abs(lat)<HW+30&&fw(ox0,oy0)<0&&fw(c.x,c.y)>=0&&Math.floor(c.dist/N)<=c.done&&passed(c,c.done)===GATES.length){const g=near(c.x,c.y);c.idx=g.i;c.dist=(c.done+1)*N+(g.i<N/2?g.i:0);c.resync=(c.resync||0)+1}}
 if(state==='race'){const done=Math.floor(c.dist/N);
  if(done>c.done&&c.done>=0&&!c.fin&&passed(c,c.done)<GATES.length){c.missG=GATES.filter(g=>c.gates.get(g)!==c.done);c.dist-=N;c.lapStart=raceT;c.rec=[];c.spl=[];if(c.human===1&&G)gT0=raceT;for(const[g,v]of c.gates)if(v===c.done)c.gates.delete(g);if(c.human){c.miss=2.5;beep(140,.45,'sawtooth',.12)}}
  else if(done>c.done){if(c.done>=0){const lt=raceT-c.lapStart;if(lt<c.best)c.best=lt;
    if(c.human&&!c.fin)lapDone(c,lt,lapSplits(c,lt));c.lapStart=raceT;c.rec=[];c.spl=[];if(c.human===1&&G)gT0=raceT}
   else{c.spl=[];if(c.human===1&&G&&G.fly)gT0=raceT}
   c.done=done;if(c.done>=1&&c.human&&!c.fin)beep(660,.08,'square',.08);
   if(done>=cfg.laps&&!c.fin){c.fin=true;c.finT=raceT;if(firstFin<0)firstFin=raceT;if(c.human){beep(880,.15);setTimeout(()=>beep(1320,.25),150)}}}}
}
function collide(){if(onlineRace?.mode==='time')return;for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(Math.abs((a.h||0)+(a.air||0)-(b.h||0)-(b.air||0))>10)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
 if(d<22&&d>.01){const nx=dx/d,ny=dy/d,o=(22-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
  if(rv<0){const J=-1.4*rv/2;a.vx-=J*nx;a.vy-=J*ny;b.vx+=J*nx;b.vy+=J*ny;a.a+=(rnd()-.5)*.08;b.a+=(rnd()-.5)*.08;bump(a,-rv)}}}}
const standings=()=>cars.slice().sort((a,b)=>a.fin&&b.fin?a.finT-b.finT:a.fin?-1:b.fin?1:b.dist-a.dist);

function tick(dt){
 if(state==='edit'||(onlineRace&&state==='done'))return;
 if(state==='count'){for(const c of cars)exhaust(c,c.human?input(c.human).gas:false,dt);countT-=dt;const c=Math.ceil(countT);if(c<lastBeep&&c>0){lastBeep=c;beep(440,.15)}if(countT<=0){state='race';goT=1;beep(880,.35);if(G&&!G.fly)gT0=0}}
 else if(state==='race'){raceT+=dt;goT=Math.max(0,goT-dt);for(const c of cars){if(c.remote){movePeer(c,dt);continue}phys(c,c.human&&!c.fin?input(c.human):ai(c,dt),dt);exhaust(c,!!c.thr,dt);if(c.human&&!c.fin&&c.rec.length<36000){const n=Math.floor((raceT-c.lapStart)*20);while(c.rec.length/3<=n)c.rec.push(Math.round(c.x),Math.round(c.y),Math.round(c.a*100))}if(c.human&&!c.fin)splitRec(c,raceT-c.lapStart)}collide();sendPose();
  const competitors=onlineRace?.mode==='race'?cars:cars.filter(c=>c.human);
  if(competitors.every(c=>c.fin)||(firstFin>=0&&raceT-firstFin>25)){if((endT+=dt)>1.5)finish()}}
 else{for(const c of cars){phys(c,ai(c,dt),dt);exhaust(c,!!c.thr,dt)}collide()}
 for(const c of cars){c.miss=Math.max(0,c.miss-dt);c.recMsg=Math.max(0,c.recMsg-dt)}
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.4}parts=parts.filter(p=>p.life>0);
}
function finish(){sendPose(true);state='done';engines(false);lockDeck(false);
 const st=onlineRace?.mode==='time'?cars.slice().sort((a,b)=>a.best-b.best):standings(),h=st.find(c=>c.human),hp=st.indexOf(h)+1;
 $('#again').hidden=!!onlineRace;
 $('#resT').textContent=onlineRace?.mode==='time'?'TIME ATTACK':hp===1?(cfg.p===2?h.name+' WINS!':'YOU WIN!'):'RESULTS';
 $('#resL').innerHTML=st.map((c,i)=>`<li class="${c.human?'me':''}"><b>${i+1}.</b><i style="background:${c.col}"></i><span class="n">${esc(c.name)}</span><span class="t">${c.fin?fmt(c.finT):'lap '+Math.max(1,Math.min(cfg.laps,c.done+1))+'/'+cfg.laps} · best ${fmt(c.best)}</span></li>`).join('');
 $('#resN').textContent=newRec||('Lap record on '+curName()+': '+(best(tk(cfg.track))?fmt(best(tk(cfg.track))):'none yet'));
 $('#res').classList.add('on');$(onlineRace?'#back':'#again').focus()}

/* ================= ISOMETRIC 3D (three.js) =================
   The game still runs in the same flat 1200x800 world; only the drawing changed. World (x,y) maps to
   3D (x, height, y). A fixed orthographic camera looks down at 30 degrees from the south-west (2:1 dimetric,
   the classic pixel-art isometric), rendered at low resolution and scaled up with hard pixels. */
const T=window.THREE,ELEV=30*Math.PI/180,SINE=Math.sin(ELEV);
let gI=-1,sun,ground,outer,ON3D=false,ren,scn,cam,gTex,carsG,deco=null,ghostM=null,ghostXY=null,PXS=1,glW=0,gLast=0;
const MC={};
function mat(col,shin,ghost,emi){const k=col+'|'+shin+'|'+(ghost?1:0)+'|'+(emi?1:0);if(MC[k])return MC[k];
 let c=col;if(ghost){const n=parseInt(col.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,l=.3*r+.59*g+.11*b,L=60+l*.75;c='#'+[r*.15+L*.85,g*.15+L*.85,b*.15+(L+12)*.85].map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('')}
 const m=new T.MeshPhongMaterial({color:c,shininess:shin,specular:shin>40?0x8a8a8a:0x111111,flatShading:true});
 if(emi)m.emissive=new T.Color(c).multiplyScalar(.7);
 if(ghost){m.transparent=true;m.opacity=.45;m.depthWrite=false}
 return MC[k]=ghost?m:hqMat(m,'flat')}
function disposeTree(o){o.traverse(m=>{if(m.geometry)m.geometry.dispose()})}
function init3D(){if(!T)return false;
 try{ren=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,powerPreference:'high-performance'})}catch(e){return false}
 if(!ren.getContext())return false;
 ren.setPixelRatio(1);ren.shadowMap.enabled=true;ren.shadowMap.type=T.BasicShadowMap;ren.setClearColor(0x2a5a28);
 scn=new T.Scene();
 cam=new T.OrthographicCamera(-1,1,1,-1,10,6000);
 scn.add(new T.HemisphereLight(0xe4ecff,0x4a5a3a,.56));
 sun=new T.DirectionalLight(0xfff0d8,.62);sun.position.set(W/2-320,820,H/2-560);sun.target.position.set(W/2,0,H/2);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-820;sc.right=820;sc.top=820;sc.bottom=-820;sc.near=10;sc.far=3000;sun.shadow.bias=-.0012;
 scn.add(sun);scn.add(sun.target);
 gTex=new T.CanvasTexture(gcan);gTex.generateMipmaps=false;gTex.minFilter=T.LinearFilter;gTex.magFilter=T.NearestFilter;gTex.anisotropy=4;
 const gp=new T.PlaneGeometry(W,H);gp.rotateX(-Math.PI/2);ground=new T.Mesh(gp,new T.MeshLambertMaterial({map:gTex}));ground.position.set(W/2,0,H/2);ground.receiveShadow=true;scn.add(ground);
 const oc=document.createElement('canvas');oc.width=oc.height=64;const oq=oc.getContext('2d');oq.fillStyle='#3c8a3a';oq.fillRect(0,0,64,64);
 for(let i=0;i<420;i++){oq.fillStyle=['#357c33','#46993f','#2f6f2d'][i%3];oq.fillRect(Math.random()*64|0,Math.random()*64|0,2,2)}
 const ot=new T.CanvasTexture(oc);ot.wrapS=ot.wrapT=T.RepeatWrapping;ot.repeat.set(5000/64,5000/64);ot.magFilter=T.NearestFilter;
 const op=new T.PlaneGeometry(5000,5000);op.rotateX(-Math.PI/2);outer=new T.Mesh(op,new T.MeshLambertMaterial({map:ot}));outer.position.set(W/2,-.6,H/2);outer.receiveShadow=true;scn.add(outer);
 carsG=new T.Group();scn.add(carsG);
 return true}
/* Low-poly models of the real cars. Each body is built from side-profile polygons extruded across the car's width:
   lower body, greenhouse (glass), roof and pillars, with arches, lights, bumpers and trim on top.
   Model space: +x forward, +z right, +y up; one unit = one world pixel. */
function carModel(look,paintC,ghost){
 const B=paintC||LOOKS[look].base,M=(c,s,e)=>mat(c,s,ghost,e),glass='#141d28',chrome='#c9ced4',blk='#161616';
 const root=new T.Group(),body=new T.Group();root.add(body);root.userData.body=body;
 const add=(geo,col,shin,x,y,z,par)=>{const m=new T.Mesh(geo,M(col,shin==null?70:shin));m.position.set(x||0,y||0,z||0);m.castShadow=!ghost;m.receiveShadow=!ghost;(par||body).add(m);return m};
 const box=(l,h,w,x,y,z,col,shin)=>add(new T.BoxGeometry(l,h,w),col,shin,x,y,z);
 const glow=(l,h,w,x,y,z,col)=>{const m=new T.Mesh(new T.BoxGeometry(l,h,w),M(col,30,1));m.position.set(x,y,z);body.add(m);return m};
 const ext=(pts,w,col,shin,zc)=>{const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});g.translate(0,0,(zc||0)-w/2);return add(g,col,shin)};
 const sides=(pts,gw,col,shin)=>{for(const s of[-1,1])ext(pts,.7,col,shin,s*gw/2)};
 const lamp=(r,x,y,z,col)=>{const g=new T.CylinderGeometry(r,r,.8,10);g.rotateZ(Math.PI/2);const m=new T.Mesh(g,M(col,30,1));m.position.set(x,y,z);body.add(m)};
 const wheel=(x,z,r,w,rim)=>{const g=new T.CylinderGeometry(r,r,w,12);g.rotateX(Math.PI/2);add(g,'#141414',8,x,r,z,root);
  const h=new T.CylinderGeometry(r*.58,r*.58,w+.25,10);h.rotateX(Math.PI/2);add(h,rim||'#a8adb3',70,x,r,z,root)};
 const tube=(a,b,r,col)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=add(new T.CylinderGeometry(r,r,d.length(),6),col,60,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m};
 const mirrors=(x,y,z)=>{for(const s of[-1,1])box(1.2,1,1.4,x,y,s*z,blk,30)};
 if(look===0){/* Renault 4: tall, narrow, upright boxy five-door hatch, round lamps in a full-width grille, thin chrome bumpers */
  for(const x of[9.6,-10])for(const z of[6.2,-6.2])wheel(x,z,3.3,2.2,'#d8dcdf');
  ext([[-15.8,2.4],[15.6,2.4],[16.2,4.6],[15.9,7.3],[7.5,8.4],[-15.4,8.7],[-16,6.8]],12.6,B);
  ext([[7.5,8.4],[4.4,14.2],[-14,14.5],[-15.4,8.7]],12,glass,120);
  ext([[4.8,13.7],[4.3,15],[-14.2,15.2],[-14.5,13.9]],12.4,shade(B,.1));
  sides([[7.6,8.4],[6.7,8.4],[3.7,14.1],[4.6,14.1]],12,B);sides([[-2.2,8.6],[-3.3,8.6],[-3.4,14.4],[-2.3,14.4]],12,B);sides([[-11.2,8.7],[-15.4,8.7],[-14.3,14.4],[-12,14.4]],12,B);
  box(.6,2.4,13,16.1,5.9,0,'#9aa0a6',80);box(.3,1.8,6,16.45,5.9,0,'#2a2d31',30);for(const z of[-4.7,4.7])lamp(1.25,16.4,6,z,'#fff8d0');
  box(.7,.9,13.4,16.5,3.4,0,chrome,90);box(.7,.9,13.4,-16.3,3.4,0,chrome,90);
  for(const z of[-5.4,5.4])glow(.5,2.4,1.1,-16.05,6.6,z,'#c0201a');
  for(const s of[-1,1])box(30,.35,.3,0,8.3,s*6.35,shade(B,-.3),20);
  mirrors(6.2,9.2,6.9)}
 else if(look===1){/* Renault 5 Turbo 2: short hatch, narrow nose, huge mid-engine rear haunches with intakes, wide rear track */
  wheel(9.4,6.4,3.3,2.6);wheel(9.4,-6.4,3.3,2.6);wheel(-9.6,7.5,3.7,3.8);wheel(-9.6,-7.5,3.7,3.8);
  ext([[-14.8,2.4],[15,2.4],[15.4,4.4],[14.8,6.4],[6,7.6],[-14.3,8.2],[-15,6]],12.4,B);
  ext([[-15,2.6],[-3.8,2.6],[-2.4,8],[-13.8,8.5],[-15.2,6.4]],16.6,B);
  ext([[4.4,2.6],[14,2.6],[14,6.1],[5.6,7.3]],14,B);
  ext([[6,7.6],[2.2,12],[-9.4,12.2],[-14.2,8.3]],11.4,glass,120);
  ext([[2.5,11.5],[2.1,12.6],[-9.6,12.7],[-10,11.5]],11.8,shade(B,-.05));
  sides([[6.1,7.6],[5.2,7.6],[1.6,11.9],[2.5,11.9]],11.4,B);sides([[-6,8.1],[-9.8,8.2],[-9.6,12.1],[-8,12.1]],11.4,B);
  for(const s of[-1,1]){box(2.6,3.4,1,-3.6,5.6,s*7.9,blk,20);box(26,1,.5,0,3,s*6.3,blk,20)}
  box(1.2,1.8,13.6,15.3,3.2,0,blk,30);box(.5,1.3,5,15.45,5,0,blk,20);
  for(const z of[-4.2,4.2])glow(.5,1.4,3,15.2,5.9,z,'#fff3b0');for(const z of[-2.2,2.2])lamp(.6,15.8,3.4,z,'#ffe066');
  box(.6,3.4,16.4,-15.25,5.4,0,blk,30);for(const z of[-5.6,5.6])glow(.4,1.6,3.2,-15.6,6,z,'#c0201a');
  box(1.6,.5,11.4,-10.2,12.7,0,blk,30);mirrors(5,8.6,6.6)}
 else if(look===2){/* BMW E30 M3: low three-box coupe, angular box-flared arches, kidney grille, quad round lamps, tall boot wing */
  for(const x of[10.4,-10.6])for(const z of[6.9,-6.9])wheel(x,z,3.4,2.8,'#c8ccd0');
  ext([[-17,2.4],[17,2.4],[17.4,4.4],[16.9,6.5],[7,7.4],[-9.4,7.8],[-16.4,7.8],[-17.3,6.2]],12.6,B);
  ext([[5.4,2.6],[15.4,2.6],[15.4,6.5],[6,7.2]],14.4,B);ext([[-15.6,2.6],[-5.4,2.6],[-6,7.5],[-15.4,7.6]],14.4,B);
  ext([[7,7.4],[1.6,11.6],[-5.4,11.8],[-9.6,7.8]],11.6,glass,120);
  ext([[1.9,11.2],[1.5,12.2],[-5.7,12.3],[-6.2,11.2]],12,shade(B,.08));
  sides([[7.1,7.4],[6.2,7.4],[1.2,11.6],[2,11.6]],11.6,B);sides([[-1.6,7.6],[-2.5,7.6],[-2.5,11.9],[-1.6,11.9]],11.6,B);sides([[-6.4,7.7],[-9.7,7.8],[-5.8,11.8],[-5.1,11.8]],11.6,B);
  box(2.8,.5,12.8,-15.8,10,0,B);for(const z of[-4.6,4.6])box(.9,2,.8,-15.8,8.8,z,B);
  for(const z of[-1.1,1.1])box(.5,1.8,1.6,17.3,5.5,z,blk,30);for(const z of[-5.2,-3.4,3.4,5.2])lamp(.8,17.2,5.5,z,'#e8f0ff');
  box(1.2,1.6,13.8,17.1,3.1,0,blk,30);box(.8,1.4,13.6,-17.3,3.6,0,blk,30);
  for(const s of[-1,1]){glow(.5,1.6,4.2,-17.35,6.4,s*4,'#b01a14');box(19,1,.5,0,3.2,s*6.6,blk,20)}
  mirrors(5.8,8.4,6.8)}
 else if(look===3){/* Toyota AE86 Trueno hatch in panda two-tone: wedge nose with closed pop-up lamps, black lower half, long sloping hatch */
  for(const x of[10,-10.2])for(const z of[6.3,-6.3])wheel(x,z,3.3,2.4,'#b9bec4');
  ext([[-16.5,2.4],[16.5,2.4],[16.9,5],[-16.8,5]],12.6,blk,40);
  ext([[-16.8,5],[16.9,5],[16.7,6.4],[7.2,7.8],[-15.8,8.4],[-16.7,7]],12.6,B);
  ext([[7.2,7.8],[2.2,11.9],[-6,12.1],[-15.6,8.4]],11.6,glass,120);
  ext([[2.5,11.5],[2.1,12.5],[-6.3,12.5],[-7,11.5]],12,B);
  sides([[7.3,7.8],[6.4,7.8],[1.8,11.9],[2.7,11.9]],11.6,B);sides([[-3,8],[-4,8],[-4,12.1],[-3,12.1]],11.6,B);sides([[-9,8.2],[-12.2,8.3],[-7,12],[-6,12]],11.6,B);
  for(const z of[-4.2,4.2])box(3.4,.3,3.4,13.4,7.05,z,shade(B,-.14),40);
  box(1.2,2,13,17,4,0,blk,30);for(const z of[-4.6,4.6])glow(.5,.8,2.2,17.6,4.4,z,'#ffb040');box(.4,.7,7,17.6,4.6,0,'#2a2a2a',20);
  box(.5,1.8,12,-16.8,6.6,0,blk,30);for(const z of[-3.8,3.8])glow(.4,1.4,3.6,-17.05,6.6,z,'#a8181a');
  box(1.8,.5,11,-15.2,8.9,0,B);mirrors(6.2,8.6,6.6)}
 else{/* Racing go-kart: tube frame, fat slicks wider at the rear, nose cone and side pods, engine on the left, driver in a helmet */
  const fr='#9aa0a6',rim='#e8e8e8';
  wheel(10,7.6,2.4,2.6,rim);wheel(10,-7.6,2.4,2.6,rim);wheel(-9.5,8.2,2.9,4,rim);wheel(-9.5,-8.2,2.9,4,rim);
  tube([-11,2,-4.5],[10,2,-4.5],.45,fr);tube([-11,2,4.5],[10,2,4.5],.45,fr);tube([10,2,-4.5],[10,2,4.5],.45,fr);tube([-11,2,-4.5],[-11,2,4.5],.45,fr);
  tube([-9.5,2.9,-10],[-9.5,2.9,10],.4,'#555');tube([10,2.4,-6.4],[10,2.4,6.4],.35,'#555');
  tube([-12.6,2.6,-7.5],[-12.6,2.6,7.5],.5,fr);tube([-11,2,-4],[-12.6,2.6,-7.5],.4,fr);tube([-11,2,4],[-12.6,2.6,7.5],.4,fr);
  box(9,.4,7,3,1.9,0,'#3a3a3a',20);
  ext([[10.6,1.4],[16,1.4],[16.4,3],[12.4,4.2],[9.4,3]],8.6,B,80);box(.3,2.4,4,15.9,2.8,0,'#f2f2f0',30);
  for(const s of[-1,1])ext([[-6,1.5],[5,1.5],[5.6,3.2],[-5.6,3.7]],2.4,B,80,s*6.8);
  ext([[-6.5,2],[-1.5,2],[-2,5],[-5.6,9.6],[-7.1,9]],6.4,'#151515',20);
  box(4.2,4.2,3.6,-5.5,4.4,-6.3,'#8a8a8a',40);for(let k=0;k<3;k++)box(3.2,.4,3.4,-5.5,6.8+k*.7,-6.3,'#c4c4c4',40);
  tube([-5.5,4.8,-8.2],[-12,4.4,-8.6],.6,'#555');tube([-12,4.4,-8.6],[-15,4.4,-8.6],1.1,'#6a6a6a');
  box(7,2.4,5.4,2.5,4,0,'#22408f',30);
  ext([[-5.8,4.5],[-2,4.5],[-1.5,10],[-4.8,11.2]],6,'#2f5fd0',40);
  tube([7.4,2.4,0],[3.4,7.2,0],.35,'#222');const sw=add(new T.TorusGeometry(1.8,.35,6,14),'#222',30,3.2,7.4,0);sw.rotation.y=Math.PI/2;
  for(const s of[-1,1])tube([-2.4,9.6,s*2.6],[3,7.4,s*1.6],.8,'#2f5fd0');
  add(new T.IcosahedronGeometry(3,1),B==='#f2c230'?'#e04030':'#f2c230',90,-3.6,13.2,0);box(1.2,1.6,4,-.9,13.3,0,'#1d2b3a',120)}
 return root}
/* ---------- terrain scenery in 3D ----------
   The scenery of a theme (PROPS) plus a backdrop beyond the barriers, drawn as instanced low-poly shapes. */
/* Tallest a prop at (x,y) may be, up to want, without hiding the road from the isometric camera, which looks north-east. */
function propCap(x,y,r,want){const e=want/Math.tan(ELEV);for(let t=0;t<e;t+=12){const px=x+t*Math.SQRT1_2,py=y-t*Math.SQRT1_2;if(px>0&&py>0&&px<WW&&py<WH&&near(px,py).d<HW+10+r)return Math.max(14,t*Math.tan(ELEV)-(RF?GH(x,y)-GH(px,py):0))}return want}
/* Scenery outside the map edge. A 3D map brings its own surroundings, so it gets none. */
function backdrop(){const L=[],id=TER,s0=seed;seed=curSeed^0x5bd1e995;const put=(k,x,y,r)=>L.push({k,x,y,r,v:rnd(),out:1});
 const ring=(n,a,b,f)=>{for(let k=0;k<n;k++){const x=-b+rnd()*(WW+2*b),y=-b+rnd()*(WH+2*b),o=Math.max(-x,x-WW,-y,y-WH);if(o>=a)f(x,y,o)}};
 const cells=(n,f)=>{for(let j=-n;j*96<WH+n*96;j++)for(let i=-n;i*96<WW+n*96;i++){const x=i*96+48,y=j*96+48;if(Math.max(-x,x-WW,-y,y-WH)>=44)f(x,y)}};
 if(id==='forest')ring(Math.min(2600*WS,6500),24,520,(x,y)=>put(rnd()<.65?'pine':'tree',x,y,10+rnd()*12));
 else if(id==='mountain'){ring(Math.min(130*WS,700),90,1000,(x,y,o)=>put('peak',x,y,Math.min(o-16,100+rnd()*170)));ring(Math.min(700*WS,3000),22,420,(x,y)=>put('pine',x,y,9+rnd()*9))}
 else if(id==='city')cells(7,(x,y)=>{if(rnd()>.08)put('bldg',x,y,28+rnd()*9)});
 else if(id==='seaside'){ring(Math.min(34*WS,160),40,700,(x,y)=>put('boat',x,y,14+rnd()*8));ring(Math.min(16*WS,90),170,900,(x,y)=>put('isle',x,y,50+rnd()*70));put('light',WW+130,-110,46)}
 else if(id==='futuristic')cells(7,(x,y)=>{const k=rnd();if(k<.62)put(k<.36?'tower':k<.5?'spire':'orb',x,y,20+rnd()*14)});
 seed=s0;return L}
const PMAT={};
function terrain3D(list){const g=new T.Group(),B={};
 const GEO={cyl:()=>new T.CylinderGeometry(1,1,1,8),cone:()=>new T.ConeGeometry(1,1,7),roof:()=>new T.ConeGeometry(1,1,4),ico:()=>new T.IcosahedronGeometry(1,0),ball:()=>new T.IcosahedronGeometry(1,1),box:()=>new T.BoxGeometry(1,1,1)};
 /* add(shape, colour, x, height of its centre, y, size x3, turn, tilt); a shape name ending in * glows. */
 let ox=0,oy=0,oz=0;const add=(k,c,x,h,y,sx,sy,sz,ry=0,rz=0)=>{(B[k]||(B[k]=[])).push([c,ox+x,oy+h,oz+y,sx,sy,sz,ry,rz])};
 const palm=(x,h0,y,r,v)=>{const h=r*2.2;add('cyl','#8a6a42',x,h0+h/2,y,r*.11,h,r*.11);for(let i=0;i<7;i++){const a=v*6+i*.8976;add('box',i%2?'#2f8f40':'#46a84a',x+Math.cos(a)*r*.5,h0+h-r*.08,y-Math.sin(a)*r*.5,r*1.1,r*.07,r*.3,a,-.35)}};
 for(const{k,x,y,r,v,out}of list){ox=x;oz=y;oy=(HM?!out:RF)?GH(x,y)-1:0;if(RF&&/bldg|tower|spire|orb|peak|hut/.test(k))for(const a of[-r,r])for(const b of[-r,r])oy=Math.min(oy,GH(x+a,y+b)-1);const v2=(v*7)%1,pick=a=>a[Math.floor(v*97)%a.length];
  if(k==='pine'){const w=r*(2.7+v*.9),s=propCap(x,y,r,w)/w,q=r*(.6+.4*s),h=w*s;add('cyl','#5a3a1e',0,h*.1,0,q*.16,h*.2,q*.16);
   [[.4,.5,.9],[.62,.42,.68],[.83,.34,.44]].forEach(([c,t,b],i)=>add('cone',['#1c4d2e','#245c37','#2f6f45'][i],0,h*c,0,q*b,h*t,q*b,v*6+i))}
  else if(k==='tree'){const w=r*2.6,s=propCap(x,y,r,w)/w,q=r*(.6+.4*s),h=q*.7;add('cyl','#5a3a1e',0,h/2,0,q*.2,h,q*.2);add('ico',v<.5?'#2a6a2e':'#22592a',0,h+q*.75*s,0,q,q*.95*s,q,v*6);add('ico',v2<.5?'#3d8f3a':'#33803a',-q*.25,h+q*1.45*s,-q*.2,q*.62,q*.6*s,q*.62,v2*6)}
  else if(k==='rock')add('ico',v<.5?'#8a8983':'#77766f',0,r*.3,0,r,r*.75,r*.85,v*6);
  else if(k==='peak'){const h=propCap(x,y,r*.6,r*(1.05+v*.5)),a=v*6,c=pick(['#85837c','#7a7a76','#8f8a7e']);add('cone',c,0,h/2,0,r,h,r,a);add('cone',shade(c,-.1),Math.cos(a)*r*.4,h*.3,Math.sin(a)*r*.4,r*.58,h*.6,r*.58,a+1);
   if(h>75){const f=.62;add('cone','#f2f5f8',0,h*(f+(1-f)/2)+1,0,r*(1-f)*1.07,h*(1-f)+2,r*(1-f)*1.07,a)}}
  else if(k==='bldg'){const w=r*2,d=r*(1.6+.4*v2),h=propCap(x,y,r,38+v2*v2*(out?230:150)),c=pick(BLD),st=Math.max(13,h/11);add('box',c,0,h/2,0,w,h,d);
   for(let f=st*.7;f<h-4;f+=st)add('box',v<.5?'#2b3d58':'#3c5673',0,f,0,w+.8,st*.42,d+.8);
   add('box',shade(c,-.2),0,h+1,0,w+2,2,d+2);add('box','#9ba0a6',-r*.3,h+4.5,-r*.2,r*.5,5,r*.4);if(h>120)add('cyl','#d0d4d8',r*.35,h+14,r*.2,1,26,1)}
  else if(k==='palm')palm(0,0,0,r,v);
  else if(k==='umb'){add('cyl','#f0f0f0',0,r*.55,0,.7,r*1.1,.7);add('cone',pick(UMB),0,r*1.15,0,r*.8,r*.4,r*.8,v*6);add('box','#fafafa',r*.7,.8,r*.3,r*.9,1,r*.38,v*3)}
  else if(k==='hut'){const w=r*1.5;add('box',v<.5?'#e9e2cf':'#8fc6cf',0,w*.3,0,w,w*.6,w);add('roof','#b5713f',0,w*.8,0,w*.85,w*.45,w*.85,Math.PI/4);add('box','#5b3b22',-w*.5,w*.2,0,.8,w*.4,w*.26)}
  else if(k==='boat'){const a=v*6.28,cs=Math.cos(a),sn=Math.sin(a);add('box','#f4f4f0',0,2,0,r*1.7,4,r*.6,-a);add('box',pick(UMB),0,4.3,0,r*1.72,1,r*.62,-a);add('cyl','#d9d9d9',0,r*.95,0,.6,r*1.9,.6);add('roof','#ffffff',-cs*r*.35,r*1.15,-sn*r*.35,r*.5,r*1.4,1,-a)}
  else if(k==='isle'){add('ball','#e3d09a',0,-2,0,r,9,r*.8,v*6);add('ball','#5f9a4a',0,2,0,r*.62,11,r*.5,v*6);for(let i=0;i<3;i++){const a=v*6+i*2.1;palm(Math.cos(a)*r*.35,8,Math.sin(a)*r*.28,13+i*2,v+i)}}
  else if(k==='light'){add('ball','#8a8983',0,0,0,r,16,r*.8);for(let i=0;i<5;i++)add('cyl',i%2?'#f4f4f4':'#d63a2a',0,21+i*16,0,13-i*1.5,16,13-i*1.5);add('cyl*','#fff3a8',0,98,0,5,10,5);add('cone','#d63a2a',0,107,0,8,8,8)}
  else if(k==='tower'){const c=pick(NEON),h=propCap(x,y,r,60+v2*(out?230:150)),w=r*1.8;add('box','#232b60',0,h/2,0,w,h,w);for(const a of[-1,1])for(const b of[-1,1])add('box*',c,a*w/2,h/2,b*w/2,1.8,h,1.8);
   for(let f=h*.3;f<h;f+=Math.max(22,h*.22))add('box*',c,0,f,0,w+1,2,w+1);add('box','#39437f',0,h+4,0,w*.55,8,w*.55);add('box*',c,0,h+9,0,w*.3,2,w*.3)}
  else if(k==='spire'){const c=pick(NEON),h=propCap(x,y,r,80+v2*(out?240:150)),q=r*.7;add('cyl','#2a3270',0,h*.35,0,q,h*.7,q);add('cone','#39437f',0,h*.85,0,q,h*.3,q);for(const f of[.2,.45,.69])add('cyl*',c,0,h*f,0,q*1.12,2.4,q*1.12)}
  else if(k==='orb'){const c=pick(NEON),h=propCap(x,y,r,34+v2*50);add('cyl','#39437f',0,h*.35,0,r*.16,h*.7,r*.16);add('cyl','#2a3270',0,2,0,r*.6,4,r*.6);add('ball*',c,0,h*.75,0,r*.55,r*.55,r*.55);add('cyl','#8f9be0',0,h*.75,0,r*.85,1.6,r*.85)}
  else if(k==='pylon'){const c=pick(NEON);add('cyl','#39437f',0,8,0,1.6,16,1.6);add('ball*',c,0,18,0,3.2,3.2,3.2)}}
 const o=new T.Object3D(),C=new T.Color();o.rotation.order='YZX';
 for(const k in B){const glow=k.endsWith('*'),L=B[k];
  const m=PMAT[glow]||(PMAT[glow]=glow?new T.MeshBasicMaterial({color:0xffffff}):hqMat(new T.MeshPhongMaterial({color:0xffffff,shininess:6,specular:0x111111,flatShading:true}),'prop'));
  const im=new T.InstancedMesh(GEO[k.replace('*','')](),m,L.length);
  L.forEach(([c,x,h,y,sx,sy,sz,ry,rz],i)=>{o.position.set(x,h,y);o.rotation.set(0,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,C.set(c))});
  im.castShadow=!glow;im.receiveShadow=!glow;g.add(im)}
 return g}
/* The ground beyond the map and the sky, in the theme's colours. Themed ground also reaches past the biggest maps. */
const OUTT={};
/* The classic grass beyond the map with softer speckles, for the high graphics quality. */
function hqOuter(base){if(!OUTT['+']){const s0=seed;seed=11;hqSoft=true;const t=OUTT['+']=new T.CanvasTexture(tileCanvas('#3c8a3a',['#357c33','#46993f','#2f6f2d'],420));hqSoft=false;seed=s0;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.copy(base.repeat)}return OUTT['+']}
function outerLook(){const base=outer.userData.tex||(outer.userData.tex=outer.material.map),sky=TER?TERR[TER].sky:'#8fb6dc';SKY.set(sky);FOG.color.set(sky);
 if(HQ)HQU.hqG.value.set(...HQG[TER||''],TER==='seaside'?1:0,0);
 if(!TER){outer.scale.set(1,1,1);outer.material.map=HQ?hqOuter(base):base;ren.setClearColor(0x2a5a28);return}
 const ok=TER+(HQ?'+':'');let t=OUTT[ok];const sea=TER==='seaside';if(!t){const s0=seed;seed=11;hqSoft=HQ;t=OUTT[ok]=new T.CanvasTexture(sea?waterTile():terrTile(TER));hqSoft=false;seed=s0;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter}
 /* Line the tile up with the one painted inside the map, so streets and grid lines run on. */
 const z=Math.max(5000,Math.max(WW,WH)+3200),n=TERR[TER].tile||64;outer.scale.set(z/5000,1,z/5000);t.repeat.set(z/n,z/n);t.offset.set(((WW-z)/2/n)%1,(-(WH+z)/2/n)%1);
 outer.material.map=t;ren.setClearColor(sea?TERR.seaside.water[0]:TERR[TER].base)}
function sceneBuild(){sceneDirty=false;outerLook();
 paintGround();ground.scale.set(WS,1,WS);ground.position.set(WW/2,0,WH/2);outer.position.set(WW/2,-.6,WH/2);
 /* 3D map: its terrain takes the painted ground texture and stands in for the flat ground plane. */
 {const on=!!(HM&&MAP&&MAP.k===HM.k&&mapG);ground.visible=true;ground.position.y=on?HM.lo-.5:0;if(mapG){if(on){for(const m of MAP.terr)m.material=ground.material;if(mapG.parent!==scn)scn.add(mapG)}else if(mapG.parent)scn.remove(mapG)}
  if(on)outer.position.y=Math.min(-.6,HM.lo-1.1)}
 if(relG){scn.remove(relG);disposeTree(relG);relG=null}outer.visible=!RF;if(RF){relG=relief3D();scn.add(relG);ground.visible=false}
 sun.position.set(WW/2-320*WS,820*WS,WH/2-560*WS);sun.target.position.set(WW/2,0,WH/2);sun.target.updateMatrixWorld();
 {const sc=sun.shadow.camera,e=Math.max(Math.min(WS,2)*W,Math.min(WS,2)*H)*.62+140;sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.far=3000*WS;sc.updateProjectionMatrix()}
 if(deco){scn.remove(deco);disposeTree(deco)}deco=new T.Group();scn.add(deco);
 const dm=new T.Object3D(),n=TREES.length,col=new T.Color();
 if(n){const fm=hqMat(new T.MeshPhongMaterial({color:0xffffff,shininess:6,specular:0x111111,flatShading:true}),'prop');
  const trunk=new T.InstancedMesh(new T.CylinderGeometry(.7,1,1,5),mat('#5a3a1e',4),n),f1=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),fm,n),f2=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),fm,n);
  TREES.forEach(([x,y,r],i)=>{const h=r*.7,gy=HM||RF?GH(x,y)-1:0;
   dm.position.set(x,gy+h/2,y);dm.rotation.set(0,0,0);dm.scale.set(r*.22,h,r*.22);dm.updateMatrix();trunk.setMatrixAt(i,dm.matrix);
   dm.position.set(x,gy+h+r*.75,y);dm.rotation.set(Math.random(),Math.random()*6,Math.random());dm.scale.set(r,r*.95,r);dm.updateMatrix();f1.setMatrixAt(i,dm.matrix);
   dm.position.set(x-r*.25,gy+h+r*1.45,y-r*.2);dm.scale.set(r*.62,r*.6,r*.62);dm.updateMatrix();f2.setMatrixAt(i,dm.matrix);
   col.set(i%3?'#2a6a2e':'#22592a');f1.setColorAt(i,col);col.set(i%2?'#3d8f3a':'#33803a');f2.setColorAt(i,col)});
  for(const m of[trunk,f1,f2]){m.castShadow=true;m.receiveShadow=true;deco.add(m)}}
 if(TER)deco.add(terrain3D(HM?PROPS:PROPS.concat(backdrop())));
 for(const f of FLAGPOS||[]){const g=new T.Group();g.position.set(f[2],GH(f[2],f[3]),f[3]);g.rotation.y=-AN[f[0]]+Math.PI;
  const parts3=[[new T.CylinderGeometry(3,3.4,1,8),'#333333',10,.5,0],[new T.CylinderGeometry(.8,.8,26,6),'#e8e8e8',50,13,0],[new T.BoxGeometry(13,7.5,.7),'#1f5fe0',40,21.8,6.6],[new T.SphereGeometry(1.4,6,4),'#dddddd',60,26.4,0]];
  for(const[geo,c,s,y,x]of parts3){const m=new T.Mesh(geo,mat(c,s));m.position.set(x,y,0);m.castShadow=true;g.add(m)}
  deco.add(g)}
 {const segs=[];for(let x=0;x<WW;x+=25){segs.push([x+12.5,3,0,x/25]);segs.push([x+12.5,WH-3,0,x/25])}for(let y=25;y<WH-25;y+=25){segs.push([3,y+12.5,1,y/25]);segs.push([WW-3,y+12.5,1,y/25])}
  const wm=hqMat(new T.MeshPhongMaterial({color:0xffffff,shininess:30,flatShading:true}),'prop'),bm=new T.InstancedMesh(new T.BoxGeometry(25,7,6),wm,segs.length);
  segs.forEach(([x,z,r,k],i)=>{dm.position.set(x,3.5+GH(x,z),z);dm.rotation.set(0,r?Math.PI/2:0,0);dm.scale.set(1,1,1);dm.updateMatrix();bm.setMatrixAt(i,dm.matrix);col.set(k%2?'#f4f4f4':'#d63a2a');bm.setColorAt(i,col)});
  bm.castShadow=true;bm.receiveShadow=true;deco.add(bm)}
 for(const x of XS)if(x.up>=0)deco.add(bridge3D(x));
 if(HQ&&HQT)hqScene();
 fitCam()}
/* The ground of a track with heights or banking: the painted map over the height grid, and the foot of any slope that
   runs on past the edge of the map, in the look of the ground out there. */
let relG=null;
function relief3D(){const{x0,gw,gh,cs,mg,d}=RF,g=new T.Group(),z=5000*outer.scale.x,cx=WW/2,cy=WH/2;
 const part=(i0,j0,w,h,uv,keep,mtl)=>{const P=new Float32Array(w*h*3),Q=new Float32Array(w*h*3),U=new Float32Array(w*h*2),I=[];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i+i0,b=j+j0,k=b*gw+a,o=j*w+i,x=x0+a*cs,y=x0+b*cs,sx=(d[b*gw+Math.min(gw-1,a+1)]-d[b*gw+Math.max(0,a-1)])/(2*cs),sy=(d[Math.min(gh-1,b+1)*gw+a]-d[Math.max(0,b-1)*gw+a])/(2*cs),l=Math.hypot(sx,sy,1);
   P[o*3]=x;P[o*3+1]=d[k];P[o*3+2]=y;Q[o*3]=-sx/l;Q[o*3+1]=1/l;Q[o*3+2]=-sy/l;[U[o*2],U[o*2+1]]=uv(x,y);
   if(i<w-1&&j<h-1&&keep(a,b,k))I.push(o,o+w,o+1,o+1,o+w,o+w+1)}
  if(!I.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(Q,3));q.setAttribute('uv',new T.BufferAttribute(U,2));q.setIndex(new T.BufferAttribute(new Uint32Array(I),1));
  const m=new T.Mesh(q,mtl);m.receiveShadow=true;g.add(m)};
 part(mg,mg,gw-2*mg,gh-2*mg,(x,y)=>[x/WW,1-y/WH],()=>true,ground.material);
 part(0,0,gw,gh,(x,y)=>[(x-cx)/z+.5,.5-(y-cy)/z],(a,b,k)=>(a<mg||b<mg||a>=gw-1-mg||b>=gh-1-mg)&&Math.max(d[k],d[k+1],d[k+gw],d[k+gw+1])>.3,outer.material);
 /* The flat ground outside, with the map cut out of it so it does not cover the low side of a banked corner. */
 {const z0=cx-z/2,z1=cx+z/2,y0=cy-z/2,y1=cy+z/2,P=[],Q=[],U=[],quad=(a,b,c,e)=>{if(c<=a||e<=b)return;for(const[x,y]of[[a,b],[a,e],[c,b],[c,b],[a,e],[c,e]]){P.push(x,-.6,y);Q.push(0,1,0);U.push((x-cx)/z+.5,.5-(y-cy)/z)}};
  quad(z0,y0,z1,0);quad(z0,WH,z1,y1);quad(z0,0,0,WH);quad(WW,0,z1,WH);
  if(P.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(Q,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));const m=new T.Mesh(q,outer.material);m.receiveShadow=true;g.add(m)}}
 return g}
/* An overpass deck: a slab with parapets swept along the raised road, on two piers either side of the road below. */
function bridge3D(x){const L=x.P+BRM,g=new T.Group(),pos=[],col=[],C=new T.Color(),
  prof=[[-HW-7,5,'#c9c6bc'],[-HW-3,5,'#b5b2a8'],[-HW-3,0,''],[HW+3,0,'#b5b2a8'],[HW+3,5,'#c9c6bc'],[HW+7,5,'#9b988f'],[HW+7,-6,'#8a877f'],[-HW-7,-6,'#9b988f']];
 const ring=k=>{const q=S[(k+N)%N],a=AN[(k+N)%N],nx=-Math.sin(a),ny=Math.cos(a),e=ELV[(k+N)%N],gq=GH(q[0],q[1]);return prof.map(([l,o])=>[q[0]+nx*l,gq+Math.max(0,e+o),q[1]+ny*l])};
 let A=ring(x.up-L);for(let t=-L+1;t<=L;t++){const B=ring(x.up+t);for(let m=0;m<prof.length;m++){const n=(m+1)%prof.length,v=[A[m],B[m],A[n],A[n],B[m],B[n]];C.set(prof[m][2]||(SRF[(x.up+t-1+N)%N]||{base:'#4a4d55'}).base);for(const p of v){pos.push(p[0],p[1],p[2]);col.push(C.r,C.g,C.b)}}A=B}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const deck=new T.Mesh(geo,hqMat(new T.MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x111111,flatShading:true,side:T.DoubleSide}),'prop'));deck.castShadow=true;deck.receiveShadow=true;g.add(deck);
 const lo=S[x.lo],la=AN[x.lo],lnx=-Math.sin(la),lny=Math.cos(la);
 for(const sd of[-1,1])for(let t=0;t<=x.P;t++){const k=(x.up+sd*t+N)%N,q=S[k];if(Math.abs(lnx*(q[0]-lo[0])+lny*(q[1]-lo[1]))<HW+40)continue;
  const h=ELV[k]-6,pier=new T.Mesh(new T.BoxGeometry(10,h,2*HW+2),mat('#a9a69c',6));pier.position.set(q[0],GH(q[0],q[1])+h/2,q[1]);pier.rotation.y=-AN[k];pier.castShadow=true;pier.receiveShadow=true;g.add(pier);break}
 return g}
/* Frame the whole circuit: aim the iso camera, then size the orthographic box around the track, kerbs and flags. */
function fitCam(){const D=2400*WS;cam.far=6000*WS;cam.position.set(WW/2-D*Math.cos(ELEV)*Math.SQRT1_2,D*Math.sin(ELEV),WH/2+D*Math.cos(ELEV)*Math.SQRT1_2);
 cam.up.set(0,1,0);cam.lookAt(WW/2,0,WH/2);cam.updateMatrixWorld();
 const v=new T.Vector3();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const add=(x,h,z)=>{v.set(x,h,z).applyMatrix4(cam.matrixWorldInverse);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)};
 for(let i=0;i<N;i+=3){const a=AN[i],nx=-Math.sin(a),ny=Math.cos(a),r=HW+34;for(const sd of[-1,1]){const px=clamp(S[i][0]+nx*r*sd,0,WW),py=clamp(S[i][1]+ny*r*sd,0,WH);const gq=GH(px,py);add(px,gq,py);add(px,22+gq,py)}}
 for(const f of FLAGPOS||[])add(f[2],30+GH(f[2],f[3]),f[3]);
 let w=x1-x0,h=y1-y0;x0-=w*.03;x1+=w*.03;y0-=h*.03;y1+=h*.05;w=x1-x0;h=y1-y0;
 if(w/h<1.5){const d=(h*1.5-w)/2;x0-=d;x1+=d}else{const d=(w/1.5-h)/2;y0-=d;y1+=d}
 cam.left=x0;cam.right=x1;cam.top=y1;cam.bottom=y0;cam.updateProjectionMatrix();PXS=W/(x1-x0);FULL=[x0,x1,y0,y1];isoC=null}
/* The 3D race view is zoomed in on the player and scrolls with the car, looking a little ahead of it. With two players on
   one screen it widens to keep both in view. The menu demo shows the whole circuit (a Huge-sized window on bigger maps).
   Whenever part of the circuit is out of view a minimap shows all of it. On maps bigger than Huge the shadows move too. */
const ISOW=640,ISOMAX=2700;
const BIG=()=>WS>2;let FULL=null,isoC=null,isoT=0;
function focusXY(){const hs=cars.filter(c=>c.human),t=hs.length?hs:standings().slice(0,1);if(!t.length)return null;let x=0,y=0;for(const c of t){x+=c.x;y+=c.y}return[x/t.length,y/t.length]}
function isoFollow(){if(!FULL)return;const hs=cars.filter(c=>c.human),race=hs.length>0,t=race?hs:standings().slice(0,1);if(!t.length)return;
 const now=performance.now(),dt=Math.min(.1,(now-isoT)/1000);isoT=now;
 const[f0,f1,g0,g1]=FULL,lead=race&&hs.length===1&&state==='race'?.4:0;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,ax=0,ay=0;
 for(const c of t){const h=GH(c.x,c.y)+(c.h||0);PV.set(c.x,h,c.y).applyMatrix4(cam.matrixWorldInverse);const px=PV.x,py=PV.y;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);
  if(lead){PV.set(c.x+(c.vx||0)*lead,h,c.y+(c.vy||0)*lead).applyMatrix4(cam.matrixWorldInverse);ax=PV.x-px;ay=PV.y-py}}
 const w1=Math.min(f1-f0,ISOMAX,race?Math.max(ISOW,(x1-x0)*1.35+200,((y1-y0)*1.35+200)*1.5):ISOMAX);
 const cxx=(x0+x1)/2,cyy=(y0+y1)/2,fresh=!isoC||isoC.race!==race,k=1-Math.exp(-dt*7);if(fresh)isoC={x:0,y:0,w:w1,race};else isoC.w+=(w1-isoC.w)*(1-Math.exp(-dt*3));
 const w=isoC.w,h=w/1.5,mx=w*.22,my=h*.22;ax=clamp(ax,-w*.18,w*.18);ay=clamp(ay,-h*.18,h*.18);
 /* Ease off near the edges of the circuit, but keep the car near the middle of the screen. */
 const lim=(v,lo,hi)=>lo>hi?(lo+hi)/2:clamp(v,lo,hi);let tx=lim(cxx+ax,f0+w/2,f1-w/2),ty=lim(cyy+ay,g0+h/2,g1-h/2);
 if(race){const p=hs.length>1?0:1;tx=clamp(tx,cxx-mx*p,cxx+mx*p);ty=clamp(ty,cyy-my*p,cyy+my*p)}
 if(fresh){isoC.x=tx;isoC.y=ty}else{isoC.x+=(tx-isoC.x)*k;isoC.y+=(ty-isoC.y)*k}
 cam.left=isoC.x-w/2;cam.right=isoC.x+w/2;cam.top=isoC.y+h/2;cam.bottom=isoC.y-h/2;cam.updateProjectionMatrix()}
/* True while the 3D view shows only part of the circuit. */
const isoCut=()=>actCam===cam&&!!FULL&&!!isoC&&isoC.w<FULL[1]-FULL[0]-1;
function sunFollow(f){const x=Math.round(f[0]/32)*32,y=Math.round(f[1]/32)*32,g=GH(x,y);sun.position.set(x-640,1640+g,y-1120);sun.target.position.set(x,g,y);sun.target.updateMatrixWorld()}
const PV=T?new T.Vector3():null;
let actCam=null;
function proj(x,y,h){PV.set(x,h,y).project(actCam||cam);if(PV.z>1||PV.z<-1)return null;return[(PV.x+1)*W/2,(1-PV.y)*H/2]}
function glSize(){if(!ON3D)return;const w=cv.getBoundingClientRect().width;if(!w)return;const lw=HQ?Math.max(400,Math.round(Math.min(1860,w*(window.devicePixelRatio||1))*hqScale)):Math.max(400,Math.round(w/1.5));if(lw!==glW){glW=lw;ren.setSize(lw,Math.round(lw/1.5),false)}}
function killGhost(){if(ghostM){scn.remove(ghostM);disposeTree(ghostM);ghostM=null}}
/* Hilly ground: height, pitch and roll from four points around the car, as if its wheels rest on it. */
function onGround(x,y,a){const cb=Math.cos(a),sb=Math.sin(a),hF=GH(x+cb*10,y+sb*10),hB=GH(x-cb*10,y-sb*10),hR=GH(x-sb*7,y+cb*7),hL=GH(x+sb*7,y-cb*7);
 return[Math.max((hF+hB)/2,(hR+hL)/2,GH(x,y)),Math.atan((hF-hB)/20),-Math.atan((hR-hL)/14)]}
function sync3D(){
 if(sceneDirty)sceneBuild();
 const now=performance.now();if(gDirty&&now-gLast>(gFull?0:100)){gLast=now;gDirty=false;
  if(gFull||!ren.copyTextureToTexture){gFull=false;gTiles.clear();gc.drawImage(gbase,0,0);gc.drawImage(skid,0,0,gcan.width,gcan.height);gTex.needsUpdate=true}else gUpTiles()}
 const live=new Set();
 for(const c of cars){if(!c.m){c.m=carModel(c.look,c.paint,false);carsG.add(c.m)}live.add(c.m);
  let cy=c.h||0,tp=0,rl=0;if(HM||RF){const q=onGround(c.x,c.y,c.a);cy+=q[0];tp=q[1];rl=q[2];if(RF&&c.air>FLY){cy+=c.air;tp=clamp(Math.atan2(c.vz,Math.hypot(c.vx,c.vy)+60)*.7,-.35,.35);rl=0}}
  c.tp=(c.tp||0)+(tp-(c.tp||0))*.35;c.tr=(c.tr||0)+(rl-(c.tr||0))*.35;
  c.m.position.set(c.x,cy,c.y);c.m.rotation.order='YZX';c.m.rotation.y=-c.a;c.m.rotation.x=c.tr;
  {const k=c.idx|0,sl=c.up&&N?(ELV[(k+1)%N]-ELV[(k+N-1)%N])/(2*STEP):0;c.m.rotation.z=Math.atan(sl*Math.cos(c.a-AN[k]||0))+c.tp}
  const vr=-c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a),tr=clamp(vr/520,-.13,.13)*(c.look===4?.4:1);c.roll=(c.roll||0)+(tr-(c.roll||0))*.25;c.m.userData.body.rotation.x=c.roll}
 for(const m of carsG.children.slice())if(!live.has(m)){carsG.remove(m);disposeTree(m)}
 ghostXY=null;
 if(G&&gT0>=0&&state==='race'){const f=(raceT-gT0)*20,i=Math.floor(f),n=G.f.length/3;if(i<n-1){const a=G.f,j=i*3,u=f-i,x=a[j]+(a[j+3]-a[j])*u,y=a[j+1]+(a[j+4]-a[j+1])*u,an=a[j+2]/100+wrap(a[j+5]/100-a[j+2]/100)*u;
  if(!ghostM){ghostM=carModel(G.look>=0?G.look:1,G.look>=0?G.paint:'#dfe8ff',true);scn.add(ghostM)}gI=gI<0?near(x,y).i:localAt(x,y,gI);ghostM.position.set(x,hAt(gI,x,y)+GH(x,y),y);ghostM.rotation.y=-an;if(RF){const q=onGround(x,y,an);ghostM.rotation.order='YZX';ghostM.position.y=hAt(gI,x,y)+q[0];ghostM.rotation.z=q[1];ghostM.rotation.x=q[2]}ghostXY=[x,y]}}
 if(!ghostXY)gI=-1;
 if(ghostM)ghostM.visible=!!ghostXY}
/* Follow camera (view 2): a perspective chase cam above and behind player 1's car, in the spirit of the DOS game
   Ignition. It swings round after the car's heading with a little lag, so slides and spins stay readable. */
const SKY=T?new T.Color('#8fb6dc'):null,FOG=T?new T.Fog('#8fb6dc',450,1500):null;
let pcam=null,fh=0,fYaw=0,fx=0,fy=0,fT=0,fTgt=null;
function updFollow(){if(!pcam)pcam=new T.PerspectiveCamera(55,1.5,5,4000);
 const now=performance.now(),dt=Math.min(.1,(now-fT)/1000);fT=now;
 const t=cars.find(c=>c.human===1)||cars[0];if(!t)return;
 if(t!==fTgt){fTgt=t;fYaw=t.a;fx=t.x;fy=t.y}
 fYaw+=wrap(t.a-fYaw)*Math.min(1,dt*3.2);fx+=(t.x-fx)*Math.min(1,dt*14);fy+=(t.y-fy)*Math.min(1,dt*14);
 const cb=Math.cos(fYaw),sb=Math.sin(fYaw);
 fh+=((t.h||0)+(t.gz||0)-fh)*Math.min(1,dt*8);
 pcam.position.set(fx-cb*88,Math.max(72+fh,GH(fx-cb*88,fy-sb*88)+34),fy-sb*88);pcam.lookAt(fx+cb*125,10+fh,fy+sb*125);pcam.updateMatrixWorld()}
function scaleAt(x,y){const a=proj(x-5,y,1),b=proj(x+5,y,1),c=proj(x,y-5,1),d=proj(x,y+5,1);if(!a||!b||!c||!d)return 0;return Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(c[0]-d[0],c[1]-d[1]))/10}
function gRing(x,y,r){let up=true;cx.beginPath();for(let k=0;k<=28;k++){const px=x+Math.cos(k/28*6.2832)*r,py=y+Math.sin(k/28*6.2832)*r,q=proj(px,py,GH(px,py));if(!q){up=true;continue}if(up)cx.moveTo(q[0],q[1]);else cx.lineTo(q[0],q[1]);up=false}cx.stroke()}
function render3D(){
 sync3D();actCam=cam;if(cfg.view===2){updFollow();if(pcam&&fTgt)actCam=pcam}
 if(actCam===cam)isoFollow();if(BIG()){const f=focusXY();if(f)sunFollow(f)}const fo=actCam!==cam;scn.fog=fo?FOG:null;scn.background=fo?SKY:null;if(HQ)hqRender(actCam);else ren.render(scn,actCam);
 cx.setTransform(R,0,0,R,0,0);cx.clearRect(0,0,W,H);
 for(const p of parts){const q=proj(p.x,p.y,(p.h||0)+2+(1-p.life)*10);if(!q)continue;const s=scaleAt(p.x,p.y);if(!s)continue;cx.globalAlpha=p.life*p.a;cx.fillStyle=p.col;cx.beginPath();cx.arc(q[0],q[1],p.r*(2.2-p.life)*s,0,7);cx.fill()}cx.globalAlpha=1;
 if(FLAGPOS&&(state==='race'||state==='count')){const hs=cars.filter(c=>c.human);
  for(let q=0;q+1<FLAGPOS.length;q+=2){const g=FLAGPOS[q][0],FA=FLAGPOS[q],FB=FLAGPOS[q+1];
   hs.forEach((c,k)=>{if(cfg.cpRings&&!c.fin&&c.done>=0&&c.gates.get(g)===c.done){cx.strokeStyle=k?'rgba(90,160,255,.95)':'rgba(70,235,110,.95)';cx.lineWidth=3;for(const f of[FA,FB])gRing(f[2],f[3],(11+k*5)*1.2)}
    if(c.miss>0&&c.missG&&c.missG.includes(g)&&(performance.now()/160|0)%2){cx.strokeStyle='#ff3b2f';cx.lineWidth=4;for(const f of[FA,FB])gRing(f[2],f[3],24);
     const A=proj(FA[2],FA[3],GH(FA[2],FA[3])),B=proj(FB[2],FB[3],GH(FB[2],FB[3]));if(A&&B){cx.setLineDash([6,6]);cx.lineWidth=2;cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.stroke();cx.setLineDash([])}}})}}
 if(ghostXY){const q=proj(ghostXY[0],ghostXY[1],24+GH(ghostXY[0],ghostXY[1])+(gI>=0?hAt(gI,ghostXY[0],ghostXY[1]):0));if(q){cx.globalAlpha=.8;txt('GHOST '+fmt(G.t),q[0],q[1]-4,8,'#cfe3ff');cx.globalAlpha=1}}
 for(const c of cars)if(c.flT>0){const cb=Math.cos(c.a),sb=Math.sin(c.a),ex=c.x-cb*16.5-sb*4.5,ey=c.y-sb*16.5+cb*4.5,p0=proj(ex,ey,4+(c.h||0)+(c.gz||0)),p1=proj(ex+cb*10,ey+sb*10,4+(c.h||0)+(c.gz||0));if(!p0||!p1)continue;const fs=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/10;
  const k=Math.min(1,c.flT/.24),L=(12+16*c.flS)*k+5;cx.save();cx.translate(p0[0],p0[1]);cx.rotate(Math.atan2(p1[1]-p0[1],p1[0]-p0[0]));cx.scale(fs,fs);cx.globalCompositeOperation='lighter';
  const gl=cx.createRadialGradient(-3,0,0,-3,0,11*k+3);gl.addColorStop(0,'rgba(255,170,60,.55)');gl.addColorStop(1,'rgba(255,90,0,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(-3,0,11*k+3,0,7);cx.fill();
  const fg=cx.createLinearGradient(0,0,-L,0);fg.addColorStop(0,'rgba(140,190,255,.95)');fg.addColorStop(.22,'rgba(255,245,170,.95)');fg.addColorStop(.6,'rgba(255,140,30,.85)');fg.addColorStop(1,'rgba(255,50,0,0)');
  cx.fillStyle=fg;cx.beginPath();cx.moveTo(0,-2.2);cx.quadraticCurveTo(-L*.45,-4.5*k-2,-L,(Math.random()-.5)*2);cx.quadraticCurveTo(-L*.45,4.5*k+2,0,2.2);cx.closePath();cx.fill();cx.globalCompositeOperation='source-over';cx.restore()}
 if((BIG()||isoCut())&&state!=="edit")minimap(false);
 for(const c of cars)if(c.human){const q=proj(c.x,c.y,22+(c.h||0)+(c.gz||0));if(q)txt('P'+c.human,q[0],q[1]-6,10,c.human===1?'#ff6a5a':'#5aa0ff')}
}
/* ================= HIGH GRAPHICS QUALITY =================
   Settings > Graphics quality > High (cfg.gfx), off unless the player picks it. It only changes how the 3D and Follow
   views are drawn:
     - full resolution with smoothed edges instead of big pixels, and a finer ground texture;
     - close-up detail (grass blades, stones, paving...) added in the shaders from tiles made here at start-up;
     - ray-traced sun shadows. Every frame each pixel's place in the world is written to a texture (hqGT), then a shader
       shoots rays from there at points across the sun's disc and tests them against the real triangles of the cars and
       scenery. The triangles sit in a two-level bounding volume hierarchy in a float texture: one tree over all objects
       on the track, and one per shape. Cars move, so they are listed separately (hqDyn) and tested one by one.
   HQ = the mode is on, HQT = this browser can trace rays (it needs float render targets; otherwise High falls back to a
   finer, softened shadow map). Everything three.js compiles while HQ is off is the same as without this section. */
let HQ=false,HQT=false,HQOK=false,hqSoft=false,hqP=null,hqScale=1;
const HQU={hqMask:{value:null},hqRes:{value:null},hqDet:{value:null},hqId:{value:null},hqG:{value:null},hqTime:{value:0}};
/* The detail tiles, by layer. A theme's ground is two of them, mixed in patches. */
const HQL={grass:0,asphalt:1,gravel:2,snow:3,sand:4,rock:5,leaf:6,water:7,paving:8,panel:9},
 HQG={'':[0,0],forest:[0,6],mountain:[0,5],city:[8,8],seaside:[4,4],futuristic:[9,9]};
function hqDetail(){const n=512,nl=10,D=new Uint8Array(n*n*4*nl),c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d',{willReadFrequently:true});
 let sd=7;const r=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const grey=(a,b)=>{const v=Math.round(a+(b-a)*r());return`rgb(${v},${v},${v})`};
 /* Draw something at a random place, and again across the edges it sticks out of, so that the tile repeats. */
 const strew=(k,m,f)=>{for(let i=0;i<k;i++){const x=r()*n,y=r()*n,s=sd;let e=s;for(const dx of x<m?[0,n]:x>n-m?[0,-n]:[0])for(const dy of y<m?[0,n]:y>n-m?[0,-n]:[0]){sd=s;q.save();q.translate(x+dx,y+dy);f();q.restore();e=sd}sd=e}};
 const noise=oct=>{const o=new Float32Array(n*n);for(const[g,amp]of oct){const l=Float32Array.from({length:g*g},()=>r()*2-1);
  for(let y=0;y<n;y++){const v=y*g/n,j=v|0,b=(v-j)*(v-j)*(3-2*(v-j)),j1=(j+1)%g;for(let x=0;x<n;x++){const u=x*g/n,i=u|0,a=(u-i)*(u-i)*(3-2*(u-i)),i1=(i+1)%g;
   o[y*n+x]+=amp*((l[j*g+i]*(1-a)+l[j*g+i1]*a)*(1-b)+(l[j1*g+i]*(1-a)+l[j1*g+i1]*a)*b)}}}return o};
 const big=noise([[4,.55],[8,.3],[16,.15],[32,.08]]),dot=(a,b,lo,hi)=>()=>{q.fillStyle=grey(lo,hi);q.beginPath();q.arc(0,0,a+(b-a)*r(),0,7);q.fill()};
 const leaf=(a,b,lo,hi)=>()=>{q.rotate(r()*6.3);const s=a+(b-a)*r();q.fillStyle='rgba(0,0,0,.35)';q.beginPath();q.ellipse(1,1.5,s,s*.55,0,0,7);q.fill();q.fillStyle=grey(lo,hi);q.beginPath();q.ellipse(0,0,s,s*.5,0,0,7);q.fill()};
 const slabs=(m,lo,hi,gap,line)=>{const s=n/m;for(let j=0;j<m;j++)for(let i=0;i<m;i++){q.fillStyle=line;q.fillRect(i*s,j*s,s,s);q.fillStyle=grey(lo,hi);q.fillRect(i*s+gap/2,j*s+gap/2,s-gap,s-gap)}};
 const W2=Math.PI*2/n,mk=[
  /* grass */[()=>strew(15000,16,()=>{q.rotate(r()*6.3);q.strokeStyle=grey(62,205);q.lineWidth=1+r()*1.2;q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(4,r()*4-2,6+r()*8,r()*6-3);q.stroke()}),[[16,14],[64,10]]],
  /* asphalt */[()=>{strew(15000,3,dot(.7,1.8,78,182));strew(900,4,dot(1.2,2.4,165,225))},[[16,10],[128,14]]],
  /* gravel */[()=>{q.fillStyle='#4c4c4c';q.fillRect(0,0,n,n);strew(6500,10,()=>{const s=2.2+r()*r()*6,a=.65+r()*.35,v=95+r()*110;q.rotate(r()*6.3);q.fillStyle='rgba(20,20,20,.7)';q.beginPath();q.ellipse(.8,1.2,s*1.1,s*a*1.1,0,0,7);q.fill();q.fillStyle=`rgb(${v},${v},${v})`;q.beginPath();q.ellipse(0,0,s,s*a,0,0,7);q.fill();q.fillStyle='rgba(255,255,255,.22)';q.beginPath();q.ellipse(-s*.2,-s*.2,s*.5,s*a*.45,0,0,7);q.fill()})},[[16,12]]],
  /* snow */[()=>strew(700,2,dot(.5,1.1,190,255)),[[8,20],[16,18],[32,14],[128,8]]],
  /* sand */[()=>strew(20000,2,dot(.5,1.2,95,165)),[[16,10],[128,10]],(x,y)=>8*Math.sin(W2*(22*y+3*x)+big[y*n+x]*5)],
  /* rock */[()=>{strew(260,40,()=>{q.rotate(r()*6.3);q.strokeStyle='rgba(30,30,30,.4)';q.lineWidth=.8+r()*1.6;q.beginPath();q.moveTo(0,0);let x=0,y=0;for(let i=0;i<4;i++){x+=4+r()*8;y+=r()*10-5;q.lineTo(x,y)}q.stroke()});strew(5000,3,dot(.6,1.6,90,165))},[[8,18],[16,22],[32,18],[64,14]]],
  /* leaves */[()=>{q.fillStyle='#3c3c3c';q.fillRect(0,0,n,n);strew(5200,12,leaf(3,8,70,205))},[[8,16]]],
  /* water */[()=>{},[[16,10]],(x,y)=>[[3,5],[-7,4],[9,-11],[14,6],[-5,17],[21,13]].reduce((s,[a,b],i)=>s+(24-i*3)*Math.sin(W2*(a*x+b*y)+i*1.7),0)*.7],
  /* paving */[()=>{slabs(8,108,150,3,'#3a3a3a');strew(9000,2,dot(.5,1.3,95,165))},[[16,10]]],
  /* panels */[()=>{slabs(4,118,140,4,'#202020');for(let i=0;i<64;i++){q.fillStyle='#d8d8d8';q.fillRect((i%8>>1)*128+(i%2?116:9),(i>>4)*128+(i>>3&1?116:9),3,3)}strew(60,40,()=>{q.fillStyle=grey(100,160);q.fillRect(-14,-1,28,2)})},[[32,6]]]];
 mk.forEach(([draw,oct,fn],l)=>{q.globalAlpha=1;q.fillStyle='#808080';q.fillRect(0,0,n,n);draw();
  const p=q.getImageData(0,0,n,n).data,h=noise(oct);let m=0;for(let k=0;k<n*n;k++){h[k]+=p[k*4]+(fn?fn(k%n,k/n|0):0);m+=h[k]}m=128-m/(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*n+x,o=(l*n*n+k)*4;D[o]=clamp(h[k]+m,0,255);D[o+1]=clamp(128+(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*.6,0,255);D[o+2]=clamp(128+(h[(y+1)%n*n+x]-h[(y+n-1)%n*n+x])*.6,0,255);D[o+3]=clamp(128+big[k]*150,0,255)}});
 const t=new T.DataTexture2DArray(D,n,n,nl);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t}
/* Which surface is where on the ground, painted as flat colours in the same places as paintBase paints the real ones:
   ground black, asphalt red, gravel green, snow blue, verge and beach yellow, kerbs magenta, water cyan. */
const hqIds=document.createElement('canvas');let hqIdT=null;
function paintIds(){const k=Math.min(1,GT),w=Math.round(WW*k),h=Math.round(WH*k),g=hqIds.getContext('2d');if(hqIds.width!==w||hqIds.height!==h){hqIds.width=w;hqIds.height=h;if(hqIdT)hqIdT.dispose()}
 g.setTransform(k,0,0,k,0,0);g.setLineDash([]);g.lineJoin='round';
 const st=(wd,s,r)=>{g.lineCap=r?'butt':'round';g.lineWidth=wd;g.strokeStyle=s;g.beginPath();if(r)secPath(g,r[0],r[1]);else{S.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}g.stroke()};
 const road=r=>{st(2*(HW+26),'#ff0',r);st(2*HW+12,'#f0f',r);st(2*HW,'#f00',r);for(const[a,b,s]of roadRuns(...(r||[0,N])))if(s)st(2*HW,s===ROADS.snow?'#00f':'#0f0',[a,b])};
 g.fillStyle='#000';g.fillRect(0,0,WW,WH);if(TER==='seaside'&&!HM){g.fillStyle='#0ff';g.fillRect(0,0,WW,WH);st(2*BEACH,'#ff0')}
 road();for(const x of XS)if(x.up>=0){const L=x.P+BRM;st(2*(HW+28)+4,TER==='seaside'?'#ff0':'#000',[x.up-L+5,x.up+L-5]);road([x.lo-L,x.lo+L])}
 if(!hqIdT){hqIdT=new T.CanvasTexture(hqIds);hqIdT.generateMipmaps=false;hqIdT.minFilter=hqIdT.magFilter=T.LinearFilter;HQU.hqId.value=hqIdT}hqIdT.needsUpdate=true}
/* Shader code added to three.js's own materials. kind: ground (inside the map), outer (beyond it), prop, or flat (no
   texture, only the traced shadows: cars, flags and Blender maps). */
const HQHEAD=`
varying vec3 hqW;uniform highp sampler2D hqMask;uniform vec2 hqRes;uniform highp sampler2DArray hqDet;uniform sampler2D hqId;uniform vec4 hqG;uniform float hqTime;
vec3 hqN=vec3(0.);float hqS=1.;
/* Detail at world position p: x = lighter or darker (about -1..1), yz = slope, w = slow patches. Loose textures are laid
   twice at different sizes and turned, which hides the repeat and keeps them sharp close to the camera. */
vec4 hqD(float l,vec2 p,vec2 dx,vec2 dy){vec4 a=textureGrad(hqDet,vec3(p/128.,l),dx/128.,dy/128.);vec3 s=a.rgb*2.-1.;
 if(l<7.5){vec3 b=textureGrad(hqDet,vec3(p.yx/41.+.37,l),dx.yx/41.,dy.yx/41.).rgb*2.-1.;s=s*.75+b.rbg*.6;}return vec4(s,a.a);}
`,HQGROUND=`
{vec2 p=hqW.xz,dx=dFdx(p),dy=dFdy(p);
 #ifdef HQ_OUTER
 vec3 m=hqG.z>.5?vec3(0.,1.,1.):vec3(0.);
 #else
 vec3 m=texture2D(hqId,vUv).rgb;
 #endif
 vec3 k=1.-m;float gr=k.r*k.g*k.b,ta=m.r*k.g*k.b,gv=k.r*m.g*k.b,sn=k.r*k.g*m.b,sa=m.r*m.g*k.b,ke=m.r*k.g*m.b,wa=k.r*m.g*m.b;
 float big=textureGrad(hqDet,vec3(p/1100.,0.),dx/1100.,dy/1100.).a,mid=textureGrad(hqDet,vec3(p.yx/310.,0.),dx.yx/310.,dy.yx/310.).a;
 float c=1.;hqS=0.;vec4 d;
 if(gr>.01){d=hqD(hqG.x,p,dx,dy);if(hqG.x==8.)d=mix(hqD(1.,p,dx,dy),d,smoothstep(.44,.5,diffuseColor.g));if(hqG.x!=hqG.y)d=mix(d,hqD(hqG.y,p,dx,dy),smoothstep(.42,.62,mid));c+=gr*(d.x*.62+(big-.5)*.42+(mid-.5)*.3);hqN+=gr*vec3(d.y,0.,d.z)*.55;hqS+=gr*(hqG.x>8.5?1.6:.08);}
 if(ta>.01){d=hqD(1.,p,dx,dy);c+=ta*(d.x*.4+(mid-.5)*.22);hqN+=ta*vec3(d.y,0.,d.z)*.3;hqS+=ta*.45;}
 if(gv>.01){d=hqD(2.,p*1.9,dx*1.9,dy*1.9);c+=gv*(d.x*.62+(mid-.5)*.25);hqN+=gv*vec3(d.y,0.,d.z)*.6;hqS+=gv*.1;}
 if(sn>.01){d=hqD(3.,p,dx,dy);c+=sn*(d.x*.2+(mid-.5)*.1);hqN+=sn*vec3(d.y,0.,d.z)*.8;hqS+=sn*.7;}
 if(sa>.01){d=hqD(4.,p,dx,dy);c+=sa*(d.x*.45+(mid-.5)*.25);hqN+=sa*vec3(d.y,0.,d.z)*.6;hqS+=sa*.05;}
 if(ke>.01){d=hqD(5.,p,dx,dy);c+=ke*d.x*.28;hqN+=ke*vec3(d.y,0.,d.z)*.2;hqS+=ke*.5;}
 if(wa>.01){vec2 f=vec2(hqTime*4.,hqTime*2.6);d=hqD(7.,p+f,dx,dy);vec4 e=hqD(7.,p*.6-f.yx,dx*.6,dy*.6);c+=wa*((d.x+e.x)*.2+(big-.5)*.3);hqN+=wa*vec3(d.y+e.y,0.,d.z+e.z)*1.1;hqS+=wa*3.2;}
 diffuseColor.rgb*=max(c,.15);}
`,HQPROP=`
{vec3 c=diffuseColor.rgb,ax=dFdx(hqW),ay=dFdy(hqW),n=abs(normalize(cross(ax,ay)));n*=n;n*=n;n/=n.x+n.y+n.z;
 float leaf=smoothstep(.03,.12,c.g-max(c.r,c.b)),l=leaf>.5?6.:5.,s=leaf>.5?34.:70.;
 vec3 u=textureGrad(hqDet,vec3(hqW.zy/s,l),ax.zy/s,ay.zy/s).rgb*2.-1.,v=textureGrad(hqDet,vec3(hqW.xz/s,l),ax.xz/s,ay.xz/s).rgb*2.-1.,w=textureGrad(hqDet,vec3(hqW.xy/s,l),ax.xy/s,ay.xy/s).rgb*2.-1.;
 float g=dot(n,vec3(u.x,v.x,w.x)),white=smoothstep(.8,.95,min(c.r,min(c.g,c.b)));
 hqN=(n.x*vec3(0.,u.z,u.y)+n.y*vec3(v.y,0.,v.z)+n.z*vec3(w.y,w.z,0.))*(leaf>.5?.9:.35);
 c*=1.+g*mix(.42,.85,leaf)*(1.-.6*white);
 /* Dark blue bands on buildings are windows: split them into panes, some with the blinds down. */
 float glass=smoothstep(.1,.16,diffuseColor.b-diffuseColor.r)*step(diffuseColor.b,.52)*(1.-step(.5,n.y));
 if(glass>0.){float x=(n.x>n.z?hqW.z:hqW.x)/6.,fw=fwidth(x),e=abs(fract(x)-.5),id=fract(sin(floor(x)*12.99+floor(hqW.y/13.)*78.2)*43758.5);
  c=mix(c,mix(diffuseColor.rgb*(.7+.6*id)+step(.82,id)*.16,vec3(.12),smoothstep(.5-.09-fw,.5-.09+fw,e)*(1.-smoothstep(.3,.8,fw))),glass);hqS=mix(1.,6.,glass);hqN*=1.-glass;}
 diffuseColor.rgb=c;}
`;
function hqMat(m,kind){m.onBeforeCompile=sh=>{if(HQ)hqPatch(sh,kind)};m.customProgramCacheKey=()=>HQ?'hq|'+kind+'|'+HQT:'std';return m}
function hqPatch(sh,kind){if(!sh.fragmentShader.includes('#include <lights_fragment_begin>'))return;Object.assign(sh.uniforms,HQU);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hqW;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nhqW=(modelMatrix*q).xyz;}');
 let f=sh.fragmentShader.replace('#include <common>','#include <common>\n'+(kind==='outer'?'#define HQ_OUTER\n':'')+HQHEAD);
 if(kind==='ground'||kind==='outer')f=f.replace('#include <map_fragment>','#include <map_fragment>\n'+HQGROUND);if(kind==='prop')f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+HQPROP);
 if(kind!=='flat')f=f.replace('#include <specularmap_fragment>','#include <specularmap_fragment>\nspecularStrength*=hqS;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal-(viewMatrix*vec4(hqN,0.)).xyz);');
 if(HQT){const call='getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );';f=f.replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace(call,call+'\ndirectLight.color*=texture2D(hqMask,gl_FragCoord.xy/hqRes).r;'))}
 sh.fragmentShader=f}
/* ---------- the ray tracer's scene ----------
   Everything is one list of numbers, four to a texel: shapes first (triangles, then their tree), then the objects on the
   track (three rows of the world-to-shape matrix, then where the shape's tree starts and ends) and the tree over them.
   A tree node is two texels, [min, next] [max, first]. Nodes are in visiting order, so a ray needs no stack: it goes on
   to the following node, or skips to "next" when it misses the box. A leaf has first >= 0, and its count in "next". */
function hqTree(n,bb,leaf,stride,out,item){const base=out.length/4,id=Array.from({length:n},(_,i)=>i),BN=10;for(let i=n*stride*4;i>0;i--)out.push(0);
 const rec=(s,e)=>{const b=[1/0,1/0,1/0,-1/0,-1/0,-1/0],c=[1/0,1/0,1/0,-1/0,-1/0,-1/0];
  for(let i=s;i<e;i++){const o=id[i]*6;for(let a=0;a<3;a++){const l=bb[o+a],h=bb[o+a+3],m=l+h;if(l<b[a])b[a]=l;if(h>b[a+3])b[a+3]=h;if(m<c[a])c[a]=m;if(m>c[a+3])c[a+3]=m}}
  const at=out.length;out.push(b[0],b[1],b[2],0,b[3],b[4],b[5],-1);if(e-s<=leaf){out[at+3]=e-s;out[at+7]=base+s*stride;return}
  /* Split where the two halves' surface areas times their counts add up to the least. */
  let best=1/0,ba=0,bs=0;for(let a=0;a<3;a++){const w=c[a+3]-c[a];if(w<1e-6)continue;const B=Array.from({length:BN},()=>[0,1/0,1/0,1/0,-1/0,-1/0,-1/0]);
   for(let i=s;i<e;i++){const o=id[i]*6,q=B[Math.min(BN-1,(bb[o+a]+bb[o+a+3]-c[a])/w*BN|0)];q[0]++;for(let k=0;k<3;k++){if(bb[o+k]<q[1+k])q[1+k]=bb[o+k];if(bb[o+k+3]>q[4+k])q[4+k]=bb[o+k+3]}}
   const run=L=>{const u=[0,1/0,1/0,1/0,-1/0,-1/0,-1/0];return L.map(q=>{u[0]+=q[0];for(let k=1;k<4;k++){u[k]=Math.min(u[k],q[k]);u[k+3]=Math.max(u[k+3],q[k+3])}const x=u[4]-u[1],y=u[5]-u[2],z=u[6]-u[3];return u[0]?u[0]*(x*y+y*z+z*x):0})};
   const f=run(B),g=run(B.slice().reverse());for(let i=0;i<BN-1;i++){const v=f[i]+g[BN-2-i];if(f[i]>=0&&v<best&&B.slice(0,i+1).some(q=>q[0])&&B.slice(i+1).some(q=>q[0])){best=v;ba=a;bs=i}}}
  let m=s;if(best<1/0){const w=c[ba+3]-c[ba];for(let i=s;i<e;i++){const o=id[i]*6;if(Math.min(BN-1,(bb[o+ba]+bb[o+ba+3]-c[ba])/w*BN|0)<=bs){const t=id[i];id[i]=id[m];id[m++]=t}}}
  if(m===s||m===e)m=s+e>>1;rec(s,m);rec(m,e);out[at+3]=out.length/4};
 const root=out.length/4;if(n)rec(0,n);for(let i=0;i<n;i++)item(id[i],(base+i*stride)*4);return[root,out.length/4]}
/* The tree of one shape, from a list of [geometry, matrix or null]. */
function hqShape(list,out){const P=[],v=new T.Vector3();for(const[g,m]of list){const p=g.attributes.position,I=g.index,n=I?I.count:p.count;for(let i=0;i<n-n%3;i++){v.fromBufferAttribute(p,I?I.getX(i):i);if(m)v.applyMatrix4(m);P.push(v.x,v.y,v.z)}}
 const n=P.length/9,bb=new Float32Array(n*6);for(let t=0;t<n;t++)for(let a=0;a<3;a++){const x=P[t*9+a],y=P[t*9+3+a],z=P[t*9+6+a];bb[t*6+a]=Math.min(x,y,z)-1e-4;bb[t*6+3+a]=Math.max(x,y,z)+1e-4}
 const r=hqTree(n,bb,2,3,out,(t,o)=>{for(let a=0;a<3;a++){const p=P[t*9+a];out[o+a]=p;out[o+4+a]=P[t*9+3+a]-p;out[o+8+a]=P[t*9+6+a]-p}});r.bb=[0,1,2].map(a=>{let l=1/0,h=-1/0;for(let t=0;t<n;t++){l=Math.min(l,bb[t*6+a]);h=Math.max(h,bb[t*6+3+a])}return[l,h]});return r}
let hqCars=null;
function hqScene(){
 /* The five cars' shapes never change, so their part of the list is made once. The body rolls on its own. */
 if(!hqCars){hqCars={out:[],looks:[]};for(let l=0;l<5;l++){const m=carModel(l,null,false),A=[],B=[];m.updateMatrixWorld(true);m.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p!==m.userData.body)p=p.parent;(p?A:B).push([o.geometry,o.matrixWorld])});hqCars.looks.push([hqShape(A,hqCars.out),B.length?hqShape(B,hqCars.out):null]);disposeTree(m)}}
 const out=hqCars.out.slice(),shp=new Map(),L=[],M=new T.Matrix4(),v=new T.Vector3();scn.updateMatrixWorld(true);
 const walk=o=>{if(!o.visible||o===carsG||o===ghostM)return;if(o.isMesh&&o.castShadow&&![].concat(o.material).every(m=>m.transparent)){let s=shp.get(o.geometry);if(!s)shp.set(o.geometry,s=hqShape([[o.geometry,null]],out));
   if(s[1]>s[0]){if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);L.push([s,M.clone().premultiply(o.matrixWorld)])}else L.push([s,o.matrixWorld.clone()])}}
  for(const c of o.children)walk(c)};walk(scn);
 const n=L.length,bb=new Float32Array(n*6);L.forEach(([s,m],i)=>{for(let a=0;a<3;a++){bb[i*6+a]=1/0;bb[i*6+3+a]=-1/0}for(let k=0;k<8;k++){v.set(s.bb[0][k&1],s.bb[1][k>>1&1],s.bb[2][k>>2]).applyMatrix4(m);[v.x,v.y,v.z].forEach((x,a)=>{bb[i*6+a]=Math.min(bb[i*6+a],x-.01);bb[i*6+3+a]=Math.max(bb[i*6+3+a],x+.01)})}});
 const r=hqTree(n,bb,1,4,out,(i,o)=>hqRows(out,o,L[i][1],L[i][0])),h=Math.ceil(out.length/8192)||1,D=new Float32Array(h*8192);D.set(out);
 const u=hqP.trace.uniforms;if(u.tB.value)u.tB.value.dispose();u.tB.value=hqData(D,2048,h);u.root.value.set(r[0],r[1])}
function hqData(D,w,h){const t=new T.DataTexture(D,w,h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
const hqInv=T?new T.Matrix4():null;
function hqRows(D,o,m,s){const e=hqInv.copy(m).invert().elements;for(let r=0;r<3;r++)for(let c=0;c<4;c++)D[o+r*4+c]=e[c*4+r];D[o+12]=s[0];D[o+13]=s[1]}
/* Where the cars are this frame. */
function hqMove(){const t=hqP.trace.uniforms.tD.value,D=t.image.data;let n=0;for(const c of cars){if(!c.m||n>15)continue;c.m.updateMatrixWorld(true);const s=hqCars.looks[c.look>=0&&c.look<4?c.look:4];
  [[s[0],c.m.userData.body],[s[1],c.m]].forEach(([r,o])=>{if(!r||n>15)return;const k=n*20;hqRows(D,k,o.matrixWorld,r);D[k+16]=c.m.position.x;D[k+17]=c.m.position.y+7;D[k+18]=c.m.position.z;D[k+19]=23;n++})}
 hqP.trace.uniforms.nD.value=n;t.needsUpdate=true}
/* ---------- drawing ---------- */
function hqSetup(){const near={minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false},lin={minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
 const pass=(uniforms,fragmentShader)=>new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,blending:T.NoBlending});
 HQU.hqDet.value=hqDetail();HQU.hqG.value=new T.Vector4();HQU.hqRes.value=new T.Vector2(1,1);
 const q=new T.Mesh(new T.PlaneGeometry(2,2),null);q.frustumCulled=false;
 hqP={w:0,h:0,quad:q,scene:new T.Scene().add(q),cam:new T.Camera(),lo:[ground.material,outer.material],
  hi:['ground','outer'].map((k,i)=>hqMat(new T.MeshPhongMaterial({map:[gTex,outer.material.map][i],specular:0x2c2c2c,shininess:28}),k)),
  main:new T.WebGLMultisampleRenderTarget(1,1,lin),copy:pass({t:{value:null},r:{value:HQU.hqRes.value}},'uniform sampler2D t;uniform vec2 r;void main(){gl_FragColor=vec4(texture2D(t,gl_FragCoord.xy/r).rgb,1.);}')};
 if(!HQT)return;
 hqP.pos=new T.WebGLRenderTarget(1,1,{...near,type:T.FloatType});hqP.ray=new T.WebGLRenderTarget(1,1,{...near,depthBuffer:false});hqP.mask=new T.WebGLRenderTarget(1,1,{...near,depthBuffer:false});HQU.hqMask.value=hqP.mask.texture;
 /* Pass 1: world position, and the face's direction packed into w (0 = nothing there). */
 hqP.where=new T.ShaderMaterial({side:T.DoubleSide,blending:T.NoBlending,vertexShader:`varying vec3 p;void main(){vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q;p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`varying vec3 p;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p))),e=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):cameraPosition-p;if(dot(n,e)<0.)n=-n;
 n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 o=n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);o=floor((o*.5+.5)*1023.+.5);gl_FragColor=vec4(p,1.+o.x*1024.+o.y);}`});
 const unpack=`vec3 dir(float w){w-=1.;vec2 o=vec2(floor(w/1024.),mod(w,1024.))/1023.*2.-1.;vec3 n=vec3(o.x,1.-abs(o.x)-abs(o.y),o.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);return normalize(n);}`;
 const L=new T.Vector3(-320,820,-560).normalize(),A=new T.Vector3(0,0,1).cross(L).normalize(),B=L.clone().cross(A);
 /* Pass 2: the rays. The 16 pixels of each 4 x 4 block aim at different points of the sun; pass 3 averages them. */
 hqP.trace=pass({tP:{value:hqP.pos.texture},tB:{value:null},tD:{value:hqData(new Float32Array(16*20),5,16)},nD:{value:0},root:{value:new T.Vector2()},L:{value:L},A:{value:A},B:{value:B}},`
precision highp int;uniform highp sampler2D tP,tB,tD;uniform vec2 root;uniform int nD;uniform vec3 L,A,B;
#define RAYS 4
#define SUN .017
${unpack}
vec4 at(int i){return texelFetch(tB,ivec2(i&2047,i>>11),0);}
bool box(vec3 o,vec3 v,vec3 a,vec3 b){vec3 s=(a-o)*v,t=(b-o)*v,m=min(s,t),n=max(s,t);return min(n.x,min(n.y,n.z))>=max(max(m.x,m.y),max(m.z,0.));}
bool tri(vec3 o,vec3 d,int i){vec3 s=o-at(i).xyz,e=at(i+1).xyz,f=at(i+2).xyz,p=cross(d,f);float k=dot(e,p);if(abs(k)<1e-10)return false;k=1./k;float u=dot(s,p)*k;if(u<0.||u>1.)return false;
 vec3 q=cross(s,e);float v=dot(d,q)*k;return v>=0.&&u+v<=1.&&dot(f,q)*k>0.;}
bool shape(vec3 o,vec3 d,vec4 r0,vec4 r1,vec4 r2,vec4 r3){vec4 h=vec4(o,1.);o=vec3(dot(r0,h),dot(r1,h),dot(r2,h));d=vec3(dot(r0.xyz,d),dot(r1.xyz,d),dot(r2.xyz,d));vec3 v=1./(d+vec3(1e-12));int n=int(r3.x),end=int(r3.y);
 while(n<end){vec4 a=at(n),b=at(n+1);bool hit=box(o,v,a.xyz,b.xyz);if(b.w>=0.){if(hit){int f=int(b.w),c=int(a.w);for(int k=0;k<c;k++)if(tri(o,d,f+k*3))return true;}n+=2;}else n=hit?n+2:int(a.w);}return false;}
bool blocked(vec3 o,vec3 d){
 for(int i=0;i<nD;i++){vec4 c=texelFetch(tD,ivec2(4,i),0);vec3 q=c.xyz-o;float t=dot(q,d);if(t<-c.w||dot(q,q)-t*t>c.w*c.w)continue;if(shape(o,d,texelFetch(tD,ivec2(0,i),0),texelFetch(tD,ivec2(1,i),0),texelFetch(tD,ivec2(2,i),0),texelFetch(tD,ivec2(3,i),0)))return true;}
 vec3 v=1./d;int n=int(root.x),end=int(root.y);
 while(n<end){vec4 a=at(n),b=at(n+1);bool hit=box(o,v,a.xyz,b.xyz);if(b.w>=0.){if(hit){int i=int(b.w);if(shape(o,d,at(i),at(i+1),at(i+2),at(i+3)))return true;}n+=2;}else n=hit?n+2:int(a.w);}return false;}
void main(){ivec2 x=ivec2(gl_FragCoord.xy);vec4 p=texelFetch(tP,x,0);float s=0.;
 if(p.w>0.){vec3 n=dir(p.w);if(dot(n,L)>0.){vec3 o=p.xyz+n*.06;ivec2 b=x&3;int j=((b.x^b.y)&1)*8+(b.y&1)*4+(((b.x^b.y)>>1)&1)*2+(b.y>>1);
  for(int i=0;i<RAYS;i++){float k=float(i*16+j)+.5,r=sqrt(k/float(RAYS*16))*SUN,a=k*2.399963;if(!blocked(o,normalize(L+(A*cos(a)+B*sin(a))*r)))s+=1.;}s/=float(RAYS);}}
 else s=1.;gl_FragColor=vec4(s,0.,0.,1.);}`);
 /* Pass 3: average each 4 x 4 block's worth of neighbours that lie on the same surface. */
 hqP.blur=pass({tP:{value:hqP.pos.texture},tR:{value:hqP.ray.texture}},`uniform highp sampler2D tP,tR;${unpack}
void main(){ivec2 x=ivec2(gl_FragCoord.xy),e=textureSize(tP,0)-1;vec4 p=texelFetch(tP,x,0);float s=0.,w=0.;if(p.w>0.){vec3 n=dir(p.w);for(int j=-2;j<2;j++)for(int i=-2;i<2;i++){ivec2 y=clamp(x+ivec2(i,j),ivec2(0),e);vec4 q=texelFetch(tP,y,0);if(q.w>0.&&abs(dot(q.xyz-p.xyz,n))<.35){s+=texelFetch(tR,y,0).r;w+=1.;}}}
 gl_FragColor=vec4(w>0.?s/w:1.,0.,0.,1.);}`)}
function hqPass(m,to){hqP.quad.material=m;ren.setRenderTarget(to);ren.render(hqP.scene,hqP.cam)}
const hqClr=T?new T.Color():null;
function hqRender(c){const w=ren.domElement.width,h=ren.domElement.height;if(w!==hqP.w||h!==hqP.h){hqP.w=w;hqP.h=h;HQU.hqRes.value.set(w,h);for(const k of['main','pos','ray','mask'])if(hqP[k])hqP[k].setSize(w,h)}
 HQU.hqTime.value=performance.now()/1000%1000;
 if(HQT){hqMove();const bgc=scn.background,gv=ghostM&&ghostM.visible;ren.getClearColor(hqClr);scn.background=null;if(ghostM)ghostM.visible=false;scn.overrideMaterial=hqP.where;ren.setClearColor(0,0);
  ren.setRenderTarget(hqP.pos);ren.render(scn,c);scn.overrideMaterial=null;scn.background=bgc;if(ghostM)ghostM.visible=gv;ren.setClearColor(hqClr,1);hqPass(hqP.trace,hqP.ray);hqPass(hqP.blur,hqP.mask)}
 ren.setRenderTarget(hqP.main);ren.render(scn,c);hqP.copy.uniforms.t.value=hqP.main.texture;hqPass(hqP.copy,null);hqPace()}
/* If the graphics card cannot keep up, draw fewer pixels: down to half the width in steps, as long as each step helps. */
const hqF={t:0,n:0,s:0,was:0,stop:false};
function hqPace(){const now=performance.now(),d=now-hqF.t;hqF.t=now;if(hqF.stop||d>250)return;hqF.n++;if(hqF.n<=20)return;hqF.s+=d;if(hqF.n<80)return;const a=hqF.s/60;hqF.n=0;hqF.s=0;
 if(hqF.was&&a>hqF.was*.95){hqScale=Math.min(1,hqScale/.84);hqF.stop=true;glSize();return}
 if(a>18.5&&hqScale>.5){hqF.was=a;hqScale*=.84;glSize()}else hqF.was=0}
/* Switch between the two qualities. The materials are thrown away so three.js compiles them again the other way. */
function hqSync(){HQOK=ON3D&&ren.capabilities.isWebGL2;const on=HQOK&&cfg.gfx===1;for(const b of document.querySelectorAll('.seg[data-k=gfx] button'))b.disabled=!HQOK;
 if(on!==HQ){HQ=on;HQT=!!ren.extensions.get('EXT_color_buffer_float');if(on&&!hqP)hqSetup();[ground.material,outer.material]=on?hqP.hi:hqP.lo;
  sun.castShadow=!(on&&HQT);if(!HQT){ren.shadowMap.type=on?T.PCFSoftShadowMap:T.BasicShadowMap;const z=on?Math.min(4096,ren.capabilities.maxTextureSize):2048;sun.shadow.mapSize.set(z,z);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  for(const m of[...Object.values(MC),...Object.values(PMAT)])m.dispose();if(MAP)MAP.scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.dispose()});
  gTex.dispose();gTex.generateMipmaps=on;gTex.minFilter=on?T.LinearMipmapLinearFilter:T.LinearFilter;gTex.magFilter=on?T.LinearFilter:T.NearestFilter;gTex.anisotropy=on?8:4;gTex.needsUpdate=true;
  $('#gl').classList.toggle('hq',on);hqScale=1;Object.assign(hqF,{n:0,s:0,was:0,stop:false});glSize();sceneDirty=true;gDirty=true}
 $('#gfxNote').textContent=!HQOK?'High quality needs WebGL 2, which this browser has turned off.':'High adds finer textures, a sharper picture and '+(HQ&&!HQT?'softer shadows (this device cannot trace rays)':'ray-traced sun shadows')+' to the 3D and Follow views. It needs a faster graphics card.'}

ON3D=init3D();if(!ON3D)$('#gl').style.display='none';

/* ================= 3D MAPS (.glb from Blender) =================
   A custom track can carry a 3D map: a .glb file whose objects are sorted by their name in Blender.
     terrain...  ground the cars drive on. The game paints the circuit, grass and skid marks onto it from above.
     solid...    trackside objects cars bounce off (trees, rocks, walls). The footprint is the outline of the object's lowest 1.5 m.
     collider... like solid, but not drawn (invisible walls, or a simple stand-in for a detailed prop).
     anything else is scenery: drawn, but cars pass through it.
   Placement: 1 Blender metre = MPU game units, the Blender origin is the centre of the map, +X east, +Y north (up the screen).
   A Normal map is 150 x 100 m, Large 225 x 150 m, Huge 300 x 200 m. The terrain is baked into a height grid (HM) once per
   map and size: cars read their height and slope from it, as if casting a ray down. The .glb itself is kept in IndexedDB
   (localStorage is too small), keyed by the track's map.k. */
const MPU=8,HCS=4,GSL=300;
let HM=null,MAPK=null,MAP=null,mapP=null,mapG=null,mapBad=null,mapWait=0;
const MAPOK=()=>!!(T&&T.GLTFLoader&&window.indexedDB);
const IDB={d:null,
 open(){return this.d||(this.d=new Promise((ok,no)=>{const r=indexedDB.open('driftrivals',1);r.onupgradeneeded=()=>r.result.createObjectStore('maps');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
 async run(mode,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('maps',mode),q=f(t.objectStore('maps'));t.oncomplete=()=>ok(q.result);t.onerror=()=>no(t.error)})},
 get(k){return this.run('readonly',s=>s.get(k))},put(k,v){return this.run('readwrite',s=>s.put(v,k))},del(k){return this.run('readwrite',s=>s.delete(k))},keys(){return this.run('readonly',s=>s.getAllKeys())}};
/* Drop stored maps no saved track (and not the one open in the editor) uses any more. */
function mapGC(){if(!MAPOK())return;const used=new Set(CUSTOM.map(t=>t.map&&t.map.k).filter(Boolean));if(state==='edit'&&ED.map)used.add(ED.map.k);
 IDB.keys().then(ks=>{for(const k of ks)if(!used.has(k))IDB.del(k)}).catch(()=>{})}
function parseGLB(buf){return new Promise((ok,no)=>{if(!MAPOK()){no(new Error('no loader'));return}try{new T.GLTFLoader().parse(buf,'',g=>ok(g.scene),no)}catch(e){no(e)}})}
/* Sort the meshes of a loaded scene by name (the object's own name or any parent's). */
function mapPrep(k,scene){const terr=[],solid=[],kill=[],trk=[];let props=0;scene.updateMatrixWorld(true);
 const isTrk=o=>{for(let p=o;p;p=p.parent)if(/^track/i.test(p.name||''))return true;return false};
 scene.traverse(o=>{if(o.isLight||o.isCamera){kill.push(o);return}
  /* The track: a curve or edge loop named "track...". It is not drawn; it becomes the editor's track points. */
  if((o.isLine||o.isPoints)||(o.isMesh&&isTrk(o))){if(o.isLine&&isTrk(o))trk.push(o);o.visible=false;return}
  if(!o.isMesh)return;let kind='deco',own=o;
  for(let p=o;p;p=p.parent){const n=(p.name||'').toLowerCase();own=p;if(/^(terrain|ground)/.test(n)){kind='terr';break}if(/^collider/.test(n)){kind='col';break}if(/^solid/.test(n)){kind='solid';break}}
  o.userData.own=own;
  o.castShadow=kind!=='terr';o.receiveShadow=true;
  if(kind==='terr'){o.geometry=o.geometry.clone();terr.push(o)}else{if(kind!=='col')props++;if(kind!=='deco')solid.push(o);if(kind==='col')o.visible=false;for(const m of[].concat(o.material))hqMat(m,'flat')}});
 for(const o of kill)if(o.parent)o.parent.remove(o);
 return{k,scene,terr,solid,props,path:trackPath(trk)}}
/* Walk the track object's edges from end to end (or once round the loop) into an ordered list of points, in metres
   from the map centre: [east, south]. The longest piece wins if there are several. */
function trackPath(objs){let best=null;const v=new T.Vector3();
 for(const o of objs){const P=o.geometry.attributes.position,I=o.geometry.index,id=new Map(),U=[];
  const vid=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);const key=Math.round(v.x*500)+','+Math.round(v.z*500);if(!id.has(key)){id.set(key,U.length);U.push([v.x,v.z])}vid.push(id.get(key))}
  const ix=I?Array.from(I.array):vid.map((_,i)=>i),E=[];
  if(o.isLineSegments)for(let i=0;i+1<ix.length;i+=2)E.push([vid[ix[i]],vid[ix[i+1]]]);else{for(let i=0;i+1<ix.length;i++)E.push([vid[ix[i]],vid[ix[i+1]]]);if(o.isLineLoop&&ix.length>2)E.push([vid[ix[ix.length-1]],vid[ix[0]]])}
  const adj=U.map(()=>[]);for(const[a,b]of E)if(a!==b){adj[a].push(b);adj[b].push(a)}
  let s=adj.findIndex(q=>q.length===1);if(s<0)s=E.length?E[0][0]:0;
  const seen=new Set([s]),out=[U[s]];for(let cur=s;;){const nx=adj[cur].find(q=>!seen.has(q));if(nx===undefined)break;seen.add(nx);out.push(U[nx]);cur=nx}
  if(!best||out.length>best.length)best=out}
 return best&&best.length>=4?best:null}
/* Fewest points (at most maxN) that keep the loop's shape: Ramer-Douglas-Peucker on both halves of the loop, with the
   tolerance raised until it fits. The first point stays first, so the start line stays put. */
function simplifyLoop(p,maxN){const n=p.length;if(n<=maxN)return p.map(q=>q.slice());
 const sd=(q,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(q[0]-a[0]-dx*t,q[1]-a[1]-dy*t)};
 const rdp=(a,b,eps,out)=>{let md=-1,mi=-1;for(let i=a+1;i<b;i++){const d=sd(p[i],p[a],p[b%n]);if(d>md){md=d;mi=i}}if(md>eps){rdp(a,mi,eps,out);out.push(mi);rdp(mi,b,eps,out)}};
 let far=1,fd=0;for(let i=1;i<n;i++){const d=Math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]);if(d>fd){fd=d;far=i}}
 for(let eps=1.5;;eps*=1.2){const out=[0];rdp(0,far,eps,out);out.push(far);rdp(far,n,eps,out);if(out.length<=maxN)return out.map(i=>p[i].slice())}}
function mapDrop(){if(!MAP)return;if(MAP.scene.parent)MAP.scene.parent.remove(MAP.scene);MAP.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==(ground&&ground.material))for(const m of[].concat(o.material))m.dispose()});MAP=null;HM=null}
/* Pick the map for a track: bake it if it is already loaded, otherwise start loading it (mapReload redraws once it is in). */
function mapUse(tr){const k=tr&&tr.map&&tr.map.k||null;MAPK=k;
 if(!k||!MAPOK()){HM=null;return}
 if(MAP&&MAP.k===k){if(!HM||HM.k!==k||HM.ws!==WS)mapBake();return}
 HM=null;mapFetch(k)}
function mapFetch(k){if(mapP&&mapP.k===k)return mapP;
 const p=(async()=>{try{const r=await IDB.get(k);if(!r||!r.buf)throw new Error('map not stored');const sc=await parseGLB(r.buf);if(MAP)mapDrop();MAP=mapPrep(k,sc);if(mapBad===k)mapBad=null;if(MAPK===k)mapReload()}
  catch(e){mapBad=k;console.warn('3D map could not be loaded',e)}finally{if(mapP===p)mapP=null}})();
 p.k=k;return mapP=p}
function mapReload(){if(state==='edit')edBuild();else if(state==='menu')setup(true);else{mapBake();paint(curSeed)}}
/* Bake: rasterise every terrain triangle into a grid of heights (the top surface wins), give the terrain top-down UVs
   so the painted circuit lands on it, and outline every solid object. */
function mapBake(){if(!MAP)return;mapG=mapG||new T.Group();if(MAP.scene.parent!==mapG)mapG.add(MAP.scene);
 mapG.position.set(WW/2,0,WH/2);mapG.scale.setScalar(MPU);mapG.updateMatrixWorld(true);
 const gw=Math.ceil(WW/HCS)+1,gh=Math.ceil(WH/HCS)+1,d=new Float32Array(gw*gh).fill(-Infinity),v=new T.Vector3();let lo=Infinity,hi=-Infinity;
 for(const m of MAP.terr){const P=m.geometry.attributes.position,I=m.geometry.index,n=I?I.count:P.count,X=new Float32Array(P.count*3),uv=new Float32Array(P.count*2);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);X[i*3]=v.x;X[i*3+1]=v.y;X[i*3+2]=v.z;uv[i*2]=v.x/WW;uv[i*2+1]=1-v.z/WH;if(v.y<lo)lo=v.y;if(v.y>hi)hi=v.y}
  m.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));if(!m.geometry.attributes.normal)m.geometry.computeVertexNormals();
  for(let t=0;t+2<n;t+=3){const a=(I?I.getX(t):t)*3,b=(I?I.getX(t+1):t+1)*3,c=(I?I.getX(t+2):t+2)*3,ax=X[a],az=X[a+2],bx=X[b],bz=X[b+2],qx=X[c],qz=X[c+2],den=(bz-qz)*(ax-qx)+(qx-bx)*(az-qz);
   if(Math.abs(den)<1e-9)continue;
   const i0=Math.max(0,Math.ceil(Math.min(ax,bx,qx)/HCS)),i1=Math.min(gw-1,Math.floor(Math.max(ax,bx,qx)/HCS)),j0=Math.max(0,Math.ceil(Math.min(az,bz,qz)/HCS)),j1=Math.min(gh-1,Math.floor(Math.max(az,bz,qz)/HCS));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=i*HCS,pz=j*HCS,w1=((bz-qz)*(px-qx)+(qx-bx)*(pz-qz))/den,w2=((qz-az)*(px-qx)+(ax-qx)*(pz-qz))/den,w3=1-w1-w2;
    if(w1<-1e-4||w2<-1e-4||w3<-1e-4)continue;const h=w1*X[a+1]+w2*X[b+1]+w3*X[c+1],k=j*gw+i;if(h>d[k])d[k]=h}}}
 if(!isFinite(lo))lo=hi=0;for(let k=0;k<d.length;k++)if(d[k]===-Infinity)d[k]=lo;
 /* One footprint per solid object, made from all its parts (a tree's trunk and leaves are one object). */
 const sol=[],own=new Map();for(const m of MAP.solid){const k=m.userData.own||m;if(!own.has(k))own.set(k,[]);own.get(k).push(m)}
 for(const ms of own.values()){const pts=[];let b=Infinity,top=-Infinity;
  for(const m of ms){const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);pts.push([v.x,v.z,v.y]);if(v.y<b)b=v.y;if(v.y>top)top=v.y}}
  let s=pts.filter(p=>p[2]<b+1.5*MPU);if(s.length<3)s=pts;const h=hull2(s);if(h.length<3)continue;
  const cx0=h.reduce((a,p)=>a+p[0],0)/h.length,cy0=h.reduce((a,p)=>a+p[1],0)/h.length;
  const nrm=h.map((p,i)=>{const q=h[(i+1)%h.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;let nx=dy/l,ny=-dx/l;if(nx*((p[0]+q[0])/2-cx0)+ny*((p[1]+q[1])/2-cy0)<0){nx=-nx;ny=-ny}return[nx,ny]});
  sol.push({p:h,n:nrm,b,top,x0:Math.min(...h.map(p=>p[0])),x1:Math.max(...h.map(p=>p[0])),y0:Math.min(...h.map(p=>p[1])),y1:Math.max(...h.map(p=>p[1]))})}
 /* Hill shading for the flat 2D view and the editor: grey 128 is flat, lighter faces the north-west sun, darker faces away. */
 HM={k:MAP.k,ws:WS,gw,gh,d,lo,hi,sol,props:MAP.props,shade:shadeOf(d,gw,gh,HCS)};sceneDirty=true}
function shadeOf(d,gw,gh,cs){const shc=document.createElement('canvas');shc.width=gw;shc.height=gh;const sq=shc.getContext('2d'),im=sq.createImageData(gw,gh),L=[-.5,-.6,.62],ll=Math.hypot(...L);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const k=j*gw+i,gx=(d[j*gw+Math.min(gw-1,i+1)]-d[j*gw+Math.max(0,i-1)])/(2*cs),gy=(d[Math.min(gh-1,j+1)*gw+i]-d[Math.max(0,j-1)*gw+i])/(2*cs),nl=Math.hypot(gx,gy,1);
  const s=(-gx*L[0]-gy*L[1]+L[2])/nl/ll-L[2]/ll,g=clamp(128+s*650,30,230),o=k*4;im.data[o]=im.data[o+1]=im.data[o+2]=g;im.data[o+3]=255}
 sq.putImageData(im,0,0);return shc}
function hull2(pts){const p=pts.map(q=>[q[0],q[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr2=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const q of p){while(lo.length>=2&&cr2(lo[lo.length-2],lo[lo.length-1],q)<=1e-9)lo.pop();lo.push(q)}
 for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr2(up[up.length-2],up[up.length-1],q)<=1e-9)up.pop();up.push(q)}
 lo.pop();up.pop();return lo.concat(up)}
/* Ground height under a world point, smoothed between grid samples: the 3D map's terrain, or the track's own heights and
   banking. 0 on a flat track. */
function GH(x,y){if(!HM){if(!RF)return 0;const w=RF.gw,d=RF.d,fx=clamp((x-RF.x0)/RF.cs,0,w-1.001),fy=clamp((y-RF.x0)/RF.cs,0,RF.gh-1.001),i=fx|0,j=fy|0,u=fx-i,v=fy-j,k=j*w+i;return(d[k]*(1-u)+d[k+1]*u)*(1-v)+(d[k+w]*(1-u)+d[k+w+1]*u)*v}
 const fx=clamp(x/HCS,0,HM.gw-1.001),fy=clamp(y/HCS,0,HM.gh-1.001),i=fx|0,j=fy|0,u=fx-i,v=fy-j,d=HM.d,w=HM.gw,k=j*w+i;return(d[k]*(1-u)+d[k+1]*u)*(1-v)+(d[k+w]*(1-u)+d[k+w+1]*u)*v}
/* A solid object a car corner (circle of radius r at px,py) runs into: [push x, push y, depth], or null. */
function solidHit(px,py,r,gz){let best=null;if(!HM)return null;
 for(const s of HM.sol){if(px<s.x0-r||px>s.x1+r||py<s.y0-r||py>s.y1+r||s.b>gz+16||s.top<gz)continue;
  const P=s.p,n=P.length;let md=-1e9,mi=0,cd=1e9,qx=0,qy=0;
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],sd=(px-a[0])*s.n[i][0]+(py-a[1])*s.n[i][1];if(sd>md){md=sd;mi=i}
   const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1),0,1),ex=a[0]+dx*t,ey=a[1]+dy*t,dd=Math.hypot(px-ex,py-ey);if(dd<cd){cd=dd;qx=ex;qy=ey}}
  let hit;if(md<=0)hit=[s.n[mi][0],s.n[mi][1],r-md];else if(cd<r&&cd>1e-6)hit=[(px-qx)/cd,(py-qy)/cd,r-cd];else continue;
  if(!best||hit[2]>best[2])best=hit}
 return best}

/* A label at a world position, drawn at normal screen size whatever the map's zoom. */
function wtxt(s,x,y,dy,size,col){cx.save();cx.setTransform(R,0,0,R,0,0);txt(s,x-V2.ox,y-V2.oy-dy,size,col);cx.restore()}
function cam2D(){if(WS===1){V2.ox=V2.oy=0;return}
 const hs=cars.filter(c=>c.human),t=hs.length?hs:cars.slice(0,1);if(!t.length)return;let x=0,y=0;for(const c of t){x+=c.x;y+=c.y}x/=t.length;y/=t.length;
 const tx=clamp(x-W/2,0,WW-W),ty=clamp(y-H/2,0,WH-H);if(!V2.init){V2.ox=tx;V2.oy=ty;V2.init=1}else{V2.ox+=(tx-V2.ox)*.15;V2.oy+=(ty-V2.oy)*.15}}
/* On a scrolling 2D map: arrows at the screen edge for players out of view, and a corner map with every car. */
function extras2D(){if(WS===1)return;
 for(const c of cars)if(c.human){const x=c.x-V2.ox,y=c.y-V2.oy;if(x>=0&&x<=W&&y>=0&&y<=H)continue;const ex=clamp(x,26,W-26),ey=clamp(y,64,H-26),col=c.human===1?'#ff6a5a':'#5aa0ff';
  cx.save();cx.translate(ex,ey);cx.rotate(Math.atan2(y-ey,x-ex));cx.fillStyle=col;cx.strokeStyle='#000';cx.lineWidth=2;cx.beginPath();cx.moveTo(15,0);cx.lineTo(-8,-11);cx.lineTo(-8,11);cx.closePath();cx.fill();cx.stroke();cx.restore();txt('P'+c.human,ex,ey-18,10,col)}
 minimap(true)}
function minimap(rect){const mw=192,mh=128,mx=W-mw-12,my=H-mh-12,k=mw/WW;cx.globalAlpha=.88;cx.drawImage(MINI,mx,my,mw,mh);cx.globalAlpha=1;cx.strokeStyle='#000';cx.lineWidth=3;cx.strokeRect(mx,my,mw,mh);
 if(rect){cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=1.5;cx.strokeRect(mx+V2.ox*k,my+V2.oy*k,W*k,H*k)}
 for(const c of cars){cx.fillStyle=c.col;cx.beginPath();cx.arc(mx+c.x*k,my+c.y*k,c.human?4:3,0,7);cx.fill();if(c.human){cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke()}}}
function txt(s,x,y,size,col,align){cx.font=size+'px "Press Start 2P",monospace';cx.textAlign=align||'center';cx.lineWidth=Math.max(3,size/4);cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=col;cx.fillText(s,x,y)}
function render(){
 if(state==='edit'){renderEdit();return}
 if(ON3D&&cfg.view)render3D();else{render2D();cx.setTransform(R,0,0,R,0,0);extras2D()}
 cx.setTransform(R,0,0,R,0,0);hudOverlay()}
/* Flat top-down drawing, kept as a fallback for browsers without WebGL. */
function render2D(){
 cam2D();cx.setTransform(R,0,0,R,0,0);{const sx=V2.ox*BR,sy=V2.oy*BR,sw=W*BR,sh=H*BR;cx.drawImage(bg,sx,sy,sw,sh,0,0,W,H);cx.drawImage(skid,sx,sy,sw,sh,0,0,W,H)}cx.setTransform(R,0,0,R,-V2.ox*R,-V2.oy*R);
 for(const p of parts){cx.globalAlpha=p.life*p.a;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.r*(2.2-p.life),0,7);cx.fill()}cx.globalAlpha=1;
 if(FLAGPOS&&(state==='race'||state==='count')){const hs=cars.filter(c=>c.human);
  for(let q=0;q+1<FLAGPOS.length;q+=2){const g=FLAGPOS[q][0];
   hs.forEach((c,k)=>{if(cfg.cpRings&&!c.fin&&c.done>=0&&c.gates.get(g)===c.done){cx.strokeStyle=k?'rgba(90,160,255,.95)':'rgba(70,235,110,.95)';cx.lineWidth=3;for(const f of[FLAGPOS[q],FLAGPOS[q+1]]){cx.beginPath();cx.arc(f[2],f[3]-6,11+k*5,0,7);cx.stroke()}}
    if(c.miss>0&&c.missG&&c.missG.includes(g)&&(performance.now()/160|0)%2){cx.strokeStyle='#ff3b2f';cx.lineWidth=4;for(const f of[FLAGPOS[q],FLAGPOS[q+1]]){cx.beginPath();cx.arc(f[2],f[3]-6,20,0,7);cx.stroke()}
     cx.setLineDash([6,6]);cx.lineWidth=2;cx.beginPath();cx.moveTo(FLAGPOS[q][2],FLAGPOS[q][3]);cx.lineTo(FLAGPOS[q+1][2],FLAGPOS[q+1][3]);cx.stroke();cx.setLineDash([])}})}}
 if(G&&gT0>=0&&state==='race'){const f=(raceT-gT0)*20,i=Math.floor(f),n=G.f.length/3;if(i<n-1){const a=G.f,j=i*3,u=f-i,x=a[j]+(a[j+3]-a[j])*u,y=a[j+1]+(a[j+4]-a[j+1])*u,an=a[j+2]/100+wrap(a[j+5]/100-a[j+2]/100)*u;
  gSpr=gSpr||greyify(G.look>=0?lookSprite(G.look,0,G.paint):sprite('#dfe8ff'));cx.globalAlpha=.42;cx.save();cx.translate(x,y);cx.rotate(an);cx.drawImage(gSpr,-20,-12,40,24);cx.restore();cx.globalAlpha=.8;wtxt('GHOST '+fmt(G.t),x,y,20,8,'#cfe3ff');cx.globalAlpha=1}}
 /* Cars on the ground first, then the bridge decks over them, then the cars up on the decks. */
 drawCars2D(cars.filter(c=>!c.up));
 if(BRG){const sx=V2.ox*BR,sy=V2.oy*BR;cx.save();cx.setTransform(R,0,0,R,0,0);cx.drawImage(brg,sx,sy,W*BR,H*BR,0,0,W,H);cx.restore()}
 drawCars2D(cars.filter(c=>c.up))}
function drawCars2D(list){
 for(const c of list){const h=(c.h||0)+(c.air>FLY?2*c.air:0);cx.save();cx.translate(c.x+3+h*.45,c.y+5+h*.6);cx.rotate(c.a);cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.roundRect(-16,-8,32,16,6);cx.fill();cx.restore()}
 for(const c of list){const sc=1+((c.h||0)+(c.air>FLY?2*c.air:0))/110;cx.save();cx.translate(c.x,c.y);cx.rotate(c.a);cx.scale(sc,sc);cx.drawImage(c.spr,-20,-12,40,24);
  if(c.flT>0){const k=Math.min(1,c.flT/.24),L=(12+16*c.flS)*k+5;cx.translate(-16.5,4.5);cx.globalCompositeOperation='lighter';
   const gl=cx.createRadialGradient(-3,0,0,-3,0,11*k+3);gl.addColorStop(0,'rgba(255,170,60,.55)');gl.addColorStop(1,'rgba(255,90,0,0)');cx.fillStyle=gl;cx.beginPath();cx.arc(-3,0,11*k+3,0,7);cx.fill();
   const fg=cx.createLinearGradient(0,0,-L,0);fg.addColorStop(0,'rgba(140,190,255,.95)');fg.addColorStop(.22,'rgba(255,245,170,.95)');fg.addColorStop(.6,'rgba(255,140,30,.85)');fg.addColorStop(1,'rgba(255,50,0,0)');
   cx.fillStyle=fg;cx.beginPath();cx.moveTo(0,-2.2);cx.quadraticCurveTo(-L*.45,-4.5*k-2,-L,(Math.random()-.5)*2);cx.quadraticCurveTo(-L*.45,4.5*k+2,0,2.2);cx.closePath();cx.fill();cx.globalCompositeOperation='source-over'}
  cx.restore();if(c.human)wtxt('P'+c.human,c.x,c.y,20,10,c.human===1?'#ff6a5a':'#5aa0ff')}}
/* Speedometer in the bottom left corner, one dial per human player. KMH turns world units per second into km/h: a car is
   32 units long, so one unit is about 14 cm and the flat-road top speed comes to about 220. The part of the scale above
   that is yellow, and so is the number when the car carries some of the extra top speed (see extraTop). A dial turns
   faint while a player's car is behind it, which happens on tracks that run through the corner of the screen. */
const KMH=.5,SPMAX=240,SPTOP=220;
function speedoHUD(){if(state!=='race'&&state!=='done'&&state!=='count')return;const r=58,cy=H-12-r;let x=12+r;
 const at=[];for(const c of cars)if(c.human){const q=ON3D&&cfg.view?proj(c.x,c.y,(c.h||0)+(c.gz||0)):[c.x-V2.ox,c.y-V2.oy];if(q)at.push(q)}
 const an=v=>Math.PI*(.75+1.5*Math.min(v,SPMAX)/SPMAX);
 for(const c of cars){if(!c.human)continue;const v=Math.hypot(c.vx,c.vy)*KMH;
  const dim=at.some(q=>Math.hypot(q[0]-x,q[1]-cy)<r+20)?.35:1;
  cx.save();cx.globalAlpha=dim;cx.translate(x,cy);cx.fillStyle='rgba(0,0,0,.55)';cx.beginPath();cx.arc(0,0,r,0,7);cx.fill();
  cx.lineWidth=3;cx.strokeStyle='#e9ecf8';cx.beginPath();cx.arc(0,0,r-5,an(0),an(SPTOP));cx.stroke();
  cx.strokeStyle='#ffd23f';cx.beginPath();cx.arc(0,0,r-5,an(SPTOP),an(SPMAX));cx.stroke();
  for(let s=0;s<=SPMAX;s+=20){const a=an(s),k=Math.cos(a),q=Math.sin(a),l=s%40?6:11;cx.lineWidth=s%40?1.5:2.5;cx.strokeStyle=s<SPTOP?'#e9ecf8':'#ffd23f';
   cx.beginPath();cx.moveTo(k*(r-5),q*(r-5));cx.lineTo(k*(r-5-l),q*(r-5-l));cx.stroke()}
  const a=an(v);cx.lineCap='round';cx.lineWidth=4;cx.strokeStyle='#ff4d3a';cx.beginPath();cx.moveTo(-Math.cos(a)*8,-Math.sin(a)*8);cx.lineTo(Math.cos(a)*(r-14),Math.sin(a)*(r-14));cx.stroke();
  cx.fillStyle='#e9ecf8';cx.beginPath();cx.arc(0,0,5,0,7);cx.fill();cx.restore();
  cx.globalAlpha=dim;txt(String(Math.round(v)),x,cy+35,16,c.xt>0?'#ffd23f':'#fff');txt('KM/H',x,cy+49,8,'#c5cbe6');
  if(cfg.p>1)txt('P'+c.human,x,cy-16,10,c.human===1?'#ff6a5a':'#5aa0ff');
  cx.globalAlpha=1;x+=2*r+10}}
function hudOverlay(){lapTimerHUD();speedoHUD();
 for(const c of cars)if(c.human&&c.recMsg>0&&!c.miss)txt((cfg.p>1?'P'+c.human+': ':'')+'NEW LAP RECORD!',W/2,c.human===1?110:140,15,'#ffd23f');
 for(const c of cars)if(c.human&&c.miss>0)txt((cfg.p>1?'P'+c.human+': ':'')+'MISSED CHECKPOINT (FLASHING FLAGS) - LAP NOT COUNTED',W/2,c.human===1?110:140,15,'#5fa0ff');
 if(state==='menu'){cx.fillStyle='rgba(6,8,20,.55)';cx.fillRect(0,300,W,200);txt("DRIFT RIVALS",W/2,385,46,'#ffd23f');
  if(setupTab==='local'&&(performance.now()/500|0)%2)txt('PRESS ENTER OR START RACE',W/2,440,18,'#fff');txt(curName().toUpperCase()+(best(tk(cfg.track))?'  ·  RECORD '+fmt(best(tk(cfg.track))):''),W/2,478,12,'#9aa2c9')}
 if(state==='race'||state==='count'||state==='done'){cx.fillStyle='rgba(0,0,0,.55)';cx.beginPath();cx.roundRect(W/2-90,10,180,34,8);cx.fill();txt(fmt(raceT),W/2,36,16,'#fff')}
 if(state==='count'||goT>0){const lit=state==='count'?clamp(3-Math.ceil(countT)+1,1,3):3,go=state!=='count';
  cx.fillStyle='#111';cx.beginPath();cx.roundRect(W/2-120,340,240,90,14);cx.fill();cx.strokeStyle='#444';cx.lineWidth=3;cx.stroke();
  for(let i=0;i<3;i++){cx.fillStyle=go?'#3dff6a':i<lit?'#ff3b2f':'#3a1512';cx.beginPath();cx.arc(W/2-70+i*70,385,26,0,7);cx.fill()}
  if(go)txt('GO!',W/2,480,40,'#3dff6a')}
 if(state==='race'&&firstFin>=0&&!cars.filter(c=>c.human).every(c=>c.fin))txt('LEADER FINISHED · '+Math.max(0,Math.ceil(25-(raceT-firstFin)))+'s',W/2,80,14,'#ffd23f');
 if(paused){cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(0,0,W,H);txt('PAUSED',W/2,390,40,'#fff');txt('P TO RESUME  ·  Q TO QUIT',W/2,440,14,'#9aa2c9')}
}
const dash=$('#dash');
function hud(){
 if(state==='edit'){dash.innerHTML=`<div class="msg">Track editor · ${ED.ctrl.length} points · lap length ${Math.round(N*STEP)} px · ${GATES.length} checkpoint corners</div>`;return}
 if(state==='menu'||!cars.some(c=>c.human)){if(mapWait){dash.innerHTML='<div class="msg">Loading the 3D map…</div>';return}dash.innerHTML=`<div class="msg">Lap record on ${esc(curName())}: ${best(tk(cfg.track))?fmt(best(tk(cfg.track))):'none yet'}.</div>`;return}
 dash.innerHTML=standings().map((c,i)=>`<div class="row${c.human?' me':''}"><b>${i+1}</b><i style="background:${c.col}"></i><span>${esc(c.name)}</span><span>LAP ${Math.max(1,Math.min(cfg.laps,c.done+1))}/${cfg.laps}${c.human&&!c.fin&&c.done>=0?' · CP '+passed(c,c.done)+'/'+GATES.length:''}</span><span>${c.fin?'FIN '+fmt(c.finT):c.human&&state==='race'?'LAP '+fmt(Math.max(0,raceT-c.lapStart)):'best '+fmt(c.best)}</span></div>`).join('')}

let AC=null,master=null,muted=cfg.muted===true,eng=[];
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination)}catch(e){AC=null}}
function beep(f,d,type='square',v=.12){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
function bump(c,v){if(!AC||v<70||raceT-c.bumpT<.15&&state==='race')return;c.bumpT=raceT;if(state!=='menu')beep(70+rnd()*30,.12,'triangle',Math.min(.3,v/700))}
let noiseBuf=null;
function stdEngine(c){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=700;g.gain.value=.045;o.connect(f).connect(g).connect(master);o.start();
 return{c,stop(){o.stop()},upd(sp,thr,t){o.frequency.setTargetAtTime(45+sp*.42+(c.human===2?6:0),t,.05)}}}
/* 2-stroke racing kart, direct drive with a centrifugal clutch (TaG-style, ~15,500 rpm): one firing per crank turn,
   so the note is rpm/60. Every firing is synthesised as its own exhaust pulse: a sharp blowdown crack, a low thump,
   then the expansion chamber ringing. On throttle the firings are strong with small cycle-to-cycle variation, and
   above ~9,000 rpm the engine comes "on the pipe" (louder, brighter, longer ring). Off throttle it burbles, misfires
   and crackles (the classic 2-stroke "ring-ding"); at a standstill the clutch lets go and it drops to a lumpy idle.
   The clutch slips at ~7,000 rpm when pulling away. Drive-chain whine sits on top. */
function kartEngine(c){const A=AC,sr=A.sampleRate,node=A.createScriptProcessor(1024,1,1),TAU=Math.PI*2;
 const st={f:45,thr:0};let f=45,thrS=0,ph=0,ca=0,ct=1e6,cph=0,hp=0,hpx=0,lp=0,lp2=0;
 node.onaudioprocess=e=>{const o=e.outputBuffer.getChannelData(0),n=o.length,fT=st.f,tT=st.thr;
  for(let i=0;i<n;i++){f+=(fT-f)*.0012;thrS+=(tT-thrS)*.002;
   ph+=f/sr;if(ph>=1){ph-=1;ct=0;const r=Math.random();
    if(thrS>.5)ca=.78+Math.random()*.34;
    else if(f>70)ca=r<.38?.04:r<.95?.22+Math.random()*.4:1.5;
    else ca=r<.12?.15:.45+Math.random()*.35}
   const t=ct/sr;ct++;
   const band=clamp((f-150)/70,0,1)*thrS,pipe=520+f*2.3+thrS*260;
   const crack=(Math.random()*2-1)*Math.exp(-t*2600),ring=Math.sin(TAU*pipe*t)*Math.exp(-t*(620-band*260)),thump=Math.exp(-t*420)-.55*Math.exp(-t*130);
   let s=ca*(.55*crack+(.55+.6*band)*ring+.9*thump);
   s+=.022*thrS*Math.sin(TAU*cph);cph+=f*10/sr;if(cph>1)cph-=1;
   hp=.995*(hp+s-hpx);hpx=s;const y=Math.tanh(hp*2.2),k=.18+thrS*.5;lp+=k*(y-lp);lp2+=k*(lp-lp2);o[i]=lp2}};
 const out=A.createGain();out.gain.value=.03;node.connect(out).connect(master);
 return{c,stop(){node.onaudioprocess=null;try{node.disconnect()}catch(_){}},upd(sp,thr,t){
  const wheel=2000+sp*31,rpm=thr?Math.max(wheel,7000):sp<60?2700:wheel;
  st.f=rpm/60*(c.human===2?1.03:1);st.thr=thr?1:0;out.gain.setTargetAtTime(thr?.045+clamp((rpm-9000)/6500,0,1)*.015:.028,t,.06)}}}
function noiseSrc(){const A=AC;if(!noiseBuf){noiseBuf=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=noiseBuf.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1}const s=A.createBufferSource();s.buffer=noiseBuf;s.loop=true;return s}
/* R5 turbo: inline four, 4-stroke = two firings per crank turn, so pitch = rpm/30. Five-speed box so the revs
   climb and drop with each shift; turbo spools with lag above ~2800 rpm; blow-off valve vents on throttle lift. */
function r5Engine(c){const A=AC,bf=n=>{const f=A.createBiquadFilter();f.type=n;return f},gn=v=>{const g=A.createGain();g.gain.value=v;return g};
 const o=A.createOscillator();o.type='sawtooth';const o2=A.createOscillator();o2.type='square';const sub=A.createOscillator();sub.type='triangle';
 const m=gn(1);o.connect(gn(.6)).connect(m);o2.connect(gn(.22)).connect(m);sub.connect(gn(.4)).connect(m);
 const ws=A.createWaveShaper(),cu=new Float32Array(1024);for(let k=0;k<1024;k++)cu[k]=Math.tanh(1.8*(k/511.5-1));ws.curve=cu;
 const pk=bf('peaking');pk.frequency.value=170;pk.gain.value=7;pk.Q.value=.9;const lp=bf('lowpass');lp.Q.value=2.2;lp.frequency.value=800;const eg=gn(.012);
 m.connect(ws).connect(pk).connect(lp).connect(eg).connect(master);
 const wh=A.createOscillator();wh.type='sine';const whg=gn(0);wh.connect(whg).connect(master);
 const ns=noiseSrc(),nb=bf('bandpass');nb.frequency.value=3600;nb.Q.value=1.4;const ng=gn(0);ns.connect(nb).connect(ng).connect(master);
 const bs=noiseSrc(),bhp=bf('highpass');bhp.frequency.value=800;const bbp=bf('bandpass');bbp.Q.value=1.1;bbp.frequency.value=2600;const bg=gn(0);bs.connect(bhp).connect(bbp).connect(bg).connect(master);
 const all=[o,o2,sub,wh,ns,bs];for(const x of all)x.start();
 const GT=[105,185,265,355,470];let gear=0,rpm=900,boost=0,lastThr=false,lastT=null;
 const bov=(b,n)=>{bg.gain.cancelScheduledValues(n);bg.gain.setValueAtTime(0,n);bg.gain.linearRampToValueAtTime(.16*b,n+.012);bg.gain.exponentialRampToValueAtTime(.0015,n+.6);
  bbp.frequency.cancelScheduledValues(n);bbp.frequency.setValueAtTime(3400,n);bbp.frequency.exponentialRampToValueAtTime(1200,n+.55)};
 return{c,stop(){for(const x of all)x.stop()},upd(sp,thr,t){const dt=lastT==null?0:Math.min(.1,Math.max(0,t-lastT));lastT=t;
  const rOf=g=>1000+sp/GT[g]*5800;let shifted=false;
  if(rOf(gear)>6900&&gear<4){gear++;shifted=true}else if(gear>0&&rOf(gear)<2600){gear--}
  const target=sp<25?(thr?4600:900):clamp(rOf(gear)*(thr?1:.97),900,7200);
  rpm+=(target-rpm)*Math.min(1,dt*(shifted?30:thr?6:4));
  const want=thr&&rpm>2800?Math.min(1,(rpm-2800)/2600):0;boost+=(want-boost)*Math.min(1,dt*(want>boost?1.3:5));
  if(lastThr&&!thr&&boost>.22){bov(boost,t);boost*=.25}
  if(shifted&&thr){eg.gain.cancelScheduledValues(t);eg.gain.setValueAtTime(.005,t);if(boost>.4){bov(boost*.55,t);boost*=.6}}
  lastThr=thr;const f=rpm/30*(c.human===2?1.03:1);
  o.frequency.setTargetAtTime(f,t,.03);o2.frequency.setTargetAtTime(f,t,.03);sub.frequency.setTargetAtTime(f/2,t,.03);
  lp.frequency.setTargetAtTime((thr?950:480)+rpm*.26,t,.05);eg.gain.setTargetAtTime(thr?.019+boost*.005:.011,t,shifted?.09:.06);
  wh.frequency.setTargetAtTime(1900+boost*4300+rpm*.18,t,.1);whg.gain.setTargetAtTime(boost*boost*.0045,t,.1);ng.gain.setTargetAtTime(boost*.011,t,.1)}}}
/* Bunta: high-revving naturally aspirated inline four, 11,200 rpm redline. Pitch = rpm/30. Five-speed box
   shifting near redline, intake howl from individual throttle bodies, rev-limiter bounce, overrun pops on lift. */
function buntaEngine(c){const A=AC,bf=n=>{const f=A.createBiquadFilter();f.type=n;return f},gn=v=>{const g=A.createGain();g.gain.value=v;return g};
 const o=A.createOscillator();o.type='sawtooth';const o2=A.createOscillator();o2.type='square';const h2=A.createOscillator();h2.type='sawtooth';const sub=A.createOscillator();sub.type='triangle';
 const m=gn(1);o.connect(gn(.55)).connect(m);o2.connect(gn(.2)).connect(m);h2.connect(gn(.16)).connect(m);sub.connect(gn(.22)).connect(m);
 const ns=noiseSrc(),nb=bf('bandpass');nb.frequency.value=2600;nb.Q.value=.9;const gate=gn(.1),dep=gn(.5);o.connect(dep);dep.connect(gate.gain);const ng=gn(.0);ns.connect(nb).connect(gate).connect(ng).connect(m);
 const ws=A.createWaveShaper(),cu=new Float32Array(1024);for(let k=0;k<1024;k++)cu[k]=Math.tanh(2.1*(k/511.5-1));ws.curve=cu;
 const hp=bf('highpass');hp.frequency.value=70;const pk=bf('peaking');pk.Q.value=1.4;pk.gain.value=9;pk.frequency.value=1400;const lp=bf('lowpass');lp.Q.value=1.6;lp.frequency.value=1200;const eg=gn(.012);
 m.connect(ws).connect(hp).connect(pk).connect(lp).connect(eg).connect(master);
 const ps=noiseSrc(),plp=bf('lowpass');plp.frequency.value=1500;const pg=gn(0);ps.connect(plp).connect(pg).connect(master);
 const all=[o,o2,h2,sub,ns,ps];for(const x of all)x.start();
 const GT=[105,185,265,355,470],RL=11200;let gear=0,rpm=1000,lastThr=false,lastT=null,popUntil=0,cut=0;
 return{c,stop(){for(const x of all)x.stop()},upd(sp,thr,t){const dt=lastT==null?0:Math.min(.1,Math.max(0,t-lastT));lastT=t;
  const rOf=g=>1300+sp/GT[g]*9700;let shifted=false;
  if(rOf(gear)>11000&&gear<4){gear++;shifted=true}else if(gear>0&&rOf(gear)<5200){gear--}
  const target=sp<25?(thr?RL+300:1000):clamp(rOf(gear)*(thr?1:.97),1000,RL);
  rpm+=(target-rpm)*Math.min(1,dt*(shifted?30:thr?(sp<25?5:7):4));
  if(thr&&rpm>=RL-60){rpm=RL-700;cut=.05}cut=Math.max(0,cut-dt);
  if(lastThr&&!thr&&rpm>6000)popUntil=t+.8;
  if(!thr&&t<popUntil&&Math.random()<dt*14){pg.gain.cancelScheduledValues(t);pg.gain.setValueAtTime(.35+Math.random()*.3,t);pg.gain.exponentialRampToValueAtTime(.001,t+.035+Math.random()*.03)}
  lastThr=thr;const f=rpm/30*(c.human===2?1.03:1),x=(rpm-1000)/(RL-1000);
  for(const[os,k]of[[o,1],[o2,1],[h2,2],[sub,.5]])os.frequency.setTargetAtTime(f*k,t,.025);
  pk.frequency.setTargetAtTime(1100+rpm*.16,t,.05);nb.frequency.setTargetAtTime(1800+rpm*.25,t,.05);
  lp.frequency.setTargetAtTime((thr?1300:600)+rpm*.42,t,.05);ng.gain.setTargetAtTime(thr?.25+x*.6:.08,t,.05);
  const vol=cut>0||shifted?.006:thr?.024+x*.012:.015;eg.gain.setTargetAtTime(vol,t,cut>0||shifted?.008:.05)}}}
/* Tyre noise per car: a narrow band of noise plus a wavering tone for the squeal on asphalt,
   low rumbly noise for scrabbling through sand. Panned by the car's position on screen. */
let skv=[];
function skidVoice(c){const A=AC,bf=(n,f,q)=>{const x=A.createBiquadFilter();x.type=n;x.frequency.value=f;x.Q.value=q;return x},gn=v=>{const g=A.createGain();g.gain.value=v;return g};
 const pan=A.createStereoPanner?A.createStereoPanner():null,out=gn(c.human?.63:.315);if(pan){out.connect(pan);pan.connect(master)}else out.connect(master);
 /* 80s arcade-style screech: two slightly detuned bright tones with a fast warble, crushed to a few bits for that
    lo-fi sampled sound, switched on and off sharply. A little hiss underneath keeps it from sounding like a beep. */
 const base=1500+Math.random()*180;
 const o=A.createOscillator();o.type='square';o.frequency.value=base;const o2=A.createOscillator();o2.type='sawtooth';o2.frequency.value=base*1.012;
 const lfo=A.createOscillator();lfo.type='triangle';lfo.frequency.value=15+Math.random()*3;const ld=gn(110);lfo.connect(ld);ld.connect(o.frequency);ld.connect(o2.frequency);
 const mx=gn(1);o.connect(gn(.55)).connect(mx);o2.connect(gn(.45)).connect(mx);
 const crush=A.createWaveShaper(),cu=new Float32Array(2048);for(let k=0;k<2048;k++){const x=k/1023.5-1;cu[k]=Math.round(x*7)/7}crush.curve=cu;
 const bp=bf('bandpass',base*1.1,1.1),lp=bf('lowpass',6500,.7),og=gn(0);mx.connect(crush).connect(bp).connect(lp).connect(og).connect(out);
 const ns=noiseSrc(),nbp=bf('bandpass',2300,3),ng=gn(0);ns.connect(nbp).connect(ng).connect(out);
 const ss=noiseSrc(),slp=bf('lowpass',650,.7),sg=gn(0);ss.connect(slp).connect(sg).connect(out);
 const all=[o,o2,lfo,ns,ss];for(const x of all)x.start();
 return{stop(){for(const x of all)x.stop()},upd(t){const q=c.sq||0,r=c.scr||0,on=q>.12?.6+.4*q:0;
  og.gain.setTargetAtTime(on*.075,t,.012);ng.gain.setTargetAtTime(on*.12,t,.012);
  o.frequency.setTargetAtTime(base+q*160,t,.04);o2.frequency.setTargetAtTime((base+q*160)*1.012,t,.04);
  sg.gain.setTargetAtTime(r*.15,t,.05);if(pan)pan.pan.setTargetAtTime(clamp((c.x/WW*2-1)*.75,-1,1),t,.05)}}}
/* M3: big, powerful inline four with a hard-edged intake howl, 7,500 rpm limit. Pitch = rpm/30. A resonant peak
   that rides at about three times the firing note gives the howl; a low shelf gives the weight. Five-speed box,
   rev-limiter bounce on the grid, a gentle burble on lift-off. */
function m3Engine(c){const A=AC,bf=n=>{const f=A.createBiquadFilter();f.type=n;return f},gn=v=>{const g=A.createGain();g.gain.value=v;return g};
 const o=A.createOscillator();o.type='sawtooth';const o2=A.createOscillator();o2.type='square';const h2=A.createOscillator();h2.type='sawtooth';const sub=A.createOscillator();sub.type='sine';
 const m=gn(1);o.connect(gn(.6)).connect(m);o2.connect(gn(.25)).connect(m);h2.connect(gn(.2)).connect(m);sub.connect(gn(.45)).connect(m);
 const ns=noiseSrc(),nb=bf('bandpass');nb.frequency.value=1800;nb.Q.value=1.2;const gate=gn(.1),dep=gn(.55);o.connect(dep);dep.connect(gate.gain);const ng=gn(0);ns.connect(nb).connect(gate).connect(ng).connect(m);
 const ws=A.createWaveShaper(),cu=new Float32Array(1024);for(let k=0;k<1024;k++)cu[k]=Math.tanh(2.4*(k/511.5-1));ws.curve=cu;
 const hp=bf('highpass');hp.frequency.value=45;const low=bf('lowshelf');low.frequency.value=160;low.gain.value=6;
 const howl=bf('peaking');howl.Q.value=3.5;howl.gain.value=13;howl.frequency.value=300;const body=bf('peaking');body.frequency.value=900;body.Q.value=1;body.gain.value=4;
 const lp=bf('lowpass');lp.Q.value=1.4;lp.frequency.value=1000;const eg=gn(.014);
 m.connect(ws).connect(hp).connect(low).connect(howl).connect(body).connect(lp).connect(eg).connect(master);
 const ps=noiseSrc(),plp=bf('lowpass');plp.frequency.value=700;const pg=gn(0);ps.connect(plp).connect(pg).connect(master);
 const all=[o,o2,h2,sub,ns,ps];for(const x of all)x.start();
 const GT=[105,185,265,355,470],RL=7500;let gear=0,rpm=900,lastThr=false,lastT=null,burb=0,cut=0;
 return{c,stop(){for(const x of all)x.stop()},upd(sp,thr,t){const dt=lastT==null?0:Math.min(.1,Math.max(0,t-lastT));lastT=t;
  const rOf=g=>1100+sp/GT[g]*6300;let shifted=false;
  if(rOf(gear)>7300&&gear<4){gear++;shifted=true}else if(gear>0&&rOf(gear)<4200){gear--}
  const target=sp<25?(thr?RL+250:900):clamp(rOf(gear)*(thr?1:.97),900,RL);
  rpm+=(target-rpm)*Math.min(1,dt*(shifted?28:thr?(sp<25?4.5:6):3.5));
  if(thr&&rpm>=RL-40){rpm=RL-450;cut=.05}cut=Math.max(0,cut-dt);
  if(lastThr&&!thr&&rpm>4000)burb=.7;burb=Math.max(0,burb-dt);
  if(!thr&&burb>0&&Math.random()<dt*10){pg.gain.cancelScheduledValues(t);pg.gain.setValueAtTime(.12+Math.random()*.1,t);pg.gain.exponentialRampToValueAtTime(.001,t+.05+Math.random()*.04)}
  lastThr=thr;const f=rpm/30*(c.human===2?1.03:1),x=(rpm-900)/(RL-900);
  for(const[os,k]of[[o,1],[o2,1],[h2,2],[sub,.5]])os.frequency.setTargetAtTime(f*k,t,.03);
  howl.frequency.setTargetAtTime(f*3.1,t,.04);howl.gain.setTargetAtTime(thr?10+x*6:7,t,.06);nb.frequency.setTargetAtTime(1200+rpm*.3,t,.05);
  lp.frequency.setTargetAtTime((thr?1000:520)+rpm*.5,t,.05);ng.gain.setTargetAtTime(thr?.2+x*.5:.06,t,.05);
  const vol=cut>0||shifted?.0045:thr?.0155+x*.0085:.0095;eg.gain.setTargetAtTime(vol,t,cut>0||shifted?.008:.05)}}}
/* R4: small, modest inline four. Pitch = rpm/30. Four-speed box, revs top out at 4,600 rpm. */
function r4Engine(c){const A=AC,bf=n=>{const f=A.createBiquadFilter();f.type=n;return f},gn=v=>{const g=A.createGain();g.gain.value=v;return g};
 const o=A.createOscillator();o.type='sawtooth';const o2=A.createOscillator();o2.type='square';const sub=A.createOscillator();sub.type='triangle';
 const m=gn(1);o.connect(gn(.6)).connect(m);o2.connect(gn(.3)).connect(m);sub.connect(gn(.25)).connect(m);
 const ws=A.createWaveShaper(),cu=new Float32Array(1024);for(let k=0;k<1024;k++)cu[k]=Math.tanh(1.6*(k/511.5-1));ws.curve=cu;
 const pk=bf('peaking');pk.frequency.value=400;pk.Q.value=1.2;pk.gain.value=5;const lp=bf('lowpass');lp.Q.value=1.2;lp.frequency.value=700;const eg=gn(.03);
 m.connect(ws).connect(pk).connect(lp).connect(eg).connect(master);
 const all=[o,o2,sub];for(const x of all)x.start();
 const GT=[120,220,330,470],RL=4600;let gear=0,rpm=800,lastT=null,cut=0;
 return{c,stop(){for(const x of all)x.stop()},upd(sp,thr,t){const dt=lastT==null?0:Math.min(.1,Math.max(0,t-lastT));lastT=t;
  const rOf=g=>800+sp/GT[g]*3700;let shifted=false;
  if(rOf(gear)>4450&&gear<3){gear++;shifted=true}else if(gear>0&&rOf(gear)<2500){gear--}
  const target=sp<25?(thr?RL+150:800):clamp(rOf(gear)*(thr?1:.97),800,RL);
  rpm+=(target-rpm)*Math.min(1,dt*(shifted?25:thr?(sp<25?4:5):3.5));
  if(rpm>RL)rpm=RL;if(thr&&rpm>=RL-30){rpm=RL-300;cut=.05}cut=Math.max(0,cut-dt);
  const f=rpm/30*(c.human===2?1.03:1),x=(rpm-800)/(RL-800);
  o.frequency.setTargetAtTime(f,t,.03);o2.frequency.setTargetAtTime(f,t,.03);sub.frequency.setTargetAtTime(f/2,t,.03);
  pk.frequency.setTargetAtTime(300+rpm*.12,t,.05);lp.frequency.setTargetAtTime((thr?750:450)+rpm*.25,t,.05);
  eg.gain.setTargetAtTime(cut>0||shifted?.01:thr?.034+x*.012:.022,t,cut>0||shifted?.008:.05)}}}
/* 80s rally-style backfire for the R5: a bang and a lick of flame from the exhaust when the driver
   lifts off the throttle. Sometimes a second, smaller pop follows. Players' cars bang loud; CPU R5s quieter and less often. */
function exhaust(c,gas,dt){c.flT=Math.max(0,(c.flT||0)-dt);c.fcd=Math.max(0,(c.fcd||0)-dt);
 if(c.look===1&&!gas&&c.lg&&c.fcd<=0){const sp=Math.hypot(c.vx,c.vy);
  if(state==='count'||sp>(c.human?60:150)){c.flT=.24;c.flS=.7+Math.random()*.6;c.fcd=c.human?.3:1.2;
   const cb=Math.cos(c.a),sb=Math.sin(c.a),ex=c.x-cb*18-sb*4.5,ey=c.y-sb*18+cb*4.5;
   for(let i=0;i<4&&parts.length<260;i++)parts.push({x:ex,y:ey,h:RF?(c.h||0)+(c.gz||0):0,vx:-cb*(60+rnd()*80)+(rnd()-.5)*40,vy:-sb*(60+rnd()*80)+(rnd()-.5)*40,life:.6,r:1.2,a:1,col:'#ffc94a'});
   if(state==='race'||state==='count'){backfire(c,1);if(Math.random()<.55)setTimeout(()=>{if(state==='race'||state==='count'){backfire(c,.6);c.flT=.17;c.flS=.5}},70+Math.random()*60)}}}
 c.lg=gas}
function backfire(c,k){if(!AC)return;const A=AC,t=A.currentTime,out=A.createGain();out.gain.value=c.human?1:.4;
 const pan=A.createStereoPanner?A.createStereoPanner():null;if(pan){pan.pan.value=clamp((c.x/WW*2-1)*.75,-1,1);out.connect(pan);pan.connect(master)}else out.connect(master);
 const n=noiseSrc(),lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;const g=A.createGain();
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55*k,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.09);n.connect(lp).connect(g).connect(out);n.start(t,Math.random()*.8);n.stop(t+.13);
 const o=A.createOscillator();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.09);const og=A.createGain();
 og.gain.setValueAtTime(.45*k,t);og.gain.exponentialRampToValueAtTime(.001,t+.11);o.connect(og).connect(out);o.start(t);o.stop(t+.13)}
function engines(on){for(const e of eng){try{e.stop()}catch(x){}}eng=[];for(const v of skv){try{v.stop()}catch(x){}}skv=[];if(!on||!AC)return;
 if(cfg.skidSnd)for(const c of cars)skv.push(skidVoice(c));
 for(const c of cars.filter(c=>c.human))eng.push(c.look===4?kartEngine(c):c.look===1?r5Engine(c):c.look===3?buntaEngine(c):c.look===2?m3Engine(c):c.look===0?r4Engine(c):stdEngine(c))}
function engUpd(){if(!AC)return;const t=AC.currentTime;for(const v of skv)v.upd(t);for(const e of eng){const sp=Math.hypot(e.c.vx,e.c.vy),thr=state==='count'?input(e.c.human).gas:!!e.c.thr;e.upd(sp,thr,t)}}
function syncMute(){if(master)master.gain.value=muted?0:.5;const b=$('#mute');b.textContent='Sound: '+(muted?'off':'on');b.setAttribute('aria-pressed',muted)}
function mute(){muted=!muted;cfg.muted=muted;save();syncMute()}
syncMute();
$('#mute').addEventListener('click',()=>{audio();mute()});
/* 3D / 2D view switch: works any time, mid-race too. Only the drawing changes; the race carries on untouched. */
function viewSync(){if(!ON3D)cfg.view=0;const on=ON3D&&cfg.view>0,b=$('#viewBtn');b.textContent='View: '+(['2D','3D','Follow'][cfg.view]??'3D');b.setAttribute('aria-pressed',on);b.disabled=!ON3D;if(!ON3D)b.title='3D needs WebGL, which this browser has turned off';$('#gl').style.display=on?'':'none';if(on)gDirty=true}
function viewT(){if(!ON3D)return;cfg.view=[1,2,0][cfg.view]??1;fTgt=null;save();viewSync()}
if(![0,1,2].includes(cfg.view))cfg.view=1;
$('#viewBtn').addEventListener('click',e=>{viewT();e.currentTarget.blur()});viewSync();hqSync();
function keysT(force){const sec=$('#keys'),b=$('#keysBtn'),show=force===undefined?sec.hidden:force;sec.hidden=!show;b.textContent=show?'Hide controls':'Show controls';b.setAttribute('aria-expanded',show);cfg.keysOpen=show?1:0;save();if(show&&force===undefined)sec.scrollIntoView({block:'nearest',behavior:'smooth'})}
$('#keysBtn').addEventListener('click',()=>keysT());keysT(!!cfg.keysOpen);

function renderTracks(){
 const select=$('#localTrack');
 const options=allT().flatMap((track,i)=>track.hidden?[]:[new Option(track.name,i)]);
 select.replaceChildren(...options);select.value=cfg.track;
}
renderTracks();
$('#localTrack').addEventListener('change',e=>{
 if(raceActive())return;
 const track=Number(e.target.value);
 if(!allT()[track]||allT()[track].hidden)return;
 cfg.track=track;cfg.trackKey=tk(track);save();syncDeck();toMenu();hud();
});
function syncDeck(){for(const s of document.querySelectorAll('.seg[data-k]'))for(const b of s.children)b.setAttribute('aria-pressed',String(+b.dataset.v===cfg[s.dataset.k]));
 $('#localTrack').value=cfg.track;
 $('#custW').hidden=cfg.lapsSel!==0;$('#p2car').hidden=cfg.p!==2;$('#lapsIn').value=cfg.lapsC;
 const ok=cfg.cpu===0,g=ghosts[tk(cfg.track)];for(const b of document.querySelectorAll('.seg[data-k=ghost] button'))b.disabled=!ok;
 $('#gNote').textContent=!ok?'Set CPU rivals to 0 to use it':g?'Best on this track: '+fmt(g.t):'No ghost saved for this track yet'}
for(const s of document.querySelectorAll('.seg[data-k]'))s.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||state==='race'||state==='count')return;
 const k=s.dataset.k;if(b.disabled)return;cfg[k]=+b.dataset.v;if(k==='col1'||k==='col2')previews();if(k==='lapsSel'&&cfg.lapsSel===0)setTimeout(()=>$('#lapsIn').focus(),0);if(k==='p'&&cfg.cpu>8-cfg.p)cfg.cpu=8-cfg.p;save();syncDeck();if(k==='oil')toMenu();if(k==='gfx')hqSync();hud()});
for(const h of[1,2]){const el=$('#name'+h);el.value=cfg['name'+h]||'';el.addEventListener('input',()=>{cfg['name'+h]=el.value.slice(0,12);save()})}
$('#lapsIn').addEventListener('input',e=>{const v=parseInt(e.target.value,10);if(v>=1)cfg.lapsC=Math.min(99,v);save()});
$('#lapsIn').addEventListener('change',e=>{e.target.value=cfg.lapsC=clamp(parseInt(e.target.value,10)||1,1,99);save()});
let recT=0,clrArm=0;
function recShow(t){recT=t;$('#recTabs').innerHTML=allT().map((x,i)=>x.hidden?'':`<button data-t="${i}">${esc(x.name)}</button>`).join('');const K=tk(t);for(const b of document.querySelectorAll('#recTabs button'))b.setAttribute('aria-selected',String(+b.dataset.t===t));
 const l=recs[K]||[];$('#recL').innerHTML=l.length?l.map((r,i)=>`<li><b>${i+1}.</b><i style="background:${r.h===2||r.n==='PLAYER 2'?COLS[1]:r.h===1||r.n==='PLAYER 1'?COLS[0]:'#888'}"></i><span class="n">${esc(r.n)}${r.d?' · '+esc(r.d):''}</span><span class="t">${fmt(+r.t)}</span></li>`).join(''):'<li class="none">No laps yet on this track. Go set one!</li>';
 const g=ghosts[K];$('#recN').textContent=g?'Ghost saved: '+fmt(g.t)+' by '+String(g.n)+'. Race it with 0 CPU rivals.':'No ghost car saved for this track yet.';
 clrArm=0;$('#recClr').textContent='Clear this track'}
let recFocus=null;
function recOpen(){
 if(raceActive())return;
 recFocus=document.activeElement;recShow(cfg.track);showMenuDialog('recs');
}
function recClose(restore=true){
 $('#recs').classList.remove('on');if(restore&&recFocus)recFocus.focus();recFocus=null;
}
function showMenuDialog(id){
 const dialog=$('#'+id);dialog.classList.add('on');dialog.querySelector('h2').focus({preventScroll:true});
 dialog.scrollTop=0;$('#raceScreen').scrollIntoView({block:'nearest'});
}
$('#recBtn').addEventListener('click',recOpen);$('#resRec').addEventListener('click',recOpen);$('#recClose').addEventListener('click',recClose);
$('#recTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)recShow(+b.dataset.t)});
$('#recClr').addEventListener('click',()=>{if(!clrArm){clrArm=1;$('#recClr').textContent='Click again to clear';setTimeout(()=>{if(clrArm){clrArm=0;$('#recClr').textContent='Clear this track'}},3000);return}
 delete recs[tk(recT)];delete ghosts[tk(recT)];delete PB[tk(recT)];savePB();saveRecs();saveGhost(tk(recT));recShow(recT);syncDeck();hud()});
$('#go').addEventListener('click',start);
/* ---------- keyboard configuration ---------- */
const RESERVED=new Set(['Enter','NumpadEnter','Escape','Tab','KeyP','KeyM','KeyH','KeyQ','KeyR','KeyF','Digit3','Numpad3','MetaLeft','MetaRight']);
const ANAME={gas:'Gas',brake:'Brake / reverse',left:'Steer left',right:'Steer right'};
const keyName=c=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',ShiftLeft:'L Shift',ShiftRight:'R Shift',ControlLeft:'L Ctrl',ControlRight:'R Ctrl',AltLeft:'L Alt',AltRight:'R Alt',Backspace:'Backspace',CapsLock:'Caps',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`'}[c]||c.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num '));
const boundCodes=()=>new Set([...Object.values(cfg.kb.p1),...Object.values(cfg.kb.p2)]);
let kcWait=null;
function kcRender(){$('#ktb').innerHTML=ACTS.map(a=>`<tr><td>${ANAME[a]}</td>${[1,2].map(h=>{const w=kcWait&&kcWait.h===h&&kcWait.a===a;return`<td><button data-h="${h}" data-a="${a}" class="${w?'wait':''}" aria-label="Player ${h} ${ANAME[a]}">${w?'press a key':esc(keyName(cfg.kb['p'+h][a]))}</button></td>`}).join('')}</tr>`).join('');kcHelp()}
function kcMsg(t,warn){const n=$('#kcN');n.textContent=t||'Click a box, then press the key you want. Esc cancels. Keys already in use are swapped.';n.style.color=warn?'#ffb4a8':''}
let kcFocus=null;
function kcOpen(){if(raceActive())return;kcFocus=document.activeElement;kcWait=null;kcRender();kcMsg();showMenuDialog('keycfg')}
function kcClose(restore=true){
 kcWait=null;$('#keycfg').classList.remove('on');if(restore&&kcFocus)kcFocus.focus();kcFocus=null;save();
}
function kcCapture(e){if(!kcWait)return false;e.preventDefault();e.stopPropagation();
 if(e.code==='Escape'){kcWait=null;kcRender();kcMsg();return true}
 if(!e.code){return true}
 if(RESERVED.has(e.code)){kcMsg(keyName(e.code)+' is used by the game (Enter, Esc, P, M, 3, R, F, H, Q). Pick another key.',1);return true}
 const{h,a}=kcWait,old=cfg.kb['p'+h][a];
 for(const p of['p1','p2'])for(const b of ACTS)if(cfg.kb[p][b]===e.code&&!(p==='p'+h&&b===a)){cfg.kb[p][b]=old;kcMsg(keyName(e.code)+' was '+(p==='p1'?'Player 1':'Player 2')+' '+ANAME[b].toLowerCase()+', so those two were swapped.')}
 cfg.kb['p'+h][a]=e.code;kcWait=null;save();kcRender();
 const nx=$('#ktb').querySelector(`button[data-h="${h}"][data-a="${a}"]`);if(nx)nx.focus();return true}
$('#ktb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;kcWait={h:+b.dataset.h,a:b.dataset.a};kcMsg('Press the key for Player '+b.dataset.h+' '+ANAME[b.dataset.a].toLowerCase()+'. Esc cancels.');kcRender()});
$('#kcBtn').addEventListener('click',kcOpen);$('#kcDone').addEventListener('click',kcClose);
$('#kcReset').addEventListener('click',()=>{cfg.kb=JSON.parse(JSON.stringify(DEFKEYS));kcWait=null;save();kcRender();kcMsg('Back to the default keys.')});
function kcHelp(){const K=cfg.kb,kb=c=>`<kbd>${esc(keyName(c))}</kbd>`;
 $('#kh1').innerHTML=`<p>${kb(K.p1.gas)} gas ${kb(K.p1.brake)} brake / reverse</p><p>${kb(K.p1.left)}${kb(K.p1.right)} steer. Playing solo? Player 2's keys work too.</p>`;
 $('#kh2').innerHTML=`<p>${kb(K.p2.gas)} gas ${kb(K.p2.brake)} brake / reverse</p><p>${kb(K.p2.left)}${kb(K.p2.right)} steer</p>`}
kcHelp();
/* ---------- track editor ---------- */
const DEF=[[260,200],[600,165],[940,200],[1030,400],[940,600],[600,635],[260,600],[170,400]];
let ED={id:null,name:'',size:1,ctrl:DEF.map(p=>p.slice()),oil:[],xing:[],map:null,terr:'',road:[],hgt:[],bank:[]},edRelArm=false,edBrush='gravel',edPaint=false,edXSel=-1,edXPos=null,edSel=-1,edDrag=-1,edMoved=false,edTool='pt',edUndoS=[],edProb=[],edPend=0,edDelArm=0,edMsgT=null;
function edPush(){edUndoS.push(JSON.stringify([ED.ctrl,ED.oil,ED.size,ED.xing,ED.terr,ED.road,ED.hgt,ED.bank]));if(edUndoS.length>60)edUndoS.shift()}
function edUndo(){const v=edUndoS.pop();if(!v)return;const u=JSON.parse(v);ED.ctrl=u[0];ED.oil=u[1];ED.size=u[2]||1;ED.xing=u[3]||[];ED.terr=terrOf(u[4]);ED.road=u[5];ED.hgt=u[6];ED.bank=u[7];edSizeSync();edSel=-1;edBuild()}
function edSizeSync(){for(const x of $('#edSize').children)x.setAttribute('aria-selected',String(+x.dataset.z===ED.size));for(const x of $('#edTerr').children)x.setAttribute('aria-selected',String(x.dataset.t===ED.terr));for(const x of $('#edRoad').children)x.setAttribute('aria-selected',String(x.dataset.r===edBrush))}
function edBuild(){edPend=0;ED.road=roadsOf(ED.road,ED.ctrl.length);ED.hgt=numsOf(ED.hgt,ED.ctrl.length,0,HMAX);ED.bank=numsOf(ED.bank,ED.ctrl.length,-BMAX,BMAX);
 build({ctrl:ED.ctrl,oilXY:ED.oil,size:ED.size,xing:ED.xing,map:ED.map,terr:ED.terr,road:ED.road,hgt:ED.hgt,bank:ED.bank},4243,true);edMapUI();
 /* Overpasses follow their crossing as points are dragged; one whose crossing has gone (the roads no longer cross) is dropped. */
 ED.xing=XS.filter(x=>x.up>=0).map(x=>[Math.round(x.x),Math.round(x.y),xdeg(AN[x.up])]);
 edXSel=-1;if(edXPos){let bd=80;XS.forEach((x,q)=>{const d=Math.hypot(x.x-edXPos[0],x.y-edXPos[1]);if(d<bd){bd=d;edXSel=q}})}edXPos=edXSel>=0?[XS[edXSel].x,XS[edXSel].y]:null;
 edProb=edCheck();edShow();edXUI();edRelUI();hud()}
/* Height and banking of the selected point. edPtAt = the track index of a point, edTurn = how sharply the road turns there
   (+ right, - left). */
const edPtAt=k=>{const i=SEG.findIndex((s,q)=>s===k&&SEG[(q+N-1)%N]!==k);return i<0?near(ED.ctrl[k][0],ED.ctrl[k][1]).i:i};
const edTurn=i=>wrap(AN[(i+10)%N]-AN[(i-10+N)%N]);
function edRelUI(){const on=edSel>=0&&!ED.map,h=on?ED.hgt[edSel]:0,b=on?ED.bank[edSel]:0,side=b<0?'left':'right';
 $('#edHgt').disabled=$('#edBank').disabled=!on;$('#edBankAll').disabled=$('#edFlat').disabled=!!ED.map;$('#edHgt').value=h;$('#edBank').value=b;
 $('#edHgtV').textContent=h+' m';$('#edBankV').textContent=b?Math.abs(b)+'° '+side:'level';
 let t='Click a track point, then set how high the road is there and how far it leans. It changes smoothly from one point to the next. Uphill slows the cars, downhill speeds them up.';
 if(ED.map)t='This track takes its heights from its 3D map. Remove the 3D map to set them here.';
 else if(on){const i=edPtAt(edSel),w=edTurn(i),cn=Math.abs(w)<.12?'':w<0?'left':'right';t='Point '+(edSel+1)+(cn?', a '+cn+'-hand corner. ':', on a straight. ');
  t+=!b?(cn?'Lean it '+cn+' for more grip in the corner, or the other way for less.':'Banking only matters where the road turns.'):!cn?'Banking only matters where the road turns.':cn===side?'It leans into the corner: more grip, so cars can take it faster.':'It leans away from the corner: less grip, so cars have to slow down.';
  if((h||b)&&XS.some(x=>Math.min(cdist(i,x.i),cdist(i,x.j))<(x.up>=0?x.P+BRM:20)+20))t+=' Near a crossing the road levels out to meet the other one.'}
 $('#edRelNote').textContent=t}
/* One undo step for a whole drag of a slider. */
function edRelSet(k,v){if(edSel<0||ED.map)return;if(!edRelArm){edPush();edRelArm=true}ED[k][edSel]=v;edSoon()}
for(const[id,k]of[['#edHgt','hgt'],['#edBank','bank']]){$(id).addEventListener('input',e=>edRelSet(k,+e.target.value));$(id).addEventListener('change',()=>{edRelArm=false})}
$('#edBankAll').addEventListener('click',()=>{const a=edSel>=0&&Math.abs(ED.bank[edSel])||12;edPush();ED.bank=ED.ctrl.map((_,k)=>{const w=edTurn(edPtAt(k));return Math.abs(w)<.12?0:Math.round(Math.sign(w)*a*Math.min(1,Math.abs(w)/.8))});edBuild();edShow('Every corner now leans inwards, up to '+a+'°. Select a point to change one.')});
$('#edFlat').addEventListener('click',()=>{edPush();ED.hgt=[];ED.bank=[];edBuild();edShow('The whole track is flat and level again.')});
function edXUI(){const x=XS[edXSel],on=!!x;for(const b of $('#edXType').children){b.disabled=!on;b.setAttribute('aria-selected',String(on&&+b.dataset.x===(x.up>=0?1:0)))}
 $('#edXSwap').disabled=!(on&&x.up>=0);
 $('#edXNote').textContent=!XS.length?'This track has no crossings. Drag points so the road crosses itself, then pick a flat crossing or an overpass here.':
  !on?'Pick the Crossings tool and click a crossing on the map ('+XS.length+' on this track) to choose flat or overpass.':
  x.up>=0?'Overpass: the highlighted road goes over on a bridge, so cars on the two roads never touch.':'Flat crossing: both roads meet at the same level, so cars can collide here.'}
function edXSet(v){const x=XS[edXSel];if(!x)return;if(v===(x.up>=0?1:0))return;edPush();
 if(v){ED.xing.push([Math.round(x.x),Math.round(x.y),xdeg(AN[x.i])])}else ED.xing=ED.xing.filter(p=>Math.hypot(p[0]-x.x,p[1]-x.y)>=80);edBuild()}
$('#edXType').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)edXSet(+b.dataset.x)});
$('#edXSwap').addEventListener('click',()=>{const x=XS[edXSel];if(!x||x.up<0)return;edPush();ED.xing=ED.xing.filter(p=>Math.hypot(p[0]-x.x,p[1]-x.y)>=80);ED.xing.push([Math.round(x.x),Math.round(x.y),xdeg(AN[x.lo])]);edBuild()});
function edSoon(){if(!edPend){edPend=1;requestAnimationFrame(edBuild)}}
function edCheck(){const P=[];let last=null;
 for(let i=0;i<N;i+=3){const[x,y]=S[i];if(x<HW+28||y<HW+28||x>WW-HW-28||y>WH-HW-28){if(!last||Math.hypot(x-last[0],y-last[1])>140){last=[x,y];P.push({x,y,k:'edge'})}}}
 const XW=XS.map(x=>Math.min(60,Math.ceil(200/Math.max(.25,Math.sin(x.th))/STEP))),atX=(i,j)=>XS.some((x,q)=>cdist(i,x.i)<XW[q]&&cdist(j,x.j)<XW[q]||cdist(i,x.j)<XW[q]&&cdist(j,x.i)<XW[q]);
 let md=1e9,mp=null;for(let i=0;i<N;i+=2){const js=[];cellsNear(S[i][0],S[i][1],176,j=>{if(j>=i+70&&!(j&1)&&N-(j-i)>=70)js.push(j)});for(const j of js){const d0=Math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1]);if(d0>=md||d0>=176||atX(i,j))continue;const d=Math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1]);if(d<md){md=d;mp=[i,j]}}}
 if(mp&&md<176)P.push({x:(S[mp[0]][0]+S[mp[1]][0])/2,y:(S[mp[0]][1]+S[mp[1]][1])/2,k:md<2*HW?'cross':'close'});
 for(const o of ED.oil)if(near(o[0],o[1]).d>=HW)P.push({x:o[0],y:o[1],k:'oil'});
 XS.forEach((x,q)=>{if(x.th<.45)P.push({x:x.x,y:x.y,k:'shallow'});
  else if(x.up>=0&&XS.some((y,r)=>r!==q&&(Math.min(cdist(y.i,x.up),cdist(y.j,x.up))<x.P+BRM+12||Math.min(cdist(y.i,x.lo),cdist(y.j,x.lo))<x.P+6)))P.push({x:x.x,y:x.y,k:'bridge'})});
 if(RF){let ls=null,lh=null;const far=(l,x,y)=>!l||Math.hypot(x-l[0],y-l[1])>200;
  for(let i=0;i<N;i+=2){const[x,y]=S[i];if(Math.abs(RZ[(i+4)%N]-RZ[(i+N-4)%N])/(8*STEP)>.37&&far(ls,x,y)){ls=[x,y];P.push({x,y,k:'steep'})}
   /* Would higher ground nearer the isometric camera, which looks north-east, cover the road? */
   if(far(lh,x,y))for(let t=HW;t*Math.tan(ELEV)<RF.hi-RZ[i];t+=10)if(GH(x-t*Math.SQRT1_2,y+t*Math.SQRT1_2)>RZ[i]+t*Math.tan(ELEV)+4){lh=[x,y];P.push({x,y,k:'hidden'});break}}}
 return P}
function edShow(text,warn){const m=$('#edMsg');if(text){m.textContent=text;m.classList.toggle('warn',!!warn);clearTimeout(edMsgT);edMsgT=setTimeout(()=>edShow(),3500);return}
 const k=new Set(edProb.map(p=>p.k)),out=[];
 if(k.has('cross'))out.push('Two parts of the track run into each other (red ring). Let them cross cleanly or move them apart.');
 if(k.has('shallow'))out.push('Two roads cross at too shallow an angle (red ring). Make them cross more squarely.');
 if(k.has('bridge'))out.push('An overpass is too close to another crossing (red ring). Move them apart or make one of them flat.');
 else if(k.has('close'))out.push('Two parts of the track are too close (red ring). Keep them about 180 px apart or drivers can cut across the grass.');
 if(k.has('edge'))out.push('The track runs too close to the edge of the screen (red ring), so the sand gets cut off.');
 if(k.has('steep'))out.push('The road is very steep (red ring), over about 20°. Lower that point or spread the climb over a longer stretch.');
 if(k.has('hidden'))out.push('Higher ground hides part of the road in the 3D view (red ring). The Follow view still shows it.');
 if(k.has('oil'))out.push('An oil spot is off the asphalt (red ring). It will be dropped when you save.');
 m.classList.toggle('warn',out.length>0);
 m.textContent=out.length?out.join(' '):'Looks good: '+GATES.length+' corners with checkpoint flags, lap length '+Math.round(N*STEP)+' px'+(XS.length?', '+XS.length+' crossing'+(XS.length>1?'s':'')+' ('+XS.filter(x=>x.up>=0).length+' overpass'+(XS.filter(x=>x.up>=0).length===1?'':'es')+')':'')+'. Drive between the flags or the lap won\'t count.';}
function edOpen(){if(state==='race'||state==='count')return;const t=allT()[cfg.track];
 if(cfg.track>=TRACKS.length)edLoad({id:t.id,name:t.name,size:t.size,ctrl:t.ctrl,oil:t.oilXY||[],xing:t.xing,map:t.map,terr:t.terr,road:t.road,hgt:t.hgt,bank:t.bank});else edLoad({id:null,name:'My track '+(CUSTOM.length+1),ctrl:DEF,oil:[]});
 state='edit';engines(false);cars=[];parts=[];$('#res').classList.remove('on');$('#recs').classList.remove('on');$('#setupSec').hidden=true;$('#editor').hidden=false;
 cv.style.cursor='crosshair';cv.style.touchAction='none';edBuild();const r=$('.screen').getBoundingClientRect();if(r.top<0)$('.screen').scrollIntoView({block:'start',behavior:'smooth'})}
function edLoad(t){ED={id:t.id||null,name:t.name||'My track',size:SIZES.includes(t.size)?t.size:1,ctrl:t.ctrl.map(p=>[p[0]|0,p[1]|0]),oil:(t.oil||[]).map(p=>[p[0]|0,p[1]|0]),xing:(Array.isArray(t.xing)?t.xing:[]).map(p=>[p[0]|0,p[1]|0,p[2]|0]),map:t.map&&t.map.k?{k:String(t.map.k),name:String(t.map.name||'map.glb').slice(0,40)}:null,terr:terrOf(t.terr),road:roadsOf(t.road,t.ctrl.length),hgt:numsOf(t.hgt,t.ctrl.length,0,HMAX),bank:numsOf(t.bank,t.ctrl.length,-BMAX,BMAX)};edXSel=-1;edXPos=null;$('#edName').value=ED.name;edSel=-1;edUndoS=[];edDelArm=0;$('#edDelTrack').textContent='Delete this track';$('#edDelTrack').disabled=!ED.id;edSizeSync()}
function edClose(){$('#editor').hidden=true;$('#setupSec').hidden=false;cv.style.cursor='';cv.style.touchAction='';edSel=-1;renderTracks();syncDeck();toMenu();mapGC()}
function edPt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*WW,(e.clientY-r.top)/r.height*WH]}
function edInsertAt(x,y){const p=ED.ctrl,n=p.length;let bi=n,bd=1e12;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/L,0,1),d=Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);if(d<bd){bd=d;bi=i+1}}return bi}
cv.addEventListener('pointerdown',e=>{if(state!=='edit')return;e.preventDefault();const[x,y]=edPt(e),px=x,py=y;
 if(edTool==='x'){let bq=-1,bd=70;XS.forEach((x,q)=>{const d=Math.hypot(x.x-px,x.y-py);if(d<bd){bd=d;bq=q}});
  if(bq<0){edShow(XS.length?'Click one of the crossings (white rings).':'This track has no crossings yet.',1);return}edXSel=bq;edXPos=[XS[bq].x,XS[bq].y];edXUI();return}
 if(edTool==='road'){edPush();if(edPaintAt(x,y)){edPaint=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}}else{edUndoS.pop();edShow('Click on the road to paint that section.',1)}return}
 if(edTool==='oil'){const oi=ED.oil.findIndex(o=>Math.hypot(o[0]-x,o[1]-y)<26);
  if(oi>=0){edPush();ED.oil.splice(oi,1);edBuild()}else if(near(x,y).d>=HW-14)edShow('Oil spots go on the asphalt.',1);else if(ED.oil.length>=8)edShow('Up to 8 oil spots per track.',1);else{edPush();ED.oil.push([Math.round(x),Math.round(y)]);edBuild()}return}
 const hit=ED.ctrl.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<18/Z);edPush();
 if(hit>=0){edSel=edDrag=hit;edMoved=false}
 else{if(ED.ctrl.length>=MAXP){edUndoS.pop();edShow('Up to '+MAXP+' points per track.',1);return}const i=edInsertAt(x,y);ED.ctrl.splice(i,0,[clamp(Math.round(x),10,WW-10),clamp(Math.round(y),10,WH-10)]);ED.road.splice(i,0,ED.road[i-1]);{const j=i%ED.hgt.length;ED.hgt.splice(i,0,Math.round(ED.hgt[i-1]+ED.hgt[j])/2);ED.bank.splice(i,0,Math.round((ED.bank[i-1]+ED.bank[j])/2))}edSel=edDrag=i;edMoved=true;edBuild()}
 try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(state==='edit'&&edPaint){edPaintAt(...edPt(e));return}if(state!=='edit'||edDrag<0)return;const[x,y]=edPt(e);ED.ctrl[edDrag]=[clamp(Math.round(x),10,WW-10),clamp(Math.round(y),10,WH-10)];edMoved=true;edSoon()});
const edUp=()=>{edPaint=false;if(edDrag<0)return;if(!edMoved)edUndoS.pop();edDrag=-1;edBuild()};cv.addEventListener('pointerup',edUp);cv.addEventListener('pointercancel',edUp);
function edDelPt(){if(edSel<0){edShow('Click a point first to select it.',1);return}if(ED.ctrl.length<=4){edShow('A track needs at least 4 points.',1);return}edPush();ED.ctrl.splice(edSel,1);ED.road.splice(edSel,1);ED.hgt.splice(edSel,1);ED.bank.splice(edSel,1);edSel=-1;edBuild()}
function edToolSet(m){edTool=m;for(const x of $('#edTool').children)x.setAttribute('aria-selected',String(x.dataset.m===m))}
$('#edTool').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;edToolSet(b.dataset.m);if(edTool==='x'&&edXSel<0&&XS.length===1){edXSel=0;edXPos=[XS[0].x,XS[0].y];edXUI()}});
$('#edDel').addEventListener('click',edDelPt);
/* Map size: the layout is scaled with the map so the circuit grows into the new space; the track itself stays the same width. */
$('#edSize').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const ns=+b.dataset.z;if(ns===ED.size)return;edPush();const f=ns/ED.size,sc=p=>[Math.round(p[0]*f),Math.round(p[1]*f)];
 ED.ctrl=ED.ctrl.map(sc);ED.oil=ED.oil.map(sc);ED.xing=ED.xing.map(p=>sc(p).concat(p[2]));if(edXPos)edXPos=sc(edXPos);ED.size=ns;edSel=-1;edSizeSync();edBuild();edShow('Map is now '+(ns===1?'normal size':ns+'× bigger')+'. The view zooms out to fit it.')});$('#edUndo').addEventListener('click',edUndo);
/* Terrain: only the scenery changes, so the layout, records and ghost stay. */
$('#edTerr').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.t===ED.terr)return;edPush();ED.terr=terrOf(b.dataset.t);edSizeSync();edBuild();edShow('Terrain: '+b.textContent+'. Save the track to keep it.')});
/* Road surface: pick one, then click or drag along the road to paint sections. It changes the grip, so saving clears the records. */
const edRoadName=()=>{const q=ROADS[edBrush];return(q?edBrush:'asphalt')+(q?' ('+Math.round(100-q.grip*100)+'% less grip)':'')};
function edPaintAt(x,y){const n=near(x,y);if(n.d>HW+28)return false;const k=SEG[n.i];if(ED.road[k]!==edBrush){ED.road[k]=edBrush;edBuild()}return true}
$('#edRoad').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;edBrush=roadOf(b.dataset.r);edSizeSync();edToolSet('road');edShow('Click or drag along the road to paint it with '+edRoadName()+'.')});
$('#edRoadAll').addEventListener('click',()=>{edPush();ED.road=ED.ctrl.map(()=>edBrush);edBuild();edShow('The whole track is now '+edRoadName()+'. Save the track to keep it.')});
$('#edStart').addEventListener('click',()=>{edPush();ED.ctrl.push(ED.ctrl.shift());for(const l of[ED.road,ED.hgt,ED.bank])l.push(l.shift());edSel=-1;edBuild()});
$('#edRev').addEventListener('click',()=>{edPush();ED.ctrl.reverse();ED.road.reverse();ED.road.push(ED.road.shift());ED.hgt.reverse();ED.bank=ED.bank.reverse().map(v=>v?-v:0);edSel=-1;edBuild()});
$('#edNew').addEventListener('click',()=>{edPush();ED.ctrl=DEF.map(p=>[p[0]*ED.size,p[1]*ED.size]);ED.oil=[];ED.xing=[];ED.road=[];ED.hgt=[];ED.bank=[];edSel=-1;edBuild()});
$('#edDup').addEventListener('click',()=>{const t=allT()[cfg.track];build(t,seedFor(cfg.track),true);const oil=OIL.map(o=>[Math.round(o.x),Math.round(o.y)]);
 edLoad({id:null,name:(t.name+' copy').slice(0,20),size:t.size,ctrl:t.ctrl,oil:t.oilXY||oil,xing:t.xing,map:t.map,terr:t.terr,road:t.road,hgt:t.hgt,bank:t.bank});edBuild();edShow('Copied '+t.name+'. Saving makes it a new track.')});
$('#edName').addEventListener('input',e=>{ED.name=e.target.value.slice(0,20)});
function edSave(){const name=($('#edName').value.trim()||'My track').slice(0,20);const oil=ED.oil.filter(o=>near(o[0],o[1]).d<HW);
 const obj={id:ED.id||('c'+Date.now().toString(36)),name,ctrl:ED.ctrl.map(p=>[p[0]|0,p[1]|0]),oilXY:oil,size:ED.size};if(ED.xing.length)obj.xing=ED.xing.map(p=>p.slice());if(ED.map)obj.map={k:ED.map.k,name:ED.map.name};if(ED.terr)obj.terr=ED.terr;if(ED.road.some(Boolean))obj.road=ED.road.slice();if(ED.hgt.some(Boolean))obj.hgt=ED.hgt.slice();if(ED.bank.some(Boolean))obj.bank=ED.bank.slice();let reset=false,relaid=false;
 const i=CUSTOM.findIndex(t=>t.id===obj.id);
 if(i>=0){const o=CUSTOM[i];if(JSON.stringify([o.ctrl,o.oilXY,o.size||1,o.xing||[],o.map?o.map.k:0,roadsOf(o.road,o.ctrl.length),numsOf(o.hgt,o.ctrl.length,0,HMAX),numsOf(o.bank,o.ctrl.length,-BMAX,BMAX)])!==JSON.stringify([obj.ctrl,obj.oilXY,obj.size,obj.xing||[],obj.map?obj.map.k:0,ED.road,ED.hgt,ED.bank])&&(recs[obj.id]||ghosts[obj.id]||PB[obj.id])){delete recs[obj.id];delete ghosts[obj.id];delete PB[obj.id];savePB();saveRecs();saveGhost(obj.id);reset=true;relaid=roadsOf(o.road,o.ctrl.length).join()===ED.road.join()}CUSTOM[i]=obj}else CUSTOM.push(obj);
 ED.id=obj.id;ED.oil=oil;ED.name=name;$('#edName').value=name;saveTracks();cfg.track=TRACKS.length+CUSTOM.findIndex(t=>t.id===obj.id);cfg.trackKey=obj.id;save();renderTracks();syncDeck();
 $('#edDelTrack').disabled=false;edBuild();mapGC();edShow('Saved "'+name+'".'+(reset?' Its old lap records and ghost were cleared because the '+(relaid?'layout':'road surface')+' changed.':''))}
$('#edSave').addEventListener('click',edSave);
$('#edRace').addEventListener('click',()=>{edSave();$('#editor').hidden=true;menuTab('local');cv.style.cursor='';cv.style.touchAction='';edSel=-1;start()});
$('#edClose').addEventListener('click',edClose);
$('#edDelTrack').addEventListener('click',()=>{if(!ED.id)return;if(!edDelArm){edDelArm=1;$('#edDelTrack').textContent='Click again to delete';setTimeout(()=>{edDelArm=0;$('#edDelTrack').textContent='Delete this track'},3000);return}
 const id=ED.id;CUSTOM=CUSTOM.filter(t=>t.id!==id);delete recs[id];delete ghosts[id];delete PB[id];savePB();saveRecs();saveGhost(id);saveTracks();cfg.track=0;cfg.trackKey=0;save();renderTracks();
 edLoad({id:null,name:'My track '+(CUSTOM.length+1),ctrl:DEF,oil:[]});edBuild();mapGC();edShow('Track deleted.')});
/* 3D map in the editor: read a .glb, check it has a terrain, keep it in IndexedDB and show it shaded under the track. */
/* Use the track drawn in Blender: pick the smallest map size that holds it, centre it, and fit it into the editor's 40 points. */
function edMapTrack(){if(!MAP||!MAP.path||!ED.map||MAP.k!==ED.map.k)return 0;const P=MAP.path.map(p=>[p[0]*MPU,p[1]*MPU]);
 const ex=Math.max(...P.map(p=>Math.abs(p[0]))),ey=Math.max(...P.map(p=>Math.abs(p[1]))),sz=SIZES.find(s=>600*s>=ex+90&&400*s>=ey+90)||SIZES[SIZES.length-1];
 edPush();ED.size=sz;ED.ctrl=simplifyLoop(P.map(p=>[clamp(Math.round(600*sz+p[0]),10,1200*sz-10),clamp(Math.round(400*sz+p[1]),10,800*sz-10)]),MAXP);ED.oil=[];ED.xing=[];ED.road=[];ED.hgt=[];ED.bank=[];
 edSel=-1;edXPos=null;edSizeSync();edBuild();return ED.ctrl.length}
function edMapUI(){const has=!!ED.map,ok=MAPOK();$('#edMap').disabled=!ok;$('#edMapOff').disabled=!has;$('#edMapTrk').hidden=!(has&&MAP&&MAP.k===ED.map.k&&MAP.path);
 $('#edMapNote').textContent=!ok?'3D maps need WebGL and the 3D loader, which did not load in this browser.':
  !has?'No 3D map: the ground is flat. Load a .glb exported from Blender to race over hills (see maps/README.md).':
  HM&&HM.k===ED.map.k?'3D map: '+ED.map.name+' · hills '+Math.round((HM.hi-HM.lo)/MPU*10)/10+' m high · '+HM.sol.length+' solid object'+(HM.sol.length===1?'':'s')+'. Shown shaded here; in 3D the cars follow its terrain. Track codes don\'t include the map.':
  mapBad===ED.map.k?'3D map '+ED.map.name+' could not be loaded. Load it again.':'Loading 3D map '+ED.map.name+'…'}
async function edMapFile(name,buf){if(!MAPOK()){edMapUI();return}
 if(buf.byteLength>80e6){edShow('That file is over 80 MB. Decimate the terrain in Blender to make it smaller.',1);return}
 edShow('Reading '+name+'…');let sc;try{sc=await parseGLB(buf)}catch(e){edShow('Could not read that file. In Blender use File > Export > glTF 2.0, format glTF Binary (.glb), without Draco compression.',1);return}
 const info=mapPrep('',sc);if(!info.terr.length){sc.traverse(o=>{if(o.geometry)o.geometry.dispose()});edShow('No terrain in that file. Name the ground object "terrain" in Blender and export again.',1);return}
 const k='m'+Date.now().toString(36);try{await IDB.put(k,{name,buf})}catch(e){edShow('This browser would not store the map (storage full or blocked).',1);return}
 if(state!=='edit')return;if(MAP)mapDrop();info.k=k;MAP=info;mapBad=null;ED.map={k,name:String(name).slice(0,40)};edBuild();
 const tn=edMapTrack();edShow('Loaded '+name+(tn?' and its track ('+tn+' points, '+(ED.size===1?'normal size':ED.size+'× map')+'). Pick overpasses with the Crossings tool if it crosses itself':'')+'. Save the track to keep it.')}
$('#edMapTrk').addEventListener('click',()=>{const tn=edMapTrack();if(tn)edShow('Track reset to the one in the 3D map ('+tn+' points).')});
$('#edMap').addEventListener('click',()=>$('#edMapF').click());
$('#edMapF').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)edMapFile(f.name,await f.arrayBuffer())});
$('#edMapOff').addEventListener('click',()=>{if(!ED.map)return;ED.map=null;edBuild();edShow('3D map removed: the ground is flat again. Save to keep it that way.')});
const edEnc=()=>'SLW1:'+btoa(unescape(encodeURIComponent(JSON.stringify({n:($('#edName').value.trim()||'My track').slice(0,20),c:ED.ctrl,o:ED.oil,s:ED.size,x:ED.xing,t:ED.terr||undefined,r:ED.road.some(Boolean)?ED.road:undefined,h:ED.hgt.some(Boolean)?ED.hgt:undefined,b:ED.bank.some(Boolean)?ED.bank:undefined}))));
$('#edCopy').addEventListener('click',()=>{const code=edEnc(),box=$('#edCode');const fb=()=>{box.value=code;box.focus();box.select();edShow('Copy the code from the box and send it to a friend.')};
 try{navigator.clipboard.writeText(code).then(()=>edShow('Track code copied. Send it to a friend.'),fb)}catch(_){fb()}});
$('#edImport').addEventListener('click',()=>{try{const raw=$('#edCode').value.trim().replace(/^SLW1:/,'');const d=JSON.parse(decodeURIComponent(escape(atob(raw))));
  const sz=SIZES.includes(d.s)?d.s:1,okP=p=>Array.isArray(p)&&p.length===2&&p.every(v=>typeof v==='number'&&isFinite(v))&&p[0]>=0&&p[0]<=W*sz&&p[1]>=0&&p[1]<=H*sz;
  if(!Array.isArray(d.c)||d.c.length<4||d.c.length>MAXP||!d.c.every(okP))throw 0;const oil=Array.isArray(d.o)?d.o.filter(okP).slice(0,8):[],xing=Array.isArray(d.x)?d.x.filter(p=>Array.isArray(p)&&p.length===3&&okP(p.slice(0,2))&&typeof p[2]==='number'&&isFinite(p[2])).slice(0,20):[];
  edPush();edLoad({id:null,name:String(d.n||'Shared track').slice(0,20),size:sz,ctrl:d.c,oil,xing,terr:d.t,road:d.r,hgt:d.h,bank:d.b});edBuild();$('#edCode').value='';edShow('Loaded "'+ED.name+'". Save it to add it to your circuits.')}
 catch(_){edShow('That code could not be read. Check it was copied completely.',1)}});
function renderEdit(){cx.setTransform(R,0,0,R,0,0);cx.drawImage(bg,0,0,W,H);cx.setTransform(R*Z,0,0,R*Z,0,0);const iz=1/Z;
 cx.fillStyle='rgba(255,255,255,.75)';for(let i=30;i<N;i+=55){const[x,y]=S[i],a=AN[i];cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(iz,iz);cx.beginPath();cx.moveTo(9,0);cx.lineTo(-5,-7);cx.lineTo(-1,0);cx.lineTo(-5,7);cx.closePath();cx.fill();cx.restore()}
 cx.strokeStyle='rgba(255,255,255,.6)';cx.lineWidth=1.5*iz;cx.setLineDash([6*iz,6*iz]);cx.beginPath();ED.ctrl.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.stroke();cx.setLineDash([]);
 const pulse=12+Math.sin(performance.now()/180)*4;
 for(const p of edProb){cx.strokeStyle='#ff3b2f';cx.lineWidth=4*iz;cx.beginPath();cx.arc(p.x,p.y,p.k==='oil'?26:(40+pulse)*iz,0,7);cx.stroke()}
 XS.forEach((x,q)=>{const sel=q===edXSel,big=edTool==='x';
  if(sel&&x.up>=0){cx.strokeStyle='rgba(255,210,63,.85)';cx.lineWidth=6*iz;cx.lineCap='round';cx.beginPath();secPath(cx,x.up-x.P-BRM,x.up+x.P+BRM);cx.stroke()}
  cx.fillStyle=sel?'rgba(255,210,63,.95)':'rgba(0,0,0,.6)';cx.strokeStyle=sel?'#000':'#fff';cx.lineWidth=2.5*iz;cx.beginPath();cx.arc(x.x,x.y,(big?20:14)*iz,0,7);cx.fill();cx.stroke();
  cx.save();cx.translate(x.x,x.y);cx.scale(iz,iz);cx.font=(big?9:7)+'px "Press Start 2P",monospace';cx.textAlign='center';cx.fillStyle=sel?'#000':'#fff';cx.fillText(x.up>=0?'OVER':'FLAT',0,(big?4:3));cx.restore()});
 /* Banking: ticks from the middle of the road to its low side, green where that helps in the corner and red where it hurts. */
 if(RB)for(let i=0;i<N;i+=5){if(Math.abs(RB[i])<.03)continue;const w=edTurn(i),sg=Math.sign(RB[i]),nx=-Math.sin(AN[i])*sg,ny=Math.cos(AN[i])*sg,r=HW*Math.min(1,.35+Math.abs(RB[i])*1.8);
  cx.strokeStyle=Math.abs(w)<.12?'rgba(255,255,255,.8)':w*sg>0?'rgba(61,255,106,.9)':'rgba(255,80,60,.95)';cx.lineWidth=3*iz;cx.beginPath();cx.moveTo(S[i][0],S[i][1]);cx.lineTo(S[i][0]+nx*r,S[i][1]+ny*r);cx.stroke()}
 if(!ED.map)ED.ctrl.forEach((p,i)=>{const h=ED.hgt[i],b=ED.bank[i];if(!h&&!b)return;cx.save();cx.translate(p[0],p[1]);cx.scale(iz,iz);txt([h?h+'m':'',b?(b<0?'L':'R')+Math.abs(b)+'°':''].filter(Boolean).join(' '),0,-16,9,'#ffd23f');cx.restore()});
 ED.ctrl.forEach((p,i)=>{const s=i===edSel;cx.fillStyle=s?'#ffd23f':i===0||i===1?'#ff8a7a':'#ffffff';cx.strokeStyle='#000';cx.lineWidth=2.5*iz;cx.beginPath();cx.arc(p[0],p[1],(s?11:8)*iz,0,7);cx.fill();cx.stroke()});
 cx.setTransform(R,0,0,R,0,0);cx.fillStyle='rgba(0,0,0,.6)';cx.beginPath();cx.roundRect(W/2-380,8,760,34,8);cx.fill();
 txt(edTool==='x'?'CROSSINGS: CLICK A CROSSING, THEN PICK FLAT OR OVERPASS BELOW':edTool==='road'?'SURFACE: CLICK OR DRAG ALONG THE ROAD TO PAINT '+(edBrush||'asphalt').toUpperCase():edTool==='oil'?'OIL TOOL: CLICK THE ASPHALT TO ADD · CLICK A SPOT TO REMOVE':'CLICK TO ADD A POINT · DRAG TO MOVE · SELECT + DEL TO REMOVE',W/2,31,11,'#fff')}$('#again').addEventListener('click',start);$('#back').addEventListener('click',toMenu);

function previews(){for(const im of document.querySelectorAll('.cars img')){const b=im.closest('button'),h=im.closest('.seg').dataset.k==='look2'?2:1;im.src=lookSprite(+b.dataset.v,2,paintOf(h)).toDataURL()}}
previews();
syncDeck();setup(true);hud();
function setRes(){glSize();const w=cv.getBoundingClientRect().width*(window.devicePixelRatio||1);if(!w)return;const nR=Math.min(3,Math.max(1,Math.ceil(w/W*4)/4));if(nR===R)return;
 const old=document.createElement('canvas');if(Math.min(nR,Math.sqrt(4.2e6/(WW*WH)))!==BR){old.width=skid.width;old.height=skid.height;old.getContext('2d').drawImage(skid,0,0)}
 R=nR;cv.width=W*R;cv.height=H*R;const oBR=BR;sizeWorld();
 if(BR!==oBR){sk.setTransform(1,0,0,1,0,0);sk.clearRect(0,0,skid.width,skid.height);sk.drawImage(old,0,0,skid.width,skid.height);sk.setTransform(BR,0,0,BR,0,0);paint(curSeed)}
 for(const c of cars)c.spr=c.look>=0?lookSprite(c.look,0,c.paint):sprite(c.col);gSpr=null}
const isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function sizeUI(){const pad=Math.max(innerWidth*.03,14),dashH=($('#dash').offsetHeight||40)+14,mw=Math.min(innerWidth,Math.floor((innerHeight-dashH-56)*1.5)+2*pad+36);
 document.documentElement.style.setProperty('--maxw',Math.max(480,mw)+'px');
 $('#fitBtn').setAttribute('aria-pressed',String(!isFs()));$('#fsBtn').setAttribute('aria-pressed',String(isFs()))}
function fsExit(){const ex=document.exitFullscreen||document.webkitExitFullscreen;try{const p=ex.call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
$('#fitBtn').addEventListener('click',()=>{if(isFs())fsExit();else requestAnimationFrame(()=>$('.screen').scrollIntoView({block:'start',behavior:'smooth'}))});
document.addEventListener('fullscreenchange',sizeUI);document.addEventListener('webkitfullscreenchange',sizeUI);
function fsGo(){const el=$('.shell'),rq=el.requestFullscreen||el.webkitRequestFullscreen;const fail=()=>{$('#fsNote').hidden=false};
 try{const p=rq&&rq.call(el);if(!rq)fail();else if(p&&p.catch)p.catch(fail)}catch(e){fail()}}
$('#fsBtn').addEventListener('click',fsGo);
/* Key F toggles full screen. */
function fsT(){if(isFs())fsExit();else fsGo()}
addEventListener('resize',sizeUI);
let resT=0;const resRO=new ResizeObserver(()=>{clearTimeout(resT);resT=setTimeout(()=>requestAnimationFrame(setRes),120)});resRO.observe(cv);
sizeUI();setRes();
let last=performance.now(),accT=0,hudT=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!paused){accT+=dt;while(accT>=1/120){for(const c of cars){c.ox=c.x;c.oy=c.y;c.oa=c.a;c.oz=c.air||0}tick(1/120);accT-=1/120}}
 /* The physics runs 120 steps a second, but the screen refreshes at its own rate, so a frame can fall between two steps.
    Draw each car between its last two positions; without this the Follow camera shows the car jerking back and forth. */
 const al=paused?1:Math.min(1,accT*120),keep=[];
 for(const c of cars)if(c.ox!==undefined&&Math.hypot(c.x-c.ox,c.y-c.oy)<60){keep.push([c,c.x,c.y,c.a,c.air]);if(c.air)c.air=c.oz+(c.air-c.oz)*al;c.x=c.ox+(c.x-c.ox)*al;c.y=c.oy+(c.y-c.oy)*al;c.a=c.oa+wrap(c.a-c.oa)*al}
 render();for(const[c,x,y,a,z]of keep){c.x=x;c.y=y;c.a=a;c.air=z}engUpd();if((hudT+=dt)>.12){hudT=0;hud()}requestAnimationFrame(frame)}
requestAnimationFrame(frame);
}
