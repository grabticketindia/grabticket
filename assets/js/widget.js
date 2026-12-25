/* Homepage search widget — all 11 categories */
(function(){
  const strip = document.getElementById('cat-row');
  const panel = document.getElementById('widget-panel');
  let current = 'flights';
  let travCounts = { adults: 1, children: 0, infants: 0 };
  let cabinClass = 'Economy';

  const seatIcon = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const CABINS = [
    { value:'Economy', name:'Economy', tier:1, hint:'Standard seat · 15 kg included',
      perks:['Standard seat','15 kg check-in','Meals for purchase'],
      icon: seatIcon('<path d="M7 3v10"/><path d="M7 13h9"/><path d="M9 15v4M16 15v4"/><path d="M7 19h10"/>') },
    { value:'Premium Economy', name:'Premium Economy', tier:2, hint:'Extra legroom · 25 kg included',
      perks:['Wider seat','Extra legroom','25 kg baggage','Priority boarding'],
      icon: seatIcon('<path d="M6 4l2 9"/><path d="M8 13h10"/><path d="M10 15v4M18 15v4"/><path d="M8 19h12"/>') },
    { value:'Business', name:'Business Class', tier:3, hint:'Flat-bed seat · lounge access',
      perks:['Flat-bed seat','Lounge access','35 kg baggage','Fast-track security'],
      icon: seatIcon('<path d="M3 8l5 5"/><path d="M8 13h13"/><path d="M10 15v4M20 15v4"/><path d="M5 19h16"/>') },
    { value:'First', name:'First Class', tier:4, hint:'Private suite · chauffeur service',
      perks:['Private suite','Lounge & spa','40 kg baggage','Chauffeur service'],
      icon: seatIcon('<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M8 8v5h8"/><path d="M8 13h8"/><path d="M16 13v3"/>') }
  ];
  function cabinByValue(v){ return CABINS.find(c=>c.value===v) || CABINS[0]; }
  function travLabelText(){
    const parts = [];
    if (travCounts.adults)   parts.push(`${travCounts.adults} Adult${travCounts.adults>1?'s':''}`);
    if (travCounts.children) parts.push(`${travCounts.children} ${travCounts.children>1?'Children':'Child'}`);
    if (travCounts.infants)  parts.push(`${travCounts.infants} Infant${travCounts.infants>1?'s':''}`);
    return parts.join(', ') || '1 Adult';
  }

  const cityOptions = sel => GT.CITIES.map(c=>`<option value="${c.code}" ${c.code===sel?'selected':''}>${c.city} (${c.code})</option>`).join('');
  const d0 = GT.addDays(new Date(), 7), d1 = GT.addDays(new Date(), 10);

  function field(label, inner){ return `<div class="field"><label>${label}</label>${inner}</div>`; }
  function cityField(id, label, sel, hint){
    return `<div class="field"><label>${label}</label><select id="${id}">${cityOptions(sel)}</select><div class="hint" id="${id}-hint">${hint||''}</div></div>`;
  }
  function dateField(id, label, val){
    return `<div class="field"><label>${label}</label><input type="date" id="${id}" value="${val}"><div class="hint" id="${id}-hint">${GT.dmy(new Date(val+'T12:00:00'))}</div></div>`;
  }

  const WIDGETS = {
    flights(){ return `
      <div class="widget-head">
        <div class="seg" id="tripSeg">
          <button class="on" data-trip="oneway">One Way</button><button data-trip="round">Round Trip</button><button data-trip="multi">Multi City</button>
        </div>
        <label class="radio"><input type="checkbox" id="directOnly"> Non-stop flights only</label>
        <div class="right"><span class="conn">Trending: <b>Delhi → Goa from ₹2,899</b></span></div>
      </div>
      <form id="searchForm"><div class="fgrid oneway" id="flightGrid">
        ${cityField('f-from','From','DEL','Indira Gandhi Intl, New Delhi')}
        <span class="swap-slot"></span>
        <button type="button" class="swap" id="swapBtn" aria-label="Swap cities"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg></button>
        ${cityField('f-to','To','BOM','Chhatrapati Shivaji Intl, Mumbai')}
        ${dateField('f-depart','Departure', GT.iso(d0))}
        <div class="field" id="f-return-field" style="display:none">${'<label>Return</label><input type="date" id="f-return" value="'+GT.iso(d1)+'"><div class="hint" id="f-return-hint">'+GT.dmy(d1)+'</div>'}</div>
        <div class="field" id="travField"><label>Travellers</label><div class="val" id="travLabel">${travLabelText()}</div><div class="hint">Tap to change count</div></div>
        <div class="field" id="classField"><label>Class</label><div class="val" id="classLabel">${cabinByValue(cabinClass).name}</div><div class="hint" id="classHint">${cabinByValue(cabinClass).hint}</div></div>
      </div>
      <div class="mc-legs" id="mcLegs" style="display:none"></div>
      <div id="mcAddRow" style="display:none;margin-top:12px"><button type="button" class="mc-add" id="mcAdd">+ Add flight</button> <span class="conn">Add up to 5 flights — each leg is one city-to-city flight</span></div>
      <div class="cabin-row" style="display:none">
        <div class="cabin">Travellers
          <select id="travellers">${[1,2,3,4,5,6].map(n=>`<option ${n===1?'selected':''}>${n}</option>`).join('')}</select>
          Class <select id="cabinSel"><option>Economy</option><option>Premium Economy</option><option>Business</option><option>First</option></select>
        </div>
        <span class="conn">🔒 Prices match partner sites — no hidden fees on GrabTicket</span>
      </div>
      <div class="search-cta-row"><button class="btn-search" type="submit">Search Flights</button></div></form>
      <div class="promo-strip">🎁 <span><b>GRABFLY</b> — extra ₹1,200 off on domestic flights above ₹5,000. Auto-applied at checkout.</span></div>`; },

    hotels(){ return `
      <div class="widget-head"><div class="chips" id="hotelType" style="margin:0">
        <button class="chip on" data-v="all">All stays</button><button class="chip" data-v="hostels">Hostels</button><button class="chip" data-v="villas">Villas & homestays</button>
      </div><span class="conn">2,00,000+ properties in India & abroad</span></div>
      <form id="searchForm"><div class="ggrid">
        <div class="field" style="grid-column:span 2"><label>City, area or property</label><select id="h-city">${GT.CITIES.map(c=>`<option value="${c.code}">${c.city}</option>`).join('')}</select><div class="hint" id="h-city-hint">Popular: Goa, Jaipur, Manali, Dubai</div></div>
        ${dateField('h-checkin','Check-in', GT.iso(d0))}
        ${dateField('h-checkout','Check-out', GT.iso(GT.addDays(d0,2)))}
        <div class="field"><label>Guests</label><select id="h-guests">${[1,2,3,4,5,6].map(n=>`<option ${n===2?'selected':''}>${n} Guest${n>1?'s':''}</option>`).join('')}</select></div>
        <div class="field"><label>Rooms</label><select id="h-rooms">${[1,2,3,4].map(n=>`<option>${n}</option>`).join('')}</select></div>
        <div class="field"><label>Price range</label><select id="h-price"><option>Any price</option><option>Under ₹1,500</option><option>₹1,500 – ₹4,000</option><option>₹4,000+</option></select></div>
      </div>
      <div class="search-cta-row"><button class="btn-search" type="submit">Search Hotels</button></div></form>
      <div class="promo-strip">🏨 <span>Hostels from <b>₹499/night</b> · Free cancellation on most stays · Pay at hotel available</span></div>`; },

    buses(){ return `
      <div class="widget-head"><span class="conn">3,500+ bus operators · Live tracking</span><span class="conn">Choose your preferred bus type after search</span></div>
      <form id="searchForm"><div class="fgrid" style="grid-template-columns:1.35fr 0 1.35fr 1fr">
        ${cityField('b-from','From','BLR','Kempegowda Bus Station')}
        <button type="button" class="swap" id="swapBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg></button>
        ${cityField('b-to','To','GOI','Kadamba Bus Stand, Goa')}
        ${dateField('b-depart','Departure', GT.iso(d0))}
      </div>
      <div class="search-cta-row"><button class="btn-search" type="submit">Search Buses</button></div></form>
      <div class="promo-strip">🚌 <span><b>RIDEBUS</b> — ₹300 off first ride · Free rescheduling on most routes</span></div>`; },

    trains(){ return `
      <div class="widget-head"><span class="conn">IRCTC bookings · PNR status · Live train tracking</span></div>
      <form id="searchForm"><div class="ggrid">
        ${field('From station','<select id="t-from">'+cityOptions('DEL')+'</select>')}
        ${field('To station','<select id="t-to">'+cityOptions('BOM')+'</select>')}
        ${dateField('t-date','Journey date', GT.iso(d0))}
        ${field('Class','<select id="t-class"><option>All classes</option><option>SL</option><option>3A</option><option>2A</option><option>CC</option><option>1A</option></select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Search Trains</button></div></form>`; },

    cabs(){ return `
      <form id="searchForm"><div class="ggrid">
        ${field('Pickup city','<select id="c-city">'+GT.CITIES.map(c=>`<option>${c.city}</option>`).join('')+'</select>')}
        ${field('Pickup point','<input id="c-pickup" placeholder="Airport, hotel or address" value="Delhi Airport T3">')}
        ${field('Drop point','<input id="c-drop" placeholder="Where to?" value="Connaught Place">')}
        ${dateField('c-when','Pickup date & time', GT.iso(d0))}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Get Cabs</button></div></form>
      <div class="promo-strip">🚕 <span>Airport cabs from <b>₹399</b> · Flight tracking & 60-min free waiting included</span></div>`; },

    packages(){ return `
      <div class="chips" id="pkgChips">${['Goa','Jaipur','Kerala','Manali','Dubai','Bali','Kashmir','Thailand'].map((d,i)=>`<button class="chip ${i===0?'on':''}" data-v="${d.toLowerCase()}">${d}</button>`).join('')}</div>
      <form id="searchForm"><div class="ggrid">
        ${dateField('p-start','Starting date', GT.iso(d0))}
        ${field('Travellers','<select id="p-travellers">'+[1,2,3,4,5,6].map(n=>`<option ${n===2?'selected':''}>${n}</option>`).join('')+'</select>')}
        ${field('Budget per person','<select id="p-budget"><option>Any budget</option><option>Under ₹20,000</option><option>₹20,000 – ₹50,000</option><option>₹50,000+</option></select>')}
        ${field('Trip type','<select id="p-type"><option>Family</option><option>Honeymoon</option><option>Friends</option><option>Solo</option><option>Group tour</option></select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Explore Packages</button></div></form>`; },

    villas(){ return `
      <form id="searchForm"><div class="ggrid">
        <div class="field" style="grid-column:span 2"><label>Destination</label><select id="v-city">${GT.CITIES.map(c=>`<option value="${c.code}">${c.city}</option>`).join('')}</select></div>
        ${dateField('v-checkin','Check-in', GT.iso(d0))}
        ${dateField('v-checkout','Check-out', GT.iso(GT.addDays(d0,3)))}
        ${field('Guests','<select id="v-guests">'+[2,4,6,8,10].map(n=>`<option>${n} guests</option>`).join('')+'</select>')}
        ${field('Property type','<select><option>Villas</option><option>Homestays</option><option>Farmhouses</option><option>Entire homes</option></select>')}
        ${field('Amenities','<select><option>Any</option><option>Private pool</option><option>Pet friendly</option><option>Mountain view</option></select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Search Villas</button></div></form>`; },

    tours(){ return `
      <form id="searchForm"><div class="ggrid">
        <div class="field" style="grid-column:span 2"><label>City / attraction</label><input id="tour-q" placeholder="e.g. Dubai desert safari, Taj Mahal sunrise tour" value="Dubai"></div>
        ${dateField('tour-date','Date', GT.iso(d0))}
        ${field('Travellers','<select id="tour-trav">'+[1,2,3,4].map(n=>`<option ${n===2?'selected':''}>${n}</option>`).join('')+'</select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Find Tours</button></div></form>`; },

    visa(){ return `
      <form id="searchForm"><div class="ggrid">
        ${field('Destination country','<select id="visa-country"><option>UAE (Dubai)</option><option>Thailand</option><option>Singapore</option><option>United Kingdom</option><option>USA</option><option>Indonesia (Bali)</option><option>Vietnam</option></select>')}
        ${field('Visa type','<select><option>Tourist</option><option>Business</option><option>Transit</option><option>On-arrival assistance</option></select>')}
        ${field('Travellers','<select>'+[1,2,3,4].map(n=>`<option>${n}</option>`).join('')+'</select>')}
        ${dateField('visa-date','Travel date', GT.iso(d0))}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Check Visa</button></div></form>
      <div class="promo-strip">🛂 <span>Visit visa from <b>₹1,499</b> · 98% approval guidance · Processing in 2–5 days</span></div>`; },

    forex(){ return `
      <form id="searchForm"><div class="ggrid">
        ${field('Currency','<select id="fx-cur"><option>USD – US Dollar</option><option>EUR – Euro</option><option>AED – UAE Dirham</option><option>THB – Thai Baht</option><option>SGD – Singapore Dollar</option><option>GBP – British Pound</option></select>')}
        ${field('Amount','<input id="fx-amt" type="number" value="1000">')}
        ${field('Delivery','<select><option>Doorstep delivery</option><option>Airport pickup</option><option>Branch pickup</option></select>')}
        ${field('Need','<select><option>Forex card (multi-currency)</option><option>Cash currency</option><option>Both</option></select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Get Best Rate</button></div></form>
      <div class="promo-strip">💱 <span>Live rates with <b>zero markup on interbank</b> · Free multi-currency card on orders above ₹10,000</span></div>`; },

    insurance(){ return `
      <form id="searchForm"><div class="ggrid">
        ${field('Trip type','<select><option>International</option><option>Domestic India</option><option>Student abroad</option><option>Senior citizen</option></select>')}
        ${field('Destination','<select><option>Worldwide</option><option>Asia only</option><option>Europe (Schengen)</option><option>USA & Canada</option></select>')}
        ${dateField('ins-start','Start date', GT.iso(d0))}
        ${field('Travellers','<select>'+[1,2,3,4].map(n=>`<option>${n}</option>`).join('')+'</select>')}
      </div><div class="search-cta-row"><button class="btn-search" type="submit">Get Covered</button></div></form>
      <div class="promo-strip">🛡️ <span>Cover from <b>₹499/trip</b> · Medical, baggage & trip-delay protection · Claims in 48 hrs</span></div>`; }
  };

  function go(params){
    const usp = new URLSearchParams(params);
    location.href = 'pages/results.html?' + usp.toString();
  }

  function wireCommon(){
    const form = document.getElementById('searchForm');
    if (!form) return;
    form.addEventListener('submit', e => { e.preventDefault(); submit(); });
    document.querySelectorAll('input[type=date]').forEach(inp=>{
      inp.addEventListener('change', ()=>{
        const h = document.getElementById(inp.id+'-hint');
        if (h && inp.value) h.textContent = GT.dmy(new Date(inp.value+'T12:00:00'));
      });
    });
    const swap = document.getElementById('swapBtn');
    if (swap) swap.addEventListener('click', ()=>{
      const a=document.getElementById('f-from')||document.getElementById('b-from');
      const b=document.getElementById('f-to')||document.getElementById('b-to');
      if (a&&b){ const t=a.value; a.value=b.value; b.value=t; }
    });
    document.querySelectorAll('.seg button').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        btn.parentElement.querySelectorAll('button').forEach(x=>x.classList.remove('on'));
        btn.classList.add('on');
        applyTrip(btn.dataset.trip);
      });
    });

    const mcLeg=(n,from,to,date)=>`<div class="mc-leg">
      <div class="field"><label>Flight ${n} · From</label><select id="mc-from-${n}">${cityOptions(from)}</select></div>
      <div class="field"><label>To</label><select id="mc-to-${n}">${cityOptions(to)}</select></div>
      <div class="field"><label>Date</label><input type="date" id="mc-date-${n}" value="${date}"><div class="hint" id="mc-date-${n}-hint">${GT.dmy(new Date(date+'T12:00:00'))}</div></div>
      <button type="button" class="mc-remove" data-leg="${n}">Remove</button>
    </div>`;
    let mcCount=2;
    function applyTrip(trip){
      const grid=document.getElementById('flightGrid'), ret=document.getElementById('f-return-field');
      const legs=document.getElementById('mcLegs'), addRow=document.getElementById('mcAddRow');
      const swap=document.getElementById('swapBtn');
      if(!grid||!ret) return;
      if(trip==='oneway'){ grid.classList.add('oneway'); ret.style.display='none'; } else { grid.classList.remove('oneway'); ret.style.display=''; }
      if(trip==='multi'){
        grid.querySelectorAll('.field').forEach(f=>f.style.display='none');
        legs.style.display='flex'; addRow.style.display='block'; if(swap) swap.style.display='none';
        if(!legs.children.length){
          legs.innerHTML = mcLeg(1,'DEL','BOM',GT.iso(d0)) + mcLeg(2,'BOM','GOI', GT.iso(GT.addDays(d0,3)));
          wireMc();
        }
      } else {
        grid.querySelectorAll('.field').forEach(f=>f.style.display='');
        ret.style.display = trip==='round' ? '' : 'none';
        legs.style.display='none'; addRow.style.display='none'; if(swap) swap.style.display='';
      }
    }
    function wireMc(){
      const legs=document.getElementById('mcLegs'); if(!legs) return;
      legs.querySelectorAll('input[type=date]').forEach(inp=>{
        inp.addEventListener('change', ()=>{ const h=document.getElementById(inp.id+'-hint'); if(h&&inp.value) h.textContent=GT.dmy(new Date(inp.value+'T12:00:00')); });
      });
      legs.querySelectorAll('.mc-remove').forEach(b=>b.addEventListener('click', ()=>{
        if(legs.children.length<=2) return;
        b.closest('.mc-leg').remove();
        [...legs.children].forEach((leg,i)=>{
          leg.querySelectorAll('label')[0].textContent='Flight '+(i+1)+' · From';
        });
      }));
    }
    const mcAdd=document.getElementById('mcAdd');
    if(mcAdd) mcAdd.addEventListener('click', ()=>{
      const legs=document.getElementById('mcLegs'); if(!legs||legs.children.length>=5) return;
      const n=++mcCount;
      const prevTo=legs.lastElementChild.querySelector('select[id$="-to-'+(n-1)+'"]');
      const from=prevTo?prevTo.value:'DEL';
      legs.insertAdjacentHTML('beforeend', mcLeg(n, from, 'GOI', GT.iso(GT.addDays(d0, legs.children.length*3))));
      wireMc();
    });
    window.__applyTrip=applyTrip;
    const trav = document.getElementById('travField');
    if (trav) trav.addEventListener('click', ()=>{
      const ov = document.getElementById('gt-modal');
      const draft = {...travCounts};
      const rows = [
        {k:'adults',   label:'Adults (12y +)'},
        {k:'children', label:'Children (2y - 12y)'},
        {k:'infants',  label:'Infants (below 2y)'}
      ];
      const html = `<div class="tp-box">
        <div class="pk-head">
          <h3>Travellers &amp; Class</h3>
          <p class="pk-sub">Choose who is travelling on this trip.</p>
        </div>
        <div class="pk-scroll">
        ${rows.map(({k,label})=>{
          const v = draft[k];
          const over9 = v > 9;
          return `<div class="tp-row" data-type="${k}"><div class="tp-label"><b>${label}</b><span>on the day of travel</span></div>
            <div class="tp-pills">${[0,1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" class="tp-pill ${!over9 && n===v?'on':''}" data-val="${n}" ${k==='adults'&&n===0?'disabled':''}>${n}</button>`).join('')}</div>
            <button type="button" class="tp-extra ${over9?'on':''}">9+</button>
            <input type="number" class="tp-custom" min="10" max="99" value="${over9?v:''}" placeholder="10+" style="display:${over9?'':'none'}"></div>`;
        }).join('')}
        <div class="tp-note" style="display:none"></div>
        </div>
        <div class="pk-foot"><span class="pk-total"></span><button type="button" class="tp-apply">Apply</button></div>
      </div>`;
      const body = ov.querySelector('.modal-body');
      body.innerHTML = html;
      ov.classList.add('open');

      const note = body.querySelector('.tp-note');
      const totalEl = body.querySelector('.pk-total');
      function updateTotal(){
        const t = draft.adults + draft.children + draft.infants;
        totalEl.textContent = `${t} Traveller${t === 1 ? '' : 's'}`;
      }
      updateTotal();
      const widgets = {};
      body.querySelectorAll('.tp-row').forEach(row=>{
        widgets[row.dataset.type] = {
          row,
          pills: [...row.querySelectorAll('.tp-pill')],
          extra: row.querySelector('.tp-extra'),
          input: row.querySelector('.tp-custom')
        };
      });

      function showNote(msg){
        note.textContent = msg;
        note.style.display = msg ? '' : 'none';
      }
      function checkInfants(){
        if (draft.infants > draft.adults){
          showNote(`Infants (${draft.infants}) can't be more than Adults (${draft.adults}) — one infant per adult.`);
          return false;
        }
        showNote('');
        return true;
      }
      function setActive(type){
        const w = widgets[type], v = draft[type];
        w.pills.forEach(p=>p.classList.toggle('on', +p.dataset.val===v && v<=9));
        const over9 = v > 9;
        w.extra.classList.toggle('on', over9);
        w.input.style.display = over9 ? '' : 'none';
        if (!over9) w.input.value = '';
      }
      function validate(){
        draft.adults = Math.max(1, Math.min(99, draft.adults||1));
        draft.children = Math.max(0, draft.children||0);
        draft.infants = Math.max(0, draft.infants||0);
        return checkInfants();
      }

      Object.entries(widgets).forEach(([type,w])=>{
        w.pills.forEach(pill=>{
          pill.addEventListener('click', ()=>{
            if (type==='adults' && +pill.dataset.val===0) return;
            draft[type] = +pill.dataset.val;
            setActive(type);
            updateTotal();
            if (type==='adults') checkInfants();
            if (type==='infants') checkInfants();
          });
        });
        w.extra.addEventListener('click', ()=>{
          const cur = draft[type];
          const next = cur > 9 ? cur : 10;
          draft[type] = next;
          setActive(type);
          updateTotal();
          w.input.value = next;
          w.input.style.display = '';
          w.input.focus();
          w.input.select();
          if (type==='infants') checkInfants();
        });
        w.input.addEventListener('input', ()=>{
          const v = parseInt(w.input.value, 10);
          draft[type] = Number.isNaN(v) ? 10 : Math.max(10, Math.min(99, v));
          updateTotal();
          if (type==='infants') checkInfants();
        });
        w.input.addEventListener('blur', ()=>{
          w.input.value = draft[type] > 9 ? draft[type] : '';
        });
      });

      body.querySelector('.tp-apply').addEventListener('click', ()=>{
        if (!validate()){
          GT.toast('Please adjust traveller counts before applying');
          return;
        }
        travCounts = {...draft};
        const lbl = document.getElementById('travLabel');
        if (lbl) lbl.textContent = travLabelText();
        GT.closeModal();
      });
    });

    const classField = document.getElementById('classField');
    if (classField) classField.addEventListener('click', ()=>{
      const ov = document.getElementById('gt-modal');
      let draftClass = cabinClass;
      const tier = t => [1,2,3,4].map(n=>`<span class="cp-seg ${n<=t?'on':''}"></span>`).join('');
      const html = `<div class="cp-box">
        <div class="pk-head">
          <h3>Choose your cabin</h3>
          <p class="pk-sub">Travelling in style? Pick the class that suits this trip.</p>
        </div>
        <div class="pk-scroll">
        <div class="cp-list" role="radiogroup" aria-label="Cabin class">${CABINS.map(c=>`
          <button type="button" class="cp-opt ${c.value===draftClass?'sel':''}" data-val="${c.value}" role="radio" aria-checked="${c.value===draftClass}">
            <span class="cp-radio"><span class="cp-dot"></span></span>
            <span class="cp-ic ${c.tier===4?'premium':''}">${c.icon}</span>
            <span class="cp-main">
              <span class="cp-name">${c.name}</span>
              <span class="cp-perks">${c.perks.join(' · ')}</span>
            </span>
            <span class="cp-tier" title="Comfort level">${tier(c.tier)}</span>
          </button>`).join('')}
        </div>
        </div>
        <div class="pk-foot"><span class="pk-total"></span><button type="button" class="tp-apply">Apply</button></div>
      </div>`;
      const body = ov.querySelector('.modal-body');
      body.innerHTML = html;
      ov.classList.add('open');
      const classTotal = body.querySelector('.pk-total');
      classTotal.textContent = cabinByValue(draftClass).name;
      body.querySelectorAll('.cp-opt').forEach(opt=>{
        opt.addEventListener('click', ()=>{
          draftClass = opt.dataset.val;
          classTotal.textContent = cabinByValue(draftClass).name;
          body.querySelectorAll('.cp-opt').forEach(o=>{
            const on = o===opt;
            o.classList.toggle('sel', on);
            o.setAttribute('aria-checked', on);
          });
        });
      });
      body.querySelector('.tp-apply').addEventListener('click', ()=>{
        cabinClass = draftClass;
        const c = cabinByValue(cabinClass);
        const lbl = document.getElementById('classLabel');
        const hint = document.getElementById('classHint');
        if (lbl) lbl.textContent = c.name;
        if (hint) hint.textContent = c.hint;
        GT.closeModal();
      });
    });
    ['hotelType','pkgChips'].forEach(id=>{
      const wrap = document.getElementById(id);
      if (!wrap) return;
      wrap.querySelectorAll('.chip').forEach(c=>c.addEventListener('click',()=>{
        wrap.querySelectorAll('.chip').forEach(x=>x.classList.remove('on')); c.classList.add('on');
      }));
    });
  }

  function val(id, fb){ const el=document.getElementById(id); return el ? el.value : fb; }

  function submit(){
    const kind = current;
    if (kind==='flights'){
      const trip = document.querySelector('#tripSeg .on')?.dataset.trip || 'oneway';
      const totalTrav = travCounts.adults + travCounts.children + travCounts.infants;
      const base = {kind, trip, travellers:String(totalTrav), adults:String(travCounts.adults), children:String(travCounts.children), infants:String(travCounts.infants), cabin:cabinClass, direct: document.getElementById('directOnly')?.checked?'1':'0'};
      if(trip==='multi'){
        const legs=[...document.querySelectorAll('.mc-leg')].map((leg,i)=>{
          const n=i+1; const legFrom=leg.querySelector('select')?.value||'DEL';
          const selects=leg.querySelectorAll('select'); const legTo=selects[1]?.value||'BOM';
          const legDate=leg.querySelector('input[type=date]')?.value||'';
          return {from:legFrom,to:legTo,date:legDate};
        }).filter(l=>l.from&&l.to);
        if(legs.length){
          go({...base, from:legs[0].from, to:legs[0].to, date:legs[0].date, legs:JSON.stringify(legs)});
          return;
        }
      }
      go({...base, from:val('f-from','DEL'), to:val('f-to','BOM'), date:val('f-depart',''), ...(trip==='round'?{ret:val('f-return','')}:{})});
    } else if (kind==='hotels' || kind==='villas'){
      const type = kind==='villas' ? 'villas' : (document.querySelector('#hotelType .on')?.dataset.v || 'all');
      go({kind: kind==='villas'?'hotels':kind, city: kind==='villas'?val('v-city','GOI'):val('h-city','GOI'),
          checkin: val(kind==='villas'?'v-checkin':'h-checkin',''), checkout: val(kind==='villas'?'v-checkout':'h-checkout',''),
          guests: (val('h-guests','2')||'2').replace(/\D/g,''), rooms: val('h-rooms','1'), type});
    } else if (kind==='buses'){
      go({kind, from:val('b-from','BLR'), to:val('b-to','GOI'), date:val('b-depart',''), travellers:'1'});
    } else if (kind==='trains'){
      go({kind, from:val('t-from','DEL'), to:val('t-to','BOM'), date:val('t-date','')});
    } else if (kind==='cabs'){
      go({kind, city:val('c-city',''), from:val('c-pickup',''), to:val('c-drop',''), date:val('c-when','')});
    } else if (kind==='packages'){
      const dest = document.querySelector('#pkgChips .on')?.dataset.v || 'goa';
      go({kind, dest, date:val('p-start',''), travellers:val('p-travellers','2')});
    } else if (kind==='tours'){
      go({kind:'packages', dest:'goa', q:val('tour-q',''), travellers:val('tour-trav','2')});
    } else if (kind==='visa'){
      go({kind:'packages', dest:'dubai', q:'Visa — '+val('visa-country',''), travellers:'1'});
    } else if (kind==='forex'){
      go({kind:'cabs', city:'', from:val('fx-cur','USD')+' × '+val('fx-amt','1000'), to:'Doorstep delivery'});
    } else if (kind==='insurance'){
      go({kind:'packages', dest:'goa', q:'Travel insurance', travellers:'1'});
    }
  }

  function render(cat){
    current = cat;
    strip.querySelectorAll('.cat-btn').forEach(b=>b.classList.toggle('active', b.dataset.cat===cat));
    panel.innerHTML = (WIDGETS[cat] || WIDGETS.flights)();
    wireCommon();
  }

  // Category strip setup
  strip.innerHTML = GT_CATEGORIES.map(c=>`
    <button class="cat-btn ${c.id==='flights'?'active':''}" data-cat="${c.id}" aria-label="${c.label}">
      ${GT_ICONS[c.id]}<span class="lbl">${c.label}</span>
    </button>`).join('');
  strip.querySelectorAll('.cat-btn').forEach(b=>b.addEventListener('click', ()=>render(b.dataset.cat)));
  const params = new URLSearchParams(location.search);
  render(params.get('cat') && WIDGETS[params.get('cat')] ? params.get('cat') : 'flights');
})();
