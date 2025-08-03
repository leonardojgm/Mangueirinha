// Gerenciador principal da interface do jogo
class GameUI {
  constructor() {
    this.currentScreen = "start-screen";
    this.settings = {
      difficulty: "medium",
      soundVolume: 80,
      musicVolume: 60,
      fullscreen: false,
    };
    this.highScores = [];

    this.init();
  }

  init() {
    this.loadSettings();
    this.loadHighScores();
    this.setupEventListeners();
    this.updateVolumeDisplays();
  }

  setupEventListeners() {
    // Botões da tela inicial
    document.getElementById("start-game").addEventListener("click", () => {
      this.showScreen("game-screen");
      this.startGame();
    });

    document.getElementById("settings").addEventListener("click", () => {
      this.showScreen("settings-screen");
    });

    document.getElementById("high-scores").addEventListener("click", () => {
      this.showScreen("high-scores-screen");
      this.displayHighScores();
    });

    // Botões de configurações
    document.getElementById("save-settings").addEventListener("click", () => {
      this.saveSettings();
      this.showScreen("start-screen");
    });

    document.getElementById("back-to-menu").addEventListener("click", () => {
      this.showScreen("start-screen");
    });

    // Botões de pontuações
    document
      .getElementById("back-to-menu-scores")
      .addEventListener("click", () => {
        this.showScreen("start-screen");
      });

    // Controles de volume
    document.getElementById("sound-volume").addEventListener("input", (e) => {
      this.settings.soundVolume = parseInt(e.target.value);
      document.getElementById("volume-value").textContent =
        e.target.value + "%";
    });

    document.getElementById("music-volume").addEventListener("input", (e) => {
      this.settings.musicVolume = parseInt(e.target.value);
      document.getElementById("music-value").textContent = e.target.value + "%";
    });

    // Dificuldade
    document.getElementById("difficulty").addEventListener("change", (e) => {
      this.settings.difficulty = e.target.value;
    });

    // Fullscreen
    document.getElementById("fullscreen").addEventListener("change", (e) => {
      this.settings.fullscreen = e.target.checked;
    });

    // Botões do jogo
    document.getElementById("pause-game").addEventListener("click", () => {
      if (window.gameInstance) {
        window.gameInstance.togglePause();
      }
    });

    document.getElementById("restart-game").addEventListener("click", () => {
      if (window.gameInstance) {
        window.gameInstance.restart();
      }
    });

    document.getElementById("exit-game").addEventListener("click", () => {
      this.showScreen("start-screen");
      if (window.gameInstance) {
        window.gameInstance.stop();
      }
    });

    // Botões de game over
    document.getElementById("play-again").addEventListener("click", () => {
      this.showScreen("game-screen");
      this.startGame();
    });

    document
      .getElementById("back-to-menu-gameover")
      .addEventListener("click", () => {
        this.showScreen("start-screen");
      });

    // Teclas de atalho
    document.addEventListener("keydown", (e) => {
      this.handleKeyboardShortcuts(e);
    });
  }

  handleKeyboardShortcuts(e) {
    // ESC para voltar ao menu
    if (e.key === "Escape") {
      if (this.currentScreen === "game-screen") {
        this.showScreen("start-screen");
        if (window.gameInstance) {
          window.gameInstance.stop();
        }
      } else if (
        this.currentScreen === "settings-screen" ||
        this.currentScreen === "high-scores-screen"
      ) {
        this.showScreen("start-screen");
      }
    }

    // Enter para iniciar jogo na tela inicial
    if (e.key === "Enter" && this.currentScreen === "start-screen") {
      this.showScreen("game-screen");
      this.startGame();
    }
  }

  showScreen(screenId) {
    // Esconder todas as telas
    document.querySelectorAll(".screen").forEach((screen) => {
      screen.classList.remove("active");
    });

    // Mostrar a tela desejada
    document.getElementById(screenId).classList.add("active");
    this.currentScreen = screenId;

    // Aplicar fullscreen se configurado
    if (screenId === "game-screen" && this.settings.fullscreen) {
      this.requestFullscreen();
    } else if (screenId !== "game-screen" && this.settings.fullscreen) {
      // Só sair do fullscreen se estiver configurado para usar fullscreen
      this.exitFullscreen();
    }
  }

  startGame() {
    // Inicializar o jogo com as configurações atuais
    if (window.gameInstance) {
      window.gameInstance.stop();
    }

    // Aguardar um pouco para a transição de tela
    setTimeout(() => {
      window.gameInstance = new Game(this.settings);
      window.gameInstance.start();
    }, 500);
  }

  gameOver(finalScore) {
    // Salvar pontuação
    this.addHighScore(finalScore);

    // Atualizar display da pontuação final
    document.getElementById("final-score").textContent = finalScore;

    // Mostrar tela de game over
    this.showScreen("game-over-screen");
  }

  addHighScore(score) {
    const newScore = {
      score: score,
      date: new Date().toLocaleDateString("pt-BR"),
      time: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    this.highScores.push(newScore);
    this.highScores.sort((a, b) => b.score - a.score);
    this.highScores = this.highScores.slice(0, 10); // Manter apenas top 10

    this.saveHighScores();
  }

  displayHighScores() {
    const scoreList = document.getElementById("score-list");
    scoreList.innerHTML = "";

    if (this.highScores.length === 0) {
      scoreList.innerHTML =
        '<p style="text-align: center; color: #666; padding: 20px;">Nenhuma pontuação ainda!</p>';
      return;
    }

    this.highScores.forEach((score, index) => {
      const scoreItem = document.createElement("div");
      scoreItem.className = "score-item";
      scoreItem.innerHTML = `
                <div>
                    <span class="score-rank">#${index + 1}</span>
                    <span class="score-date">${score.date} às ${
        score.time
      }</span>
                </div>
                <span class="score-value">${score.score}</span>
            `;
      scoreList.appendChild(scoreItem);
    });
  }

  saveSettings() {
    localStorage.setItem(
      "mangueirinha-settings",
      JSON.stringify(this.settings)
    );
  }

  loadSettings() {
    const saved = localStorage.getItem("mangueirinha-settings");
    if (saved) {
      this.settings = { ...this.settings, ...JSON.parse(saved) };

      // Aplicar configurações aos elementos da interface
      document.getElementById("difficulty").value = this.settings.difficulty;
      document.getElementById("sound-volume").value = this.settings.soundVolume;
      document.getElementById("music-volume").value = this.settings.musicVolume;
      document.getElementById("fullscreen").checked = this.settings.fullscreen;
    }
  }

  saveHighScores() {
    localStorage.setItem(
      "mangueirinha-highscores",
      JSON.stringify(this.highScores)
    );
  }

  loadHighScores() {
    const saved = localStorage.getItem("mangueirinha-highscores");
    if (saved) {
      this.highScores = JSON.parse(saved);
    }
  }

  updateVolumeDisplays() {
    document.getElementById("volume-value").textContent =
      this.settings.soundVolume + "%";
    document.getElementById("music-value").textContent =
      this.settings.musicVolume + "%";
  }

  requestFullscreen() {
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        elem.msRequestFullscreen();
      }
    } catch (error) {
      // Silenciar erros de fullscreen para evitar problemas no console
      console.log("Fullscreen request error (ignored):", error.message);
    }
  }

  exitFullscreen() {
    try {
      // Verificar se o documento está ativo e se está em fullscreen
      if (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement
      ) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
      }
    } catch (error) {
      // Silenciar erros de fullscreen para evitar problemas no console
      console.log("Fullscreen exit error (ignored):", error.message);
    }
  }

  updateGameUI(score, time, lives) {
    document.getElementById("current-score").textContent = score;
    document.getElementById("game-time").textContent = this.formatTime(time);
    document.getElementById("lives").textContent = "❤️".repeat(lives);
  }

  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }
}

// Inicializar a interface quando a página carregar
document.addEventListener("DOMContentLoaded", () => {
  window.gameUI = new GameUI();
});
