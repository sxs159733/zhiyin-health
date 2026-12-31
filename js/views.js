/* 知因健康 · 六大视图与就诊摘要渲染 */
(function () {
  'use strict';

  var ZY = window.ZY;
  var D = ZY.D;
  var Charts = window.ZY_CHARTS;
  var esc = ZY.esc;

  function ui() { return window.ZY_APP.ui; }
  function st() { return ZY.state; }

  function icon(id) { return '<svg class="icon"><use href="#' + id + '"/></svg>'; }

  function emptyState(emoji, title, desc, btnHtml) {
    return '<div class="empty-state"><div class="empty-state-icon">' + emoji + '</div><h4>' + esc(title) + '</h4><p class="small">' + esc(desc || '') + '</p>' + (btnHtml ? '<div class="mt-16">' + btnHtml + '</div>' : '') + '</div>';
  }

  function areaSymptomsCount(areaId) {
    return st().symptoms.filter(function (s) { return s.area === areaId && s.status !== 'resolved'; }).length;
  }

  /* ==================== 1. 健康总览 ==================== */
  function renderDashboard() {
    var s = st();
    var now = new Date();
    var hour = now.getHours();
    var greet = hour < 6 ? '夜深了，早点休息' : (hour < 11 ? '早上好' : (hour < 14 ? '中午好' : (hour < 18 ? '下午好' : '晚上好')));
    var dateLabel = (now.getMonth() + 1) + '月' + now.getDate() + '日 ' + ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][now.getDay()];

    var ongoing = s.symptoms.filter(function (x) { return x.status !== 'resolved'; }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
    var today = ZY.todayStr();
    var todayLog = null;
    s.dailyLogs.forEach(function (d) { if (d.date === today) todayLog = d; });

    var slots = ZY.todaySlots();
    var doneSlots = slots.filter(function (x) { return !!x.log; }).length;
    var totalTasks = 1 + slots.length;
    var doneTasks = (todayLog ? 1 : 0) + doneSlots;
    var pct = totalTasks ? Math.round(doneTasks / totalTasks * 100) : 0;
    var ringC = 2 * Math.PI * 62;
    var ringDash = (pct / 100 * ringC).toFixed(1) + ' ' + ringC.toFixed(1);

    // 近30天统计
    var cutoff30 = now.getTime() - 30 * 86400000;
    var triggers30 = s.triggers.filter(function (t) { return new Date(t.time).getTime() >= cutoff30; });
    var tagFreq = {};
    triggers30.forEach(function (t) { (t.tags || []).forEach(function (tag) { tagFreq[tag] = (tagFreq[tag] || 0) + 1; }); });
    var topTag = Object.keys(tagFreq).sort(function (a, b) { return tagFreq[b] - tagFreq[a]; })[0] || '暂无';

    var logs7 = lastNDaysLogs(7);
    var avg7 = logs7.length ? Math.round(logs7.reduce(function (sum, d) { return sum + d.durationMin; }, 0) / logs7.length) : 0;
    var ok7 = logs7.filter(function (d) { return d.durationMin >= 420; }).length;

    var heroDesc = '';
    if (ongoing.length) {
      heroDesc = '目前有 ' + ongoing.length + ' 项身体小信号正在观察中（如「' + esc(ongoing[0].short || ongoing[0].name) + '」）。把之前的饮食、受凉、熬夜记录与症状时间点关联起来，下次回看会更容易找到规律。';
    } else {
      heroDesc = '近期没有未收尾的身体小信号。保持记录饮食、睡眠与诱因的习惯，等身体给出小信号时就能快速回看前因后果。';
    }

    var heroChips = [];
    if (todayLog) heroChips.push('<span class="hero-chip">😴 昨晚睡眠 ' + ZY.fmtDur(todayLog.durationMin) + ' · 质量 ' + todayLog.sleepQuality + '/5</span>');
    else heroChips.push('<span class="hero-chip">🌙 今日睡眠还未打卡</span>');
    heroChips.push('<span class="hero-chip">💊 今日服药计划 ' + doneSlots + '/' + slots.length + ' 次已打卡</span>');
    ongoing.slice(0, 2).forEach(function (o) {
      heroChips.push('<span class="hero-chip">🩹 ' + esc(o.short || o.name) + ' · ' + ZY.statusLabel(o.status) + '</span>');
    });

    var heroHtml =
      '<div class="hero-card">' +
        '<div style="position:relative;z-index:1;flex:1">' +
          '<div class="hero-eyebrow">' + esc(dateLabel) + ' · ZHIYIN DAILY</div>' +
          '<div class="hero-title">' + greet + '，先照顾好今天的自己</div>' +
          '<p class="hero-desc">' + heroDesc + '</p>' +
          '<div class="hero-chips">' + heroChips.join('') + '</div>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-primary" type="button" data-quick="trigger">+ 记录一个诱因</button>' +
            '<button class="btn btn-outline-white btn" type="button" data-nav="guide">症状用药参考 →</button>' +
          '</div>' +
        '</div>' +
        '<div class="hero-visual">' +
          '<div class="score-ring"><svg viewBox="0 0 152 152"><circle cx="76" cy="76" r="62" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="11"/><circle cx="76" cy="76" r="62" fill="none" stroke="#f5b38c" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + ringDash + '"/></svg>' +
          '<div class="score-ring-center"><strong>' + pct + '%</strong><span>今日自护打卡</span></div></div>' +
          '<div class="hero-visual-caption">' + doneTasks + ' / ' + totalTasks + ' 项已完成</div>' +
        '</div>' +
      '</div>';

    var statHtml =
      '<div class="stat-grid">' +
        statCard('近 30 天诱因记录', triggers30.length, '次', '高频诱因标签：' + esc(topTag), 'amber', 'i-clock') +
        statCard('正在观察的症状', ongoing.length, '项', '累计记录症状 ' + s.symptoms.length + ' 次', 'coral', 'i-link') +
        statCard('今日用药计划打卡', doneSlots + '/' + slots.length, '次', '进行中的用药方案 ' + s.meds.filter(function (m) { return m.status === 'active'; }).length + ' 个', 'teal', 'i-pill') +
        statCard('近 7 天平均睡眠', avg7 ? ZY.fmtDur(avg7) : '—', '', '≥7 小时达标 ' + ok7 + '/' + logs7.length + ' 天', 'blue', 'i-moon') +
      '</div>';

    // 桑基图数据聚合
    var flowAgg = {};
    var palette = ['#2f8d76', '#e4785b', '#5b6ec7', '#d99a2b', '#4f91b8', '#9c6bb8'];
    var flowLinks = [];
    s.triggers.forEach(function (t) {
      var linked = s.symptoms.filter(function (sym) { return sym.triggerIds.indexOf(t.id) !== -1; });
      linked.forEach(function (sym) {
        var key = t.title + '|||' + (sym.short || sym.name);
        if (!flowAgg[key]) {
          flowAgg[key] = { left: t.title, right: sym.short || sym.name, count: 0, lagSum: 0, lagN: 0, color: palette[Object.keys(flowAgg).length % palette.length] };
          flowLinks.push(flowAgg[key]);
        }
        var o = flowAgg[key];
        o.count++;
        var lag = new Date(sym.time).getTime() - new Date(t.time).getTime();
        if (lag >= 0) { o.lagSum += lag; o.lagN++; }
      });
    });
    flowLinks = flowLinks.map(function (f) {
      return { left: f.left, right: f.right, count: f.count, color: f.color, lagText: f.lagN ? ZY.fmtLag(f.lagSum / f.lagN) : '' };
    });
    ZY.views.flowLinks = flowLinks;

    var flowHtml;
    if (flowLinks.length) {
      flowHtml = '<div class="flow-wrap">' + Charts.flowSankey(flowLinks) + '</div>' +
        '<div class="flow-legend"><span>线条越粗代表关联记录次数越多 · 悬停连线查看平均间隔</span><span>点击连线可筛选对应诱因</span></div>';
    } else {
      flowHtml = emptyState('🔗', '还没有「诱因 → 症状」关联记录', '记录诱因后再记录症状并勾选关联，这里就会自动画出你的个人线索流图。', '<button class="btn btn-primary btn-sm" type="button" data-quick="trigger">先记一个诱因</button>');
    }

    // 身体部位图
    var bodyCircles = D.BODY_AREAS.map(function (a) {
      var cnt = areaSymptomsCount(a.id);
      var r = cnt > 0 ? 8 : 5;
      return '<g data-action="area-click" data-area-id="' + a.id + '" style="cursor:pointer">' +
        (cnt > 0 ? '<circle cx="' + a.x + '" cy="' + a.y + '" r="' + (r + 6) + '" fill="' + a.color + '" opacity="0.18"/>' : '') +
        '<circle cx="' + a.x + '" cy="' + a.y + '" r="' + r + '" fill="' + (cnt > 0 ? a.color : '#a9c5b8') + '" stroke="#fff" stroke-width="2"><title>' + esc(a.name) + (cnt ? '：' + cnt + ' 项正在观察' : '：点击记录或查看') + '</title></circle>' +
      '</g>';
    }).join('');

    var areaPills = D.BODY_AREAS.map(function (a) {
      var cnt = areaSymptomsCount(a.id);
      return '<button class="area-pill" type="button" data-action="area-click" data-area-id="' + a.id + '">' +
        '<span><span class="area-dot" style="background:' + a.color + '"></span>' + esc(a.name) + '</span>' +
        '<span class="badge ' + (cnt ? 'badge-coral' : 'badge-gray') + '">' + (cnt ? cnt + ' 项' : '平稳') + '</span>' +
      '</button>';
    }).join('');

    var mapCard =
      '<div class="card">' +
        '<div class="card-head"><div><div class="card-title">身体部位信号</div><div class="card-sub">点击部位快速记录或查看对应症状参考</div></div></div>' +
        '<div class="body-map-wrap">' +
          '<svg class="body-svg" viewBox="0 0 200 320" role="img" aria-label="人体部位示意图">' +
            '<circle cx="100" cy="46" r="29" fill="var(--surface-3)" stroke="var(--line-strong)" stroke-width="2"/>' +
            '<rect x="90" y="71" width="20" height="18" rx="5" fill="var(--surface-3)" stroke="var(--line-strong)" stroke-width="2"/>' +
            '<path d="M68 92 Q100 80 132 92 Q148 96 152 116 L164 196 Q165 206 156 208 Q148 209 145 200 L132 138 L130 206 L140 300 Q141 310 130 310 L116 310 Q108 310 107 300 L101 226 L95 300 Q94 310 86 310 L72 310 Q61 310 62 300 L70 206 L68 138 L55 200 Q52 209 44 208 Q35 206 36 196 L48 116 Q52 96 68 92 Z" fill="var(--surface-3)" stroke="var(--line-strong)" stroke-width="2" stroke-linejoin="round"/>' +
            bodyCircles +
          '</svg>' +
          '<div class="area-pill-list">' + areaPills + '</div>' +
        '</div>' +
      '</div>';

    // 最近动态时间线
    var events = [];
    s.triggers.forEach(function (t) { events.push({ kind: 'trigger', time: new Date(t.time).getTime(), obj: t }); });
    s.symptoms.forEach(function (x) { events.push({ kind: 'symptom', time: new Date(x.time).getTime(), obj: x }); });
    events.sort(function (a, b) { return b.time - a.time; });
    var tlItems = events.slice(0, 7).map(function (ev) {
      var isT = ev.kind === 'trigger';
      var o = ev.obj;
      var meta = isT
        ? (o.tags || []).slice(0, 3).map(function (tg) { return '#' + esc(tg); }).join(' ')
        : ('严重程度 ' + o.severity + '/10 · ' + esc(ZY.statusLabel(o.status)) + (o.triggerIds.length ? ' · 已关联 ' + o.triggerIds.length + ' 个诱因' : ''));
      return '<div class="timeline-item">' +
        '<span class="tl-dot ' + (isT ? '' : 'coral') + '"></span>' +
        '<div class="tl-time">' + (isT ? '诱因 · ' : '症状 · ') + ZY.fmtDateTime(o.time) + '（' + ZY.fmtRelativeTime(o.time) + '）</div>' +
        '<div class="tl-title" style="cursor:pointer" data-action="' + (isT ? 'edit-trigger' : 'edit-symptom') + '" data-id="' + o.id + '">' + esc(isT ? o.title : o.name) + '</div>' +
        '<div class="tl-meta">' + (meta || '') + '</div>' +
      '</div>';
    }).join('');

    var recentCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">最近健康动态</div><div class="card-sub">点击标题可编辑记录</div></div><button class="text-btn" type="button" data-nav="triggers">查看全部 →</button></div>' +
      '<div class="card-body">' + (tlItems ? '<div class="timeline">' + tlItems + '</div>' : emptyState('📝', '还没有记录', '从记录一次诱因开始吧。')) + '</div>' +
    '</div>';

    // 今日服药清单
    var doseHtml = '';
    if (!slots.length) {
      doseHtml = emptyState('💊', '今日没有进行中的定时用药', '可在症状参考或药品科普里一键加入用药方案。', '<button class="btn btn-soft btn-sm" type="button" data-action="open-plan-modal">新建用药方案</button>');
    } else {
      doseHtml = '<div class="stack" style="gap:8px">' + slots.map(function (sl) {
        return '<div class="symptom-chip-card standalone ' + (sl.log ? 'dose-done' : '') + '" style="margin:0">' +
          '<label class="dose-check-label" style="flex:1;cursor:pointer">' +
            '<input type="checkbox" data-slot-check="' + esc(sl.key) + '" ' + (sl.log ? 'checked' : '') + ' />' +
            '<div class="dose-name"><strong style="font-size:13.5px">' + esc(sl.plan.name) + '</strong> <span class="muted small">' + esc(sl.plan.dose) + ' · ' + esc(sl.plan.route || '') + '</span>' +
            '<div class="small muted">计划时间 ' + esc(sl.time) + (sl.log ? ' · 已于 ' + ZY.fmtDateTime(sl.log.time) + ' 打卡' : '') + '</div></div>' +
          '</label>' +
          '<span class="badge ' + (sl.log ? 'badge-teal' : 'badge-gray') + '">' + (sl.log ? '已服' : '待服') + '</span>' +
        '</div>';
      }).join('') + '</div>';
    }
    var medTodayCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">今日服药清单</div><div class="card-sub">勾选打卡会自动计入「最近用药」流水</div></div><button class="text-btn" type="button" data-nav="meds">最近用药 →</button></div>' +
      '<div class="card-body">' + doseHtml + '</div>' +
    '</div>';

    // 底部：近7天睡眠出汗 + 高频线索
    var sleepMini = logs7.length
      ? '<div class="chart-box">' + Charts.sleepSweatChart(logs7) + '</div><div class="chart-legend"><span><i class="legend-dot" style="background:var(--brand)"></i>睡眠时长</span><span><i class="legend-dot" style="background:var(--amber)"></i>当晚手心有汗（圆点越大越明显）</span></div>'
      : emptyState('🌙', '还没有睡眠记录', '花 30 秒记录一下昨晚的睡眠与手心出汗吧。', '<button class="btn btn-primary btn-sm" type="button" data-nav="daily">去打卡</button>');

    var patterns = computePatterns(3);
    var patternHtml = patterns.length
      ? '<div class="observation-list">' + patterns.map(function (p) {
          return '<div class="obs-item"><strong>「' + esc(p.tag) + '」</strong> 关联出现 <strong>' + p.count + '</strong> 次症状，最常见表现：<strong>' + esc(p.topSymptom) + '</strong>' + (p.avgLag ? '，平均间隔约 <strong>' + ZY.fmtLag(p.avgLag) + '</strong>' : '') + '。<div class="small muted mt-8">涉及：' + esc(p.sampleTitles.join('、')) + '</div></div>';
        }).join('') + '</div>' +
        '<div class="card-body" style="padding-top:10px;padding-bottom:14px"><span class="small muted">提示：这是基于个人记录的时间关联线索，样本少时不能等同于医学因果关系。</span></div>'
      : '<div class="card-body">' + emptyState('🔍', '积累几次关联后更有看头', '至少把 1–2 次症状关联到具体诱因上，这里就会生成线索摘要。') + '</div>';

    return heroHtml + statHtml +
      '<div class="dash-grid mb-16">' +
        '<div class="card"><div class="card-head"><div><div class="card-title">我的「诱因 → 症状」关联图</div><div class="card-sub">灵感来自诱因日记工具 Bearable：把时间上紧跟的诱因与身体信号连在一起</div></div><button class="btn btn-soft btn-sm" type="button" data-nav="triggers">管理关联</button></div>' + flowHtml + '</div>' +
        mapCard +
      '</div>' +
      '<div class="dash-grid mb-16">' + recentCard + medTodayCard + '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><div class="card-head"><div><div class="card-title">近 7 天睡眠与手心出汗</div><div class="card-sub">观察熬夜与出汗、身体小信号是否同步出现</div></div><button class="text-btn" type="button" data-nav="daily">睡眠日记 →</button></div>' + sleepMini + '</div>' +
        '<div class="card"><div class="card-head"><div><div class="card-title">个人高频诱因线索</div><div class="card-sub">由你关联的诱因标签自动汇总</div></div><button class="text-btn" type="button" data-action="open-summary">生成就诊摘要</button></div>' + patternHtml + '</div>' +
      '</div>';
  }

  function statCard(label, val, unit, foot, color, ic) {
    return '<div class="card stat-card"><div class="stat-top"><span class="stat-label">' + esc(label) + '</span><span class="stat-bubble ' + color + '">' + icon(ic) + '</span></div>' +
      '<div class="stat-value">' + val + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</div>' +
      '<div class="stat-foot">' + foot + '</div></div>';
  }

  function lastNDaysLogs(n) {
    var cutoff = ZY.daysAgoStr(n - 1);
    var map = {};
    st().dailyLogs.forEach(function (d) { if (d.date >= cutoff) map[d.date] = d; });
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var key = ZY.daysAgoStr(i);
      if (map[key]) out.push(map[key]);
    }
    return out;
  }

  function computePatterns(limit) {
    var tagMap = {};
    st().triggers.forEach(function (t) {
      var linked = st().symptoms.filter(function (s) { return s.triggerIds.indexOf(t.id) !== -1; });
      if (!linked.length) return;
      (t.tags || []).forEach(function (tag) {
        if (!tagMap[tag]) tagMap[tag] = { tag: tag, count: 0, symCount: {}, lagSum: 0, lagN: 0, titles: [] };
        var o = tagMap[tag];
        o.count++;
        if (o.titles.indexOf(t.title) === -1) o.titles.push(t.title);
        linked.forEach(function (s) {
          var nm = s.short || s.name;
          o.symCount[nm] = (o.symCount[nm] || 0) + 1;
          var lag = new Date(s.time).getTime() - new Date(t.time).getTime();
          if (lag >= 0) { o.lagSum += lag; o.lagN++; }
        });
      });
    });
    return Object.keys(tagMap).map(function (k) {
      var o = tagMap[k];
      var topSym = Object.keys(o.symCount).sort(function (a, b) { return o.symCount[b] - o.symCount[a]; })[0] || '—';
      return { tag: k, count: o.count, topSymptom: topSym, avgLag: o.lagN ? o.lagSum / o.lagN : 0, sampleTitles: o.titles.slice(0, 2) };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, limit || 4);
  }

  /* ==================== 2. 诱因与症状 ==================== */
  function renderTriggers() {
    var patterns = computePatterns(4);
    var linkedCount = st().symptoms.filter(function (x) { return x.triggerIds.length > 0; }).length;

    var insightHtml = patterns.length
      ? patterns.map(function (p, i) {
          return '<div class="insight-card">' +
            '<div class="insight-kicker">' + (p.count >= 2 ? '反复出现的个人线索' : '已记录的关联线索') + '</div>' +
            '<div class="pattern-pair"><span>#' + esc(p.tag) + '</span><span class="pattern-arrow">→</span><span>' + esc(p.topSymptom) + '</span></div>' +
            '<div class="insight-meta">关联 ' + p.count + ' 次' + (p.avgLag ? ' · 平均间隔约 ' + ZY.fmtLag(p.avgLag) : '') + '</div>' +
            '<div class="mt-12"><button class="text-btn" type="button" data-action="filter-tag" data-tag="' + esc(p.tag) + '">筛选相关记录 →</button></div>' +
          '</div>';
        }).join('')
      : '<div class="insight-card"><div class="insight-kicker">积累个人规律</div><p class="small mt-8" style="line-height:1.7">例如连续几次发现「吃麻辣重盐宵夜后 10–20 小时口舌起泡」，记录间隔越久，越能分辨是偶然还是个人敏感因素。</p></div>';

    var f = ui().trigFilter;
    var catChips = ['全部'].concat(D.TRIGGER_CATEGORIES.map(function (c) { return c.id; })).map(function (c) {
      return '<button type="button" class="chip ' + (f.category === c ? 'active' : '') + '" data-action="trig-cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');

    var view = '<div class="insight-strip">' +
        '<div><strong>🔗 已建立 ' + linkedCount + ' 条症状关联</strong> <span class="small muted"> · 间隔时间是自动根据“诱因发生时间”和“症状出现时间”计算的。关联提示≠医学因果诊断。</span></div>' +
        '<div class="chip-row"><button class="btn btn-soft btn-sm" type="button" data-quick="symptom">+ 记症状</button><button class="btn btn-primary btn-sm" type="button" data-quick="trigger">+ 记诱因</button></div>' +
      '</div>' +
      '<div class="section-head"><h3 class="section-title">个人诱因规律线索</h3><span class="small muted">按标签汇总关联次数与平均间隔</span></div>' +
      '<div class="insight-grid">' + insightHtml + '</div>' +
      '<div class="card card-pad" style="margin-bottom:20px">' +
        '<div class="toolbar" style="margin-bottom:12px">' +
          '<div class="toolbar-left" style="flex:1">' +
            '<div class="search-box">' + icon('i-search') + '<input class="input" id="trig-q" placeholder="搜索食物、事件、标签或症状…" value="' + esc(f.q) + '" /></div>' +
          '</div>' +
          '<div class="toolbar-right">' +
            '<select class="select" id="trig-range" style="width:auto">' +
              '<option value="all"' + (f.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
              '<option value="7"' + (f.range === '7' ? ' selected' : '') + '>近 7 天</option>' +
              '<option value="30"' + (f.range === '30' ? ' selected' : '') + '>近 30 天</option>' +
            '</select>' +
            '<select class="select" id="trig-mode" style="width:auto">' +
              '<option value="all"' + (f.mode === 'all' ? ' selected' : '') + '>全部记录</option>' +
              '<option value="paired"' + (f.mode === 'paired' ? ' selected' : '') + '>只看诱因-症状组合</option>' +
              '<option value="unlinked"' + (f.mode === 'unlinked' ? ' selected' : '') + '>只看未关联的诱因</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="chip-row">' + catChips + '</div>' +
      '</div>' +
      '<div id="trig-results">' + renderTriggerResultsInner() + '</div>';

    document.getElementById('view-triggers').innerHTML = view;
  }

  function symptomCardHtml(sym, showLinkBtn) {
    var durText = '';
    if (sym.status === 'resolved' && sym.durationHours) durText = ' · 持续约 ' + sym.durationHours + ' 小时';
    var linkedTrigCount = (sym.triggerIds || []).length;
    return '<div class="symptom-chip-card standalone">' +
      '<div style="flex:1">' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><strong style="font-size:14px">' + esc(sym.name) + '</strong>' +
          '<span class="severity-pill ' + ZY.severityClass(sym.severity) + '">不适 ' + sym.severity + '/10</span>' +
          '<span class="status-pill ' + ZY.statusClass(sym.status) + '">' + ZY.statusLabel(sym.status) + '</span></div>' +
        '<div class="small muted mt-8">' + ZY.fmtDateTime(sym.time) + ' · ' + esc(ZY.areaById(sym.area).name) + durText + (linkedTrigCount ? ' · 关联了 ' + linkedTrigCount + ' 个诱因' : '') + '</div>' +
        (sym.note ? '<div class="item-note">' + esc(sym.note) + '</div>' : '') +
        (sym.medsUsed && sym.medsUsed.length ? '<div class="tag-row mt-8">' + sym.medsUsed.map(function (m) { return '<span class="tag tag-teal">用药：' + esc(m) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="item-actions">' +
        (sym.guideId || (ZY.symCatById(sym.symptomId) && ZY.symCatById(sym.symptomId).guideId) ? '<button class="btn btn-xs btn-ghost" type="button" data-action="symptom-to-guide" data-id="' + sym.id + '">用药参考</button>' : '') +
        (showLinkBtn !== false && !linkedTrigCount ? '<button class="btn btn-xs btn-soft" type="button" data-action="link-triggers-to-sym" data-id="' + sym.id + '">关联诱因</button>' : '') +
        '<button class="icon-btn" type="button" title="编辑" data-action="edit-symptom" data-id="' + sym.id + '">' + icon('i-edit') + '</button>' +
        '<button class="icon-btn danger" type="button" title="删除" data-action="delete-symptom" data-id="' + sym.id + '">' + icon('i-trash') + '</button>' +
      '</div>' +
    '</div>';
  }

  function triggerCardHtml(t, linkedSyms, showConnector) {
    var dots = '';
    for (var i = 1; i <= 5; i++) {
      dots += '<span style="display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:3px;background:' + (i <= (t.intensity || 3) ? 'var(--coral)' : 'var(--line-strong)') + '"></span>';
    }
    return '<div class="pair-trigger">' +
      '<div class="item-title-wrap">' +
        '<div class="item-emoji">' + ZY.categoryEmoji(t.category) + '</div>' +
        '<div><div class="item-title">' + esc(t.title) + '</div>' +
          '<div class="item-meta"><span>' + esc(t.category) + '</span><span>·</span><span>' + ZY.fmtDateTime(t.time) + '</span><span>·</span><span title="诱因强度">强度 ' + (t.intensity || 3) + '/5 ' + dots + '</span></div>' +
          (t.tags && t.tags.length ? '<div class="tag-row mt-8">' + t.tags.map(function (tg) { return '<span class="tag">' + esc(tg) + '</span>'; }).join('') + '</div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="item-actions">' +
        '<button class="btn btn-xs btn-soft" type="button" data-action="link-symptom-from-trigger" data-id="' + t.id + '">+ 补记后续症状</button>' +
        '<button class="icon-btn" type="button" title="编辑" data-action="edit-trigger" data-id="' + t.id + '">' + icon('i-edit') + '</button>' +
        '<button class="icon-btn danger" type="button" title="删除" data-action="delete-trigger" data-id="' + t.id + '">' + icon('i-trash') + '</button>' +
      '</div>' +
    '</div>' + (t.detail || t.note ? '<div class="item-note">' + (t.detail ? esc(t.detail) : '') + (t.detail && t.note ? ' ｜ ' : '') + (t.note ? '<strong>心得：</strong>' + esc(t.note) : '') + '</div>' : '');
  }

  function renderTriggerResultsInner() {
    var f = ui().trigFilter;
    var now = Date.now();
    var q = f.q.trim().toLowerCase();

    var triggers = st().triggers.filter(function (t) {
      if (f.category !== '全部' && t.category !== f.category) return false;
      if (f.range !== 'all' && now - new Date(t.time).getTime() > Number(f.range) * 86400000) return false;
      if (q) {
        var hay = (t.title + ' ' + (t.tags || []).join(' ') + ' ' + (t.detail || '') + ' ' + (t.note || '')).toLowerCase();
        if (hay.indexOf(q) === -1) {
          // 也允许通过已关联的症状名搜索到诱因
          var symNames = st().symptoms.filter(function (s) { return s.triggerIds.indexOf(t.id) !== -1; }).map(function (s) { return s.name + ' ' + (s.short || ''); }).join(' ');
          if (symNames.toLowerCase().indexOf(q) === -1) return false;
        }
      }
      return true;
    }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });

    var visibleIds = {};
    triggers.forEach(function (t) { visibleIds[t.id] = true; });

    var cardsHtml = '';
    var pairedShown = 0;
    triggers.forEach(function (t) {
      var linked = st().symptoms.filter(function (s) { return s.triggerIds.indexOf(t.id) !== -1; }).sort(function (a, b) { return new Date(a.time) - new Date(b.time); });
      if (f.mode === 'unlinked' && linked.length) return;
      if (f.mode === 'paired' && !linked.length) return;
      pairedShown++;
      var linksHtml = linked.map(function (sym) {
        var diff = new Date(sym.time).getTime() - new Date(t.time).getTime();
        var lagLabel = diff >= 0 ? ('症状出现在诱因后约 <strong>' + ZY.fmtLag(diff) + '</strong>') : ('症状时间早于诱因（' + ZY.fmtLag(-diff) + '，请核对时间）');
        return '<div class="pair-connector"><span class="pair-connector-line"></span><span class="lag-pill">' + lagLabel + '</span></div>' + symptomCardHtml(sym);
      }).join('');
      cardsHtml += '<div class="pair-card">' + triggerCardHtml(t, linked) + linksHtml + '</div>';
    });

    // 未关联任何可见诱因的症状
    var orphanSyms = st().symptoms.filter(function (s) {
      var aliveLinks = (s.triggerIds || []).some(function (id) { return visibleIds[id]; });
      if (aliveLinks) return false;
      if (f.mode === 'paired' || f.mode === 'unlinked') return false;
      if (f.range !== 'all' && now - new Date(s.time).getTime() > Number(f.range) * 86400000) return false;
      if (q) {
        var hay = (s.name + ' ' + (s.short || '') + ' ' + (s.note || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });

    var orphanHtml = '';
    if (orphanSyms.length) {
      orphanHtml = '<div class="section-head mt-20"><h3 class="section-title">尚未关联诱因的症状 <span class="badge badge-gray">' + orphanSyms.length + '</span></h3><span class="small muted">点「关联诱因」可把它们挂到前面几天的饮食/受凉/熬夜记录上</span></div>' +
        orphanSyms.map(function (s) { return '<div class="mb-12">' + symptomCardHtml(s, true) + '</div>'; }).join('');
    }

    if (!cardsHtml && !orphanHtml) {
      return '<div class="card">' + emptyState('🔎', '没有符合条件的记录', '可以调整筛选条件，或者记录一个新诱因。', '<button class="btn btn-primary btn-sm" type="button" data-quick="trigger">+ 记录新诱因</button>') + '</div>';
    }
    return cardsHtml + orphanHtml;
  }

  /* ==================== 3. 症状用药参考 ==================== */
  function guideOrder() {
    return ['mouth_blister', 'acne', 'cold_fever', 'throat', 'indigestion', 'diarrhea', 'allergy', 'muscle_ache', 'skin_wound'];
  }

  function guideEmoji(id) {
    return (D.GUIDES[id] && D.GUIDES[id].icon) || '💊';
  }

  function renderGuide() {
    var g = ZY.guideById(ui().guideId) || D.GUIDES.mouth_blister;
    ui().guideId = g.id;
    var checkedFlags = ui().guideRedFlags[g.id] || [];

    var sidebarBtns = guideOrder().map(function (id) {
      var item = D.GUIDES[id];
      return '<button type="button" class="picker-btn ' + (item.id === g.id ? 'active' : '') + '" data-action="select-guide" data-guide-id="' + id + '">' +
        '<span class="p-emoji">' + item.icon + '</span><span>' + esc(item.title) + '</span></button>';
    }).join('');

    var diffHtml = g.differentials.map(function (d) {
      return '<div class="diff-card"><h4>' + esc(d.name) + '</h4><p>' + esc(d.clues) + '</p></div>';
    }).join('');

    var flagsHtml = g.redFlags.map(function (rf, idx) {
      var checked = checkedFlags.indexOf(idx) !== -1 ? ' checked' : '';
      return '<label class="redflag-item"><input type="checkbox" data-redflag-check="' + idx + '" ' + checked + '/><span>' + esc(rf) + '</span></label>';
    }).join('');

    var careHtml = g.care.map(function (c, i) {
      return '<div class="care-card"><span class="care-num">' + (i + 1) + '</span><h4>' + esc(c.title) + '</h4><p>' + esc(c.text) + '</p></div>';
    }).join('');

    var optsHtml = g.options.map(function (opt) {
      var med = ZY.medById(opt.medId);
      if (!med) return '';
      var safety = ZY.checkOptionSafety(med);
      var contraPreview = med.contraindications.slice(0, 2).join('；');
      return '<div class="guide-opt-card">' +
        '<div class="opt-head"><div class="guide-opt-head-left">' +
          (med.packaging && med.packaging[0] ? '<button type="button" class="guide-opt-thumb" data-action="zoom-pack" data-med-id="' + med.id + '" data-pack-idx="0" title="点击放大查看药盒包装"><img src="' + esc(med.packaging[0].src) + '" alt="' + esc(med.name) + '包装图" loading="lazy" /></button>' : '') +
          '<div><div class="opt-name">' + esc(med.name) + '<small>' + esc(med.en) + '</small></div>' +
          '<div class="chip-row mt-8"><span class="badge ' + (med.rxStatus === 'Rx' ? 'rx-tag' : 'badge-teal') + '">' + (med.rxStatus === 'Rx' ? '处方药 Rx' : 'OTC 非处方') + '</span><span class="badge badge-gray">' + esc(med.category) + '</span><span class="badge badge-gray">' + esc(med.route) + '</span></div></div></div>' +
          '<span class="badge badge-blue">单次参考：' + esc(med.defaultDose) + '</span></div>' +
        '<div class="opt-fit"><strong>适合参考的情形：</strong>' + esc(opt.fit) + '</div>' +
        '<div class="opt-dose-box"><strong>用法用量（成人常见规格示例）：</strong>' + esc(med.dosage) + '<div class="small mt-8" style="color:var(--brand)"><strong>疗程/上限：</strong>' + esc(med.limits) + '</div></div>' +
        '<div class="opt-caution">⚠ 禁忌速览：' + esc(contraPreview) + '（完整禁忌请点下方“药品科普详情”）</div>' +
        '<div class="small muted mt-8">药师提示：' + esc(opt.note) + '</div>' +
        '<div class="safety-badge safety-' + safety.level + '">' + esc(safety.text) + '</div>' +
        '<div class="item-actions mt-12" style="justify-content:flex-start">' +
          '<button class="btn btn-sm btn-primary" type="button" data-action="guide-add-plan" data-med-id="' + med.id + '" data-guide-id="' + g.id + '">+ 加入我的用药方案</button>' +
          '<button class="btn btn-sm btn-soft" type="button" data-action="guide-log-med" data-med-id="' + med.id + '" data-guide-id="' + g.id + '">记一次服用/涂抹</button>' +
          '<button class="btn btn-sm btn-ghost" type="button" data-action="open-med-detail" data-med-id="' + med.id + '">药品科普详情</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var view =
      '<div class="insight-strip"><div><strong>📋 关于“症状该用什么药”</strong> <span class="small muted">以下按成熟平台（丁香医生/用药助手）的结构提供：先排红旗 → 非药物护理 → 非处方药（OTC）说明书参考。不是处方诊断。</span></div></div>' +
      '<div class="guide-layout">' +
        '<aside class="card guide-sidebar">' +
          '<div class="guide-sidebar-title">选择身体哪里不舒服</div>' +
          sidebarBtns +
          '<div class="guide-sidebar-title picker-divider">其他实用工具</div>' +
          '<button type="button" class="picker-btn" data-nav="library"><span class="p-emoji">📖</span><span>查常用药说明书科普</span></button>' +
          '<button type="button" class="picker-btn" data-action="open-summary"><span class="p-emoji">📄</span><span>生成就诊摘要</span></button>' +
        '</aside>' +
        '<div class="stack">' +
          '<div class="guide-hero">' +
            '<div class="guide-hero-top">' +
              '<div class="guide-title-wrap"><div class="guide-icon-bubble" style="background:var(--' + (g.color === 'teal' ? 'brand-soft' : g.color + '-soft') + ');color:var(--' + (g.color === 'teal' ? 'brand' : g.color) + ')">' + g.icon + '</div>' +
              '<div><h2>' + esc(g.title) + '</h2><p class="muted small">' + esc(g.subtitle) + '</p></div></div>' +
              '<span class="badge badge-teal">如就医建议挂：' + esc(g.dept) + '</span>' +
            '</div>' +
            '<p class="guide-overview">' + esc(g.overview) + '</p>' +
          '</div>' +

          '<div class="card card-pad"><div class="section-head" style="margin-bottom:10px"><h3 class="card-title">先分清：这几种“看起来像”的情况</h3></div><div class="diff-grid">' + diffHtml + '</div></div>' +

          '<div class="redflag-panel">' +
            '<div class="redflag-head">' + icon('i-alert') + '第一步：先勾选排查红旗警示信号</div>' +
            '<div class="redflag-sub">勾一下看看你目前有没有下面这些情况（勾选仅用于本地提示，不会被上传）：</div>' +
            '<div class="redflag-list">' + flagsHtml + '</div>' +
            '<div class="redflag-alert" id="guide-redflag-alert" ' + (checkedFlags.length ? '' : 'hidden') + '>⚠ 你已勾选 ' + checkedFlags.length + ' 项红旗信号。出现以上情况不建议只靠自行买药处理，建议尽快前往 <strong>' + esc(g.dept) + '</strong> 面诊（若呼吸困难、剧烈胸痛等急症请立即拨打 120）。你也可以点右上角生成就诊摘要带去给医生看。</div>' +
          '</div>' +

          '<div class="card card-pad"><div class="section-head" style="margin-bottom:12px"><h3 class="card-title">第二步：无论用不用药，都先做的基础护理</h3></div><div class="care-grid">' + careHtml + '</div></div>' +

          '<div class="card card-pad"><div class="section-head" style="margin-bottom:12px"><h3 class="card-title">第三步：常见非处方药（OTC）参考</h3><span class="small muted">已自动与你当前疗程及近 24 小时用药做冲突自检</span></div>' + optsHtml + '</div>' +

          '<div class="card card-pad" style="background:var(--surface-2)">' +
            '<div class="section-head" style="margin-bottom:0"><div><h3 class="card-title">如果规范护理后仍不缓解？</h3><p class="small muted mt-8" style="max-width:720px">' + esc(g.doctorText) + '</p></div>' +
            '<div class="chip-row"><button class="btn btn-soft btn-sm" type="button" data-action="guide-log-symptom" data-guide-id="' + g.id + '">记一笔这个症状</button><button class="btn btn-primary btn-sm" type="button" data-action="open-summary">生成就诊摘要</button></div></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('view-guide').innerHTML = view;
  }

  /* ==================== 4. 最近用药 ==================== */
  function planProgress(m) {
    var days = Math.floor((Date.now() - new Date(m.startDate).getTime()) / 86400000) + 1;
    if (days < 1) days = 1;
    var total = Number(m.courseDays) || 7;
    return { days: days, total: total, pct: Math.min(100, Math.round(days / total * 100)), over: days - total };
  }

  function renderMeds() {
    var s = st();
    var alerts = ZY.computeSafetyAlerts();
    var slots = ZY.todaySlots();
    var doneCount = slots.filter(function (x) { return !!x.log; }).length;

    var safetyHtml = '';
    if (!alerts.length) {
      safetyHtml = '<div class="safety-ok">' + icon('i-shield') + '<div><strong>当前用药自检通过：</strong>进行中的疗程与近 24 小时记录暂未发现常见成分重复叠加冲突。仍请以药盒说明书为准。</div></div>';
    } else {
      safetyHtml = alerts.map(function (a) {
        var bg = a.level === 'danger' ? 'danger' : (a.level === 'warn' ? 'warn' : '');
        return '<div class="safety-warn-card ' + bg + '">' + icon('i-alert') + '<div><h4>' + esc(a.title) + '</h4><p>' + esc(a.text) + '</p></div></div>';
      }).join('');
    }

    var activePlans = s.meds.filter(function (m) { return m.status === 'active'; });
    var planFilter = ui().medPlanFilter || 'active';
    var showPlans = s.meds.slice().sort(function (a, b) {
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (a.status !== 'active' && b.status === 'active') return 1;
      return new Date(b.startDate) - new Date(a.startDate);
    });
    if (planFilter === 'active') showPlans = showPlans.filter(function (m) { return m.status === 'active'; });

    var planCards = showPlans.map(function (m) {
      var p = planProgress(m);
      var lib = m.medId ? ZY.medById(m.medId) : null;
      var statusBadge = m.status === 'active' ? '<span class="badge badge-teal">进行中</span>' : (m.status === 'paused' ? '<span class="badge badge-gray">已暂停</span>' : '<span class="badge badge-gray">已结束</span>');
      var overWarn = (m.status === 'active' && p.over > 0) ? '<div class="small mt-8" style="color:var(--coral)">已超过预计疗程 ' + p.over + ' 天：OTC 药请核对说明书疗程上限，长期用药请复诊确认。</div>' : '';
      return '<div class="card plan-card ' + (m.status !== 'active' ? 'status-stopped' : '') + '">' +
        '<div class="plan-head"><div><div class="plan-name">' + esc(m.name) + '</div><div class="plan-dose">' + esc(m.dose) + ' · ' + esc(m.route || '口服') + '</div></div>' + statusBadge + '</div>' +
        '<div class="plan-usage">' + (m.purpose ? '<div>🎯 用途：' + esc(m.purpose) + '</div>' : '') +
          '<div>🕒 ' + esc(m.frequencyText || '') + (m.times && m.times.length ? '（' + m.times.map(esc).join(' / ') + '）' : '') + '</div>' +
          (m.note ? '<div class="muted small">备注：' + esc(m.note) + '</div>' : '') + '</div>' +
        '<div><div style="display:flex;justify-content:space-between;font-size:11.5px" class="muted"><span>开始于 ' + esc(m.startDate) + '</span><span>第 ' + p.days + ' 天 / 共 ' + p.total + ' 天</span></div>' +
          '<div class="plan-progress-track"><div class="plan-progress-bar" style="width:' + p.pct + '%"></div></div>' + overWarn + '</div>' +
        '<div class="plan-foot">' +
          '<div class="chip-row">' + (m.status === 'active' ? '<button class="btn btn-xs btn-primary" type="button" data-action="check-plan-now" data-id="' + m.id + '">✓ 打卡一次</button>' : '') +
          (lib ? '<button class="btn btn-xs btn-ghost" type="button" data-action="open-med-detail" data-med-id="' + lib.id + '">药品科普</button>' : '') + '</div>' +
          '<div class="chip-row">' +
            '<button class="icon-btn" type="button" title="编辑方案" data-action="edit-plan" data-id="' + m.id + '">' + icon('i-edit') + '</button>' +
            (m.status === 'active' ? '<button class="btn btn-xs btn-soft" type="button" data-action="complete-plan" data-id="' + m.id + '" title="标记结束疗程">停药/结束</button>' : '<button class="btn btn-xs btn-soft" type="button" data-action="resume-plan" data-id="' + m.id + '">恢复</button>') +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var f = ui().medLogFilter;
    var view =
      '<div class="safety-panel">' + safetyHtml + '</div>' +
      '<div class="card mb-16">' +
        '<div class="card-head"><div><div class="card-title">今日服药打卡</div><div class="card-sub">今天进行中的疗程共有 ' + slots.length + ' 个计划时间点，已打卡 ' + doneCount + ' 次</div></div><button class="btn btn-soft btn-sm" type="button" data-action="open-medlog-modal">+ 临时记一次用药</button></div>' +
        '<div class="card-body">' +
          (slots.length ? '<div class="plan-progress-track mb-16"><div class="plan-progress-bar" style="width:' + Math.round(doneCount / slots.length * 100) + '%"></div></div>' : '') +
          (slots.length ? '<div class="grid-2">' + slots.map(function (sl) {
            return '<div class="symptom-chip-card standalone ' + (sl.log ? 'dose-done' : '') + '" style="margin:0">' +
              '<label class="dose-check-label" style="flex:1"><input type="checkbox" data-slot-check="' + esc(sl.key) + '" ' + (sl.log ? 'checked' : '') + '/>' +
              '<div class="dose-name"><div><strong>' + sl.time + '</strong> · ' + esc(sl.plan.name) + '</div><div class="small muted">' + esc(sl.plan.dose) + ' · ' + esc(sl.plan.route) + (sl.log ? ' · 实服于 ' + ZY.fmtDateTime(sl.log.time) : '') + '</div></div></label>' +
            '</div>';
          }).join('') + '</div>' : '<p class="small muted">暂无定时服药时间点。下方新建一个用药方案后会自动生成今日打卡表。</p>') +
        '</div>' +
      '</div>' +
      '<div class="section-head"><h3 class="section-title">用药方案与疗程</h3><div class="chip-row">' +
        '<button class="chip ' + (planFilter === 'active' ? 'active' : '') + '" type="button" data-action="med-plan-filter" data-mode="active">只看进行中 (' + activePlans.length + ')</button>' +
        '<button class="chip ' + (planFilter === 'all' ? 'active' : '') + '" type="button" data-action="med-plan-filter" data-mode="all">全部方案 (' + s.meds.length + ')</button>' +
        '<button class="btn btn-primary btn-sm" type="button" data-action="open-plan-modal">+ 新建用药方案</button></div></div>' +
      (planCards ? '<div class="plan-grid mb-16">' + planCards + '</div>' : '<div class="card mb-16">' + emptyState('💊', '暂无显示中的用药方案', '可切换上方“全部方案”查看历史疗程，或新建方案。') + '</div>') +
      '<div class="card">' +
        '<div class="card-head" style="flex-wrap:wrap;gap:12px"><div><div class="card-title">最近用药流水与效果</div><div class="card-sub">回看“吃了什么药、治什么症状、有没有效果、有没有副作用”</div></div>' +
          '<div class="toolbar-right">' +
            '<input class="input" id="medlog-q" style="width:190px;padding:7px 11px;font-size:12.5px" placeholder="搜药名/原因…" value="' + esc(f.q) + '" />' +
            '<select class="select" id="medlog-effect" style="width:auto;padding:7px 10px;font-size:12.5px">' +
              ['all', '有效', '部分缓解', '不明显', '刚服用', '加重/不适'].map(function (ef) { return '<option value="' + ef + '"' + (f.effect === ef ? ' selected' : '') + '>' + (ef === 'all' ? '全部效果' : ef) + '</option>'; }).join('') +
            '</select>' +
            '<select class="select" id="medlog-range" style="width:auto;padding:7px 10px;font-size:12.5px">' +
              [['7', '近 7 天'], ['30', '近 30 天'], ['all', '全部时间']].map(function (r) { return '<option value="' + r[0] + '"' + (f.range === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="card-body"><div id="medlog-results">' + renderMedLogResultsInner() + '</div></div>' +
      '</div>';

    document.getElementById('view-meds').innerHTML = view;
  }

  function renderMedLogResultsInner() {
    var f = ui().medLogFilter;
    var now = Date.now();
    var q = f.q.trim().toLowerCase();
    var logs = st().medLogs.filter(function (l) {
      if (f.effect !== 'all' && l.effect !== f.effect) return false;
      if (f.range !== 'all' && now - new Date(l.time).getTime() > Number(f.range) * 86400000) return false;
      if (q && (l.name + ' ' + (l.reason || '') + ' ' + (l.doseText || '') + ' ' + (l.note || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });

    if (!logs.length) {
      return emptyState('🧾', '没有符合条件的用药记录', '记录每次服药后的效果，下次看病能直接告诉医生“什么药对我有用”。');
    }
    var rows = logs.map(function (l) {
      return '<tr>' +
        '<td style="white-space:nowrap"><strong>' + ZY.fmtDateTime(l.time) + '</strong><div class="small muted">' + ZY.fmtRelativeTime(l.time) + '</div></td>' +
        '<td><strong>' + esc(l.name) + '</strong><div class="small muted">' + esc(l.doseText || '') + ' · ' + esc(l.route || '口服') + '</div></td>' +
        '<td>' + esc(l.reason || '—') + '</td>' +
        '<td><span class="badge ' + ZY.effectClass(l.effect) + '">' + esc(l.effect || '刚服用') + '</span>' + (l.sideEffect && l.sideEffect !== '无' ? '<div class="small mt-8" style="color:var(--coral)">副作用：' + esc(l.sideEffect) + '</div>' : '') + '</td>' +
        '<td class="small muted">' + (esc(l.note || '') || '—') + '</td>' +
        '<td style="white-space:nowrap"><button class="icon-btn" type="button" title="编辑" data-action="edit-medlog" data-id="' + l.id + '">' + icon('i-edit') + '</button> <button class="icon-btn danger" type="button" title="删除" data-action="delete-medlog" data-id="' + l.id + '">' + icon('i-trash') + '</button></td>' +
      '</tr>';
    }).join('');
    return '<div class="table-wrap"><table class="data-table"><thead><tr><th>时间</th><th>药品与用量</th><th>为什么用</th><th>效果/副作用</th><th>备注</th><th>操作</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ==================== 5. 睡眠与手心出汗日记 ==================== */
  function renderDaily() {
    var d = ui().dailyDate || ZY.todayStr();
    ui().dailyDate = d;
    var existing = null;
    st().dailyLogs.forEach(function (x) { if (x.date === d) existing = x; });

    var v = existing || {
      date: d, bedtime: '23:30', wakeTime: '07:15', durationMin: 465, sleepQuality: 4, awakenings: 0, napMin: 0,
      palmSweat: 0, sweatScene: '无', stress: 2, mood: 4, note: ''
    };
    if (!existing) v = Object.assign({}, v, { date: d });

    var dur = ZY.computeSleepDuration(v.bedtime, v.wakeTime);
    function scaleBtns(group, val) {
      var labels = group === 'sleepQuality' ? ['很差', '偏差', '一般', '不错', '很好'] : (group === 'stress' ? ['很放松', '轻松', '一般', '偏紧', '压力大'] : ['很差', '疲惫', '一般', '不错', '很好']);
      var out = '';
      for (var i = 1; i <= 5; i++) {
        out += '<button type="button" class="scale-btn ' + (val === i ? 'active' : '') + '" data-scale-group="' + group + '" data-scale-val="' + i + '" title="' + labels[i - 1] + '">' + i + '</button>';
      }
      return '<div class="scale-group">' + out + '</div>';
    }
    var sweatLevels = [
      { lv: 0, t: '无出汗', s: '干爽' }, { lv: 1, t: '微微潮湿', s: '一点点' }, { lv: 2, t: '明显出汗', s: '能擦出水' }, { lv: 3, t: '汗湿明显', s: '汗湿手心/纸' }
    ].map(function (x) {
      return '<button type="button" class="seg-btn ' + (v.palmSweat === x.lv ? 'active' : '') + '" data-sweat-level="' + x.lv + '">' + x.t + '<small>' + x.s + '</small></button>';
    }).join('');

    var scenes = ['无', '紧张压力大', '夜间睡眠', '安静状态', '饭后/进食', '运动后'];
    var sceneBtns = scenes.map(function (sc) {
      var cur = (v.palmSweat === 0 && v.sweatScene === '无') ? '无' : v.sweatScene;
      return '<button type="button" class="chip ' + (cur === sc ? 'active' : '') + '" data-sweat-scene="' + esc(sc) + '">' + esc(sc) + '</button>';
    }).join('');

    var logs = lastNDaysLogs(ui().dailyRange || 14);
    var avg = logs.length ? Math.round(logs.reduce(function (s, x) { return s + x.durationMin; }, 0) / logs.length) : 0;
    var okN = logs.filter(function (x) { return x.durationMin >= 420 && x.durationMin <= 600; }).length;
    var sweatDays = logs.filter(function (x) { return x.palmSweat > 0; }).length;

    // 出汗场景分布
    var sceneColors = { '紧张压力大': '#df6f52', '夜间睡眠': '#5b6ec7', '安静状态': '#d99a2b', '饭后/进食': '#3b9b82', '运动后': '#4f91b8' };
    var sceneMap = {};
    logs.forEach(function (x) {
      if (!x.palmSweat) return;
      var k = x.sweatScene && x.sweatScene !== '无' ? x.sweatScene : '安静状态';
      sceneMap[k] = (sceneMap[k] || 0) + 1;
    });
    var donutItems = Object.keys(sceneMap).map(function (k) { return { label: k, value: sceneMap[k], color: sceneColors[k] || '#1f6b5c' }; });
    var legendHtml = donutItems.length
      ? donutItems.map(function (it) { return '<div class="area-pill"><span><span class="area-dot" style="background:' + it.color + '"></span>' + esc(it.label) + '</span><strong>' + it.value + ' 天</strong></div>'; }).join('')
      : '<p class="small muted">近期没有手心出汗记录。</p>';

    var observations = buildDailyObservations(logs);
    var obsHtml = observations.map(function (o) {
      return '<div class="obs-item ' + (o.tone || '') + '">' + o.html + '</div>';
    }).join('');

    var history = st().dailyLogs.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 14);
    var histRows = history.map(function (x) {
      return '<tr><td><strong>' + esc(x.date.slice(5)) + '</strong></td><td>' + ZY.fmtDur(x.durationMin) + '</td><td>' + x.sleepQuality + '/5</td>' +
        '<td><span class="badge ' + (x.palmSweat >= 2 ? 'badge-coral' : (x.palmSweat === 1 ? 'badge-amber' : 'badge-gray')) + '">' + ['无', '微潮', '明显', '汗湿'][x.palmSweat || 0] + '</span></td>' +
        '<td class="small muted">' + esc(x.sweatScene || '无') + '</td><td>' + x.stress + '/5</td>' +
        '<td><button class="text-btn" type="button" data-action="edit-daily" data-date="' + x.date + '">载入编辑</button></td></tr>';
    }).join('');

    var formHtml =
      '<div class="card daily-form-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px"><h3 class="card-title">🌙 睡眠与手心出汗打卡</h3>' + (existing ? '<span class="badge badge-teal">已记录</span>' : '<span class="badge badge-gray">未记录</span>') + '</div>' +
        '<p class="small muted mb-16">按“早上起床日期”记：今天的记录对应昨晚睡眠。未保存前修改下方按钮不会丢失已填内容。</p>' +
        '<div class="field mb-12"><label class="field-label" for="d-date">记录日期（起床日）</label><input type="date" class="input" id="d-date" value="' + esc(d) + '" /></div>' +
        '<div class="form-grid-2 mb-12">' +
          '<div class="field"><label class="field-label" for="d-bedtime">昨晚入睡时间</label><input type="time" class="input" id="d-bedtime" data-live="daily-time" value="' + esc(v.bedtime) + '" /></div>' +
          '<div class="field"><label class="field-label" for="d-wake">今早起床时间</label><input type="time" class="input" id="d-wake" data-live="daily-time" value="' + esc(v.wakeTime) + '" /></div>' +
        '</div>' +
        '<div class="sleep-preview mb-16"><span>实际睡眠时长</span><strong id="d-duration-preview">' + ZY.fmtDur(dur) + '</strong></div>' +
        '<div class="field mb-12"><div class="field-label">睡眠质量</div>' + scaleBtns('sleepQuality', v.sleepQuality || 3) + '</div>' +
        '<div class="form-grid-2 mb-16">' +
          '<div class="field"><label class="field-label" for="d-awakenings">夜间醒来次数</label><input type="number" min="0" max="30" class="input" id="d-awakenings" value="' + (v.awakenings || 0) + '" /></div>' +
          '<div class="field"><label class="field-label" for="d-nap">白天午睡（分钟）</label><input type="number" min="0" max="300" step="5" class="input" id="d-nap" value="' + (v.napMin || 0) + '" /></div>' +
        '</div>' +
        '<div class="field mb-12"><div class="field-label">手心有没有出汗？</div><div class="seg-group">' + sweatLevels + '</div></div>' +
        '<div class="field mb-16"><div class="field-label">出汗主要出现在什么时候？</div><div class="chip-row" id="d-scene-chips">' + sceneBtns + '</div></div>' +
        '<div class="grid-2 mb-16" style="gap:12px">' +
          '<div class="field"><div class="field-label">当天精神压力（1–5）</div>' + scaleBtns('stress', v.stress || 2) + '</div>' +
          '<div class="field"><div class="field-label">精神状态/心情（1–5）</div>' + scaleBtns('mood', v.mood || 3) + '</div>' +
        '</div>' +
        '<div class="field mb-16"><label class="field-label" for="d-note">备注（吃了什么、空调温度、做梦、身体不适…）</label><textarea class="textarea" id="d-note" placeholder="比如：晚上吃了两盒周黑鸭后觉得燥热；办公室趴着睡脖子僵…">' + esc(v.note || '') + '</textarea></div>' +
        '<div class="item-actions" style="justify-content:space-between">' +
          '<button class="btn btn-primary" type="button" data-action="save-daily">保存这一天</button>' +
          '<div class="chip-row"><button class="btn btn-soft btn-sm" type="button" data-action="copy-prev-daily">沿用昨日</button>' +
          (existing ? '<button class="icon-btn danger" type="button" title="删除该日记录" data-action="delete-daily" data-date="' + esc(d) + '">' + icon('i-trash') + '</button>' : '') + '</div>' +
        '</div>' +
      '</div>';

    var rightHtml =
      '<div class="grid-3 mb-16">' +
        statCard('所选范围平均睡眠', avg ? ZY.fmtDur(avg) : '—', '', '共 ' + logs.length + ' 天记录', 'blue', 'i-moon') +
        statCard('7–9 小时达标率', logs.length ? Math.round(okN / logs.length * 100) + '%' : '—', '', okN + ' / ' + logs.length + ' 天在健康区间', 'teal', 'i-check') +
        statCard('手心有汗天数', sweatDays, '天', '占所选记录的 ' + (logs.length ? Math.round(sweatDays / logs.length * 100) : 0) + '%', 'coral', 'i-alert') +
      '</div>' +
      '<div class="card mb-16">' +
        '<div class="card-head"><div><div class="card-title">睡眠时长 × 手心出汗趋势</div><div class="card-sub">柱形为夜间睡眠时长，柱顶圆点代表当晚有手心出汗（越圆点大出汗等级越高）</div></div>' +
          '<div class="chip-row"><button class="chip ' + (ui().dailyRange !== 30 ? 'active' : '') + '" type="button" data-action="daily-range" data-range="14">近 14 天</button><button class="chip ' + (ui().dailyRange === 30 ? 'active' : '') + '" type="button" data-action="daily-range" data-range="30">近 30 天</button></div></div>' +
        (logs.length ? '<div class="chart-box">' + Charts.sleepSweatChart(logs) + '</div><div class="chart-legend"><span><i class="legend-dot" style="background:var(--brand)"></i>7–9h 推荐区间</span><span><i class="legend-dot" style="background:var(--amber)"></i>6–7h 或超过 9h</span><span><i class="legend-dot" style="background:var(--coral)"></i>不足 6h</span><span><i class="legend-dot" style="background:var(--amber);border-radius:50%"></i>手心出汗等级圆点</span></div>' : '<div class="card-body">' + emptyState('📊', '还没有趋势数据', '保存第一天打卡后这里就会出现图表。') + '</div>') +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card"><div class="card-head"><div><div class="card-title">🔎 自动观察（基于你的记录）</div><div class="card-sub">只描述统计关系，不做医学诊断</div></div></div><div class="card-body"><div class="observation-list">' + obsHtml + '</div></div></div>' +
        '<div class="card"><div class="card-head"><div><div class="card-title">出汗场景分布</div><div class="card-sub">仅统计手心出汗等级 ≥1 的记录</div></div></div><div class="card-body"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:150px">' + Charts.donutChart(donutItems, '出汗天数') + '</div><div style="flex:1;min-width:150px;display:flex;flex-direction:column;gap:6px">' + legendHtml + '</div></div></div></div>' +
      '</div>' +
      '<div class="card mt-16"><div class="card-head"><div class="card-title">近期打卡明细</div></div><div class="card-body">' +
        (histRows ? '<div class="table-wrap"><table class="data-table" style="min-width:520px"><thead><tr><th>日期</th><th>睡眠时长</th><th>质量</th><th>手心出汗</th><th>场景</th><th>压力</th><th></th></tr></thead><tbody>' + histRows + '</tbody></table></div>' : '<p class="small muted">暂无记录。</p>') +
      '</div></div>';

    document.getElementById('view-daily').innerHTML = '<div class="daily-layout">' + formHtml + '<div>' + rightHtml + '</div></div>';
  }

  function buildDailyObservations(logs) {
    var out = [];
    if (logs.length < 3) {
      out.push({ html: '目前样本还很少（仅 ' + logs.length + ' 天）。建议连续记录 1–2 周，更容易看出睡眠与手心出汗的关系。' });
      return out;
    }
    var late = logs.filter(function (x) { return x.durationMin < 360; });
    var normal = logs.filter(function (x) { return x.durationMin >= 420; });
    if (late.length && normal.length) {
      var avgSweatLate = late.reduce(function (s, x) { return s + (x.palmSweat || 0); }, 0) / late.length;
      var avgSweatNorm = normal.reduce(function (s, x) { return s + (x.palmSweat || 0); }, 0) / normal.length;
      out.push({
        tone: avgSweatLate > avgSweatNorm + 0.2 ? 'warn' : '',
        html: '在 <strong>' + late.length + '</strong> 个睡眠不足 6 小时的晚上，手心出汗等级均值为 <strong>' + avgSweatLate.toFixed(1) + '</strong>；而睡够 7 小时的 <strong>' + normal.length + '</strong> 天里均值为 <strong>' + avgSweatNorm.toFixed(1) + '</strong>。' + (avgSweatLate > avgSweatNorm ? '熬夜时手心出汗似乎更常见一些。' : '目前两者差别还不明显。')
      });
    }
    var stressHigh = logs.filter(function (x) { return x.stress >= 4 && x.palmSweat > 0; }).length;
    var stressHighAll = logs.filter(function (x) { return x.stress >= 4; }).length;
    if (stressHighAll >= 2 && stressHigh / stressHighAll >= 0.5) {
      out.push({ tone: 'warn', html: '精神压力 ≥4 分的天数里有 <strong>' + stressHigh + '/' + stressHighAll + ' 天</strong>出现了手心出汗。紧张时的交感神经兴奋（战斗或逃跑反应）常表现为掌心微汗，可尝试 4-7-8 呼吸或短暂走动放松。' });
    }
    var nightSweat = logs.filter(function (x) { return x.sweatScene === '夜间睡眠' && x.palmSweat >= 2; });
    if (nightSweat.length >= 2) {
      out.push({ tone: 'coral', html: '⚠ 近阶段有 <strong>' + nightSweat.length + ' 晚</strong>记录了“睡着后明显出汗”。如果经常半夜被汗湿醒（盗汗），并伴随长期低热、心慌、体重下降或咳嗽，建议去医院内科/全科排查原因。' });
    } else if (nightSweat.length === 1) {
      out.push({ html: '有 <strong>1 晚</strong>记录到睡着后明显出汗，可能与环境温度高、盖被厚或晚餐辛辣有关，可以先调低空调温度观察一晚。' });
    }
    if (out.length < 2) {
      var avgQ = (logs.reduce(function (s, x) { return s + (x.sleepQuality || 3); }, 0) / logs.length).toFixed(1);
      out.push({ html: '近期平均主观睡眠质量为 <strong>' + avgQ + ' / 5</strong>，平均睡眠时长 <strong>' + ZY.fmtDur(Math.round(logs.reduce(function (s, x) { return s + x.durationMin; }, 0) / logs.length)) + '</strong>。保持固定起床时间比单纯早睡更容易稳定生物钟。' });
    }
    return out.slice(0, 4);
  }

  /* ==================== 6. 常用药科普库 ==================== */
  function renderLibrary() {
    var f = ui().libFilter;
    var cats = ['全部'].concat(D.MED_LIBRARY.map(function (m) { return m.category; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));

    var myths = [
      { icon: '⚠️', t: '感冒灵 + 泰诺别一起吃', p: '感冒灵、泰诺感冒片、白加黑等复方感冒药里大多含“对乙酰氨基酚”，叠加吃会造成肝损伤风险。' },
      { icon: '⏱️', t: '布洛芬 24 小时别超 4 次', p: '普通 0.2g 布洛芬 OTC 自疗：一次 1 片、间隔 4–6 小时，24 小时不超过 4 次，解热不超过 3 天。' },
      { icon: '🦠', t: '普通感冒别乱吃抗生素', p: '阿莫西林、头孢只对敏感细菌有效，对病毒性感冒无效；是否需抗生素应由医生判断。' },
      { icon: '🧴', t: '阿达帕林不是点一颗痘', p: '取约豌豆大小薄涂整个易长痘区域，夜间用、先建立耐受，坚持 8–12 周；孕期/备孕绝对禁用。' }
    ].map(function (m) {
      return '<div class="myth-card"><div class="myth-icon">' + m.icon + '</div><h4>' + esc(m.t) + '</h4><p>' + esc(m.p) + '</p></div>';
    }).join('');

    var chips = cats.map(function (c) {
      return '<button type="button" class="chip ' + (f.category === c ? 'active' : '') + '" data-action="lib-cat" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');

    document.getElementById('view-library').innerHTML =
      '<div class="section-head"><h3 class="section-title">先记住这 4 条用药底线</h3><span class="small muted">避免最常见的“好心办坏事”</span></div>' +
      '<div class="myth-grid">' + myths + '</div>' +
      '<div class="card card-pad mb-16">' +
        '<div class="toolbar" style="margin-bottom:12px"><div class="search-box" style="flex:1;max-width:520px">' + icon('i-search') + '<input class="input" id="lib-q" style="width:100%" placeholder="搜药名、品牌（达喜/班赛）、成分或症状…" value="' + esc(f.q) + '" /></div>' +
          '<span class="small muted">共收录 ' + D.MED_LIBRARY.length + ' 种常见药品（含包装图、规格用量与 OTC/处方标识）</span></div>' +
        '<div class="chip-row">' + chips + '</div>' +
      '</div>' +
      '<div id="lib-results">' + renderLibraryResultsInner() + '</div>';
  }

  function renderLibraryResultsInner() {
    var f = ui().libFilter;
    var q = f.q.trim().toLowerCase();
    var list = D.MED_LIBRARY.filter(function (m) {
      if (f.category !== '全部' && m.category !== f.category) return false;
      if (q) {
        var brands = (m.packaging || []).map(function (p) { return p.brand || ''; }).join(' ');
        var hay = (m.name + ' ' + m.en + ' ' + m.tagline + ' ' + m.indications + ' ' + m.category + ' ' + m.ingredients + ' ' + brands).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (!list.length) {
      return '<div class="card">' + emptyState('🔍', '没有找到匹配的药品', '换个关键词试试（如成分名、品牌名或症状名），或在自定义用药里直接输入药名。') + '</div>';
    }
    return '<div class="med-lib-grid">' + list.map(function (m) {
      var extraTag = m.id === 'adapalene' ? '<span class="tag tag-coral">孕期禁用</span>' : (m.extraGroups && m.extraGroups.indexOf('sedating_antihistamine') !== -1 ? '<span class="tag tag-amber">嗜睡勿开车</span>' : '');
      var packHtml = '';
      if (m.packaging && m.packaging[0]) {
        packHtml = '<div class="pack-photo-stage lib-pack-stage">' +
          '<img class="pack-thumb-img" src="' + esc(m.packaging[0].src) + '" alt="' + esc(m.name) + '药盒包装" loading="lazy" data-action="zoom-pack" data-med-id="' + m.id + '" data-pack-idx="0" />' +
          '<span class="pack-float-label">' + (m.packaging.length > 1 ? m.packaging.length + ' 种规格包装 · 点图放大' : '包装参考 · 点图放大') + '</span>' +
        '</div>';
      }
      return '<div class="card med-lib-card" data-action="open-med-detail" data-med-id="' + m.id + '" role="button" tabindex="0">' +
        packHtml +
        '<div class="med-lib-top"><div class="med-avatar ' + m.tagClass + '">' + esc(m.name.charAt(0)) + '</div>' +
          '<div><h3 style="font-size:16px">' + esc(m.name) + '</h3><div class="med-en">' + esc(m.en) + '</div></div></div>' +
        '<div class="tag-row"><span class="tag ' + (m.rxStatus === 'Rx' ? 'rx-tag' : 'tag-teal') + '">' + (m.rxStatus === 'Rx' ? '处方药 Rx' : 'OTC') + '</span><span class="tag">' + esc(m.category) + '</span><span class="tag">' + esc(m.route) + '</span>' + extraTag + '</div>' +
        '<p class="med-tagline">' + esc(m.tagline) + '</p>' +
        '<div class="med-card-foot"><span>单次参考：' + esc(m.defaultDose) + '</span><span style="color:var(--brand);font-weight:600">包装与用量 →</span></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  /* ==================== 就诊摘要生成 ==================== */
  function buildSummary() {
    var s = st();
    var nowStr = ZY.fmtDateTime(new Date().toISOString(), true);
    var cutoff30 = Date.now() - 30 * 86400000;
    var symptoms = s.symptoms.filter(function (x) { return x.status !== 'resolved' || new Date(x.time).getTime() >= cutoff30; }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); });
    var triggers = s.triggers.slice().sort(function (a, b) { return new Date(b.time) - new Date(a.time); }).slice(0, 15);
    var activePlans = s.meds.filter(function (m) { return m.status === 'active'; });
    var logs14 = s.medLogs.filter(function (l) { return Date.now() - new Date(l.time).getTime() <= 14 * 86400000; }).sort(function (a, b) { return new Date(b.time) - new Date(a.time); }).slice(0, 20);
    var sleep7 = lastNDaysLogs(7);
    var avgSleep = sleep7.length ? ZY.fmtDur(Math.round(sleep7.reduce(function (sum, x) { return sum + x.durationMin; }, 0) / sleep7.length)) : '无记录';
    var sweat7Count = sleep7.filter(function (x) { return x.palmSweat > 0; }).length;

    function rowsHtml(arr) { return arr.length ? arr.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="6" style="color:#777">暂无记录</td></tr>'; }

    var printHtml =
      '<h1>知因健康 · 就诊沟通摘要</h1>' +
      '<p style="font-size:10.5pt;color:#444">生成时间：' + esc(nowStr) + ' ｜ 数据来源：患者本人日常自我记录（非医院病历，供医生问诊参考）</p>' +
      '<h2>一、近期症状清单</h2><table><thead><tr><th>症状</th><th>出现时间</th><th>严重程度</th><th>目前状态</th><th>自述相关诱因</th><th>备注</th></tr></thead><tbody>' +
      rowsHtml(symptoms.map(function (x) {
        var tts = x.triggerIds.map(function (id) { var t = ZY.triggerById(id); return t ? t.title + '（间隔约 ' + ZY.fmtLag(new Date(x.time) - new Date(t.time)) + '）' : ''; }).filter(Boolean).join('；');
        return [x.name, ZY.fmtDateTime(x.time, true), x.severity + '/10', ZY.statusLabel(x.status), tts || '未明确关联', x.note || ''];
      })) + '</tbody></table>' +
      '<h2>二、可疑诱因记录（饮食/受凉/熬夜等）</h2><table><thead><tr><th>时间</th><th>诱因事件</th><th>分类</th><th>强度</th><th>标签</th><th>细节</th></tr></thead><tbody>' +
      rowsHtml(triggers.map(function (t) { return [ZY.fmtDateTime(t.time, true), t.title, t.category, (t.intensity || 3) + '/5', (t.tags || []).join('、'), t.detail || '']; })) + '</tbody></table>' +
      '<h2>三、正在使用的药物方案</h2><table><thead><tr><th>药品</th><th>单次剂量/用法</th><th>频次</th><th>途径</th><th>开始日期</th><th>针对症状</th></tr></thead><tbody>' +
      rowsHtml(activePlans.map(function (m) { return [m.name, m.dose, m.frequencyText || '', m.route || '', m.startDate, m.purpose || '']; })) + '</tbody></table>' +
      '<h2>四、近 14 天用药记录与效果</h2><table><thead><tr><th>时间</th><th>药品</th><th>用量</th><th>用药原因</th><th>效果</th><th>副作用/备注</th></tr></thead><tbody>' +
      rowsHtml(logs14.map(function (l) { return [ZY.fmtDateTime(l.time, true), l.name, l.doseText || '', l.reason || '', l.effect || '', ((l.sideEffect && l.sideEffect !== '无') ? l.sideEffect + '；' : '') + (l.note || '')]; })) + '</tbody></table>' +
      '<h2>五、近 7 天睡眠与手心出汗概况</h2><p>平均夜间睡眠：<strong>' + esc(avgSleep) + '</strong>；近 7 天有手心出汗记录 <strong>' + sweat7Count + '/' + sleep7.length + '</strong> 天。</p>' +
      '<p style="font-size:10pt;color:#555;margin-top:12pt">说明：以上由“知因健康”本地记录自动汇总，所有判断与诊断请由医生面诊后给出。</p>';

    var textLines = [
      '【知因健康 · 就诊沟通摘要】生成时间：' + nowStr,
      '',
      '一、近期症状',
      symptoms.length ? symptoms.map(function (x) {
        var tts = x.triggerIds.map(function (id) { var t = ZY.triggerById(id); return t ? t.title + '(间隔约' + ZY.fmtLag(new Date(x.time) - new Date(t.time)) + ')' : ''; }).filter(Boolean).join('；');
        return '- ' + x.name + '｜出现：' + ZY.fmtDateTime(x.time, true) + '｜严重度 ' + x.severity + '/10｜状态：' + ZY.statusLabel(x.status) + (tts ? '｜自述诱因：' + tts : '') + (x.note ? '｜备注：' + x.note : '');
      }).join('\n') : '暂无',
      '',
      '二、可疑诱因记录（前15条）',
      triggers.length ? triggers.map(function (t) { return '- ' + ZY.fmtDateTime(t.time, true) + '｜' + t.title + '｜强度' + (t.intensity || 3) + '/5' + (t.detail ? '｜' + t.detail : ''); }).join('\n') : '暂无',
      '',
      '三、正在使用的药物方案',
      activePlans.length ? activePlans.map(function (m) { return '- ' + m.name + '｜' + m.dose + '｜' + (m.frequencyText || '') + '（' + (m.times || []).join('/') + '）｜开始于 ' + m.startDate + (m.purpose ? '｜针对：' + m.purpose : ''); }).join('\n') : '暂无',
      '',
      '四、近14天用药记录与效果（前20条）',
      logs14.length ? logs14.map(function (l) { return '- ' + ZY.fmtDateTime(l.time, true) + '｜' + l.name + ' ' + (l.doseText || '') + '｜原因：' + (l.reason || '—') + '｜效果：' + (l.effect || '—') + (l.sideEffect && l.sideEffect !== '无' ? '｜副作用：' + l.sideEffect : ''); }).join('\n') : '暂无',
      '',
      '五、近7天睡眠与手心出汗：平均睡眠 ' + avgSleep + '；手心出汗 ' + sweat7Count + '/' + sleep7.length + ' 天。',
      '（本摘要由个人记录自动生成，仅供医生问诊参考，不代表诊断结论。）'
    ];

    var html = '<div class="doctor-summary">' +
      '<p class="small muted">这份摘要已按医生问诊习惯分好板块。点下方「打印 / 存为 PDF」可直接打印或保存成 PDF 带去门诊，点「复制纯文本」可粘贴到微信/互联网问诊平台。</p>' +
      '<h4>一、近期症状（未好转或近30天）</h4><ul>' + (symptoms.length ? symptoms.map(function (x) {
        var tts = x.triggerIds.map(function (id) { var t = ZY.triggerById(id); return t ? esc(t.title) + '（间隔 ' + ZY.fmtLag(new Date(x.time) - new Date(t.time)) + '）' : ''; }).filter(Boolean).join('；');
        return '<li><strong>' + esc(x.name) + '</strong> · ' + ZY.fmtDateTime(x.time, true) + ' · 严重度 ' + x.severity + '/10 · ' + ZY.statusLabel(x.status) + (tts ? '<br>自述诱因：' + tts : '') + (x.note ? '<br>备注：' + esc(x.note) : '') + '</li>';
      }).join('') : '<li>暂无记录</li>') + '</ul>' +
      '<h4>三、正在使用的药物</h4><ul>' + (activePlans.length ? activePlans.map(function (m) { return '<li>' + esc(m.name) + '：' + esc(m.dose) + '，' + esc(m.frequencyText || '') + '（开始于 ' + esc(m.startDate) + '）' + (m.purpose ? '，针对 ' + esc(m.purpose) : '') + '</li>'; }).join('') : '<li>暂无</li>') + '</ul>' +
      '<h4>四、近 14 天用药效果</h4><ul>' + (logs14.length ? logs14.slice(0, 8).map(function (l) { return '<li>' + ZY.fmtDateTime(l.time) + ' · ' + esc(l.name) + ' ' + esc(l.doseText || '') + ' · 原因：' + esc(l.reason || '—') + ' · <strong>' + esc(l.effect || '—') + '</strong></li>'; }).join('') : '<li>暂无</li>') + '</ul>' +
      '<h4>五、近 7 天睡眠与手心出汗</h4><p>平均睡眠 ' + esc(avgSleep) + '；手心出汗 ' + sweat7Count + '/' + sleep7.length + ' 天。</p>' +
      '</div>';

    return { html: html, printHtml: printHtml, text: textLines.join('\n') };
  }

  function renderByView(name) {
    switch (name) {
      case 'dashboard': document.getElementById('view-dashboard').innerHTML = renderDashboard(); break;
      case 'triggers': renderTriggers(); break;
      case 'guide': renderGuide(); break;
      case 'meds': renderMeds(); break;
      case 'daily': renderDaily(); break;
      case 'library': renderLibrary(); break;
    }
  }

  function renderAll() {
    ['dashboard', 'triggers', 'guide', 'meds', 'daily', 'library'].forEach(renderByView);
    // 顶部角标
    var ongoingCount = st().symptoms.filter(function (x) { return x.status !== 'resolved'; }).length;
    document.getElementById('nav-symptom-count').textContent = String(ongoingCount);
    var hasDosesPending = ZY.todaySlots().some(function (s) { return !s.log; });
    document.getElementById('nav-med-dot').hidden = !hasDosesPending;
    var banner = document.getElementById('demo-banner');
    var hasDemo = st().triggers.some(function (t) { return t.isDemo; }) || st().symptoms.some(function (s) { return s.isDemo; });
    banner.hidden = st().bannerDismissed || !hasDemo;
  }

  ZY.views = {
    renderByView: renderByView,
    renderAll: renderAll,
    renderTriggerResults: function () { document.getElementById('trig-results').innerHTML = renderTriggerResultsInner(); },
    renderLibraryResults: function () { document.getElementById('lib-results').innerHTML = renderLibraryResultsInner(); },
    renderMedLogResults: function () { document.getElementById('medlog-results').innerHTML = renderMedLogResultsInner(); },
    buildSummary: buildSummary,
    flowLinks: [],
    emptyState: emptyState
  };
})();
