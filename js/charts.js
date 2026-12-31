/* 知因健康 · 纯 SVG 可视化组件（零外部依赖，支持明暗主题） */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function truncate(s, n) {
    s = String(s || '');
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  /* 诱因 → 症状 关联桑基流图
   * links: [{ left, right, count, lagText, color }]
   */
  function flowSankey(links) {
    if (!links || !links.length) return '';
    var leftOrder = [], rightOrder = [];
    var leftMap = {}, rightMap = {};
    links.forEach(function (l) {
      if (!leftMap[l.left]) { leftMap[l.left] = { label: l.left, count: 0 }; leftOrder.push(leftMap[l.left]); }
      if (!rightMap[l.right]) { rightMap[l.right] = { label: l.right, count: 0 }; rightOrder.push(rightMap[l.right]); }
      leftMap[l.left].count += l.count || 1;
      rightMap[l.right].count += l.count || 1;
    });

    var rowGap = 54;
    var rows = Math.max(leftOrder.length, rightOrder.length, 2);
    var H = Math.max(230, rows * rowGap + 44);
    var topPad = 32;
    var lx = 6, lw = 226, rx = 528, rw = 226;
    var nodeH = 40;

    function layoutNodes(list) {
      var total = rows - list.length;
      var step = list.length > 1 ? Math.min(96, (H - topPad * 2 - nodeH) / (list.length - 1)) : 0;
      var startY = list.length === 1 ? H / 2 - nodeH / 2 : (H - topPad * 2 - (list.length - 1) * step - nodeH) / 2 + topPad;
      var offsetY = list.length === 1 ? startY : topPad + (H - topPad * 2 - ((list.length - 1) * step + nodeH)) / 2;
      return list.map(function (n, i) {
        var y = (list.length === 1 ? H / 2 - nodeH / 2 : offsetY + i * step);
        n.y = y; n.used = 0;
        return n;
      });
    }
    layoutNodes(leftOrder);
    layoutNodes(rightOrder);

    var maxTotal = Math.max.apply(null, leftOrder.map(function (n) { return n.count; }).concat([1]));
    function weight(c) { return Math.min(24, 9 + c * 5); }

    var paths = '';
    links.forEach(function (l, idx) {
      var ln = leftMap[l.left], rn = rightMap[l.right];
      if (!ln || !rn) return;
      var w = weight(l.count || 1);
      // 按顺序在节点内部错开连接点，减少重叠
      var leftLinks = links.filter(function (x) { return x.left === l.left; });
      var li = leftLinks.indexOf(l);
      var rightLinks = links.filter(function (x) { return x.right === l.right; });
      var ri = rightLinks.indexOf(l);
      var y1 = ln.y + nodeH / 2 + (li - (leftLinks.length - 1) / 2) * Math.min(12, nodeH / Math.max(leftLinks.length, 1));
      var y2 = rn.y + nodeH / 2 + (ri - (rightLinks.length - 1) / 2) * Math.min(12, nodeH / Math.max(rightLinks.length, 1));
      var x1 = lx + lw, x2 = rx;
      var mx = (x1 + x2) / 2;
      var d = 'M ' + x1 + ' ' + y1.toFixed(1) + ' C ' + mx.toFixed(1) + ' ' + y1.toFixed(1) + ', ' + mx.toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2 + ' ' + y2.toFixed(1);
      paths += '<path class="link-path" data-flow-idx="' + idx + '" d="' + d + '" fill="none" stroke="' + (l.color || '#3b9b82') + '" stroke-opacity="0.36" stroke-width="' + w + '" stroke-linecap="round"><title>' + esc(l.left) + ' → ' + esc(l.right) + (l.lagText ? '（平均间隔 ' + esc(l.lagText) + '）' : '') + '</title></path>';
    });

    var nodesSvg = '';
    leftOrder.forEach(function (n) {
      nodesSvg += '<g><rect x="' + lx + '" y="' + n.y + '" width="' + lw + '" height="' + nodeH + '" rx="11" fill="var(--surface-2)" stroke="var(--line-strong)"/>' +
        '<circle cx="' + (lx + 16) + '" cy="' + (n.y + nodeH / 2) + '" r="5" fill="#1f6b5c"/>' +
        '<text class="node-title" x="' + (lx + 28) + '" y="' + (n.y + 25) + '">' + esc(truncate(n.label, 15)) + '</text>' +
        '<title>' + esc(n.label) + '</title></g>';
    });
    rightOrder.forEach(function (n) {
      nodesSvg += '<g><rect x="' + rx + '" y="' + n.y + '" width="' + rw + '" height="' + nodeH + '" rx="11" fill="var(--surface-2)" stroke="var(--line-strong)"/>' +
        '<circle cx="' + (rx + 16) + '" cy="' + (n.y + nodeH / 2) + '" r="5" fill="#df6f52"/>' +
        '<text class="node-title" x="' + (rx + 28) + '" y="' + (n.y + 25) + '">' + esc(truncate(n.label, 15)) + '</text>' +
        '<title>' + esc(n.label) + '</title></g>';
    });

    var headers = '<text x="' + lx + '" y="17" font-size="12" font-weight="700" fill="var(--ink-3)">记录过的诱因（左边）</text>' +
      '<text x="' + rx + '" y="17" font-size="12" font-weight="700" fill="var(--ink-3)">随后出现的身体信号（右边）</text>';

    return '<svg class="flow-svg" viewBox="0 0 760 ' + H + '" role="img" aria-label="诱因与症状关联图">' + headers + paths + nodesSvg + '</svg>';
  }

  /* 近 N 天睡眠时长柱图 + 手心出汗强度散点 */
  function sleepSweatChart(logs) {
    if (!logs || !logs.length) return '';
    var W = 680, H = 250;
    var padL = 40, padR = 96, padT = 24, padB = 38;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var maxMin = 660; // 11h
    function yFor(mins) { return padT + plotH - (Math.min(mins, maxMin) / maxMin) * plotH; }

    var y7 = yFor(420), y9 = yFor(540);
    var band = '<rect x="' + padL + '" y="' + y9.toFixed(1) + '" width="' + plotW + '" height="' + (y7 - y9).toFixed(1) + '" fill="var(--brand-soft)" opacity="0.7" rx="4"/>' +
      '<text x="' + (padL + 5) + '" y="' + (y9 + 13) + '" font-size="10.5" fill="var(--brand)">7–9h 推荐区间</text>';

    var grid = '';
    [0, 240, 480, 660].forEach(function (m) {
      var y = yFor(m);
      grid += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="var(--line)" stroke-dasharray="3,3"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10.5" fill="var(--ink-3)">' + (m / 60) + 'h</text>';
    });

    var n = logs.length;
    var slot = plotW / n;
    var barW = Math.min(26, slot * 0.56);
    var bars = '';
    var avgSum = 0;
    logs.forEach(function (d, i) {
      var xCenter = padL + slot * (i + 0.5);
      var h = Math.max(4, (padT + plotH) - yFor(d.durationMin || 0));
      var y = padT + plotH - h;
      var mins = d.durationMin || 0;
      avgSum += mins;
      var color = (mins >= 420 && mins <= 540) ? 'var(--brand)' : (mins < 360 ? 'var(--coral)' : 'var(--amber)');
      bars += '<g><rect x="' + (xCenter - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="5" fill="' + color + '" opacity="0.86"><title>' + esc(d.date) + '：睡眠 ' + fmtDur(mins) + '，质量 ' + (d.sleepQuality || '-') + '/5，手心出汗 ' + ['无', '微潮', '明显', '汗湿'][d.palmSweat || 0] + '</title></rect>';
      if (d.palmSweat > 0) {
        var r = 3 + d.palmSweat * 1.3;
        bars += '<circle cx="' + xCenter.toFixed(1) + '" cy="' + (y - r - 3).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="var(--amber)" stroke="var(--surface)" stroke-width="1.5"><title>' + esc(d.date) + ' 手心出汗等级：' + d.palmSweat + '/3</title></circle>';
      }
      bars += '</g>';
      var labelEvery = n > 10 ? 2 : 1;
      if (i % labelEvery === 0 || i === n - 1) {
        bars += '<text x="' + xCenter.toFixed(1) + '" y="' + (H - 14) + '" text-anchor="middle" font-size="10" fill="var(--ink-3)">' + esc(d.date.slice(5)) + '</text>';
      }
    });

    var avg = avgSum / n;
    var avgY = yFor(avg);
    var avgH = Math.floor(avg / 60), avgM = Math.round(avg % 60);
    var avgLine = '<line x1="' + padL + '" y1="' + avgY.toFixed(1) + '" x2="' + (W - padR + 6) + '" y2="' + avgY.toFixed(1) + '" stroke="var(--ink-2)" stroke-width="1.2" stroke-dasharray="5,4" opacity="0.65"/>' +
      '<text x="' + (W - 6) + '" y="' + (avgY - 5).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="600" fill="var(--ink-2)">均值</text>' +
      '<text x="' + (W - 6) + '" y="' + (avgY + 11).toFixed(1) + '" text-anchor="end" font-size="11" fill="var(--ink-2)">' + avgH + 'h' + (avgM ? avgM + 'm' : '') + '</text>';

    return '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="睡眠与手心出汗趋势图">' + band + grid + bars + avgLine + '</svg>';
  }

  function fmtDur(mins) {
    var h = Math.floor(mins / 60), m = Math.round(mins % 60);
    if (m === 60) { h += 1; m = 0; }
    return h + '小时' + (m ? m + '分' : '');
  }

  /* 出汗场景环图 */
  function donutChart(items, centerLabel) {
    var total = items.reduce(function (s, x) { return s + x.value; }, 0);
    var size = 180, cx = 90, cy = 90, r = 64, stroke = 22;
    var C = 2 * Math.PI * r;
    var offset = 0;
    var circles = '';
    if (!total) {
      circles = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="' + stroke + '"/>';
    } else {
      items.forEach(function (it) {
        if (!it.value) return;
        var len = (it.value / total) * C;
        circles += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.color + '" stroke-width="' + stroke + '" ' +
          'stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + esc(it.label) + '：' + it.value + ' 天</title></circle>';
        offset += len;
      });
    }
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" style="width:170px;height:170px;max-width:100%;margin:0 auto;display:block" role="img">' +
      circles +
      '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ink)" font-family="var(--serif)">' + total + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" font-size="11" fill="var(--ink-3)">' + esc(centerLabel || '记录天数') + '</text>' +
      '</svg>';
  }

  window.ZY_CHARTS = {
    flowSankey: flowSankey,
    sleepSweatChart: sleepSweatChart,
    donutChart: donutChart,
    fmtDur: fmtDur
  };
})();
