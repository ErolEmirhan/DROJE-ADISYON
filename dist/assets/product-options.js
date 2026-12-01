// Ayarlar > Ürün Yönetimi: ürün bazlı porsiyon seçimi + seçenekler (Soğanlı/Soğansız vb.) düzenleme penceresi
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.__drojeProductOptions = function (product, onSaved) {
    if (!product) return;
    var old = document.getElementById('__drojeOptModal'); if (old) old.remove();
    var choices = Array.isArray(product.option_choices) ? product.option_choices.slice() : [];
    var wrap = document.createElement('div');
    wrap.id = '__drojeOptModal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif';
    wrap.innerHTML =
      '<div style="background:#fff;border-radius:20px;width:100%;max-width:480px;box-shadow:0 25px 60px rgba(0,0,0,.35);overflow:hidden">' +
        '<div style="padding:18px 22px;background:#0f172a;color:#fff;display:flex;justify-content:space-between;align-items:center">' +
          '<div><div style="font-size:12px;opacity:.7;font-weight:700;letter-spacing:.05em">ÜRÜN SEÇENEKLERİ</div><div style="font-size:18px;font-weight:800">' + esc(product.name) + '</div></div>' +
          '<button data-x style="background:rgba(255,255,255,.15);border:0;color:#fff;width:34px;height:34px;border-radius:10px;font-size:20px;cursor:pointer">×</button>' +
        '</div>' +
        '<div style="padding:20px 22px">' +
          '<label style="display:flex;gap:12px;align-items:flex-start;padding:14px;border:2px solid #e2e8f0;border-radius:14px;cursor:pointer">' +
            '<input type="checkbox" data-portion ' + (product.portion_enabled ? 'checked' : '') + ' style="width:22px;height:22px;margin-top:2px">' +
            '<div><div style="font-weight:800;color:#0f172a">Porsiyon seçimi sor</div><div style="font-size:13px;color:#64748b">Ürüne basınca 0,5 / 1 / 1,5 / 2 porsiyon seçtirir. Fiyat × porsiyon hesaplanır.</div></div>' +
          '</label>' +
          '<div style="margin-top:16px;font-weight:800;color:#0f172a">Seçenekler</div>' +
          '<div style="font-size:13px;color:#64748b;margin-bottom:8px">Ürüne basınca bunlardan biri seçtirilir (örn. Soğanlı, Soğansız). Boş bırakırsan sorulmaz.</div>' +
          '<div data-list style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px"></div>' +
          '<div style="display:flex;gap:8px"><input data-new placeholder="Yeni seçenek yaz (örn. Soğanlı)" style="flex:1;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px">' +
          '<button data-add style="padding:10px 14px;border:0;border-radius:10px;background:#0f172a;color:#fff;font-weight:800;cursor:pointer">Ekle</button></div>' +
          '<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' +
            '<button data-preset="Soğanlı,Soğansız" style="padding:6px 10px;border:1px dashed #94a3b8;background:#f8fafc;border-radius:8px;font-size:12px;cursor:pointer">+ Soğanlı / Soğansız</button>' +
            '<button data-preset="Acılı,Acısız" style="padding:6px 10px;border:1px dashed #94a3b8;background:#f8fafc;border-radius:8px;font-size:12px;cursor:pointer">+ Acılı / Acısız</button>' +
          '</div>' +
          '<div data-err style="color:#dc2626;font-size:13px;margin-top:10px;min-height:16px"></div>' +
        '</div>' +
        '<div style="padding:14px 22px;background:#f8fafc;display:flex;justify-content:flex-end;gap:10px">' +
          '<button data-x style="padding:10px 16px;border:1px solid #cbd5e1;background:#fff;border-radius:10px;font-weight:700;cursor:pointer">İptal</button>' +
          '<button data-save style="padding:10px 18px;border:0;background:#16a34a;color:#fff;border-radius:10px;font-weight:800;cursor:pointer">Kaydet</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    var list = wrap.querySelector('[data-list]');
    function render() {
      list.innerHTML = choices.length ? '' : '<span style="font-size:13px;color:#94a3b8">Seçenek yok</span>';
      choices.forEach(function (c, i) {
        var chip = document.createElement('span');
        chip.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:6px 10px;background:#eef2ff;color:#3730a3;border-radius:999px;font-weight:700;font-size:13px';
        chip.innerHTML = esc(c) + ' <button style="border:0;background:transparent;color:#6366f1;font-size:16px;cursor:pointer;line-height:1">×</button>';
        chip.querySelector('button').onclick = function () { choices.splice(i, 1); render(); };
        list.appendChild(chip);
      });
    }
    function addText(t) {
      String(t || '').split(',').forEach(function (x) { x = x.trim(); if (x && choices.indexOf(x) === -1) choices.push(x); });
      render();
    }
    render();
    var inp = wrap.querySelector('[data-new]');
    wrap.querySelector('[data-add]').onclick = function () { addText(inp.value); inp.value = ''; inp.focus(); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addText(inp.value); inp.value = ''; } });
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-preset]'), function (b) { b.onclick = function () { addText(b.getAttribute('data-preset')); }; });
    Array.prototype.forEach.call(wrap.querySelectorAll('[data-x]'), function (b) { b.onclick = function () { wrap.remove(); }; });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('[data-save]').onclick = async function () {
      if (inp.value.trim()) { addText(inp.value); inp.value = ''; }
      var btn = this; btn.disabled = true; btn.textContent = 'Kaydediliyor...';
      var patch = { portion_enabled: wrap.querySelector('[data-portion]').checked, option_choices: choices.slice() };
      try {
        var res = await window.electronAPI.updateProduct({
          id: product.id, name: product.name, category_id: product.category_id, price: product.price,
          image: product.image || null, portion_enabled: patch.portion_enabled, option_choices: patch.option_choices
        });
        if (res && res.success === false) throw new Error(res.error || 'Kaydedilemedi');
        wrap.remove();
        try { onSaved && onSaved(patch); } catch (e) {}
      } catch (e) {
        wrap.querySelector('[data-err]').textContent = 'Kaydedilemedi: ' + (e && e.message ? e.message : e);
        btn.disabled = false; btn.textContent = 'Kaydet';
      }
    };
    setTimeout(function () { inp.focus(); }, 50);
  };
})();
