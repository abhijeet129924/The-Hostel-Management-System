// This file contains general JavaScript functions used throughout the application.

document.addEventListener("DOMContentLoaded", function() {

    // --- Slideshow Logic (Global) ---
    // This will run on any page that has a slideshow container.
    // For the login page slideshow to work, ensure you have the slideshow HTML
    // and a <script> tag for this file (app.js) in your login.html.
    const slideshowContainers = document.querySelectorAll('.slideshow-container');
    slideshowContainers.forEach(container => {
        const slides = container.getElementsByClassName("mySlides");
        if (slides.length === 0) return;

        // Proactively fix image paths for pages inside subdirectories (e.g., /pages/)
        const isSubPage = window.location.pathname.includes('/pages/');
        Array.from(slides).forEach(slide => {
            const img = slide.querySelector('img');
            if (img && isSubPage) {
                const src = img.getAttribute('src');
                // Only adjust if it's a relative path not already adjusted
                if (src && !src.startsWith('../') && !src.startsWith('http') && !src.startsWith('/')) {
                    img.src = '../' + src;
                }
            }
        });

        const isLoginPage = window.location.pathname.includes('/login.html');

        if (isLoginPage) {
            // On the login page, show only the first photo and stop the slideshow.
            // The other slides are hidden by default with CSS (display: none).
            if (slides.length > 0) {
                slides[0].style.display = "block";
            }
        } else {
            // For all other pages (like index.html), run the full slideshow.
            for (const slide of slides) {
                slide.classList.add('fade');
            }

            let slideIndex = 0;
            function showSlides() {
                for (let i = 0; i < slides.length; i++) {
                    slides[i].style.display = "none";
                }
                slideIndex++;
                if (slideIndex > slides.length) { slideIndex = 1 }
                if (slides[slideIndex - 1]) {
                    slides[slideIndex - 1].style.display = "block";
                }
                setTimeout(showSlides, 3000); // Change image every 3 seconds
            }
            showSlides();
        }
    });
});