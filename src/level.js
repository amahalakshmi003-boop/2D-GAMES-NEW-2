export class AlpineLevel {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.groundY = Math.round(height * 0.78);

    // Icefield ground segments separated by crevasses
    this.groundSegments = [
      { x: 0, y: this.groundY, width: 250, height: height - this.groundY },
      { x: 340, y: this.groundY, width: 280, height: height - this.groundY },
      { x: 715, y: this.groundY, width: width - 715, height: height - this.groundY },
    ];

    // Crevasses between ground segments
    this.crevasses = [
      { x: 250, width: 90, depth: height - this.groundY },
      { x: 620, width: 95, depth: height - this.groundY },
    ];

    // Elevated snowy alpine platforms
    this.platforms = [
      { x: 110, y: this.groundY - 92, width: 150, height: 22, icicles: [22, 68, 122] },
      { x: 285, y: this.groundY - 155, width: 130, height: 20, icicles: [30, 88] },
      { x: 465, y: this.groundY - 105, width: 145, height: 22, icicles: [24, 72, 118] },
      { x: 645, y: this.groundY - 165, width: 135, height: 20, icicles: [28, 92] },
      { x: 790, y: this.groundY - 90, width: 130, height: 22, icicles: [26, 86] },
    ];

    // Subtle decorative ice crystals on ground segments
    this.crystals = [
      { x: 64, y: this.groundY, size: 16 },
      { x: 410, y: this.groundY, size: 20 },
      { x: 545, y: this.groundY, size: 13 },
      { x: 855, y: this.groundY, size: 18 },
    ];
  }

  getSolids() {
    return [...this.groundSegments, ...this.platforms];
  }

  draw(ctx) {
    this.drawCrevasses(ctx);
    this.drawGroundSegments(ctx);
    this.drawCrystals(ctx);
    this.drawPlatforms(ctx);
  }

  drawCrevasses(ctx) {
    for (const c of this.crevasses) {
      const grad = ctx.createLinearGradient(0, this.groundY, 0, this.height);
      grad.addColorStop(0, "#0b2540");
      grad.addColorStop(0.55, "#061529");
      grad.addColorStop(1, "#020812");

      ctx.fillStyle = grad;
      ctx.fillRect(c.x, this.groundY, c.width, c.depth);

      // Subtle inner glacial mist at the bottom
      const mist = ctx.createLinearGradient(0, this.height - 46, 0, this.height);
      mist.addColorStop(0, "rgba(56, 189, 248, 0)");
      mist.addColorStop(1, "rgba(125, 211, 252, 0.22)");
      ctx.fillStyle = mist;
      ctx.fillRect(c.x, this.height - 46, c.width, 46);

      // Jagged glacial side walls
      ctx.fillStyle = "#1d4e78";
      ctx.beginPath();
      ctx.moveTo(c.x, this.groundY);
      ctx.lineTo(c.x + 14, this.groundY + 26);
      ctx.lineTo(c.x + 6, this.groundY + 58);
      ctx.lineTo(c.x + 16, this.groundY + 90);
      ctx.lineTo(c.x, this.height);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(c.x + c.width, this.groundY);
      ctx.lineTo(c.x + c.width - 14, this.groundY + 28);
      ctx.lineTo(c.x + c.width - 5, this.groundY + 62);
      ctx.lineTo(c.x + c.width - 15, this.groundY + 92);
      ctx.lineTo(c.x + c.width, this.height);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawGroundSegments(ctx) {
    for (const seg of this.groundSegments) {
      // Deep ice block face
      const faceGrad = ctx.createLinearGradient(0, seg.y, 0, this.height);
      faceGrad.addColorStop(0, "#7ab8db");
      faceGrad.addColorStop(0.35, "#4f92be");
      faceGrad.addColorStop(1, "#2a5d84");
      ctx.fillStyle = faceGrad;
      ctx.fillRect(seg.x, seg.y, seg.width, seg.height);

      // Subtle diagonal ice facets
      ctx.fillStyle = "rgba(224, 242, 254, 0.14)";
      ctx.beginPath();
      ctx.moveTo(seg.x + seg.width * 0.18, seg.y + 14);
      ctx.lineTo(seg.x + seg.width * 0.42, seg.y + 14);
      ctx.lineTo(seg.x + seg.width * 0.28, this.height);
      ctx.lineTo(seg.x + seg.width * 0.08, this.height);
      ctx.closePath();
      ctx.fill();

      // Thick snow cap
      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.roundRect(seg.x, seg.y - 4, seg.width, 16, 4);
      ctx.fill();

      // Crisp top highlight
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(seg.x + 2, seg.y - 2);
      ctx.lineTo(seg.x + seg.width - 2, seg.y - 2);
      ctx.stroke();

      // Snow lip underside shadow
      ctx.fillStyle = "rgba(56, 128, 179, 0.35)";
      ctx.fillRect(seg.x, seg.y + 12, seg.width, 4);
    }
  }

  drawPlatforms(ctx) {
    for (const p of this.platforms) {
      // Soft drop shadow
      ctx.fillStyle = "rgba(15, 23, 42, 0.2)";
      ctx.beginPath();
      ctx.roundRect(p.x + 4, p.y + 6, p.width, p.height, 6);
      ctx.fill();

      // Icicles underneath
      ctx.fillStyle = "#bae6fd";
      for (const offset of p.icicles) {
        const ix = p.x + offset;
        const len = 10 + (offset % 9);
        ctx.beginPath();
        ctx.moveTo(ix - 5, p.y + p.height - 2);
        ctx.lineTo(ix + 5, p.y + p.height - 2);
        ctx.lineTo(ix, p.y + p.height + len);
        ctx.closePath();
        ctx.fill();
      }

      // Ice platform body
      const bodyGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.height);
      bodyGrad.addColorStop(0, "#7dd3fc");
      bodyGrad.addColorStop(1, "#3b82b6");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 6);
      ctx.fill();

      // Snow cap
      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.roundRect(p.x, p.y - 2, p.width, 9, [6, 6, 3, 3]);
      ctx.fill();

      // Crisp border highlight
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 6);
      ctx.stroke();
    }
  }

  drawCrystals(ctx) {
    for (const cr of this.crystals) {
      const s = cr.size;
      ctx.fillStyle = "rgba(186, 230, 253, 0.8)";
      ctx.beginPath();
      ctx.moveTo(cr.x - s * 0.45, cr.y);
      ctx.lineTo(cr.x - s * 0.1, cr.y - s);
      ctx.lineTo(cr.x + s * 0.35, cr.y - s * 0.6);
      ctx.lineTo(cr.x + s * 0.5, cr.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.moveTo(cr.x - s * 0.1, cr.y - s);
      ctx.lineTo(cr.x + s * 0.12, cr.y - s * 0.35);
      ctx.lineTo(cr.x - s * 0.2, cr.y);
      ctx.closePath();
      ctx.fill();
    }
  }
}
