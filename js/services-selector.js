/**
 * MAGNATES — Selector Interactivo de Servicios y Cotizador a WhatsApp
 * Teléfono de contacto: +57 301 006 5721
 */
(function () {
  "use strict";

  const PHONE_NUMBER = "573010065721";

  const SERVICES_DATA = {
    "01": {
      id: "01",
      category: "Conversión web",
      title: "Páginas web que venden",
      desc: "Diseñamos y desarrollamos tu sitio para que genere confianza y convierta visitas en contactos.",
      tags: "Landing pages · Tiendas · WhatsApp & Pixel",
      scope: [
        "Arquitectura UX/UI enfocada 100% en conversión y ventas.",
        "Desarrollo responsive ultra veloz adaptado a móviles y computadores.",
        "Integración directa de botón flotante de WhatsApp Business y Pixel de Meta.",
        "Formularios de captación conectados a base de datos y correo.",
        "Optimización de velocidad (Core Web Vitals) y SEO on-page básico."
      ]
    },
    "02": {
      id: "02",
      category: "Atención y comunidad",
      title: "Gestión de redes y creación de contenido",
      desc: "Planificamos y administramos tus redes con posts, carruseles, reels y videos hechos para captar atención y llevar a la acción.",
      tags: "Posts · Carruseles · Reels · Videos",
      scope: [
        "Calendario editorial mensual con estrategia y dirección creativa.",
        "Diseño gráfico de publicaciones fijas y carruseles informativos de alto valor.",
        "Guionizado y edición profesional de Reels y TikToks de impacto.",
        "Copywriting persuasivo y optimización de hashtags segmentados.",
        "Reporte mensual de métricas, crecimiento de comunidad y engagement."
      ]
    },
    "03": {
      id: "03",
      category: "Tráfico y clientes",
      title: "Publicidad digital (Meta Ads)",
      desc: "Campañas pensadas para llegar a la gente correcta y traer clientes, no solo likes.",
      tags: "Segmentación · Creativos · Retargeting",
      scope: [
        "Configuración y auditoría de Meta Business Suite y API de Conversiones.",
        "Estructura de campañas segmentadas (locales, nacionales e internacionales).",
        "Diseño y testeo de múltiples creativos (imágenes y videos) y copies publicitarios.",
        "Estrategia de remarketing para prospectos que no completaron su compra o contacto.",
        "Optimización constante de presupuesto enfocada en el menor costo por adquisición (CPA)."
      ]
    },
    "04": {
      id: "04",
      category: "Presencia física",
      title: "Impresos y piezas físicas",
      desc: "Todo tipo de impresión y material de marca: banners, pendones, volantes, tarjetas, piezas BTL, vallas y más.",
      tags: "Banners · Pendones · Volantes · Tarjetas · BTL · Vallas",
      scope: [
        "Diseño publicitario en gran formato: vallas, pendones, backings y señalética.",
        "Tarjetas de presentación premium, carpetas corporativas y papelería comercial.",
        "Volantes, folletos informativos, cartas de restaurantes y catálogos.",
        "Piezas para activaciones BTL, eventos y stands comerciales.",
        "Artes finales en alta resolución listos para imprenta (perfiles CMYK y líneas de corte)."
      ]
    },
    "05": {
      id: "05",
      category: "Identidad y plan",
      title: "Estrategia y posicionamiento de marca",
      desc: "Un plan claro y una identidad fuerte para que tu negocio se recuerde y se diferencie.",
      tags: "Propuesta de valor · Identidad · Diferenciación",
      scope: [
        "Definición de propuesta de valor única y arquetipo de marca.",
        "Manual de identidad visual: sistema de logo, paleta cromática y tipografías.",
        "Análisis del mapa competitivo y oportunidades en el mercado local o global.",
        "Guía de tono de comunicación y manual de estilo verbal.",
        "Estrategia de posicionamiento para generar autoridad y confianza en tu sector."
      ]
    },
    "06": {
      id: "06",
      category: "Procesos y cierre",
      title: "Automatización",
      desc: "Automatizamos tus procesos (respuestas, seguimiento de clientes, captación de contactos) para que vendas más con menos trabajo manual.",
      tags: "Respuestas · Seguimiento · Captación de contactos",
      scope: [
        "Flujos automáticos de atención inmediata 24/7 en WhatsApp y redes sociales.",
        "Sincronización de formularios del sitio web con Google Sheets o tu CRM.",
        "Secuencias automáticas de seguimiento a clientes indecisos.",
        "Calificación automática de prospectos antes de ser atendidos por el equipo comercial.",
        "Ahorro de horas operativas y respuesta en segundos para no perder clientes."
      ]
    }
  };

  // Conjunto de IDs seleccionados (inicia con el servicio 01 preseleccionado como en la imagen)
  const selectedIds = new Set(["01"]);
  let currentModalScopeId = null;

  function init() {
    const servicesGrid = document.getElementById("servicesGrid");
    if (!servicesGrid) return;

    // Asignar listeners a las tarjetas
    const cards = servicesGrid.querySelectorAll(".service-card");
    cards.forEach((card) => {
      const id = card.getAttribute("data-service-id");

      // Clic en toda la tarjeta o en el botón "+ Incluir"
      card.addEventListener("click", (e) => {
        // Si el clic fue en "Ver alcance", no alternar selección
        if (e.target.closest(".sc-scope-btn")) return;
        toggleService(id);
      });

      // Teclado (Enter o Espacio para accesibilidad)
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest(".sc-scope-btn")) return;
          e.preventDefault();
          toggleService(id);
        }
      });
    });

    // Listeners de los botones "Ver alcance"
    const scopeBtns = servicesGrid.querySelectorAll(".sc-scope-btn");
    scopeBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.getAttribute("data-scope-id");
        openScopeModal(id);
      });
    });

    // Configurar Modal
    initModal();

    // Render inicial
    updateUI();
  }

  function toggleService(id) {
    if (!SERVICES_DATA[id]) return;

    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }

    updateUI();

    // Si el modal está abierto para este mismo servicio, actualizar su botón
    if (currentModalScopeId === id) {
      updateModalButton(id);
    }
  }

  function updateUI() {
    const count = selectedIds.size;
    const servicesGrid = document.getElementById("servicesGrid");
    if (!servicesGrid) return;

    // Actualizar estado visual de cada tarjeta
    const cards = servicesGrid.querySelectorAll(".service-card");
    cards.forEach((card) => {
      const id = card.getAttribute("data-service-id");
      const isSelected = selectedIds.has(id);
      const toggleBtn = card.querySelector(".sc-toggle-btn");

      if (isSelected) {
        card.classList.add("is-selected");
        card.setAttribute("aria-pressed", "true");
        if (toggleBtn) {
          toggleBtn.innerHTML = '<span class="sc-btn-check" aria-hidden="true">✓</span> <span class="sc-btn-label">Incluido</span>';
          toggleBtn.setAttribute("aria-label", `Quitar ${SERVICES_DATA[id]?.title || ""}`);
        }
      } else {
        card.classList.remove("is-selected");
        card.setAttribute("aria-pressed", "false");
        if (toggleBtn) {
          toggleBtn.innerHTML = '<span class="sc-btn-check" aria-hidden="true">+</span> <span class="sc-btn-label">Incluir</span>';
          toggleBtn.setAttribute("aria-label", `Incluir ${SERVICES_DATA[id]?.title || ""}`);
        }
      }
    });

    // Actualizar barra de resumen inferior
    const countEl = document.getElementById("servicesCount");
    const labelEl = document.getElementById("servicesLabel");
    const namesEl = document.getElementById("servicesNames");
    const ctaBtn = document.getElementById("servicesCta");
    const ctaText = document.getElementById("servicesCtaText");

    if (countEl) {
      countEl.textContent = `${count}/6`;
    }

    // Nombres de los servicios seleccionados ordenados
    const sortedSelected = Array.from(selectedIds)
      .sort()
      .map((id) => SERVICES_DATA[id]?.title)
      .filter(Boolean);

    if (labelEl && namesEl) {
      if (count === 0) {
        labelEl.textContent = "Ningún servicio seleccionado:";
        namesEl.textContent = "Elige uno o varios para armar tu propuesta a medida.";
      } else if (count === 1) {
        labelEl.textContent = "Plan seleccionado:";
        namesEl.textContent = sortedSelected[0];
      } else {
        labelEl.textContent = "Servicios seleccionados:";
        namesEl.textContent = sortedSelected.join(", ");
      }
    }

    // Actualizar botón CTA y enlace a WhatsApp
    if (ctaBtn && ctaText) {
      if (count === 0) {
        ctaText.textContent = "Solicitar propuesta";
      } else {
        ctaText.textContent = `Solicitar propuesta (${count})`;
      }

      const waUrl = buildWhatsAppUrl(sortedSelected);
      ctaBtn.setAttribute("href", waUrl);
    }
  }

  function buildWhatsAppUrl(selectedTitles) {
    let message = "";
    if (selectedTitles.length === 0) {
      message = "¡Hola Magnates! Me gustaría solicitar una propuesta y asesoría para los servicios de marketing digital de mi negocio.";
    } else {
      const list = selectedTitles.map((title) => `• ${title}`).join("\n");
      message = `¡Hola Magnates! Me interesa cotizar los siguientes servicios seleccionados en su web:\n\n${list}\n\n¿Podrían brindarme más información y una propuesta personalizada?`;
    }

    return `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* --------------------------------------------------------------------------
     Lógica del Modal "Ver alcance"
     -------------------------------------------------------------------------- */
  function initModal() {
    const modal = document.getElementById("scopeModal");
    const backdrop = document.getElementById("scopeModalBackdrop");
    const closeBtn = document.getElementById("scopeModalClose");
    const toggleBtn = document.getElementById("scopeModalToggleBtn");

    if (!modal) return;

    if (backdrop) backdrop.addEventListener("click", closeScopeModal);
    if (closeBtn) closeBtn.addEventListener("click", closeScopeModal);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (currentModalScopeId) {
          toggleService(currentModalScopeId);
        }
      });
    }

    // Cerrar con Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeScopeModal();
      }
    });
  }

  function openScopeModal(id) {
    const data = SERVICES_DATA[id];
    if (!data) return;

    currentModalScopeId = id;
    const modal = document.getElementById("scopeModal");
    const tagEl = document.getElementById("scopeModalTag");
    const titleEl = document.getElementById("scopeModalTitle");
    const descEl = document.getElementById("scopeModalDesc");
    const listEl = document.getElementById("scopeModalList");

    if (tagEl) tagEl.textContent = `${data.id} · ${data.category}`;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;

    if (listEl) {
      listEl.innerHTML = data.scope.map((item) => `<li>${item}</li>`).join("");
    }

    updateModalButton(id);

    if (modal) {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function updateModalButton(id) {
    const toggleBtn = document.getElementById("scopeModalToggleBtn");
    if (!toggleBtn) return;

    const isSelected = selectedIds.has(id);
    if (isSelected) {
      toggleBtn.textContent = "✓ Quitar de mi propuesta";
      toggleBtn.style.background = "#e2e8f0";
      toggleBtn.style.color = "#0f172a";
    } else {
      toggleBtn.textContent = "+ Incluir en mi propuesta";
      toggleBtn.style.background = "#F2BD56";
      toggleBtn.style.color = "#0f172a";
    }
  }

  function closeScopeModal() {
    const modal = document.getElementById("scopeModal");
    if (modal) {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
    currentModalScopeId = null;
  }

  // Inicializar al cargar
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
