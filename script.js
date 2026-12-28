/* ============================================================
   NEMOxNexplay — ร้านเติม Robux
   ★★★  แก้ลิงก์แชทของร้านได้ที่นี่ (CONFIG ด้านล่าง)  ★★★
   ============================================================ */
const CONFIG = {
  channels: [
    { id:'fb',   cls:'fb',   icon:'i-app-fb',      name:'Facebook Messenger', desc:'เพจ NEXPLAY GAMESTORE',        link:'https://m.me/NEXPLAY.GAMESTORE' },
    { id:'line', cls:'line', icon:'i-app-line',    name:'LINE Official',      desc:'แอดไลน์ร้าน @056yonzb',         link:'https://line.me/R/ti/p/@056yonzb' },
    { id:'dc',   cls:'dc',   icon:'i-app-discord', name:'Discord',            desc:'discord.gg/nexplaygamestore99', link:'https://discord.gg/nexplaygamestore99' },
    { id:'ig',   cls:'ig',   icon:'i-app-ig',      name:'Instagram',          desc:'@nexplay_gamestore',            link:'https://www.instagram.com/nexplay_gamestore/' },
  ]
};

/* เรทราคาตามป้ายร้าน */
const PACKAGES = {
  normal: [
    { robux:80,    price:35,   bonus:0, badge:'ขายดี' },
    { robux:240,   price:95,   bonus:2, badge:'ขายดี' },
    { robux:500,   price:145,  bonus:5,  badge:'ยอดนิยม' },
    { robux:1000,  price:290,  bonus:10, badge:'ยอดนิยม' },
    { robux:1500,  price:435,  bonus:15 },
    { robux:2000,  price:580,  bonus:20, badge:'ยอดนิยม' },
    { robux:4000,  price:1160, bonus:40 },
    { robux:6000,  price:1740, bonus:60 },
    { robux:8000,  price:2320, bonus:80 },
    { robux:10000, price:2850, bonus:100, badge:'คุ้มที่สุด' },
  ],
  plus: [
    { robux:100,  price:35,   bonus:1, badge:'ขายดี' },
    { robux:300,  price:100,  bonus:3, badge:'ขายดี' },
    { robux:500,  price:165,  bonus:5, badge:'ขายดี' },
    { robux:1000, price:330,  bonus:10, badge:'ยอดนิยม' },
    { robux:1500, price:495,  bonus:15 },
    { robux:2000, price:660,  bonus:20 },
    { robux:5000, price:1665, bonus:50, badge:'คุ้มที่สุด' },
  ]
};
const TYPE_LABEL = { normal:'Robux ธรรมดา (เติมด้วยไอดี / รหัส)', plus:'Robux Plus (ใช้ซื้อไอเทม)' };
const TAB_NOTES = {
  normal:'แบบธรรมดา: แอดมินจะแนะนำขั้นตอนเติมด้วยไอดี / รหัสอย่างปลอดภัย — ไม่ต้องส่งรหัสผ่านในที่สาธารณะ',
  plus:'Robux Plus: ใช้สำหรับซื้อไอเทมเท่านั้น (ซื้อที่หน้าร้านตามที่แอดมินยืนยันในแชท) — ถ้าไม่แน่ใจ ถามแอดมินก่อนสั่งได้เลย'
};

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const fmt = n => (Number(n) || 0).toLocaleString('th-TH');
const svgUse = (id, cls='') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"></use></svg>`;
const badgeEmj = b => (b||'').includes('ขายดี') ? '🔥' : (b||'').includes('ยอดนิยม') ? '⭐' : (b||'').includes('คุ้มที่สุด') ? '💎' : '🏆';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* NXPTOKEN: ทุก 100 Robux (ยอดรวมท้ายบิล) = 1 NXPTOKEN — สะสมเฉพาะออเดอร์ผ่าน Discord */
const nxptokenFor = robuxTotal => Math.floor((Number(robuxTotal) || 0) / 100);

/* ================= Popup / Modal system ================= */
function openModal(id){ $('#'+id).classList.add('open'); document.body.style.overflow='hidden'; }
function closeModal(id){ $('#'+id).classList.remove('open'); document.body.style.overflow=''; }
$$('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(el.dataset.close)));
$$('.modal-overlay').forEach(ov => ov.addEventListener('click', e => { if(e.target === ov) closeModal(ov.id); }));
document.addEventListener('keydown', e => { if(e.key === 'Escape') $$('.modal-overlay.open').forEach(m => closeModal(m.id)); });
$$('[data-open-how]').forEach(b => b.addEventListener('click', () => openModal('howOverlay')));


/* Toast popup เล็ก */
let toastTimer;
function showToast(msg){
  const t = $('#toast'); $('#toastText').textContent = msg;
  t.classList.add('show'); clearTimeout(toastTimer);
  toastTimer = setTimeout(()=> t.classList.remove('show'), 2400);
}

/* ================= Shop: render cards / table ================= */
let activeTab = 'normal', activeView = 'cards', activeSort = 'recommend';

function sortedPacks(list){
  const arr = [...list];
  if(activeSort === 'cheap') arr.sort((a,b)=>a.price-b.price);
  if(activeSort === 'robux-desc') arr.sort((a,b)=>b.robux-a.robux);
  if(activeSort === 'value') arr.sort((a,b)=>(a.price/a.robux)-(b.price/b.robux));
  return arr;
}
function renderShop(){
  const area = $('#packageArea');
  const packs = sortedPacks(PACKAGES[activeTab]);
  if(activeView === 'table'){
    area.innerHTML = `
      <div style="overflow-x:auto;border-radius:18px">
      <table class="price-table">
        <thead><tr><th>แพ็กเกจ</th><th>ราคา</th><th>NXPTOKEN ที่จะได้รับ</th><th>ราคา / 100R</th><th></th></tr></thead>
        <tbody>${packs.map((p,i)=>`
          <tr data-pack="${i}" tabindex="0">
            <td>${fmt(p.robux)} R ${p.badge?`<span class="pkg-bonus" style="margin-left:8px"><span class="emj">${badgeEmj(p.badge)}</span> ${p.badge}</span>`:''}</td>
            <td class="t-price">${fmt(p.price)} บาท</td>
            <td class="t-bonus"><img class="nxp-ico" src="assets/nxptoken.gif" alt="">+${nxptokenFor(p.robux)}</td>
            <td>${(p.price/p.robux*100).toFixed(2)} บาท</td>
            <td style="white-space:nowrap"><button class="t-buy" type="button">สั่งซื้อ</button> <button class="t-add" type="button" aria-label="เพิ่ม ${fmt(p.robux)}R ลงตะกร้ารวมแพ็ค">+ รวม</button></td>
          </tr>`).join('')}
        </tbody>
      </table></div>`;
    area.querySelectorAll('tr[data-pack]').forEach(tr=>{
      const open = ()=> openOrder(packs[+tr.dataset.pack]);
      tr.addEventListener('click', open);
      const addBtnT = tr.querySelector('.t-add');
      if(addBtnT) addBtnT.addEventListener('click', e=>{ e.stopPropagation(); addToCart(activeTab, packs[+tr.dataset.pack], 1, e.currentTarget); });
      tr.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); }});
    });
    return;
  }
  area.innerHTML = `<div class="packages">${packs.map((p,i)=>`
    <article class="pkg-card ${activeTab==='plus'?'plus':''}" data-pack="${i}" tabindex="0" role="button"
      aria-label="สั่งซื้อ ${fmt(p.robux)} Robux ราคา ${fmt(p.price)} บาท">
      ${p.badge?`<span class="pkg-badge"><span class="emj">${badgeEmj(p.badge)}</span> ${p.badge}</span>`:''}
      ${svgUse(activeTab==='plus'?'i-robux-plus':'i-coin','pkg-coin')}
      <div class="pkg-robux">${fmt(p.robux)} <small>R</small></div>
      <div class="pkg-per">≈ ${(p.price/p.robux*100).toFixed(2)} บาท / 100R</div>
      <div class="pkg-price"><span class="baht">฿</span>${fmt(p.price)}<small style="font-size:13px;color:var(--muted)">บาท</small></div>
      ${nxptokenFor(p.robux)>0?`<span class="pkg-bonus"><img class="nxp-ico" src="assets/nxptoken.gif" alt=""> +${nxptokenFor(p.robux)} NXPTOKEN</span>`:`<span class="pkg-bonus" style="opacity:.45"><img class="nxp-ico" src="assets/nxptoken.gif" alt=""> +0 NXPTOKEN</span>`}
      <div class="pkg-actions">
        <button class="pkg-buy" type="button"><span class="emj">🛒</span> เลือกแพ็กนี้</button>
        <button class="pkg-add" type="button" aria-label="เพิ่ม ${fmt(p.robux)}R ลงตะกร้ารวมแพ็ค"><span class="emj">🧺</span> + รวมแพ็ค</button>
      </div>
    </article>`).join('')}</div>`;

  area.querySelectorAll('.pkg-card').forEach((card)=>{
    const open = ()=> openOrder(packs[+card.dataset.pack]);
    card.addEventListener('click', open);
    const addBtn = card.querySelector('.pkg-add');
    if(addBtn) addBtn.addEventListener('click', e=>{ e.stopPropagation(); addToCart(activeTab, packs[+card.dataset.pack], 1, e.currentTarget); });
    card.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); }});
  });
}
$$('.tab').forEach(t => t.addEventListener('click', ()=>{
  $$('.tab').forEach(x=>x.classList.toggle('active', x===t));
  activeTab = t.dataset.tab;
  $('#tabNote').lastChild.textContent = ' ' + TAB_NOTES[activeTab];
  const tne = $('#tabNoteEmj'); if(tne) tne.textContent = activeTab==='plus' ? '🛍️' : '🔒';
  renderShop();
}));
$$('.view-btn').forEach(b => b.addEventListener('click', ()=>{
  $$('.view-btn').forEach(x=>x.classList.toggle('active', x===b));
  activeView = b.dataset.view; renderShop();
}));
$('#sortSelect').addEventListener('change', e=>{ activeSort = e.target.value; renderShop(); });
renderShop();

/* ================= Order popup ================= */
let currentPack = null;
function openOrder(pack){
  currentPack = { ...pack };
  $('#orderTitle').textContent = 'สั่งซื้อ ' + (activeTab==='plus' ? 'Robux Plus' : 'Robux');
  $('#orderPackLabel').textContent = `${TYPE_LABEL[activeTab]} • ${fmt(pack.robux)} R • ${fmt(pack.price)} บาท`;
  const he = document.getElementById('orderHeadEmj'); if(he) he.textContent = activeTab==='plus' ? '🛍️' : '💎';
  const fl0 = $('#sumFirstLabel'); if(fl0) fl0.textContent = 'Robux ที่จะได้รับ';
  $('#qtyInput').value = 1;
  updateSummary(); openModal('orderOverlay');
}
function getQty(){ const v = parseInt($('#qtyInput').value,10); return isNaN(v)||v<1 ? 1 : Math.min(99,v); }
function updateSummary(){
  if(!currentPack) return;
  const q = getQty();
  $('#sumRobux').textContent = currentPack.kind === 'toy' ? (q + ' CODE') : fmt(currentPack.robux*q) + ' R';
  $('#sumBonus').textContent = '+' + fmt(currentPack.kind === 'toy' ? 0 : nxptokenFor(currentPack.robux * q));
  $('#sumPrice').textContent = fmt(currentPack.price*q) + ' บาท';
}
$('#qtyPlus').addEventListener('click', ()=>{ $('#qtyInput').value = Math.min(99,getQty()+1); updateSummary(); });
$('#qtyMinus').addEventListener('click', ()=>{ $('#qtyInput').value = Math.max(1,getQty()-1); updateSummary(); });
$('#qtyInput').addEventListener('input', updateSummary);
$('#robloxUser').addEventListener('input', ()=>{});
function buildOrderText(){
  const q = getQty(), user = $('#robloxUser').value.trim() || '-';
  if(currentPack && currentPack.kind === 'toy'){
    return `สวัสดีครับ ร้าน NEMOxNexplay\nสนใจสั่งซื้อ Toy Code: ${currentPack.name} x${q} CODE\nยอดรวม ${fmt(currentPack.price*q)} บาท (สินค้ามีจำนวนจำกัด • 1 CODE เติมได้ 1 ครั้ง)\nชื่อผู้ใช้ Roblox: ${user}\nรบกวนยืนยันช่องทางชำระเงินและวิธีเติม CODE ให้หน่อยครับ`;
  }
  return `สวัสดีครับ ร้าน NEMOxNexplay\nสนใจเติม ${TYPE_LABEL[activeTab]} จำนวน ${fmt(currentPack.robux)}R x${q} แพ็ก\nยอดรวม ${fmt(currentPack.price*q)} บาท (รับ NXPTOKEN +${nxptokenFor(currentPack.robux*q)} — สะสมเฉพาะออเดอร์ผ่าน Discord)\nชื่อผู้ใช้ Roblox: ${user}\nรบกวนยืนยันช่องทางชำระเงินให้หน่อยครับ`;
}
async function copyOrderText(){
  const text = buildOrderText();
  try{ await navigator.clipboard.writeText(text); return true; }
  catch(e){
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); let ok=false; try{ ok = document.execCommand('copy'); }catch(_){}
    ta.remove(); return ok;
  }
}
$('#copyOrderBtn').addEventListener('click', async ()=>{
  const ok = await copyOrderText();
  showToast(ok ? '📋 คัดลอกข้อความออเดอร์แล้ว นำไปวางในแชทเพจได้เลย' : '⚠️ คัดลอกไม่สำเร็จ กรุณาแคปหน้าจอส่งให้แอดมิน');
});


/* ================= Toy Code ================= */
const TOY_ITEMS = [
  { id:'ufo',     name:'ยาน UFO',        price:2000, img:'assets/toy-ufo-poster.png' },
  { id:'mech',    name:'ปีกเมคา',        price:1200, img:'assets/toy-mech-poster.png' },
  { id:'devil',   name:'อสูรแดง',         price:400,  img:'assets/toy-devil-poster.png' },
  { id:'pyramid', name:'พีระมิดโบราณ',    price:350,  img:'assets/toy-pyramid-poster.png' },
  { id:'clown',   name:'หน้ากากตัวตลก',   price:250,  img:'assets/toy-clown-poster.png' },
  { id:'paw',     name:'อุ้งเท้าเงา',      price:200,  img:'assets/toy-paw-poster.png' },
];
function openToyOrder(item){
  currentPack = { ...item, kind:'toy', bonus:0 };
  $('#orderTitle').textContent = 'สั่งซื้อ Toy Code';
  $('#orderPackLabel').textContent = `${item.name} • ${fmt(item.price)} บาท • มีเอฟเฟค`;
  const he = document.getElementById('orderHeadEmj'); if(he) he.textContent = '🧸';
  const fl = $('#sumFirstLabel'); if(fl) fl.textContent = 'Toy Code ที่จะได้รับ';
  $('#qtyInput').value = 1;
  updateSummary(); openModal('orderOverlay');
}
function renderToys(){
  const grid = $('#toyGrid'); if(!grid) return;
  grid.innerHTML = TOY_ITEMS.map((it,i) => `
    <article class="toy-card" data-toy="${i}">
      <span class="toy-badge"><span class="emj">✨</span> มีเอฟเฟค</span>
      <div class="toy-imgbox"><img src="${it.img}" alt="${it.name} Toy Code มีเอฟเฟค" loading="lazy"></div>
      <h3>${it.name}</h3>
      <p>ไอเทมมีเอฟเฟคพิเศษในเกม</p>
      <div class="pkg-price"><span class="baht">฿</span>${fmt(it.price)}<small style="font-size:13px;color:var(--muted)">บาท / CODE</small></div>
      <div class="pkg-actions">
        <button class="pkg-buy" type="button" data-toy-open="${i}"><span class="emj">🛒</span> เลือกซื้อ</button>
        <button class="pkg-add" type="button" data-toy-add="${i}" aria-label="เพิ่ม ${it.name} ลงตะกร้ารวม"><span class="emj">🧺</span> + รวมตะกร้า</button>
      </div>
      <small class="toy-note">สินค้ามีจำนวนจำกัด • 1 CODE เติมได้ 1 ครั้ง</small>
    </article>`).join('');
  grid.querySelectorAll('[data-toy-open]').forEach(b => b.addEventListener('click', () => openToyOrder(TOY_ITEMS[+b.dataset.toyOpen])));
  grid.querySelectorAll('[data-toy-add]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); addToyToCart(TOY_ITEMS[+b.dataset.toyAdd], 1, e.currentTarget); }));
}
renderToys();

/* ช่องแชท (ใน popup + การ์ดติดต่อ) */
function renderChannels(){
  $('#channelGrid').innerHTML = CONFIG.channels.map(c=>`
    <a class="channel-btn ${c.cls}" href="${c.link}" target="_blank" rel="noopener" data-channel="${c.id}">
      ${svgUse(c.icon)}<span>${c.name}<small>${c.desc}</small></span>
    </a>`).join('');
  $('#contactGrid').innerHTML = CONFIG.channels.map(c=>`
    <a class="contact-btn ${c.cls}" href="${c.link}" target="_blank" rel="noopener">
      ${svgUse(c.icon)}<span><b>${c.name}</b><small>${c.desc}</small></span>
    </a>`).join('');
  $$('#channelGrid .channel-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      /* ไม่ await ไม่ preventDefault: ลิงก์ <a> เด้งไปแชททันทีจากคลิกนี้เลย การคัดลอกออเดอร์ทำงานควบคู่กัน */
      copyOrderText();
      const ch = CONFIG.channels.find(c=>c.id===btn.dataset.channel);
      showToast(`💬 กำลังเปิด ${ch ? ch.name : 'แชท'} — วางข้อความออเดอร์ที่คัดลอกไว้ในแชทได้เลย`);
    });
  });
}
renderChannels();

/* Popup ภาพช่องทางติดต่อร้าน */
$$('[data-open-poster]').forEach(b => b.addEventListener('click', () => openModal('posterOverlay')));
$$('[data-open-toy-poster]').forEach(b => b.addEventListener('click', () => openModal('toyPosterOverlay')));

/* สถานะเปิด/ปิดร้านตามเวลาไทย: เปิด 10.00–00.00 น. */
function updateShopStatus(){
  const txt = $('#shopStatusText'); if(!txt) return;
  try{
    const now = new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Bangkok'}));
    const openNow = now.getHours() >= 10; /* 10.00–23.59 เปิด, 00.00–09.59 ปิด */
    txt.textContent = openNow
      ? 'ร้านเปิดอยู่ตอนนี้ • เปิดถึง 00.00 น. ทักแชทสั่งเติมได้เลย'
      : 'ตอนนี้ร้านปิดอยู่ • เปิดทุกวัน 10.00–00.00 น. ทิ้งข้อความไว้ได้เลย';
    const dot = $('#shopStatus .status-dot'); if(dot) dot.classList.toggle('closed', !openNow);
  }catch(e){ txt.textContent = 'เปิดทุกวัน 10.00–00.00 น.'; }
}
updateShopStatus(); setInterval(updateShopStatus, 60000);


/* ================= Cart: รวมแพ็ค + คิดเงินรวมทันที ================= */
let cart = loadCart();
function loadCart(){
  try{
    const raw = localStorage.getItem('nx_cart_v1'); const o = raw ? JSON.parse(raw) : {};
    if(!o || typeof o !== 'object') return {};
    /* ย้ายตะกร้าเก่าไปยังไฟล์ภาพ Toy Code ชุด Roblox ล่าสุด */
    Object.values(o).forEach(it => { if(it && it.type === 'toy' && it.toyId) it.img = 'assets/toy-' + it.toyId + '-poster.png'; });
    return o;
  }catch(e){ return {}; }
}
function saveCart(){ try{ localStorage.setItem('nx_cart_v1', JSON.stringify(cart)); }catch(e){} }
function cartKey(type, pack){ return type + ':' + pack.robux; }
function cartItems(){
  return Object.entries(cart).map(([key,it]) => ({ key, ...it }))
    .sort((a,b) => { const rank = { normal:0, plus:1, toy:2 }; return rank[a.type] !== rank[b.type] ? rank[a.type] - rank[b.type] : (a.robux || 0) - (b.robux || 0); });
}
function cartTotals(){
  let normalR = 0, plusR = 0, price = 0, count = 0, toyCount = 0, toyPrice = 0;
  for(const it of Object.values(cart)){
    count += it.qty; price += it.price * it.qty;
    if(it.type === 'toy'){ toyCount += it.qty; toyPrice += it.price * it.qty; }
    else if(it.type === 'plus') plusR += it.robux * it.qty;
    else normalR += it.robux * it.qty;
  }
  const totalR = normalR + plusR;
  return { normalR, plusR, price, bonus: nxptokenFor(totalR), count, totalR, toyCount, toyPrice };
}
function addToyToCart(item, qty = 1, fromEl = null){
  const k = 'toy:' + item.id;
  if(!cart[k]) cart[k] = { type:'toy', toyId:item.id, name:item.name, img:item.img, price:item.price, bonus:0, qty:0 };
  cart[k].qty = Math.min(99, cart[k].qty + qty);
  saveCart(); renderCart();
  const bar = $('#cartBar'); bar.classList.remove('cart-pop'); void bar.offsetWidth; bar.classList.add('cart-pop');
  showToast(`🧸 เพิ่ม Toy Code ลงตะกร้าแล้ว: ${item.name} x${cart[k].qty}`);
}
function addToCart(type, pack, qty = 1, fromEl = null){
  const k = cartKey(type, pack);
  if(!cart[k]) cart[k] = { type, robux: pack.robux, price: pack.price, bonus: pack.bonus, qty: 0 };
  cart[k].qty = Math.min(99, cart[k].qty + qty);
  saveCart(); renderCart();
  const bar = $('#cartBar'); bar.classList.remove('cart-pop'); void bar.offsetWidth; bar.classList.add('cart-pop');
  showToast(`🛒 เพิ่มลงตะกร้ารวมแพ็คแล้ว: ${type === 'plus' ? 'Robux Plus' : 'Robux ธรรมดา'} ${fmt(pack.robux)}R x${cart[k].qty}`);
}
function setCartQty(key, qty){
  if(!cart[key]) return;
  if(qty <= 0) delete cart[key]; else cart[key].qty = Math.min(99, qty);
  saveCart(); renderCart();
}
function renderCart(){
  const items = cartItems(), t = cartTotals();
  const hc = $('#cartHeadCount');
  if(hc){ hc.textContent = t.count; hc.style.display = t.count > 0 ? 'grid' : 'none'; }
  const bar = $('#cartBar');
  bar.classList.toggle('show', t.count > 0);
  $('#cartBarCount').textContent = t.count;
  if(t.count > 0){
    const parts = [];
    if(t.normalR) parts.push('ธรรมดา ' + fmt(t.normalR) + 'R');
    if(t.plusR) parts.push('Plus ' + fmt(t.plusR) + 'R');
    $('#cartBarText').textContent = t.totalR > 0 ? parts.join(' + ') + ' = ' + fmt(t.totalR) + ' R' : `Toy Code ${t.toyCount} รายการ`;
    $('#cartBarSub').textContent = `รวม ${t.count} รายการ • NXPTOKEN +${fmt(t.bonus)}` + (t.toyCount ? ` • Toy x${t.toyCount}` : '');
    $('#cartBarPrice').textContent = fmt(t.price) + ' บาท';
  }
  const linesEl = $('#cartLines');
  if(linesEl){
    linesEl.innerHTML = items.map(it => `
      <div class="cart-line">
        ${it.type === 'toy' ? `<img class="cart-line-img" src="${it.img}" alt="">` : svgUse(it.type==='plus'?'i-robux-plus':'i-coin','cart-line-coin')}
        <div class="cart-line-info"><b>${it.type === 'toy' ? it.name : (it.type === 'plus' ? 'Robux Plus' : 'Robux ธรรมดา') + ' ' + fmt(it.robux) + ' R'}</b><small>${fmt(it.price)} บาท / ${it.type === 'toy' ? 'CODE' : 'แพ็ก'}</small></div>
        <div class="qty-control">
          <button type="button" data-cart-dec="${it.key}" aria-label="ลดจำนวน">−</button>
          <span class="cart-qty">${it.qty}</span>
          <button type="button" data-cart-inc="${it.key}" aria-label="เพิ่มจำนวน">+</button>
        </div>
        <b class="cart-line-total">${fmt(it.price * it.qty)} ฿</b>
        <button class="cart-remove" type="button" data-cart-remove="${it.key}" aria-label="ลบ ${it.type === 'toy' ? it.name : fmt(it.robux) + 'R'} ออกจากตะกร้า">×</button>
      </div>`).join('');
    linesEl.querySelectorAll('[data-cart-inc]').forEach(b => b.addEventListener('click', () => setCartQty(b.dataset.cartInc, (cart[b.dataset.cartInc]?.qty || 0) + 1)));
    linesEl.querySelectorAll('[data-cart-dec]').forEach(b => b.addEventListener('click', () => setCartQty(b.dataset.cartDec, (cart[b.dataset.cartDec]?.qty || 0) - 1)));
    linesEl.querySelectorAll('[data-cart-remove]').forEach(b => b.addEventListener('click', () => { setCartQty(b.dataset.cartRemove, 0); showToast('🗑️ ลบแพ็กออกจากตะกร้าแล้ว'); }));
  }
  const has = t.count > 0;
  const body = $('#cartBody'), empty = $('#cartEmpty');
  if(body) body.style.display = has ? '' : 'none';
  if(empty) empty.style.display = has ? 'none' : '';
  if(has){
    const crl = $('#cartRobuxLabel'); if(crl) crl.textContent = t.totalR > 0 ? 'Robux รวมทั้งหมด' : 'Toy Code รวมทั้งหมด';
    $('#cartTotalRobux').textContent = t.totalR > 0 ? fmt(t.totalR) + ' R' : (t.toyCount + ' CODE');
    $('#cartTotalBonus').textContent = '+' + fmt(t.bonus);
    $('#cartTotalPrice').textContent = fmt(t.price) + ' บาท';
    const bd = [];
    if(t.normalR) bd.push(`Robux ธรรมดา ${fmt(t.normalR)} R`);
    if(t.plusR) bd.push(`Robux Plus ${fmt(t.plusR)} R`);
    if(t.toyCount) bd.push(`Toy Code ${t.toyCount} รายการ (${fmt(t.toyPrice)} บาท)`);
    $('#cartBreakdown').textContent = 'แยกตามประเภท: ' + bd.join('  •  ');
  }
}
function buildCartOrderText(){
  const items = cartItems(), t = cartTotals();
  const user = ($('#cartUser')?.value.trim()) || ($('#robloxUser')?.value.trim()) || '-';
  const lines = ['สวัสดีครับ ร้าน NEMOxNexplay', 'ขอรวมแพ็คสั่งซื้อดังนี้'];
  let lastType = null;
  for(const it of items){
    if(lastType && it.type !== lastType) lines.push('');
    if(it.type === 'toy') lines.push(`- Toy Code ${it.name} x${it.qty} CODE = ${fmt(it.price * it.qty)} บาท`);
    else lines.push(`- ${it.type === 'plus' ? 'Robux Plus' : 'Robux ธรรมดา'} ${fmt(it.robux)}R x${it.qty} แพ็ก = ${fmt(it.robux * it.qty)}R (${fmt(it.price * it.qty)} บาท)`);
    lastType = it.type;
  }
  lines.push('');
  if(t.normalR) lines.push(`รวม Robux ธรรมดา: ${fmt(t.normalR)} R`);
  if(t.plusR) lines.push(`รวม Robux Plus: ${fmt(t.plusR)} R`);
  if(t.totalR) lines.push(`รวมทั้งหมด ${fmt(t.totalR)} R • รับ NXPTOKEN +${t.bonus} (สะสมเฉพาะออเดอร์ผ่าน Discord)`);
  if(t.toyCount) lines.push(`Toy Code รวม: ${t.toyCount} รายการ`);
  lines.push(`ยอดชำระรวม ${fmt(t.price)} บาท`);
  lines.push(`ชื่อผู้ใช้ Roblox: ${user}`);
  lines.push('รบกวนยืนยันช่องทางชำระเงินให้หน่อยครับ');
  return lines.join('\n');
}
async function copyTextRaw(text){
  try{ await navigator.clipboard.writeText(text); return true; }
  catch(e){
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); let ok = false; try{ ok = document.execCommand('copy'); }catch(_){}
    ta.remove(); return ok;
  }
}
function renderCartChannels(){
  const grid = $('#cartChannelGrid'); if(!grid) return;
  grid.innerHTML = CONFIG.channels.map(c => `
    <a class="channel-btn ${c.cls}" href="${c.link}" target="_blank" rel="noopener" data-cart-channel="${c.id}">
      ${svgUse(c.icon)}<span>${c.name}<small>${c.desc}</small></span>
    </a>`).join('');
  grid.querySelectorAll('[data-cart-channel]').forEach(btn => {
    btn.addEventListener('click', () => {
      /* เด้งไปแชททันทีจากลิงก์ <a> โดยตรง ไม่หน่วง ไม่ใช้ window.open */
      copyTextRaw(buildCartOrderText());
      const ch = CONFIG.channels.find(c => c.id === btn.dataset.cartChannel);
      showToast(`💬 กำลังเปิด ${ch ? ch.name : 'แชท'} — วางข้อความออเดอร์รวมแพ็คในแชทได้เลย`);
    });
  });
}
function openCart(){
  const cu = $('#cartUser'), ru = $('#robloxUser');
  if(cu && ru && ru.value && !cu.value) cu.value = ru.value;
  renderCart(); openModal('cartOverlay');
}
$('#cartBar').addEventListener('click', openCart);
$('#cartHeadBtn').addEventListener('click', openCart);
$('#cartUser').addEventListener('input', e => { const ru = $('#robloxUser'); if(ru) ru.value = e.target.value; });
$('#cartCopyBtn').addEventListener('click', async () => {
  const ok = await copyTextRaw(buildCartOrderText());
  showToast(ok ? '📋 คัดลอกข้อความออเดอร์รวมแพ็คแล้ว นำไปวางในแชทเพจได้เลย' : '⚠️ คัดลอกไม่สำเร็จ กรุณาแคปหน้าจอส่งให้แอดมิน');
});
$('#cartClearBtn').addEventListener('click', () => {
  cart = {}; saveCart(); renderCart(); showToast('🧹 ล้างตะกร้าแล้ว');
});
$('#orderAddToCartBtn').addEventListener('click', () => {
  if(!currentPack) return;
  if(currentPack.kind === 'toy') addToyToCart(currentPack, getQty(), null);
  else addToCart(activeTab, currentPack, getQty(), null);
  closeModal('orderOverlay');
  setTimeout(openCart, 200);
});
renderCartChannels();
renderCart();

/* ================= FAQ ================= */
$$('.faq-q').forEach(q => q.addEventListener('click', ()=>{
  const item = q.parentElement, ans = item.querySelector('.faq-a'), open = item.classList.contains('open');
  $$('.faq-item.open').forEach(i=>{ i.classList.remove('open'); i.querySelector('.faq-a').style.maxHeight = '0px'; });
  if(!open){ item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; }
}));

/* ================= Header / Banner ================= */
window.addEventListener('scroll', ()=> $('#siteHeader').classList.toggle('scrolled', scrollY>12), {passive:true});


/* ===== ระบบเพลงร้าน: เพลงเล่นเองสร้างเสียงด้วย Web Audio (3 เพลง วนอัตโนมัติ) + อัปโหลด MP3 ของร้านเองได้ ===== */
const PENT = [0,3,5,7,10,12,15,17,19,22,24];
const TRACKS = [
  { title:'Neon Paw Phonk', sub:'NEMOxNexplay Ost. • เพลงร้านเล่นอัตโนมัติ', bpm:98, wave:'sawtooth', leadWave:'sawtooth', filter:1500, leadVol:.10,
    chords:[{root:45,tones:[57,60,64]},{root:41,tones:[53,57,60]},{root:48,tones:[55,60,64]},{root:43,tones:[55,59,62]}],
    melodyBase:69, pattern:[0,null,2,null,4,null,2,null, 5,null,4,2,null,1,null,0, null,2,null,4,null,6,null,4, 5,4,2,1,null,null,0,null] },
  { title:'Midnight Anime Lofi', sub:'NEMOxNexplay Ost. • เพลงร้านเล่นอัตโนมัติ', bpm:74, wave:'triangle', leadWave:'sine', filter:950, leadVol:.14,
    chords:[{root:38,tones:[50,53,57]},{root:34,tones:[46,50,53]},{root:41,tones:[53,57,60]},{root:36,tones:[48,52,55]}],
    melodyBase:62, pattern:[4,null,null,5,null,4,null,2, null,null,1,null,2,null,null,null, 4,null,null,5,null,7,null,5, 4,null,2,null,1,null,null,null] },
  { title:'Electric Cat Chiptune', sub:'NEMOxNexplay Ost. • เพลงร้านเล่นอัตโนมัติ', bpm:132, wave:'square', leadWave:'square', filter:3200, leadVol:.07,
    chords:[{root:36,tones:[48,52,55]},{root:43,tones:[55,59,62]},{root:45,tones:[57,60,64]},{root:41,tones:[53,57,60]}],
    melodyBase:72, pattern:[0,2,4,2,0,2,4,2, 1,3,5,3,1,3,5,3, 0,2,4,2,0,2,4,2, 5,4,3,2,1,2,3,4] },
];
let actx=null, masterGain=null, analyser=null, noiseBuf=null;
let schedTimer=null, nextTime=0, stepIdx=0, trackIdx=0;
let enginePlaying=false, mode='builtin', wantAutoPlay=true;
const customAudio = $('#customAudio');
let customCover = '', currentCover = 'assets/music-bg.jpg';
let serverTracks = [], currentServerId = null;
const discCoverEl = $('#discCover');
/* ดึงภาพปกที่ฝังในไฟล์ MP3 (ID3 APIC) ถ้ามี — ไม่มีก็ใช้ปกของร้านแทน */
async function extractCover(file){
  try{
    const buf = await file.slice(0, 4*1024*1024).arrayBuffer();
    const b = new Uint8Array(buf);
    if(!(b[0]===0x49 && b[1]===0x44 && b[2]===0x33)) return '';
    const size = ((b[6]&0x7f)<<21)|((b[7]&0x7f)<<14)|((b[8]&0x7f)<<7)|(b[9]&0x7f);
    const tagEnd = Math.min(b.length, 10+size), ver = b[3];
    let i = 10;
    while(i+10 <= tagEnd){
      const id = String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3]);
      if(!id.trim()) break;
      const fsize = ver>=4
        ? ((b[i+4]&0x7f)<<21)|((b[i+5]&0x7f)<<14)|((b[i+6]&0x7f)<<7)|(b[i+7]&0x7f)
        : (b[i+4]<<24)|(b[i+5]<<16)|(b[i+6]<<8)|b[i+7];
      const fstart = i+10, fend = Math.min(tagEnd, fstart+fsize);
      if(id==='APIC'){
        const enc = b[fstart];
        let p2 = fstart+1, mime = '';
        while(p2<fend && b[p2]!==0){ mime += String.fromCharCode(b[p2]); p2++; }
        p2 += 2; /* ข้าม null ของ mime + ไบต์ชนิดภาพ */
        if(enc===1 || enc===2){ while(p2+1<fend && !(b[p2]===0 && b[p2+1]===0)) p2 += 2; p2 += 2; }
        else { while(p2<fend && b[p2]!==0) p2++; p2++; }
        if(p2<fend){
          return URL.createObjectURL(new Blob([b.slice(p2,fend)], {type: mime.indexOf('png')>-1 ? 'image/png' : 'image/jpeg'}));
        }
        return '';
      }
      if(fsize<=0) break;
      i = fstart + fsize;
    }
  }catch(e){}
  return '';
}
const freq = m => 440*Math.pow(2,(m-69)/12);

function initAudio(){
  if(actx) return;
  actx = new (window.AudioContext||window.webkitAudioContext)();
  masterGain = actx.createGain(); masterGain.gain.value = Math.pow($('#volumeRange').value/100,1.4)*.9;
  const comp = actx.createDynamicsCompressor();
  analyser = actx.createAnalyser(); analyser.fftSize = 64;
  masterGain.connect(comp); comp.connect(analyser); analyser.connect(actx.destination);
  noiseBuf = actx.createBuffer(1, actx.sampleRate*0.5, actx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
}
function tone(t, midi, dur, type, vol, cutoff){
  const o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
  o.type = type; o.frequency.value = freq(midi);
  f.type='lowpass'; f.frequency.value = cutoff||1800;
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.015);
  g.gain.exponentialRampToValueAtTime(.0001, t+dur);
  o.connect(f); f.connect(g); g.connect(masterGain);
  o.start(t); o.stop(t+dur+.05);
}
function kick(t){
  const o = actx.createOscillator(), g = actx.createGain();
  o.type='sine'; o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(44,t+.13);
  g.gain.setValueAtTime(.5,t); g.gain.exponentialRampToValueAtTime(.001,t+.16);
  o.connect(g); g.connect(masterGain); o.start(t); o.stop(t+.2);
}
function hat(t, vol){
  const s = actx.createBufferSource(); s.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type='highpass'; f.frequency.value=6500;
  const g = actx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.045);
  s.connect(f); f.connect(g); g.connect(masterGain); s.start(t); s.stop(t+.07);
}
function scheduleStep(step, t){
  const tr = TRACKS[trackIdx];
  const stepDur = 60/tr.bpm/2, bar = stepDur*8;
  const chord = tr.chords[Math.floor(step/8)%4], s = step%8;
  if(s===0) chord.tones.forEach(n=> tone(t,n,bar*.95,'triangle',.045,900));
  if(s===0||s===3||s===6) tone(t, chord.root-12, stepDur*1.7, tr.wave, .20, 700);
  if(s===4) tone(t, chord.root-5, stepDur*1.5, tr.wave, .13, 700);
  if(s===0||s===4) kick(t);
  if(tr.bpm>120){ if(s%2===1) hat(t,.05); }
  else if(s===2||s===6) hat(t,.07);
  const deg = tr.pattern[step%32];
  if(deg!==null && deg!==undefined){
    tone(t, tr.melodyBase + PENT[deg%PENT.length], stepDur*1.8, tr.leadWave, tr.leadVol, tr.filter);
  }
}
function schedulerTick(){
  const tr = TRACKS[trackIdx], stepDur = 60/tr.bpm/2;
  while(nextTime < actx.currentTime + .16){
    scheduleStep(stepIdx, nextTime);
    nextTime += stepDur; stepIdx++;
  }
}
function syncMusicUI(){
  const playing = mode==='custom' ? !customAudio.paused : enginePlaying;
  $('#playIconUse').setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('#headerMusicIcon').firstElementChild.setAttribute('href', playing ? '#i-pause' : '#i-play');
  $('#disc').classList.toggle('playing', playing);
  if(actx && actx.state==='running') $('#autoPlayHint').classList.remove('show');
  { const wc = (mode==='custom' && customCover) ? customCover : 'assets/music-bg.jpg';
    if(wc !== currentCover){ if(discCoverEl) discCoverEl.src = wc; currentCover = wc; } }
  syncPlaylistUI();
}
function startEngine(){
  initAudio();
  if(mode==='custom'){ customAudio.pause(); mode='builtin'; }
  currentServerId = null;
  const t = TRACKS[trackIdx];
  $('#trackTitle').textContent = t.title; $('#trackSub').textContent = t.sub;
  actx.resume().then(()=>{
    if(!schedTimer){
      stepIdx = 0; nextTime = actx.currentTime + .08;
      schedTimer = setInterval(schedulerTick, 27);
    }
    enginePlaying = true; syncMusicUI();
  }).catch(()=>{});
}
function stopEngine(){
  enginePlaying = false;
  if(schedTimer){ clearInterval(schedTimer); schedTimer=null; }
  if(actx) actx.suspend().catch(()=>{});
  syncMusicUI();
}
function toggleMusic(){
  if(mode==='custom'){
    if(customAudio.paused){ customAudio.play().catch(()=>{}); wantAutoPlay=true; }
    else { customAudio.pause(); wantAutoPlay=false; }
    setTimeout(syncMusicUI,80); return;
  }
  if(enginePlaying){ wantAutoPlay=false; stopEngine(); }
  else { wantAutoPlay=true; startEngine(); }
}
$('#playBtn').addEventListener('click', toggleMusic);
$('#headerMusicBtn').addEventListener('click', toggleMusic);
function getPlayQueue(){
  const q = TRACKS.map((t,i)=>({type:'builtin', idx:i, title:t.title}));
  serverTracks.forEach(tr=>q.push({type:'server', track:tr, title:tr.title}));
  return q;
}
function playQueueItem(it, autoplay=true){
  if(!it) return;
  if(it.type==='builtin'){
    trackIdx = it.idx; stepIdx = 0;
    if(schedTimer && actx) nextTime = actx.currentTime + .06;
    if(autoplay) startEngine();
    else { $('#trackTitle').textContent = TRACKS[it.idx].title; $('#trackSub').textContent = TRACKS[it.idx].sub; syncMusicUI(); }
  } else playServerTrack(it.track, autoplay);
}
$('#nextBtn').addEventListener('click', ()=>{
  const q = getPlayQueue(); if(!q.length) return;
  const wasPlaying = mode==='custom' ? !customAudio.paused : enginePlaying;
  const pos = mode==='custom'
    ? q.findIndex(it=>it.type==='server' && it.track.id===currentServerId)
    : q.findIndex(it=>it.type==='builtin' && it.idx===trackIdx);
  const nxt = q[(pos+1+q.length)%q.length];
  playQueueItem(nxt, wasPlaying);
  showToast('🎵 เพลงถัดไป: ' + nxt.title);
});
$('#volumeRange').addEventListener('input', e=>{
  const v = e.target.value/100;
  if(mode==='custom') customAudio.volume = v;
  else if(masterGain) masterGain.gain.value = Math.pow(v,1.4)*.9;
});
customAudio.addEventListener('pause', syncMusicUI);
customAudio.addEventListener('play', syncMusicUI);

/* พยายามเล่นอัตโนมัติทันทีที่เข้าเว็บ (เบราว์เซอร์ส่วนใหญ่ต้องให้แตะครั้งแรกร่วมด้วย — จะโชว์ปุ่มเตือนให้แตะ) */
function tryAutoPlay(){
  initAudio();
  actx.resume().then(()=>{
    if(actx.state==='running' && wantAutoPlay) startEngine();
    else if(actx.state!=='running') $('#autoPlayHint').classList.add('show');
  }).catch(()=> $('#autoPlayHint').classList.add('show'));
}
$('#autoPlayHint').addEventListener('click', ()=>{ wantAutoPlay=true; startEngine(); });
['pointerdown','keydown','touchstart'].forEach(ev =>
  addEventListener(ev, ()=>{
    if(wantAutoPlay && mode==='builtin' && !enginePlaying && actx && actx.state!=='running') startEngine();
  }, {passive:true})
);

/* EQ bars จากเสียงจริง */
(function eqLoop(){
  const bars = $$('#eqBars i');
  function tick(){
    if(analyser && mode==='builtin' && enginePlaying){
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);
      bars.forEach((b,i)=>{ const v = data[2+i*3]/255; b.style.height = (4+v*13)+'px'; });
    } else if(mode==='custom' && !customAudio.paused){
      bars.forEach(b=> b.style.height = (4+Math.random()*13)+'px');
    } else {
      bars.forEach(b=> b.style.height = '5px');
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
/* ===== รายการเพลง: แผงเพลงพื้นหลังภาพร้าน เลือกเพลงฟังได้ ===== */
function renderPlaylist(){
  const wrap = $('#plTracks'); if(!wrap) return;
  let html = TRACKS.map((t,i)=>`
    <button class="pl-item" type="button" data-track="${i}">
      <span class="pl-ic">0${i+1}</span>
      <span class="pl-meta"><b>${t.title}</b><small>${t.sub}</small></span>
    </button>`).join('');
  html += serverTracks.map(tr=>`
    <button class="pl-item" type="button" data-server="${tr.id}">
      <span class="pl-ic">🎵</span>
      <span class="pl-meta"><b>${esc(tr.title)}</b><small>เพลงร้าน • อัปโหลดโดยเจ้าของร้าน ฟังได้ทุกคน</small></span>
      <span class="pl-badge">เพลงร้าน</span>
    </button>`).join('');
  wrap.innerHTML = html;
}
function syncPlaylistUI(){
  const playingNow = mode==='custom' ? !customAudio.paused : enginePlaying;
  $$('#plTracks .pl-item[data-track]').forEach((el,i)=>{
    const active = mode==='builtin' && i===trackIdx;
    el.classList.toggle('active', active);
    el.classList.toggle('playing', active && playingNow);
    const ic = el.querySelector('.pl-ic'); if(ic) ic.textContent = active ? (playingNow ? '🎵' : '▶') : ('0'+(i+1));
  });
  $$('#plTracks .pl-item[data-server]').forEach(el=>{
    const active = mode==='custom' && currentServerId===el.dataset.server;
    el.classList.toggle('active', active);
    el.classList.toggle('playing', active && playingNow);
    const ic = el.querySelector('.pl-ic'); if(ic) ic.textContent = active ? (playingNow ? '🎵' : '▶') : '🎵';
  });
}
function playTrack(i){
  trackIdx = i; stepIdx = 0;
  if(schedTimer && actx) nextTime = actx.currentTime + .06;
  startEngine();
}
renderPlaylist();
$('#plTracks')?.addEventListener('click', e=>{
  const bBtn = e.target.closest('[data-track]');
  if(bBtn){ playTrack(+bBtn.dataset.track); return; }
  const sBtn = e.target.closest('[data-server]');
  if(sBtn){ const tr = serverTracks.find(t=>t.id===sBtn.dataset.server); if(tr) playServerTrack(tr); }
});
const plToggle = $('#plToggle'), playlistEl = $('#playlist');
plToggle?.addEventListener('click', ()=>{
  const open = playlistEl.classList.toggle('open');
  plToggle.classList.toggle('on', open);
});
$('#plClose')?.addEventListener('click', ()=>{
  playlistEl.classList.remove('open'); plToggle.classList.remove('on');
});

/* ===== เพลงจากเซิร์ฟเวอร์: เจ้าของร้านอัปโหลด ทุกคนฟังได้แบบเรียลไทม์ ===== */
function playServerTrack(track, autoplay=true){
  if(schedTimer){ clearInterval(schedTimer); schedTimer=null; }
  enginePlaying = false; mode = 'custom';
  currentServerId = track.id; customCover = track.cover || '';
  customAudio.src = track.file;
  customAudio.volume = $('#volumeRange').value/100;
  $('#trackTitle').textContent = track.title;
  $('#trackSub').textContent = 'เพลงร้าน • อัปโหลดโดยเจ้าของร้าน';
  if(autoplay) customAudio.play().then(()=>{ wantAutoPlay = true; syncMusicUI(); }).catch(()=> syncMusicUI());
  syncMusicUI();
}
async function fetchServerTracks(){
  try{
    const r = await fetch('/api/music/list'); if(!r.ok) return;
    const data = await r.json();
    const list = Array.isArray(data) ? data : (data.tracks || []);
    const changed = JSON.stringify(list.map(t=>t.id)) !== JSON.stringify(serverTracks.map(t=>t.id));
    serverTracks = list;
    if(changed){ renderPlaylist(); renderOwnerList(); }
    if(mode==='custom' && currentServerId && !serverTracks.some(t=>t.id===currentServerId)){
      customAudio.pause(); currentServerId = null; customCover = ''; startEngine();
    } else syncPlaylistUI();
  }catch(e){}
}
try{
  const musicEvents = new EventSource('/api/music/events');
  musicEvents.onmessage = e=>{
    let ev; try{ ev = JSON.parse(e.data); }catch(_){ return; }
    if(ev.type==='added' && ev.track){ fetchServerTracks(); showToast('🎵 มีเพลงใหม่เพิ่มเข้ามา: ' + ev.track.title); }
    else if(ev.type==='removed') fetchServerTracks();
  };
}catch(e){}

/* ===== แผงเจ้าของร้าน: ล็อกอิน + อัปโหลด/ลบเพลง ===== */
let isOwner = false;
function renderOwnerList(){
  const wrap = $('#ownerTrackList'); if(!wrap) return;
  const c = $('#ownerCount'); if(c) c.textContent = serverTracks.length;
  wrap.innerHTML = serverTracks.length ? serverTracks.map(tr=>`
    <div class="owner-track">
      <span class="pl-meta"><b>${esc(tr.title)}</b><small>${esc((tr.file||'').split('/').pop())}</small></span>
      <button class="owner-del" type="button" data-del="${tr.id}">🗑️ ลบ</button>
    </div>`).join('') : '<p class="muted" style="padding:4px 2px">ยังไม่มีเพลงที่อัปโหลด — อัปโหลดเพลงแรกของคุณเลย</p>';
}
async function refreshOwner(){
  try{ const r = await fetch('/api/music/me'); const d = await r.json(); isOwner = !!d.owner; }
  catch(e){ isOwner = false; }
  const lg = $('#ownerLogin'), pn = $('#ownerPanel'), b = $('#ownerBtn');
  if(lg) lg.style.display = isOwner ? 'none' : '';
  if(pn) pn.style.display = isOwner ? '' : 'none';
  if(b) b.textContent = isOwner ? '🔐 แผงเจ้าของร้าน' : '🔐 สำหรับเจ้าของร้าน';
  if(isOwner) renderOwnerList();
}
$('#ownerBtn')?.addEventListener('click', ()=>{ refreshOwner(); openModal('ownerOverlay'); });
async function ownerLogin(){
  const err = $('#ownerErr');
  try{
    const r = await fetch('/api/music/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({password: $('#ownerPass').value})});
    const d = await r.json().catch(()=>({}));
    if(r.ok && d.ok){ if(err) err.style.display='none'; $('#ownerPass').value=''; showToast('🔓 เข้าสู่ระบบเจ้าของร้านแล้ว'); refreshOwner(); }
    else if(err) err.style.display = '';
  }catch(e){ if(err) err.style.display=''; }
}
$('#ownerLoginBtn')?.addEventListener('click', ownerLogin);
$('#ownerPass')?.addEventListener('keydown', e=>{ if(e.key==='Enter') ownerLogin(); });
$('#ownerLogoutBtn')?.addEventListener('click', async ()=>{
  try{ await fetch('/api/music/logout', {method:'POST'}); }catch(e){}
  showToast('🔒 ออกจากระบบเจ้าของร้านแล้ว'); refreshOwner();
});
async function ownerUpload(){
  const fileEl = $('#upFile'), err = $('#upErr'), btn = $('#upBtn');
  const file = fileEl.files[0];
  if(err) err.style.display = 'none';
  if(!file){ if(err){ err.textContent = 'กรุณาเลือกไฟล์เพลงก่อนนะ'; err.style.display=''; } return; }
  btn.disabled = true; btn.textContent = '⏳ กำลังอัปโหลด...';
  try{
    const fd = new FormData();
    const title = $('#upTitle').value.trim() || file.name.replace(/\.[^.]+$/,'');
    fd.append('title', title);
    fd.append('audio', file);
    const coverFile = $('#upCover').files[0];
    if(coverFile) fd.append('cover', coverFile);
    else {
      try{ const cu = await extractCover(file); if(cu){ const cb = await (await fetch(cu)).blob(); fd.append('cover', cb, 'cover.jpg'); } }catch(_){}
    }
    const r = await fetch('/api/music/upload', {method:'POST', body: fd});
    const d = await r.json().catch(()=>({}));
    if(r.ok && d.ok){
      showToast('🎵 อัปโหลดเพลง “' + title + '” แล้ว ลูกค้าฟังได้ทันที');
      $('#upTitle').value = ''; fileEl.value = ''; $('#upCover').value = '';
      fetchServerTracks();
    } else if(err){ err.textContent = d.error || 'อัปโหลดไม่สำเร็จ ลองอีกครั้งนะ'; err.style.display=''; }
  }catch(e){ if(err){ err.textContent = 'อัปโหลดไม่สำเร็จ (เครือข่ายผิดพลาดหรือไฟล์ใหญ่เกินไป)'; err.style.display=''; } }
  btn.disabled = false; btn.textContent = '⬆️ อัปโหลดเพลง';
}
$('#upBtn')?.addEventListener('click', ownerUpload);
$('#ownerTrackList')?.addEventListener('click', async e=>{
  const btn = e.target.closest('[data-del]'); if(!btn) return;
  if(!confirm('ลบเพลงนี้ออกจากเว็บ? ลูกค้าจะฟังไม่ได้แล้ว')) return;
  try{ await fetch('/api/music/' + btn.dataset.del, {method:'DELETE'}); fetchServerTracks(); }catch(_){}
});
fetchServerTracks();
refreshOwner();

syncMusicUI();
tryAutoPlay();

/* ===== เอฟเฟกต์อนิเมะ: ภาพเปิดเว็บ โกคูบลู+เบจิต้าบูล / แถบเปลี่ยนหน้า / เลื่อนเห็นส่วนต่าง ๆ / ประกายไฟ ===== */
(function(){
  const splash = $('#entrySplash');
  if(splash){
    const hideSplash = ()=> splash.classList.add('hide');
    let seen = false;
    try{ seen = !!sessionStorage.getItem('nx_ws_seen'); if(!seen) sessionStorage.setItem('nx_ws_seen','1'); }catch(e){}
    if(seen) hideSplash(); else setTimeout(hideSplash, 2600);
    splash.addEventListener('click', hideSplash);
  }
  const wipe = $('#pageWipe');
  if(wipe){
    $$('.main-nav a[href^="#"]').forEach(a=>a.addEventListener('click', ()=>{
      wipe.classList.remove('go'); void wipe.offsetWidth; wipe.classList.add('go');
    }));
  }
  const revealEls = $$('.section-head,.token-card,.toy-card,.step,.panel,.trust-card');
  revealEls.forEach(el=>el.classList.add('reveal'));
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    }), {threshold:.12});
    revealEls.forEach(el=>io.observe(el));
  } else revealEls.forEach(el=>el.classList.add('in'));
  /* ประกายไฟแดง/ส้มลอยขึ้นเบา ๆ */
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const cv = $('#emberCanvas');
    if(cv){
      const ctx = cv.getContext('2d'); let W,H,ps=[];
      const resizeEmber = ()=>{
        W = cv.width = innerWidth; H = cv.height = innerHeight;
        ps = Array.from({length:42},()=>({
          x:Math.random()*W, y:Math.random()*H, r:.8+Math.random()*2.1,
          s:.3+Math.random()*.9, ph:Math.random()*6.28,
          c:Math.random()<.6 ? '248,113,113' : (Math.random()<.5 ? '251,146,60' : '253,224,171')
        }));
      };
      resizeEmber(); addEventListener('resize', resizeEmber);
      (function tickEmber(){
        ctx.clearRect(0,0,W,H);
        for(const p of ps){
          p.y -= p.s; p.ph += .02; p.x += Math.sin(p.ph)*.35;
          if(p.y < -6){ p.y = H+6; p.x = Math.random()*W; }
          ctx.globalAlpha = .25 + Math.abs(Math.sin(p.ph))*.55;
          ctx.fillStyle = `rgba(${p.c},1)`;
          ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(tickEmber);
      })();
    }
  }
})();
