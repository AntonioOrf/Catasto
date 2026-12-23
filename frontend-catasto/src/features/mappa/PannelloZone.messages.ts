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
