// Column adding and subtracting, worked out one place at a time.
// Arrays run from the biggest place to the ones.
export function columnWork(a, b, op) {
  const len = Math.max(String(a).length, String(b).length);
  const split = (n) => String(n).padStart(len, "0").split("").map(Number);
  const A = split(a), B = split(b), top = Array(len).fill(""), now = [...A];
  let carries = 0, borrows = 0;
  if (op === "+") {
    let c = 0;
    for (let i = len - 1; i >= 0; i--) { if (c) top[i] = 1; const t = A[i] + B[i] + c; c = t > 9 ? 1 : 0; carries += c; }
    return { A, B, top, carries, noCarry: Number(A.map((x, i) => (x + B[i]) % 10).join("")) };
  }
  for (let i = len - 1; i > 0; i--) {
    if (now[i] >= B[i]) continue;
    let j = i - 1;
    while (now[j] === 0) j--; // skip over zeros to the nearest place with something to trade
    now[j]--; borrows++;
    for (let k = j + 1; k < i; k++) { now[k] = 9; borrows++; }
    now[i] += 10;
  }
  now.forEach((x, i) => { if (x !== A[i]) top[i] = x; });
  return {
    A, B, top, now, borrows,
    flipped: Number(A.map((x, i) => Math.abs(x - B[i])).join("")), // took the smaller digit from the bigger one
    forgot: Number(A.map((x, i) => (x - B[i] + 10) % 10).join("")), // traded, but left the next place as it was
  };
}
