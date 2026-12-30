// ==========================================
// Smjgold - live-gallery.js (Firebase / Firestore)
// Shows images uploaded from the admin page.
// Click an image to open it big (arrows / swipe / Esc to navigate).
// Usage on a gallery page:
//   <div class="live-gallery" data-category="bracelets"></div>
//   <script src="js/firebase-config.js"></script>
//   <script src="js/live-gallery.js"></script>
// ==========================================
(function () {
    "use strict";

    const cfg = window.SMJ_FIREBASE;
    if (!cfg || cfg.apiKey.indexOf("PASTE_") === 0) return;

    if (window.__smjLiveGallery) return;      // never run twice on one page
    window.__smjLiveGallery = true;

    // The page file name is the category (dollars.html -> "dollars").
    const CATEGORIES = ["hollow-rope", "dollars", "necklace", "chain", "rings",
                        "bangles", "choker", "earrings", "bracelets"];
    if (!document.querySelector(".live-gallery")) {
        const page = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "");
        if (CATEGORIES.indexOf(page) !== -1) {
            const auto = document.createElement("div");
            auto.className = "live-gallery";
            auto.setAttribute("data-category", page);
            const sec = document.querySelector(".gallery-section") ||
                        document.querySelector(".gallery-container") ||
                        document.querySelector(".gallery-grid") ||
                        document.getElementById("gallery");
            const foot = document.querySelector("footer");
            if (sec && sec.parentNode) sec.parentNode.insertBefore(auto, sec.nextSibling);
            else if (foot && foot.parentNode) foot.parentNode.insertBefore(auto, foot);
            else document.body.appendChild(auto);
        }
    }

    const boxes = document.querySelectorAll(".live-gallery");
    if (!boxes.length) return;

    const style = document.createElement("style");
    style.textContent =
        ".live-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:30px;" +
        "max-width:1260px;margin:30px auto;padding:0 32px;box-sizing:border-box}" +
        ".live-gallery img{width:100%;aspect-ratio:var(--ar,13/16);object-fit:cover;border-radius:var(--rad,20px);" +
        "box-shadow:var(--sh,0 8px 22px rgba(0,0,0,.18));transition:transform .3s ease;background:#eee;cursor:zoom-in}" +
        ".live-gallery img:hover{transform:translateY(-4px)}" +
        ".smj-item{position:relative}" +
        ".smj-item .smj-del{position:absolute;top:10px;left:10px;width:36px;height:36px;border:0;border-radius:50%;" +
        "background:#b00020;color:#fff;font-size:22px;line-height:36px;padding:0;cursor:pointer;z-index:2;" +
        "box-shadow:0 2px 8px rgba(0,0,0,.35)}" +
        ".smj-item .smj-del:hover{background:#7a0016}" +
        "@media(max-width:900px){.live-gallery{grid-template-columns:repeat(2,1fr);gap:16px;padding:0 16px}}" +
        ".gallery-status{display:none !important}" +
        ".smj-adminpill{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99990;" +
        "background:#0b2f8a;color:#fff;border:0;border-radius:30px;padding:12px 22px;font:600 .95rem Poppins,Arial,sans-serif;" +
        "cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35)}" +
        ".smj-adminpill:hover{background:#d4a017}" +
        ".smj-lb{position:fixed;inset:0;background:rgba(0,0,0,.88);display:none;align-items:center;" +
        "justify-content:center;z-index:99999}" +
        ".smj-lb.open{display:flex}" +
        ".smj-lb img{max-width:92vw;max-height:88vh;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.6)}" +
        ".smj-lb button{position:absolute;background:rgba(255,255,255,.15);color:#fff;border:0;" +
        "width:48px;height:48px;border-radius:50%;font-size:26px;cursor:pointer;line-height:48px;padding:0}" +
        ".smj-lb button:hover{background:#d4a017}" +
        ".smj-lb .x{top:18px;right:18px}" +
        ".smj-lb .p{left:14px;top:50%;margin-top:-24px}" +
        ".smj-lb .n{right:14px;top:50%;margin-top:-24px}";
    document.head.appendChild(style);

    // ---------- Put uploaded images right under the old images, same size ----------
    function oldGrid() {
        return document.getElementById("gallery") || document.querySelector(".gallery-grid");
    }

    function placeBoxes() {
        const g = oldGrid();
        const foot = document.querySelector("footer");
        boxes.forEach(function (box) {
            if (g && g !== box && !box.contains(g) && g.parentNode) {
                if (g.nextSibling !== box) g.parentNode.insertBefore(box, g.nextSibling);
            } else if (foot && (foot.compareDocumentPosition(box) & Node.DOCUMENT_POSITION_FOLLOWING)) {
                foot.parentNode.insertBefore(box, foot);
            }
        });
    }

    function syncStyle() {
        const g = oldGrid();
        if (!g) return;
        const imgs = g.querySelectorAll("img");
        if (!imgs.length) return;
        const first = imgs[0];
        const r = first.getBoundingClientRect();
        if (!r.width) return;

        const gs = getComputedStyle(g), fs = getComputedStyle(first);
        const gRect = g.getBoundingClientRect();

        let colGap = parseFloat(gs.columnGap), rowGap = parseFloat(gs.rowGap);
        if (isNaN(colGap)) colGap = 0;
        if (isNaN(rowGap)) rowGap = 0;
        if (!colGap && imgs.length > 1) {
            const r2 = imgs[1].getBoundingClientRect();
            if (Math.abs(r2.top - r.top) < 5) colGap = Math.max(0, r2.left - r.right);
        }
        if (!rowGap && r.height > 20) {
            for (let i = 1; i < imgs.length; i++) {
                const rr = imgs[i].getBoundingClientRect();
                if (rr.top > r.top + 5) { rowGap = Math.max(0, rr.top - r.bottom); break; }
            }
        }

        boxes.forEach(function (box) {
            if (box.getAttribute("data-empty")) return;
            const s = box.style;
            s.display = "grid";
            s.boxSizing = "border-box";
            s.maxWidth = "none";
            s.width = gRect.width + "px";
            s.marginLeft = "0px"; s.marginRight = "0px"; s.marginTop = "0px"; s.marginBottom = "0px";
            s.paddingTop = rowGap + "px";
            s.paddingBottom = gs.paddingBottom || "0px";
            s.paddingRight = "0px";
            s.paddingLeft = Math.max(0, r.left - gRect.left) + "px";
            s.gridTemplateColumns = "repeat(auto-fill," + r.width + "px)";
            s.columnGap = colGap + "px";
            s.rowGap = rowGap + "px";
            s.justifyContent = "start";

            const delta = gRect.left - box.getBoundingClientRect().left;
            if (delta) s.marginLeft = delta + "px";

            if (r.height > 20) s.setProperty("--ar", (r.width / r.height).toFixed(4));
            if (fs.borderRadius) s.setProperty("--rad", fs.borderRadius);
            if (fs.boxShadow && fs.boxShadow !== "none") s.setProperty("--sh", fs.boxShadow);
        });
    }

    let syncTimer = null;
    function syncSoon() {
        clearTimeout(syncTimer);
        syncTimer = setTimeout(function () { placeBoxes(); syncStyle(); adopt(); }, 150);
    }
    placeBoxes();
    window.addEventListener("resize", syncSoon);
    window.addEventListener("load", syncSoon);
    [400, 1200, 2500].forEach(function (ms) { setTimeout(syncSoon, ms); });
    const og = oldGrid();
    if (og) {
        new MutationObserver(syncSoon).observe(og, { childList: true });
        og.addEventListener("load", syncSoon, true);
    }

    // ---------- Join the old gallery grid so new images fill the empty slots ----------
    const allItems = [];   // { wrap, img, id, list }

    function adopt() {
        const g = oldGrid();
        if (!g || !allItems.length) return;

        const cell = Array.from(g.children).find(function (c) {
            return !c.classList.contains("smj-item") && (c.tagName === "IMG" || c.querySelector("img"));
        });
        if (!cell) return;                         // old gallery has no pictures: stay in our own box

        const oldImg = cell.tagName === "IMG" ? cell : cell.querySelector("img");
        const r = cell.getBoundingClientRect();
        const ims = getComputedStyle(oldImg);
        const ratio = r.width > 0 && r.height > 20 ? (r.width / r.height) : (13 / 16);

        allItems.forEach(function (it) {
            const w = it.wrap, im = it.img;
            w.className = "smj-item" + (cell.tagName === "IMG" ? "" : " " + cell.className);
            w.style.aspectRatio = String(ratio);
            w.style.position = "relative";
            w.style.width = "";
            im.className = oldImg.className;
            im.style.width = "100%";
            im.style.height = "100%";
            im.style.objectFit = "cover";
            im.style.display = "block";
            im.style.aspectRatio = "auto";
            im.style.cursor = "zoom-in";
            if (cell.tagName === "IMG") {
                im.style.borderRadius = ims.borderRadius;
                if (ims.boxShadow && ims.boxShadow !== "none") im.style.boxShadow = ims.boxShadow;
            } else {
                im.style.borderRadius = ims.borderRadius;
            }
        });

        // keep our pictures at the very end of the grid, in order
        const mine = allItems.map(function (it) { return it.wrap; });
        const tail = Array.from(g.children).slice(-mine.length);
        const inPlace = tail.length === mine.length && tail.every(function (el, i) { return el === mine[i]; });
        if (!inPlace) mine.forEach(function (el) { g.appendChild(el); });

        boxes.forEach(function (box) {
            if (!box.children.length) { box.setAttribute("data-empty", "1"); box.style.display = "none"; }
        });
    }

    // ---------- Hide the "New designs coming soon" message ----------
    function hideSoon() {
        document.querySelectorAll("body *").forEach(function (el) {
            if (el.children.length === 0 && /new designs coming soon/i.test(el.textContent)) {
                el.style.display = "none";
            }
        });
    }
    hideSoon();
    new MutationObserver(hideSoon).observe(document.body, { childList: true, subtree: true, characterData: true });

    // ---------- Lightbox ----------
    const lb = document.createElement("div");
    lb.className = "smj-lb";
    lb.innerHTML = '<button class="x" aria-label="Close">&times;</button>' +
                   '<button class="p" aria-label="Previous">&#8249;</button>' +
                   '<img alt="">' +
                   '<button class="n" aria-label="Next">&#8250;</button>';
    document.body.appendChild(lb);

    const lbImg = lb.querySelector("img");
    let list = [], cur = 0;

    function show(i) {
        cur = (i + list.length) % list.length;
        lbImg.src = list[cur].src;
    }
    function open(imgs, i) {
        list = imgs;
        show(i);
        lb.classList.add("open");
        document.body.style.overflow = "hidden";
    }
    function close() {
        lb.classList.remove("open");
        document.body.style.overflow = "";
    }

    lb.querySelector(".x").onclick = close;
    lb.querySelector(".p").onclick = function (e) { e.stopPropagation(); show(cur - 1); };
    lb.querySelector(".n").onclick = function (e) { e.stopPropagation(); show(cur + 1); };
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") show(cur - 1);
        if (e.key === "ArrowRight") show(cur + 1);
    });
    let sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
        if (sx === null) return;
        const dx = e.changedTouches[0].clientX - sx;
        if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
        sx = null;
    });

    // ---------- Load from Firestore ----------
    const URL_RUN = "https://firestore.googleapis.com/v1/projects/" + cfg.projectId +
                    "/databases/(default)/documents:runQuery?key=" + cfg.apiKey;

    async function load(category) {
        const res = await fetch(URL_RUN, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                structuredQuery: {
                    from: [{ collectionId: "gallery" }],
                    where: { fieldFilter: {
                        field: { fieldPath: "category" },
                        op: "EQUAL",
                        value: { stringValue: category }
                    } },
                    limit: 100
                }
            })
        });
        if (!res.ok) throw new Error("Load failed (" + res.status + ")");
        const rows = await res.json();

        return rows
            .filter(function (r) { return r.document; })
            .map(function (r) {
                const f = r.document.fields;
                return {
                    id: r.document.name.split("/").pop(),
                    image: f.image && f.image.stringValue,
                    time: (f.createdAt && f.createdAt.timestampValue) || ""
                };
            })
            .filter(function (x) { return x.image; })
            .sort(function (a, b) {                       // newest first, always the same order
                const d = (Date.parse(b.time) || 0) - (Date.parse(a.time) || 0);
                return d !== 0 ? d : (a.id < b.id ? 1 : -1);
            });
    }

    boxes.forEach(async function (box) {
        const category = box.getAttribute("data-category");
        if (!category) return;

        try {
            const items = await load(category);
            const imgs = [];
            items.forEach(function (item, i) {
                const wrap = document.createElement("div");
                wrap.className = "smj-item";
                const img = document.createElement("img");
                img.loading = "lazy";
                img.alt = category + " design " + (items.length - i);
                img.src = item.image;
                img.addEventListener("click", function (e) { e.stopPropagation(); open(imgs, imgs.indexOf(img)); });
                imgs.push(img);
                wrap.appendChild(img);
                box.appendChild(wrap);
                allItems.push({ wrap: wrap, img: img, id: item.id, list: imgs });
            });
            if (!items.length) { box.setAttribute("data-empty", "1"); box.style.display = "none"; }
            else { startAdminMode(); syncSoon(); }
        } catch (e) {
            console.warn("Live gallery:", e);
            box.setAttribute("data-empty", "1");
            box.style.display = "none";
        }
    });

    // ---------- Admin only: delete buttons ----------
    // Shown only when the owner is signed in (the admin page sets this flag).
    const ADMIN_EMAILS = ["smjst26@gmail.com"];
    let adminStarted = false;

    function loadScript(src) {
        return new Promise(function (res, rej) {
            const s = document.createElement("script");
            s.src = src; s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
        });
    }

    async function startAdminMode() {
        if (adminStarted) return;
        try {
            if (/[?&]admin=1/.test(location.search)) localStorage.setItem("smj_admin", "1");
            if (localStorage.getItem("smj_admin") !== "1") return;
        } catch (e) { return; }
        adminStarted = true;
        try {
            const base = "https://www.gstatic.com/firebasejs/10.12.2/";
            await loadScript(base + "firebase-app-compat.js");
            await loadScript(base + "firebase-auth-compat.js");
            await loadScript(base + "firebase-firestore-compat.js");
            if (!firebase.apps.length) firebase.initializeApp(cfg);

            let pill = null;
            firebase.auth().onAuthStateChanged(function (user) {
                const ok = user && user.email && ADMIN_EMAILS.indexOf(user.email.toLowerCase()) !== -1;
                if (ok) {
                    if (pill) { pill.remove(); pill = null; }
                    addDeleteButtons();
                } else if (!user && !pill) {
                    pill = document.createElement("button");
                    pill.type = "button";
                    pill.className = "smj-adminpill";
                    pill.textContent = "Admin: sign in with Google to delete images";
                    pill.addEventListener("click", function () {
                        firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())
                            .catch(function (err) { alert("Login failed: " + err.message); });
                    });
                    document.body.appendChild(pill);
                }
            });
        } catch (e) { console.warn("Admin mode:", e); }
    }

    function addDeleteButtons() {
        allItems.forEach(function (it) {
            if (it.wrap.querySelector(".smj-del")) return;
            const b = document.createElement("button");
            b.type = "button";
            b.className = "smj-del";
            b.title = "Delete this image";
            b.textContent = "\u00d7";
            b.addEventListener("click", async function (e) {
                e.stopPropagation();
                if (!confirm("Delete this image from the website?")) return;
                try {
                    await firebase.firestore().collection("gallery").doc(it.id).delete();
                    const k = it.list.indexOf(it.img);
                    if (k !== -1) it.list.splice(k, 1);
                    it.wrap.remove();
                } catch (err) {
                    alert("Delete failed: " + err.message);
                }
            });
            it.wrap.appendChild(b);
        });
    }
})();