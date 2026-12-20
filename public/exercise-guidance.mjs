const controlled = "Inspira nella fase di ritorno, espira durante lo sforzo.";
const steady = "Respira in modo regolare mentre mantieni la posizione.";
const gentle = "Respira lentamente e lascia che il movimento segua il respiro.";

function guide(technique,muscles,breathing,advice) {
  return {technique,muscles:muscles.split(", "),breathing,advice};
}

const squat = guide("Piega anche e ginocchia insieme. Mantieni il piede ben appoggiato e risali con le ginocchia nella direzione delle dita.",
  "Quadricipiti, glutei, adduttori, addominali",controlled,"Usa la profondità che riesci a controllare senza perdere l’appoggio.");
const hinge = guide("Con le ginocchia leggermente piegate, spingi le anche indietro e tieni il carico vicino alle gambe. Torna in piedi estendendo le anche.",
  "Ischiocrurali, glutei, erettori spinali",controlled,"Fermati quando senti tensione dietro la coscia o prima che il tronco perda posizione.");
const row = guide("Inclina il busto dalle anche, stabilizzalo e porta il gomito verso il fianco. Riabbassa il carico con controllo.",
  "Gran dorsale, romboidi, deltoidi posteriori, bicipiti",controlled,"Se usi una mano sola, appoggia l’altra quando serve e tieni il bacino fermo.");
const push = guide("Metti le mani poco oltre la larghezza delle spalle. Scendi con il corpo allineato e spingi tornando alla posizione iniziale.",
  "Pettorali, tricipiti, deltoidi anteriori, addominali",controlled,"Per regolare la difficoltà, appoggia le mani su un rialzo stabile.");
const split = guide("Parti con i piedi sfalsati. Piega entrambe le ginocchia e risali spingendo soprattutto attraverso il piede anteriore.",
  "Quadricipiti, glutei, adduttori",controlled,"Tieni il bacino rivolto in avanti e usa un appoggio se l’equilibrio limita il movimento.");
const calf = guide("Solleva il tallone, mantieni brevemente la posizione alta e abbassalo lentamente.",
  "Gastrocnemio, soleo",controlled,"Evita il rimbalzo. Usa un appoggio per l’equilibrio se necessario.");
const lateralPush = guide("Solleva le braccia leggermente avanti rispetto al busto, con i gomiti morbidi, quindi riabbassale.",
  "Deltoidi laterali, sovraspinato",controlled,"Scegli un peso che ti permetta di evitare slanci e di tenere il collo rilassato.");

const guides = {
  "front-squat": guide("Appoggia il bilanciere davanti alle spalle, tieni i gomiti sollevati e scendi piegando anche e ginocchia. Risali mantenendo il carico sopra il centro del piede.",
    squat.muscles.join(", "),"Inspira e stabilizza il tronco prima di scendere. Espira verso la fine della risalita.","Usa un carico che ti permetta di mantenere gomiti e appoggio stabili nelle ultime ripetizioni."),
  "goblet-squat": {...squat,technique:"Tieni il kettlebell vicino al petto. "+squat.technique},
  "squat-con-manubri": {...squat,technique:"Tieni i manubri ai lati. "+squat.technique},
  "squat-a-corpo-libero": squat,
  "step-up-su-box": guide("Appoggia tutto il piede sul box. Sali spingendo con la gamba sul box e scendi sotto controllo.",
    "Quadricipiti, glutei, polpacci",controlled,"Scegli un’altezza che ti permetta di salire senza slancio dalla gamba a terra."),
  "bulgarian-split-squat": {...split,technique:"Appoggia il piede posteriore su un rialzo stabile. "+split.technique},
  "split-squat":split,
  "stacco-rumeno":hinge,
  "stacco-rumeno-con-manubri":hinge,
  "single-leg-rdl":guide("Carica una gamba, allunga l’altra dietro e inclina il busto dalle anche. Risali mantenendo il bacino alla stessa altezza sui due lati.",
    "Ischiocrurali, glutei, addominali",controlled,"Inizia con un appoggio leggero se perdi l’equilibrio prima che le gambe si affatichino."),
  "ponte-glutei":guide("Da supino, appoggia i piedi e solleva il bacino fino ad allineare cosce e tronco.",
    "Glutei, ischiocrurali",controlled,"Tieni le costole basse ed evita di cercare altezza inarcando la zona lombare."),
  "push-up-trx":{...push,technique:"Impugna le maniglie alla stessa altezza. "+push.technique,advice:"Più stai verticale, più la spinta è facile. Mantieni le cinghie stabili."},
  "push-up":push,
  "floor-press-con-manubri":guide("Da supino con i piedi a terra, abbassa i manubri finché i tricipiti sfiorano il pavimento. Spingi con i polsi sopra i gomiti.",
    "Pettorali, tricipiti, deltoidi anteriori",controlled,"Appoggia le braccia con controllo e mantieni le spalle stabili."),
  "rematore-con-manubrio":row,
  "rematore-con-zaino-ben-chiuso":{...row,advice:"Chiudi bene lo zaino e limita lo spostamento del contenuto prima di sollevarlo."},
  "rematore-trx":guide("Tieni talloni a terra e corpo allineato. Avvicina il petto alle maniglie e torna con le braccia distese.",
    row.muscles.join(", "),controlled,"Regola l’inclinazione per poter mantenere la stessa posizione del busto."),
  "rematore-con-elastico":guide("Fissa l’elastico a un ancoraggio stabile. Porta i gomiti indietro senza spostare il busto.",
    row.muscles.join(", "),controlled,"Controlla l’ancoraggio e accompagna il ritorno invece di lasciare andare l’elastico."),
  "gorilla-row":{...row,technique:"Parti con i pesi tra i piedi e il busto inclinato dalle anche. Alterna la tirata verso il fianco.",advice:"Tieni le spalle parallele al pavimento durante l’alternanza."},
  trazioni:guide("Parti appeso con presa stabile. Tira avvicinando i gomiti ai fianchi, poi scendi fino a distendere le braccia con controllo.",
    "Gran dorsale, bicipiti, romboidi",controlled,"Riduci le ripetizioni o usa un’assistenza se inizi a dondolare."),
  military:guide("Spingi il bilanciere sopra la testa mantenendo costole e bacino allineati. Riportalo davanti alle spalle.",
    "Deltoidi, tricipiti, trapezio, addominali",controlled,"Mantieni i polsi sopra gli avambracci e limita l’arco lombare."),
  "military-con-manubri":guide("Parti con i manubri alle spalle. Spingi sopra la testa mantenendo costole e bacino allineati.","Deltoidi, tricipiti, addominali",controlled,"Usa un carico che ti lasci controllare la discesa."),
  "rollout-con-slider":guide("In ginocchio, fai scorrere le mani in avanti su slider e riportale indietro mantenendo il bacino stabile.","Retto addominale, obliqui, gran dorsale","Espira mentre allunghi le braccia e inspira al rientro.","Limita la distanza a quella che controlli senza inarcare la schiena."),
  "reverse-crunch":guide("Da supino, piega le ginocchia e arrotola il bacino verso le costole. Abbassalo con controllo.","Retto addominale, obliqui",controlled,"Tieni il movimento piccolo ed evita lo slancio delle gambe."),
  "spinta-diagonale-con-elastico":guide("Con l’elastico fissato dietro e in basso, spingi la mano in avanti e in alto. Controlla il ritorno.","Deltoidi, tricipiti, obliqui",controlled,"Controlla l’ancoraggio e scegli una resistenza che consenta un movimento fluido."),
  "face-pull-con-elastico":guide("Fissa l’elastico all’altezza del viso. Tira le estremità verso i lati della testa e ritorna lentamente.","Deltoidi posteriori, trapezio medio, rotatori esterni",controlled,"Tieni le spalle lontane dalle orecchie e controlla l’ancoraggio."),
  "alzate-laterali-con-elastico":{...lateralPush,technique:"Fissa l’elastico sotto il piede. "+lateralPush.technique},
  "calf-raise-in-piedi":calf,
  "calf-raise-a-una-gamba":{...calf,technique:"In appoggio su un piede, solleva il tallone e riabbassalo lentamente."},
  "tirata-prona-a-w":guide("Da prono, piega i gomiti a W e solleva leggermente le braccia avvicinando le scapole.",
    "Romboidi, trapezio medio, deltoidi posteriori",controlled,"Mantieni la fronte vicina al pavimento. Per aggiungere carico scegli un rematore."),
  "dead-bug":guide("Da supino, allunga braccio e gamba opposti mantenendo stabile il bacino. Torna e alterna.",
    "Addominali, obliqui", "Espira mentre allunghi gli arti e inspira al ritorno.","Accorcia il movimento se la zona lombare si solleva."),
  "plank-laterale":guide("Posiziona il gomito sotto la spalla e solleva il bacino mantenendo il corpo allineato.",
    "Obliqui, gluteo medio, addominali",steady,"Appoggia le ginocchia per ridurre la difficoltà e mantieni il bacino rivolto di lato."),
  "copenhagen-plank":guide("Da appoggio laterale sul gomito, metti la gamba superiore sul rialzo e solleva il bacino.",
    "Adduttori, obliqui, addominali",steady,"Per iniziare accorcia la leva appoggiando il ginocchio superiore sul rialzo."),
  "ab-wheel":guide("Parti in ginocchio, porta la ruota avanti mantenendo il bacino stabile e torna con controllo.",
    "Retto addominale, obliqui, gran dorsale","Espira mentre porti la ruota avanti, inspira al rientro.","Limita la distanza a quella che controlli senza inarcare la schiena."),
  "hanging-leg-raise":guide("Appeso alla barra, solleva le ginocchia o le gambe portando il bacino in retroversione.",
    "Retto addominale, obliqui, flessori dell’anca",controlled,"Piega le ginocchia e rallenta la discesa se inizi a oscillare."),
  lateral:lateralPush,
  calf,
  "sl-calf":{...calf,technique:"In appoggio su un piede, "+calf.technique[0].toLowerCase()+calf.technique.slice(1)},
  "face-pull":guide("Tira l’elastico verso il viso con i gomiti all’altezza delle spalle e controlla il ritorno.",
    "Deltoidi posteriori, trapezio medio, romboidi, rotatori esterni",controlled,"Usa un ancoraggio stabile e tieni il collo rilassato."),
  "kb-swing":guide("Spingi le anche indietro e poi estendile rapidamente per far salire il kettlebell. Le braccia accompagnano.",
    "Glutei, ischiocrurali, addominali","Inspira mentre il kettlebell torna indietro ed espira sulla spinta delle anche.","Tieni il peso entro un’altezza che controlli e chiudi la serie se perdi la spinta delle anche."),
  "squat-iso-90":guide("Scendi a una profondità che puoi mantenere e resta fermo con entrambi i piedi appoggiati.",
    "Quadricipiti, glutei, addominali",steady,"Scegli una posizione stabile e risali prima di perdere il controllo del bacino."),
  landmine:guide("Impugna il bilanciere con l’estremità fissata. Controlla la rotazione con anche e tronco, lasciando ruotare i piedi.",
    "Obliqui, glutei, deltoidi",controlled,"Parti con un arco ridotto e aumenta l’ampiezza quando riesci a guidare il carico."),
  "lancio-rotazionale-mb":guide("Carica anche e busto, ruota dai piedi e lancia lateralmente la palla medica in uno spazio adatto.",
    "Obliqui, glutei, deltoidi","Espira durante il lancio e riprendi fiato prima della ripetizione seguente.","Riparti da fermo a ogni lancio e controlla che la traiettoria sia libera."),
  "broad-jump":guide("Carica anche e ginocchia, salta avanti e atterra con entrambi i piedi ammortizzando con anche e ginocchia.",
    "Glutei, quadricipiti, polpacci","Inspira prima di partire ed espira durante la spinta.","Stabilizzati prima della ripetizione successiva e accorcia il salto se perdi il controllo."),
  "drop-landing-1-gamba":guide("Scendi da un rialzo basso, ricevi il peso su una gamba e mantieni l’appoggio fermo per due secondi.",
    "Quadricipiti, glutei, polpacci",steady,"Usa un rialzo più basso o parti a due gambe se perdi la posizione."),
  "equilibrio-monopodalico":guide("Mantieni un piede in appoggio, il ginocchio morbido e lo sguardo fisso davanti.",
    "Muscoli della caviglia, gluteo medio, addominali",steady,"Parti da terra e usa il BOSU solo quando l’appoggio è stabile."),
  "world-s-greatest-stretch":guide("Da affondo, appoggia la mano opposta al piede avanti e ruota il petto verso la gamba anteriore.",
    "Flessori dell’anca, adduttori, muscoli toracici",gentle,"Tenere il ginocchio posteriore a terra rende più facile controllare la rotazione."),
  "camminata-laterale-elastico":guide("Con l’elastico in tensione, piega leggermente anche e ginocchia e fai passi laterali piccoli.",
    "Gluteo medio, gluteo minimo",steady,"Mantieni i piedi orientati in avanti e limita le oscillazioni del bacino."),
  "hip-flexor-stretch":guide("Da mezzo inginocchiato, porta il bacino leggermente in retroversione e spostalo in avanti.",
    "Flessori dell’anca, retto femorale",gentle,"Cerca una tensione moderata davanti all’anca, mantenendo il busto alto."),
  "thoracic-rotation":guide("In quadrupedia, porta una mano dietro la testa e ruota il petto verso il gomito, tenendo fermo il bacino.",
    "Muscoli toracici, obliqui","Espira durante la rotazione e inspira al ritorno.","Usa solo l’ampiezza che riesci a muovere dal busto senza seguire con il bacino."),
  "90-90-hip-switch":guide("Siediti con le ginocchia piegate. Ruota entrambe le anche da un lato all’altro con controllo.",
    "Rotatori dell’anca, glutei",gentle,"Appoggia le mani dietro di te se servono per controllare il movimento."),
  "ankle-dorsiflexion":guide("Con il tallone a terra, avvicina il ginocchio al muro seguendo la direzione del piede.",
    "Soleo, muscoli della caviglia",steady,"Avvicina il piede al muro se il tallone si solleva."),
  "deep-squat-hold":guide("Scendi in accosciata e mantieni l’appoggio stabile, usando un sostegno se serve.",
    "Quadricipiti, glutei, adduttori, polpacci",steady,"Mantieni una profondità che ti consenta di respirare con calma."),
  "cat-cow":guide("In quadrupedia, alterna arrotondamento e lieve estensione della colonna lentamente.",
    "Muscoli paravertebrali, addominali","Espira arrotondando, inspira tornando in estensione.","Mantieni il movimento fluido e riduci l’escursione se serve."),
  "riscaldamento":guide("Inizia con movimento facile, mobilizza le zone che userai e prova le prime alzate a carico leggero.",
    "Gambe, spalle, muscoli del tronco",steady,"Aumenta gradualmente l’intensità e dedica le ultime ripetizioni ai movimenti della seduta."),
  "avvio-graduale":guide("Inizia con cammino e passa a una corsa facile quando il passo è sciolto.",
    "Glutei, quadricipiti, polpacci",steady,"Scegli un tratto semplice per il riscaldamento."),
  "trail-facile":guide("Adatta il passo al terreno. Mantieni lo sguardo alcuni metri avanti e rallenta sui tratti irregolari.",
    "Glutei, quadricipiti, polpacci, addominali",steady,"Usa un ritmo al quale riesci ancora a parlare."),
  "trail-su-terreno-ondulato":guide("Accorcia il passo in salita, cammina sui tratti più ripidi e scendi a ritmo controllato.",
    "Glutei, quadricipiti, polpacci, addominali",steady,"Regola lo sforzo in base alla pendenza e alla qualità dell’appoggio."),
  "chiusura-facile":guide("Rallenta fino al cammino, lasciando che il passo e la frequenza respiratoria calino gradualmente.",
    "Glutei, quadricipiti, polpacci",steady,"Usa un tratto regolare per gli ultimi minuti."),
};

export function exerciseKey(name) {
  return String(name??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}

export function exerciseGuidance(name, saved, fallback={}) {
  const known = guides[exerciseKey(name)] || {};
  const choose = (key) => saved?.[key]?.trim() || known[key] || fallback[key] || "";
  return {
    technique:choose("technique"),
    muscles:saved?.muscles?.length ? saved.muscles : known.muscles || fallback.muscles || [],
    breathing:choose("breathing"),
    advice:choose("advice"),
  };
}
