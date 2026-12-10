import { Lang } from '../i18n';
import { PowerupType, WeatherType } from '../types';

export interface CommentatorLocalePack {
  bcp47: string;
  redTeam: string;
  blueTeam: string;
  defaultPlayer: string;
  teammate: string;
  openSpace: string;
  powerups: Record<PowerupType, string>;
  weather: Record<WeatherType, string>;
  lines: {
    start: string[];
    own_goal: string[];
    goal_pwr: string[];
    goal_ast: string[];
    goal_eq: string[];
    double?: string[];
    hattrick?: string[];
    goal: string[];
    save: string[];
    offside: string[];
    rule3?: string[];
    steal?: string[];
    pressure?: string[];
    near_miss: string[];
    pass_chain: string[];
    pass: string[];
    powerup: string[];
    end_draw: string[];
    end_win: string[];
  };
}

export const COMMENTATOR_LOCALES: Record<Lang, CommentatorLocalePack> = {
  tr: {
    bcp47: 'tr-TR',
    redTeam: 'Kırmızı Takım',
    blueTeam: 'Mavi Takım',
    defaultPlayer: 'Oyuncu',
    teammate: 'arkadaşına',
    openSpace: 'boş alana',
    powerups: {
      hawk: 'Şahin Vuruşu',
      fire: 'Alevli Şut',
      speed: 'Hızlı Koşu',
      magnet: 'Mıknatıs',
      giant: 'Dev Oyuncu',
      freeze: 'Buz Halesi',
      curve: 'Falso Vuruş',
      dash: 'Roket Depar',
      shrink: 'Çevik Minik',
      longshot: 'Keskin Nişancı',
      heavy: 'Tank Zırhı',
      star: 'Süper Yıldız'
    },
    weather: {
      clear: 'Hava açtı, zemin tamamen normale döndü.',
      rain: 'Yağmur başladı! Saha ağırlaşıyor, pas kontrolü çok önemli olacak.',
      snow: 'Kar yağışı sahayı beyaza bürüdü! Oyuncular zeminde kayabilir.',
      sleet: 'Karla karışık yağmur başladı! Hem ıslak hem kaygan zorlu bir zemin.',
      sunny: 'Güneş yüzünü gösterdi! Tempoyla birlikte şutlar daha da sertleşecek.',
      night: 'Stadyum projektörleri yandı, gece atmosferinde harika bir mücadele!'
    },
    lines: {
      start: [
        'Hakem ilk düdüğü çaldı ve dev mücadele başladı!',
        'Santra yapıldı, iki takıma da başarılar diliyoruz!',
        'Top oyunda! Stadyumda nefesler tutuldu, tempo şimdiden çok yüksek.',
        'Ve büyük karşılaşma start aldı! Sahada gözler yıldız oyuncularda.',
        'Dünyanın dört bir yanından takip edilen bu dev maçta ilk düdük çaldı!'
      ],
      own_goal: [
        'TALİHSİZ AN! {p} topu kendi ağlarına gönderdi! ({sc})',
        'İnanılmaz bir şanssızlık! {p_in} ters dokunuşuyla top kendi kalesinde! ({sc})',
        'Eyvah eyvah! {p} kendi ağlarını sarstı, skor {sc} oldu!'
      ],
      goal_pwr: [
        'ROKET GİBİ FÜZE! {p} adeta kaleyi deldi! GOOOOL! ({sc})',
        'ALEV ALDI SAHA! {p_dan} akılalmaz bir süper şut golü! ({sc})',
        'KALECİ TOPA BAKA KALDI! {p} ağları yırtarcasına vurdu ve gol! ({sc})',
        'NE YAPTIN {p}! Çatala astı resmen, jeneriklik füze! ({sc})'
      ],
      goal_ast: [
        '{a} adrese teslim bıraktı, {p} affetmedi! GOOOOL! ({sc})',
        'HARİKA ORGANİZASYON! {a_in} milimetrik pasında {p} topu ağlara yolladı! ({sc})',
        'Müthiş verkaç! {a} hazırladı, {p} tek dokunuşla bitirdi: GOOOOL! ({sc})',
        'Al da at dedi {a}! {p} boş kaleye bırakıp skoru {sc} yaptı!'
      ],
      goal_eq: [
        'EŞİTLİK GELDİ! {p} ağları sarstı, skor şimdi {sc}!',
        'PES ETMEDİLER! {p} beraberlik golünü attı, maç sıfırdan başlıyor! ({sc})',
        'BİR DAKİKA! {p} yanıtı anında verdi: {sc}! Stadyum yıkılıyor!'
      ],
      double: [
        'İKİNCİ GOLÜ! {p} duble yaptı ve takımı sırtlıyor! ({sc})',
        '{p} DURDURULAMIYOR! Maçtaki ikinci golüyle farkını konuşturuyor! ({sc})',
        'BİR DEĞİL İKİ! {p} duble yapıyor, savunma çaresiz! ({sc})'
      ],
      hattrick: [
        'HAT-TRİCK! {p} üçledi! Muhteşem bir performans, tarihe geçiyor! ({sc})',
        'İNANILMAZ GECE! {p} {n}. golünü ağlara yolladı! Durdurabilene aşk olsun! ({sc})',
        'TEBRİKLER {p}! Hat-trick ile sahayı tek başına domine ediyor! ({sc})'
      ],
      goal: [
        'GOOOOL! {p} köşeyi harika gördü ve topu ağlara gönderdi! ({sc})',
        'VE GOOOOL! {p} sahneye çıktı, {tm} adına nefis gol! ({sc})',
        'İNANILMAZ BİTİRİCİLİK! {p} soğukkanlı vuruşla kaleciyi avladı! ({sc})',
        'AĞLAR HAVALANDI! {p} kalitesini konuşturdu, skor {sc}!',
        'GOOOL! {p_dan} ustaca bir dokunuş ve top direğin dibinden ağlarda!'
      ],
      save: [
        'MUHTEŞEM KURTARIŞ! {p} kalesinde devleşti, gole izin vermedi!',
        'SON ANDA {p}! İnanılmaz bir refleksle mutlak golü çıkardı!',
        'KALESİNDE DUVAR ÖRDÜ! {p_dan} yılın kurtarışı adeta!',
        'KEDİ GİBİ UZANDI! {p} parmaklarının ucuyla topu kornere çeldi!'
      ],
      offside: [
        'YARDIMCI HAKEM BAYRAĞI KALDIRDI! {p} ofsayt pozisyonunda yakalandı!',
        'OFSAYT! {p} savunma arkasına yarım adım erken sarktı!',
        'Milimetrik tespit, VAR çizgisi konuştu: {p} için ofsayt kararı!'
      ],
      rule3: [
        'DİKKAT 3 KURALI! {p}, rakip iki kişiyle hücum ederken defansa dönemezsin!',
        'HAKEMDEN UYARI! {tm} savunmada 3. oyuncuyu geri çekti — 3 kuralı ihlali!',
        '3 KURALI! {p} orta sahaya çıkmalı, savunmada en fazla 2 oyuncu kalabilir!'
      ],
      steal: [
        'HARİKA MÜDAHALE! {p}, {a_dan} topu temiz şekilde söktü aldı!',
        '{p} araya girdi, {a_in} pasını kesti ve atağı başlattı!',
        'Ne zamanlama ama! {p} kritik bir top kapmayla tehlikeyi önledi!'
      ],
      pressure: [
        '{p} ceza sahasına yaklaştı, sert bir yoklama!',
        'TEHLİKE ÇANLARI! {p} kaleyi karşısına aldı ve şutunu çıkardı!',
        '{tm} baskıyı iyice artırdı, {p_dan} çok hızlı bir hücum!'
      ],
      near_miss: [
        'DİREKTEN DÖNDÜ! Az kalsın gol oluyordu, stadyum ayağa kalktı!',
        'ÇATALDA PATLADI! Top direkten oyun alanına döndü, şanssızlık!',
        'SANTİMLERLE KAÇTI! Direklerin adeta sesi tribünlere kadar geldi!'
      ],
      pass_chain: [
        '{tm} tiki-taka yapıyor! Üst üste harika tek paslar!',
        'Müthiş pas trafiği! {tm} oyunu tamamen kontrolüne aldı.',
        'Bir pas, iki pas, üç pas! {tm} rakibi sahada adeta koşturuyor!'
      ],
      pass: [
        '{p}, {a_a} oyunu güzel açtı.',
        '{p_dan} çok şık bir ara pas denemesi {a_a} doğru!',
        'Zekice düşünülmüş bir pas {p} tarafından!'
      ],
      powerup: [
        'DİKKAT! {p}, {pw} gücünü aldı, işler iyice kızışıyor!',
        '{p} sahadaki {pw} avantajını kaptı! Savunma dikkatli olmalı!'
      ],
      end_draw: [
        'SON DÜDÜK ÇALDI! Müthiş mücadele {sc} beraberlikle sona erdi!',
        'NEFES KESEN MAÇTA YENİŞEN ÇIKMADI! Skor {sc}!'
      ],
      end_win: [
        'MAÇ BİTTİ! {tm} {sc} galibiyetle sahadan zaferle ayrılıyor!',
        'SON DÜDÜK VE ZAFER! {tm} taraftarlarına {sc} galibiyet hediye ediyor!'
      ]
    }
  },
  en: {
    bcp47: 'en-GB',
    redTeam: 'Red Team',
    blueTeam: 'Blue Team',
    defaultPlayer: 'Player',
    teammate: 'a teammate',
    openSpace: 'open space',
    powerups: { hawk: 'Hawk Shot', fire: 'Fire Strike', speed: 'Turbo Sprint', magnet: 'Magnet', giant: 'Giant Mode', freeze: 'Frost Aura', curve: 'Curve Shot', dash: 'Rocket Dash', shrink: 'Mini Agile', longshot: 'Sniper Reach', heavy: 'Heavy Tank', star: 'Super Star' },
    weather: {
      clear: 'Skies are clear and the pitch is in perfect condition.',
      rain: 'Rain is pouring down! The turf gets slick and ball control is crucial.',
      snow: 'Snowflakes are falling over the pitch! Watch out for slippery footing.',
      sleet: 'Cold sleet mixes rain and snow! Slippery conditions across the stadium.',
      sunny: 'Sunshine breaks through! Expect faster sprints and blistering shots.',
      night: 'The stadium floodlights blaze under a crisp night sky!'
    },
    lines: {
      start: [
        'The referee blows the whistle and we are underway!',
        'Kickoff is taken! Expect high-tempo football right from the start.',
        'Ball in play! Sit back for an electrifying contest!',
        'Under the stadium lights, both sides battle for supremacy from the opening whistle!'
      ],
      own_goal: [
        'OH NO! An unfortunate own goal by {p}! ({sc})',
        'Disaster at the back! {p} turns it into their own net! ({sc})',
        'Heartbreak for {p}! That deflection goes the wrong way: {sc}!'
      ],
      goal_pwr: [
        'WHAT A ROCKET! {p} blasts an unstoppable thunderbolt! GOOAL! ({sc})',
        'PURE FIREPOWER! {p} unleashes a super shot into the roof of the net! ({sc})',
        'THE KEEPER COULD ONLY WATCH! {p} scores an absolute screamer!'
      ],
      goal_ast: [
        'Pinpoint pass from {a}, clinical finish by {p}! GOOAL! ({sc})',
        'BRILLIANT TEAMWORK! {a} sets it up and {p} buries it! ({sc})',
        'Superb link-up! {a} to {p} — straight into the back of the net! ({sc})'
      ],
      goal_eq: [
        'ALL SQUARE AGAIN! {p} slams home the equalizer! ({sc})',
        'NEVER SAY DIE! {p} pulls them level at {sc}!'
      ],
      double: [
        'ON A BRACE! {p} grabs a second goal in brilliant fashion! ({sc})',
        'DOUBLE DELIGHT FOR {p}! Two clinical strikes already today! ({sc})'
      ],
      hattrick: [
        'HAT-TRICK HERO! {p} bags goal number {n} — what a night! ({sc})',
        'UNSTOPPABLE! {p} completes the hat-trick! Take a bow! ({sc})'
      ],
      goal: [
        'GOOOAL! {p} finds the bottom corner with clinical precision! ({sc})',
        'IT IS A GOAL! {p} steps up big for {tm}! ({sc})',
        'UNBELIEVABLE FINISH! {p} fires it home! ({sc})',
        'BACK OF THE NET! {p} strikes with pure composure! ({sc})'
      ],
      save: [
        'SENSATIONAL SAVE! {p} stretches every inch to deny a certain goal!',
        'BRILLIANT REFLEXES BY {p}! Keeps the ball out at the last moment!',
        'A WALL IN GOAL! {p} comes up huge under pressure!'
      ],
      offside: [
        'FLAG IS UP! {p} caught just offside!',
        'OFFSIDE! {p} broke the defensive line a fraction too soon!',
        'Millimeter decision — VAR confirms offside against {p}!'
      ],
      rule3: [
        'RULE OF 3 WARNING! {p} cannot drop into defense against only two attackers!',
        'REFEREE ALERT! {tm} brought a 3rd defender back — push up to midfield!'
      ],
      steal: [
        'CLEAN TACKLE! {p} picks the pocket of {a}!',
        'Great anticipation from {p} to intercept {a}!'
      ],
      pressure: [
        'DANGEROUS STRIKE! {p} tests the defense from close range!',
        '{tm} piling on heavy pressure now — shot fired by {p}!'
      ],
      near_miss: [
        'OFF THE WOODWORK! Inches away from a sensational goal!',
        'SMASHES THE POST! What a strike, the frame is still shaking!',
        'SO CLOSE! Denied only by the post!'
      ],
      pass_chain: [
        'Pure tiki-taka from {tm}! Crisp one-touch passing!',
        'Lovely tempo! {tm} dictating play across the pitch.',
        'One pass, two passes, three! {tm} slicing the defense open!'
      ],
      pass: [
        '{p} spreads play neatly toward {a}.',
        'Clever ball by {p} finding {a}!',
        'Sharp through-ball from {p}!'
      ],
      powerup: [
        'WATCH OUT! {p} picks up {pw}!',
        '{p} activates {pw} — the intensity jumps right up!'
      ],
      end_draw: ['FULL TIME! An intense battle finishes all square at {sc}!'],
      end_win: ['FULL TIME! {tm} claims a thrilling {sc} victory!']
    }
  },
  az: {
    bcp47: 'az-AZ',
    redTeam: 'Qırmızı Komanda',
    blueTeam: 'Göy Komanda',
    defaultPlayer: 'Oyunçu',
    teammate: 'komanda yoldaşına',
    openSpace: 'boş zonaya',
    powerups: { hawk: 'Şahin Zərbəsi', fire: 'Alovlu Şut', speed: 'Sürətli Qaçış', magnet: 'Maqnit', giant: 'Nəhəng Oyunçu', freeze: 'Buz Haləsi', curve: 'Falso Zərbə', dash: 'Raket Sıçrayış', shrink: 'Çevik Kiçik', longshot: 'Snayper Zərbəsi', heavy: 'Tank Zirehi', star: 'Super Ulduz' },
    weather: {
      clear: 'Hava açıldı, meydança ideal vəziyyətdədir.',
      rain: 'Yağış başladı! Meydança sürüşkən olur.',
      snow: 'Qar yağır! Oyunçular buzlu meydançada sürüşə bilər.',
      sleet: 'Qarla qarışıq yağış yağıb! Çətin və sürüşkən şərait var.',
      sunny: 'Günəş çıxdı! Şutlar daha sərt və sürətli olacaq.',
      night: 'Stadion projektorları yandı, möhtəşəm gecə oyunu!'
    },
    lines: {
      start: ['Hakim ilk fitini çaldı və böyük oyun başladı!', 'Mərkəzdən top oyuna daxil edildi, uğurlar!'],
      own_goal: ['BƏXTSİZ AN! {p} topu öz qapısına göndərdi! ({sc})', 'Təəssüf! {p} öz qapısına qol vurdu! ({sc})'],
      goal_pwr: ['RAKET KİMİ ZƏRBƏ! {p} qapıçını çarəsiz qoydu! QOOOL! ({sc})'],
      goal_ast: ['{a} əla ötürmə verdi, {p} dəqiq bitirdi! QOOOL! ({sc})'],
      goal_eq: ['HESAB BƏRABƏRLƏŞDİ! {p} qolu vurur! ({sc})'],
      goal: ['QOOOL! {p} topu tora göndərdi! {tm} öndədir! ({sc})', 'MÖHTƏŞƏM QOL! {p} adını tabloya yazdırdı! ({sc})'],
      save: ['İNANILMAZ SEYF! {p} qapıda divar hördü!'],
      offside: ['OYUNDANKƏNAR VƏZİYYƏT! {p} ofsaydda qaldı!'],
      double: ['İKİNCİ QOL! {p} dubl etdi! ({sc})'],
      hattrick: ['HET-TRİK! {p} {n}-cü qolunu vurdu, möhtəşəm oyun! ({sc})'],
      steal: ['ƏLA MÜDAXİLƏ! {p} topu {a}-dan aldı!'],
      pressure: ['TƏHLÜKƏLİ HÜCUM! {p} qapını yoxlayır!'],
      near_miss: ['DİRƏKDƏN QAYITDI! Qola çox yaxın idi!'],
      pass_chain: ['{tm} tiki-taka oynayır! Ardıcıl gözəl ötürmələr!'],
      pass: ['{p} topu {a} istiqamətinə ötürdü.'],
      powerup: ['DİQQƏT! {p} {pw} gücünü götürdü!'],
      end_draw: ['FİNAL FİTİ! Gərgin oyun {sc} heç-heçə bitdi!'],
      end_win: ['OYUN BİTDİ! {tm} {sc} hesabı ilə qalib gəldi!']
    }
  },
  de: {
    bcp47: 'de-DE',
    redTeam: 'Team Rot',
    blueTeam: 'Team Blau',
    defaultPlayer: 'Spieler',
    teammate: 'seinem Mitspieler',
    openSpace: 'den freien Raum',
    powerups: { hawk: 'Falkenschuss', fire: 'Feuerschuss', speed: 'Turbosprint', magnet: 'Magnet', giant: 'Riesenspieler', freeze: 'Eisaura', curve: 'Bananenflanke', dash: 'Raketensprint', shrink: 'Flinker Zwerg', longshot: 'Scharfschütze', heavy: 'Schwerer Panzer', star: 'Superstar' },
    weather: {
      clear: 'Klarer Himmel und perfekte Platzbedingungen!',
      rain: 'Regen setzt ein! Der Rasen wird tief und extrem schnell.',
      snow: 'Schneefall über dem Stadion! Rutschgefahr für alle Akteure.',
      sleet: 'Schneeregen im Stadion! Nasse, eiskalte Bedingungen.',
      sunny: 'Sonnenschein! Noch mehr Tempo und härtere Abschlüsse!',
      night: 'Flutlicht an! Eine magische Fußballnacht erwartet uns!'
    },
    lines: {
      start: ['Anpfiff! Das Spitzenspiel ist eröffnet!', 'Der Ball rollt! Packender Fußball von der ersten Sekunde an!'],
      own_goal: ['BITTERES EIGENTOR! {p} lenkt den Ball ins eigene Netz! ({sc})'],
      goal_pwr: ['WAS FÜR EIN HAMMER! {p} hämmert das Ding unter die Latte! TOOOOR! ({sc})'],
      goal_ast: ['Traumpass von {a}, eiskalt verwandelt von {p}! TOOOOR! ({sc})'],
      goal_eq: ['AUSGLEICH! {p} trifft zum {sc}! Alles wieder offen!'],
      goal: ['TOOOOR! {p} zirkelt den Ball unhaltbar ins Eck! ({sc})', 'DA IST DAS DING! {p} trifft für {tm}! ({sc})'],
      save: ['WELTKLASSE-PARADE! {p} kratzt den Ball noch von der Linie!'],
      offside: ['FAHNE OBEN! Abseits gegen {p}!'],
      double: ['DOPPELPACK! {p} schnürt den Doppelpack! ({sc})'],
      hattrick: ['HATTRICK! {p} erzielt sein {n}. Tor! ({sc})'],
      steal: ['STARKE BALLEROBERUNG von {p} gegen {a}!'],
      pressure: ['GEFÄHRLICHER ABSCHLUSS von {p}!'],
      near_miss: ['LATTENKREUZ! Um Zentimeter am Tor vorbei!'],
      pass_chain: ['Feines Kurzpassspiel von {tm}! Ball und Gegner laufen!'],
      pass: ['{p} verlagert das Spiel sauber auf {a}.'],
      powerup: ['AUFPASSEN! {p} holt sich {pw}!'],
      end_draw: ['ABPFIFF! Dieses packende Duell endet {sc} unentschieden!'],
      end_win: ['SCHLUSSPFIFF! {tm} gewinnt verdient mit {sc}!']
    }
  },
  fr: {
    bcp47: 'fr-FR',
    redTeam: 'Équipe Rouge',
    blueTeam: 'Équipe Bleue',
    defaultPlayer: 'Joueur',
    teammate: 'son coéquipier',
    openSpace: "l'espace libre",
    powerups: { hawk: 'Tir Faucon', fire: 'Frappe de Feu', speed: 'Sprint Turbo', magnet: 'Aimant', giant: 'Joueur Géant', freeze: 'Aura Glaciale', curve: 'Frappe Enroulée', dash: 'Impulsion Fusée', shrink: 'Mini Agile', longshot: 'Tireur d’Élite', heavy: 'Char Lourd', star: 'Super Étoile' },
    weather: {
      clear: 'Temps idéal sur le stade, pelouse parfaite !',
      rain: 'La pluie tombe fort ! Le terrain devient très glissant.',
      snow: 'La neige recouvre la pelouse ! Attention aux appuis !',
      sleet: 'Pluie et neige mêlées ! Conditions hivernales redoutables.',
      sunny: 'Grand soleil ! Rythme effréné et frappes surpuissantes !',
      night: 'Les projecteurs illuminent le stade pour cette affiche nocturne !'
    },
    lines: {
      start: ['Coup d’envoi donné ! Place au spectacle !', 'C’est parti ! Gros duel dès les premières secondes !'],
      own_goal: ['QUEL MALHEUR ! {p} marque contre son camp ! ({sc})'],
      goal_pwr: ['MISSILE SOL-AIR ! {p} foudroie le gardien ! BUUUT ! ({sc})'],
      goal_ast: ['Caviar de {a}, conclusion clinique de {p} ! BUUUT ! ({sc})'],
      goal_eq: ['ÉGALISATION ! {p} remet les deux équipes à hauteur ! ({sc})'],
      goal: ['ET LE BUUUT ! {p} trouve la lucarne ! ({sc})', 'BUUUT DE {p} pour {tm} ! Quel sang-froid ! ({sc})'],
      save: ['PARADE EXCEPTIONNELLE de {p} ! Quelle détente !'],
      offside: ['DRAPEAU LEVÉ ! {p} est signalé hors-jeu !'],
      double: ['DOUBLÉ DE {p} ! Quel match extraordinaire ! ({sc})'],
      hattrick: ['TRIPLÉ HISTORIQUE ! {p} marque son {n}e but ! ({sc})'],
      steal: ['MAGNIFIQUE INTERCEPTION de {p} devant {a} !'],
      pressure: ['GROSSE PRESSION ! {p} tente sa chance !'],
      near_miss: ['SUR LE POTEAU ! Le stade a retenu son souffle !'],
      pass_chain: ['Superbe séquence de tiki-taka de {tm} !'],
      pass: ['Jolie transmission de {p} vers {a}.'],
      powerup: ['ATTENTION ! {p} active {pw} !'],
      end_draw: ['FIN DU MATCH ! Match nul spectaculaire {sc} !'],
      end_win: ['C’EST TERMINÉ ! Victoire de {tm} sur le score de {sc} !']
    }
  },
  es: {
    bcp47: 'es-ES',
    redTeam: 'Equipo Rojo',
    blueTeam: 'Equipo Azul',
    defaultPlayer: 'Jugador',
    teammate: 'su compañero',
    openSpace: 'el espacio libre',
    powerups: { hawk: 'Tiro Halcón', fire: 'Disparo de Fuego', speed: 'Sprint Turbo', magnet: 'Imán', giant: 'Jugador Gigante', freeze: 'Aura Helada', curve: 'Tiro con Efecto', dash: 'Impulso Cohete', shrink: 'Mini Ágil', longshot: 'Francotirador', heavy: 'Tanque Pesado', star: 'Súper Estrella' },
    weather: {
      clear: 'Cielo despejado y césped impecable para jugar.',
      rain: '¡Empieza a llover! El balón correrá rapidísimo sobre el agua.',
      snow: '¡Cae nieve sobre el estadio! Terreno muy resbaladizo.',
      sleet: '¡Aguanieve intensa! Lluvia y nieve complican el control.',
      sunny: '¡Brilla el sol! Más velocidad y disparos aún más potentes.',
      night: '¡Se encienden los focos! Noche mágica de fútbol en el estadio.'
    },
    lines: {
      start: ['¡Pita el árbitro y arranca este partidazo!', '¡Saque inicial! ¡Promesa de fútbol total!'],
      own_goal: ['¡QUÉ MALA SUERTE! ¡Autogol de {p}! ({sc})'],
      goal_pwr: ['¡CAÑONAZO IMPARABLE! ¡{p} rompe la red! ¡GOOOOL! ({sc})'],
      goal_ast: ['¡Asistencia de lujo de {a} y definición de {p}! ¡GOOOOL! ({sc})'],
      goal_eq: ['¡EMPATE EN EL MARCADOR! ¡{p} iguala a {sc}!'],
      goal: ['¡GOOOOL! ¡Golazo de {p} para {tm}! ({sc})', '¡QUÉ DEFINICIÓN! ¡{p} manda el balón a guardar! ({sc})'],
      save: ['¡ATAJADÓN ESPECTACULAR! ¡{p} salva bajo los palos!'],
      offside: ['¡BANDERA ARRIBA! ¡{p} cae en fuera de juego!'],
      double: ['¡DOBLETE DE {p}! ¡Qué exhibición! ({sc})'],
      hattrick: ['¡HAT-TRICK INCREÍBLE! ¡{p} lleva ya {n} goles! ({sc})'],
      steal: ['¡GRAN ROBO DE BALÓN! ¡{p} se la quita a {a}!'],
      pressure: ['¡DISPARO PELIGROSO de {p}!'],
      near_miss: ['¡AL PALO! ¡Se salva milagrosamente la portería!'],
      pass_chain: ['¡Tiki-taka total de {tm}! ¡Qué exhibición de toques!'],
      pass: ['Buen pase de {p} buscando a {a}.'],
      powerup: ['¡ATENCIÓN! ¡{p} recoge {pw}!'],
      end_draw: ['¡FINAL DEL PARTIDO! ¡Empate vibrante {sc}!'],
      end_win: ['¡FINAL! ¡Victoria de {tm} por {sc}!']
    }
  },
  pt: {
    bcp47: 'pt-BR',
    redTeam: 'Time Vermelho',
    blueTeam: 'Time Azul',
    defaultPlayer: 'Jogador',
    teammate: 'seu companheiro',
    openSpace: 'o espaço aberto',
    powerups: { hawk: 'Chute Falcão', fire: 'Chute de Fogo', speed: 'Arrancada Turbo', magnet: 'Ímã', giant: 'Jogador Gigante', freeze: 'Aura Congelante', curve: 'Chute com Curva', dash: 'Arranque Foguete', shrink: 'Pequeno Ágil', longshot: 'Franco-atirador', heavy: 'Tanque Pesado', star: 'Super Estrela' },
    weather: {
      clear: 'Tempo limpo e gramado perfeito para um grande jogo!',
      rain: 'Chuva forte no estádio! Campo rápido e escorregadio.',
      snow: 'Neve caindo no gramado! Atenção redobrada nas curvas.',
      sleet: 'Chuva com neve! Gramado pesado e extremamente liso.',
      sunny: 'Sol forte! Mais velocidade e chutes ainda mais potentes.',
      night: 'Refletores acesos! Clima sensacional de futebol noturno.'
    },
    lines: {
      start: ['Apita o árbitro, começa o espetáculo!', 'Bola rolando! Haja coração nesta partida!'],
      own_goal: ['QUE INFELICIDADE! Gol contra de {p}! ({sc})'],
      goal_pwr: ['QUE BOMBA! {p} fuzila o goleiro! GOOOL! ({sc})'],
      goal_ast: ['Passe açucarado de {a}, caixa de {p}! GOOOL! ({sc})'],
      goal_eq: ['TUDO IGUAL! {p} empata o placar em {sc}!'],
      goal: ['GOOOOL! É de {p}, para {tm}! ({sc})', 'NA GAVETA! {p} solta o pé e marca um golaço! ({sc})'],
      save: ['MILAGRE NO GOL! {p} faz uma defesa espetacular!'],
      offside: ['BANDEIRA NO ALTO! Impedimento marcado para {p}!'],
      double: ['DOBRADINHA DE {p}! Segundo gol na partida! ({sc})'],
      hattrick: ['HAT-TRICK HISTÓRICO! {p} chega ao {n}º gol! ({sc})'],
      steal: ['BELA ROUBADA DE BOLA de {p} em cima de {a}!'],
      pressure: ['PRESSÃO TOTAL! {p} arrisca o chute!'],
      near_miss: ['NA TRAVE! Quase explode a rede!'],
      pass_chain: ['Tiki-taka envolvente de {tm}! Que troca de passes!'],
      pass: ['{p} toca com categoria para {a}.'],
      powerup: ['OLHA LÁ! {p} pegou {pw}!'],
      end_draw: ['FIM DE JOGO! Empate eletrizante em {sc}!'],
      end_win: ['APITO FINAL! {tm} vence por {sc}!']
    }
  },
  it: {
    bcp47: 'it-IT',
    redTeam: 'Squadra Rossa',
    blueTeam: 'Squadra Blu',
    defaultPlayer: 'Giocatore',
    teammate: 'il compagno',
    openSpace: 'lo spazio libero',
    powerups: { hawk: 'Tiro Falco', fire: 'Tiro di Fuoco', speed: 'Scatto Turbo', magnet: 'Magnete', giant: 'Gigante', freeze: 'Aura di Ghiaccio', curve: 'Tiro a Giro', dash: 'Scatto Razzo', shrink: 'Mini Agile', longshot: 'Cecchino', heavy: 'Carro Armato', star: 'Super Stella' },
    weather: {
      clear: 'Cielo sereno e campo in condizioni perfette!',
      rain: 'Piove sul terreno di gioco! Pallone velocissimo.',
      snow: 'Nevica sullo stadio! Fondo scivoloso per tutti.',
      sleet: 'Pioggia mista a neve! Condizioni davvero insidiose.',
      sunny: 'Splende il sole! Ritmo alto e tiri ancora più forti.',
      night: 'Luci dei riflettori accese, splendida notte di calcio!'
    },
    lines: {
      start: ['Fischio d’inizio, si parte!', 'Calcio d’inizio battuto! Ci aspetta una grande sfida!'],
      own_goal: ['CLAMOROSO AUTOGOL di {p}! Che sfortuna! ({sc})'],
      goal_pwr: ['UN SILURO PAZZESCO! {p} spacca la porta! GOOOL! ({sc})'],
      goal_ast: ['Assist perfetto di {a}, rete di {p}! GOOOL! ({sc})'],
      goal_eq: ['PAREGGIO! {p} ristabilisce la parità sul {sc}!'],
      goal: ['RETE! GOOOL di {p} per {tm}! ({sc})', 'CHIRURGICO! {p} insacca all’angolino! ({sc})'],
      save: ['PARATA PRODIGIOSA di {p}! Salva tutto!'],
      offside: ['BANDIERINA ALZATA! Fuorigioco di {p}!'],
      double: ['DOPPIETTA PER {p}! È scatenato oggi! ({sc})'],
      hattrick: ['TRIPLETTA LEGGENDARIA! {p} firma il gol numero {n}! ({sc})'],
      steal: ['GRANDE RECUPERO di {p} su {a}!'],
      pressure: ['OCCASIONE PERICOLOSA per {p}!'],
      near_miss: ['PIENO PALO! Brivido pazzesco!'],
      pass_chain: ['Gran fraseggio nello stretto per {tm}!'],
      pass: ['Ottimo tocco di {p} verso {a}.'],
      powerup: ['ATTENZIONE! {p} attiva {pw}!'],
      end_draw: ['TRIPLICE FISCHIO! Finisce in parità sul {sc}!'],
      end_win: ['È FINITA! Vince {tm} per {sc}!']
    }
  },
  nl: {
    bcp47: 'nl-NL',
    redTeam: 'Team Rood',
    blueTeam: 'Team Blauw',
    defaultPlayer: 'Speler',
    teammate: 'een teamgenoot',
    openSpace: 'de vrije ruimte',
    powerups: { hawk: 'Valkenschot', fire: 'Vuurschot', speed: 'Turbosprint', magnet: 'Magneet', giant: 'Reuzenspeler', freeze: 'Vorst-aura', curve: 'Effectschot', dash: 'Raket-dash', shrink: 'Snelle Dwerg', longshot: 'Scherpschutter', heavy: 'Zware Tank', star: 'Superster' },
    weather: {
      clear: 'Heldere lucht en een schitterende grasmat!',
      rain: 'Het regent pijpenstelen! De bal stuitert gevaarlijk door.',
      snow: 'Sneeuwvlokken op het veld! Het wordt glibberen en glijden.',
      sleet: 'Natte sneeuw! Een mix van regen en sneeuw maakt het veld spekglad.',
      sunny: 'Volle zon! Extra snelheid en snoeiharde schoten.',
      night: 'De lichtmasten branden volop voor deze avondwedstrijd!'
    },
    lines: {
      start: ['Het fluitsignaal klinkt, we zijn begonnen!', 'Aftrap genomen! Maak je borst maar nat!'],
      own_goal: ['OEF, EIGEN DOELPUNT! {p} tikt hem in eigen doel! ({sc})'],
      goal_pwr: ['WAT EEN KOGEL! {p} knalt hem keihard tegen de touwen! GOAL! ({sc})'],
      goal_ast: ['Strakke voorzet van {a}, afgemaakt door {p}! GOAL! ({sc})'],
      goal_eq: ['GELIJKMAKER! {p} brengt de stand op {sc}!'],
      goal: ['DOELPUNT! {p} schiet raak voor {tm}! ({sc})', 'HEERLIJK AFGEMAAKT! {p} vindt de verre hoek! ({sc})'],
      save: ['WAT EEN REDDING! {p} zweeft naar de hoek!'],
      offside: ['VLAG OMHOOG! Buitenspel voor {p}!'],
      double: ['TWEEDE GOAL! {p} maakt zijn dubbelslag compleet! ({sc})'],
      hattrick: ['HATTRICK! {p} schiet nummer {n} binnen! ({sc})'],
      steal: ['STERKE ONDERSCHEPPING van {p} tegenover {a}!'],
      pressure: ['GEVAARLIJK SCHOT van {p}!'],
      near_miss: ['OP DE PAAL! Dat scheelde helemaal niets!'],
      pass_chain: ['Prachtig tiki-taka van {tm}!'],
      pass: ['{p} passt zuiver naar {a}.'],
      powerup: ['LET OP! {p} pakt {pw}!'],
      end_draw: ['EINDIGT GELIJK! Het blijft {sc} in deze thriller!'],
      end_win: ['AFGELOPEN! {tm} wint knap met {sc}!']
    }
  },
  pl: {
    bcp47: 'pl-PL',
    redTeam: 'Czerwoni',
    blueTeam: 'Niebiescy',
    defaultPlayer: 'Zawodnik',
    teammate: 'kolegi z drużyny',
    openSpace: 'wolne pole',
    powerups: { hawk: 'Strzał Jastrzębia', fire: 'Ognisty Strzał', speed: 'Turbosprint', magnet: 'Magnes', giant: 'Olbrzym', freeze: 'Mroźna Aura', curve: 'Podkręcony Strzał', dash: 'Rakietowy Zryw', shrink: 'Zwinny Maluch', longshot: 'Snajper', heavy: 'Ciężki Czołg', star: 'Super Gwiazda' },
    weather: {
      clear: 'Czyste niebo, idealne warunki do gry.',
      rain: 'Pada deszcz! Murawa staje się niezwykle szybka.',
      snow: 'Śnieg pada na boisko! Bardzo śliska nawierzchnia.',
      sleet: 'Deszcz ze śniegiem! Trudne, zimowe warunki na stadionie.',
      sunny: 'Pełne słońce! Jeszcze szybsze tempo i mocniejsze strzały.',
      night: 'Jupitery rozświetlają stadion! Znakomity wieczorny mecz.'
    },
    lines: {
      start: ['Sędzia gwiżdże, zaczynamy wielki mecz!', 'Pierwszy gwizdek! Piłka już w grze!'],
      own_goal: ['ALEŻ PECH! Samobójcze trafienie {p}! ({sc})'],
      goal_pwr: ['CO ZA RAKIETA! {p} rozrywa siatkę! GOOOL! ({sc})'],
      goal_ast: ['Świetne podanie od {a}, wykończenie {p}! GOOOL! ({sc})'],
      goal_eq: ['MAMY REMIS! {p} wyrównuje na {sc}!'],
      goal: ['GOOOOL! {p} pakuje piłkę do bramki! ({sc})', 'PIĘKNY GOL! {p} trafia dla {tm}! ({sc})'],
      save: ['GENIALNA INTERWENCJA! {p} ratuje zespół!'],
      offside: ['CHORĄGIEWKA W GÓRZE! {p} na spalonym!'],
      double: ['DUBLET {p}! Drugi gol tego zawodnika! ({sc})'],
      hattrick: ['HAT-TRICK! {p} zdobywa bramkę numer {n}! ({sc})'],
      steal: ['ŚWIETNY PRZECHWYT {p} przed {a}!'],
      pressure: ['GROŹNY STRZAŁ w wykonaniu {p}!'],
      near_miss: ['SŁUPEK! Zabrakło milimetrów!'],
      pass_chain: ['Piękna wymiana podań w wykonaniu {tm}!'],
      pass: ['Dobre zagranie {p} w kierunku {a}.'],
      powerup: ['UWAGA! {p} aktywuje {pw}!'],
      end_draw: ['KONIEC MECZU! Zacięty bój kończy się remisem {sc}!'],
      end_win: ['OSTATNI GWIZDEK! {tm} zwycięża {sc}!']
    }
  },
  ru: {
    bcp47: 'ru-RU',
    redTeam: 'Красные',
    blueTeam: 'Синие',
    defaultPlayer: 'Игрок',
    teammate: 'партнёра',
    openSpace: 'свободную зону',
    powerups: { hawk: 'Удар Ястреба', fire: 'Огненный удар', speed: 'Турбо-рывок', magnet: 'Магнит', giant: 'Гигант', freeze: 'Ледяная аура', curve: 'Кручёный удар', dash: 'Ракетный рывок', shrink: 'Юркий малыш', longshot: 'Снайпер', heavy: 'Тяжёлый танк', star: 'Суперзвезда' },
    weather: {
      clear: 'Ясная погода, газон в отличном состоянии.',
      rain: 'Пошёл дождь! Поле становится быстрым и скользким.',
      snow: 'Стадион засыпает снегом! Игроки скользят по газону.',
      sleet: 'Мокрый снег с дождём! Очень скользкое и вязкое поле.',
      sunny: 'Яркое солнце! Скорости и сила ударов растут!',
      night: 'Включены прожекторы стадиона, впереди ночная битва!'
    },
    lines: {
      start: ['Стартовый свисток! Матч начался!', 'Мяч в центре поля, поехали!'],
      own_goal: ['ДОСАДНЫЙ АВТОГОЛ! {p} срезает мяч в свои ворота! ({sc})'],
      goal_pwr: ['ВОТ ЭТО ПУШКА! {p} вколачивает мяч в девятку! ГООООЛ! ({sc})'],
      goal_ast: ['Шикарный пас от {a}, и {p} точен! ГООООЛ! ({sc})'],
      goal_eq: ['СЧЁТ РАВНЫЙ! {p} сравнивает — {sc}!'],
      goal: ['ГООООЛ! {p} отправляет мяч точно в угол! ({sc})', 'БРАВО! {p} забивает за команду {tm}! ({sc})'],
      save: ['НЕВЕРОЯТНЫЙ СЕЙВ! {p} тащит мёртвый мяч!'],
      offside: ['ФЛАЖОК ПОДНЯТ! Офсайд у игрока {p}!'],
      double: ['ДУБЛЬ! {p} забивает второй мяч в матче! ({sc})'],
      hattrick: ['ХЕТ-ТРИК! {p} оформляет {n}-й гол! Фантастика! ({sc})'],
      steal: ['ОТЛИЧНЫЙ ОТБОР! {p} перехватывает мяч у {a}!'],
      pressure: ['ОПАСНЫЙ МОМЕНТ! Мощный удар от {p}!'],
      near_miss: ['ШТАНГА! Мяч чудом не оказался в сетке!'],
      pass_chain: ['Настоящая тики-така от команды {tm}!'],
      pass: ['Отличная передача от {p} на {a}.'],
      powerup: ['ВНИМАНИЕ! {p} забирает {pw}!'],
      end_draw: ['ФИНАЛЬНЫЙ СВИСТОК! Боевая ничья {sc}!'],
      end_win: ['МАТЧ ОКОНЧЕН! Победа команды {tm} со счётом {sc}!']
    }
  },
  ar: {
    bcp47: 'ar-SA',
    redTeam: 'الفريق الأحمر',
    blueTeam: 'الفريق الأزرق',
    defaultPlayer: 'اللاعب',
    teammate: 'زميله',
    openSpace: 'المساحة الخالية',
    powerups: { hawk: 'تسديدة الصقر', fire: 'الضربة النارية', speed: 'سرعة فائقة', magnet: 'المغناطيس', giant: 'اللاعب العملاق', freeze: 'هالة التجميد', curve: 'تسديدة ملتفة', dash: 'اندفاع صاروخي', shrink: 'رشيق صغير', longshot: 'قناص المرمى', heavy: 'الدبابة الثقيلة', star: 'النجم الخارق' },
    weather: {
      clear: 'الأجواء صافية وأرضية الملعب مثالية.',
      rain: 'بدأت الأمطار بالهطول! أرضية زلقة وسرعة عالية للكرة.',
      snow: 'الثلوج تغطي الملعب! التحكم بالكرة أصبح تحدياً كبيراً.',
      sleet: 'أمطار مخلوطة بالثلوج! أجواء شتوية قاسية وزلقة جداً.',
      sunny: 'شمس ساطعة! توقعوا سرعة أكبر وتسديدات صاروخية.',
      night: 'أضواء الملعب الكاشفة تضيء سماء هذه المواجهة الليلية!'
    },
    lines: {
      start: ['صافرة البداية تنطلق والمواجهة الكبيرة تبدأ الآن!', 'الكرة في اللعب! نتمنى لكم مباراة ممتعة.'],
      own_goal: ['يا لسوء الحظ! هدف عكسي عن طريق {p}! ({sc})'],
      goal_pwr: ['صاروخ لا يُصد ولا يُرد! {p} يهز الشباك بقوة! جوووول! ({sc})'],
      goal_ast: ['تمريرة حاسمة من {a} ولمسة ساحرة من {p}! جوووول! ({sc})'],
      goal_eq: ['هدف التعادل! {p} يعيد المباراة لنقطة البداية: {sc}!'],
      goal: ['جوووول! {p} يسجل هدفاً رائعاً! ({sc})', 'يا له من هدف! {p} يتألق لصالح {tm}! ({sc})'],
      save: ['تصدي خيالي من {p}! أنقذ مرماه ببراعة!'],
      offside: ['الراية مرفوعة! تسلل على {p}!'],
      double: ['ثنائية رائعة! {p} يسجل هدفه الثاني! ({sc})'],
      hattrick: ['هاتريك تاريخي! {p} يصل للهدف رقم {n}! ({sc})'],
      steal: ['افتكاك ممتاز للكرة من {p} أمام {a}!'],
      pressure: ['هجمة خطيرة وتسديدة من {p}!'],
      near_miss: ['في القائم! سنتيمترات قليلة منعت الهدف!'],
      pass_chain: ['تمريرات متتالية رائعة من {tm}!'],
      pass: ['تمريرة جميلة من {p} نحو {a}.'],
      powerup: ['انتبهوا! {p} حصل على {pw}!'],
      end_draw: ['صافرة النهاية! تعادل مثير بنتيجة {sc}!'],
      end_win: ['انتهت المباراة! {tm} يفوز بنتيجة {sc}!']
    }
  },
  uk: {
    bcp47: 'uk-UA', redTeam: 'Червоні', blueTeam: 'Сині', defaultPlayer: 'Гравець', teammate: 'партнера', openSpace: 'вільну зону',
    powerups: { hawk: 'Удар Яструба', fire: 'Вогняний удар', speed: 'Турбо', magnet: 'Магніт', giant: 'Велетень', freeze: 'Крижана аура', curve: 'Закручений удар', dash: 'Ракетний ривок', shrink: 'Швидкий малюк', longshot: 'Снайпер', heavy: 'Важкий танк', star: 'Суперзірка' },
    weather: { clear: 'Ясна погода, чудовий газон.', rain: 'Дощ! Слизьке поле та швидкий м’яч.', snow: 'Снігопад! Гравці ковзають по газону.', sleet: 'Мокрий сніг із дощем! Дуже слизьке поле.', sunny: 'Сонячно! Швидша гра та потужні удари.', night: 'Увімкнені прожектори, чудовий нічний матч!' },
    lines: {
      start: ['Свисток арбітра! Матч розпочався!'], own_goal: ['АВТОГОЛ! Неприємний рикошет від {p}! ({sc})'],
      goal_pwr: ['ФАНТАСТИЧНА ГАРМАТА! {p} розстрілює ворота! ГООООЛ! ({sc})'], goal_ast: ['Класний пас від {a}, точний удар {p}! ГООООЛ! ({sc})'],
      goal_eq: ['НІЧИЯ! {p} зрівнює рахунок {sc}!'], goal: ['ГООООЛ! {p} забиває для {tm}! ({sc})'], save: ['БОЖЕВІЛЬНИЙ СЕЙВ від {p}!'],
      offside: ['ОФСАЙД! {p} потрапив у положення поза грою!'], near_miss: ['ШТАНГА! Сантиметри до голу!'],
      pass_chain: ['Тікі-така від {tm}! Чудовий контроль м’яча!'], pass: ['Точна передача від {p} на {a}.'],
      powerup: ['УВАГА! {p} підібрав {pw}!'], end_draw: ['ФІНАЛЬНИЙ СВИСТОК! Нічия {sc}!'], end_win: ['МАТЧ ЗАВЕРШЕНО! Перемога {tm} {sc}!']
    }
  },
  ro: {
    bcp47: 'ro-RO', redTeam: 'Echipa Roșie', blueTeam: 'Echipa Albastră', defaultPlayer: 'Jucător', teammate: 'coleg', openSpace: 'spațiul liber',
    powerups: { hawk: 'Șut Șoim', fire: 'Șut de Foc', speed: 'Sprint Turbo', magnet: 'Magnet', giant: 'Uriaș', freeze: 'Aură de Gheață', curve: 'Șut cu Efect', dash: 'Salt Rachetă', shrink: 'Pitic Rapid', longshot: 'Lunetist', heavy: 'Tanc Greu', star: 'Super Stea' },
    weather: { clear: 'Cer senin și gazon perfect.', rain: 'Plouă torențial! Teren rapid și alunecos.', snow: 'Ninge pe stadion! Teren alunecos.', sleet: 'Lapoviță! Ploaie cu ninsoare pe gazon.', sunny: 'Soare puternic! Viteză și șuturi tari.', night: 'Nocturnă aprinsă pentru un meci spectaculos!' },
    lines: {
      start: ['Arbitrul fluieră startul partidei!'], own_goal: ['AUTOGOL! Ghinion teribil pentru {p}! ({sc})'],
      goal_pwr: ['RACHETĂ! {p} marchează fabulos! GOOOL! ({sc})'], goal_ast: ['Pasă decisivă de la {a}, gol {p}! GOOOL! ({sc})'],
      goal_eq: ['EGALARE! {p} face {sc}!'], goal: ['GOOOOL! {p} înscrie pentru {tm}! ({sc})'], save: ['PARADĂ FABULOASĂ reușită de {p}!'],
      offside: ['FANION RIDICAT! Ofsaid la {p}!'], near_miss: ['BARĂ! Mingea lovește lemnul porții!'],
      pass_chain: ['Pase superbe legate de {tm}!'], pass: ['Pasă bună a lui {p} către {a}.'],
      powerup: ['ATENȚIE! {p} activează {pw}!'], end_draw: ['FINAL! Egalitate spectaculoasă {sc}!'], end_win: ['VICTORIE {tm} cu {sc}!']
    }
  },
  el: {
    bcp47: 'el-GR', redTeam: 'Κόκκινη Ομάδα', blueTeam: 'Μπλε Ομάδα', defaultPlayer: 'Παίκτης', teammate: 'συμπαίκτη', openSpace: 'κενό χώρο',
    powerups: { hawk: 'Σουτ Γεράκι', fire: 'Φλεγόμενο Σουτ', speed: 'Σπριντ Τούρμπο', magnet: 'Μαγνήτης', giant: 'Γίγαντας', freeze: 'Παγωμένη Αύρα', curve: 'Φαλτσαριστό Σουτ', dash: 'Εκτίναξη Πυραύλου', shrink: 'Ευέλικτος Μικρός', longshot: 'Ελεύθερος Σκοπευτής', heavy: 'Βαρύ Τανκ', star: 'Σούπερ Αστέρι' },
    weather: { clear: 'Καθαρός ουρανός, ιδανικό γήπεδο.', rain: 'Βροχή στο γήπεδο! Ολισθηρός αγωνιστικός χώρος.', snow: 'Χιονίζει! Πολύ γλιστερό τερέν.', sleet: 'Χιονόνερο στο γήπεδο! Δύσκολες συνθήκες.', sunny: 'Ηλιοφάνεια! Μεγαλύτερη ταχύτητα και δυνατά σουτ.', night: 'Οι προβολείς άναψαν για μεγάλη βραδινή μάχη!' },
    lines: {
      start: ['Σέντρα στον μεγάλο αγώνα!'], own_goal: ['ΑΥΤΟΓΚΟΛ! Άτυχη στιγμή για τον {p}! ({sc})'],
      goal_pwr: ['ΚΕΡΑΥΝΟΣ! Ο {p} στέλνει την μπάλα στα δίχτυα! ΓΚΟΟΟΛ! ({sc})'], goal_ast: ['Ασίστ από τον {a}, γκολ ο {p}! ΓΚΟΟΟΛ! ({sc})'],
      goal_eq: ['ΙΣΟΦΑΡΙΣΗ! Ο {p} κάνει το {sc}!'], goal: ['ΓΚΟΟΟΛ! Ο {p} σκοράρει για {tm}! ({sc})'], save: ['ΤΕΡΑΣΤΙΑ ΑΠΟΚΡΟΥΣΗ από τον {p}!'],
      offside: ['ΣΗΜΑΙΑ ΨΗΛΑ! Οφσάιντ ο {p}!'], near_miss: ['ΔΟΚΑΡΙ! Άγγιξε το γκολ!'],
      pass_chain: ['Τρομερή κυκλοφορία μπάλας από {tm}!'], pass: ['Ωραία πάσα του {p} προς {a}.'],
      powerup: ['ΠΡΟΣΟΧΗ! Ο {p} πήρε {pw}!'], end_draw: ['ΛΗΞΗ! Ισοπαλία {sc}!'], end_win: ['ΤΕΛΟΣ! Νίκη για {tm} με {sc}!']
    }
  },
  cs: {
    bcp47: 'cs-CZ', redTeam: 'Červení', blueTeam: 'Modří', defaultPlayer: 'Hráč', teammate: 'spoluhráče', openSpace: 'volného prostoru',
    powerups: { hawk: 'Jestřábí rána', fire: 'Ohnivá střela', speed: 'Turbo sprint', magnet: 'Magnet', giant: 'Obr', freeze: 'Ledová aura', curve: 'Falešná střela', dash: 'Raketový únik', shrink: 'Mrštný prcek', longshot: 'Odstřelovač', heavy: 'Těžký tank', star: 'Superhvězda' },
    weather: { clear: 'Jasné nebe, skvělý trávník.', rain: 'Prší! Míč na mokré trávě zrychluje.', snow: 'Sněží! Kluzký povrch pro všechny hráče.', sleet: 'Déšť se sněhem! Těžký a kluzký terén.', sunny: 'Slunce svítí! Vyšší tempo a tvrdší rány.', night: 'Reflektory svítí, parádní večerní duel!' },
    lines: {
      start: ['Rozhodčí pískl, zápas právě začal!'], own_goal: ['SMOLNÝ VLASTNÍ GÓL! {p} si dal vlastní branku! ({sc})'],
      goal_pwr: ['RAKETA JAKO HROM! {p} nedal brankáři šanci! GÓÓÓL! ({sc})'], goal_ast: ['Skvělá nahrávka od {a} a {p} zakončuje! GÓÓÓL! ({sc})'],
      goal_eq: ['VYROVNÁNO! {p} srovnává na {sc}!'], goal: ['GÓÓÓL! {p} dává gól za {tm}! ({sc})'], save: ['FAMÓZNÍ ZÁKROK brankáře {p}!'],
      offside: ['PRAPOREK NAHOŘE! {p} v ofsajdu!'], near_miss: ['TYČ! Chyběly centimetry!'],
      pass_chain: ['Parádní kombinace týmu {tm}!'], pass: ['Přesná přihrávka od {p} na {a}.'],
      powerup: ['POZOR! {p} bere {pw}!'], end_draw: ['KONEC ZÁPASU! Remíza {sc}!'], end_win: ['KONEC! {tm} vítězí {sc}!']
    }
  },
  hu: {
    bcp47: 'hu-HU', redTeam: 'Piros Csapat', blueTeam: 'Kék Csapat', defaultPlayer: 'Játékos', teammate: 'csapattársához', openSpace: 'üres területre',
    powerups: { hawk: 'Sólyomlövés', fire: 'Tűzlövés', speed: 'Turbó', magnet: 'Mágnes', giant: 'Óriás', freeze: 'Fagyos aura', curve: 'Csavart lövés', dash: 'Rakéta sprint', shrink: 'Fürge törpe', longshot: 'Mesterlövész', heavy: 'Nehéz tank', star: 'Szupercsillag' },
    weather: { clear: 'Tiszta égbolt, hibátlan gyep.', rain: 'Esik az eső! Csúszós pálya és gyors labda.', snow: 'Havazás a pályán! Óvatosan a kanyarokban.', sleet: 'Havas eső! Kőkemény téli viszonyok.', sunny: 'Napsütés! Még gyorsabb játék és erősebb lövések.', night: 'Felfénylenek a reflektorok, remek esti meccs!' },
    lines: {
      start: ['Sípszó! Elkezdődött a nagy mérkőzés!'], own_goal: ['ÖNGÓL! {p} balszerencsésen a saját kapujába talált! ({sc})'],
      goal_pwr: ['BOMBALÖVÉS! {p} védhetetlenül a léc alá vágta! GÓÓÓL! ({sc})'], goal_ast: ['{a} remek passzát {p} értékesítette! GÓÓÓL! ({sc})'],
      goal_eq: ['EGYENLÍTÉS! {p} góljával {sc}!'], goal: ['GÓÓÓL! {p} betalál a {tm} színeiben! ({sc})'], save: ['BRILIÁNS VÉDÉS! {p} hatalmasat hárít!'],
      offside: ['LES! {p} túl korán indult el!'], near_miss: ['KAPUFA! Centiken múlott!'],
      pass_chain: ['Gyönyörű tiki-taka a {tm} részéről!'], pass: ['{p} szépen játssza meg a labdát {a} irányába.'],
      powerup: ['FIGYELEM! {p} megszerezte: {pw}!'], end_draw: ['VÉGE! Izgalmas {sc} döntetlen!'], end_win: ['LEFÚJÁS! Győzött a {tm} ({sc})!']
    }
  },
  sv: {
    bcp47: 'sv-SE', redTeam: 'Röda Laget', blueTeam: 'Blåa Laget', defaultPlayer: 'Spelare', teammate: 'lagkamraten', openSpace: 'fri yta',
    powerups: { hawk: 'Hökskott', fire: 'Eldskott', speed: 'Turbosprint', magnet: 'Magnet', giant: 'Jätte', freeze: 'Isaura', curve: 'Skruvat skott', dash: 'Raketryck', shrink: 'Kvick Liten', longshot: 'Prickskytt', heavy: 'Tung Stridsvagn', star: 'Superstjärna' },
    weather: { clear: 'Klart väder och perfekt gräs.', rain: 'Ösregn! Hal plan och snabb boll.', snow: 'Snöfall över arenan! Halt underlag.', sleet: 'Snöblandat regn! Tuffa vinterförhållanden.', sunny: 'Strålande sol! Högt tempo och stenhårda skott.', night: 'Strålkastarna lyser upp kvällsmatchen!' },
    lines: {
      start: ['Domaren blåser igång matchen!'], own_goal: ['SJÄLVMÅL! Olyckligt ingripande av {p}! ({sc})'],
      goal_pwr: ['VILKEN RÖKARE! {p} dunkar in bollen! MÅÅÅL! ({sc})'], goal_ast: ['Smörpass från {a}, kliniskt avslut av {p}! MÅÅÅL! ({sc})'],
      goal_eq: ['KVITTERING! {p} sätter {sc}!'], goal: ['MÅÅÅL! {p} nätar för {tm}! ({sc})'], save: ['FANTASTISK RÄDDNING av {p}!'],
      offside: ['FLAGGAN UPPE! {p} avvinkad för offside!'], near_miss: ['I STOLPEN! Millimeter från mål!'],
      pass_chain: ['Härligt kortpassningsspel av {tm}!'], pass: ['Fin passning av {p} mot {a}.'],
      powerup: ['SE UPP! {p} tar {pw}!'], end_draw: ['SLUT! En riktig rysare slutar {sc}!'], end_win: ['SLUTSIGNAL! {tm} vinner med {sc}!']
    }
  },
  no: {
    bcp47: 'nb-NO', redTeam: 'Rødt Lag', blueTeam: 'Blått Lag', defaultPlayer: 'Spiller', teammate: 'medspilleren', openSpace: 'ledig rom',
    powerups: { hawk: 'Haukskudd', fire: 'Flamme-skudd', speed: 'Turbosprint', magnet: 'Magnet', giant: 'Kjempe', freeze: 'Is-aura', curve: 'Skruskudd', dash: 'Rakettrykk', shrink: 'Kjapp Liten', longshot: 'Skarpskytter', heavy: 'Tung Tank', star: 'Superstjerne' },
    weather: { clear: 'Klart vær og fin matte.', rain: 'Regnet høljer ned! Glatt gress.', snow: 'Snøvær på stadion! Svært glatt dekke.', sleet: 'Sludd! Regn og snø skaper krevende forhold.', sunny: 'Solskinn! Høy fart og knallharde skudd.', night: 'Flomlysene er tent for kveldskamp!' },
    lines: {
      start: ['Dommeren blåser i gang kampen!'], own_goal: ['SELVMÅL! Uheldig berøring av {p}! ({sc})'],
      goal_pwr: ['FOR ET KANNONSKUDD! {p} hamrer den inn! MÅÅÅL! ({sc})'], goal_ast: ['Strålende pasning fra {a}, {p} setter den! MÅÅÅL! ({sc})'],
      goal_eq: ['UTLIGNING! {p} gjør {sc}!'], goal: ['MÅÅÅL! {p} scorer for {tm}! ({sc})'], save: ['UTROLIG REDNING av {p}!'],
      offside: ['FLAGGET ER OPPE! Offside på {p}!'], near_miss: ['I STOLPEN! Centimeter unna!'],
      pass_chain: ['Lekker tiki-taka fra {tm}!'], pass: ['Fin pasning fra {p} mot {a}.'],
      powerup: ['PASS PÅ! {p} henter {pw}!'], end_draw: ['SLUTT! Det ender uavgjort {sc}!'], end_win: ['KAMPEN ER OVER! {tm} vinner {sc}!']
    }
  },
  da: {
    bcp47: 'da-DK', redTeam: 'Rødt Hold', blueTeam: 'Blåt Hold', defaultPlayer: 'Spiller', teammate: 'holdkammeraten', openSpace: 'det frie rum',
    powerups: { hawk: 'Høgeskud', fire: 'Ildskud', speed: 'Turbosprint', magnet: 'Magnet', giant: 'Kæmpe', freeze: 'Is-aura', curve: 'Skruet skud', dash: 'Raket-rych', shrink: 'Væver Lille', longshot: 'Snigskytte', heavy: 'Tung Kampvogn', star: 'Superstjerne' },
    weather: { clear: 'Klart vejr og flot bane.', rain: 'Regnvejr! Lynhurtig og glat bane.', snow: 'Snefald over stadion! Glat græstæppe.', sleet: 'Sludvejr! Både regn og sne over banen.', sunny: 'Solskin! Ekstra fart og hårde skud.', night: 'Projektørerne lyser op til aftenkamp!' },
    lines: {
      start: ['Kampen er fløjtet i gang!'], own_goal: ['SELMÅL! Uheldig afretning af {p}! ({sc})'],
      goal_pwr: ['SIKKE EN KASSE! {p} brager bolden ind! MÅÅÅL! ({sc})'], goal_ast: ['Perfekt pasning fra {a}, {p} scorer! MÅÅÅL! ({sc})'],
      goal_eq: ['UDLIGNING! {p} gør det til {sc}!'], goal: ['MÅÅÅL! {p} scorer for {tm}! ({sc})'], save: ['KÆMPE REDNING af {p}!'],
      offside: ['FLAGET OPPE! Offside dømt mod {p}!'], near_miss: ['PÅ STOLPEN! Hvor var det tæt på!'],
      pass_chain: ['Flot tiki-taka-spil af {tm}!'], pass: ['God aflevering fra {p} til {a}.'],
      powerup: ['PAS PÅ! {p} tager {pw}!'], end_draw: ['SLUT! Kampen ender uafgjort {sc}!'], end_win: ['SLUTFLØJT! {tm} vinder {sc}!']
    }
  },
  fi: {
    bcp47: 'fi-FI', redTeam: 'Punainen', blueTeam: 'Sininen', defaultPlayer: 'Pelaaja', teammate: 'joukkuetoverille', openSpace: 'vapaaseen tilaan',
    powerups: { hawk: 'Haukkalaukaus', fire: 'Tulilaukaus', speed: 'Turbokiito', magnet: 'Magneetti', giant: 'Jätti', freeze: 'Jääkehä', curve: 'Kierrelaukaus', dash: 'Rakettilähtö', shrink: 'Ketterä Pieni', longshot: 'Tarkka-ampuja', heavy: 'Raskas Tankki', star: 'Supertähti' },
    weather: { clear: 'Selkeä sää ja loistava nurmi.', rain: 'Sataa! Liukas kenttä ja nopea pallo.', snow: 'Lumisade peittää kentän! Liukasta on.', sleet: 'Räntäsade! Lunta ja vettä yhtä aikaa.', sunny: 'Aurinko paistaa! Vauhtia ja kovia vetoja.', night: 'Valonheittimet palavat upeassa iltaottelussa!' },
    lines: {
      start: ['Peli käynnistyy alkuvihellyksestä!'], own_goal: ['OMA MAALI! Ikävä epäonni pelaajalle {p}! ({sc})'],
      goal_pwr: ['MIKÄ POMMI! {p} täräyttää verkon tötterölle! MAAALI! ({sc})'], goal_ast: ['Upea syöttö {a}, kliininen viimeistely {p}! MAAALI! ({sc})'],
      goal_eq: ['TASOITUS! {p} tuo pelin lukemiin {sc}!'], goal: ['MAAALI! {p} iskee joukkueelle {tm}! ({sc})'], save: ['USKOMATON TORJUNTA! {p} venyy eteen!'],
      offside: ['LIPPU YLHÄÄLLÄ! {p} paitsiossa!'], near_miss: ['TOLPPA! Senttien päässä maalista!'],
      pass_chain: ['Upeaa lyhytsyöttöpeliä joukkueelta {tm}!'], pass: ['Nätti syöttö pelaajalta {p} kohti: {a}.'],
      powerup: ['VAROITUS! {p} nappaa: {pw}!'], end_draw: ['LOPPUVIHELLYS! Tasapeli {sc}!'], end_win: ['OTTELU PÄÄTTYY! {tm} voittaa {sc}!']
    }
  },
  bg: {
    bcp47: 'bg-BG', redTeam: 'Червените', blueTeam: 'Сините', defaultPlayer: 'Играч', teammate: 'съотборник', openSpace: 'празното пространство',
    powerups: { hawk: 'Ястребов удар', fire: 'Огнен удар', speed: 'Турбо спринт', magnet: 'Магнит', giant: 'Гигант', freeze: 'Ледена аура', curve: 'Фалцов удар', dash: 'Ракетен спринт', shrink: 'Пъргав малък', longshot: 'Снайперист', heavy: 'Тежък танк', star: 'Супер звезда' },
    weather: { clear: 'Ясно време и отличен терен.', rain: 'Дъжд! Теренът е хлъзгав и бърз.', snow: 'Сняг вали над стадиона! Много хлъзгаво.', sleet: 'Суграшица! Дъжд и сняг усложняват играта.', sunny: 'Слънце! По-бърза игра и силни удари.', night: 'Прожекторите светят за невероятен нощен мач!' },
    lines: {
      start: ['Начален съдийски сигнал! Мачът започна!'], own_goal: ['АВТОГОЛ! Нещастно отиграване на {p}! ({sc})'],
      goal_pwr: ['СНАРЯД В МРЕЖАТА! {p} разстреля вратаря! ГОООЛ! ({sc})'], goal_ast: ['Прекрасен пас от {a} и гол на {p}! ГОООЛ! ({sc})'],
      goal_eq: ['РАВЕНСТВО! {p} изравнява за {sc}!'], goal: ['ГОООЛ! {p} бележи за {tm}! ({sc})'], save: ['СПАСЯВАНЕ ОТ СВЕТОВНА КЛАСА от {p}!'],
      offside: ['ЗАСАДА! {p} попадна зад защитата!'], near_miss: ['ГРЕДА! Милиметри разделиха топката от гола!'],
      pass_chain: ['Страхотна комбинация от {tm}!'], pass: ['Точно подаване от {p} към {a}.'],
      powerup: ['ВНИМАНИЕ! {p} взе {pw}!'], end_draw: ['КРАЙ НА МАЧА! Равенство {sc}!'], end_win: ['ПОСЛЕДЕН СЪДИЙСКИ СИГНАЛ! Победа за {tm} с {sc}!']
    }
  },
  sr: {
    bcp47: 'sr-RS', redTeam: 'Crveni', blueTeam: 'Plavi', defaultPlayer: 'Igrač', teammate: 'saigraču', openSpace: 'prazan prostor',
    powerups: { hawk: 'Sokolov udarac', fire: 'Vatreni šut', speed: 'Turbo sprint', magnet: 'Magnet', giant: 'Džin', freeze: 'Ledena aura', curve: 'Felš šut', dash: 'Raketni zalet', shrink: 'Okretni mališa', longshot: 'Snajper', heavy: 'Teški tenk', star: 'Super zvezda' },
    weather: { clear: 'Vedro vreme i odličan teren.', rain: 'Kiša pada! Lopta brzo klizi po travi.', snow: 'Sneg prekriva teren! Klizava podloga.', sleet: 'Susnežica! Kiša i sneg otežavaju kontrolu.', sunny: 'Sunce sija! Brža igra i snažniji šutevi.', night: 'Reflektori sijaju pod noćnim nebom!' },
    lines: {
      start: ['Sudija je dao znak za početak meča!'], own_goal: ['AUTOGOL! Nesrećan potez za {p}! ({sc})'],
      goal_pwr: ['KAKVA BOMBA! {p} cepa mrežu! GOOOL! ({sc})'], goal_ast: ['Sjajna asistencija {a}, siguran gol {p}! GOOOL! ({sc})'],
      goal_eq: ['IZJEDNAČENJE! {p} pogađa za {sc}!'], goal: ['GOOOOL! {p} pogađa za {tm}! ({sc})'], save: ['NEVEROVATNA ODBRANA golmana {p}!'],
      offside: ['OFSAJD! Zastavica je gore za {p}!'], near_miss: ['STATIVA! Centimetri su odlučivali!'],
      pass_chain: ['Odlična tiki-taka igra ekipe {tm}!'], pass: ['Lepo dodavanje {p} prema {a}.'],
      powerup: ['PAŽNJA! {p} uzima {pw}!'], end_draw: ['KRAJ! Nerešeno {sc}!'], end_win: ['KRAJ MEČA! {tm} pobeđuje {sc}!']
    }
  },
  hr: {
    bcp47: 'hr-HR', redTeam: 'Crveni', blueTeam: 'Plavi', defaultPlayer: 'Igrač', teammate: 'suigraču', openSpace: 'prazan prostor',
    powerups: { hawk: 'Sokolov udarac', fire: 'Vatreni šut', speed: 'Turbo sprint', magnet: 'Magnet', giant: 'Div', freeze: 'Ledena aura', curve: 'Felš udarac', dash: 'Raketni trk', shrink: 'Okretni mali', longshot: 'Snajper', heavy: 'Teški tenk', star: 'Super zvijezda' },
    weather: { clear: 'Vedro vrijeme i sjajan travnjak.', rain: 'Kiša pada! Teren je mokar i brz.', snow: 'Snijeg pada po stadionu! Sklizak teren.', sleet: 'Susnježica! Kiša i snijeg zajedno.', sunny: 'Sunčano! Brža igra i jači udarci.', night: 'Reflektori gore za sjajnu noćnu utakmicu!' },
    lines: {
      start: ['Počela je utakmica! Sretno obim momčadima!'], own_goal: ['AUTOGOL! Nesretan potez za {p}! ({sc})'],
      goal_pwr: ['BOMBA! {p} para mrežu! GOOOL! ({sc})'], goal_ast: ['Fantastično dodavanje {a}, {p} pogađa! GOOOL! ({sc})'],
      goal_eq: ['IZJEDNAČENJE! {p} vraća rezultat na {sc}!'], goal: ['GOOOOL! {p} zabija za {tm}! ({sc})'], save: ['ČUDESNA OBRANA! {p} spašava siguran gol!'],
      offside: ['ZALEĐE! Pomoćni sudac podigao zastavicu za {p}!'], near_miss: ['VRATNICA! Milimetri su nedostajali!'],
      pass_chain: ['Vrhunska tiki-taka momčadi {tm}!'], pass: ['Dobra lopta igrača {p} prema {a}.'],
      powerup: ['OPREZ! {p} uzima {pw}!'], end_draw: ['KRAJ! Neodlučeno {sc}!'], end_win: ['KRAJ UTAKMICE! {tm} slavi {sc}!']
    }
  },
  ka: {
    bcp47: 'ka-GE', redTeam: 'წითელი გუნდი', blueTeam: 'ლურჯი გუნდი', defaultPlayer: 'მოთამაშე', teammate: 'თანაგუნდელს', openSpace: 'თავისუფალ სივრცეში',
    powerups: { hawk: 'შევარდნის დარტყმა', fire: 'ცეცხლოვანი დარტყმა', speed: 'ტურბო სპრინტი', magnet: 'მაგნიტი', giant: 'გიგანტი', freeze: 'ყინულის აურა', curve: 'მოხრილი დარტყმა', dash: 'სარაკეტო აჩქარება', shrink: 'სწრაფი პატარა', longshot: 'სნაიპერი', heavy: 'მძიმე ტანკი', star: 'სუპერ ვარსკვლავი' },
    weather: { clear: 'მოწმენდილი ცა და იდეალური მინდორი.', rain: 'წვიმა წამოვიდა! მოედანი სრიალა გახდა.', snow: 'თოვს სტადიონზე! ფრთხილად თოვლიან საფარზე.', sleet: 'თოვლჭყაპი! წვიმა და თოვლი ერთად.', sunny: 'მზიანი ამინდი! უფრო სწრაფი დარტყმები.', night: 'პროჟექტორები ანთია, ღამის დიდი მატჩი!' },
    lines: {
      start: ['მსაჯის სასტვენი გაისმა, მატჩი დაიწყო!'], own_goal: ['ავტოგოლი! {p} საკუთარ კარში ჩაჭრა ბურთი! ({sc})'],
      goal_pwr: ['სუპერ დარტყმა! {p} კარის ბადე შეარყია! გოოოლ! ({sc})'], goal_ast: ['{a}-ს შესანიშნავი პასი, {p}-ს გოლი! გოოოლ! ({sc})'],
      goal_eq: ['ანგარიში გათანაბრდა! {p} გაიტანა: {sc}!'], goal: ['გოოოლ! {p} გააქვს გოლი ({tm})! ({sc})'], save: ['ფანტასტიკური სეივი {p}-სგან!'],
      offside: ['თამაშგარე! {p} ოფსაიდში დაფიქსირდა!'], near_miss: ['ძელი! სანტიმეტრები დააკლდა გოლს!'],
      pass_chain: ['{tm} ბრწყინვალე კომბინაციას ათამაშებს!'], pass: ['{p} ზუსტი პასი გააკეთა {a}-ს მიმართულებით.'],
      powerup: ['ყურადღება! {p}-მ აიღო {pw}!'], end_draw: ['საფინალო სასტვენი! ფრე {sc}!'], end_win: ['მატჩი დასრულდა! {tm} იგებს {sc}!']
    }
  },
  kk: {
    bcp47: 'kk-KZ', redTeam: 'Қызылдар', blueTeam: 'Көктер', defaultPlayer: 'Ойыншы', teammate: 'серіктесіне', openSpace: 'бос аймаққа',
    powerups: { hawk: 'Сұңқар соққысы', fire: 'Жалынды соққы', speed: 'Турбо жылдамдық', magnet: 'Магнит', giant: 'Алып', freeze: 'Мұз аймағы', curve: 'Бұралған соққы', dash: 'Зымыран серпіні', shrink: 'Епті кішкентай', longshot: 'Мерген', heavy: 'Ауыр танк', star: 'Супер жұлдыз' },
    weather: { clear: 'Ашық аспан, алаң тамаша күйде.', rain: 'Жаңбыр жауып тұр! Алаң тайғақ.', snow: 'Қар жауып кетті! Ойыншылар тайғанақтауы мүмкін.', sleet: 'Қар аралас жаңбыр! Ауа райы өте күрделі.', sunny: 'Күн шықты! Соққылар күшейеді.', night: 'Стадион шамдары жанды, түнгі тартыс!' },
    lines: {
      start: ['Төреші ысқырығы шалынды, ойын басталды!'], own_goal: ['АВТОГОЛ! {p} өз қақпасына соғып алды! ({sc})'],
      goal_pwr: ['ЗЫМЫРАН СОҚҚЫ! {p} торды үзді! ГОООЛ! ({sc})'], goal_ast: ['{a} пас берді, {p} гол соқты! ГОООЛ! ({sc})'],
      goal_eq: ['ЕСЕП ТЕҢЕСТІ! {p} — {sc}!'], goal: ['ГООООЛ! {p} гол соқты! ({sc})'], save: ['КЕРЕМЕТ СЕЙВ! {p} қақпаны құтқарды!'],
      offside: ['ОФСАЙД! {p} ойыннан тыс қалды!'], near_miss: ['БАҒАНА! Голға сәл қалды!'],
      pass_chain: ['{tm} керемет пас алмасуда!'], pass: ['{p} {a} бағытына пас асырды.'],
      powerup: ['НАЗАР! {p} {pw} күшін алды!'], end_draw: ['ОЙЫН БІТТІ! Тең есеп {sc}!'], end_win: ['МАТЧ АЯҚТАЛДЫ! {tm} жеңіске жетті {sc}!']
    }
  },
  uz: {
    bcp47: 'uz-UZ', redTeam: 'Qizillar', blueTeam: 'Ko‘klar', defaultPlayer: 'O‘yinchi', teammate: 'jamoadoshiga', openSpace: 'bo‘sh hududga',
    powerups: { hawk: 'Lochin Zarbasi', fire: 'Olovli Zarba', speed: 'Tezkor Yugurish', magnet: 'Magnit', giant: 'Bahaybat', freeze: 'Muz Qalqoni', curve: 'Buralma Zarba', dash: 'Raketa Shiddati', shrink: 'Chaqqon Kichik', longshot: 'Snayper', heavy: 'Og‘ir Tank', star: 'Super Yulduz' },
    weather: { clear: 'Havo ochiq, maydon aʼlo darajada.', rain: 'Yomg‘ir boshlandi! Maydon sirpanchiq.', snow: 'Qor yog‘moqda! O‘yinchilar sirpanishi mumkin.', sleet: 'Qor aralash yomg‘ir! Qiyin va nam maydon.', sunny: 'Quyoshli havo! Tezlik va kuchli zarbalar.', night: 'Stadion chiroqlari yondi, tungi bahs!' },
    lines: {
      start: ['Hakam hushtagi chalindi, o‘yin boshlandi!'], own_goal: ['AVTOGOL! {p} to‘pni o‘z darvozasiga kiritdi! ({sc})'],
      goal_pwr: ['RAKETA ZARBASI! {p} to‘pni to‘rga mixladi! GOOOOL! ({sc})'], goal_ast: ['{a} uzatdi, {p} gol urdi! GOOOOL! ({sc})'],
      goal_eq: ['HISOB TENGLASHDI! {p} — {sc}!'], goal: ['GOOOOL! {p} jamoasi {tm} uchun gol urdi! ({sc})'], save: ['AJOYIB SEYV! {p} darvozani qutqardi!'],
      offside: ['OFSAYD! {p} o‘yindan tashqari holatda!'], near_miss: ['USTUN! Gol bo‘lishiga sal qoldi!'],
      pass_chain: ['{tm} ajoyib paslar seriyasini ijro etmoqda!'], pass: ['{p} to‘pni {a} tomonga uzatdi.'],
      powerup: ['DIQQAT! {p} {pw} oldi!'], end_draw: ['O‘YIN TUGADI! Durang {sc}!'], end_win: ['G‘ALABA! {tm} {sc} hisobida zafar quchdi!']
    }
  },
  fa: {
    bcp47: 'fa-IR', redTeam: 'تیم قرمز', blueTeam: 'تیم آبی', defaultPlayer: 'بازیکن', teammate: 'هم‌تیمی', openSpace: 'فضای خالی',
    powerups: { hawk: 'شوت شاهین', fire: 'شوت آتشین', speed: 'سرعت توربو', magnet: 'آهنربا', giant: 'غول', freeze: 'هاله یخی', curve: 'شوت کات‌دار', dash: 'جهش موشکی', shrink: 'کوچک چابک', longshot: 'تک‌تیرانداز', heavy: 'تانک سنگین', star: 'سوپر ستاره' },
    weather: { clear: 'هوا صاف و زمین آماده یک بازی بزرگ است.', rain: 'باران می‌بارد! زمین لغزنده شده است.', snow: 'بارش برف روی چمن! کنترل توپ سخت می‌شود.', sleet: 'باران همراه با برف! شرایط کاملاً لغزنده.', sunny: 'آفتاب درخشان! سرعت بالا و شوت‌های کوبنده.', night: 'نورافکن‌ها روشن شد؛ یک شب فوتبالی تماشایی!' },
    lines: {
      start: ['سوت آغاز بازی به صدا درآمد!'], own_goal: ['گل به خودی! بدشانسی بزرگ برای {p}! ({sc})'],
      goal_pwr: ['چه شوت موشکی! {p} دروازه را لرزاند! گــــل! ({sc})'], goal_ast: ['پاس عالی از {a} و ضربه تماشایی {p}! گــــل! ({sc})'],
      goal_eq: ['گل تساوی! {p} حساب کار را {sc} کرد!'], goal: ['گــــل! {p} برای {tm} گلزنی کرد! ({sc})'], save: ['واکنش فوق‌العاده از {p}! مانع گل شد!'],
      offside: ['پرچم بالا رفت! آفساید برای {p}!'], near_miss: ['به تیر دروازه خورد! خیلی نزدیک بود!'],
      pass_chain: ['تیکی‌تاکای عالی از بازیکنان {tm}!'], pass: ['پاس خوب {p} به سمت {a}.'],
      powerup: ['توجه! {p} قدرت {pw} را گرفت!'], end_draw: ['پایان بازی! تساوی مهیج {sc}!'], end_win: ['سوت پایان! پیروزی {tm} با نتیجه {sc}!']
    }
  },
  he: {
    bcp47: 'he-IL', redTeam: 'אדומים', blueTeam: 'כחולים', defaultPlayer: 'שחקן', teammate: 'חבר לקבוצה', openSpace: 'לשטח הפנוי',
    powerups: { hawk: 'בעיטת נץ', fire: 'בעיטת אש', speed: 'ספרינט טורבו', magnet: 'מגנט', giant: 'ענק', freeze: 'הילת קרח', curve: 'בעיטה מסובבת', dash: 'זינוק רקטה', shrink: 'זעיר זריז', longshot: 'צלף', heavy: 'טנק כבד', star: 'סופר כוכב' },
    weather: { clear: 'שמיים בהירים ומגרש מושלם.', rain: 'גשם יורד! המגרש רטוב ומהיר.', snow: 'שלג יורד! משטח חלקלק במיוחד.', sleet: 'גשם מעורב בשלג! תנאים מאתגרים.', sunny: 'שמש חזקה! מהירות ובעיטות חזקות יותר.', night: 'הזרקורים דולקים לקרב ערב ענק!' },
    lines: {
      start: ['שריקת הפתיחה נשמעה, יצאנו לדרך!'], own_goal: ['שער עצמי כואב של {p}! ({sc})'],
      goal_pwr: ['איזה טיל! {p} קורע את הרשת! גווול! ({sc})'], goal_ast: ['בישול נהדר של {a}, סיומת של {p}! גווול! ({sc})'],
      goal_eq: ['שוויון! {p} משווה ל-{sc}!'], goal: ['גווול! {p} כובש עבור {tm}! ({sc})'], save: ['הצלה מדהימה של {p}!'],
      offside: ['דגל למעלה! נבדל של {p}!'], near_miss: ['בקורה! כמעט בפנים!'],
      pass_chain: ['הנעת כדור נהדרת של {tm}!'], pass: ['מסירה יפה של {p} אל {a}.'],
      powerup: ['שימו לב! {p} לקח {pw}!'], end_draw: ['שריקת הסיום! תיקו {sc}!'], end_win: ['סיום המשחק! ניצחון ל{tm} בתוצאה {sc}!']
    }
  },
  hi: {
    bcp47: 'hi-IN', redTeam: 'लाल टीम', blueTeam: 'नीली टीम', defaultPlayer: 'खिलाड़ी', teammate: 'साथी खिलाड़ी', openSpace: 'खाली जगह',
    powerups: { hawk: 'हॉक शॉट', fire: 'फायर शॉट', speed: 'टर्बो स्प्रिंट', magnet: 'मैग्नेट', giant: 'विशाल खिलाड़ी', freeze: 'बर्फीला घेरा', curve: 'कर्व शॉट', dash: 'रॉकेट डैश', shrink: 'तेज़ छोटा खिलाड़ी', longshot: 'स्नाइपर शॉट', heavy: 'हैवी टैंक', star: 'सुपर स्टार' },
    weather: { clear: 'मौसम साफ है और मैदान शानदार है।', rain: 'तेज बारिश शुरू! मैदान फिसलन भरा हो गया है।', snow: 'बर्फबारी हो रही है! नियंत्रण रखना मुश्किल होगा।', sleet: 'बारिश और बर्फ एक साथ! बेहद फिसलन भरा मैदान।', sunny: 'तेज धूप! अब और भी तेज शॉट देखने को मिलेंगे।', night: 'स्टेडियम की फ्लडलाइट्स जल उठी हैं, रात का रोमांचक मुकाबला!' },
    lines: {
      start: ['रेफरी की सीटी और महामुकाबला शुरू!'], own_goal: ['ओह! {p} से आत्मघाती गोल! ({sc})'],
      goal_pwr: ['रॉकेट जैसा शॉट! {p} ने शानदार गोल दागा! गोओल! ({sc})'], goal_ast: ['{a} का बेहतरीन पास और {p} का गोल! गोओल! ({sc})'],
      goal_eq: ['बराबरी! {p} ने स्कोर {sc} किया!'], goal: ['गोओल! {p} ने {tm} के लिए गोल किया! ({sc})'], save: ['गजब का बचाव {p} के द्वारा!'],
      offside: ['ऑफसाइड! {p} ऑफसाइड पकड़े गए!'], near_miss: ['गोलपोस्ट से टकराई गेंद! बाल-बाल बचे!'],
      pass_chain: ['{tm} की तरफ से शानदार टीकी-टाका पासिंग!'], pass: ['{p} ने {a} की ओर शानदार पास दिया।'],
      powerup: ['सावधान! {p} ने {pw} हासिल किया!'], end_draw: ['मैच समाप्त! {sc} की बराबरी पर छूटा मुकाबला!'], end_win: ['मैच खत्म! {tm} ने {sc} से जीत दर्ज की!']
    }
  },
  id: {
    bcp47: 'id-ID', redTeam: 'Tim Merah', blueTeam: 'Tim Biru', defaultPlayer: 'Pemain', teammate: 'rekan setim', openSpace: 'ruang kosong',
    powerups: { hawk: 'Tembakan Elang', fire: 'Tembakan Api', speed: 'Lari Turbo', magnet: 'Magnet', giant: 'Raksasa', freeze: 'Aura Es', curve: 'Tendangan Melengkung', dash: 'Lompatan Roket', shrink: 'Kecil Lincah', longshot: 'Penembak Jitu', heavy: 'Tank Berat', star: 'Bintang Super' },
    weather: { clear: 'Cuaca cerah, lapangan sempurna.', rain: 'Hujan turun deras! Lapangan licin sekali.', snow: 'Salju turun! Pemain bisa terpeleset.', sleet: 'Hujan bercampur salju! Kondisi sangat licin.', sunny: 'Cerah terik! Tempo makin cepat dan tendangan keras.', night: 'Lampu stadion menyala terang untuk duel malam!' },
    lines: {
      start: ['Peluit kick-off berbunyi, pertandingan dimulai!'], own_goal: ['GOL BUNUH DIRI! Sial sekali {p}! ({sc})'],
      goal_pwr: ['TENDANGAN ROKET! {p} menjebol gawang! GOOOL! ({sc})'], goal_ast: ['Umpan matang {a}, diselesaikan {p}! GOOOL! ({sc})'],
      goal_eq: ['IMBANG! {p} menyamakan kedudukan {sc}!'], goal: ['GOOOOL! {p} mencetak gol untuk {tm}! ({sc})'], save: ['PENYELAMATAN GEMILANG dari {p}!'],
      offside: ['BENDERA NAIK! {p} terjebak offside!'], near_miss: ['MENGENAI TIANG! Nyaris saja masuk!'],
      pass_chain: ['Tiki-taka memukau dari {tm}!'], pass: ['Umpan bagus dari {p} ke arah {a}.'],
      powerup: ['AWAS! {p} mengambil {pw}!'], end_draw: ['PELUIT AKHIR! Laga berakhir imbang {sc}!'], end_win: ['SELESAI! {tm} menang {sc}!']
    }
  },
  vi: {
    bcp47: 'vi-VN', redTeam: 'Đội Đỏ', blueTeam: 'Đội Xanh', defaultPlayer: 'Cầu thủ', teammate: 'đồng đội', openSpace: 'khoảng trống',
    powerups: { hawk: 'Cú Sút Diều Hâu', fire: 'Sút Lửa', speed: 'Chạy Nước Rút', magnet: 'Nam Châm', giant: 'Khổng Lồ', freeze: 'Vòng Băng Giá', curve: 'Sút Xoáy', dash: 'Lướt Tên Lửa', shrink: 'Nhỏ Nhanh Nhẹn', longshot: 'Xạ Thủ', heavy: 'Xe Tăng Nặng', star: 'Siêu Sao' },
    weather: { clear: 'Trời quang đãng, mặt sân hoàn hảo.', rain: 'Trời đổ mưa! Mặt sân trơn trượt và bóng đi nhanh.', snow: 'Tuyết rơi trắng sân! Rất dễ trượt ngã.', sleet: 'Mưa tuyết lạnh giá! Điều kiện thi đấu cực trơn.', sunny: 'Nắng đẹp! Tốc độ trận đấu được đẩy lên cao.', night: 'Đèn sân bật sáng cho trận cầu rực lửa buổi tối!' },
    lines: {
      start: ['Tiếng còi khai cuộc vang lên, trận đấu bắt đầu!'], own_goal: ['PHẢN LƯỚI NHÀ! Pha chạm bóng đáng tiếc của {p}! ({sc})'],
      goal_pwr: ['SIÊU PHẨM TÊN LỬA! {p} sút tung nóc lưới! VÀOOO! ({sc})'], goal_ast: ['Kiến tạo tuyệt vời từ {a}, {p} dứt điểm chuẩn xác! VÀOOO! ({sc})'],
      goal_eq: ['GỠ HÒA! {p} đưa tỉ số về {sc}!'], goal: ['VÀOOO! {p} ghi bàn cho {tm}! ({sc})'], save: ['CỨU THUA XUẤT THẦN của {p}!'],
      offside: ['VIỆT VỊ! {p} đã rơi vào thế việt vị!'], near_miss: ['TRÚNG CỘT DỌC! Suýt chút nữa đã có bàn thắng!'],
      pass_chain: ['Lối chơi tiki-taka mượt mà của {tm}!'], pass: ['Đường chuyền đẹp của {p} hướng tới {a}.'],
      powerup: ['CHÚ Ý! {p} nhận được {pw}!'], end_draw: ['HẾT GIỜ! Hai đội hòa nhau kịch tính {sc}!'], end_win: ['KẾT THÚC! {tm} giành chiến thắng {sc}!']
    }
  },
  th: {
    bcp47: 'th-TH', redTeam: 'ทีมแดง', blueTeam: 'ทีมน้ำเงิน', defaultPlayer: 'ผู้เล่น', teammate: 'เพื่อนร่วมทีม', openSpace: 'พื้นที่ว่าง',
    powerups: { hawk: 'ลูกยิงเหยี่ยว', fire: 'ลูกยิงเพลิง', speed: 'วิ่งเทอร์โบ', magnet: 'แม่เหล็ก', giant: 'ยักษ์ใหญ่', freeze: 'ออร่าน้ำแข็ง', curve: 'ลูกยิงโค้ง', dash: 'พุ่งจรวด', shrink: 'จิ๋วคล่องตัว', longshot: 'สไนเปอร์', heavy: 'รถถังหนัก', star: 'ซูเปอร์สตาร์' },
    weather: { clear: 'ท้องฟ้าแจ่มใส สนามสมบูรณ์แบบ', rain: 'ฝนตกลงมาแล้ว! สนามลื่นและบอลเร็วมาก', snow: 'หิมะตกทั่วสนาม! ระวังลื่นล้ม', sleet: 'ฝนปนหิมะ! สนามทั้งเปียกและลื่นมาก', sunny: 'แดดจัด! เกมเร็วและยิงแรงยิ่งขึ้น', night: 'เปิดไฟสนามเต็มพิกัด พร้อมศึกยามค่ำคืน!' },
    lines: {
      start: ['ผู้ตัดสินเป่านกหวีดเริ่มเกมแล้ว!'], own_goal: ['เข้าประตูตัวเอง! โชคร้ายของ {p}! ({sc})'],
      goal_pwr: ['ลูกยิงจรวด! {p} ซัดเต็มข้อ! เข้าไปแแล้ว! ({sc})'], goal_ast: ['จ่ายสวยจาก {a} และ {p} ยิงไม่เหลือ! ประตู! ({sc})'],
      goal_eq: ['ตีเสมอได้แล้ว! {p} ยิงเป็น {sc}!'], goal: ['ประตู! {p} ยิงให้ {tm}! ({sc})'], save: ['เซฟสุดยอดจาก {p}!'],
      offside: ['ล้ำหน้า! ธงยกขึ้นสำหรับ {p}!'], near_miss: ['ชนเสา! เกือบเข้าประตูไปแล้ว!'],
      pass_chain: ['ต่อบอลสุดสวยจาก {tm}!'], pass: ['{p} จ่ายบอลสวยให้ {a}'],
      powerup: ['ระวัง! {p} เก็บ {pw} ได้แล้ว!'], end_draw: ['หมดเวลา! เสมอกันอย่างสุดมัน {sc}!'], end_win: ['จบเกม! {tm} คว้าชัยชนะ {sc}!']
    }
  },
  ja: {
    bcp47: 'ja-JP', redTeam: 'レッドチーム', blueTeam: 'ブルーチーム', defaultPlayer: '選手', teammate: '味方', openSpace: 'スペース',
    powerups: { hawk: 'ホークシュート', fire: 'ファイヤーショット', speed: 'ターボスプリント', magnet: 'マグネット', giant: 'ジャイアント', freeze: 'フリーズオーラ', curve: 'カーブシュート', dash: 'ロケットダッシュ', shrink: 'ミニスピード', longshot: 'スナイパー', heavy: 'ヘビータンク', star: 'スーパースター' },
    weather: { clear: '晴れ渡り、最高のピッチコンディションです。', rain: '雨が降り出しました！スリッピーなピッチになります。', snow: 'スタジアムに雪が降ってきました！足元に注意です。', sleet: 'みぞれ交じりの雨と雪！非常に滑りやすい悪天候です。', sunny: '日差しが差し込み、シュートもさらに鋭くなります！', night: 'ナイター照明が点灯し、素晴らしい夜の決戦です！' },
    lines: {
      start: ['キックオフの笛が鳴り、熱戦がスタート！'], own_goal: ['痛恨のオウンゴール！{p}が自陣ネットへ！({sc})'],
      goal_pwr: ['弾丸ミドル！{p}がゴールネットを突き破った！ゴーーール！({sc})'], goal_ast: ['{a}の絶妙なパスから{p}が決めました！ゴーーール！({sc})'],
      goal_eq: ['同点弾！{p}が試合を振り出しに戻す！({sc})'], goal: ['ゴーーール！{p}が{tm}に待望の得点をもたらした！({sc})'], save: ['スーパーセーブ！{p}がゴールを守り切りました！'],
      offside: ['フラッグが上がった！{p}はオフサイド！'], near_miss: ['ポスト直撃！あと数センチでした！'],
      pass_chain: ['{tm}、見事なパス回しを見せます！'], pass: ['{p}から{a}へのナイスパス！'],
      powerup: ['注目！{p}が{pw}を獲得しました！'], end_draw: ['試合終了！白熱の一戦は{sc}の引き分け！'], end_win: ['タイムアップ！{tm}が{sc}で勝利を収めました！']
    }
  },
  ko: {
    bcp47: 'ko-KR', redTeam: '레드 팀', blueTeam: '블루 팀', defaultPlayer: '선수', teammate: '동료', openSpace: '빈 공간',
    powerups: { hawk: '호크 슛', fire: '파이어 슛', speed: '터보 질주', magnet: '자석', giant: '자이언트', freeze: '빙결 오라', curve: '감아차기', dash: '로켓 대시', shrink: '미니 민첩', longshot: '스나이퍼', heavy: '헤비 탱크', star: '슈퍼스타' },
    weather: { clear: '맑은 하늘, 완벽한 잔디 상태입니다.', rain: '비가 내리기 시작합니다! 미끄러운 그라운드.', snow: '눈이 내립니다! 선수들이 미끄러질 수 있습니다.', sleet: '진눈깨비! 비와 눈이 섞여 매우 미끄럽습니다.', sunny: '화창한 날씨! 더 빠르고 강한 슈팅이 나옵니다.', night: '야간 조명이 켜지며 멋진 야간 경기가 펼쳐집니다!' },
    lines: {
      start: ['주심의 휘슬과 함께 빅매치가 시작됩니다!'], own_goal: ['아! 자책골! {p}의 불운한 터치입니다! ({sc})'],
      goal_pwr: ['대포알 같은 슈팅! {p}가 골망을 찢어버립니다! 고오올! ({sc})'], goal_ast: ['{a}의 환상적인 패스, {p}의 완벽한 마무리! 고오올! ({sc})'],
      goal_eq: ['동점골! {p}가 승부를 원점으로 돌립니다! ({sc})'], goal: ['고오올! {p}가 {tm}에 골을 안깁니다! ({sc})'], save: ['엄청난 선방! {p}가 팀을 구해냅니다!'],
      offside: ['기 올라갔습니다! {p} 오프사이드!'], near_miss: ['골대 강타! 아슬아슬하게 빗나갑니다!'],
      pass_chain: ['{tm}의 환상적인 티키타카 패스 연결!'], pass: ['{p}가 {a} 쪽으로 깔끔하게 연결합니다.'],
      powerup: ['주목하세요! {p}가 {pw} 획득!'], end_draw: ['경기 종료! 치열한 승부 끝에 {sc} 무승부!'], end_win: ['경기 끝! {tm}이 {sc} 승리를 거둡니다!']
    }
  },
  zh: {
    bcp47: 'zh-CN', redTeam: '红队', blueTeam: '蓝队', defaultPlayer: '球员', teammate: '队友', openSpace: '空当',
    powerups: { hawk: '猎鹰重炮', fire: '烈焰射门', speed: '极速冲刺', magnet: '磁铁', giant: '巨人模式', freeze: '冰霜光环', curve: '香蕉球', dash: '火箭冲刺', shrink: '灵巧迷你', longshot: '狙击远射', heavy: '重装坦克', star: '超级巨星' },
    weather: { clear: '天气晴朗，场地条件完美。', rain: '下起大雨！场地变得湿滑，球速加快。', snow: '球场飘起雪花！注意脚下打滑。', sleet: '雨夹雪天气！又湿又滑，极具挑战性。', sunny: '阳光灿烂！比赛节奏更快，射门更有力量。', night: '球场灯光点亮，夜战气氛拉满！' },
    lines: {
      start: ['裁判吹响开场哨，精彩对决正式开始！'], own_goal: ['乌龙球！{p}不慎将球挡入自家球门！({sc})'],
      goal_pwr: ['势大力沉的世界波！{p}一脚爆射破门！球进啦！({sc})'], goal_ast: ['{a}妙传助攻，{p}冷静推射破门！球进啦！({sc})'],
      goal_eq: ['扳平比分！{p}破门，目前 {sc}！'], goal: ['球进啦！{p}为{tm}建功！({sc})'], save: ['神级扑救！{p}飞身化解险情！'],
      offside: ['边裁举旗！{p}越位在先！'], near_miss: ['击中门柱！差一点点就破门了！'],
      pass_chain: ['{tm}打出流畅的连续传切配合！'], pass: ['{p}精准将球分给{a}。'],
      powerup: ['注意！{p}获得了{pw}！'], end_draw: ['全场比赛结束！双方{sc}握手言和！'], end_win: ['终场哨响！{tm}以{sc}拿下胜利！']
    }
  },
  sw: {
    bcp47: 'sw-KE', redTeam: 'Timu Nyekundu', blueTeam: 'Timu ya Bluu', defaultPlayer: 'Mchezaji', teammate: 'mchezaji mwenzake', openSpace: 'nafasi wazi',
    powerups: { hawk: 'Shuti la Mwewe', fire: 'Shuti la Moto', speed: 'Kasi Kubwa', magnet: 'Sumaku', giant: 'Jitu', freeze: 'Nguvu ya Barafu', curve: 'Shuti la Mviringo', dash: 'Mbio za Roketi', shrink: 'Mdogo Mwepesi', longshot: 'Mshambuliaji Mahiri', heavy: 'Kifaru Kizito', star: 'Nyota Kuu' },
    weather: { clear: 'Hali ya hewa ni safi na uwanja uko sawa.', rain: 'Mvua inanyesha! Uwanja unateleza sana.', snow: 'Theluji inanyesha uwanjani! Utelezi mwingi.', sleet: 'Mvua na theluji pamoja! Hali ngumu na utelezi.', sunny: 'Jua kali! Kasi inaongezeka na mashuti makali.', night: 'Taa za uwanja zimewaka kwa pambano la usiku!' },
    lines: {
      start: ['Firimbi imepulizwa, mechi imeanza!'], own_goal: ['AJIFUNGA! Bahati mbaya kwa {p}! ({sc})'],
      goal_pwr: ['KOMBORA LA MOTO! {p} amefunga! GOOOLI! ({sc})'], goal_ast: ['Pasi murua ya {a}, {p} anamalizia! GOOOLI! ({sc})'],
      goal_eq: ['SAWA TENA! {p} anasawazisha {sc}!'], goal: ['GOOOLI! {p} anaifungia {tm}! ({sc})'], save: ['OKOA KUBWA kutoka kwa {p}!'],
      offside: ['KIBENDERA JUU! {p} ameotea!'], near_miss: ['MWAMBA! Mpira unagonga mlingoti!'],
      pass_chain: ['Pasi maridadi za tiki-taka kutoka kwa {tm}!'], pass: ['Pasi nzuri ya {p} kwa {a}.'],
      powerup: ['ANGALIA! {p} amechukua {pw}!'], end_draw: ['MWISHO WA MCHEZO! Sare ya {sc}!'], end_win: ['MPIRA UMEISHA! {tm} wameshinda {sc}!']
    }
  },
  am: {
    bcp47: 'am-ET', redTeam: 'ቀይ ቡድን', blueTeam: 'ሰማያዊ ቡድን', defaultPlayer: 'ተጫዋች', teammate: 'የቡድን ጓደኛ', openSpace: 'ክፍት ቦታ',
    powerups: { hawk: 'ኃይለኛ ምት', fire: 'የእሳት ምት', speed: 'ፈጣን ሩጫ', magnet: 'ማግኔት', giant: 'ግዙፍ', freeze: 'የበረዶ ዙርያ', curve: 'ጠማማ ምት', dash: 'የሮኬት መሽቀንጠር', shrink: 'ፈጣን ትንሽ', longshot: 'ስናይፐር', heavy: 'ከባድ ታንክ', star: 'ልዕለ ኮከብ' },
    weather: { clear: 'ሰማዩ ጥሩ ነው ሜዳውም ዝግጁ ነው።', rain: 'ዝናብ ጀምሯል! ሜዳው የሚያንሸራትት ሆኗል።', snow: 'በረዶ እየዘነበ ነው! ሜዳው በጣም ያንሸራትታል።', sleet: 'ዝናብና በረዶ አብሮ እየዘነበ ነው!', sunny: 'ፀሐያማ አየር! ፍጥነት እና ኃይለኛ ምቶች ይጠበቃሉ።', night: 'የስታዲየሙ መብራቶች በርተዋል!' },
    lines: {
      start: ['ዳኛው ፊሽካ ነፉ፣ ጨዋታው ተጀምሯል!'], own_goal: ['በራስ ላይ ጎል! ለ {p} አሳዛኝ አጋጣሚ! ({sc})'],
      goal_pwr: ['ድንቅ ምት! {p} ጎል አስቆጠረ! ጎል! ({sc})'], goal_ast: ['ከ {a} ጥሩ ኳስ፣ {p} ጎል አደረገው! ({sc})'],
      goal_eq: ['አቻ ሆኑ! {p} {sc} አስቆጠረ!'], goal: ['ጎል! {p} ለ {tm} አስቆጠረ! ({sc})'], save: ['ድንቅ ማዳን ከ {p}!'],
      offside: ['ኦፍሳይድ! {p} ተይዟል!'], near_miss: ['ፖስቱን መታ! ለጥቂት ሳተ!'],
      pass_chain: ['{tm} ድንቅ ቅብብል እያደረጉ ነው!'], pass: ['{p} ወደ {a} ኳስ አቀበለ።'],
      powerup: ['{p} {pw} አግኝቷል!'], end_draw: ['ጨዋታው {sc} አቻ ተጠናቀቀ!'], end_win: ['{tm} {sc} አሸነፈ!']
    }
  },
  ha: {
    bcp47: 'ha-NG', redTeam: 'Ƙungiyar Ja', blueTeam: 'Ƙungiyar Shuɗi', defaultPlayer: 'Ɗan wasa', teammate: 'abokin wasa', openSpace: 'fili mai fadi',
    powerups: { hawk: 'Harbin Shaho', fire: 'Harbin Wuta', speed: 'Gudu Mai Zafi', magnet: 'Maganadisu', giant: 'Ƙato', freeze: 'Kankarar Sanyi', curve: 'Lanƙwasar Harbi', dash: 'Tsalle na Roka', shrink: 'Ƙarami Mai Sauri', longshot: 'Mai Nesa', heavy: 'Tanki Mai Nauyi', star: 'Tauraro Mai Karfi' },
    weather: { clear: 'Sararin samaniya ya washe, fili ya yi kyau.', rain: 'Ana ruwan sama! Fili ya zama mai santsi.', snow: 'Dusar ƙanƙara tana sauka! Fili yana zamewa.', sleet: 'Ruwa haɗe da dusar ƙanƙara! Fili mai santsi sosai.', sunny: 'Rana ta fito! Gudu da bugun ƙwallo sun ƙaru.', night: 'Fitilun filin wasa sun haskaka wasan dare!' },
    lines: {
      start: ['Alƙali ya busa usur, wasa ya fara!'], own_goal: ['KUSKURE! {p} ya ci ragar kansa! ({sc})'],
      goal_pwr: ['WANI IRIN HARBI! {p} ya jefa ƙwallo! KWALLO! ({sc})'], goal_ast: ['Kyakkyawar miƙawa daga {a}, {p} ya zura! KWALLO! ({sc})'],
      goal_eq: ['AN YI CANJARA! {p} ya daidaita {sc}!'], goal: ['KWALLO! {p} ya ci wa {tm}! ({sc})'], save: ['KYAKKYAWAR KAREWA daga {p}!'],
      offside: ['TUTA TA TASHI! {p} ya fada offside!'], near_miss: ['TA BUGI TURA! Ta kusa shiga!'],
      pass_chain: ['{tm} suna musayar ƙwallo cikin kwarewa!'], pass: ['{p} ya miƙa ƙwallo zuwa {a}.'],
      powerup: ['KULA! {p} ya ɗauki {pw}!'], end_draw: ['WASA YA ƘARE! Canjaras {sc}!'], end_win: ['AN KAMMALA! {tm} ta yi nasara {sc}!']
    }
  },
  yo: {
    bcp47: 'yo-NG', redTeam: 'Ẹgbẹ́ Pupa', blueTeam: 'Ẹgbẹ́ Búlúù', defaultPlayer: 'Agbábọ́ọ̀lù', teammate: 'ẹlẹgbẹ́ rẹ̀', openSpace: 'àyè ọ̀fẹ́',
    powerups: { hawk: 'Ìgbá Àṣá', fire: 'Ìgbá Iná', speed: 'Ìsáré Kíákíá', magnet: 'Òòfà', giant: 'Ògìrì', freeze: 'Òtútù Dídì', curve: 'Ìgbá Yíká', dash: 'Ìfò Rọ́kẹ́ẹ̀tì', shrink: 'Kékeré Tó Yára', longshot: 'Afọ́júsùn Jíjìn', heavy: 'Ọkọ̀ Agbára', star: 'Ìràwọ̀ Ńlá' },
    weather: { clear: 'Ojú ọjọ́ mọ́ kedere, pápá dára púpọ̀.', rain: 'Òjò bẹ̀rẹ̀ sí rọ̀! Ilẹ̀ ti ń yọ̀.', snow: 'Ìrì dídì ń rọ̀! Pápá ti di yíyọ̀.', sleet: 'Òjò àti ìrì dídì papọ̀! Ilẹ̀ nira gan-an.', sunny: 'Oòrùn ràn! Eré yóò yára sí i.', night: 'Àwọn fìtílà pápá ti tàn fún eré alẹ́!' },
    lines: {
      start: ['Adájọ́ ti fọn fèrè, eré bẹ̀rẹ̀!'], own_goal: ['ÀṢÌṢE! {p} gba bọ́ọ̀lù sínú àwọ̀n ara rẹ̀! ({sc})'],
      goal_pwr: ['ÌGBÁ ALÁGBÁRA! {p} fi àwọ̀n yá! GÓÒLÙ! ({sc})'], goal_ast: ['Ìfúnni tó dára láti ọ̀dọ̀ {a}, {p} parí rẹ̀! GÓÒLÙ! ({sc})'],
      goal_eq: ['Ó TI DỌ́GBA! {p} mú un wá sí {sc}!'], goal: ['GÓÒLÙ! {p} gba wọlé fún {tm}! ({sc})'], save: ['ÌGBÀLÀ ÌYANU láti ọwọ́ {p}!'],
      offside: ['ÀṢÌṢE OFUSAIDÌ! {p} ti wà níwájú jù!'], near_miss: ['Ó LU Ọ̀PÁ! Ó ku díẹ̀ kó wọlé!'],
      pass_chain: ['{tm} ń ṣe àṣepọ̀ bọ́ọ̀lù tó dára gan-an!'], pass: ['{p} ta bọ́ọ̀lù fún {a}.'],
      powerup: ['ṢỌ́RA! {p} gba {pw}!'], end_draw: ['ERÉ PARÍ! Àbájáde dọ́gba {sc}!'], end_win: ['ERÉ TI PARÍ! {tm} borí pẹ̀lú {sc}!']
    }
  },
  ig: {
    bcp47: 'ig-NG', redTeam: 'Ndị Uhie', blueTeam: 'Ndị Anụnụ', defaultPlayer: 'Onye egwu', teammate: 'onye otu ya', openSpace: 'ohere efu',
    powerups: { hawk: 'Ọgba Egbe', fire: 'Ọgba Ọkụ', speed: 'Ọsọ Ngwa Ngwa', magnet: 'Ndọta', giant: 'Nnukwu', freeze: 'Ikuku Oyi', curve: 'Ọgba Ntụgharị', dash: 'Ọsọ Rọketi', shrink: 'Obere Dị Ngwa', longshot: 'Ọgba Dị Anya', heavy: 'Tankị Dị Arọ', star: 'Kpakpando Ukwu' },
    weather: { clear: 'Eluigwe dị ọcha, ámá egwuregwu dị mma.', rain: 'Mmiri ozuzo amalitela! Ala na-amị amị.', snow: 'Snow na-ada! Ala dị oke mịrị amị.', sleet: 'Mmiri ozuzo na snow gwakọtara! Ọnọdụ siri ike.', sunny: 'Anwụ na-acha! Ọsọ na ọgba siri ike karịa.', night: 'Ọkụ ámá egwuregwu amụnyela maka egwu abalị!' },
    lines: {
      start: ['Onye ọka ikpe afụọla opi, egwu amalitela!'], own_goal: ['Goolu onwe! Ihe ọjọọ maka {p}! ({sc})'],
      goal_pwr: ['ỌGBA ROCKET! {p} nyere goolu dị egwu! GOOOLU! ({sc})'], goal_ast: ['Enyemaka ọma site na {a}, {p} tụrụ ya! GOOOLU! ({sc})'],
      goal_eq: ['Ọ HAHAHA! {p} mere ya {sc}!'], goal: ['GOOOLU! {p} nyere goolu maka {tm}! ({sc})'], save: ['NZỌPỤTA MAGBỤRỤ ONWE YA nke {p}!'],
      offside: ['ỌKỌLỌTỌ ELU! {p} nọ n’offside!'], near_miss: ['Ọ KỤRỤ OSISI! Nkeji ntakịrị fọdụrụ!'],
      pass_chain: ['{tm} na-egwu tiki-taka mara mma!'], pass: ['{p} zigaara {a} bọọlụ.'],
      powerup: ['LERE ANYA! {p} ewerela {pw}!'], end_draw: ['EGWU AGWỤLA! Ha nhata {sc}!'], end_win: ['EMESỊALA! {tm} meriri {sc}!']
    }
  },
  zu: {
    bcp47: 'zu-ZA', redTeam: 'Iqembu Elibomvu', blueTeam: 'Iqembu Eliluhlaza', defaultPlayer: 'Umdlali', teammate: 'uzakwabo', openSpace: 'indawana evulekile',
    powerups: { hawk: 'Ukukhahlela Okunamandla', fire: 'Ukukhahlela Komlilo', speed: 'Ijubane Elikhulu', magnet: 'Uzibuthe', giant: 'Umdondoshiya', freeze: 'Umoya Oqandayo', curve: 'Ukukhahlela Okugobayo', dash: 'Ukugxuma Kwerokhethi', shrink: 'Omncane Osheshayo', longshot: 'Umcibisheli Kude', heavy: 'Ithangi Elisindayo', star: 'Inkanyezi Enkulu' },
    weather: { clear: 'Izulu licwathile, inkundla ilungile.', rain: 'Izulu liyana! Inkundla iyashibilika.', snow: 'Iqhwa liyawa! Kuyashibilika kakhulu.', sleet: 'Imvula ehambisana neqhwa! Isimo esinzima.', sunny: 'Libalele! Ijubane nokushaya kakhulu.', night: 'Izibani zenkundla zikhanya ebusuku!' },
    lines: {
      start: ['Umlomo wempempe ukhaliwe, umdlalo usuqalile!'], own_goal: ['IGOLI ELINGALUNGILE! {p} uzifakele yena! ({sc})'],
      goal_pwr: ['IBHOMU ELINGAVIMBEKI! {p} ushayele enethini! IGOLI! ({sc})'], goal_ast: ['Iphasi elihle lika-{a}, kwavalelwa u-{p}! IGOLI! ({sc})'],
      goal_eq: ['BALINGENE! {p} ulinganisa ngo-{sc}!'], goal: ['IGOLI! {p} ushaya igoli le-{tm}! ({sc})'], save: ['UKUVIKA OKUKHULU kuka-{p}!'],
      offside: ['IFULEGI LIPHEZULU! {p} ubanjwe ku-offside!'], near_miss: ['IPHOSTI! Kucishe kwangena!'],
      pass_chain: ['I-tiki-taka enhle ye-{tm}!'], pass: ['U-{p} udlulisele ku-{a}.'],
      powerup: ['QAPHELA! {p} uthathe i-{pw}!'], end_draw: ['UMDLALO UPHELILE! Babambene ngo-{sc}!'], end_win: ['KUPHELILE! {tm} inqobe ngo-{sc}!']
    }
  },
  af: {
    bcp47: 'af-ZA', redTeam: 'Rooi Span', blueTeam: 'Blou Span', defaultPlayer: 'Speler', teammate: 'spanmaat', openSpace: 'oop spasie',
    powerups: { hawk: 'Valkskoot', fire: 'Vuurskoot', speed: 'Turbospoed', magnet: 'Magneet', giant: 'Reus', freeze: 'Ysaura', curve: 'Swierige Skoot', dash: 'Vuurpylsprong', shrink: 'Flukse Dwerg', longshot: 'Skerpskutter', heavy: 'Swaar Tenk', star: 'Superster' },
    weather: { clear: 'Helder lug en perfekte grasperk.', rain: 'Dit reën hard! Die veld is glad en vinnig.', snow: 'Sneeu op die veld! Baie gladde toestande.', sleet: 'Ysreën! Reën en sneeu saam op die veld.', sunny: 'Sonskyn! Vinniger spel en kragtiger skote.', night: 'Stadionligte brand vir hierdie aandwedstryd!' },
    lines: {
      start: ['Die fluitjie blaas en die wedstryd begin!'], own_goal: ['EIE DOEL! Ongelukkige aanraking deur {p}! ({sc})'],
      goal_pwr: ['WAT ’N VUURPYL! {p} slaan hom in die net! DOEL! ({sc})'], goal_ast: ['Pragtige aangee van {a}, afgerond deur {p}! DOEL! ({sc})'],
      goal_eq: ['GELYKOP! {p} maak dit {sc}!'], goal: ['DOEL! {p} teken aan vir {tm}! ({sc})'], save: ['ONGELOOFLIKE REDDING deur {p}!'],
      offside: ['VLAG OP! Onkant teen {p}!'], near_miss: ['TEEN DIE PAAL! Net sentimeters weg!'],
      pass_chain: ['Puik samespel en kort aangee deur {tm}!'], pass: ['Netjiese aangee van {p} na {a}.'],
      powerup: ['PASOP! {p} gryp {pw}!'], end_draw: ['EINDFLUITJIE! Gelykop {sc}!'], end_win: ['WEDSTRYD VERBY! {tm} wen {sc}!']
    }
  },
  so: {
    bcp47: 'so-SO', redTeam: 'Kooxda Cas', blueTeam: 'Kooxda Buluug', defaultPlayer: 'Ciyaaryahan', teammate: 'saaxiibkiis', openSpace: 'bannaan',
    powerups: { hawk: 'Laag Xooggan', fire: 'Laag Dab ah', speed: 'Orod Degdeg ah', magnet: 'Birlab', giant: 'Weyn', freeze: 'Qabow Baraf', curve: 'Laag Qalloocan', dash: 'Ordiid Gantaal', shrink: 'Yar oo Dhakhso Leh', longshot: 'Toogasho Fog', heavy: 'Taangi Culus', star: 'Xiddig Sare' },
    weather: { clear: 'Hawadu way caddahay, garoonkuna waa fiican yahay.', rain: 'Roob baa da’aya! Garoonku wuu sibxanayaa.', snow: 'Baraf baa da’aya! Aad buu u sibxanayaa.', sleet: 'Roob iyo baraf isku jira! Xaalad adag.', sunny: 'Qorrax baa jirta! Xawaare iyo laago xoog leh.', night: 'Nalalka garoonka baa shidan ciyaartan habeenka!' },
    lines: {
      start: ['Siidhigii waa yeeray, ciyaartu way bilaabatay!'], own_goal: ['GOOL ISKA DHALIS! Nasiib xumo u dhacday {p}! ({sc})'],
      goal_pwr: ['LAAG GANTAAL AH! {p} wuu ruxay shabaqa! GOOOL! ({sc})'], goal_ast: ['Baas qurux badan oo {a} keenay, {p} baa dhammaystiray! GOOOL! ({sc})'],
      goal_eq: ['BARBARDHAC! {p} wuxuu ka dhigay {sc}!'], goal: ['GOOOL! {p} wuxuu u dhaliyay {tm}! ({sc})'], save: ['BADBAADIN LAYAAB LEH oo {p} sameeyay!'],
      offside: ['CALANKA WAA TAAGAN YAHAY! {p} wuxuu galay offside!'], near_miss: ['BIRTA BUU KU DHACAY! Wax yar bay u jirtay!'],
      pass_chain: ['Baas isku xiran oo cajiib ah oo {tm} samaynayso!'], pass: ['Baas fiican oo {p} u diray {a}.'],
      powerup: ['DIGTOONOW! {p} wuxuu helay {pw}!'], end_draw: ['CIYAARTU WAY DHAMAATAY! Barbardhac {sc}!'], end_win: ['DHAMMAAD! {tm} baa ku guulaysatay {sc}!']
    }
  }
};
