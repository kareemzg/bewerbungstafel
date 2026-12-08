// Test-only. Shapes copied from real ads (2026-12), company names and ids made up. Never import from app code.

/** StepStone: one place, `FULL_TIME` as a string, deadline as a date-time, no salary. */
export const STEPSTONE = {
  "@context": "https://schema.org",
  "@type": "JobPosting",
  datePosted: "2026-11-28T14:03:05.81Z",
  directApply: true,
  employmentType: "FULL_TIME",
  hiringOrganization: {
    "@type": "Organization",
    logo: "https://www.stepstone.de/upload_DE/logo/x.gif",
    name: "Elbwerk Solutions GmbH",
    url: "/cmp/de/Elbwerk-Solutions-GmbH-1/jobs.html",
  },
  industry: "IT, IT-Softwareentwicklung",
  jobLocation: {
    "@type": "Place",
    address: {
      "@type": "PostalAddress",
      addressCountry: "DE",
      addressLocality: "Hamburg",
      addressRegion: "",
      postalCode: "22765",
      streetAddress: "",
    },
    geo: { "@type": "GeoCoordinates", latitude: 53.56, longitude: 10.0 },
  },
  title: "Software Developer Frontend (m/w/d)",
  url: "https://www.stepstone.de/stellenangebote--Software-Developer-Frontend-1.html",
  validThrough: "2027-01-12T14:01:52.463Z",
  description: "<p>Lange Beschreibung …</p>",
};

/** Personio: `employmentType` as an array, a full street address, `&` in the title. */
export const PERSONIO = {
  "@context": "https://schema.org/",
  "@type": "JobPosting",
  datePosted: "2026-11-12",
  employmentType: ["FULL_TIME"],
  hiringOrganization: { "@type": "Organization", logo: "https://assets.cdn.personio.de/x.jpg", name: "Rheinsicht AG" },
  identifier: { "@type": "PropertyValue", name: "Rheinsicht AG", value: "1-2" },
  jobLocation: {
    "@type": "Place",
    address: {
      "@type": "PostalAddress",
      addressCountry: "DE",
      addressLocality: "Aachen",
      addressRegion: "Nordrhein-Westfalen",
      postalCode: "52062",
      streetAddress: "Beispielweg 10",
    },
  },
  title: "Frontend Developer (m/w/d) Video & Development",
};

/** Lever: `Full-Time` spelling, an HTML entity in the title, three places with nulls. */
export const LEVER = {
  "@context": "http://schema.org",
  "@type": "JobPosting",
  datePosted: "2026-09-17",
  employmentType: "Full-Time",
  hiringOrganization: { "@type": "Organization", logo: "https://lever-client-logos.s3.amazonaws.com/x.png", name: "Kieznetz" },
  jobLocation: [
    { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: null, addressLocality: "Hamburg" } },
    { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: null, addressLocality: "Munich" } },
    { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: null, addressLocality: "Berlin, Germany" } },
  ],
  title: "Customer Implementation Manager (API &amp; SDK) - Germany",
};

/**
 * A German description as job boards send it: HTML lists, an emoji, and everyday words that look
 * like technologies (Go-Live, Helm, Rest, Spring, Zustand, Teams, Chef, Express).
 */
export const BESCHREIBUNG = `<p>Wir sind ein Team von 40 Menschen 🚀 und bauen Software für die Logistik.</p>
<h3>Deine Aufgaben</h3>
<ul><li>Du entwickelst unsere Web-App mit React</li><li>TypeScript</li><li>und baust die React Native App mit aus.</li>
<li>Du begleitest den Go-Live neuer Features und hältst den Zustand der CI/CD-Pipeline im Blick.</li></ul>
<h3>Dein Profil</h3>
<ul><li>Sehr gute JavaScript-Kenntnisse, gern auch Vue.js; Java ist kein Muss.</li>
<li>Erfahrung mit Node.js, REST-APIs und GraphQL, PostgreSQL und Docker/Kubernetes (k8s) auf AWS.</li>
<li>Den Rest lernst du bei uns: im Frühling (spring) mit Helm auf dem Kopf beim Chef im Lager, per Express-Versand.</li>
<li>Erste Erfahrung mit ASP.NET oder C# und C++ ist ein Plus, ebenso Microsoft Teams.</li></ul>`;
