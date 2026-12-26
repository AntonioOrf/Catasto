import { defineMessages } from "../../i18n";

export const pannelloZoneMessages = defineMessages({
  it: {
    back: "Torna alla Toscana",
    share: "fuochi, {pct}% della città",
    seeHouseholds: "Mostra i fuochi ({n})",
    notRecorded: "non registrato",
    outside: "{n} luoghi del contado ({fuochi} fuochi) hanno come posizione la città, perché la loro non è nota: qui non sono disegnati.",

    summary_volterra: "{fuochi} fuochi, 8 contrade",
    selected_contrada: "Contrada scelta",
    list_contrada: "Contrade",
    hint_contrada: "Scegli una zona sulla mappa o una contrada dall'elenco.",
    without: "Senza contrada",
    withoutNote: "Il catasto li registra solo come «Città di Volterra»: non sono sommati a nessuna zona.",
    borders_volterra:
      "Confini indicativi: non esiste una carta del Quattrocento. Le contrade sono ricostruite dalle strade, porte e case nominate nel catasto. I limiti tratteggiati sono approssimati, soprattutto fuori dalle mura; gran parte di San Giusto è franata nelle Balze.",
    source_volterra:
      "Da P. Ircani Menichini, «Il quotidiano e i luoghi di Volterra nel catasto del 1429-30», 2007, e da volterracity.com; mura e strade da OpenStreetMap.",

    summary_prato: "{fuochi} fuochi, 8 porte",
    selected_porta: "Porta scelta",
    list_porta: "Porte",
    hint_porta: "Scegli una zona sulla mappa o una porta dall'elenco.",
    borders_prato:
      "Il catasto conta le famiglie di Prato per porta. Confini indicativi: non esiste una carta del Quattrocento. I limiti tratteggiati sono ricostruiti dalle vie in cui le dichiarazioni del 1427-30 mettono le case di ogni porta; fra un punto e l'altro, e verso le mura, sono ipotetici. Per A Corte, Gualdimare e Travaglio i dati sono pochi. I fuochi comprendono i sobborghi fuori dalle mura, qui non disegnati.",
    source_prato:
      "Case da Archivio di Stato di Firenze, Catasto, 135, 175 e 176; porte da E. Repetti, «Dizionario geografico fisico storico della Toscana», vol. IV, 1841; nomi antichi delle vie da G. Miniati, 1596, e dal Comune di Prato; mura e strade da OpenStreetMap.",

    summary_sanMiniato: "{fuochi} fuochi in 2 terzieri su 3",
    selected_terziere: "Terziere scelto",
    list_terziere: "Terzieri",
    hint_terziere: "Scegli una zona sulla mappa o un terziere dall'elenco.",
    notRecordedNote: "Il catasto non ha una voce per questo terziere, il più antico: le sue famiglie sono probabilmente contate negli altri due.",
    borders_sanMiniato:
      "Confini indicativi, ricostruiti dallo statuto del 1337 sulle strade di oggi; i limiti tratteggiati sono approssimati. Il catasto registra solo Poggighisi e Fuoriporta: le famiglie di Castelvecchio sono probabilmente contate in questi due.",
    source_sanMiniato: "Da F. Fiumalbi, «Terzieri e contrade di San Miniato nel '300», SMARTARC, 2020; strade e case da OpenStreetMap.",
  },
  en: {
    back: "Back to Tuscany",
    share: "households, {pct}% of the city",
    seeHouseholds: "Show the households ({n})",
    notRecorded: "not recorded",
    outside: "{n} places in the countryside ({fuochi} households) are placed on the city because their own position is unknown: they are not drawn here.",

    summary_volterra: "{fuochi} households, 8 contrade",
    selected_contrada: "Selected contrada",
    list_contrada: "Contrade",
    hint_contrada: "Choose an area on the map or a contrada from the list.",
    without: "Without a contrada",
    withoutNote: "The catasto records them only as “City of Volterra”: they are not added to any area.",
    borders_volterra:
      "Boundaries are indicative: no fifteenth-century map exists. The contrade are reconstructed from the streets, gates and houses named in the catasto. Dashed limits are approximate, especially outside the walls; most of San Giusto has collapsed into the Balze.",
    source_volterra:
      "From P. Ircani Menichini, “Il quotidiano e i luoghi di Volterra nel catasto del 1429-30”, 2007, and volterracity.com; walls and streets from OpenStreetMap.",

    summary_prato: "{fuochi} households, 8 gates",
    selected_porta: "Selected gate",
    list_porta: "Gates",
    hint_porta: "Choose an area on the map or a gate from the list.",
    borders_prato:
      "The catasto counts the families of Prato by gate. Indicative boundaries: no fifteenth-century map exists. Dashed limits are reconstructed from the streets where the declarations of 1427-30 place the houses of each gate; between one point and the next, and towards the walls, they are hypothetical. There is little data for A Corte, Gualdimare and Travaglio. The households include the suburbs outside the walls, not drawn here.",
    source_prato:
      "Houses from Archivio di Stato di Firenze, Catasto, 135, 175 and 176; gates from E. Repetti, “Dizionario geografico fisico storico della Toscana”, vol. IV, 1841; old street names from G. Miniati, 1596, and the Comune di Prato; walls and streets from OpenStreetMap.",

    summary_sanMiniato: "{fuochi} households in 2 of 3 terzieri",
    selected_terziere: "Selected terziere",
    list_terziere: "Terzieri",
    hint_terziere: "Choose an area on the map or a terziere from the list.",
    notRecordedNote: "The catasto has no entry for this terziere, the oldest one: its families are probably counted in the other two.",
    borders_sanMiniato:
      "Boundaries are indicative, reconstructed from the statute of 1337 on today's streets; dashed limits are approximate. The catasto records only Poggighisi and Fuoriporta: the families of Castelvecchio are probably counted in these two.",
    source_sanMiniato: "From F. Fiumalbi, “Terzieri e contrade di San Miniato nel '300”, SMARTARC, 2020; streets and houses from OpenStreetMap.",
  },
});
