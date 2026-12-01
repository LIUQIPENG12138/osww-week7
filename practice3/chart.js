(() => {
  const formatWon = (value) => `₩${Math.round(value).toLocaleString("ko-KR")}`;
  const formatNum = (value) => value.toLocaleString("ko-KR");

  // 1. 요약 KPI 계산
  const totalRevenue = DAILY_SALES_DATA.reduce((sum, day) => sum + day.totalRevenue, 0);
  const totalQuantity = DAILY_SALES_DATA.reduce((sum, day) => sum + day.totalQuantity, 0);
  const dailyAvgRevenue = totalRevenue / DAILY_SALES_DATA.length;

  const menuTotals = CAFE_MENUS.map((menu) => {
    const qty = DAILY_SALES_DATA.reduce((sum, day) => sum + day.quantities[menu.key], 0);
    const rev = DAILY_SALES_DATA.reduce((sum, day) => sum + day.revenues[menu.key], 0);
    return {
      ...menu,
      totalQty: qty,
      totalRev: rev
    };
  });

  const bestMenu = [...menuTotals].sort((a, b) => b.totalQty - a.totalQty)[0];

  document.getElementById("kpiTotalRevenue").textContent = formatWon(totalRevenue);
  document.getElementById("kpiTotalQty").textContent = `${formatNum(totalQuantity)}개`;
  document.getElementById("kpiDailyAvg").textContent = formatWon(dailyAvgRevenue);
  document.getElementById("kpiBestMenu").textContent = `${bestMenu.nameKo} (${formatNum(bestMenu.totalQty)}개)`;

  // 2. 요일별 평균 매출 계산 (월~일 순서)
  const weekdayOrder = [
    { dayIndex: 1, ko: "월요일", zh: "周一" },
    { dayIndex: 2, ko: "화요일", zh: "周二" },
    { dayIndex: 3, ko: "수요일", zh: "周三" },
    { dayIndex: 4, ko: "목요일", zh: "周四" },
    { dayIndex: 5, ko: "금요일", zh: "周五" },
    { dayIndex: 6, ko: "토요일", zh: "周六" },
    { dayIndex: 0, ko: "일요일", zh: "周日" }
  ];

  const weekdayStats = weekdayOrder.map((wd) => {
    const matchingDays = DAILY_SALES_DATA.filter((item) => {
      const d = new Date(`${item.date}T00:00:00`);
      return d.getDay() === wd.dayIndex;
    });
    const sumRev = matchingDays.reduce((acc, d) => acc + d.totalRevenue, 0);
    const sumQty = matchingDays.reduce((acc, d) => acc + d.totalQuantity, 0);
    const avgRev = matchingDays.length > 0 ? sumRev / matchingDays.length : 0;
    return {
      ...wd,
      count: matchingDays.length,
      sumRev,
      sumQty,
      avgRev
    };
  });

  const maxWeekdayAvg = Math.max(...weekdayStats.map((w) => w.avgRev));
  const tbody = document.getElementById("weekdayTableBody");
  tbody.innerHTML = "";

  weekdayStats.forEach((row) => {
    const tr = document.createElement("tr");
    const isPeak = row.avgRev === maxWeekdayAvg;
    if (isPeak) {
      tr.classList.add("peak-row");
    }

    const ratio = maxWeekdayAvg > 0 ? Math.round((row.avgRev / maxWeekdayAvg) * 100) : 0;

    tr.innerHTML = `
      <td>
        <strong>${row.ko}</strong>
        <span class="sub-zh">${row.zh}</span>
        ${isPeak ? '<span class="peak-badge">최고</span>' : ""}
      </td>
      <td class="num">${row.count}일</td>
      <td class="num">${formatNum(row.sumQty)}개</td>
      <td class="num">${formatWon(row.sumRev)}</td>
      <td class="num strong">${formatWon(row.avgRev)}</td>
      <td class="bar-cell">
        <div class="mini-bar-track">
          <div class="mini-bar-fill" style="width: ${ratio}%"></div>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // 3. Chart.js 차트 렌더링
  if (typeof Chart === "undefined") {
    document.getElementById("chartWarning").hidden = false;
    return;
  }

  Chart.defaults.color = "#cbd5e1";
  Chart.defaults.font.family = "'Malgun Gothic', 'Microsoft YaHei', system-ui, sans-serif";

  // ① 일별 매출 꺾은선 차트
  const dailyCtx = document.getElementById("dailyRevenueChart").getContext("2d");
  new Chart(dailyCtx, {
    type: "line",
    data: {
      labels: DAILY_SALES_DATA.map((d) => d.date.slice(5)),
      datasets: [
        {
          label: "일별 매출 (원 / 韩元)",
          data: DAILY_SALES_DATA.map((d) => d.totalRevenue),
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245, 158, 11, 0.16)",
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: "#fbbf24",
          fill: true,
          tension: 0.28
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: { color: "#e2e8f0" }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` 매출: ${formatWon(ctx.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          grid: { color: "rgba(148, 163, 184, 0.1)" },
          ticks: { maxRotation: 45, minRotation: 0 }
        },
        y: {
          grid: { color: "rgba(148, 163, 184, 0.12)" },
          ticks: {
            callback: (val) => `${Math.round(val / 10000)}만`
          }
        }
      }
    }
  });

  // ② 메뉴별 판매량 막대 차트
  const menuCtx = document.getElementById("menuSalesChart").getContext("2d");
  new Chart(menuCtx, {
    type: "bar",
    data: {
      labels: menuTotals.map((m) => `${m.nameKo} (${m.nameZh})`),
      datasets: [
        {
          label: "30일 누적 판매량 (개 / 份)",
          data: menuTotals.map((m) => m.totalQty),
          backgroundColor: menuTotals.map((m) => m.color),
          borderRadius: 8,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          labels: { color: "#e2e8f0" }
        },
        tooltip: {
          callbacks: {
            afterLabel: (ctx) => {
              const menu = menuTotals[ctx.dataIndex];
              return `매출 합계: ${formatWon(menu.totalRev)}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(148, 163, 184, 0.12)" },
          ticks: {
            callback: (val) => `${val}개`
          }
        }
      }
    }
  });
})();
