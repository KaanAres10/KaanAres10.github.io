// Figures of the Denoising Volumetric ReSTIR page, built from images/denoising-volumetricrestir/web/web_figures.json
// (written by outputs/decorr/web_figures.py in the research repository).
(function () {
    "use strict";
    var DIR = "../images/denoising-volumetricrestir/web/";
    var NAMES = { optix: "OptiX", oidn: "OIDN", relax: "NRD RELAX", reblur: "NRD REBLUR", rr: "DLSS RR" };
    var SHORT = { optix: "OptiX", oidn: "OIDN", relax: "RELAX", reblur: "REBLUR", rr: "DLSS RR" };
    var SCENES = {
        "bunnycathedral_d0.3": "Cathedral god rays", "bunnyspot": "Spotlight beam", "bunnysoftbox": "Warm and cool panels",
        "bunnyinside": "Lamp inside the cloud", "bunnyback_g0.8": "Backlit rim", "bunnystripes": "Light through slats",
        "explosion": "Self-emitting explosion", "bunnylanterns": "48 coloured lanterns", "wdassunset_g0.85": "Cloud at sunset",
        "plumeback_g0.9": "Backlit smoke", "plumeconcert_g0.6": "Concert beams", "emeraldnight_d3": "Night street in fog",
        "explosiondusk_b2": "Explosion, 2 bounces", "bunnycathedral_d0.3_b2": "Cathedral god rays, 2 bounces",
        "bunnyback_g0.8_b2": "Backlit rim, 2 bounces", "bunnysoftbox_b2": "Warm and cool panels, 2 bounces",
        "wdassunset_g0.85_b2": "Cloud at sunset, 2 bounces", "bunnyswarm_d3": "192 coloured lights", "wdasstorm_g0.5": "Thunderstorm"
    };
    var BLUE = "#2a78d6", ORANGE = "#eb6834";

    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }

    function img(src, alt, cls, w, h) {
        var i = el("img", cls);
        if (w) { i.width = w; i.height = h; }
        i.src = DIR + src;
        i.alt = alt;
        i.loading = "lazy";
        i.decoding = "async";
        return i;
    }

    function pct(n) {
        return (n < 0 ? "−" : "+") + Math.abs(n) + "%";
    }

    function fmt(x) {
        return x.toFixed(4);
    }

    // A whole frame with an orange box drawn over it at (y, x, size) in pixels of a w x h frame.
    function framed(src, alt, w, h, box) {
        var wrap = el("div", "framebox");
        wrap.appendChild(img(src, alt, "", w, h));
        var b = el("span", "framebox-mark");
        b.style.left = (100 * box[1] / w) + "%";
        b.style.top = (100 * box[0] / h) + "%";
        b.style.width = (100 * box[2] / w) + "%";
        b.style.height = (100 * box[2] / h) + "%";
        wrap.appendChild(b);
        return wrap;
    }

    function legend(limit, topLabel, bottomLabel) {
        var l = el("div", "err-legend");
        l.innerHTML = '<span class="err-legend-top">' + topLabel + '</span>' +
            '<span class="err-legend-bar" aria-hidden="true"></span>' +
            '<span class="err-legend-bottom">' + bottomLabel + '</span>' +
            '<span class="err-legend-outside"><i></i>outside the medium</span>';
        l.setAttribute("aria-label", "Colour scale: red too bright, blue too dark, up to " + limit);
        return l;
    }

    function tabs(container, items, onPick) {
        var bar = el("div", "xt-tabs fig-tabs");
        bar.setAttribute("role", "tablist");
        var buttons = items.map(function (it, k) {
            var b = el("button", "", it.label);
            b.type = "button";
            b.setAttribute("role", "tab");
            b.addEventListener("click", function () { pick(k); });
            b.addEventListener("keydown", function (e) {
                var n = null;
                if (e.key === "ArrowRight") n = (k + 1) % items.length;
                if (e.key === "ArrowLeft") n = (k + items.length - 1) % items.length;
                if (n !== null) { pick(n); buttons[n].focus(); e.preventDefault(); }
            });
            bar.appendChild(b);
            return b;
        });
        function pick(k) {
            buttons.forEach(function (b, j) {
                b.setAttribute("aria-selected", j === k ? "true" : "false");
                b.tabIndex = j === k ? 0 : -1;
            });
            onPick(items[k].key);
        }
        container.appendChild(bar);
        return pick;
    }

    // ---- a setup: the reference with its box, then per denoiser the box plain / mutated / reference and the errors
    function buildSetup(root, s, opts) {
        var top = el("div", "cmp-top");
        top.appendChild(framed(s.whole, "Reference, whole frame, with the compared region boxed.", s.width, s.height, s.box));
        top.appendChild(el("p", "cmp-note", "Path-traced reference. The orange box is the region compared below."));
        root.appendChild(top);

        var order = ["optix", "oidn", "relax", "reblur", "rr"];
        var items = order.map(function (d) {
            return { key: d, label: SHORT[d] + ' <span class="tab-change">' + pct(s.denoisers[d].change) + "</span>" };
        });

        var grid = el("div", "cmp-grid");
        grid.appendChild(el("div"));
        grid.appendChild(el("div", "cmp-head", "Plain ReSTIR"));
        grid.appendChild(el("div", "cmp-head", "+ 5 mutations"));
        grid.appendChild(el("div", "cmp-head", "Reference"));

        grid.appendChild(el("div", "cmp-label", "Denoised"));
        var S = s.box[2];
        var iPlain = img(s.denoisers.optix.plain, "", "", S, S), iMut = img(s.denoisers.optix.mut, "", "", S, S);
        grid.appendChild(iPlain);
        grid.appendChild(iMut);
        grid.appendChild(img(s.ref, "Reference in the compared region.", "is-ref", S, S));

        grid.appendChild(el("div", "cmp-label", "Error"));
        var ePlain = img(s.denoisers.optix.err_plain, "", "", S, S), eMut = img(s.denoisers.optix.err_mut, "", "", S, S);
        grid.appendChild(ePlain);
        grid.appendChild(eMut);
        grid.appendChild(legend(s.limit.toFixed(2), "too bright", "too dark"));

        grid.appendChild(el("div"));
        var nPlain = el("div", "cmp-num"), nMut = el("div", "cmp-num");
        grid.appendChild(nPlain);
        grid.appendChild(nMut);
        grid.appendChild(el("div", "cmp-num cmp-num-key", "relative MSE<br>in the medium"));

        tabs(root, items, function (d) {
            var v = s.denoisers[d], n = NAMES[d];
            iPlain.src = DIR + v.plain; iPlain.alt = "Plain ReSTIR through " + n + ".";
            iMut.src = DIR + v.mut; iMut.alt = "ReSTIR with five mutations through " + n + ".";
            ePlain.src = DIR + v.err_plain; ePlain.alt = "Error of plain ReSTIR through " + n + ".";
            eMut.src = DIR + v.err_mut; eMut.alt = "Error with five mutations through " + n + ".";
            nPlain.textContent = fmt(v.m0);
            nMut.innerHTML = fmt(v.m5) + ' <span class="st-change">(' + pct(v.change) + ")</span>";
        })(opts && opts.start ? order.indexOf(opts.start) : 0);
        root.appendChild(grid);

        // preload the other denoisers' crops
        window.addEventListener("load", function () {
            order.forEach(function (d) {
                var v = s.denoisers[d];
                [v.plain, v.mut, v.err_plain, v.err_mut].forEach(function (f) { new Image().src = DIR + f; });
            });
        });
    }

    // ---- the cover
    function buildCover(root, c) {
        var vy = c.view[0], vx = c.view[1], vs = c.view[2];
        var zoomBox = [c.zoom[0] - vy, c.zoom[1] - vx, c.zoom[2]];
        var cols = [
            { head: "Plain ReSTIR", sub: "DLSS RR · M cap 200 · relMSE " + fmt(c.m0), view: c.plain_view, zoom: c.plain_zoom },
            { head: "+ 5 mutations", sub: "DLSS RR · M cap 200 · relMSE " + fmt(c.m5) + ' <span class="st-change">(' + pct(c.change) + ")</span>", view: c.mut_view, zoom: c.mut_zoom },
            { head: "Reference", sub: "path traced", view: c.ref_view, zoom: c.ref_zoom }
        ];
        var grid = el("div", "cover-grid");
        cols.forEach(function (col) {
            var h = el("div", "cover-head");
            h.innerHTML = "<strong>" + col.head + "</strong><span>" + col.sub + "</span>";
            grid.appendChild(h);
        });
        cols.forEach(function (col) {
            grid.appendChild(framed(col.view, col.head + ", the whole cloud.", vs, vs, zoomBox));
        });
        cols.forEach(function (col) {
            grid.appendChild(img(col.zoom, col.head + ", the boxed region enlarged.", "is-ref", c.zoom[2], c.zoom[2]));
        });
        root.appendChild(grid);
    }

    // ---- the history chart: two dot plots on a log scale with hover
    function logScale(lo, hi, top, bottom) {
        var a = Math.log(lo), b = Math.log(hi);
        return function (v) { return bottom - (Math.log(v) - a) / (b - a) * (bottom - top); };
    }

    function dotPanel(rows, series, opts, tip) {
        var W = 460, H = 300, L = 52, R = 12, T = 14, B = 40;
        var svgNS = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", opts.aria);
        svg.classList.add("dot-chart");
        var y = logScale(opts.lo, opts.hi, T, H - B);
        function add(tag, attrs, parent) {
            var e = document.createElementNS(svgNS, tag);
            for (var k in attrs) e.setAttribute(k, attrs[k]);
            (parent || svg).appendChild(e);
            return e;
        }
        opts.ticks.forEach(function (t) {
            add("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), "class": t === 1 ? "axis-one" : "grid" });
            var tx = add("text", { x: L - 8, y: y(t) + 4, "text-anchor": "end", "class": "tick" });
            tx.textContent = t + "×";
        });
        var dens = ["optix", "oidn", "relax", "reblur", "rr"];
        var band = (W - L - R) / dens.length;
        dens.forEach(function (d, i) {
            var cx = L + band * (i + 0.5);
            var tx = add("text", { x: cx, y: H - B + 22, "text-anchor": "middle", "class": "cat" });
            tx.textContent = SHORT[d];
            series.forEach(function (s) {
                var x = cx + s.dx;
                var vals = rows.map(function (r) { return { v: r.ratios[d][s.key], label: r.label }; });
                var sorted = vals.map(function (o) { return o.v; }).sort(function (a, b) { return a - b; });
                var med = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : 0.5 * (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]);
                vals.forEach(function (o) {
                    var g = add("g", { "class": "dot", tabindex: "0" });
                    add("circle", { cx: x, cy: y(o.v), r: 9, fill: "transparent" }, g);
                    add("circle", { cx: x, cy: y(o.v), r: 4.5, fill: s.color, stroke: "#fff", "stroke-width": 1.5 }, g);
                    var show = function () {
                        var change = Math.round(100 * (o.v - 1));
                        tip.show(g, "<strong>" + (SCENES[o.label] || o.label) + "</strong><br>" + NAMES[d] + ", " + s.name +
                            "<br>" + o.v.toFixed(2) + "× (" + pct(change) + ")");
                    };
                    g.addEventListener("mouseenter", show);
                    g.addEventListener("focus", show);
                    g.addEventListener("mouseleave", tip.hide);
                    g.addEventListener("blur", tip.hide);
                });
                add("line", { x1: x - 11, x2: x + 11, y1: y(med), y2: y(med), "class": "median" });
            });
        });
        return svg;
    }

    function makeTip(host) {
        var t = el("div", "chart-tip");
        t.setAttribute("role", "status");
        host.appendChild(t);
        return {
            show: function (target, html) {
                t.innerHTML = html;
                t.style.display = "block";
                var hr = host.getBoundingClientRect(), r = target.getBoundingClientRect();
                var left = r.left - hr.left + r.width / 2, top = r.top - hr.top;
                t.style.left = Math.max(4, Math.min(left - t.offsetWidth / 2, hr.width - t.offsetWidth - 4)) + "px";
                t.style.top = Math.max(0, top - t.offsetHeight - 8) + "px";
            },
            hide: function () { t.style.display = "none"; }
        };
    }

    function buildHistory(root, rows) {
        root.classList.add("chart-host");
        var tip = makeTip(root);
        var wrap = el("div", "chart-pair");
        var a = el("div", "chart-panel");
        a.appendChild(el("p", "chart-title", "Error with five mutations ÷ error without"));
        a.appendChild(dotPanel(rows, [
            { key: "ship", dx: -9, color: BLUE, name: "default history (M cap 4)" },
            { key: "c200", dx: 9, color: ORANGE, name: "long history (M cap 200)" }
        ], { lo: 0.07, hi: 1.5, ticks: [0.1, 0.2, 0.5, 1], aria: "Per denoiser, each scene's error with five mutations divided by without, for the default and the long history." }, tip));
        var leg = el("div", "chart-legend");
        leg.innerHTML = '<span><i style="background:' + BLUE + '"></i>default history (M cap 4)</span>' +
            '<span><i style="background:' + ORANGE + '"></i>long history (M cap 200)</span>' +
            '<span><i class="leg-median"></i>median</span>';
        a.appendChild(leg);
        var b = el("div", "chart-panel");
        b.appendChild(el("p", "chart-title", "Long history + 5 mutations ÷ plain ReSTIR with the default history"));
        b.appendChild(dotPanel(rows, [{ key: "long_vs_ship", dx: 0, color: ORANGE, name: "M cap 200 + 5 mutations vs plain at M cap 4" }],
            { lo: 0.25, hi: 25, ticks: [0.5, 1, 2, 5, 10, 20], aria: "Per denoiser, each scene's error at M cap 200 with five mutations divided by plain ReSTIR at M cap 4." }, tip));
        b.appendChild(el("p", "chart-note", "Below 1× the long history with mutations is better; above, the default history wins."));
        wrap.appendChild(a);
        wrap.appendChild(b);
        root.appendChild(wrap);
    }

    // ---- the mutation counts: a slider over the counts, OptiX and DLSS RR side by side
    function buildCounts(root, c) {
        var counts = c.counts;
        var control = el("div", "count-control");
        var label = el("label", "count-label");
        label.htmlFor = "count-range";
        var range = el("input");
        range.type = "range"; range.min = 0; range.max = counts.length - 1; range.step = 1; range.value = 0;
        range.id = "count-range";
        var ticks = el("div", "count-ticks");
        counts.forEach(function (n) { ticks.appendChild(el("span", "", String(n))); });
        control.appendChild(label);
        control.appendChild(range);
        control.appendChild(ticks);
        root.appendChild(control);

        var matched = el("label", "count-check");
        matched.innerHTML = '<input type="checkbox" id="count-matched"> Divide out Ray Reconstruction\'s overall brightness';
        root.appendChild(matched);
        var box = matched.querySelector("input");

        var grid = el("div", "cmp-grid count-grid");
        grid.appendChild(el("div"));
        grid.appendChild(el("div", "cmp-head", "OptiX"));
        grid.appendChild(el("div", "cmp-head", "DLSS RR"));
        grid.appendChild(el("div", "cmp-head", "Reference"));
        grid.appendChild(el("div", "cmp-label", "Denoised"));
        var oImg = img("", "", "", 380, 210), rImg = img("", "", "", 380, 210);
        grid.appendChild(oImg); grid.appendChild(rImg);
        grid.appendChild(img(c.ref, "Reference in the same region.", "is-ref", 380, 210));
        grid.appendChild(el("div", "cmp-label", "Error"));
        var oErr = img("", "", "", 380, 210), rErr = img("", "", "", 380, 210);
        grid.appendChild(oErr); grid.appendChild(rErr);
        grid.appendChild(legend("0.8", "too bright", "too dark"));
        grid.appendChild(el("div"));
        var oNum = el("div", "cmp-num"), rNum = el("div", "cmp-num");
        grid.appendChild(oNum); grid.appendChild(rNum);
        grid.appendChild(el("div", "cmp-num cmp-num-key", "relative MSE<br>mean brightness"));
        root.appendChild(grid);

        function show() {
            var n = String(counts[+range.value]);
            var o = c.denoisers.optix[n], r = c.denoisers.rr[n];
            var what = n === "0" ? "plain ReSTIR" : n + (n === "1" ? " mutation" : " mutations");
            label.innerHTML = "Mutations per pixel per frame: <strong>" + (n === "0" ? "0 (plain ReSTIR)" : n) + "</strong>";
            range.setAttribute("aria-valuetext", what);
            oImg.src = DIR + o.img; oImg.alt = "OptiX, " + what + ".";
            rImg.src = DIR + r.img; rImg.alt = "DLSS RR, " + what + ".";
            oErr.src = DIR + o.err; oErr.alt = "OptiX error, " + what + ".";
            rErr.src = DIR + (box.checked ? r.err_matched : r.err);
            rErr.alt = "DLSS RR error, " + what + (box.checked ? ", brightness matched." : ".");
            oNum.innerHTML = fmt(o.relmse) + "<br>" + o.mean.toFixed(2) + "×";
            rNum.innerHTML = fmt(r.relmse) + "<br>" + r.mean.toFixed(2) + "×";
            ticks.querySelectorAll("span").forEach(function (s, k) { s.classList.toggle("is-on", k === +range.value); });
        }
        range.addEventListener("input", show);
        box.addEventListener("change", show);
        show();
        window.addEventListener("load", function () {
            counts.forEach(function (n) {
                ["optix", "rr"].forEach(function (d) {
                    var v = c.denoisers[d][String(n)];
                    [v.img, v.err, v.err_matched].forEach(function (f) { if (f) new Image().src = DIR + f; });
                });
            });
        });
    }

    // ---- where the blotches live
    function buildChat(root, c) {
        var grid = el("div", "cmp-grid chat-grid");
        grid.appendChild(el("div"));
        c.configs.forEach(function (k) { grid.appendChild(el("div", "cmp-head", k.name.charAt(0).toUpperCase() + k.name.slice(1))); });
        var rows = [["raw", "Raw frame"], ["err", "Brightness error"], ["chat", "Part in ĉ"]];
        rows.forEach(function (r) {
            grid.appendChild(el("div", "cmp-label", r[1]));
            c.configs.forEach(function (k) { grid.appendChild(img(k[r[0]], k.name + ": " + r[1].toLowerCase() + ".", "", 380, 210)); });
        });
        root.appendChild(grid);
        var leg = el("div", "chat-legend");
        leg.appendChild(legend("0.8", "too dark", "too bright"));
        root.appendChild(leg);
    }

    function start(data) {
        var q = function (s) { return document.querySelector(s); };
        if (q("#cover-fig")) buildCover(q("#cover-fig"), data.cover);
        document.querySelectorAll(".setup-fig").forEach(function (e) {
            var s = data.setups[e.getAttribute("data-setup")];
            if (s) buildSetup(e, s, { start: e.getAttribute("data-start") });
        });
        if (q("#history-fig")) buildHistory(q("#history-fig"), data.history);
        if (q("#counts-fig")) buildCounts(q("#counts-fig"), data.counts);
        if (q("#chat-fig")) buildChat(q("#chat-fig"), data.chat);
        document.documentElement.classList.add("figs-ready");
    }

    fetch(DIR + "web_figures.json").then(function (r) { return r.json(); }).then(start).catch(function (e) {
        document.documentElement.classList.add("figs-failed");
        if (window.console) console.error("figures:", e);
    });
})();
