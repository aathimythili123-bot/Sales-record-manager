// Simple client-side sales record manager
const STORAGE_KEY = 'srm_records_v1';

function requireAuth() {
  const user = JSON.parse(localStorage.getItem('srm_user') || 'null');
  if (!user) location.href = 'login.html';
  document.getElementById('userArea').textContent = `Signed in: ${user.username}`;
}

function loadRecords() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderTable() {
  const tbody = document.querySelector('#recordsTable tbody');
  tbody.innerHTML = '';
  const records = loadRecords();
  records.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.date}</td><td>${r.customer}</td><td>${r.product}</td><td>${r.amount.toFixed(2)}</td><td><button data-i="${i}" class="edit">Edit</button><button data-i="${i}" class="del">Del</button></td>`;
    tbody.appendChild(tr);
  });
}

function updateChart() {
  const records = loadRecords();
  // Aggregate by date
  const map = {};
  records.forEach(r => { map[r.date] = (map[r.date] || 0) + r.amount; });
  const labels = Object.keys(map).sort();
  const data = labels.map(d => map[d]);
  if (window._salesChart) {
    window._salesChart.data.labels = labels; window._salesChart.data.datasets[0].data = data; window._salesChart.update();
    return;
  }
  const ctx = document.getElementById('salesChart').getContext('2d');
  window._salesChart = new Chart(ctx, { type: 'line', data: { labels, datasets: [{ label: 'Sales', data, borderColor: '#3366ff', backgroundColor: 'rgba(51,102,255,0.1)' }] }, options: { responsive:true } });
}

function openRecordDialog(record, idx) {
  const dlg = document.getElementById('recordDialog');
  document.getElementById('rDate').value = record?.date || new Date().toISOString().slice(0,10);
  document.getElementById('rCustomer').value = record?.customer || '';
  document.getElementById('rProduct').value = record?.product || '';
  document.getElementById('rAmount').value = record?.amount || '';
  dlg.showModal();
  const form = document.getElementById('recordForm');
  function onSave(e){
    e.preventDefault();
    const rec = { date: document.getElementById('rDate').value, customer: document.getElementById('rCustomer').value, product: document.getElementById('rProduct').value, amount: Number(document.getElementById('rAmount').value) };
    const records = loadRecords();
    if (typeof idx === 'number') records[idx] = rec; else records.push(rec);
    saveRecords(records);
    dlg.close();
    form.removeEventListener('submit', onSave);
    renderTable(); updateChart();
  }
  form.addEventListener('submit', onSave);
  document.getElementById('cancel').onclick = () => { dlg.close(); form.removeEventListener('submit', onSave); };
}

function setup() {
  requireAuth();
  renderTable(); updateChart();

  document.getElementById('addBtn').addEventListener('click', () => openRecordDialog());

  document.getElementById('recordsTable').addEventListener('click', (e) => {
    if (e.target.classList.contains('edit')) {
      const i = Number(e.target.dataset.i); const records = loadRecords(); openRecordDialog(records[i], i);
    }
    if (e.target.classList.contains('del')) {
      const i = Number(e.target.dataset.i); const records = loadRecords(); records.splice(i,1); saveRecords(records); renderTable(); updateChart();
    }
  });

  document.getElementById('logout').addEventListener('click', () => { localStorage.removeItem('srm_user'); location.href='login.html'; });

  document.getElementById('importCsv').addEventListener('click', () => document.getElementById('csvFile').click());
  document.getElementById('csvFile').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => {
      const rows = reader.result.split(/\r?\n/).filter(Boolean).map(r => r.split(','));
      const records = rows.map(r => ({ date: r[0].trim(), customer: r[1].trim(), product: r[2].trim(), amount: Number(r[3]) || 0 }));
      saveRecords(loadRecords().concat(records)); renderTable(); updateChart();
    }; reader.readAsText(file);
  });

  document.getElementById('exportCsv').addEventListener('click', () => {
    const records = loadRecords(); const csv = records.map(r => `${r.date},${r.customer},${r.product},${r.amount}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='records.csv'; a.click(); URL.revokeObjectURL(url);
  });

  // seed sample data if empty
  if (loadRecords().length === 0) {
    saveRecords([ { date: new Date().toISOString().slice(0,10), customer: 'Acme', product: 'Widget', amount: 99.99 } ]);
    renderTable(); updateChart();
  }
}

document.addEventListener('DOMContentLoaded', setup);
