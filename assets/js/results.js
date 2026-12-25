/* GrabTicket search results — Skyscanner-style provider price comparison */
(function(){
  const q = new URLSearchParams(location.search);
  const rawKind = q.get('kind') || 'flights';
  const kindNorm = {villas:'hotels', tours:'packages', visa:'packages', forex:'cabs', insurance:'packages'}[rawKind] || rawKind;
  const state = { sort:'popular', filters:{ airlines:new Set(), stops:'all', maxPrice:Infinity, refundable:false, meals:false } };
  let all = [];

const labels = {flights:'Flights', hotels:'Hotels, Hostels & Villas', buses:'Buses', trains:'Trains', cabs:'Cabs & Transfers', packages:'Holiday Packages'};
  document.title = (labels[kindNorm]||'Results') + ' — GrabTicket';
  document.getElementById('crumb').textContent = labels[kindNorm] || 'Results';

  const fmtDate = iso => iso ? GT.dmy(new Date(iso+'T12:00:00')) : '';

  function heading(){
    const k = kindNorm;
    if (k==='flights'){
      const trip=q.get('trip')||'oneway';
      if(trip==='multi' && q.get('legs')){
        try{
          const legs=JSON.parse(q.get('legs'));
          const route=legs.map(l=>GT.cityByCode(l.from).city).join(' → ') + ' → ' + GT.cityByCode(legs[legs.length-1]?.to).city;
          const dates=legs.map(l=>fmtDate(l.date)).join(' · ');
          return [`${route} · Multi-city`, `${dates} · ${q.get('travellers')||1} traveller(s) · ${q.get('cabin')||'Economy'} · ${all.length} flights found across 40+ sites`];
        }catch(e){}
      }
      const a=GT.cityByCode(q.get('from')), b=GT.cityByCode(q.get('to'));
      const title = trip==='round' ? `${a.city} ⇄ ${b.city} (Return)` : `${a.city} → ${b.city}`;
      const dates = fmtDate(q.get('date')) + (trip==='round' && q.get('ret') ? ` → ${fmtDate(q.get('ret'))}` : '');
      return [title, `${dates} · ${q.get('travellers')||1} traveller(s) · ${q.get('cabin')||'Economy'} · ${all.length} flights found across 40+ sites`];
    }
    if (k==='hotels'){
      const c = GT.cityByCode(q.get('city'));
      return [`Stays in ${c.city}`, `${fmtDate(q.get('checkin'))} → ${fmtDate(q.get('checkout'))} · ${q.get('guests')||2} guests · ${all.length} properties`];
    }
    if (k==='buses'){
      const a=GT.cityByCode(q.get('from')), b=GT.cityByCode(q.get('to'));
      return [`${a.city} → ${b.city} buses`, `${fmtDate(q.get('date'))} · ${all.length} buses from verified operators`];
    }
    if (k==='trains'){
      const a=GT.cityByCode(q.get('from')), b=GT.cityByCode(q.get('to'));
      return [`${a.city} → ${b.city} trains`, `${fmtDate(q.get('date'))} · IRCTC e-tickets · ${all.length} trains`];
    }
    if (kindNorm==='cabs'){
      return [`Cabs · ${q.get('city')||'Your city'}`, `${q.get('from')||''} → ${q.get('to')||''} · Outstation & airport rides`];
    }
    const dest = (q.get('dest')||'goa');
    return [`${dest[0].toUpperCase()+dest.slice(1)} holiday packages`, `${q.get('travellers')||2} traveller(s) · Flights + stay + experiences bundled`];
  }

  function providersHTML(item, cheapestIdx){
    return `<div class="compare"><h5>Compare prices across partners — book on the cheapest</h5>` +
      item.providers.map((p,i)=>{
        const best = i===cheapestIdx;
        return `<div class="prov-row ${best?'best':''}">
          <span class="pname">${p.name}</span><span class="pnote">${p.note}</span>
          <span class="pp">${GT.INR(p.price)}</span>
          <button class="btn-book ${best?'':'ghost'}" onclick="GT.book({price:${p.price},title:'${(item.title||'').replace(/'/g,'')} · ${p.name}',provider:'${p.name}'})">Book</button>
        </div>`;}).join('') + `</div>`;
  }

  function timelineHTML(fromCity, toCity, item){
    const stopTxt = item.stops===0 ? 'Non-stop' : '1 stop';
    return `<div class="times">
      <div class="time-box"><b>${item.dep}</b><span>${fromCity}</span></div>
      <div class="timeline">${GT.durStr(item.flyDur||item.dur)}<div class="line"></div><span class="stops ${item.stops?'lay':''}">${stopTxt}${item.layover? ' · '+GT.durStr(item.layover)+' layover':''}</span></div>
      <div class="time-box"><b>${item.arr}</b><span>${toCity}</span></div>
    </div>`;
  }

  function flightCard(f, i){
    const a = GT.cityByCode(q.get('from')), b = GT.cityByCode(q.get('to'));
    const cheapest = Math.min(...f.providers.map(p=>p.price));
    const ci = f.providers.findIndex(p=>p.price===cheapest);
    return `<article class="rcard">
      <div class="top">
        <div class="provider-logo" style="background:${f.airline.color}">${f.airline.code}</div>
        <div class="who"><b>${f.airline.name}</b><span>${f.airline.code} ${2400+i*137} · ${f.cabin}</span>
          <div style="margin-top:6px;display:flex;gap:6px">${i===0?'<span class="badge-best">Cheapest</span>':''}${f.stops===0?'<span class="badge-cheap">Non-stop</span>':''}</div></div>
        ${timelineHTML(a.city, b.city, f)}
        <div class="price-box"><div class="was">${GT.INR(f.price*1.18)}</div><div class="now">${GT.INR(f.price)}</div><div class="per">per person · incl. taxes</div></div>
      </div>
      <div class="meta-chips">
        <span class="good">🧳 ${f.baggage} check-in</span>
        ${f.refundable?'<span class="good">Partially refundable</span>':'<span>Non-refundable fare</span>'}
        ${f.meal?'<span>Meal available</span>':'<span>No meal included</span>'}
        ${f.providers[ci]?`<span>Best on ${f.providers[ci].name.split(' ')[0]}</span>`:''}
      </div>
      ${providersHTML(f, ci)}
    </article>`;
  }

  function hotelCard(h, i){
    const cheapest = Math.min(...h.providers.map(p=>p.price));
    const ci = h.providers.findIndex(p=>p.price===cheapest);
    const off = Math.round((1-h.price/h.was)*100);
    return `<article class="rcard"><div class="top">
      <img class="hotel-img" src="${h.img}" alt="${h.name}" loading="lazy">
      <div style="flex:1;min-width:220px">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <b style="font-size:18px">${h.name}</b><span class="rating">${h.rating} ★</span>
          <span style="color:var(--muted);font-size:12.5px">${h.reviews.toLocaleString('en-IN')} reviews</span>
        </div>
        <div style="margin-top:4px">${h.stars?`<span class="stars">${'★'.repeat(h.stars)}</span> `:''}<span style="color:var(--muted);font-size:13px">${h.kind} · ${h.area} · ${h.distance} km from centre</span></div>
        <div class="amen">${h.amenities.map(a=>`<span>${a}</span>`).join('')}</div>
        <div class="meta-chips">${h.refundable?'<span class="good">Free cancellation</span>':'<span>Non-refundable</span>'}${h.breakfast?'<span>Breakfast included</span>':'<span>Room only</span>'}${i===0?'<span class="badge-best">Best value</span>':''}</div>
      </div>
      <div class="price-box"><div class="was">${GT.INR(h.was)}</div><div class="now">${GT.INR(h.price)}</div>
        <div class="per">${off}% off · per night, +taxes</div>
        <div style="margin-top:6px"><span class="badge-cheap">Best on ${h.providers[ci].name}</span></div></div>
    </div>${providersHTML(h, ci)}</article>`;
  }

  function busCard(b, i){
    const a=GT.cityByCode(q.get('from')), c=GT.cityByCode(q.get('to'));
    const cheapest = Math.min(...b.providers.map(p=>p.price));
    const ci = b.providers.findIndex(p=>p.price===cheapest);
    return `<article class="rcard"><div class="top">
      <div class="provider-logo" style="background:${b.operator.color};font-size:13px;padding:6px;text-align:center">${b.operator.name.split(' ')[0]}</div>
      <div class="who"><b>${b.operator.name}</b><span>★ ${b.rating} · ${b.seatsLeft} seats left</span>
        <div style="margin-top:6px">${b.seatsLeft<6?'<span class="badge-best" style="background:var(--red)">Filling fast</span>':''}</div></div>
      ${timelineHTML(a.code, c.code, {...b, stops:0, flyDur:b.dur})}
      <div class="price-box"><div class="was">${GT.INR(b.was)}</div><div class="now">${GT.INR(b.price)}</div><div class="per">per seat · incl. taxes</div></div>
    </div>
    <div class="meta-chips">${b.meta.map(m=>`<span>${m}</span>`).join('')}${b.refundable?'<span class="good">Free reschedule</span>':''}</div>
    ${providersHTML(b, ci)}</article>`;
  }

  function trainCard(t){
    const a=GT.cityByCode(q.get('from')), b=GT.cityByCode(q.get('to'));
    return `<article class="rcard"><div class="top">
      <div class="provider-logo" style="background:#0b2a4d">🚆</div>
      <div class="who"><b>${t.name}</b><span>Train #${t.number} · ${t.cls}</span>
        <div style="margin-top:6px"><span class="badge-cheap">${t.chart}</span></div></div>
      ${timelineHTML(a.code, b.code, {...t, stops:0, flyDur:t.dur})}
      <div class="price-box"><div class="now">${GT.INR(t.price)}</div><div class="per">${t.seats} seats available*</div></div>
    </div><div class="meta-chips" style="margin-top:10px">${t.meta.map(m=>`<span>${m}</span>`).join('')}<span>*IRCTC availability at booking</span>
      <button class="btn-book" style="margin-left:auto" onclick="GT.book({price:${t.price},title:'${t.name} ${t.number} · ${t.cls}',provider:'IRCTC'})">Book on IRCTC</button></div></article>`;
  }

  function cabCard(c){
    return `<article class="rcard"><div class="top">
      <div class="provider-logo" style="background:#122334;font-size:22px">🚕</div>
      <div class="who" style="flex:1"><b>${c.name}</b><span>${c.desc}</span>
        <div class="meta-chips">${c.meta.map(m=>`<span>${m}</span>`).join('')}<span>⏱ ${c.eta}</span></div></div>
      <div class="price-box"><div class="now">${GT.INR(c.price)}</div><div class="per">all-inclusive fare</div>
        <button class="btn-book" style="margin-top:8px" onclick="GT.book({price:${c.price},title:'${c.name}',provider:'GrabTicket Cabs'})">Book cab</button></div>
    </div></article>`;
  }

  function pkgCard(p, i){
    return `<article class="rcard"><div class="top">
      <img class="hotel-img" src="${p.img}" alt="${p.name}" loading="lazy">
      <div style="flex:1;min-width:220px">
        <div style="display:flex;gap:10px;align-items:center"><b style="font-size:18px">${p.name}</b><span class="rating">${p.rating} ★</span></div>
        <div style="color:var(--muted);font-size:13px;margin-top:4px">${p.nights} nights / ${p.days} days · Flights + stay + transfers</div>
        <div class="amen">${p.meta.map(m=>`<span>${m}</span>`).join('')}</div>
        ${i===0?'<div style="margin-top:8px"><span class="badge-best">Bestseller</span></div>':''}
      </div>
      <div class="price-box"><div class="was">${GT.INR(p.was)}</div><div class="now">${GT.INR(p.price)}</div><div class="per">for ${q.get('travellers')||2} travellers</div>
        <button class="btn-book" style="margin-top:8px" onclick="GT.book({price:${p.price},title:'${p.name}',provider:'Holiday Studio'})">View itinerary</button></div>
    </div></article>`;
  }

  const CARDS = {flights:flightCard, hotels:hotelCard, buses:busCard, trains:trainCard, cabs:cabCard, packages:pkgCard};

  function buildFilters(){
    const el = document.getElementById('filters');
    let html = `<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Filters</h3><button class="clear" id="clearFilters">Clear all</button></div>`;
    if (kindNorm==='flights'){
      const counts = {};
      all.forEach(f=>counts[f.airline.name]=(counts[f.airline.name]||0)+1);
      html += `<div class="fgroup"><h4>Airlines</h4>` + Object.entries(counts).map(([n,c])=>`
        <label class="fcheck"><input type="checkbox" data-airline="${n}"> ${n} <span class="n">${c}</span></label>`).join('') + `</div>`;
      html += `<div class="fgroup"><h4>Stops</h4>
        <label class="fcheck"><input type="radio" name="stops" value="all" checked> All flights</label>
        <label class="fcheck"><input type="radio" name="stops" value="0"> Non-stop</label>
        <label class="fcheck"><input type="radio" name="stops" value="1"> 1 stop</label></div>`;
      const max = Math.max(...all.map(f=>f.price));
      html += `<div class="fgroup"><h4>Max price · <span id="priceLbl">${GT.INR(max)}</span></h4>
        <input type="range" class="rslider" id="priceRange" min="${Math.min(...all.map(f=>f.price))}" max="${max}" value="${max}"></div>`;
      html += `<div class="fgroup"><h4>Fare</h4>
        <label class="fcheck"><input type="checkbox" id="fRefund"> Refundable fares</label>
        <label class="fcheck"><input type="checkbox" id="fMeal"> Meal included</label></div>`;
    } else if (kindNorm==='hotels'){
      html += `<div class="fgroup"><h4>Property type</h4>
        <label class="fcheck"><input type="radio" name="ptype" value="all" checked> All stays</label>
        <label class="fcheck"><input type="radio" name="ptype" value="hostels"> Hostels</label>
        <label class="fcheck"><input type="radio" name="ptype" value="villas"> Villas & homestays</label></div>`;
      const max = Math.max(...all.map(h=>h.price));
      html += `<div class="fgroup"><h4>Max price / night · <span id="priceLbl">${GT.INR(max)}</span></h4>
        <input type="range" class="rslider" id="priceRange" min="400" max="${max}" value="${max}"></div>`;
      html += `<div class="fgroup"><h4>Good to have</h4>
        <label class="fcheck"><input type="checkbox" id="fRefund"> Free cancellation</label>
        <label class="fcheck"><input type="checkbox" id="fMeal"> Breakfast included</label></div>`;
    } else if (kindNorm==='buses'){
      const busTypes = ['All','Sleeper','Seater','AC','Non-AC','Volvo'];
      html += `<div class="fgroup"><h4>Bus type</h4>
        <label class="fcheck"><input type="radio" name="btype" value="all" checked> All buses</label>
        <label class="fcheck"><input type="radio" name="btype" value="sleeper"> Sleeper</label>
        <label class="fcheck"><input type="radio" name="btype" value="seater"> Seater</label>
        <label class="fcheck"><input type="radio" name="btype" value="ac"> AC</label>
        <label class="fcheck"><input type="radio" name="btype" value="non-ac"> Non-AC</label>
        <label class="fcheck"><input type="radio" name="btype" value="volvo"> Volvo</label></div>`;
      const max = Math.max(...all.map(b=>b.price));
      html += `<div class="fgroup"><h4>Max price · <span id="priceLbl">${GT.INR(max)}</span></h4>
        <input type="range" class="rslider" id="priceRange" min="500" max="${max}" value="${max}"></div>`;
    } else {
      html += `<div class="fgroup"><p style="font-size:13px;color:var(--muted);line-height:1.6">Use the sort bar to reorder results. More filters arrive with live partner APIs.</p></div>`;
    }
    el.innerHTML = html;

    el.querySelectorAll('[data-airline]').forEach(cb=>cb.addEventListener('change',()=>{
      cb.checked ? state.filters.airlines.add(cb.dataset.airline) : state.filters.airlines.delete(cb.dataset.airline);
      apply();
    }));
    el.querySelectorAll('input[name=stops]').forEach(r=>r.addEventListener('change',()=>{ state.filters.stops=r.value; apply(); }));
    el.querySelectorAll('input[name=ptype]').forEach(r=>r.addEventListener('change',()=>{ state.filters.ptype=r.value; apply(); }));
    el.querySelectorAll('input[name=btime]').forEach(r=>r.addEventListener('change',()=>{ state.filters.btime=r.value; apply(); }));
    el.querySelectorAll('input[name=btype]').forEach(r=>r.addEventListener('change',()=>{ state.filters.btype=r.value; apply(); }));
    const pr = document.getElementById('priceRange');
    if (pr) pr.addEventListener('input',()=>{ state.filters.maxPrice=+pr.value; document.getElementById('priceLbl').textContent=GT.INR(+pr.value); apply(); });
    const fr = document.getElementById('fRefund'); if (fr) fr.addEventListener('change',()=>{ state.filters.refundable=fr.checked; apply(); });
    const fm = document.getElementById('fMeal'); if (fm) fm.addEventListener('change',()=>{ state.filters.meals=fm.checked; apply(); });
    document.getElementById('clearFilters').addEventListener('click',()=>{
      state.filters = { airlines:new Set(), stops:'all', maxPrice:Infinity, refundable:false, meals:false, btype:'all', btime:'all', ptype:'all' };
      buildFilters(); apply();
    });
  }

  function filtered(){
    let list = all.slice();
    const f = state.filters;
    if (kindNorm==='flights'){
      if (f.airlines.size) list = list.filter(x=>f.airlines.has(x.airline.name));
      if (f.stops!=='all') list = list.filter(x=>x.stops===+f.stops);
      if (f.refundable) list = list.filter(x=>x.refundable);
      if (f.meals) list = list.filter(x=>x.meal);
    }
    if (kindNorm==='hotels'){
      if (f.ptype==='hostels') list = list.filter(x=>x.kind==='Hostel');
      if (f.ptype==='villas') list = list.filter(x=>x.kind==='Villa');
      if (f.refundable) list = list.filter(x=>x.refundable);
      if (f.meals) list = list.filter(x=>x.breakfast);
    }
    if (kindNorm==='buses'){
      if (f.btime && f.btime!=='all'){
        list = list.filter(x=>{
          const h = +x.dep.split(':')[0];
          return f.btime==='morning' ? (h>=6&&h<12) : h>=20;
        });
      }
      if (f.btype && f.btype!=='all'){
        list = list.filter(x=>{
          const metaStr = (x.meta || []).join(' ').toLowerCase();
          const opName = (x.operator?.name || '').toLowerCase();
          if (f.btype==='sleeper') return metaStr.includes('sleeper');
          if (f.btype==='seater') return metaStr.includes('seater');
          if (f.btype==='ac') return metaStr.includes('ac') && !metaStr.includes('non-ac');
          if (f.btype==='non-ac') return metaStr.includes('non-ac');
          if (f.btype==='volvo') return opName.includes('volvo') || metaStr.includes('volvo');
          return true;
        });
      }
    }
    if (isFinite(f.maxPrice)) list = list.filter(x=>x.price<=f.maxPrice);
    if (q.get('direct')==='1' && kindNorm==='flights') list = list.filter(x=>x.stops===0);

    const s = state.sort;
    if (s==='price') list.sort((a,b)=>a.price-b.price);
    else if (s==='duration') list.sort((a,b)=>(a.dur||a.flyDur||0)-(b.dur||b.flyDur||0));
    else if (s==='rating') list.sort((a,b)=>(parseFloat(b.rating)||0)-(parseFloat(a.rating)||0));
    else list.sort((a,b)=> (a.price/(1+(parseFloat(a.rating)||4))) - (b.price/(1+(parseFloat(b.rating)||4))) );
    return list;
  }

  function apply(){
    const list = filtered();
    const box = document.getElementById('results');
    const [t, sub] = heading();
    document.getElementById('res-title').textContent = t;
    document.getElementById('res-sub').textContent = sub.replace(/\d+ (flights|properties|buses|trains)/, list.length+' $1') + ` · Showing ${list.length}`;
    if (!list.length){
      box.innerHTML = `<div class="empty"><h3>No results match your filters</h3><p>Try removing a filter or two — or widen your price range.</p>
        <button class="btn-book" style="margin-top:16px" onclick="document.getElementById('clearFilters')?.click()">Clear filters</button></div>`;
      return;
    }
    box.innerHTML = list.map((item,i)=>CARDS[kindNorm](item,i)).join('') +
      `<p style="text-align:center;color:var(--muted);font-size:12.5px;padding:6px 0 10px">Prices include taxes unless stated. GrabTicket earns a commission when you book via partner links — it never changes the price you pay.</p>`;
  }

  document.querySelectorAll('#sortbar button').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('#sortbar button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); state.sort=b.dataset.sort; apply();
  }));

  // boot with skeleton shimmer like real OTA results
  const box = document.getElementById('results');
  box.innerHTML = '<div class="skel"></div>'.repeat(4);
  const [t0,s0] = heading(); document.getElementById('res-title').textContent=t0; document.getElementById('res-sub').textContent='Comparing prices across 40+ travel sites…';

  const query = {
    from:q.get('from')||'DEL', to:q.get('to')||'BOM', date:q.get('date')||'', travellers:+(q.get('travellers')||1),
    cabin:q.get('cabin')||'Economy', trip:q.get('trip')||'oneway',
    city:q.get('city')||'GOI', checkin:q.get('checkin')||'', checkout:q.get('checkout')||'',
    guests:+(q.get('guests')||2), rooms:+(q.get('rooms')||1), type:q.get('type')||'all', dest:q.get('dest')||'goa'
  };
  GT.fetchResults(kindNorm, query).then(res=>{
    all = res;
    buildFilters();
    const [t,s] = heading();
    document.title = t + ' · GrabTicket';
    apply();
  });
})();
