/* 知因健康 · 弹窗表单、业务交互与入口 */
(function () {
  'use strict';

  var ZY = window.ZY;
  var D = ZY.D;
  var esc = ZY.esc;

  var ui = {
    guideId: 'mouth_blister',
    guideRedFlags: {},
    trigFilter: { q: '', category: '全部', range: 'all', mode: 'all' },
    medPlanFilter: 'active',
    medLogFilter: { q: '', effect: 'all', range: '30' },
    libFilter: { q: '', category: '全部' },
    dailyDate: ZY.todayStr(),
    dailyRange: 14
  };

  window.ZY_APP = { ui: ui, toast: toast };

  var TITLES = {
    dashboard: ['健康总览', '把身体的小信号，连成看得懂的线索'],
    triggers: ['诱因与症状追踪', '记录“因为什么身体出了小问题”，回看间隔与个人规律'],
    guide: ['症状用药参考', '先排红旗信号，再看基础护理与非处方药说明书参考'],
    meds: ['最近用药管理', '用药疗程、今日服药打卡与历史效果/副作用追踪'],
    daily: ['睡眠与手心出汗日记', '记录每天的睡眠时长、质量与手心出汗，发现身体节律'],
    library: ['常用药科普', '常见药品包装识别、规格用量速览、禁忌与搭配误区（31 种）']
  };

  var currentView = 'dashboard';
  var pendingConfirmResolve = null;

  /* ==================== 通用提示与弹窗 ==================== */
  function toast(msg, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'success');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 3200);
  }

  function openModal(opts) {
    var root = document.getElementById('modal-root');
    root.innerHTML =
      '<div class="modal-backdrop" data-backdrop="1">' +
        '<div class="modal ' + (opts.size || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
          '<div class="modal-head"><div><h3>' + esc(opts.title) + '</h3>' + (opts.subtitle ? '<p>' + esc(opts.subtitle) + '</p>' : '') + '</div>' +
            '<button class="icon-btn" type="button" data-close-modal="1" aria-label="关闭"><svg class="icon"><use href="#i-x"/></svg></button></div>' +
          '<div class="modal-body">' + opts.body + '</div>' +
          (opts.foot ? '<div class="modal-foot">' + opts.foot + '</div>' : '') +
        '</div>' +
      '</div>';
    if (typeof opts.onMount === 'function') {
      setTimeout(function () { opts.onMount(); }, 0);
    }
  }

  function openLightbox(src, title, caption) {
    var root = document.getElementById('lightbox-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'lightbox-root';
      document.body.appendChild(root);
    }
    root.innerHTML =
      '<div class="lightbox-overlay" data-lb-bg="1">' +
        '<div class="lightbox-box" role="dialog" aria-modal="true" aria-label="包装图预览">' +
          '<div class="lightbox-head"><strong>' + esc(title) + '</strong><button class="icon-btn" type="button" data-lb-close="1" aria-label="关闭大图">×</button></div>' +
          '<div class="lightbox-stage"><img src="' + esc(src) + '" alt="' + esc(title) + '" /></div>' +
          '<p class="lightbox-caption">' + esc(caption || '') + '（包装图片仅作识别参考，版权归原品牌方/图片来源方所有；请以药盒说明书为准）</p>' +
        '</div>' +
      '</div>';
  }

  function closeLightbox() {
    var root = document.getElementById('lightbox-root');
    if (root) root.innerHTML = '';
  }

  function closeModal() {
    closeLightbox();
    document.getElementById('modal-root').innerHTML = '';
    if (pendingConfirmResolve) {
      var r = pendingConfirmResolve;
      pendingConfirmResolve = null;
      r(false);
    }
  }

  function askConfirm(title, message, okText, danger) {
    return new Promise(function (resolve) {
      pendingConfirmResolve = resolve;
      openModal({
        title: title,
        body: '<p style="line-height:1.75;color:var(--ink-2)">' + message + '</p>',
        foot: '<div class="modal-foot-right"><button class="btn btn-soft" type="button" data-confirm-cancel="1">取消</button>' +
          '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-confirm-yes="1">' + esc(okText || '确定') + '</button></div>'
      });
    });
  }

  function finishConfirm(val) {
    if (!pendingConfirmResolve) return;
    var r = pendingConfirmResolve;
    pendingConfirmResolve = null;
    document.getElementById('modal-root').innerHTML = '';
    r(val);
  }

  function afterDataChange() {
    ZY.saveState();
    ZY.views.renderAll();
  }

  function icon(id) { return '<svg class="icon"><use href="#' + id + '"/></svg>'; }

  function downloadFile(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 300);
  }

  /* ==================== 路由 ==================== */
  function navigate(view) {
    if (!TITLES[view]) view = 'dashboard';
    if (location.hash !== '#' + view) {
      location.hash = view;
    } else {
      applyRoute(view);
    }
  }

  function applyRoute(view) {
    if (!TITLES[view]) view = 'dashboard';
    currentView = view;
    document.querySelectorAll('.view').forEach(function (sec) {
      sec.classList.toggle('active', sec.getAttribute('data-view') === view);
    });
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.classList.toggle('active', el.getAttribute('data-nav') === view);
    });
    document.getElementById('view-title').textContent = TITLES[view][0];
    document.getElementById('view-subtitle').textContent = TITLES[view][1];
    ZY.views.renderByView(view);
    ZY.views.renderAll(); // 同步角标
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* ==================== 诱因弹窗 ==================== */
  var ALL_TAGS = ['辛辣', '高盐', '油腻', '高糖', '一次性过量', '酒精', '生冷', '受凉', '温差', '干燥', '熬夜', '睡眠不足', '压力', '疲劳', '久坐', '姿势不良', '运动过量', '粉尘', '花粉', '过敏原', '创伤', '用嗓过度'];

  function openTriggerModal(existingId) {
    var existing = existingId ? ZY.triggerById(existingId) : null;
    var catOpts = D.TRIGGER_CATEGORIES.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + ((existing ? existing.category : '饮食') === c.id ? ' selected' : '') + '>' + esc(c.id) + '</option>';
    }).join('');

    var presetHtml = !existing ? '<div class="field mb-16"><div class="field-label">快速填入常见场景（点击后可改）</div><div class="chip-row">' +
      D.TRIGGER_PRESETS.slice(0, 8).map(function (p, i) {
        var short = p.title.length > 16 ? p.title.slice(0, 16) + '…' : p.title;
        return '<button type="button" class="chip" data-action="apply-trig-preset" data-idx="' + i + '">' + esc(short) + '</button>';
      }).join('') + '</div></div>' : '';

    var tagBoxes = ALL_TAGS.map(function (tg) {
      var checked = existing && (existing.tags || []).indexOf(tg) !== -1 ? ' checked' : '';
      return '<label class="check-chip"><input type="checkbox" class="t-tag-cb" value="' + esc(tg) + '" ' + checked + '/>' + esc(tg) + '</label>';
    }).join('');

    var intensityBtns = '';
    for (var i = 1; i <= 5; i++) {
      var iv = existing ? (existing.intensity || 3) : 3;
      intensityBtns += '<button type="button" class="seg-btn ' + (iv === i ? 'active' : '') + '" data-trig-intensity="' + i + '">' + i + '<small>' + ['很少量', '少量', '中等', '偏多', '大量'][i - 1] + '</small></button>';
    }

    var symOpts = D.SYMPTOM_CATALOG.map(function (sc, idx) {
      return '<option value="' + sc.id + '"' + (idx === 0 ? ' selected' : '') + '>' + esc(sc.name) + '</option>';
    }).join('');

    var body =
      presetHtml +
      '<div class="field mb-16"><label class="field-label" for="t-title">发生了什么诱因？<span class="req">*</span></label>' +
        '<input class="input" id="t-title" placeholder="如：一次性吃了两盒周黑鸭鸭架 / 在办公室椅子上睡着吹空调" value="' + esc(existing ? existing.title : '') + '" required /></div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="t-cat">诱因分类</label><select class="select" id="t-cat">' + catOpts + '</select></div>' +
        '<div class="field"><label class="field-label" for="t-time">发生时间</label><input type="datetime-local" class="input" id="t-time" value="' + ZY.toLocalInput(existing ? existing.time : new Date().toISOString()) + '" /></div>' +
      '</div>' +
      '<div class="field mb-16"><div class="field-label">诱因强度（吃了多少 / 受了多大刺激）</div><div class="seg-group" id="t-intensity-group">' + intensityBtns + '</div><input type="hidden" id="t-intensity" value="' + (existing ? (existing.intensity || 3) : 3) + '" /></div>' +
      '<div class="field mb-12"><div class="field-label">诱因标签（方便系统帮你匹配后续症状）</div><div class="check-grid">' + tagBoxes + '</div></div>' +
      '<div class="field mb-16"><label class="field-label" for="t-custom-tags">自定义标签（用逗号分隔，可选）</label><input class="input" id="t-custom-tags" placeholder="如：宵夜, 骨头划伤" /></div>' +
      '<div class="field mb-12"><label class="field-label" for="t-detail">具体细节（数量、时长、环境）</label><textarea class="textarea" id="t-detail" placeholder="比如：晚上 7 点半吃掉两盒鸭架，偏麻辣，没怎么喝水 / 歪在椅子上睡了 50 分钟，空调 24℃ 直吹肩膀">' + esc(existing ? (existing.detail || '') : '') + '</textarea></div>' +
      '<div class="field mb-16"><label class="field-label" for="t-note">给自己的提醒 / 心得（可选）</label><input class="input" id="t-note" placeholder="下次怎么避免？比如：办公室备件薄外套，宵夜最多一盒" value="' + esc(existing ? (existing.note || '') : '') + '" /></div>';

    var extraSymHtml = '';
    if (!existing) {
      extraSymHtml = '<div style="border:1px dashed var(--line-strong);border-radius:14px;padding:14px 16px;background:var(--surface-2)">' +
        '<label class="switch-row" style="padding:0;cursor:pointer"><span><strong style="font-size:13.5px">后来已经出症状了？一起补上</strong><div class="small muted">勾选后自动计算“诱因 → 症状”的间隔时间</div></span><input type="checkbox" id="t-also-sym" data-live="trig-also-sym" /></label>' +
        '<div id="t-sym-extra" style="display:none;margin-top:14px" class="form-grid-3">' +
          '<div class="field form-span-2" style="grid-column:span 3"><label class="field-label">出现了什么症状</label><select class="select" id="t-sym-cat">' + symOpts + '</select></div>' +
          '<div class="field"><label class="field-label">间隔（小时）</label><input type="number" class="input" id="t-sym-lag" value="14" min="0" max="168" step="0.5" /></div>' +
          '<div class="field"><label class="field-label">不适程度（1–10）</label><input type="number" class="input" id="t-sym-sev" value="5" min="1" max="10" /></div>' +
          '<div class="field" style="display:flex;align-items:flex-end"><span class="small muted">保存后可在症状卡片里微调精确时间</span></div>' +
        '</div></div>';
    }

    openModal({
      title: existing ? '编辑诱因记录' : '记录一个身体诱因',
      subtitle: '吃进去的东西、吹过的风、熬过的夜、睡姿与压力，都值得记下来',
      size: 'modal-lg',
      body: body + (extraSymHtml ? '<div class="mt-16">' + extraSymHtml + '</div>' : ''),
      foot: '<span class="small muted">仅保存在本机浏览器</span><div class="modal-foot-right"><button class="btn btn-soft" type="button" data-close-modal="1">取消</button><button class="btn btn-primary" type="button" data-action="save-trigger" data-id="' + (existing ? existing.id : '') + '">' + (existing ? '保存修改' : '保存诱因') + '</button></div>'
    });
    setTimeout(function () { var el = document.getElementById('t-title'); if (el) el.focus(); }, 40);
  }

  function saveTrigger(existingId) {
    var title = (document.getElementById('t-title').value || '').trim();
    if (!title) { toast('请先填写发生了什么诱因', 'warn'); return; }
    var timeVal = document.getElementById('t-time').value;
    if (!timeVal) { toast('请选择诱因发生时间', 'warn'); return; }
    var tags = Array.prototype.map.call(document.querySelectorAll('.t-tag-cb:checked'), function (el) { return el.value; });
    var customTags = (document.getElementById('t-custom-tags').value || '').split(/[,，、]/).map(function (s) { return s.trim(); }).filter(Boolean);
    customTags.forEach(function (c) { if (tags.indexOf(c) === -1) tags.push(c); });
    var intensity = Number(document.getElementById('t-intensity').value) || 3;
    var data = {
      title: title,
      category: document.getElementById('t-cat').value,
      time: new Date(timeVal).toISOString(),
      intensity: intensity,
      tags: tags,
      detail: (document.getElementById('t-detail').value || '').trim(),
      note: (document.getElementById('t-note').value || '').trim()
    };
    var createdId = existingId || ZY.uid('tr');
    if (existingId) {
      var old = ZY.triggerById(existingId);
      if (old) Object.assign(old, data);
    } else {
      data.id = createdId;
      ZY.state.triggers.push(data);
    }

    var alsoCreated = false;
    var alsoEl = document.getElementById('t-also-sym');
    if (!existingId && alsoEl && alsoEl.checked) {
      var scId = document.getElementById('t-sym-cat').value;
      var sc = ZY.symCatById(scId) || D.SYMPTOM_CATALOG[0];
      var lagH = Math.max(0, Number(document.getElementById('t-sym-lag').value) || 0);
      var sev = Math.min(10, Math.max(1, Number(document.getElementById('t-sym-sev').value) || 5));
      var symTime = new Date(new Date(data.time).getTime() + lagH * 3600000).toISOString();
      ZY.state.symptoms.push({
        id: ZY.uid('sym'), symptomId: sc.id, name: sc.name, short: sc.short, area: sc.area, guideId: sc.guideId,
        time: symTime, severity: sev, triggerIds: [createdId], status: 'ongoing', durationHours: null,
        note: '', medsUsed: []
      });
      alsoCreated = true;
    }
    afterDataChange();
    closeModal();
    toast(alsoCreated ? '已保存诱因并补记症状，已自动计算间隔时间' : (existingId ? '诱因已更新' : '诱因已保存'));
  }

  /* ==================== 症状弹窗 ==================== */
  function openSymptomModal(existingId, prefill) {
    prefill = prefill || {};
    var existing = existingId ? (function () {
      for (var i = 0; i < ZY.state.symptoms.length; i++) if (ZY.state.symptoms[i].id === existingId) return ZY.state.symptoms[i];
      return null;
    })() : null;

    var defaultCatId = (existing && existing.symptomId) || prefill.symptomId || 'mouth_ulcer';
    var cat = ZY.symCatById(defaultCatId) || D.SYMPTOM_CATALOG[0];
    var catOpts = D.SYMPTOM_CATALOG.map(function (sc) {
      return '<option value="' + sc.id + '"' + (sc.id === cat.id ? ' selected' : '') + '>' + esc(sc.name) + '</option>';
    }).join('');
    var areaOpts = D.BODY_AREAS.map(function (a) {
      var av = (existing && existing.area) || prefill.area || cat.area;
      return '<option value="' + a.id + '"' + (a.id === av ? ' selected' : '') + '>' + esc(a.name) + '</option>';
    }).join('');

    var selectedTriggers = (existing ? existing.triggerIds : (prefill.triggerIds || [])).slice();

    // 近30天诱因排序：已勾选的优先排前面，其余按时间倒序
    var cutoff = Date.now() - 30 * 86400000;
    var recentTriggers = ZY.state.triggers.slice().sort(function (a, b) {
      var sa = selectedTriggers.indexOf(a.id) !== -1 ? 1 : 0;
      var sb = selectedTriggers.indexOf(b.id) !== -1 ? 1 : 0;
      if (sa !== sb) return sb - sa;
      return new Date(b.time) - new Date(a.time);
    });
    var relevantTriggers = recentTriggers.filter(function (t) { return selectedTriggers.indexOf(t.id) !== -1 || new Date(t.time).getTime() >= cutoff; }).slice(0, 10);

    var currentSymTime = existing ? existing.time : (prefill.time || new Date().toISOString());
    var trigBoxes = relevantTriggers.length ? relevantTriggers.map(function (t) {
      var matchHint = (cat.hints || []).some(function (h) { return (t.tags || []).indexOf(h) !== -1; });
      var diffH = (new Date(currentSymTime).getTime() - new Date(t.time).getTime()) / 3600000;
      var timeHint = diffH >= 0 ? ('前 ' + (diffH < 1 ? Math.round(diffH * 60) + ' 分钟' : Math.round(diffH * 10) / 10 + ' 小时')) : '晚于症状';
      return '<label class="check-chip"><input type="checkbox" class="s-trig-cb" value="' + t.id + '" ' + (selectedTriggers.indexOf(t.id) !== -1 ? 'checked' : '') + '/>' +
        '<span>' + esc(t.title.length > 20 ? t.title.slice(0, 20) + '…' : t.title) + '</span><span class="muted small">(' + timeHint + ')</span>' +
        (matchHint ? '<span class="tag tag-amber">标签相符</span>' : '') + '</label>';
    }).join('') : '<p class="small muted">近期还没有诱因记录，可以先保存症状，之后再去诱因卡片点「补记后续症状」。</p>';

    var sev = existing ? existing.severity : (prefill.severity || 5);
    var stVal = existing ? existing.status : (prefill.status || 'ongoing');

    var body =
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="s-cat">常见症状类型</label><select class="select" id="s-cat" data-live="sym-cat">' + catOpts + '</select></div>' +
        '<div class="field"><label class="field-label" for="s-area">身体部位</label><select class="select" id="s-area">' + areaOpts + '</select></div>' +
      '</div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="s-name">症状名称（可自由改）<span class="req">*</span></label><input class="input" id="s-name" value="' + esc(existing ? existing.name : (prefill.name || cat.name)) + '" /></div>' +
        '<div class="field"><label class="field-label" for="s-time">症状出现时间</label><input type="datetime-local" class="input" id="s-time" value="' + ZY.toLocalInput(currentSymTime) + '" /></div>' +
      '</div>' +
      '<div class="field mb-16"><label class="field-label" for="s-severity">不适程度：<strong id="s-sev-val" style="color:var(--brand)">' + sev + ' / 10</strong></label><input type="range" id="s-severity" min="1" max="10" value="' + sev + '" style="width:100%;accent-color:var(--brand)" data-live="sym-sev" /><div style="display:flex;justify-content:space-between" class="small muted"><span>1 轻微感觉</span><span>5 有点影响</span><span>10 难以忍受</span></div></div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="s-status">目前状态</label><select class="select" id="s-status"><option value="ongoing"' + (stVal === 'ongoing' ? ' selected' : '') + '>正在困扰</option><option value="improving"' + (stVal === 'improving' ? ' selected' : '') + '>缓解中</option><option value="resolved"' + (stVal === 'resolved' ? ' selected' : '') + '>已好转 / 痊愈</option></select></div>' +
        '<div class="field"><label class="field-label" for="s-duration">持续小时数（可选）</label><input type="number" min="0" step="1" class="input" id="s-duration" placeholder="如已好转可填持续了多久" value="' + (existing && existing.durationHours ? existing.durationHours : '') + '" /></div>' +
      '</div>' +
      '<div class="field mb-16"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><div class="field-label">因为什么出现的？关联可疑诱因</div>' + (relevantTriggers.length ? '<button class="text-btn" type="button" data-action="sym-auto-link" data-cat-id="' + cat.id + '">帮我勾选标签相符的</button>' : '') + '</div>' +
        '<div class="check-grid">' + trigBoxes + '</div>' +
        '<div class="form-hint mt-8">提示：勾选「诱因在前、症状在后」且间隔合理的记录更有参考价值（黄色“标签相符”仅作参考提示）。</div>' +
      '</div>' +
      '<div class="field mb-16"><label class="field-label" for="s-meds">已经用了什么药/护理（逗号分隔，可选）</label><input class="input" id="s-meds" placeholder="如：复方氯己定含漱液, 温盐水漱口" value="' + esc(existing ? (existing.medsUsed || []).join(', ') : '') + '" /></div>' +
      '<div class="field"><label class="field-label" for="s-note">细节描述（位置、外观、疼痛感觉…）</label><textarea class="textarea" id="s-note" placeholder="如：舌尖右侧一个黄豆大的泡，周围发红，喝水刺痛">' + esc(existing ? (existing.note || '') : '') + '</textarea></div>';

    openModal({
      title: existing ? '编辑症状记录' : '记录一个身体症状',
      subtitle: '把身体的小信号记下来，并挂上它之前发生过的可疑诱因',
      size: 'modal-lg',
      body: body,
      foot: '<span class="small muted">症状严重或出现红旗信号请及时就医</span><div class="modal-foot-right"><button class="btn btn-soft" type="button" data-close-modal="1">取消</button><button class="btn btn-primary" type="button" data-action="save-symptom" data-id="' + (existing ? existing.id : '') + '">' + (existing ? '保存修改' : '保存症状') + '</button></div>'
    });
  }

  function saveSymptom(existingId) {
    var name = (document.getElementById('s-name').value || '').trim();
    if (!name) { toast('请填写症状名称', 'warn'); return; }
    var timeVal = document.getElementById('s-time').value;
    if (!timeVal) { toast('请选择症状出现时间', 'warn'); return; }
    var catId = document.getElementById('s-cat').value;
    var sc = ZY.symCatById(catId) || D.SYMPTOM_CATALOG[D.SYMPTOM_CATALOG.length - 1];
    var triggerIds = Array.prototype.map.call(document.querySelectorAll('.s-trig-cb:checked'), function (el) { return el.value; });
    var durRaw = document.getElementById('s-duration').value;
    var medsUsed = (document.getElementById('s-meds').value || '').split(/[,，、]/).map(function (s) { return s.trim(); }).filter(Boolean);
    var data = {
      symptomId: catId, name: name, short: sc.short || name,
      area: document.getElementById('s-area').value,
      guideId: sc.guideId || null,
      time: new Date(timeVal).toISOString(),
      severity: Number(document.getElementById('s-severity').value) || 5,
      status: document.getElementById('s-status').value,
      durationHours: durRaw ? Number(durRaw) : null,
      triggerIds: triggerIds,
      medsUsed: medsUsed,
      note: (document.getElementById('s-note').value || '').trim()
    };
    if (existingId) {
      for (var i = 0; i < ZY.state.symptoms.length; i++) {
        if (ZY.state.symptoms[i].id === existingId) {
          data.short = ZY.state.symptoms[i].short || data.short;
          data.guideId = ZY.state.symptoms[i].guideId || data.guideId;
          Object.assign(ZY.state.symptoms[i], data);
          break;
        }
      }
    } else {
      data.id = ZY.uid('sym');
      ZY.state.symptoms.push(data);
    }
    afterDataChange();
    closeModal();
    toast(existingId ? '症状记录已更新' : '症状已保存' + (triggerIds.length ? '，并已计算与诱因的间隔' : ''));
  }

  /* ==================== 用药方案与用药流水弹窗 ==================== */
  function medSelectOptions(selectedId) {
    var opts = '<option value=""' + (!selectedId ? ' selected' : '') + '>自定义药品（手动输入名称）</option>';
    D.MED_LIBRARY.forEach(function (m) {
      opts += '<option value="' + m.id + '"' + (m.id === selectedId ? ' selected' : '') + '>' + (m.rxStatus === 'Rx' ? '【处方药】' : '') + esc(m.name) + '（' + esc(m.category) + '）</option>';
    });
    return opts;
  }

  function openMedLogModal(opts) {
    opts = opts || {};
    var existing = opts.id ? (function () {
      for (var i = 0; i < ZY.state.medLogs.length; i++) if (ZY.state.medLogs[i].id === opts.id) return ZY.state.medLogs[i];
      return null;
    })() : null;
    var plan = opts.planId ? (function () {
      for (var i = 0; i < ZY.state.meds.length; i++) if (ZY.state.meds[i].id === opts.planId) return ZY.state.meds[i];
      return null;
    })() : null;

    var libId = existing ? (existing.medId || '') : (opts.medId || (plan && plan.medId) || '');
    var lib = libId ? ZY.medById(libId) : null;
    var nameVal = existing ? existing.name : (plan ? plan.name : (lib ? lib.name : ''));
    var doseVal = existing ? existing.doseText : (plan ? plan.dose : (lib ? lib.defaultDose : ''));
    var routeVal = existing ? (existing.route || '口服') : (plan ? (plan.route || '口服') : (lib ? lib.route : '口服'));
    var reasonVal = existing ? (existing.reason || '') : (opts.reason || (plan ? (plan.purpose || '') : ''));

    var routes = ['口服', '皮肤外用', '含漱', '含服', '喷鼻', '外用喷敷', '滴眼', '其他'];
    var routeOpts = routes.map(function (r) { return '<option value="' + r + '"' + (routeVal === r ? ' selected' : '') + '>' + r + '</option>'; }).join('');
    var effects = ['刚服用', '有效', '部分缓解', '不明显', '加重/不适'];
    var efVal = existing ? (existing.effect || '刚服用') : '刚服用';
    var efOpts = effects.map(function (e) { return '<option value="' + e + '"' + (efVal === e ? ' selected' : '') + '>' + e + '</option>'; }).join('');

    var body =
      (plan ? '<div class="opt-dose-box mb-16">正在为疗程方案【<strong>' + esc(plan.name) + '</strong>】记录一次服用/使用，保存后会同步到今日打卡。</div>' : '') +
      '<div class="field mb-16"><label class="field-label" for="ml-lib">从常用药库选择（自动填剂量与剂型，也可手改）</label><select class="select" id="ml-lib" data-live="ml-lib">' + medSelectOptions(libId) + '</select></div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="ml-name">药品名称<span class="req">*</span></label><input class="input" id="ml-name" placeholder="如：布洛芬 / 健胃消食片 / 复方感冒灵" value="' + esc(nameVal || '') + '" /></div>' +
        '<div class="field"><label class="field-label" for="ml-dose">这次用了多少剂量<span class="req">*</span></label><input class="input" id="ml-dose" placeholder="如：0.2g（1片）/ 10ml / 1袋" value="' + esc(doseVal || '') + '" /></div>' +
      '</div>' +
      '<div class="form-grid-3 mb-16">' +
        '<div class="field"><label class="field-label" for="ml-route">使用途径</label><select class="select" id="ml-route">' + routeOpts + '</select></div>' +
        '<div class="field" style="grid-column:span 2"><label class="field-label" for="ml-time">服用/使用时间</label><input type="datetime-local" class="input" id="ml-time" value="' + ZY.toLocalInput(existing ? existing.time : new Date().toISOString()) + '" /></div>' +
      '</div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="ml-reason">因为什么用？（针对的症状）</label><input class="input" id="ml-reason" placeholder="如：舌头疼、吹空调头胀、胃胀不消化" value="' + esc(reasonVal) + '" /></div>' +
        '<div class="field"><label class="field-label" for="ml-effect">用后效果（可后续再编辑补充）</label><select class="select" id="ml-effect">' + efOpts + '</select></div>' +
      '</div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="ml-side">有没有不舒服/副作用？</label><input class="input" id="ml-side" placeholder="没有可留空；如：犯困、胃有点刺激" value="' + esc(existing ? (existing.sideEffect || '') : '') + '" /></div>' +
        '<div class="field"><label class="field-label" for="ml-group">成分安全标签（用于重复用药自检）</label><select class="select" id="ml-group">' +
          [['auto', '按药名自动识别（推荐）'], ['acetaminophen', '含对乙酰氨基酚'], ['nsaid', '其他口服 NSAIDs 止痛药（萘普生等）'], ['adsorbent', '蒙脱石类吸附剂'], ['none', '无特殊标签']].map(function (g) { return '<option value="' + g[0] + '">' + g[1] + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="field"><label class="field-label" for="ml-note">备注（可选）</label><input class="input" id="ml-note" placeholder="如：饭后半小时服，服药后多喝水" value="' + esc(existing ? (existing.note || '') : '') + '" /></div>';

    openModal({
      title: existing ? '编辑用药记录' : '记一次用药',
      subtitle: '记录“吃了什么、为什么吃、吃完有没有用”，下次看医生或自查都有据可依',
      size: 'modal-lg',
      body: body,
      foot: '<span class="small muted">请勿超说明书剂量或叠加同类药</span><div class="modal-foot-right"><button class="btn btn-soft" type="button" data-close-modal="1">取消</button><button class="btn btn-primary" type="button" data-action="save-medlog" data-id="' + (existing ? existing.id : '') + '" data-plan-id="' + (plan ? plan.id : '') + '" data-slot="' + esc(opts.slotTime || '') + '">保存用药记录</button></div>'
    });
  }

  function saveMedLog(existingId, planId, slotTime) {
    var name = (document.getElementById('ml-name').value || '').trim();
    var dose = (document.getElementById('ml-dose').value || '').trim();
    if (!name) { toast('请填写药品名称', 'warn'); return; }
    if (!dose) { toast('请填写这次使用的剂量', 'warn'); return; }
    var timeVal = document.getElementById('ml-time').value;
    if (!timeVal) { toast('请选择用药时间', 'warn'); return; }
    var gChoice = document.getElementById('ml-group').value;
    var groups = ZY.inferGroupsByName(name);
    if (gChoice && gChoice !== 'auto' && gChoice !== 'none') {
      if (groups.indexOf(gChoice) === -1) groups.push(gChoice);
    } else if (gChoice === 'none') {
      groups = [];
    }
    var libId = document.getElementById('ml-lib').value || (planId ? (findPlan(planId) || {}).medId || '' : '');
    var data = {
      planId: planId || (existingId ? (findLog(existingId) || {}).planId || '' : ''),
      slotTime: slotTime || (existingId ? (findLog(existingId) || {}).slotTime || '' : ''),
      medId: libId,
      name: name, doseText: dose,
      route: document.getElementById('ml-route').value,
      time: new Date(timeVal).toISOString(),
      reason: (document.getElementById('ml-reason').value || '').trim(),
      effect: document.getElementById('ml-effect').value,
      sideEffect: (document.getElementById('ml-side').value || '').trim(),
      groups: groups,
      note: (document.getElementById('ml-note').value || '').trim()
    };
    if (existingId) {
      var l = findLog(existingId);
      if (l) Object.assign(l, data);
    } else {
      data.id = ZY.uid('ml');
      ZY.state.medLogs.push(data);
    }
    afterDataChange();
    closeModal();
    toast(existingId ? '用药记录已更新' : '已记入最近用药流水');

    // 保存后顺手做一次即时冲突提示
    var alerts = ZY.computeSafetyAlerts();
    if (alerts.some(function (a) { return a.level === 'danger'; })) {
      toast('⚠ 注意：当前记录中存在重复成分叠加风险，请到「最近用药」查看详情', 'error');
    }
  }

  function findPlan(id) {
    for (var i = 0; i < ZY.state.meds.length; i++) if (ZY.state.meds[i].id === id) return ZY.state.meds[i];
    return null;
  }

  function findLog(id) {
    for (var i = 0; i < ZY.state.medLogs.length; i++) if (ZY.state.medLogs[i].id === id) return ZY.state.medLogs[i];
    return null;
  }

  function findSym(id) {
    for (var i = 0; i < ZY.state.symptoms.length; i++) if (ZY.state.symptoms[i].id === id) return ZY.state.symptoms[i];
    return null;
  }

  function openMedPlanModal(opts) {
    opts = opts || {};
    var existing = opts.id ? findPlan(opts.id) : null;
    var libId = existing ? (existing.medId || '') : (opts.medId || '');
    var lib = libId ? ZY.medById(libId) : null;
    var defaultCourse = { ibuprofen: 3, acetaminophen: 3, chlorhexidine: 5, jianwei: 3, adapalene: 56, bpo: 42, compound_cold: 3, xidian: 5, xiguashuang: 5 }[libId] || 5;

    var nameVal = existing ? existing.name : (lib ? lib.name : '');
    var doseVal = existing ? existing.dose : (opts.dose || (lib ? lib.defaultDose : ''));
    var routeVal = existing ? (existing.route || '口服') : (lib ? lib.route : '口服');
    var freqVal = existing ? (existing.frequencyText || '') : (opts.frequencyText || (lib ? inferFreqText(lib) : ''));
    var timesVal = existing ? (existing.times || []).join(', ') : (opts.times ? (Array.isArray(opts.times) ? opts.times.join(', ') : opts.times) : (lib ? lib.defaultTimes.join(', ') : '08:00, 20:00'));
    var purposeVal = existing ? (existing.purpose || '') : (opts.purpose || '');
    var noteVal = existing ? (existing.note || '') : (opts.note || (lib ? lib.tips : ''));
    var statusVal = existing ? existing.status : 'active';

    var routes = ['口服', '皮肤外用', '含漱', '含服', '喷鼻', '外用喷敷', '其他'];
    var routeOpts = routes.map(function (r) { return '<option value="' + r + '"' + (routeVal === r ? ' selected' : '') + '>' + r + '</option>'; }).join('');

    var body =
      (lib && lib.rxStatus === 'Rx' ? '<div class="rx-banner mb-16">⚠ 处方药方案提醒：本品为处方抗生素，须凭医生处方使用。请按医生医嘱填写单次剂量与疗程，切勿症状稍好就自行停药或与他人分享。</div>' : '') +
      '<div class="field mb-16"><label class="field-label" for="p-lib">从常用药库选择</label><select class="select" id="p-lib" data-live="p-lib">' + medSelectOptions(libId) + '</select></div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="p-name">药品名称<span class="req">*</span></label><input class="input" id="p-name" value="' + esc(nameVal || '') + '" placeholder="如：布洛芬缓释胶囊" /></div>' +
        '<div class="field"><label class="field-label" for="p-dose">每次剂量<span class="req">*</span></label><input class="input" id="p-dose" value="' + esc(doseVal || '') + '" placeholder="如：0.2g / 10ml" /></div>' +
      '</div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="p-route">使用途径</label><select class="select" id="p-route">' + routeOpts + '</select></div>' +
        '<div class="field"><label class="field-label" for="p-status">方案状态</label><select class="select" id="p-status"><option value="active"' + (statusVal === 'active' ? ' selected' : '') + '>进行中</option><option value="paused"' + (statusVal === 'paused' ? ' selected' : '') + '>暂停</option><option value="completed"' + (statusVal === 'completed' ? ' selected' : '') + '>已结束</option></select></div>' +
      '</div>' +
      '<div class="field mb-12"><label class="field-label" for="p-frequency">用法频次描述</label><input class="input" id="p-frequency" value="' + esc(freqVal) + '" placeholder="如：每日 2 次 / 痛时服，间隔 4–6 小时" /></div>' +
      '<div class="field mb-16"><label class="field-label" for="p-times">每日提醒/打卡时间点（用逗号分隔，如 08:00, 20:00）</label><input class="input" id="p-times" value="' + esc(timesVal) + '" />' +
        '<div class="chip-row mt-8"><button type="button" class="chip" data-action="time-preset" data-n="1">每日1次</button><button type="button" class="chip" data-action="time-preset" data-n="2">每日2次</button><button type="button" class="chip" data-action="time-preset" data-n="3">每日3次</button><button type="button" class="chip" data-action="time-preset" data-n="4">每日4次</button></div></div>' +
      '<div class="form-grid-2 mb-16">' +
        '<div class="field"><label class="field-label" for="p-start">开始日期</label><input type="date" class="input" id="p-start" value="' + (existing ? existing.startDate : ZY.todayStr()) + '" /></div>' +
        '<div class="field"><label class="field-label" for="p-course">预计疗程天数</label><input type="number" min="1" max="180" class="input" id="p-course" value="' + (existing ? (existing.courseDays || 5) : defaultCourse) + '" /></div>' +
      '</div>' +
      '<div class="field mb-16"><label class="field-label" for="p-purpose">针对什么症状/目的</label><input class="input" id="p-purpose" value="' + esc(purposeVal) + '" placeholder="如：舌头起泡恢复、下巴红肿痘" /></div>' +
      '<div class="field"><label class="field-label" for="p-note">用法与禁忌备注</label><textarea class="textarea" id="p-note">' + esc(noteVal || '') + '</textarea></div>' +
      '<div class="safety-badge safety-warn mt-12">提醒：加入用药方案只是帮你管理服药计划与记录，不代表处方建议。请务必按药盒说明书设置剂量和最大疗程。</div>';

    openModal({
      title: existing ? '编辑用药方案' : '新建我的用药方案',
      subtitle: '创建后会出现在「今日服药清单」，勾选即自动记录用药流水',
      size: 'modal-lg',
      body: body,
      foot: '<span class="small muted">OTC 解热药一般不建议超 3 天自行服用</span><div class="modal-foot-right"><button class="btn btn-soft" type="button" data-close-modal="1">取消</button><button class="btn btn-primary" type="button" data-action="save-plan" data-id="' + (existing ? existing.id : '') + '">保存方案</button></div>'
    });
  }

  function inferFreqText(lib) {
    var n = (lib.defaultTimes || []).length;
    return '每日 ' + (n || 1) + ' 次';
  }

  function savePlan(existingId) {
    var name = (document.getElementById('p-name').value || '').trim();
    var dose = (document.getElementById('p-dose').value || '').trim();
    if (!name || !dose) { toast('药品名称和每次剂量都要填写', 'warn'); return; }
    var rawTimes = (document.getElementById('p-times').value || '').split(/[,，、\s]+/).filter(Boolean);
    var times = [];
    rawTimes.forEach(function (t) {
      var m = /^(\d{1,2}):(\d{1,2})$/.exec(t.trim());
      if (m) {
        var h = Math.min(23, Number(m[1])), mm = Math.min(59, Number(m[2]));
        var norm = ZY.pad2(h) + ':' + ZY.pad2(mm);
        if (times.indexOf(norm) === -1) times.push(norm);
      }
    });
    times.sort();
    if (!times.length) times = ['08:00'];

    var libId = document.getElementById('p-lib').value || (existingId ? (findPlan(existingId) || {}).medId || '' : '');
    var data = {
      medId: libId,
      name: name, dose: dose,
      route: document.getElementById('p-route').value,
      status: document.getElementById('p-status').value,
      frequencyText: (document.getElementById('p-frequency').value || '').trim() || ('每日 ' + times.length + ' 次'),
      times: times,
      startDate: document.getElementById('p-start').value || ZY.todayStr(),
      courseDays: Math.max(1, Number(document.getElementById('p-course').value) || 5),
      purpose: (document.getElementById('p-purpose').value || '').trim(),
      note: (document.getElementById('p-note').value || '').trim()
    };
    if (existingId) {
      var p = findPlan(existingId);
      if (p) Object.assign(p, data);
    } else {
      data.id = ZY.uid('plan');
      ZY.state.meds.push(data);
    }
    afterDataChange();
    closeModal();
    toast(existingId ? '用药方案已更新' : '用药方案已创建，今日打卡清单已同步生成');
  }

  /* ==================== 药品科普详情 & 部位弹窗 ==================== */
  function openMedDetail(medId) {
    var m = ZY.medById(medId);
    if (!m) return;
    var safety = ZY.checkOptionSafety(m);
    function listHtml(arr) { return '<ul class="detail-list">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }

    var galleryHtml = '';
    if (m.packaging && m.packaging.length) {
      galleryHtml = '<div class="pack-gallery">' + m.packaging.map(function (p, idx) {
        return '<div class="pack-photo-card">' +
          '<button type="button" class="pack-photo-btn" data-action="zoom-pack" data-med-id="' + m.id + '" data-pack-idx="' + idx + '" title="点击放大包装图">' +
            '<div class="pack-photo-stage"><img src="' + esc(p.src) + '" alt="' + esc(p.brand || m.name) + '" /><span class="pack-float-label">点击放大</span></div>' +
          '</button>' +
          '<div class="pack-brand">' + esc(p.brand || m.name) + '</div>' +
          '<div class="pack-caption">' + esc(p.caption || '') + '</div>' +
          '<div class="pack-source">包装图来源：' + esc(p.domain || '公开商品资料') + '</div>' +
        '</div>';
      }).join('') + '</div>';
    }

    var quickCard =
      '<div class="spec-quick-card">' +
        '<h4>📦 规格与用量速览（对照左图看药盒）</h4>' +
        '<div class="spec-kv"><span>药品类别</span><strong>' + (m.rxStatus === 'Rx' ? '处方药（Rx）· 须医生处方' : '非处方药（OTC）· 可自行购用') + '</strong></div>' +
        '<div class="spec-kv"><span>使用方式</span><strong>' + esc(m.route) + '</strong></div>' +
        '<div class="spec-kv"><span>成人单次参考量</span><strong>' + esc(m.defaultDose) + '</strong></div>' +
        '<div class="spec-kv"><span>常见频次</span><strong>' + esc(m.freqShort || '按说明书') + '</strong></div>' +
        '<div class="spec-kv" style="display:block;padding-top:9px"><span style="display:block;margin-bottom:3px">疗程 / 停药上限</span><strong style="display:block;text-align:left;font-weight:600;color:var(--brand-deep)">' + esc(m.limits) + '</strong></div>' +
        '<div class="small muted mt-8">* 速览数字仅对应常见规格，如包装标注规格不同请以下方完整说明书或药盒为准。</div>' +
      '</div>';

    var rxBanner = m.rxStatus === 'Rx'
      ? '<div class="rx-banner mb-16">⚠ 本品为处方药（Rx）：需凭执业医师处方购买和使用，不可自行当普通 OTC 感冒药服用。青霉素过敏者可发生严重甚至致命的过敏性休克。</div>'
      : '';

    var body =
      '<div class="tag-row mb-12"><span class="badge ' + (m.rxStatus === 'Rx' ? 'rx-tag' : 'badge-teal') + '">' + (m.rxStatus === 'Rx' ? '处方药 Rx' : 'OTC 非处方药') + '</span><span class="badge badge-teal">' + esc(m.category) + '</span><span class="badge badge-gray">途径：' + esc(m.route) + '</span>' +
        (m.id === 'adapalene' ? '<span class="badge badge-coral">孕妇/备孕禁用</span>' : '') + '</div>' +
      '<p style="font-size:14px;color:var(--ink-2);line-height:1.75;margin-bottom:14px">' + esc(m.tagline) + '</p>' +
      rxBanner +
      '<div class="detail-top-grid">' + galleryHtml + quickCard + '</div>' +
      '<div class="safety-badge safety-' + safety.level + ' mb-16">' + esc(safety.text) + '</div>' +
      '<div class="detail-section"><h4>适用症状 / 功能主治</h4><p>' + esc(m.indications) + '</p></div>' +
      '<div class="detail-section"><h4>成分与作用原理</h4><p>' + esc(m.ingredients) + '</p><p class="mt-8 small muted">' + esc(m.mechanism) + '</p></div>' +
      '<div class="detail-section"><h4>成人常见规格用法用量（说明书参考）</h4><div class="detail-dose-highlight">' + esc(m.dosage) + '</div><p class="small mt-8" style="color:var(--amber)"><strong>疗程上限：</strong>' + esc(m.limits) + '</p></div>' +
      '<div class="detail-section"><h4>常见不良反应</h4>' + listHtml(m.sideEffects) + '</div>' +
      '<div class="detail-section"><h4>禁忌与慎用人群（重要）</h4>' + listHtml(m.contraindications) + '</div>' +
      '<div class="detail-section"><h4>相互作用与搭配误区</h4>' + listHtml(m.interactions) + '</div>' +
      '<div class="detail-section" style="margin-bottom:0"><h4>实用小贴士</h4><p>' + esc(m.tips) + '</p></div>';

    openModal({
      title: m.name,
      subtitle: m.en + ' · 科普内容仅供参考，具体以所购药盒说明书为准',
      size: 'modal-xl',
      body: body,
      foot: '<span class="small muted">' + (m.rxStatus === 'Rx' ? '处方药 Rx · 须遵医嘱' : 'OTC 非处方药 · 合理用药') + '</span><div class="modal-foot-right">' +
        '<button class="btn btn-soft" type="button" data-action="detail-plan" data-med-id="' + m.id + '">+ 加入用药方案</button>' +
        '<button class="btn btn-primary" type="button" data-action="detail-log" data-med-id="' + m.id + '">记一次用药</button></div>'
    });
  }

  function openAreaModal(areaId) {
    var area = ZY.areaById(areaId);
    var areaSymptoms = ZY.state.symptoms.filter(function (s) { return s.area === areaId; }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
    var guideForArea = Object.values(D.GUIDES).filter(function (g) { return g.area === areaId; });
    var body =
      (areaSymptoms.length ? '<div class="stack" style="gap:8px">' + areaSymptoms.slice(0, 6).map(function (s) {
        return '<div class="symptom-chip-card standalone"><div><strong>' + esc(s.name) + '</strong> <span class="status-pill ' + ZY.statusClass(s.status) + '">' + ZY.statusLabel(s.status) + '</span><div class="small muted">' + ZY.fmtDateTime(s.time) + ' · 不适 ' + s.severity + '/10</div></div>' +
          '<button class="btn btn-xs btn-soft" type="button" data-action="symptom-to-guide-close" data-id="' + s.id + '">用药参考</button></div>';
      }).join('') + '</div>' : '<p class="small muted mb-12">这个部位最近没有记录到不舒服的信号。</p>') +
      (guideForArea.length ? '<div class="mt-16"><div class="field-label mb-12">该部位对应的用药与护理参考</div><div class="chip-row">' + guideForArea.map(function (g) { return '<button type="button" class="chip" data-action="area-go-guide" data-guide-id="' + g.id + '">' + g.icon + ' ' + esc(g.title) + '</button>'; }).join('') + '</div></div>' : '');

    openModal({
      title: '部位：' + area.name,
      subtitle: '查看历史小信号，或记录这个部位的新状况',
      body: body,
      foot: '<span class="small muted">身体信号持续不缓解请及时面诊</span><div class="modal-foot-right"><button class="btn btn-primary" type="button" data-action="area-new-symptom" data-area-id="' + area.id + '">+ 记录该部位症状</button></div>'
    });
  }

  /* ==================== 就诊摘要与数据管理 ==================== */
  function openSummaryModal() {
    var sum = window.ZY.views.buildSummary();
    window.ZY.views._lastSummaryText = sum.text;
    openModal({
      title: '生成就诊摘要',
      subtitle: '把最近的症状、诱因间隔、用药和效果浓缩成一页，问诊不慌张',
      size: 'modal-lg',
      body: sum.html,
      foot: '<span class="small muted">不包含任何隐私上传 · 打印只输出本摘要</span><div class="modal-foot-right">' +
        '<button class="btn btn-soft" type="button" data-action="copy-summary">复制纯文本</button>' +
        '<button class="btn btn-primary" type="button" data-action="print-summary">打印 / 另存为 PDF</button></div>'
    });
  }

  function openSettingsModal() {
    var raw = '';
    try { raw = localStorage.getItem(ZY.STORAGE_KEY) || ''; } catch (e) {}
    var kb = (raw.length / 1024).toFixed(1);
    var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var notifState = ('Notification' in window) ? Notification.permission : 'unsupported';

    var body =
      '<div class="card card-pad mb-16" style="box-shadow:none"><h4 class="mb-12">本地数据概览</h4>' +
        '<p class="small muted">诱因 ' + ZY.state.triggers.length + ' 条 · 症状 ' + ZY.state.symptoms.length + ' 条 · 用药方案 ' + ZY.state.meds.length + ' 个 · 用药流水 ' + ZY.state.medLogs.length + ' 条 · 每日打卡 ' + ZY.state.dailyLogs.length + ' 天（约占用 ' + kb + ' KB）。</p>' +
        '<p class="small muted mt-8">浏览器清理缓存或换电脑/换浏览器会清空本页数据，建议定期导出 JSON 备份。</p></div>' +

      '<div class="detail-section"><h4>外观与提醒</h4>' +
        '<div class="switch-row"><div><strong style="font-size:13.5px">深色模式</strong><div class="small muted">适合夜间打卡记录</div></div><button class="btn btn-soft btn-sm" type="button" data-action="toggle-theme">' + (theme === 'dark' ? '切换为浅色模式' : '切换为深色模式') + '</button></div>' +
        '<div class="switch-row"><div><strong style="font-size:13.5px">网页内定时提醒</strong><div class="small muted">需保持本网页处于打开状态（纯静态网页无后台服务器）。当前通知权限：' + esc(notifState) + '</div></div><button class="btn btn-soft btn-sm" type="button" data-action="enable-notify">开启提醒</button></div>' +
      '</div>' +

      '<div class="detail-section"><h4>备份与恢复</h4><div class="chip-row">' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="export-json">⬇ 导出完整 JSON 备份</button>' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="import-json">⬆ 从 JSON 备份恢复</button>' +
      '</div></div>' +

      '<div class="detail-section"><h4>导出 Excel 可用表格（UTF-8 CSV）</h4><div class="chip-row">' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="export-csv" data-kind="triggers">诱因与症状 CSV</button>' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="export-csv" data-kind="meds">最近用药 CSV</button>' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="export-csv" data-kind="daily">睡眠与出汗 CSV</button>' +
      '</div></div>' +

      '<div class="detail-section" style="margin-bottom:0"><h4>演示数据与重置</h4><div class="chip-row">' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="clear-demo-data">清除演示数据</button>' +
        '<button class="btn btn-soft btn-sm" type="button" data-action="restore-demo">重置为演示数据</button>' +
        '<button class="btn btn-danger-soft btn-sm" type="button" data-action="wipe-all">清空全部个人记录</button>' +
      '</div><input type="file" id="import-file-input" accept=".json,application/json" style="display:none" /></div>';

    openModal({ title: '数据备份与设置', subtitle: '本地存储 · 隐私由你掌控', size: 'modal-lg', body: body });
  }

  function doExportJSON() {
    var payload = JSON.stringify(Object.assign({ exportedAt: new Date().toISOString(), app: 'zhiyin-health' }, ZY.state), null, 2);
    downloadFile('知因健康备份_' + ZY.todayStr() + '.json', payload, 'application/json;charset=utf-8');
    toast('已导出 JSON 备份文件');
  }

  function doExportCSV(kind) {
    var s = ZY.state, csv = '', name = '';
    if (kind === 'triggers') {
      var rows = [['类型', '时间', '名称/事件', '分类/部位', '严重度或强度', '状态', '关联诱因', '标签', '备注/细节']];
      s.triggers.forEach(function (t) { rows.push(['诱因', ZY.fmtDateTime(t.time, true), t.title, t.category, (t.intensity || '') + '/5', '', '', (t.tags || []).join('；'), (t.detail || '') + ' ' + (t.note || '')]); });
      s.symptoms.forEach(function (x) {
        var tts = x.triggerIds.map(function (id) { var t = ZY.triggerById(id); return t ? t.title : ''; }).filter(Boolean).join('；');
        rows.push(['症状', ZY.fmtDateTime(x.time, true), x.name, ZY.areaById(x.area).name, x.severity + '/10', ZY.statusLabel(x.status), tts, '', x.note || '']);
      });
      csv = ZY.toCSV(rows); name = '诱因与症状记录_' + ZY.todayStr() + '.csv';
    } else if (kind === 'meds') {
      var r2 = [['时间', '药品名称', '剂量', '途径', '用药原因', '效果', '副作用', '备注']];
      s.medLogs.slice().sort(function (a, b) { return new Date(b.time) - new Date(a.time); }).forEach(function (l) {
        r2.push([ZY.fmtDateTime(l.time, true), l.name, l.doseText, l.route, l.reason, l.effect, l.sideEffect, l.note]);
      });
      csv = ZY.toCSV(r2); name = '最近用药流水_' + ZY.todayStr() + '.csv';
    } else {
      var r3 = [['日期', '入睡时间', '起床时间', '睡眠时长(小时)', '睡眠质量(1-5)', '醒来次数', '手心出汗(0无-3汗湿)', '出汗场景', '压力(1-5)', '精神心情(1-5)', '备注']];
      s.dailyLogs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).forEach(function (d) {
        r3.push([d.date, d.bedtime, d.wakeTime, (d.durationMin / 60).toFixed(2), d.sleepQuality, d.awakenings, d.palmSweat, d.sweatScene, d.stress, d.mood, d.note]);
      });
      csv = ZY.toCSV(r3); name = '睡眠与手心出汗日记_' + ZY.todayStr() + '.csv';
    }
    downloadFile(name, csv, 'text/csv;charset=utf-8');
    toast('CSV 表格已下载，可直接用 Excel 打开');
  }

  function handleImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var obj = JSON.parse(String(reader.result));
        var keys = ['triggers', 'symptoms', 'meds', 'medLogs', 'dailyLogs'];
        var validCount = keys.filter(function (k) { return Array.isArray(obj[k]); }).length;
        if (!validCount) throw new Error('not valid');
        askConfirm('确认从备份恢复？', '备份文件包含约 <strong>' + (obj.triggers || []).length + '</strong> 条诱因、<strong>' + (obj.symptoms || []).length + '</strong> 条症状记录。恢复后会<strong>覆盖当前浏览器中的记录</strong>（建议先导出当前数据备份）。', '确认覆盖恢复', false).then(function (ok) {
          if (!ok) return;
          ZY.replaceState(obj);
          ZY.views.renderAll();
          closeModal();
          toast('备份数据已成功恢复');
        });
      } catch (e) {
        toast('备份文件格式不正确，未做任何更改', 'error');
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(ZY.THEME_KEY, theme); } catch (e) {}
  }

  /* 网页内定时提醒（页面打开期间有效） */
  var notifiedSlots = {};
  setInterval(function () {
    try {
      var now = new Date();
      var hm = ZY.pad2(now.getHours()) + ':' + ZY.pad2(now.getMinutes());
      var today = ZY.todayStr();
      ZY.state.meds.forEach(function (m) {
        if (m.status !== 'active' || !Array.isArray(m.times)) return;
        m.times.forEach(function (t) {
          var key = today + '|' + m.id + '|' + t;
          if (t === hm && !notifiedSlots[key]) {
            notifiedSlots[key] = true;
            toast('⏰ 到服药时间啦：' + m.name + '（' + m.dose + '，' + (m.route || '口服') + '）', 'warn');
            if ('Notification' in window && Notification.permission === 'granted') {
              try { new Notification('知因健康 · 用药提醒', { body: m.name + ' ' + m.dose + '（' + (m.route || '口服') + '）\n请核对说明书，服后记得打卡' }); } catch (e) {}
            }
          }
        });
      });
    } catch (e) {}
  }, 20000);

  /* ==================== 每日打卡交互辅助 ==================== */
  function collectDailyForm() {
    var date = document.getElementById('d-date').value;
    var bedtime = document.getElementById('d-bedtime').value;
    var wake = document.getElementById('d-wake').value;
    if (!date || !bedtime || !wake) { toast('请把日期、入睡时间、起床时间填完整', 'warn'); return null; }
    function activeVal(group, fallback) {
      var el = document.querySelector('[data-scale-group="' + group + '"].active');
      return el ? Number(el.getAttribute('data-scale-val')) : fallback;
    }
    var swEl = document.querySelector('[data-sweat-level].active');
    var scEl = document.querySelector('[data-sweat-scene].active');
    var palmSweat = swEl ? Number(swEl.getAttribute('data-sweat-level')) : 0;
    var scene = scEl ? scEl.getAttribute('data-sweat-scene') : (palmSweat ? '安静状态' : '无');
    return {
      date: date, bedtime: bedtime, wakeTime: wake,
      durationMin: ZY.computeSleepDuration(bedtime, wake),
      sleepQuality: activeVal('sleepQuality', 3),
      awakenings: Math.max(0, Number(document.getElementById('d-awakenings').value) || 0),
      napMin: Math.max(0, Number(document.getElementById('d-nap').value) || 0),
      palmSweat: palmSweat, sweatScene: palmSweat === 0 ? (scene === '无' ? '无' : scene) : (scene === '无' ? '安静状态' : scene),
      stress: activeVal('stress', 2), mood: activeVal('mood', 3),
      note: (document.getElementById('d-note').value || '').trim()
    };
  }

  function saveDaily() {
    var data = collectDailyForm();
    if (!data) return;
    var existing = null;
    ZY.state.dailyLogs.forEach(function (d) { if (d.date === data.date) existing = d; });
    if (existing) Object.assign(existing, data);
    else ZY.state.dailyLogs.push(data);
    ui.dailyDate = data.date;
    afterDataChange();
    toast('已保存 ' + data.date + ' 的睡眠与出汗记录');
  }

  /* ==================== 事件委托 ==================== */
  document.addEventListener('click', function (e) {
    // 弹窗遮罩与关闭按钮
    if (e.target.getAttribute('data-backdrop')) { closeModal(); return; }
    // 包装图放大灯箱优先处理（不关闭底层详情弹窗）
    var lbRoot = document.getElementById('lightbox-root');
    if (lbRoot && lbRoot.innerHTML) {
      if (e.target.hasAttribute('data-lb-bg') || e.target.closest('[data-lb-close]')) { closeLightbox(); return; }
      return;
    }
    if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
    if (e.target.closest('[data-confirm-cancel]')) { finishConfirm(false); return; }
    if (e.target.closest('[data-confirm-yes]')) { finishConfirm(true); return; }

    var navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.preventDefault();
      closeModal();
      navigate(navEl.getAttribute('data-nav'));
      return;
    }

    var quickEl = e.target.closest('[data-quick]');
    if (quickEl) {
      var q = quickEl.getAttribute('data-quick');
      closeModal();
      if (q === 'trigger') openTriggerModal();
      else if (q === 'symptom') openSymptomModal();
      else if (q === 'medlog') openMedLogModal();
      else if (q === 'daily') {
        ui.dailyDate = ZY.todayStr();
        navigate('daily');
        setTimeout(function () {
          var el = document.getElementById('d-date');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
      return;
    }

    // 桑基图连线点击
    var flowPath = e.target.closest('[data-flow-idx]');
    if (flowPath) {
      var idx = Number(flowPath.getAttribute('data-flow-idx'));
      var link = ZY.views.flowLinks[idx];
      if (link) {
        ui.trigFilter.q = link.left;
        ui.trigFilter.category = '全部';
        ui.trigFilter.mode = 'all';
        navigate('triggers');
        toast('已按该诱因筛选：' + link.left);
      }
      return;
    }

    // 每日打卡小组件（只切换 class，不重绘输入框）
    var swBtn = e.target.closest('[data-sweat-level]');
    if (swBtn) {
      document.querySelectorAll('[data-sweat-level]').forEach(function (b) { b.classList.toggle('active', b === swBtn); });
      var lv = Number(swBtn.getAttribute('data-sweat-level'));
      var sceneBtns = document.querySelectorAll('[data-sweat-scene]');
      if (lv === 0) {
        sceneBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sweat-scene') === '无'); });
      } else {
        var hasNonZero = false;
        sceneBtns.forEach(function (b) { if (b.classList.contains('active') && b.getAttribute('data-sweat-scene') !== '无') hasNonZero = true; });
        if (!hasNonZero) sceneBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sweat-scene') === '安静状态'); });
      }
      return;
    }
    var scBtn = e.target.closest('[data-sweat-scene]');
    if (scBtn) {
      document.querySelectorAll('[data-sweat-scene]').forEach(function (b) { b.classList.toggle('active', b === scBtn); });
      var sval = scBtn.getAttribute('data-sweat-scene');
      if (sval !== '无') {
        var activeLv = document.querySelector('[data-sweat-level].active');
        if (activeLv && Number(activeLv.getAttribute('data-sweat-level')) === 0) {
          document.querySelectorAll('[data-sweat-level]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sweat-level') === '1'); });
        }
      }
      return;
    }
    var scaleBtn = e.target.closest('[data-scale-group]');
    if (scaleBtn) {
      var grp = scaleBtn.getAttribute('data-scale-group');
      document.querySelectorAll('[data-scale-group="' + grp + '"]').forEach(function (b) { b.classList.toggle('active', b === scaleBtn); });
      return;
    }
    var tIntBtn = e.target.closest('[data-trig-intensity]');
    if (tIntBtn) {
      document.querySelectorAll('[data-trig-intensity]').forEach(function (b) { b.classList.toggle('active', b === tIntBtn); });
      document.getElementById('t-intensity').value = tIntBtn.getAttribute('data-trig-intensity');
      return;
    }

    var actEl = e.target.closest('[data-action]');
    if (!actEl) return;
    var action = actEl.getAttribute('data-action');
    var id = actEl.getAttribute('data-id');

    switch (action) {
      case 'edit-trigger': openTriggerModal(id); break;
      case 'delete-trigger':
        askConfirm('删除这条诱因记录？', '删除诱因不会删除已经出现的症状，症状只是不再显示与该诱因的关联。', '删除', true).then(function (ok) {
          if (!ok) return;
          ZY.state.triggers = ZY.state.triggers.filter(function (t) { return t.id !== id; });
          ZY.state.symptoms.forEach(function (s) { s.triggerIds = (s.triggerIds || []).filter(function (tid) { return tid !== id; }); });
          afterDataChange(); toast('诱因已删除');
        });
        break;
      case 'edit-symptom': openSymptomModal(id); break;
      case 'link-symptom-from-trigger': {
        var tg = ZY.triggerById(id);
        openSymptomModal(null, { triggerIds: tg ? [id] : [] });
        break;
      }
      case 'link-triggers-to-sym': openSymptomModal(id); break;
      case 'symptom-to-guide': case 'symptom-to-guide-close': {
        var sym = findSym(id);
        var gid = sym && (sym.guideId || (ZY.symCatById(sym.symptomId) && ZY.symCatById(sym.symptomId).guideId));
        closeModal();
        if (gid) { ui.guideId = gid; navigate('guide'); }
        else toast('该自定义症状暂无专属向导，可在科普库查常见药或生成就诊摘要咨询医生', 'warn');
        break;
      }
      case 'delete-symptom':
        askConfirm('删除这条症状记录？', '删除后不可恢复（可在“设置”里提前导出 JSON 备份）。', '删除', true).then(function (ok) {
          if (!ok) return;
          ZY.state.symptoms = ZY.state.symptoms.filter(function (s) { return s.id !== id; });
          afterDataChange(); toast('症状记录已删除');
        });
        break;
      case 'save-trigger': saveTrigger(actEl.getAttribute('data-id') || null); break;
      case 'save-symptom': saveSymptom(actEl.getAttribute('data-id') || null); break;
      case 'apply-trig-preset': {
        var p = D.TRIGGER_PRESETS[Number(actEl.getAttribute('data-idx'))];
        if (!p) break;
        document.getElementById('t-title').value = p.title;
        document.getElementById('t-cat').value = p.category;
        document.getElementById('t-detail').value = p.detail || '';
        document.querySelectorAll('.t-tag-cb').forEach(function (cb) { cb.checked = p.tags.indexOf(cb.value) !== -1; });
        toast('已填入场景模板，可按实际情况修改', 'success');
        break;
      }
      case 'sym-auto-link': {
        var cid = actEl.getAttribute('data-cat-id');
        var catObj = ZY.symCatById(cid);
        var symTimeVal = document.getElementById('s-time').value;
        var symMs = symTimeVal ? new Date(symTimeVal).getTime() : Date.now();
        var n = 0;
        document.querySelectorAll('.s-trig-cb').forEach(function (cb) {
          var t = ZY.triggerById(cb.value);
          if (!t || !catObj) return;
          var diff = symMs - new Date(t.time).getTime();
          var match = (catObj.hints || []).some(function (h) { return (t.tags || []).indexOf(h) !== -1; });
          if (match && diff >= 0 && diff <= 72 * 3600000) { cb.checked = true; n++; }
        });
        toast(n ? ('已帮你勾选 ' + n + ' 个“时间合理且标签相符”的近期诱因，可自行调整') : '暂未找到“症状前 72 小时内且标签相符”的诱因，可手动勾选', n ? 'success' : 'warn');
        break;
      }
      case 'trig-cat':
        ui.trigFilter.category = actEl.getAttribute('data-cat');
        actEl.parentNode.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === actEl); });
        ZY.views.renderTriggerResults();
        break;
      case 'filter-tag':
        ui.trigFilter.q = actEl.getAttribute('data-tag');
        ui.trigFilter.category = '全部';
        navigate('triggers');
        break;

      case 'select-guide':
        ui.guideId = actEl.getAttribute('data-guide-id');
        ZY.views.renderByView('guide');
        break;
      case 'guide-add-plan': {
        var gm = ZY.medById(actEl.getAttribute('data-med-id'));
        var gg = ZY.guideById(actEl.getAttribute('data-guide-id'));
        var relatedSym = ZY.state.symptoms.filter(function (s) { return s.guideId === (gg && gg.id) && s.status !== 'resolved'; })[0];
        openMedPlanModal({
          medId: gm.id, purpose: gm.id === 'adapalene' || gm.id === 'bpo' ? '改善面部痘痘' : (gg ? '缓解' + gg.title : ''),
          symptomId: relatedSym ? relatedSym.id : '',
          note: (relatedSym ? '' : '') + (gm.tips || '')
        });
        break;
      }
      case 'guide-log-med': {
        var gm2 = ZY.medById(actEl.getAttribute('data-med-id'));
        var gg2 = ZY.guideById(actEl.getAttribute('data-guide-id'));
        openMedLogModal({ medId: gm2.id, reason: gg2 ? gg2.title : '' });
        break;
      }
      case 'guide-log-symptom': {
        var g3 = ZY.guideById(actEl.getAttribute('data-guide-id'));
        var matchingCat = D.SYMPTOM_CATALOG.filter(function (sc) { return sc.guideId === (g3 && g3.id); })[0];
        openSymptomModal(null, matchingCat ? { symptomId: matchingCat.id } : { name: g3.title });
        break;
      }

      case 'zoom-pack': {
        var zm = ZY.medById(actEl.getAttribute('data-med-id'));
        var zIdx = Number(actEl.getAttribute('data-pack-idx') || 0);
        if (zm && zm.packaging && zm.packaging[zIdx]) {
          var zp = zm.packaging[zIdx];
          openLightbox(zp.src, (zp.brand || zm.name) + ' · ' + zm.name, zp.caption || '');
        }
        break;
      }
      case 'open-med-detail': openMedDetail(actEl.getAttribute('data-med-id')); break;
      case 'detail-plan': {
        var did = actEl.getAttribute('data-med-id');
        var dm = ZY.medById(did);
        if (dm && dm.rxStatus === 'Rx') {
          askConfirm('本品为处方药（须医生处方）', '【' + esc(dm.name) + '】属于处方药抗生素，需凭医生处方使用，且青霉素过敏者可能产生严重过敏反应。请确认你已经就诊并由医生开具了处方。', '已由医生开处方，继续', false).then(function (ok) {
            if (ok) openMedPlanModal({ medId: did });
          });
        } else {
          openMedPlanModal({ medId: did });
        }
        break;
      }
      case 'detail-log': openMedLogModal({ medId: actEl.getAttribute('data-med-id') }); break;
      case 'lib-cat':
        ui.libFilter.category = actEl.getAttribute('data-cat');
        actEl.parentNode.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === actEl); });
        ZY.views.renderLibraryResults();
        break;

      case 'area-click': openAreaModal(actEl.getAttribute('data-area-id')); break;
      case 'area-go-guide': closeModal(); ui.guideId = actEl.getAttribute('data-guide-id'); navigate('guide'); break;
      case 'area-new-symptom': {
        var aid = actEl.getAttribute('data-area-id');
        var scForArea = D.SYMPTOM_CATALOG.filter(function (s) { return s.area === aid; })[0];
        closeModal();
        openSymptomModal(null, { area: aid, symptomId: scForArea ? scForArea.id : 'other' });
        break;
      }

      case 'open-plan-modal': openMedPlanModal({ id: id || null }); break;
      case 'edit-plan': openMedPlanModal({ id: id }); break;
      case 'open-medlog-modal': openMedLogModal(); break;
      case 'edit-medlog': openMedLogModal({ id: id }); break;
      case 'check-plan-now': openMedLogModal({ planId: id }); break;
      case 'complete-plan': {
        var pl = findPlan(id);
        if (pl) { pl.status = 'completed'; afterDataChange(); toast('已标记结束疗程「' + pl.name + '」'); }
        break;
      }
      case 'resume-plan': {
        var pl2 = findPlan(id);
        if (pl2) { pl2.status = 'active'; afterDataChange(); toast('已恢复方案「' + pl2.name + '」'); }
        break;
      }
      case 'med-plan-filter': ui.medPlanFilter = actEl.getAttribute('data-mode'); ZY.views.renderByView('meds'); break;
      case 'time-preset': {
        var pn = Number(actEl.getAttribute('data-n'));
        var presets = { 1: '09:00', 2: '08:00, 20:00', 3: '08:00, 14:00, 20:00', 4: '08:00, 13:00, 17:00, 21:00' };
        document.getElementById('p-times').value = presets[pn] || presets[2];
        document.getElementById('p-frequency').value = '每日 ' + pn + ' 次';
        break;
      }
      case 'save-medlog': saveMedLog(actEl.getAttribute('data-id') || null, actEl.getAttribute('data-plan-id') || '', actEl.getAttribute('data-slot') || ''); break;
      case 'save-plan': savePlan(actEl.getAttribute('data-id') || null); break;
      case 'delete-medlog':
        askConfirm('删除这条用药流水？', '如果它来自今日服药勾选打卡，删除后该时间点会恢复为“待服”。', '删除', true).then(function (ok) {
          if (!ok) return;
          ZY.state.medLogs = ZY.state.medLogs.filter(function (l) { return l.id !== id; });
          afterDataChange(); toast('已删除该条用药记录');
        });
        break;

      case 'daily-range': ui.dailyRange = Number(actEl.getAttribute('data-range')) || 14; ZY.views.renderByView('daily'); break;
      case 'edit-daily': ui.dailyDate = actEl.getAttribute('data-date'); ZY.views.renderByView('daily'); break;
      case 'save-daily': saveDaily(); break;
      case 'copy-prev-daily': {
        var curDate = document.getElementById('d-date').value || ZY.todayStr();
        var prevDate = ZY.addDays(curDate, -1);
        var prev = ZY.state.dailyLogs.filter(function (d) { return d.date === prevDate; })[0];
        if (!prev) { toast('前一天（' + prevDate + '）还没有记录可沿用', 'warn'); break; }
        var tempFormFields = { 'd-bedtime': prev.bedtime, 'd-wake': prev.wakeTime, 'd-awakenings': prev.awakenings, 'd-nap': prev.napMin, 'd-note': prev.note || '' };
        Object.keys(tempFormFields).forEach(function (k) { var el = document.getElementById(k); if (el) el.value = tempFormFields[k]; });
        var prevSw = document.querySelector('[data-sweat-level="' + (prev.palmSweat || 0) + '"]');
        if (prevSw) prevSw.click();
        ['sleepQuality', 'stress', 'mood'].forEach(function (g) {
          var b = document.querySelector('[data-scale-group="' + g + '"][data-scale-val="' + prev[g] + '"]');
          if (b) b.click();
        });
        document.getElementById('d-duration-preview').textContent = ZY.fmtDur(ZY.computeSleepDuration(prev.bedtime, prev.wakeTime));
        toast('已载入昨日（' + prevDate + '）的数据到表单，确认无误后点「保存这一天」');
        break;
      }
      case 'delete-daily':
        askConfirm('删除这一天的打卡？', '日期：' + actEl.getAttribute('data-date'), '删除', true).then(function (ok) {
          if (!ok) return;
          var dd = actEl.getAttribute('data-date');
          ZY.state.dailyLogs = ZY.state.dailyLogs.filter(function (x) { return x.date !== dd; });
          afterDataChange(); toast('已删除 ' + dd + ' 的记录');
        });
        break;

      case 'open-summary': openSummaryModal(); break;
      case 'copy-summary': {
        var txt = ZY.views._lastSummaryText || window.ZY.views.buildSummary().text;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { toast('已复制纯文本摘要，可直接粘贴发送给医生'); }, function () { fallbackCopy(txt); });
        } else fallbackCopy(txt);
        break;
      }
      case 'print-summary': {
        var s2 = window.ZY.views.buildSummary();
        document.getElementById('print-root').innerHTML = s2.printHtml;
        setTimeout(function () { window.print(); }, 80);
        break;
      }

      case 'toggle-theme':
        applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        openSettingsModal();
        break;
      case 'enable-notify':
        if (!('Notification' in window)) { toast('当前浏览器不支持桌面通知，但页面打开时仍会有屏幕提醒', 'warn'); break; }
        Notification.requestPermission().then(function (p) {
          toast(p === 'granted' ? '通知已授权！保持本页面打开即可按时收到提醒' : '未获得通知权限，但保持页面打开时仍会弹出屏幕提醒', p === 'granted' ? 'success' : 'warn');
          openSettingsModal();
        });
        break;
      case 'export-json': doExportJSON(); break;
      case 'import-json': {
        var inp = document.getElementById('import-file-input');
        if (inp) inp.click();
        break;
      }
      case 'export-csv': doExportCSV(actEl.getAttribute('data-kind')); break;
      case 'clear-demo-data':
        askConfirm('清除所有演示数据？', '只删除系统自带的示例记录（周黑鸭、办公椅着凉等标记为演示的数据），<strong>你自己新增的记录会保留</strong>。', '清除演示数据', false).then(function (ok) {
          if (!ok) return;
          ZY.state.triggers = ZY.state.triggers.filter(function (t) { return !t.isDemo; });
          ZY.state.symptoms = ZY.state.symptoms.filter(function (s) { return !s.isDemo; });
          ZY.state.meds = ZY.state.meds.filter(function (m) { return !m.isDemo; });
          ZY.state.medLogs = ZY.state.medLogs.filter(function (l) { return !l.isDemo; });
          ZY.state.dailyLogs = ZY.state.dailyLogs.filter(function (d) { return !d.isDemo; });
          ZY.state.bannerDismissed = true;
          afterDataChange(); closeModal(); toast('演示数据已清除，现在记录完全属于你');
        });
        break;
      case 'restore-demo':
        askConfirm('重置为演示数据？', '这会<strong>覆盖当前所有记录</strong>并恢复初始示例。确定继续吗？', '覆盖并重置', true).then(function (ok) {
          if (!ok) return;
          var fresh = ZY.D.buildSeedData();
          fresh.bannerDismissed = false;
          ZY.replaceState(fresh);
          afterDataChange(); closeModal(); toast('已恢复初始演示数据');
        });
        break;
      case 'wipe-all':
        askConfirm('清空全部个人记录？', '这会删除你在本浏览器中记录的所有诱因、症状、用药与睡眠数据，且无法撤销！建议先导出 JSON 备份。确定清空吗？', '我已了解，全部清空', true).then(function (ok) {
          if (!ok) return;
          ZY.replaceState(ZY.defaultState());
          ZY.state.bannerDismissed = true;
          ZY.saveState();
          afterDataChange(); closeModal(); toast('已清空所有本地记录');
        });
        break;
    }
  });

  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制纯文本摘要'); } catch (e) { toast('复制失败，请手动选择文本复制', 'warn'); }
    document.body.removeChild(ta);
  }

  // 勾选今日服药时间点 -> 自动生成/移除用药流水
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-slot-check')) {
      var key = el.getAttribute('data-slot-check');
      var parts = key.split('|');
      var planId = parts[0], slotTime = parts[1];
      var plan = findPlan(planId);
      var today = ZY.todayStr();
      var foundLog = ZY.state.medLogs.filter(function (l) {
        return l.planId === planId && l.slotTime === slotTime && ZY.dateKeyLocal(l.time) === today;
      })[0];

      if (el.checked && !foundLog && plan) {
        ZY.state.medLogs.push({
          id: ZY.uid('ml'), planId: plan.id, slotTime: slotTime, medId: plan.medId || '',
          name: plan.name, doseText: plan.dose, route: plan.route || '口服',
          time: new Date().toISOString(), reason: plan.purpose || '按计划服药/使用',
          effect: '刚服用', sideEffect: '', note: '今日服药清单打卡'
        });
        afterDataChange();
        toast('已打卡：' + plan.name + ' ' + plan.dose + '（可在用药流水中补充用后效果）');
      } else if (!el.checked && foundLog) {
        ZY.state.medLogs = ZY.state.medLogs.filter(function (l) { return l.id !== foundLog.id; });
        afterDataChange();
        toast('已取消该时间点的打卡记录');
      }
      return;
    }

    if (el.id === 'import-file-input' && el.files && el.files[0]) {
      handleImportFile(el.files[0]);
      el.value = '';
      return;
    }
    if (el.id === 'trig-range') { ui.trigFilter.range = el.value; ZY.views.renderTriggerResults(); }
    if (el.id === 'trig-mode') { ui.trigFilter.mode = el.value; ZY.views.renderTriggerResults(); }
    if (el.id === 'medlog-effect') { ui.medLogFilter.effect = el.value; ZY.views.renderMedLogResults(); }
    if (el.id === 'medlog-range') { ui.medLogFilter.range = el.value; ZY.views.renderMedLogResults(); }
    if (el.id === 'd-date') { ui.dailyDate = el.value; ZY.views.renderByView('daily'); }
    if (el.hasAttribute('data-live') && el.getAttribute('data-live') === 'daily-time') {
      var dur = ZY.computeSleepDuration(document.getElementById('d-bedtime').value, document.getElementById('d-wake').value);
      var pv = document.getElementById('d-duration-preview');
      if (pv) pv.textContent = ZY.fmtDur(dur);
    }
    if (el.hasAttribute('data-live') && el.getAttribute('data-live') === 'trig-also-sym') {
      var box = document.getElementById('t-sym-extra');
      if (box) box.style.display = el.checked ? 'grid' : 'none';
    }
    if (el.hasAttribute('data-live') && el.getAttribute('data-live') === 'sym-cat') {
      var sc = ZY.symCatById(el.value);
      if (sc) {
        document.getElementById('s-name').value = sc.name;
        document.getElementById('s-area').value = sc.area;
      }
    }
    if (el.hasAttribute('data-live') && el.getAttribute('data-live') === 'ml-lib') {
      var m = ZY.medById(el.value);
      if (m) {
        document.getElementById('ml-name').value = m.name;
        document.getElementById('ml-dose').value = m.defaultDose;
        document.getElementById('ml-route').value = m.route;
        if (m.rxStatus === 'Rx') toast('处方药提醒：' + m.name + ' 须遵医嘱使用', 'warn');
      }
    }
    if (el.hasAttribute('data-live') && el.getAttribute('data-live') === 'p-lib') {
      var mp = ZY.medById(el.value);
      if (mp) {
        document.getElementById('p-name').value = mp.name;
        document.getElementById('p-dose').value = mp.defaultDose;
        document.getElementById('p-route').value = mp.route;
        document.getElementById('p-times').value = (mp.defaultTimes || ['09:00']).join(', ');
        document.getElementById('p-frequency').value = mp.freqShort || inferFreqText(mp);
        document.getElementById('p-note').value = mp.tips || '';
        if (mp.rxStatus === 'Rx') toast('处方药提醒：' + mp.name + ' 须按医生处方填写疗程', 'warn');
      }
    }
    if (el.hasAttribute('data-redflag-check')) {
      var idx = Number(el.getAttribute('data-redflag-check'));
      var arr = ui.guideRedFlags[ui.guideId] || (ui.guideRedFlags[ui.guideId] = []);
      var pos = arr.indexOf(idx);
      if (el.checked && pos === -1) arr.push(idx);
      if (!el.checked && pos !== -1) arr.splice(pos, 1);
      var alertBox = document.getElementById('guide-redflag-alert');
      if (alertBox) {
        alertBox.hidden = arr.length === 0;
        var deptText = ZY.guideById(ui.guideId) ? ZY.guideById(ui.guideId).dept : '医院';
        alertBox.innerHTML = '⚠ 你已勾选 ' + arr.length + ' 项红旗信号。出现以上情况不建议只靠自行买药处理，建议尽快前往 <strong>' + esc(deptText) + '</strong> 面诊（若呼吸困难、剧烈胸痛等急症请立即拨打 120）。也可以生成就诊摘要带去给医生看。';
      }
    }
  });

  // 搜索输入实时筛选（局部更新结果区，保持焦点不丢）
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.id === 'trig-q') { ui.trigFilter.q = el.value; ZY.views.renderTriggerResults(); }
    if (el.id === 'lib-q') { ui.libFilter.q = el.value; ZY.views.renderLibraryResults(); }
    if (el.id === 'medlog-q') { ui.medLogFilter.q = el.value; ZY.views.renderMedLogResults(); }
    if (el.getAttribute('data-live') === 'sym-sev') {
      var sv = document.getElementById('s-sev-val');
      if (sv) sv.textContent = el.value + ' / 10';
    }
    if (el.getAttribute('data-live') === 'daily-time') {
      var dur = ZY.computeSleepDuration(document.getElementById('d-bedtime').value, document.getElementById('d-wake').value);
      var pv = document.getElementById('d-duration-preview');
      if (pv) pv.textContent = ZY.fmtDur(dur);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var lbR = document.getElementById('lightbox-root');
      if (lbR && lbR.innerHTML) closeLightbox();
      else if (document.getElementById('modal-root').innerHTML) closeModal();
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('med-lib-card')) {
      e.preventDefault();
      openMedDetail(e.target.getAttribute('data-med-id'));
    }
  });

  window.addEventListener('hashchange', function () {
    applyRoute(location.hash.replace('#', '') || 'dashboard');
  });

  // 顶部与底部固定按钮
  document.getElementById('btn-summary-sidebar').addEventListener('click', openSummaryModal);
  document.getElementById('btn-summary-footer').addEventListener('click', openSummaryModal);
  document.getElementById('btn-settings').addEventListener('click', openSettingsModal);
  document.getElementById('btn-settings-top').addEventListener('click', openSettingsModal);
  document.getElementById('btn-hide-demo-banner').addEventListener('click', function () {
    ZY.state.bannerDismissed = true;
    ZY.saveState();
    document.getElementById('demo-banner').hidden = true;
  });
  document.getElementById('btn-clear-demo').addEventListener('click', function () {
    ZY.state.triggers = ZY.state.triggers.filter(function (t) { return !t.isDemo; });
    ZY.state.symptoms = ZY.state.symptoms.filter(function (s) { return !s.isDemo; });
    ZY.state.meds = ZY.state.meds.filter(function (m) { return !m.isDemo; });
    ZY.state.medLogs = ZY.state.medLogs.filter(function (l) { return !l.isDemo; });
    ZY.state.dailyLogs = ZY.state.dailyLogs.filter(function (d) { return !d.isDemo; });
    ZY.state.bannerDismissed = true;
    afterDataChange();
    toast('演示数据已清除，开始记录你自己的健康线索吧');
  });

  // 启动
  (function init() {
    var theme = 'light';
    try { theme = localStorage.getItem(ZY.THEME_KEY) || 'light'; } catch (e) {}
    applyTheme(theme);
    ZY.loadState();
    var hashView = location.hash.replace('#', '') || 'dashboard';
    applyRoute(hashView);
  })();
})();
