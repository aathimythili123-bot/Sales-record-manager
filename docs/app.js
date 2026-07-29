function permuteUnique(nums) {
  nums.sort((a, b) => a - b);
  const res = [];
  const used = new Array(nums.length).fill(false);
  const path = [];

  function backtrack() {
    if (path.length === nums.length) {
      res.push(path.slice());
      return;
    }

    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      if (i > 0 && nums[i] === nums[i - 1] && !used[i - 1]) continue;

      used[i] = true;
      path.push(nums[i]);
      backtrack();
      path.pop();
      used[i] = false;
    }
  }

  backtrack();
  return res;
}

function parseInput(raw) {
  if (!raw) return [];
  const parts = raw.trim().split(/[,\s]+/).filter(Boolean);
  const nums = parts.map(p => {
    const n = Number(p);
    return Number.isNaN(n) ? null : n;
  });
  if (nums.some(v => v === null)) return null;
  return nums;
}

document.getElementById('run').addEventListener('click', () => {
  const raw = document.getElementById('nums').value;
  const nums = parseInput(raw);
  const out = document.getElementById('results');
  const count = document.getElementById('count');
  if (nums === null) {
    out.textContent = 'Invalid input: please enter only numbers separated by commas or spaces.';
    count.textContent = '—';
    return;
  }
  const res = permuteUnique(nums);
  out.textContent = JSON.stringify(res, null, 2);
  count.textContent = `${res.length} unique permutation(s)`;
});

document.getElementById('download').addEventListener('click', () => {
  const raw = document.getElementById('nums').value;
  const nums = parseInput(raw);
  if (nums === null) return alert('Invalid input');
  const res = permuteUnique(nums);
  const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'permutations.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

document.getElementById('example').addEventListener('click', () => {
  document.getElementById('nums').value = '1,1,2';
});
