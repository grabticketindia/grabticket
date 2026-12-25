/* GrabTicket category icons — line style matching the reference strip */
window.GT_ICONS = {
  flights: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M42 6L6 22l14 6 4 12 5-10 13 4z" fill="currentColor" fill-opacity=".14"/><path d="M20 28L42 6"/><path d="M20 28l-3 8"/></svg>',
  hotels: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M10 42V12a2 2 0 012-2h16a2 2 0 012 2v30"/><path d="M30 22h6a2 2 0 012 2v18"/><path d="M6 42h36"/><path d="M16 17h4M16 25h4M16 33h4M24 17h0M24 25h0M24 33h0"/><path d="M20 42v-6h4v6"/></svg>',
  villas: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22L24 8l18 14"/><path d="M12 20v20h24V20"/><path d="M20 40V28h8v12"/><path d="M38 12v10"/></svg>',
  packages: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="15" cy="33" r="5"/><path d="M15 28l14-16"/><path d="M29 12a13 13 0 0111 6"/><path d="M29 12a13 13 0 00-11 6"/><path d="M18 18a13 13 0 0111-6"/></svg>',
  trains: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 34V14a6 6 0 016-6h12a6 6 0 016 6v20"/><path d="M12 26h24"/><path d="M12 34l24 0"/><path d="M16 42l4-8M32 42l-4-8"/><circle cx="18" cy="31" r="1" fill="currentColor"/><circle cx="30" cy="31" r="1" fill="currentColor"/></svg>',
  buses: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="36" height="24" rx="4"/><path d="M6 24h36"/><path d="M14 18h6M28 18h6"/><circle cx="15" cy="38" r="3.5"/><circle cx="33" cy="38" r="3.5"/><path d="M6 34h5M37 34h5"/></svg>',
  cabs: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32l4-11a4 4 0 014-3h12a4 4 0 014 3l4 11"/><rect x="7" y="32" width="34" height="7" rx="2"/><circle cx="15" cy="40" r="3"/><circle cx="33" cy="40" r="3"/><path d="M19 14h10l1 4H18z"/></svg>',
  tours: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M24 6a13 13 0 0113 8c-4 2-8 3-13 3s-9-1-13-3a13 13 0 0113-8z"/><path d="M24 17v10"/><path d="M17 36h14l-2 6H19z"/><path d="M19 27l5 9 5-9"/></svg>',
  visa: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6h20a2 2 0 012 2v32a2 2 0 01-2 2H14a2 2 0 01-2-2V8a2 2 0 012-2z"/><circle cx="24" cy="20" r="5"/><path d="M19 32h10M16 10h16"/></svg>',
  forex: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="14" width="30" height="20" rx="3" transform="rotate(-8 21 24)"/><circle cx="21" cy="24" r="6"/><path d="M21 20v8M19 22h3a2 2 0 010 4h-2"/></svg>',
  insurance: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 5l14 5v12c0 10-6 17-14 21C16 39 10 32 10 22V10z"/><path d="M24 30V17M18 24h12" transform="rotate(35 24 24)"/></svg>',
  listProperty: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M36 12L12 36M12 12l24 24"/></svg>',
  myBiz: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="12" width="32" height="26" rx="3"/><path d="M18 12V8a2 2 0 012-2h8a2 2 0 012 2v4M24 22v6"/></svg>',
  myTrips: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 12h24v28H12z"/><path d="M18 12V8a2 2 0 012-2h8a2 2 0 012 2v4M12 20h24"/></svg>',
  wishlist: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 39l-2-2C14 30 9 25 9 19a7 7 0 0112-5l3 3 3-3a7 7 0 0112 5c0 6-5 11-13 18l-2 2z"/></svg>'
};
window.GT_CATEGORIES = [
  {id:'flights', label:'Flights'},
  {id:'hotels', label:'Hotels'},
  {id:'villas', label:'Villas & Homestays'},
  {id:'packages', label:'Holiday Packages'},
  {id:'trains', label:'Trains'},
  {id:'buses', label:'Buses'},
  {id:'cabs', label:'Cabs'},
  {id:'tours', label:'Tours & Attractions'},
  {id:'visa', label:'Visa'},
  {id:'forex', label:'Forex Card & Currency'},
  {id:'insurance', label:'Travel Insurance'}
];
