const Dialogue = {
  visible: false,
  lines: [],
  currentLine: 0,
  charIndex: 0,
  timer: 0,
  speakerName: '',

  show(speakerName, lines) {
    this.visible = true;
    this.speakerName = speakerName;
    this.lines = lines;
    this.currentLine = 0;
    this.charIndex = 0;
    this.timer = 0;
    if (typeof Audio !== 'undefined' && Audio.playSFX) Audio.playSFX('talk');
  },

  update(dt) {
    if (!this.visible) return;
    const currentText = this.lines[this.currentLine];
    if (this.charIndex < currentText.length) {
      this.timer += dt;
      while (this.timer >= TEXT_SPEED && this.charIndex < currentText.length) {
        this.timer -= TEXT_SPEED;
        this.charIndex++;
        if (this.charIndex % 2 === 0 && typeof Audio !== 'undefined' && Audio.playSFX) {
          Audio.playSFX('text');
        }
      }
    }
  },

  advance() {
    if (!this.visible) return;
    const currentText = this.lines[this.currentLine];
    if (this.charIndex < currentText.length) {
      // Still typing: complete the line instantly
      this.charIndex = currentText.length;
    } else if (this.currentLine < this.lines.length - 1) {
      // More lines: advance to next
      this.currentLine++;
      this.charIndex = 0;
      this.timer = 0;
    } else {
      // Last line done: close dialogue
      this.close();
    }
  },

  close() {
    this.visible = false;
    this.lines = [];
    this.currentLine = 0;
    this.charIndex = 0;
    this.speakerName = '';
  },

  isActive() {
    return this.visible;
  },

  render(ctx) {
    if (!this.visible) return;

    // Dialogue box at bottom of screen (logical pixels)
    const boxX = 4;
    const boxY = CANVAS_HEIGHT - 44;
    const boxW = CANVAS_WIDTH - 8;
    const boxH = 40;

    // Box background - White (Pokemon Gold style)
    ctx.fillStyle = GB_WHITE;
    ctx.fillRect(boxX, boxY, boxW, boxH);

    // Border - Black, 2px thick with 1px corner chamfer
    ctx.strokeStyle = GB_BLACK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boxX + 1, boxY);
    ctx.lineTo(boxX + boxW - 1, boxY);
    ctx.lineTo(boxX + boxW, boxY + 1);
    ctx.lineTo(boxX + boxW, boxY + boxH - 1);
    ctx.lineTo(boxX + boxW - 1, boxY + boxH);
    ctx.lineTo(boxX + 1, boxY + boxH);
    ctx.lineTo(boxX, boxY + boxH - 1);
    ctx.lineTo(boxX, boxY + 1);
    ctx.closePath();
    ctx.stroke();

    // No speaker name tag (Pokemon Gold style - name is in dialogue text)

    // Text with typewriter reveal - Black on white
    ctx.fillStyle = GB_BLACK;
    ctx.font = '7px monospace';
    const text = this.lines[this.currentLine].substring(0, this.charIndex);

    // Word wrap (~28 chars per line at this font size)
    const maxCharsPerLine = 28;
    if (text.length <= maxCharsPerLine) {
      ctx.fillText(text, boxX + 8, boxY + 16);
    } else {
      const line1 = text.substring(0, maxCharsPerLine);
      const line2 = text.substring(maxCharsPerLine);
      ctx.fillText(line1, boxX + 8, boxY + 14);
      ctx.fillText(line2, boxX + 8, boxY + 26);
    }

    // Blinking advance indicator when text is complete - Black
    const currentText = this.lines[this.currentLine];
    if (this.charIndex >= currentText.length) {
      if (Math.floor(Date.now() / 500) % 2 === 0) {
        ctx.fillStyle = GB_BLACK;
        ctx.fillText('\u25BC', boxX + boxW - 16, boxY + boxH - 8);
      }
    }
  }
};
