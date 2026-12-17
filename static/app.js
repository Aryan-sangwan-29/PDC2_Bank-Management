const PAGE_META = {
    home: {
        path: "/",
        title: "Dashboard",
        subtitle: "Monitor balances, accounts, and latest ledger movements"
    },
    accounts: {
        path: "/accounts",
        title: "Accounts",
        subtitle: "Create new accounts, look up balances, and delete accounts"
    },
    transactions: {
        path: "/transactions",
        title: "Transactions",
        subtitle: "Deposit, withdraw, or transfer funds between accounts"
    },
    history: {
        path: "/history",
        title: "Transaction History",
        subtitle: "View complete single-line passbook statements by account"
    }
};

let state = JSON.parse(document.getElementById("initial-state").textContent);
let currentPage = document.body.dataset.initialPage || "home";
let selectedCheckAcc = "";
let selectedHistoryAcc = "";
let pendingDeleteAcc = "";
let alertTimer = null;

function esc(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function money(value) {
    const num = Number(value || 0);
    return num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function isInflow(txType) {
    return txType === "Opening Deposit" || txType === "Deposit" || txType === "Transfer In";
}

function badgeClass(txType) {
    if (txType === "Opening Deposit" || txType === "Deposit") return "badge-in";
    if (txType === "Withdraw") return "badge-out";
    if (txType === "Transfer In") return "badge-tin";
    return "badge-tout";
}

function showAlert(message, kind) {
    const box = document.getElementById("alert-box");
    clearTimeout(alertTimer);
    box.innerHTML = `<div class="alert ${kind}"><span>${esc(message)}</span><button type="button" class="alert-close" id="alert-close-btn" aria-label="Close">&times;</button></div>`;
    document.getElementById("alert-close-btn").addEventListener("click", () => {
        box.innerHTML = "";
    });
    if (kind === "success") {
        alertTimer = setTimeout(() => {
            box.innerHTML = "";
        }, 6000);
    }
}

function applyPrefill(accNo) {
    if (!accNo) return;
    document.getElementById("dep-acc").value = accNo;
    document.getElementById("wd-acc").value = accNo;
    document.getElementById("tr-from").value = accNo;
}

function switchPage(page, pushUrl = true, params = {}) {
    if (!PAGE_META[page]) page = "home";
    currentPage = page;

    document.querySelectorAll(".nav-link").forEach((el) => {
        el.classList.toggle("active", el.dataset.nav === page);
    });
    document.querySelectorAll(".page-view").forEach((el) => {
        el.classList.toggle("active", el.id === `view-${page}`);
    });

    const meta = PAGE_META[page];
    document.getElementById("page-title").textContent = meta.title;
    document.getElementById("page-subtitle").textContent = meta.subtitle;

    let shouldRender = false;
    if (params.acc !== undefined) {
        applyPrefill(params.acc);
    }
    if (params.check_acc !== undefined) {
        selectedCheckAcc = params.check_acc;
        document.getElementById("check-acc").value = params.check_acc;
        shouldRender = true;
    }
    if (params.history_acc !== undefined) {
        selectedHistoryAcc = params.history_acc;
        document.getElementById("history-acc").value = params.history_acc;
        shouldRender = true;
    }

    if (shouldRender) {
        render();
    }

    if (pushUrl) {
        const search = new URLSearchParams();
        if (page === "accounts" && params.check_acc) search.set("check_acc", params.check_acc);
        if (page === "transactions" && params.acc) search.set("acc", params.acc);
        if (page === "history" && params.history_acc) search.set("history_acc", params.history_acc);
        const query = search.toString();
        const url = query ? `${meta.path}?${query}` : meta.path;
        window.history.pushState({ page }, "", url);
    }

    window.scrollTo(0, 0);
}

function renderSummary() {
    const accounts = state.accounts || {};
    const txs = state.transactions || [];
    const accCount = Object.keys(accounts).length;
    const total = Number(state.total_balance || 0);
    const avg = accCount > 0 ? total / accCount : 0;
    const label = `${accCount} active account${accCount !== 1 ? "s" : ""}`;

    document.getElementById("sidebar-total-balance").textContent = `Rs. ${money(total)}`;
    document.getElementById("sidebar-acc-count").textContent = label;
    document.getElementById("header-total-balance").textContent = `Rs. ${money(total)}`;
    document.getElementById("hero-amount").textContent = `Rs. ${money(total)}`;
    document.getElementById("hero-caption").textContent = `Live balance across ${accCount} registered bank account${accCount !== 1 ? "s" : ""}.`;
    document.getElementById("kpi-acc-count").textContent = String(accCount);
    document.getElementById("kpi-tx-count").textContent = String(txs.length);
    document.getElementById("kpi-avg-bal").textContent = `Rs. ${money(avg)}`;
    document.getElementById("accounts-count-desc").textContent = `${accCount} total account${accCount !== 1 ? "s" : ""} stored in ledger`;
}

function renderRecentTx() {
    const wrap = document.getElementById("home-recent-wrap");
    const accounts = state.accounts || {};
    const recent = (state.transactions || []).slice(-6).reverse();

    if (recent.length === 0) {
        wrap.innerHTML = `<div class="empty-state">No transactions recorded yet.</div>`;
        return;
    }

    const rows = recent.map((tx) => {
        const owner = accounts[tx.account_no];
        const name = owner ? owner.name : "Unknown";
        const inflow = isInflow(tx.type);
        const sign = inflow ? "+" : "-";
        return `
            <tr>
                <td class="col-date">${esc(tx.time)}</td>
                <td>
                    <a href="/history?history_acc=${encodeURIComponent(tx.account_no)}" data-nav="history" data-history="${esc(tx.account_no)}" class="table-link mono">${esc(tx.account_no)}</a>
                    <span class="cell-sep">&middot;</span>
                    <span>${esc(name)}</span>
                </td>
                <td><span class="badge ${badgeClass(tx.type)}">${esc(tx.type)}</span></td>
                <td class="num col-amount ${inflow ? "amt-in" : "amt-out"}">${sign} Rs. ${money(tx.amount)}</td>
                <td class="num col-balance">Rs. ${money(tx.balance)}</td>
            </tr>
        `;
    }).join("");

    wrap.innerHTML = `
        <span class="scroll-hint">Swipe horizontally to view all columns</span>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Date &amp; Time</th>
                        <th>Account</th>
                        <th>Type</th>
                        <th class="num">Amount</th>
                        <th class="num">Balance</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderHomeAccounts() {
    const wrap = document.getElementById("home-accounts-wrap");
    const entries = Object.entries(state.accounts || {});

    if (entries.length === 0) {
        wrap.innerHTML = `<div class="empty-state">No accounts found yet. Create your first account to get started.</div>`;
        return;
    }

    const rows = entries.map(([accNo, info]) => `
        <tr>
            <td class="mono">${esc(accNo)}</td>
            <td class="strong-cell">${esc(info.name)}</td>
            <td class="num col-balance">Rs. ${money(info.balance)}</td>
            <td class="num action-cell">
                <a href="/history?history_acc=${encodeURIComponent(accNo)}" data-nav="history" data-history="${esc(accNo)}" class="chip-link">Open</a>
                <button type="button" class="chip-link chip-danger" data-delete-acc="${esc(accNo)}">Delete</button>
            </td>
        </tr>
    `).join("");

    wrap.innerHTML = `
        <span class="scroll-hint">Swipe horizontally to view all columns</span>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Account No</th>
                        <th>Holder Name</th>
                        <th class="num">Balance</th>
                        <th class="num">Actions</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderCheckResult() {
    const box = document.getElementById("check-result");
    if (!selectedCheckAcc) {
        box.innerHTML = "";
        return;
    }

    const acc = (state.accounts || {})[selectedCheckAcc];
    if (!acc) {
        box.innerHTML = `<div class="inline-error">Account number ${esc(selectedCheckAcc)} was not found.</div>`;
        return;
    }

    box.innerHTML = `
        <div class="account-spotlight">
            <div class="spotlight-top">
                <div>
                    <span class="spotlight-label">Account Holder</span>
                    <div class="spotlight-name">${esc(acc.name)}</div>
                </div>
                <span class="mono spotlight-acc">#${esc(selectedCheckAcc)}</span>
            </div>
            <div class="spotlight-bal">Rs. ${money(acc.balance)}</div>
            <div class="spotlight-actions">
                <a href="/transactions?acc=${encodeURIComponent(selectedCheckAcc)}" data-nav="transactions" data-acc="${esc(selectedCheckAcc)}" class="chip-link">Transact</a>
                <a href="/history?history_acc=${encodeURIComponent(selectedCheckAcc)}" data-nav="history" data-history="${esc(selectedCheckAcc)}" class="chip-link chip-gold">View History</a>
                <button type="button" class="chip-link chip-danger" data-delete-acc="${esc(selectedCheckAcc)}">Delete Account</button>
            </div>
        </div>
    `;
}

function renderAccountsTable() {
    const wrap = document.getElementById("accounts-table-wrap");
    const entries = Object.entries(state.accounts || {});

    if (entries.length === 0) {
        wrap.innerHTML = `<div class="empty-state">No accounts found yet.</div>`;
        return;
    }

    const rows = entries.map(([accNo, info]) => `
        <tr>
            <td class="mono">${esc(accNo)}</td>
            <td class="strong-cell">${esc(info.name)}</td>
            <td class="num col-balance">Rs. ${money(info.balance)}</td>
            <td class="num action-cell">
                <a href="/transactions?acc=${encodeURIComponent(accNo)}" data-nav="transactions" data-acc="${esc(accNo)}" class="chip-link">Transact</a>
                <a href="/history?history_acc=${encodeURIComponent(accNo)}" data-nav="history" data-history="${esc(accNo)}" class="chip-link chip-gold">Statement</a>
                <button type="button" class="chip-link chip-danger" data-delete-acc="${esc(accNo)}">Delete</button>
            </td>
        </tr>
    `).join("");

    wrap.innerHTML = `
        <span class="scroll-hint">Swipe horizontally to view all columns</span>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Account No</th>
                        <th>Holder Name</th>
                        <th class="num">Available Balance</th>
                        <th class="num">Quick Actions</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderTxAccounts() {
    const wrap = document.getElementById("tx-accounts-wrap");
    const entries = Object.entries(state.accounts || {});

    if (entries.length === 0) {
        wrap.innerHTML = `<div class="empty-state">No accounts available yet.</div>`;
        return;
    }

    const rows = entries.map(([accNo, info]) => `
        <tr>
            <td class="mono">${esc(accNo)}</td>
            <td class="strong-cell">${esc(info.name)}</td>
            <td class="num col-balance">Rs. ${money(info.balance)}</td>
            <td class="num action-cell">
                <a href="/transactions?acc=${encodeURIComponent(accNo)}" data-nav="transactions" data-acc="${esc(accNo)}" class="chip-link">Use</a>
                <a href="/history?history_acc=${encodeURIComponent(accNo)}" data-nav="history" data-history="${esc(accNo)}" class="chip-link chip-gold">Statement</a>
            </td>
        </tr>
    `).join("");

    wrap.innerHTML = `
        <span class="scroll-hint">Swipe horizontally to view all columns</span>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Account No</th>
                        <th>Holder Name</th>
                        <th class="num">Balance</th>
                        <th class="num">Select</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderHistory() {
    const pills = document.getElementById("history-pills");
    const content = document.getElementById("history-content");
    const accounts = state.accounts || {};
    const entries = Object.entries(accounts);

    pills.innerHTML = entries.map(([accNo, info]) => `
        <a href="/history?history_acc=${encodeURIComponent(accNo)}" data-nav="history" data-history="${esc(accNo)}" class="account-pill ${selectedHistoryAcc === accNo ? "selected" : ""}">
            <span>${esc(info.name)}</span>
            <span class="mono">${esc(accNo)}</span>
        </a>
    `).join("");

    if (!selectedHistoryAcc) {
        content.innerHTML = "";
        return;
    }

    const owner = accounts[selectedHistoryAcc];
    if (!owner) {
        content.innerHTML = `<div class="card"><div class="inline-error">Account number ${esc(selectedHistoryAcc)} was not found.</div></div>`;
        return;
    }

    const filtered = (state.transactions || []).filter((tx) => tx.account_no === selectedHistoryAcc);
    let totalIn = 0;
    let totalOut = 0;
    filtered.forEach((tx) => {
        if (isInflow(tx.type)) totalIn += Number(tx.amount || 0);
        else totalOut += Number(tx.amount || 0);
    });

    const rows = filtered.slice().reverse().map((tx) => {
        const inflow = isInflow(tx.type);
        const sign = inflow ? "+" : "-";
        return `
            <tr>
                <td class="col-date">${esc(tx.time)}</td>
                <td><span class="badge ${badgeClass(tx.type)}">${esc(tx.type)}</span></td>
                <td class="num col-amount ${inflow ? "amt-in" : "amt-out"}">${sign} Rs. ${money(tx.amount)}</td>
                <td class="num col-balance">Rs. ${money(tx.balance)}</td>
            </tr>
        `;
    }).join("");

    const tableHtml = filtered.length === 0
        ? `<div class="empty-state">No transactions found for ${esc(owner.name)} (${esc(selectedHistoryAcc)}).</div>`
        : `
            <span class="scroll-hint">Swipe horizontally to view all columns</span>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Date &amp; Time</th>
                            <th>Type</th>
                            <th class="num">Amount</th>
                            <th class="num">Balance After</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;

    content.innerHTML = `
        <section class="kpi-grid history-kpis">
            <div class="kpi-card">
                <span class="kpi-label">Current Balance</span>
                <span class="kpi-value">Rs. ${money(owner.balance)}</span>
                <span class="kpi-foot">${esc(owner.name)} &middot; #${esc(selectedHistoryAcc)}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Total Inflow</span>
                <span class="kpi-value amt-in">+ Rs. ${money(totalIn)}</span>
                <span class="kpi-foot">Deposits &amp; incoming transfers</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Total Outflow</span>
                <span class="kpi-value amt-out">- Rs. ${money(totalOut)}</span>
                <span class="kpi-foot">Withdrawals &amp; outgoing transfers</span>
            </div>
        </section>
        <section class="card">
            <div class="card-head">
                <div>
                    <h2>Passbook Statement &mdash; ${esc(owner.name)}</h2>
                    <p class="card-desc">Account #${esc(selectedHistoryAcc)} &middot; ${filtered.length} entr${filtered.length === 1 ? "y" : "ies"}</p>
                </div>
                <a href="/transactions?acc=${encodeURIComponent(selectedHistoryAcc)}" data-nav="transactions" data-acc="${esc(selectedHistoryAcc)}" class="section-link">New Transaction</a>
            </div>
            ${tableHtml}
        </section>
    `;
}

function renderDatalist() {
    const list = document.getElementById("account-list");
    list.innerHTML = Object.entries(state.accounts || {}).map(([accNo, info]) => (
        `<option value="${esc(accNo)}">${esc(info.name)} (Rs. ${money(info.balance)})</option>`
    )).join("");
}

function render() {
    renderSummary();
    renderRecentTx();
    renderHomeAccounts();
    renderCheckResult();
    renderAccountsTable();
    renderTxAccounts();
    renderHistory();
    renderDatalist();
}

async function postJSON(url, payload, button, busyText) {
    const originalText = button.textContent;
    button.disabled = true;
    button.textContent = busyText;
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.state) {
            state = data.state;
        }
        render();
        showAlert(data.message || "Operation completed.", data.ok ? "success" : "error");
        return data;
    } catch (err) {
        showAlert("Network error. Please try again.", "error");
        return { ok: false };
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

function openDeleteModal(accNo) {
    const acc = (state.accounts || {})[accNo];
    if (!acc) return;
    pendingDeleteAcc = accNo;
    document.getElementById("delete-modal-text").textContent =
        `Delete account #${accNo} (${acc.name}) with balance Rs. ${money(acc.balance)}? This action cannot be undone.`;
    document.getElementById("delete-modal").classList.add("open");
}

function closeDeleteModal() {
    pendingDeleteAcc = "";
    document.getElementById("delete-modal").classList.remove("open");
}

function clearDeletedReferences(accNo) {
    if (selectedCheckAcc === accNo) {
        selectedCheckAcc = "";
        document.getElementById("check-acc").value = "";
    }
    if (selectedHistoryAcc === accNo) {
        selectedHistoryAcc = "";
        document.getElementById("history-acc").value = "";
    }
    ["dep-acc", "wd-acc", "tr-from", "tr-to"].forEach((id) => {
        const input = document.getElementById(id);
        if (input.value.trim() === accNo) input.value = "";
    });
}

document.addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-delete-acc]");
    if (delBtn) {
        e.preventDefault();
        openDeleteModal(delBtn.dataset.deleteAcc);
        return;
    }

    const navLink = e.target.closest("[data-nav]");
    if (navLink) {
        e.preventDefault();
        const params = {};
        if (navLink.dataset.acc) params.acc = navLink.dataset.acc;
        if (navLink.dataset.check) params.check_acc = navLink.dataset.check;
        if (navLink.dataset.history) params.history_acc = navLink.dataset.history;
        switchPage(navLink.dataset.nav, true, params);
    }
});

document.getElementById("delete-cancel-btn").addEventListener("click", closeDeleteModal);
document.getElementById("delete-modal").addEventListener("click", (e) => {
    if (e.target.id === "delete-modal") closeDeleteModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDeleteModal();
});

document.getElementById("delete-confirm-btn").addEventListener("click", async () => {
    const accNo = pendingDeleteAcc;
    if (!accNo) return;
    const btn = document.getElementById("delete-confirm-btn");
    const data = await postJSON("/api/accounts/delete", { acc_no: accNo }, btn, "Deleting...");
    closeDeleteModal();
    if (data.ok) {
        clearDeletedReferences(accNo);
        render();
    }
});

document.getElementById("create-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("create-name");
    const balInput = document.getElementById("create-balance");
    const btn = document.getElementById("create-btn");
    const data = await postJSON("/api/accounts", {
        name: nameInput.value.trim(),
        balance: balInput.value
    }, btn, "Creating...");

    if (data.ok) {
        nameInput.value = "";
        balInput.value = "0";
        selectedCheckAcc = data.account_no;
        document.getElementById("check-acc").value = data.account_no;
        renderCheckResult();
    }
});

document.getElementById("check-form").addEventListener("submit", (e) => {
    e.preventDefault();
    selectedCheckAcc = document.getElementById("check-acc").value.trim();
    renderCheckResult();
});

document.getElementById("deposit-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const accInput = document.getElementById("dep-acc");
    const amtInput = document.getElementById("dep-amt");
    const btn = document.getElementById("dep-btn");
    const data = await postJSON("/api/deposit", {
        acc_no: accInput.value.trim(),
        amount: amtInput.value
    }, btn, "Depositing...");
    if (data.ok) amtInput.value = "";
});

document.getElementById("withdraw-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const accInput = document.getElementById("wd-acc");
    const amtInput = document.getElementById("wd-amt");
    const btn = document.getElementById("wd-btn");
    const data = await postJSON("/api/withdraw", {
        acc_no: accInput.value.trim(),
        amount: amtInput.value
    }, btn, "Withdrawing...");
    if (data.ok) amtInput.value = "";
});

document.getElementById("transfer-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fromInput = document.getElementById("tr-from");
    const toInput = document.getElementById("tr-to");
    const amtInput = document.getElementById("tr-amt");
    const btn = document.getElementById("tr-btn");
    const data = await postJSON("/api/transfer", {
        from_acc: fromInput.value.trim(),
        to_acc: toInput.value.trim(),
        amount: amtInput.value
    }, btn, "Sending...");
    if (data.ok) amtInput.value = "";
});

document.getElementById("history-form").addEventListener("submit", (e) => {
    e.preventDefault();
    selectedHistoryAcc = document.getElementById("history-acc").value.trim();
    renderHistory();
});

document.getElementById("refresh-btn").addEventListener("click", async () => {
    const btn = document.getElementById("refresh-btn");
    btn.disabled = true;
    btn.textContent = "Syncing...";
    try {
        const res = await fetch("/api/state", { cache: "no-store" });
        const data = await res.json();
        if (data.ok && data.state) {
            state = data.state;
            render();
        }
    } catch (err) {
        showAlert("Could not sync latest data.", "error");
    } finally {
        btn.disabled = false;
        btn.textContent = "Sync";
    }
});

window.addEventListener("popstate", () => {
    const path = window.location.pathname;
    const match = Object.keys(PAGE_META).find((k) => PAGE_META[k].path === path) || "home";
    switchPage(match, false);
});

(function init() {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get("acc")) applyPrefill(qs.get("acc").trim());
    if (qs.get("check_acc")) {
        selectedCheckAcc = qs.get("check_acc").trim();
        document.getElementById("check-acc").value = selectedCheckAcc;
    }
    if (qs.get("history_acc")) {
        selectedHistoryAcc = qs.get("history_acc").trim();
        document.getElementById("history-acc").value = selectedHistoryAcc;
    }
    switchPage(currentPage, false);
    render();
})();