from flask import Flask, flash, redirect, render_template, request, url_for
import account
import storage
import transactions

app = Flask(__name__)
app.secret_key = "bank_secret_key"


@app.template_filter("money")
def format_money(value):
    try:
        return f"{float(value):,.2f}"
    except (TypeError, ValueError):
        return "0.00"


def get_summary():
    all_accounts = account.get_all_accounts()
    total_balance = round(sum(info["balance"] for info in all_accounts.values()), 2)
    return all_accounts, total_balance


@app.route("/")
def home():
    all_accounts, total_balance = get_summary()
    all_tx = storage.load_transactions()
    recent_tx = []
    for tx in reversed(all_tx[-6:]):
        owner = all_accounts.get(tx["account_no"])
        recent_tx.append({
            "account_no": tx["account_no"],
            "name": owner["name"] if owner else "Unknown",
            "type": tx["type"],
            "amount": tx["amount"],
            "balance": tx["balance"],
            "time": tx["time"]
        })

    return render_template(
        "index.html",
        all_accounts=all_accounts,
        total_balance=total_balance,
        tx_count=len(all_tx),
        recent_tx=recent_tx,
        active_page="home"
    )


@app.route("/accounts")
def accounts_page():
    all_accounts, total_balance = get_summary()
    check_acc = request.args.get("check_acc", "").strip()
    checked_account = account.get_account(check_acc) if check_acc else None

    return render_template(
        "accounts.html",
        all_accounts=all_accounts,
        total_balance=total_balance,
        check_acc=check_acc,
        checked_account=checked_account,
        active_page="accounts"
    )


@app.route("/transactions")
def transactions_page():
    all_accounts, total_balance = get_summary()
    prefill_acc = request.args.get("acc", "").strip()

    return render_template(
        "transactions.html",
        all_accounts=all_accounts,
        total_balance=total_balance,
        prefill_acc=prefill_acc,
        active_page="transactions"
    )


@app.route("/history")
def history_page():
    all_accounts, total_balance = get_summary()
    history_acc = request.args.get("history_acc", "").strip()
    history_owner = account.get_account(history_acc) if history_acc else None
    raw_rows = transactions.get_history(history_acc) if history_acc else None
    history_rows = list(reversed(raw_rows)) if raw_rows is not None else None

    total_in = 0.0
    total_out = 0.0
    if raw_rows:
        for tx in raw_rows:
            if tx["type"] in ("Opening Deposit", "Deposit", "Transfer In"):
                total_in += tx["amount"]
            else:
                total_out += tx["amount"]

    return render_template(
        "history.html",
        all_accounts=all_accounts,
        total_balance=total_balance,
        history_acc=history_acc,
        history_owner=history_owner,
        history_rows=history_rows,
        total_in=round(total_in, 2),
        total_out=round(total_out, 2),
        active_page="history"
    )


@app.route("/create", methods=["POST"])
def create():
    name = request.form.get("name", "").strip()
    raw_balance = request.form.get("balance", "0").strip()

    if name == "":
        flash("Name cannot be empty!", "error")
        return redirect(url_for("accounts_page"))

    try:
        balance = float(raw_balance)
    except ValueError:
        flash("Please enter a valid number!", "error")
        return redirect(url_for("accounts_page"))

    if balance < 0:
        flash("Balance cannot be negative!", "error")
        return redirect(url_for("accounts_page"))

    acc_no = account.create_account(name, balance)
    flash(f"Account created successfully! Your Account Number: {acc_no}", "success")
    return redirect(url_for("accounts_page", check_acc=acc_no))


@app.route("/deposit", methods=["POST"])
def deposit():
    acc_no = request.form.get("acc_no", "").strip()
    raw_amount = request.form.get("amount", "").strip()

    try:
        amount = float(raw_amount)
    except ValueError:
        flash("Please enter a valid number!", "error")
        return redirect(url_for("transactions_page", acc=acc_no))

    ok, msg = transactions.deposit(acc_no, amount)
    flash(msg, "success" if ok else "error")
    return redirect(url_for("transactions_page", acc=acc_no))


@app.route("/withdraw", methods=["POST"])
def withdraw():
    acc_no = request.form.get("acc_no", "").strip()
    raw_amount = request.form.get("amount", "").strip()

    try:
        amount = float(raw_amount)
    except ValueError:
        flash("Please enter a valid number!", "error")
        return redirect(url_for("transactions_page", acc=acc_no))

    ok, msg = transactions.withdraw(acc_no, amount)
    flash(msg, "success" if ok else "error")
    return redirect(url_for("transactions_page", acc=acc_no))


@app.route("/transfer", methods=["POST"])
def transfer():
    from_acc = request.form.get("from_acc", "").strip()
    to_acc = request.form.get("to_acc", "").strip()
    raw_amount = request.form.get("amount", "").strip()

    try:
        amount = float(raw_amount)
    except ValueError:
        flash("Please enter a valid number!", "error")
        return redirect(url_for("transactions_page"))

    ok, msg = transactions.transfer(from_acc, to_acc, amount)
    flash(msg, "success" if ok else "error")
    return redirect(url_for("transactions_page"))


if __name__ == "__main__":
    app.run(debug=True, port=5001)