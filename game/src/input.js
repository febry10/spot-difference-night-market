// input.js — mouse + keyboard input for the game.
// One job: turn pointer and key events into game actions. It owns the keyboard
// cursor (crosshair) so the game is fully playable without a mouse.

export class Input {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ onTap(x:number,y:number):void, onKey(key:string):void, onMove(x:number,y:number):void }} handlers
   */
  constructor(canvas, handlers) {
    this.canvas = canvas;
    this.handlers = handlers;
    // Keyboard cursor, in canvas coordinates. Starts in the middle of panel A.
    this.cursor = { x: 340, y: 296, visible: false };
    this._bind();
  }

  _bind() {
    this.canvas.addEventListener('pointerdown', (e) => {
      const p = this._toCanvas(e);
      this.cursor.x = p.x;
      this.cursor.y = p.y;
      this.cursor.visible = false; // mouse took over
      this.handlers.onTap(p.x, p.y);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      const p = this._toCanvas(e);
      this.handlers.onMove(p.x, p.y);
    });
    window.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
        e.preventDefault();
        const step = e.shiftKey ? 42 : 14;
        this.cursor.visible = true;
        if (k === 'ArrowLeft') this.cursor.x -= step;
        if (k === 'ArrowRight') this.cursor.x += step;
        if (k === 'ArrowUp') this.cursor.y -= step;
        if (k === 'ArrowDown') this.cursor.y += step;
        this.cursor.x = Math.max(0, Math.min(1279, this.cursor.x));
        this.cursor.y = Math.max(0, Math.min(759, this.cursor.y));
        this.handlers.onMove(this.cursor.x, this.cursor.y);
        return;
      }
      if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        this.cursor.visible = true;
        this.handlers.onTap(this.cursor.x, this.cursor.y);
        return;
      }
      this.handlers.onKey(k);
    });
  }

  /** Map a pointer event to canvas pixel coordinates (canvas may be CSS-scaled). */
  _toCanvas(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }
}
