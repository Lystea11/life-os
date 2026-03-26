import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceClient();
  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

  // This month's transactions
  const { data: txs } = await db
    .from("transactions")
    .select("date, amount, type, category")
    .eq("user_id", user.id)
    .gte("date", monthStart)
    .order("date", { ascending: true });

  const rows = (txs ?? []).map((r) => ({ ...r, amount: Number(r.amount) }));

  let totalIncome = 0;
  let totalExpenses = 0;
  const catSpend: Record<string, number> = {};

  for (const r of rows) {
    if (r.type === "income") {
      totalIncome += r.amount;
    } else {
      totalExpenses += Math.abs(r.amount);
      catSpend[r.category] = (catSpend[r.category] || 0) + Math.abs(r.amount);
    }
  }

  const topEntry = Object.entries(catSpend).sort((a, b) => b[1] - a[1])[0];
  const topCategory = topEntry ? { name: topEntry[0], amount: topEntry[1] } : null;

  // Last 7 days daily net
  const last7Days: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const dayTxs = rows.filter((r) => r.date === ds);
    const net = dayTxs.reduce((s, r) => s + r.amount, 0);
    last7Days.push({ date: ds, amount: net });
  }

  return NextResponse.json({
    netBalance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    topCategory,
    last7Days,
  });
}
