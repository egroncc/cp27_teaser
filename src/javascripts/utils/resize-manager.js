import Platform from "./platform.js";

class ResizeManager {
  static get instance() {
    if (!this._instance) this._instance = new ResizeManager();
    return this._instance;
  }

  constructor() {
    this.listeners = [];

    this.breakpoint     = Platform.getBreakPoint();
    this.lastWidth      = window.innerWidth;
    this.lastLandscape  = window.matchMedia("(orientation: landscape)").matches;

    window.addEventListener("resize", () => this._handleResize(), { passive: true });
    window.addEventListener("orientationchange", () => this._handleResize(), { passive: true });

    this._handleResize();
  }

  _handleResize() {
    const currentWidth    = window.innerWidth;
    const currLandscape   = window.matchMedia("(orientation: landscape)").matches;

    const res = {
      toLarge: false,
      toSmall: false,
      rotated: (currLandscape !== this.lastLandscape),
    };

    // 幅が変わったときは従来どおりBP跨ぎ判定
    if (this.lastWidth !== currentWidth) {
      if (this.lastWidth >= this.breakpoint && currentWidth < this.breakpoint) res.toSmall = true;
      if (this.lastWidth <  this.breakpoint && currentWidth >= this.breakpoint) res.toLarge = true;

      this.listeners.forEach(fn => fn(res));
      this.lastWidth     = currentWidth;
      this.lastLandscape = currLandscape;   // ★必ず更新
      return;
    }

    // ★幅が同じでも「回転だけ」は必ず通知
    if (res.rotated) {
      this.listeners.forEach(fn => fn(res));
      this.lastLandscape = currLandscape;   // ★必ず更新
      // lastWidth は同じなので更新不要
      return;
    }

    // （必要ならPC非タッチの高さ変化でも通知する従来処理を残す）
    if (!Platform.isSmallSize() && !Platform.isTouchDevice()) {
      this.listeners.forEach(fn => fn(res));
    }
  }

  addListener(fn) { this.listeners.push(fn); }
  removeListener(fn) { this.listeners = this.listeners.filter(l => l !== fn); }
}

export default ResizeManager;
