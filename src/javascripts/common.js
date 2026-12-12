// CMS（UNITE）組込のため body にはクラスを付けず、
// forcms_block 直下のラッパー（.cpplus）にクラスを付与する
const getRoot = () => document.querySelector('.cpplus') || document.body;

class CommonBody {
  constructor() {
    this.root = getRoot();
    this.common();
  }

  getOrientationPort() {
    if (window.matchMedia('(orientation: portrait)').matches) return true;
    if (window.matchMedia('(orientation: landscape)').matches) return false;
    return false;
  }

  isTablet() {
    const userAgent = window.navigator.userAgent.toLowerCase();
    return /tablet|ipad|nexus 7|nexus 10|galaxy tab|kindle fire|playbook|xoom/.test(
      userAgent
    );
  }

  getSmallSize() {
    const w =
      window.innerWidth ||
      document.documentElement.clientWidth ||
      document.body.clientWidth;
    return w <= BREAKPOINT;
  }

  isMobile() {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) return true;
    if (/android/i.test(userAgent)) return true;
    return false;
  }

  getAspectRatio() {
    return window.innerWidth / window.innerHeight;
  }

  getAspectSquare() {
    if (this.getAspectRatio() < 1.45 && this.getAspectRatio() > 1.25) return 1;
    if (this.getAspectRatio() <= 1.25) return 2;
    return 3;
  }

  common() {
    const breakpoint = BREAKPOINT + 1; // PC 表示の最小幅
    let lastWidth = window.innerWidth;

    window.addEventListener('resize', () => {
      const currentWidth = window.innerWidth;

      if (lastWidth !== currentWidth) {
        // SP → PC に切り替わった場合（小→大）
        if (lastWidth < breakpoint && currentWidth >= breakpoint) {
          const hamburger = document.querySelector('.hamburger');
          if (hamburger && hamburger.classList.contains('is-active')) {
            hamburger.click();
          }
        }
        lastWidth = currentWidth;
      }
    });

    const isTouchDevice = 'ontouchstart' in document.documentElement;
    if (isTouchDevice) {
      this.root.classList.add('is-touch');
    } else {
      this.root.classList.add('is-pc');
    }

    // iPad / iPadOS（Macintosh + touch）判定
    this._isTablet = false;
    const ua = window.navigator.userAgent.toLowerCase();
    if (
      ua.indexOf('ipad') > -1 ||
      (ua.indexOf('macintosh') > -1 && 'ontouchend' in document)
    ) {
      this.root.classList.add('is-tablet');
      this._isTablet = true;
    } else if (this.isTablet()) {
      this.root.classList.add('is-tablet');
      this._isTablet = true;
    }

    //////////////////////////////
    // iPad（実機）回転時にページ下部に隙間が出来る問題の対応
    //////////////////////////////
    let scrollPosition = 0;
    window.addEventListener('scroll', () => {
      scrollPosition = window.scrollY;
    });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        window.scrollTo({ top: scrollPosition, behavior: 'auto' });
      }, 500);
    });

    this.setRecoModal();
    this.setMenuModal();
    this.setPageTop();
    this.changeBR();

    setTimeout(() => {
      this.root.classList.add('is-view');
    }, 500);
  }

  // jQueryのfadeIn/fadeOut代替（最低限）
  fadeIn(el, duration = 300, display = 'block') {
    if (!el) return;
    el.style.opacity = '0';
    el.style.display = display;
    el.style.transition = `opacity ${duration}ms`;
    // reflow
    void el.offsetWidth;
    el.style.opacity = '1';
  }

  fadeOut(el, duration = 300) {
    if (!el) return;
    el.style.opacity = '1';
    el.style.transition = `opacity ${duration}ms`;
    void el.offsetWidth;
    el.style.opacity = '0';
    window.setTimeout(() => {
      el.style.display = 'none';
    }, duration);
  }

  setMenuModal() {
    const hamburger = document.querySelector('.hamburger');
    const menu = document.querySelector('.menu');
    const headerTitle = document.querySelector('.header__title');
    const headerLogo = document.querySelector('.header__logo');
    const headerContent = document.querySelector('.header__content');

    if (!hamburger) return;

    hamburger.addEventListener('click', () => {
      const isActive = hamburger.classList.contains('is-active');

      if (!isActive) {
        hamburger.classList.add('is-active');
        // スクロール固定（body にクラスは付けず overflow を直接指定）
        document.body.style.overflow = 'hidden';

        // jQuery: $('.menu').stop(true,true).fadeIn(300)... + display flex等はしてないのでそのままblock
        this.fadeIn(menu, 300, 'block');

        // メニュー項目のアニメ
        document.querySelectorAll('.menu__item').forEach((item, idx) => {
          gsap.fromTo(
            item,
            { opacity: 0, y: 15 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              delay: 0.1 * idx,
              ease: Cubic.easeOut,
            }
          );
        });

        if (headerTitle) headerTitle.style.visibility = 'hidden';
        if (headerLogo) headerLogo.style.visibility = 'hidden';
        if (headerContent) headerContent.style.backgroundColor = 'transparent';
      } else {
        if (headerTitle) headerTitle.style.visibility = 'visible';
        if (headerLogo) headerLogo.style.visibility = 'visible';
        if (headerContent) headerContent.style.backgroundColor = '#fff';

        hamburger.classList.remove('is-active');
        document.body.style.overflow = '';

        this.fadeOut(menu, 300);
      }
    });
  }

  setRecoModal() {
    const reco = document.querySelector('.reco');
    const recoBg = document.querySelector('.reco__bg');
    const footerReco = document.querySelector('.footer__reco');

    if (reco) reco.style.zIndex = '77';
    if (recoBg) recoBg.style.zIndex = '76';

    const closeTargets = document.querySelectorAll(
      '.reco__close, .reco__close--2, .reco__bg'
    );
    closeTargets.forEach((el) => {
      el.addEventListener('click', () => {
        this.fadeOut(reco, 600);
        this.fadeOut(recoBg, 600);
      });
    });

    if (footerReco) {
      footerReco.addEventListener('click', () => {
        if (reco) {
          reco.style.display = 'flex';
          this.fadeIn(reco, 600, 'flex');
        }
        this.fadeIn(recoBg, 600, 'block');
      });
    }
  }

  setPageTop() {
    const debounce = (func, wait, immediate) => {
      let timeout;
      return function (...args) {
        const context = this;
        const later = () => {
          timeout = null;
          if (!immediate) func.apply(context, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
      };
    };

    const pageTop = document.querySelector('.pagetop');
    const side = document.querySelector('.side__list');

    // pagetop wrapper opacity
    const pagetopWrapper = document.querySelector('.pagetop__wrapper');
    setTimeout(() => {
      if (pagetopWrapper) pagetopWrapper.style.opacity = '1';
    }, 500);

    let sideOut = false; // 元コード踏襲（実際は使ってない）
    if (pageTop) {
      pageTop.style.display = 'none';
      pageTop.style.opacity = '0';
    }
    if (side) {
      side.style.display = 'none';
      side.style.opacity = '0';
    }

    let isShown = false;

    window.addEventListener(
      'scroll',
      debounce(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const shouldShow = scrollTop > 500;

        if (shouldShow && !isShown) {
          if (pageTop) {
            gsap.killTweensOf(pageTop);
            gsap.to(pageTop, {
              duration: 0.5,
              opacity: 1,
              display: 'flex',
              ease: Linear.easeNone,
            });
          }

          if (!sideOut && side) {
            gsap.killTweensOf(side);
            gsap.to(side, {
              duration: 0.5,
              opacity: 1,
              display: 'block',
              ease: Linear.easeNone,
            });
          }

          isShown = true;
        } else if (!shouldShow && isShown) {
          if (pageTop) {
            gsap.killTweensOf(pageTop);
            gsap.to(pageTop, {
              duration: 0.3,
              opacity: 0,
              display: 'none',
              ease: Linear.easeNone,
            });
          }

          if (!sideOut && side) {
            gsap.killTweensOf(side);
            gsap.to(side, {
              duration: 0.3,
              opacity: 0,
              display: 'none',
              ease: Linear.easeNone,
            });
          }

          isShown = false;
        }
      }, 33)
    );

    if (pageTop) {
      pageTop.addEventListener('click', (e) => {
        e.preventDefault();
        gsap.to(window, {
          duration: 0.5,
          scrollTo: 0,
          ease: Cubic.easeOut,
        });
      });
    }

    const sideClose = document.querySelector('.side__close');
    const sideOpen = document.querySelector('.side__open');

    if (sideClose) {
      sideClose.addEventListener('click', () => {
        document.querySelectorAll('.side__item').forEach((el) => {
          el.classList.add('is-close');
        });
        sideClose.classList.add('is-close');
        if (sideOpen) sideOpen.classList.add('is-open');
      });
    }

    if (sideOpen) {
      sideOpen.addEventListener('click', () => {
        document.querySelectorAll('.side__item').forEach((el) => {
          el.classList.remove('is-close');
        });
        if (sideClose) sideClose.classList.remove('is-close');
        sideOpen.classList.remove('is-open');
      });
    }
  }

  changeBR() {
    document.querySelectorAll('.speaker__job').forEach((el) => {
      const html = el.innerHTML;
      const newHtml = html.replace(/\[BRPC\]/g, '<br class="u-pc">');
      el.innerHTML = newHtml;
    });
  }
}

// CMS では JS が <head> で読み込まれるため、DOM 構築後に実行する
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new CommonBody());
} else {
  new CommonBody();
}
