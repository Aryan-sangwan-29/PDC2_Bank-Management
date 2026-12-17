import storage
from colorama import Fore, init
from tabulate import tabulate

init(autoreset=True)


def deposit(acc_no, amount):
    if amount <= 0:
        msg = "Amount must be greater than 0!"
        print(Fore.RED + msg)
        return False, msg

    accounts = storage.load_accounts()
    if acc_no not in accounts:
        msg = "Account not found!"
        print(Fore.RED + msg)
        return False, msg

    amount = round(amount, 2)
    new_balance = round(accounts[acc_no]["balance"] + amount, 2)
    accounts[acc_no]["balance"] = new_balance

    storage.save_accounts(accounts)
    storage.add_transaction(acc_no, "Deposit", amount, new_balance)
    msg = f"Deposit successful! New Balance: Rs. {new_balance:.2f}"
    print(Fore.GREEN + msg)
    return True, msg


def withdraw(acc_no, amount):
    if amount <= 0:
        msg = "Amount must be greater than 0!"
        print(Fore.RED + msg)
        return False, msg

    accounts = storage.load_accounts()
    if acc_no not in accounts:
        msg = "Account not found!"
        print(Fore.RED + msg)
        return False, msg

    amount = round(amount, 2)
    if amount > accounts[acc_no]["balance"]:
        bal = accounts[acc_no]["balance"]
        msg = f"Insufficient balance! Available Balance: Rs. {bal:.2f}"
        print(Fore.RED + msg)
        return False, msg

    new_balance = round(accounts[acc_no]["balance"] - amount, 2)
    accounts[acc_no]["balance"] = new_balance

    storage.save_accounts(accounts)
    storage.add_transaction(acc_no, "Withdraw", amount, new_balance)
    msg = f"Withdrawal successful! New Balance: Rs. {new_balance:.2f}"
    print(Fore.GREEN + msg)
    return True, msg


def transfer(from_acc, to_acc, amount):
    if amount <= 0:
        msg = "Amount must be greater than 0!"
        print(Fore.RED + msg)
        return False, msg

    if from_acc == to_acc:
        msg = "Cannot transfer money to the same account!"
        print(Fore.RED + msg)
        return False, msg

    accounts = storage.load_accounts()
    if from_acc not in accounts:
        msg = "Sender account not found!"
        print(Fore.RED + msg)
        return False, msg

    if to_acc not in accounts:
        msg = "Receiver account not found!"
        print(Fore.RED + msg)
        return False, msg

    amount = round(amount, 2)
    if amount > accounts[from_acc]["balance"]:
        bal = accounts[from_acc]["balance"]
        msg = f"Insufficient balance! Available Balance: Rs. {bal:.2f}"
        print(Fore.RED + msg)
        return False, msg

    from_bal = round(accounts[from_acc]["balance"] - amount, 2)
    to_bal = round(accounts[to_acc]["balance"] + amount, 2)

    accounts[from_acc]["balance"] = from_bal
    accounts[to_acc]["balance"] = to_bal

    storage.save_accounts(accounts)
    storage.add_transaction(from_acc, "Transfer Out", amount, from_bal)
    storage.add_transaction(to_acc, "Transfer In", amount, to_bal)
    msg = f"Transfer successful! Your New Balance: Rs. {from_bal:.2f}"
    print(Fore.GREEN + msg)
    return True, msg


def get_history(acc_no):
    accounts = storage.load_accounts()
    if acc_no not in accounts:
        return None

    transactions = storage.load_transactions()
    result = []
    for tx in transactions:
        if tx["account_no"] == acc_no:
            result.append(tx)
    return result


def show_history(acc_no):
    accounts = storage.load_accounts()
    if acc_no not in accounts:
        print(Fore.RED + "Account not found!")
        return

    history = get_history(acc_no)
    rows = []
    for tx in history:
        rows.append([
            tx["time"],
            tx["type"],
            f"Rs. {tx['amount']:.2f}",
            f"Rs. {tx['balance']:.2f}"
        ])

    print(Fore.CYAN + f"\n--- Passbook Statement: {accounts[acc_no]['name']} ({acc_no}) ---")
    if len(rows) == 0:
        print(Fore.YELLOW + "No transactions found yet.")
    else:
        headers = ["Date & Time", "Type", "Amount", "Balance"]
        print(tabulate(rows, headers=headers, tablefmt="grid"))