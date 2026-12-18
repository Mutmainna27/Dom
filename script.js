const STORAGE_KEY = "mutmainna27-patients-v1";

const elements = {
  dashboardPage: document.querySelector("#dashboard-page"),
  patientsPage: document.querySelector("#pasien-page"),
  breadcrumb: document.querySelector("#breadcrumb-current"),
  sidebar: document.querySelector("#sidebar"),
  menuButton: document.querySelector("#mobile-menu"),
  navCount: document.querySelector("#nav-count"),
  todayLabel: document.querySelector("#today-label"),
  currentYear: document.querySelector("#current-year"),
  statTotal: document.querySelector("#stat-total"),
  statToday: document.querySelector("#stat-today"),
  statFemale: document.querySelector("#stat-female"),
  recentList: document.querySelector("#recent-list"),
  recentEmpty: document.querySelector("#recent-empty"),
  form: document.querySelector("#patient-form"),
  formPanel: document.querySelector("#patient-form-panel"),
  formTitle: document.querySelector("#form-title"),
  patientId: document.querySelector("#patient-id"),
  name: document.querySelector("#patient-name"),
  nik: document.querySelector("#patient-nik"),
  phone: document.querySelector("#patient-phone"),
  birthDate: document.querySelector("#patient-birth"),
  gender: document.querySelector("#patient-gender"),
  address: document.querySelector("#patient-address"),
  doctor: document.querySelector("#patient-doctor"),
  visitDate: document.querySelector("#patient-visit-date"),
  complaint: document.querySelector("#patient-complaint"),
  cancelEdit: document.querySelector("#cancel-edit"),
  saveLabel: document.querySelector("#save-patient span"),
  search: document.querySelector("#patient-search"),
  genderFilter: document.querySelector("#gender-filter"),
  tableBody: document.querySelector("#patient-table-body"),
  tableEmpty: document.querySelector("#table-empty"),
  tableEmptyTitle: document.querySelector("#table-empty-title"),
  tableEmptyCopy: document.querySelector("#table-empty-copy"),
  tableTotal: document.querySelector("#table-total"),
  toast: document.querySelector("#toast"),
};

let patients = loadPatients();
let toastTimeout;

function loadPatients() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Format data pasien tidak valid.");
    return parsed.filter((patient) =>
      patient &&
      typeof patient.id === "string" &&
      typeof patient.name === "string" &&
      typeof patient.nik === "string" &&
      typeof patient.phone === "string" &&
      typeof patient.gender === "string",
    );
  } catch (error) {
    console.error("Data pasien tidak dapat dibaca dari penyimpanan browser.", error);
    showToast("Data lokal tidak dapat dibaca. Penyimpanan browser mungkin bermasalah.");
    return [];
  }
}

function savePatients() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    return true;
  } catch (error) {
    console.error("Data pasien tidak dapat disimpan ke browser.", error);
    showToast("Data gagal disimpan. Periksa ruang penyimpanan browser Anda.");
    return false;
  }
}

function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}

function todayISO() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("") || "?";
}

function avatarClass(index) {
  return index % 4 === 1 ? "avatar-alt-1" : index % 4 === 2 ? "avatar-alt-2" : index % 4 === 3 ? "avatar-alt-3" : "";
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove("visible"), 3200);
}

function updateSummary() {
  const today = todayISO();
  elements.statTotal.textContent = String(patients.length);
  elements.statToday.textContent = String(patients.filter((patient) => patient.visitDate === today).length);
  elements.statFemale.textContent = String(patients.filter((patient) => patient.gender === "Perempuan").length);
  elements.navCount.textContent = String(patients.length);
  elements.tableTotal.textContent = `${patients.length} pasien`;
}

function renderRecentPatients() {
  elements.recentList.replaceChildren();
  const recent = [...patients]
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .slice(0, 4);
  elements.recentEmpty.classList.toggle("visible", recent.length === 0);

  recent.forEach((patient, index) => {
    const item = createElement("div", "recent-item");
    const avatar = createElement("span", `patient-avatar ${avatarClass(index)}`, initials(patient.name));
    avatar.setAttribute("aria-hidden", "true");
    const copy = createElement("span", "recent-patient-copy");
    copy.append(
      createElement("strong", "", patient.name),
      createElement("small", "", `${patient.gender} · ${patient.doctor || "Dokter belum dipilih"}`),
    );
    item.append(avatar, copy, createElement("span", "recent-date", formatDate(patient.visitDate, { day: "numeric", month: "short" })));
    elements.recentList.append(item);
  });
}

function actionButton(label, icon, className, action, id) {
  const button = createElement("button", `icon-button ${className}`.trim());
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.dataset.action = action;
  button.dataset.id = id;
  button.innerHTML = icon;
  return button;
}

function renderPatientTable() {
  const query = elements.search.value.trim().toLocaleLowerCase("id-ID");
  const gender = elements.genderFilter.value;
  const filtered = patients
    .filter((patient) => !gender || patient.gender === gender)
    .filter((patient) => !query || [patient.name, patient.nik, patient.phone].some((value) => value.toLocaleLowerCase("id-ID").includes(query)))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  elements.tableBody.replaceChildren();
  filtered.forEach((patient, index) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const patientInfo = createElement("span", "table-patient");
    const avatar = createElement("span", `patient-avatar ${avatarClass(index)}`, initials(patient.name));
    avatar.setAttribute("aria-hidden", "true");
    const copy = createElement("span", "table-patient-copy");
    copy.append(createElement("strong", "", patient.name), createElement("small", "", patient.doctor || "Dokter belum dipilih"));
    patientInfo.append(avatar, copy);
    nameCell.append(patientInfo);

    const nikCell = createElement("td", "", patient.nik);
    const genderCell = document.createElement("td");
    genderCell.append(createElement("span", `gender-pill${patient.gender === "Laki-laki" ? " male" : ""}`, patient.gender));
    const visitCell = createElement("td", "", formatDate(patient.visitDate));
    const phoneCell = createElement("td", "", patient.phone);
    const actionCell = document.createElement("td");
    const actions = createElement("span", "row-actions");
    actions.append(
      actionButton("Ubah data pasien", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>', "", "edit", patient.id),
      actionButton("Hapus data pasien", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" /></svg>', "delete", "delete", patient.id),
    );
    actionCell.append(actions);
    row.append(nameCell, nikCell, genderCell, visitCell, phoneCell, actionCell);
    elements.tableBody.append(row);
  });

  const hasPatients = patients.length > 0;
  elements.tableEmpty.hidden = filtered.length > 0;
  elements.tableEmptyTitle.textContent = hasPatients ? "Pasien tidak ditemukan" : "Belum ada data pasien";
  elements.tableEmptyCopy.textContent = hasPatients
    ? "Coba ubah kata kunci atau filter pencarian."
    : "Isi formulir di atas untuk menambahkan pasien.";
  elements.tableTotal.textContent = filtered.length === patients.length
    ? `${patients.length} pasien`
    : `${filtered.length} dari ${patients.length} pasien`;
}

function render() {
  updateSummary();
  renderRecentPatients();
  renderPatientTable();
}

function setPage(page, focusForm = false) {
  const isPatientsPage = page === "pasien";
  elements.dashboardPage.hidden = isPatientsPage;
  elements.patientsPage.hidden = !isPatientsPage;
  elements.dashboardPage.classList.toggle("active", !isPatientsPage);
  elements.patientsPage.classList.toggle("active", isPatientsPage);
  elements.breadcrumb.textContent = isPatientsPage ? "Data Pasien" : "Dashboard";
  document.querySelectorAll(".nav-link").forEach((link) => {
    const active = link.dataset.page === page;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  elements.sidebar.classList.remove("open");
  elements.menuButton.setAttribute("aria-expanded", "false");
  elements.menuButton.setAttribute("aria-label", "Buka menu");
  if (focusForm) {
    resetForm();
    window.setTimeout(() => {
      elements.formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      elements.name.focus({ preventScroll: true });
    }, 40);
  }
}

function resetForm() {
  elements.form.reset();
  elements.patientId.value = "";
  elements.visitDate.value = todayISO();
  elements.birthDate.max = todayISO();
  elements.formTitle.textContent = "Pendaftaran pasien";
  elements.saveLabel.textContent = "Simpan pasien";
  elements.cancelEdit.hidden = true;
}

function beginEdit(id) {
  const patient = patients.find((entry) => entry.id === id);
  if (!patient) return;
  elements.patientId.value = patient.id;
  elements.name.value = patient.name;
  elements.nik.value = patient.nik;
  elements.phone.value = patient.phone;
  elements.birthDate.value = patient.birthDate;
  elements.gender.value = patient.gender;
  elements.address.value = patient.address;
  elements.doctor.value = patient.doctor || "";
  elements.visitDate.value = patient.visitDate;
  elements.complaint.value = patient.complaint || "";
  elements.formTitle.textContent = "Ubah data pasien";
  elements.saveLabel.textContent = "Simpan perubahan";
  elements.cancelEdit.hidden = false;
  elements.formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  elements.name.focus({ preventScroll: true });
}

function handleSubmit(event) {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;

  const id = elements.patientId.value;
  const current = patients.find((patient) => patient.id === id);
  const patient = {
    id: current?.id || (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`),
    name: elements.name.value.trim(),
    nik: elements.nik.value.trim(),
    phone: elements.phone.value.trim(),
    birthDate: elements.birthDate.value,
    gender: elements.gender.value,
    address: elements.address.value.trim(),
    doctor: elements.doctor.value,
    visitDate: elements.visitDate.value,
    complaint: elements.complaint.value.trim(),
    createdAt: current?.createdAt || new Date().toISOString(),
  };
  if (!patient.name || !patient.address) {
    showToast("Nama dan alamat pasien wajib diisi.");
    return;
  }
  if (patients.some((entry) => entry.nik === patient.nik && entry.id !== patient.id)) {
    elements.nik.setCustomValidity("NIK ini sudah terdaftar.");
    elements.nik.reportValidity();
    elements.nik.addEventListener("input", () => elements.nik.setCustomValidity(""), { once: true });
    return;
  }

  const nextPatients = current
    ? patients.map((entry) => entry.id === current.id ? patient : entry)
    : [patient, ...patients];
  const previousPatients = patients;
  patients = nextPatients;
  if (!savePatients()) {
    patients = previousPatients;
    return;
  }
  render();
  resetForm();
  showToast(current ? "Data pasien berhasil diperbarui." : "Pasien baru berhasil ditambahkan.");
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "edit") {
    beginEdit(id);
    return;
  }
  if (action === "delete") {
    const patient = patients.find((entry) => entry.id === id);
    if (!patient || !window.confirm(`Hapus data pasien ${patient.name}?`)) return;
    const previousPatients = patients;
    patients = patients.filter((entry) => entry.id !== id);
    if (!savePatients()) {
      patients = previousPatients;
      return;
    }
    if (elements.patientId.value === id) resetForm();
    render();
    showToast("Data pasien berhasil dihapus.");
  }
}

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    event.preventDefault();
    const startNew = pageButton.dataset.action === "new-patient";
    setPage(pageButton.dataset.page, startNew);
    return;
  }
  if (elements.sidebar.classList.contains("open") && !event.target.closest("#sidebar") && !event.target.closest("#mobile-menu")) {
    elements.sidebar.classList.remove("open");
    elements.menuButton.setAttribute("aria-expanded", "false");
  }
});

elements.menuButton.addEventListener("click", () => {
  const open = elements.sidebar.classList.toggle("open");
  elements.menuButton.setAttribute("aria-expanded", String(open));
  elements.menuButton.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
});
document.querySelector("#add-patient-button").addEventListener("click", () => {
  resetForm();
  elements.formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  elements.name.focus({ preventScroll: true });
});
elements.form.addEventListener("submit", handleSubmit);
elements.tableBody.addEventListener("click", handleTableAction);
elements.search.addEventListener("input", renderPatientTable);
elements.genderFilter.addEventListener("change", renderPatientTable);
elements.cancelEdit.addEventListener("click", resetForm);
elements.nik.addEventListener("input", () => elements.nik.setCustomValidity(""));
window.addEventListener("hashchange", () => setPage(window.location.hash === "#pasien" ? "pasien" : "dashboard"));

elements.todayLabel.textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());
elements.currentYear.textContent = String(new Date().getFullYear());
elements.birthDate.max = todayISO();
elements.visitDate.value = todayISO();
setPage(window.location.hash === "#pasien" ? "pasien" : "dashboard");
render();
