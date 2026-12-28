/* ==========================================================================
   AARADH ENTERPRISE — Shared Site Script
   Handles navbar, scroll reveals, consultation modal & Formspree submission
   ========================================================================== */

const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkjgrn";

document.addEventListener("DOMContentLoaded", function () {
  // 1. Dynamic copyright year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Sticky navbar shadow on scroll
  const navbar = document.getElementById("siteNavbar");
  if (navbar) {
    const updateNavbarShadow = function () {
      navbar.classList.toggle("is-scrolled", window.scrollY > 16);
    };
    updateNavbarShadow();
    window.addEventListener("scroll", updateNavbarShadow, { passive: true });
  }

  // 3. Auto-close mobile navigation menu when a link is clicked
  const navMenuEl = document.getElementById("primaryNavMenu");
  if (navMenuEl && window.bootstrap && window.bootstrap.Collapse) {
    const bsCollapse = window.bootstrap.Collapse.getOrCreateInstance(navMenuEl, {
      toggle: false,
    });
    document.querySelectorAll(".site-navbar .nav-link, .site-navbar .nav-cta-btn").forEach(function (item) {
      item.addEventListener("click", function () {
        if (navMenuEl.classList.contains("show")) {
          bsCollapse.hide();
        }
      });
    });
  }

  // 4. Smooth scroll-reveal animations
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Shared email validator
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // Shared Formspree POST helper
  async function submitToFormspree(formElement) {
    const formData = new FormData(formElement);
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json",
      },
    });
    return response;
  }

  // 5. Consultation Modal (used on index.html, about.html, services.html)
  const modalEl = document.getElementById("consultationModal");
  const modalForm = document.getElementById("consultationForm");
  if (modalEl && modalForm) {
    const serviceSelect = document.getElementById("serviceSelect");
    const modalSuccess = document.getElementById("modalSuccessMessage");
    const modalError = document.getElementById("modalErrorBanner");
    const modalSubmitBtn = document.getElementById("modalSubmitBtn");
    const modalBtnText = document.getElementById("modalSubmitText");
    const modalBtnSpinner = document.getElementById("modalSubmitSpinner");

    modalEl.addEventListener("show.bs.modal", function (event) {
      const trigger = event.relatedTarget;
      const chosenService = trigger && trigger.getAttribute("data-service");
      if (chosenService && serviceSelect) {
        serviceSelect.value = chosenService;
      }
      modalForm.classList.remove("d-none", "was-validated");
      if (modalSuccess) modalSuccess.classList.add("d-none");
      if (modalError) modalError.classList.add("d-none");
    });

    modalForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (modalError) modalError.classList.add("d-none");

      if (!modalForm.checkValidity()) {
        modalForm.classList.add("was-validated");
        return;
      }

      if (modalSubmitBtn) modalSubmitBtn.disabled = true;
      if (modalBtnText) modalBtnText.classList.add("d-none");
      if (modalBtnSpinner) modalBtnSpinner.classList.remove("d-none");

      try {
        const response = await submitToFormspree(modalForm);
        if (response.ok) {
          modalForm.reset();
          modalForm.classList.remove("was-validated");
          modalForm.classList.add("d-none");
          if (modalSuccess) modalSuccess.classList.remove("d-none");
        } else {
          if (modalError) {
            modalError.textContent = "Could not send your inquiry right now. Please try again shortly.";
            modalError.classList.remove("d-none");
          }
        }
      } catch (err) {
        if (modalError) {
          modalError.textContent = "Network error. Please check your connection and try again.";
          modalError.classList.remove("d-none");
        }
      } finally {
        if (modalSubmitBtn) modalSubmitBtn.disabled = false;
        if (modalBtnText) modalBtnText.classList.remove("d-none");
        if (modalBtnSpinner) modalBtnSpinner.classList.add("d-none");
      }
    });
  }

  // 6. Dedicated Contact Page Form (contact.html)
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const nameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("emailAddress");
    const messageInput = document.getElementById("projectMessage");

    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const emailErrorMessage = document.getElementById("emailErrorMessage");
    const messageError = document.getElementById("messageError");

    const submitBtn = document.getElementById("submitBtn");
    const submitBtnText = document.getElementById("submitBtnText");
    const submitBtnSpinner = document.getElementById("submitBtnSpinner");
    const serverErrorBanner = document.getElementById("formServerError");
    const serverErrorText = document.getElementById("formServerErrorText");
    const successState = document.getElementById("formSuccessState");
    const sendAnotherBtn = document.getElementById("sendAnotherBtn");

    function setFieldState(input, errorEl, isValid) {
      if (isValid) {
        input.classList.remove("is-invalid");
        input.classList.add("is-valid");
        input.setAttribute("aria-invalid", "false");
        errorEl.classList.remove("show");
      } else {
        input.classList.remove("is-valid");
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        errorEl.classList.add("show");
      }
    }

    function resetFieldState(input, errorEl) {
      input.classList.remove("is-valid", "is-invalid");
      input.removeAttribute("aria-invalid");
      errorEl.classList.remove("show");
    }

    function validateName() {
      const valid = nameInput.value.trim().length > 0;
      setFieldState(nameInput, nameError, valid);
      return valid;
    }

    function validateEmail() {
      const value = emailInput.value.trim();
      if (value.length === 0) {
        emailErrorMessage.textContent = "Please enter your email address.";
        setFieldState(emailInput, emailError, false);
        return false;
      }
      if (!isValidEmail(value)) {
        emailErrorMessage.textContent = "Please enter a valid email address (example: name@company.com).";
        setFieldState(emailInput, emailError, false);
        return false;
      }
      setFieldState(emailInput, emailError, true);
      return true;
    }

    function validateMessage() {
      const valid = messageInput.value.trim().length > 0;
      setFieldState(messageInput, messageError, valid);
      return valid;
    }

    nameInput.addEventListener("input", function () {
      if (nameInput.classList.contains("is-invalid") || nameInput.classList.contains("is-valid")) {
        validateName();
      }
    });

    emailInput.addEventListener("input", function () {
      if (emailInput.classList.contains("is-invalid") || emailInput.classList.contains("is-valid")) {
        validateEmail();
      }
    });

    messageInput.addEventListener("input", function () {
      if (messageInput.classList.contains("is-invalid") || messageInput.classList.contains("is-valid")) {
        validateMessage();
      }
    });

    function setLoading(isLoading) {
      submitBtn.disabled = isLoading;
      submitBtnText.classList.toggle("d-none", isLoading);
      submitBtnSpinner.classList.toggle("d-none", !isLoading);
    }

    contactForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      serverErrorBanner.classList.add("d-none");

      const isNameOk = validateName();
      const isEmailOk = validateEmail();
      const isMessageOk = validateMessage();

      if (!isNameOk || !isEmailOk || !isMessageOk) {
        if (!isNameOk) nameInput.focus();
        else if (!isEmailOk) emailInput.focus();
        else messageInput.focus();
        return;
      }

      setLoading(true);
      try {
        const response = await submitToFormspree(contactForm);
        if (response.ok) {
          contactForm.reset();
          resetFieldState(nameInput, nameError);
          resetFieldState(emailInput, emailError);
          resetFieldState(messageInput, messageError);
          contactForm.classList.add("d-none");
          successState.classList.remove("d-none");
        } else {
          const data = await response.json().catch(function () {
            return null;
          });
          if (data && Array.isArray(data.errors) && data.errors.length > 0) {
            serverErrorText.textContent = data.errors.map(function (err) {
              return err.message;
            }).join(" ");
          } else {
            serverErrorText.textContent =
              "We could not send your message right now. Please try again in a moment.";
          }
          serverErrorBanner.classList.remove("d-none");
        }
      } catch (err) {
        serverErrorText.textContent =
          "Network error. Please check your internet connection and try again.";
        serverErrorBanner.classList.remove("d-none");
      } finally {
        setLoading(false);
      }
    });

    if (sendAnotherBtn) {
      sendAnotherBtn.addEventListener("click", function () {
        successState.classList.add("d-none");
        contactForm.classList.remove("d-none");
        nameInput.focus();
      });
    }
  }
});
