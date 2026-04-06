// ===== STARS =====
(function(){
  const c=document.getElementById('stars');
  for(let i=0;i<180;i++){
    const s=document.createElement('div');
    s.className='star';
    s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*70}%;width:${Math.random()*2+0.5}px;height:${Math.random()*2+0.5}px;animation-delay:${Math.random()*4}s;animation-duration:${2+Math.random()*3}s`;
    c.appendChild(s);
  }
})();

// ===== SCROLL HELPER =====
window.scrollTo=(id)=>{document.getElementById(id).scrollIntoView({behavior:'smooth'})};

// ===== DATE =====
document.getElementById('tdate').value=new Date().toISOString().split('T')[0];

// ===== HELPERS =====
const $=id=>document.getElementById(id);
const fmt=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const pct=(s,w)=>Math.round(s/w*100)+'%';

// ===== STATE =====
let totalSaved=0,totalTrips=0,lastSearchPax=1,currentFrom='',currentTo='';
let flightResults=[],trainResults=[],busResults=[];

// ===== DATA =====
// Indian airports, railway stations & bus stands with codes
const LOCATIONS={
  DEL:{name:'New Delhi',airport:{name:'Indira Gandhi Intl Airport',terminal:'T3, T1D, T2'},railway:{name:'New Delhi Railway Station',code:'NDLS'},bus:{name:'ISBT Kashmere Gate',area:'Kashmere Gate'}},
  BOM:{name:'Mumbai',airport:{name:'Chhatrapati Shivaji Maharaj Intl Airport',terminal:'T2'},railway:{name:'Chhatrapati Shivaji Maharaj Terminus',code:'CSMT'},bus:{name:'Mumbai Central Bus Stand',area:'Mumbai Central'}},
  BLR:{name:'Bengaluru',airport:{name:'Kempegowda Intl Airport',terminal:'T1, T2'},railway:{name:'Krantivira Sangolli Rayanna Station',code:'SBC'},bus:{name:'Majestic Bus Stand (KSRTC)',area:'Majestic'}},
  CCU:{name:'Kolkata',airport:{name:'Netaji Subhas Chandra Bose Intl Airport',terminal:'T2'},railway:{name:'Howrah Junction',code:'HWH'},bus:{name:'Esplanade Bus Terminus',area:'Esplanade'}},
  MAA:{name:'Chennai',airport:{name:'Chennai Intl Airport',terminal:'T1, T3'},railway:{name:'Chennai Central Railway Station',code:'MAS'},bus:{name:'CMBT Bus Stand',area:'Koyambedu'}},
  HYD:{name:'Hyderabad',airport:{name:'Rajiv Gandhi Intl Airport',terminal:'T1'},railway:{name:'Secunderabad Junction',code:'SC'},bus:{name:'Mahatma Gandhi Bus Station',area:'Imlibun'}},
  COK:{name:'Kochi',airport:{name:'Cochin Intl Airport',terminal:'T3'},railway:{name:'Ernakulam Junction',code:'ERS'},bus:{name:'KSRTC Bus Stand Ernakulam',area:'Ernakulam'}},
  PNQ:{name:'Pune',airport:{name:'Pune Airport',terminal:'T1'},railway:{name:'Pune Junction',code:'PUNE'},bus:{name:'Pune Municipal Bus Stand',area:'Swargate'}},
  JAI:{name:'Jaipur',airport:{name:'Jaipur International Airport',terminal:'T2'},railway:{name:'Jaipur Junction',code:'JP'},bus:{name:'Sindhi Camp Bus Stand',area:'Sindhi Camp'}},
  AMD:{name:'Ahmedabad',airport:{name:'Sardar Vallabhbhai Patel Intl Airport',terminal:'T2'},railway:{name:'Ahmedabad Junction',code:'ADI'},bus:{name:'Geeta Mandir Bus Stand',area:'Geeta Mandir'}},
  GOI:{name:'Goa',airport:{name:'Goa International Airport (Dabolim)',terminal:'T1'},railway:{name:'Madgaon Railway Station',code:'MAO'},bus:{name:'Kadamba Bus Terminal',area:'Panaji'}},
  IXL:{name:'Leh',airport:{name:'Kushok Bakula Rimpochhe Airport',terminal:'Main Terminal'},railway:{name:'N/A (No rail connectivity)',code:'—'},bus:{name:'Leh Main Bus Stand',area:'Leh Town'}},
  SXR:{name:'Srinagar',airport:{name:'Sheikh ul-Alam Intl Airport',terminal:'T1'},railway:{name:'Srinagar Railway Station',code:'SRNG'},bus:{name:'JKSRTC Bus Stand',area:'Rambagh'}},
  VNS:{name:'Varanasi',airport:{name:'Lal Bahadur Shastri Intl Airport',terminal:'T2'},railway:{name:'Varanasi Junction',code:'BSB'},bus:{name:'Varanasi Bus Stand',area:'Cantt'}},
  IXZ:{name:'Port Blair',airport:{name:'Veer Savarkar Intl Airport',terminal:'T1'},railway:{name:'N/A (Island — No rail)',code:'—'},bus:{name:'Aberdeen Bus Stand',area:'Port Blair'}},
};

// Flight data
const FLIGHTS={
  'DEL-GOI':[
    {carrier:'IndiGo',flight:'6E-202',depart:'06:10',arrive:'09:05',dur:'2h 55m',price:2299,was:4800,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'SpiceJet',flight:'SG-301',depart:'09:30',arrive:'12:45',dur:'3h 15m',price:2999,was:5500,stops:0,cls:'value',tier:'Value',class_label:'Economy'},
    {carrier:'IndiGo',flight:'6E-890',depart:'22:15',arrive:'01:30+1',dur:'3h 15m',price:1899,was:3800,stops:0,cls:'budget',tier:'Night Saver',class_label:'Economy'},
    {carrier:'Air India',flight:'AI-441',depart:'14:00',arrive:'16:55',dur:'2h 55m',price:5800,was:9000,stops:0,cls:'premium',tier:'Business',class_label:'Business'},
    {carrier:'Vistara',flight:'UK-671',depart:'11:00',arrive:'14:05',dur:'3h 05m',price:4200,was:7200,stops:0,cls:'moderate',tier:'Premium Eco',class_label:'Premium Economy'},
  ],
  'BOM-GOI':[
    {carrier:'IndiGo',flight:'6E-112',depart:'07:00',arrive:'08:05',dur:'1h 05m',price:899,was:2200,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'GoFirst',flight:'G8-201',depart:'12:30',arrive:'13:45',dur:'1h 15m',price:1199,was:2600,stops:0,cls:'budget',tier:'Value',class_label:'Economy'},
    {carrier:'Air India',flight:'AI-910',depart:'18:00',arrive:'19:10',dur:'1h 10m',price:3200,was:5000,stops:0,cls:'premium',tier:'Business',class_label:'Business'},
    {carrier:'Vistara',flight:'UK-881',depart:'08:30',arrive:'09:45',dur:'1h 15m',price:2800,was:4500,stops:0,cls:'moderate',tier:'Premium Eco',class_label:'Premium Economy'},
  ],
  'COK-BOM':[
    {carrier:'IndiGo',flight:'6E-311',depart:'05:50',arrive:'07:50',dur:'2h 00m',price:2199,was:4400,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'SpiceJet',flight:'SG-511',depart:'11:00',arrive:'13:10',dur:'2h 10m',price:2799,was:5000,stops:0,cls:'value',tier:'Value',class_label:'Economy'},
    {carrier:'Air India',flight:'AI-633',depart:'16:30',arrive:'18:40',dur:'2h 10m',price:5500,was:8500,stops:0,cls:'premium',tier:'Business',class_label:'Business'},
  ],
  'BLR-GOI':[
    {carrier:'IndiGo',flight:'6E-511',depart:'06:45',arrive:'07:50',dur:'1h 05m',price:1199,was:2800,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'SpiceJet',flight:'SG-441',depart:'14:20',arrive:'15:30',dur:'1h 10m',price:1599,was:3200,stops:0,cls:'value',tier:'Value',class_label:'Economy'},
    {carrier:'GoFirst',flight:'G8-302',depart:'20:10',arrive:'21:20',dur:'1h 10m',price:2200,was:3800,stops:0,cls:'moderate',tier:'Evening',class_label:'Economy'},
  ],
  'DEL-IXL':[
    {carrier:'IndiGo',flight:'6E-2413',depart:'06:00',arrive:'08:00',dur:'2h 00m',price:4500,was:8000,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'Air India',flight:'AI-445',depart:'08:30',arrive:'10:30',dur:'2h 00m',price:6800,was:11000,stops:0,cls:'premium',tier:'Business',class_label:'Business'},
    {carrier:'SpiceJet',flight:'SG-201',depart:'11:00',arrive:'13:05',dur:'2h 05m',price:5200,was:9200,stops:0,cls:'value',tier:'Value',class_label:'Economy'},
  ],
  default:[
    {carrier:'IndiGo',flight:'6E-100',depart:'06:00',arrive:'09:30',dur:'3h 30m',price:2499,was:5000,stops:0,cls:'budget',tier:'Saver',class_label:'Economy'},
    {carrier:'SpiceJet',flight:'SG-200',depart:'10:30',arrive:'14:15',dur:'3h 45m',price:3299,was:6000,stops:1,cls:'value',tier:'1-Stop Value',class_label:'Economy'},
    {carrier:'Vistara',flight:'UK-400',depart:'13:00',arrive:'16:30',dur:'3h 30m',price:4800,was:8000,stops:0,cls:'moderate',tier:'Premium Eco',class_label:'Premium Economy'},
    {carrier:'Air India',flight:'AI-300',depart:'15:00',arrive:'18:30',dur:'3h 30m',price:7500,was:12000,stops:0,cls:'premium',tier:'Business',class_label:'Business'},
    {carrier:'IndiGo',flight:'6E-410',depart:'23:00',arrive:'02:45+1',dur:'3h 45m',price:1999,was:4200,stops:0,cls:'budget',tier:'Night Saver',class_label:'Economy'},
  ]
};

const TRAINS={
  'DEL-GOI':[
    {carrier:'Rajdhani Express',train:'12431',depart:'11:00',arrive:'10:55+1',dur:'23h 55m',price:1395,was:2800,stops:4,cls:'budget',tier:'AC 2 Tier',class_label:'AC 2T (2A)'},
    {carrier:'Mandovi Express',train:'10104',depart:'07:10',arrive:'18:30+1',dur:'35h 20m',price:680,was:1500,stops:12,cls:'budget',tier:'Sleeper',class_label:'Sleeper (SL)'},
    {carrier:'Goa Express',train:'12779',depart:'15:00',arrive:'07:15+2',dur:'40h 15m',price:545,was:1200,stops:15,cls:'budget',tier:'Sleeper Budget',class_label:'Sleeper (SL)'},
    {carrier:'Vande Bharat',train:'20901',depart:'06:00',arrive:'14:30',dur:'8h 30m',price:1650,was:3000,stops:3,cls:'value',tier:'Chair Car',class_label:'Executive Chair'},
  ],
  'BOM-GOI':[
    {carrier:'Mandovi Express',train:'10103',depart:'07:10',arrive:'14:45',dur:'7h 35m',price:320,was:700,stops:5,cls:'budget',tier:'Sleeper',class_label:'Sleeper (SL)'},
    {carrier:'Tejas Express',train:'22120',depart:'05:00',arrive:'10:30',dur:'5h 30m',price:760,was:1400,stops:2,cls:'value',tier:'Economy',class_label:'Economy Chair'},
    {carrier:'Jan Shatabdi',train:'12051',depart:'05:30',arrive:'11:15',dur:'5h 45m',price:450,was:900,stops:4,cls:'budget',tier:'2S Chair',class_label:'2nd Sitting'},
  ],
  'COK-BOM':[
    {carrier:'Netravati Express',train:'16346',depart:'09:40',arrive:'08:35+1',dur:'22h 55m',price:780,was:1600,stops:8,cls:'budget',tier:'Sleeper',class_label:'Sleeper (SL)'},
    {carrier:'LTT Superfast',train:'12617',depart:'11:30',arrive:'09:00+1',dur:'21h 30m',price:1100,was:2200,stops:6,cls:'value',tier:'AC 3 Tier',class_label:'AC 3T (3A)'},
  ],
  'DEL-IXL':[
    {carrier:'No direct train',train:'—',depart:'—',arrive:'—',dur:'—',price:0,was:0,stops:0,cls:'budget',tier:'N/A',class_label:'No rail to Leh'},
  ],
  default:[
    {carrier:'Rajdhani Express',train:'12951',depart:'16:55',arrive:'10:05+1',dur:'17h 10m',price:1340,was:2800,stops:4,cls:'budget',tier:'AC 2 Tier',class_label:'AC 2T (2A)'},
    {carrier:'Duronto Express',train:'12213',depart:'22:30',arrive:'08:45+1',dur:'10h 15m',price:890,was:1800,stops:1,cls:'value',tier:'AC 3 Tier',class_label:'AC 3T (3A)'},
    {carrier:'Garib Rath',train:'12909',depart:'21:00',arrive:'09:30+1',dur:'12h 30m',price:480,was:1200,stops:6,cls:'budget',tier:'Sleeper Budget',class_label:'Sleeper (SL)'},
    {carrier:'Vande Bharat',train:'22457',depart:'08:00',arrive:'14:00',dur:'6h 00m',price:1650,was:3200,stops:2,cls:'value',tier:'Chair Car',class_label:'Executive Chair'},
  ]
};

const BUSES={
  'BOM-GOI':[
    {carrier:'MSRTC Shivshahi',bus:'MSRTC-101',depart:'22:00',arrive:'07:00+1',dur:'9h 00m',price:580,was:900,stops:0,cls:'budget',tier:'Semi-Luxury',class_label:'Semi-Sleeper AC'},
    {carrier:'RedBus Volvo',bus:'VRL-202',depart:'20:00',arrive:'05:00+1',dur:'9h 00m',price:699,was:1200,stops:0,cls:'value',tier:'Volvo AC',class_label:'Sleeper AC'},
    {carrier:'Paulo Travels',bus:'PT-303',depart:'21:30',arrive:'07:30+1',dur:'10h 00m',price:450,was:800,stops:1,cls:'budget',tier:'Ordinary',class_label:'Non-AC Ordinary'},
    {carrier:'SRS Travels',bus:'SRS-404',depart:'21:00',arrive:'07:00+1',dur:'10h 00m',price:1100,was:1800,stops:0,cls:'moderate',tier:'Luxury Sleeper',class_label:'Luxury AC Sleeper'},
  ],
  'BLR-GOI':[
    {carrier:'KSRTC Airavat',bus:'KSRTC-501',depart:'21:30',arrive:'09:00+1',dur:'11h 30m',price:699,was:1300,stops:1,cls:'budget',tier:'Club Class',class_label:'Semi-Sleeper AC'},
    {carrier:'VRL Travels',bus:'VRL-602',depart:'20:00',arrive:'08:00+1',dur:'12h 00m',price:850,was:1600,stops:0,cls:'value',tier:'Volvo AC',class_label:'Sleeper AC'},
    {carrier:'SRS Travels',bus:'SRS-703',depart:'19:30',arrive:'07:30+1',dur:'12h 00m',price:1200,was:2000,stops:0,cls:'moderate',tier:'Luxury Sleeper',class_label:'Luxury AC Sleeper'},
  ],
  'DEL-GOI':[
    {carrier:'HRTC Volvo',bus:'HRTC-801',depart:'16:00',arrive:'10:00+1',dur:'18h 00m',price:1200,was:2200,stops:3,cls:'budget',tier:'Volvo AC',class_label:'Semi-Sleeper AC'},
    {carrier:'RedBus Scania',bus:'RB-902',depart:'17:00',arrive:'12:00+1',dur:'19h 00m',price:1500,was:2800,stops:2,cls:'value',tier:'Scania',class_label:'Sleeper AC'},
  ],
  default:[
    {carrier:'MSRTC Shivshahi',bus:'MSRTC-001',depart:'21:00',arrive:'07:00+1',dur:'10h 00m',price:399,was:800,stops:0,cls:'budget',tier:'Ordinary AC',class_label:'Semi-Sleeper AC'},
    {carrier:'KSRTC Airavat',bus:'KSRTC-002',depart:'22:30',arrive:'09:30+1',dur:'11h 00m',price:599,was:1100,stops:1,cls:'value',tier:'Club Class',class_label:'Semi-Sleeper AC'},
    {carrier:'SRS Travels',bus:'SRS-003',depart:'20:00',arrive:'08:00+1',dur:'12h 00m',price:749,was:1400,stops:2,cls:'moderate',tier:'Sleeper',class_label:'Sleeper Non-AC'},
    {carrier:'VRL Volvo',bus:'VRL-004',depart:'19:30',arrive:'07:30+1',dur:'12h 00m',price:1099,was:1800,stops:0,cls:'moderate',tier:'Luxury Sleeper',class_label:'Luxury AC Sleeper'},
  ]
};

function getKey(from,to){return from+'-'+to}

// ===== SEARCH =====
document.getElementById('search-btn').addEventListener('click',searchAll);
document.getElementById('budget-slider').addEventListener('input',e=>$('budget-display').textContent=fmt(+e.target.value));
$('modal-close-btn').addEventListener('click',closeModal);
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});

function searchAll(){
  const fromCode=$('from').value;
  const toCode=$('to').value;
  const budget=+$('budget-slider').value;
  const pax=+$('pax').value;
  lastSearchPax=pax;
  if(fromCode===toCode){alert('Origin and destination must be different!');return;}
  const fromLoc=LOCATIONS[fromCode];
  const toLoc=LOCATIONS[toCode];
  currentFrom=fromLoc.name; currentTo=toLoc.name;
  const key=getKey(fromCode,toCode);

  flightResults=(FLIGHTS[key]||FLIGHTS.default).map(t=>({...t,mode:'flight',fromLoc,toLoc}));
  trainResults=(TRAINS[key]||TRAINS.default).filter(t=>t.price>0).map(t=>({...t,mode:'train',fromLoc,toLoc}));
  busResults=(BUSES[key]||BUSES.default).map(t=>({...t,mode:'bus',fromLoc,toLoc}));

  const allResults=[...flightResults,...trainResults,...busResults];
  const cheapestFlight=flightResults.reduce((a,b)=>a.price<b.price?a:b,{price:Infinity});
  const cheapestTrain=trainResults.reduce((a,b)=>a.price<b.price?a:b,{price:Infinity});
  const cheapestBus=busResults.reduce((a,b)=>a.price<b.price?a:b,{price:Infinity});
  const maxSave=Math.max(...allResults.map(r=>r.was-r.price));
  const maxSaveItem=allResults.find(r=>r.was-r.price===maxSave);

  // Stats
  $('st-total').textContent=allResults.length;
  $('st-flight').textContent=cheapestFlight.price<Infinity?fmt(cheapestFlight.price):'—';
  $('st-train').textContent=cheapestTrain.price<Infinity?fmt(cheapestTrain.price):'—';
  $('st-bus').textContent=cheapestBus.price<Infinity?fmt(cheapestBus.price):'—';
  $('st-save').textContent=fmt(maxSave);
  $('st-save-sub').textContent='save '+pct(maxSave,maxSaveItem.was)+' vs standard';
  $('stats-row').style.display='grid';

  // Savings banner
  $('sav-title').textContent=fromLoc.name+' → '+toLoc.name+' — '+allResults.length+' options found';
  $('sav-sub').textContent='For '+pax+' passenger'+(pax>1?'s':'')+', booking smart vs standard pricing';
  $('sav-amount').textContent=fmt(maxSave*pax);
  $('sav-pct').textContent=pct(maxSave,maxSaveItem.was)+' OFF · '+maxSaveItem.carrier;
  $('savings-banner').style.display='flex';

  $('initial-empty').style.display='none';

  renderSection('flight',flightResults,budget,pax,fromLoc,toLoc);
  renderSection('train',trainResults,budget,pax,fromLoc,toLoc);
  renderSection('bus',busResults,budget,pax,fromLoc,toLoc);

  setTimeout(()=>document.getElementById('results-section').scrollIntoView({behavior:'smooth'}),100);
}

function renderSection(mode,results,budget,pax,fromLoc,toLoc){
  const sec=$('section-'+mode);
  const grid=$(mode+'-grid');
  const countEl=$(mode+'-count');
  const bestPrice=$(mode+'-best-price');
  const bestSave=$(mode+'-best-save');
  sec.style.display='block';
  grid.innerHTML='';

  if(!results||results.length===0){
    grid.innerHTML='<div class="empty-state"><span class="empty-icon">🚫</span><div class="empty-text">No '+mode+' options for this route</div></div>';
    return;
  }

  countEl.textContent=results.length+' option'+(results.length>1?'s':'');
  const cheapest=results.reduce((a,b)=>a.price<b.price?a:b);
  const cheapSave=cheapest.was-cheapest.price;
  bestPrice.textContent=fmt(cheapest.price);
  bestSave.textContent='Saves '+fmt(cheapSave)+' ('+pct(cheapSave,cheapest.was)+' off)';

  const modeKey={flight:'airport',train:'railway',bus:'bus'};
  const stKey=modeKey[mode];

  results.forEach((t,i)=>{
    const overBudget=t.price>budget;
    const saving=t.was-t.price;
    const savPct=Math.round(saving/t.was*100);
    const tierBadge={budget:'badge-green',value:'badge-teal',moderate:'badge-amber',premium:'badge-blue'}[t.cls]||'badge-green';
    const meterCls=savPct>=40?'meter-green':savPct>=25?'meter-teal':'meter-amber';
    const fromStation=fromLoc[stKey]?fromLoc[stKey]:{name:'N/A',terminal:'—',code:'—',area:'—'};
    const toStation=toLoc[stKey]?toLoc[stKey]:{name:'N/A',terminal:'—',code:'—',area:'—'};
    const fromCode=fromLoc[stKey]?fromLoc[stKey].code||fromLoc[stKey].area:'—';
    const toCode2=toLoc[stKey]?toLoc[stKey].code||toLoc[stKey].area:'—';
    const vehicleLabel=t.flight||t.train||t.bus||'';
    const div=document.createElement('div');
    div.className='trip-card cls-'+t.cls+(overBudget?' over-budget':'');
    div.innerHTML=`
      <div class="card-top">
        <span class="badge ${tierBadge}">${t.tier}</span>
        <span class="badge ${overBudget?'badge-red':'badge-green'}">${overBudget?'OVER BUDGET':'✓ IN BUDGET'}</span>
      </div>
      <div class="card-carrier">${t.carrier} · <span style="color:var(--text3)">${vehicleLabel}</span> · <span style="color:var(--text3)">${t.class_label}</span></div>
      <div class="card-route-row">
        <div class="card-city">
          <div class="card-city-code">${fromLoc.name.substring(0,3).toUpperCase()}</div>
          <div class="card-city-name">${fromLoc.name}</div>
          <div class="card-city-station">${fromStation.name.substring(0,32)}</div>
        </div>
        <div class="card-mid">
          <div class="card-dur">${t.dur}</div>
          <div class="card-line"></div>
          <div class="card-stops">${t.stops===0?'Direct':t.stops+' stop'+(t.stops>1?'s':'')}</div>
        </div>
        <div class="card-city" style="text-align:right">
          <div class="card-city-code">${toLoc.name.substring(0,3).toUpperCase()}</div>
          <div class="card-city-name">${toLoc.name}</div>
          <div class="card-city-station">${toStation.name.substring(0,32)}</div>
        </div>
      </div>
      <div class="card-times"><span>${t.depart}</span><span>${t.arrive}</span></div>
      <div class="card-details">
        <span class="card-detail">📍 From: ${fromStation.terminal||fromStation.area||fromCode}</span>
        <span class="card-detail">📍 To: ${toStation.terminal||toStation.area||toCode2}</span>
        ${mode==='flight'?`<span class="card-detail">🛫 ${fromStation.name.split(' ').slice(0,3).join(' ')}</span>`:''}
        ${mode==='train'?`<span class="card-detail">🚉 ${fromStation.code||'—'} → ${toStation.code||'—'}</span>`:''}
        ${mode==='bus'?`<span class="card-detail">🚌 ${fromStation.area||'—'} → ${toStation.area||'—'}</span>`:''}
      </div>
      <div class="card-footer">
        <div class="card-price-block">
          <div class="was">${fmt(t.was)}</div>
          <div class="price">${fmt(t.price)}</div>
          <div class="saved">SAVE ${fmt(saving)} · ${savPct}% off</div>
          ${pax>1?`<div class="total">Total ${pax} pax: ${fmt(t.price*pax)} · saves ${fmt(saving*pax)}</div>`:''}
          <div class="card-meter"><div class="card-meter-fill ${meterCls}" style="width:${savPct}%"></div></div>
        </div>
        <button class="book-btn${overBudget?' secondary':''}" data-idx="${i}" data-mode="${mode}">${overBudget?'View →':'BOOK →'}</button>
      </div>
    `;
    div.querySelector('.book-btn').addEventListener('click',e=>{e.stopPropagation();openBooking(mode,i)});
    div.addEventListener('click',()=>showRoute(div,t,mode,fromLoc,toLoc));
    grid.appendChild(div);
  });
}

function showRoute(card,t,mode,fromLoc,toLoc){
  document.querySelectorAll('.trip-card').forEach(c=>c.classList.remove('selected'));
  card.classList.add('selected');
  const modeKey={flight:'airport',train:'railway',bus:'bus'};
  const stKey=modeKey[mode];
  const fromSt=fromLoc[stKey]||{};
  const toSt=toLoc[stKey]||{};
  const rs=$('route-steps');
  rs.innerHTML=`
    <div class="route-node active">
      <div class="route-node-code">${fromLoc.name.substring(0,3).toUpperCase()}</div>
      <div class="route-node-name">${fromLoc.name}</div>
      <div class="route-node-terminal">${fromSt.name||''}</div>
      <div class="route-node-time">${t.depart}</div>
    </div>
    <div class="route-conn">
      <div class="route-conn-line"></div>
      <div class="route-conn-info">${t.dur}</div>
      <div class="route-conn-info">${t.stops===0?'Direct':t.stops+' stop'}</div>
      <div class="route-conn-line"></div>
    </div>
    <div class="route-node">
      <div class="route-node-code">${toLoc.name.substring(0,3).toUpperCase()}</div>
      <div class="route-node-name">${toLoc.name}</div>
      <div class="route-node-terminal">${toSt.name||''}</div>
      <div class="route-node-time">${t.arrive}</div>
    </div>
  `;
  $('route-viz').style.display='block';
  $('route-viz').scrollIntoView({behavior:'smooth',block:'nearest'});
}

function openBooking(mode,idx){
  const modeMap={flight:flightResults,train:trainResults,bus:busResults};
  const t=modeMap[mode][idx];
  const pax=lastSearchPax;
  const saving=(t.was-t.price)*pax;
  const date=$('tdate').value;
  const modeKey={flight:'airport',train:'railway',bus:'bus'};
  const stKey=modeKey[mode];
  const fromSt=t.fromLoc[stKey]||{};
  const toSt=t.toLoc[stKey]||{};
  $('modal-title').textContent='Booking Confirmation';
  $('modal-body').innerHTML=`
    <div class="modal-save-box">
      <div class="tag">You Save On This Booking</div>
      <div class="amount">${fmt(saving)}</div>
      <div class="sub">vs. standard price of ${fmt(t.was*pax)} · ${Math.round((t.was-t.price)/t.was*100)}% off</div>
    </div>
    <div class="booking-row"><span class="booking-key">Route</span><span class="booking-val">${t.fromLoc.name} → ${t.toLoc.name}</span></div>
    <div class="booking-row"><span class="booking-key">Mode</span><span class="booking-val">${mode.charAt(0).toUpperCase()+mode.slice(1)}</span></div>
    <div class="booking-row"><span class="booking-key">Carrier</span><span class="booking-val">${t.carrier} (${t.flight||t.train||t.bus})</span></div>
    <div class="booking-row"><span class="booking-key">Class</span><span class="booking-val">${t.class_label}</span></div>
    <div class="booking-row"><span class="booking-key">Departure</span><span class="booking-val">${t.depart} · ${date}</span></div>
    <div class="booking-row"><span class="booking-key">Arrival</span><span class="booking-val">${t.arrive}</span></div>
    <div class="booking-row"><span class="booking-key">Duration</span><span class="booking-val">${t.dur}</span></div>
    <div class="booking-row"><span class="booking-key">From Terminal</span><span class="booking-val">${fromSt.name||'—'}</span></div>
    <div class="booking-row"><span class="booking-key">To Terminal</span><span class="booking-val">${toSt.name||'—'}</span></div>
    <div class="booking-row"><span class="booking-key">Passengers</span><span class="booking-val">${pax} Adult(s)</span></div>
    <div class="booking-row"><span class="booking-key">Price per person</span><span class="booking-val">${fmt(t.price)}</span></div>
    <div class="booking-row"><span class="booking-key" style="font-weight:700;color:var(--text)">Total Payable</span><span class="booking-val" style="color:var(--green);font-size:18px">${fmt(t.price*pax)}</span></div>
    <button class="confirm-btn" id="conf-btn">✓ CONFIRM & BOOK — ${fmt(t.price*pax)}</button>
  `;
  $('conf-btn').addEventListener('click',()=>confirmBooking(saving,pax));
  $('modal').classList.add('open');
}

function confirmBooking(saving,pax){
  totalSaved+=saving;
  totalTrips++;
  $('g-trips').textContent=totalTrips;
  $('g-saved').textContent=fmt(totalSaved);
  $('modal-body').innerHTML=`
    <div class="confirmed-wrap">
      <span class="confirmed-icon">🎉</span>
      <div class="confirmed-title">Booking Confirmed!</div>
      <div class="confirmed-sub">Your ticket is confirmed. A confirmation will be sent<br>to your registered email & mobile number.</div>
      <div class="modal-save-box">
        <div class="tag">Your Cumulative Savings</div>
        <div class="amount">${fmt(totalSaved)}</div>
        <div class="sub">across ${totalTrips} booking(s) on TripWise · The mountains are yours!</div>
      </div>
      <button style="background:var(--green);color:#000;border:none;border-radius:10px;padding:12px 28px;font-weight:700;font-size:13px;cursor:pointer;margin-top:16px;font-family:'Unbounded',sans-serif" onclick="closeModal()">Find More Trips ↗</button>
    </div>
  `;
}

function closeModal(){$('modal').classList.remove('open')}

// ===== BUDGET CALC =====
function calcBudget(){
  const total=+$('total-budget').value||0;
  const hotel=+$('hotel-budget').value||0;
  const nights=+$('nights').value||1;
  const food=+$('food-budget').value||0;
  const activity=+$('activity-budget').value||0;
  const local=+$('local-budget').value||0;
  const pax=lastSearchPax||1;

  const cheapestTravel=Math.min(...[...flightResults,...trainResults,...busResults].filter(r=>r.price>0).map(r=>r.price));
  const travelCost=isFinite(cheapestTravel)?cheapestTravel*pax:0;
  const hotelCost=hotel*nights;
  const foodCost=food*(nights+1);
  const activityCost=activity;
  const localCost=local*(nights+1);
  const totalCost=travelCost+hotelCost+foodCost+activityCost+localCost;
  const remaining=total-totalCost;
  const spentPct=Math.min(100,Math.round(totalCost/total*100));
  const perDay=Math.round(totalCost/(nights+1));

  $('b-total').textContent=fmt(totalCost);
  $('b-total-sub').textContent=spentPct+'% of your total budget';
  $('b-pct').textContent=spentPct+'%';
  const fill=$('b-fill');
  fill.style.width=spentPct+'%';
  fill.className='budget-bar-fill '+(spentPct>90?'fill-red':spentPct>70?'fill-amber':'fill-green');
  $('b-remaining').textContent=fmt(Math.abs(remaining));
  $('b-remaining').style.color=remaining>=0?'var(--green)':'var(--red)';
  $('b-remaining-sub').textContent=remaining>=0?'Left over after trip':'OVER BUDGET by this amount';
  $('b-perday').textContent=fmt(perDay);
  $('b-perday-sub').textContent='average per day over '+(nights+1)+' days';

  const rows=[
    {cat:'✈ Travel (cheapest found)',calc:isFinite(cheapestTravel)?`${fmt(cheapestTravel)} × ${pax} pax`:'Not searched yet',amt:travelCost},
    {cat:'🏨 Accommodation',calc:`${fmt(hotel)} × ${nights} nights`,amt:hotelCost},
    {cat:'🍽 Food & Dining',calc:`${fmt(food)} × ${nights+1} days`,amt:foodCost},
    {cat:'🎯 Activities & Sightseeing',calc:'Fixed budget',amt:activityCost},
    {cat:'🛺 Local Transport',calc:`${fmt(local)} × ${nights+1} days`,amt:localCost},
    {cat:'💰 TOTAL',calc:'',amt:totalCost},
  ];
  const tbody=$('breakdown-body');
  tbody.innerHTML='';
  rows.forEach((r,i)=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td style="${i===rows.length-1?'font-weight:700;color:var(--text);border-top:1px solid var(--border2)':''}">${r.cat}</td><td style="color:var(--text3)">${r.calc}</td><td style="${i===rows.length-1?'font-size:16px;font-weight:700':''}">${r.amt>0?fmt(r.amt):'₹0'}</td>`;
    tbody.appendChild(tr);
  });
  $('budget-results').style.display='block';
}