/* =========================================
   MODERN SETU THEME MANAGER
========================================= */
(function () {
    "use strict";

    const STORAGE_KEY = "modernSetuTheme";

    const themes = [
        { id:"ocean", name:"Ocean Breeze", description:"Deep Teal + Aqua", colors:["#071f26","#0d3038","#25d6c2"] },
        { id:"galaxy", name:"Royal Galaxy", description:"Royal Blue + Cyan", colors:["#101b3b","#192951","#42caff"] },
        { id:"emerald", name:"Emerald Luxe", description:"Dark Emerald + Lime", colors:["#09291e","#10402d","#a4e85c"] },
        { id:"sunset", name:"Sunset Dreams", description:"Deep Orange + Peach", colors:["#351b19","#512a24","#ff9a62"] },
        { id:"amethyst", name:"Royal Amethyst", description:"Deep Purple + Lavender", colors:["#211332","#342047","#c69aff"] },
        { id:"rose", name:"Rose Elegance", description:"Burgundy + Rose Pink", colors:["#351a29","#512638","#ff91bd"] },
        { id:"gold", name:"Midnight Gold", description:"Midnight Black + Gold", colors:["#191815","#29251d","#e6bd58"] },
        { id:"arctic", name:"Arctic Frost", description:"Ice Blue + Deep Blue", colors:["#eaf6ff","#ffffff","#167ac0"] },
        { id:"sakura", name:"Sakura Bloom", description:"Soft Pink + Magenta", colors:["#fff0f6","#ffffff","#d94d91"] },
        { id:"cyber", name:"Cyber Neon", description:"Charcoal + Electric Blue", colors:["#10151b","#1a242d","#00d9ff"] }
    ];

    const normalModes = [
        { id:"day", name:"☀️ Day Mode" },
        { id:"night", name:"🌙 Night Mode" }
    ];

    function safeGetTheme() {
        try { return localStorage.getItem(STORAGE_KEY) || "day"; }
        catch (error) { return "day"; }
    }

    function saveTheme(theme) {
        try { localStorage.setItem(STORAGE_KEY, theme); }
        catch (error) { console.warn("Theme preference could not be saved."); }
    }

    function updateActiveButtons(selected) {
        document.querySelectorAll("[data-theme-choice]").forEach(button => {
            const active = button.dataset.themeChoice === selected;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });
    }

    function applyTheme(theme) {
        const valid = theme === "day" || theme === "night" || themes.some(item => item.id === theme);
        const selected = valid ? theme : "day";

        document.body.setAttribute("data-theme", selected);
        document.documentElement.setAttribute("data-theme", selected);

        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            const item = themes.find(themeItem => themeItem.id === selected);
            const color = selected === "day" ? "#ffffff" :
                selected === "night" ? "#10131d" : item.colors[0];
            meta.setAttribute("content", color);
        }

        saveTheme(selected);
        updateActiveButtons(selected);
    }

    function createThemeCard(theme) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "special-theme-card";
        button.dataset.themeChoice = theme.id;

        const preview = document.createElement("div");
        preview.className = "theme-preview";
        theme.colors.forEach(color => {
            const part = document.createElement("span");
            part.style.backgroundColor = color;
            preview.appendChild(part);
        });

        const name = document.createElement("strong");
        name.textContent = theme.name;
        const description = document.createElement("small");
        description.textContent = theme.description;
        button.append(preview, name, description);

        button.addEventListener("click", () => applyTheme(theme.id));
        return button;
    }

    function createModeButton(mode) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "theme-mode-btn";
        button.dataset.themeChoice = mode.id;
        button.textContent = mode.name;
        button.addEventListener("click", () => applyTheme(mode.id));
        return button;
    }

    function createThemePanel() {
        if (document.getElementById("modernSetuThemePanel")) return;

        const launcher = document.createElement("button");
        launcher.type = "button";
        launcher.className = "theme-launcher";
        launcher.id = "modernSetuThemeLauncher";
        launcher.textContent = "🎨";
        launcher.setAttribute("aria-label", "Open theme settings");
        launcher.setAttribute("aria-expanded", "false");

        const panel = document.createElement("section");
        panel.className = "theme-panel";
        panel.id = "modernSetuThemePanel";
        panel.setAttribute("aria-label", "Theme settings");

        const header = document.createElement("div");
        header.className = "theme-panel-header";
        const heading = document.createElement("h3");
        heading.textContent = "Appearance";
        const close = document.createElement("button");
        close.type = "button";
        close.className = "theme-close";
        close.textContent = "×";
        close.setAttribute("aria-label", "Close theme settings");
        header.append(heading, close);

        const modeTitle = document.createElement("div");
        modeTitle.className = "theme-section-title";
        modeTitle.textContent = "Normal Modes";
        const modeList = document.createElement("div");
        modeList.className = "theme-mode-list";
        normalModes.forEach(mode => modeList.appendChild(createModeButton(mode)));

        const specialTitle = document.createElement("div");
        specialTitle.className = "theme-section-title";
        specialTitle.textContent = "Special Themes";
        const specialGrid = document.createElement("div");
        specialGrid.className = "special-theme-grid";
        themes.forEach(theme => specialGrid.appendChild(createThemeCard(theme)));

        const reset = document.createElement("button");
        reset.type = "button";
        reset.className = "theme-reset";
        reset.textContent = "↺ Reset to Day Mode";
        reset.addEventListener("click", () => applyTheme("day"));

        panel.append(header, modeTitle, modeList, specialTitle, specialGrid, reset);
        document.body.append(launcher, panel);

        function closePanel() {
            panel.classList.remove("open");
            launcher.setAttribute("aria-expanded", "false");
        }

        launcher.addEventListener("click", () => {
            const open = panel.classList.toggle("open");
            launcher.setAttribute("aria-expanded", String(open));
        });
        close.addEventListener("click", closePanel);
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closePanel();
        });
        document.addEventListener("click", event => {
            if (panel.classList.contains("open") &&
                !panel.contains(event.target) && !launcher.contains(event.target)) {
                closePanel();
            }
        });
    }

    function initializeThemes() {
        createThemePanel();
        applyTheme(safeGetTheme());
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeThemes);
    } else {
        initializeThemes();
    }

    window.ModernSetuThemes = {
        apply: applyTheme,
        getCurrent: safeGetTheme,
        getAvailable: () => themes.map(theme => ({ ...theme }))
    };
})();
