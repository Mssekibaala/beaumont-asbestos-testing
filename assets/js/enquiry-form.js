const form = document.querySelector("#enquiry-form");

if (form) {
  const message = document.querySelector("#form-message");
  const submitButton = document.querySelector("#submit-enquiry");

  const fieldNames = [
    "full_name",
    "email",
    "phone",
    "zip_code",
    "property_type",
    "enquiry_reason",
    "description",
    "preferred_contact",
    "share_consent",
    "turnstile"
  ];

  function clearErrors() {
    fieldNames.forEach((name) => {
      const error = document.querySelector(`#error-${name}`);
      const field = form.elements[name];

      if (error) error.textContent = "";

      if (field && field.removeAttribute) {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      }
    });
    message.textContent = "";
    message.className = "form-message";
  }

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `form-message is-visible is-${type}`;
    message.focus();
  }

  function validateForm() {
    const errors = {};
    const value = (name) => form.elements[name].value.trim();

    if (!value("full_name")) {
      errors.full_name = "Please enter your name.";
    }

    const email = value("email");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    const phone = value("phone");
    if (phone) {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) {
        errors.phone = "Please enter a valid phone number.";
      }
    }

    if (!/^\d{5}(-\d{4})?$/.test(value("zip_code"))) {
      errors.zip_code = "Please enter a valid US ZIP code.";
    }

    if (!value("property_type")) {
      errors.property_type = "Please choose a property type.";
    }

    if (!value("enquiry_reason")) {
      errors.enquiry_reason = "Please choose the closest description.";
    }

    if (!value("description")) {
      errors.description = "Please describe your concern or planned work.";
    }

    if (!value("preferred_contact")) {
      errors.preferred_contact = "Please choose how we should contact you.";
    } else if (value("preferred_contact") === "phone" && !phone) {
      errors.phone = "Please provide a phone number for phone contact.";
    }

    if (!form.elements["share_consent"].checked) {
      errors.share_consent = "Please confirm permission to share your enquiry.";
    }

    return errors;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    const errors = validateForm();

    Object.entries(errors).forEach(([name, text]) => {
      const target = document.querySelector(`#error-${name}`);
      const field = form.elements[name];

      if (target) target.textContent = text;

      if (field && field.setAttribute) {
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", `error-${name}`);
      }
    });

    if (Object.keys(errors).length) {
      showMessage("Please correct the highlighted fields.", "error");
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const tokenField = form.querySelector('[name="cf-turnstile-response"]');
    const token = tokenField ? tokenField.value : "";

    if (!token) {
      document.querySelector("#error-turnstile").textContent =
        "Please complete the security check.";
      showMessage("Please complete the security check before submitting.", "error");
      return;
    }

    const payload = {
      full_name: form.elements["full_name"].value.trim(),
      email: form.elements["email"].value.trim(),
      phone: form.elements["phone"].value.trim(),
      zip_code: form.elements["zip_code"].value.trim(),
      property_type: form.elements["property_type"].value,
      enquiry_reason: form.elements["enquiry_reason"].value,
      description: form.elements["description"].value.trim(),
      preferred_contact: form.elements["preferred_contact"].value,
      share_consent: form.elements["share_consent"].checked,
      website: form.elements["website"].value,
      turnstile_token: token
    };

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    let submissionUncertain = false;

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showMessage(
          "Thank you. Your enquiry has been received and saved. We will review the information you provided.",
          "success"
        );

        form.querySelectorAll("input, select, textarea, button").forEach((element) => {
          element.disabled = true;
        });
        return;
      }

      if (result.errors) {
        Object.entries(result.errors).forEach(([name, text]) => {
          const target = document.querySelector(`#error-${name}`);
          if (target) target.textContent = text;
        });
      }

      showMessage(
        result.message || "We could not submit your enquiry. Please try again.",
        "error"
      );

      if (window.turnstile) window.turnstile.reset();
    } catch (error) {
      submissionUncertain = true;
      submitButton.textContent = "Submission status unclear";
      showMessage(
        "We could not confirm whether your enquiry was received. Please do not submit it again yet. Contact us using the details in our Privacy Notice so we can check.",
        "error"
      );
    } finally {
      if (!submissionUncertain && !message.classList.contains("is-success")) {
        submitButton.disabled = false;
        submitButton.textContent = "Send enquiry";
      }
    }
  });
}
