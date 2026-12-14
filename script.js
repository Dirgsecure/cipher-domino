(function(){
  var N = 95, S = 32, $ = function(i){ return document.getElementById(i); };
  var PIPS = {0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  var seq = [[3,5],[0,2],[6,6],[1,4]], mode = "enk", result = "", kidx = [];

  function half(n){
    var h = document.createElement("span"); h.className = "half";
    for (var c = 0; c < 9; c++){
      var i = document.createElement("i");
      if (PIPS[n].indexOf(c) < 0) i.className = "e";
      h.appendChild(i);
    }
    return h;
  }
  function tileEl(a, b){
    var el = document.createElement("span");
    el.className = "tile"; el.appendChild(half(a)); el.appendChild(half(b));
    return el;
  }
  function has(a, b){ return seq.some(function(c){ return (c[0]===a && c[1]===b) || (c[0]===b && c[1]===a); }); }
  function flat(){ var d = []; seq.forEach(function(c){ d.push(c[0], c[1]); }); return d; }

  function renderPal(){
    var p = $("pal"); p.textContent = "";
    for (var i = 0; i <= 6; i++) for (var j = i; j <= 6; j++){
      (function(a, b){
        var w = document.createElement("button");
        w.setAttribute("aria-label", "Tambah kartu " + a + "-" + b);
        w.disabled = has(a, b);
        w.appendChild(tileEl(a, b));
        w.addEventListener("click", function(){ seq.push([a, b]); update(); });
        p.appendChild(w);
      })(i, j);
    }
  }
  function renderSeq(){
    var s = $("seq"); s.textContent = "";
    if (!seq.length){
      var e = document.createElement("span"); e.className = "empty"; e.textContent = "Belum ada kartu. Tap kartu di bawah.";
      s.appendChild(e);
    }
    seq.forEach(function(c, idx){
      var w = document.createElement("button");
      w.setAttribute("aria-label", "Hapus kartu " + c[0] + "-" + c[1]);
      w.appendChild(tileEl(c[0], c[1]));
      w.addEventListener("click", function(){ seq.splice(idx, 1); update(); });
      s.appendChild(w);
    });
    var d = flat();
    $("digits").textContent = d.length ? "Deret kunci: " + d.join(" ") : "";
  }
  function mark(k){
    var kids = $("seq").children;
    for (var i = 0; i < kids.length; i++){
      var t = kids[i].firstChild; if (!t || !t.children || t.children.length < 2) continue;
      t.classList.remove("on"); t.children[0].classList.remove("hon"); t.children[1].classList.remove("hon");
    }
    var b = kids[Math.floor(k / 2)];
    if (b && b.firstChild && b.firstChild.children && b.firstChild.children.length === 2){
      b.firstChild.classList.add("on"); b.firstChild.children[k % 2].classList.add("hon");
    }
  }
  function show(ch){ return ch === " " ? "spasi" : ch; }
  function select(i){
    var tds = $("tb").querySelectorAll("td");
    for (var n = 0; n < tds.length; n++){
      tds[n].classList.toggle("sel", +tds[n].getAttribute("data-i") === i);
    }
    mark(kidx[i]);
  }
  function buildTable(steps){
    var tb = $("tb"); tb.textContent = "";
    var labels = ["Huruf", "ASCII", "Nomor", "Kunci", "Nomor hasil", "Huruf hasil"];
    labels.forEach(function(lb, r){
      var tr = tb.insertRow(); if (r === 5) tr.className = "fin";
      var th = document.createElement("th"); th.scope = "row"; th.textContent = lb; tr.appendChild(th);
      steps.forEach(function(st, i){
        var td = tr.insertCell(); td.setAttribute("data-i", i);
        td.textContent = [show(st.ch), st.code, st.p, st.k, st.q, show(st.oc)][r];
        td.addEventListener("click", function(){ select(i); });
      });
    });
  }
  function compute(){
    var key = flat(), text = $("teks").value;
    $("msg").textContent = ""; $("info").textContent = "";
    $("rumus").textContent = mode === "enk"
      ? "Nomor hasil = (Nomor + Kunci) mod 95. Huruf hasil = karakter dengan ASCII (Nomor hasil + 32)."
      : "Nomor hasil = (Nomor - Kunci + 95) mod 95. Huruf hasil = karakter dengan ASCII (Nomor hasil + 32).";
    $("tb").textContent = ""; kidx = [];
    if (!key.length){ result = ""; $("hasil").textContent = ""; $("msg").textContent = "Pilih minimal satu kartu domino."; mark(-1); return; }
    if (!text){ result = ""; $("hasil").textContent = ""; return; }
    var out = "", used = 0, steps = [];
    for (var i = 0; i < text.length; i++){
      var ch = text.charAt(i), code = ch.charCodeAt(0);
      if (code < S || code >= S + N){ out += ch; continue; }
      var p = code - S, ki = used % key.length, k = key[ki];
      var q = mode === "enk" ? (p + k) % N : (p - k + N) % N;
      var oc = String.fromCharCode(q + S);
      out += oc;
      if (steps.length < 40){ steps.push({ch: ch, code: code, p: p, k: k, q: q, oc: oc}); kidx.push(ki); }
      used++;
    }
    result = out; $("hasil").textContent = out;
    if (used > steps.length) $("info").textContent = "Tabel menampilkan " + steps.length + " huruf pertama dari " + used + ".";
    buildTable(steps);
    if (steps.length) select(0);
  }
  function update(){ renderPal(); renderSeq(); compute(); }
  function setMode(m){
    mode = m;
    $("mEnk").classList.toggle("act", m === "enk"); $("mDek").classList.toggle("act", m === "dek");
    $("mEnk").setAttribute("aria-pressed", m === "enk"); $("mDek").setAttribute("aria-pressed", m === "dek");
    compute();
  }
  function shuffle(){
    var all = [];
    for (var i = 0; i <= 6; i++) for (var j = i; j <= 6; j++) all.push(Math.random() < .5 ? [i, j] : [j, i]);
    for (var k = all.length - 1; k > 0; k--){
      var r = Math.floor(Math.random() * (k + 1)), t = all[k]; all[k] = all[r]; all[r] = t;
    }
    seq = all; update();
  }
  function salin(){
    var info = $("info");
    if (!result){ info.textContent = "Belum ada hasil untuk disalin."; return; }
    function fb(){
      var r = document.createRange(); r.selectNodeContents($("hasil"));
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      info.textContent = "Hasil sudah diblok. Tahan lama lalu pilih Salin.";
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(result).then(function(){ info.textContent = "Hasil tersalin."; }, fb);
      } else fb();
    } catch (e) { fb(); }
  }
  $("acak").addEventListener("click", shuffle);
  $("kosong").addEventListener("click", function(){ seq = []; update(); });
  $("mEnk").addEventListener("click", function(){ setMode("enk"); });
  $("mDek").addEventListener("click", function(){ setMode("dek"); });
  $("teks").addEventListener("input", compute);
  $("salin").addEventListener("click", salin);
  $("balik").addEventListener("click", function(){
    if (!result) return;
    $("teks").value = result; setMode(mode === "enk" ? "dek" : "enk");
  });
  update();
})();
