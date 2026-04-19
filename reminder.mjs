import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://lnljprrdxwfsdorqovew.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxubGpwcnJkeHdmc2RvcnFvdmV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1Mjg0MDksImV4cCI6MjA5MjEwNDQwOX0.WIyX6-0o3rdkwywnFKhNYVvnMWIxXZ1Kyb9WkrN-d3E';
const TELEGRAM_TOKEN = '8644673879:AAHXm57E8MXspMXuGuZYRGNBq18WIWb1Z2Y';
const TELEGRAM_CHAT_ID = '1645408902';
const DASHBOARD_URL = 'https://vibrant-followup.netlify.app';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

function getISTHour() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.getHours();
}

function getTodayIST() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().split('T')[0];
}

function getTomorrowIST() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  ist.setDate(ist.getDate() + 1);
  return ist.toISOString().split('T')[0];
}

async function sendTelegram(message) {
  const url = `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    })
  });
  const data = await res.json();
  if (!data.ok) console.error('Telegram error:', data);
  return data;
}

function buildPersonalMessage(name, tasks, isMorning) {
  const today = getTodayIST();
  const tomorrow = getTomorrowIST();
  const overdue    = tasks.filter(t => t.deadline && t.deadline < today);
  const dueToday   = tasks.filter(t => t.deadline === today);
  const dueTomorrow= tasks.filter(t => t.deadline === tomorrow);
  const pending    = tasks.filter(t => !t.deadline || t.deadline > tomorrow);

  if (tasks.length === 0) {
    return `👤 <b>${name}</b>\n✅ No pending tasks — great work!`;
  }

  let msg = `👤 <b>${name}</b>\n`;
  msg += isMorning ? `Good morning ${name} 👋\n\n` : `Afternoon check-in ${name} 🕑\n\n`;

  if (overdue.length > 0) {
    msg += `🔴 <b>Overdue:</b>\n`;
    overdue.forEach(t => {
      const days = Math.floor((Date.now() - new Date(t.deadline).getTime()) / 86400000);
      msg += `  • ${t.title} (${days}d late)\n`;
    });
    msg += '\n';
  }
  if (dueToday.length > 0) {
    msg += `🟡 <b>Due today:</b>\n`;
    dueToday.forEach(t => { msg += `  • ${t.title}\n`; });
    msg += '\n';
  }
  if (isMorning && dueTomorrow.length > 0) {
    msg += `📅 <b>Due tomorrow:</b>\n`;
    dueTomorrow.forEach(t => { msg += `  • ${t.title}\n`; });
    msg += '\n';
  }
  if (pending.length > 0) {
    msg += `📋 <b>Other pending:</b>\n`;
    pending.slice(0, 3).forEach(t => { msg += `  • ${t.title}\n`; });
    if (pending.length > 3) msg += `  ...and ${pending.length - 3} more\n`;
    msg += '\n';
  }
  msg += `👉 ${DASHBOARD_URL}`;
  return msg;
}

function buildGroupMessage(allTasks, isMorning) {
  const today    = getTodayIST();
  const tomorrow = getTomorrowIST();
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const dateStr = ist.toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' });

  const overdue    = allTasks.filter(t => t.deadline && t.deadline < today);
  const dueToday   = allTasks.filter(t => t.deadline === today);
  const dueTomorrow= allTasks.filter(t => t.deadline === tomorrow);
  const staffList  = ['Mahendra','Pintu','Saurabh','Amin Master'];

  let msg = isMorning
    ? `☀️ <b>VIBRANT CLOTHING — MORNING BRIEF</b>\n`
    : `🕑 <b>VIBRANT CLOTHING — AFTERNOON BRIEF</b>\n`;
  msg += `📆 ${dateStr}\n━━━━━━━━━━━━━━━━━━━━\n\n`;

  msg += `📊 <b>Today's snapshot:</b> ${allTasks.length} pending`;
  if (overdue.length)   msg += ` | 🔴 ${overdue.length} overdue`;
  if (dueToday.length)  msg += ` | 🟡 ${dueToday.length} due today`;
  msg += '\n\n';

  if (dueToday.length > 0) {
    msg += `📌 <b>Focus for today:</b>\n`;
    dueToday.forEach(t => { msg += `  • ${t.title}${t.assign ? ` — ${t.assign}` : ''}\n`; });
    msg += '\n';
  }

  if (overdue.length > 0) {
    msg += `🔴 <b>Needs urgent attention:</b>\n`;
    overdue.forEach(t => {
      const days = Math.floor((Date.now() - new Date(t.deadline).getTime()) / 86400000);
      msg += `  • ${t.title}${t.assign ? ` — ${t.assign}` : ''} (${days}d late)\n`;
    });
    msg += '\n';
  }

  if (isMorning && dueTomorrow.length > 0) {
    msg += `📅 <b>Due tomorrow:</b>\n`;
    dueTomorrow.forEach(t => { msg += `  • ${t.title}${t.assign ? ` — ${t.assign}` : ''}\n`; });
    msg += '\n';
  }

  msg += `👥 <b>Team load:</b>\n`;
  staffList.forEach(name => {
    const mine = allTasks.filter(t => t.assign === name);
    const myOverdue = mine.filter(t => t.deadline && t.deadline < today).length;
    if (mine.length > 0) {
      msg += `  • ${name}: ${mine.length} task${mine.length > 1 ? 's' : ''}`;
      if (myOverdue > 0) msg += ` 🔴`;
      msg += '\n';
    }
  });

  msg += `\n👉 ${DASHBOARD_URL}`;
  return msg;
}

export default async function handler(req, context) {
  try {
    const { data: rows, error } = await sb.from('tasks').select('*').eq('done', false);
    if (error) throw error;

    const tasks = (rows || []).map(r => ({
      id: r.id,
      title: r.title,
      cat: r.cat,
      assign: r.assign || '',
      deadline: r.deadline || '',
      priority: r.priority || 'medium'
    }));

    const staffList = ['Self', 'Mahendra', 'Pintu', 'Saurabh', 'Amin Master'];
    const isMorning = getISTHour() < 13;
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    const timeStr = ist.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    // ── PART 1: Header + personal messages ──
    let part1 = isMorning
      ? `🌅 <b>VIBRANT OPS — MORNING SUMMARY</b>\n`
      : `☕ <b>VIBRANT OPS — AFTERNOON SUMMARY</b>\n`;
    part1 += `🕐 ${timeStr} IST\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    part1 += `<b>📋 PERSONAL MESSAGES</b>\n<i>(copy &amp; paste to each person)</i>\n\n`;

    for (const name of staffList) {
      const myTasks = tasks.filter(t => t.assign === name);
      if (myTasks.length > 0) {
        part1 += buildPersonalMessage(name, myTasks, isMorning);
        part1 += '\n\n➖➖➖➖➖➖➖➖➖➖\n\n';
      }
    }

    // ── PART 2: Group message ──
    let part2 = `<b>👥 GROUP MESSAGE</b>\n<i>(copy &amp; paste to your team group)</i>\n\n`;
    part2 += buildGroupMessage(tasks, isMorning);

    // Send both parts
    await sendTelegram(part1.length > 4000 ? part1.substring(0, 3990) + '...' : part1);
    await sendTelegram(part2);

    return new Response(JSON.stringify({ ok: true, tasks: tasks.length, time: timeStr }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (err) {
    console.error('Reminder error:', err);
    await sendTelegram(`⚠️ Vibrant Ops reminder failed:\n${err.message}`);
    return new Response(JSON.stringify({ ok: false, error: err.message }), { status: 500 });
  }
}

export const config = {
  schedule: '30 3 * * *,30 8 * * *'
};
