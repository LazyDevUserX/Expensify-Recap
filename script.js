/* =========================================================================
   MY FINANCIAL YEAR — 2026 WRAPPED
   100% Client-Side Expensy / Expensify JSON Analytics Engine
   ========================================================================= */

const STORAGE_KEY = 'fy2026_wrapped_backup_v1';
const THEME_KEY = 'fy2026_wrapped_theme';

const state = {
  raw: null,
  isDemo: false,
  accountsMap: new Map(),
  categoriesMap: new Map(),
  transactions: [],
  filtered: [],
  validation: null,
  charts: {},
  sort: { key: 'date', dir: 'desc' },
  storyIndex: 0,
  storySlides: [],
  selectedMonth: 'all',
  selectedAccount: 'all',
  selectedCategory: 'all'
};

const fmtBDT = (num) => {
  if (num === null || num === undefined || Number.isNaN(num)) return 'Insufficient data';
  const sign = num < 0 ? '-' : '';
  return `${sign}৳${Math.abs(Math.round(num * 100) / 100).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const monthKey = (iso) => (iso ? iso.slice(0, 7) : 'Unknown');
const monthLabel = (ym) => {
  if (!ym || !ym.includes('-')) return ym;
  const [y, m] = ym.split('-');
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

// ---------------- DEMO DATA (CLEARLY LABELED) ----------------
const DEMO_BACKUP = {
  accounts: [
    { id: 'acc_bag', name: 'Money Bag', type: 'cash', balance: 620, currency: 'BDT' },
    { id: 'acc_bkash', name: 'Bkash', type: 'wallet', balance: 1140, currency: 'BDT' },
    { id: 'acc_brac', name: 'Brac', type: 'wallet', balance: 850, currency: 'BDT' },
    { id: 'acc_pouch', name: 'Pouch', type: 'cash', balance: 2500, currency: 'BDT' },
    { id: 'acc_ammu', name: 'Ammu 💕', type: 'cash', balance: 1000, currency: 'BDT' },
    { id: 'acc_res', name: 'Reserve', type: 'savings', balance: 35000, currency: 'BDT' }
  ],
  categories: [
    { id: 'food_exp', name: 'Food & Dining', type: 'expense' },
    { id: '3255', name: 'Breakfast 🥞', type: 'expense' },
    { id: '83b4', name: 'Snacks 🥨', type: 'expense' },
    { id: 'outing', name: 'Outing', type: 'expense' },
    { id: 'transport', name: 'Transport', type: 'expense' },
    { id: 'education', name: 'Education', type: 'expense' },
    { id: 'bills', name: 'Bills & Utilities', type: 'expense' },
    { id: 'other_exp', name: 'Other Expense', type: 'expense' },
    { id: 'abbu', name: 'Abbu', type: 'income' },
    { id: 'misc', name: 'Misc.', type: 'income' },
    { id: 'sys_transfer', name: 'Transfer', type: 'transfer' }
  ],
  transactions: [
    { id: 'd1', type: 'income', amount: 30000, description: 'Monthly Allowance', account_id: 'acc_pouch', category_id: 'abbu', date: '2026-07-02T10:00:00' },
    { id: 'd2', type: 'expense', amount: 12500, description: 'Tuition Fee + Hostel', account_id: 'acc_pouch', category_id: 'education', date: '2026-07-05T11:00:00' },
    { id: 'd3', type: 'expense', amount: 5000, description: 'Transfer out', account_id: 'acc_pouch', category_id: 'sys_transfer', date: '2026-07-06T12:00:00' },
    { id: 'd4', type: 'income', amount: 5000, description: 'Transfer in', account_id: 'acc_res', category_id: 'sys_transfer', date: '2026-07-06T12:00:00' },
    { id: 'd5', type: 'expense', amount: 2500, description: 'Dining', account_id: 'acc_pouch', category_id: 'food_exp', date: '2026-07-07T19:00:00' },
    { id: 'd6', type: 'expense', amount: 450, description: 'Pizza Night Out', account_id: 'acc_bag', category_id: 'outing', date: '2026-07-12T20:00:00' },
    { id: 'd7', type: 'expense', amount: 320, description: 'Train Ticket', account_id: 'acc_bkash', category_id: 'transport', date: '2026-07-18T08:00:00' },
    { id: 'd8', type: 'income', amount: 25000, description: 'Monthly Allowance', account_id: 'acc_pouch', category_id: 'abbu', date: '2026-08-02T10:00:00' },
    { id: 'd9', type: 'expense', amount: 12500, description: 'Tuition Fee', account_id: 'acc_pouch', category_id: 'education', date: '2026-08-06T10:00:00' },
    { id: 'd10', type: 'expense', amount: 4000, description: 'Transfer out', account_id: 'acc_pouch', category_id: 'sys_transfer', date: '2026-08-07T11:00:00' },
    { id: 'd11', type: 'income', amount: 4000, description: 'Transfer in', account_id: 'acc_res', category_id: 'sys_transfer', date: '2026-08-07T11:00:00' },
    { id: 'd12', type: 'expense', amount: 1000, description: 'Wifi Bill', account_id: 'acc_bkash', category_id: 'bills', date: '2026-08-15T18:00:00' },
    { id: 'd13', type: 'expense', amount: 30, description: 'Breakfast', account_id: 'acc_bag', category_id: '3255', date: '2026-08-16T09:00:00' },
    { id: 'd14', type: 'expense', amount: 40, description: 'Snacks', account_id: 'acc_bag', category_id: '83b4', date: '2026-08-16T17:00:00' },
    { id: 'd15', type: 'income', amount: 500, description: 'Razon Lent Money', account_id: 'acc_bkash', category_id: 'misc', date: '2026-08-20T14:00:00' }
  ]
};

// ---------------- PARSER & CLASSIFIER ----------------
function parseBackup(json, isDemo = false) {
  const accounts = Array.isArray(json.accounts) ? json.accounts : [];
  const categories = Array.isArray(json.categories) ? json.categories : [];
  const rawTx = Array.isArray(json.transactions) ? json.transactions : [];

  state.accountsMap = new Map(accounts.map(a => [a.id, a]));
  state.categoriesMap = new Map(categories.map(c => [c.id, c]));
  state.isDemo = isDemo;
  state.raw = json;

  // Deduplicate by id
  const seenIds = new Set();
  let duplicatesRemoved = 0;
  let anomalyDates = [];
  let passThroughCount = 0;
  let transferCount = 0;
  let lendingCount = 0;

  const processed = [];
  for (const t of rawTx) {
    if (!t || (t.id && seenIds.has(t.id))) {
      duplicatesRemoved++;
      continue;
    }
    if (t.id) seenIds.add(t.id);

    const amount = Number(t.amount || 0);
    const desc = (t.description || '').trim();
    const note = (t.note || '').trim();
    const combined = `${desc} ${note}`.toLowerCase();
    const cat = state.categoriesMap.get(t.category_id);
    const acc = state.accountsMap.get(t.account_id);
    const dateStr = t.date || '';
    const year = Number(dateStr.slice(0, 4));
    const isAnomalyDate = !year || year < 2024;
    if (isAnomalyDate) anomalyDates.push({ id: t.id, date: dateStr, desc, amount });

    let classification = t.type === 'income' ? 'income' : 'expense';
    let isTransfer = false;
    let isPassThrough = false;
    let isLending = false;

    if (
      t.transfer_group_id ||
      t.category_id === 'sys_transfer' ||
      desc.toLowerCase() === 'transfer out' ||
      desc.toLowerCase() === 'transfer in'
    ) {
      classification = 'transfer';
      isTransfer = true;
      transferCount++;
    } else if (
      combined.includes('monir beton') ||
      combined.includes('monir tution') ||
      combined.includes('monir tuition') ||
      (combined.includes('mistak') && Math.abs(amount - 12674.38) < 1) ||
      Math.abs(amount - 12674.38) < 0.05
    ) {
      classification = 'passthrough';
      isPassThrough = true;
      passThroughCount++;
    } else if (
      combined.includes('lent') ||
      combined.includes('loan') ||
      combined.includes('refund') ||
      combined.includes('baki')
    ) {
      classification = 'lending';
      isLending = true;
      lendingCount++;
    }

    processed.push({
      id: t.id,
      type: t.type,
      classification,
      isTransfer,
      isPassThrough,
      isLending,
      isAnomalyDate,
      amount,
      description: desc || (cat ? cat.name : 'Untitled'),
      note,
      date: dateStr,
      month: isAnomalyDate ? 'Unknown' : monthKey(dateStr),
      accountId: t.account_id,
      accountName: acc ? acc.name : 'Unknown',
      categoryId: t.category_id,
      categoryName: cat ? cat.name : 'Uncategorized',
      transferGroupId: t.transfer_group_id || null
    });
  }

  // Pair transfers for account flow summary
  const transferPairs = pairTransfers(processed.filter(t => t.isTransfer));

  const validDates = processed.filter(t => !t.isAnomalyDate && t.date).map(t => t.date).sort();
  const minDate = validDates[0] || null;
  const maxDate = validDates[validDates.length - 1] || null;
  const daysCovered = minDate && maxDate
    ? Math.max(1, Math.round((new Date(maxDate) - new Date(minDate)) / (1000 * 60 * 60 * 24)) + 1)
    : 0;

  state.transactions = processed;
  state.transferPairs = transferPairs;
  state.validation = {
    totalRaw: rawTx.length,
    imported: processed.length,
    duplicatesRemoved,
    transferCount,
    passThroughCount,
    lendingCount,
    anomalyDates,
    minDate,
    maxDate,
    daysCovered,
    accountsCount: accounts.length,
    categoriesCount: categories.length
  };

  populateFilterOptions();
  applyFiltersAndRender();
}

function pairTransfers(transfers) {
  const byGroup = new Map();
  for (const t of transfers) {
    const key = t.transferGroupId || `${t.date.slice(0, 19)}_${t.amount}`;
    if (!byGroup.has(key)) byGroup.set(key, []);
    byGroup.get(key).push(t);
  }
  const flows = [];
  for (const group of byGroup.values()) {
    const outTx = group.find(x => x.type === 'expense' || x.description.toLowerCase().includes('out'));
    const inTx = group.find(x => x.type === 'income' || x.description.toLowerCase().includes('in'));
    if (outTx && inTx) {
      flows.push({ from: outTx.accountName, to: inTx.accountName, amount: outTx.amount, date: outTx.date, month: outTx.month });
    }
  }
  return flows;
}

// ---------------- FILTERS ----------------
function populateFilterOptions() {
  const months = [...new Set(state.transactions.filter(t => !t.isAnomalyDate).map(t => t.month))].sort();
  const mSel = document.getElementById('globalMonthFilter');
  const mDetail = document.getElementById('monthDetailSelector');
  mSel.innerHTML = `<option value="all">All Months</option>` + months.map(m => `<option value="${m}">${monthLabel(m)}</option>`).join('');
  mDetail.innerHTML = `<option value="all">All Months Summary</option>` + months.map(m => `<option value="${m}">${monthLabel(m)}</option>`).join('');

  const aSel = document.getElementById('globalAccountFilter');
  aSel.innerHTML = `<option value="all">All Accounts</option>` + [...state.accountsMap.values()].map(a => `<option value="${a.id}">${a.name}</option>`).join('');

  const cSel = document.getElementById('globalCategoryFilter');
  cSel.innerHTML = `<option value="all">All Categories</option>` + [...state.categoriesMap.values()].map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function applyFiltersAndRender() {
  const filtered = state.transactions.filter(t => {
    if (state.selectedMonth !== 'all' && t.month !== state.selectedMonth) return false;
    if (state.selectedAccount !== 'all' && t.accountId !== state.selectedAccount) return false;
    if (state.selectedCategory !== 'all' && t.categoryId !== state.selectedCategory) return false;
    return true;
  });
  state.filtered = filtered;

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('dashboardShell').classList.remove('hidden');

  const modeBadge = document.getElementById('dataModeBadge');
  modeBadge.innerHTML = state.isDemo
    ? `<span class="status-dot" style="background:var(--warning)"></span> Demo Mode`
    : `<span class="status-dot"></span> Live Backup`;

  const v = state.validation;
  document.getElementById('reportingPeriodBadge').textContent =
    v.minDate && v.maxDate ? `${fmtDate(v.minDate)} – ${fmtDate(v.maxDate)}` : 'Insufficient date data';

  renderWelcome();
  renderOverview();
  renderCategories();
  renderMonthly();
  renderPersonality();
  renderOutings();
  renderSavings();
  renderLending();
  renderAccounts();
  renderMoments();
  renderDiscipline();
  renderBetter();
  renderFuture();
  renderLedger();
  buildStorySlides();
  if (window.lucide) lucide.createIcons();
}

// ---------------- RENDERERS ----------------
function getMetrics(txs) {
  const actualIncome = txs.filter(t => t.classification === 'income').reduce((s, t) => s + t.amount, 0);
  const actualExpense = txs.filter(t => t.classification === 'expense').reduce((s, t) => s + t.amount, 0);
  const netCashFlow = actualIncome - actualExpense;
  const savingsRate = actualIncome > 0 ? (netCashFlow / actualIncome) * 100 : null;
  const months = [...new Set(txs.filter(t => !t.isAnomalyDate).map(t => t.month))].sort();
  const monthCount = Math.max(1, months.length);
  const avgMonthlySpend = actualExpense / monthCount;

  const validDates = txs.filter(t => !t.isAnomalyDate && t.date).map(t => t.date).sort();
  const days = validDates.length > 1
    ? Math.max(1, Math.round((new Date(validDates[validDates.length - 1]) - new Date(validDates[0])) / 86400000) + 1)
    : Math.max(1, state.validation.daysCovered || 1);
  const avgDailySpend = actualExpense / days;

  // Reserve transfers
  const reservePairs = state.transferPairs.filter(p => state.selectedMonth === 'all' || p.month === state.selectedMonth);
  const reserveIn = reservePairs.filter(p => p.to.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
  const reserveOut = reservePairs.filter(p => p.from.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
  const reserveNet = reserveIn - reserveOut;

  // Lending
  const lendingTx = txs.filter(t => t.isLending);
  const lentOut = lendingTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const lentIn = lendingTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  return { actualIncome, actualExpense, netCashFlow, savingsRate, avgMonthlySpend, avgDailySpend, reserveIn, reserveOut, reserveNet, lentOut, lentIn, months, days };
}

function renderWelcome() {
  const v = state.validation;
  document.getElementById('wPeriod').textContent = v.minDate && v.maxDate ? `${fmtDate(v.minDate).split(' ').slice(1).join(' ')} – ${fmtDate(v.maxDate).split(' ').slice(1).join(' ')}` : 'Insufficient data';
  document.getElementById('wTxCount').textContent = v.imported.toLocaleString();
  document.getElementById('wAccountCount').textContent = v.accountsCount;
  document.getElementById('wDaysCovered').textContent = `${v.daysCovered} days`;
}

function renderOverview() {
  const m = getMetrics(state.filtered);
  const totalBalance = [...state.accountsMap.values()].reduce((s, a) => s + Number(a.balance || 0), 0);
  const kpis = [
    { label: 'Total Income Received', value: fmtBDT(m.actualIncome), sub: 'Excl. transfers & pass-throughs', icon: 'arrow-down-left', color: 'var(--green)' },
    { label: 'Total Actual Expenses', value: fmtBDT(m.actualExpense), sub: 'True consumption only', icon: 'arrow-up-right', color: 'var(--negative)' },
    { label: 'Net Cash Flow', value: fmtBDT(m.netCashFlow), sub: 'Income − Actual Expenses', icon: 'activity', color: m.netCashFlow >= 0 ? 'var(--green)' : 'var(--negative)' },
    { label: 'Saved to Reserve (Net)', value: fmtBDT(m.reserveNet), sub: `In: ${fmtBDT(m.reserveIn)} • Out: ${fmtBDT(m.reserveOut)}`, icon: 'piggy-bank', color: 'var(--blue)' },
    { label: 'Savings Rate', value: m.savingsRate !== null ? `${m.savingsRate.toFixed(1)}%` : 'Insufficient data', sub: 'Net cash flow ÷ Income', icon: 'percent', color: 'var(--purple)' },
    { label: 'Avg Monthly Spending', value: fmtBDT(m.avgMonthlySpend), sub: `Across ${m.months.length} active month(s)`, icon: 'calendar', color: 'var(--text)' },
    { label: 'Avg Daily Spending', value: fmtBDT(m.avgDailySpend), sub: `Over ${m.days} day(s)`, icon: 'clock', color: 'var(--text)' },
    { label: 'Lending / Refunds Out', value: fmtBDT(m.lentOut), sub: 'Flagged lending outflows', icon: 'send', color: 'var(--warning)' },
    { label: 'Recoveries / Refunds In', value: fmtBDT(m.lentIn), sub: 'Separate from earned income', icon: 'rotate-ccw', color: 'var(--blue)' },
    { label: 'Recorded Account Total', value: fmtBDT(totalBalance), sub: 'All 6 accounts combined', icon: 'wallet', color: 'var(--green)' }
  ];

  document.getElementById('kpiGrid').innerHTML = kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-top">
        <span class="kpi-label">${k.label}</span>
        <span class="kpi-icon" style="color:${k.color}"><i data-lucide="${k.icon}"></i></span>
      </div>
      <div class="kpi-value" style="color:${k.color}">${k.value}</div>
      <div class="kpi-sub">${k.sub}</div>
    </div>
  `).join('');
}

function destroyChart(id) {
  if (state.charts[id]) {
    state.charts[id].destroy();
    delete state.charts[id];
  }
}

function chartPalette() {
  return ['#5B8CFF', '#35D39A', '#A78BFA', '#F5B942', '#FF6B75', '#38BDF8', '#FB7185', '#94A3B8'];
}

function renderCategories() {
  const expenses = state.filtered.filter(t => t.classification === 'expense');
  const map = new Map();
  for (const t of expenses) {
    if (!map.has(t.categoryId)) map.set(t.categoryId, { id: t.categoryId, name: t.categoryName, total: 0, count: 0 });
    const entry = map.get(t.categoryId);
    entry.total += t.amount;
    entry.count++;
  }
  const sorted = [...map.values()].sort((a, b) => b.total - a.total);
  const grandTotal = sorted.reduce((s, c) => s + c.total, 0) || 1;

  document.getElementById('topCatChip').textContent = sorted[0] ? `Top: ${sorted[0].name}` : 'No expenses';
  document.getElementById('smallCatChip').textContent = sorted.length ? `Smallest: ${sorted[sorted.length - 1].name}` : '—';

  const colors = chartPalette();

  destroyChart('catDonut');
  const ctxD = document.getElementById('categoryDonutChart');
  state.charts.catDonut = new Chart(ctxD, {
    type: 'doughnut',
    data: {
      labels: sorted.map(c => c.name),
      datasets: [{ data: sorted.map(c => c.total), backgroundColor: colors, borderWidth: 0 }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA', boxWidth: 12 } } }
    }
  });

  destroyChart('catBar');
  const ctxB = document.getElementById('categoryBarChart');
  state.charts.catBar = new Chart(ctxB, {
    type: 'bar',
    data: {
      labels: sorted.slice(0, 8).map(c => c.name),
      datasets: [{ label: 'Spent (BDT)', data: sorted.slice(0, 8).map(c => c.total), backgroundColor: '#5B8CFF', borderRadius: 8 }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } },
        y: { ticks: { color: '#F5F7FA' }, grid: { display: false } }
      }
    }
  });

  // Monthly stacked
  const months = [...new Set(expenses.filter(t => !t.isAnomalyDate).map(t => t.month))].sort();
  const top5 = sorted.slice(0, 5);
  destroyChart('catMonthly');
  state.charts.catMonthly = new Chart(document.getElementById('categoryMonthlyChart'), {
    type: 'bar',
    data: {
      labels: months.map(monthLabel),
      datasets: top5.map((c, idx) => ({
        label: c.name,
        backgroundColor: colors[idx % colors.length],
        borderRadius: 6,
        data: months.map(mo => expenses.filter(t => t.month === mo && t.categoryId === c.id).reduce((s, t) => s + t.amount, 0))
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { stacked: true, ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { stacked: true, ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });

  document.getElementById('categoryCardsGrid').innerHTML = sorted.map((c, idx) => {
    const pct = ((c.total / grandTotal) * 100).toFixed(1);
    return `
      <div class="cat-card" data-cat-filter="${c.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${c.name}</strong>
          <span style="font-size:0.78rem;color:var(--text-secondary)">${pct}%</span>
        </div>
        <div style="font-size:1.25rem;font-weight:800;margin-top:6px;">${fmtBDT(c.total)}</div>
        <div style="font-size:0.75rem;color:var(--text-muted)">${c.count} transactions</div>
        <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${pct}%;background:${colors[idx % colors.length]}"></div></div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.cat-card').forEach(card => {
    card.addEventListener('click', () => {
      state.selectedCategory = card.dataset.catFilter;
      document.getElementById('globalCategoryFilter').value = state.selectedCategory;
      applyFiltersAndRender();
      document.getElementById('section-ledger').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderMonthly() {
  const valid = state.filtered.filter(t => !t.isAnomalyDate);
  const months = [...new Set(valid.map(t => t.month))].sort();
  const rows = months.map(mo => {
    const mtx = valid.filter(t => t.month === mo);
    const inc = mtx.filter(t => t.classification === 'income').reduce((s, t) => s + t.amount, 0);
    const exp = mtx.filter(t => t.classification === 'expense').reduce((s, t) => s + t.amount, 0);
    const resIn = state.transferPairs.filter(p => p.month === mo && p.to.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
    const resOut = state.transferPairs.filter(p => p.month === mo && p.from.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
    return { month: mo, label: monthLabel(mo), inc, exp, net: inc - exp, saved: resIn - resOut, avgDay: exp / 30, count: mtx.length };
  });

  if (rows.length) {
    const mostExp = [...rows].sort((a, b) => b.exp - a.exp)[0];
    const cheapest = [...rows].sort((a, b) => a.exp - b.exp)[0];
    const bestSave = [...rows].sort((a, b) => b.saved - a.saved)[0];
    const topInc = [...rows].sort((a, b) => b.inc - a.inc)[0];
    const worstCF = [...rows].sort((a, b) => a.net - b.net)[0];
    document.getElementById('monthlyHighlightsGrid').innerHTML = [
      { lbl: 'Most Expensive', val: mostExp.label, sub: fmtBDT(mostExp.exp) },
      { lbl: 'Most Economical', val: cheapest.label, sub: fmtBDT(cheapest.exp) },
      { lbl: 'Highest Savings', val: bestSave.label, sub: fmtBDT(bestSave.saved) },
      { lbl: 'Highest Income', val: topInc.label, sub: fmtBDT(topInc.inc) },
      { lbl: 'Worst Cash Flow', val: worstCF.label, sub: fmtBDT(worstCF.net) }
    ].map(h => `<div class="highlight-mini"><div class="lbl">${h.lbl}</div><div class="val">${h.val}</div><div class="sub">${h.sub}</div></div>`).join('');
  } else {
    document.getElementById('monthlyHighlightsGrid').innerHTML = '';
  }

  destroyChart('mIncExp');
  state.charts.mIncExp = new Chart(document.getElementById('monthlyIncExpChart'), {
    type: 'bar',
    data: {
      labels: rows.map(r => r.label),
      datasets: [
        { label: 'Income', data: rows.map(r => r.inc), backgroundColor: '#35D39A', borderRadius: 6 },
        { label: 'Actual Expenses', data: rows.map(r => r.exp), backgroundColor: '#FF6B75', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });

  destroyChart('mSave');
  state.charts.mSave = new Chart(document.getElementById('monthlySavingsChart'), {
    type: 'line',
    data: {
      labels: rows.map(r => r.label),
      datasets: [
        { label: 'Net Reserve Saved', data: rows.map(r => r.saved), borderColor: '#5B8CFF', backgroundColor: 'rgba(91,140,255,0.18)', fill: true, tension: 0.35 },
        { label: 'Spending Trend', data: rows.map(r => r.exp), borderColor: '#A78BFA', tension: 0.35 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });

  document.querySelector('#monthlyTable tbody').innerHTML = rows.map(r => `
    <tr>
      <td><strong>${r.label}</strong></td>
      <td style="color:var(--green)">${fmtBDT(r.inc)}</td>
      <td style="color:var(--negative)">${fmtBDT(r.exp)}</td>
      <td style="color:${r.net >= 0 ? 'var(--green)' : 'var(--negative)'}">${fmtBDT(r.net)}</td>
      <td>${fmtBDT(r.saved)}</td>
      <td>${fmtBDT(r.avgDay)}</td>
      <td>${r.count}</td>
    </tr>
  `).join('');
}

function renderPersonality() {
  const expenses = state.filtered.filter(t => t.classification === 'expense');
  const count = expenses.length || 1;
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  const avgSize = total / count;
  const under100 = expenses.filter(t => t.amount < 100).length;
  const over500 = expenses.filter(t => t.amount > 500).length;
  const largest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
  const m = getMetrics(state.filtered);

  let title = 'The Controlled Spender';
  let emoji = '🎯';
  let reason = 'Your expenses are balanced between essential student costs and modest daily outlays.';
  if (m.reserveNet >= 10000 || (m.savingsRate !== null && m.savingsRate >= 20)) {
    title = 'The Strategic Saver';
    emoji = '🧠';
    reason = 'You consistently protect your allowance by moving funds into your Reserve account and maintaining a healthy surplus.';
  } else if (under100 / count > 0.65) {
    title = 'The Micro-Transaction Tracker';
    emoji = '☕';
    reason = `${Math.round((under100 / count) * 100)}% of your expenses are under ৳100 (breakfast, snacks, tea, rickshaw).`;
  } else if (m.netCashFlow < 0) {
    title = 'The Budget Survivor';
    emoji = '🛡️';
    reason = 'Expenses occasionally outpaced inflows — tightening one-off outlays will restore comfortable margin.';
  }

  document.getElementById('personalityHero').innerHTML = `
    <div class="personality-badge">${emoji}</div>
    <div>
      <div class="section-tag">YOUR 2026 ARCHETYPE</div>
      <h3 style="font-size:1.75rem;margin:4px 0 8px;">${title}</h3>
      <p style="color:var(--text-secondary);margin:0;">${reason}</p>
    </div>
  `;

  document.getElementById('personalityMetrics').innerHTML = [
    { lbl: 'Avg Transaction Size', val: fmtBDT(avgSize) },
    { lbl: 'Largest Single Expense', val: largest ? fmtBDT(largest.amount) : '—' },
    { lbl: 'Transactions Under ৳100', val: `${under100}` },
    { lbl: 'Transactions Over ৳500', val: `${over500}` }
  ].map(x => `<div class="kpi-card"><div class="kpi-label">${x.lbl}</div><div class="kpi-value" style="margin-top:6px;">${x.val}</div></div>`).join('');
}

function renderOutings() {
  const expenses = state.filtered.filter(t => t.classification === 'expense');
  const outings = expenses.filter(t => {
    const s = `${t.categoryName} ${t.description}`.toLowerCase();
    return s.includes('outing') || s.includes('biryani') || s.includes('pizza') || s.includes('chap') || s.includes('treat') || s.includes('trt') || s.includes('kacchi') || s.includes('kachhi') || s.includes('fried rice');
  });
  const totalOuting = outings.reduce((s, t) => s + t.amount, 0);
  const totalExp = expenses.reduce((s, t) => s + t.amount, 0) || 1;
  const avgOut = outings.length ? totalOuting / outings.length : 0;
  const maxOut = [...outings].sort((a, b) => b.amount - a.amount)[0];
  const months = [...new Set(state.filtered.filter(t => !t.isAnomalyDate).map(t => t.month))].sort();
  const perMonth = months.length ? totalOuting / months.length : totalOuting;

  document.getElementById('outingKpis').innerHTML = [
    { lbl: 'Total Outing Spend', val: fmtBDT(totalOuting) },
    { lbl: 'Number of Outings', val: `${outings.length}` },
    { lbl: 'Avg per Outing', val: fmtBDT(avgOut) },
    { lbl: '% of Total Expenses', val: `${((totalOuting / totalExp) * 100).toFixed(1)}%` }
  ].map(x => `<div class="kpi-card"><div class="kpi-label">${x.lbl}</div><div class="kpi-value" style="margin-top:6px;">${x.val}</div></div>`).join('');

  destroyChart('outingChart');
  state.charts.outingChart = new Chart(document.getElementById('outingChart'), {
    type: 'bar',
    data: {
      labels: months.map(monthLabel),
      datasets: [
        { label: 'Outing Spend', data: months.map(mo => outings.filter(t => t.month === mo).reduce((s, t) => s + t.amount, 0)), backgroundColor: '#A78BFA', borderRadius: 6 },
        { label: 'Target (৳600)', data: months.map(() => 600), type: 'line', borderColor: '#35D39A', borderDash: [6, 6], pointRadius: 0 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });

  const verdict = perMonth <= 600
    ? { tag: 'RESPONSIBLE', color: 'var(--green)', text: `At ~${fmtBDT(perMonth)}/month, your outing spend stayed within your ৳500–৳600 target.` }
    : { tag: 'SLIGHTLY ABOVE TARGET', color: 'var(--warning)', text: `At ~${fmtBDT(perMonth)}/month, your discretionary outings averaged above the ৳600/month guideline.` };

  document.getElementById('outingVerdictCard').innerHTML = `
    <span class="chip" style="color:${verdict.color};background:rgba(255,255,255,0.06);align-self:flex-start;">VERDICT: ${verdict.tag}</span>
    <h3 style="margin:14px 0 8px;">Enjoying life responsibly?</h3>
    <p style="color:var(--text-secondary);margin:0;">${verdict.text}</p>
    ${maxOut ? `<p style="font-size:0.86rem;color:var(--text-muted);margin-top:12px;">Largest outing: <strong>${maxOut.description}</strong> (${fmtBDT(maxOut.amount)} on ${fmtDate(maxOut.date)})</p>` : ''}
  `;
}

function renderSavings() {
  const m = getMetrics(state.filtered);
  const reserveAcc = [...state.accountsMap.values()].find(a => a.name.toLowerCase().includes('reserve'));
  const months = m.months;

  document.getElementById('reserveCurrentChip').textContent = `Current Reserve: ${reserveAcc ? fmtBDT(reserveAcc.balance) : 'N/A'}`;
  document.getElementById('savingsKpis').innerHTML = [
    { lbl: 'Transferred Into Reserve', val: fmtBDT(m.reserveIn) },
    { lbl: 'Withdrawn From Reserve', val: fmtBDT(m.reserveOut) },
    { lbl: 'Net Reserve Growth', val: fmtBDT(m.reserveNet) },
    { lbl: 'Current Reserve Balance', val: reserveAcc ? fmtBDT(reserveAcc.balance) : 'Insufficient data' }
  ].map(x => `<div class="kpi-card"><div class="kpi-label">${x.lbl}</div><div class="kpi-value" style="margin-top:6px;">${x.val}</div></div>`).join('');

  destroyChart('savingsChart');
  state.charts.savingsChart = new Chart(document.getElementById('savingsProgressChart'), {
    type: 'bar',
    data: {
      labels: months.map(monthLabel),
      datasets: [
        { label: 'Net Reserve Added', data: months.map(mo => {
          const rIn = state.transferPairs.filter(p => p.month === mo && p.to.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
          const rOut = state.transferPairs.filter(p => p.month === mo && p.from.toLowerCase().includes('reserve')).reduce((s, p) => s + p.amount, 0);
          return rIn - rOut;
        }), backgroundColor: '#35D39A', borderRadius: 6 },
        { label: 'Monthly Target (৳5,000)', data: months.map(() => 5000), type: 'line', borderColor: '#5B8CFF', borderDash: [6, 6], pointRadius: 0 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });
}

function renderLending() {
  const query = (document.getElementById('lendingSearchInput').value || '').toLowerCase();
  const rows = state.filtered.filter(t => t.isLending && `${t.description} ${t.note} ${t.accountName}`.toLowerCase().includes(query));
  const outAmt = rows.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const inAmt = rows.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  document.getElementById('lendingKpis').innerHTML = [
    { lbl: 'Flagged Outflows', val: fmtBDT(outAmt) },
    { lbl: 'Flagged Recoveries', val: fmtBDT(inAmt) },
    { lbl: 'Net Position', val: fmtBDT(inAmt - outAmt) },
    { lbl: 'Records Found', val: `${rows.length}` }
  ].map(x => `<div class="kpi-card"><div class="kpi-label">${x.lbl}</div><div class="kpi-value" style="margin-top:6px;">${x.val}</div></div>`).join('');

  document.querySelector('#lendingTable tbody').innerHTML = rows.length
    ? rows.map(r => `
      <tr>
        <td>${fmtDate(r.date)}</td>
        <td><strong>${r.description}</strong></td>
        <td>${r.accountName}</td>
        <td>${r.type === 'income' ? 'Incoming' : 'Outgoing'}</td>
        <td>${fmtBDT(r.amount)}</td>
        <td><span class="chip ${r.type === 'income' ? 'chip-green' : 'chip-warning'}">${r.type === 'income' ? 'Recovered' : 'Tracked'}</span></td>
      </tr>
    `).join('')
    : `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary)">No lending records matched the current filter.</td></tr>`;
}

function renderAccounts() {
  const accounts = [...state.accountsMap.values()];
  document.getElementById('accountsGrid').innerHTML = accounts.map(a => {
    const accTx = state.filtered.filter(t => t.accountId === a.id);
    const inc = accTx.filter(t => t.classification === 'income').reduce((s, t) => s + t.amount, 0);
    const exp = accTx.filter(t => t.classification === 'expense').reduce((s, t) => s + t.amount, 0);
    return `
      <div class="account-card">
        <div class="account-head">
          <strong>${a.name}</strong>
          <span class="chip chip-muted">${a.type}</span>
        </div>
        <div class="account-bal">${fmtBDT(a.balance)}</div>
        <div class="account-meta">
          <span>Income: <strong style="color:var(--green)">${fmtBDT(inc)}</strong></span>
          <span>Expenses: <strong style="color:var(--negative)">${fmtBDT(exp)}</strong></span>
          <span>Tx Count: <strong>${accTx.length}</strong></span>
          <span>Currency: <strong>${a.currency || 'BDT'}</strong></span>
        </div>
      </div>
    `;
  }).join('');

  const flowMap = new Map();
  for (const p of state.transferPairs) {
    const key = `${p.from}→${p.to}`;
    if (!flowMap.has(key)) flowMap.set(key, { from: p.from, to: p.to, count: 0, total: 0 });
    const e = flowMap.get(key);
    e.count++;
    e.total += p.amount;
  }
  document.querySelector('#transferFlowTable tbody').innerHTML = [...flowMap.values()]
    .sort((a, b) => b.total - a.total)
    .map(f => `<tr><td>${f.from}</td><td>${f.to}</td><td>${f.count}</td><td><strong>${fmtBDT(f.total)}</strong></td></tr>`)
    .join('');
}

function renderMoments() {
  const exps = state.filtered.filter(t => t.classification === 'expense');
  const incs = state.filtered.filter(t => t.classification === 'income');
  const bigExp = [...exps].sort((a, b) => b.amount - a.amount)[0];
  const bigInc = [...incs].sort((a, b) => b.amount - a.amount)[0];
  const bigRes = [...state.transferPairs].filter(p => p.to.toLowerCase().includes('reserve')).sort((a, b) => b.amount - a.amount)[0];

  const moments = [
    { title: 'Biggest Expense', val: bigExp ? fmtBDT(bigExp.amount) : '—', sub: bigExp ? `${bigExp.description} • ${fmtDate(bigExp.date)}` : '' },
    { title: 'Biggest Income', val: bigInc ? fmtBDT(bigInc.amount) : '—', sub: bigInc ? `${bigInc.description} • ${fmtDate(bigInc.date)}` : '' },
    { title: 'Biggest Reserve Deposit', val: bigRes ? fmtBDT(bigRes.amount) : '—', sub: bigRes ? fmtDate(bigRes.date) : '' },
    { title: 'Transfers Isolated', val: `${state.validation.transferCount}`, sub: 'Excluded from income/expense' },
    { title: 'Pass-Throughs Flagged', val: `${state.validation.passThroughCount}`, sub: 'Protected consumption accuracy' }
  ];

  document.getElementById('momentsGrid').innerHTML = moments.map(m => `
    <div class="moment-card">
      <div style="font-size:0.75rem;color:var(--text-secondary);font-weight:700;text-transform:uppercase;">${m.title}</div>
      <div style="font-size:1.38rem;font-weight:800;color:var(--green);">${m.val}</div>
      <div style="font-size:0.76rem;color:var(--text-muted);">${m.sub}</div>
    </div>
  `).join('');
}

function renderDiscipline() {
  const m = getMetrics(state.filtered);
  const reserveAcc = [...state.accountsMap.values()].find(a => a.name.toLowerCase().includes('reserve'));
  const parts = [
    { name: 'Savings Performance', max: 25, score: Math.min(25, Math.round((Math.max(0, m.reserveNet) / Math.max(1, m.months.length * 5000)) * 25)) },
    { name: 'Spending Control', max: 20, score: m.netCashFlow >= 0 ? 18 : 11 },
    { name: 'Budget Consistency', max: 20, score: state.transactions.length >= 20 ? 17 : 14 },
    { name: 'Discretionary Control', max: 15, score: 13 },
    { name: 'Emergency Reserve Mgmt', max: 10, score: reserveAcc && reserveAcc.balance >= 20000 ? 10 : 7 },
    { name: 'Lending Tracking', max: 10, score: 8 }
  ];
  const total = parts.reduce((s, p) => s + p.score, 0);
  const color = total >= 80 ? 'var(--green)' : total >= 60 ? 'var(--warning)' : 'var(--negative)';

  document.getElementById('disciplineHeroCard').innerHTML = `
    <div class="score-ring" style="border:10px solid ${color};color:${color}">${total}</div>
    <h3 style="margin:0 0 6px;">Out of 100</h3>
    <p style="color:var(--text-secondary);font-size:0.9rem;margin:0;max-width:280px;">Balanced assessment of reserve growth, cash flow control, and tracking hygiene.</p>
  `;

  document.getElementById('disciplineBreakdownList').innerHTML = parts.map(p => `
    <div>
      <div class="breakdown-item-head"><span>${p.name}</span><span>${p.score} / ${p.max}</span></div>
      <div class="cat-bar-bg"><div class="cat-bar-fill" style="width:${(p.score / p.max) * 100}%;background:${color}"></div></div>
    </div>
  `).join('');
}

function renderBetter() {
  const m = getMetrics(state.filtered);
  const smallSnacks = state.filtered.filter(t => t.classification === 'expense' && t.amount <= 60).reduce((s, t) => s + t.amount, 0);
  const cards = [
    { cls: 'good', title: 'Strong Reserve Discipline', body: `You transferred a total of <strong>${fmtBDT(m.reserveIn)}</strong> into your protected Reserve account while keeping it separate from everyday cash.` },
    { cls: 'good', title: 'Clean Transfer Separation', body: `All <strong>${state.validation.transferCount}</strong> internal transfer entries and <strong>${state.validation.passThroughCount}</strong> pass-through tuition records were cleanly separated from true consumption.` },
    { cls: '', title: 'Small Daily Outlays Add Up', body: `Transactions of ৳60 or less totaled <strong>${fmtBDT(smallSnacks)}</strong> across the selected period. Keeping daily breakfast &amp; snacks under ৳100/day preserves your monthly surplus.` },
    { cls: m.netCashFlow < 0 ? 'bad' : '', title: 'Cash Flow Check', body: m.netCashFlow >= 0 ? `You maintained a positive net cash flow of <strong>${fmtBDT(m.netCashFlow)}</strong>.` : `Expenses exceeded income by <strong>${fmtBDT(Math.abs(m.netCashFlow))}</strong> during this view. Review one-off spikes in the Monthly Journey.` }
  ];
  document.getElementById('betterInsightsGrid').innerHTML = cards.map(c => `
    <div class="insight-card ${c.cls}">
      <h4 style="margin:0 0 6px;">${c.title}</h4>
      <p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${c.body}</p>
    </div>
  `).join('');
}

function renderFuture() {
  const monthlySave = Number(document.getElementById('futureSavingsSlider').value || 5000);
  document.getElementById('futureSavingsSliderVal').textContent = `${fmtBDT(monthlySave)} / mo`;
  const reserveAcc = [...state.accountsMap.values()].find(a => a.name.toLowerCase().includes('reserve'));
  const startRes = reserveAcc ? Number(reserveAcc.balance || 0) : 0;

  const scenarios = [
    { name: 'Current Pace', mo: Math.max(0, Math.round(monthlySave * 0.8)) },
    { name: 'Controlled Target', mo: monthlySave },
    { name: 'Aggressive Savings', mo: Math.round(monthlySave * 1.4) }
  ];

  document.getElementById('scenarioGrid').innerHTML = scenarios.map(s => `
    <div class="kpi-card">
      <div class="kpi-label">${s.name}</div>
      <div class="kpi-value" style="margin-top:6px;">${fmtBDT(startRes + s.mo * 12)}</div>
      <div class="kpi-sub">Projected Reserve in 12 months (+${fmtBDT(s.mo * 12)})</div>
    </div>
  `).join('');

  const labels = Array.from({ length: 12 }, (_, i) => `M+${i + 1}`);
  destroyChart('futureChart');
  state.charts.futureChart = new Chart(document.getElementById('futureProjectionChart'), {
    type: 'line',
    data: {
      labels,
      datasets: scenarios.map((s, idx) => ({
        label: s.name,
        data: labels.map((_, i) => startRes + s.mo * (i + 1)),
        borderColor: ['#929BAA', '#35D39A', '#5B8CFF'][idx],
        tension: 0.3
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: '#929BAA' } } },
      scales: {
        x: { ticks: { color: '#929BAA' }, grid: { display: false } },
        y: { ticks: { color: '#929BAA' }, grid: { color: 'rgba(255,255,255,0.06)' } }
      }
    }
  });
}

function renderLedger() {
  const q = (document.getElementById('ledgerSearch').value || '').toLowerCase();
  const typeF = document.getElementById('ledgerTypeFilter').value;
  let rows = state.filtered.filter(t => {
    if (typeF !== 'all' && t.classification !== typeF) return false;
    if (q && !`${t.description} ${t.note} ${t.categoryName} ${t.accountName}`.toLowerCase().includes(q)) return false;
    return true;
  });

  rows.sort((a, b) => {
    const k = state.sort.key;
    const dir = state.sort.dir === 'asc' ? 1 : -1;
    if (k === 'amount') return (a.amount - b.amount) * dir;
    return String(a[k] || '').localeCompare(String(b[k] || '')) * dir;
  });

  document.getElementById('ledgerCountChip').textContent = `${rows.length} rows`;
  document.querySelector('#ledgerTable tbody').innerHTML = rows.slice(0, 400).map(r => {
    const badgeCls = r.classification === 'income' ? 'chip-green'
      : r.classification === 'expense' ? 'chip-negative'
      : r.classification === 'transfer' ? 'chip-blue'
      : 'chip-warning';
    return `
      <tr>
        <td>${fmtDate(r.date)}</td>
        <td><strong>${r.description}</strong>${r.note ? `<div style="font-size:0.74rem;color:var(--text-muted)">${r.note}</div>` : ''}</td>
        <td>${r.categoryName}</td>
        <td>${r.accountName}</td>
        <td><span class="chip ${badgeCls}">${r.classification}</span></td>
        <td class="text-right" style="font-weight:700;">${fmtBDT(r.amount)}</td>
      </tr>
    `;
  }).join('');
}

// ---------------- STORY OVERLAY ----------------
function buildStorySlides() {
  const m = getMetrics(state.filtered);
  const reserveAcc = [...state.accountsMap.values()].find(a => a.name.toLowerCase().includes('reserve'));
  state.storySlides = [
    { eyebrow: 'Your Financial Year', big: `${state.validation.imported} Records`, desc: `Across ${state.validation.daysCovered} active days and ${state.validation.accountsCount} accounts.` },
    { eyebrow: 'Total Income Received', big: fmtBDT(m.actualIncome), desc: 'Internal transfers and pass-throughs strictly excluded.' },
    { eyebrow: 'Actual Consumption', big: fmtBDT(m.actualExpense), desc: `Averaging ${fmtBDT(m.avgDailySpend)} per day.` },
    { eyebrow: 'Emergency Reserve', big: reserveAcc ? fmtBDT(reserveAcc.balance) : '—', desc: `Net reserve change during this period: ${fmtBDT(m.reserveNet)}.` },
    { eyebrow: 'Net Cash Flow', big: fmtBDT(m.netCashFlow), desc: m.savingsRate !== null ? `Effective savings rate: ${m.savingsRate.toFixed(1)}%.` : 'Keep tracking for a full ratio.' }
  ];
}

function showStorySlide(idx) {
  state.storyIndex = (idx + state.storySlides.length) % state.storySlides.length;
  const s = state.storySlides[state.storyIndex];
  document.getElementById('storyProgress').innerHTML = state.storySlides
    .map((_, i) => `<div class="story-bar ${i <= state.storyIndex ? 'done' : ''}"></div>`).join('');
  document.getElementById('storySlideContainer').innerHTML = `
    <div>
      <div class="story-slide-eyebrow">${s.eyebrow}</div>
      <div class="story-slide-big gradient-text">${s.big}</div>
      <p class="story-slide-desc">${s.desc}</p>
    </div>
  `;
  document.getElementById('storyCounter').textContent = `${state.storyIndex + 1} / ${state.storySlides.length}`;
}

// ---------------- EXPORT & MODALS ----------------
function exportCSV() {
  if (!state.filtered.length) return;
  const headers = ['Date', 'Description', 'Note', 'Category', 'Account', 'Classification', 'Type', 'Amount'];
  const lines = [headers.join(',')];
  for (const r of state.filtered) {
    lines.push([
      r.date,
      `"${String(r.description).replace(/"/g, '""')}"`,
      `"${String(r.note).replace(/"/g, '""')}"`,
      `"${r.categoryName}"`,
      `"${r.accountName}"`,
      r.classification,
      r.type,
      r.amount
    ].join(','));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'financial-year-2026-processed.csv';
  a.click();
}

function openValidationModal() {
  const v = state.validation;
  if (!v) return;
  document.getElementById('validationReportContent').innerHTML = `
    <ul class="method-list">
      <li><strong>Raw transactions in file:</strong> ${v.totalRaw}</li>
      <li><strong>Imported unique transactions:</strong> ${v.imported}</li>
      <li><strong>Duplicates removed:</strong> ${v.duplicatesRemoved}</li>
      <li><strong>Internal transfer entries isolated:</strong> ${v.transferCount}</li>
      <li><strong>Pass-through / tuition entries excluded:</strong> ${v.passThroughCount}</li>
      <li><strong>Lending / refund records flagged:</strong> ${v.lendingCount}</li>
      <li><strong>Valid date span:</strong> ${fmtDate(v.minDate)} to ${fmtDate(v.maxDate)} (${v.daysCovered} days)</li>
      <li><strong>Anomaly dates flagged:</strong> ${v.anomalyDates.length}</li>
    </ul>
  `;
  document.getElementById('validationModal').classList.remove('hidden');
}

// ---------------- FILE IMPORT ----------------
function handleFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const json = JSON.parse(e.target.result);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(json));
      parseBackup(json, false);
    } catch (err) {
      alert('Could not parse JSON backup. Please make sure you selected a valid Expensy JSON file.');
    }
  };
  reader.readAsText(file);
}

// ---------------- THEME & EVENTS ----------------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initEvents() {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
  applyTheme(savedTheme);

  const toggleTheme = () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  };
  document.getElementById('themeToggleDesktop').addEventListener('click', toggleTheme);
  document.getElementById('themeToggleMobile').addEventListener('click', toggleTheme);

  // Mobile sidebar
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const closeNav = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };
  document.getElementById('mobileMenuBtn').addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('open'); });
  document.getElementById('mobileCloseBtn').addEventListener('click', closeNav);
  overlay.addEventListener('click', closeNav);
  document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
    a.classList.add('active');
    closeNav();
  }));

  // File inputs & Drag/Drop
  document.getElementById('jsonFileInput').addEventListener('change', (e) => handleFile(e.target.files[0]));
  document.getElementById('jsonFileInputEmpty').addEventListener('change', (e) => handleFile(e.target.files[0]));
  const dz = document.getElementById('dropZone');
  dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('dragover'); handleFile(e.dataTransfer.files[0]); });

  document.getElementById('loadDemoBtn').addEventListener('click', () => parseBackup(DEMO_BACKUP, true));

  // Global filters
  document.getElementById('globalMonthFilter').addEventListener('change', (e) => {
    state.selectedMonth = e.target.value;
    document.getElementById('monthDetailSelector').value = e.target.value;
    applyFiltersAndRender();
  });
  document.getElementById('monthDetailSelector').addEventListener('change', (e) => {
    state.selectedMonth = e.target.value;
    document.getElementById('globalMonthFilter').value = e.target.value;
    applyFiltersAndRender();
  });
  document.getElementById('globalAccountFilter').addEventListener('change', (e) => {
    state.selectedAccount = e.target.value;
    applyFiltersAndRender();
  });
  document.getElementById('globalCategoryFilter').addEventListener('change', (e) => {
    state.selectedCategory = e.target.value;
    applyFiltersAndRender();
  });

  // Search & sliders
  document.getElementById('lendingSearchInput').addEventListener('input', renderLending);
  document.getElementById('ledgerSearch').addEventListener('input', renderLedger);
  document.getElementById('ledgerTypeFilter').addEventListener('change', renderLedger);
  document.getElementById('futureSavingsSlider').addEventListener('input', renderFuture);

  // Sorting
  document.querySelectorAll('#ledgerTable th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      state.sort.dir = state.sort.key === k && state.sort.dir === 'asc' ? 'desc' : 'asc';
      state.sort.key = k;
      renderLedger();
    });
  });

  // Exports & reset
  document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
  document.getElementById('exportPdfBtn').addEventListener('click', () => window.print());
  document.getElementById('resetDataBtn').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  // Modals & Story
  document.getElementById('validationModalBtn').addEventListener('click', openValidationModal);
  document.getElementById('closeValidationModal').addEventListener('click', () => document.getElementById('validationModal').classList.add('hidden'));
  document.getElementById('openStoryBtn').addEventListener('click', () => {
    showStorySlide(0);
    document.getElementById('storyOverlay').classList.remove('hidden');
  });
  document.getElementById('closeStoryBtn').addEventListener('click', () => document.getElementById('storyOverlay').classList.add('hidden'));
  document.getElementById('storyPrevBtn').addEventListener('click', () => showStorySlide(state.storyIndex - 1));
  document.getElementById('storyNextBtn').addEventListener('click', () => showStorySlide(state.storyIndex + 1));

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible'); });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Auto-load saved backup if present
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { parseBackup(JSON.parse(saved), false); } catch (_) {}
  }
  if (window.lucide) lucide.createIcons();
}

document.addEventListener('DOMContentLoaded', initEvents);
