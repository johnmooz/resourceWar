import {BDD} from './bdd.js';
// Coûts, PV des véhicules, énergie, rôles et textes : repris du classeur. Ici : ce que le classeur ne chiffre pas.
export const FACTIONS={C:{id:'C',name:'La Coalition Atlantique',short:'Coalition',col:'#38bdf8',info:'Humains • Technologie fiable et blindés polyvalents'},P:{id:'P',name:"Le Pacte d'Acier",short:'Pacte',col:'#ef4444',info:'Robots • Force brute et blindage épais'},L:{id:'L',name:'La Légion des Sables',short:'Légion',col:'#eab308',info:'Créatures • Nuées, embuscades et vers géants'}};
export const COLORS=[['Bleu','#3b8cff'],['Rouge','#e8402f'],['Vert','#3fbf4a'],['Or','#f2b21c'],['Violet','#a456e8'],['Cyan','#22c7c7'],['Orange','#f47a1f'],['Rose','#f06fb0']];
// emprise au sol : demi-longueur et demi-largeur en cases, mesurées sur les modèles (tools/realiste/emprise.py)
const EMP={"abrams":[0.76,0.35],"humvee":[0.49,0.25],"bradley":[0.64,0.32],"stryker":[0.59,0.29],"paladin":[0.6,0.32],"patriot":[0.67,0.22],"logistique":[0.68,0.23],"pont":[0.71,0.31],"collecteurC":[0.68,0.35],"qgmC":[1.06,0.29],"rqx":[0.53,0.72],"apache":[1.0,0.31],"f22":[0.98,0.7],"c130":[1.16,1.03],"b2":[0.7,1.65],"vedette":[0.91,0.24],"debarquement":[0.97,0.34],"aegis":[1.3,0.19],"smattaque":[1.39,0.14],"nimitz":[2.1,0.56],"buggy":[0.49,0.28],"goliath":[0.7,0.32],"mammouth":[0.8,0.41],"kirovsol":[0.67,0.34],"apocalypse":[0.63,0.32],"flak":[0.64,0.32],"atelier":[0.63,0.34],"foreuse":[0.94,0.33],"collecteurP":[0.68,0.35],"qgmP":[1.0,0.39],"guepe":[0.64,0.67],"hind":[1.12,0.39],"mig":[0.98,0.51],"kirov":[1.58,0.6],"largage":[0.93,0.64],"hydro":[0.87,0.43],"bargel":[0.74,0.36],"destroyer":[1.3,0.18],"typhon":[1.39,0.17],"dreadnought":[1.84,0.31],"skiff":[0.57,0.32],"chenille":[0.69,0.32],"broyeur":[0.7,0.35],"harponneur":[0.7,0.28],"mortier":[0.67,0.34],"solair":[0.7,0.28],"charogne":[0.7,0.28],"excavatrice":[0.52,0.29],"collecteurL":[0.68,0.35],"qgmL":[0.98,0.37],"faucon":[0.47,0.86],"guepeacide":[0.62,0.79],"tempete":[0.74,0.44],"sirocco":[1.0,0.79],"leviathan":[1.07,0.78],"skiffp":[0.87,0.38],"barged":[0.78,0.32],"corvette":[1.19,0.17],"vermarin":[1.24,0.17],"kraken":[1.16,0.96]};
const SPD={'Très élevée':3.7,'Élevée':2.9,'Moyenne':2.15,'Faible':1.55,'Très faible':1.1};
export const B=BDD.B;Object.assign(B,{pilier:{name:'Pilier électrique',cat:'Défense passive',cost:150,pw:-5,info:'Posez un premier pilier, puis un second dans le même alignement (jusqu’à 7 cases) : trois lignes électriques les relient. Rouges, elles électrocutent tout ennemi qui s’approche. Noires, le courant manque : la barrière ne fait plus que gêner le passage.'},porte:{name:'Porte automatique',cat:'Défense passive',cost:400,pw:0,info:'Occupe 3 cases sur 1. S’ouvre pour votre équipe et reste fermée pour l’ennemi. Se pose sur un terrain libre ou par-dessus un mur ou une barrière électrique à vous. Touche Réparer (R) pendant la pose pour la tourner.'},fil:{name:'Lignes électriques',cat:'Défense passive',cost:40,pw:0,info:'Trois lignes tendues entre deux piliers. Rouges : sous tension. Noires : énergie insuffisante.'}});Object.assign(B,{satellite:{name:'Station satellite',cat:'Arme spéciale',cost:5000,pw:-150,info:'Lance un satellite d’observation. Après 3 minutes de compte à rebours, toute la carte est dévoilée, tant que la station est debout et alimentée.',unlock:'Vision de toute la carte'},canonlaser:{name:'Canon laser orbital',cat:'Arme spéciale',cost:4500,pw:-200,info:'Un rayon tombé du ciel détruit un bâtiment ennemi en un seul coup, quel que soit son état. Se recharge en 4 minutes.',unlock:'Tir laser sur un bâtiment'},teleporteur:{name:'Téléporteur',cat:'Arme spéciale',cost:3500,pw:-120,info:'Transporte instantanément un de vos véhicules terrestres d’un endroit à un autre de la carte. Se recharge en 2 minutes.',unlock:'Téléportation d’un véhicule'}});Object.assign(B,{chimie:{name:'Usine chimique',cat:'Évolution',cost:2500,pw:-60,info:'Fait évoluer vos bâtiments et tourelles en version chimique : l’acide ronge les blindages et laisse des flaques toxiques.',unlock:'Évolutions chimiques'},optique:{name:'Laboratoire laser',cat:'Évolution',cost:2400,pw:-90,info:'Évolutions laser : rayon instantané, précis et de longue portée, efficace contre les avions.',unlock:'Évolutions laser'},pyro:{name:'Fonderie incendiaire',cat:'Évolution',cost:2200,pw:-50,info:'Évolutions incendiaires : lance-flammes à courte portée, ravageur contre l’infanterie et les bâtiments ; la cible continue de brûler.',unlock:'Évolutions incendiaires'},cryo:{name:'Centre cryogénique',cat:'Évolution',cost:2300,pw:-80,info:'Évolutions cryogéniques : ralentissent la cible, puis la gèlent sur place.',unlock:'Évolutions cryogéniques'},arsenal:{name:'Arsenal explosif',cat:'Évolution',cost:2400,pw:-40,info:'Évolutions explosives : gros dégâts de zone, tir en cloche, longue portée.',unlock:'Évolutions explosives'}});const bs={ // l,h : emprise ; hp ; req (clés)
qg:{s:4,hp:4500,req:[],sight:11},centrale:{s:3,hp:1000,req:['qg']},centrale2:{s:4,hp:1600,req:['centrale','usine']},raffinerie:{s:4,hp:2200,req:['centrale'],sight:7},silo:{s:2,hp:700,req:['raffinerie']},
caserne:{s:3,hp:1500,req:['centrale']},usine:{s:4,hp:2400,req:['raffinerie','caserne']},radar:{s:3,hp:1500,req:['raffinerie','caserne'],sight:11},reparation:{s:3,hp:1300,req:['usine']},aerodrome:{s:4,hp:1800,req:['usine','radar']},
naval:{s:4,hp:2000,req:['raffinerie','radar']},labo:{s:4,hp:1800,req:['usine','radar']},mur:{s:1,hp:700,req:['qg'],def:1,wall:1},pilier:{s:1,hp:900,req:['centrale'],def:1,wall:1},fil:{s:1,hp:260,req:['centrale'],def:1,wall:1,hid:1},porte:{s:3,lx:3,ly:1,hp:1500,req:['caserne'],def:1,wall:1},bunker:{s:2,hp:1400,req:['caserne'],def:1,cap:4,sight:8},
mitrailleuse:{s:1,hp:800,req:['caserne'],def:1,sight:8,w:[{t:'bullet',d:20,r:6.5,c:.22,g:1,a:0}]},
canon:{s:1,hp:1200,req:['usine'],def:1,sight:9,w:[{t:'cannon',d:210,r:8,c:1.7,p:'shell',g:1}]},
dca:{s:1,hp:1000,req:['radar'],def:1,sight:11,w:[{t:'sam',d:170,r:11,c:1.2,p:'missile',a:1,s:.6}]},
tesla:{s:1,hp:1400,req:['labo'],def:1,sight:9,w:[{t:'tesla',d:420,r:8,c:2.4,p:'tesla',g:1,chain:3}]},
detecteur:{s:1,hp:700,req:['radar'],def:1,sight:14,det:13},depot:{s:3,hp:1200,req:['usine'],sight:8},bouclier:{s:3,hp:1500,req:['labo'],def:1,sight:8},superarme:{s:4,hp:2600,req:['labo','centrale2'],def:1,max:1,sight:8},
chimie:{s:4,hp:1700,req:['labo','raffinerie'],sight:7},optique:{s:3,hp:1400,req:['labo','radar']},pyro:{s:3,hp:1600,req:['labo','raffinerie']},cryo:{s:3,hp:1400,req:['labo','centrale2']},arsenal:{s:3,hp:1600,req:['labo','reparation']},satellite:{s:3,hp:1500,req:['labo','radar'],max:1,sight:10},canonlaser:{s:4,hp:2400,req:['labo','centrale2'],def:1,max:1,sight:8},teleporteur:{s:3,hp:1500,req:['labo','reparation'],max:1}};
for(const k in B){Object.assign(B[k],{id:k,sight:6,arm:'build',isB:1},bs[k]);B[k].time=Math.max(2.5,B[k].cost/75)}
B.caserne.names={C:'Caserne',P:'Usine à Droïdes',L:'Nid'};B.tesla.names={C:'Obélisque',P:'Bobine Tesla',L:'Tour Acide'};B.superarme.names={C:'Silo Nucléaire',P:'Canon Ionique',L:'Ruche'};
for(const f of'CPL')(B.reparation.names??={})[f]='Centre de Réparation';B.reparation.unlock='Réparation des véhicules et droïdes, Quartier Général Mobile';B.qg.info='Centre vital de la base. Permet de construire les bâtiments. Peut se replier en véhicule pour s’installer ailleurs.';B.qg.names={C:'Quartier Général',P:'Quartier Général',L:'Quartier Général'};
export const dims=(k,r)=>{const d=B[k];return d.lx?(r?[d.ly,d.lx]:[d.lx,d.ly]):[d.s,d.s]};
export const bname=(k,f)=>B[k].names?.[f]||B[k].name.split(' / ')[0].replace(/ \(.*\)/,'');
export const U=BDD.U;
const W=(t,d,r,c,o={})=>({t,d,r,c,g:1,a:0,...o});
const us={
fusilier:{hp:160,sp:1.5,w:[W('bullet',16,5,.5,{a:1})],entrench:1},
antichar:{hp:120,sp:1.2,w:[W('rocket',112,6.5,2.2,{a:1,p:'rocket'})]},
medecin:{hp:120,sp:1.55,heal:{inf:1,r:4,n:14}},
sapeur:{hp:140,sp:1.4,w:[W('bullet',10,4,.6)],ab:'mine',capx:4,defuse:3},
commando:{hp:280,sp:1.7,max:1,req:['labo'],w:[W('snipe',400,8,1.3,{only:'inf'})],c4:1500,camo:1,sight:10,arm:'inf'},
droide:{hp:180,sp:1.4,robot:1,w:[W('bullet',15,5,.5,{a:1})]},
araignee:{hp:100,sp:3,robot:1,kami:{d:360,s:1.6},ab:'boom'},
bouclierd:{hp:380,sp:1.35,robot:1,w:[W('bullet',10,4.5,.5)],aegis:1},
marcheur:{hp:600,sp:1.05,robot:1,arm:'light',crush:1,big:1,w:[W('cannon',90,6.5,1.5,{p:'plasma'})]},
purge:{hp:950,sp:1.15,robot:1,arm:'light',big:1,req:['labo'],w:[W('tesla',150,5.5,1.9,{p:'tesla',chain:3,stun:1.6})]},
larve:{hp:85,sp:2.9,w:[W('melee',22,.9,.55,{slow:1})]},
cracheur:{hp:190,sp:1.4,w:[W('acid',40,6,1.6,{p:'acid',cor:1,a:1})]},
ver:{hp:380,sp:1.7,big:1,burrow:1,ab:'burrow',w:[W('melee',130,1.2,1.2)]},
scorpion:{hp:760,sp:1.35,arm:'light',big:1,bres:.45,crush:1,w:[W('crush',170,1.4,1.4)]},
grandver:{hp:2800,sp:1.25,arm:'heavy',max:1,big:1,burrow:1,auto:1,req:['labo'],ab:'burrow',w:[W('crush',420,1.8,2.6,{swallow:1})],sight:8},
humvee:{w:[W('bullet',14,6,.3,{a:1,mark:1})],det:8,sight:11},
bradley:{cap:6,w:[W('bullet',50,6,.6,{a:1}),W('rocket',90,7,3.2,{p:'rocket'})]},
abrams:{arm:'heavy',crush:1,rres:.75,w:[W('cannon',190,7,1.6,{p:'shell'})]},
stryker:{w:[W('rocket',82,7.5,2.4,{p:'rocket',n:3})]},
paladin:{req:['radar'],w:[W('he',230,14,3.8,{p:'arc',s:1.7,min:3.5})]},
patriot:{req:['radar'],w:[W('sam',120,11.5,1.4,{p:'missile',a:1,g:0,s:.7})],det:0,sight:11},
logistique:{heal:{veh:1,r:4,n:32}},
pont:{ab:'bridge',crush:1},
buggy:{ab:'boost',w:[W('bullet',18,5.5,.3,{a:1})],sight:10},
goliath:{cap:10,crush:1,crushw:1,arm:'heavy',w:[W('bullet',14,5,.35,{a:1})]},
mammouth:{arm:'heavy',crush:1,big:2,regen:6,w:[W('cannon',165,7,1.9,{p:'shell',n:2}),W('rocket',60,8,2.6,{p:'rocket',a:1,g:0,n:2})]},
kirovsol:{arm:'heavy',crush:1,w:[W('cannon',240,6.5,2.4,{p:'plasma'})]},
apocalypse:{req:['radar'],w:[W('he',74,13,7,{p:'arcr',s:1.4,n:9,min:3.5,sc:1.8})]},
flak:{req:['radar'],w:[W('sam',42,9,.45,{p:'flak',a:1,g:0,s:1.3})],sight:10},
atelier:{heal:{veh:1,robot:1,r:4,n:36}},
foreuse:{arm:'heavy',crush:1,crushw:1,big:1,w:[W('drill',210,1.4,.8)]},
skiff:{w:[W('bullet',13,5.5,.28,{a:1})],sight:10,sand:1.2,hover:1},
chenille:{cap:8,camo:1},
broyeur:{arm:'heavy',crush:1,rough:1.3,w:[W('cannon',150,6.8,1.6,{p:'shell',s:.7})]},
harponneur:{w:[W('cannon',150,7,2.8,{p:'harpoon',root:2})]},
mortier:{req:['radar'],w:[W('acid',120,12.5,4,{p:'arca',s:1.6,min:3,pool:1,cor:1})]},
solair:{req:['radar'],camo:1,w:[W('sam',115,10.5,1.3,{p:'missile',a:1,g:0,s:.5})],sight:10},
charogne:{heal:{veh:1,r:4,n:26},scav:1},
excavatrice:{ab:'trench',crush:1},
rqx:{det:11,sight:13,hoverfly:1},
apache:{hoverfly:1,ammo:10,w:[W('rocket',110,7,1.1,{p:'rocket',vinf:3})]},
f22:{ammo:6,stealthair:1,w:[W('sam',190,7.5,.7,{p:'missile',a:1,g:0}),W('bullet',60,6,.5)]},
c130:{cap:10,vw:5},
b2:{ammo:10,stealthair:1,w:[W('bomb',420,1.6,.13,{p:'bomb',s:1.9})]},
guepe:{hoverfly:1,sight:12,w:[W('bullet',10,5,.25,{a:1})]},
hind:{hoverfly:1,ammo:16,w:[W('rocket',88,6,.7,{p:'rocket',s:.9,vinf:2.5})]},
mig:{ammo:6,w:[W('sam',175,7,.6,{p:'plasma',a:1,g:0,slow:1}),W('bullet',55,6,.5)]},
kirov:{hoverfly:1,w:[W('bomb',330,1.2,1.1,{p:'bomb',s:1.7})]},
largage:{cap:8,hoverfly:1,pre:['droide',4]},
faucon:{hoverfly:1,sight:12,camoair:1},
guepeacide:{hoverfly:1,ammo:14,w:[W('acid',70,5.5,.7,{p:'acid',cor:1})]},
tempete:{ammo:6,aajam:1,w:[W('sam',165,7,.6,{p:'missile',a:1,g:0}),W('bullet',55,6,.5)]},
sirocco:{cap:10,pre:['larve',6]},
leviathan:{hoverfly:1,w:[W('bomb',300,1.2,1.9,{p:'cocoon',s:1.6,spawn:'larve'})]},
vedette:{det:8,sight:9,w:[W('torp',110,6.5,2,{p:'torp',shipOnly:1}),W('bullet',22,6,.4,{a:1})]},
debarquement:{cap:12,vw:2.4,amph:1},
aegis:{w:[W('sam',150,12,1.1,{p:'missile',a:1,g:0,s:.7}),W('cannon',95,8,1.8,{p:'shell'})],sight:11},
smattaque:{sub:1,det:6,w:[W('torp',300,7.5,3,{p:'torp',shipOnly:1})]},
nimitz:{big:3,sight:12,w:[W('rocket',95,17,2.6,{p:'drone',n:4,a:1})]},
hydro:{amph:1,w:[W('bullet',26,6,.35,{a:1}),W('he',60,6.5,2,{p:'shell',s:.9})]},
bargel:{cap:14,vw:2.8},
destroyer:{w:[W('sam',48,9,.4,{p:'flak',a:1,g:0,s:1.3}),W('cannon',120,8.5,1.9,{p:'shell',n:2})],sight:10},
typhon:{sub:1,det:6,w:[W('torp',190,7.5,3.6,{p:'torp',n:2,shipOnly:1})]},
dreadnought:{big:3,sight:10,w:[W('he',260,17,4.6,{p:'arc',s:1.8,n:2,sc:1.2})]},
skiffp:{amph:1,w:[W('bullet',24,5.5,.35,{a:1})]},
barged:{cap:10,vw:2.5,camo:1},
corvette:{w:[W('acid',120,8,1.7,{p:'acid',cor:1})]},
vermarin:{sub:1,det:5,w:[W('crush',330,1.8,1.9,{shipOnly:1})]},
kraken:{big:3,w:[W('crush',360,3.4,1.8,{root:2,p:'tent'}),W('he',120,8,2.6,{p:'arca',s:1.4})]}};
for(const f of 'CPL'){U['collecteur'+f]={name:{C:'Collecteur',P:'Collecteur Blindé',L:'Collecteur des Dunes'}[f],f,cls:'veh',cost:1000,role:'Récolte',hp:1200,mob:'Moyenne',info:'Récolte le minerai et le livre à la raffinerie. Un collecteur est offert avec chaque raffinerie.'};us['collecteur'+f]={arm:'heavy',harv:1,crush:1,req:['raffinerie']}}
for(const f of 'CPL'){U['ing'+f]={name:{C:'Ingénieur',P:'Droïde Ingénieur',L:'Parasite'}[f],f,cls:'inf',cost:500,role:'Capture de bâtiments',info:'Capture un bâtiment ennemi en 3 secondes, puis disparaît. Le bâtiment volé donne accès aux unités de sa faction : caserne, usine, aérodrome, chantier naval. Un QG volé permet de construire la super-arme adverse. Non armé et fragile.'};us['ing'+f]={hp:f=='P'?140:110,sp:f=='L'?1.8:1.35,eng:1,capx:3,...(f=='P'?{robot:1}:{})}}
for(const f of 'CPL'){U['qgm'+f]={name:'Quartier Général Mobile',f,cls:'veh',cost:3000,role:'Commandement mobile',hp:{C:2600,P:3200,L:2300}[f],mob:f=='L'?'Moyenne':'Faible',info:'Se déploie en Quartier Général sur un terrain dégagé de 4 × 4 cases, même loin de la base. Le Quartier Général peut ensuite se replier pour repartir. Non armé : à escorter.'};us['qgm'+f]={arm:'heavy',crush:1,big:2,ab:'deploy',mcv:1,req:['reparation'],sight:9}}
const DR={'inf':['caserne'],'veh':['usine'],'air':['aerodrome'],'nav':['naval']};
for(const k in U){const u=U[k],s=us[k]||{};u.id=k;u.arm={inf:'inf',veh:'light',air:'air',nav:'ship'}[u.cls];u.sight=8;Object.assign(u,s);
 u.sp=s.sp??SPD[u.mob]*(u.cls=='air'?(u.hoverfly?1.35:2.1):1);
 u.req=[...DR[u.cls],...(s.req||[])];if(u.reqt){if(/Radar/.test(u.reqt))u.req.push('radar');if(/Centre Tech/.test(u.reqt))u.req.push('labo')}u.req=[...new Set(u.req)];
 u.mv=u.cls=='air'?'air':u.cls=='nav'?(u.amph?'amph':'naval'):'land';u.time=Math.max(3,u.cost/65);
 u.rad=u.cls=='inf'?(u.big?.36:.2):u.cls=='nav'?({vedette:.7,hydro:.7,skiffp:.7}[k]||(u.big?1.5:1)):u.mcv?.78:u.big==2?.62:.5;if(k=='grandver')u.rad=.7;if(k=='araignee'||k=='larve')u.rad=.22;
 [u.hl,u.hw]=EMP[k]||(u.cls=='inf'?({marcheur:[.45,.42],purge:[.42,.42],scorpion:[.62,.45],ver:[.45,.45],grandver:[.8,.8],larve:[.42,.36],araignee:[.4,.4],cracheur:[.42,.4]}[k]||[.3,.3]):[.6,.4])}
export const FACT={inf:'caserne',veh:'usine',air:'aerodrome',nav:'naval'};export const canCap=b=>b.kind=='b'&&!b.d.wall&&!(b.d.def&&b.d.s<3);
export const TABS=[['bat','Bâtiments',['qg','centrale','raffinerie','silo','caserne','usine','radar','reparation','aerodrome','naval','labo','centrale2','depot','chimie','optique','pyro','cryo','arsenal','satellite','teleporteur']],['def','Défenses',['mur','pilier','porte','bunker','mitrailleuse','canon','dca','detecteur','tesla','bouclier','superarme','canonlaser']],['inf','Infanterie'],['veh','Véhicules'],['air','Aviation'],['nav','Marine']];
export const unitsOf=(f,c)=>Object.keys(U).filter(k=>U[k].f==f&&U[k].cls==c&&!U[k].hid).sort((a,b)=>(!!U[b].harv)-(!!U[a].harv));
export const MULT={bullet:{inf:1,light:.55,heavy:.22,build:.2,air:.6,ship:.25},snipe:{inf:1,light:.05,heavy:.02,build:.02,air:0,ship:.02},cannon:{inf:.45,light:1,heavy:1,build:.75,air:.6,ship:.9},rocket:{inf:.3,light:1.1,heavy:1.15,build:.7,air:1,ship:1},he:{inf:1,light:.7,heavy:.55,build:1.15,air:0,ship:.8},acid:{inf:.8,light:1,heavy:.95,build:.5,air:1,ship:1},tesla:{inf:1.2,light:1,heavy:1,build:.7,air:1,ship:1},melee:{inf:1.1,light:.8,heavy:.6,build:.55,air:0,ship:.7},crush:{inf:1,light:1.1,heavy:.9,build:1.35,air:0,ship:1},drill:{inf:.5,light:.7,heavy:.6,build:2,air:0,ship:.3},sam:{inf:.3,light:.3,heavy:.3,build:.3,air:1,ship:.3},torp:{inf:0,light:0,heavy:0,build:.8,air:0,ship:1},bomb:{inf:.9,light:.9,heavy:.75,build:1.5,air:0,ship:1.1},nuke:{inf:1,light:1,heavy:.9,build:1,air:.5,ship:1},
laser:{inf:.9,light:1.05,heavy:1,build:.6,air:1.15,ship:1},feu:{inf:1.5,light:.95,heavy:.55,build:1.25,air:.75,ship:.8},gel:{inf:.9,light:.85,heavy:.65,build:.35,air:.9,ship:.75},expl:{inf:1,light:.95,heavy:.8,build:1.15,air:.9,ship:.95}};
// ---------- niveau de technologie (1 à 10) : à partir de quel niveau chaque élément est constructible
const TL={qg:1,centrale:1,raffinerie:1,silo:1,caserne:1,mur:1,mitrailleuse:1,bunker:2,usine:2,canon:3,porte:3,pilier:3,fil:3,radar:3,reparation:4,depot:4,dca:4,detecteur:5,aerodrome:5,naval:5,labo:7,centrale2:6,tesla:7,bouclier:8,chimie:8,optique:9,pyro:9,cryo:9,arsenal:9,satellite:9,teleporteur:9,superarme:10,canonlaser:10,
fusilier:1,sapeur:2,antichar:1,medecin:2,commando:8,ing:1,droide:1,araignee:2,bouclierd:1,marcheur:3,purge:8,larve:1,cracheur:1,ver:2,scorpion:3,grandver:8,
collecteur:2,humvee:2,bradley:3,abrams:4,stryker:3,paladin:5,patriot:4,logistique:3,pont:4,qgm:6,buggy:2,goliath:3,mammouth:5,kirovsol:4,apocalypse:5,flak:4,atelier:3,foreuse:3,skiff:2,chenille:3,broyeur:4,harponneur:3,mortier:5,solair:4,charogne:3,excavatrice:4,
rqx:5,apache:5,f22:6,c130:6,b2:8,guepe:5,hind:5,mig:6,kirov:8,largage:6,faucon:5,guepeacide:5,tempete:6,sirocco:6,leviathan:8,
vedette:5,debarquement:5,aegis:6,smattaque:7,nimitz:8,hydro:5,bargel:5,destroyer:6,typhon:7,dreadnought:8,skiffp:5,barged:5,corvette:6,vermarin:7,kraken:8};
for(const k in B)B[k].tl=TL[k]??1;for(const k in U)U[k].tl=TL[k]??TL[k.slice(0,-1)]??1;
export const TECH=['','Les bases : énergie, récolte, caserne, premiers soldats','Usine, véhicules légers, bunker','Radar, canons, portes, blindés légers','Chars, défense antiaérienne, réparation','Aérodrome, chantier naval, artillerie','Centrale avancée, avions, destroyers, QG mobile','Centre technique, tour tesla, sous-marins','Usine chimique, bouclier, unités d’élite','Laser, flammes, glace, explosifs, satellite, téléporteur','Tout, y compris la super-arme et le canon laser'];
// ---------- évolutions
export const EVO={chim:{id:'chim',n:'chimique',lab:'chimie',col:'#a6e81c',t:'acid',d:'L’acide ronge les blindages et laisse des flaques toxiques.'},laser:{id:'laser',n:'laser',lab:'optique',col:'#5fe4ff',t:'laser',d:'Rayon instantané, précis, à longue portée.'},feu:{id:'feu',n:'incendiaire',lab:'pyro',col:'#ff7a22',t:'feu',d:'Flammes à courte portée ; la cible continue de brûler.'},glace:{id:'glace',n:'cryogénique',lab:'cryo',col:'#bfe6ff',t:'gel',d:'Ralentit la cible, puis la gèle sur place.'},expl:{id:'expl',n:'explosif',lab:'arsenal',col:'#ffc21a',t:'expl',d:'Dégâts de zone, tir en cloche.'}};
export const EVOT={acid:'chim',laser:'laser',feu:'feu',gel:'glace',expl:'expl'};
export const EVOB={caserne:{c:1200,t:25},usine:{c:1800,t:35},aerodrome:{c:1800,t:35},naval:{c:1800,t:35},mitrailleuse:{c:300,t:10},canon:{c:450,t:12},dca:{c:400,t:12},tesla:{c:700,t:15},superarme:{c:2500,t:45}};
const NEV={C:{inf:['fusilier',{chim:'Soldat NBC',laser:'Tireur laser',feu:'Lance-flammes',glace:'Cryo-soldat',expl:'Grenadier'}],veh:['abrams',{chim:'Abrams Vitriol',laser:'Abrams Photon',feu:'Abrams Dragon',glace:'Abrams Blizzard',expl:'Abrams Démolition'}],air:['apache',{chim:'Apache Vitriol',laser:'Apache Photon',feu:'Apache Napalm',glace:'Apache Blizzard',expl:'Apache Démolition'}],nav:['aegis',{chim:'Frégate Vitriol',laser:'Frégate Photon',feu:'Frégate Dragon',glace:'Frégate Blizzard',expl:'Frégate Bombarde'}]},
P:{inf:['droide',{chim:'Droïde Toxique',laser:'Droïde Laser',feu:'Droïde Incendiaire',glace:'Droïde Cryo',expl:'Droïde Mortier'}],veh:['kirovsol',{chim:'Destructeur Corrosif',laser:'Destructeur Laser',feu:'Destructeur Fournaise',glace:'Destructeur Permafrost',expl:'Destructeur Séisme'}],air:['hind',{chim:'Hind Corrosif',laser:'Hind Laser',feu:'Hind Fournaise',glace:'Hind Permafrost',expl:'Hind Séisme'}],nav:['destroyer',{chim:'Destroyer Corrosif',laser:'Destroyer Laser',feu:'Destroyer Fournaise',glace:'Destroyer Brise-glace',expl:'Destroyer Séisme'}]},
L:{inf:['cracheur',{chim:'Cracheur de Peste',laser:'Cracheur Solaire',feu:'Cracheur de Feu',glace:'Cracheur de Givre',expl:'Cracheur Volcanique'}],veh:['broyeur',{chim:'Broyeur Pestilent',laser:'Broyeur Solaire',feu:'Broyeur Ardent',glace:'Broyeur de Givre',expl:'Broyeur Volcanique'}],air:['guepeacide',{chim:'Guêpe Pestilente',laser:'Guêpe Solaire',feu:'Guêpe Ardente',glace:'Guêpe de Givre',expl:'Guêpe Volcanique'}],nav:['corvette',{chim:'Corvette Pestilente',laser:'Corvette Solaire',feu:'Corvette Ardente',glace:'Corvette de Givre',expl:'Corvette Volcanique'}]}};
// arme d'un élément : m = puissance, r = portée de base ; a = vise les avions, g = vise le sol
const arme=(el,m,r,a=1,g=1)=>({chim:{t:'acid',d:36*m,r,c:1.35,p:'acid',cor:1,pool:1,pr:.7+m*.12,pt:5},laser:{t:'laser',d:42*m,r:r+1.5,c:1.05,p:'laser'},feu:{t:'feu',d:8.5*m,r:Math.max(3.2,r-1.8),c:.14,p:'flamme',burn:4*m,s2:.9},glace:{t:'gel',d:11*m,r:r-.4,c:.34,p:'givre',gel:.11+.02*m,s2:.7},expl:{t:'expl',d:76*m,r:r+1.5,c:2.3,p:'arc',s:1+m*.12,min:a&&!g?0:1}})[el];
export const evoWeapon=(el,m,r,a,g)=>({g,a,...arme(el,m,r,a,g)});
const PUI={inf:[1,5],veh:[3.6,7],air:[2.5,6],nav:[3.3,8.5]};
for(const f of'CPL')for(const c of['inf','veh','air','nav']){const[b,N]=NEV[f][c],o=U[b],[m,r]=PUI[c];for(const el in EVO){const k=b+'~'+el,E=EVO[el];const w=evoWeapon(el,m,r,c=='veh'||el=='expl'||el=='feu'&&c!='air'?0:1,1);if(c=='air'&&el=='expl'){w.p='rocket';w.min=0}U[k]={...o,id:k,name:N[el],base:b,el,tl:E.lab=='chimie'?8:9,req:[FACT[c]],cost:c=='inf'?380:Math.round(o.cost*1.3/50)*50,hp:c=='inf'?250:Math.round(o.hp*1.12/10)*10,w:[w],info:`Version ${E.n}. ${E.d} Demande ${{inf:'une caserne',veh:'une usine',air:'un aérodrome',nav:'un chantier naval'}[c]} ayant reçu l’évolution ${E.n}.`,role:'Évolution '+E.n,entrench:0,ammo:o.ammo?o.ammo*(el=='feu'?7:el=='glace'?3:1):0};U[k].time=Math.max(4,U[k].cost/65)}}
export const spr=k=>k.replace(/~[a-z]+/,'');
// définition d'un bâtiment évolué
const EB={};export function defB(k,el){if(!el)return B[k];const id=k+'~'+el;if(EB[id])return EB[id];const d=B[k],E=EVO[el],o={...d,evo:el,cost:d.cost+(EVOB[k]?.c||0),hp:d.hp};if(d.w){const w=d.w[0],a=w.a||0,g=w.g||0,m={mitrailleuse:2.1,canon:3.4,dca:3.4,tesla:4.6}[k];o.w=[{...evoWeapon(el,m,w.r,a,g),min:0}];if(k=='dca'&&el=='expl')o.w[0].p='missile'}return EB[id]=o}
export const evoAdj=(k,el)=>{const n=EVO[el].n,fem=['caserne','usine','mitrailleuse','tesla','superarme','dca'].includes(k);return fem&&el=='expl'?'explosive':n};
export const ename=(e,f)=>bname(e.k,f??e.f)+(e.evo?' '+evoAdj(e.k,e.evo):'');
// ---------- armes spéciales : b = bâtiment qui les donne, T = recharge en secondes, c = champ de charge du bâtiment
export const SP={recon:{b:'aerodrome',T:75,c:'cr',tl:5,n:'Avion de reconnaissance',ic:{C:'u_rqx',P:'u_mig',L:'u_faucon'},d:'Un avion part de l’aérodrome, tourne au-dessus de la zone choisie et la dévoile. Il peut être abattu en vol.',aide:'Reconnaissance : cliquez sur la zone à dévoiler.'},
para:{b:'aerodrome',T:180,c:'cp',tl:6,n:'Parachutage',ic:{C:'u_c130',P:'u_largage',L:'u_sirocco'},d:'Un avion largue 8 soldats en parachute à l’endroit choisi. S’il est abattu avant, les soldats sont perdus.',aide:'Parachutage : cliquez sur l’endroit où larguer les soldats.'},
satellite:{b:'satellite',T:180,c:'charge',auto:1,n:'Vision satellite',d:'À la fin du compte à rebours, toute la carte est dévoilée tant que la station est debout et alimentée.'},
tele:{b:'teleporteur',T:120,c:'charge',n:'Téléportation',d:'Choisissez un de vos véhicules terrestres, puis l’endroit déjà exploré où l’envoyer.',aide:'Téléportation : cliquez sur le véhicule à envoyer.'},
laser:{b:'canonlaser',T:240,c:'charge',n:'Tir laser orbital',d:'Détruit un bâtiment ennemi en un seul coup.',aide:'Tir laser : cliquez sur le bâtiment ennemi à détruire.'},
super:{b:'superarme',T:240,c:'charge',n:'Super-arme',d:'Frappe dévastatrice sur la zone choisie.',aide:'Super-arme : cliquez sur la zone à frapper.'}};
export const CHT={superarme:SP.super.T,satellite:SP.satellite.T,teleporteur:SP.tele.T,canonlaser:SP.laser.T};
// avions des missions aériennes : non constructibles, non commandables
for(const[f,r,t,S]of[['C','rqx','c130',['fusilier','fusilier','fusilier','antichar','fusilier','fusilier','antichar','fusilier']],['P','mig','largage',['droide','droide','bouclierd','droide','droide','bouclierd','droide','droide']],['L','faucon','sirocco',['larve','larve','cracheur','larve','larve','cracheur','larve','larve']]]){const X=(b,m,o)=>{const k=b+'~'+m;U[k]={...U[b],id:k,base:b,hid:1,ab:null,w:null,ammo:0,cap:0,pre:null,det:0,camoair:0,stealthair:0,hoverfly:b=='largage'?1:0,cost:0,...o}};
X(r,'rec',{f,name:'Avion de reconnaissance',hp:520,sp:6.2,sight:14,info:'Dévoile la zone survolée, puis rentre.'});X(t,'par',{f,name:'Avion de parachutage',hp:1500,sp:4.6,sight:9,sol:S,info:'Largue des soldats, puis rentre.'})}
