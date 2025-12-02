'use strict'; // Ajouté pour un code plus sûr

document.addEventListener('DOMContentLoaded', () => {

  // CORRECTION : Bloque le scroll au début, car le style a été retiré du HTML
  document.body.style.overflow = 'hidden';

  // --- BARRE DE PROGRESSION ---
  function updateProgressBar() {
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    // Gérer la division par zéro si la hauteur n'est pas scrollable
    const scrolled = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0; 
    const bar = document.getElementById("progress-bar");
    if (bar) bar.style.width = scrolled + "%";
  }
  window.addEventListener("scroll", updateProgressBar);
  window.addEventListener("resize", updateProgressBar);
  updateProgressBar(); // Appel initial

  // --- EFFET PIÈCES QUI TOMBENT (clique sur #signature) ---
  function spawnCoinAt(x, y) {
    const coin = document.createElement("div");
    coin.classList.add("coin");
    // position relative au viewport
    coin.style.left = (x - 12) + "px"; // centre approximatif
    coin.style.top = (y - 12) + "px";
    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), 3500); // 3.5s pour correspondre à l'anim CSS
  }

  const signatureEl = document.getElementById("signature");
  if (signatureEl) {
    signatureEl.addEventListener("click", (e) => {
      const rect = signatureEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;
      for (let i = 0; i < 18; i++) {
        setTimeout(() => {
          // spread coins slightly horizontally around center
          const spawnX = centerX + (Math.random() * 140 - 70);
          const spawnY = startY + (Math.random() * 20 - 10);
          spawnCoinAt(spawnX, spawnY);
        }, i * 70); // décalage pour effet "pluie"
      }
    });
  }

  // --- SIGNATURE OVERLAY / REPLAY ---
  const signatureContainer = document.querySelector('.signature-container');
  const signaturePath = document.querySelector('.signature-animated path');

  if (signatureContainer && signaturePath) {
    setTimeout(() => {
      signatureContainer.classList.add('fade-out');
      setTimeout(() => {
        signatureContainer.classList.add('hidden');
        document.body.style.overflow = 'auto'; // Débloque le scroll
      }, 1000); // Durée du fade-out
    }, 4000); // Temps avant le fade-out
  }

  // Fonction globale pour le bouton replay (nécessaire à cause du 'onclick' HTML)
  window.replaySignature = function replaySignature() {
    if (!signatureContainer || !signaturePath) return;
    signatureContainer.classList.remove('hidden', 'fade-out');
    document.body.style.overflow = 'hidden'; // Re-bloque le scroll

    // Force le redémarrage de l'animation CSS
    signaturePath.style.animation = 'none';
    void signaturePath.offsetWidth; // Force le reflow
    signaturePath.style.animation =
      'drawSignature 3s ease forwards, glow 1s 3s ease-in-out forwards';

    // Relance le timer pour cacher la signature
    setTimeout(() => {
      signatureContainer.classList.add('fade-out');
      setTimeout(() => {
        signatureContainer.classList.add('hidden');
        document.body.style.overflow = 'auto';
      }, 1000);
    }, 4000);
  };

  // --- Révélation des sections au scroll ---
  const sections = document.querySelectorAll('main section');
  function revealSections() {
    const triggerBottom = window.innerHeight * 0.85;
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top < triggerBottom) {
        section.classList.add('visible');
      }
      // Optionnel : dé-révéler si on remonte
      // else { 
      //   section.classList.remove('visible');
      // }
    });
  }
  window.addEventListener('scroll', revealSections);
  window.addEventListener('load', revealSections);
  revealSections(); // Appel initial

  // --- Typed effect sur le nom (non-destructif) ---
  (function typedName(){
    const el = document.getElementById('typed-name');
    if (!el) return;
    const text = el.textContent.trim();
    el.textContent = '';
    let i = 0;
    function step(){
      if(i <= text.length){
        // Ajoute un curseur clignotant
        el.textContent = text.slice(0, i) + (i % 2 ? '▌' : ''); 
        i++;
        setTimeout(step, 70);
      } else {
        el.textContent = text; // Texte final sans curseur
      }
    }
    step();
  })();

  // --- Subtil matrix violet en fond ---
  (function matrixOverlay(){
    const canvas = document.getElementById('matrix-overlay');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const fontSize = 14;
    let columns = Math.floor(w / fontSize);
    let drops = new Array(columns).fill(0);
    const letters = '01'; // Simple 01 pour un look binaire

    function resize(){
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      columns = Math.floor(w / fontSize);
      drops = new Array(columns).fill(0);
    }
    window.addEventListener('resize', resize);

    function draw(){
      // Fond très transparent pour estomper
      ctx.fillStyle = 'rgba(6,1,12,0.06)'; 
      ctx.fillRect(0,0,w,h);
      ctx.fillStyle = '#b066ff'; // Couleur violette
      ctx.font = fontSize + 'px monospace';
      
      for(let i=0;i<columns;i++){
        const text = letters[Math.floor(Math.random()*letters.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(text, x, y);
        
        // Reset la goutte si elle sort de l'écran (avec un peu d'aléatoire)
        if(y > h && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }
    setInterval(draw, 50); // Vitesse de l'animation
  })();

  // --- Glitch léger sur le logo au hover ---
  document.querySelectorAll('.glitch-logo').forEach(logo=>{
    logo.addEventListener('mouseenter', ()=> logo.classList.add('glitch-on'));
    logo.addEventListener('mouseleave', ()=> logo.classList.remove('glitch-on'));
  });

}); // end DOMContentLoaded
// --- BOUTON RETOUR EN HAUT ---
const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.scrollY > 350) {
    backToTopBtn.style.display = "block";
  } else {
    backToTopBtn.style.display = "none";
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});