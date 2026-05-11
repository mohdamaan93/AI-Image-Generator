const generateForm = document.querySelector(".generate-form");
const generateBtn = generateForm.querySelector(".generate-btn");
const imageGallery = document.querySelector(".image-gallery");

// Clipdrop API Key
const CLIPDROP_API_KEY = "07b833f4d9e707a46fe22bbe7865984a14c20ed3b4c4d5adefa5bac802a653c74139e48acf635f6e354f1a3cc6cf75ea";

let isImageGenerating = false;

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = "info") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ===== THEME TOGGLE =====
function initTheme() {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    document.body.classList.add("dark-mode");
    updateThemeIcon(true);
  }

  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark-mode");
      localStorage.setItem("theme", isDark ? "dark" : "light");
      updateThemeIcon(isDark);
    });
  }
}

function updateThemeIcon(isDark) {
  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.textContent = isDark ? "☀️" : "🌙";
  }
}

// ===== MOBILE MENU =====
function initMobileMenu() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      menuToggle.textContent = navLinks.classList.contains("open") ? "✕" : "☰";
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.textContent = "☰";
      });
    });
  }
}

// ===== ACTIVE NAV LINK =====
function initActiveNav() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });
}

// ===== SAVE TO LOCALSTORAGE =====
function saveToGallery(imageData, prompt) {
  try {
    const saved = JSON.parse(localStorage.getItem("generatedImages") || "[]");
    const entry = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      imageData,
      prompt,
      createdAt: new Date().toISOString(),
    };
    saved.unshift(entry);
    // Keep max 50 images
    if (saved.length > 50) saved.pop();
    localStorage.setItem("generatedImages", JSON.stringify(saved));
  } catch (e) {
    console.error("Failed to save to gallery", e);
  }
}

// ===== UPDATE IMAGE CARD =====
const updateImageCard = (imgDataArray, userPrompt) => {
  imgDataArray.forEach((imgObject, index) => {
    const imgCard = imageGallery.querySelectorAll(".img-card")[index];
    if (!imgCard) return;
    const imgElement = imgCard.querySelector("img");
    const downloadBtn = imgCard.querySelector(".download-btn");

    // Set the image source to the AI-generated image
    imgElement.src = imgObject;

    // When the image is loaded, remove the loading class and set download attributes
    imgElement.onload = () => {
      imgCard.classList.remove("loading");
      if (downloadBtn) {
        downloadBtn.setAttribute("href", imgObject);
        downloadBtn.setAttribute("download", `${new Date().getTime()}.png`);
      }
      // Save to localStorage gallery
      saveToGallery(imgObject, userPrompt);
    };
  });
};

// ===== GENERATE AI IMAGES =====
const generateAiImages = async (userPrompt, userImgQuantity) => {
  try {
    const generatedImages = [];

    // Clipdrop API generates 1 image per request, so we need to loop
    for (let i = 0; i < userImgQuantity; i++) {
      const form = new FormData();
      form.append("prompt", userPrompt);

      const response = await fetch("https://clipdrop-api.co/text-to-image/v1", {
        method: "POST",
        headers: {
          "x-api-key": CLIPDROP_API_KEY,
        },
        body: form,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate image: ${errorText}`);
      }

      // Get the binary buffer from response
      const buffer = await response.arrayBuffer();

      // Convert to base64
      const base64 = btoa(
        new Uint8Array(buffer).reduce(
          (data, byte) => data + String.fromCharCode(byte),
          ""
        )
      );
      const mimeType = response.headers.get("content-type") || "image/png";
      const base64Image = `data:${mimeType};base64,${base64}`;

      generatedImages.push(base64Image);
    }

    updateImageCard(generatedImages, userPrompt);
    showToast("Images generated successfully!", "success");
  } catch (error) {
    showToast(error.message, "error");
    console.error(error);
  } finally {
    generateBtn.removeAttribute("disabled");
    generateBtn.innerText = "Generate";
    isImageGenerating = false;
  }
};

// ===== HANDLE IMAGE GENERATION =====
const handleImageGeneration = (e) => {
  e.preventDefault();
  if (isImageGenerating) return;

  // Get user input and image quantity values
  const userPrompt = e.srcElement[0].value;
  const userImgQuantity = parseInt(e.srcElement[1].value);

  // Disable the generate button, update its text, and set the flag
  generateBtn.setAttribute("disabled", true);
  generateBtn.innerText = "Generating";
  isImageGenerating = true;

  // Creating HTML markup for image cards with loading state
  const imgCardMarkup = Array.from(
    { length: userImgQuantity },
    () =>
      `<div class="img-card loading">
        <img src="images/loader.svg" alt="AI generated image">
        <a class="download-btn" href="#">
          <img src="images/download.svg" alt="download icon">
        </a>
      </div>`
  ).join("");

  imageGallery.innerHTML = imgCardMarkup;
  generateAiImages(userPrompt, userImgQuantity);
};

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initMobileMenu();
  initActiveNav();

  if (generateForm) {
    generateForm.addEventListener("submit", handleImageGeneration);
  }
});

