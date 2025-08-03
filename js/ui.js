// Gerenciador de elementos da interface do usuário
class UI {
  constructor() {
    this.animations = new Map();
    this.soundEffects = new Map();
    this.audioContextPool = [];
    this.maxAudioContexts = 5; // Limite de contextos simultâneos
    
    this.init();
  }

  init() {
    this.setupAnimations();
    this.setupSoundEffects();
    this.setupUIEffects();
  }

  setupAnimations() {
    // Animação de gotas de água no título
    this.createWaterDropAnimation();

    // Animação de partículas de fundo
    this.createBackgroundParticles();

    // Animação de loading
    this.createLoadingAnimation();
  }

  createWaterDropAnimation() {
    const drops = document.querySelectorAll(".drop");
    drops.forEach((drop, index) => {
      drop.style.animationDelay = `${index * 0.3}s`;
    });
  }

  createBackgroundParticles() {
    const particleContainer = document.createElement("div");
    particleContainer.className = "particle-container";
    particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            overflow: hidden;
        `;
    document.body.appendChild(particleContainer);

    // Criar mais partículas flutuantes (aumentado de 20 para 40)
    for (let i = 0; i < 40; i++) {
      this.createParticle(particleContainer);
    }
  }

  createParticle(container) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.innerHTML = "💧";

    // Posição inicial no topo da tela
    const startX = Math.random() * 100;
    const startY = -20; // Começa acima da tela

    particle.style.cssText = `
            position: absolute;
            font-size: ${Math.random() * 15 + 8}px;
            opacity: ${Math.random() * 0.6 + 0.2};
            animation: waterDrop ${Math.random() * 8 + 6}s linear infinite;
            left: ${startX}%;
            top: ${startY}px;
        `;
    container.appendChild(particle);

    // Remover partícula após animação e criar nova
    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
        this.createParticle(container);
      }
    }, 12000);
  }

  createLoadingAnimation() {
    const style = document.createElement("style");
    style.textContent = `
            @keyframes waterDrop {
                0% {
                    transform: translateY(0px) rotate(0deg);
                    opacity: 0;
                }
                10% {
                    opacity: 1;
                }
                90% {
                    opacity: 1;
                }
                100% {
                    transform: translateY(120vh) rotate(360deg);
                    opacity: 0;
                }
            }

            .loading-spinner {
                width: 40px;
                height: 40px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid #4CAF50;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }

            .fade-in {
                animation: fadeIn 0.5s ease-in-out;
            }

            .slide-up {
                animation: slideUp 0.5s ease-out;
            }

            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .pulse {
                animation: pulse 2s infinite;
            }

            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
        `;
    document.head.appendChild(style);
  }

  setupSoundEffects() {
    // Efeitos sonoros básicos (usando Web Audio API)
    this.createSoundEffect("button-click", 800, "sine");
    this.createSoundEffect("water-splash", 200, "sawtooth");
    this.createSoundEffect("dog-bark", 150, "square");
    this.createSoundEffect("score-point", 600, "triangle");
  }

  createSoundEffect(name, duration, type) {
    try {
      this.soundEffects.set(name, {
        duration,
        type,
        frequency: 440,
      });
    } catch (error) {
      console.log("Audio não suportado neste navegador");
    }
  }

  getAudioContext() {
    // Reutilizar contexto existente se disponível
    if (this.audioContextPool.length > 0) {
      const context = this.audioContextPool.pop();
      if (context.state === 'suspended') {
        context.resume();
      }
      return context;
    }
    
    // Criar novo contexto se necessário
    return new (window.AudioContext || window.webkitAudioContext)();
  }

  releaseAudioContext(context) {
    // Adicionar contexto de volta ao pool se não estiver cheio
    if (this.audioContextPool.length < this.maxAudioContexts) {
      this.audioContextPool.push(context);
    } else {
      // Fechar contexto se o pool estiver cheio
      context.close();
    }
  }

  playSound(name) {
    const soundConfig = this.soundEffects.get(name);
    if (soundConfig && window.gameUI.settings.soundVolume > 0) {
      try {
        // Obter contexto do pool
        const audioContext = this.getAudioContext();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = soundConfig.type;
        oscillator.frequency.setValueAtTime(soundConfig.frequency, audioContext.currentTime);

        // Ajustar volume baseado nas configurações
        const volume = window.gameUI.settings.soundVolume / 100;
        gainNode.gain.setValueAtTime(0.1 * volume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
          0.01,
          audioContext.currentTime + soundConfig.duration / 1000
        );

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + soundConfig.duration / 1000);

        // Liberar contexto após a reprodução
        oscillator.onended = () => {
          this.releaseAudioContext(audioContext);
        };
      } catch (error) {
        console.log("Erro ao tocar som:", error);
      }
    }
  }

  setupUIEffects() {
    // Efeitos de transição entre telas
    this.setupScreenTransitions();

    // Efeitos de feedback visual
    this.setupVisualFeedback();
  }

  setupScreenTransitions() {
    const screens = document.querySelectorAll(".screen");
    screens.forEach((screen) => {
      screen.addEventListener("transitionend", () => {
        if (screen.classList.contains("active")) {
          this.animateScreenContent(screen);
        }
      });
    });
  }

  animateScreenContent(screen) {
    const elements = screen.querySelectorAll(
      ".btn, .control-item, .settings-group"
    );
    elements.forEach((element, index) => {
      element.style.opacity = "0";
      element.style.transform = "translateY(20px)";

      setTimeout(() => {
        element.style.transition = "all 0.5s ease-out";
        element.style.opacity = "1";
        element.style.transform = "translateY(0)";
      }, index * 100);
    });
  }

  setupVisualFeedback() {
    // Feedback visual para pontuação
    this.setupScoreFeedback();

    // Feedback visual para vidas
    this.setupLivesFeedback();

    // Feedback visual para tempo
    this.setupTimeFeedback();
  }

  setupScoreFeedback() {
    const scoreElement = document.getElementById("current-score");
    if (scoreElement) {
      this.observeScoreChanges(scoreElement);
    }
  }

  observeScoreChanges(element) {
    let lastScore = element.textContent;

    const observer = new MutationObserver(() => {
      const newScore = element.textContent;
      if (newScore !== lastScore) {
        this.animateScoreChange(element);
        lastScore = newScore;
      }
    });

    observer.observe(element, { childList: true, subtree: true });
  }

  animateScoreChange(element) {
    element.style.transform = "scale(1.2)";
    element.style.color = "#4CAF50";

    setTimeout(() => {
      element.style.transform = "scale(1)";
      element.style.color = "";
    }, 300);
  }

  setupLivesFeedback() {
    const livesElement = document.getElementById("lives");
    if (livesElement) {
      this.observeLivesChanges(livesElement);
    }
  }

  observeLivesChanges(element) {
    let lastLives = element.textContent;

    const observer = new MutationObserver(() => {
      const newLives = element.textContent;
      if (newLives.length < lastLives.length) {
        this.animateLifeLost(element);
      }
      lastLives = newLives;
    });

    observer.observe(element, { childList: true, subtree: true });
  }

  animateLifeLost(element) {
    element.style.transform = "scale(0.8)";
    element.style.filter = "grayscale(1)";

    setTimeout(() => {
      element.style.transform = "scale(1)";
      element.style.filter = "";
    }, 500);
  }

  setupTimeFeedback() {
    const timeElement = document.getElementById("game-time");
    if (timeElement) {
      this.observeTimeChanges(timeElement);
    }
  }

  observeTimeChanges(element) {
    let lastTime = element.textContent;

    const observer = new MutationObserver(() => {
      const newTime = element.textContent;
      if (newTime !== lastTime) {
        this.animateTimeChange(element);
        lastTime = newTime;
      }
    });

    observer.observe(element, { childList: true, subtree: true });
  }

  animateTimeChange(element) {
    element.style.transform = "scale(1.1)";
    element.style.color = "#2196F3";

    setTimeout(() => {
      element.style.transform = "scale(1)";
      element.style.color = "";
    }, 200);
  }

  // Métodos utilitários
  showLoading() {
    const loading = document.createElement("div");
    loading.className = "loading-overlay";
    loading.innerHTML = `
            <div class="loading-spinner"></div>
            <p>Carregando...</p>
        `;
    loading.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            color: white;
            font-size: 1.2rem;
        `;
    document.body.appendChild(loading);
  }

  hideLoading() {
    const loading = document.querySelector(".loading-overlay");
    if (loading) {
      loading.remove();
    }
  }

  showNotification(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;

    // Cores baseadas no tipo
    const colors = {
      success: "#4CAF50",
      error: "#f44336",
      warning: "#ff9800",
      info: "#2196F3",
    };

    notification.style.background = colors[type] || colors.info;
    document.body.appendChild(notification);

    // Animar entrada
    setTimeout(() => {
      notification.style.transform = "translateX(0)";
    }, 100);

    // Remover após 3 segundos
    setTimeout(() => {
      notification.style.transform = "translateX(100%)";
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  }
}

// Inicializar UI quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  window.ui = new UI();
});
