/* GrabTicket mock data engine.
   In production: replace fetchResults() with calls to flight/hotel/bus APIs
   (Amadeus, Duffel, Booking.com / Rakuten, Travelpayouts, etc.) and affiliate
   deep-links (Skyscanner / Travelpayouts) for price comparison rows. */
window.GT = window.GT || {};
const INR = n => '₹' + Math.round(n).toLocaleString('en-IN');
GT.INR = INR;

const CITIES = [
  {code:'DEL', city:'New Delhi', airport:'Indira Gandhi Intl'},
  {code:'BOM', city:'Mumbai', airport:'Chhatrapati Shivaji Intl'},
  {code:'BLR', city:'Bengaluru', airport:'Kempegowda Intl'},
  {code:'HYD', city:'Hyderabad', airport:'Rajiv Gandhi Intl'},
  {code:'MAA', city:'Chennai', airport:'Chennai Intl'},
  {code:'CCU', city:'Kolkata', airport:'Netaji Subhas Chandra Bose Intl'},
  {code:'GOI', city:'Goa', airport:'Manohar Intl'},
  {code:'PNQ', city:'Pune', airport:'Pune Airport'},
  {code:'AMD', city:'Ahmedabad', airport:'Sardar Vallabhbhai Patel Intl'},
  {code:'JAI', city:'Jaipur', airport:'Jaipur Intl'},
  {code:'DXB', city:'Dubai', airport:'Dubai Intl'},
  {code:'SIN', city:'Singapore', airport:'Changi'},
  {code:'BKK', city:'Bangkok', airport:'Suvarnabhumi'},
  {code:'DOH', city:'Doha', airport:'Hamad Intl'},
  {code:'LHR', city:'London', airport:'Heathrow'},
  {code:'IXC', city:'Chandigarh', airport:'Chandigarh Intl'},
  {code:'GAU', city:'Guwahati', airport:'Lokpriya Gopinath Bordoloi Intl'},
  {code:'COK', city:'Kochi', airport:'Cochin Intl'}
];
GT.CITIES = CITIES;
GT.cityByCode = c => CITIES.find(x => x.code === c) || CITIES[0];

/* deterministic pseudo-random so results feel stable between searches */
function seeded(str){ let h = 2166136261; for (const ch of str){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h>>>15), 2246822519); h ^= h>>>13; return ((h>>>0) % 100000) / 100000; }; }

const AIRLINES = [
  {name:'IndiGo', code:'6E', color:'#1a2f7a', baggage:'15 kg'},
  {name:'Air India', code:'AI', color:'#c8102e', baggage:'25 kg'},
  {name:'SpiceJet', code:'SG', color:'#e31837', baggage:'15 kg'},
  {name:'Akasa Air', code:'QP', color:'#f47920', baggage:'15 kg'},
  {name:'Vistara', code:'UK', color:'#5c0632', baggage:'25 kg'},
  {name:'Air India Express', code:'IX', color:'#d22630', baggage:'20 kg'}
];
const AFFILIATES = [
  {name:'MakeMyTrip', note:'Free cancellation on select fares', mul:1.0},
  {name:'Cleartrip', note:'Instant refund, no convenience fee', mul:1.03},
  {name:'EaseMyTrip', note:'Zero convenience fee', mul:0.99},
  {name:'Yatra', note:'Rated 4.4 · Easy EMI available', mul:1.05},
  {name:'Goibibo', note:'goCash up to ₹500 back', mul:1.01},
  {name:'Booking.com', note:'Pay at hotel available', mul:1.07}
];

function minsToHM(m){ const h = Math.floor(m/60)%24, mm = Math.floor(m%60); return String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0'); }
function durStr(m){ return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'; }

GT.flights = function(q){
  const rnd = seeded(q.from+q.to+q.date+q.travellers+q.trip);
  const intl = ['DXB','SIN','BKK','DOH','LHR'].includes(q.to) || ['DXB','SIN','BKK','DOH','LHR'].includes(q.from);
  const base = intl ? 14500 : 4200;
  const out = [];
  const n = 7 + Math.floor(rnd()*4);
  for (let i=0;i<n;i++){
    const al = AIRLINES[Math.floor(rnd()*AIRLINES.length)];
    const dep = 300 + Math.floor(rnd()*1200);
    const dur = (intl? 210:95) + Math.floor(rnd()*(intl?300:110));
    const stops = rnd() < (intl? .45 : .22) ? 1 : 0;
    const layover = stops ? 45+Math.floor(rnd()*160) : 0;
    const price = Math.round((base * (0.72 + rnd()*0.85) * (stops?0.86:1)) / 10) * 10;
    out.push({
      id:'F'+i, type:'flight', airline:al, dep:minsToHM(dep), arr:minsToHM(dep+dur+layover),
      dur:dur+layover, flyDur:dur, stops, layover, price,
      cabin: q.cabin || 'Economy', baggage: al.baggage,
      refundable: rnd() < .4, meal: rnd() < .55, tags: rnd()<.3 ? ['Non-refundable fare','Extra baggage available'] : [],
      title: `${al.name} ${al.code} ${minsToHM(dep)}-${minsToHM(dep+dur+layover)}`
    });
  }
  out.sort((a,b)=>a.price-b.price);
  out.forEach(f=>{
    f.providers = AFFILIATES.slice().sort(()=>rnd()-.5).slice(0,4).map((a,idx)=>{
      const p = Math.max(1, idx) === 1 ? f.price : Math.round(f.price * a.mul * (0.995+rnd()*0.09)/10)*10 - (idx===0?0:0);
      return {name:a.name, note:a.note, price: idx===0 ? f.price : Math.round(f.price*a.mul*(1.0+rnd()*0.05))};
    }).sort((x,y)=>x.price-y.price);
    f.providers[0].price = Math.min(f.price, ...f.providers.map(p=>p.price));
    f.price = f.providers[0].price;
  });
  out.sort((a,b)=>a.price-b.price);
  return out;
};

const HOTELS_IMG = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80&auto=format&fit=crop'
];
const HOTEL_NAMES = ['The Palm Courtyard','Hotel Meridian Grand','Sunrise Residency','The Backpacker\'s Nest','Azure Bay Resort','Regal Orchid Suites','Cedar & Stone Homestay','The Urban Loft Hotel','Lakeview Heritage','Casa Verde Villas'];
const AREAS = {'DEL':'Connaught Place','BOM':'Bandra West','BLR':'MG Road','GOI':'Baga Beach','JAI':'Near Hawa Mahal','HYD':'Banjara Hills','MAA':'Velachery','PNQ':'Koregaon Park','AMD':'CG Road','CCU':'Park Street','DXB':'Deira','SIN':'Little India','BKK':'Sukhumvit','COK':'Fort Kochi','IXC':'Sector 17','GAU':'Fancy Bazaar'};

GT.hotels = function(q){
  const rnd = seeded('hotel'+q.city+q.checkin+q.guests+q.rooms);
  const area = AREAS[q.city] || 'City Centre';
  const typeFilter = q.type || 'all';
  const out = [];
  for (let i=0;i<9;i++){
    const stars = 3 + Math.floor(rnd()*3);
    const isHostel = rnd() < .28;
    const isVilla = typeFilter==='villas' || rnd() < .15;
    const base = isHostel ? 650 : isVilla ? 6800 : stars>=5 ? 9200 : stars===4 ? 5400 : 2800;
    const price = Math.round(base*(0.75+rnd()*0.7)*(q.rooms||1)/10)*10;
    const rating = (3.8 + rnd()*1.1).toFixed(1);
    const reviews = 120 + Math.floor(rnd()*2400);
    const kind = isHostel ? 'Hostel' : isVilla ? 'Villa' : stars>=4 ? 'Hotel' : 'Hotel';
    if (typeFilter==='hostels' && kind!=='Hostel') continue;
    if (typeFilter==='villas' && kind!=='Villa') continue;
    out.push({
      id:'H'+i, type:'hotel', name: HOTEL_NAMES[Math.floor(rnd()*HOTEL_NAMES.length)] + (i>4? ' '+['II','Annex','Residency','Suites'][Math.floor(rnd()*4)] : ''),
      kind, stars: isHostel?0:stars, area, rating, reviews, price,
      was: Math.round(price*(1.18+rnd()*0.3)),
      img: HOTELS_IMG[Math.floor(rnd()*HOTELS_IMG.length)],
      amenities: ['Free Wi-Fi','Breakfast', isHostel?'Shared dorms':'Room service','AC','Free cancellation','Pool','Parking'].filter(()=>rnd()<.62).slice(0,5),
      refundable: rnd()<.6, breakfast: rnd()<.5, distance: (0.4+rnd()*3.2).toFixed(1),
      title: `${kind} · ${HOTEL_NAMES[Math.floor(rnd()*HOTEL_NAMES.length)]} · ${area} · ${isHostel?'Dorm':'Private'}`
    });
  }
  out.forEach(h=>{
    h.providers = AFFILIATES.slice(0,4).map((a,idx)=>({name:a.name, note:a.note, price: idx===0? h.price : Math.round(h.price*a.mul*(1+rnd()*0.04))})).sort((x,y)=>x.price-y.price);
  });
  return out.sort((a,b)=>a.price-b.price);
};

const BUS_OPS = [
  {name:'Volvo Multi-Axle A/C', color:'#0b2a4d'}, {name:'Scania Metrolink', color:'#1a73d2'},
  {name:'Mercedes-Benz Sleeper', color:'#5c0632'}, {name:'Eicher Skyline AC', color:'#f26222'},
  {name:'Ashok Leyland Viking', color:'#0e8a4d'}, {name:'Tata Marcopolo', color:'#33475e'}
];
GT.buses = function(q){
  const rnd = seeded('bus'+q.from+q.to+q.date);
  const out = [];
  for (let i=0;i<8;i++){
    const op = BUS_OPS[Math.floor(rnd()*BUS_OPS.length)];
    const dep = 320 + Math.floor(rnd()*1150);
    const dur = 360 + Math.floor(rnd()*620);
    const arr = minsToHM(dep+dur);
    const price = Math.round((780 + rnd()*1400)/5)*5;
    const seatsLeft = 2 + Math.floor(rnd()*22);
    out.push({
      id:'B'+i, type:'bus', operator:op, dep:minsToHM(dep), arr, dur,
      price, was: Math.round(price*1.22), seatsLeft,
      rating: (3.9+rnd()*0.9).toFixed(1),
      meta: [op.name, rnd()<.7?'Sleeper':'Seater', rnd()<.8?'AC':'Non-AC', rnd()<.5?'Charging point':'Blanket included', rnd()<.4?'Live tracking':''].filter(Boolean),
      title: `${op.name} ${minsToHM(dep)}-${arr}`,
      refundable: rnd()<.5
    });
  }
  out.forEach(b=>{
    b.providers = AFFILIATES.slice().sort(()=>rnd()-.5).slice(0,3).map((a,idx)=>({name:a.name, note:a.note, price: idx===0? b.price : Math.round(b.price*a.mul*(1+rnd()*0.05))})).sort((x,y)=>x.price-y.price);
  });
  return out.sort((a,b)=>a.price-b.price);
};

GT.trains = function(q){
  const rnd = seeded('train'+q.from+q.to+q.date);
  const names = [['Rajdhani Express','12951'],['Shatabdi Express','12009'],['Duronto Express','12215'],['Vande Bharat Express','22436'],['Garib Rath Express','12909'],['Intercity Express','22625']];
  return names.map((t,i)=>{
    const dep = 330+i*110+Math.floor(rnd()*70);
    const dur = 420+Math.floor(rnd()*480);
    const cls = [['SL',1180],['3A',1690],['2A',2380],['CC',1450]][Math.floor(rnd()*4)];
    return { id:'T'+i, type:'train', name:t[0], number:t[1]+Math.floor(rnd()*9),
      dep:minsToHM(dep), arr:minsToHM(dep+dur), dur, cls:cls[0], price:cls[1],
      seats: 12+Math.floor(rnd()*180), chart: rnd()<.5?'Chart not prepared':'Available',
      meta:['Pantry car', rnd()<.6?'Tatkal available':'General quota'] };
  }).sort((a,b)=>a.price-b.price);
};

GT.cabs = function(q){
  const rnd = seeded('cab'+q.from+q.date);
  const base = 14 + rnd()*9;
  return [
    {id:'C1', type:'cab', name:'Hatchback', desc:'Swift, Wagon R or similar · 4 seats', price:Math.round(base*19), eta:'7 min away', meta:['AC','4 seats','2 bags']},
    {id:'C2', type:'cab', name:'Sedan', desc:'Dzire, Aura or similar · 4 seats', price:Math.round(base*26), eta:'5 min away', meta:['AC','4 seats','3 bags','Extra legroom']},
    {id:'C3', type:'cab', name:'SUV', desc:'Innova, Ertiga or similar · 6 seats', price:Math.round(base*38), eta:'9 min away', meta:['AC','6 seats','4 bags']},
    {id:'C4', type:'cab', name:'Airport Fast-Track', desc:'Priority pickup · Flight tracking included', price:Math.round(base*31), eta:'On time pickup', meta:['Flight tracking','60 min free wait']}
  ];
};

GT.packages = function(q){
  const rnd = seeded('pkg'+(q.dest||'goa')+q.travellers);
  const names = {goa:'Goa Beach Escape', jaipur:'Royal Rajasthan Heritage', kerala:'Kerala Backwaters Retreat', manali:'Himachal Mountain Trail', dubai:'Dubai Delight', bali:'Bali Honeymoon Special', kashmir:'Kashmir Paradise', thailand:'Thailand Explorer'};
  const key = (q.dest||'goa').toLowerCase();
  const base = {goa:12999, jaipur:14999, kerala:18499, manali:13499, dubai:42999, bali:38999, kashmir:21999, thailand:27999}[key] || 15999;
  const imgs = {'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80&auto=format&fit=crop':1};
  const imgMap = {goa:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80&auto=format&fit=crop', jaipur:'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80&auto=format&fit=crop', kerala:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80&auto=format&fit=crop', manali:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80&auto=format&fit=crop', dubai:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80&auto=format&fit=crop', bali:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80&auto=format&fit=crop', kashmir:'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800&q=80&auto=format&fit=crop', thailand:'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=800&q=80&auto=format&fit=crop'};
  return [0,1,2].map(i=>{
    const days = 4+i*2;
    return { id:'P'+i, type:'package', name: names[key]||'Signature Getaway '+(i+1), days, nights:days-1,
      price: Math.round(base*(1+i*0.28)*(q.travellers||2)/2), was: Math.round(base*1.35*(q.travellers||2)/2),
      img: imgMap[key] || imgMap.goa, rating:(4.3+rnd()*0.6).toFixed(1),
      meta:['Flights included','4-star stay','Daily breakfast','Transfers', i===2?'Houseboat night':'City tour'].slice(0,4+i), refundable:true };
  });
};

GT.destinations = [
  {name:'Goa', code:'GOI', img:'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=80&auto=format&fit=crop', from:2899, blurb:'Beaches, shacks & sunset cruises'},
  {name:'Jaipur', code:'JAI', img:'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=900&q=80&auto=format&fit=crop', from:3199, blurb:'The Pink City of forts & palaces'},
  {name:'Manali', code:'IXC', img:'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=80&auto=format&fit=crop', from:4499, blurb:'Snow peaks & riverside cafés'},
  {name:'Dubai', code:'DXB', img:'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80&auto=format&fit=crop', from:12499, blurb:'Skyscrapers, souks & desert safaris'},
  {name:'Bali', code:'SIN', img:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80&auto=format&fit=crop', from:18999, blurb:'Island of temples & jungle swings'},
  {name:'Kochi & Alleppey', code:'COK', img:'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80&auto=format&fit=crop', from:3999, blurb:'Backwaters & houseboats'},
  {name:'Bengaluru', code:'BLR', img:'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=900&q=80&auto=format&fit=crop', from:3299, blurb:'Gardens, brewpubs & tech parks'},
  {name:'Singapore', code:'SIN', img:'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=900&q=80&auto=format&fit=crop', from:11999, blurb:'Marina Bay & Sentosa thrills'}
];

GT.trendingRoutes = [
  {from:'DEL', to:'BOM', price:3899, times:'28 flights daily'},
  {from:'BLR', to:'GOI', price:2999, times:'14 flights daily'},
  {from:'BOM', to:'DXB', price:11299, times:'35 flights daily'},
  {from:'DEL', to:'JAI', price:2499, times:'9 flights daily'},
  {from:'HYD', to:'BOM', price:4199, times:'18 flights daily'},
  {from:'MAA', to:'SIN', price:10499, times:'12 flights daily'}
];

GT.offers = [
  {tag:'FLIGHTS', title:'Flat ₹1,200 off on domestic flights', text:'On bookings above ₹5,000 with select bank cards. Valid on all one-way & round-trip fares.', code:'GRABFLY'},
  {tag:'HOTELS', title:'Up to 40% off hotel bookings', text:'Save big on 2 lakh+ hotels, hostels & villas across India. No cap on discount for first booking.', code:'STAYMORE'},
  {tag:'BUSES', title:'Extra ₹300 off on your first bus ride', text:'Use the code on intercity AC sleeper & seater bookings. Extra 10% cashback on weekends.', code:'RIDEBUS'},
  {tag:'PACKAGES', title:'Honeymoon packages from ₹18,499', text:'Bali, Maldives & Thailand packages with flights, stays and experiences bundled in.', code:'LOVETRIP'}
];

/* Simulated API layer — swap internals with real provider calls later */
GT.fetchResults = function(kind, q){
  return new Promise(res => setTimeout(() => {
    const fn = {flights:GT.flights, hotels:GT.hotels, buses:GT.buses, trains:GT.trains, cabs:GT.cabs, packages:GT.packages}[kind] || GT.flights;
    res(fn(q));
  }, 650));
};
GT.durStr = durStr; GT.minsToHM = minsToHM;
