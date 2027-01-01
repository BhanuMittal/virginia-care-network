(() => {
const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('#nav-links');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}})}
const journey={
transition:{title:"Let's make the transition clearer.",text:"We can explain agency-directed care and help you explore service facilitation options. Speak with your care manager or support coordinator before changing services.",cta:"Discuss my options"},
caregiver:{title:"Caregiving deserves support.",text:"A care coordinator can explain the requirements for eligible paid family caregivers and how employment, authorized hours and care arrangements may work.",cta:"Speak with our team"},
explore:{title:"Start with the right information.",text:"We'll help you understand the differences between agency-directed and consumer-directed services, and what a first conversation might involve.",cta:"Request guidance"}
};
document.querySelectorAll('[data-path]').forEach(btn=>btn.addEventListener('click',()=>{const v=journey[btn.dataset.path];document.querySelectorAll('[data-path]').forEach(el=>{const s=el===btn;el.classList.toggle('selected',s);el.setAttribute('aria-pressed',String(s))});document.querySelector('#path-title').textContent=v.title;document.querySelector('#path-copy').textContent=v.text;document.querySelector('#path-cta').textContent=v.cta;}));
const form=document.querySelector('#inquiry');if(!form)return;
const preview=window.VCN_PREVIEW===true, notice=document.querySelector('#preview-notice'),status=document.querySelector('#form-status'),submit=form.querySelector('[type=submit]'),success=document.querySelector('#success-panel');
notice.hidden=!preview;
const field=n=>form.elements.namedItem(n);
function showError(message,el){status.textContent=message;if(el)el.focus()}
form.addEventListener('submit',async e=>{e.preventDefault();status.textContent='';
const name=field('name').value.trim(),phone=field('phone').value.trim(),email=field('email').value.trim(),zip=field('zip').value.trim(),preferred=field('preferred').value,consent=field('consent').checked,website=field('website').value;
if(!name)return showError('Please enter your full name.',field('name'));
if(!/^(?:\+?1)?[\d\s().-]{10,23}$/.test(phone)||phone.replace(/\D/g,'').length<10||phone.replace(/\D/g,'').length>11)return showError('Please enter a valid phone number.',field('phone'));
if((email&&!field('email').validity.valid)||(preferred==='email'&&!email))return showError('Please enter a valid email address.',field('email'));
if(zip&&!/^\d{5}$/.test(zip))return showError('Please enter a five-digit ZIP code.',field('zip'));
if(!consent)return showError('Please confirm that we may contact you.',field('consent'));
if(website)return showError('Unable to submit this inquiry.');
submit.disabled=true;submit.textContent=preview?'Checking preview…':'Sending…';
try{
if(!preview){const res=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,phone,email,zip,preferred,consent,website})});const data=await res.json().catch(()=>({}));if(!res.ok||!data.ok)throw new Error(data.message||'We could not receive your inquiry. Please call or text us instead.');}
form.reset();form.hidden=true;success.hidden=false;
document.querySelector('#success-title').textContent=preview?'Preview complete.':'Thank you for reaching out.';
document.querySelector('#success-message').textContent=preview?'This is what a successful inquiry will look like. No information was transmitted or stored in this private preview.':'Your inquiry was received. Our team will follow up using the details you provided.';
success.scrollIntoView({behavior:'smooth',block:'nearest'});
}catch(err){showError(err.message||'Something went wrong. Please call or text us.');}
finally{submit.disabled=false;submit.textContent='Request a conversation'}
});
document.querySelector('#reset-form').addEventListener('click',()=>{success.hidden=true;form.hidden=false;field('name').focus()});
})();
