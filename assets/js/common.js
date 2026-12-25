/* Shared header/footer + helpers */
(function(){
  const path = location.pathname.includes('/pages/') ? '../' : './';
  const here = location.pathname.split('/').pop().replace('.html','') || 'index';

  function active(id){ return here===id ? 'active' : ''; }

  document.getElementById('gt-header').innerHTML = `
    <header class="site"><div class="wrap nav">
      <a class="logo" href="${path}index.html"><img class="logo-img" src="${path}assets/img/logo.png" alt="GrabTicket"><span class="logotxt">grab<em>ticket</em></span></a>
      <div class="nav-right">
        <div class="nav-item" onclick="location.href='${path}pages/results.html?kind=flights'">
          <span class="ic">${GT_ICONS.myTrips}</span>
          <div class="txt"><b>My Trips</b><span>Manage bookings</span></div>
        </div>
        <div class="v-line"></div>
        <div class="nav-item login-trigger" onclick="GT.showLogin()">
          <span class="login-btn">Login or Create Account</span>
        </div>
      </div>
    </div>
    </header>`;

  document.getElementById('gt-footer').innerHTML = `
    <footer class="site"><div class="wrap">
      <div class="foot-grid">
        <div>
          <a class="logo" href="${path}index.html" style="color:#fff"><img class="logo-img" src="${path}assets/img/logo.png" alt="GrabTicket"></a>
          <p style="font-size:13.5px;line-height:1.7;margin-top:14px;max-width:300px">Compare flights, hotels, hostels, buses, trains and holiday packages across India's top travel brands — then book in one tap.</p>
          <p style="margin-top:14px;font-size:13px">📞 1800-419-0000 (Toll-free, 24×7)</p>
        </div>
        <div><h4>Products</h4>
          <a href="${path}pages/results.html?kind=flights">Flight tickets</a><a href="${path}pages/results.html?kind=hotels">Hotels & hostels</a><a href="${path}pages/results.html?kind=villas">Villas & homestays</a><a href="${path}pages/results.html?kind=buses">Bus tickets</a><a href="${path}pages/results.html?kind=trains">Train tickets</a><a href="${path}pages/results.html?kind=cabs">Cabs & transfers</a></div>
        <div><h4>Travel essentials</h4>
          <a href="${path}pages/results.html?kind=packages">Holiday packages</a><a href="${path}pages/results.html?kind=tours">Tours & attractions</a><a href="${path}pages/results.html?kind=visa">Visa services</a><a href="${path}pages/results.html?kind=forex">Forex card & currency</a><a href="${path}pages/results.html?kind=insurance">Travel insurance</a></div>
        <div><h4>Company</h4>
          <a href="#">About GrabTicket</a><a href="#">Careers</a><a href="#">Partner with us</a><a href="#">Affiliate programme</a><a href="#">Travel experiences blog</a></div>
        <div><h4>Support</h4>
          <a href="#">My bookings</a><a href="#">Refund status</a><a href="#">Cancellation policy</a><a href="#">Terms & privacy</a><a href="#">Grievance officer</a></div>
      </div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} GrabTicket Travel Pvt. Ltd. · Made with pride in India</span><span>Secure payments · PCI-DSS · 256-bit SSL</span></div>
      <p class="foot-note">GrabTicket is a travel search platform comparing prices across partner websites. Bookings are fulfilled by our partners (airlines, hotels, bus operators and OTAs) under their terms. Fares shown are indicative and include all taxes unless stated; final price is confirmed on the partner's site at checkout.</p>
    </div></footer>`;

  GT.toast = function(msg){
    let t = document.querySelector('.toast');
    if (!t){ t = document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(()=>t.classList.remove('show'), 3200);
  };

  GT.showLogin = function(){
    const ov = document.getElementById('gt-modal');
    ov.querySelector('.modal-body').innerHTML = `
      <h3>Welcome to GrabTicket</h3>
      <p>Login to unlock member-only fares, trip history and 1-tap rebooking.</p>
      <div style="display:grid;gap:10px;margin-top:16px">
        <button class="btn btn-primary" onclick="GT.closeModal();GT.toast('Signed in with Google — welcome aboard!')">Continue with Google</button>
        <button class="btn btn-plain" onclick="GT.toast('OTP sent to your mobile number')">Login with OTP</button>
      </div>`;
    ov.classList.add('open');
  };
  GT.closeModal = function(){ document.getElementById('gt-modal').classList.remove('open'); };

  // Dismiss on backdrop click or Escape (draft changes are discarded — Apply commits)
  document.getElementById('gt-modal').addEventListener('click', e=>{
    if (e.target === e.currentTarget) GT.closeModal();
  });
  document.addEventListener('keydown', e=>{
    if (e.key === 'Escape' && document.getElementById('gt-modal').classList.contains('open')) GT.closeModal();
  });

  GT.book = function(item){
    const ov = document.getElementById('gt-modal');
    ov.querySelector('.modal-body').innerHTML = `
      <h3>You're heading to checkout</h3>
      <p><b>${item.title||''}</b> · ${GT.INR(item.price)}<br><br>
      On GrabTicket you compare prices across partners and book on the partner's secure page — that's how we keep our service free while earning a small commission from partners.</p>
      <div class="meta-chips"><span class="good">Best price guaranteed</span><span>Free cancellation*</span><span>Secure payment</span></div>
      <div class="actions"><button class="btn btn-plain" onclick="GT.closeModal()">Keep comparing</button><button class="btn btn-primary" onclick="GT.closeModal();GT.toast('Booking confirmed! E-ticket sent to your email & phone')">Continue to ${item.provider||'partner'} →</button></div>`;
    ov.classList.add('open');
  };

  GT.dmy = function(d){ return d.toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short', year:'numeric'}); };
  GT.iso = function(d){ return d.toISOString().slice(0,10); };
  GT.addDays = function(d,n){ const x=new Date(d); x.setDate(x.getDate()+n); return x; };
})();
