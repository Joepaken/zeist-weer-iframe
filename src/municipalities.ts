/**
 * Gemeente-registry voor de multi-tenant WeerApp.
 *
 * Eén Railway-deploy bedient meerdere gemeenten, pad-gerouteerd
 * (/<slug>/weer.html). Per gemeente staan hier locatie, branding en
 * welke lokale extra-secties aan staan. Eén nieuwe gemeente toevoegen =
 * één entry hieronder + (bij getij) een geverifieerde RWS-stationcode.
 */

import type { Lang } from './i18n.js';

export interface StormSurgeBarrier {
  /** Naam van de kering, bv. 'Algerakering'. */
  name: string;
  /** Indicatief sluitpeil in cm t.o.v. NAP (per kering te bevestigen). */
  closeLevelCmNap: number;
  /** Korte uitleg over de functie van de kering. */
  infoNL: string;
}

export interface NatureRecreation {
  /** 'water' = varen/kanoën (Biesbosch); 'land' = wandelen/fietsen (bos/heide/duin). */
  profile: 'land' | 'water';
  /** Kop incl. emoji, bv. '🌲 De Veluwe'. */
  title: string;
  /** Naam mét lidwoord voor in adviesteksten, bv. 'de Veluwe'. */
  name: string;
}

export interface MunicipalityFeatures {
  /** Eb & vloed-sectie (vereist tideStation). */
  tide?: boolean;
  /** Stormvloedkering-infopaneel, afgeleid uit de getijdata. */
  stormSurgeBarrier?: StormSurgeBarrier;
  /** Natuur-recreatieblok met passend buitenadvies. */
  natureRecreation?: NatureRecreation;
  /** Indicatief natuurbrandrisico (berekend uit het weer). */
  fireRisk?: boolean;
  /** Pollen/hooikoorts nadrukkelijker tonen. */
  pollenProminent?: boolean;
  /** Zee & surf-sectie (Open-Meteo Marine) — kustgemeenten. */
  marine?: boolean;
  /** Indicatieve strandvlag (uit wind + golfhoogte). */
  beachFlag?: boolean;
}

export interface MunicipalityConfig {
  slug: string;
  /** Plaatsnaam, bv. 'Capelle aan den IJssel'. */
  name: string;
  /** App-merknaam in de topbar, bv. 'CapelleApp'. */
  appName: string;
  lat: number;
  lon: number;
  /** Marine/strand-coördinaten los van het weerpunt (default = lat/lon).
   *  Bv. eilandmidden-weer + kustblokken van de strandkant. */
  marineLat?: number;
  marineLon?: number;
  buienradarStation: number;
  /** Open-Meteo model; knmi_seamless = HARMONIE+ECMWF, hyperlokaal NL. */
  forecastModel: string;
  /** Logo-URL voor de topbar; null → tekst-wordmark fallback. */
  logoUrl: string | null;
  /** Merkkleur (nu overal hetzelfde oranje). */
  themeColor: string;
  /** RWS DDAPI20 station-code voor getij; alleen bij getij-gemeenten. */
  tideStation?: string;
  /** Naam van het water bij de getij-sectie, bv. 'Oude Maas'. */
  tideWaterName?: string;
  /** Extra talen via /<slug>/<lang>/weer.html (naast NL). Bv. ['en','de','fr'].
   *  Per gemeente verschillend: kies de talen die bij het publiek passen. */
  langs?: Lang[];
  features: MunicipalityFeatures;
}

const THEME = '#F5A624';
const KNMI = 'knmi_seamless';

// Waalwijk en Kaatsheuvel delen 1:1 dezelfde data (Langstraat, grenzend
// aan de Loonse en Drunense Duinen) — alleen naam/branding verschilt.
const LANGSTRAAT_SHARED: Omit<MunicipalityConfig, 'slug' | 'name' | 'appName' | 'logoUrl'> = {
  lat: 51.668,
  lon: 5.057,
  buienradarStation: 6350, // Gilze-Rijen
  forecastModel: KNMI,
  themeColor: THEME,
  features: {
    fireRisk: true,
    natureRecreation: {
      profile: 'land',
      title: '🏜️ Loonse en Drunense Duinen',
      name: 'de Loonse en Drunense Duinen',
    },
    pollenProminent: true,
  },
};

export const MUNICIPALITIES: Record<string, MunicipalityConfig> = {
  zeist: {
    slug: 'zeist',
    name: 'Zeist',
    appName: 'ZeistApp',
    lat: 52.0907,
    lon: 5.2342,
    buienradarStation: 6260, // De Bilt
    forecastModel: KNMI,
    logoUrl:
      'https://www.zeistapp.nl/wp-content/uploads/2025/10/Zeist_logo_tekst-2048x874-1.png',
    themeColor: THEME,
    features: {},
  },

  barendrecht: {
    slug: 'barendrecht',
    name: 'Barendrecht',
    appName: 'BarendrechtApp',
    lat: 51.857,
    lon: 4.535,
    buienradarStation: 6344, // Rotterdam
    forecastModel: KNMI,
    logoUrl: 'https://www.barendrechtapp.nl/wp-content/uploads/2025/10/BarendrechtLr.png',
    themeColor: THEME,
    tideStation: 'heinenoord.goidschalxoord',
    tideWaterName: 'Oude Maas',
    features: { tide: true },
  },

  capelle: {
    slug: 'capelle',
    name: 'Capelle aan den IJssel',
    appName: 'CapelleApp',
    lat: 51.929,
    lon: 4.577,
    buienradarStation: 6344, // Rotterdam
    forecastModel: KNMI,
    logoUrl: 'https://www.capelleapp.nl/wp-content/uploads/2025/10/logo_tekst-scaled-1.png',
    themeColor: THEME,
    tideStation: 'krimpenaandeijssel.hollandscheijssel',
    tideWaterName: 'Hollandsche IJssel',
    features: {
      tide: true,
      stormSurgeBarrier: {
        name: 'Algerakering',
        // Indicatief sluitpeil van de Hollandsche IJsselkering (te bevestigen).
        closeLevelCmNap: 225,
        infoNL:
          'De Algerakering bij Krimpen hoort bij de Hollandsche IJsselkering — onderdeel van de Deltawerken. Bij extreem hoogwater sluit de kering om Capelle, Krimpen en omgeving te beschermen.',
      },
    },
  },

  nijverdal: {
    slug: 'nijverdal',
    name: 'Nijverdal',
    appName: 'NijverdalApp',
    lat: 52.362,
    lon: 6.462,
    buienradarStation: 6278, // Heino
    forecastModel: KNMI,
    logoUrl: 'https://www.nijverdalapp.nl/wp-content/uploads/2025/10/logo_tekst1-scaled.png',
    themeColor: THEME,
    // Niet-getijde (Regge / Sallandse Heuvelrug) → natuurvariant.
    features: {
      fireRisk: true,
      natureRecreation: { profile: 'land', title: '🥾 Sallandse Heuvelrug', name: 'de Sallandse Heuvelrug' },
      pollenProminent: true,
    },
  },

  // Buurgemeente van Nijverdal aan de Sallandse Heuvelrug (de Holterberg):
  // bos & heide, geen getij. Natuurvariant met natuurbrandrisico + natuurblok
  // + pollen. Logo nog te bevestigen → tekst-fallback.
  'rijssen-holten': {
    slug: 'rijssen-holten',
    name: 'Rijssen-Holten',
    appName: 'RijssenHoltenApp',
    lat: 52.306,
    lon: 6.517,
    buienradarStation: 6278, // Heino (zelfde als buur Nijverdal)
    forecastModel: KNMI,
    logoUrl: null,
    themeColor: THEME,
    features: {
      fireRisk: true,
      natureRecreation: { profile: 'land', title: '🌲 De Holterberg', name: 'de Holterberg' },
      pollenProminent: true,
    },
  },

  // Twentse stad, geen getij en geen grote heide/bosgebieden binnen de
  // gemeente: basisweer + pollen nadrukkelijk. Buienradar Twente (6290)
  // ligt ~18 km, dichterbij dan Heino.
  almelo: {
    slug: 'almelo',
    name: 'Almelo',
    appName: 'AlmeloApp',
    lat: 52.357,
    lon: 6.663,
    buienradarStation: 6290, // Twente
    forecastModel: KNMI,
    logoUrl: 'https://www.almeloapp.nl/wp-content/uploads/2025/10/Logo_tekst-1-scaled.png',
    themeColor: THEME,
    features: {
      pollenProminent: true,
    },
  },

  almkerk: {
    slug: 'almkerk',
    name: 'Almkerk',
    appName: 'AltenaApp',
    lat: 51.783,
    lon: 4.954,
    buienradarStation: 6356, // Herwijnen
    forecastModel: KNMI,
    logoUrl: 'https://www.altenaapp.nl/wp-content/uploads/2025/10/logo_tekst-scaled.png',
    themeColor: THEME,
    tideStation: 'werkendam.nieuwemerwede',
    tideWaterName: 'Nieuwe Merwede',
    features: {
      tide: true,
      natureRecreation: { profile: 'water', title: '🛶 De Biesbosch', name: 'de Biesbosch' },
      pollenProminent: true,
    },
  },

  // Kustvariant: dupliceert NoordwijkWeerApp als tenant (zee, getij,
  // strandvlag). De bestaande Noordwijk-deploy blijft los hiervan draaien.
  noordwijk: {
    slug: 'noordwijk',
    name: 'Noordwijk aan Zee',
    appName: 'NoordwijkApp',
    lat: 52.24,
    lon: 4.43,
    buienradarStation: 6225,
    forecastModel: KNMI,
    logoUrl:
      'https://www.denoordwijkapp.nl/wp-content/uploads/2025/10/NOORDWIJK_logo_tekst-scaled.png',
    themeColor: THEME,
    tideStation: 'scheveningen',
    tideWaterName: 'Noordzee',
    langs: ['en', 'de', 'pl'], // badplaats: veel Duitse toeristen, Poolse werknemers, Engelstaligen
    features: {
      tide: true,
      marine: true,
      beachFlag: true,
      fireRisk: true,
    },
  },

  // Hybride kust-tenant: weer op Middelharnis (eilandmidden), maar de
  // kustblokken (strandvlag, getij, zee) van de Ouddorpse Noordzeekust.
  goeree: {
    slug: 'goeree',
    name: 'Goeree-Overflakkee',
    appName: 'GoereeApp',
    lat: 51.755,
    lon: 4.173,
    marineLat: 51.807, // Ouddorp aan Zee
    marineLon: 3.873,
    buienradarStation: 6330, // Hoek van Holland
    forecastModel: KNMI,
    logoUrl:
      'https://www.goereeapp.nl/wp-content/uploads/2025/10/Goeree_logo_tekst-2048x731-1.png',
    themeColor: THEME,
    tideStation: 'haringvliet.10',
    tideWaterName: 'Noordzee',
    langs: ['en', 'de', 'fr'], // kustrecreatie: Engels, Duits en Frans
    features: {
      tide: true,
      marine: true,
      beachFlag: true,
    },
  },

  // Rivier-getijdenstad op het Eiland van Dordrecht, grenzend aan de
  // Dordtse Biesbosch. Getij + natuurblok + pollen (zoals Almkerk).
  dordrecht: {
    slug: 'dordrecht',
    name: 'Dordrecht',
    appName: 'DordrechtApp',
    lat: 51.814,
    lon: 4.668,
    buienradarStation: 6344, // Rotterdam
    forecastModel: KNMI,
    logoUrl:
      'https://www.dedordrechtapp.nl/wp-content/uploads/2025/10/dordrecht_logo_tekst-scaled.png',
    themeColor: THEME,
    tideStation: 'dordrecht.oudemaas.benedenmerwede',
    tideWaterName: 'Beneden Merwede',
    features: {
      tide: true,
      natureRecreation: { profile: 'water', title: '🛶 De Biesbosch', name: 'de Biesbosch' },
      pollenProminent: true,
    },
  },

  // Hybride kust-tenant: weer op Naaldwijk (Glazen Stad), maar de
  // kustblokken van de Westlandse Noordzeekust (Monster/Ter Heijde).
  westland: {
    slug: 'westland',
    name: 'Westland',
    appName: 'WestlandApp',
    lat: 51.994,
    lon: 4.21,
    marineLat: 52.02, // Monster/Ter Heijde-kust
    marineLon: 4.16,
    buienradarStation: 6330, // Hoek van Holland
    forecastModel: KNMI,
    logoUrl:
      'https://www.westlandapp.nl/wp-content/uploads/2025/10/Westland_logo_tekst-2048x584-1.png',
    themeColor: THEME,
    tideStation: 'hoekvanholland',
    tideWaterName: 'Noordzee',
    features: {
      tide: true,
      marine: true,
      beachFlag: true,
    },
  },

  // Inland Veluwe-stad: bos & heide, geen getij. Natuurvariant met
  // natuurbrandrisico (zeer relevant op de Veluwe), natuurblok + pollen.
  apeldoorn: {
    slug: 'apeldoorn',
    name: 'Apeldoorn',
    appName: 'ApeldoornApp',
    lat: 52.211,
    lon: 5.969,
    buienradarStation: 6275, // Deelen (Veluwe-rand)
    forecastModel: KNMI,
    logoUrl: 'https://www.apeldoornapp.nl/wp-content/uploads/2025/10/logo_tekst-1-scaled.png',
    themeColor: THEME,
    features: {
      fireRisk: true,
      natureRecreation: { profile: 'land', title: '🌲 De Veluwe', name: 'de Veluwe' },
      pollenProminent: true,
    },
  },

  // Waalwijk + Kaatsheuvel: identieke data (LANGSTRAAT_SHARED), alleen
  // naam/branding verschilt. Logo's nog te bevestigen → tekst-fallback.
  waalwijk: {
    slug: 'waalwijk',
    name: 'Waalwijk',
    appName: 'WaalwijkApp',
    logoUrl: 'https://www.waalwijk.app/wp-content/uploads/2025/10/WaalwijkApp-logo.png',
    ...LANGSTRAAT_SHARED,
  },
  kaatsheuvel: {
    slug: 'kaatsheuvel',
    name: 'Kaatsheuvel',
    appName: 'KaatsheuvelApp',
    logoUrl: 'https://www.kaatsheuvel.app/wp-content/uploads/2025/10/Kaatsheuvel_Logo.png',
    ...LANGSTRAAT_SHARED,
  },

  // Oosterhout: zelfstandige data, natuurvariant (Oosterhoutse bossen).
  oosterhout: {
    slug: 'oosterhout',
    name: 'Oosterhout',
    appName: 'OosterhoutApp',
    lat: 51.645,
    lon: 4.86,
    buienradarStation: 6350, // Gilze-Rijen
    forecastModel: KNMI,
    logoUrl: 'https://www.oosterhoutapp.nl/wp-content/uploads/2025/11/O1.png',
    themeColor: THEME,
    features: {
      fireRisk: true,
      natureRecreation: {
        profile: 'land',
        title: '🌲 Oosterhoutse bossen',
        name: 'de Oosterhoutse bossen',
      },
      pollenProminent: true,
    },
  },

  // West-Brabants binnenland, natuur bij Landgoed Visdonk.
  roosendaal: {
    slug: 'roosendaal',
    name: 'Roosendaal',
    appName: 'RoosendaalApp',
    lat: 51.531,
    lon: 4.465,
    buienradarStation: 6340, // Woensdrecht
    forecastModel: KNMI,
    logoUrl:
      'https://www.roosendaalapp.nl/wp-content/uploads/2025/10/RoosendaalApp_logo-2048x479-1.png',
    themeColor: THEME,
    features: {
      fireRisk: true,
      natureRecreation: { profile: 'land', title: '🌲 Landgoed Visdonk', name: 'Landgoed Visdonk' },
      pollenProminent: true,
    },
  },

  // Het Gooi: Bussum, Naarden, Muiden en Muiderberg. Weerpunt op Bussum
  // (grootste kern). Geen getij (IJmeer/Gooimeer ligt achter de Afsluitdijk),
  // wel bos en heide van het Goois Natuurreservaat → natuurvariant met
  // natuurbrandrisico + natuurblok + pollen.
  'gooise-meren': {
    slug: 'gooise-meren',
    name: 'Gooise Meren',
    appName: 'GooiseMerenApp',
    lat: 52.273,
    lon: 5.161,
    buienradarStation: 6260, // De Bilt (dichtstbijzijnde station met Bft/zon/regen)
    forecastModel: KNMI,
    logoUrl:
      'https://www.gooisemerenapp.nl/wp-content/uploads/2025/10/logo_tekst-1-2048x454.png',
    themeColor: THEME,
    features: {
      fireRisk: true,
      natureRecreation: {
        profile: 'land',
        title: '🌲 Goois Natuurreservaat',
        name: 'het Goois Natuurreservaat',
      },
      pollenProminent: true,
    },
  },
};

/** Slug die de root-routes (zonder pad-prefix) bedienen. */
export const DEFAULT_SLUG = 'zeist';

export function getMunicipality(slug: string | undefined): MunicipalityConfig | null {
  if (!slug) return null;
  return MUNICIPALITIES[slug.toLowerCase()] ?? null;
}

export function allMunicipalities(): MunicipalityConfig[] {
  return Object.values(MUNICIPALITIES);
}
