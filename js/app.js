    (() => {
      'use strict';

      /**
       * ======================================================================
       * PORTFOLIO_DATA — SINGLE SOURCE OF TRUTH
       * ======================================================================
       * Update your bio, experience, or add new GitHub projects right here.
       *
       * HOW TO ADD A NEW GITHUB PROJECT:
       * Add a new object to `PORTFOLIO_DATA.projects` with:
       *   id, title, category ("LLM & Agents" | "Computer Vision"),
       *   status ("Live on GitHub" | "In Progress"),
       *   summary, problem, architecture, tradeoffs,
       *   tags: [...], githubUrl: "https://github.com/...", demoUrl: "",
       *   mediaUrl: "" (optional GIF/MP4/PNG path), visualType: "rag" | "analytics" | "agentic" | "vision"
       */
      const PORTFOLIO_DATA = window.PORTFOLIO_DATA;;

      /* ======================================================================
         STATE
         ====================================================================== */
      let activeTab = 'chatbot';
      let selectedCompanyId = PORTFOLIO_DATA.experience[0].id;
      let activeProjectFilter = 'All';
      let activeBlogFilter = 'All';
      let isChatLoading = false;
      const chatHistory = [];

      /* ======================================================================
         UTILITIES
         ====================================================================== */
      function escapeHtml(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      let toastTimer = null;
      function showToast(msg) {
        const toast = document.getElementById('toast');
        const label = document.getElementById('toast-message');
        if (!toast || !label) return;
        label.textContent = msg;
        toast.classList.remove('opacity-0', 'translate-y-3');
        toast.classList.add('opacity-100', 'translate-y-0');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          toast.classList.add('opacity-0', 'translate-y-3');
          toast.classList.remove('opacity-100', 'translate-y-0');
        }, 2500);
      }

      function copyToClipboard(text) {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (err) {
          /* graceful fallback */
        }
      }

      function copyEmail() {
        copyToClipboard(PORTFOLIO_DATA.profile.email);
        showToast(`Copied: ${PORTFOLIO_DATA.profile.email}`);
      }

      /* ======================================================================
         SVG ARCHITECTURE DIAGRAMS (EXPERIENCE & PROJECTS)
         ====================================================================== */
      function getDiagramSVG(type) {
        const diagrams = {
          raadco: `
            <svg class="w-full h-28" viewBox="0 0 460 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M72 55 H132 M186 55 C208 55 208 26 232 26 H274 M186 55 H274 M186 55 C208 55 208 84 232 84 H274 M316 26 C340 26 340 55 362 55 H388 M316 55 H388 M316 84 C340 84 340 55 362 55" stroke="#141315" stroke-opacity="0.2" stroke-width="1.4"/>
              <path d="M72 55 H132 M186 55 C208 55 208 26 232 26 H274 M316 26 C340 26 340 55 362 55 H388" stroke="#B49482" stroke-width="1.6" class="svg-flow-line"/>
              <rect x="16" y="38" width="56" height="34" rx="9" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.28"/>
              <text x="44" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">QUERY</text>
              <rect x="132" y="38" width="54" height="34" rx="9" fill="#141315"/>
              <text x="159" y="58" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8.5">FastAPI</text>
              <rect x="274" y="13" width="42" height="26" rx="7" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.28"/>
              <text x="295" y="29" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">ReAct</text>
              <rect x="274" y="42" width="42" height="26" rx="7" fill="#141315"/>
              <text x="295" y="58" text-anchor="middle" fill="#67E8F9" font-family="JetBrains Mono" font-size="8">Qdrant</text>
              <rect x="274" y="71" width="42" height="26" rx="7" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.65"/>
              <text x="295" y="87" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">Tools</text>
              <rect x="388" y="38" width="58" height="34" rx="9" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.32"/>
              <text x="417" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">DeepEval</text>
            </svg>`,
          houshyar24: `
            <svg class="w-full h-28" viewBox="0 0 460 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M110 55 H176 M284 55 H350" stroke="#141315" stroke-opacity="0.22" stroke-width="1.5"/>
              <path d="M110 55 H176 M284 55 H350" stroke="#B49482" stroke-width="1.6" class="svg-flow-line"/>
              <rect x="22" y="35" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="66" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">PROMPT REG</text>
              <rect x="176" y="35" width="108" height="40" rx="10" fill="#141315"/>
              <text x="230" y="58" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8.5">LLM PIPELINE</text>
              <rect x="350" y="35" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.7"/>
              <text x="394" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">VERIFIED QA</text>
            </svg>`,
          aiex: `
            <svg class="w-full h-28" viewBox="0 0 460 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M104 55 H166 M286 55 H348" stroke="#141315" stroke-opacity="0.2" stroke-width="1.4"/>
              <path d="M104 55 H166 M286 55 H348" stroke="#B49482" stroke-width="1.6" class="svg-flow-line"/>
              <rect x="24" y="28" width="80" height="54" rx="10" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <rect x="40" y="40" width="24" height="24" rx="4" stroke="#B49482" stroke-width="1.2" stroke-dasharray="3 2"/>
              <text x="64" y="75" text-anchor="middle" fill="#5A585D" font-family="JetBrains Mono" font-size="7.5">IMAGE IN</text>
              <rect x="166" y="28" width="120" height="54" rx="10" fill="#141315"/>
              <text x="226" y="51" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8.5">YOLO · SEG</text>
              <text x="226" y="66" text-anchor="middle" fill="#D6B6A3" font-family="JetBrains Mono" font-size="7.5">PyTorch / TF</text>
              <rect x="348" y="28" width="88" height="54" rx="10" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.65"/>
              <text x="392" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">CV PLATFORM</text>
            </svg>`,
          shinetech: `
            <svg class="w-full h-28" viewBox="0 0 460 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M112 55 H176 M284 55 H348" stroke="#141315" stroke-opacity="0.22" stroke-width="1.4"/>
              <path d="M392 75 C392 98 230 98 230 75" stroke="#B49482" stroke-width="1.4" class="svg-flow-line"/>
              <rect x="24" y="35" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="68" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">PAPERS</text>
              <rect x="176" y="35" width="108" height="40" rx="10" fill="#141315"/>
              <text x="230" y="58" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8.5">RL &amp; VISION</text>
              <rect x="348" y="35" width="88" height="40" rx="10" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.65"/>
              <text x="392" y="58" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8.5">OPTIMIZED</text>
            </svg>`,
          rag: `
            <svg class="w-full h-24" viewBox="0 0 320 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M78 48 H122 M198 48 H242" stroke="#B49482" stroke-width="1.5" class="svg-flow-line"/>
              <rect x="14" y="30" width="64" height="36" rx="9" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="46" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">DOCS</text>
              <rect x="122" y="30" width="76" height="36" rx="9" fill="#141315"/>
              <text x="160" y="51" text-anchor="middle" fill="#67E8F9" font-family="JetBrains Mono" font-size="8">VECTOR DB</text>
              <rect x="242" y="30" width="64" height="36" rx="9" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.7"/>
              <text x="274" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">GEMINI</text>
            </svg>`,
          analytics: `
            <svg class="w-full h-auto" viewBox="0 0 540 166" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M160 43 H198 M342 43 H380 M452 68 V85 H88 V104 M270 85 V104 M452 85 V104" stroke="#141315" stroke-opacity="0.22" stroke-width="1.5"/>
              <path d="M160 43 H198 M342 43 H380 M452 68 V85 H88 V104 M270 85 V104 M452 85 V104" stroke="#B49482" stroke-width="1.5" class="svg-flow-line"/>
              <rect x="16" y="18" width="144" height="50" rx="11" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="88" y="39" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="10" font-weight="600">WEB UI</text>
              <text x="88" y="54" text-anchor="middle" fill="#78747C" font-family="JetBrains Mono" font-size="8.5">Upload / Ask</text>
              <rect x="198" y="18" width="144" height="50" rx="11" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="270" y="39" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="10" font-weight="600">FASTAPI</text>
              <text x="270" y="54" text-anchor="middle" fill="#78747C" font-family="JetBrains Mono" font-size="8.5">API Gateway</text>
              <rect x="380" y="18" width="144" height="50" rx="11" fill="#141315"/>
              <text x="452" y="39" text-anchor="middle" fill="#67E8F9" font-family="JetBrains Mono" font-size="10" font-weight="600">REACT AGENT</text>
              <text x="452" y="54" text-anchor="middle" fill="#D6D3D1" font-family="JetBrains Mono" font-size="8.5">Gemini Tools</text>
              <rect x="16" y="104" width="144" height="45" rx="11" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.75"/>
              <text x="88" y="123" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="9.5" font-weight="600">SQL SAFETY</text>
              <text x="88" y="136" text-anchor="middle" fill="#78747C" font-family="JetBrains Mono" font-size="8.5">SQLGlot / SQLite</text>
              <rect x="198" y="104" width="144" height="45" rx="11" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.75"/>
              <text x="270" y="123" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="9.5" font-weight="600">LOCAL RAG</text>
              <text x="270" y="136" text-anchor="middle" fill="#78747C" font-family="JetBrains Mono" font-size="8.5">FTS5 / BM25</text>
              <rect x="380" y="104" width="144" height="45" rx="11" fill="#FBF7F4" stroke="#B49482" stroke-opacity="0.85"/>
              <text x="452" y="123" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="9.5" font-weight="600">GROUNDED OUTPUT</text>
              <text x="452" y="136" text-anchor="middle" fill="#78747C" font-family="JetBrains Mono" font-size="8.5">Charts / Verification</text>
            </svg>`,
          agentic: `
            <svg class="w-full h-24" viewBox="0 0 320 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M74 48 H118 M202 48 H246" stroke="#B49482" stroke-width="1.5" class="svg-flow-line"/>
              <rect x="14" y="30" width="60" height="36" rx="9" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="44" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">DATA</text>
              <rect x="118" y="30" width="84" height="36" rx="9" fill="#141315"/>
              <text x="160" y="51" text-anchor="middle" fill="#FFFFFF" font-family="JetBrains Mono" font-size="8">REACT AGENT</text>
              <rect x="246" y="30" width="60" height="36" rx="9" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.7"/>
              <text x="276" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">EVALS</text>
            </svg>`,
          vision: `
            <svg class="w-full h-24" viewBox="0 0 320 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M78 48 H122 M198 48 H242" stroke="#B49482" stroke-width="1.5" class="svg-flow-line"/>
              <rect x="14" y="30" width="64" height="36" rx="9" fill="#FFFFFF" stroke="#141315" stroke-opacity="0.25"/>
              <text x="46" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">YOLO</text>
              <rect x="122" y="30" width="76" height="36" rx="9" fill="#141315"/>
              <text x="160" y="51" text-anchor="middle" fill="#D6B6A3" font-family="JetBrains Mono" font-size="8">ONNX FP16</text>
              <rect x="242" y="30" width="64" height="36" rx="9" fill="#FFFFFF" stroke="#B49482" stroke-opacity="0.7"/>
              <text x="274" y="51" text-anchor="middle" fill="#141315" font-family="JetBrains Mono" font-size="8">TensorRT</text>
            </svg>`,
        };
        return diagrams[type] || diagrams.rag;
      }

      /* ======================================================================
         TAB SWITCHING CONTROLLER
         ====================================================================== */
      window.switchTab = function (tabId, companyId = null) {
        activeTab = tabId;

        document.querySelectorAll('[data-tab-panel]').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.tabPanel === tabId);
        });

        // Desktop top nav active pill styling
        document.querySelectorAll('.tab-nav-btn').forEach((btn) => {
          const isActive = btn.dataset.tabBtn === tabId;
          btn.setAttribute('aria-selected', String(isActive));
          btn.classList.toggle('bg-ink', isActive);
          btn.classList.toggle('text-white', isActive);
          btn.classList.toggle('shadow-sm', isActive);
          btn.classList.toggle('text-ink-muted', !isActive);
          btn.classList.toggle('hover:text-ink', !isActive);
        });

        // Mobile nav active styling
        document.querySelectorAll('.mobile-tab-btn').forEach((btn) => {
          const isActive = btn.dataset.tabBtn === tabId;
          btn.classList.toggle('bg-ink', isActive);
          btn.classList.toggle('text-white', isActive);
          btn.classList.toggle('text-ink-muted', !isActive);
          btn.classList.toggle('bg-white/50', !isActive);
        });

        // Close mobile drawer if open
        document.getElementById('mobile-menu')?.classList.add('hidden');

        // Optional deep link into specific company in Experience tab
        if (tabId === 'experience' && companyId) {
          selectCompany(companyId);
        }

        // Resize 3D skill sphere cleanly when About Me tab becomes visible
        if (tabId === 'about' && typeof window.resizeSkillSphere === 'function') {
          requestAnimationFrame(() => window.resizeSkillSphere());
        }
      };

      /* ======================================================================
         60FPS 3D HELICAL TORNADO AI WORD VORTEX (RIGHT-SIDE SILHOUETTE ORBIT)
         ====================================================================== */
      const VORTEX_KEYWORDS = [
        { text: 'LLMs', mono: false, size: 22 },
        { text: 'RAG', mono: false, size: 21 },
        { text: 'Agentic Workflows', mono: false, size: 17 },
        { text: 'Computer Vision', mono: false, size: 18 },
        { text: 'PyTorch', mono: false, size: 19 },
        { text: 'Qdrant', mono: false, size: 20 },
        { text: 'ReAct', mono: true, size: 15 },
        { text: 'FastAPI', mono: false, size: 18 },
        { text: 'YOLO', mono: true, size: 16 },
        { text: 'DeepEval', mono: false, size: 16 },
        { text: 'Prompt Engineering', mono: false, size: 14 },
        { text: 'Tool Calling', mono: true, size: 13 },
        { text: 'TensorFlow', mono: false, size: 15 },
        { text: 'Docker', mono: true, size: 14 },
        { text: 'Python', mono: false, size: 17 },
        { text: 'Vector Search', mono: true, size: 13 },
        { text: 'MongoDB', mono: false, size: 14 },
        { text: 'MLOps', mono: true, size: 13 },
        { text: 'TensorRT', mono: true, size: 14 },
        { text: 'Person Re-ID', mono: true, size: 13 },
      ];

      function initVortexEngine() {
        const container = document.getElementById('vortex-container');
        const stage = document.getElementById('panel-chatbot');
        const silhouetteEl = document.getElementById('silhouette-parallax');
        if (!container || !stage) return;

        let width = stage.clientWidth || window.innerWidth;
        let height = stage.clientHeight || window.innerHeight;
        let mouseNormX = 0;
        let mouseNormY = 0;
        let smoothX = 0;
        let smoothY = 0;

        const nodes = VORTEX_KEYWORDS.map((item, idx) => {
          const el = document.createElement('span');
          el.className = `vortex-word ${item.mono ? 'mono-style' : 'sans-style'}`;
          el.textContent = item.text;
          el.style.fontSize = `${item.size}px`;
          container.appendChild(el);

          const t = idx / (VORTEX_KEYWORDS.length - 1);
          const verticalNorm = (t - 0.5) * 1.48;
          const funnelFactor = 0.80 + 0.38 * Math.sin(t * Math.PI * 0.85 + 0.32);

          return {
            el,
            angle: (idx * 2.39996) % (Math.PI * 2),
            angularSpeed: 0.085 + (idx % 4) * 0.016,
            radiusFactor: funnelFactor * (0.76 + ((idx * 13) % 8) * 0.04),
            yOffsetNorm: verticalNorm,
            bobPhase: idx * 0.9,
            bobAmp: 7 + (idx % 3) * 4,
            tiltFactor: 0.16 + (idx % 3) * 0.035,
          };
        });

        window.addEventListener(
          'resize',
          () => {
            width = stage.clientWidth || window.innerWidth;
            height = stage.clientHeight || window.innerHeight;
          },
          { passive: true }
        );

        stage.addEventListener(
          'pointermove',
          (e) => {
            const rect = stage.getBoundingClientRect();
            mouseNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            mouseNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          },
          { passive: true }
        );

        stage.addEventListener(
          'pointerleave',
          () => {
            mouseNormX = 0;
            mouseNormY = 0;
          },
          { passive: true }
        );

        let lastTime = performance.now();
        function animate(now) {
          const dt = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;

          if (activeTab === 'chatbot') {
            smoothX += (mouseNormX - smoothX) * 0.05;
            smoothY += (mouseNormY - smoothY) * 0.05;

            if (silhouetteEl) {
              silhouetteEl.style.transform = `translate3d(${(smoothX * -12).toFixed(1)}px, ${(smoothY * -8).toFixed(1)}px, 0)`;
            }

            const isDesktop = width >= 1024;
            // Right-side center (~76% of stage width on desktop) so silhouette & vortex are completely unobstructed
            const cx = isDesktop ? width * 0.76 : width * 0.5;
            const cy = height * 0.49;
            const baseRx = isDesktop ? Math.min(width * 0.21, 255) : Math.min(width * 0.42, 340);
            const vSpan = Math.min(height * 0.64, 460);

            // Dark silhouette core zone for adaptive luminous pearl-white contrast
            const silHalfW = isDesktop ? Math.min(width * 0.11, 118) : Math.min(width * 0.16, 110);
            const silHalfH = Math.min(height * 0.34, 230);

            for (let i = 0; i < nodes.length; i++) {
              const n = nodes[i];
              n.angle += n.angularSpeed * dt;
              const cosA = Math.cos(n.angle);
              const sinA = Math.sin(n.angle); // +1 front, -1 back

              const rx = baseRx * n.radiusFactor;
              const x = cx + cosA * rx + smoothX * (14 + (sinA + 1) * 10);
              const y =
                cy +
                n.yOffsetNorm * vSpan * 0.5 +
                sinA * rx * n.tiltFactor +
                Math.sin(now * 0.0005 + n.bobPhase) * n.bobAmp +
                smoothY * 10;

              const depth = (sinA + 1) * 0.5;
              const scale = (isDesktop ? 0.80 : 0.72) + depth * 0.32;

              // Crisp & expressive on desktop right column, soft & subtle behind mobile chatbox
              const opacity = isDesktop
                ? 0.14 + Math.pow(depth, 1.35) * 0.78
                : 0.06 + Math.pow(depth, 1.35) * 0.24;

              let blurPx = Math.pow(1 - depth, 1.5) * 6.0;
              if (blurPx < 0.25) blurPx = 0;

              // Adaptive contrast: words in front passing over dark espresso silhouette turn pearl-white
              const normSilX = (x - cx) / silHalfW;
              const normSilY = (y - cy) / silHalfH;
              const overDarkCore = Math.max(0, 1 - (normSilX * normSilX * 0.9 + normSilY * normSilY * 0.85));
              const lightFactor = isDesktop && depth > 0.35 ? Math.min(1, overDarkCore * 1.45) : 0;

              const r = Math.round(20 + (246 - 20) * lightFactor);
              const g = Math.round(19 + (244 - 19) * lightFactor);
              const b = Math.round(21 + (240 - 21) * lightFactor);

              n.el.style.zIndex = depth > 0.45 ? 5 : 1;
              n.el.style.opacity = opacity.toFixed(3);
              n.el.style.color = `rgb(${r}, ${g}, ${b})`;
              n.el.style.filter = blurPx > 0 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
              n.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
            }
          }
          requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
      }

      /* ======================================================================
         TAB 2: ABOUT ME RENDERER & 3D ROTATING SKILL SPHERE
         ====================================================================== */
      const SKILL_CATEGORIES = [
        { id: 'all', label: 'All' },
        { id: 'llm', label: 'LLM & Agents', fullName: 'LLM & Agentic Systems' },
        { id: 'backend', label: 'Backend & Data', fullName: 'Backend & Data Infrastructure' },
        { id: 'evals', label: 'Evals & MLOps', fullName: 'Evaluation & MLOps' },
        { id: 'vision', label: 'Vision & DL', fullName: 'Computer Vision & Deep Learning' },
      ];

      const SKILL_SPHERE_ITEMS = [
        // LLM & Agents
        { name: 'LLMs', cat: 'llm', catName: 'LLM & Agentic Systems', accent: '#7C3AED', soft: 'rgba(124, 58, 237, 0.22)', glow: 'rgba(124, 58, 237, 0.48)', icon: 'spark' },
        { name: 'AI Agents', cat: 'llm', catName: 'LLM & Agentic Systems', accent: '#06B6D4', soft: 'rgba(6, 182, 212, 0.22)', glow: 'rgba(6, 182, 212, 0.48)', icon: 'nodes' },
        { name: 'ReAct & Tool Calling', cat: 'llm', catName: 'LLM & Agentic Systems', accent: '#8B5CF6', soft: 'rgba(139, 92, 246, 0.22)', glow: 'rgba(139, 92, 246, 0.46)', icon: 'wrench' },
        { name: 'Prompt Engineering', cat: 'llm', catName: 'LLM & Agentic Systems', accent: '#EC4899', soft: 'rgba(236, 72, 153, 0.22)', glow: 'rgba(236, 72, 153, 0.45)', icon: 'prompt' },
        { name: 'RAG & Vector Search', cat: 'llm', catName: 'LLM & Agentic Systems', accent: '#0EA5E9', soft: 'rgba(14, 165, 233, 0.22)', glow: 'rgba(14, 165, 233, 0.46)', icon: 'rag' },

        // Backend & Data
        { name: 'Python', cat: 'backend', catName: 'Backend & Data Infrastructure', accent: '#2563EB', soft: 'rgba(37, 99, 235, 0.22)', glow: 'rgba(234, 179, 8, 0.46)', icon: 'python' },
        { name: 'FastAPI', cat: 'backend', catName: 'Backend & Data Infrastructure', accent: '#0D9488', soft: 'rgba(13, 148, 136, 0.22)', glow: 'rgba(20, 184, 166, 0.48)', icon: 'bolt' },
        { name: 'Qdrant', cat: 'backend', catName: 'Backend & Data Infrastructure', accent: '#E11D48', soft: 'rgba(225, 29, 72, 0.22)', glow: 'rgba(244, 63, 94, 0.48)', icon: 'cube' },
        { name: 'MongoDB', cat: 'backend', catName: 'Backend & Data Infrastructure', accent: '#10B981', soft: 'rgba(16, 185, 129, 0.22)', glow: 'rgba(16, 185, 129, 0.48)', icon: 'leaf' },
        { name: 'Git', cat: 'backend', catName: 'Backend & Data Infrastructure', accent: '#EA580C', soft: 'rgba(234, 88, 12, 0.22)', glow: 'rgba(249, 115, 22, 0.46)', icon: 'git' },

        // Evaluation & MLOps
        { name: 'DeepEval', cat: 'evals', catName: 'Evaluation & MLOps', accent: '#059669', soft: 'rgba(5, 150, 105, 0.22)', glow: 'rgba(6, 182, 212, 0.48)', icon: 'check' },
        { name: 'pytest', cat: 'evals', catName: 'Evaluation & MLOps', accent: '#0284C7', soft: 'rgba(2, 132, 199, 0.22)', glow: 'rgba(56, 189, 248, 0.46)', icon: 'flask' },
        { name: 'Docker', cat: 'evals', catName: 'Evaluation & MLOps', accent: '#0EA5E9', soft: 'rgba(14, 165, 233, 0.24)', glow: 'rgba(14, 165, 233, 0.52)', icon: 'docker' },
        { name: 'TensorRT', cat: 'evals', catName: 'Evaluation & MLOps', accent: '#65A30D', soft: 'rgba(101, 163, 13, 0.22)', glow: 'rgba(132, 204, 22, 0.48)', icon: 'chip' },
        { name: 'MLOps', cat: 'evals', catName: 'Evaluation & MLOps', accent: '#6366F1', soft: 'rgba(99, 102, 241, 0.22)', glow: 'rgba(99, 102, 241, 0.48)', icon: 'loop' },

        // Computer Vision & DL
        { name: 'PyTorch', cat: 'vision', catName: 'Computer Vision & Deep Learning', accent: '#EE4C2C', soft: 'rgba(238, 76, 44, 0.22)', glow: 'rgba(238, 76, 44, 0.52)', icon: 'flame' },
        { name: 'TensorFlow', cat: 'vision', catName: 'Computer Vision & Deep Learning', accent: '#F59E0B', soft: 'rgba(245, 158, 11, 0.24)', glow: 'rgba(245, 158, 11, 0.50)', icon: 'tf' },
        { name: 'YOLO', cat: 'vision', catName: 'Computer Vision & Deep Learning', accent: '#4F46E5', soft: 'rgba(79, 70, 229, 0.22)', glow: 'rgba(99, 102, 241, 0.50)', icon: 'target' },
        { name: 'Computer Vision', cat: 'vision', catName: 'Computer Vision & Deep Learning', accent: '#D97706', soft: 'rgba(217, 119, 6, 0.22)', glow: 'rgba(245, 158, 11, 0.46)', icon: 'eye' },
        { name: 'scikit-learn', cat: 'vision', catName: 'Computer Vision & Deep Learning', accent: '#F97316', soft: 'rgba(249, 115, 22, 0.22)', glow: 'rgba(56, 189, 248, 0.45)', icon: 'scatter' },
      ];

      function getSphereIconSVG(type) {
        const icons = {
          spark: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18m9-9H3m15.36-6.36L5.64 18.36m12.72 0L5.64 5.64"/></svg>',
          nodes: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.2"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/><path stroke-linecap="round" d="M10.8 7 6.7 16m6.5-9 4.1 9M7.7 18h8.6"/></svg>',
          wrench: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.7 6.3a4 4 0 0 0 5.3 5.3l-7.9 7.9a1.8 1.8 0 0 1-2.5-2.5l7.9-7.9a4 4 0 0 0-2.8-2.8Z"/></svg>',
          prompt: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m5 7 5 5-5 5m7 0h7"/></svg>',
          rag: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.5"/><path stroke-linecap="round" d="m15 15 4.5 4.5M8.5 10.5h4M10.5 8.5v4"/></svg>',
          python: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4c-3 0-3.5 1.3-3.5 3v1.5h4.5v1H7c-2 0-3 1.4-3 3.5s1 3.5 3 3.5h1.5V15c0-1.7 1.3-3 3-3h3c1.7 0 3-1.3 3-3V7c0-1.7-1.2-3-5.5-3Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 20c3 0 3.5-1.3 3.5-3v-1.5H11v-1h6c2 0 3-1.4 3-3.5s-1-3.5-3-3.5h-1.5V9c0 1.7-1.3 3-3 3h-3c-1.7 0-3 1.3-3 3v2c0 1.7 1.2 3 5.5 3Z"/></svg>',
          bolt: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.5 13h6L9.5 22 19.5 11h-6L13 2Z"/></svg>',
          cube: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m0 0 8-4.5M12 12 4 7.5"/></svg>',
          leaf: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3c4.5 3.2 6.5 7.2 6.5 10.5A6.5 6.5 0 0 1 12 20a6.5 6.5 0 0 1-6.5-6.5C5.5 10.2 7.5 6.2 12 3Zm0 7v11"/></svg>',
          git: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="7" cy="6" r="2.2"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="12" r="2.2"/><path stroke-linecap="round" d="M7 8.2v7.6M9.2 6.8c3 1 5.5 2.5 5.8 3.6"/></svg>',
          check: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m9 12.5 2.2 2.2 4.3-4.7M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>',
          flask: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 3h6m-5 0v5.5L5.2 17a2.5 2.5 0 0 0 2.2 3.7h9.2a2.5 2.5 0 0 0 2.2-3.7L14 8.5V3"/></svg>',
          docker: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.7" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13h15.5c1.3 0 2.5-.6 3-1.8-.9-.6-2.1-.6-3 0-.2-1-.9-1.9-1.8-2.3-.7.8-.9 2-.5 3.1M5.5 10h2.5v2.5H5.5V10Zm3.5 0h2.5v2.5H9V10Zm3.5 0H15v2.5h-2.5V10ZM9 6.5h2.5V9H9V6.5Zm-6 6.5c.3 3.7 3.1 6 7.5 6 4.7 0 8-2.5 8.8-6"/></svg>',
          chip: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path stroke-linecap="round" d="M9.5 3.5V7m5-3.5V7m-5 10v3.5m5-3.5v3.5M3.5 9.5H7m-3.5 5H7m10-5h3.5m-3.5 5h3.5"/></svg>',
          loop: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18.5 8.5A7.5 7.5 0 0 0 6.2 6.8M5.5 15.5a7.5 7.5 0 0 0 12.3 1.7M19 4.5v4h-4M5 19.5v-4h4"/></svg>',
          flame: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12.3 3.5c.2 3.2-2.8 4.9-2.8 8 0 1.4 1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0-.8-.3-1.6-.8-2.2 2.5 1.3 4.3 3.8 4.3 6.7a6 6 0 1 1-12 0c0-3.3 2.3-5.8 6.3-12.5Z"/></svg>',
          tf: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 8.5 12 4l8 4.5M12 4v16m0-7.5 5-2.8v4.2l-5 2.8"/></svg>',
          target: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="3"/></svg>',
          eye: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12s3.75-6.5 9.75-6.5S21.75 12 21.75 12s-3.75 6.5-9.75 6.5S2.25 12 2.25 12Z"/><circle cx="12" cy="12" r="2.7"/></svg>',
          scatter: '<svg class="w-[18px] h-[18px]" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" d="M4 19.5h16M4.5 4v16"/><circle cx="9" cy="14" r="1.4" fill="currentColor"/><circle cx="13" cy="10" r="1.4" fill="currentColor"/><circle cx="17.5" cy="7.5" r="1.4" fill="currentColor"/><circle cx="16" cy="14.5" r="1.4" fill="currentColor"/></svg>',
        };
        return icons[type] || icons.spark;
      }

      function initSkillSphere() {
        const stage = document.getElementById('skill-sphere-stage');
        const canvas = document.getElementById('skill-sphere-canvas');
        const nodesHost = document.getElementById('skill-sphere-nodes');
        const filtersHost = document.getElementById('skill-sphere-filters');
        const tooltipEl = document.getElementById('skill-sphere-tooltip');
        if (!stage || !canvas || !nodesHost || !filtersHost) return;

        const ctx = canvas.getContext('2d');
        let activeCategory = 'all';
        let hoveredCategory = null;
        let hoveredNode = null;

        // 3x3 rotation matrix (gimbal-lock-free, syncs canvas wireframe & DOM nodes)
        let rotMat = [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ];

        function multiplyMat3(a, b) {
          const out = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 3; c++) {
              out[r][c] = a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c];
            }
          }
          return out;
        }

        function applyRotation(yaw, pitch) {
          const cy = Math.cos(yaw), sy = Math.sin(yaw);
          const cx = Math.cos(pitch), sx = Math.sin(pitch);
          const ry = [
            [cy, 0, sy],
            [0, 1, 0],
            [-sy, 0, cy],
          ];
          const rx = [
            [1, 0, 0],
            [0, cx, -sx],
            [0, sx, cx],
          ];
          rotMat = multiplyMat3(rx, multiplyMat3(ry, rotMat));
        }

        function transformVec(x, y, z) {
          return {
            x: rotMat[0][0] * x + rotMat[0][1] * y + rotMat[0][2] * z,
            y: rotMat[1][0] * x + rotMat[1][1] * y + rotMat[1][2] * z,
            z: rotMat[2][0] * x + rotMat[2][1] * y + rotMat[2][2] * z,
          };
        }

        // Initial artistic tilt
        applyRotation(0.35, -0.22);

        // Precompute wireframe rings (latitudes & longitudes) and dotted lattice
        const latRings = [];
        for (let lat = -60; lat <= 60; lat += 30) {
          const phi = (lat * Math.PI) / 180;
          const ring = [];
          const steps = 44;
          for (let s = 0; s <= steps; s++) {
            const theta = (s / steps) * Math.PI * 2;
            ring.push({
              x: Math.cos(phi) * Math.cos(theta),
              y: Math.sin(phi),
              z: Math.cos(phi) * Math.sin(theta),
            });
          }
          latRings.push({ isWarm: lat === 0, pts: ring });
        }

        const lonRings = [];
        for (let i = 0; i < 6; i++) {
          const theta = (i / 6) * Math.PI;
          const ring = [];
          const steps = 44;
          for (let s = 0; s <= steps; s++) {
            const phi = (s / steps) * Math.PI * 2;
            ring.push({
              x: Math.sin(phi) * Math.cos(theta),
              y: Math.cos(phi),
              z: Math.sin(phi) * Math.sin(theta),
            });
          }
          lonRings.push({ isWarm: i === 0, pts: ring });
        }

        // Subtle Fibonacci surface dots
        const latticeDots = [];
        const dotCount = 96;
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < dotCount; i++) {
          const y = 1 - (i / (dotCount - 1)) * 2;
          const r = Math.sqrt(Math.max(0, 1 - y * y));
          const theta = goldenAngle * i;
          latticeDots.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
        }

        // Distribute Mitra's 20 skills evenly on a Fibonacci sphere
        nodesHost.innerHTML = '';
        const skillNodes = SKILL_SPHERE_ITEMS.map((item, idx) => {
          const y = 1 - ((idx + 0.5) / SKILL_SPHERE_ITEMS.length) * 2;
          const r = Math.sqrt(Math.max(0, 1 - y * y));
          const theta = goldenAngle * idx;

          const el = document.createElement('div');
          el.className = 'skill-node';
          el.style.setProperty('--accent', item.accent);
          el.style.setProperty('--accent-soft', item.soft);
          el.style.setProperty('--accent-glow', item.glow);
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
          el.setAttribute('aria-label', `${item.name} — ${item.catName}`);

          el.innerHTML = `
            <div class="skill-tile">${getSphereIconSVG(item.icon)}</div>
            <span class="skill-label">${escapeHtml(item.name)}</span>
          `;

          el.addEventListener('pointerenter', () => {
            hoveredNode = item;
            updateTooltip();
          });
          el.addEventListener('pointerleave', () => {
            if (hoveredNode === item) hoveredNode = null;
            updateTooltip();
          });
          el.addEventListener('focus', () => {
            hoveredNode = item;
            updateTooltip();
          });
          el.addEventListener('blur', () => {
            if (hoveredNode === item) hoveredNode = null;
            updateTooltip();
          });

          nodesHost.appendChild(el);
          return {
            item,
            el,
            x0: Math.cos(theta) * r,
            y0: y,
            z0: Math.sin(theta) * r,
          };
        });

        function updateTooltip() {
          if (!tooltipEl) return;
          if (hoveredNode) {
            tooltipEl.innerHTML = `
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${hoveredNode.accent}; box-shadow:0 0 8px ${hoveredNode.glow};"></span>
              <span class="text-ink font-medium truncate">${escapeHtml(hoveredNode.name)}</span>
              <span class="text-ink/30">·</span>
              <span class="text-[#8C6D5B] truncate">${escapeHtml(hoveredNode.catName)}</span>
            `;
            return;
          }
          const catObj = SKILL_CATEGORIES.find((c) => c.id === (hoveredCategory || activeCategory));
          if (catObj && catObj.id !== 'all') {
            tooltipEl.innerHTML = `
              <span class="w-1.5 h-1.5 rounded-full bg-[#B49482] shrink-0"></span>
              <span class="text-ink truncate">Highlighting: ${escapeHtml(catObj.fullName)}</span>
            `;
          } else {
            tooltipEl.innerHTML = `
              <span class="w-1.5 h-1.5 rounded-full bg-ink/30 shrink-0"></span>
              <span class="truncate">Hover a skill to inspect · Drag to spin globe</span>
            `;
          }
        }

        function renderSphereFilters() {
          filtersHost.innerHTML = SKILL_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return `
              <button
                type="button"
                data-sphere-cat="${cat.id}"
                class="sphere-filter-btn px-2.5 py-1 rounded-full font-mono text-[10.5px] transition cursor-pointer ${
                  isActive
                    ? 'bg-ink text-white shadow-sm'
                    : 'bg-white/60 text-ink-muted hover:bg-white hover:text-ink border border-ink/[0.08]'
                }"
              >
                ${escapeHtml(cat.label)}
              </button>`;
          }).join('');

          filtersHost.querySelectorAll('.sphere-filter-btn').forEach((btn) => {
            const catId = btn.dataset.sphereCat;
            btn.addEventListener('click', () => {
              activeCategory = catId;
              renderSphereFilters();
              updateTooltip();
            });
            btn.addEventListener('pointerenter', () => {
              hoveredCategory = catId;
              updateTooltip();
            });
            btn.addEventListener('pointerleave', () => {
              hoveredCategory = null;
              updateTooltip();
            });
          });
        }
        renderSphereFilters();

        // Canvas Sizing & DPR
        let width = 460;
        let height = 340;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resizeSphere() {
          const rect = stage.getBoundingClientRect();
          if (rect.width < 10 || rect.height < 10) return;
          width = rect.width;
          height = rect.height;
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        window.resizeSkillSphere = resizeSphere;
        window.addEventListener('resize', resizeSphere, { passive: true });
        resizeSphere();

        // Pointer Steering & Manual Drag Controls
        let isDragging = false;
        let lastDragX = 0;
        let lastDragY = 0;
        let velYaw = 0.0042;
        let velPitch = 0.0014;
        let steerYaw = 0.0042;
        let steerPitch = 0.0014;
        let pointerInside = false;

        stage.addEventListener('pointerdown', (e) => {
          isDragging = true;
          lastDragX = e.clientX;
          lastDragY = e.clientY;
          stage.classList.add('is-dragging');
          if (stage.setPointerCapture) {
            try { stage.setPointerCapture(e.pointerId); } catch (_) {}
          }
        });

        stage.addEventListener('pointermove', (e) => {
          const rect = stage.getBoundingClientRect();
          pointerInside = true;
          if (isDragging) {
            const dx = e.clientX - lastDragX;
            const dy = e.clientY - lastDragY;
            lastDragX = e.clientX;
            lastDragY = e.clientY;
            velYaw = dx * 0.0068;
            velPitch = -dy * 0.0068;
            applyRotation(velYaw, velPitch);
          } else if (rect.width > 0 && rect.height > 0) {
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            steerYaw = 0.003 + nx * 0.0085;
            steerPitch = -ny * 0.0065;
          }
        });

        const endDrag = () => {
          if (!isDragging) return;
          isDragging = false;
          stage.classList.remove('is-dragging');
        };
        stage.addEventListener('pointerup', endDrag);
        stage.addEventListener('pointercancel', endDrag);
        stage.addEventListener('pointerleave', () => {
          pointerInside = false;
          endDrag();
        });

        // 60fps Synced Render Loop (auto-pauses when not on About Me tab)
        let frameCount = 0;
        function renderLoop() {
          if (activeTab === 'about' && width > 20 && height > 20) {
            if (!isDragging) {
              const targetYaw = pointerInside ? steerYaw : 0.0042;
              const targetPitch = pointerInside ? steerPitch : 0.0014;
              const slowFactor = hoveredNode ? 0.16 : 1;
              velYaw += (targetYaw * slowFactor - velYaw) * 0.06;
              velPitch += (targetPitch * slowFactor - velPitch) * 0.06;
              applyRotation(velYaw, velPitch);
            }

            // Periodic Gram-Schmidt orthonormalization to prevent float drift
            frameCount++;
            if (frameCount % 300 === 0) {
              const r0 = rotMat[0], r1 = rotMat[1];
              const len0 = Math.hypot(r0[0], r0[1], r0[2]) || 1;
              r0[0] /= len0; r0[1] /= len0; r0[2] /= len0;
              const dot = r0[0] * r1[0] + r0[1] * r1[1] + r0[2] * r1[2];
              r1[0] -= dot * r0[0]; r1[1] -= dot * r0[1]; r1[2] -= dot * r0[2];
              const len1 = Math.hypot(r1[0], r1[1], r1[2]) || 1;
              r1[0] /= len1; r1[1] /= len1; r1[2] /= len1;
              rotMat[2] = [
                r0[1] * r1[2] - r0[2] * r1[1],
                r0[2] * r1[0] - r0[0] * r1[2],
                r0[0] * r1[1] - r0[1] * r1[0],
              ];
            }

            const cx = width * 0.5;
            const cy = height * 0.5;
            const radius = Math.min(width * 0.36, height * 0.38, 168);
            const perspective = radius * 3.1;

            ctx.clearRect(0, 0, width, height);

            // Soft atmospheric halo behind wireframe globe
            const halo = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.15);
            halo.addColorStop(0, 'rgba(255, 252, 248, 0.52)');
            halo.addColorStop(0.62, 'rgba(214, 182, 163, 0.14)');
            halo.addColorStop(1, 'rgba(234, 233, 231, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
            ctx.fill();

            // Draw wireframe latitude & longitude rings
            const drawRings = (rings) => {
              for (let r = 0; r < rings.length; r++) {
                const { isWarm, pts } = rings[r];
                ctx.beginPath();
                for (let i = 0; i < pts.length; i++) {
                  const p = transformVec(pts[i].x, pts[i].y, pts[i].z);
                  const scale = perspective / (perspective - p.z * radius);
                  const sx = cx + p.x * radius * scale;
                  const sy = cy + p.y * radius * scale;
                  if (i === 0) ctx.moveTo(sx, sy);
                  else ctx.lineTo(sx, sy);
                }
                ctx.strokeStyle = isWarm
                  ? 'rgba(180, 148, 130, 0.22)'
                  : 'rgba(20, 19, 21, 0.075)';
                ctx.lineWidth = isWarm ? 1.15 : 0.85;
                ctx.stroke();
              }
            };
            drawRings(latRings);
            drawRings(lonRings);

            // Draw subtle dotted lattice on sphere surface
            for (let i = 0; i < latticeDots.length; i++) {
              const p = transformVec(latticeDots[i].x, latticeDots[i].y, latticeDots[i].z);
              const depth = (p.z + 1) * 0.5;
              const scale = perspective / (perspective - p.z * radius);
              const sx = cx + p.x * radius * scale;
              const sy = cy + p.y * radius * scale;
              ctx.fillStyle = `rgba(20, 19, 21, ${(0.05 + depth * 0.14).toFixed(3)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, 0.9 + depth * 0.9, 0, Math.PI * 2);
              ctx.fill();
            }

            // Project & style all 20 orbiting skill nodes
            const effectiveCat = hoveredCategory || activeCategory;
            for (let i = 0; i < skillNodes.length; i++) {
              const n = skillNodes[i];
              const p = transformVec(n.x0, n.y0, n.z0);
              const depth = (p.z + 1) * 0.5; // 0 = back, 1 = front
              const projScale = perspective / (perspective - p.z * radius);
              const sx = cx + p.x * radius * projScale;
              const sy = cy + p.y * radius * projScale;

              const isMatch = effectiveCat !== 'all' && n.item.cat === effectiveCat;
              const isDimmed = effectiveCat !== 'all' && n.item.cat !== effectiveCat;
              const isSelfHovered = hoveredNode === n.item;

              const nodeScale = 0.64 + depth * 0.44 + (isMatch ? 0.08 : 0);
              let opacity = 0.24 + Math.pow(depth, 1.35) * 0.76;
              if (isDimmed && !isSelfHovered) opacity *= 0.34;
              if (isMatch || isSelfHovered) opacity = Math.max(opacity, 0.95);

              n.el.classList.toggle('is-highlighted', isMatch);
              n.el.classList.toggle('is-dimmed', isDimmed && !isSelfHovered);
              n.el.style.zIndex = isSelfHovered ? 50 : Math.round(depth * 30) + (isMatch ? 12 : 2);
              n.el.style.opacity = Math.min(1, opacity).toFixed(3);
              n.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${nodeScale.toFixed(3)})`;
            }
          }

          requestAnimationFrame(renderLoop);
        }

        requestAnimationFrame(renderLoop);
      }

      function renderAboutTab() {
        const bioEl = document.getElementById('about-bio');
        if (bioEl) {
          bioEl.innerHTML = PORTFOLIO_DATA.profile.bio
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('');
        }

        const eduEl = document.getElementById('about-education');
        if (eduEl) {
          eduEl.innerHTML = PORTFOLIO_DATA.education
            .map(
              (edu) => `
              <div class="glass-surface glow-card track-glow rounded-2xl p-4">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <h3 class="font-display font-semibold text-sm text-ink">${escapeHtml(edu.degree)}</h3>
                    <p class="text-xs text-ink-muted mt-0.5">${escapeHtml(edu.school)}</p>
                  </div>
                  <span class="font-mono text-[10.5px] px-2 py-0.5 rounded-full bg-white/80 border border-ink/10 text-ink-muted shrink-0">${escapeHtml(edu.years)}</span>
                </div>
                <p class="text-[11.5px] text-ink-muted mt-2 leading-snug">
                  <strong class="text-ink font-medium">Thesis:</strong> ${escapeHtml(edu.thesis)}
                </p>
                <span class="inline-block mt-2 font-mono text-[10.5px] text-[#8C6D5B]">${escapeHtml(edu.gpa)}</span>
              </div>`
            )
            .join('');
        }

        initSkillSphere();

        const coursesEl = document.getElementById('courses-strip');
        if (coursesEl) {
          coursesEl.innerHTML = PORTFOLIO_DATA.courses
            .map(
              (c) => `
              <div class="px-3 py-2 rounded-xl bg-white/65 border border-ink/[0.07]">
                <p class="text-[11.5px] font-medium text-ink leading-snug">${escapeHtml(c.title)}</p>
                <p class="font-mono text-[10px] text-ink-soft mt-0.5">${escapeHtml(c.provider)}</p>
              </div>`
            )
            .join('');
        }
      }

      /* ======================================================================
         TAB 1: AI CHATBOT ENGINE (LOCAL KNOWLEDGE BASE + CLICKABLE REFERENCES)
         ====================================================================== */
      function generateSmartReply(userText) {
        const q = userText.toLowerCase();

        // Analytics Monorepo project queries
        if (/(analytics[- ]monorepo|(?:ai|agentic) data analyst|sqlglot|fts5|chart\.js|text[- ]to[- ]sql|analytics (?:demo|project|repo)|data analyst (?:demo|project|repo))/.test(q)) {
          return {
            text:
              'Analytics Monorepo is Mitra’s independent AI data analyst: a three-service FastAPI and Chart.js application with Gemini ReAct tool calling, workspace-scoped SQLGlot-validated SQLite queries, local FTS5/BM25 RAG, deterministic chart generation and numeric grounding verification. It supports English and Persian questions, CSV/Excel and document uploads, execution traces, and offline pytest checks in GitHub Actions.',
            refs: [
              { label: 'View Analytics Monorepo →', projectId: 'analytics-monorepo-demo' },
            ],
          };
        }

        // Contact queries
        if (/(contact|email|phone|reach|hire|linkedin|location|shiraz)/.test(q) || (/github/.test(q) && !/(project|repo|open.source|portfolio)/.test(q))) {
          return {
            text:
              'You can reach Mitra directly at mitrasafarinejad@gmail.com (based in Shiraz, Iran), or send a quick message on the Contact page. She is also active on LinkedIn and GitHub.',
            refs: [
              { label: 'Contact Page →', tab: 'contact' },
              { label: 'Copy Email', action: 'copyEmail' },
              { label: 'Open CV ↗', action: 'openCV' },
            ],
          };
        }

        // Blog / Articles / Writing queries
        if (/(blog|article|post|write|writing|notes|read)/.test(q)) {
          return {
            text:
              'Mitra writes technical field notes covering production AI engineering—including evaluating ReAct agents with DeepEval & pytest, building workspace-scoped RAG with Qdrant & FastAPI, and accelerating PyTorch vision models with TensorRT.',
            refs: [
              { label: 'Read Technical Blog →', tab: 'blog' },
            ],
          };
        }

        // Raadco / Agentic / RAG / DeepEval / Qdrant queries
        if (/(raadco|agent|react|rag|qdrant|deepeval|pytest|eval|fastapi|mongodb|analytics)/.test(q)) {
          return {
            text:
              'At Raadco (2026 – Present), Mitra architects an LLM-powered analytics platform using Python & FastAPI. She designs specialized ReAct and tool-using agents with self-correction workflows, implements RAG with Qdrant vector search and MongoDB, and builds automated regression suites with DeepEval and pytest inside Docker Compose.',
            refs: [
              { label: 'Raadco Case Study →', tab: 'experience', companyId: 'raadco' },
              { label: 'DocuMind RAG Repo →', tab: 'projects' },
            ],
          };
        }

        // Computer Vision / YOLO / TensorRT / Thesis / AIEX queries
        if (/(vision|cv|yolo|pytorch|tensorflow|tensorrt|re-id|reid|thesis|khatam|aiex|segmentation|detection|camera)/.test(q)) {
          return {
            text:
              'Mitra has deep roots in Computer Vision: her M.Sc. thesis at Khatam University (GPA 3.68/4.0) focused on Person Re-identification in Surveillance Cameras. At AIEX (2021–2023), she built classification, YOLO object detection, and segmentation pipelines in PyTorch & TensorFlow, and also completed TensorRT deployment optimization training.',
            refs: [
              { label: 'AIEX Experience →', tab: 'experience', companyId: 'aiex' },
              { label: 'Education & Thesis →', tab: 'about' },
              { label: 'Vision Benchmark →', tab: 'projects' },
            ],
          };
        }

        // Houshyar24 / Prompt Engineering queries
        if (/(houshyar|prompt|automation|pipeline)/.test(q)) {
          return {
            text:
              'At Houshyar24 (2023 – 2026), Mitra worked as an AI Developer & Prompt Engineer, designing domain-aligned prompt strategies, custom LLM automation pipelines, and systematic validation & debugging workflows for production systems.',
            refs: [
              { label: 'Houshyar24 Case Study →', tab: 'experience', companyId: 'houshyar24' },
            ],
          };
        }

        // Shine Tech / Research / RL queries
        if (/(shine|research|reinforcement|rl|paper)/.test(q)) {
          return {
            text:
              'At Shine Tech (2020 – 2021), Mitra served as a Machine Learning Research Engineer focusing on image processing and reinforcement learning—translating academic papers into optimized, scalable applied prototypes.',
            refs: [
              { label: 'Shine Tech Experience →', tab: 'experience', companyId: 'shinetech' },
            ],
          };
        }

        // General Experience queries
        if (/(experience|work|career|job|company|companies|history|resume|cv)/.test(q)) {
          return {
            text:
              'Mitra has 6+ years of applied AI experience across 4 roles: AI Engineer (LLM & Agentic Systems) at Raadco (2026–Present), AI Developer & Prompt Engineer at Houshyar24 (2023–2026), Computer Vision Engineer at AIEX (2021–2023), and ML Research Engineer at Shine Tech (2020–2021).',
            refs: [
              { label: 'Raadco (Current) →', tab: 'experience', companyId: 'raadco' },
              { label: 'Houshyar24 →', tab: 'experience', companyId: 'houshyar24' },
              { label: 'AIEX (CV) →', tab: 'experience', companyId: 'aiex' },
            ],
          };
        }

        // Skills / Tech Stack queries
        if (/(skill|stack|tech|tool|python|docker|mlops|framework)/.test(q)) {
          return {
            text:
              'Her core stack spans four pillars: LLM & Agents (LLMs, ReAct, Tool Calling, RAG, Prompt Engineering), Backend & Data (Python, FastAPI, Qdrant, MongoDB), Evaluation & MLOps (DeepEval, pytest, Docker, TensorRT), and Computer Vision (PyTorch, TensorFlow, YOLO, scikit-learn).',
            refs: [
              { label: 'Interactive 3D Skill Globe →', tab: 'about' },
              { label: 'View Projects →', tab: 'projects' },
            ],
          };
        }

        // Personal Projects / GitHub queries
        if (/(project|github|repo|documind|open-source|open source|portfolio)/.test(q)) {
          return {
            text:
              'Mitra showcases Analytics Monorepo (a Gemini ReAct AI data analyst with SQLGlot safety, SQLite FTS5 RAG, and interactive charts) and DocuMind (a Gemini-powered RAG assistant) on GitHub, alongside upcoming projects.',
            refs: [
              { label: 'Personal Projects →', tab: 'projects' },
            ],
          };
        }

        // About / Background / Default
        return {
          text:
            'Mitra Safarinejadian is an AI Engineer with 6+ years of experience bridging applied Computer Vision research (M.Sc. in AI, Khatam University) and production LLM, RAG, and Agentic systems. Ask about her work at Raadco, her tech stack, her CV background, or her GitHub projects!',
          refs: [
            { label: 'About Me →', tab: 'about' },
            { label: 'Work Experience →', tab: 'experience', companyId: 'raadco' },
            { label: 'Personal Projects →', tab: 'projects' },
          ],
        };
      }

      function appendChatMessage(role, text, refs = []) {
        const container = document.getElementById('chat-messages');
        const emptyState = document.getElementById('chat-empty-state');
        if (!container) return;

        if (emptyState) emptyState.classList.add('hidden');

        const wrapper = document.createElement('div');
        wrapper.className = role === 'user' ? 'flex justify-end' : 'flex justify-start';

        const bubble = document.createElement('div');
        if (role === 'user') {
          bubble.className =
            'max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 bg-ink text-[#F8F8F9] text-[13.5px] leading-relaxed shadow-sm';
          bubble.textContent = text;
        } else {
          bubble.className =
            'max-w-[90%] rounded-2xl rounded-bl-md px-4 py-3 bg-white/85 border border-ink/[0.08] text-ink text-[13.5px] leading-relaxed shadow-sm space-y-2.5';

          const p = document.createElement('p');
          p.textContent = text;
          bubble.appendChild(p);

          if (refs && refs.length) {
            const refRow = document.createElement('div');
            refRow.className = 'flex flex-wrap gap-1.5 pt-1';
            refs.forEach((ref) => {
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className =
                'px-2.5 py-1 rounded-full bg-ink/[0.05] hover:bg-ink hover:text-white text-[11px] font-mono text-ink transition cursor-pointer';
              btn.textContent = ref.label;
              btn.addEventListener('click', () => {
                if (ref.action === 'copyEmail') copyEmail();
                else if (ref.action === 'openCV') openModal('cv-modal');
                else if (ref.projectId) {
                  window.switchTab('projects');
                  openProjectModal(ref.projectId);
                } else if (ref.tab) window.switchTab(ref.tab, ref.companyId || null);
              });
              refRow.appendChild(btn);
            });
            bubble.appendChild(refRow);
          }
        }

        wrapper.appendChild(bubble);
        container.appendChild(wrapper);
        container.scrollTop = container.scrollHeight;
      }

      function showTypingIndicator() {
        const container = document.getElementById('chat-messages');
        if (!container) return null;
        const el = document.createElement('div');
        el.id = 'chat-typing-indicator';
        el.className = 'flex justify-start';
        el.innerHTML = `
          <div class="rounded-2xl rounded-bl-md px-4 py-3 bg-white/80 border border-ink/[0.08] flex items-center gap-1.5">
            <span class="typing-dot w-1.5 h-1.5 rounded-full bg-ink/50"></span>
            <span class="typing-dot w-1.5 h-1.5 rounded-full bg-ink/50"></span>
            <span class="typing-dot w-1.5 h-1.5 rounded-full bg-ink/50"></span>
          </div>`;
        container.appendChild(el);
        container.scrollTop = container.scrollHeight;
        return el;
      }

      function handleChatSubmit(rawQuery) {
        const query = String(rawQuery || '').trim();
        if (!query || isChatLoading) return;

        isChatLoading = true;
        chatHistory.push({ role: 'user', text: query });
        appendChatMessage('user', query);

        const typingEl = showTypingIndicator();
        setTimeout(() => {
          typingEl?.remove();
          const reply = generateSmartReply(query);
          chatHistory.push({ role: 'assistant', text: reply.text });
          appendChatMessage('assistant', reply.text, reply.refs);
          isChatLoading = false;
        }, 420);
      }

      function initChatbot() {
        const promptsHost = document.getElementById('suggested-prompts');
        const form = document.getElementById('chat-form');
        const input = document.getElementById('chat-input');

        if (promptsHost) {
          promptsHost.innerHTML = PORTFOLIO_DATA.suggestedPrompts
            .map(
              (item, idx) => `
              <button
                type="button"
                data-prompt-idx="${idx}"
                class="glow-pill track-glow px-3.5 py-1.5 rounded-full bg-white/75 hover:bg-white border border-ink/[0.09] text-xs font-medium text-ink-muted hover:text-ink transition cursor-pointer"
              >
                ${escapeHtml(item.label)}
              </button>`
            )
            .join('');

          promptsHost.querySelectorAll('[data-prompt-idx]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const promptObj = PORTFOLIO_DATA.suggestedPrompts[Number(btn.dataset.promptIdx)];
              if (promptObj) handleChatSubmit(promptObj.query);
            });
          });
        }

        form?.addEventListener('submit', (e) => {
          e.preventDefault();
          if (!input) return;
          const val = input.value.trim();
          if (!val) return;
          input.value = '';
          handleChatSubmit(val);
        });
      }

      /* ======================================================================
         TAB 3: EXPERIENCE (MASTER-DETAIL CASE STUDY VIEW)
         ====================================================================== */
      function selectCompany(companyId) {
        if (!PORTFOLIO_DATA.experience.some((c) => c.id === companyId)) return;
        selectedCompanyId = companyId;
        renderExperienceSelector();
        renderExperienceDetail();
      }

      function renderExperienceSelector() {
        const host = document.getElementById('experience-selector');
        if (!host) return;

        host.innerHTML = PORTFOLIO_DATA.experience
          .map((exp) => {
            const isSelected = exp.id === selectedCompanyId;
            return `
              <button
                type="button"
                data-company-id="${exp.id}"
                class="w-full text-left rounded-2xl p-4 transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-ink text-white border-ink shadow-lg'
                    : 'glass-surface glow-card track-glow text-ink hover:bg-white/85'
                }"
              >
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span class="font-display font-semibold text-base">${escapeHtml(exp.company)}</span>
                  <span class="font-mono text-[10.5px] ${isSelected ? 'text-[#D6B6A3]' : 'text-ink-soft'}">${escapeHtml(exp.period)}</span>
                </div>
                <p class="text-xs ${isSelected ? 'text-white/80' : 'text-ink-muted'} truncate">${escapeHtml(exp.role)}</p>
                <p class="font-mono text-[10px] mt-1 ${isSelected ? 'text-white/55' : 'text-ink-soft'}">${escapeHtml(exp.location)}</p>
              </button>`;
          })
          .join('');

        host.querySelectorAll('[data-company-id]').forEach((btn) => {
          btn.addEventListener('click', () => selectCompany(btn.dataset.companyId));
        });
      }

      function renderExperienceDetail() {
        const host = document.getElementById('experience-detail');
        if (!host) return;

        const exp =
          PORTFOLIO_DATA.experience.find((c) => c.id === selectedCompanyId) ||
          PORTFOLIO_DATA.experience[0];

        const bulletsHtml = exp.achievements
          .map(
            (item) =>
              `<li class="flex gap-2.5"><span class="text-[#B49482] mt-0.5 shrink-0">•</span><span>${escapeHtml(item)}</span></li>`
          )
          .join('');

        const stackHtml = exp.techStack
          .map(
            (tag) =>
              `<span class="px-2.5 py-1 rounded-full bg-white/75 border border-ink/[0.09] font-mono text-[11px] text-ink">${escapeHtml(tag)}</span>`
          )
          .join('');

        host.innerHTML = `
          <div class="space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <span class="inline-block font-mono text-[10.5px] uppercase tracking-widest text-[#8C6D5B] mb-1">${escapeHtml(exp.badge)}</span>
                <h3 class="font-display font-semibold text-xl sm:text-2xl text-ink leading-tight">${escapeHtml(exp.role)}</h3>
                <p class="text-sm text-ink-muted mt-0.5">${escapeHtml(exp.company)} · ${escapeHtml(exp.location)}</p>
              </div>
              <span class="self-start px-3 py-1 rounded-full bg-ink text-white font-mono text-[11px] shrink-0">${escapeHtml(exp.period)}</span>
            </div>

            <div class="rounded-2xl bg-white/55 border border-ink/[0.07] px-3 py-2 overflow-hidden">
              ${getDiagramSVG(exp.visualType)}
            </div>

            <p class="text-[13.5px] text-ink leading-relaxed font-medium">${escapeHtml(exp.summary)}</p>

            <ul class="space-y-2 text-[13px] text-ink-muted leading-relaxed">
              ${bulletsHtml}
            </ul>
          </div>

          <div class="mt-5 pt-4 border-t border-ink/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex flex-wrap gap-1.5">${stackHtml}</div>
            <button
              type="button"
              onclick="switchTab('projects')"
              class="frosted-btn px-3.5 py-1.5 text-[11.5px] font-mono shrink-0 cursor-pointer"
            >
              <span>Open-Source Samples →</span>
            </button>
          </div>
        `;
      }

      /* ======================================================================
         TAB 4: PERSONAL PROJECTS (FILTERABLE GRID + CASE STUDY MODAL)
         ====================================================================== */
      function renderProjectFilters() {
        const host = document.getElementById('project-filters');
        if (!host) return;

        const categories = ['All', 'LLM & Agents', 'Computer Vision'];
        host.innerHTML = categories
          .map((cat) => {
            const isActive = cat === activeProjectFilter;
            return `
              <button
                type="button"
                data-project-filter="${cat}"
                class="glow-pill track-glow px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  isActive ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }"
              >
                ${escapeHtml(cat)}
              </button>`;
          })
          .join('');

        host.querySelectorAll('[data-project-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeProjectFilter = btn.dataset.projectFilter;
            renderProjectFilters();
            renderProjectsGrid();
          });
        });
      }

      function renderProjectsGrid() {
        const grid = document.getElementById('projects-grid');
        if (!grid) return;

        const list =
          activeProjectFilter === 'All'
            ? PORTFOLIO_DATA.projects
            : PORTFOLIO_DATA.projects.filter((p) => p.category === activeProjectFilter);

        grid.innerHTML = list
          .map((proj) => {
            const isLive = proj.status === 'Live on GitHub';
            const statusClasses = isLive
              ? 'bg-emerald-500/12 text-emerald-800 border border-emerald-600/20'
              : 'bg-[#D6B6A3]/30 text-[#7A5947] border border-[#B49482]/30';

            const tagsHtml = proj.tags
              .slice(0, 4)
              .map(
                (t) =>
                  `<span class="px-2.5 py-0.5 rounded-full bg-white/75 border border-ink/[0.08] font-mono text-[10.5px] text-ink">${escapeHtml(t)}</span>`
              )
              .join('');

            return `
              <article
                data-project-id="${proj.id}"
                tabindex="0"
                role="button"
                class="glass-surface glow-card track-glow rounded-3xl p-5 flex flex-col justify-between cursor-pointer group"
              >
                <div class="space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-[10.5px] uppercase tracking-wider text-[#8C6D5B]">${escapeHtml(proj.category)}</span>
                    <span class="font-mono text-[10px] px-2 py-0.5 rounded-full ${statusClasses}">${escapeHtml(proj.status)}</span>
                  </div>

                  <h3 class="font-display font-semibold text-lg text-ink leading-snug group-hover:translate-x-0.5 transition-transform">
                    ${escapeHtml(proj.title)}
                  </h3>

                  <div class="rounded-2xl bg-white/55 border border-ink/[0.06] px-2 py-1.5 overflow-hidden">
                    ${getDiagramSVG(proj.visualType)}
                  </div>

                  <p class="text-[13px] text-ink-muted leading-relaxed">
                    ${escapeHtml(proj.summary)}
                  </p>
                </div>

                <div class="mt-4 pt-3 border-t border-ink/[0.06] flex items-center justify-between gap-2">
                  <div class="flex flex-wrap gap-1.5">${tagsHtml}</div>
                  <span class="w-7 h-7 rounded-full bg-ink/5 group-hover:bg-ink group-hover:text-white flex items-center justify-center text-xs transition shrink-0">→</span>
                </div>
              </article>`;
          })
          .join('');

        grid.querySelectorAll('[data-project-id]').forEach((card) => {
          const openFn = () => openProjectModal(card.dataset.projectId);
          card.addEventListener('click', openFn);
          card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFn();
            }
          });
        });
      }

      function openProjectModal(projectId) {
        const proj = PORTFOLIO_DATA.projects.find((p) => p.id === projectId);
        if (!proj) return;

        document.getElementById('pm-category').textContent = proj.category;
        const statusEl = document.getElementById('pm-status');
        statusEl.textContent = proj.status;
        statusEl.className =
          proj.status === 'Live on GitHub'
            ? 'font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800'
            : 'font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#D6B6A3]/35 text-[#7A5947]';

        document.getElementById('pm-title').textContent = proj.title;
        document.getElementById('pm-problem').textContent = proj.problem;
        document.getElementById('pm-architecture').textContent = proj.architecture;
        document.getElementById('pm-tradeoffs').textContent = proj.tradeoffs;

        const mediaSlot = document.getElementById('pm-media-slot');
        if (proj.mediaUrl) {
          mediaSlot.innerHTML = `<img src="${escapeHtml(proj.mediaUrl)}" alt="${escapeHtml(proj.title)} demo" class="w-full max-h-60 object-contain rounded-xl" />`;
        } else {
          mediaSlot.innerHTML = `
            ${getDiagramSVG(proj.visualType)}
            <span class="font-mono text-[10.5px] text-ink-soft mt-2">Architecture Diagram · Demo GIF / Video slot ready</span>`;
        }

        document.getElementById('pm-tags').innerHTML = proj.tags
          .map(
            (t) =>
              `<span class="px-3 py-1 rounded-full bg-white border border-ink/10 font-mono text-xs text-ink">${escapeHtml(t)}</span>`
          )
          .join('');

        const actionsEl = document.getElementById('pm-actions');
        let actionsHtml = '';
        if (proj.githubUrl) {
          actionsHtml += `
            <a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="obsidian-btn track-glow px-5 py-2.5 text-xs font-medium">
              <span>View on GitHub ↗</span>
            </a>`;
        }
        if (proj.demoUrl) {
          actionsHtml += `
            <a href="${escapeHtml(proj.demoUrl)}" target="_blank" rel="noopener noreferrer" class="frosted-btn px-5 py-2.5 text-xs font-medium">
              <span>Live Demo ↗</span>
            </a>`;
        }
        if (!actionsHtml) {
          actionsHtml = `<span class="font-mono text-xs text-ink-soft">Repository currently in active development — coming soon to GitHub.</span>`;
        }
        actionsEl.innerHTML = actionsHtml;

        openModal('project-modal');
      }

      /* ======================================================================
         TAB 5: TECHNICAL BLOG (TOPIC FILTERS + ARTICLE READER MODAL)
         ====================================================================== */
      function renderBlogFilters() {
        const host = document.getElementById('blog-filters');
        if (!host) return;

        const tags = ['All', '#AgenticAI', '#RAG', '#ComputerVision'];
        host.innerHTML = tags
          .map((tag) => {
            const isActive = tag === activeBlogFilter;
            return `
              <button
                type="button"
                data-blog-filter="${tag}"
                class="glow-pill track-glow px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  isActive ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }"
              >
                ${escapeHtml(tag)}
              </button>`;
          })
          .join('');

        host.querySelectorAll('[data-blog-filter]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeBlogFilter = btn.dataset.blogFilter;
            renderBlogFilters();
            renderBlogList();
          });
        });
      }

      function renderBlogList() {
        const listEl = document.getElementById('blog-list');
        if (!listEl) return;

        const filtered =
          activeBlogFilter === 'All'
            ? PORTFOLIO_DATA.blog
            : PORTFOLIO_DATA.blog.filter((a) => a.tag === activeBlogFilter);

        listEl.innerHTML = filtered
          .map(
            (art) => `
            <article
              data-article-id="${art.id}"
              tabindex="0"
              role="button"
              class="article-row px-6 sm:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/55 cursor-pointer group"
            >
              <div class="space-y-1.5 max-w-2xl">
                <div class="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-soft">
                  <span class="px-2.5 py-0.5 rounded-full bg-ink/[0.06] text-ink font-medium">${escapeHtml(art.tag)}</span>
                  <span>${escapeHtml(art.date)}</span>
                  <span>·</span>
                  <span>${escapeHtml(art.readTime)}</span>
                </div>
                <h3 class="font-display font-semibold text-lg sm:text-xl text-ink group-hover:translate-x-1 transition-transform leading-snug">
                  ${escapeHtml(art.title)}
                </h3>
                <p class="text-[13px] text-ink-muted leading-relaxed">
                  ${escapeHtml(art.excerpt)}
                </p>
              </div>
              <span class="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted group-hover:text-ink shrink-0 self-start sm:self-center">
                <span>Read Article</span>
                <span class="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </article>`
          )
          .join('');

        listEl.querySelectorAll('[data-article-id]').forEach((row) => {
          const openFn = () => openArticleModal(row.dataset.articleId);
          row.addEventListener('click', openFn);
          row.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFn();
            }
          });
        });
      }

      function openArticleModal(articleId) {
        const art = PORTFOLIO_DATA.blog.find((a) => a.id === articleId);
        if (!art) return;

        document.getElementById('am-tag').textContent = art.tag;
        document.getElementById('am-date').textContent = art.date;
        document.getElementById('am-readtime').textContent = art.readTime;
        document.getElementById('am-title').textContent = art.title;

        const bodyEl = document.getElementById('am-body');
        let html = art.paragraphs
          .map((p) => `<p class="text-ink-muted leading-7">${escapeHtml(p)}</p>`)
          .join('');

        if (art.code && art.code.trim()) {
          html += `
            <div class="mt-5 rounded-2xl bg-[#161518] text-[#EAEAEB] p-5 overflow-x-auto border border-ink/15">
              <div class="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                <span class="font-mono text-[10.5px] uppercase tracking-widest text-white/50">Python · Reference Snippet</span>
                <span class="flex gap-1.5"><i class="w-2 h-2 rounded-full bg-white/20 block"></i><i class="w-2 h-2 rounded-full bg-white/20 block"></i></span>
              </div>
              <pre class="font-mono text-xs leading-relaxed text-[#E6E5EA]"><code>${escapeHtml(art.code)}</code></pre>
            </div>`;
        }

        bodyEl.innerHTML = html;
        openModal('article-modal');
      }

      /* ======================================================================
         PRINTABLE CV RENDERER & MODAL HELPERS
         ====================================================================== */
      function renderPrintableCV() {
        const listEl = document.getElementById('cv-experience-list');
        if (!listEl) return;

        listEl.innerHTML = PORTFOLIO_DATA.experience
          .map(
            (exp) => `
            <div>
              <div class="flex flex-wrap justify-between gap-2 font-medium text-ink">
                <span>${escapeHtml(exp.role)} — ${escapeHtml(exp.company)} (${escapeHtml(exp.location)})</span>
                <span class="font-mono text-xs text-ink-muted">${escapeHtml(exp.period)}</span>
              </div>
              <p class="text-xs text-ink-muted mt-1 leading-relaxed">${escapeHtml(exp.summary)}</p>
            </div>`
          )
          .join('');
      }

      function openModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('open');
      }

      function closeModal(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('open');
      }

      function closeAllModals() {
        document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
      }

      /* ======================================================================
         COMMAND PALETTE (⌘K / Ctrl+K) & POINTER-TRACKING OPTICAL RIM GLOW
         ====================================================================== */
      let cmdSelectedIndex = 0;
      let currentCmdItems = [];

      function getCommandItems() {
        const base = [
          { label: '01 · Chatbot — Ask Mitra’s AI', hint: 'Tab', action: () => window.switchTab('chatbot') },
          { label: '02 · About Me & 3D Skill Globe', hint: 'Tab', action: () => window.switchTab('about') },
          { label: '03 · Work Experience Case Studies', hint: 'Tab', action: () => window.switchTab('experience') },
          { label: '04 · Personal Projects', hint: 'Tab', action: () => window.switchTab('projects') },
          { label: '05 · Technical Blog & Field Notes', hint: 'Tab', action: () => window.switchTab('blog') },
          { label: '06 · Contact Mitra', hint: 'Tab', action: () => window.switchTab('contact') },
          { label: 'Copy Email (mitrasafarinejad@gmail.com)', hint: 'Clipboard', action: () => copyEmail() },
          { label: 'Preview / Print Structured CV', hint: 'PDF', action: () => openModal('cv-modal') },
        ];

        const expItems = PORTFOLIO_DATA.experience.map((e) => ({
          label: `${e.company} — ${e.role}`,
          hint: e.period,
          action: () => window.switchTab('experience', e.id),
        }));

        const projItems = PORTFOLIO_DATA.projects.map((p) => ({
          label: p.title,
          hint: p.category,
          action: () => {
            window.switchTab('projects');
            openProjectModal(p.id);
          },
        }));

        const blogItems = PORTFOLIO_DATA.blog.map((a) => ({
          label: a.title,
          hint: a.tag,
          action: () => {
            window.switchTab('blog');
            openArticleModal(a.id);
          },
        }));

        return [...base, ...expItems, ...projItems, ...blogItems];
      }

      function renderCommandResults(query = '') {
        const resultsEl = document.getElementById('cmd-results');
        if (!resultsEl) return;

        const q = query.trim().toLowerCase();
        const all = getCommandItems();
        currentCmdItems = q
          ? all.filter((i) => i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q))
          : all;

        cmdSelectedIndex = 0;

        if (!currentCmdItems.length) {
          resultsEl.innerHTML = `<p class="px-3 py-6 text-center text-xs font-mono text-ink-soft">No matching commands.</p>`;
          return;
        }

        resultsEl.innerHTML = currentCmdItems
          .map(
            (item, idx) => `
            <button
              type="button"
              data-cmd-idx="${idx}"
              class="cmd-item w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-sm transition cursor-pointer ${
                idx === cmdSelectedIndex ? 'bg-ink text-white' : 'text-ink hover:bg-ink/[0.06]'
              }"
            >
              <span class="truncate">${escapeHtml(item.label)}</span>
              <span class="font-mono text-[10.5px] shrink-0 ${
                idx === cmdSelectedIndex ? 'text-white/70' : 'text-ink-soft'
              }">${escapeHtml(item.hint)}</span>
            </button>`
          )
          .join('');

        resultsEl.querySelectorAll('.cmd-item').forEach((btn) => {
          btn.addEventListener('click', () => executeCommand(Number(btn.dataset.cmdIdx)));
        });
      }

      function updateCmdHighlight() {
        const items = document.querySelectorAll('#cmd-results .cmd-item');
        items.forEach((el, idx) => {
          const active = idx === cmdSelectedIndex;
          el.classList.toggle('bg-ink', active);
          el.classList.toggle('text-white', active);
          el.classList.toggle('text-ink', !active);
          const hintSpan = el.querySelector('span:last-child');
          if (hintSpan) {
            hintSpan.classList.toggle('text-white/70', active);
            hintSpan.classList.toggle('text-ink-soft', !active);
          }
          if (active) el.scrollIntoView({ block: 'nearest' });
        });
      }

      function executeCommand(idx) {
        const chosen = currentCmdItems[idx];
        closeModal('cmd-modal');
        if (chosen && typeof chosen.action === 'function') {
          setTimeout(() => chosen.action(), 60);
        }
      }

      window.openCommandPalette = function () {
        const input = document.getElementById('cmd-input');
        openModal('cmd-modal');
        if (input) {
          input.value = '';
          renderCommandResults('');
          setTimeout(() => input.focus(), 60);
        }
      };

      function attachGlowTrackers() {
        document.addEventListener(
          'pointermove',
          (e) => {
            const targets = document.querySelectorAll('.track-glow');
            for (let i = 0; i < targets.length; i++) {
              const el = targets[i];
              const rect = el.getBoundingClientRect();
              el.style.setProperty('--gx', `${(e.clientX - rect.left).toFixed(1)}px`);
              el.style.setProperty('--gy', `${(e.clientY - rect.top).toFixed(1)}px`);
            }
          },
          { passive: true }
        );
      }

      /* ======================================================================
         EVENT WIRING & BOOTSTRAP
         ====================================================================== */
      function bindUIEvents() {
        // Tab buttons (desktop & mobile)
        document.querySelectorAll('[data-tab-btn]').forEach((btn) => {
          btn.addEventListener('click', () => window.switchTab(btn.dataset.tabBtn));
        });

        // Mobile drawer toggle
        const mobileToggle = document.getElementById('mobile-menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        mobileToggle?.addEventListener('click', () => mobileMenu?.classList.toggle('hidden'));

        // Modal triggers
        document.getElementById('open-cv-btn')?.addEventListener('click', () => openModal('cv-modal'));
        document.getElementById('contact-page-cv-btn')?.addEventListener('click', () => openModal('cv-modal'));
        document.getElementById('open-cmd-btn')?.addEventListener('click', window.openCommandPalette);
        document.getElementById('copy-email-btn')?.addEventListener('click', copyEmail);
        document.getElementById('contact-page-copy-email')?.addEventListener('click', copyEmail);

        // Contact Page Quick Message Form (inline feedback + toast, no alert())
        document.getElementById('contact-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = document.getElementById('cf-name')?.value.trim() || 'there';
          const statusEl = document.getElementById('contact-form-status');
          if (statusEl) {
            statusEl.textContent = `Message ready for Mitra — thank you, ${name}!`;
            statusEl.classList.remove('text-ink-muted');
            statusEl.classList.add('text-[#8C6D5B]');
          }
          e.target.reset();
          showToast('Message sent — Mitra will reply shortly');
        });

        // Close modals
        document.querySelectorAll('[data-close-modal]').forEach((btn) => {
          btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        });
        document.querySelectorAll('.modal-backdrop').forEach((bd) => {
          bd.addEventListener('click', (e) => {
            if (e.target === bd) closeModal(bd.id);
          });
        });

        // Command palette search & keys
        const cmdInput = document.getElementById('cmd-input');
        cmdInput?.addEventListener('input', (e) => renderCommandResults(e.target.value));
        cmdInput?.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex + 1) % Math.max(1, currentCmdItems.length);
            updateCmdHighlight();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            cmdSelectedIndex = (cmdSelectedIndex - 1 + currentCmdItems.length) % Math.max(1, currentCmdItems.length);
            updateCmdHighlight();
          } else if (e.key === 'Enter' && currentCmdItems.length) {
            e.preventDefault();
            executeCommand(cmdSelectedIndex);
          }
        });

        // Global shortcuts: ⌘K / Ctrl+K & Escape
        document.addEventListener('keydown', (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            const cmdModal = document.getElementById('cmd-modal');
            if (cmdModal?.classList.contains('open')) closeModal('cmd-modal');
            else window.openCommandPalette();
          } else if (e.key === 'Escape') {
            closeAllModals();
          }
        });
      }

      window.addEventListener('DOMContentLoaded', () => {
        initChatbot();
        renderAboutTab();
        renderExperienceSelector();
        renderExperienceDetail();
        renderProjectFilters();
        renderProjectsGrid();
        renderBlogFilters();
        renderBlogList();
        renderPrintableCV();
        attachGlowTrackers();
        initVortexEngine();
        bindUIEvents();

        // Start on Chatbot tab
        window.switchTab('chatbot');
      });
    })();