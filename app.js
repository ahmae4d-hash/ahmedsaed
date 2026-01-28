// دالة لتحديث التاريخ باللغة العربية مع اليوم والشهر
function updatePrintDate() {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const today = new Date().toLocaleDateString("ar-EG", options);
  const dateElement = document.getElementById("printDate");
  if (dateElement) dateElement.innerText = today;
}

// استدعاء الدالة عند تحميل الصفحة
window.addEventListener("load", () => {
  updatePrintDate();
  renderTable(); // دالتك الأساسية لبناء الجدول
});
// تحديث التاريخ تلقائياً
const options = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};
document.getElementById("printDate").innerText = new Date().toLocaleDateString(
  "ar-EG",
  options
);

// 1. إضافة موظف
async function addEmployee() {
  const input = document.getElementById("empName");
  const name = input.value.trim();
  if (!name) return;
  await db.employees.add({ name });
  input.value = "";
  renderTable();
}

// 2. حذف موظف
async function deleteEmp(id) {
  if (confirm("هل تريد حذف الموظف؟")) {
    await db.employees.delete(id);
    await db.records.where("empId").equals(id).delete();
    renderTable();
  }
}

// 3. حفظ البيانات لحظياً (إجباري)
async function updateData(empId, dayIndex, field, value) {
  const existing = await db.records.where({ empId, dayIndex }).first();
  if (existing) {
    let updateObj = {};
    updateObj[field] = value;
    await db.records.update(existing.id, updateObj);
  } else {
    let newData = { empId, dayIndex, shift: "", status: "" };
    newData[field] = value;
    await db.records.add(newData);
  }
}

// 4. بناء الجدول الموحد
async function renderTable() {
  const tbody = document.getElementById("mainBody");
  const emps = await db.employees.toArray();
  const allData = await db.records.toArray();

  tbody.innerHTML = "";

  emps.forEach((emp) => {
    const row = document.createElement("tr");
    let cells = `<td><button class="del-btn no-print" onclick="deleteEmp(${emp.id})">×</button> ${emp.name}</td>`;

    for (let i = 0; i < 7; i++) {
      const rec =
        allData.find((d) => d.empId === emp.id && d.dayIndex === i) || {};
      cells += `
                <td>
                    <div class="cell-group">
                        <select onchange="updateData(${
                          emp.id
                        }, ${i}, 'shift', this.value)">
                            <option value="" ${
                              !rec.shift ? "selected" : ""
                            }>-</option>
                            <option value="AM" ${
                              rec.shift === "AM" ? "selected" : ""
                            }>AM</option>
                            <option value="PM" ${
                              rec.shift === "PM" ? "selected" : ""
                            }>PM</option>
                            <option value="إجازة" ${
                              rec.shift === "إجازة" ? "selected" : ""
                            }>إجازة</option>
                        </select>
                        <select onchange="updateData(${
                          emp.id
                        }, ${i}, 'status', this.value)">
                            <option value="" ${
                              !rec.status ? "selected" : ""
                            }>-</option>
                            <option value="✔" ${
                              rec.status === "✔" ? "selected" : ""
                            }>✔ حاضر</option>
                            <option value="✘" ${
                              rec.status === "✘" ? "selected" : ""
                            }>✘ غائب</option>
                            <option value="🕒" ${
                              rec.status === "🕒" ? "selected" : ""
                            }>🕒 تأخير</option>
                        </select>
                    </div>
                </td>`;
    }
    row.innerHTML = cells;
    tbody.appendChild(row);
  });
}

// التشغيل عند الفتح
window.onload = renderTable;
