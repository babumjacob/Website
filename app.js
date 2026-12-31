document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const item = params.get("item");
  const select = document.getElementById("sel");
  if (item && select) {
    const match = Array.from(select.options).find(
      (opt) => opt.textContent.trim().toLowerCase() === item.trim().toLowerCase()
    );
    if (match) {
      select.value = match.value;
    }
  }
});

(function(){
  var labels={garden:"Garden and outdoor",party:"Party and music",home:"Home and indoor"};
  var order=["garden","party","home"];
  var cards=[].slice.call(document.querySelectorAll("#grid .card"));
  var box=document.getElementById("filters");
  var present=order.filter(function(c){return cards.some(function(k){return k.dataset.c===c;});});

  function show(cat){
    cards.forEach(function(k){k.classList.toggle("hide",cat!=="all"&&k.dataset.c!==cat);});
    if(box){
      [].forEach.call(box.querySelectorAll("button"),function(b){b.setAttribute("aria-pressed",String(b.dataset.f===cat));});
    }
  }

  if(box && present.length>1){
    [["all","All"]].concat(present.map(function(c){return [c,labels[c]];})).forEach(function(p){
      var b=document.createElement("button");
      b.type="button";
      b.dataset.f=p[0];
      b.textContent=p[1];
      b.addEventListener("click",function(){show(p[0]);});
      box.appendChild(b);
    });
    show("all");
  }

  var sel=document.getElementById("sel");
  [].forEach.call(document.querySelectorAll("a.book"),function(a){
    a.addEventListener("click",function(){
      if(!sel || !a.dataset.item) return;
      var n=a.dataset.item.replace(/&amp;/g,"&");
      for(var i=0;i<sel.options.length;i++){
        if(sel.options[i].text===n){sel.selectedIndex=i;break;}
      }
    });
  });

  var d1=document.getElementById("d1"),d2=document.getElementById("d2");
  function iso(d){var m=d.getMonth()+1,day=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(day<10?"0":"")+day;}
  var today=iso(new Date());
  if(d1){
    d1.min=today;
    d1.addEventListener("change",function(){
      if(d2){
        d2.min=d1.value||today;
        if(d2.value && d2.value<d1.value){d2.value=d1.value;}
      }
    });
  }
  if(d2){d2.min=today;}

  var yr=document.getElementById("yr");
  if(yr){yr.textContent=new Date().getFullYear();}
})();

document.querySelectorAll('.card .rates').forEach(rateBox => {
  rateBox.title = 'Click to book this item';
  rateBox.addEventListener('click', () => {
    const card = rateBox.closest('.card');
    if(!card) return;
    const bookBtn = card.querySelector('.book');
    if (bookBtn) bookBtn.click();
  });
});

// Rates single source of truth: /rates.json (static HTML is the offline fallback).
(function(){
  function unitLabel(u){ return u==="day" ? "Full day" : u; }
  function money(v){ return "$" + (Number(v)%1===0 ? String(Number(v)) : Number(v).toFixed(2)); }
  fetch("rates.json", {cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(data){
    (data.items||[]).forEach(function(it){
      var card=document.getElementById(it.id);
      if(card){
        var box=card.querySelector(".rates");
        if(box){
          var html="<span><small>"+unitLabel(it.unit)+"</small><b>"+money(it.rate)+"</b></span>";
          if(it.unit==="day") html+="<span><small>7 days</small><b>"+money(it.rate*5)+"</b></span>";
          if(it.id==="meta-quest-3s") html+="<span><small>Bond</small><b>"+money(it.bond||0)+"</b></span>";
          box.innerHTML=html;
        }
      }
      var offer=document.querySelector('[data-offer-rate="'+it.id+'"]');
      if(offer){
        offer.textContent=money(it.rate)+"/"+(it.unit==="day"?"day":it.unit)+((it.bond||0)===0 && it.id==="meta-quest-3s" ? " · no bond" : "");
      }
      var sel=document.getElementById("sel");
      if(sel){
        for(var i=0;i<sel.options.length;i++){
          var t=sel.options[i].text;
          if(t===it.name || t.indexOf(it.name+" (")===0){
            var suffix=" ("+money(it.rate)+" / "+(it.unit==="day"?"day":it.unit)+((it.bond||0)>0 && it.id==="meta-quest-3s" ? ", "+money(it.bond)+" bond" : (it.id==="meta-quest-3s" ? ", no bond" : ""))+")";
            // Only rewrite options that already carry a price (book page); index select has plain names.
            if(t.indexOf("($")>=0) sel.options[i].text=it.name+suffix;
          }
        }
      }
    });
  }).catch(function(){ /* keep static fallback rates */ });
})();

// Date-aware Special Offer box (Pacific/Auckland). Prices always come from
// rates.json; special days only change the headline and which listed items
// are featured -- no invented prices or discounts.
(function(){
  var FALLBACK={
    "stihl-fsa-110-r-line-trimmer":{name:"STIHL FSA 110 R Battery Line Trimmer",rate:35,unit:"day",bond:54},
    "meta-quest-3s":{name:"Meta Quest 3S VR Headset",rate:30,unit:"day",bond:0},
    "stihl-rma-448-3-pv-lawn-mower":{name:"STIHL RMA 448.3 PV Lawn Mower",rate:45,unit:"day",bond:0},
    "mi-portable-bluetooth-speaker":{name:"Mi Portable Bluetooth Speaker",rate:10,unit:"day",bond:0},
    "outdoor-table-and-2-chairs":{name:"Outdoor Table and 2 Chairs",rate:10,unit:"day",bond:0},
    "over-ear-headphones":{name:"Over-Ear Headphones",rate:20,unit:"day",bond:0},
    "bissell-proheat-2x-revolution-carpet-cleaner":{name:"Bissell ProHeat 2X Revolution Carpet & Upholstery Cleaner",rate:35,unit:"6 hours",bond:65},
    "bissell-powerforce-helix-vacuum":{name:"Bissell PowerForce Helix Vacuum",rate:15,unit:"day",bond:50},
    "garden-hose-reel":{name:"Garden Hose Reel",rate:10,unit:"day",bond:40},
    "garden-rake":{name:"Garden Rake",rate:4,unit:"day",bond:0},
    "snapper-18v-cordless-chainsaw":{name:"Snapper 18V Cordless Chainsaw",rate:35,unit:"day",bond:0}
  };
  var MATARIKI={2026:"07-10",2027:"06-25",2028:"07-14",2029:"07-06",2030:"06-21"};
  function nthWeekday(year,month,weekday,n){ // month 1-12, weekday 0=Sun
    var d=new Date(Date.UTC(year,month-1,1));
    var offset=(weekday-d.getUTCDay()+7)%7;
    return 1+offset+(n-1)*7;
  }
  function specialDay(y,m,d){
    var md=(m<10?"0":"")+m+"-"+(d<10?"0":"")+d;
    var open="Open every day 9am–5pm in Pahiatua.";
    var days={
      "12-25":{title:"Christmas Special",note:"Merry Christmas! Open Christmas Day 9am–5pm in Pahiatua.",picks:["stihl-fsa-110-r-line-trimmer","meta-quest-3s"]},
      "12-26":{title:"Boxing Day Picks",note:"Open Boxing Day 9am–5pm in Pahiatua.",picks:["stihl-rma-448-3-pv-lawn-mower","stihl-fsa-110-r-line-trimmer"]},
      "12-31":{title:"New Year's Eve Picks",note:open,picks:["mi-portable-bluetooth-speaker","meta-quest-3s"]},
      "01-01":{title:"New Year's Day Picks",note:"Happy New Year! "+open,picks:["mi-portable-bluetooth-speaker","outdoor-table-and-2-chairs"]},
      "01-02":{title:"New Year Holiday Picks",note:open,picks:["outdoor-table-and-2-chairs","mi-portable-bluetooth-speaker"]},
      "02-06":{title:"Waitangi Day Picks",note:open,picks:["outdoor-table-and-2-chairs","mi-portable-bluetooth-speaker"]},
      "02-14":{title:"Valentine's Day Picks",note:open,picks:["mi-portable-bluetooth-speaker","over-ear-headphones"]},
      "03-08":{title:"International Women's Day Picks",note:open,picks:["meta-quest-3s","mi-portable-bluetooth-speaker"]},
      "03-17":{title:"St Patrick's Day Picks",note:open,picks:["outdoor-table-and-2-chairs","mi-portable-bluetooth-speaker"]},
      "04-22":{title:"Earth Day Garden Picks",note:open,picks:["garden-hose-reel","garden-rake"]},
      "04-25":{title:"ANZAC Day",note:"Lest we forget. "+open,picks:["stihl-rma-448-3-pv-lawn-mower","stihl-fsa-110-r-line-trimmer"]},
      "06-05":{title:"World Environment Day Picks",note:open,picks:["garden-hose-reel","garden-rake"]},
      "10-31":{title:"Halloween Picks",note:open,picks:["meta-quest-3s","mi-portable-bluetooth-speaker"]},
      "11-19":{title:"International Men's Day Picks",note:open,picks:["stihl-rma-448-3-pv-lawn-mower","meta-quest-3s"]}
    };
    if(days[md]) return days[md];
    if(m===5 && d===nthWeekday(y,5,0,2)) return {title:"Mother's Day Picks",note:open,picks:["bissell-proheat-2x-revolution-carpet-cleaner","bissell-powerforce-helix-vacuum"]};
    if(m===6 && d===nthWeekday(y,6,1,1)) return {title:"King's Birthday Picks",note:open,picks:["stihl-rma-448-3-pv-lawn-mower","outdoor-table-and-2-chairs"]};
    if(MATARIKI[y]===md) return {title:"Matariki Picks",note:"Mānawatia a Matariki. "+open,picks:["mi-portable-bluetooth-speaker","outdoor-table-and-2-chairs"]};
    if(m===9 && d===nthWeekday(y,9,0,1)) return {title:"Father's Day Picks",note:open,picks:["stihl-rma-448-3-pv-lawn-mower","snapper-18v-cordless-chainsaw"]};
    return null;
  }
  function dayOfYear(y,m,d){ return Math.floor((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/86400000); }
  function offerFor(y,m,d,items){
    var sp=specialDay(y,m,d);
    if(sp) return sp;
    var ids=items&&items.length?items.map(function(i){return i.id;}):Object.keys(FALLBACK);
    var start=(dayOfYear(y,m,d)-1)%ids.length;
    return {title:"Today's Hire Picks",note:"Open every day 9am–5pm in Pahiatua.",picks:[ids[start],ids[(start+1)%ids.length]]};
  }
  function nzToday(){
    var parts=new Intl.DateTimeFormat("en-NZ",{timeZone:"Pacific/Auckland",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    var o={}; parts.forEach(function(p){o[p.type]=Number(p.value);});
    return o;
  }
  function money(v){ return "$"+(Number(v)%1===0?String(Number(v)):Number(v).toFixed(2)); }
  function render(items){
    var box=document.getElementById("offer-box"); if(!box) return;
    var t=nzToday(), offer=offerFor(t.year,t.month,t.day,items);
    var byId={}; (items||[]).forEach(function(i){byId[i.id]=i;});
    document.getElementById("offer-title").textContent=offer.title;
    document.getElementById("offer-note").textContent=offer.note;
    box.setAttribute("aria-label",offer.title+" special offer");
    var ul=document.getElementById("offer-items"); ul.innerHTML="";
    offer.picks.forEach(function(id){
      var it=byId[id]||FALLBACK[id]; if(!it) return;
      var li=document.createElement("li");
      var name=document.createElement("span"); name.textContent=it.name;
      var price=document.createElement("b");
      price.textContent=money(it.rate)+"/"+(it.unit==="day"?"day":it.unit)+((it.bond||0)===0&&id==="meta-quest-3s"?" · no bond":"");
      li.appendChild(name); li.appendChild(price); ul.appendChild(li);
    });
  }
  window.CompleteHireOffer={specialDay:specialDay,offerFor:offerFor,nthWeekday:nthWeekday,render:render};
  render(null);
  fetch("rates.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
    .then(function(data){render(data.items||[]);}).catch(function(){});
})();

// Hero offer carousel: special-day offer, Hire Club, bundles.
(function(){
  var box=document.getElementById("offer-box"); if(!box) return;
  var slides=[].slice.call(box.querySelectorAll("[data-slide]"));
  var dots=[].slice.call(box.querySelectorAll("[data-dot]"));
  if(slides.length<2) return;
  var i=0,timer=null;
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(n){
    i=(n+slides.length)%slides.length;
    slides.forEach(function(sl,k){
      var on=k===i;
      sl.classList.toggle("is-active",on);
      sl.setAttribute("aria-hidden",String(!on));
      [].forEach.call(sl.querySelectorAll("a,button"),function(el){
        if(on){el.removeAttribute("tabindex");}else{el.setAttribute("tabindex","-1");}
      });
    });
    dots.forEach(function(d,k){d.classList.toggle("is-active",k===i);});
  }
  function stop(){ if(timer){clearInterval(timer);timer=null;} }
  function start(){ if(reduced||timer) return; timer=setInterval(function(){show(i+1);},5500); }
  dots.forEach(function(d){ d.addEventListener("click",function(){ show(Number(d.dataset.dot)); stop(); start(); }); });
  box.addEventListener("mouseenter",stop);
  box.addEventListener("mouseleave",start);
  box.addEventListener("focusin",stop);
  box.addEventListener("focusout",function(e){ if(!box.contains(e.relatedTarget)) start(); });
  var startX=null;
  box.addEventListener("touchstart",function(e){startX=e.touches[0].clientX;stop();},{passive:true});
  box.addEventListener("touchend",function(e){
    if(startX===null) return;
    var dx=e.changedTouches[0].clientX-startX; startX=null;
    if(Math.abs(dx)>40) show(i+(dx<0?1:-1));
    start();
  },{passive:true});
  document.addEventListener("visibilitychange",function(){ document.hidden?stop():start(); });
  show(0); start();
})();

// Live availability badges from the Complete Hire app. If the feed is
// unavailable for any reason, the page simply shows no badges or note.
(function(){
  var ENDPOINT="https://completehire.hirepahiatua.workers.dev/availability.json";
  var ALIASES={
    "bissell-proheat-2x-revolution-carpet-cleaner":["carpet cleaner"],
    "stihl-rma-448-3-pv-lawn-mower":["mower","lawn mower"],
    "stihl-fsa-110-r-line-trimmer":["weed eater","line trimmer","trimmer"],
    "garden-hose-reel":["kiwi garden hose reel cart set","hose reel cart set","hose reel"],
    "snapper-18v-cordless-chainsaw":["chainsaw"],
    "meta-quest-3s":["meta quest 3s","meta quest","quest"],
    "bissell-powerforce-helix-vacuum":["bissell upright vacuum","upright vacuum","vacuum"],
    "over-ear-headphones":["headphones"],
    "mako-36v-cordless-screwdriver-kit":["screwdriver"],
    "mi-portable-bluetooth-speaker":["mi bluetooth speaker","bluetooth speaker","speaker"],
    "step-ladder-3-step":["3 step ladder","step ladder","ladder"],
    "outdoor-table-and-2-chairs":["outdoor table and 2 chairs","outdoor table","table and chairs"],
    "petrol-can-with-spout":["petrol can"],
    "garden-rake":["garden rake","rake"],
    "drain-spade":["drain spade","spade"],
    "yellow-square-mouth-shovel":["shovels","shovel"]
  };

  function normalize(value){
    return String(value||"")
      .toLowerCase()
      .replace(/&/g," and ")
      .replace(/[^a-z0-9]+/g," ")
      .trim()
      .replace(/\s+/g," ");
  }

  function entriesFrom(data){
    var list=null;
    if(Array.isArray(data)) list=data;
    else if(data&&typeof data==="object"){
      ["items","equipment","availability","data","results"].some(function(key){
        if(Array.isArray(data[key])){ list=data[key]; return true; }
        return false;
      });
      if(!list){
        list=Object.keys(data).map(function(name){
          var value=data[name];
          if(value&&typeof value==="object"&&!Array.isArray(value)){
            var entry={}; Object.keys(value).forEach(function(k){entry[k]=value[k];});
            if(!entry.name) entry.name=name;
            return entry;
          }
          return {name:name,available:value};
        });
      }
    }
    return (list||[]).map(function(entry){
      if(typeof entry==="string") return {name:entry,available:true};
      return entry&&typeof entry==="object"?entry:null;
    }).filter(function(entry){
      return entry&&normalize(entry.name||entry.item||entry.equipment||entry.title);
    });
  }

  function entryName(entry){
    return normalize(entry.name||entry.item||entry.equipment||entry.title);
  }

  function matchScore(card,entry){
    var name=entryName(entry);
    if(!name) return 0;
    var heading=card.querySelector("h3");
    var candidates=[heading?heading.textContent:"",card.id.replace(/-/g," ")]
      .concat(ALIASES[card.id]||[])
      .map(normalize)
      .filter(Boolean);
    var best=0;
    candidates.forEach(function(candidate){
      if(candidate===name) best=Math.max(best,100);
      else if(candidate.indexOf(name)>=0||name.indexOf(candidate)>=0){
        // Prefer longer, more specific fuzzy-contains matches.
        best=Math.max(best,60+Math.round(30*Math.min(candidate.length,name.length)/Math.max(candidate.length,name.length)));
      }
    });
    return best;
  }

  function nzToday(){
    var parts=new Intl.DateTimeFormat("en-NZ",{timeZone:"Pacific/Auckland",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    var o={}; parts.forEach(function(p){o[p.type]=p.value;});
    return o.year+"-"+o.month+"-"+o.day;
  }

  function dateKey(value){
    if(!value) return "";
    var text=String(value).trim();
    var match=text.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if(match) return match[1]+"-"+match[2]+"-"+match[3];
    var parsed=new Date(text);
    if(isNaN(parsed.getTime())) return "";
    var parts=new Intl.DateTimeFormat("en-NZ",{timeZone:"Pacific/Auckland",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(parsed);
    var o={}; parts.forEach(function(p){o[p.type]=p.value;});
    return o.year+"-"+o.month+"-"+o.day;
  }

  function formatDate(key){
    var bits=key.split("-").map(Number);
    var date=new Date(Date.UTC(bits[0],bits[1]-1,bits[2]));
    var options={timeZone:"Pacific/Auckland",weekday:"short",day:"numeric",month:"short"};
    if(bits[0]!==Number(nzToday().slice(0,4))) options.year="numeric";
    return new Intl.DateTimeFormat("en-NZ",options).format(date);
  }

  function badgeFor(entry){
    var rawDate=entry.availableFrom||entry.available_from||entry.nextAvailable||entry.next_available||
      entry.returnDate||entry.return_date||entry.dueBack||entry.due_back||entry.from||entry.date;
    var key=dateKey(rawDate);
    var today=nzToday();
    var status=normalize(entry.status||entry.state||"");
    var flag=entry.available;
    if(flag===undefined) flag=entry.isAvailable;
    if(flag===undefined) flag=entry.inStock;
    var available=flag===true||flag==="true"||status==="available"||status==="in stock"||status==="ready";
    var unavailable=flag===false||flag==="false"||status==="unavailable"||status==="out"||
      status==="hired"||status==="booked"||status==="on hire";

    if(key&&key>today) return {text:"Available from "+formatDate(key),className:"is-upcoming"};
    if(available||key===today||(key&&key<today&&!unavailable)){
      return {text:"Available today",className:"is-available"};
    }
    if(unavailable) return {text:"Currently unavailable",className:"is-upcoming"};
    if(typeof flag==="string"&&dateKey(flag)>today){
      return {text:"Available from "+formatDate(dateKey(flag)),className:"is-upcoming"};
    }
    return null;
  }

  function render(data){
    var cards=[].slice.call(document.querySelectorAll("#grid .card"));
    var entries=entriesFrom(data);
    var pairs=[];
    cards.forEach(function(card,cardIndex){
      entries.forEach(function(entry,entryIndex){
        var score=matchScore(card,entry);
        if(score>=60) pairs.push({card:card,cardIndex:cardIndex,entry:entry,entryIndex:entryIndex,score:score});
      });
    });
    pairs.sort(function(a,b){return b.score-a.score;});

    var usedCards={},usedEntries={},shown=0;
    pairs.forEach(function(pair){
      if(usedCards[pair.cardIndex]||usedEntries[pair.entryIndex]) return;
      var badge=badgeFor(pair.entry);
      if(!badge) return;
      usedCards[pair.cardIndex]=true;
      usedEntries[pair.entryIndex]=true;
      var old=pair.card.querySelector(".availability-badge");
      if(old) old.remove();
      var el=document.createElement("p");
      el.className="availability-badge "+badge.className;
      el.textContent=badge.text;
      var body=pair.card.querySelector(".body");
      var heading=pair.card.querySelector("h3");
      if(body&&heading&&heading.parentNode===body) body.insertBefore(el,heading.nextSibling);
      else if(body) body.insertBefore(el,body.firstChild);
      else pair.card.appendChild(el);
      shown++;
    });

    var note=document.getElementById("availability-note");
    if(note&&shown>0) note.hidden=false;
    return shown;
  }

  window.CompleteHireAvailability={normalize:normalize,entriesFrom:entriesFrom,badgeFor:badgeFor,render:render};

  if(!window.fetch) return;
  var controller=window.AbortController?new AbortController():null;
  var timer=controller?setTimeout(function(){controller.abort();},6000):null;
  fetch(ENDPOINT,{cache:"no-cache",mode:"cors",credentials:"omit",signal:controller?controller.signal:undefined})
    .then(function(response){
      if(timer) clearTimeout(timer);
      if(!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(render)
    .catch(function(){ /* No badges or note if live availability is unavailable. */ });
})();
