export const CATS = {
  cloud: "Cloud database", client: "Client website", hrms: "HRMS", app: "Web app",
  auto: "Automotive", corp: "Corporate", shop: "E-commerce",
  lara: "Laravel & CMS", energy: "Energy", game: "Games & mods"
};

// [name, category, screenshot, link ("" if there isn't one), tech, description]
const RAW = [
  ["JusLynk","cloud","Projects/juslynk.webp","https://juslynk.com",["NoSQL","Cloud"],"NoSQL cloud database platform"],
  ["ScriptX","client","Projects/script-x.webp","https://script-x.in",[],"Website for a personal branding and digital marketing agency"],
  ["ScriptX HRMS","hrms","Projects/scriptx-hrms-full.webp","",[],"Attendance, tasks, leave and finance in one admin portal"],
  ["Athvaitha HRMS","hrms","Projects/athvaitha-hrms-full.webp","",[],"Staff, payroll, orders and tailoring for a saree boutique"],
  ["Excel Sheets","app","Projects/excel-sheets.webp","https://excelssheets.web.app",[],"Spreadsheets in the browser, with formulas and formatting"],
  ["Zoom DJs","corp","Projects/zoom-djs.webp","https://www.zoomdjs.co.za/",["WordPress","Bookings"],"Website for a local DJ"],
  ["LKDA — Strategic Creative Advertising","lara","Projects/lkda.webp","https://www.lkda.co.za/",["Laravel","Umbraco","CMS"],"Creative advertising agency website"],
  ["ATP","corp","Projects/atp.webp","https://amplifytradepartners.co.za/",["WordPress","PHP","SEO"],"Amplify Trade Partners website"],
  ["Nissan South Africa","auto","Projects/nissan-south-africa.webp","https://www.nissan.co.za/",["WordPress","PHP","SEO"],"Official Nissan South Africa website"],
  ["Nissan Angola","auto","Projects/nissan-angola.webp","https://www.nissan.co.ao/",["WordPress","PHP"],"Official Nissan Angola website"],
  ["Nissan Uganda","auto","Projects/nissan-uganda.webp","https://www.nissan.co.ug/",["WordPress","PHP"],"Official Nissan Uganda website"],
  ["Chery South Africa","auto","Projects/chery-south-africa.webp","https://www.chery.co.za/",["WordPress","PHP"],"Official Chery South Africa website"],
  ["Safal Steel","corp","Projects/safal-steel.webp","https://www.safalsteel.com/",["WordPress","PHP"],"Steel manufacturer's website"],
  ["First 4 Men","corp","Projects/first-4-men.webp","https://first4men.co.za/",["WordPress","PHP"],"Men's health and wellness website"],
  ["Gridcontrol","energy","Projects/gridcontrol.webp","https://www.gridcontrol.co.za/",["WordPress","PHP"],"Power solutions company website"],
  ["Blueasset Group","corp","Projects/blueasset-group.webp","https://blueassetgroup.com/za",["WordPress","PHP"],"Asset management company website"],
  ["Pinaroch","lara","Projects/pinaroch.webp","https://pinaroch.co.za/",["Laravel","PHP","Middleware"],"Construction company website"],
  ["MyBuildings Africa","lara","Projects/mybuildings-africa.webp","https://mybuildingsafrica.com/",["Laravel","CMS"],"Property management platform"],
  ["myBuildings EMEA","lara","Projects/mybuildings-emea.webp","https://mybuildingsemea.com/",["Laravel","CMS"],"Property management platform for EMEA"],
  ["CTU Training","corp","Projects/ctu-training.webp","https://ctutraining.ac.za/",["WordPress","Education"],"IT training institution website"],
  ["HEX","corp","Projects/hex.webp","https://hexintegratedsolutions.com/",["WordPress","PHP"],"Integrated solutions company website"],
  ["Real Box","corp","Projects/real-box.webp","https://realbox.co.za/",["WordPress","PHP"],"Container solutions website"],
  ["Commercial PV","energy","Projects/commercial-pv.webp","https://commercialpv.co.za/",["WordPress","Solar"],"Commercial solar solutions website"],
  ["Battery Distributors","shop","Projects/battery-distributors.webp","https://batterydistributors.co.za/",["WordPress","E-commerce"],"Online store for batteries"],
  ["Rectifier","energy","Projects/rectifier.webp","https://rectifier.co.za/",["WordPress","PHP"],"Power electronics company website"],
  ["Go4Green","energy","Projects/go4green.webp","https://go4greenenergy.co.za/",["WordPress","Green Energy"],"Green energy solutions website"],
  ["CA's Meanwell","shop","Projects/ca-meanwell.webp","https://meanwell.co.za/",["WordPress","E-commerce"],"Online store for power supplies"],
  ["Solar-Solution","energy","Projects/solar-solution.webp","https://solar-solution.co.za/",["WordPress","Solar"],"Solar energy solutions website"],
  ["Victron Products","shop","Projects/victron-products.webp","https://victronproducts.co.za/",["WordPress","E-commerce"],"Online store for Victron energy products"],
  ["Goscor Group","corp","Projects/goscor-group.webp","https://goscor.co.za/",["WordPress","Multi-site"],"Industrial equipment group website"],
  ["Goscor Earth Moving","corp","Projects/goscor-earth-moving.webp","https://www.goscorearthmoving.co.za/",["WordPress","PHP"],"Earth-moving equipment website"],
  ["Goscor Lift Trucks","corp","Projects/goscor-lift-trucks.webp","https://goscorlifttrucks.co.za/",["WordPress","PHP"],"Forklift solutions website"],
  ["Goscor Compressed Air","corp","Projects/goscor-compressed-air.webp","https://www.goscorcompressedair.co.za/",["WordPress","PHP"],"Compressed air solutions website"],
  ["Goscor Cleaning","corp","Projects/goscor-cleaning.webp","https://goscorcleaning.co.za/",["WordPress","PHP"],"Industrial cleaning equipment website"],
  ["COD BO3 Crash Bandicoot","game","Games/crash-bandicoot.webp","https://steamcommunity.com/sharedfiles/filedetails/?id=3234555216",["Radiant","Game Dev"],"Custom zombie map on the Steam Workshop"],
  ["Forgotten Room 115","game","Games/forgotten-room-115.webp","https://steamcommunity.com/sharedfiles/filedetails/?id=3326520485",["Radiant","3D Modeling"],"Custom COD BO3 zombie map with its own mechanics"],
  ["COD BO3 Mod Tools Super","game","Games/cod-mod-tools.webp","#",["Mods","3D Models","Scripts"],"Custom COD BO3 zombie mods, scripts and 3D models"]
];

export const PROJECTS = RAW.map((p, i) => ({ i, t:p[0], cat:p[1], img:p[2], url:p[3], tech:p[4], desc:p[5] }));

// The five projects in the carousel, in order. "note" is optional and replaces the description.
export const FEATURED = [
  { key:"JusLynk" },
  { key:"ScriptX" },
  { key:"ScriptX HRMS" },
  { key:"Athvaitha HRMS" },
  { key:"Excel Sheets" }
];
