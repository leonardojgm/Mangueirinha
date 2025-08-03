// Classe principal do jogo Mangueirinha
class Game {
  constructor(settings) {
    this.settings = settings;
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.isRunning = false;
    this.isPaused = false;
    this.gameTime = 0;
    this.score = 0;
    this.lives = 3;

    // Configurações do jogo baseadas na dificuldade
    this.gameConfig = this.getGameConfig();

    // Sistema de parallax
    this.parallax = {
      groundOffset: 0,
      cloudOffset: 0,
      bushOffset: 0,
      birdOffset: 0,
      groundSpeed: 0,
      cloudSpeed: 0.5, // Nuvens se movem da direita para esquerda
      bushSpeed: 0.3,
      birdSpeed: 0.8,
    };

    // Elementos decorativos
    this.clouds = this.createClouds();
    this.bushes = this.createBushes();
    this.birds = this.createBirds();

    // Objetos do jogo
    this.dog = new Dog(this.canvas.width / 2, this.canvas.height - 100);
    this.hose = new Hose(50, 50);
    this.waterDrops = [];
    this.obstacles = [];
    this.particles = [];

    // Controles
    this.keys = {};
    this.setupControls();

    // Loop do jogo
    this.lastTime = 0;
    this.gameLoop = this.gameLoop.bind(this);

    // Redimensionar canvas
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
    window.addEventListener("orientationchange", () => {
      setTimeout(() => this.resizeCanvas(), 100);
    });
  }

  getGameConfig() {
    const configs = {
      easy: {
        waterSpeed: 2,
        obstacleSpeed: 1,
        obstacleFrequency: 0.02,
        waterIntensity: 0.8,
        hoseRotationSpeed: 0.5,
      },
      medium: {
        waterSpeed: 3,
        obstacleSpeed: 1.5,
        obstacleFrequency: 0.03,
        waterIntensity: 1.0,
        hoseRotationSpeed: 0.8,
      },
      hard: {
        waterSpeed: 4,
        obstacleSpeed: 2,
        obstacleFrequency: 0.04,
        waterIntensity: 1.2,
        hoseRotationSpeed: 1.2,
      },
    };

    return configs[this.settings.difficulty] || configs.medium;
  }

  setupControls() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;

      // Prevenir comportamento padrão para teclas do jogo
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    });

    document.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });

    // Controles mobile
    this.setupMobileControls();
  }

  setupMobileControls() {
    const mobileButtons = {
      "mobile-left": "ArrowLeft",
      "mobile-right": "ArrowRight",
      "mobile-up": "ArrowUp",
      "mobile-action": "Space",
    };

    // Adicionar event listeners para botões mobile
    Object.entries(mobileButtons).forEach(([buttonId, keyCode]) => {
      const button = document.getElementById(buttonId);
      if (button) {
        // Touch events para mobile
        button.addEventListener("touchstart", (e) => {
          e.preventDefault();
          this.keys[keyCode] = true;
        });

        button.addEventListener("touchend", (e) => {
          e.preventDefault();
          this.keys[keyCode] = false;
        });

        // Mouse events para desktop (caso alguém clique nos botões)
        button.addEventListener("mousedown", (e) => {
          e.preventDefault();
          this.keys[keyCode] = true;
        });

        button.addEventListener("mouseup", (e) => {
          e.preventDefault();
          this.keys[keyCode] = false;
        });

        // Prevenir seleção de texto
        button.addEventListener("selectstart", (e) => {
          e.preventDefault();
        });
      }
    });
  }

  start() {
    this.isRunning = true;
    this.isPaused = false;
    this.gameTime = 0;
    this.score = 0;
    this.lives = 3;
    this.waterDrops = [];
    this.obstacles = [];
    this.particles = [];

    // Resetar parallax
    this.parallax.groundOffset = 0;
    this.parallax.cloudOffset = 0;
    this.parallax.bushOffset = 0;
    this.parallax.birdOffset = 0;
    this.parallax.groundSpeed = 0;

    // Redimensionar canvas antes de iniciar
    this.resizeCanvas();

    // Resetar posições
    this.dog.reset(this.canvas.width / 2, this.canvas.height - 100);
    this.hose.reset(50, 50);

    // Iniciar loop do jogo
    this.gameLoop(0);

    // Atualizar UI
    this.updateUI();
  }

  stop() {
    this.isRunning = false;
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    if (!this.isPaused) {
      this.gameLoop(performance.now());
    }
  }

  restart() {
    this.stop();
    setTimeout(() => {
      this.start();
    }, 100);
  }

  gameLoop(currentTime) {
    if (!this.isRunning || this.isPaused) return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Atualizar tempo do jogo
    this.gameTime += deltaTime / 1000;

    // Atualizar lógica do jogo
    this.update(deltaTime);

    // Renderizar
    this.render();

    // Continuar loop
    requestAnimationFrame(this.gameLoop);
  }

  update(deltaTime) {
    const dt = deltaTime / 1000; // Converter para segundos

    // Atualizar cachorro
    this.updateDog(dt);

    // Atualizar mangueira
    this.updateHose(dt);

    // Atualizar gotas de água
    this.updateWaterDrops(dt);

    // Atualizar obstáculos
    this.updateObstacles(dt);

    // Atualizar partículas
    this.updateParticles(dt);

    // Verificar colisões
    this.checkCollisions();

    // Gerar novos obstáculos
    this.generateObstacles(dt);

    // Atualizar UI
    this.updateUI();
  }

  updateDog(dt) {
    let dogVelocity = 0;

    // Movimento horizontal
    if (this.keys["ArrowLeft"]) {
      this.dog.moveLeft(dt);
      dogVelocity = -this.dog.speed;
    }
    if (this.keys["ArrowRight"]) {
      this.dog.moveRight(dt);
      dogVelocity = this.dog.speed;
    }

    // Pulo
    if (this.keys["ArrowUp"] && this.dog.isOnGround()) {
      this.dog.jump();
    }

    // Abrir boca
    if (this.keys["Space"]) {
      this.dog.openMouth();
    } else {
      this.dog.closeMouth();
    }

    // Atualizar física do cachorro
    this.dog.update(dt);

    // Manter dentro dos limites
    this.dog.x = Math.max(
      this.dog.width / 2,
      Math.min(this.canvas.width - this.dog.width / 2, this.dog.x)
    );

    // Atualizar parallax baseado no movimento do cachorro
    this.updateParallax(dt, dogVelocity);
  }

  updateParallax(dt, dogVelocity) {
    // Converter velocidade do cachorro para velocidade do parallax
    const dogSpeed = Math.abs(dogVelocity) / this.dog.speed; // 0 a 1

    // Atualizar offset do chão (movimento baseado no cachorro)
    this.parallax.groundSpeed = dogSpeed * 200; // Velocidade máxima do chão
    this.parallax.groundOffset += this.parallax.groundSpeed * dt;

    // Atualizar offset das moitas (movimento baseado no cachorro)
    this.parallax.bushOffset +=
      this.parallax.groundSpeed * this.parallax.bushSpeed * dt;

    // Atualizar offset das nuvens (movimento independente, da direita para esquerda)
    this.parallax.cloudOffset += this.parallax.cloudSpeed * 100 * dt;

    // Atualizar offset dos pássaros (movimento independente)
    this.parallax.birdOffset += this.parallax.birdSpeed * 80 * dt;

    // Resetar offsets para evitar overflow
    if (this.parallax.groundOffset > this.canvas.width) {
      this.parallax.groundOffset = 0;
    }
    if (this.parallax.cloudOffset > this.canvas.width) {
      this.parallax.cloudOffset = 0;
    }
    if (this.parallax.bushOffset > this.canvas.width) {
      this.parallax.bushOffset = 0;
    }
    if (this.parallax.birdOffset > this.canvas.width) {
      this.parallax.birdOffset = 0;
    }
  }

  updateHose(dt) {
    // Rotação automática da mangueira
    this.hose.rotate(dt * this.gameConfig.hoseRotationSpeed);

    // Gerar gotas de água
    if (Math.random() < this.gameConfig.waterIntensity * 0.1) {
      this.createWaterDrop();
    }
  }

  updateWaterDrops(dt) {
    for (let i = this.waterDrops.length - 1; i >= 0; i--) {
      const drop = this.waterDrops[i];
      drop.update(dt);

      // Remover gotas que saíram da tela
      if (drop.y > this.canvas.height + 20) {
        this.waterDrops.splice(i, 1);
      }
    }
  }

  updateObstacles(dt) {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      obstacle.update(dt);

      // Remover obstáculos que saíram da tela
      if (obstacle.x < -obstacle.width) {
        this.obstacles.splice(i, 1);
      }
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(dt);

      // Remover partículas mortas
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  checkCollisions() {
    // Verificar colisão entre cachorro e gotas de água
    for (let i = this.waterDrops.length - 1; i >= 0; i--) {
      const drop = this.waterDrops[i];

      if (this.dog.collidesWith(drop)) {
        if (this.dog.isMouthOpen()) {
          // Cachorro pegou a gota
          this.score += 10;
          this.createParticles(drop.x, drop.y, "#87CEEB");
          this.waterDrops.splice(i, 1);

          // Tocar som
          if (window.ui) {
            window.ui.playSound("score-point");
          }
        } else {
          // Cachorro foi atingido pela água
          this.lives--;
          this.createParticles(drop.x, drop.y, "#FF6B6B");
          this.waterDrops.splice(i, 1);

          // Tocar som
          if (window.ui) {
            window.ui.playSound("water-splash");
          }
        }
      }
    }

    // Verificar colisão entre cachorro e obstáculos
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];

      if (this.dog.collidesWith(obstacle)) {
        this.lives--;
        this.obstacles.splice(i, 1);
        this.createParticles(this.dog.x, this.dog.y, "#FF6B6B");

        // Tocar som
        if (window.ui) {
          window.ui.playSound("dog-bark");
        }
      }
    }

    // Verificar game over
    if (this.lives <= 0) {
      this.gameOver();
    }
  }

  generateObstacles(dt) {
    if (Math.random() < this.gameConfig.obstacleFrequency) {
      this.createObstacle();
    }
  }

  createWaterDrop() {
    const angle = this.hose.rotation;
    const speed = this.gameConfig.waterSpeed;

    const drop = new WaterDrop(
      this.hose.x + Math.cos(angle) * 30,
      this.hose.y + Math.sin(angle) * 30,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed
    );

    this.waterDrops.push(drop);
  }

  createObstacle() {
    const obstacle = new Obstacle(
      this.canvas.width + 50,
      this.canvas.height - 50 - Math.random() * 100,
      this.gameConfig.obstacleSpeed
    );

    this.obstacles.push(obstacle);
  }

  createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      const particle = new Particle(x, y, color);
      this.particles.push(particle);
    }
  }

  render() {
    // Limpar canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Desenhar fundo
    this.drawBackground();

    // Desenhar objetos do jogo
    this.hose.draw(this.ctx);
    this.dog.draw(this.ctx);

    // Desenhar gotas de água
    this.waterDrops.forEach((drop) => drop.draw(this.ctx));

    // Desenhar obstáculos
    this.obstacles.forEach((obstacle) => obstacle.draw(this.ctx));

    // Desenhar partículas
    this.particles.forEach((particle) => particle.draw(this.ctx));
  }

  drawBackground() {
    // Gradiente de fundo
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, "#87CEEB");
    gradient.addColorStop(1, "#98FB98");

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Desenhar nuvens com parallax
    this.drawClouds();

    // Desenhar pássaros com parallax
    this.drawBirds();

    // Desenhar grama com parallax
    this.drawGrass();

    // Desenhar moitas com parallax
    this.drawBushes();
  }

  drawClouds() {
    this.ctx.fillStyle = "rgba(255, 255, 255, 0.7)";

    this.clouds.forEach((cloud) => {
      const x =
        (cloud.x - this.parallax.cloudOffset * cloud.speed) %
        (this.canvas.width + 100);

      // Desenhar nuvem com múltiplos círculos
      this.ctx.beginPath();
      this.ctx.arc(x, cloud.y, cloud.size, 0, Math.PI * 2);
      this.ctx.arc(
        x + cloud.size * 0.8,
        cloud.y,
        cloud.size * 0.7,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x - cloud.size * 0.8,
        cloud.y,
        cloud.size * 0.7,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x + cloud.size * 0.4,
        cloud.y - cloud.size * 0.3,
        cloud.size * 0.6,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x - cloud.size * 0.4,
        cloud.y - cloud.size * 0.3,
        cloud.size * 0.6,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
    });
  }

  drawBirds() {
    this.ctx.fillStyle = "#2F4F4F";

    this.birds.forEach((bird) => {
      const x =
        (bird.x - this.parallax.birdOffset * bird.speed) %
        (this.canvas.width + 50);

      // Animação das asas (mais pronunciada)
      const wingOffset = Math.sin(this.gameTime * 8 + bird.wingPhase) * 4;

      // Pássaro em forma de V (orientado da esquerda para direita)
      this.ctx.beginPath();

      // Corpo central (retângulo que termina na extensão das asas)
      this.ctx.fillRect(
        x - bird.size * 0.8,
        bird.y - bird.size * 0.2,
        bird.size * 0.8,
        bird.size * 0.4
      );

      // Asas em V (invertidas para voar da esquerda para direita)
      this.ctx.beginPath();
      this.ctx.moveTo(x, bird.y);
      this.ctx.lineTo(x + bird.size * 0.8, bird.y - wingOffset);
      this.ctx.lineTo(
        x + bird.size * 1.2,
        bird.y - wingOffset - bird.size * 0.3
      );
      this.ctx.lineTo(
        x + bird.size * 1.2,
        bird.y - wingOffset - bird.size * 0.1
      );
      this.ctx.lineTo(
        x + bird.size * 0.8,
        bird.y - wingOffset + bird.size * 0.1
      );
      this.ctx.closePath();
      this.ctx.fill();

      // Segunda asa
      this.ctx.beginPath();
      this.ctx.moveTo(x, bird.y);
      this.ctx.lineTo(x + bird.size * 0.8, bird.y + wingOffset);
      this.ctx.lineTo(
        x + bird.size * 1.2,
        bird.y + wingOffset + bird.size * 0.3
      );
      this.ctx.lineTo(
        x + bird.size * 1.2,
        bird.y + wingOffset + bird.size * 0.1
      );
      this.ctx.lineTo(
        x + bird.size * 0.8,
        bird.y + wingOffset - bird.size * 0.1
      );
      this.ctx.closePath();
      this.ctx.fill();

      // Cabeça pequena (na frente)
      this.ctx.beginPath();
      this.ctx.arc(
        x + bird.size * 0.2,
        bird.y,
        bird.size * 0.1,
        0,
        Math.PI * 2
      );
      this.ctx.fill();

      // Bico pequeno (na frente da cabeça, lado esquerdo)
      this.ctx.fillStyle = "#FF6B35";
      this.ctx.beginPath();
      this.ctx.moveTo(x + bird.size * 0.2, bird.y);
      this.ctx.lineTo(x + bird.size * 0.1, bird.y - bird.size * 0.05);
      this.ctx.lineTo(x + bird.size * 0.1, bird.y + bird.size * 0.05);
      this.ctx.closePath();
      this.ctx.fill();

      this.ctx.fillStyle = "#2F4F4F";
    });
  }

  drawGrass() {
    // Grama base simples
    this.ctx.fillStyle = "#228B22";
    this.ctx.fillRect(0, this.canvas.height - 20, this.canvas.width, 20);

    // Grama contínua com parallax (sem sobreposição)
    this.ctx.fillStyle = "#32CD32";
    const grassSpacing = 12;
    const grassWidth = 3;

    // Calcular quantas gramas cabem na tela + uma extra para continuidade
    const numGrass = Math.ceil(this.canvas.width / grassSpacing) + 2;

    for (let i = 0; i < numGrass; i++) {
      const worldX = i * grassSpacing;
      const screenX =
        (worldX - this.parallax.groundOffset) %
        (this.canvas.width + grassSpacing);
      const height = 10 + Math.sin(worldX * 0.1) * 4;

      // Só desenhar se estiver visível na tela
      if (screenX >= -grassWidth && screenX <= this.canvas.width) {
        this.ctx.fillRect(
          screenX,
          this.canvas.height - height,
          grassWidth,
          height
        );
      }
    }

    // Folhas mais altas (também contínuas)
    this.ctx.fillStyle = "#90EE90";
    const tallGrassSpacing = 25;
    const tallGrassWidth = 2;

    const numTallGrass = Math.ceil(this.canvas.width / tallGrassSpacing) + 2;

    for (let i = 0; i < numTallGrass; i++) {
      const worldX = i * tallGrassSpacing;
      const screenX =
        (worldX - this.parallax.groundOffset * 1.2) %
        (this.canvas.width + tallGrassSpacing);
      const height = 15 + Math.sin(worldX * 0.2) * 5;

      // Só desenhar se estiver visível na tela
      if (screenX >= -tallGrassWidth && screenX <= this.canvas.width) {
        this.ctx.fillRect(
          screenX,
          this.canvas.height - height,
          tallGrassWidth,
          height
        );
      }
    }
  }

  drawBushes() {
    this.ctx.fillStyle = "#228B22";

    this.bushes.forEach((bush) => {
      const x = (bush.x - this.parallax.bushOffset) % (this.canvas.width + 100);

      // Desenhar moita com múltiplos círculos
      this.ctx.beginPath();
      this.ctx.arc(x, bush.y, bush.size, 0, Math.PI * 2);
      this.ctx.arc(
        x + bush.size * 0.6,
        bush.y,
        bush.size * 0.8,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x - bush.size * 0.6,
        bush.y,
        bush.size * 0.8,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x + bush.size * 0.3,
        bush.y - bush.size * 0.4,
        bush.size * 0.7,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x - bush.size * 0.3,
        bush.y - bush.size * 0.4,
        bush.size * 0.7,
        0,
        Math.PI * 2
      );
      this.ctx.fill();

      // Detalhes da moita
      this.ctx.fillStyle = "#32CD32";
      this.ctx.beginPath();
      this.ctx.arc(
        x + bush.size * 0.2,
        bush.y - bush.size * 0.2,
        bush.size * 0.3,
        0,
        Math.PI * 2
      );
      this.ctx.arc(
        x - bush.size * 0.2,
        bush.y - bush.size * 0.3,
        bush.size * 0.4,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
      this.ctx.fillStyle = "#228B22";
    });
  }

  updateUI() {
    if (window.gameUI) {
      window.gameUI.updateGameUI(
        this.score,
        Math.floor(this.gameTime),
        this.lives
      );
    }
  }

  gameOver() {
    this.isRunning = false;

    if (window.gameUI) {
      window.gameUI.gameOver(this.score);
    }
  }

  resizeCanvas() {
    const container = this.canvas.parentElement;
    const containerRect = container.getBoundingClientRect();

    // Determinar se está em orientação horizontal
    const isLandscape = window.innerHeight < window.innerWidth;

    if (isLandscape && window.innerHeight <= 600) {
      // Orientação horizontal - usar mais espaço
      const maxWidth = Math.min(containerRect.width * 0.95, 1200);
      const maxHeight = Math.min(containerRect.height * 0.75, 600);

      // Manter proporção 4:3
      const aspectRatio = 4 / 3;
      let newWidth = maxWidth;
      let newHeight = maxWidth / aspectRatio;

      if (newHeight > maxHeight) {
        newHeight = maxHeight;
        newWidth = maxHeight * aspectRatio;
      }

      this.canvas.style.width = newWidth + "px";
      this.canvas.style.height = newHeight + "px";
    } else {
      // Orientação vertical ou tela grande - usar tamanho padrão
      this.canvas.style.width = "";
      this.canvas.style.height = "";
    }
  }

  createClouds() {
    return [
      { x: 100, y: 80, size: 30, speed: 0.3 },
      { x: 300, y: 60, size: 25, speed: 0.4 },
      { x: 500, y: 100, size: 35, speed: 0.2 },
      { x: 700, y: 70, size: 28, speed: 0.5 },
      { x: 900, y: 90, size: 32, speed: 0.35 },
    ];
  }

  createBushes() {
    return [
      { x: 150, y: this.canvas.height - 25, size: 20 },
      { x: 400, y: this.canvas.height - 22, size: 18 },
      { x: 650, y: this.canvas.height - 28, size: 25 },
      { x: 900, y: this.canvas.height - 20, size: 16 },
      { x: 1150, y: this.canvas.height - 26, size: 22 },
    ];
  }

  createBirds() {
    return [
      { x: 200, y: 150, size: 8, speed: 0.6, wingPhase: 0 },
      { x: 450, y: 120, size: 6, speed: 0.7, wingPhase: 0.5 },
      { x: 750, y: 180, size: 10, speed: 0.5, wingPhase: 0.3 },
      { x: 1050, y: 140, size: 7, speed: 0.8, wingPhase: 0.7 },
    ];
  }
}

// Classe do Cachorro
class Dog {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.height = 40;
    this.velocityX = 0;
    this.velocityY = 0;
    this.speed = 200;
    this.jumpPower = 400;
    this.gravity = 800;
    this.isOnGroundValue = true;
    this.mouthOpen = false;
    this.mouthOpenTime = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.isOnGroundValue = true;
    this.mouthOpen = false;
    this.mouthOpenTime = 0;
  }

  moveLeft(dt) {
    this.velocityX = -this.speed;
  }

  moveRight(dt) {
    this.velocityX = this.speed;
  }

  jump() {
    if (this.isOnGroundValue) {
      this.velocityY = -this.jumpPower;
      this.isOnGroundValue = false;
    }
  }

  openMouth() {
    this.mouthOpen = true;
    this.mouthOpenTime = 0;
  }

  closeMouth() {
    this.mouthOpen = false;
  }

  isMouthOpen() {
    return this.mouthOpen && this.mouthOpenTime < 0.3; // Boca fica aberta por 0.3 segundos
  }

  isOnGround() {
    return this.isOnGroundValue;
  }

  update(dt) {
    // Aplicar gravidade
    this.velocityY += this.gravity * dt;

    // Atualizar posição
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;

    // Verificar colisão com o chão
    if (this.y >= 560) {
      // Altura do canvas - altura do cachorro - altura da grama
      this.y = 560;
      this.velocityY = 0;
      this.isOnGroundValue = true;
    }

    // Atualizar tempo da boca aberta
    if (this.mouthOpen) {
      this.mouthOpenTime += dt;
    }

    // Desaceleração horizontal
    this.velocityX *= 0.8;
  }

  draw(ctx) {
    // Corpo do cachorro
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );

    // Cabeça
    ctx.fillStyle = "#A0522D";
    ctx.fillRect(
      this.x - this.width / 2 - 10,
      this.y - this.height / 2 - 15,
      30,
      25
    );

    // Orelhas
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(
      this.x - this.width / 2 - 15,
      this.y - this.height / 2 - 20,
      8,
      12
    );
    ctx.fillRect(
      this.x - this.width / 2 - 5,
      this.y - this.height / 2 - 20,
      8,
      12
    );

    // Olhos
    ctx.fillStyle = "#000";
    ctx.fillRect(
      this.x - this.width / 2 - 5,
      this.y - this.height / 2 - 10,
      3,
      3
    );
    ctx.fillRect(
      this.x - this.width / 2 + 2,
      this.y - this.height / 2 - 10,
      3,
      3
    );

    // Boca
    if (this.mouthOpen) {
      ctx.fillStyle = "#FF69B4";
      ctx.fillRect(
        this.x - this.width / 2 - 2,
        this.y - this.height / 2 - 5,
        8,
        6
      );
    } else {
      ctx.fillStyle = "#000";
      ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2 - 2, 4, 2);
    }

    // Patas
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(this.x - this.width / 2 + 5, this.y + this.height / 2, 8, 10);
    ctx.fillRect(this.x - this.width / 2 + 15, this.y + this.height / 2, 8, 10);
    ctx.fillRect(this.x - this.width / 2 + 25, this.y + this.height / 2, 8, 10);
    ctx.fillRect(this.x - this.width / 2 + 35, this.y + this.height / 2, 8, 10);
  }

  collidesWith(object) {
    return (
      this.x - this.width / 2 < object.x + object.width / 2 &&
      this.x + this.width / 2 > object.x - object.width / 2 &&
      this.y - this.height / 2 < object.y + object.height / 2 &&
      this.y + this.height / 2 > object.y - object.height / 2
    );
  }
}

// Classe da Mangueira
class Hose {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.rotation = 0;
    this.width = 20;
    this.height = 40;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.rotation = 0;
  }

  rotate(speed) {
    this.rotation += speed;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Base da mangueira
    ctx.fillStyle = "#2F4F4F";
    ctx.fillRect(-this.width / 2, 0, this.width, this.height);

    // Bico da mangueira
    ctx.fillStyle = "#696969";
    ctx.fillRect(-this.width / 2 - 5, -10, this.width + 10, 20);

    ctx.restore();
  }
}

// Classe da Gota de Água
class WaterDrop {
  constructor(x, y, velocityX, velocityY) {
    this.x = x;
    this.y = y;
    this.velocityX = velocityX;
    this.velocityY = velocityY;
    this.width = 8;
    this.height = 8;
    this.gravity = 200;
  }

  update(dt) {
    this.velocityY += this.gravity * dt;
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;
  }

  draw(ctx) {
    ctx.fillStyle = "#87CEEB";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Classe do Obstáculo
class Obstacle {
  constructor(x, y, speed) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 30;
    this.speed = speed;
  }

  update(dt) {
    this.x -= this.speed * 100 * dt;
  }

  draw(ctx) {
    ctx.fillStyle = "#FF4500";
    ctx.fillRect(
      this.x - this.width / 2,
      this.y - this.height / 2,
      this.width,
      this.height
    );
  }
}

// Classe da Partícula
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.velocityX = (Math.random() - 0.5) * 200;
    this.velocityY = (Math.random() - 0.5) * 200;
    this.color = color;
    this.life = 1.0;
    this.decay = 0.02;
    this.size = Math.random() * 4 + 2;
  }

  update(dt) {
    this.x += this.velocityX * dt;
    this.y += this.velocityY * dt;
    this.velocityY += 100 * dt; // Gravidade
    this.life -= this.decay;
    this.size *= 0.98;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
