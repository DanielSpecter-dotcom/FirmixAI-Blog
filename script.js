document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. Theme Toggle Logic
  // ==========================================
  const themeToggleBtn = document.getElementById('themeToggle');
  const currentTheme = localStorage.getItem('theme') || 'light'; // Default to light for clean design
  
  document.documentElement.setAttribute('data-theme', currentTheme);
  
  themeToggleBtn.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    let newTheme = theme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  // ==========================================
  // 2. Scroll Progress Bar & Navbar Scroll Effect
  // ==========================================
  const progressBar = document.getElementById('progressBar');
  const headerNav = document.getElementById('headerNav');
  
  window.addEventListener('scroll', () => {
    // Progress Bar
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    progressBar.style.width = scrolled + '%';
    
    // Navbar visual style
    if (window.scrollY > 20) {
      headerNav.classList.add('scrolled');
    } else {
      headerNav.classList.remove('scrolled');
    }
  });

  // ==========================================
  // 3. Table of Contents Intersection Observer
  // ==========================================
  const sections = document.querySelectorAll('section[id], article[id], div[id].scroll-target');
  const tocLinks = document.querySelectorAll('.toc-link');
  
  if (sections.length > 0 && tocLinks.length > 0) {
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -40% 0px',
      threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          tocLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);
    
    sections.forEach(section => observer.observe(section));
  }

  // ==========================================
  // 4. Guarantee Calculator Quiz Logic
  // ==========================================
  const quizSteps = document.querySelectorAll('.quiz-step');
  const progressFill = document.getElementById('quizProgress');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  
  let currentStep = 0;
  // User answers container
  let answers = {
    damages: null,      // step 0
    debts: null,        // step 1
    earlyExit: null,    // step 2
    wearTear: null,     // step 3
    invoices: null      // step 4
  };

  const updateQuizUI = () => {
    // Show current step, hide others
    quizSteps.forEach((step, idx) => {
      if (idx === currentStep) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });

    // Update progress bar
    const progressPercent = ((currentStep + 1) / quizSteps.length) * 100;
    progressFill.style.width = `${progressPercent}%`;

    // Button states
    if (currentStep === 0) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }

    if (currentStep === quizSteps.length - 1) {
      nextBtn.textContent = 'Calcular Resultado';
    } else {
      nextBtn.textContent = 'Siguiente';
    }

    // Disable Next if current question is not answered
    const currentQuestionKey = getQuestionKey(currentStep);
    if (currentStep < quizSteps.length - 1 && answers[currentQuestionKey] === null) {
      nextBtn.disabled = true;
      nextBtn.style.opacity = '0.5';
    } else {
      nextBtn.disabled = false;
      nextBtn.style.opacity = '1';
    }
  };

  const getQuestionKey = (stepIndex) => {
    const keys = ['damages', 'debts', 'earlyExit', 'wearTear', 'invoices'];
    return keys[stepIndex];
  };

  // Option Selection Handler
  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const step = e.target.closest('.quiz-step');
      const stepIndex = Array.from(quizSteps).indexOf(step);
      const questionKey = getQuestionKey(stepIndex);
      const val = btn.dataset.value === 'true';

      // Clear selection in this step
      step.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      // Select clicked
      btn.classList.add('selected');
      // Record answer
      answers[questionKey] = val;

      // Enable next button
      nextBtn.disabled = false;
      nextBtn.style.opacity = '1';
      
      // Auto-advance with slight delay for smoother UX
      setTimeout(() => {
        if (currentStep < quizSteps.length - 2) {
          currentStep++;
          updateQuizUI();
        }
      }, 300);
    });
  });

  // Nav Buttons
  prevBtn.addEventListener('click', () => {
    if (currentStep > 0) {
      currentStep--;
      updateQuizUI();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentStep < quizSteps.length - 2) {
      currentStep++;
      updateQuizUI();
    } else if (currentStep === quizSteps.length - 2) {
      // Calculate and show result
      showQuizResult();
    }
  });

  const showQuizResult = () => {
    currentStep = quizSteps.length - 1; // Move to result screen
    updateQuizUI();
    nextBtn.style.display = 'none';
    prevBtn.style.display = 'none';
    
    // Scoring logic (calculating Risk of dispute / losing deposit)
    // Legal withholding risk elements:
    let legalLossScore = 0;
    if (answers.damages) legalLossScore += 35;
    if (answers.debts) legalLossScore += 35;
    if (answers.earlyExit) legalLossScore += 30;

    // Illegal withholding / abuse risk elements:
    let abuseRisk = false;
    if (answers.wearTear) abuseRisk = true; // Landlord claims wear & tear
    if (!answers.invoices) abuseRisk = true; // No invoices shown

    let riskLevel = 'low';
    let title = 'Riesgo Bajo 🎉';
    let desc = '';
    let fillClass = 'low';
    let fillWidth = '25%';

    if (legalLossScore >= 60) {
      // User has major legal obligations violated (damages, debts, etc.)
      riskLevel = 'high';
      title = 'Pérdida Probable (Justificada) ⚠️';
      desc = 'Es muy probable que el propietario retenga tu garantía de forma legal. Tienes daños declarados, deudas pendientes o incumplimiento del plazo de contrato. Te sugerimos revisar las facturas detalladas de reparaciones para evitar que cobren de más.';
      fillClass = 'high';
      fillWidth = '90%';
    } else if (abuseRisk && legalLossScore === 0) {
      // User has everything right, but landlord is demanding wear & tear or not showing invoices
      riskLevel = 'high';
      title = 'Alto Riesgo de Retención Injusta 🚨';
      desc = '¡Cuidado! Tu comportamiento ha sido correcto, pero tu propietario está intentando realizar un **cobro injusto de garantía** al reclamar pintura/desgaste natural o no presentar comprobantes reales. Esto es ilegal. ¡No firmes nada sin auditar!';
      fillClass = 'high';
      fillWidth = '85%';
    } else if (legalLossScore > 0 || abuseRisk) {
      // Mixed cases
      riskLevel = 'medium';
      title = 'Riesgo Moderado / Conflicto 📊';
      desc = 'Hay factores de riesgo de ambos lados. Podrían descontarte una parte justa si tienes deudas leves, pero mantente alerta frente a cobros inflados de reparaciones sin factura. Documenta todo con fotos.';
      fillClass = 'medium';
      fillWidth = '55%';
    } else {
      // Perfect case
      riskLevel = 'low';
      title = 'Riesgo Muy Bajo / Seguro ✅';
      desc = '¡Felicitaciones! Has cuidado la propiedad, no tienes deudas y tu propietario parece actuar legalmente. Deberías recibir la **devolución de garantía de alquiler** completa en los plazos establecidos por el contrato.';
      fillWidth = '15%';
    }

    // Render result
    const resultContainer = document.getElementById('quizResultContainer');
    
    // Dynamic recommendation for Proper
    const sponsorAdHTML = `
      <div class="quiz-sponsor-rec">
        <div class="quiz-sponsor-info">
          <h5>🔑 ¿Buscas alquilar en Lima? Simplifica tu proceso con Proper</h5>
          <p>Evita las trabas burocráticas del aval tradicional. Encuentra departamentos con administración digital y califica de forma ágil online.</p>
        </div>
        <a href="https://proper.com.pe" target="_blank" rel="noopener" class="btn-quiz-sponsor">Ver Alquileres</a>
      </div>
    `;

    resultContainer.innerHTML = `
      <div class="result-gauge-container">
        <span class="result-badge ${riskLevel}">${title}</span>
        <div class="result-meter">
          <div class="result-meter-fill ${fillClass}" style="width: ${fillWidth}"></div>
        </div>
      </div>
      <p class="result-explanation">${desc}</p>
      ${sponsorAdHTML}
      <div style="text-align: center; margin-top: 1.5rem;">
        <button class="btn-nav btn-nav-outline" id="restartQuizBtn" style="margin-right: 1rem;">Volver a Empezar</button>
        <a href="#auditor-section" class="btn-nav btn-nav-primary">Auditar mi Contrato</a>
      </div>
    `;

    // Hook up reset button
    document.getElementById('restartQuizBtn').addEventListener('click', () => {
      currentStep = 0;
      answers = { damages: null, debts: null, earlyExit: null, wearTear: null, invoices: null };
      
      // Clear all selected buttons
      document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
      
      nextBtn.style.display = 'inline-flex';
      prevBtn.style.display = 'inline-flex';
      nextBtn.disabled = true;
      nextBtn.style.opacity = '0.5';
      
      resultContainer.innerHTML = ''; // Clear result html
      updateQuizUI();
    });
  };

  // Initialize Quiz
  updateQuizUI();


  // ==========================================
  // 5. AI Contract Auditor Simulator Logic
  // ==========================================
  const loadExampleBtn = document.getElementById('loadExampleBtn');
  const auditBtn = document.getElementById('auditBtn');
  const sandbox = document.getElementById('contractSandbox');
  const scanOverlay = document.getElementById('scanOverlay');
  const tooltipPanel = document.getElementById('tooltipPanel');
  
  const sampleContractText = `CONTRATO DE ARRENDAMIENTO DE VIVIENDA

...
DÉCIMA: El inquilino se compromete a entregar la propiedad pintada a nuevo en su totalidad, independientemente del desgaste y estado en que se encuentre, debiendo contratar personal homologado por el arrendador.

UNDÉCIMA: El propietario podrá retener unilateralmente el total de la garantía en concepto de daños estimados al inmueble, sin necesidad de exhibir comprobantes de pago o facturas oficiales de las refacciones.

DUODÉCIMA: El depósito en garantía no sufrirá actualización monetaria alguna y será reintegrado a los 90 días hábiles de la entrega efectiva de las llaves...`;

  loadExampleBtn.addEventListener('click', () => {
    sandbox.textContent = sampleContractText;
    auditBtn.disabled = false;
    auditBtn.style.opacity = '1';
    tooltipPanel.classList.remove('active');
  });

  auditBtn.addEventListener('click', () => {
    // Show scanning overlay
    scanOverlay.classList.add('scanning');
    
    // Simulate API delay (2 seconds)
    setTimeout(() => {
      scanOverlay.classList.remove('scanning');
      
      // Load audited text with HTML annotations
      sandbox.innerHTML = `CONTRATO DE ARRENDAMIENTO DE VIVIENDA

...
<span class="highlight-clause red" data-clause="pintura">DÉCIMA: El inquilino se compromete a entregar la propiedad pintada a nuevo en su totalidad, independientemente del desgaste y estado en que se encuentre...</span>

<span class="highlight-clause red" data-clause="comprobantes">UNDÉCIMA: El propietario podrá retener unilateralmente el total de la garantía en concepto de daños estimados al inmueble, sin necesidad de exhibir comprobantes de pago...</span>

<span class="highlight-clause yellow" data-clause="plazo">DUODÉCIMA: El depósito en garantía no sufrirá actualización monetaria alguna y será reintegrado a los 90 días hábiles...</span>`;

      // Set up click handlers on clauses
      setupClauseListeners();
      
      // Auto-trigger first explanation
      const firstClause = sandbox.querySelector('.highlight-clause');
      if (firstClause) firstClause.click();
      
    }, 2000);
  });

  const clauseExplanations = {
    pintura: {
      type: 'abusive',
      title: '❌ Cláusula Abusiva: Pintura obligatoria obligada',
      desc: 'Legalmente, el desgaste habitual por el paso del tiempo corre por cuenta del casero. Obligarte a pintar todo a nuevo "sin importar el estado" rompe el equilibrio del contrato y es nula en la mayoría de legislaciones de alquiler.'
    },
    comprobantes: {
      type: 'abusive',
      title: '❌ Cláusula Abusiva: Retención unilateral sin facturas',
      desc: 'El arrendador no puede presupuestar arreglos "al ojo". Cualquier descuento de la garantía debe estar plenamente respaldado por facturas reales, oficiales y presupuestos detallados presentados al inquilino.'
    },
    plazo: {
      type: 'warning',
      title: '⚠️ Cláusula de Riesgo: Plazo abusivo e inflación',
      desc: '90 días hábiles es un plazo excesivo (suele ser de 30 días). Además, al no ajustarse con la inflación, tu dinero vale mucho menos al devolverse. Exige que se devuelva indexado al último mes de alquiler.'
    }
  };

  const setupClauseListeners = () => {
    const clauses = sandbox.querySelectorAll('.highlight-clause');
    clauses.forEach(clause => {
      clause.addEventListener('click', () => {
        // Remove active state from other highlights
        clauses.forEach(c => c.style.outline = 'none');
        
        // Add visual indicator to active
        clause.style.outline = '2px solid var(--color-primary)';
        clause.style.outlineOffset = '2px';
        
        const key = clause.dataset.clause;
        const info = clauseExplanations[key];
        
        if (info) {
          tooltipPanel.classList.add('active');
          const isRed = info.type === 'abusive';
          tooltipPanel.innerHTML = `
            <div class="tooltip-title ${isRed ? 'red' : 'yellow'}">
              <span>${isRed ? '🚨' : '⚠️'}</span>
              <span>${info.title}</span>
            </div>
            <div class="tooltip-desc">${info.desc}</div>
          `;
          
          // Scroll slightly to explanation on mobile
          if (window.innerWidth <= 1024) {
            tooltipPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    });
  };

});
