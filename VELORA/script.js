
// VELORA — INTERACTIVE EXPERIENCE

// 1. SCROLL REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
    '.benefits, .product-section, .story-section'
);

revealElements.forEach(element => {
    element.classList.add('reveal');
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(element => {
    observer.observe(element);
});


// 2. INTERACTIVE PERFUME BOTTLE



const bottle = document.querySelector('.real-product');
const visual = document.querySelector('.hero-visual');

if (bottle && visual) {

    visual.addEventListener('mousemove', (event) => {

        const rect = visual.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((x - centerX) / centerX) * 10;
        const rotateX = ((centerY - y) / centerY) * 10;

        bottle.style.transform =
            `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    });

    visual.addEventListener('mouseleave', () => {
        bottle.style.transform = '';
    });

}

// 3. NAVIGATION SCROLL EFFECT

const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {

    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

});
