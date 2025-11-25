// card.js
(function(){
  const card = document.querySelector('.card');
  if(!card) return;

  const strength = 18;
  const scaleOnHover = 1.02;
  const smooth = 300;
  let bounds = null;

  function updateBounds(){ bounds = card.getBoundingClientRect(); }
  updateBounds();
  window.addEventListener('resize', updateBounds);

  function handleMove(e){
    const x = (e.clientX - (bounds.left + bounds.width/2));
    const y = (e.clientY - (bounds.top + bounds.height/2));
    const rx = (-y / (bounds.height/2)) * strength;
    const ry = (x / (bounds.width/2)) * strength;
    card.style.transition = `transform ${smooth}ms cubic-bezier(.2,.9,.3,1)`;
    card.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scaleOnHover})`;
  }

  function handleLeave(){
    card.style.transition = `transform ${smooth}ms cubic-bezier(.2,.9,.3,1)`;
    card.style.transform = `perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)`;
  }

  card.addEventListener('mousemove', handleMove);
  card.addEventListener('mouseleave', handleLeave);
  card.addEventListener('mouseenter', updateBounds);
})();

function generarIDSeguro() {
    // Números permitidos (sin confusiones)
    const numerosValidos = ["2","3","4","5","6","8","9"];
    let id = "";

    for (let i = 0; i < 11; i++) {
        const random = Math.floor(Math.random() * numerosValidos.length);
        id += numerosValidos[random];
    }

    return id;
}

// Mostrar el ID en la tarjeta automáticamente
document.addEventListener("DOMContentLoaded", () => {
    const idElemento = document.getElementById("codigo-id");
    if (idElemento) {
        idElemento.textContent = generarIDSeguro();
    }
});
