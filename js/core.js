/* 知因健康 · 核心数据层、时间工具与用药安全自检 */
(function () {
  'use strict';

  var STORAGE_KEY = 'zhiyin_health_v1';
  var THEME_KEY = 'zhiyin_theme';
  var D = window.ZY_DATA;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function dateKeyLocal(d) {
    if (typeof d === 'string') d = new Date(d);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function toLocalInput(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function nowInput() { return toLocalInput(new Date().toISOString()); }

  function todayStr() { return dateKeyLocal(new Date()); }

  function daysAgoStr(n) {
    var now = new Date();
    return dateKeyLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  }

  function addDays(dateStr, n) {
    var parts = dateStr.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2] + n);
    return dateKeyLocal(d);
  }

  function fmtLag(ms) {
    if (ms == null || isNaN(ms)) return '未知';
    if (ms < 0) return '时间顺序需核对';
    var totalMin = Math.round(ms / 60000);
    if (totalMin < 60) return Math.max(1, totalMin) + ' 分钟';
    var h = Math.floor(totalMin / 60);
    var m = totalMin % 60;
    if (h < 48) return h + ' 小时' + (m ? m + '分' : '');
    var days = Math.floor(h / 24);
    var remH = h % 24;
    return days + ' 天' + (remH ? remH + '小时' : '');
  }

  function fmtDur(mins) {
    mins = Math.round(Number(mins) || 0);
    var h = Math.floor(mins / 60), m = mins % 60;
    return h + '小时' + (m ? m + '分' : '');
  }

  function fmtDateTime(iso, withYear) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '');
    var now = new Date();
    var today = dateKeyLocal(now);
    var yesterday = dateKeyLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    var key = dateKeyLocal(d);
    var hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    var md = (withYear || d.getFullYear() !== now.getFullYear()) ? (d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate()) : ((d.getMonth() + 1) + '月' + d.getDate() + '日');
    if (key === today) return '今天 ' + hm;
    if (key === yesterday) return '昨天 ' + hm;
    return md + ' ' + hm;
  }

  function fmtRelativeTime(iso) {
    var diff = Date.now() - new Date(iso).getTime();
    if (diff < 0) return '刚刚';
    var min = Math.floor(diff / 60000);
    if (min < 60) return Math.max(1, min) + ' 分钟前';
    var h = Math.floor(min / 60);
    if (h < 24) return h + ' 小时前';
    var d = Math.floor(h / 24);
    if (d < 30) return d + ' 天前';
    return Math.floor(d / 30) + ' 个月前';
  }

  function defaultState() {
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      bannerDismissed: false,
      triggers: [], symptoms: [], meds: [], medLogs: [], dailyLogs: []
    };
  }

  var state = null;
  var storageOK = true;

  function normalizeState(s) {
    var base = defaultState();
    var out = Object.assign(base, s || {});
    ['triggers', 'symptoms', 'meds', 'medLogs', 'dailyLogs'].forEach(function (k) {
      if (!Array.isArray(out[k])) out[k] = [];
    });
    out.triggers.forEach(function (t) { if (!Array.isArray(t.tags)) t.tags = []; });
    out.symptoms.forEach(function (s) { if (!Array.isArray(s.triggerIds)) s.triggerIds = []; if (!Array.isArray(s.medsUsed)) s.medsUsed = []; });
    out.meds.forEach(function (m) { if (!Array.isArray(m.times)) m.times = []; });
    return out;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = normalizeState(JSON.parse(raw));
      } else {
        var seed = D.buildSeedData();
        state = normalizeState(seed);
        state.bannerDismissed = false;
        saveState();
      }
    } catch (e) {
      console.error('读取本地存储失败，已使用演示初始数据', e);
      state = normalizeState(D.buildSeedData());
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageOK = true;
    } catch (e) {
      storageOK = false;
      if (window.ZY_APP && window.ZY_APP.toast) {
        window.ZY_APP.toast('浏览器本地存储空间不足或受限，建议立即在“设置”里导出 JSON 备份', 'error');
      }
    }
  }

  function replaceState(next) {
    state = normalizeState(next);
    saveState();
  }

  /* ---------- 数据查询辅助 ---------- */
  function medById(id) {
    for (var i = 0; i < D.MED_LIBRARY.length; i++) if (D.MED_LIBRARY[i].id === id) return D.MED_LIBRARY[i];
    return null;
  }

  function guideById(id) { return D.GUIDES[id] || null; }

  function symCatById(id) {
    for (var i = 0; i < D.SYMPTOM_CATALOG.length; i++) if (D.SYMPTOM_CATALOG[i].id === id) return D.SYMPTOM_CATALOG[i];
    return null;
  }

  function areaById(id) {
    for (var i = 0; i < D.BODY_AREAS.length; i++) if (D.BODY_AREAS[i].id === id) return D.BODY_AREAS[i];
    return D.BODY_AREAS[D.BODY_AREAS.length - 1];
  }

  function triggerById(id) {
    for (var i = 0; i < state.triggers.length; i++) if (state.triggers[i].id === id) return state.triggers[i];
    return null;
  }

  function inferGroupsByName(name) {
    name = String(name || '');
    var groups = [];
    if (/对乙酰氨基酚|扑热息痛|泰诺|必理通|白加黑|快克|感康|氨酚|感冒灵|百服宁/i.test(name)) groups.push('acetaminophen');
    if (/布洛芬|芬必得|萘普生|奈普生|洛索洛芬|吲哚美辛|双氯芬酸(?!.*(乳胶|凝胶|软膏))/.test(name)) groups.push('nsaid');
    if (/感冒灵|感冒清|氯芬黄敏|氨咖黄敏|复方氨酚/i.test(name) && groups.indexOf('sedating_antihistamine') === -1) groups.push('sedating_antihistamine');
    if (/蒙脱石/i.test(name)) groups.push('adsorbent');
    return groups;
  }

  function itemGroups(item) {
    var groups = [];
    if (Array.isArray(item.groups) && item.groups.length) groups = groups.concat(item.groups);
    var lib = item.medId ? medById(item.medId) : null;
    if (lib) {
      if (lib.group && lib.group !== 'none') groups.push(lib.group);
      if (Array.isArray(lib.extraGroups)) groups = groups.concat(lib.extraGroups);
    }
    groups = groups.concat(inferGroupsByName(item.name));
    return groups.filter(function (g, i) { return g && g !== 'none' && groups.indexOf(g) === i; });
  }

  function normName(n) { return String(n || '').replace(/\s+/g, '').replace(/（.*?）|\(.*?\)/g, '').toLowerCase(); }

  function severityClass(sev) {
    sev = Number(sev) || 5;
    if (sev <= 3) return 'sev-low';
    if (sev <= 6) return 'sev-mid';
    return 'sev-high';
  }

  function statusLabel(st) {
    return st === 'resolved' ? '已好转' : (st === 'improving' ? '缓解中' : '正在困扰');
  }

  function statusClass(st) {
    return st === 'resolved' ? 'status-resolved' : (st === 'improving' ? 'status-improving' : 'status-ongoing');
  }

  function effectClass(ef) {
    if (ef === '有效') return 'badge-teal';
    if (ef === '部分缓解') return 'badge-amber';
    if (ef === '加重/不适') return 'badge-coral';
    if (ef === '刚服用') return 'badge-blue';
    return 'badge-gray';
  }

  function categoryEmoji(cat) {
    var map = { '饮食': '🥢', '睡眠与环境': '🌙', '作息疲劳': '⚡', '情绪压力': '🌊', '运动与其他': '🏃' };
    return map[cat] || '🔎';
  }

  function computeSleepDuration(bedtime, wakeTime) {
    if (!bedtime || !wakeTime) return 0;
    var b = bedtime.split(':').map(Number), w = wakeTime.split(':').map(Number);
    if (b.length < 2 || w.length < 2 || isNaN(b[0]) || isNaN(w[0])) return 0;
    var diff = (w[0] * 60 + w[1]) - (b[0] * 60 + b[1]);
    if (diff <= 0) diff += 24 * 60;
    return diff;
  }

  function todaySlots() {
    var today = todayStr();
    var slots = [];
    state.meds.forEach(function (m) {
      if (m.status !== 'active') return;
      var times = (m.times || []).slice().sort();
      times.forEach(function (t) {
        var log = null;
        for (var i = 0; i < state.medLogs.length; i++) {
          var l = state.medLogs[i];
          if (l.planId === m.id && l.slotTime === t && dateKeyLocal(l.time) === today) { log = l; break; }
        }
        slots.push({ plan: m, time: t, log: log, key: m.id + '|' + t });
      });
    });
    slots.sort(function (a, b) { return a.time.localeCompare(b.time); });
    return slots;
  }

  /* 检查候选药物与当前进行中的疗程、24小时内用药是否冲突 */
  function checkOptionSafety(med) {
    if (!med) return { level: 'safe', text: '' };
    var candGroups = itemGroups({ medId: med.id, name: med.name, groups: [med.group].concat(med.extraGroups || []) }).filter(function (g) { return g !== 'sedating_antihistamine'; });
    var now = Date.now();
    var messages = [];
    var level = 'safe';

    function pushMsg(lv, text) {
      messages.push(text);
      if (lv === 'danger') level = 'danger';
      else if (lv === 'warn' && level !== 'danger') level = 'warn';
    }

    // 与正在进行的疗程比较
    state.meds.forEach(function (m) {
      if (m.status !== 'active') return;
      if (m.medId === med.id || normName(m.name) === normName(med.name)) {
        pushMsg('warn', '你已有进行中的【' + m.name + '】疗程（剂量：' + m.dose + '），直接按原方案用即可，别重复新增不同剂量。');
        return;
      }
      var mg = itemGroups(m);
      candGroups.forEach(function (cg) {
        if (cg === 'acetaminophen' && mg.indexOf('acetaminophen') !== -1) {
          pushMsg('danger', '冲突提醒：【' + m.name + '】含对乙酰氨基酚，与本品叠加会造成成分超量伤肝，切勿同服。');
        }
        if (cg === 'nsaid' && mg.indexOf('nsaid') !== -1) {
          pushMsg('danger', '冲突提醒：【' + m.name + '】与本品同属口服 NSAIDs 抗炎止痛药，叠加会增加胃出血/肾损伤风险。');
        }
        if (cg === 'nsaid' && mg.indexOf('nsaid_topical') !== -1) {
          pushMsg('warn', '提示：你正在外用【' + m.name + '】，同属抗炎药类，叠加口服前建议先咨询药师。');
        }
        if (cg === 'nsaid_topical' && mg.indexOf('nsaid') !== -1) {
          pushMsg('warn', '提示：你正在口服【' + m.name + '】，大面积长期叠加外用抗炎药前建议先咨询药师。');
        }
      });
      if (mg.indexOf('adsorbent') !== -1 || candGroups.indexOf('adsorbent') !== -1) {
        if (med.route === '口服' || mg.indexOf('adsorbent') !== -1 && m.route === '口服') {
          if (candGroups.indexOf('adsorbent') !== -1 && m.route === '口服' && med.id !== 'smectite') {
            pushMsg('warn', '服药间隔：蒙脱石散会吸附【' + m.name + '】影响吸收，请与其他口服药间隔至少 1–2 小时。');
          } else if (mg.indexOf('adsorbent') !== -1 && candGroups.indexOf('adsorbent') === -1 && med.route === '口服') {
            pushMsg('warn', '服药间隔：你正在用蒙脱石散，本品与蒙脱石散请间隔至少 1–2 小时服用。');
          }
        }
      }
    });

    // 与近24小时用药记录比较
    var recentByName = {};
    state.medLogs.forEach(function (l) {
      if (now - new Date(l.time).getTime() > 24 * 3600000) return;
      var key = normName(l.name);
      if (!recentByName[key]) recentByName[key] = { name: l.name, groups: itemGroups(l) };
    });
    Object.keys(recentByName).forEach(function (k) {
      var r = recentByName[k];
      candGroups.forEach(function (cg) {
        if (cg === 'acetaminophen' && r.groups.indexOf('acetaminophen') !== -1) {
          pushMsg('danger', '24 小时安全提醒：你近 24 小时内记录过【' + r.name + '】（含对乙酰氨基酚），本品与之叠加有超量风险，请先核对时间间隔或咨询药师。');
        }
        if (cg === 'nsaid' && r.groups.indexOf('nsaid') !== -1) {
          pushMsg('warn', '24 小时提示：你近 24 小时记录过【' + r.name + '】，请确认服药间隔与 24 小时总次数未超说明书。');
        }
      });
    });

    if (med.id === 'acetaminophen' || med.id === 'ibuprofen') {
      var sameCount = 0;
      state.medLogs.forEach(function (l) {
        if (now - new Date(l.time).getTime() <= 24 * 3600000 && itemGroups(l).indexOf(med.id === 'acetaminophen' ? 'acetaminophen' : 'nsaid') !== -1) {
          if (med.id === 'ibuprofen' && l.route !== '口服' && l.route !== '含服') return;
          sameCount++;
        }
      });
      if (sameCount >= 3) pushMsg('warn', '频次提醒：过去 24 小时你已有 ' + sameCount + ' 条相关口服止痛药打卡，请注意说明书 24 小时不超过 4 次的上限。');
    }

    if (level === 'safe') {
      return { level: 'safe', text: '✓ 与你当前进行中的疗程及近 24 小时用药记录，未发现常见成分重复冲突（用药前仍需核对药盒成分表）' };
    }
    return { level: level, text: messages.join(' ') };
  }

  function computeSafetyAlerts() {
    var alerts = [];
    var activeMeds = state.meds.filter(function (m) { return m.status === 'active'; });
    var context = activeMeds.map(function (m) { return { name: m.name, route: m.route || '口服', groups: itemGroups(m), from: '疗程' }; });

    var now = Date.now();
    var recentNames = {};
    state.medLogs.forEach(function (l) {
      if (now - new Date(l.time).getTime() <= 24 * 3600000) {
        var key = normName(l.name);
        recentNames[key] = { name: l.name, route: l.route || '口服', groups: itemGroups(l), from: '近24h记录' };
      }
    });
    Object.keys(recentNames).forEach(function (k) { context.push(recentNames[k]); });

    // 同组不同药叠加（相同药不同次打卡不算冲突）
    function distinctByGroup(g) {
      var map = {};
      context.forEach(function (c) {
        if (c.groups.indexOf(g) !== -1) {
          var nk = normName(c.name);
          if (!map[nk]) map[nk] = c.name;
        }
      });
      return Object.keys(map).map(function (k) { return map[k]; });
    }

    var acetNames = distinctByGroup('acetaminophen');
    if (acetNames.length >= 2) {
      alerts.push({ level: 'danger', title: '对乙酰氨基酚重复用药风险', text: '你当前同时使用/近 24 小时记录了【' + acetNames.join('】、【') + '】，它们都可能含对乙酰氨基酚。叠加服用极易超量伤肝，请立即核对药盒成分表，只保留一种或遵医嘱。' });
    }
    var nsaidNames = context.filter(function (c) {
      return c.groups.indexOf('nsaid') !== -1 && c.route !== '皮肤外用' && c.route !== '外用' && c.route !== '外用喷敷';
    }).map(function (c) { return normName(c.name); }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (nsaidNames.length >= 2) {
      alerts.push({ level: 'danger', title: '多种口服 NSAIDs 止痛药叠加风险', text: '近 24 小时或当前疗程中存在多个口服布洛芬/其他 NSAIDs 类止痛药（' + nsaidNames.join('、') + '）。不要叠加或交替自行服用，选一种按说明书即可。' });
    }

    // 24小时口服同成分打卡次数提醒
    ['ibuprofen', 'acetaminophen'].forEach(function (targetMedId) {
      var count = 0, names = {};
      state.medLogs.forEach(function (l) {
        if (now - new Date(l.time).getTime() <= 24 * 3600000) {
          if (l.route === '皮肤外用' || l.route === '外用' || l.route === '含漱') return;
          var lg = itemGroups(l);
          var wantGroup = targetMedId === 'ibuprofen' ? 'nsaid' : 'acetaminophen';
          if (l.medId === targetMedId || lg.indexOf(wantGroup) !== -1 && targetMedId === 'ibuprofen') {
            count++; names[l.name] = true;
          }
        }
      });
      if (targetMedId === 'acetaminophen') {
        // 对乙酰氨基酚仅在确为口服/含服时计入
        count = 0; names = {};
        state.medLogs.forEach(function (l) {
          if (now - new Date(l.time).getTime() <= 24 * 3600000 && (l.route === '口服' || l.route === '含服') && itemGroups(l).indexOf('acetaminophen') !== -1) {
            count++; names[l.name] = true;
          }
        });
      }
      if (count >= 4) {
        alerts.push({ level: 'warn', title: '24 小时退烧/止痛药打卡已达上限附近', text: '过去 24 小时内你共记录了 ' + count + ' 次相关口服药（涉及：' + Object.keys(names).join('、') + '）。常见 OTC 说明书要求 24 小时不超过 4 次，请不要再自行加服，持续发热/疼痛请就医。' });
      }
    });

    // 蒙脱石散与其他口服药的间隔提醒（信息级，去重展示）
    var hasAdsorbent = context.some(function (c) { return c.groups.indexOf('adsorbent') !== -1; });
    var hasOtherOral = context.some(function (c) { return c.groups.indexOf('adsorbent') === -1 && c.route === '口服'; });
    if (hasAdsorbent && hasOtherOral) {
      alerts.push({ level: 'info', title: '蒙脱石散需与其他口服药间隔 1–2 小时', text: '你同时在使用蒙脱石散和其他口服药物。蒙脱石会吸附其他药降低吸收，建议先吃其他药，间隔 1–2 小时后再服蒙脱石散（或遵药师安排）。' });
    }

    // 含嗜睡抗组胺成分的复方感冒药
    var sedNames = context.filter(function (c) { return c.groups.indexOf('sedating_antihistamine') !== -1; }).map(function (c) { return c.name; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    if (sedNames.length) {
      alerts.push({ level: 'info', title: '含氯苯那敏药物注意嗜睡、忌酒', text: '【' + sedNames.join('、') + '】含第一代抗组胺成分，服后可能犯困。服药期间请勿开车/骑车，不要饮酒，也不要与安眠镇静药同服。' });
    }

    var order = { danger: 0, warn: 1, info: 2 };
    return alerts.sort(function (a, b) { return order[a.level] - order[b.level]; });
  }

  /* 导出 CSV 辅助 */
  function toCSV(rows) {
    return '﻿' + rows.map(function (row) {
      return row.map(function (cell) {
        var s = cell == null ? '' : String(cell);
        return '"' + s.replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\r\n');
  }

  window.ZY = {
    STORAGE_KEY: STORAGE_KEY,
    THEME_KEY: THEME_KEY,
    get state() { return state; },
    get storageOK() { return storageOK; },
    D: D,
    esc: esc, uid: uid, pad2: pad2,
    dateKeyLocal: dateKeyLocal, toLocalInput: toLocalInput, nowInput: nowInput,
    todayStr: todayStr, daysAgoStr: daysAgoStr, addDays: addDays,
    fmtLag: fmtLag, fmtDur: fmtDur, fmtDateTime: fmtDateTime, fmtRelativeTime: fmtRelativeTime,
    loadState: loadState, saveState: saveState, replaceState: replaceState, defaultState: defaultState,
    medById: medById, guideById: guideById, symCatById: symCatById, areaById: areaById, triggerById: triggerById,
    itemGroups: itemGroups, inferGroupsByName: inferGroupsByName,
    severityClass: severityClass, statusLabel: statusLabel, statusClass: statusClass, effectClass: effectClass,
    categoryEmoji: categoryEmoji, computeSleepDuration: computeSleepDuration, todaySlots: todaySlots,
    checkOptionSafety: checkOptionSafety, computeSafetyAlerts: computeSafetyAlerts, toCSV: toCSV
  };
})();
