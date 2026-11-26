const form = document.getElementById("admissionForm");
const sections = [...document.querySelectorAll(".form-section")];
const steps = [...document.querySelectorAll(".step")];
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const toast = document.getElementById("toast");
let currentStep = 1;

function showStep(step) {
  currentStep = step;
  sections.forEach(section => section.classList.toggle("active", Number(section.dataset.section) === step));
  steps.forEach((item, index) => {
    item.classList.toggle("active", index + 1 === step);
    item.classList.toggle("completed", index + 1 < step);
  });
  const percent = step * 20;
  progressText.textContent = `${percent}%`;
  progressBar.style.width = `${percent}%`;
  backBtn.disabled = step === 1;
  if (step === 5) {
    nextBtn.innerHTML = `Submit Application <span>✓</span>`;
    populateReview();
  } else if (step === 4) {
    nextBtn.innerHTML = `Review Application <span>→</span>`;
  } else {
    nextBtn.innerHTML = `Save & Continue <span>→</span>`;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function validateSection(step) {
  const section = sections.find(item => Number(item.dataset.section) === step);
  const fields = [...section.querySelectorAll("input[required], select[required], textarea[required]")];
  let valid = true;
  fields.forEach(field => {
    const fieldWrap = field.closest(".field");
    const phoneWrap = field.closest(".phone-input");
    let okay = field.type === "checkbox" ? field.checked : field.value.trim() !== "";
    if (okay && field.type === "tel") okay = /^[0-9]{10}$/.test(field.value.trim());
    if (okay && field.type === "email") okay = field.checkValidity();
    if (okay && field.type === "file") {
      okay = field.files.length > 0;
      if (okay) {
        const file = field.files[0];
        okay = file.size <= 5 * 1024 * 1024;
        if (!okay) toast.textContent = "Each file must be 5 MB or smaller";
      }
    }
    if (!okay) {
      valid = false;
      if (fieldWrap) fieldWrap.classList.add("invalid");
      if (phoneWrap) phoneWrap.classList.add("invalid");
    } else {
      if (fieldWrap) fieldWrap.classList.remove("invalid");
      if (phoneWrap) phoneWrap.classList.remove("invalid");
    }
  });
  if (!valid) {
    const firstInvalid = section.querySelector(".invalid input, .invalid select, input:invalid, select:invalid");
    if (firstInvalid) firstInvalid.focus();
  }
  return valid;
}

function populateReview() {
  const data = new FormData(form);
  const items = [
    ["Applicant", data.get("fullName")],
    ["Email", data.get("email")],
    ["Mobile", data.get("phone") ? `+91 ${data.get("phone")}` : ""],
    ["Father", data.get("fatherName")],
    ["Mother", data.get("motherName")],
    ["Guardian Mobile", data.get("guardianPhone") ? `+91 ${data.get("guardianPhone")}` : ""],
    ["Category", data.get("category")],
    ["Program", data.get("program")],
    ["Date of Birth", data.get("dob")],
    ["City / State", [data.get("city"), data.get("state")].filter(Boolean).join(", ")],
  ];
  document.getElementById("reviewList").innerHTML = items.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value || "-"}</dd></div>`
  ).join("");
}

steps.forEach((step, index) => step.addEventListener("click", () => {
  if (index + 1 <= currentStep || index + 1 === currentStep + 1) showStep(index + 1);
}));

backBtn.addEventListener("click", () => {
  if (currentStep > 1) showStep(currentStep - 1);
});

nextBtn.addEventListener("click", () => {
  if (!validateSection(currentStep)) return;
  if (currentStep < 5) {
    showStep(currentStep + 1);
  } else {
    toast.textContent = "Application submitted successfully";
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
  }
});

document.querySelectorAll(".upload-box input").forEach(input => {
  input.addEventListener("change", () => {
    const box = input.closest(".upload-box");
    if (input.files.length) {
      box.classList.add("has-file");
      box.querySelector("b").textContent = input.files[0].name;
    }
  });
});

const categorySelect = document.querySelector('[name="category"]');
const categoryCertificate = document.querySelector('[name="categoryCertificate"]');
const categoryCertificateBox = document.getElementById("categoryCertificateBox");

function updateCategoryCertificate() {
  const needsCertificate = ["EWS", "OBC-NCL"].includes(categorySelect.value);
  categoryCertificate.required = needsCertificate;
  categoryCertificateBox.style.opacity = needsCertificate ? "1" : ".55";
  categoryCertificateBox.querySelector("span").textContent =
    needsCertificate
      ? `Required for ${categorySelect.value}, PDF/JPG/PNG, max 5 MB`
      : "Only required for EWS / OBC-NCL";
}

categorySelect.addEventListener("change", updateCategoryCertificate);
updateCategoryCertificate();

form.addEventListener("input", event => {
  if (event.target.matches("input, select")) {
    event.target.closest(".field")?.classList.remove("invalid");
    event.target.closest(".phone-input")?.classList.remove("invalid");
  }
});
