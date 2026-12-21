// import Modal from './modal.js';

class Index {
  constructor() {
    if (this.getName('Index')) {
      this.index();
    }
  }

  getSmallSize() {
    const w =
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth;
    return w <= BREAKPOINT;
  }

  getName(str) {
    // CMS 組込のため page-xxx クラスは body ではなくラッパー（.cpplus）に付与
    return document.querySelector(`.cpplus.page-${str.toLowerCase()}`);
  }

  index() {
    this.setKvLoop();
    this.setAnchor();
    setTimeout(()=>{
      
      this.setLoopSlider();
    }, 100);

    // new Modal();

  }

  // KV の写真の列：写真のまとまり（.kv__set）を複製して2つ並べ、CSS のアニメーションで無限にスクロールさせる
  setKvLoop() {
    document.querySelectorAll('.kv__col').forEach((col) => {
      const track = col.querySelector('.kv__track');
      const set = track.querySelector('.kv__set');
      const clone = set.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      col.classList.add('is-loop');
    });
  }

  setMVLoop(items_, startDelay_ = 0, reverse_ = false) {
    const items = gsap.utils.toArray(items_);

    let currentItem = 0;
    if (reverse_) {
      items.reverse();
    }

    function fadeNextItem() {
      const nextItem = (currentItem + 1) % items.length;

      items[currentItem].style.zIndex = 1;
      items[nextItem].style.zIndex = 2;

      gsap.fromTo(
        items[nextItem],
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: 1.1,
          onStart: () => {
            items[nextItem].style.display = 'block';
          },
          onComplete: () => {
            currentItem = nextItem;
            gsap.delayedCall(6.0, fadeNextItem);
          },
        }
      );
    }

    items.forEach((item, index) => {
      item.style.display = index === 0 ? 'block' : 'none';
      if (index !== 0) gsap.set(item, { autoAlpha: 0 });
    });

    gsap.delayedCall(startDelay_, fadeNextItem);
  }

  setAnchor() {
    const links = document.querySelectorAll('.header__nav a, .menu__item a');

    // キーは遷移先の id（href="#cp-xxx"）
    const offsetsPC = {
      'cp-theme': 50,
      'cp-topic': 50,
      'cp-stage': 50,
      'cp-news': 50,
      'cp-summary': 0,
    };

    const offsetsSP = {
      'cp-theme': 80,
      'cp-stage': 80,
      'cp-news': 80,
      'cp-summary': 30,
    };

    links.forEach((link) => {
      link.addEventListener('click', (e) => {
        const hash = link.getAttribute('href') || '';
        if (!hash.startsWith('#') || hash.length < 2) return;
        const target = hash.slice(1);
        const targetEl = document.getElementById(target);
        if (!targetEl) return;

        e.preventDefault();

        // ハンバーガーが開いてたら閉じる（既存挙動踏襲）
        const hamburger = document.querySelector('.hamburger');
        if (hamburger && hamburger.classList.contains('is-active')) {
          hamburger.click();
        }

        const offsets = this.getSmallSize() ? offsetsSP : offsetsPC;
        const curOffset = offsets[target] ?? 0;

        const psdSize = 1600;
        let endOffset = 0;

        if (!this.getSmallSize()) {
          endOffset = Math.min(
            (curOffset / psdSize) * window.innerWidth,
            (curOffset / psdSize) * 1920
          );
        } else {
          endOffset = (curOffset / 750) * window.innerWidth;
        }

        // SPのPHOTO WALKは背景の先頭に合わせ、見出しの余白はCSSに任せる。
        let offset = targetEl.getBoundingClientRect().top + window.pageYOffset;
        if (!(this.getSmallSize() && target === 'cp-topic')) {
          offset += parseInt(getComputedStyle(targetEl).paddingTop || '0', 10) - endOffset;
        }
        // 「トップ」はページの一番上へ
        if (target === 'cp-top') offset = 0;

        const docHeight =
          document.documentElement.scrollHeight || document.body.scrollHeight;

        gsap.to(window, {
          // duration: 0.5 + (offset / docHeight) * 0.5,
          duration: 0.5 + (offset / docHeight) * 0.5,
          scrollTo: offset,
          // ease: Cubic.easeOut,
          ease: Quint.easeOut,
          onComplete: () => {
            // URL のハッシュを更新し、キーボード操作のフォーカスを移動先に移す
            history.replaceState(null, '', hash);
            if (!targetEl.hasAttribute('tabindex')) targetEl.setAttribute('tabindex', '-1');
            targetEl.focus({ preventScroll: true });
          },
        });
      });
    });
  }




  setLoopSlider() {

    // ─── ここで閾値・優先モードを設定 ───
    const SWIPE_THRESHOLD = 2.5; // 縦横判定の比率（デフォルト1.5） 値が大きいと横スライドしやすくなる
    const SWIPE_PRIORITY = 'auto'; // 'auto'／'horizontal'／'vertical'
    // ──────────────────────────

    // デバイス判定ユーティリティ
    const DeviceChecker = {
      isTouchEnabled: false,
      isMobile: false,
      isDesktop: false,
      callbacks: [],
      update() {
        this.isTouchEnabled = 'ontouchstart' in document.documentElement;
        var w = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
        this.isMobile = w <= BREAKPOINT;
        this.isDesktop = !this.isMobile;
        this.callbacks.forEach(fn => fn());
      },
      onUpdate(fn) {
        this.callbacks.push(fn);
      }
    };



    // リサイズ時／幅変化のみを検知＆デバウンス
    let resizeTimer, prevWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = window.innerWidth;
        if (w !== prevWidth) {
          DeviceChecker.update();
          prevWidth = w;
        }
      }, 100);
    });

    class AutoSwipeScroller {
      constructor(el) {
        const w = window.innerWidth;
        const isSP = w <= BREAKPOINT;
        this.container = el;
        // JS変数から読み込む
        this.swipeThreshold = SWIPE_THRESHOLD;
        this.swipePriority = SWIPE_PRIORITY;

        this.posX = 0;
        this.dragOffset = 0;
        this.startOffset = 0;
        this.isDragging = false;
        this.velocity = 0;
        // this.scrollSpeed = -0.5;
        // this.scrollSpeed = -1.0;
        this.scrollSpeed = (isSP) ? -0.8 : -1.0;
        // this.scrollSpeed = isReverse ? 0.7 : -0.7;
        this.active = false;
        this.grabStart = 0;
        this.grabStartTime = 0;
        this.rafId = null;
        this.grabStartX = 0;
        this.grabStartY = 0;
        this.isSwiping = null; // null=未判定, true=横, false=縦

        // イベントハンドラをバインド
        this.boundMouseDown = this.mouseDownHandler.bind(this);
        this.boundMouseMove = this.mouseMoveHandler.bind(this);
        this.boundMouseUp = this.mouseUpHandler.bind(this);
        this.boundTouchStart = this.touchStartHandler.bind(this);
        this.boundTouchMove = this.touchMoveHandler.bind(this);
        this.boundTouchEnd = this.touchEndHandler.bind(this);

        if (el.dataset.direction === 'reverse') this.scrollSpeed *= -1;
        this.mobileOnly = el.dataset.mobileOnly === "true";
        this.desktopOnly = false;

        DeviceChecker.onUpdate(this.responsiveControl.bind(this));
      }

      responsiveControl() {
        const shouldBeActive =
          (!this.mobileOnly || DeviceChecker.isMobile) &&
          (!this.desktopOnly || DeviceChecker.isDesktop);

        if (shouldBeActive && !this.active) this.setup();
        else if (!shouldBeActive && this.active) this.teardown();
      }

      setup() {
        this.active = true;
        this.posX = 0;
        this.velocity = 0;
        this.container.addEventListener('mousedown', this.boundMouseDown);
        this.container.addEventListener('touchstart', this.boundTouchStart, {
          passive: false
        });

        this.animate = () => {
          if (!this.active) return;
          this.rafId = requestAnimationFrame(this.animate);
          const loopSize = this.container.scrollWidth / 3;
          this.velocity += (0 - this.velocity) * 0.1;
          if (Math.abs(this.velocity) < 0.01) this.velocity = 0;
          if (this.isDragging) {
            this.posX = this.startOffset + this.dragOffset;
          } else {
            this.posX += this.scrollSpeed + this.velocity;
          }
          const tx = (this.posX % loopSize) - loopSize;
          this.container.style.transform = `translateX(${tx}px)`;
        };
        this.rafId = requestAnimationFrame(this.animate);
      }

      teardown() {
        this.active = false;
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
        this.container.removeEventListener('mousedown', this.boundMouseDown);
        this.container.removeEventListener('touchstart', this.boundTouchStart);
        this.container.style.transform = '';
        this.posX = 0;
        this.velocity = 0;
      }

      mouseDownHandler(e) {
        window.addEventListener('mousemove', this.boundMouseMove);
        window.addEventListener('mouseup', this.boundMouseUp);
        this.beginDrag(e.clientX);
      }
      mouseMoveHandler(e) {
        this.updateDrag(e.clientX);
      }
      mouseUpHandler(e) {
        window.removeEventListener('mousemove', this.boundMouseMove);
        window.removeEventListener('mouseup', this.boundMouseUp);
        this.endDrag();
      }

      touchStartHandler(e) {
        this.grabStartX = e.touches[0].clientX;
        this.grabStartY = e.touches[0].clientY;
        this.isSwiping = null;
        window.addEventListener('touchmove', this.boundTouchMove, {
          passive: false
        });
        window.addEventListener('touchend', this.boundTouchEnd);
      }

      touchMoveHandler(e) {
        const dx = e.touches[0].clientX - this.grabStartX;
        const dy = e.touches[0].clientY - this.grabStartY;

        if (this.isSwiping === null) {
          // 優先モード or 自動判定
          if (this.swipePriority === 'horizontal') this.isSwiping = true;
          else if (this.swipePriority === 'vertical') this.isSwiping = false;
          else {
            if (Math.abs(dy) > Math.abs(dx) * this.swipeThreshold) this.isSwiping = false;
            else this.isSwiping = true;
          }
          if (!this.isSwiping) {
            window.removeEventListener('touchmove', this.boundTouchMove);
            window.removeEventListener('touchend', this.boundTouchEnd);
            return;
          }
          e.preventDefault();
          this.beginDrag(this.grabStartX);
        }

        if (this.isSwiping) {
          e.preventDefault();
          this.updateDrag(e.touches[0].clientX);
        }
      }

      touchEndHandler() {
        window.removeEventListener('touchmove', this.boundTouchMove);
        window.removeEventListener('touchend', this.boundTouchEnd);
        if (this.isSwiping) this.endDrag();
      }

      beginDrag(startX) {
        this.isDragging = true;
        window.isGlobalDragging = true; // グローバルフラグを設定

        this.grabStart = startX;
        this.dragOffset = 0;
        this.startOffset = this.posX;
        this.grabStartTime = Date.now();
      }
      updateDrag(currentX) {
        this.dragOffset = currentX - this.grabStart;
      }
      endDrag() {
        this.isDragging = false;
        window.isGlobalDragging = false; // グローバルフラグを解除

        const dur = Date.now() - this.grabStartTime;
        this.velocity = this.dragOffset / (dur * 0.1);
        window.dispatchEvent(
          new CustomEvent('endSlideDrag', {
            detail: this.velocity
          })
        );



      }
    }

    document.querySelectorAll('.pickup__slider-inner').forEach(list => {
      const items = Array.from(list.querySelectorAll('.pickup__slide'));

      // 2回追加（元と合わせて3倍）
      for (let i = 0; i < 2; i++) {
        items.forEach(item => {
          const clone = item.cloneNode(true);
          list.appendChild(clone);
        });
      }
    });


    document.querySelectorAll('.pickup__slider-inner').forEach(el => {
      new AutoSwipeScroller(el);
    });

    // new AutoSwipeScroller('.pickup__slider-inner');


    // window.addEventListener('DOMContentLoaded', () => DeviceChecker.update());
    DeviceChecker.update();

    var latestVelocity = 0;

    // $(window).on('endSlideDrag', (id_, velocity_) => {
    //   latestVelocity = velocity_;
    //   // ドラッグ終了後の処理があればここに追加
    // });
    window.addEventListener('endSlideDrag', (e) => {
    // console.log(e.detail); // velocity
    latestVelocity = e.detail;
  });

    // document.querySelectorAll('.pickup__slide').forEach((item) => {
    //   item.addEventListener('click', (e) => {

    //     e.preventDefault(); // aタグじゃなくliクリックなので一応

    //     if (Math.abs(latestVelocity) > 1) {
    //       latestVelocity = 0;
    //       return;
    //     }


    //     const tag = item.dataset.tag; // data-tag の中身を取得
    //     if (!tag) return;

    //     // // 先頭に # が付いていたら削る
    //     const rawHash = tag.startsWith('#') ? tag.slice(1) : tag;

    //     // 日本語やスペースが入ってる場合もあるので、URL用にエンコード
    //     const encodedHash = encodeURIComponent(rawHash);

    //     // URLのハッシュを書き換え（=そのハッシュへリンクしたのと同じ）
    //     // location.hash = encodedHash;
    //     // location.href = `/magazine/#${encodedHash}`;
    //     // location.href = `/magazine/tag/tag-001/#${encodedHash}`;
    //     location.href = `/magazine/tag/${encodedHash}/`;
    //   });
    // });
  }




}

// CMS では JS が <head> で読み込まれるため、DOM 構築後に実行する
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new Index());
} else {
  new Index();
}
