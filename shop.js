const shopKey = 'gamehex.equipment.orders.v1';
const r25Features = [
  ['R25_Ultra_Block-1.jpg','R25 Ultra wheel base'],
  ['R25-Ultra-Block_2-1_update1.jpg','Motor cutaway'],
  ['R25-Ultra-Block_2-2-update.png','Copper windings'],
  ['R25-Ultra-Block_3-1.jpg','Exploded assembly'],
  ['R25-Ultra-Block_3-2.png','Cockpit setup'],
  ['R25_Ultra_Block_4-2_-_Mobile.jpg','Shaft detail']
];
function equipmentCards() {
  return `<div class="gear">${equipment.map(p=>link('#/equipment/'+p.id,
    `<img src="${p.images[0]}" alt=""><strong>${p.name}</strong><span aria-hidden="true">→</span><small>Demo price · ${money(p.price)}</small>`,'gearcard')).join('')}</div>`;
}
function productGallery(p) {
  return `<div><div class="product-photo"><img id="product-view" src="${p.images[0]}" alt="${p.name}, view 1"></div><div class="thumbs" aria-label="Product views">${p.images.map((src,i)=>`<button type="button" data-view="${i}" aria-pressed="${i===0}" aria-label="Show ${p.name}, view ${i+1}"><img src="${src}" alt=""></button>`).join('')}</div></div>`;
}
function productPage(p,q) {
  const qty=quantity(q);
  return crumb(link('#/equipment','Equipment')+' / '+p.name)+`<div class="product-layout">${productGallery(p)}<div class="product-info"><small>MOZA · ${p.category}</small><h1>${p.name}</h1><p>${p.description}</p><div class="shop-price"><small>Demo unit price</small><strong>${money(p.price)}</strong></div><form id="purchase" data-product="${p.id}">${field('Quantity',`<select id="purchase-qty">${options([1,2,3,4,5],qty)}</select>`)}<div class="total">Subtotal <strong id="subtotal">${money(qty*p.price)}</strong></div><button class="btn primary">Continue to demo checkout</button></form></div></div>`
  +(p.id==='r25-ultra'?`<section>${heading('Inside the R25 Ultra')}<div class="feature-photos">${r25Features.map(([src,label])=>`<figure><img loading="lazy" src="${src}" alt="${label}"><figcaption>${label}</figcaption></figure>`).join('')}</div></section>`:'');
}
function quantity(q) {
  const n=Number(q.get('qty'));
  return Number.isInteger(n)&&n>=1&&n<=5?n:1;
}
function orderSummary(p,qty,total) {
  return `<div class="order-item"><img src="${p.images[0]}" alt=""><div><h3>${p.name}</h3><p>${qty} × ${money(total/qty)}</p></div></div><div class="total">Demo total <strong>${money(total)}</strong></div>`;
}
function shopPage(path,q) {
  if(path==='/equipment') return crumb('Equipment')+'<h1>Shop equipment.</h1><section>'+equipmentCards()+'</section>';
  if(path==='/equipment/receipt'){
    const order=readOrders().find(row=>row.ref===q.get('ref'));
    const p=equipment.find(item=>item.id===order?.product);
    if(!p)return missing();
    return `<section class="panel order-panel"><b class="check">✓</b><h1>Demo order placed.</h1><p>Order ${esc(order.ref)}</p>${orderSummary(p,order.qty,order.total)}<p>No payment was taken. No items will be shipped.</p>${link('#/equipment','Back to equipment','btn primary')}</section>`;
  }
  const checkout=path==='/equipment/checkout';
  const p=equipment.find(item=>item.id===(checkout?q.get('item'):path.slice('/equipment/'.length)));
  if(!p)return missing();
  if(!checkout)return productPage(p,q);
  const qty=quantity(q);
  return crumb(link('#/equipment','Equipment')+' / Checkout')+`<section class="panel order-panel"><h1>Review your order.</h1>${orderSummary(p,qty,qty*p.price)}<p>This local demo uses sample pricing. No payment or shipping details are needed.</p><div class="actions"><button class="btn primary" id="place-order">Place demo order</button>${link('#/equipment/'+p.id+'?qty='+qty,'Edit quantity','textlink')}</div><p id="shop-error" role="alert"></p></section>`;
}
function readOrders() {
  return JSON.parse(localStorage.getItem(shopKey)||'[]');
}
document.addEventListener('click',e=>{
  const thumb=e.target.closest('[data-view]');
  if(thumb){
    const view=document.getElementById('product-view');
    view.src=thumb.querySelector('img').src;
    view.alt=thumb.getAttribute('aria-label').slice(5);
    thumb.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===thumb)));
  }
  if(e.target.id!=='place-order'||e.target.disabled)return;
  e.target.disabled=true;
  const {q}=route();
  const p=equipment.find(item=>item.id===q.get('item'));
  const qty=quantity(q);
  try {
    const ref='GX-ORDER-'+crypto.randomUUID().slice(0,8).toUpperCase();
    localStorage.setItem(shopKey,JSON.stringify([{ref,product:p.id,qty,total:qty*p.price},...readOrders()]));
    location.hash='/equipment/receipt?ref='+ref;
  } catch {
    document.querySelector('#shop-error').textContent='Could not save the demo order. Please try again.';
    e.target.disabled=false;
  }
});
document.addEventListener('change',e=>{
  if(e.target.id!=='purchase-qty')return;
  const p=equipment.find(item=>item.id===e.target.form.dataset.product);
  document.getElementById('subtotal').textContent=money(p.price*Number(e.target.value));
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='purchase')return;
  e.preventDefault();
  location.hash='/equipment/checkout?'+new URLSearchParams({item:e.target.dataset.product,qty:document.getElementById('purchase-qty').value});
});
