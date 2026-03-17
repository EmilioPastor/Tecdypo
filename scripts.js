/* =========================================
   TECDYPO — JavaScript de conversión
   ========================================= */

(function () {
  'use strict';

  /* ---- HEADER SCROLL ---- */
  const header = document.getElementById('site-header');

  function updateHeader() {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ---- HAMBURGER MENU ---- */
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.getElementById('main-nav');

  if (hamburger && mainNav) {
    hamburger.addEventListener('click', function () {
      const isOpen = mainNav.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    // Cerrar al hacer clic en un enlace
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        hamburger.classList.remove('open');
      });
    });

    // Cerrar al hacer clic fuera
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) {
        mainNav.classList.remove('open');
        hamburger.classList.remove('open');
      }
    });
  }

  /* ---- SMOOTH SCROLL ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // altura del header
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ---- ANIMACIONES DE ENTRADA (Intersection Observer) ---- */
  function initFadeIn() {
    const fadeEls = document.querySelectorAll(
      '.service-card, .step, .testimonial-card, .project-card, .contact-method, .section-header'
    );

    fadeEls.forEach(function (el) {
      el.classList.add('fade-in');
    });

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    fadeEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  initFadeIn();

  /* ---- FORMULARIO DE CAPTACIÓN ---- */
  const form = document.getElementById('lead-form');
  const formSuccess = document.getElementById('form-success');
  const submitBtn = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!validateForm()) return;

      // Estado de carga
      setSubmitLoading(true);

      // Recopilar datos
      const data = new FormData(form);
      const payload = {
        nombre: data.get('nombre'),
        telefono: data.get('telefono'),
        email: data.get('email'),
        servicio: data.get('servicio'),
        urgencia: data.get('urgencia'),
        presupuesto: data.get('presupuesto'),
        mensaje: data.get('mensaje'),
        fecha: new Date().toLocaleString('es-ES'),
      };

      // Log de datos (reemplazar con tu backend, Formspree, Make.com, etc.)
      console.log('📩 Nuevo lead TECDYPO:', payload);

      // Simular envío (reemplazar con fetch real a tu endpoint)
      setTimeout(function () {
        setSubmitLoading(false);
        showSuccess();
        trackLead(payload);
      }, 1200);

      /*
      // EJEMPLO CON FORMSPREE (reemplaza YOUR_FORM_ID):
      fetch('https://formspree.io/f/YOUR_FORM_ID', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          setSubmitLoading(false);
          if (res.ok) {
            showSuccess();
            trackLead(payload);
          } else {
            showError();
          }
        })
        .catch(function () {
          setSubmitLoading(false);
          showError();
        });
      */
    });
  }

  function validateForm() {
    let valid = true;
    const required = form.querySelectorAll('[required]');

    // Limpiar errores previos
    form.querySelectorAll('.error').forEach(function (el) {
      el.classList.remove('error');
    });
    form.querySelectorAll('.error-msg').forEach(function (el) {
      el.remove();
    });

    required.forEach(function (field) {
      let fieldValid = true;

      if (field.type === 'checkbox') {
        fieldValid = field.checked;
      } else if (field.tagName === 'SELECT') {
        fieldValid = field.value !== '';
      } else {
        fieldValid = field.value.trim() !== '';
      }

      if (!fieldValid) {
        field.classList.add('error');
        const msg = document.createElement('span');
        msg.className = 'error-msg';
        msg.style.cssText = 'font-size:.75rem;color:#c0392b;margin-top:.2rem;display:block;';
        msg.textContent = 'Campo requerido';
        field.parentNode.appendChild(msg);
        valid = false;
      }
    });

    // Validar radio "urgencia"
    const urgenciaRadios = form.querySelectorAll('input[name="urgencia"]');
    const urgenciaChecked = Array.from(urgenciaRadios).some(function (r) { return r.checked; });
    if (!urgenciaChecked) {
      const radioGroup = form.querySelector('.radio-group');
      if (radioGroup) {
        const msg = document.createElement('span');
        msg.className = 'error-msg';
        msg.style.cssText = 'font-size:.75rem;color:#c0392b;margin-top:.2rem;display:block;';
        msg.textContent = 'Selecciona una opción';
        radioGroup.appendChild(msg);
      }
      valid = false;
    }

    // Validar teléfono (España)
    const telField = form.querySelector('#telefono');
    if (telField && telField.value.trim()) {
      const telClean = telField.value.replace(/[\s\-\.]/g, '');
      const telValid = /^(\+34|0034|34)?[6789]\d{8}$/.test(telClean);
      if (!telValid) {
        telField.classList.add('error');
        const existing = telField.parentNode.querySelector('.error-msg');
        if (existing) existing.textContent = 'Introduce un teléfono válido';
        else {
          const msg = document.createElement('span');
          msg.className = 'error-msg';
          msg.style.cssText = 'font-size:.75rem;color:#c0392b;margin-top:.2rem;display:block;';
          msg.textContent = 'Introduce un teléfono válido';
          telField.parentNode.appendChild(msg);
        }
        valid = false;
      }
    }

    if (!valid) {
      // Scroll al primer error
      const firstError = form.querySelector('.error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
    }

    return valid;
  }

  function setSubmitLoading(loading) {
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    const btnArrow = submitBtn.querySelector('.btn-arrow');

    submitBtn.disabled = loading;

    if (loading) {
      if (btnText) btnText.style.display = 'none';
      if (btnLoader) { btnLoader.hidden = false; btnLoader.style.display = 'inline'; }
      if (btnArrow) btnArrow.style.display = 'none';
      submitBtn.style.opacity = '0.75';
    } else {
      if (btnText) btnText.style.display = '';
      if (btnLoader) { btnLoader.hidden = true; btnLoader.style.display = ''; }
      if (btnArrow) btnArrow.style.display = '';
      submitBtn.style.opacity = '1';
      submitBtn.disabled = false;
    }
  }

  function showSuccess() {
    form.hidden = true;
    formSuccess.hidden = false;
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function showError() {
    alert('Ha habido un error al enviar el formulario. Por favor, inténtalo de nuevo o llámanos directamente al +34 711 222 365.');
  }

  /* ---- TRACKING DE CONVERSIÓN ---- */
  function trackLead(payload) {
    // Google Analytics 4
    if (window.gtag) {
      window.gtag('event', 'generate_lead', {
        event_category: 'Formulario',
        event_label: payload.servicio || 'desconocido',
        value: 1,
      });
    }

    // Facebook Pixel
    if (window.fbq) {
      window.fbq('track', 'Lead', {
        content_category: payload.servicio,
        value: 1,
        currency: 'EUR',
      });
    }

    console.log('✅ Lead tracked:', payload.servicio, '|', payload.urgencia, '|', payload.presupuesto);
  }

  /* ---- WHATSAPP FLOAT — mostrar tras 3s ---- */
  const waFloat = document.getElementById('wa-float');
  if (waFloat) {
    waFloat.style.opacity = '0';
    waFloat.style.transform = 'scale(0.8)';
    waFloat.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    setTimeout(function () {
      waFloat.style.opacity = '1';
      waFloat.style.transform = 'scale(1)';
    }, 3000);
  }

  /* ---- MOBILE STICKY CTA — mostrar al hacer scroll ---- */
  const mobileSticky = document.getElementById('mobile-sticky');
  if (mobileSticky) {
    mobileSticky.style.transform = 'translateY(100%)';
    mobileSticky.style.transition = 'transform 0.35s cubic-bezier(.4,0,.2,1)';
    mobileSticky.style.display = 'flex';

    let stickyVisible = false;
    window.addEventListener('scroll', function () {
      const show = window.scrollY > 400;
      if (show !== stickyVisible) {
        stickyVisible = show;
        mobileSticky.style.transform = show ? 'translateY(0)' : 'translateY(100%)';
      }
    }, { passive: true });
  }

  /* ---- BOTONES CTA — Micro-interacción de pulso al hover ---- */
  document.querySelectorAll('.btn-primary, .btn-whatsapp').forEach(function (btn) {
    btn.addEventListener('mouseenter', function () {
      this.style.letterSpacing = '0.02em';
    });
    btn.addEventListener('mouseleave', function () {
      this.style.letterSpacing = '';
    });
  });

  /* ---- URGENCIA: contador de plazas ---- */
  function initUrgencyCounter() {
    const urgencyP = document.querySelector('.urgency-strip p');
    if (!urgencyP) return;

    // Número "aleatorio" fijo por día para parecer real
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    const plazas = 2 + (seed % 3); // entre 2 y 4

    urgencyP.innerHTML = urgencyP.innerHTML.replace(
      'Plazas limitadas este mes.',
      'Solo quedan <strong>' + plazas + ' plazas disponibles esta semana.</strong>'
    );
  }

  initUrgencyCounter();

  /* ---- RESALTAR RADIO OPTIONS AL SELECCIONAR ---- */
  document.querySelectorAll('.radio-option input[type="radio"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      // Quitar selección previa del grupo
      const group = this.closest('.radio-group');
      group.querySelectorAll('.radio-option').forEach(function (opt) {
        opt.style.borderColor = '';
        opt.style.background = '';
      });
      // Marcar la opción seleccionada
      const parent = this.closest('.radio-option');
      if (parent) {
        parent.style.borderColor = 'var(--c-accent)';
        parent.style.background = 'rgba(200,118,60,.04)';
      }
    });
  });

  /* ---- NÚMERO DE TELÉFONO — formateo visual mientras escribe ---- */
  const telInput = document.getElementById('telefono');
  if (telInput) {
    telInput.addEventListener('input', function () {
      let val = this.value.replace(/[^\d+\s]/g, '');
      this.value = val;
    });
  }

  /* ---- ACTIVE NAV LINK AL HACER SCROLL ---- */
  const sections = document.querySelectorAll('section[id], div[id]');
  const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');

  function updateActiveNav() {
    let current = '';
    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* ---- SERVICE CARDS — highlight al pasar de la sección de servicios ---- */
  const serviceSection = document.getElementById('servicios');
  if (serviceSection) {
    const serviceObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Entrada secuencial con retraso
            const cards = serviceSection.querySelectorAll('.service-card');
            cards.forEach(function (card, i) {
              setTimeout(function () {
                card.classList.add('visible');
              }, i * 80);
            });
            serviceObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    serviceObserver.observe(serviceSection);
  }

  /* ---- COPY TELÉFONO AL HACER CLIC EN EL NÚMERO ---- */
  document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      // En desktop muestra tooltip de "Copiado" en vez de llamar
      if (window.innerWidth > 768 && navigator.clipboard) {
        // No bloquear la acción por defecto, solo tracking
        console.log('📞 Clic en teléfono');
      }
    });
  });

  /* ---- FORMULARIO: autodetectar servicio desde CTA de sección ---- */
  document.querySelectorAll('.service-cta[href="#contacto"]').forEach(function (cta) {
    cta.addEventListener('click', function () {
      const card = this.closest('.service-card');
      const serviceTitle = card ? card.querySelector('h3').textContent : '';
      const select = document.getElementById('servicio');
      if (!select) return;

      const map = {
        'Reformas Integrales': 'reforma-integral',
        'Interiorismo Residencial': 'interiorismo-residencial',
        'Diseño de Cocinas': 'cocina',
        'Interiorismo Comercial': 'interiorismo-comercial',
        'Asesoría Online': 'asesoria',
        'Personal Shopper Mobiliario': 'personal-shopper',
      };

      const match = map[serviceTitle.trim()];
      if (match) {
        select.value = match;
        // Pequeño efecto visual
        select.style.borderColor = 'var(--c-accent)';
        setTimeout(function () { select.style.borderColor = ''; }, 1500);
      }
    });
  });

  console.log('✅ TECDYPO — Sistema de captación activo');
})();
