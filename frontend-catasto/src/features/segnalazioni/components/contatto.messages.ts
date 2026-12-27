import { defineMessages } from "../../../i18n/messages";

/** Testi comuni ai due moduli di segnalazione: email, immagine, privacy. */
export const contattoMessages = defineMessages({
  it: {
    email: "Email",
    emailInvalid: "Indica un indirizzo email valido.",
    privacy:
      "Email e immagine le vede solo la redazione. L'email serve per chiederti chiarimenti e si cancella 6 mesi dopo la decisione; l'immagine appena si decide.",
    image: "Immagine (facoltativa)",
    imageHint: "Una foto o una schermata del documento. Viene ridotta prima dell'invio.",
    imageWorking: "Preparazione dell'immagine…",
    imagePreview: "Anteprima dell'immagine allegata",
    imageRemove: "Togli l'immagine",
    imageErrorFormato: "Il browser non riesce a leggere questo file. Prova con un'immagine JPEG o PNG.",
    imageErrorPeso: "L'immagine è troppo pesante. Prova con una più piccola.",
    imageDropped: "L'immagine però non è stata salvata. Se serve, la redazione te la chiederà via email.",
  },
  en: {
    email: "Email",
    emailInvalid: "Enter a valid email address.",
    privacy:
      "Only the editorial team sees your email and image. The email is used to ask you for clarifications and is deleted 6 months after the decision; the image as soon as the decision is made.",
    image: "Image (optional)",
    imageHint: "A photo or screenshot of the document. It is reduced before sending.",
    imageWorking: "Preparing the image…",
    imagePreview: "Preview of the attached image",
    imageRemove: "Remove the image",
    imageErrorFormato: "The browser cannot read this file. Try a JPEG or PNG image.",
    imageErrorPeso: "The image is too large. Try a smaller one.",
    imageDropped: "However, the image was not saved. If needed, the editorial team will ask you for it by email.",
  },
});
