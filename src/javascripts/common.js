import Platform from "./utils/platform.js";
import ResizeManager from "./utils/resize-manager.js";

class CommonBody {

  constructor() {
    this.common();
  }


  common() {
    var isTouchDevice = 'ontouchstart' in document.documentElement;

    if (isTouchDevice) {
      document.body.classList.add('is-touch');
    } else {
      document.body.classList.add('is-pc');
    }


    ResizeManager.instance.addListener((res) => {
      if (res.toLarge) {
        const hamburger = document.querySelector('.hamburger');
        if (hamburger && hamburger.classList.contains('is-active')) {
          hamburger.click();
        }
      }
    });


    this.setMenuModal();


    // if (location.hash.indexOf('target-') > -1) {
    //   setTimeout(() => {
    //     const target = location.hash.replace('#', '');
    //     history.replaceState('', document.title, window.location.pathname);
    //     this.naviSlideAction(null, target);
    //   }, 300);
    // }

    setTimeout(() => {
      document.body.classList.add('is-view');
    }, 600);
  }


  setMenuModal() {
    const hamburger = document.querySelector('.hamburger');
    const menuBg = document.querySelector('.menu__bg');
    const header = document.querySelector('.header');
    const menu = document.querySelector('.menu');

    menuBg?.addEventListener('click', () => {
      if (hamburger?.classList.contains('is-active')) {
        hamburger.click();
      }
    });

    hamburger?.addEventListener('click', () => {
      if (!hamburger.classList.contains('is-active')) {
        hamburger.classList.add('is-active');
        header?.classList.add('is-fixed');
        menuBg?.classList.add('active');
        if (Platform.isSmallSize()) {
          document.body.classList.add('is-modal');
        }
        // document.body.classList.add('is-modal');
        window.dispatchEvent(new Event('openMenu'));

        if (!Platform.isSmallSize()) {
          gsap.set('.menu', { x: menu?.offsetWidth ?? 0, display: 'none' });
        }
        gsap.to('.menu', { opacity: 1, x: 0, duration: 0.5, ease: Cubic.easeOut, display: 'flex' });

        document.querySelectorAll('.menu__item').forEach((item, idx) => {
          gsap.killTweensOf(item);
          gsap.fromTo(item, {
            opacity: 0,
            y: 15
          }, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.1 * idx,
            ease: Cubic.easeOut
          });
        });

      } else {

        hamburger.classList.remove('is-active');
        header?.classList.remove('is-fixed');
        document.body.classList.remove('is-modal');
        window.dispatchEvent(new Event('closeMenu'));
        menuBg?.classList.remove('active');
        if (!Platform.isSmallSize()) {
          gsap.to('.menu', { x: menu?.offsetWidth ?? 0, opacity: 0, duration: 0.5, ease: Cubic.easeOut, display: 'none' });
        } else {
          gsap.to('.menu', { x: 0, opacity: 0, duration: 0.5, ease: Cubic.easeOut, display: 'none' });
        }

      }
    });
  }

}

new CommonBody();
