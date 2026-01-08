const API_URL = "https://pennypath-server.vercel.app/api/v1/expenses";

const form = document.getElementById("expense-form");
const nameInput = document.getElementById("name");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");
const expensesBody = document.getElementById("expenses-body");
const totalAmount = document.getElementById("total-amount");
const searchInput = document.getElementById("search");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const pageInfo = document.getElementById("page-info");

let currentPage = 1;
let totalPages = 1;
let editingId = null;

// ================= FETCH =================
async function fetchExpenses() {
  try {
    let url = `${API_URL}?page=${currentPage}&limit=10`;
    if (searchInput.value) {
      url += `&search=${searchInput.value}`;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch");

    const result = await res.json();
    renderExpenses(result.data.expenses);
    updatePagination(result.data.currentPage, result.data.totalPages);
    calculateTotal(result.data.expenses);

  } catch (err) {
    alert(err.message);
  }
}

// ================= RENDER =================
function renderExpenses(expenses) {
  expensesBody.innerHTML = "";

  if (expenses.length === 0) {
    expensesBody.innerHTML = `<tr><td colspan="5">No expenses found</td></tr>`;
    return;
  }

  expenses.forEach(exp => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${exp.name}</td>
      <td>${exp.amount}</td>
      <td>${exp.date.split("T")[0]}</td>
      <td>${exp.description || "-"}</td>
      <td>
        <button onclick="editExpense('${exp.id}')">✏️</button>
        <button onclick="deleteExpense('${exp.id}')">🗑️</button>
      </td>
    `;
    expensesBody.appendChild(tr);
  });
}

function calculateTotal(expenses) {
  totalAmount.textContent = expenses.reduce((sum, e) => sum + e.amount, 0);
}

function updatePagination(page, pages) {
  currentPage = page;
  totalPages = pages;
  pageInfo.textContent = `Page ${page} of ${pages}`;
  prevBtn.disabled = page === 1;
  nextBtn.disabled = page === pages;
}

// ================= CREATE / UPDATE =================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const expense = {
    name: nameInput.value,
    amount: Number(amountInput.value),
    date: dateInput.value,
    description: descriptionInput.value
  };

  try {
    const res = await fetch(editingId ? `${API_URL}/${editingId}` : API_URL, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(expense)
    });

    if (!res.ok) throw new Error("Save failed");

    form.reset();
    editingId = null;
    fetchExpenses();

  } catch (err) {
    alert(err.message);
  }
});

// ================= EDIT =================
async function editExpense(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`);
    const result = await res.json();

    const e = result.data;
    nameInput.value = e.name;
    amountInput.value = e.amount;
    dateInput.value = e.date.split("T")[0];
    descriptionInput.value = e.description || "";
    editingId = id;

  } catch {
    alert("Error loading expense");
  }
}

// ================= DELETE =================
async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    fetchExpenses();
  } catch {
    alert("Error deleting");
  }
}

// ================= EVENTS =================
searchInput.addEventListener("input", () => {
  currentPage = 1;
  fetchExpenses();
});

prevBtn.onclick = () => {
  if (currentPage > 1) {
    currentPage--;
    fetchExpenses();
  }
};

nextBtn.onclick = () => {
  if (currentPage < totalPages) {
    currentPage++;
    fetchExpenses();
  }
};

// ================= INIT =================
fetchExpenses();
