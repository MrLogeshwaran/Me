import { IMG_BASE } from '../lib/dom.js'

const JOB_PICS = IMG_BASE + "About_us/";
export const JOBS = [
  { when:"2021 – 2022", stub:"Opening act", accent:"var(--mint)",
    pics:[
      { src:JOB_PICS + "freelance-1.webp", alt:"My home setup" },
      { src:JOB_PICS + "freelance-2.webp", alt:"The 3D LaserMonkey online store on screen, with a 3D-printed dragon on the stand" },
      { src:JOB_PICS + "freelance-3.webp", alt:"A game menu UI design in Figma" }],
    role:"Freelance Developer",
    where:"Self-employed",
    d:"Where it all started. Custom websites and web apps for all sorts of clients, mostly WordPress, custom themes and online stores. The office was my bedroom. The commute was excellent.",
    wins:["Built 20+ websites for clients big and small",
          "Designed and coded 6 custom WordPress plugins",
          "Launched 4 online stores, and every one of them took actual money"] },
  { when:"Mar 2023 – Aug 2024", stub:"Level up", accent:"var(--blue)",
    pics:[
      { src:JOB_PICS + "current-automation-1.webp", alt:"A solar power install: Victron inverters on a wall board" },
      { src:JOB_PICS + "current-automation-2.webp", alt:"The Current Automation offices from the street (Street View image © Google)" },
      { src:JOB_PICS + "current-automation-3.webp", alt:"My desk at Current Automation: two monitors and 3D-printed dragons" }],
    role:"Web Developer",
    where:"Current Automation",
    d:"Full-stack everything: Laravel and WordPress projects, Perfex CRM modules, business tools and online stores. If it needed building, I built it.",
    wins:["Built a WooCommerce store with 3,000+ products (yes, I counted)","Developed 15+ custom Perfex CRM modules","Built a WhatsApp chatbot integration"] },
  { when:"Sep 2024 – Present", stub:"Now showing", now:true, accent:"var(--pink)",
    pics:[
      { src:JOB_PICS + "lkda-1.webp", alt:"The LKDA team reviewing packaging designs on the studio wall" },
      { src:JOB_PICS + "lkda-2.webp", alt:"LKDA, the Brave® agency" },
      { src:JOB_PICS + "lkda-3.webp", alt:"Behind the scenes on a kitchen video shoot" }],
    role:"Senior Web Developer",
    where:"LKDA, Strategic Creative Advertising, Pretoria",
    d:"Full-stack builds and maintenance, server infrastructure and UI/UX for clients like Nissan SA. Basically, if it’s digital and it’s broken, my phone rings.",
    wins:["Upgraded 30+ live Umbraco sites from v7 to v13, then to v17, with zero code lost and every database migrated cleanly",
          "Led the rebuild of LKDA’s global digital library app",
          "Built a webhook system from scratch that moves data between Excel, Zoho and everything in between"] }
];
