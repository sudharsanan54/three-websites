/** Pages the claims were taken from. All were read on 27 December 2026. */
export const SOURCES = {
  corporationHistory: { title: "Tiruchirappalli City Corporation, City History", url: "https://www.trichycorporation.gov.in/cityhistory" },
  corporationAttractions: { title: "Tiruchirappalli City Corporation, Tourism Attraction", url: "https://www.trichycorporation.gov.in/cityattraction" },
  city: { title: "Wikipedia, Tiruchirappalli", url: "https://en.wikipedia.org/wiki/Tiruchirappalli" },
  rockfort: { title: "Wikipedia, Tiruchirappalli Rock Fort", url: "https://en.wikipedia.org/wiki/Tiruchirappalli_Rock_Fort" },
  ucchi: { title: "Wikipedia, Ucchi Pillayar Temple", url: "https://en.wikipedia.org/wiki/Ucchi_Pillayar_Temple,_Rockfort" },
  srirangam: { title: "Wikipedia, Ranganathaswamy Temple, Srirangam", url: "https://en.wikipedia.org/wiki/Ranganathaswamy_Temple,_Srirangam" },
  jambukeswarar: { title: "Wikipedia, Jambukeswarar Temple", url: "https://en.wikipedia.org/wiki/Jambukeswarar_Temple,_Thiruvanaikaval" },
  kallanai: { title: "Wikipedia, Kallanai Dam", url: "https://en.wikipedia.org/wiki/Kallanai_Dam" },
  mukkombu: { title: "Wikipedia, Upper Anaicut", url: "https://en.wikipedia.org/wiki/Upper_Anaicut" },
  lourdes: { title: "Wikipedia, Our Lady of Lourdes Church", url: "https://en.wikipedia.org/wiki/Our_Lady_of_Lourdes_Church,_Tiruchirappalli" },
  museum: { title: "Wikipedia, Government Museum, Tiruchirappalli", url: "https://en.wikipedia.org/wiki/Government_Museum,_Tiruchirappalli" },
  erumbeeswarar: { title: "Wikipedia, Erumbeeswarar Temple", url: "https://en.wikipedia.org/wiki/Erumbeeswarar_Temple" },
  railway: { title: "Wikipedia, Railway Heritage Centre", url: "https://en.wikipedia.org/wiki/Railway_Heritage_Centre,_Tiruchirappalli" },
} as const;

export type SourceId = keyof typeof SOURCES;
