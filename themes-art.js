// Background art for the SPECIAL themes (drawn in code, no image files).
// darkmode.js loads this file only when a special theme is used, so normal pages stay light.
// All colours come from CSS variables set by the theme: --a1 --a2 --hl (accents), --l1 --l2 --l3 (landscape).
(function () {
    var NS = 'xmlns="http://www.w3.org/2000/svg"';
    function pts(a) { return a.map(function (p) { return p[0] + "," + p[1]; }).join(" "); }
    function poly(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '" ' + (extra || "") + "/>"; }
    // an isometric box: top face centre (cx,cy), screen width w, screen depth d, height h
    function iso(cx, cy, w, d, h, top, left, right) {
        var hw = w / 2, hd = d / 2;
        return poly([[cx - hw, cy], [cx, cy + hd], [cx, cy + hd + h], [cx - hw, cy + h]], left) +
            poly([[cx, cy + hd], [cx + hw, cy], [cx + hw, cy + h], [cx, cy + hd + h]], right) +
            poly([[cx, cy - hd], [cx + hw, cy], [cx, cy + hd], [cx - hw, cy]], top);
    }
    // a book = box + page lines + light on the front edges
    function book(cx, cy, w, d, h, top, left, right) {
        var hw = w / 2, hd = d / 2, s = iso(cx, cy, w, d, h, top, left, right);
        for (var k = 1; k <= 2; k++) s += '<path d="M' + cx + " " + (cy + hd + h * k / 3) + "L" + (cx + hw) + " " + (cy + h * k / 3) + '" stroke="#c7b98f" stroke-width="1.3" opacity=".8"/>';
        s += '<polyline points="' + (cx - hw) + "," + cy + " " + cx + "," + (cy + hd) + " " + (cx + hw) + "," + cy + '" fill="none" stroke="var(--hl)" stroke-width="2" opacity=".75"/>';
        return s;
    }
    function star(x, y, s, delay) {
        return '<path class="tw" style="animation-delay:' + delay + 's" transform="translate(' + x + " " + y + ") scale(" + s + ')" fill="var(--hl)" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z"/>';
    }
    function defs() {
        return '<defs><filter id="tg" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
            '<filter id="tb" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>' +
            '<radialGradient id="gw"><stop offset="0" style="stop-color:var(--a1);stop-opacity:.42"/><stop offset="1" style="stop-color:var(--a1);stop-opacity:0"/></radialGradient>' +
            '<linearGradient id="gr" x1="0" x2="1"><stop offset="0" style="stop-color:var(--a1);stop-opacity:.05"/><stop offset=".5" style="stop-color:var(--a1)"/><stop offset="1" style="stop-color:var(--hl)"/></linearGradient></defs>';
    }
    function hero(inner) { return '<svg class="tb-svg" viewBox="0 0 600 520" ' + NS + ' role="presentation" focusable="false">' + defs() + inner + "</svg>"; }
    function shadow(cx, cy, rx) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (rx / 7.5) + '" fill="#000" opacity=".5" filter="url(#tb)"/>'; }
    // glowing orbit ring: back part behind the object, front part (lower half) in front of it, one bright bead travelling
    function ringBack(cx, cy, rx, ry, rot, dur) {
        return '<g transform="rotate(' + rot + " " + cx + " " + cy + ')"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="url(#gr)" stroke-width="5" opacity=".55" filter="url(#tg)"/>' +
            '<circle r="7" style="fill:var(--hl)" filter="url(#tg)"><animateMotion dur="' + dur + 's" repeatCount="indefinite" path="M' + (cx - rx) + " " + cy + "a" + rx + " " + ry + " 0 1 0 " + (2 * rx) + " 0a" + rx + " " + ry + " 0 1 0 " + (-2 * rx) + ' 0"/></circle></g>';
    }
    function ringFront(cx, cy, rx, ry, rot) {
        return '<g transform="rotate(' + rot + " " + cx + " " + cy + ')"><path d="M' + (cx - rx) + " " + cy + "A" + rx + " " + ry + " 0 0 0 " + (cx + rx) + " " + cy + '" fill="none" stroke="url(#gr)" stroke-width="6" filter="url(#tg)"/></g>';
    }

    // ---------------- heroes (600 x 520) ----------------
    function heroTeal() {            // graduation cap on books, gold orbit
        var o = '<ellipse cx="300" cy="290" rx="270" ry="215" fill="url(#gw)"/>' + shadow(300, 488, 240) + ringBack(300, 300, 288, 86, -14, 10);
        o += book(300, 384, 320, 160, 38, "#1a8f98", "#0b505a", "#eadfc0");
        o += book(306, 346, 284, 142, 34, "#dcae47", "#8b6410", "#f2e8cf");
        o += book(294, 316, 250, 125, 30, "#168088", "#093f48", "#e4d9ba");
        o += '<path d="M226 214Q300 268 374 214L374 252Q300 308 226 252Z" fill="#0a3641"/>';
        o += iso(300, 190, 308, 154, 13, "#17606b", "#0a2f38", "#0d3b45");
        o += '<ellipse cx="300" cy="190" rx="11" ry="6" fill="#f2b63d"/>';
        o += '<path d="M300 190L434 192Q452 194 452 214L452 262" fill="none" stroke="#f2b63d" stroke-width="3.5" stroke-linecap="round"/>';
        o += '<path d="M444 262h16l4 34h-24Z" fill="#f2b63d"/><path d="M446 296l-2 14M452 296v16M458 296l2 14" stroke="#f2b63d" stroke-width="2.5" stroke-linecap="round"/>';
        o += ringFront(300, 300, 288, 86, -14) + star(520, 90, 1.5, 0) + star(80, 150, 1.1, 1.2) + star(540, 360, 1, 2) + star(60, 420, 1.3, .6);
        return hero(o);
    }
    function heroBlue() {            // laptop with the M logo, cyan orbit
        var o = '<ellipse cx="300" cy="260" rx="270" ry="215" fill="url(#gw)"/>' + shadow(300, 470, 250) + ringBack(300, 290, 292, 84, -12, 11);
        o += '<defs><linearGradient id="sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2a86"/><stop offset="1" stop-color="#1b4fd8"/></linearGradient>' +
            '<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>';
        o += '<polygon points="130,340 470,340 548,396 52,396" fill="#aab6d0"/><polygon points="52,396 548,396 548,412 52,412" fill="#6f7ea3"/>';
        o += '<polygon points="236,360 364,360 380,380 220,380" fill="#8f9dbd"/>';
        o += '<polygon points="148,112 452,112 474,342 126,342" fill="#0a1432" stroke="var(--a2)" stroke-width="2.5" filter="url(#tg)"/>';
        o += '<polygon points="162,128 438,128 456,328 144,328" fill="url(#sc)"/><polygon points="162,128 438,128 456,328 144,328" fill="url(#gl)"/>';
        o += '<g filter="url(#tg)"><path d="M250 290V186L300 246L350 186V290H328V226L300 262L272 226V290Z" fill="#e9f7ff"/><path d="M320 204L372 150M372 150H346M372 150V176" fill="none" stroke="var(--a1)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>';
        o += ringFront(300, 290, 292, 84, -12) + star(70, 120, 1.4, 0) + star(540, 80, 1.2, 1) + star(520, 400, 1.5, .5);
        return hero(o);
    }
    function heroSunset() {          // huge sun + a student reading on a rock
        var o = '<defs><radialGradient id="sn"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".42" stop-color="#ff9a3d"/><stop offset=".72" stop-color="#ec4899" stop-opacity=".85"/><stop offset="1" stop-color="#ec4899" stop-opacity="0"/></radialGradient></defs>';
        o += '<circle cx="300" cy="250" r="250" fill="url(#sn)" opacity=".55"/><circle cx="300" cy="250" r="168" fill="url(#sn)"/>';
        o += '<path d="M120 150q10-12 20 0q10-12 20 0M450 110q8-10 16 0q8-10 16 0M400 190q7-9 14 0q7-9 14 0" fill="none" stroke="#2a0f2e" stroke-width="3" stroke-linecap="round"/>';
        o += '<path d="M60 520L150 452L238 418L318 424L392 410L452 440L540 520Z" fill="#1b0a2c"/><path d="M150 452L238 418L318 424L392 410" fill="none" stroke="var(--hl)" stroke-width="2" opacity=".6"/>';
        o += '<g fill="#12061f"><circle cx="304" cy="326" r="15"/><circle cx="293" cy="316" r="8"/><path d="M292 342C286 368 284 396 292 420L332 421C338 396 336 368 326 346Z"/>' +
            '<path d="M278 352C262 356 262 394 278 404L290 398L290 358Z"/><path d="M296 418L352 410L386 394L394 413L388 426L300 428Z"/><path d="M324 372L368 360L374 392L330 404Z"/></g>';
        o += '<path d="M328 372L368 361" stroke="var(--hl)" stroke-width="2" opacity=".8"/>';
        return hero(o);
    }
    function cyl(cx, cy, rx, ry, h, top, side, rim) {
        return '<path d="M' + (cx - rx) + " " + cy + "v" + h + "a" + rx + " " + ry + " 0 0 0 " + (2 * rx) + " 0v-" + h + 'Z" fill="' + side + '"/>' +
            '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + top + '"/>' +
            '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (rx - 2) + '" ry="' + (ry - 2) + '" fill="none" stroke="' + rim + '" stroke-width="3" filter="url(#tg)"/>';
    }
    function heroEmerald() {         // a seedling growing on stacked platforms
        var o = '<ellipse cx="300" cy="270" rx="270" ry="220" fill="url(#gw)"/>' + shadow(300, 478, 240);
        o += '<defs><linearGradient id="lf1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#16a34a"/><stop offset="1" stop-color="#bef264"/></linearGradient>' +
            '<linearGradient id="lf2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#15803d"/><stop offset="1" stop-color="#a3e635"/></linearGradient></defs>';
        o += cyl(300, 424, 202, 52, 32, "#0f5c32", "#093b20", "var(--a1)");
        o += cyl(300, 394, 152, 40, 28, "#13783f", "#0b4a28", "var(--a1)");
        o += cyl(300, 368, 106, 28, 24, "#2b1c10", "#1a1009", "var(--a2)");
        o += '<path d="M300 366C300 330 296 300 300 258" fill="none" stroke="#7ddc4a" stroke-width="9" stroke-linecap="round"/>';
        o += '<path d="M298 276C248 276 212 240 204 198C250 196 292 224 298 276Z" fill="url(#lf1)"/><path d="M302 262C352 260 400 224 412 170C354 168 308 206 302 262Z" fill="url(#lf2)"/>';
        o += '<path d="M298 276C262 258 232 232 216 206M302 262C340 238 376 210 396 180" fill="none" stroke="#e7ffd0" stroke-width="2" opacity=".6"/>';
        o += ringFront(300, 372, 150, 34, 0) + star(120, 160, 1.2, 0) + star(500, 120, 1.4, .8) + star(470, 330, 1, 1.6) + star(90, 360, 1.1, 2.2);
        return hero(o);
    }
    function heroPurple() {          // a glowing brain above an open book
        var o = '<ellipse cx="300" cy="270" rx="270" ry="220" fill="url(#gw)"/>' + shadow(300, 480, 240) + ringBack(300, 250, 262, 64, 10, 10);
        o += '<defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d2ff"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>' +
            '<linearGradient id="bn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed" stop-opacity=".55"/><stop offset="1" stop-color="#e879f9" stop-opacity=".35"/></linearGradient></defs>';
        o += '<path d="M300 462C240 440 150 434 66 450L66 380C150 364 240 372 300 402C360 372 450 364 534 380L534 450C450 434 360 440 300 462Z" fill="#2c1366"/>';
        o += '<path d="M300 450C244 430 160 424 82 438L82 372C160 358 244 366 300 394Z" fill="url(#pg)"/><path d="M300 450C356 430 440 424 518 438L518 372C440 358 356 366 300 394Z" fill="url(#pg)" opacity=".9"/>';
        o += '<path d="M300 394V450" stroke="#4c1d95" stroke-width="3"/><path d="M96 396C170 384 246 392 292 414M96 414C170 402 246 410 292 430M504 396C430 384 354 392 308 414M504 414C430 402 354 410 308 430" fill="none" stroke="#a78bfa" stroke-width="2" opacity=".8"/>';
        var half = '<path d="M300 130C262 108 208 118 190 156C160 162 148 198 166 222C150 246 164 282 196 288C206 316 248 324 276 306C290 312 300 308 300 300Z" fill="url(#bn)" stroke="#f0c4ff" stroke-width="4" stroke-linejoin="round"/>' +
            '<path d="M200 170C226 180 236 204 220 222M236 140C250 160 250 184 232 196M214 252C240 244 262 258 256 282M262 214C278 216 290 228 288 246" fill="none" stroke="#f0c4ff" stroke-width="3" stroke-linecap="round"/>';
        o += '<g filter="url(#tg)">' + half + '<g transform="translate(600 0) scale(-1 1)">' + half + "</g></g>";
        o += ringFront(300, 250, 262, 64, 10) + star(90, 130, 1.4, 0) + star(520, 100, 1.2, .9) + star(540, 330, 1.5, 1.7) + star(70, 340, 1, .4);
        return hero(o);
    }
    function heroGlass() {           // crescent moon + glass spheres
        var o = '<ellipse cx="320" cy="230" rx="270" ry="230" fill="url(#gw)"/>';
        o += '<defs><linearGradient id="mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b6c2d6"/></linearGradient>' +
            '<radialGradient id="gs" cx=".32" cy=".28"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#cbd5e1" stop-opacity=".22"/><stop offset="1" stop-color="#94a3b8" stop-opacity=".12"/></radialGradient></defs>';
        o += '<g filter="url(#tg)"><path d="M338 80A130 130 0 1 0 338 340A210 210 0 0 1 338 80Z" fill="url(#mn)"/></g>';
        o += '<circle cx="250" cy="170" r="10" fill="#aebbd0" opacity=".5"/><circle cx="290" cy="240" r="7" fill="#aebbd0" opacity=".45"/><circle cx="236" cy="260" r="5" fill="#aebbd0" opacity=".4"/>';
        [[170, 372, 52], [440, 392, 34], [498, 210, 24], [96, 250, 20]].forEach(function (b) {
            o += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="url(#gs)" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><ellipse cx="' + (b[0] - b[2] * .3) + '" cy="' + (b[1] - b[2] * .42) + '" rx="' + (b[2] * .3) + '" ry="' + (b[2] * .16) + '" fill="#fff" opacity=".7"/>';
        });
        o += star(520, 90, 1.5, 0) + star(80, 90, 1.1, 1.1) + star(540, 400, 1, 2);
        return hero(o);
    }

    // ---------------- landscapes (1600 x 360, stretched to the screen width) ----------------
    function landDefs() {
        var s = "";
        ["l1", "l2", "l3"].forEach(function (k, i) {
            s += '<linearGradient id="g' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--' + k + ')"/><stop offset="1" style="stop-color:var(--' + k + ');stop-opacity:' + (i === 2 ? 1 : .55) + '"/></linearGradient>';
        });
        return "<defs>" + s + "</defs>";
    }
    function land(inner) { return '<svg class="tb-land" viewBox="0 0 1600 360" preserveAspectRatio="none" ' + NS + ' role="presentation" focusable="false">' + defs() + landDefs() + inner + "</svg>"; }
    function waves() {
        return land('<path d="M0 190C200 140 420 120 640 170S1080 240 1320 170S1500 120 1600 150V360H0Z" fill="url(#gl1)"/>' +
            '<path d="M0 190C200 140 420 120 640 170S1080 240 1320 170S1500 120 1600 150" fill="none" stroke="var(--a1)" stroke-width="3.5" filter="url(#tg)"/>' +
            '<path d="M0 252C260 202 520 212 760 252S1240 302 1600 232V360H0Z" fill="url(#gl2)"/>' +
            '<path d="M0 252C260 202 520 212 760 252S1240 302 1600 232" fill="none" stroke="var(--a2)" stroke-width="2.5" opacity=".8" filter="url(#tg)"/>' +
            '<path d="M0 312C300 272 600 302 900 322S1400 312 1600 292V360H0Z" fill="url(#gl3)"/>');
    }
    function hills() {
        return land('<path d="M0 220C250 160 500 170 760 215S1250 250 1600 190V360H0Z" fill="url(#gl1)"/>' +
            '<path d="M0 220C250 160 500 170 760 215S1250 250 1600 190" fill="none" stroke="var(--a1)" stroke-width="3.5" filter="url(#tg)"/>' +
            '<path d="M0 270C300 230 560 250 820 280S1300 300 1600 250V360H0Z" fill="url(#gl2)"/>' +
            '<path d="M0 322C320 292 640 312 960 330S1420 320 1600 306V360H0Z" fill="url(#gl3)"/>');
    }
    function mountains() {
        return land('<path d="M0 224L140 124L260 204L400 94L560 214L700 144L860 234L1020 104L1180 224L1340 134L1480 214L1600 154V360H0Z" fill="url(#gl1)"/>' +
            '<path d="M0 224L140 124L260 204L400 94L560 214L700 144L860 234L1020 104L1180 224L1340 134L1480 214L1600 154" fill="none" stroke="var(--a1)" stroke-width="2.5" opacity=".7" filter="url(#tg)"/>' +
            '<path d="M0 270L180 190L320 262L520 176L720 270L940 196L1140 272L1360 188L1600 262V360H0Z" fill="url(#gl2)"/>' +
            '<path d="M0 318L200 270L420 312L700 276L980 322L1260 280L1600 316V360H0Z" fill="url(#gl3)"/>');
    }
    function alps() {
        var snow = "", trees = "", i;
        snow = '<path d="M400 94L368 134L392 128L412 150L430 126L452 138Z" fill="#fff" opacity=".85"/><path d="M1020 104L986 148L1010 140L1030 160L1050 138L1072 150Z" fill="#fff" opacity=".85"/><path d="M700 144L674 178L694 172L710 188L726 170L744 180Z" fill="#fff" opacity=".8"/>';
        for (i = 0; i < 34; i++) { var x = 20 + i * 47 + (i % 3) * 9, h = 46 + (i * 17) % 34; trees += '<path d="M' + x + " " + (358 - h) + "l-15 " + h + "h30Z\" fill=\"#0a1018\"/>"; }
        return land('<path d="M0 224L140 124L260 204L400 94L560 214L700 144L860 234L1020 104L1180 224L1340 134L1480 214L1600 154V360H0Z" fill="url(#gl1)"/>' + snow +
            '<path d="M0 276L180 196L320 266L520 180L720 272L940 200L1140 274L1360 192L1600 266V360H0Z" fill="url(#gl2)"/>' +
            '<path d="M0 322C300 296 600 312 900 326S1400 316 1600 308V360H0Z" fill="url(#gl3)"/>' + trees);
    }

    // ---------------- floating glowing spheres (give the page depth) ----------------
    function orbs(list, depth) {
        return '<div class="tb-layer" style="--d:' + depth + '">' + list.map(function (o) {
            return '<i class="tb-orb' + (o[4] ? " " + o[4] : "") + '" style="left:' + o[0] + "%;top:" + o[1] + "%;width:" + o[2] + "px;height:" + o[2] + "px;--c:var(--" + o[3] + ');animation-delay:-' + ((o[0] + o[1]) % 9) + 's"></i>';
        }).join("") + "</div>";
    }
    function stars() {
        var s = "", p = [[120, 90, 1.2], [340, 200, .8], [560, 60, 1], [820, 150, .9], [1040, 80, 1.3], [1260, 190, .8], [1480, 70, 1.1], [220, 420, .9], [700, 380, 1], [1380, 430, .8], [980, 520, 1.1], [90, 640, 1]];
        p.forEach(function (q, i) { s += star(q[0], q[1], q[2] * 1.6, (i % 5) * .7); });
        return '<svg class="tb-stars" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" ' + NS + ' role="presentation" focusable="false">' + s + "</svg>";
    }

    var HEROES = { teal: heroTeal, blue: heroBlue, sunset: heroSunset, emerald: heroEmerald, purple: heroPurple, glass: heroGlass };
    var LANDS = { teal: waves, blue: waves, sunset: mountains, emerald: hills, purple: waves, glass: alps };
    var FAR = [[6, 20, 96, "a2", "far"], [82, 56, 70, "a1", "far"], [44, 8, 120, "a2", "far"]];
    var NEAR = [[10, 66, 26, "a1"], [90, 30, 34, "hl"], [28, 40, 16, "a2"], [70, 76, 22, "a2"]];

    window.setuArt = {
        scene: function (id) {
            if (!HEROES[id]) return "";
            return '<div class="tb-layer" style="--d:5">' + stars() + "</div>" + orbs(FAR, 9) +
                '<div class="tb-layer" style="--d:16">' + LANDS[id]() + "</div>" +
                '<div class="tb-layer" style="--d:28"><div class="tb-hero"><div class="tb-float">' + HEROES[id]() + "</div></div></div>" +
                orbs(NEAR, 46);
        }
    };
})();
