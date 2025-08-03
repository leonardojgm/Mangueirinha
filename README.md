# 🐕 Mangueirinha - Jogo dos Cachorros

Um jogo divertido onde você controla um cachorro que tenta pegar jatos de água de uma mangueira! Quanto mais água ele "pegar" com a boca, maior será sua pontuação. Mas cuidado com os obstáculos e a mangueira que gira!

## 🎮 Como Jogar

### Controles

- **← →** - Mover o cachorro para esquerda e direita
- **↑** - Pular
- **ESPAÇO** - Abrir a boca para pegar água
- **ESC** - Voltar ao menu principal
- **Enter** - Iniciar jogo (na tela inicial)

### Objetivo

- Ajude o cachorro a pegar as gotas de água que saem da mangueira
- Mantenha a boca aberta (ESPAÇO) quando estiver próximo das gotas
- Evite os obstáculos que aparecem
- Tente conseguir a maior pontuação possível!

### Sistema de Pontuação

- **+10 pontos** por gota de água pega
- **-1 vida** se for atingido pela água sem a boca aberta
- **-1 vida** se colidir com obstáculos
- **3 vidas** no total

## 🚀 Como Executar

### Método 1: Abrir Diretamente no Navegador

1. Baixe todos os arquivos do projeto
2. Abra o arquivo `index.html` em qualquer navegador moderno
3. O jogo carregará automaticamente!

### Método 2: Servidor Local (Recomendado)

1. Instale um servidor local simples:

   ```bash
   # Com Python 3
   python -m http.server 8000

   # Com Node.js (se tiver instalado)
   npx http-server

   # Com PHP (se tiver instalado)
   php -S localhost:8000
   ```

2. Abra o navegador e acesse `http://localhost:8000`

## 📁 Estrutura do Projeto

```
Mangueirinha/
├── index.html          # Página principal do jogo
├── styles/
│   └── main.css        # Estilos e animações
├── js/
│   ├── main.js         # Gerenciador da interface
│   ├── ui.js           # Efeitos visuais e sons
│   └── game.js         # Lógica principal do jogo
├── imgs/               # Pasta para imagens (futuro)
└── README.md           # Este arquivo
```

## 🎯 Funcionalidades

### ✅ Implementadas

- **Interface completa** com menu principal, configurações e pontuações
- **Sistema de dificuldade** (Fácil, Médio, Difícil)
- **Controles de volume** para som e música
- **Sistema de pontuações** com armazenamento local
- **Animações fluidas** e efeitos visuais
- **Sistema de vidas** e game over
- **Efeitos sonoros** básicos
- **Design responsivo** para diferentes telas
- **Modo tela cheia** opcional

### 🎨 Características Visuais

- **Design moderno** com gradientes e transparências
- **Animações suaves** de transição entre telas
- **Partículas flutuantes** no fundo
- **Efeitos de hover** nos botões
- **Feedback visual** para pontuações e vidas
- **Cores temáticas** (azul, verde, marrom)

### 🎵 Áudio

- **Efeitos sonoros** para botões, colisões e pontuações
- **Controle de volume** independente para som e música
- **Sistema de áudio** baseado em Web Audio API

## ⚙️ Configurações

### Dificuldade

- **Fácil**: Velocidade reduzida, menos obstáculos
- **Médio**: Velocidade equilibrada (padrão)
- **Difícil**: Alta velocidade, mais obstáculos

### Áudio

- **Volume do Som**: Controla efeitos sonoros
- **Volume da Música**: Controla música de fundo (futuro)
- **Modo Tela Cheia**: Ativa/desativa tela cheia

## 🏆 Sistema de Pontuações

- As pontuações são salvas automaticamente no navegador
- Top 10 melhores pontuações são mantidas
- Data e hora de cada pontuação são registradas
- Acessível através do menu "Melhores Pontuações"

## 🔧 Tecnologias Utilizadas

- **HTML5** - Estrutura da página
- **CSS3** - Estilos, animações e responsividade
- **JavaScript ES6+** - Lógica do jogo e interface
- **Canvas API** - Renderização gráfica
- **Web Audio API** - Efeitos sonoros
- **LocalStorage** - Persistência de dados

## 🌟 Recursos Técnicos

### Performance

- **60 FPS** garantidos com requestAnimationFrame
- **Otimização de partículas** com limpeza automática
- **Detecção de colisão** eficiente
- **Renderização otimizada** do canvas

### Compatibilidade

- **Navegadores modernos** (Chrome, Firefox, Safari, Edge)
- **Dispositivos móveis** (responsivo)
- **Fallbacks** para recursos não suportados

## 🎮 Dicas de Jogo

1. **Mantenha a boca aberta** quando estiver próximo das gotas
2. **Use o pulo** para evitar obstáculos
3. **Antecipe o movimento** da mangueira
4. **Não fique muito tempo** com a boca aberta
5. **Observe o padrão** de rotação da mangueira

## 🔮 Futuras Melhorias

- [ ] **Sprites e imagens** para personagens e objetos
- [ ] **Música de fundo** com diferentes trilhas
- [ ] **Power-ups** especiais
- [ ] **Múltiplos cachorros** para jogar
- [ ] **Modo multiplayer** local
- [ ] **Diferentes cenários** e temas
- [ ] **Sistema de conquistas**
- [ ] **Modo história** com níveis
- [ ] **Efeitos visuais** mais elaborados
- [ ] **Sons mais realistas**

## 🐛 Solução de Problemas

### O jogo não carrega

- Verifique se todos os arquivos estão na mesma pasta
- Use um servidor local em vez de abrir diretamente
- Verifique se o JavaScript está habilitado no navegador

### Controles não funcionam

- Certifique-se de que a tela do jogo está ativa
- Verifique se não há outros elementos com foco
- Teste em um navegador diferente

### Performance baixa

- Feche outras abas do navegador
- Reduza a qualidade gráfica (futuro)
- Use um navegador mais recente

## 📝 Licença

Este projeto é de código aberto e pode ser usado livremente para fins educacionais e de entretenimento.

## 🤝 Contribuições

Contribuições são bem-vindas! Sinta-se à vontade para:

- Reportar bugs
- Sugerir melhorias
- Adicionar novas funcionalidades
- Melhorar a documentação

---

**Divirta-se jogando Mangueirinha! 🐕💧**
