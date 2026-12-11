function actualizarContadorHeader() {
  const contador = document.getElementById("contador-carrito");
  if (!contador) return;

  let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];
  let totalPiezas = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  if (totalPiezas > 0) {
    contador.textContent = totalPiezas;
    contador.style.display = "inline-block";
  } else {
    contador.style.display = "none";
  }
}

document.addEventListener("click", (e) => {
  const boton = e.target.closest(".btn-comprar");
  if (!boton) return;

  e.preventDefault();

  const nombre = boton.getAttribute("data-nombre");
  const precio = parseFloat(boton.getAttribute("data-precio"));
  const imagen = boton.getAttribute("data-imagen");

  let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];
  const productoExistente = carrito.find((item) => item.nombre === nombre);

  if (productoExistente) {
    productoExistente.cantidad += 1;
  } else {
    carrito.push({
      nombre: nombre,
      precio: precio,
      imagen: imagen,
      cantidad: 1
    });
  }

  localStorage.setItem("carritoOrna", JSON.stringify(carrito));
  actualizarContadorHeader();

  const params = new URLSearchParams({
    nombre: nombre,
    precio: precio,
    imagen: imagen
  });
  window.location.href = `Carrito.html?${params.toString()}`;
});

document.addEventListener("DOMContentLoaded", () => {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has("nombre")) {
    const nombreUrl = urlParams.get("nombre");
    const precioUrl = parseFloat(urlParams.get("precio"));
    const imagenUrl = urlParams.get("imagen");

    let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];
    const yaExiste = carrito.find((item) => item.nombre === nombreUrl);

    if (!yaExiste) {
      carrito.push({
        nombre: nombreUrl,
        precio: precioUrl,
        imagen: imagenUrl,
        cantidad: 1
      });
      localStorage.setItem("carritoOrna", JSON.stringify(carrito));
    }

    window.history.replaceState({}, document.title, "Carrito.html");
  }

  actualizarContadorHeader();

  const contenedorProductos = document.getElementById("lista-productos-carrito");
  if (contenedorProductos) {
    renderizarCarrito();
  }
});

function renderizarCarrito() {
  const contenedorProductos = document.getElementById("lista-productos-carrito");
  const carritoVacio = document.getElementById("carrito-vacio");
  const textoCantidadTotal = document.getElementById("total-articulos");
  const textoSubtotal = document.getElementById("subtotal-carrito");
  const textoTotal = document.getElementById("total-carrito");
  const btnFinalizar = document.getElementById("btn-finalizar-compra");
  const btnBorrarCarrito = document.getElementById("btn-borrar-carrito");

  let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];

  if (carrito.length === 0) {
    contenedorProductos.innerHTML = "";
    carritoVacio.style.display = "block";
    textoCantidadTotal.textContent = "0";
    textoSubtotal.textContent = "$0.00 MXN";
    textoTotal.textContent = "$0.00 MXN";
    if (btnFinalizar) btnFinalizar.disabled = true;
    if (btnBorrarCarrito) btnBorrarCarrito.style.display = "none";
    actualizarContadorHeader();
    return;
  }

  carritoVacio.style.display = "none";
  if (btnFinalizar) btnFinalizar.disabled = false;
  if (btnBorrarCarrito) btnBorrarCarrito.style.display = "block";

  let htmlProductos = "";
  let subtotal = 0;
  let totalPiezas = 0;

  carrito.forEach((producto, index) => {
    const subtotalProducto = producto.precio * producto.cantidad;
    subtotal += subtotalProducto;
    totalPiezas += producto.cantidad;

    htmlProductos += `
      <div class="card mb-3 p-3" style="border-color: rgba(89, 35, 40, 0.25); background-color: #F9F6F0;">
        <div class="row g-3 align-items-center">
          <div class="col-3 col-sm-2">
            <img src="${producto.imagen}" alt="${producto.nombre}" class="img-fluid rounded" style="max-height: 85px; object-fit: cover; margin: 0;">
          </div>
          <div class="col-9 col-sm-4">
            <h5 class="mb-1" style="color: #592328;">${producto.nombre}</h5>
            <p class="mb-0 text-muted">$${producto.precio.toFixed(2)} MXN c/u</p>
          </div>
          <div class="col-7 col-sm-3">
            <label class="form-label small mb-1" style="color: #592328;">Cantidad:</label>
            <div class="d-flex align-items-center" style="max-width: 120px; border: 1px solid #592328; border-radius: 6px; overflow: hidden; background-color: #fff;">
              <button type="button" onclick="cambiarCantidad(${index}, -1)" style="background: transparent !important; color: #592328 !important; border: none !important; padding: 4px 12px; font-weight: bold; font-size: 1rem;">-</button>
              <span style="flex: 1; text-align: center; color: #592328; font-weight: bold; font-size: 0.95rem;">${producto.cantidad}</span>
              <button type="button" onclick="cambiarCantidad(${index}, 1)" style="background: transparent !important; color: #592328 !important; border: none !important; padding: 4px 12px; font-weight: bold; font-size: 1rem;">+</button>
            </div>
          </div>
          <div class="col-5 col-sm-3 text-end">
            <p class="fw-bold mb-2" style="color: #315C4E;">$${subtotalProducto.toFixed(2)} MXN</p>
            <button type="button" class="btn btn-sm p-1 d-inline-flex align-items-center gap-1" onclick="eliminarProducto(${index})" title="Quitar prenda del carrito" aria-label="Quitar prenda del carrito" style="background: transparent !important; border: none !important; color: #ff0720 !important;">
              <i class="bi bi-trash3 fs-5"></i>
              <span class="small">Quitar</span>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  contenedorProductos.innerHTML = htmlProductos;
  textoCantidadTotal.textContent = totalPiezas;
  textoSubtotal.textContent = `$${subtotal.toFixed(2)} MXN`;
  textoTotal.textContent = `$${subtotal.toFixed(2)} MXN`;
  actualizarContadorHeader();
}

function cambiarCantidad(index, cambio) {
  let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];
  if (carrito[index]) {
    const nuevaCantidad = carrito[index].cantidad + cambio;
    if (nuevaCantidad >= 1) {
      carrito[index].cantidad = nuevaCantidad;
      localStorage.setItem("carritoOrna", JSON.stringify(carrito));
      renderizarCarrito();
    }
  }
}

function eliminarProducto(index) {
  let carrito = JSON.parse(localStorage.getItem("carritoOrna")) || [];
  carrito.splice(index, 1);
  localStorage.setItem("carritoOrna", JSON.stringify(carrito));
  renderizarCarrito();
}

function vaciarCarrito() {
  localStorage.removeItem("carritoOrna");
  renderizarCarrito();
}

function finalizarCompra() {
  localStorage.removeItem("carritoOrna");
  renderizarCarrito();
  const alertaCompra = document.getElementById("alerta-compra-exitosa");
  if (alertaCompra) {
    alertaCompra.style.display = "block";
  }
}