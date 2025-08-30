const form = document.getElementById("multiStepForm");
const steps = document.querySelectorAll(".form-step");
const progressContainers = document.querySelectorAll(
  ".progress-step-container"
); 
const progressSteps = document.querySelectorAll(".progress-step");
const summaryBox = document.getElementById("summaryBox");
let currentStep = 0;

function updateStep(newStep) {
  const goingForward = newStep > currentStep;

  if (newStep > currentStep) {
    progressSteps[currentStep].classList.add("completed");
    progressSteps[currentStep].textContent = "✔";
  }

  steps[currentStep].classList.remove("active");
  steps[newStep].classList.add(
    "active",
    goingForward ? "flip-forward" : "flip-backward"
  );

  setTimeout(() => {
    steps[newStep].classList.remove("flip-forward", "flip-backward");
  }, 750); 

  progressSteps.forEach((step, idx) =>
    step.classList.toggle("active", idx === newStep)
  );
  currentStep = newStep;
}

function validateStep(stepIndex) {
  const inputs = steps[stepIndex].querySelectorAll("input");
  let valid = true;
  inputs.forEach((input) => {
    const errorEl = input.nextElementSibling;
    if (input.hasAttribute("required") && !input.value.trim()) {
      errorEl.textContent = "This field is required";
      valid = false;
    } else if (
      input.type === "email" &&
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value)
    ) {
      errorEl.textContent = "Enter a valid email";
      valid = false;
    } else if (input.name === "phone" && !/^[0-9]{7,15}$/.test(input.value)) {
      errorEl.textContent = "Enter a valid phone number";
      valid = false;
    } else {
      errorEl.textContent = "";
    }
  });
  return valid;
}

document.getElementById("next1").onclick = () => {
  if (validateStep(0)) updateStep(1);
};
document.getElementById("next2").onclick = () => {
  if (validateStep(1)) updateStep(2);
};
document.getElementById("next3").onclick = () => {
  if (validateStep(2)) {
    showSummary();
    updateStep(3);
  }
};
document.getElementById("prev2").onclick = () => updateStep(0);
document.getElementById("prev3").onclick = () => updateStep(1);
document.getElementById("prev4").onclick = () => updateStep(2);

function showSummary() {
  const data = new FormData(form);
  let summaryHTML = "";
  for (let [key, value] of data.entries()) {
    if (key !== "password") {
      summaryHTML += `<p><strong>${key}:</strong> ${value}</p>`;
    }
  }
  summaryBox.innerHTML = summaryHTML;
}

form.onsubmit = (e) => {
  e.preventDefault();
  form.style.display = "none";

  progressContainers.forEach((c, i) => {
    const angle = (i - 1.5) * 45;
    c.style.transition = "all 1s ease";
    c.style.transform = `translate(${
      Math.cos((angle * Math.PI) / 180) * 200
    }px,${Math.sin((angle * Math.PI) / 180) * 200}px) rotate(${angle}deg)`;
    c.style.opacity = 0;
  });

  setTimeout(() => {
    const success = document.getElementById("successMessage");
    success.style.display = "block";
    success.classList.add("active"); // fade in animation

    launchConfetti(); // 🎉 fire at the same time
  }, 800);
};

// 🎉 Confetti using canvas-confetti 
function launchConfetti() {
  const duration = 2 * 1000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 6,
      angle: 60,
      spread: 60,
      origin: { x: 0 },
      shapes: ["circle", "square"],
      colors: ["#2978FF", "#4CAF50", "#FFC107", "#FF5722"],
    });
    confetti({
      particleCount: 6,
      angle: 120,
      spread: 60,
      origin: { x: 1 },
      shapes: ["circle", "square"],
      colors: ["#2978FF", "#4CAF50", "#FFC107", "#FF5722"],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

steps.forEach((step, idx) => {
  step.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (validateStep(idx)) {
        if (idx < steps.length - 1) updateStep(idx + 1);
        else form.requestSubmit();
      }
    }
  });
});
