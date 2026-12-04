@echo off
REM ==========================================================
REM  Tuljai Dairy - show all data from the MySQL tables
REM  Double-click. It asks for your MySQL root password.
REM ==========================================================
chcp 65001 >nul
set MYSQL="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"

%MYSQL% -uroot -p --table --default-character-set=utf8mb4 tuljai_dairy -e ^
"SELECT id, fullName, dairyName, mobile, email, role, createdAt FROM Users; ^
SELECT id, customerCode, fullName, hindiName, mobile, village, milkType, defaultRate, openingBalance, currentBalance, status FROM Customers; ^
SELECT id, customerId, entryDate, session, quantity, rate, amount, remarks FROM MilkEntries ORDER BY entryDate DESC, id DESC; ^
SELECT id, customerId, transactionDate, type, description, paymentMode, credit, debit, balance FROM Ledgers ORDER BY customerId, transactionDate, id;"

echo.
echo Tip: to run your own queries, open:  %MYSQL% -uroot -p tuljai_dairy
pause
