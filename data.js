const centres=['The Avenues','Al Kout','Assima','Al Khiran'];
const experiences=['Racing simulator','Multiplayer gaming'];
const equipment = [
  {
    "id": "mustang-gtd",
    "name": "Mustang GTD racing wheel",
    "category": "Sim racing",
    "price": 109000,
    "description": "A Mustang-inspired steering wheel for a racing simulator cockpit.",
    "images": [
      "moza-ford-mustang-gtd-wheel-1.png.webp",
      "moza-ford-mustang-gtd-wheel-3.png.webp",
      "moza-ford-mustang-gtd-wheel-4.png.webp"
    ]
  },
  {
    "id": "r25-ultra",
    "name": "R25 Ultra wheel base",
    "category": "Sim racing",
    "price": 249000,
    "description": "Explore the wheel base from every angle, from the motor windings to its place behind the wheel.",
    "images": [
      "R25U-Z.png.webp",
      "R25U-B.png.webp",
      "R25U-C.png.webp",
      "R25U-Y.png.webp"
    ]
  },
  {
    "id": "ab6",
    "name": "AB6 flight stick",
    "category": "Flight simulation",
    "price": 89000,
    "description": "A flight stick with grip-mounted controls for a desktop simulation setup.",
    "images": [
      "MOZA_AB6_Flight_Simulator_-2_22a49968-0024-49b7-99e0-0ed4d2147a25.png.webp",
      "MOZA_AB6_Flight_Simulator_-_3_b3773055-1cc9-4907-b6f6-e79fac900c98.png.webp",
      "MOZA_AB6_Flight_Simulator_-_4_0e9a1c06-0d9b-4d9c-8327-9373a3ee1891.png.webp",
      "MOZA_AB6_Flight_Simulator_-_5_c08b5c18-b07b-4d91-9557-d349801325e6.png.webp"
    ]
  },
  {
    "id": "ba1",
    "name": "BA1 yoke base",
    "category": "Flight simulation",
    "price": 129000,
    "description": "A yoke base for a flight simulation rig. Inspect the housing and rear connections in the gallery.",
    "images": [
      "BA1_YOKE_BASE_0ee6a1b8-e700-4e15-98bc-4b0ad404ab2a.png.webp",
      "BA1-YOKE-BASE-1-1_9374cb16-d758-4077-bc85-5d4d68f5ebb4.webp",
      "BA1-YOKE-BASE-2_3f257ed8-5122-47e8-aa9e-349ede68686a.webp",
      "BA1-YOKE-BASE-3_3b9d2f4a-7638-4886-a439-e61ee20224eb.webp"
    ]
  }
];
const hours=Array.from({length:22},(_,i)=>String(11+Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00'));
const key='gamehex.demo.v1';
const day=(offset=0)=>new Date(Date.now()+10800000+offset*86400000).toISOString().slice(0,10);
const stamp=(date,time)=>Date.parse(date+'T'+time+':00+03:00');
const price=(exp,duration)=>exp===experiences[1]?4000:duration===60?9000:5000;
const money=fils=>'KWD '+(fils/1000).toFixed(3);
function stations(branch,exp){return Array.from({length:4},(_,i)=>({id:(exp===experiences[0]?'R':'M')+(i+1),maintenance:branch===centres[0]&&exp===experiences[0]&&i===3}))}
function seed(){
 const records=centres.map((branch,i)=>({id:'GX-DEMO-'+(1001+i),branch,exp:experiences[i%2],date:day(),time:hours[10+i],duration:60,players:1,alias:['Racer A','Player B','Racer C','Player D'][i],ids:[i%2?'M1':'R1'],total:price(experiences[i%2],60),status:'Confirmed'}));
 const now=new Date(Date.now()+10800000-600000);
 records.push({...records[0],id:'GX-DEMO-1005',date:now.toISOString().slice(0,10),time:now.toISOString().slice(11,16),ids:['R2'],status:'In use'});
 return records
}
function records(){const raw=localStorage.getItem(key);if(raw)return JSON.parse(raw);const rows=seed();save(rows);return rows}
function save(rows){localStorage.setItem(key,JSON.stringify(rows))}
function overlaps(row,start,end){const t=stamp(row.date,row.time);return t<end&&t+row.duration*60000>start}
function freeSlots(s,time,rows=records()){
 const start=stamp(s.date,time);
 if(!Number.isFinite(start)||start<=Date.now())return [];
 return stations(s.branch,s.exp).filter(st=>!st.maintenance&&!rows.some(r=>r.branch===s.branch&&r.exp===s.exp&&r.ids.includes(st.id)&&overlaps(r,start,start+s.duration*60000))).map(st=>st.id)
}
