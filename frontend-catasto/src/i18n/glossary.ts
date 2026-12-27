import { FIELD_REGISTRY } from "@catasto/shared";
import type { Lang } from "./language";

/**
 * Glossario: unica fonte dei termini tecnici mostrati nei suggerimenti
 * (tabella, scheda del fuoco, filtri, ricerca avanzata, statistiche) e nella
 * pagina /glossario.
 *
 * Nessuna definizione inventata: i testi vengono dal codice dei dati ACRH
 * (https://journals.openedition.org/acrh/7458), dal codebook dell'Online
 * Catasto (Brown University) e dalla documentazione del progetto, e sono gli
 * stessi di docs/architettura.md (sezione "Glossario"). Un termine senza una
 * definizione verificata non entra qui.
 */

type Text = Record<Lang, string>;

/** Temi della pagina /glossario, nell'ordine in cui compaiono. */
export const GLOSSARY_THEMES = [
  { id: "fonte", title: { it: "La fonte e i documenti", en: "The source and its documents" } },
  { id: "persone", title: { it: "Il fuoco e le persone", en: "The household and its people" } },
  { id: "patrimonio", title: { it: "Il patrimonio", en: "Wealth" } },
  { id: "lavoro", title: { it: "Lavoro e provenienza", en: "Work and origin" } },
  { id: "territorio", title: { it: "Il territorio", en: "The territory" } },
] as const satisfies readonly { id: string; title: Text }[];

export type GlossaryThemeId = (typeof GLOSSARY_THEMES)[number]["id"];

export interface GlossaryEntry {
  id: string;
  theme: GlossaryThemeId;
  term: Text;
  /** Compare nel suggerimento accanto all'etichetta. */
  short: Text;
  /** Facoltativa: completa la voce nella pagina del glossario. */
  long?: Text;
}

/** Dentro un tema le voci restano in quest'ordine, dalla più generale. */
export const GLOSSARY: readonly GlossaryEntry[] = [
  {
    id: "catasto",
    theme: "fonte",
    term: { it: "Catasto", en: "Catasto" },
    short: {
      it: "Il censimento di persone e beni che Firenze fece nei suoi territori fra il 1427 e il 1430 per calcolare le imposte.",
      en: "The survey of people and property that Florence carried out in its territories between 1427 and 1430 to work out taxes.",
    },
    long: {
      it: "Durò più anni, e per questo si scrive «1427/30».",
      en: "It took several years, which is why it is written “1427/30”.",
    },
  },
  {
    id: "portata",
    theme: "fonte",
    term: { it: "Portata", en: "Portata (declaration)" },
    short: {
      it: "Dichiarazione presentata dal contribuente.",
      en: "The declaration submitted by the taxpayer.",
    },
    long: {
      it: "La sua segnatura non è nei dati di partenza. La raccogliamo con le segnalazioni degli utenti e la pubblichiamo dopo la verifica della redazione.",
      en: "Its shelfmark is not in the source data. We collect it through user reports and publish it once the editors have checked it.",
    },
  },
  {
    id: "campione",
    theme: "fonte",
    term: { it: "Campione", en: "Campione (official register)" },
    short: {
      it: "Registro in cui gli ufficiali ricopiavano le dichiarazioni e facevano i calcoli dell'imposta.",
      en: "The register in which the officials copied the declarations and worked out the tax.",
    },
    long: {
      it: "Il volume e la carta indicati per ogni fuoco sono quelli del campione.",
      en: "The volume and folio given for each household are those of the campione.",
    },
  },
  {
    id: "sommario",
    theme: "fonte",
    term: { it: "Sommario", en: "Sommario (summary register)" },
    short: {
      it: "Registro che riassume, per ogni contribuente, il nome, l'imponibile e il numero di bocche.",
      en: "A register that sums up the name, taxable assets and number of bocche of each taxpayer.",
    },
    long: {
      it: "Di alcuni luoghi resta solo il sommario, e l'età delle persone non si conosce.",
      en: "For some places only the sommario is available, and people's ages are unknown.",
    },
  },
  {
    id: "ufficiali",
    theme: "fonte",
    term: { it: "Ufficiali del catasto", en: "Catasto officials (Ufficiali)" },
    short: {
      it: "Gli incaricati del catasto. A Firenze se ne distinguono tre gruppi: primi, secondi e terzi.",
      en: "The officials in charge of the catasto. In Florence there were three groups: primi, secondi and terzi (first, second and third).",
    },
    long: {
      it: "I primi ufficiali registrarono la città nel 1427. I secondi aggiunsero altri fuochi nel 1428-1429, i terzi nel 1429-1430.",
      en: "The first officials registered the city in 1427. The second added more households in 1428-1429, the third in 1429-1430.",
    },
  },
  {
    id: "carta",
    theme: "fonte",
    term: { it: "Carta (c.)", en: "Carta (folio, c.)" },
    short: {
      it: "Foglio del registro. La faccia davanti è il recto (r), quella dietro il verso (v).",
      en: "A leaf of the register. The front is the recto (r), the back the verso (v).",
    },
    long: {
      it: "Il portale indica la carta in cui comincia la dichiarazione del fuoco.",
      en: "The portal gives the folio where the household's declaration begins.",
    },
  },
  {
    id: "segnatura",
    theme: "fonte",
    term: { it: "Segnatura", en: "Shelfmark (segnatura)" },
    short: {
      it: "L'indirizzo di un documento in archivio: fondo, volume e carta.",
      en: "The address of a document in the archive: fonds, volume and folio.",
    },
    long: {
      it: "Si scrive così: «ASFi, Catasto, 80, c. 12r» (numeri di esempio).",
      en: "It is written like this: “ASFi, Catasto, 80, c. 12r” (example numbers).",
    },
  },
  {
    id: "asfi",
    theme: "fonte",
    term: { it: "ASFi", en: "ASFi" },
    short: {
      it: "Archivio di Stato di Firenze.",
      en: "Archivio di Stato di Firenze (State Archives of Florence).",
    },
  },
  {
    id: "fuoco",
    theme: "persone",
    term: { it: "Fuoco", en: "Fuoco (household)" },
    short: {
      it: "Il contribuente e i familiari registrati con lui: l'unità su cui si calcolava l'imposta.",
      en: "The taxpayer and the family members registered with them: the unit on which the tax was worked out.",
    },
    long: {
      it: "Può comprendere anche chi era assente o viveva altrove. Alcuni fuochi non sono famiglie, ma comunità religiose, confraternite o eredità senza eredi.",
      en: "It may include people who were away or lived elsewhere. Some households are not families but religious communities, confraternities or estates without heirs.",
    },
  },
  {
    id: "capofamiglia",
    theme: "persone",
    term: { it: "Capofamiglia", en: "Head of household" },
    short: {
      it: "La persona a cui è intestato il fuoco.",
      en: "The person under whose name the household is registered.",
    },
    long: {
      it: "Quando i capifamiglia sono più di uno, il fuoco porta il nome del primo citato. Nomi e patronimici lunghi sono spesso tagliati a 10 lettere già nei dati di partenza.",
      en: "When there is more than one head, the household carries the name of the first one listed. Long first names and patronymics are often cut to 10 letters in the source data.",
    },
  },
  {
    id: "bocca",
    theme: "persone",
    term: { it: "Bocca", en: "Bocca (“mouth”, dependant)" },
    short: {
      it: "Persona a carico del fuoco, per la quale spettava una detrazione.",
      en: "A dependant of the household, for whom an allowance was due.",
    },
    long: {
      it: "Ogni bocca valeva 200 fiorini di detrazione a Firenze e 50 a Pisa. Il numero di bocche mostrato dal portale conta tutti i membri registrati, capofamiglia compreso, anche quelli che gli ufficiali non accettarono come bocche.",
      en: "Each bocca was worth an allowance of 200 florins in Florence and 50 in Pisa. The number of bocche shown in the portal counts every registered member, including the head of household and those the officials did not accept as bocche.",
    },
  },
  {
    id: "eta",
    theme: "persone",
    term: { it: "Età", en: "Age" },
    short: {
      it: "In anni compiuti: 0 è un bambino sotto l'anno.",
      en: "In completed years: 0 is a child under one.",
    },
    long: {
      it: "La fonte usa alcuni codici: 81 vale 79 o 81 anni, 91 vale 89 o 91, 99 vale 99 o più. Le età non dichiarate, o ignote nei luoghi noti solo dai sommari, risultano assenti.",
      en: "The source uses some codes: 81 means 79 or 81, 91 means 89 or 91, 99 means 99 or over. Ages not declared, or unknown for places known only from the summaries, are shown as missing.",
    },
  },
  {
    id: "particolarita",
    theme: "persone",
    term: { it: "Particolarità", en: "Particularity" },
    short: {
      it: "Una nota della fonte su un fuoco o su una persona.",
      en: "A note in the source about a household or a person.",
    },
    long: {
      it: "Un fuoco può essere esente da imposta o avere dati incompleti. Una persona può essere a balia, inferma, assente dal territorio, oppure cancellata perché morta o sposata da poco.",
      en: "A household may be exempt from tax or have incomplete data. A person may be with a wet nurse, infirm, away from the territory, or struck off because they had recently died or married.",
    },
  },
  {
    id: "fiorino",
    theme: "patrimonio",
    term: { it: "Fiorino (fl.)", en: "Florin (fl.)" },
    short: {
      it: "La moneta in cui sono espressi tutti i valori, arrotondati al fiorino.",
      en: "The currency in which all values are given, to the nearest florin.",
    },
  },
  {
    id: "fortune",
    theme: "patrimonio",
    term: { it: "Fortune", en: "Fortune" },
    short: {
      it: "Tutto ciò che il fuoco possiede, prima delle deduzioni e senza contare la casa in cui abita.",
      en: "Everything the household owns, before deductions and not counting the house it lives in.",
    },
    long: {
      it: "Comprende il credito, il credito ai Monti, le terre e gli altri immobili, gli animali e gli schiavi.",
      en: "It includes credit, credit in the Monte, land and other real estate, animals and slaves.",
    },
  },
  {
    id: "credito",
    theme: "patrimonio",
    term: { it: "Credito", en: "Credit" },
    short: {
      it: "Crediti verso privati e beni mobili: denaro, merci, derrate, investimenti in commerci e botteghe.",
      en: "Private credits and movable goods: cash, merchandise, foodstuffs, investments in trade and workshops.",
    },
    long: {
      it: "È compreso in Fortune.",
      en: "It is included in Fortune.",
    },
  },
  {
    id: "credito_m",
    theme: "patrimonio",
    term: { it: "Credito ai Monti", en: "Credit in the Monte" },
    short: {
      it: "Crediti del fuoco verso il Monte, cioè il debito pubblico di Firenze.",
      en: "The household's credits in the Monte, the public debt of Florence.",
    },
    long: {
      it: "È compreso in Fortune.",
      en: "It is included in Fortune.",
    },
  },
  {
    id: "deduzioni",
    theme: "patrimonio",
    term: { it: "Deduzioni", en: "Deductions" },
    short: {
      it: "Debiti e oneri che il fisco accettava di togliere dal patrimonio.",
      en: "Debts and charges the tax officials agreed to take off the household’s wealth.",
    },
    long: {
      it: "A Firenze e a Pisa si toglieva anche una somma per ogni bocca. Qui non è contata: i ricercatori l'hanno esclusa per poter confrontare le due città con il resto del territorio.",
      en: "In Florence and Pisa a sum was also taken off for each bocca. It is not counted here: the researchers left it out so that the two cities could be compared with the rest of the territory.",
    },
  },
  {
    id: "imponibile",
    theme: "patrimonio",
    term: { it: "Imponibile", en: "Taxable assets" },
    short: {
      it: "Il patrimonio del fuoco (Fortune) meno le deduzioni.",
      en: "The household’s wealth (Fortune) minus the deductions.",
    },
    long: {
      it: "A Firenze e a Pisa la cifra tassata era più bassa, perché si toglieva ancora la detrazione per le bocche.",
      en: "In Florence and Pisa the sum actually taxed was lower, because the allowance for the bocche still had to be taken off.",
    },
  },
  {
    id: "casa",
    theme: "patrimonio",
    term: { it: "Casa", en: "House" },
    short: {
      it: "Dice se il fuoco vive in casa propria, in affitto o ospite di qualcuno.",
      en: "States whether the household lives in its own house, rents, or is lodged by someone else.",
    },
    long: {
      it: "Per alcuni proprietari di Firenze e Pisa manca il campione, e non si sa se il valore della casa sia stato tolto dall'imponibile.",
      en: "For some owners in Florence and Pisa the campione is missing, and it is not known whether the value of the house was taken off the taxable assets.",
    },
  },
  {
    id: "bestiame",
    theme: "patrimonio",
    term: { it: "Bestiame", en: "Livestock" },
    short: {
      it: "Il tipo di animali che il fuoco possiede o tiene in affitto.",
      en: "The kind of animals the household owns or rents.",
    },
    long: {
      it: "La fonte distingue i bovini, il bestiame minuto (pecore, capre, maiali) e gli animali da tiro o da soma, senza dire quanti sono.",
      en: "The source distinguishes cattle, small livestock (sheep, goats, pigs) and draught or pack animals, without saying how many there are.",
    },
  },
  {
    id: "mestiere",
    theme: "lavoro",
    term: { it: "Mestiere", en: "Occupation" },
    short: {
      it: "La professione del capofamiglia, quando la fonte la indica.",
      en: "The occupation of the head of household, when the source gives it.",
    },
    long: {
      it: "I mestieri vicini stanno in un'unica categoria, come «albergatore, oste, tavernaio».",
      en: "Similar occupations share a single category, such as “innkeeper, host, tavern keeper”.",
    },
  },
  {
    id: "arte",
    theme: "lavoro",
    term: { it: "Arte", en: "Arte (guild)" },
    short: {
      it: "Corporazione di mestiere, come l'arte della Lana, della Seta o del Cambio.",
      en: "A trade guild, such as the wool guild (Lana), the silk guild (Seta) or the bankers’ guild (Cambio).",
    },
  },
  {
    id: "rapporto",
    theme: "lavoro",
    term: { it: "Rapporto di mestiere", en: "Employment relation" },
    short: {
      it: "Precisa il legame con il mestiere indicato quando il capofamiglia non lo esercita in proprio.",
      en: "Explains the link with the occupation given when the head of household does not practise it on their own account.",
    },
    long: {
      it: "Può lavorare per chi lo esercita, averlo abbandonato, oppure essere la vedova o l'orfano di chi lo esercitava.",
      en: "They may work for someone who practises it, have given it up, or be the widow or orphan of someone who practised it.",
    },
  },
  {
    id: "immigrazione",
    theme: "lavoro",
    term: { it: "Immigrazione", en: "Immigration" },
    short: {
      it: "Dice se il capofamiglia viene da un altro luogo o vive lontano da dove paga le imposte.",
      en: "States whether the head of household comes from another place or lives away from where they are taxed.",
    },
    long: {
      it: "Comprende anche i forestieri che hanno beni nel territorio fiorentino ma abitano altrove.",
      en: "It also covers outsiders who own property in Florentine territory but live elsewhere.",
    },
  },
  {
    id: "serie",
    theme: "territorio",
    term: { it: "Serie (territoriale)", en: "Series (territorial)" },
    short: {
      it: "La parte dello Stato fiorentino in cui è registrato il fuoco, come la città di Pisa o il contado di Arezzo.",
      en: "The part of the Florentine state where the household is registered, such as the city of Pisa or the contado of Arezzo.",
    },
    long: {
      it: "In archivistica «serie» ha un altro significato, che qui non c'entra.",
      en: "In archival science “series” has another meaning, which does not apply here.",
    },
  },
  {
    id: "contado",
    theme: "territorio",
    term: { it: "Contado", en: "Contado (countryside)" },
    short: {
      it: "Il territorio soggetto da più tempo a Firenze, fuori dalla città.",
      en: "The territory longest subject to Florence, outside the city.",
    },
    long: {
      it: "Anche le città conquistate avevano il proprio: per questo si trovano il contado di Pisa e quello di Arezzo.",
      en: "The conquered cities had their own too, hence the contado of Pisa and that of Arezzo.",
    },
  },
  {
    id: "distretto",
    theme: "territorio",
    term: { it: "Distretto", en: "Distretto (district)" },
    short: {
      it: "Le città e le terre che Firenze acquisì soprattutto dal Trecento, fuori dal suo contado.",
      en: "The cities and lands that Florence acquired mostly from the fourteenth century on, outside its contado.",
    },
  },
  {
    id: "quartiere",
    theme: "territorio",
    term: { it: "Quartiere", en: "Quarter" },
    short: {
      it: "Una delle quattro parti in cui erano divisi Firenze e il suo contado.",
      en: "One of the four parts into which Florence and its contado were divided.",
    },
    long: {
      it: "Sono Santo Spirito, Santa Croce, Santa Maria Novella e San Giovanni. Negli altri territori questo campo contiene le divisioni locali: i quartieri di Pisa, le porte di Pistoia, i vicariati.",
      en: "They are Santo Spirito, Santa Croce, Santa Maria Novella and San Giovanni. In the other territories this field holds the local divisions: the quarters of Pisa, the gates (porte) of Pistoia, the vicariates.",
    },
  },
  {
    id: "gonfalone",
    theme: "territorio",
    term: { it: "Gonfalone", en: "Gonfalone" },
    short: {
      it: "Divisione della città di Firenze. Ogni quartiere ne aveva quattro, per un totale di sedici.",
      en: "A division of the city of Florence. Each quarter had four, sixteen in all.",
    },
    long: {
      it: "Nel portale si trova nel campo Piviere.",
      en: "In the portal it is found in the Piviere (Pieve) field.",
    },
  },
  {
    id: "piviere",
    theme: "territorio",
    term: { it: "Piviere", en: "Piviere (pieve district)" },
    short: {
      it: "Il territorio di una pieve, cioè di una chiesa con il battistero. Riunisce più popoli.",
      en: "The territory of a pieve, a church with a baptistery. It brings together several popoli.",
    },
    long: {
      it: "Per la città di Firenze questo campo contiene il gonfalone, e fuori dal contado fiorentino spesso la podesteria.",
      en: "For the city of Florence this field holds the gonfalone, and outside the Florentine contado often the podesteria.",
    },
  },
  {
    id: "popolo",
    theme: "territorio",
    term: { it: "Popolo", en: "Popolo (parish)" },
    short: {
      it: "La parrocchia, la più piccola divisione del territorio.",
      en: "The parish, the smallest division of the territory.",
    },
    long: {
      it: "Dove non c'erano popoli, il campo contiene comuni, ville o cappelle. Per la città di Firenze il catasto non lo indica.",
      en: "Where there were no popoli, the field holds comuni, ville or cappelle. For the city of Florence the catasto does not give it.",
    },
  },
  {
    id: "vicariato",
    theme: "territorio",
    term: { it: "Vicariato", en: "Vicariato (vicariate)" },
    short: {
      it: "Territorio affidato a un vicario mandato da Firenze.",
      en: "A territory entrusted to a vicar (vicario) sent from Florence.",
    },
  },
  {
    id: "podesteria",
    theme: "territorio",
    term: { it: "Podesteria", en: "Podesteria" },
    short: {
      it: "Territorio governato da un podestà in nome del Comune di Firenze.",
      en: "A territory governed by a podestà on behalf of the Commune of Florence.",
    },
  },
  {
    id: "comune",
    theme: "territorio",
    term: { it: "Comune", en: "Comune (commune)" },
    short: {
      it: "Centro abitato del contado o del distretto con una certa individualità politica.",
      en: "A settlement in the contado or the distretto with a political identity of its own.",
    },
  },
  {
    id: "villa",
    theme: "territorio",
    term: { it: "Villa", en: "Villa" },
    short: {
      it: "La più piccola unità amministrativa, quando non corrisponde a una parrocchia.",
      en: "The smallest administrative unit, when it does not match a parish.",
    },
  },
  {
    id: "cappella",
    theme: "territorio",
    term: { it: "Cappella", en: "Cappella" },
    short: {
      it: "A Pisa e a Pistoia, la più piccola divisione della città.",
      en: "In Pisa and Pistoia, the smallest division of the city.",
    },
  },
];

export type GlossaryId = (typeof GLOSSARY)[number]["id"];

const INDEX = new Map(GLOSSARY.map((entry) => [entry.id, entry]));

export const getGlossaryEntry = (id: string): GlossaryEntry | undefined => INDEX.get(id);

/** Ancora della voce nella pagina /glossario. */
export const glossaryAnchor = (id: string) => `termine-${id}`;

/**
 * Termine del glossario di ogni campo interrogabile. Ogni chiave del
 * FIELD_REGISTRY deve comparire: `null` = nessun termine tecnico da spiegare
 * oppure nessuna definizione verificata. Un test lo controlla, così un campo
 * nuovo obbliga a decidere.
 */
export const FIELD_TERMS: Record<string, string | null> = {
  nome: "fuoco",
  volume: "campione",
  foglio: "carta",
  fortune: "fortune",
  credito: "credito",
  credito_m: "credito_m",
  imponibile: "imponibile",
  deduzioni: "deduzioni",
  mestiere: "mestiere",
  bestiame: "bestiame",
  immigrazione: "immigrazione",
  rapporto: "rapporto",
  casa: "casa",
  serie: "serie",
  quartiere: "quartiere",
  piviere: "piviere",
  popolo: "popolo",
  particolarita_parente: "particolarita",
  eta_parente: "eta",
  segnatura_portata: "portata",
};

export const fieldTerm = (fieldKey: string): GlossaryEntry | undefined => {
  const id = FIELD_TERMS[fieldKey];
  return id ? getGlossaryEntry(id) : undefined;
};

/** Campi del registry senza una decisione nel glossario: deve restare vuoto. */
export const FIELDS_WITHOUT_GLOSSARY_DECISION = FIELD_REGISTRY.map((f) => f.key).filter((key) => !(key in FIELD_TERMS));
