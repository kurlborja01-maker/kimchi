'use strict';
const product = { id: 1, name: 'Original Napa Kimchi (150g Tub)', price: 59, image: 'kimchi-tub.png' };
const storageKey = 'kimchi_store_cart';
function readQty() {
  // Carry quantity through local-file page links, even when a browser isolates localStorage by file.
  const param = new URLSearchParams(location.search).get('basket');
  if (location.protocol === 'file:' && param !== null && /^\d+$/.test(param)) return Math.min(999, Number(param));
  try { const old = JSON.parse(localStorage.getItem(storageKey) || '[]'); const item = Array.isArray(old) && old.find(x => x && x.id === product.id); return item && Number.isInteger(item.qty) ? Math.max(0,Math.min(999,item.qty)) : 0; } catch { return 0; }
}
let qty = readQty();
const money = amount => '₱' + amount.toLocaleString('en-PH');
function save(){try{localStorage.setItem(storageKey,JSON.stringify(qty ? [{...product,qty}] : []));}catch{} if(location.protocol==='file:'){try{const url=new URL(location.href);url.searchParams.set('basket',qty);history.replaceState(null,'',url);}catch{}}}
function render(){
  document.getElementById('cart-count').textContent = qty;
  if(location.protocol==='file:') document.querySelectorAll('a[href]').forEach(link=>{const url=new URL(link.getAttribute('href'),location.href);if(url.protocol==='file:' && url.pathname.endsWith('.html')){url.searchParams.set('basket',qty);link.href=url.href;}});
  const items=document.getElementById('cart-items'); if(!items)return;
  items.replaceChildren();
  if(!qty){const empty=document.createElement('p');empty.className='empty';empty.textContent='Your basket is empty. Visit Products to add our kimchi.';items.append(empty);}
  else {items.innerHTML=`<div class="cart-row"><img src="${product.image}" alt="${product.name}"><div><strong>${product.name}</strong><small>${money(product.price)} each</small><div class="quantity"><button type="button" data-change="-1" aria-label="Decrease quantity">−</button><span>${qty}</span><button type="button" data-change="1" aria-label="Increase quantity">+</button></div></div><strong>${money(product.price*qty)}</strong></div>`;}
  document.getElementById('cart-total').textContent=money(qty*product.price);
  document.getElementById('copy-order').disabled=!qty;
}
function changeQty(change){qty=Math.max(0,Math.min(999,qty+change));save();render();}
document.getElementById('add-product')?.addEventListener('click',()=>{changeQty(1);document.getElementById('product-status').textContent=`Added to your basket. ${qty} item${qty===1?'':'s'} in total.`;});
document.getElementById('cart-items')?.addEventListener('click',event=>{const button=event.target.closest('button[data-change]');if(button){changeQty(Number(button.dataset.change));document.getElementById('checkout-status').textContent='';document.getElementById('order-output').hidden=true;}});
async function copyText(text){if(navigator.clipboard && window.isSecureContext){try{await navigator.clipboard.writeText(text);return true;}catch{}}const output=document.getElementById('order-output');output.hidden=false;output.value=text;output.select();try{return document.execCommand('copy');}catch{return false;}}
document.getElementById('checkout-form')?.addEventListener('submit',async event=>{event.preventDefault();if(!qty)return;const form=new FormData(event.currentTarget);const summary=`JP'S HOMEMADE KIMCHI ORDER\n\n${product.name} × ${qty} — ${money(product.price*qty)}\nSubtotal: ${money(product.price*qty)}\nDelivery fee: To be confirmed\n\nName: ${form.get('name')}\nDelivery Address: ${form.get('address')}\nContact Number: ${form.get('contact')}`;const output=document.getElementById('order-output');output.value=summary;output.hidden=false;const copied=await copyText(summary);document.getElementById('checkout-status').textContent=copied?'Order summary copied. Send it to the seller on Messenger to confirm.':'Select and copy the order summary below, then send it to the seller.';});
window.addEventListener('pageshow', event=>{if(event.persisted){qty=readQty();render();}});
save();render();
