const fallbackData = {
  customers: [
    {
      id: 1,
      name: 'Amina Khan',
      email: 'amina.khan@email.com',
      city: 'Dubai',
      accountType: 'Premium',
      income: 180000,
      purpose: 'First home',
      notes: 'Seeking a 90% financing option for a family residence.',
      status: 'Pre-approved',
      riskScore: 74,
    },
  ],
  accounts: [
    { id: 'CHK-1001', type: 'Current Account', balance: 12450, owner: 'Amina Khan' },
    { id: 'SAV-1002', type: 'Savings Account', balance: 58500, owner: 'Amina Khan' },
    { id: 'MOR-2001', type: 'Mortgage Account', balance: 320000, owner: 'Amina Khan' },
  ],
  transactions: [
    { id: 1, date: '2026-07-12', description: 'Salary credit', amount: 18000, type: 'credit' },
    { id: 2, date: '2026-07-10', description: 'Property valuation fee', amount: -950, type: 'debit' },
    { id: 3, date: '2026-07-08', description: 'Utilities payment', amount: -320, type: 'debit' },
  ],
  documents: [
    { name: 'Identity proof', status: 'Complete' },
    { name: 'Salary certificate', status: 'Complete' },
    { name: 'Property valuation', status: 'Pending' },
    { name: 'Bank statements', status: 'Review' },
  ],
  approvals: [
    { stage: 'Eligibility check', status: 'Approved' },
    { stage: 'Credit assessment', status: 'In progress' },
    { stage: 'Legal review', status: 'Pending' },
  ],
};

let appData = { ...fallbackData };

function formatCurrency(value) {
  return new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED', maximumFractionDigits: 0 }).format(value);
}

function loadData() {
  const stored = localStorage.getItem('banking-mortgage-state');
  if (stored) {
    try {
      appData = JSON.parse(stored);
      return;
    } catch (error) {
      console.warn('Could not parse stored state.', error);
    }
  }

  const loadFromJson = async () => {
    try {
      const response = await fetch('./data.json');
      if (!response.ok) throw new Error('Could not load data.json');
      const json = await response.json();
      appData = { ...fallbackData, ...json };
      persistData();
      render();
    } catch (error) {
      console.info('Using built-in fallback data.', error);
      persistData();
      render();
    }
  };

  loadFromJson();
}

function persistData() {
  localStorage.setItem('banking-mortgage-state', JSON.stringify(appData));
}

function renderStats() {
  const totalBalance = appData.accounts.reduce((sum, account) => sum + account.balance, 0);
  const activeCustomers = appData.customers.length;
  const openDocuments = appData.documents.filter((item) => item.status !== 'Complete').length;
  const approvalScore = Math.round(appData.customers.reduce((sum, customer) => sum + customer.riskScore, 0) / Math.max(activeCustomers, 1));

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat"><div class="label">Total portfolio</div><div class="value">${formatCurrency(totalBalance)}</div></div>
    <div class="stat"><div class="label">Active customers</div><div class="value">${activeCustomers}</div></div>
    <div class="stat"><div class="label">Pending documents</div><div class="value">${openDocuments}</div></div>
    <div class="stat"><div class="label">Risk score</div><div class="value">${approvalScore}/100</div></div>
  `;

  document.getElementById('heroSummary').textContent = `${activeCustomers} onboarded customers • ${openDocuments} pending actions`; 
  const badges = ['Digital onboarding', 'Mortgage pre-approval', 'Secure document exchange'];
  document.getElementById('heroBadges').innerHTML = badges.map((badge) => `<span class="pill">${badge}</span>`).join('');
}

function renderCustomers() {
  const container = document.getElementById('customerList');
  container.innerHTML = `
    <h3>Recent onboarding records</h3>
    <table>
      <thead><tr><th>Name</th><th>Status</th><th>Income</th></tr></thead>
      <tbody>
        ${appData.customers.map((customer) => `
          <tr>
            <td>${customer.name}</td>
            <td>${customer.status}</td>
            <td>${formatCurrency(customer.income)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  const riskPanel = document.getElementById('riskPanel');
  const latest = appData.customers[appData.customers.length - 1];
  riskPanel.innerHTML = `
    <h3>Latest risk profile</h3>
    <p><strong>${latest.name}</strong> • ${latest.city}</p>
    <p class="muted">Risk score: <strong>${latest.riskScore}/100</strong></p>
    <p class="muted">Suggested next step: ${latest.riskScore > 70 ? 'Proceed to credit assessment' : 'Collect additional income evidence'}</p>
    <p class="muted">Purpose: ${latest.purpose}</p>
  `;
}

function renderMortgage() {
  const container = document.getElementById('mortgageResult');
  const propertyValue = Number(document.getElementById('propertyValue').value || 0);
  const loanAmount = Number(document.getElementById('loanAmount').value || 0);
  const rate = Number(document.getElementById('interestRate').value || 0) / 100 / 12;
  const termMonths = Number(document.getElementById('termYears').value || 0) * 12;
  const ltv = (loanAmount / propertyValue) * 100;
  const monthlyPayment = rate > 0 && termMonths > 0
    ? (loanAmount * rate) / (1 - Math.pow(1 + rate, -termMonths))
    : 0;

  container.innerHTML = `
    <h3>Mortgage pre-approval</h3>
    <p><strong>Estimated monthly payment:</strong> ${formatCurrency(monthlyPayment)}</p>
    <p><strong>Loan-to-value:</strong> ${ltv.toFixed(1)}%</p>
    <p><strong>Affordability status:</strong> ${ltv > 80 ? '<span class="warning">High leverage</span>' : '<span class="success">Within target range</span>'}</p>
    <p class="muted">This estimate uses a standard amortizing calculation for planning and early decisioning.</p>
  `;
}

function renderAccounts() {
  document.getElementById('accountsPanel').innerHTML = `
    <h3>Accounts</h3>
    <table>
      <thead><tr><th>Account</th><th>Type</th><th>Balance</th></tr></thead>
      <tbody>
        ${appData.accounts.map((account) => `<tr><td>${account.id}</td><td>${account.type}</td><td>${formatCurrency(account.balance)}</td></tr>`).join('')}
      </tbody>
    </table>
  `;

  document.getElementById('transactionsPanel').innerHTML = `
    <h3>Recent transactions</h3>
    <table>
      <thead><tr><th>Date</th><th>Detail</th><th>Amount</th></tr></thead>
      <tbody>
        ${appData.transactions.map((item) => `
          <tr>
            <td>${item.date}</td>
            <td>${item.description}</td>
            <td class="${item.type === 'credit' ? 'success' : 'danger'}">${item.type === 'credit' ? '+' : '-'}${formatCurrency(Math.abs(item.amount))}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderDocuments() {
  document.getElementById('documentPanel').innerHTML = `
    <h3>Document checklist</h3>
    <ul class="list">
      ${appData.documents.map((doc) => `<li>${doc.name} — <span class="${doc.status === 'Complete' ? 'success' : 'warning'}">${doc.status}</span></li>`).join('')}
    </ul>
  `;

  document.getElementById('approvalPanel').innerHTML = `
    <h3>Approval stages</h3>
    <ul class="list">
      ${appData.approvals.map((stage) => `<li>${stage.stage} — <span class="${stage.status === 'Approved' ? 'success' : 'warning'}">${stage.status}</span></li>`).join('')}
    </ul>
  `;
}

function render() {
  renderStats();
  renderCustomers();
  renderMortgage();
  renderAccounts();
  renderDocuments();
}

function handleOnboarding(event) {
  event.preventDefault();
  const data = new FormData(event.target);
  const customer = {
    id: Date.now(),
    name: data.get('name'),
    email: data.get('email'),
    city: data.get('city'),
    accountType: data.get('accountType'),
    income: Number(data.get('income') || 0),
    purpose: data.get('purpose'),
    notes: data.get('notes'),
    status: 'New review',
    riskScore: Math.min(95, 55 + Math.round(Number(data.get('income') || 0) / 5000)),
  };
  appData.customers.push(customer);
  persistData();
  render();
  event.target.reset();
}

function attachEvents() {
  document.getElementById('onboardingForm').addEventListener('submit', handleOnboarding);
  document.getElementById('calculateBtn').addEventListener('click', renderMortgage);
  ['propertyValue', 'loanAmount', 'interestRate', 'termYears'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderMortgage);
  });

  document.querySelectorAll('.nav button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.nav button').forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      const target = document.getElementById(button.dataset.target);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

loadData();
attachEvents();
