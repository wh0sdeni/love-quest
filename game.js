// ==========================================
// 1. SCENA DE MENIU
// ==========================================
class MenuScene extends Phaser.Scene {
    constructor() {
        super("Menu");
    }

    create() {
        this.add.text(400, 150, "LOVE QUEST", {
            fontSize: "50px", color: "#ff6b81", fontFamily: "Courier New", fontStyle: "bold"
        }).setOrigin(0.5);

        this.add.text(400, 240, "Chapter I: The Reunion", {
            fontSize: "20px", color: "#aaaaaa", fontFamily: "Courier New"
        }).setOrigin(0.5);

        const startBtn = this.add.text(400, 380, "▶ APASĂ AICI SAU ENTER", {
            fontSize: "22px", color: "#ffffff", fontFamily: "Courier New",
            backgroundColor: "#222244", padding: { x: 15, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const startGame = () => this.scene.start("Intro");
        startBtn.on("pointerdown", startGame);
        this.input.keyboard.once("keydown-ENTER", startGame);
    }
}

// ==========================================
// 2. SCENA DE INTRO
// ==========================================
class IntroScene extends Phaser.Scene {
    constructor() {
        super("Intro");
    }

    create() {
        const textStyle = {
            fontSize: "20px", color: "#ffffff", fontFamily: "Courier New",
            align: "center", wordWrap: { width: 600 }
        };

        const line1 = this.add.text(400, 200, "A fost odată ca niciodată...", textStyle).setOrigin(0.5).setAlpha(0);
        const line2 = this.add.text(400, 270, "Două drumuri s-au intersectat.", textStyle).setOrigin(0.5).setAlpha(0);
        const line3 = this.add.text(400, 350, "Și o poveste superbă a început...", textStyle).setOrigin(0.5).setAlpha(0);
        
        const continueText = this.add.text(400, 500, "[ Atinge ecranul pentru a începe ]", {
            fontSize: "16px", color: "#888888", fontFamily: "Courier New"
        }).setOrigin(0.5).setAlpha(0);

        this.tweens.add({ targets: line1, alpha: 1, duration: 1200, delay: 500 });
        this.tweens.add({ targets: line2, alpha: 1, duration: 1200, delay: 2000 });
        this.tweens.add({ targets: line3, alpha: 1, duration: 1200, delay: 3500 });
        this.tweens.add({ targets: continueText, alpha: 1, duration: 800, delay: 5000 });

        const goToGame = () => {
            this.cameras.main.fadeOut(800, 0, 0, 0);
            this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                this.scene.start("Game");
            });
        };

        this.input.once("pointerdown", goToGame);
        this.input.keyboard.once("keydown-SPACE", goToGame);
    }
}

// ==========================================
// 3. MINI-JOC: MEMORY CARDS (EMOJI ROMANTIC)
// ==========================================
class PuzzleScene extends Phaser.Scene {
    constructor() {
        super("Puzzle");
        this.firstCard = null;
        this.secondCard = null;
        this.canClick = true;
        this.matchedPairs = 0;
    }

    create() {
        this.firstCard = null;
        this.secondCard = null;
        this.canClick = true;
        this.matchedPairs = 0;

        this.add.graphics().fillStyle(0x111122, 0.95).fillRect(0, 0, 800, 600);

        this.add.text(400, 60, "🎴 Jocul Amintirilor", {
            fontSize: "26px", color: "#ffd700", fontFamily: "Courier New", fontStyle: "bold"
        }).setOrigin(0.5);

        this.add.text(400, 95, "Găsește toate perechile de carduri potrivite!", {
            fontSize: "14px", color: "#aaaaaa", fontFamily: "Courier New"
        }).setOrigin(0.5);

        const emojis = ["🐱", "💖", "💍", "💌", "🐱", "💖", "💍", "💌"];
        Phaser.Utils.Array.Shuffle(emojis);

        const startX = 220;
        const startY = 180;
        const spacingX = 120;
        const spacingY = 140;

        for (let i = 0; i < emojis.length; i++) {
            const row = Math.floor(i / 4);
            const col = i % 4;
            const x = startX + col * spacingX;
            const y = startY + row * spacingY;

            const cardBg = this.add.graphics();
            cardBg.fillStyle(0x333366, 1);
            cardBg.fillRoundedRect(-45, -55, 90, 110, 10);
            cardBg.lineStyle(3, 0xff6b81, 1);
            cardBg.strokeRoundedRect(-45, -55, 90, 110, 10);

            const cardBackText = this.add.text(0, 0, "❓", { fontSize: "32px" }).setOrigin(0.5);
            const cardFaceText = this.add.text(0, 0, emojis[i], { fontSize: "40px" }).setOrigin(0.5).setVisible(false);

            const card = this.add.container(x, y, [cardBg, cardBackText, cardFaceText]);
            card.setSize(90, 110);
            card.setInteractive({ useHandCursor: true });

            card.emoji = emojis[i];
            card.cardBg = cardBg;
            card.cardBackText = cardBackText;
            card.cardFaceText = cardFaceText;
            card.isFlipped = false;
            card.isMatched = false;

            card.on("pointerdown", () => this.flipCard(card));
        }

        const closeBtn = this.add.text(400, 520, "[ Închide Mini-Jocul ]", {
            fontSize: "16px", color: "#ff6b81", fontFamily: "Courier New"
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        closeBtn.on("pointerdown", () => {
            this.scene.stop("Puzzle");
            this.scene.resume("Game");
        });
    }

    flipCard(card) {
        if (!this.canClick || card.isFlipped || card.isMatched) return;

        card.isFlipped = true;
        card.cardBackText.setVisible(false);
        card.cardFaceText.setVisible(true);

        card.cardBg.clear();
        card.cardBg.fillStyle(0xffffff, 1);
        card.cardBg.fillRoundedRect(-45, -55, 90, 110, 10);
        card.cardBg.lineStyle(3, 0xffd700, 1);
        card.cardBg.strokeRoundedRect(-45, -55, 90, 110, 10);

        if (!this.firstCard) {
            this.firstCard = card;
        } else {
            this.secondCard = card;
            this.canClick = false;
            this.checkMatch();
        }
    }

    checkMatch() {
        if (this.firstCard.emoji === this.secondCard.emoji) {
            this.firstCard.isMatched = true;
            this.secondCard.isMatched = true;
            this.matchedPairs++;

            this.resetSelection();

            if (this.matchedPairs === 4) {
                this.add.text(400, 450, "🎉 REZOLVAT! ❤️", {
                    fontSize: "28px", color: "#00ff00", fontFamily: "Courier New", fontStyle: "bold",
                    backgroundColor: "#000000ee", padding: { x: 20, y: 10 }
                }).setOrigin(0.5).setDepth(300);

                this.time.delayedCall(1500, () => {
                    let gameScene = this.scene.get("Game");
                    gameScene.puzzleSolved = true;
                    gameScene.updateUI();
                    gameScene.showDialogue("Ai potrivit toate cardurile! 🎨\n\n");
                    this.scene.stop("Puzzle");
                    this.scene.resume("Game");
                });
            }
        } else {
            this.time.delayedCall(900, () => {
                this.unflipCard(this.firstCard);
                this.unflipCard(this.secondCard);
                this.resetSelection();
            });
        }
    }

    unflipCard(card) {
        card.isFlipped = false;
        card.cardFaceText.setVisible(false);
        card.cardBackText.setVisible(true);

        card.cardBg.clear();
        card.cardBg.fillStyle(0x333366, 1);
        card.cardBg.fillRoundedRect(-45, -55, 90, 110, 10);
        card.cardBg.lineStyle(3, 0xff6b81, 1);
        card.cardBg.strokeRoundedRect(-45, -55, 90, 110, 10);
    }

    resetSelection() {
        this.firstCard = null;
        this.secondCard = null;
        this.canClick = true;
    }
}

// ==========================================
// 4. SCENA PRINCIPALĂ DE JOC
// ==========================================
class GameScene extends Phaser.Scene {
    constructor() {
        super("Game");
        this.isTalking = false;
        this.inCutscene = true;
        this.collectedHearts = 0;
        this.hasKey = false;
        this.chestOpened = false;
        this.puzzleSolved = false;
        this.currentQuestion = 0;
        this.p2HasLeft = false;
        
        this.touchMove = { up: false, down: false, left: false, right: false };
    }

    preload() {
        this.load.image("p1_south", "assets/player/south.png");
        this.load.image("p1_north", "assets/player/north.png");
        this.load.image("p1_east", "assets/player/east.png");
        this.load.image("p1_west", "assets/player/west.png");

        this.load.image("p2_south", "assets/player2/south.png");
        this.load.image("p2_north", "assets/player2/north.png");
        this.load.image("p2_east", "assets/player2/east.png");
        this.load.image("p2_west", "assets/player2/west.png");

        this.load.image("couple_photo", "assets/photo.jpg");

        // Audio
        this.load.audio("bgm", "assets/audio/romantic_bgm.mp3");
        this.load.audio("collect", "assets/audio/coin.mp3");
        this.load.audio("chest_sfx", "assets/audio/open_chest.mp3");
    }

    create() {
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        try {
            this.bgm = this.sound.add("bgm", { loop: true, volume: 0.3 });
            this.bgm.play();
        } catch(e) {}

        const bg = this.add.graphics();
        bg.fillStyle(0x7ec850, 1);
        bg.fillRect(0, 0, 800, 600);

        // Decor
        const decorations = [
            { text: "🌲", x: 60, y: 120 }, { text: "🌲", x: 720, y: 100 },
            { text: "🌲", x: 730, y: 480 }, { text: "🌸", x: 220, y: 150 },
            { text: "🌸", x: 580, y: 350 }, { text: "🌻", x: 120, y: 320 },
            { text: "🌻", x: 620, y: 480 }, { text: "🍄", x: 290, y: 490 }
        ];
        decorations.forEach(d => this.add.text(d.x, d.y, d.text, { fontSize: "24px" }));

        this.secretBush = this.add.text(50, 520, "🌳", { fontSize: "32px" });

        // Ușa HOME
        this.doorZone = this.add.zone(400, 60, 120, 80);
        this.physics.world.enable(this.doorZone);
        this.doorZone.body.setAllowGravity(false);
        this.doorZone.body.moves = false;

        this.add.text(400, 60, "🚪 HOME", {
            fontSize: "28px", color: "#ffffff", fontFamily: "Courier New",
            backgroundColor: "#000000aa", padding: { x: 8, y: 4 }
        }).setOrigin(0.5);

        // Avatare
        this.player2 = this.add.image(400, 300, "p2_south").setScale(1.5); 
        this.player = this.physics.add.image(400, 520, "p1_north").setScale(1.5); 
        this.player.setCollideWorldBounds(true);
        this.homePlayer2 = this.add.image(400, 110, "p2_south").setScale(1.5).setVisible(false);

        // Zone interactive
        this.npcCat = this.add.text(180, 220, "🐱", { fontSize: "32px" });
        this.chest = this.add.text(680, 280, "📦", { fontSize: "32px" });
        this.easel = this.add.text(520, 200, "🎨", { fontSize: "36px" });

        // Inimioare
        this.heartsGroup = this.physics.add.staticGroup();
        const heartPositions = [{ x: 150, y: 450 }, { x: 650, y: 120 }, { x: 500, y: 480 }];
        heartPositions.forEach(pos => {
            let heart = this.add.text(pos.x, pos.y, "❤️", { fontSize: "24px" });
            this.heartsGroup.add(heart);
        });

        this.physics.add.overlap(this.player, this.heartsGroup, this.collectHeart, null, this);
        this.physics.add.overlap(this.player, this.doorZone, this.checkDoorOverlap, null, this);

        this.scoreText = this.add.text(20, 20, "❤️ Amintiri: 0/3  |  🗝️ Cheie: Nu  |  🎨 Carduri: ❌", {
            fontSize: "14px", color: "#ffffff", fontFamily: "Courier New",
            backgroundColor: "#00000088", padding: { x: 10, y: 5 }
        });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys("W,A,S,D");
        this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        this.quizData = [
            {
                q: "Pisica 🐱: 'Întrebarea 1! Cine adoarme de obicei prima când ne uităm la un film?'",
                options: ["A) Tu!", "B) Eu!", "C) Amândouă în același timp!"],
                correct: 0
            },
            {
                q: "Pisica 🐱: 'Întrebarea 2! Ce am simțit când te-am văzut pentru prima dată?'",
                options: ["A) Că te știam de o viață", "B) Că ești cea mai frumoasă", "C) Toate de mai sus!"],
                correct: 2
            },
            {
                q: "Pisica 🐱: 'Întrebarea 3! Care este cea mai frumoasă aventură care ne așteaptă?'",
                options: ["A) Următoarea noastră vacanță împreună", "B) Să vedem toate filmele fără să adormim", "C) Toate clipele pe care le vom trăi de acum încolo"],
                correct: 2
            }
        ];

        this.createDialogueBox();
        this.createQuizUI();
        this.createPhotoModal();
        this.createMobileControls();

        this.startReunionCutscene();
    }

    createMobileControls() {
        const btnStyle = { fontSize: "22px", color: "#ffffff", backgroundColor: "#000000aa", padding: { x: 16, y: 12 } };

        const btnUp = this.add.text(100, 430, "▲", btnStyle).setInteractive().setDepth(300);
        btnUp.on('pointerdown', () => this.touchMove.up = true);
        btnUp.on('pointerup', () => this.touchMove.up = false);

        const btnDown = this.add.text(100, 530, "▼", btnStyle).setInteractive().setDepth(300);
        btnDown.on('pointerdown', () => this.touchMove.down = true);
        btnDown.on('pointerup', () => this.touchMove.down = false);

        const btnLeft = this.add.text(45, 480, "◄", btnStyle).setInteractive().setDepth(300);
        btnLeft.on('pointerdown', () => this.touchMove.left = true);
        btnLeft.on('pointerup', () => this.touchMove.left = false);

        const btnRight = this.add.text(155, 480, "►", btnStyle).setInteractive().setDepth(300);
        btnRight.on('pointerdown', () => this.touchMove.right = true);
        btnRight.on('pointerup', () => this.touchMove.right = false);

        const btnAction = this.add.text(680, 480, " ✋ E ", {
            fontSize: "20px", color: "#ffffff", backgroundColor: "#ff6b81", padding: { x: 16, y: 18 }
        }).setInteractive().setDepth(300);

        btnAction.on('pointerdown', () => this.handleActionTrigger());
    }

    startReunionCutscene() {
        this.tweens.add({
            targets: this.player,
            y: 380,
            duration: 1500,
            onComplete: () => {
                this.showDialogue("Eu:\n'Hei, iubire! Am lăsat câteva indicii pentru tine. ❤️\n\nRezolvă jocul de carduri 🎨 și testul pisicuței 🐱 ca să ajungi acasă!'");
            }
        });
    }

    triggerPlayer2Exit() {
        if (this.p2HasLeft) return;
        this.p2HasLeft = true;

        if (this.player2) {
            this.player2.setTexture("p2_west");
            this.tweens.add({
                targets: this.player2,
                x: -100,
                duration: 1200,
                onComplete: () => {
                    this.player2.setVisible(false);
                    this.homePlayer2.setVisible(true);
                    this.inCutscene = false;
                }
            });
        }
    }

    collectHeart(player, heart) {
        heart.destroy();
        this.collectedHearts++;
        this.updateUI();
        try { this.sound.play("collect"); } catch(e){}
        this.showDialogue("Te iubesc enorm de mult! ❤️");
    }

    checkDoorOverlap() {
        if (this.collectedHearts >= 3 && this.hasKey && this.puzzleSolved && !this.isTalking) {
            if (this.bgm) this.bgm.stop();
            this.scene.start("End");
        }
    }

    updateUI() {
        const keyStatus = this.hasKey ? "Da" : "Nu";
        const puzzleStatus = this.puzzleSolved ? "✅" : "❌";
        this.scoreText.setText(`❤️ Amintiri: ${this.collectedHearts}/3  |  🗝️ Cheie: ${keyStatus}  |  🎨 Carduri: ${puzzleStatus}`);
    }

    createDialogueBox() {
        this.dialogueBox = this.add.container(0, 0).setDepth(100).setVisible(false);
        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.9);
        bg.fillRect(80, 360, 640, 120);
        bg.lineStyle(4, 0xff6b81, 1);
        bg.strokeRect(80, 360, 640, 120);

        this.dialogueText = this.add.text(100, 375, "", {
            fontSize: "16px", color: "#ffffff", fontFamily: "Courier New", wordWrap: { width: 600 }
        });

        this.dialogueHint = this.add.text(640, 450, "[Atinge / E]", {
            fontSize: "12px", color: "#aaaaaa", fontFamily: "Courier New"
        });

        this.dialogueBox.add([bg, this.dialogueText, this.dialogueHint]);
    }

    createQuizUI() {
        this.quizContainer = this.add.container(0, 0).setDepth(150).setVisible(false);

        const bg = this.add.graphics();
        bg.fillStyle(0x111122, 0.95);
        bg.fillRect(80, 310, 640, 180);
        bg.lineStyle(4, 0xffd700, 1);
        bg.strokeRect(80, 310, 640, 180);

        this.quizQuestionText = this.add.text(100, 325, "", {
            fontSize: "15px", color: "#ffd700", fontFamily: "Courier New", wordWrap: { width: 600 }
        });

        this.optionBtns = [];
        for (let i = 0; i < 3; i++) {
            let btn = this.add.text(110, 370 + (i * 35), "", {
                fontSize: "15px", color: "#ffffff", fontFamily: "Courier New",
                backgroundColor: "#222244", padding: { x: 10, y: 5 }
            }).setInteractive({ useHandCursor: true });

            btn.on('pointerdown', () => this.handleAnswer(i));
            this.optionBtns.push(btn);
        }

        this.quizContainer.add([bg, this.quizQuestionText, ...this.optionBtns]);
    }

    startQuiz() {
        this.currentQuestion = 0;
        this.isTalking = true;
        this.player.setVelocity(0);
        this.showQuestion();
    }

    showQuestion() {
        const qData = this.quizData[this.currentQuestion];
        this.quizQuestionText.setText(qData.q);
        qData.options.forEach((opt, idx) => this.optionBtns[idx].setText(opt));
        this.quizContainer.setVisible(true);
    }

    handleAnswer(selectedIndex) {
        const qData = this.quizData[this.currentQuestion];
        if (selectedIndex === qData.correct) {
            this.currentQuestion++;
            if (this.currentQuestion < this.quizData.length) {
                this.showQuestion();
            } else {
                this.quizContainer.setVisible(false);
                this.hasKey = true;
                this.updateUI();
                this.showDialogue("Pisica 🐱: 'BRAVOOO! Ai răspuns corect la tot! 🎉\n\nPoftim cheia 🗝️, acum fugi la cufăr!'");
            }
        } else {
            this.quizContainer.setVisible(false);
            this.showDialogue("Pisica 🐱: 'Ups! Răspuns greșit! 🙈 Mai încearcă o dată, vorbește din nou cu mine!'");
        }
    }

    createPhotoModal() {
        this.photoContainer = this.add.container(400, 260).setDepth(200).setVisible(false);

        const frame = this.add.graphics();
        frame.fillStyle(0xffffff, 1);
        frame.fillRect(-130, -160, 260, 300);
        frame.lineStyle(3, 0xdddddd, 1);
        frame.strokeRect(-130, -160, 260, 300);

        const photo = this.add.image(0, -30, "couple_photo");
        photo.setDisplaySize(220, 200);

        const caption = this.add.text(0, 90, "Noi doua ❤️", {
            fontSize: "18px", color: "#333333", fontFamily: "Courier New", fontStyle: "bold"
        }).setOrigin(0.5);

        const closeHint = this.add.text(0, 125, "[Apasă E / Atinge pentru a închide]", {
            fontSize: "12px", color: "#888888", fontFamily: "Courier New"
        }).setOrigin(0.5);

        this.photoContainer.add([frame, photo, caption, closeHint]);
    }

    showDialogue(text) {
        this.dialogueText.setText(text);
        this.dialogueBox.setVisible(true);
        this.isTalking = true;
        this.player.setVelocity(0);
    }

    hideDialogue() {
        this.dialogueBox.setVisible(false);
        this.isTalking = false;

        if (this.inCutscene) {
            this.triggerPlayer2Exit();
        }
    }

    handleActionTrigger() {
        if (this.photoContainer.visible) {
            this.photoContainer.setVisible(false);
            this.isTalking = false;
            return;
        }

        if (this.dialogueBox.visible) {
            this.hideDialogue();
            return;
        }

        // Şevalet / Memory Game
        const distEasel = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.easel.x, this.easel.y);
        if (distEasel < 80) {
            if (!this.puzzleSolved) {
                this.scene.pause("Game");
                this.scene.launch("Puzzle");
            } else {
                this.showDialogue("Șevaletul 🎨:\n'Ai potrivit deja toate amintirile noastre!'");
            }
            return;
        }

        // Secret Bush
        const distBush = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.secretBush.x, this.secretBush.y);
        if (distBush < 60) {
            this.showDialogue("Secret Unlocked! 🤫\n\n'Ai găsit locul secret unde păstrez amintirile noastre amuzante. P.S. Tot tu ești cea mai drăgălașă!'");
            return;
        }

        // Ușă
        const distDoor = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.doorZone.x, this.doorZone.y);
        if (distDoor < 110) {
            if (this.collectedHearts >= 3 && this.hasKey && this.puzzleSolved) {
                if (this.bgm) this.bgm.stop();
                this.scene.start("End");
            } else {
                this.showDialogue("Ușa e încuiată! 🔒\n\nTrebuie să aduni cele 3 inimioare ❤️, să iei cheia 🗝️ și să rezolvi jocul de carduri 🎨!");
            }
            return;
        }

        // Pisică
        const distCat = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.npcCat.x, this.npcCat.y);
        if (distCat < 80) {
            if (!this.hasKey) this.startQuiz();
            else this.showDialogue("Pisicuța 🐱:\n'Ai obținut deja cheia! Fuguța la cufăr! 📦'");
            return;
        }

        // Cufăr
        const distChest = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.chest.x, this.chest.y);
        if (distChest < 80) {
            if (!this.hasKey) {
                this.showDialogue("Cufărul este încuiat! 🔒\n\nTreci mai întâi testul pisicuței pentru a lua cheia!");
            } else {
                this.chestOpened = true;
                this.chest.setText("🔓");
                try { this.sound.play("chest_sfx"); } catch(e){}
                this.isTalking = true;
                this.player.setVelocity(0);
                this.photoContainer.setVisible(true);
            }
            return;
        }
    }

    update() {
        if (this.inCutscene || this.isTalking) return;

        if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
            this.handleActionTrigger();
        }

        const speed = 160;
        this.player.setVelocity(0);

        if (this.cursors.left.isDown || this.keys.A.isDown || this.touchMove.left) {
            this.player.setVelocityX(-speed);
            this.player.setTexture("p1_west");
        } else if (this.cursors.right.isDown || this.keys.D.isDown || this.touchMove.right) {
            this.player.setVelocityX(speed);
            this.player.setTexture("p1_east");
        }

        if (this.cursors.up.isDown || this.keys.W.isDown || this.touchMove.up) {
            this.player.setVelocityY(-speed);
            this.player.setTexture("p1_north");
        } else if (this.cursors.down.isDown || this.keys.S.isDown || this.touchMove.down) {
            this.player.setVelocityY(speed);
            this.player.setTexture("p1_south");
        }

        this.player.body.velocity.normalize().scale(speed);
    }
}

// ==========================================
// 5. SCENA FINALĂ (TEXTUL TĂU PERSONALIZAT)
// ==========================================
class EndScene extends Phaser.Scene {
    constructor() {
        super("End");
    }

    preload() {
        this.load.audio("win_sfx", "assets/audio/fanfare.mp3");
    }

    create() {
        this.cameras.main.fadeIn(1000, 0, 0, 0);

        try { this.sound.play("win_sfx"); } catch(e){}

        // Fundal romantic
        const bg = this.add.graphics();
        bg.fillStyle(0x7ec850, 1);
        bg.fillRect(0, 0, 800, 600);

        // Personaje vin din părți opuse
        const p1 = this.add.image(120, 280, "p1_east").setScale(1.8);
        const p2 = this.add.image(680, 280, "p2_west").setScale(1.8);

        // Mers spre centru
        this.tweens.add({
            targets: p1,
            x: 350,
            duration: 2500,
            ease: 'Power1'
        });

        this.tweens.add({
            targets: p2,
            x: 450,
            duration: 2500,
            ease: 'Power1',
            onComplete: () => {
                // Se privesc în față când ajung
                p1.setTexture("p1_east");
                p2.setTexture("p2_west");

                // O singură bulă de dialog comună deasupra lor
                this.add.text(400, 200, "Te iubesc! ❤️", {
                    fontSize: "16px", color: "#ffffff", fontFamily: "Courier New", fontStyle: "bold",
                    backgroundColor: "#ff6b81", padding: { x: 12, y: 6 }
                }).setOrigin(0.5);

                // Inima mare și interactivă din mijloc
                const heartCenter = this.add.text(400, 275, "❤️", { fontSize: "50px" })
                    .setOrigin(0.5)
                    .setScale(0)
                    .setInteractive({ useHandCursor: true });

                // Animație de apariție + pulsare a inimii
                this.tweens.add({
                    targets: heartCenter,
                    scale: 1.2,
                    duration: 600,
                    ease: 'Back.out',
                    onComplete: () => {
                        this.tweens.add({
                            targets: heartCenter,
                            scale: 1.4,
                            duration: 700,
                            yoyo: true,
                            repeat: -1
                        });
                    }
                });

                // Hint de apăsat pe inimă
                const hintText = this.add.text(400, 360, "✨ Press the heart! ✨", {
                    fontSize: "18px", color: "#ffffff", fontFamily: "Courier New", fontStyle: "bold",
                    backgroundColor: "#00000066", padding: { x: 12, y: 6 }
                }).setOrigin(0.5);

                // Ploaie romantică de inimioare pe fundal
                for (let i = 0; i < 20; i++) {
                    let heart = this.add.text(Phaser.Math.Between(20, 780), Phaser.Math.Between(-100, 0), "❤️", {
                        fontSize: Phaser.Math.Between(16, 26) + "px"
                    });

                    this.tweens.add({
                        targets: heart,
                        y: 650,
                        x: heart.x + Phaser.Math.Between(-40, 40),
                        duration: Phaser.Math.Between(3000, 6000),
                        repeat: -1,
                        delay: Phaser.Math.Between(0, 2000)
                    });
                }

                // Când se apasă pe inima din mijloc -> se deschide ecranul cu scrisoarea
                const openLetter = () => {
                    heartCenter.disableInteractive();
                    hintText.destroy();
                    this.showLetterOverlay();
                };

                heartCenter.on("pointerdown", openLetter);
                this.input.keyboard.once("keydown-E", openLetter);
                this.input.keyboard.once("keydown-SPACE", openLetter);
            }
        });
    }

    showLetterOverlay() {
        // Overlay întunecat
        const overlay = this.add.graphics();
        overlay.fillStyle(0x000000, 0.75);
        overlay.fillRect(0, 0, 800, 600);
        overlay.setAlpha(0);

        // Achievement Panel
        const achContainer = this.add.container(400, 60).setAlpha(0);
        const achBg = this.add.graphics();
        achBg.fillStyle(0x111111, 0.95);
        achBg.fillRect(-200, -20, 400, 40);
        achBg.lineStyle(2, 0xffd700, 1);
        achBg.strokeRect(-200, -20, 400, 40);

        const achTitle = this.add.text(0, -8, "🏆 ACHIEVEMENT UNLOCKED", {
            fontSize: "10px", color: "#ffd700", fontFamily: "Courier New"
        }).setOrigin(0.5);

        const achSub = this.add.text(0, 6, "4 MONTHS TOGETHER", {
            fontSize: "14px", color: "#ff6b81", fontFamily: "Courier New", fontStyle: "bold"
        }).setOrigin(0.5);

        achContainer.add([achBg, achTitle, achSub]);

        // Scrisoarea romantică cu noul tău text
        const letterContainer = this.add.container(400, 330).setAlpha(0);
        const letterBg = this.add.graphics();
        letterBg.fillStyle(0xffffff, 0.98);
        letterBg.fillRect(-290, -220, 580, 440);
        letterBg.lineStyle(4, 0xff6b81, 1);
        letterBg.strokeRect(-290, -220, 580, 440);

        const letterText = `Draga mea iubita,

Am ajuns si la 4 luni de relatie si 5 luni de cand ne cunoastem, au fost cele mai minunate luni din viata mea, efectiv in lunile astea m am simtit cea mai fericita, m am simtit completata de parca pana acum mi a lipsit ceva, nu am fost intreaga iar de cand ai aparut tu in viata mea totul s a schimbat la 180 de grade, si nu pot decat sa ti fiu recunoscatoare pentru asta.

Vreau sa continui prin a ti spune ca te iubesc enorm de mult, mai mult decat orice pe lumea asta si mai mult decat iti poti imagina vreodata, si imi e extrem de dor de tine, abia astept sa ne revedem, sa fim una langa alta si sa te sufoc!!!!!

Sa stii ca scriu asta pe 3 august si acum ne uitam la Smile😊, nu prea ai net sincera sa fiu dar e ok, ne descurcam si asa.

Asta e tot pentru luna asta, sper ca ti a placut cadoul, ma gandesc ce sa mai fac si pentru luna viitoare, si astept sa te intorci ca sa fie muuuult mai usor sa ti fac surprize de aniversarile noastre ca astea ma cam albesc, dar se merita pentru ca vreau sa ti arat cat de mult te apreciez si te iubesc si ca nu exista ceva in lumea asta ce nu as face pentru tine pentru ca meriti totul si mai mult.`;

        const letterContent = this.add.text(-265, -200, letterText, {
            fontSize: "13px", color: "#222222", fontFamily: "Courier New", wordWrap: { width: 530 }
        });

        letterContainer.add([letterBg, letterContent]);

        // Animație de apariție lină pentru scrisoare
        this.tweens.add({ targets: overlay, alpha: 1, duration: 600 });
        this.tweens.add({ targets: achContainer, alpha: 1, y: 55, duration: 800, delay: 200 });
        this.tweens.add({ targets: letterContainer, alpha: 1, y: 320, duration: 800, delay: 400 });
    }
}

// Configurația Phaser
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: [MenuScene, IntroScene, GameScene, PuzzleScene, EndScene]
};

const game = new Phaser.Game(config);