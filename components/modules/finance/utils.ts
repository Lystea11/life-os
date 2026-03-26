const SYM_MAP: Record<string, string> = { USD: "$", JPY: "¥", EUR: "€", GBP: "£" };

let _cur = "JPY";

export function setCur(c: string) {
  _cur = c;
}
export function getCur() {
  return _cur;
}
export function sym() {
  return SYM_MAP[_cur] || _cur + " ";
}
export function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: _cur,
    maximumFractionDigits: 0,
  }).format(n);
}
export function fmtF(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: _cur,
    minimumFractionDigits: _cur === "JPY" ? 0 : 2,
  }).format(n);
}
export function fmtAxis(v: number) {
  const s = v < 0 ? "-" : "";
  const val = Math.abs(v);
  return `${s}${sym()}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`;
}
