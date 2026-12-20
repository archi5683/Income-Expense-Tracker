
const transactionForm = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balance = document.getElementById("balance");

const themeToggle = document.getElementById("theme-toggle");
const categoryList = document.getElementById("category-list");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

transactionForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (description === "" || amount <= 0 || type === "" || category === "" || date === "") {
        alert("Please fill all fields with valid values.");
        return;
    }

    const transaction = {
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);
    localStorage.setItem("transactions", JSON.stringify(transactions));

    displayTransactions();
    updateSummary();
    updateCategorySummary();

    transactionForm.reset();
});

function displayTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = "<p class='empty-state'>No transactions yet. Add your first transaction!</p>";
        return;
    }

    transactions.forEach(function(transaction) {
        const transactionItem = document.createElement("div");
        transactionItem.className = "transaction-item";

        const formattedDate = transaction.date.split("-").reverse().join("-");

        transactionItem.innerHTML = `
            <div class="transaction-details">
                <h3>${transaction.description}</h3>
                <p>${transaction.category} | ${formattedDate}</p>
            </div>

            <div class="transaction-amount ${transaction.type}">
                ${transaction.type === "income" ? "+" : "-"}₹${transaction.amount.toFixed(2)}
            </div>
        `;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        transactionItem.appendChild(deleteButton);

        deleteButton.addEventListener("click", function() {
            transactions.splice(index, 1);
            localStorage.setItem("transactions", JSON.stringify(transactions));

            displayTransactions();
            updateSummary();
            updateCategorySummary();
        });

        transactionList.appendChild(transactionItem);
    });
}

function updateSummary() {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            income = income + transaction.amount;
        } else if (transaction.type === "expense") {
            expenses = expenses + transaction.amount;
        }
    });

    let totalBalance = income - expenses;

    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpenses.textContent = "₹" + expenses.toFixed(2);
    balance.textContent = "₹" + totalBalance.toFixed(2);
}

function updateCategorySummary() {
    let categoryTotals = {};

    transactions.forEach(function(transaction) {
        if (transaction.type === "expense") {
            if (categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] += transaction.amount;
            } else {
                categoryTotals[transaction.category] = transaction.amount;
            }
        }
    });

    categoryList.innerHTML = "";

    if (Object.keys(categoryTotals).length === 0) {
        categoryList.innerHTML = "<p>No expense data available.</p>";
        return;
    }

    let totalExpense = Object.values(categoryTotals).reduce(function(total, amount) {
        return total + amount;
    }, 0);

    for (let category in categoryTotals) {
        const percentage = (categoryTotals[category] / totalExpense) * 100;

        const categoryItem = document.createElement("div");
        categoryItem.className = "category-item";

        categoryItem.innerHTML = `
            <div class="category-info">
                <span>${category}</span>
                <strong>₹${categoryTotals[category].toFixed(2)}</strong>
            </div>

            <div class="category-bar">
                <div class="category-progress" style="width: ${percentage}%"></div>
            </div>
        `;

        categoryList.appendChild(categoryItem);
    }
}


if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "Light Mode";
}

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "Light Mode";
        localStorage.setItem("theme", "dark");
    } else {
        themeToggle.textContent = "Dark Mode";
        localStorage.setItem("theme", "light");
    }
});


displayTransactions();
updateSummary();
updateCategorySummary();