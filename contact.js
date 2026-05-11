// ===== CONTACT FORM VALIDATION =====
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const subjectInput = document.getElementById("subject");
  const messageInput = document.getElementById("message");

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function setInvalid(input, isInvalid) {
    const group = input.closest(".form-group");
    if (isInvalid) {
      group.classList.add("invalid");
    } else {
      group.classList.remove("invalid");
    }
  }

  function validateForm() {
    let isValid = true;

    if (!nameInput.value.trim()) {
      setInvalid(nameInput, true);
      isValid = false;
    } else {
      setInvalid(nameInput, false);
    }

    if (!validateEmail(emailInput.value.trim())) {
      setInvalid(emailInput, true);
      isValid = false;
    } else {
      setInvalid(emailInput, false);
    }

    if (!subjectInput.value.trim()) {
      setInvalid(subjectInput, true);
      isValid = false;
    } else {
      setInvalid(subjectInput, false);
    }

    if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
      setInvalid(messageInput, true);
      isValid = false;
    } else {
      setInvalid(messageInput, false);
    }

    return isValid;
  }

  // Real-time validation on input
  [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
    input.addEventListener("input", () => {
      setInvalid(input, false);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (validateForm()) {
      // Show success toast (reuses showToast from script.js if available)
      if (typeof showToast === "function") {
        showToast("Message sent successfully!", "success");
      } else {
        alert("Message sent successfully!");
      }
      form.reset();
    } else {
      if (typeof showToast === "function") {
        showToast("Please fix the errors in the form.", "error");
      }
    }
  });
});

