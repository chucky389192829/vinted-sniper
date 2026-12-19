const KEY = "vinted-sniper-listings-v1";
const form = document.querySelector("#listingForm");
const list = document.querySelector("#listings");
const empty = document.querySelector("#empty");
let listings = load();

function load(){ try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return []} }
function save(){ localStorage.setItem(KEY,JSON.stringify(listings)); render(); }
function qualifies(item){ return Number(item.price)<=30 && item.size==="L"; }
function render(){
  document.querySelector("#count").textContent=listings.length;
  document.querySelector("#matches").textContent=listings.filter(qualifies).length;
  empty.hidden=listings.length>0;
  list.innerHTML="";
  [...listings].reverse().forEach(item=>{
    const card=document.createElement("article"); card.className="card";
    const top=document.createElement("div"); top.className="cardtop";
    const title=document.createElement("h3"); title.textContent=item.name;
    const price=document.createElement("div"); price.className="price"; price.textContent=Number(item.price).toFixed(2)+" €";
    top.append(title,price);
    const meta=document.createElement("p"); meta.className="meta"; meta.textContent="Taille "+item.size+" · Ajoutée le "+new Date(item.created).toLocaleDateString("fr-FR");
    const link=document.createElement("a"); link.href=item.url; link.target="_blank"; link.rel="noopener noreferrer"; link.textContent="Ouvrir l'annonce ↗";
    const status=document.createElement("div"); status.className="status"+(qualifies(item)?"":" no"); status.textContent=qualifies(item)?"Dans tes critères":"Hors critères (prix ou taille)";
    const remove=document.createElement("button"); remove.className="remove"; remove.textContent="Supprimer"; remove.onclick=()=>{listings=listings.filter(x=>x.id!==item.id);save()};
    card.append(top,meta,link,status,remove); list.append(card);
  });
}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const url=document.querySelector("#url").value.trim();
  try{const parsed=new URL(url);if(!["http:","https:"].includes(parsed.protocol))throw Error()}catch{alert("Entre un lien valide.");return}
  const item={id:crypto.randomUUID(),name:document.querySelector("#name").value.trim(),price:document.querySelector("#price").value,size:document.querySelector("#size").value,url,created:Date.now()};
  listings.push(item);save();form.reset();document.querySelector("#size").value="L";
  if(qualifies(item)) alert("Bonne trouvaille ajoutée ! Elle respecte tes critères : 30 € maximum et taille L.");
  else alert("Annonce enregistrée, mais elle ne respecte pas tous tes critères.");
});
document.querySelector("#clear").addEventListener("click",()=>{if(confirm("Effacer toutes les annonces enregistrées ?")){listings=[];save()}});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();