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
