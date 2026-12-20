// Formerly `siteMetadata` in gatsby-config.js.
export const site = {
  title: "The Curious Engineer",
  author: {
    name: "Naveen",
    url: "https://www.linkedin.com/in/naveen-kumar-b11464128/",
    summary: "I experiment and break things.",
  },
  description:
    "Engineer, architect, and habitual tinkerer building highly performant systems then turning the scars into posts",
  siteUrl: "https://thecuriousengineer.dev/",
  social: {
    twitter: "thatnaveenguy",
  },
  gtagId: "G-RTEDBEVJXZ",
}

/** Prefix an internal path with the site base (BASE_URL). */
export const url = (p = "") =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${p.replace(/^\//, "")}`
