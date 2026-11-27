/**
 * Job Application Form - Client-Side Validation & n8n Webhook Submission
 * ----------------------------------------------------------------------
 * Configure your n8n Webhook Trigger URL below when ready to connect
 * this form to your n8n workflow.
 */

// TODO: Replace this placeholder with your actual n8n Webhook URL (POST).
const N8N_WEBHOOK_URL = "https://bazzbossa.app.n8n.cloud/webhook-test/Job Application Form";

// DOM Elements
const form = document.getElementById("applicationForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const positionSelect = document.getElementById("position");
const experienceInput = document.getElementById("experience");
const linkedinInput = document.getElementById("linkedin");
const cvInput = document.getElementById("cv");

const fileDropzone = document.getElementById("fileDropzone");
const filePreview = document.getElementById("filePreview");
const fileNameEl = document.getElementById("fileName");
const fileSizeEl = document.getElementById("fileSize");
const removeFileBtn = document.getElementById("removeFileBtn");

const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");
const btnSpinner = document.getElementById("btnSpinner");
const btnText = document.getElementById("btnText");

// Track in-flight request to prevent duplicate submissions
let isSubmitting = false;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Displays an inline error message for a specific input field.
 * @param {HTMLElement} inputElement - The form control element.
 * @param {string} errorId - The ID of the error message element.
 * @param {string} message - The error text to display.
 */
function showFieldError(inputElement, errorId, message) {
  const formGroup = inputElement.closest(".form-group");
  const errorEl = document.getElementById(errorId);
  if (formGroup && errorEl) {
    formGroup.classList.add("has-error");
    errorEl.textContent = message;
  }
}

/**
 * Clears the inline error message for a specific input field.
 * @param {HTMLElement} inputElement - The form control element.
 * @param {string} errorId - The ID of the error message element.
 */
function clearFieldError(inputElement, errorId) {
  const formGroup = inputElement.closest(".form-group");
  const errorEl = document.getElementById(errorId);
  if (formGroup && errorEl) {
    formGroup.classList.remove("has-error");
    errorEl.textContent = "";
  }
}

/**
 * Shows a status banner above the submit button.
 * @param {"success" | "error" | "info"} type - Visual style of the banner.
 * @param {string} message - Message to display to the user.
 */
function showFormStatus(type, message) {
  formStatus.className = `form-status ${type}`;
  formStatus.textContent = message;
  formStatus.hidden = false;
}

/**
 * Hides the form status banner.
 */
function hideFormStatus() {
  formStatus.hidden = true;
  formStatus.textContent = "";
  formStatus.className = "form-status";
}

/**
 * Toggles the loading state of the submit button.
 * @param {boolean} loading - Whether submission is currently in progress.
 */
function setLoadingState(loading) {
  isSubmitting = loading;
  submitBtn.disabled = loading;
  btnSpinner.hidden = !loading;
  btnText.textContent = loading ? "Submitting..." : "Submit Application";
}

/**
 * Formats byte size into a human-readable string (B, KB, or MB).
 * @param {number} bytes
 * @returns {string}
 */
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Checks whether the configured n8n webhook URL is a real URL rather than
 * the default placeholder.
 * @returns {boolean}
 */
function isWebhookConfigured() {
  const trimmed = N8N_WEBHOOK_URL.trim();
  return (
    trimmed !== "" &&
    trimmed !== "YOUR_N8N_WEBHOOK_URL_HERE" &&
    /^https?:\/\/.+/i.test(trimmed)
  );
}

// ============================================================================
// Field Validators
// ============================================================================

function validateFullName() {
  const value = fullNameInput.value.trim();
  if (!value) {
    showFieldError(fullNameInput, "fullNameError", "Please enter your full name.");
    return false;
  }
  clearFieldError(fullNameInput, "fullNameError");
  return true;
}

function validateEmail() {
  const value = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value) {
    showFieldError(emailInput, "emailError", "Please enter your email address.");
    return false;
  }
  if (!emailPattern.test(value)) {
    showFieldError(emailInput, "emailError", "Please enter a valid email address.");
    return false;
  }
  clearFieldError(emailInput, "emailError");
  return true;
}

function validatePhone() {
  // Keep phone number as a string to preserve formatting and leading zeros / '+'
  const value = String(phoneInput.value).trim();
  const phonePattern = /^[+]?[\d\s\-().]{7,20}$/;
  if (!value) {
    showFieldError(phoneInput, "phoneError", "Please enter your phone number.");
    return false;
  }
  if (!phonePattern.test(value)) {
    showFieldError(
      phoneInput,
      "phoneError",
      "Please enter a valid phone number (7–20 digits)."
    );
    return false;
  }
  clearFieldError(phoneInput, "phoneError");
  return true;
}

function validatePosition() {
  if (!positionSelect.value) {
    showFieldError(positionSelect, "positionError", "Please select a position.");
    return false;
  }
  clearFieldError(positionSelect, "positionError");
  return true;
}

function validateExperience() {
  const rawValue = experienceInput.value.trim();
  // Explicitly check for empty string so "0" is accepted as valid
  if (rawValue === "") {
    showFieldError(
      experienceInput,
      "experienceError",
      "Please enter your years of experience (0 or more)."
    );
    return false;
  }
  const numericValue = Number(rawValue);
  if (Number.isNaN(numericValue) || numericValue < 0) {
    showFieldError(
      experienceInput,
      "experienceError",
      "Years of experience cannot be negative."
    );
    return false;
  }
  clearFieldError(experienceInput, "experienceError");
  return true;
}

function validateLinkedIn() {
  const value = linkedinInput.value.trim();
  if (!value) {
    // Optional field
    clearFieldError(linkedinInput, "linkedinError");
    return true;
  }
  try {
    const parsedUrl = new URL(value);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error("Invalid protocol");
    }
    clearFieldError(linkedinInput, "linkedinError");
    return true;
  } catch {
    showFieldError(
      linkedinInput,
      "linkedinError",
      "Please enter a valid URL starting with http:// or https://."
    );
    return false;
  }
}

function validateCV() {
  const files = cvInput.files;
  if (!files || files.length === 0) {
    showFieldError(cvInput, "cvError", "Please upload your CV in PDF format.");
    return false;
  }
  if (files.length > 1) {
    showFieldError(cvInput, "cvError", "Please upload only one CV file.");
    return false;
  }

  const file = files[0];
  const isPdfMime = file.type === "application/pdf";
  const isPdfExtension = file.name.toLowerCase().endsWith(".pdf");

  if (!isPdfMime && !isPdfExtension) {
    showFieldError(cvInput, "cvError", "Only PDF files (.pdf) are accepted.");
    return false;
  }

  clearFieldError(cvInput, "cvError");
  return true;
}

function validateAllFields() {
  const checks = [
    validateFullName(),
    validateEmail(),
    validatePhone(),
    validatePosition(),
    validateExperience(),
    validateLinkedIn(),
    validateCV(),
  ];
  return checks.every(Boolean);
}

// ============================================================================
// File Upload & Preview Handling
// ============================================================================

function updateFilePreview() {
  const files = cvInput.files;

  if (!files || files.length === 0) {
    filePreview.hidden = true;
    fileNameEl.textContent = "";
    fileSizeEl.textContent = "";
    return;
  }

  // Enforce single file
  if (files.length > 1) {
    cvInput.value = "";
    filePreview.hidden = true;
    showFieldError(cvInput, "cvError", "Only one CV file can be uploaded.");
    return;
  }

  const file = files[0];
  const isValid = validateCV();

  if (isValid) {
    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = formatFileSize(file.size);
    filePreview.hidden = false;
  } else {
    // Clear invalid file selection
    cvInput.value = "";
    filePreview.hidden = true;
    fileNameEl.textContent = "";
    fileSizeEl.textContent = "";
  }
}

cvInput.addEventListener("change", updateFilePreview);

removeFileBtn.addEventListener("click", () => {
  cvInput.value = "";
  filePreview.hidden = true;
  fileNameEl.textContent = "";
  fileSizeEl.textContent = "";
  clearFieldError(cvInput, "cvError");
});

// Drag-and-drop visual feedback and single-file enforcement
fileDropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  fileDropzone.classList.add("drag-over");
});

fileDropzone.addEventListener("dragleave", () => {
  fileDropzone.classList.remove("drag-over");
});

fileDropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  fileDropzone.classList.remove("drag-over");

  const droppedFiles = event.dataTransfer?.files;
  if (!droppedFiles || droppedFiles.length === 0) return;

  if (droppedFiles.length > 1) {
    showFieldError(cvInput, "cvError", "Please drop only one PDF file.");
    return;
  }

  // Assign the dropped file to the hidden file input
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(droppedFiles[0]);
  cvInput.files = dataTransfer.files;
  updateFilePreview();
});

// ============================================================================
// Real-Time Inline Validation Listeners
// ============================================================================

fullNameInput.addEventListener("blur", validateFullName);
emailInput.addEventListener("blur", validateEmail);
phoneInput.addEventListener("blur", validatePhone);
positionSelect.addEventListener("change", validatePosition);
experienceInput.addEventListener("blur", validateExperience);
linkedinInput.addEventListener("blur", validateLinkedIn);

// Prevent typing a minus sign in the experience number field
experienceInput.addEventListener("keydown", (event) => {
  if (event.key === "-" || event.key === "e" || event.key === "E") {
    event.preventDefault();
  }
});

// ============================================================================
// Form Submission (Multipart FormData -> n8n Webhook)
// ============================================================================

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Prevent duplicate submissions while a request is already in progress
  if (isSubmitting) return;

  hideFormStatus();

  // Validate all fields before proceeding
  if (!validateAllFields()) {
    showFormStatus(
      "error",
      "Please fix the highlighted errors above before submitting."
    );
    return;
  }

  // If n8n Webhook URL is still the placeholder, show a clear development notice
  // instead of simulating a successful submission.
  if (!isWebhookConfigured()) {
    showFormStatus(
      "info",
      "Development mode: Your form is valid, but the n8n Webhook URL is not configured yet. Open script.js and set N8N_WEBHOOK_URL to enable live submissions."
    );
    return;
  }

  // Build Multipart FormData payload (text fields + PDF file in one request)
  const formData = new FormData();
  formData.append("fullName", fullNameInput.value.trim());
  formData.append("email", emailInput.value.trim());
  formData.append("phone", String(phoneInput.value).trim()); // Preserved as string
  formData.append("position", positionSelect.value);
  const experienceYears = Number(experienceInput.value.trim());
  formData.append("experience", experienceYears);
  formData.append("linkedin", linkedinInput.value.trim());
  formData.append("cv", cvInput.files[0]);

  setLoadingState(true);

  try {
    // Do NOT manually set Content-Type; fetch sets multipart/form-data with boundary automatically
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      let errorDetail = `Server responded with status ${response.status}.`;
      try {
        const text = await response.text();
        if (text) errorDetail = `${errorDetail} ${text}`;
      } catch {
        // Ignore response body read errors
      }
      throw new Error(errorDetail);
    }

    // Actual HTTP 2xx response received from n8n
    showFormStatus(
      "success",
      "Thank you! Your application has been submitted successfully."
    );
    form.reset();
    filePreview.hidden = true;
    fileNameEl.textContent = "";
    fileSizeEl.textContent = "";
  } catch (error) {
    console.error("Application submission failed:", error);
    showFormStatus(
      "error",
      `Unable to submit your application right now. ${error.message}`
    );
  } finally {
    setLoadingState(false);
  }
});

