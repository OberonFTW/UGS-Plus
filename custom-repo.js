(function () {
  const GITHUB_USER = "OberonFTW";
  const GITHUB_REPO = "UGS-Plus";
  const GITHUB_BRANCH = "main";

  const JSDELIVR_BASE = `https://cdn.jsdelivr.net/gh/${GITHUB_USER}/${GITHUB_REPO}@${GITHUB_BRANCH}/`;
  const WORKER_ORIGIN = "https://ugs.jack-napoleon-7ec.workers.dev";
  const WORKER_BASE = `${WORKER_ORIGIN}/`;

  const CATEGORIES = [
    {
      id: "section-repo-ai-games",
      label: "AI Games",
      shortLabel: "AI",
      folder: "AI_GAMES/",
      files: [
        "2048 V2.html",
        "2048 V3.html",
        "2048.html",
        "Atari Breakout V2.html",
        "Atari Breakout.html",
        "Block Blast V2.html",
        "Chess.html",
        "Flappy Bird V2.html",
        "MC Clone V5.1.html",
        "MC clone V2.html",
        "MC clone V3.html",
        "MC clone V4.html",
        "MC clone V5.html",
        "MC clone.html",
        "Minesweeper.html",
        "Snake V2.html",
        "Tetris V2.html",
        "Tetris.html",
        "block blast.html",
        "block-blast V3.html",
        "browser (26).html",
        "connect 4.html",
        "flappy bird V3.1.html",
        "flappy bird V3.html",
        "flappy bird.html",
        "my website.html",
        "pacman.html",
        "pizza tower V1.html",
        "pong.html",
        "powdersim.html",
        "snake.html",
        "tic-tac-toe.html"
      ]
    },
    {
      id: "section-repo-ai-not-games",
      label: "AI Games — Not Games",
      shortLabel: "Tools",
      folder: "AI_GAMES/Not_Games/",
      files: [
        "3D renderer.html",
        "AI paint V1.html",
        "AI paint V2.html",
        "Base64 Encoder Decoder V2.html .html",
        "Base64 Encoder Decoder.html",
        "Code Editor Iframe.html",
        "Code Editor V2.1.html",
        "Code Editor V2.html",
        "Code Editor V3.1.html",
        "Code Editor V3.2.html",
        "Code Editor V3.html",
        "Code Editor V4.html",
        "Code Editor V5.html",
        "Code Editor V6.html",
        "Code Editor.html",
        "Conways game of life.html",
        "HTML Editor V2.html",
        "HTML Editor V3.html",
        "HTML Editor V4.html",
        "HTML Editor V5.1.html",
        "HTML Editor V5.2.html",
        "HTML Editor V5.3.html",
        "HTML Editor V5.4.html",
        "HTML Editor V5.5.html",
        "HTML Editor V5.6.html",
        "HTML Editor V5.html",
        "HTML editor.html",
        "Logic Gate Simulator.html",
        "Python Editor V2.html",
        "Python Editor.html",
        "block coding language.html",
        "calculator.html",
        "code sandbox V2.html",
        "code sandbox.html",
        "coding language (come up with a better name).html",
        "graphing calculator V2.html",
        "graphing calculator.html",
        "iframe embedder.html",
        "line drawer.html",
        "mandelbrot set.html",
        "music player V2.html",
        "music player V3.html",
        "music player V4.1.html",
        "music player V4.html",
        "music player.html",
        "pi calculator.html",
        "video player.html"
      ]
    },
    {
      id: "section-repo-eaglercraft",
      label: "Eaglercraft",
      shortLabel: "MC",
      folder: "eaglercraft/",
      files: [
        "Astra_Client_1p8_WASM.html",
        "Astra_Client_V2_1p8p8.html",
        "Chromium_Client_26p2.html",
        "Eaglercraft_26p3 WASM.html",
        "Eclipse_Client_1p8.html"
      ]
    },
    {
      id: "section-repo-games",
      label: "Games",
      shortLabel: "Games",
      folder: "games/",
      files: [
        "Challenge_Rush.html",
        "Geometry_Dash.html"
      ]
    },
    {
      id: "section-repo-proxies",
      label: "Proxies",
      shortLabel: "Proxy",
      folder: "Proxies/",
      files: [
        "GUST.html",
        "Horizon_Browser_[RECOMMENDED].html",
        "RUINS.html",
        "Reds Exploit Corner.html",
        "Sandstone.html"
      ]
    },
    {
      id: "section-repo-misc",
      label: "Misc",
      shortLabel: "Misc",
      folder: "MISC/",
      files: [
        "Github Search.html",
        "github to githack.html"
      ]
    }
  ];

  function encodePath(path) {
    return path
      .split("/")
      .filter(Boolean)
      .map((seg) => {
        try {
          return encodeURIComponent(decodeURIComponent(seg));
        } catch {
          return encodeURIComponent(seg);
        }
      })
      .join("/");
  }

  function buildFileUrl(base, folder, filename) {
    return base + encodePath(folder + filename);
  }

  function buildFolderUrl(base, folder) {
    return base + encodePath(folder) + "/";
  }

  function formatLabel(filename) {
    return filename
      .replace(/\.html\s*\.html$/i, "")
      .replace(/\.html$/i, "")
      .replace(/_/g, " ")
      .trim();
  }

  async function fetchWithFallback(folder, filename) {
    const jsDelivrUrl = buildFileUrl(JSDELIVR_BASE, folder, filename);
    const workerUrl = buildFileUrl(WORKER_BASE, folder, filename);

    try {
      const res = await fetch(jsDelivrUrl);
      if (res.ok) {
        return {
          html: await res.text(),
          baseUrl: buildFolderUrl(JSDELIVR_BASE, folder),
          usedFallback: false
        };
      }
      throw new Error(`jsDelivr HTTP ${res.status}`);
    } catch {
      const res = await fetch(workerUrl);
      if (!res.ok) throw new Error(`Worker HTTP ${res.status}`);
      return {
        html: await res.text(),
        baseUrl: buildFolderUrl(WORKER_BASE, folder),
        usedFallback: true
      };
    }
  }

  async function launchInAboutBlank(folder, filename, title) {
    const win = window.open("about:blank", "_blank");
    if (!win) {
      alert("Pop-up blocked! Please allow pop-ups for this site.");
      return;
    }

    const isEagler = folder.toLowerCase().includes("eaglercraft");

    // Stream large / LFS Eaglercraft clients directly through the Worker in a fullscreen iframe
    if (isEagler) {
      const workerUrl = buildFileUrl(WORKER_BASE, folder, filename);
      win.document.open();
      win.document.write(
        `<!DOCTYPE html><html><head><title>${title}</title>` +
        `<style>html,body,iframe{margin:0;padding:0;width:100%;height:100%;border:none;overflow:hidden;background:#000;}</style>` +
        `</head><body><iframe src="${workerUrl}" allowfullscreen allow="autoplay; fullscreen; gamepad; clipboard-read; clipboard-write"></iframe></body></html>`
      );
      win.document.close();
      return;
    }

    win.document.write(
      `<p style="font-family:sans-serif;color:#ccc;background:#0b0e14;margin:0;padding:20px;">Loading ${title}...</p>`
    );

    try {
      const result = await fetchWithFallback(folder, filename);
      let html = result.html;

      if (result.usedFallback) {
        html = html.replaceAll("https://cdn.jsdelivr.net/gh/", `${WORKER_ORIGIN}/gh/`);
      }

      const baseTag = `<base href="${result.baseUrl}">`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, (match) => match + baseTag);
      } else {
        html = baseTag + html;
      }

      win.document.open();
      win.document.write(html);
      win.document.close();
      win.document.title = title;
    } catch (err) {
      win.document.body.innerHTML = `<p style="font-family:sans-serif;color:#f87171;padding:20px;">Failed to load ${title}: ${err.message}</p>`;
    }
  }

  function renderRepoCategories() {
    const container = document.getElementById("sections-container");
    const sidebar = document.getElementById("sidebar");
    if (!container) return;

    [...CATEGORIES].reverse().forEach((cat) => {
      document.getElementById(cat.id)?.remove();
      document.getElementById(`sidebar-${cat.id}`)?.remove();

      if (sidebar) {
        const sideBtn = document.createElement("button");
        sideBtn.id = `sidebar-${cat.id}`;
        sideBtn.className = "sidebar-btn";
        sideBtn.textContent = cat.shortLabel;
        sideBtn.title = `Jump to ${cat.label}`;
        sideBtn.onclick = () => {
          document.getElementById(cat.id)?.scrollIntoView({ behavior: "smooth" });
        };
        sidebar.prepend(sideBtn);
      }

      const section = document.createElement("div");
      section.className = "letter-section";
      section.id = cat.id;

      const header = document.createElement("div");
      header.className = "letter-header";
      header.textContent = `${cat.label} (${cat.files.length})`;
      section.appendChild(header);

      const btnGrid = document.createElement("div");
      btnGrid.className = "buttons-container";

      cat.files.forEach((filename) => {
        const label = formatLabel(filename);
        const btn = document.createElement("input");
        btn.type = "button";
        btn.value = label;
        btn.title = cat.folder + filename;
        btn.onclick = () => launchInAboutBlank(cat.folder, filename, label);
        btnGrid.appendChild(btn);
      });

      section.appendChild(btnGrid);
      container.prepend(section);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderRepoCategories);
  } else {
    renderRepoCategories();
  }
})();
