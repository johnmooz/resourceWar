// Généré depuis Resource_War_BDD-v4.xlsx
export const BDD={
"B": {
"qg": {
"name": "QG / Chantier de Construction",
"cat": "Base & Commandement",
"cost": 2000,
"req": "Aucun (Base de départ)",
"pw": 0,
"unlock": "Centrale Électrique, Raffinerie, Caserne, Silo à Ressources",
"info": "Centre vital de la base. Permet de déployer les bâtiments de base."
},
"centrale": {
"name": "Centrale Électrique",
"cat": "Énergie",
"cost": 500,
"req": "QG / Chantier",
"pw": 100,
"unlock": "Raffinerie, Caserne, Tourelle Mitrailleuse",
"info": "Produit +100 d'énergie (valeur positive). Indispensable pour alimenter la base."
},
"centrale2": {
"name": "Centrale Électrique Avancée",
"cat": "Énergie",
"cost": 1200,
"req": "Centrale + Usine d'Armement",
"pw": 250,
"unlock": "Alimente les défenses lourdes et super-armes",
"info": "Produit +250 d'énergie (solaire/nucléaire/géothermique selon la faction)."
},
"raffinerie": {
"name": "Raffinerie de Ressources",
"cat": "Économie",
"cost": 1500,
"req": "Centrale Électrique",
"pw": -30,
"unlock": "Usine d'Armement, Silo à Ressources, Collecteur (inclus)",
"info": "Transforme le minerai/ressources en crédits. Livré avec un véhicule collecteur."
},
"silo": {
"name": "Silo à Ressources",
"cat": "Économie",
"cost": 300,
"req": "Raffinerie de Ressources",
"pw": -5,
"unlock": "Augmente la capacité de stockage (+2 000 cr.)",
"info": "Permet d'accumuler davantage de crédits sans bloquer la récolte."
},
"caserne": {
"name": "Caserne / Nid / Usine à Droïdes",
"cat": "Production Infanterie",
"cost": 600,
"req": "Centrale Électrique",
"pw": -20,
"unlock": "Fusilier / Droïde / Larve, Anti-Char / Araignée / Cracheur",
"info": "Bâtiment de production de l'infanterie de base et de soutien."
},
"usine": {
"name": "Usine d'Armement",
"cat": "Production Véhicules",
"cost": 1600,
"req": "Raffinerie + Caserne",
"pw": -50,
"unlock": "Reconnaissance, Transport, Char principal, Anti-blindés, Génie",
"info": "Permet la construction et la réparation légère des véhicules terrestres."
},
"radar": {
"name": "Centre de Commandement (Radar)",
"cat": "Renseignement / Tech",
"cost": 1000,
"req": "Raffinerie + Caserne",
"pw": -40,
"unlock": "Mini-carte active, Centre Technique, DCA, Artillerie",
"info": "Active la mini-carte tactique et débloque les unités avancées."
},
"reparation": {
"name": "Baie de Réparation",
"cat": "Soutien / Logistique",
"cost": 800,
"req": "Usine d'Armement",
"pw": -25,
"unlock": "Réparation rapide des véhicules & droïdes",
"info": "Soigne automatiquement les véhicules stationnés sur la plateforme."
},
"aerodrome": {
"name": "Aérodrome / Héliport",
"cat": "Production Aérienne",
"cost": 1400,
"req": "Usine d'Armement + Radar",
"pw": -45,
"unlock": "Chasseurs, Bombardiers, Hélicoptères, Drones",
"info": "Permet de produire, réarmer et réparer la flotte aérienne."
},
"naval": {
"name": "Chantier Naval",
"cat": "Production Navale",
"cost": 1500,
"req": "Raffinerie + Radar (côte)",
"pw": -45,
"unlock": "Vedettes, Frégates, Porte-avions, Sous-marins",
"info": "À construire au bord de l'eau pour déployer les unités maritimes."
},
"labo": {
"name": "Centre Technique / Laboratoire",
"cat": "Haute Technologie",
"cost": 2200,
"req": "Usine d'Armement + Radar",
"pw": -75,
"unlock": "Commando / Unité de Purge / Grand Ver, Super-armes",
"info": "Débloque les unités d'élite, améliorations et bâtiments finaux."
},
"mur": {
"name": "Mur / Barricade",
"cat": "Défense passive",
"cost": 100,
"req": "QG / Chantier",
"pw": 0,
"unlock": "Bloque l'infanterie et ralentit les chars",
"info": "Barrière physique peu coûteuse pour canaliser les attaques."
},
"bunker": {
"name": "Bunker / Casemate",
"cat": "Défense légère",
"cost": 350,
"req": "Caserne",
"pw": -5,
"unlock": "Poste fortifié pour 4 fantassins",
"info": "Protège l'infanterie qui tire depuis l'intérieur sans consommer beaucoup d'énergie."
},
"mitrailleuse": {
"name": "Tourelle Mitrailleuse",
"cat": "Défense anti-infanterie",
"cost": 400,
"req": "Caserne",
"pw": -15,
"unlock": "Protection périmétrique contre nuées/soldats",
"info": "Tir rapide très efficace contre les fantassins et véhicules légers."
},
"canon": {
"name": "Canon Anti-Char / Tourelle Lourde",
"cat": "Défense anti-blindés",
"cost": 800,
"req": "Usine d'Armement",
"pw": -30,
"unlock": "Défense efficace contre les chars principaux",
"info": "Cadence moyenne, gros dégâts perforants contre les blindages."
},
"dca": {
"name": "Tourelle DCA / Site SAM",
"cat": "Défense antiaérienne",
"cost": 750,
"req": "Centre de Commandement (Radar)",
"pw": -25,
"unlock": "Interception des avions et hélicoptères",
"info": "Tir longue portée exclusivement contre les cibles aériennes."
},
"tesla": {
"name": "Bobine Tesla / Obélisque / Tour Acide",
"cat": "Défense avancée",
"cost": 1400,
"req": "Centre Technique",
"pw": -65,
"unlock": "Défense ultime contre blindés et élites",
"info": "Arme défensive signature très puissante, mais gourmande en énergie."
},
"detecteur": {
"name": "Détecteur Furtif / Tour Radar",
"cat": "Soutien défensif",
"cost": 500,
"req": "Centre de Commandement (Radar)",
"pw": -20,
"unlock": "Révèle les unités camouflées et souterraines",
"info": "Indispensable contre les Commandos et Vers Fouisseurs."
},
"depot": {
"name": "Dépôt de Munitions / Avant-poste",
"cat": "Logistique",
"cost": 700,
"req": "Usine d'Armement",
"pw": -15,
"unlock": "Étend la zone de construction + ravitaillement",
"info": "Permet d'établir une base avancée près d'un gisement éloigné."
},
"bouclier": {
"name": "Générateur de Bouclier / Brouilleur",
"cat": "Défense stratégique",
"cost": 1800,
"req": "Centre Technique",
"pw": -80,
"unlock": "Protection de zone / camouflage de base",
"info": "Absorbe les tirs d'artillerie ou cache la base du radar ennemi."
},
"superarme": {
"name": "Super-Arme (Silo Nucléaire / Canon Ionique / Ruche)",
"cat": "Arme ultime",
"cost": 4000,
"req": "Centre Technique + Centrale Avancée",
"pw": -150,
"unlock": "Frappe stratégique de zone (1 max)",
"info": "Permet une frappe dévastatrice après un temps de recharge."
}
},
"U": {
"fusilier": {
"name": "Fusilier",
"f": "C",
"cls": "inf",
"cost": 100,
"role": "Infanterie de base",
"info": "Polyvalent et peu cher. Peut se retrancher (sacs de sable) pour augmenter sa défense contre les tirs légers."
},
"antichar": {
"name": "Soldat Anti-Char",
"f": "C",
"cls": "inf",
"cost": 250,
"role": "Soutien lourd",
"info": "Équipe un lance-roquettes guidé. Très efficace contre les blindés et l'aviation basse altitude, mais lent."
},
"medecin": {
"name": "Médecin de terrain",
"f": "C",
"cls": "inf",
"cost": 300,
"role": "Soutien",
"info": "Ne combat pas, mais soigne automatiquement l'infanterie humaine alliée dans un rayon proche."
},
"sapeur": {
"name": "Sapeur",
"f": "C",
"cls": "inf",
"cost": 400,
"role": "Spécialiste",
"info": "Pose des mines anti-véhicules invisibles et peut désamorcer les explosifs ou capturer des bâtiments neutres."
},
"commando": {
"name": "Commando",
"f": "C",
"cls": "inf",
"cost": 1200,
"role": "Élite (1 max)",
"info": "Snipe l'infanterie instantanément, pose du C4 sur les bâtiments/véhicules et peut se camoufler à l'arrêt."
},
"droide": {
"name": "Droïde de Combat",
"f": "P",
"cls": "inf",
"cost": 120,
"role": "Infanterie de base",
"info": "Insensible au moral et aux soins humains, mais réparable par les unités de maintenance. Tir continu précis."
},
"araignee": {
"name": "Araignée-Mine",
"f": "P",
"cls": "inf",
"cost": 200,
"role": "Kamikaze rapide",
"info": "Petit droïde agile qui court vers l'ennemi pour exploser au contact. Redoutable contre les groupes de soldats ou les chars."
},
"bouclierd": {
"name": "Droïde Bouclier",
"f": "P",
"cls": "inf",
"cost": 350,
"role": "Tank léger",
"info": "Déploie un bouclier énergétique directionnel qui absorbe les tirs ennemis pour protéger les alliés derrière lui."
},
"marcheur": {
"name": "Marcheur Lourd",
"f": "P",
"cls": "inf",
"cost": 600,
"role": "Anti-blindés",
"info": "Robot bipède doté d'un canon plasma/laser. Lent, mais très résistant et capable d'écraser l'infanterie légère."
},
"purge": {
"name": "Unité de Purge (Tesla)",
"f": "P",
"cls": "inf",
"cost": 1100,
"role": "Élite / Zone",
"info": "Droïde lourd tirant un arc électrique qui saute d'une cible à l'autre et paralyse temporairement les véhicules."
},
"larve": {
"name": "Larve de Sable",
"f": "L",
"cls": "inf",
"cost": 90,
"role": "Nuée / Base",
"info": "Très rapide et bon marché. Attaque en meute au corps à corps et ralentit légèrement les ennemis mordus."
},
"cracheur": {
"name": "Cracheur d'Acide",
"f": "L",
"cls": "inf",
"cost": 280,
"role": "Distance",
"info": "Créature qui projette du venin corrosif à moyenne portée. Fait fondre les blindages des véhicules et robots sur la durée."
},
"ver": {
"name": "Ver Fouisseur",
"f": "L",
"cls": "inf",
"cost": 450,
"role": "Embuscade",
"info": "Peut s'enfouir sous le sol pour devenir invisible et contourner les défenses, avant de surgir sous une unité ennemie."
},
"scorpion": {
"name": "Scorpion Cuirassé",
"f": "L",
"cls": "inf",
"cost": 650,
"role": "Assaut lourd",
"info": "Carapace épaisse très résistante aux balles. Ses pinces infligent de lourds dégâts aux bâtiments et peuvent broyer un tank léger."
},
"grandver": {
"name": "Grand Ver des Dunes",
"f": "L",
"cls": "inf",
"cost": 1500,
"role": "Colosse (1 max)",
"info": "Créature géante qui se déplace sous terre et avale d'un coup les unités terrestres (même les chars moyens) en émergeant."
},
"humvee": {
"name": "Humvee Recon",
"f": "C",
"cls": "veh",
"role": "Véhicule de reconnaissance",
"cost": 300,
"hp": 350,
"mob": "Élevée",
"info": "Capteurs longue portée, révélation furtive et marquage de cibles pour l'artillerie."
},
"bradley": {
"name": "VCI Bradley",
"f": "C",
"cls": "veh",
"role": "Transport de troupes blindé",
"cost": 650,
"hp": 900,
"mob": "Moyenne",
"info": "Embarque 6 fantassins, canon de 25 mm et missiles TOW anti-blindés."
},
"abrams": {
"name": "Char Abrams M1",
"f": "C",
"cls": "veh",
"role": "Char de combat principal",
"cost": 1400,
"hp": 2200,
"mob": "Moyenne",
"info": "Blindage composite réactif, canon à âme lisse très précis et bonne résistance aux RPG."
},
"stryker": {
"name": "Chasseur de Chars Stryker",
"f": "C",
"cls": "veh",
"role": "Anti-blindés léger",
"cost": 850,
"hp": 700,
"mob": "Élevée",
"info": "Tir en salve rapide de missiles guidés, idéal pour les embuscades et flancs."
},
"paladin": {
"name": "Artillerie Paladin",
"f": "C",
"cls": "veh",
"role": "Artillerie mobile",
"cost": 1200,
"hp": 800,
"mob": "Faible",
"info": "Bombardement longue portée à tir tendu ou courbé ; vulnérable au corps-à-corps."
},
"patriot": {
"name": "DCA Patriot Mobile",
"f": "C",
"cls": "veh",
"role": "Défense antiaérienne",
"cost": 900,
"hp": 750,
"mob": "Moyenne",
"info": "Radar multi-cibles et intercepteurs contre avions, hélicoptères et drones."
},
"logistique": {
"name": "Camion Logistique / Réparateur",
"f": "C",
"cls": "veh",
"role": "Soutien & maintenance",
"cost": 450,
"hp": 600,
"mob": "Moyenne",
"info": "Répare les véhicules alliés, réarme et ravitaille en carburant sur le front."
},
"pont": {
"name": "Poseur de Ponts / Génie",
"f": "C",
"cls": "veh",
"role": "Génie / Franchissement",
"cost": 550,
"hp": 850,
"mob": "Faible",
"info": "Déploie des ponts mobiles sur rivières/tranchées et dégage les obstacles."
},
"buggy": {
"name": "Buggy Berserker",
"f": "P",
"cls": "veh",
"role": "Véhicule de reconnaissance",
"cost": 260,
"hp": 300,
"mob": "Très élevée",
"info": "Châssis tubulaire blindé, mitrailleuse lourde et boost de charge sur courte distance."
},
"goliath": {
"name": "Transporteur Goliath",
"f": "P",
"cls": "veh",
"role": "Transport de troupes blindé",
"cost": 700,
"hp": 1200,
"mob": "Faible",
"info": "Blindage épais pouvant transporter 10 droïdes/cyborgs et écraser les barricades."
},
"mammouth": {
"name": "Mammouth Double-Canon",
"f": "P",
"cls": "veh",
"role": "Char de combat principal",
"cost": 1800,
"hp": 3200,
"mob": "Faible",
"info": "Colosse à deux canons de 125 mm, régénération lente de coque et lance-roquettes dorsal."
},
"kirovsol": {
"name": "Destructeur Kirov-Sol",
"f": "P",
"cls": "veh",
"role": "Anti-blindés léger",
"cost": 950,
"hp": 1100,
"mob": "Moyenne",
"info": "Canon à impulsion lourde capable de percer les blindages renforcés à moyenne portée."
},
"apocalypse": {
"name": "Lance-Roquettes Apocalypse",
"f": "P",
"cls": "veh",
"role": "Artillerie mobile",
"cost": 1350,
"hp": 950,
"mob": "Faible",
"info": "Saturation de zone par salves de roquettes explosives ; temps de rechargement long."
},
"flak": {
"name": "Tourelle Flak Mobile",
"f": "P",
"cls": "veh",
"role": "Défense antiaérienne",
"cost": 800,
"hp": 1050,
"mob": "Moyenne",
"info": "Shrapnel explosif en cône qui décime les escadrilles aériennes rapprochées."
},
"atelier": {
"name": "Atelier Mobile / Soudage",
"f": "P",
"cls": "veh",
"role": "Soutien & maintenance",
"cost": 500,
"hp": 900,
"mob": "Faible",
"info": "Soudure à arc rapide pour réparer les robots et droïdes, génère un léger champ EMI."
},
"foreuse": {
"name": "Foreuse de Brèche",
"f": "P",
"cls": "veh",
"role": "Génie / Franchissement",
"cost": 650,
"hp": 1400,
"mob": "Très faible",
"info": "Foreuse frontale qui ouvre des passages dans les murs et inflige de lourds dégâts aux bunkers."
},
"skiff": {
"name": "Skiff des Dunes",
"f": "L",
"cls": "veh",
"role": "Véhicule de reconnaissance",
"cost": 240,
"hp": 260,
"mob": "Très élevée",
"info": "Glisseur léger sur coussin d'air/chenilles fines, très rapide sur sable et dunes."
},
"chenille": {
"name": "Chenille-Transporteur",
"f": "L",
"cls": "veh",
"role": "Transport de troupes blindé",
"cost": 600,
"hp": 850,
"mob": "Moyenne",
"info": "Profil bas furtif dans les tempêtes de sable, débarquement rapide en zone."
},
"broyeur": {
"name": "Broyeur des Canyons",
"f": "L",
"cls": "veh",
"role": "Char de combat principal",
"cost": 1300,
"hp": 1900,
"mob": "Moyenne",
"info": "Canon sismique et blindage incliné ; bonus de dégâts sur terrain accidenté."
},
"harponneur": {
"name": "Harponneur Blindé",
"f": "L",
"cls": "veh",
"role": "Anti-blindés léger",
"cost": 780,
"hp": 680,
"mob": "Élevée",
"info": "Tire des charges perforantes à retardement qui immobilisent temporairement les cibles."
},
"mortier": {
"name": "Mortier à Acide / Gaz",
"f": "L",
"cls": "veh",
"role": "Artillerie mobile",
"cost": 1100,
"hp": 720,
"mob": "Faible",
"info": "Projette des obus corrosifs laissant des flaques toxiques qui réduisent l'armure."
},
"solair": {
"name": "Intercepteur Sol-Air Dune",
"f": "L",
"cls": "veh",
"role": "Défense antiaérienne",
"cost": 760,
"hp": 650,
"mob": "Élevée",
"info": "Lanceurs mobiles camouflables, très efficaces contre les appareils volant bas."
},
"charogne": {
"name": "Charogne-Atelier",
"f": "L",
"cls": "veh",
"role": "Soutien & maintenance",
"cost": 420,
"hp": 620,
"mob": "Moyenne",
"info": "Récupère les débris sur le champ de bataille pour convertir en crédits et réparer."
},
"excavatrice": {
"name": "Excavatrice Tactique",
"f": "L",
"cls": "veh",
"role": "Génie / Franchissement",
"cost": 580,
"hp": 950,
"mob": "Faible",
"info": "Creuse des tranchées défensives rapides et piège les couloirs étroits."
},
"rqx": {
"name": "Drone Recon RQ-X",
"f": "C",
"cls": "air",
"role": "Reconnaissance",
"cost": 400,
"hp": 220,
"mob": "Très élevée",
"reqt": "Aérodrome / Héliport",
"info": "Détecte les unités camouflées et souterraines sur un large rayon. Non armé."
},
"apache": {
"name": "Hélicoptère Apache",
"f": "C",
"cls": "air",
"role": "Attaque au sol",
"cost": 1100,
"hp": 650,
"mob": "Élevée",
"reqt": "Aérodrome / Héliport",
"info": "Vol stationnaire. Redoutable contre l'infanterie et les blindés grâce aux missiles Hellfire."
},
"f22": {
"name": "Chasseur F-22 Raptor",
"f": "C",
"cls": "air",
"role": "Supériorité aérienne",
"cost": 1350,
"hp": 580,
"mob": "Très élevée",
"reqt": "Aérodrome + Radar",
"info": "Chasseur furtif interceptant les appareils ennemis. Retourne à la base pour recharger."
},
"c130": {
"name": "Avion Cargo C-130",
"f": "C",
"cls": "air",
"role": "Transport aérien",
"cost": 950,
"hp": 900,
"mob": "Moyenne",
"reqt": "Aérodrome / Héliport",
"info": "Transporte jusqu'à 10 fantassins ou 2 véhicules légers par largage aérien."
},
"b2": {
"name": "Bombardier B-2 Spirit",
"f": "C",
"cls": "air",
"role": "Bombardement lourd",
"cost": 2200,
"hp": 850,
"mob": "Élevée",
"reqt": "Aérodrome + Centre Technique",
"info": "Furtif à haute altitude. Largue un tapis de bombes dévastateur sur les bâtiments."
},
"guepe": {
"name": "Drone-Essaim Guêpe",
"f": "P",
"cls": "air",
"role": "Reconnaissance / Harcèlement",
"cost": 350,
"hp": 180,
"mob": "Très élevée",
"reqt": "Aérodrome / Héliport",
"info": "Déployé rapidement, mitrailleuse légère et vision radar étendue."
},
"hind": {
"name": "Hélicoptère Hind Lourd",
"f": "P",
"cls": "air",
"role": "Assaut blindé",
"cost": 1250,
"hp": 950,
"mob": "Moyenne",
"reqt": "Aérodrome / Héliport",
"info": "Très résistant pour un appareil aérien. Roquettes non guidées et canon lourd."
},
"mig": {
"name": "Intercepteur MiG-Plasma",
"f": "P",
"cls": "air",
"role": "Supériorité aérienne",
"cost": 1300,
"hp": 620,
"mob": "Très élevée",
"reqt": "Aérodrome + Radar",
"info": "Tir en rafale de projectiles à impulsion qui endommagent l'électronique des avions."
},
"kirov": {
"name": "Dirigeable Kirov",
"f": "P",
"cls": "air",
"role": "Bombardement lourd",
"cost": 2400,
"hp": 2600,
"mob": "Très faible",
"reqt": "Aérodrome + Centre Technique",
"info": "Forteresse volante extrêmement résistante. Largue des bombes lourdes en continu."
},
"largage": {
"name": "Module de Largage Orbital",
"f": "P",
"cls": "air",
"role": "Transport aérien",
"cost": 1100,
"hp": 1100,
"mob": "Moyenne",
"reqt": "Aérodrome / Héliport",
"info": "Dépose des escouades de droïdes directement sur le champ de bataille."
},
"faucon": {
"name": "Faucon des Dunes",
"f": "L",
"cls": "air",
"role": "Reconnaissance",
"cost": 300,
"hp": 200,
"mob": "Très élevée",
"reqt": "Aérodrome / Héliport",
"info": "Créature/planeur silencieux invisible au radar loin des tours de détection."
},
"guepeacide": {
"name": "Guêpe Géante Acide",
"f": "L",
"cls": "air",
"role": "Attaque au sol",
"cost": 980,
"hp": 580,
"mob": "Élevée",
"reqt": "Aérodrome / Héliport",
"info": "Crache des jets corrosifs en piqué qui font fondre le blindage des chars."
},
"tempete": {
"name": "Chasseur Tempête",
"f": "L",
"cls": "air",
"role": "Supériorité aérienne",
"cost": 1200,
"hp": 520,
"mob": "Très élevée",
"reqt": "Aérodrome + Radar",
"info": "Génère une traînée de sable réduisant la précision des défenses DCA proches."
},
"sirocco": {
"name": "Transporteur Sirocco",
"f": "L",
"cls": "air",
"role": "Transport aérien",
"cost": 850,
"hp": 750,
"mob": "Élevée",
"reqt": "Aérodrome / Héliport",
"info": "Dépose rapidement des nuées de Larves ou un Ver Fouisseur derrière les lignes."
},
"leviathan": {
"name": "Léviathan Volant",
"f": "L",
"cls": "air",
"role": "Bombardement lourd",
"cost": 2000,
"hp": 1600,
"mob": "Faible",
"reqt": "Aérodrome + Centre Technique",
"info": "Largage de cocons explosifs libérant des Larves de Sable à l'impact."
},
"vedette": {
"name": "Vedette Lance-Torpilles",
"f": "C",
"cls": "nav",
"role": "Patrouille / Rapide",
"cost": 600,
"hp": 550,
"mob": "Très élevée",
"reqt": "Chantier Naval",
"info": "Rapide et peu chère, idéale pour harceler les côtes et détecter les sous-marins."
},
"debarquement": {
"name": "Navire de Débarquement",
"f": "C",
"cls": "nav",
"role": "Transport naval",
"cost": 800,
"hp": 1100,
"mob": "Moyenne",
"reqt": "Chantier Naval",
"info": "Amphibie. Transporte jusqu'à 5 véhicules ou 12 fantassins d'une rive à l'autre."
},
"aegis": {
"name": "Frégate Aegis (DCA)",
"f": "C",
"cls": "nav",
"role": "Escorte antiaérienne",
"cost": 1200,
"hp": 1400,
"mob": "Moyenne",
"reqt": "Chantier Naval + Radar",
"info": "Protège la flotte des attaques aériennes avec des missiles SAM longue portée."
},
"smattaque": {
"name": "Sous-Marin d'Attaque",
"f": "C",
"cls": "nav",
"role": "Furtif / Anti-navire",
"cost": 1450,
"hp": 950,
"mob": "Moyenne",
"reqt": "Chantier Naval + Radar",
"info": "Invisible en plongée sauf pour les sonars. Torpilles lourdes contre les gros navires."
},
"nimitz": {
"name": "Porte-Avions Nimitz",
"f": "C",
"cls": "nav",
"role": "Navire Amiral",
"cost": 3000,
"hp": 3500,
"mob": "Faible",
"reqt": "Chantier Naval + Centre Technique",
"info": "Déploie des escadrilles de drones/chasseurs en continu à très longue portée."
},
"hydro": {
"name": "Hydroglisseur d'Assaut",
"f": "P",
"cls": "nav",
"role": "Patrouille / Rapide",
"cost": 550,
"hp": 600,
"mob": "Très élevée",
"reqt": "Chantier Naval",
"info": "Amphibie rapide doté d'une mitrailleuse lourde et d'un lance-grenades."
},
"bargel": {
"name": "Barge de Débarquement Lourde",
"f": "P",
"cls": "nav",
"role": "Transport naval",
"cost": 900,
"hp": 1600,
"mob": "Faible",
"reqt": "Chantier Naval",
"info": "Blindage épais capable de transporter un Mammouth Double-Canon."
},
"destroyer": {
"name": "Destroyer Flak",
"f": "P",
"cls": "nav",
"role": "Escorte antiaérienne",
"cost": 1150,
"hp": 1650,
"mob": "Moyenne",
"reqt": "Chantier Naval + Radar",
"info": "Canons Flak lourds en tourelle et blindage renforcé contre les bombes."
},
"typhon": {
"name": "Sous-Marin Typhon",
"f": "P",
"cls": "nav",
"role": "Furtif / Anti-navire",
"cost": 1600,
"hp": 1300,
"mob": "Faible",
"reqt": "Chantier Naval + Radar",
"info": "Coque renforcée et salve de torpilles thermiques dévastatrices."
},
"dreadnought": {
"name": "Cuirassé Dreadnought",
"f": "P",
"cls": "nav",
"role": "Navire Amiral",
"cost": 3200,
"hp": 4200,
"mob": "Très faible",
"reqt": "Chantier Naval + Centre Technique",
"info": "Tire des missiles balistiques à très longue portée sur les bases côtières."
},
"skiffp": {
"name": "Skiff Pirate Amphibie",
"f": "L",
"cls": "nav",
"role": "Patrouille / Rapide",
"cost": 500,
"hp": 480,
"mob": "Très élevée",
"reqt": "Chantier Naval",
"info": "Très rapide, attaque en meute et s'échoue volontairement pour piller."
},
"barged": {
"name": "Barge des Dunes",
"f": "L",
"cls": "nav",
"role": "Transport naval",
"cost": 750,
"hp": 950,
"mob": "Moyenne",
"reqt": "Chantier Naval",
"info": "Profil bas furtif, débarquement rapide sur les plages sans quai."
},
"corvette": {
"name": "Corvette Lance-Acide",
"f": "L",
"cls": "nav",
"role": "Escorte / Anti-blindés",
"cost": 1100,
"hp": 1200,
"mob": "Élevée",
"reqt": "Chantier Naval + Radar",
"info": "Projette du venin corrosif qui réduit le blindage des navires ennemis."
},
"vermarin": {
"name": "Ver Marin Géant",
"f": "L",
"cls": "nav",
"role": "Furtif / Anti-navire",
"cost": 1400,
"hp": 1100,
"mob": "Moyenne",
"reqt": "Chantier Naval + Radar",
"info": "Nage sous la surface et attaque les coques au corps-à-corps."
},
"kraken": {
"name": "Kraken des Abysses",
"f": "L",
"cls": "nav",
"role": "Navire Amiral",
"cost": 2800,
"hp": 3200,
"mob": "Faible",
"reqt": "Chantier Naval + Centre Technique",
"info": "Immobilise et broie les navires lourds avec ses tentacules géants."
}
}
};
