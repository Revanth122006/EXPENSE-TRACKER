let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let balanceLimit = localStorage.getItem("balanceLimit") 
                   ? parseFloat(localStorage.getItem("balanceLimit")) 
                   : null;

function setLimit() {
  const limitValue = parseFloat(document.getElementById("limit").value);
  if (!isNaN(limitValue)) {
    balanceLimit = limitValue;
    localStorage.setItem("balanceLimit", balanceLimit);
    generateReport();
  }
}

function addTransaction() {
  const desc = document.getElementById("desc").value;
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;
  const date = new Date().toLocaleDateString();

  if (!desc || !amount) {
    alert("Please enter description and amount!");
    return;
  }

  const transaction = { desc, amount, type, category, date };
  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  document.getElementById("desc").value = "";
  document.getElementById("amount").value = "";

  renderTransactions();
  generateReport();
}

function renderTransactions() {
    const table = document.getElementById("transactionTable");
    table.innerHTML = "";
    transactions.forEach((t, index) => {
      table.innerHTML += `
        <tr>
          <td>${t.desc}</td>
          <td>${t.amount}</td>
          <td>${t.type}</td>
          <td>${t.category}</td>
          <td>${t.date}</td>
          <td><button onclick="deleteTransaction(${index})">❌ Delete</button></td>
        </tr>
      `;
    });
  }
  
  function deleteTransaction(index) {
    transactions.splice(index, 1); // remove from array
    localStorage.setItem("transactions", JSON.stringify(transactions)); // update storage
    renderTransactions(); // refresh table
    generateReport(); // refresh report
  }

function generateReport() {
  let income = 0, expense = 0;
  let categoryTotals = {};

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expense += t.amount;

    if (!categoryTotals[t.category]) categoryTotals[t.category] = 0;
    categoryTotals[t.category] += t.amount;
  });

  let balance = income - expense;

  let reportText = `Total Income: ₹${income} | Total Expense: ₹${expense} | Balance: ₹${balance}`;

  // 🚨 Check user-set balance limit
  if (balanceLimit !== null && balance < balanceLimit) {
    reportText += ` ⚠️ Warning: Balance below your set limit (₹${balanceLimit})!`;
    document.getElementById("report").style.color = "red";
  } else {
    document.getElementById("report").style.color = "black";
  }

  document.getElementById("report").innerText = reportText;
  document.getElementById("limit").value = balanceLimit || "";

  renderChart(categoryTotals);
}

  
function renderChart(data) {
  const ctx = document.getElementById("expenseChart").getContext("2d");
  if (window.myChart) window.myChart.destroy();

  window.myChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: Object.keys(data),
      datasets: [{
        label: "Expenses by Category",
        data: Object.values(data),
        backgroundColor: [
          "#FF6384", "#36A2EB", "#FFCE56", "#4CAF50", "#9966FF", "#FF9F40"
        ]
      }]
    }
  });
}

renderTransactions();
generateReport();
