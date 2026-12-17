import account
import transactions
from colorama import Fore, init
from tabulate import tabulate

init(autoreset=True)


def main():
    while True:
        print(Fore.CYAN + "\n===== BANK MANAGEMENT SYSTEM =====")
        print("1. Create Account")
        print("2. Check Balance")
        print("3. Deposit Money")
        print("4. Withdraw Money")
        print("5. Transfer Money")
        print("6. Transaction History")
        print("7. Show All Accounts")
        print("8. Delete Account")
        print("9. Exit")

        choice = input(Fore.YELLOW + "Enter your choice (1-9): ").strip()

        if choice == "1":
            name = input("Enter account holder name: ").strip()
            if name == "":
                print(Fore.RED + "Name cannot be empty!")
                continue
            try:
                balance = float(input("Enter initial balance: "))
            except ValueError:
                print(Fore.RED + "Please enter a valid number!")
                continue
            if balance < 0:
                print(Fore.RED + "Balance cannot be negative!")
                continue

            acc_no = account.create_account(name, balance)
            print(Fore.GREEN + f"Account created successfully! Your Account Number: {acc_no}")

        elif choice == "2":
            acc_no = input("Enter account number: ").strip()
            acc = account.get_account(acc_no)
            if acc is None:
                print(Fore.RED + "Account not found!")
            else:
                print(Fore.CYAN + f"\nName    : {acc['name']}")
                print(Fore.GREEN + f"Balance : Rs. {acc['balance']:.2f}")

        elif choice == "3":
            acc_no = input("Enter account number: ").strip()
            try:
                amount = float(input("Enter deposit amount: "))
            except ValueError:
                print(Fore.RED + "Please enter a valid number!")
                continue
            transactions.deposit(acc_no, amount)

        elif choice == "4":
            acc_no = input("Enter account number: ").strip()
            try:
                amount = float(input("Enter withdrawal amount: "))
            except ValueError:
                print(Fore.RED + "Please enter a valid number!")
                continue
            transactions.withdraw(acc_no, amount)

        elif choice == "5":
            from_acc = input("Enter sender account number: ").strip()
            to_acc = input("Enter receiver account number: ").strip()
            try:
                amount = float(input("Enter transfer amount: "))
            except ValueError:
                print(Fore.RED + "Please enter a valid number!")
                continue
            transactions.transfer(from_acc, to_acc, amount)

        elif choice == "6":
            acc_no = input("Enter account number: ").strip()
            transactions.show_history(acc_no)

        elif choice == "7":
            all_accounts = account.get_all_accounts()
            if len(all_accounts) == 0:
                print(Fore.YELLOW + "No accounts found yet.")
            else:
                rows = []
                for acc_no in all_accounts:
                    info = all_accounts[acc_no]
                    rows.append([acc_no, info["name"], f"Rs. {info['balance']:.2f}"])

                print(Fore.CYAN + "\n--- All Bank Accounts ---")
                headers = ["Account No", "Holder Name", "Balance"]
                print(tabulate(rows, headers=headers, tablefmt="grid"))

        elif choice == "8":
            acc_no = input("Enter account number to delete: ").strip()
            acc = account.get_account(acc_no)
            if acc is None:
                print(Fore.RED + "Account not found!")
                continue
            confirm = input(Fore.YELLOW + f"Delete {acc['name']} ({acc_no})? (y/n): ").strip().lower()
            if confirm in ("y", "yes"):
                ok, msg = account.delete_account(acc_no)
                print((Fore.GREEN if ok else Fore.RED) + msg)
            else:
                print(Fore.CYAN + "Deletion cancelled.")

        elif choice == "9":
            print(Fore.CYAN + "Thank you for using Bank Management System. Goodbye!")
            break

        else:
            print(Fore.RED + "Invalid choice! Please select an option between 1 and 9.")


main()