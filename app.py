import math
from flask import Flask, jsonify, render_template, request
import account
import storage
import transactions

app = Flask(__name__)
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 31536000


def parse_amount(raw_value):
    try:
        value = float(str(raw_value).strip())
    except (TypeError, ValueError):
        return None
    if not math.isfinite(value):
        return None
    return value


def build_state():
    all_accounts = account.get_all_accounts()
    all_tx = storage.load_transactions()
    total_balance = round(sum(info["balance"] for info in all_accounts.values()), 2)
    return {
        "accounts": all_accounts,
        "transactions": all_tx,
        "total_balance": total_balance
    }


@app.after_request
def apply_cache_headers(response):
    if request.path.startswith("/api/") or response.mimetype == "text/html":
        response.headers["Cache-Control"] = "no-store"
    return response


@app.route("/")
def home():
    return render_template("index.html", active_page="home", initial_state=build_state())


@app.route("/accounts")
def accounts_page():
    return render_template("index.html", active_page="accounts", initial_state=build_state())


@app.route("/transactions")
def transactions_page():
    return render_template("index.html", active_page="transactions", initial_state=build_state())


@app.route("/history")
def history_page():
    return render_template("index.html", active_page="history", initial_state=build_state())


@app.route("/api/state", methods=["GET"])
def api_state():
    return jsonify({"ok": True, "state": build_state()})


@app.route("/api/accounts", methods=["POST"])
def api_create_account():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    balance = parse_amount(data.get("balance", 0))

    if name == "":
        return jsonify({"ok": False, "message": "Name cannot be empty!", "state": build_state()}), 400

    if balance is None:
        return jsonify({"ok": False, "message": "Please enter a valid number!", "state": build_state()}), 400

    if balance < 0:
        return jsonify({"ok": False, "message": "Balance cannot be negative!", "state": build_state()}), 400

    acc_no = account.create_account(name, balance)
    return jsonify({
        "ok": True,
        "message": f"Account created successfully! Your Account Number: {acc_no}",
        "account_no": acc_no,
        "state": build_state()
    })


@app.route("/api/accounts/delete", methods=["POST"])
def api_delete_account():
    data = request.get_json(silent=True) or {}
    acc_no = str(data.get("acc_no", "")).strip()

    if acc_no == "":
        return jsonify({"ok": False, "message": "Account number is required!", "state": build_state()}), 400

    ok, msg = account.delete_account(acc_no)
    return jsonify({"ok": ok, "message": msg, "state": build_state()}), (200 if ok else 404)


@app.route("/api/deposit", methods=["POST"])
def api_deposit():
    data = request.get_json(silent=True) or {}
    acc_no = str(data.get("acc_no", "")).strip()
    amount = parse_amount(data.get("amount"))

    if amount is None:
        return jsonify({"ok": False, "message": "Please enter a valid number!", "state": build_state()}), 400

    ok, msg = transactions.deposit(acc_no, amount)
    return jsonify({"ok": ok, "message": msg, "state": build_state()}), (200 if ok else 400)


@app.route("/api/withdraw", methods=["POST"])
def api_withdraw():
    data = request.get_json(silent=True) or {}
    acc_no = str(data.get("acc_no", "")).strip()
    amount = parse_amount(data.get("amount"))

    if amount is None:
        return jsonify({"ok": False, "message": "Please enter a valid number!", "state": build_state()}), 400

    ok, msg = transactions.withdraw(acc_no, amount)
    return jsonify({"ok": ok, "message": msg, "state": build_state()}), (200 if ok else 400)


@app.route("/api/transfer", methods=["POST"])
def api_transfer():
    data = request.get_json(silent=True) or {}
    from_acc = str(data.get("from_acc", "")).strip()
    to_acc = str(data.get("to_acc", "")).strip()
    amount = parse_amount(data.get("amount"))

    if amount is None:
        return jsonify({"ok": False, "message": "Please enter a valid number!", "state": build_state()}), 400

    ok, msg = transactions.transfer(from_acc, to_acc, amount)
    return jsonify({"ok": ok, "message": msg, "state": build_state()}), (200 if ok else 400)


if __name__ == "__main__":
    app.run(debug=True, port=5001)