/* ==========================================
   Shiva Mahajothi Jewellers
   Universal Gallery
========================================== */

const galleryHeading = document.getElementById("gallery-heading");
const gallerySubtitle = document.getElementById("gallery-subtitle");
const galleryStatus = document.getElementById("gallery-status");

const galleryStatusText = "Beautiful Designs";

const gallery = document.getElementById("gallery");
const modal = document.getElementById("gallery-modal");
const modalImage = document.getElementById("gallery-modal-image");

/* ==========================================
   Shuffle
========================================== */

function shuffleArray(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];

    }

}

/* ==========================================
   Load Gallery
========================================== */

async function loadGallery() {

    // Show heading and description first, so the page
    // never looks blank even if the images fail to load
    galleryHeading.innerHTML = galleryTitle;
    gallerySubtitle.innerHTML = galleryDescription;

    try {

        const response = await fetch(
            `images/${galleryFolder}/images.json`
        );

        // File missing (404) -> friendly message instead of a popup
        if (!response.ok) {
            galleryStatus.innerHTML = "✨ New designs coming soon.";
            return;
        }

        const images = await response.json();

        galleryStatus.innerHTML =
            `✨ Showing <strong>${images.length}</strong> ${galleryStatusText}`;

        shuffleArray(images);

        gallery.innerHTML = "";

        images.forEach(file => {

            const card = document.createElement("div");
            card.className = "gallery-item";

            const img = document.createElement("img");
            img.src = `images/${galleryFolder}/${file}`;
            img.alt = galleryTitle;
            img.loading = "lazy";

            img.onclick = () => {
                modalImage.src = img.src;
                modal.classList.add("active");
            };

            card.appendChild(img);
            gallery.appendChild(card);

        });

    } catch (error) {

        galleryStatus.innerHTML =
            "Unable to load the gallery. Please try again later.";

        console.error(error);

    }

}

/* ==========================================
   Close Modal
========================================== */

modal.addEventListener("click", () => {

    modal.classList.remove("active");

    modalImage.src = "";

});

/* ==========================================
   Start
========================================== */

loadGallery();