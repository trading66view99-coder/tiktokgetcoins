// prices + grid
const prices = [
  {coins:350, price:3.70},
  {coins:700, price:7.40},
  {coins:1400, price:14.80},
  {coins:3500, price:36.99},
  {coins:7000, price:73.99},
  {coins:'custom', price:0}
];

const grid = document.getElementById('grid');
let selected = null;
let customValue = 0;
const rate = 3.70/350;

// render cards (custom button included)
prices.forEach(p => {
  const card = document.createElement('div');
  card.className = 'card';
  if(p.coins === 'custom'){
    card.innerHTML = `
      <div style="flex:1;display:flex;justify-content:center">
        <button id="openCustom" class="btn light custom-btn" type="button">
          <div class="custom-main">Custom</div>
          <div class="custom-sub">Large amount supported</div>
        </button>
      </div>`;
    grid.appendChild(card);
    return;
  }
  card.innerHTML = `<div class="coin"><img src="assets/coin.png" style="width:36px;height:36px;border-radius:999px;"></div><div style="flex:1"><div class="amount">${p.coins.toLocaleString()}</div><div class="subtext">$${p.price.toFixed(2)}</div></div>`;
  card.dataset.coins = p.coins;
  card.addEventListener('click', ()=>{
    document.querySelectorAll('.card').forEach(c=>c.classList.remove('selected'));
    card.classList.add('selected');
    selected = p;
  });
  grid.appendChild(card);
});

document.getElementById('rechargeBtn').addEventListener('click', ()=>{
  if(customValue > 0){
    openPayment(customValue);
    return;
  }
  if(!selected){ alert('Please select an amount or enter custom coins.'); return; }
  openPayment(selected.coins);
});

// Custom modal logic
const customModal = document.getElementById('customModal');
const customDisplay = document.getElementById('customDisplay');
const customTotal = document.getElementById('customTotal');
const keypad = document.getElementById('keypad');

function openCustomModal(){
  customModal.classList.add('show');
  customDisplay.textContent = '0';
  customTotal.textContent = '$0.00';
  customValue = 0;
  buildKeypad();
}

function closeCustomModal(){
  customModal.classList.remove('show');
}

document.addEventListener('click', (e)=>{
  if(e.target && e.target.id === 'openCustom') openCustomModal();
  if(e.target && e.target.id === 'cancelCustom') closeCustomModal();
});


// improved event handling for Custom modal (open instantly)
const openCustomBtn = document.getElementById('openCustom');
if (openCustomBtn) {
  openCustomBtn.addEventListener('click', openCustomModal);
}
const cancelCustomBtn = document.getElementById('cancelCustom');
if (cancelCustomBtn) {
  cancelCustomBtn.addEventListener('click', closeCustomModal);
}

function buildKeypad(){
  keypad.innerHTML = '';
  const keys = ['1','2','3','⌫','4','5','6','000','7','8','9','0'];
  keys.forEach(k=>{
    const btn = document.createElement('div');
    btn.className = 'key' + (['⌫','000'].includes(k)? ' action' : '');
    btn.innerText = k;
    btn.addEventListener('click', ()=> handleKey(k));
    keypad.appendChild(btn);
  });
  document.getElementById('confirmCustom').addEventListener('click', ()=>{
    if(customValue <= 0){ alert('Please enter a valid number'); return; }
    closeCustomModal();
    openPayment(customValue);
  });
}

function handleKey(k){
  let s = String(customValue === 0 ? '' : customValue);
  if(k === '⌫'){ s = s.slice(0,-1); }
  else if(k === '000'){ s = s + '000'; }
  else { s = s + k; }
  s = s.replace(/^0+/,''); if(s==='') s='0';
  if(s.length > 9) s = s.slice(0,9);
  customValue = Number(s);
  customDisplay.textContent = customValue.toLocaleString();
  customTotal.textContent = '$' + (customValue * rate).toFixed(2);
}

// payment modal
const paymentModal = document.getElementById('paymentModal');
function openPayment(coins){
  const username = document.getElementById('searchInput').value || document.getElementById('handle').textContent || '@user';
  const price = (prices.find(p=>p.coins===coins) ? prices.find(p=>p.coins===coins).price : (coins*rate));
  document.getElementById('sumAccount').textContent = username;
  document.getElementById('sumCoins').textContent = Number(coins).toLocaleString();
  document.getElementById('sumPrice').textContent = '$' + price.toFixed(2);
  paymentModal.classList.add('show');
}

// pay -> processing -> completed
const processingModal = document.getElementById('processingModal');
const completedModal = document.getElementById('completedModal');
const tmMin = document.getElementById('tmMin');
const tmSec = document.getElementById('tmSec');
const payBtn = document.getElementById('payBtn');
payBtn.addEventListener('click', ()=>{
  paymentModal.classList.remove('show');
  processingModal.classList.add('show');
  tmMin.textContent = '4';
  tmSec.textContent = '59';
  setTimeout(()=>{ tmSec.textContent = '58'; }, 1000);
  setTimeout(()=>{
    processingModal.classList.remove('show');
    const priceText = document.getElementById('sumPrice').textContent;
    document.getElementById('completedText').textContent = 'You have successfully recharged ' + priceText + ' to your account.';
    completedModal.classList.add('show');
  }, 2000);
});

document.getElementById('closeCompleted').addEventListener('click', ()=>{
  completedModal.classList.remove('show');
});

document.getElementById('cancelPay').addEventListener('click', () => {
  paymentModal.classList.remove('show');
  customModal.classList.add('show');
});

// -------------------
// Search (client -> proxy) and update DOM
// -------------------
async function searchAndShow(username) {
  if(!username) return;
  const q = username.startsWith('@') ? username : '@' + username;

  // If you deploy to Netlify, the function path is: /.netlify/functions/tiktok-user
  const proxyPath = `/.netlify/functions/tiktok-user?username=${encodeURIComponent(q)}`;

  try {
    const res = await fetch(proxyPath);
    if(!res.ok) {
      const t = await res.text();
      console.error('proxy error', t);
      alert('ไม่พบผู้ใช้หรือเกิดข้อผิดพลาด');
      return;
    }
    const data = await res.json();
    if (data.avatar) document.getElementById('avatar').src = data.avatar;
    if (data.username) {
      const h = data.username.startsWith('@') ? data.username : '@' + data.username;
      document.getElementById('handle').textContent = h;
    }
    const statsEl = document.querySelector('.stats');
    if (statsEl) {
      const followers = Number(data.followerCount || 0).toLocaleString();
      const following = Number(data.followingCount || 0).toLocaleString();
      const likes = Number(data.heartCount || data.totalLikes || 0).toLocaleString();
      statsEl.textContent = `${followers} Followers • ${following} Following • ${likes} Likes`;
    }
  } catch (e){
    console.error(e);
    alert('เกิดข้อผิดพลาดขณะค้นหา');
  }
}

document.getElementById('searchBtn').addEventListener('click', ()=>{
  const q = document.getElementById('searchInput').value.trim();
  if (!q) return;
  searchAndShow(q);
});