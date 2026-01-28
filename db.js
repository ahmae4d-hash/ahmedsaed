const db = new Dexie("StaffSystemDB");
db.version(1).stores({
  employees: "++id, name",
  records: "++id, [empId+dayIndex]", // تخزين مركب للموظف واليوم
});
