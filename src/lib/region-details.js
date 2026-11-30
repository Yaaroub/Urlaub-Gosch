// Extended content for the region pages (/regionen/[slug]).
// Images are existing files in /public. Fehmarn and Scharbeutz have no
// own photos yet, so they use neutral Ostsee pictures with honest alt texts.

export const regionDetails = {
  probstei: {
    articleSlugs: ["probstei-ostsee", "brasilien-kalifornien-ostsee", "museumsbahn-schoenberger-strand"],
    inName: "in der Probstei",
    heroImage: "/inspiration/probstei-ostsee.webp",
    heroAlt: "Küstenlandschaft der Probstei an der Ostsee",
    center: { lat: 54.405, lng: 10.36 },
    propertyPlaces: [
      "Kalifornien",
      "Brasilien",
      "Schönberger Strand",
      "Schönberg",
      "Holm",
      "Ferienpark Holm",
      "Wendtorfer Schleuse",
    ],
    articlePlaces: ["Probstei", "Schönberg", "Schönberger Strand", "Kalifornien", "Brasilien", "Wendtorf"],
    intro: [
      "Die Probstei liegt im Kreis Plön zwischen Kieler Förde und Hohwachter Bucht. Flaches, weites Land mit Feldern, Knicks und kleinen Dörfern trifft hier auf kilometerlange Sandstrände – von Laboe und Stein über Wendtorf bis nach Kalifornien und Brasilien.",
      "Wer Ruhe sucht, findet sie hinter dem Deich. Wer Abwechslung möchte, ist schnell in Kiel, am Selenter See oder in der Holsteinischen Schweiz. Genau deshalb kommen viele unserer Gäste seit Jahren immer wieder in die Probstei.",
    ],
    highlights: [
      { title: "Breite Sandstrände", text: "Feinsandige Strände mit flachem Wasser – ideal für Familien mit Kindern." },
      { title: "Radfahren am Deich", text: "Der Ostseeküsten-Radweg führt flach und autofrei an der Küste entlang." },
      { title: "Museumsbahn", text: "Historische Züge zwischen Schönberger Strand und Schönberg." },
      { title: "Probsteier Korntage", text: "Traditionsfest rund um die Ernte mit Markt, Musik und Umzug." },
      { title: "Kalifornien & Brasilien", text: "Zwei Ostseeorte mit besonderem Namen und viel Strandflair." },
      { title: "Kurze Wege nach Kiel", text: "Stadt, Hafen und Kieler Woche sind schnell erreicht." },
    ],
    // Only photos of at least ~1300 px width, so they stay sharp on large screens.
    gallery: [
      { src: "/inspiration/schoenberger-strand-01.webp", alt: "Strand am Schönberger Strand" },
      { src: "/inspiration/brasilien-kalifornien-01.webp", alt: "Ostseestrand bei Kalifornien und Brasilien" },
      { src: "/inspiration/museumsbahn-schoenberger-strand.webp", alt: "Museumsbahn Schönberger Strand" },
      { src: "/inspiration/angelurlaub-ostsee.webp", alt: "Angeln an der Ostsee" },
      { src: "/inspiration/schoenberger-strand-03.webp", alt: "Promenade am Schönberger Strand" },
    ],
    faqs: [
      {
        question: "Welche Orte gehören zur Probstei?",
        answer:
          "Zur Probstei gehören unter anderem Schönberg mit Schönberger Strand, Kalifornien, Brasilien und Holm sowie Laboe, Stein, Wendtorf, Probsteierhagen und Lutterbek.",
      },
      {
        question: "Ist die Probstei für einen Familienurlaub geeignet?",
        answer:
          "Ja. Flache Sandstrände, kurze Wege, Spielplätze, die Museumsbahn und viele Ausflugsziele in der Nähe machen die Probstei besonders beliebt bei Familien.",
      },
      {
        question: "Wo werden die Schlüssel für die Ferienunterkünfte übergeben?",
        answer:
          "Die Schlüsselübergabe erfolgt in unserem Büro in der Bahnhofstr. 25 in 24217 Schönberg – mitten in der Probstei.",
      },
    ],
  },

  schoenberg: {
    articleSlugs: ["schoenberger-strand", "brasilien-kalifornien-ostsee", "museumsbahn-schoenberger-strand"],
    heroImage: "/inspiration/schoenberger-strand-02.webp",
    heroAlt: "Schönberger Strand an der Ostsee",
    center: { lat: 54.41, lng: 10.38 },
    propertyPlaces: ["Schönberg", "Schönberger Strand", "Kalifornien", "Brasilien", "Holm", "Ferienpark Holm"],
    articlePlaces: ["Schönberg", "Schönberger Strand", "Kalifornien", "Brasilien"],
    intro: [
      "Das Ostseebad Schönberg ist der Hauptort der Probstei und unsere Heimat. Zur Gemeinde gehören die Strandorte Schönberger Strand, Kalifornien, Brasilien und Holm – mit langen Sandstränden, Strandpromenaden und vielen Ferienhäusern direkt hinter dem Deich.",
      "Im Ort selbst finden Sie Supermärkte, Bäcker, Ärzte und Apotheken, das Probstei Museum und unser Büro in der Bahnhofstraße. Am Schönberger Strand fährt die Museumsbahn, an der Küste lädt der Radweg zu Touren in Richtung Laboe oder Hohwacht ein.",
    ],
    highlights: [
      { title: "Schönberger Strand", text: "Langer Sandstrand mit Promenade, Seebrücke und Fischbrötchen." },
      { title: "Kalifornien & Brasilien", text: "Familienfreundliche Strandorte mit Dünen und Deich." },
      { title: "Museumsbahn", text: "Fahrten mit historischen Zügen ab dem Museumsbahnhof Schönberger Strand." },
      { title: "Probstei Museum", text: "Alltag und Arbeit der Probsteier in früheren Zeiten." },
      { title: "Einkaufen im Ort", text: "Alles für den Urlaub in wenigen Minuten erreichbar." },
      { title: "Persönlich vor Ort", text: "Unser Büro für Fragen und Schlüsselübergabe in der Bahnhofstr. 25." },
    ],
    gallery: [
      { src: "/inspiration/schoenberger-strand-01.webp", alt: "Sandstrand am Schönberger Strand" },
      { src: "/inspiration/schoenberger-strand-03.webp", alt: "Promenade am Schönberger Strand" },
      { src: "/inspiration/brasilien-kalifornien-02.webp", alt: "Strand in Kalifornien an der Ostsee" },
      { src: "/inspiration/brasilien-kalifornien-01.webp", alt: "Strand in Brasilien an der Ostsee" },
      { src: "/inspiration/museumsbahn-schoenberger-strand.webp", alt: "Museumsbahn Schönberger Strand" },
    ],
    faqs: [
      {
        question: "Welche Strandorte gehören zu Schönberg?",
        answer:
          "Zum Ostseebad Schönberg gehören Schönberger Strand, Kalifornien, Brasilien und Holm. In allen Orten vermitteln wir Ferienhäuser und Ferienwohnungen.",
      },
      {
        question: "Muss ich in Schönberg Kurtaxe zahlen?",
        answer:
          "Ja, in Schönberg wird eine Kurabgabe erhoben. Sie ist am Anreisetag beim Tourist-Service oder bei uns im Büro zu bezahlen.",
      },
      {
        question: "Wie weit ist es von Schönberg nach Kiel?",
        answer:
          "Kiel liegt rund 20 Kilometer entfernt. Mit dem Auto oder Bus sind Sie in etwa einer halben Stunde in der Innenstadt.",
      },
    ],
  },

  hohwacht: {
    articleSlugs: ["hohwacht-ostsee", "schloesser-herrenhaeuser-schleswig-holstein", "holsteinische-schweiz"],
    // The Hohwacht photo is only 720 px wide: too soft for the full-width hero,
    // so it is shown in the gallery and a sharp coast photo is used up top.
    heroImage: "/hero/hero-2.jpg",
    heroAlt: "Ostseeküste im Abendlicht",
    center: { lat: 54.316, lng: 10.67 },
    propertyPlaces: ["Hohwacht", "Sehlendorf", "Tröndel"],
    articlePlaces: ["Hohwacht", "Hohwachter Bucht"],
    intro: [
      "Hohwacht liegt an der Hohwachter Bucht und gilt als einer der ruhigsten Badeorte an der schleswig-holsteinischen Ostsee. Steilküste, Strandpromenade und die Binnenseen hinter der Küste prägen das Bild.",
      "Unsere Unterkünfte in Hohwacht, Sehlendorf und Tröndel sind ideal für Gäste, die Natur, Spaziergänge und Ausflüge ins Hinterland verbinden möchten – nach Lütjenburg, zu Gut Panker oder auf den Aussichtsturm Hessenstein.",
    ],
    highlights: [
      { title: "Strandpromenade", text: "Spaziergänge mit Blick über die Hohwachter Bucht." },
      { title: "Binnenseen", text: "Naturschutzgebiete mit vielen Vögeln direkt hinter dem Strand." },
      { title: "Gut Panker", text: "Historisches Gut mit Hofcafé und Ausstellungen in der Nähe." },
      { title: "Hessenstein", text: "Aussichtsturm mit Blick bis zur Ostsee." },
      { title: "Golf", text: "Golfanlage direkt in Hohwacht." },
      { title: "Lütjenburg", text: "Kleine Stadt mit Markt, Turmhügelburg und Geschäften." },
    ],
    gallery: [
      { src: "/inspiration/hohwacht-ostsee.webp", alt: "Hohwacht und die Hohwachter Bucht von oben" },
      { src: "/inspiration/schloesser-herrenhaeuser-01.webp", alt: "Herrenhaus in Schleswig-Holstein" },
      { src: "/inspiration/holsteinische-schweiz.webp", alt: "Seenlandschaft der Holsteinischen Schweiz" },
    ],
    faqs: [
      {
        question: "Ist Hohwacht für einen ruhigen Urlaub geeignet?",
        answer:
          "Ja. Hohwacht ist ein kleiner Badeort ohne Großhotels und Trubel – ideal für Erholung, Spaziergänge und Naturerlebnisse.",
      },
      {
        question: "Welche Ausflugsziele liegen in der Nähe von Hohwacht?",
        answer:
          "In der Nähe liegen unter anderem Lütjenburg, Gut Panker, der Aussichtsturm Hessenstein, der Selenter See und die Golfanlage Hohwacht.",
      },
    ],
  },

  "kieler-foerde": {
    articleSlugs: ["laboe-ostsee", "kiel-stadtrundgang-schiffstouren", "kreuzfahrtschiffe-faehren-kiel"],
    inName: "an der Kieler Förde",
    heroImage: "/inspiration/laboe-ostsee.webp",
    heroAlt: "Laboe an der Kieler Förde",
    center: { lat: 54.4, lng: 10.2 },
    propertyPlaces: [],
    articlePlaces: ["Kiel", "Kieler Förde", "Laboe"],
    intro: [
      "Die Kieler Förde reicht von der Kieler Innenstadt bis hinaus in die Ostsee. Am Ostufer liegt Laboe mit dem Marine-Ehrenmal und dem U-Boot U 995, am Westufer Schilksee mit dem Olympiahafen und der Falckensteiner Strand.",
      "Von unseren Unterkünften in der Probstei ist die Förde schnell erreicht. Mit der Fördefähre geht es von Laboe direkt nach Kiel – ein schöner Tagesausflug mit Blick auf Segelboote, Fähren und Kreuzfahrtschiffe.",
    ],
    highlights: [
      { title: "Laboe", text: "Strand, Hafen, Marine-Ehrenmal und U 995." },
      { title: "Fördefähre", text: "Mit dem Schiff von Laboe nach Kiel und zurück." },
      { title: "Kiel", text: "Kiellinie, Innenstadt, Museen und Schifffahrt." },
      { title: "Kieler Woche", text: "Das große Segel- und Sommerfest jedes Jahr im Juni." },
      { title: "Kreuzfahrtschiffe", text: "Große Schiffe aus nächster Nähe am Ostseekai." },
      { title: "Wassersport", text: "Segeln, Surfen und SUP an vielen Stränden der Förde." },
    ],
    // The Kiel photos are small (about 620 px): shown as small tiles only.
    gallery: [
      { src: "/inspiration/kiel-sailing-city.webp", alt: "Segeln auf der Kieler Förde" },
      { src: "/inspiration/kreuzfahrtschiffe-kiel.webp", alt: "Kreuzfahrtschiff in Kiel" },
      { src: "/inspiration/kiel-touren-01.webp", alt: "Kiel vom Wasser aus" },
    ],
    faqs: [
      {
        question: "Wie komme ich von der Probstei nach Kiel?",
        answer:
          "Mit dem Auto oder Bus in rund 30 Minuten. Besonders schön ist die Fahrt mit der Fördefähre ab Laboe.",
      },
      {
        question: "Was kann man in Laboe unternehmen?",
        answer:
          "In Laboe locken der Strand, der Hafen, das Marine-Ehrenmal mit Aussichtsplattform und das begehbare U-Boot U 995.",
      },
    ],
  },

  fehmarn: {
    articleSlugs: ["ausflugstipps-ostsee-schleswig-holstein"],
    inName: "auf Fehmarn",
    heroImage: "/hero/hero-1.jpg",
    heroAlt: "Ostseestrand im Sommer",
    center: { lat: 54.45, lng: 11.15 },
    propertyPlaces: [],
    articlePlaces: ["Fehmarn"],
    intro: [
      "Fehmarn ist Deutschlands drittgrößte Insel und über die Fehmarnsundbrücke mit dem Festland verbunden. Breite Strände, viel Wind, Naturschutzgebiete und das Städtchen Burg machen die Insel zu einem beliebten Ausflugsziel.",
      "Von unseren Unterkünften in der Probstei ist Fehmarn gut als Tagesausflug erreichbar. Lohnenswert sind zum Beispiel das Meereszentrum, die Galileo Wissenswelt und das NABU-Wasservogelreservat Wallnau.",
    ],
    highlights: [
      { title: "Fehmarnsundbrücke", text: "Das Wahrzeichen der Insel – der „Kleiderbügel“." },
      { title: "Südstrand Burgtiefe", text: "Breiter Sandstrand mit Promenade." },
      { title: "Meereszentrum", text: "Großes Aquarium mit Haien und Korallen." },
      { title: "Wasservogelreservat Wallnau", text: "Vogelbeobachtung im NABU-Schutzgebiet." },
    ],
    gallery: [],
    faqs: [
      {
        question: "Vermittelt Urlaub Gosch Unterkünfte auf Fehmarn?",
        answer:
          "Unsere Unterkünfte liegen in der Probstei und an der Hohwachter Bucht. Fehmarn lässt sich von dort gut als Tagesausflug besuchen.",
      },
    ],
  },

  scharbeutz: {
    articleSlugs: ["erlebnisbaeder-schleswig-holstein", "kultur-unterhaltung-ostsee"],
    heroImage: "/hero/hero-3.jpg",
    heroAlt: "Spaziergang an der Ostseeküste",
    center: { lat: 54.03, lng: 10.75 },
    propertyPlaces: [],
    articlePlaces: ["Scharbeutz"],
    intro: [
      "Scharbeutz liegt an der Lübecker Bucht in Ostholstein und ist bekannt für seine lange Strandpromenade, die Ostsee-Therme und ein lebhaftes Veranstaltungsprogramm im Sommer.",
      "Von der Probstei aus ist Scharbeutz ein schönes Ziel für einen Tagesausflug – gut kombinierbar mit dem Hansa-Park in Sierksdorf oder einem Abstecher nach Lübeck.",
    ],
    highlights: [
      { title: "Strandpromenade", text: "Kilometerlange Promenade mit Cafés und Geschäften." },
      { title: "Ostsee-Therme", text: "Erlebnisbad mit Saunalandschaft – ideal bei Regen." },
      { title: "Hansa-Park", text: "Freizeitpark in Sierksdorf ganz in der Nähe." },
      { title: "Lübeck", text: "Die Altstadt mit Holstentor ist nicht weit entfernt." },
    ],
    gallery: [],
    faqs: [
      {
        question: "Vermittelt Urlaub Gosch Unterkünfte in Scharbeutz?",
        answer:
          "Unsere Unterkünfte liegen in der Probstei und an der Hohwachter Bucht. Scharbeutz und die Lübecker Bucht eignen sich gut für einen Tagesausflug.",
      },
    ],
  },
};
