(() => {
  const STORAGE_KEY = "game_menu_roulette_list_v1";
  const SPIN_DURATION_MS = 2000;
  const SLICE_COLORS = [
    "#ef4444",
    "#f59e0b",
    "#10b981",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16",
    "#f97316",
    "#6366f1"
  ];

  const canvas = document.getElementById("rouletteCanvas");
  const ctx = canvas.getContext("2d");
  const spinBtn = document.getElementById("spinBtn");
  const addForm = document.getElementById("addForm");
  const gameInput = document.getElementById("gameInput");
  const gameListEl = document.getElementById("gameList");
  const countBadge = document.getElementById("countBadge");
  const emptyState = document.getElementById("emptyState");
  const statusMsg = document.getElementById("statusMsg");
  const resultBox = document.getElementById("resultBox");
  const resultText = document.getElementById("resultText");

  let games = loadGames();
  let currentAngle = -Math.PI / 2;
  let isSpinning = false;

  function loadGames() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item) => typeof item === "string" && item.trim() !== "")
        : [];
    } catch {
      return [];
    }
  }

  function saveGames() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
      setStatus("로컬 저장소에 저장할 수 없습니다. (无法保存到本地存储)");
    }
  }

  function setStatus(message) {
    statusMsg.textContent = message;
  }

  function getSliceColor(index) {
    return SLICE_COLORS[index % SLICE_COLORS.length];
  }

  function truncateLabel(text, maxLen) {
    return text.length > maxLen ? text.slice(0, maxLen - 1) + "…" : text;
  }

  function drawWheel() {
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 10;

    ctx.clearRect(0, 0, size, size);

    if (games.length === 0) {
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#334155";
      ctx.stroke();

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 18px 'Malgun Gothic', 'Microsoft YaHei', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("게임을 추가하세요", center, center - 12);
      ctx.font = "14px 'Malgun Gothic', 'Microsoft YaHei', sans-serif";
      ctx.fillText("请先添加游戏", center, center + 16);
      return;
    }

    const sliceAngle = (Math.PI * 2) / games.length;

    games.forEach((game, index) => {
      const start = currentAngle + index * sliceAngle;
      const end = start + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = getSliceColor(index);
      ctx.fill();

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#0f172a";
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 4;
      const fontSize = games.length > 8 ? 14 : 17;
      ctx.font = `bold ${fontSize}px 'Malgun Gothic', 'Microsoft YaHei', sans-serif`;
      ctx.fillText(truncateLabel(game, 11), radius - 22, 0);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(center, center, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#f8fafc";
    ctx.stroke();
  }

  function renderList() {
    countBadge.textContent = `${games.length}개`;
    emptyState.style.display = games.length === 0 ? "block" : "none";
    gameListEl.innerHTML = "";

    games.forEach((game, index) => {
      const li = document.createElement("li");
      li.className = "game-item";

      const left = document.createElement("div");
      left.className = "game-item-left";

      const dot = document.createElement("span");
      dot.className = "color-dot";
      dot.style.backgroundColor = getSliceColor(index);

      const nameSpan = document.createElement("span");
      nameSpan.className = "game-name";
      nameSpan.textContent = game;

      left.appendChild(dot);
      left.appendChild(nameSpan);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-delete";
      delBtn.textContent = "삭제 · 删除";
      delBtn.disabled = isSpinning;
      delBtn.addEventListener("click", () => deleteGame(index));

      li.appendChild(left);
      li.appendChild(delBtn);
      gameListEl.appendChild(li);
    });
  }

  function updateUI() {
    renderList();
    drawWheel();
    spinBtn.disabled = isSpinning;
    gameInput.disabled = isSpinning;
    document.getElementById("addBtn").disabled = isSpinning;
  }

  function addGame(rawName) {
    if (isSpinning) return;
    const name = rawName.trim();
    if (!name) {
      setStatus("게임 이름을 입력해 주세요. (请输入游戏名称)");
      return;
    }
    if (games.includes(name)) {
      setStatus("이미 목록에 있는 게임입니다. (该游戏已在列表中)");
      return;
    }

    games.push(name);
    saveGames();
    setStatus("");
    gameInput.value = "";
    gameInput.focus();
    updateUI();
  }

  function deleteGame(index) {
    if (isSpinning) return;
    games.splice(index, 1);
    saveGames();
    setStatus("");
    if (games.length === 0) {
      resultBox.classList.remove("winner");
      resultText.textContent = "게임을 추가하고 돌려보세요!";
    }
    updateUI();
  }

  function pickRandomIndex(length) {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % length;
    }
    return Math.floor(Math.random() * length);
  }

  function spinRoulette() {
    if (isSpinning) return;
    if (games.length === 0) {
      setStatus("먼저 게임을 1개 이상 추가해 주세요. (请先至少添加1款游戏)");
      gameInput.focus();
      return;
    }

    setStatus("");
    isSpinning = true;
    resultBox.classList.remove("winner");
    resultText.textContent = "돌아가는 중... 旋转中...";
    updateUI();

    const n = games.length;
    const sliceAngle = (Math.PI * 2) / n;
    const winnerIndex = pickRandomIndex(n);
    const offsetInSlice = (winnerIndex + 0.25 + Math.random() * 0.5) * sliceAngle;

    const twoPi = Math.PI * 2;
    const desiredMod = ((-Math.PI / 2 - offsetInSlice) % twoPi + twoPi) % twoPi;
    const startAngle = currentAngle;
    const currentMod = ((startAngle % twoPi) + twoPi) % twoPi;
    const deltaMod = (desiredMod - currentMod + twoPi) % twoPi;
    const extraSpins = 5 * twoPi;
    const targetAngle = startAngle + extraSpins + deltaMod;

    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / SPIN_DURATION_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      currentAngle = startAngle + (targetAngle - startAngle) * eased;
      drawWheel();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        currentAngle = targetAngle;
        isSpinning = false;
        const selectedGame = games[winnerIndex];
        resultText.textContent = `🎉 ${selectedGame}`;
        resultBox.classList.add("winner");
        updateUI();
      }
    }

    requestAnimationFrame(animate);
  }

  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addGame(gameInput.value);
  });

  spinBtn.addEventListener("click", spinRoulette);

  updateUI();
})();
