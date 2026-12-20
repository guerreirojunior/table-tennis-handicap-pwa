(() => {
  const RULES = [
    { id: "no-smash", title: "Sem smash", desc: "O jogador mais forte não pode dar smash (batida de cima para baixo para matar o ponto).", tag: "muito útil", levels: [2, 3] },
    { id: "weak-hand", title: "Mão não dominante", desc: "O jogador mais forte joga com a mão que não é a dominante.", tag: "grande diferença", levels: [3] },
    { id: "only-push", title: "Só toque/devolução", desc: "O jogador mais forte não pode atacar: só devolver a bola com controle (sem bater forte).", tag: "grande diferença", levels: [3] },
    { id: "no-spin-serve", title: "Saque simples", desc: "O jogador mais forte saca sem efeito (sem cortar, sem chutar).", tag: "leve", levels: [1, 2, 3] },
    { id: "no-backhand-attack", title: "Sem ataque de backhand", desc: "O jogador mais forte só pode atacar de forehand; de backhand apenas defende.", tag: "técnico", levels: [2, 3] },
    { id: "serve-limit", title: "Saque vale só 1", desc: "O jogador mais forte tem apenas 1 tentativa de saque (sem segunda chance).", tag: "simples", levels: [1, 2, 3] },
    { id: "target-zone", title: "Alvo na mesa", desc: "O jogador mais forte só pontua se a bola quicar na metade de trás da mesa adversária.", tag: "desafio extra", levels: [3] },
    { id: "double-bounce-win", title: "Dois quiques = ponto bônus", desc: "Se o jogador mais fraco fizer a bola quicar 2x no lado do adversário, ganha 2 pontos.", tag: "divertido", levels: [1, 2] },
    { id: "rally-bonus", title: "Bônus de rally", desc: "Se a troca passar de 5 batidas e o mais fraco vencer o ponto, vale 2 pontos.", tag: "divertido", levels: [1, 2, 3] },
    { id: "gentle-hits", title: "Jogo de controle", desc: "O jogador mais forte deve jogar em ritmo leve, priorizando consistência em vez de velocidade.", tag: "bom para iniciar", levels: [1, 2] },
    { id: "max-3-hits", title: "Máximo 3 batidas", desc: "O jogador mais forte deve concluir o ponto em até 3 batidas dele (senão o ponto é do adversário).", tag: "ritmo rápido", levels: [2, 3] },
    { id: "no-forehand-attack", title: "Sem ataque de forehand", desc: "O jogador mais forte só pode atacar de backhand; de forehand apenas devolve com controle.", tag: "desafio", levels: [3] },
    { id: "alternate-hits", title: "Alternar forehand/backhand", desc: "O jogador mais forte deve alternar o lado da raquete (forehand e backhand) a cada batida.", tag: "coordenação", levels: [2, 3] },
    { id: "weaker-serve-twice", title: "Saque duplo do mais fraco", desc: "O jogador mais fraco saca 2 vezes seguidas em cada turno de saque.", tag: "vantagem leve", levels: [1, 2] },
    { id: "only-crosscourt", title: "Só cruzado", desc: "O jogador mais forte só pode jogar na diagonal (cruzado), nunca na paralela.", tag: "precisão", levels: [2, 3] },
    { id: "no-block", title: "Sem bloqueio", desc: "O jogador mais forte não pode bloquear na rede; precisa deixar a bola passar do auge antes de rebater.", tag: "controle", levels: [1, 2] },
    { id: "weak-player-2-lives", title: "2 chances no ponto", desc: "Nos 5 primeiros pontos do jogo, o jogador mais fraco tem uma segunda chance se errar o saque/recepção.", tag: "aquecimento", levels: [1] },
    { id: "slow-serve-return", title: "Devolução suave", desc: "O jogador mais forte deve devolver o saque de forma suave, sem atacar a primeira bola.", tag: "justo", levels: [1, 2] },
    { id: "must-move-feet", title: "Pés em movimento", desc: "O jogador mais forte precisa dar um pequeno passo lateral antes de cada batida de ataque.", tag: "desafio físico", levels: [2, 3] },
    { id: "bonus-net-touch", title: "Bônus da rede", desc: "Se a bola do jogador mais fraco tocar na rede e cair no lado certo, o ponto vale em dobro.", tag: "divertido", levels: [1] },
    { id: "defense-only-first", title: "Defesa no começo", desc: "Nas 3 primeiras trocas de cada ponto, o jogador mais forte só pode defender (sem atacar).", tag: "equilíbrio", levels: [1, 2, 3] },
    { id: "no-short-ball", title: "Sem bola curta", desc: "O jogador mais forte não pode deixar bolas curtas (a bola deve passar da metade da mesa adversária).", tag: "tático", levels: [2, 3] }
  ];

  const GAP_LABELS = { 1: "Pequena", 2: "Média", 3: "Grande" };

  const $ = (id) => document.getElementById(id);

  const playerAInput = $("player-a");
  const playerBInput = $("player-b");
  const gapInput = $("gap");
  const gapValue = $("gap-value");
  const rulesList = $("rules-list");
  const rulesMeta = $("rules-meta");
  const targetPoints = $("target-points");
  const headStart = $("head-start");
  const labelB = $("label-b");
  const gamePanel = $("game-panel");
  const scoreAEl = $("score-a");
  const scoreBEl = $("score-b");
  const scoreNameA = $("score-name-a");
  const scoreNameB = $("score-name-b");
  const targetDisplay = $("target-display");
  const activeRulesList = $("active-rules-list");
  const noRulesMsg = $("no-rules-msg");
  const winnerBanner = $("winner-banner");
  const serveIndicator = $("serve-indicator");
  const gameTitle = $("game-title");
  const drawResult = $("draw-result");
  const roleANote = $("role-a-note");
  const roleBNote = $("role-b-note");
  const playerNameInput = $("player-name");
  const rosterList = $("roster-list");
  const rosterEmpty = $("roster-empty");
  const tournamentView = $("tournament-view");
  const tournamentEmpty = $("tournament-empty");

  let scoreA = 0;
  let scoreB = 0;
  let serveFirst = "b"; // quem saca primeiro por padrão (o menos experiente)
  let strongSide = "a"; // quem joga com handicap
  let players = [];
  let tournament = null; // { rounds: [ [match,...], ... ] }
  let currentMatchRef = null; // {round, index}

  function nameA() {
    const v = playerAInput.value.trim();
    return v || "Jogador A";
  }

  function nameB() {
    const v = playerBInput.value.trim();
    return v || "Jogador B";
  }

  function strongName() { return strongSide === "a" ? nameA() : nameB(); }
  function weakName() { return strongSide === "a" ? nameB() : nameA(); }

  function currentGap() {
    return parseInt(gapInput.value, 10);
  }

  function updateRoleLabels() {
    if (roleANote) roleANote.textContent = strongSide === "a" ? "(com handicap)" : "(recebe vantagem)";
    if (roleBNote) roleBNote.textContent = strongSide === "b" ? "(com handicap)" : "(recebe vantagem)";
    if (drawResult) drawResult.innerHTML = `<strong>${escapeHtml(strongName())}</strong> joga com handicap nesta partida. <strong>${escapeHtml(weakName())}</strong> recebe vantagem.`;
    if (labelB) labelB.textContent = weakName();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let currentRuleIds = [];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }


  function uid() { return Math.random().toString(36).slice(2, 9); }

  function renderRoster() {
    if (!rosterList) return;
    rosterList.innerHTML = "";
    if (players.length === 0) {
      rosterEmpty.classList.remove("hidden");
      return;
    }
    rosterEmpty.classList.add("hidden");
    players.forEach((p) => {
      const row = document.createElement("div");
      row.className = "roster-item";
      row.innerHTML = `
        <span class="roster-name">${escapeHtml(p.name)}</span>
        <div class="roster-actions">
          <button class="btn btn-ghost btn-small" type="button" data-action="use-a" data-id="${p.id}">Usar A</button>
          <button class="btn btn-ghost btn-small" type="button" data-action="use-b" data-id="${p.id}">Usar B</button>
          <button class="btn btn-ghost btn-small roster-remove" type="button" data-action="remove" data-id="${p.id}" aria-label="Remover">×</button>
        </div>`;
      rosterList.appendChild(row);
    });
    rosterList.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-action");
        const p = players.find(x => x.id === id);
        if (!p) return;
        if (action === "remove") {
          players = players.filter(x => x.id !== id);
          renderRoster(); persistState();
        } else if (action === "use-a") {
          playerAInput.value = p.name; syncNames();
        } else if (action === "use-b") {
          playerBInput.value = p.name; syncNames();
        }
      });
    });
  }

  function addPlayer() {
    const name = (playerNameInput.value || "").trim();
    if (!name) return;
    if (players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      playerNameInput.value = ""; return;
    }
    players.push({ id: uid(), name });
    playerNameInput.value = "";
    renderRoster();
    persistState();
  }

  function drawMatchFromRoster() {
    if (players.length < 2) {
      alert("Cadastre pelo menos 2 jogadores para sortear uma partida.");
      return;
    }
    const shuffled = shuffle(players);
    playerAInput.value = shuffled[0].name;
    playerBInput.value = shuffled[1].name;
    syncNames();
    drawRoles();
  }

  function makeTournament() {
    if (players.length < 2) {
      alert("Cadastre pelo menos 2 jogadores para gerar um torneio.");
      return;
    }
    const shuffled = shuffle(players.map(p => p.name));
    const firstRound = [];
    for (let i = 0; i < shuffled.length; i += 2) {
      const a = shuffled[i];
      const b = shuffled[i + 1] || null; // bye
      firstRound.push({
        id: uid(),
        a, b,
        winner: b ? null : a,
        gap: 1 + Math.floor(Math.random() * 3),
        strongSide: Math.random() < 0.5 ? "a" : "b"
      });
    }
    tournament = { rounds: [firstRound] };
    buildNextRounds();
    currentMatchRef = null;
    renderTournament();
    persistState();
  }

  function buildNextRounds() {
    if (!tournament) return;
    // build subsequent rounds from winners until 1 remains
    while (true) {
      const last = tournament.rounds[tournament.rounds.length - 1];
      if (last.length <= 1) break;
      // only build next if all decided
      if (!last.every(m => m.winner)) break;
      const winners = last.map(m => m.winner);
      if (winners.length <= 1) break;
      const next = [];
      for (let i = 0; i < winners.length; i += 2) {
        const a = winners[i];
        const b = winners[i + 1] || null;
        next.push({
          id: uid(), a, b,
          winner: b ? null : a,
          gap: 1 + Math.floor(Math.random() * 3),
          strongSide: Math.random() < 0.5 ? "a" : "b"
        });
      }
      tournament.rounds.push(next);
      if (next.length <= 1) break;
    }
  }

  function clearTournament() {
    tournament = null;
    currentMatchRef = null;
    renderTournament();
    persistState();
  }

  function renderTournament() {
    if (!tournamentView) return;
    tournamentView.innerHTML = "";
    if (!tournament || !tournament.rounds.length) {
      tournamentEmpty.classList.remove("hidden");
      return;
    }
    tournamentEmpty.classList.add("hidden");
    tournament.rounds.forEach((round, rIdx) => {
      const roundEl = document.createElement("div");
      roundEl.className = "t-round";
      const title = document.createElement("p");
      title.className = "t-round-title";
      const total = tournament.rounds.length;
      title.textContent = (rIdx === total - 1 && round.length === 1) ? "Final" : `Rodada ${rIdx + 1}`;
      roundEl.appendChild(title);

      round.forEach((m, mIdx) => {
        const card = document.createElement("div");
        card.className = "t-match" + (currentMatchRef && currentMatchRef.round === rIdx && currentMatchRef.index === mIdx ? " is-current" : "");
        const a = m.a || "—";
        const b = m.b || "BYE";
        const hasResult = !!m.winner && !!m.b;
        const aClass = m.winner === m.a ? "is-winner" : (hasResult ? "is-loser" : "");
        const bClass = m.winner === m.b ? "is-winner" : (hasResult ? "is-loser" : "");
        const winnerLabel = m.winner ? `Vencedor: ${escapeHtml(m.winner)}` : (m.b ? "A jogar" : "Avança automático");
        const gapLabel = GAP_LABELS[m.gap] || "";
        const strong = m.strongSide === "a" ? m.a : m.b;
        card.innerHTML = `
          <div class="t-match-names">
            <span class="${aClass}">${escapeHtml(a)}</span>
            <span class="t-vs">x</span>
            <span class="${bClass}">${escapeHtml(b)}</span>
          </div>
          <div class="t-match-meta">${winnerLabel} · nível ${gapLabel.toLowerCase()}${m.b ? ` · handicap: ${escapeHtml(strong || "")}` : ""}</div>
          <div class="t-match-actions">
            <button class="btn btn-ghost btn-small" type="button" data-tact="load" data-r="${rIdx}" data-m="${mIdx}" ${!m.b ? "disabled" : ""}>Carregar</button>
            <button class="btn btn-ghost btn-small" type="button" data-tact="win-a" data-r="${rIdx}" data-m="${mIdx}" ${(!m.b || !!m.winner) ? "disabled" : ""}>Venceu A</button>
            <button class="btn btn-ghost btn-small" type="button" data-tact="win-b" data-r="${rIdx}" data-m="${mIdx}" ${(!m.b || !!m.winner) ? "disabled" : ""}>Venceu B</button>
          </div>`;
        roundEl.appendChild(card);
      });
      tournamentView.appendChild(roundEl);
    });

    tournamentView.querySelectorAll("[data-tact]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = parseInt(btn.getAttribute("data-r"), 10);
        const mi = parseInt(btn.getAttribute("data-m"), 10);
        const act = btn.getAttribute("data-tact");
        const m = tournament.rounds[r][mi];
        if (!m) return;
        if (act === "load") {
          loadMatchToSetup(r, mi);
        } else if (act === "win-a") {
          setMatchWinner(r, mi, m.a);
        } else if (act === "win-b") {
          setMatchWinner(r, mi, m.b);
        }
      });
    });
  }

  function loadMatchToSetup(r, mi) {
    const m = tournament.rounds[r][mi];
    if (!m || !m.b) return;
    currentMatchRef = { round: r, index: mi };
    playerAInput.value = m.a;
    playerBInput.value = m.b;
    strongSide = m.strongSide || "a";
    gapInput.value = String(m.gap || 2);
    syncGapDisplay();
    updateRoleLabels();
    applySuggestion();
    serveFirst = strongSide === "a" ? "b" : "a";
    renderTournament();
    persistState();
    document.querySelector(".setup-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setMatchWinner(r, mi, winner) {
    const m = tournament.rounds[r][mi];
    if (!m || m.winner) return;
    m.winner = winner;
    // rebuild downstream rounds
    tournament.rounds = tournament.rounds.slice(0, r + 1);
    buildNextRounds();
    renderTournament();
    persistState();
  }
  function pickSuggestedRules(gap) {
    const counts = { 1: 2, 2: 3, 3: 4 };
    const count = counts[gap] || 3;
    const pool = RULES.filter((r) => r.levels.includes(gap));
    // Avoid repeating the exact same set when possible
    let picked = shuffle(pool).slice(0, count);
    if (currentRuleIds.length > 0 && pool.length > count) {
      const same = picked.length === currentRuleIds.length && picked.every(r => currentRuleIds.includes(r.id));
      if (same) picked = shuffle(pool).slice(0, count);
    }
    return picked.map((r) => r.id);
  }

  function renderRules() {
    const a = strongName();
    const visible = RULES.filter((r) => currentRuleIds.includes(r.id));
    const gap = currentGap();
    if (rulesMeta) rulesMeta.textContent = visible.length ? `Regras sugeridas para nível ${GAP_LABELS[gap].toLowerCase()} (${visible.length})` : "";
    if (visible.length === 0) {
      rulesList.innerHTML = '<p class="hint" style="margin:0">Nenhuma regra sugerida. Toque em "Sugerir regras" para gerar.</p>';
      return;
    }
    rulesList.innerHTML = visible.map((rule) => {
      const title = rule.title;
      const desc = rule.desc.replace("O jogador mais forte", `<strong>${escapeHtml(a)}</strong>`);
      const tag = rule.tag ? `<span class="rule-tag">${escapeHtml(rule.tag)}</span>` : "";
      return `
        <label class="rule-card is-checked" data-rule-id="${rule.id}">
          <input type="checkbox" name="rule" value="${rule.id}" checked>
          <span class="rule-check" aria-hidden="true"></span>
          <span class="rule-text">
            <span class="rule-title">${escapeHtml(title)}</span>
            <span class="rule-desc">${desc}</span>
            ${tag}
          </span>
        </label>
      `;
    }).join("");

    rulesList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.closest(".rule-card").classList.toggle("is-checked", cb.checked);
        persistState();
      });
    });
  }

  function getSelectedRuleIds() {
    return Array.from(rulesList.querySelectorAll('input[type="checkbox"]:checked')).map((cb) => cb.value);
  }

  function setSelectedRuleIds(ids) {
    const set = new Set(ids);
    rulesList.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = set.has(cb.value);
      cb.closest(".rule-card").classList.toggle("is-checked", cb.checked);
    });
  }

  function applySuggestion() {
    const gap = currentGap();
    currentRuleIds = pickSuggestedRules(gap);
    renderRules();
    persistState();
  }

  function clearRules() {
    setSelectedRuleIds([]);
    persistState();
  }

  function syncNames() {
    updateRoleLabels();
    const selected = getSelectedRuleIds();
    renderRules();
    setSelectedRuleIds(selected);
    if (!gamePanel.classList.contains("hidden")) {
      refreshGameHeader();
    }
    persistState();
  }

  function syncGap() {
    gapValue.textContent = GAP_LABELS[currentGap()];
    applySuggestion();
  }

  function refreshGameHeader() {
    scoreNameA.textContent = nameA();
    scoreNameB.textContent = nameB();
    const tagA = document.querySelector(".score-side.score-a .score-tag");
    const tagB = document.querySelector(".score-side.score-b .score-tag");
    if (tagA) tagA.textContent = strongSide === "a" ? "com handicap" : "recebe vantagem";
    if (tagB) tagB.textContent = strongSide === "b" ? "com handicap" : "recebe vantagem";
    targetDisplay.textContent = targetPoints.value;
    gameTitle.textContent = `${nameA()} x ${nameB()}`;
    renderServeIndicator();
  }

  function renderServeIndicator() {
    const server = serveFirst === "a" ? nameA() : nameB();
    serveIndicator.innerHTML = `Saque inicial: <strong>${escapeHtml(server)}</strong> (sugestão: quem recebe vantagem). Vocês podem alternar como preferirem.`;
  }

  function renderActiveRules() {
    const ids = getSelectedRuleIds();
    const selected = RULES.filter((r) => ids.includes(r.id));
    activeRulesList.innerHTML = "";
    if (selected.length === 0) {
      noRulesMsg.classList.remove("hidden");
      return;
    }
    noRulesMsg.classList.add("hidden");
    const a = strongName();
    selected.forEach((rule) => {
      const li = document.createElement("li");
      const text = rule.desc.replace("O jogador mais forte", a);
      li.textContent = text;
      activeRulesList.appendChild(li);
    });
  }

  function clampScore(n) {
    return Math.max(0, Math.min(99, n));
  }

  function updateScoreDisplay() {
    scoreAEl.textContent = String(scoreA);
    scoreBEl.textContent = String(scoreB);
    checkWinner();
  }

  function checkWinner() {
    const target = parseInt(targetPoints.value, 10);
    winnerBanner.classList.add("hidden");
    winnerBanner.textContent = "";

    if (scoreA >= target || scoreB >= target) {
      const diff = Math.abs(scoreA - scoreB);
      if (diff >= 2) {
        const winner = scoreA > scoreB ? nameA() : nameB();
        winnerBanner.innerHTML = `Ponto final! <strong>${escapeHtml(winner)}</strong> venceu. Bom jogo!`;
        winnerBanner.classList.remove("hidden");
      } else if (scoreA >= target && scoreB >= target) {
        winnerBanner.textContent = "Empate acima do limite — jogo vai a dois pontos de diferença.";
        winnerBanner.classList.remove("hidden");
      }
    }
  }

  function startGame() {
    const hs = parseInt(headStart.value, 10) || 0;
    scoreA = strongSide === "a" ? 0 : hs;
    scoreB = strongSide === "b" ? 0 : hs;
    refreshGameHeader();
    renderActiveRules();
    updateScoreDisplay();
    gamePanel.classList.remove("hidden");
    persistState();
    // Scroll to game panel on small screens
    requestAnimationFrame(() => {
      gamePanel.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function resetScore() {
    const hs = parseInt(headStart.value, 10) || 0;
    scoreA = strongSide === "a" ? 0 : hs;
    scoreB = strongSide === "b" ? 0 : hs;
    updateScoreDisplay();
    persistState();
  }

  function newGame() {
    gamePanel.classList.add("hidden");
    winnerBanner.classList.add("hidden");
    persistState();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function swapServe() {
    serveFirst = serveFirst === "a" ? "b" : "a";
    renderServeIndicator();
    persistState();
  }

  function drawRoles() {
    // sorteia quem fica com handicap e também o nível
    strongSide = Math.random() < 0.5 ? "a" : "b";
    const randomGap = 1 + Math.floor(Math.random() * 3);
    gapInput.value = String(randomGap);
    syncGapDisplay();
    updateRoleLabels();
    applySuggestion();
    // quem recebe vantagem saca primeiro por padrão
    serveFirst = strongSide === "a" ? "b" : "a";
    persistState();
  }

  // Event wiring
  $("btn-add-player").addEventListener("click", addPlayer);
  playerNameInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addPlayer(); } });
  $("btn-draw-match").addEventListener("click", drawMatchFromRoster);
  $("btn-make-tournament").addEventListener("click", makeTournament);
  $("btn-clear-tournament").addEventListener("click", clearTournament);
  $("btn-draw").addEventListener("click", drawRoles);
  $("btn-suggest").addEventListener("click", applySuggestion);
  $("btn-clear").addEventListener("click", clearRules);
  $("btn-start").addEventListener("click", startGame);
  $("btn-new").addEventListener("click", newGame);
  $("btn-reset-score").addEventListener("click", resetScore);
  $("btn-swap-serve").addEventListener("click", swapServe);

  playerAInput.addEventListener("input", syncNames);
  playerBInput.addEventListener("input", syncNames);
  gapInput.addEventListener("input", syncGap);

  targetPoints.addEventListener("change", () => {
    if (!gamePanel.classList.contains("hidden")) {
      targetDisplay.textContent = targetPoints.value;
      checkWinner();
    }
    persistState();
  });

  headStart.addEventListener("change", persistState);

  document.querySelectorAll(".btn-score").forEach((btn) => {
    btn.addEventListener("click", () => {
      const team = btn.getAttribute("data-team");
      const delta = parseInt(btn.getAttribute("data-delta"), 10);
      if (team === "a") scoreA = clampScore(scoreA + delta);
      else scoreB = clampScore(scoreB + delta);
      updateScoreDisplay();
      persistState();
    });
  });

  // Persistence
  const STORAGE_KEY = "pingpong-justo-v2";

  function persistState() {
    const state = {
      playerA: playerAInput.value,
      playerB: playerBInput.value,
      gap: gapInput.value,
      target: targetPoints.value,
      headStart: headStart.value,
      selectedRules: getSelectedRuleIds(),
      currentRuleIds: currentRuleIds.slice(),
      scoreA,
      scoreB,
      serveFirst,
      strongSide,
      players,
      tournament,
      currentMatchRef,
      gameActive: !gamePanel.classList.contains("hidden")
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // ignore
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("pingpong-justo-v1");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function restoreState() {
    const s = loadState();
    if (!s) {
      syncGapDisplay();
      updateRoleLabels();
      renderRoster();
      renderTournament();
      applySuggestion();
      return;
    }
    if (typeof s.playerA === "string") playerAInput.value = s.playerA;
    if (typeof s.playerB === "string") playerBInput.value = s.playerB;
    if (s.gap) gapInput.value = String(s.gap);
    if (s.target) targetPoints.value = String(s.target);
    if (s.headStart) headStart.value = String(s.headStart);
    if (typeof s.serveFirst === "string") serveFirst = s.serveFirst;
    if (s.strongSide === "a" || s.strongSide === "b") strongSide = s.strongSide;
    if (Array.isArray(s.players)) players = s.players.filter(p => p && typeof p.name === "string").map(p => ({id: p.id || uid(), name: p.name}));
    if (s.tournament && Array.isArray(s.tournament.rounds)) tournament = s.tournament;
    if (s.currentMatchRef && typeof s.currentMatchRef.round === 'number') currentMatchRef = s.currentMatchRef;

    syncGapDisplay();
    updateRoleLabels();
    renderRoster();
    renderTournament();

    if (Array.isArray(s.currentRuleIds) && s.currentRuleIds.length > 0) {
      currentRuleIds = s.currentRuleIds.filter(id => RULES.some(r => r.id === id));
    } else if (Array.isArray(s.selectedRules) && s.selectedRules.length > 0) {
      // migrate v1: show previously selected as the visible set
      currentRuleIds = s.selectedRules.filter(id => RULES.some(r => r.id === id));
    } else {
      currentRuleIds = pickSuggestedRules(currentGap());
    }
    renderRules();
    if (Array.isArray(s.selectedRules)) {
      // keep only selections that are in the visible set
      const visibleSet = new Set(currentRuleIds);
      const filtered = s.selectedRules.filter(id => visibleSet.has(id));
      setSelectedRuleIds(filtered.length > 0 ? filtered : currentRuleIds);
    } else {
      setSelectedRuleIds(currentRuleIds);
    }

    if (s.gameActive) {
      scoreA = Number.isFinite(s.scoreA) ? s.scoreA : 0;
      scoreB = Number.isFinite(s.scoreB) ? s.scoreB : 0;
      refreshGameHeader();
      renderActiveRules();
      updateScoreDisplay();
      gamePanel.classList.remove("hidden");
    } else {
      refreshGameHeader();
    }
  }

  function syncGapDisplay() {
    gapValue.textContent = GAP_LABELS[currentGap()];
  }

  // PWA install
  let deferredPrompt = null;
  const installBtn = $("btn-install");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove("hidden");
  });

  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch (_) {
      // ignore
    }
    deferredPrompt = null;
    installBtn.classList.add("hidden");
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installBtn.classList.add("hidden");
  });

  // Service worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // ignore registration failures (e.g. file:// context)
      });
    });
  }

  // Init
  restoreState();
})();
