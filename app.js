// =============================================
// お知らせボード 本体
//  1. data.json を読み込む
//  2. タブ・キーワードで絞り込んで一覧を表示する
//  3. クリックで詳細を表示する
// =============================================

const CATEGORY_NAMES = { info: "お知らせ", event: "イベント", system: "システム" };

let notices = [];          // data.json の中身
let currentCategory = "all";
let keyword = "";

// ---------- 設定（config.js）を画面に反映 ----------
document.documentElement.style.setProperty("--accent", APP_CONFIG.accentColor);
document.getElementById("team-name").textContent = APP_CONFIG.teamName;
document.getElementById("version").textContent = APP_CONFIG.version;
document.getElementById("updated").textContent = new Date(document.lastModified).toLocaleString("ja-JP");

// ---------- どこで動いているかを表示 ----------
function detectEnvironment() {
  const { protocol, hostname } = location;
  if (protocol === "file:") return "ファイル直接（file://）";
  if (hostname === "localhost" || hostname === "127.0.0.1") return "ローカル環境";
  if (hostname.endsWith("github.io")) return "公開環境（GitHub Pages）";
  return "公開環境";
}
document.getElementById("env-badge").textContent = detectEnvironment();

// ---------- データ読み込み ----------
async function loadNotices() {
  try {
    // 相対パスで読み込む（cache: "no-store" で古いデータが残らないようにする）
    const res = await fetch("./data.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    notices = await res.json();
    render();
  } catch (e) {
    console.error("data.json の読み込みに失敗しました:", e);
    document.getElementById("error").hidden = false;
    document.getElementById("count").textContent = "";
  }
}

// ---------- 一覧表示 ----------
function render() {
  const list = document.getElementById("list");
  const kw = keyword.trim().toLowerCase();

  const filtered = notices
    .filter((n) => currentCategory === "all" || n.category === currentCategory)
    .filter((n) => !kw || (n.title + n.body).toLowerCase().includes(kw))
    .sort((a, b) => b.date.localeCompare(a.date));

  document.getElementById("count").textContent = `${filtered.length} 件`;
  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML = '<li class="empty">該当するお知らせはありません</li>';
    return;
  }

  for (const n of filtered) {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <div class="item-meta">
        <span class="label ${n.category}">${CATEGORY_NAMES[n.category] ?? n.category}</span>
        <span>${n.date}</span>
      </div>
      <p class="item-title"></p>`;
    li.querySelector(".item-title").textContent = n.title;
    li.addEventListener("click", () => openDetail(n));
    list.appendChild(li);
  }
}

// ---------- 詳細表示 ----------
function openDetail(n) {
  document.getElementById("detail-meta").textContent = `${CATEGORY_NAMES[n.category] ?? n.category} ・ ${n.date}`;
  document.getElementById("detail-title").textContent = n.title;
  document.getElementById("detail-body").textContent = n.body;
  document.getElementById("overlay").hidden = false;
}
function closeDetail() {
  document.getElementById("overlay").hidden = true;
}
document.getElementById("close").addEventListener("click", closeDetail);
document.getElementById("overlay").addEventListener("click", (e) => {
  if (e.target.id === "overlay") closeDetail();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDetail();
});

// ---------- タブ切替 ----------
document.getElementById("tabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  currentCategory = btn.dataset.category;
  render();
});

// ---------- キーワード検索 ----------
document.getElementById("search").addEventListener("input", (e) => {
  keyword = e.target.value;
  render();
});

loadNotices();
