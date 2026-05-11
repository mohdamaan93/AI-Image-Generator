// ===== GALLERY PAGE LOGIC =====
document.addEventListener("DOMContentLoaded", () => {
  const galleryContainer = document.getElementById("savedGallery");
  const emptyState = document.getElementById("emptyState");
  const refreshBtn = document.getElementById("refreshBtn");
  const clearBtn = document.getElementById("clearBtn");

  if (!galleryContainer) return;

  function loadGallery() {
    try {
      const saved = JSON.parse(localStorage.getItem("generatedImages") || "[]");

      if (saved.length === 0) {
        galleryContainer.innerHTML = "";
        emptyState.style.display = "block";
        return;
      }

      emptyState.style.display = "none";
      galleryContainer.innerHTML = saved
        .map(
          (item) => `
        <div class="saved-card" data-id="${item.id}">
          <img src="${item.imageData}" alt="${escapeHtml(item.prompt)}">
          <div class="card-info">
            <p title="${escapeHtml(item.prompt)}">${escapeHtml(item.prompt)}</p>
          </div>
          <div class="card-actions">
            <a href="${item.imageData}" download="ai-gen-${item.id}.png">Download</a>
            <button class="delete-btn" data-id="${item.id}">Delete</button>
          </div>
        </div>
      `
        )
        .join("");

      // Attach delete handlers
      document.querySelectorAll(".delete-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.target.dataset.id;
          deleteImage(id);
        });
      });
    } catch (e) {
      console.error("Failed to load gallery", e);
      if (typeof showToast === "function") {
        showToast("Failed to load gallery.", "error");
      }
    }
  }

  function deleteImage(id) {
    try {
      let saved = JSON.parse(localStorage.getItem("generatedImages") || "[]");
      saved = saved.filter((item) => item.id !== id);
      localStorage.setItem("generatedImages", JSON.stringify(saved));
      loadGallery();
      if (typeof showToast === "function") {
        showToast("Image deleted.", "success");
      }
    } catch (e) {
      console.error("Failed to delete image", e);
    }
  }

  function clearAll() {
    if (confirm("Are you sure you want to delete all saved images?")) {
      localStorage.removeItem("generatedImages");
      loadGallery();
      if (typeof showToast === "function") {
        showToast("All images cleared.", "success");
      }
    }
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadGallery();
      if (typeof showToast === "function") {
        showToast("Gallery refreshed.", "success");
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", clearAll);
  }

  // Initial load
  loadGallery();
});

