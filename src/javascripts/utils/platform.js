class Platform {
    static isStopScroll = false;
    static breakPoint = 960; //960px以下をスマホと判定
    static basePCWidth = 1440;
    static baseSPWidth = 375;


    static getBreakPoint() {
        return this.breakPoint;
    }
    static getBasePCWidth() {
        return this.basePCWidth;
    }
    static getBaseSPWidth() {
        return this.baseSPWidth;
    }

    static isSmallSize() {
        const w = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
        return w <= this.breakPoint;
    }


    static isOrientationTate() {
        if (window.matchMedia("(orientation: portrait)").matches) {
            // return "portrait"; // 縦向き
            return true;
        } else if (window.matchMedia("(orientation: landscape)").matches) {
            // return "landscape"; // 横向き
            return false;
        } else {
            // return "unknown"; // 不明
            return false;
        }
    }


    static isWideAspect() {
        const w = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
        const h = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
        const aspectRatio = w / h;
        return aspectRatio >= 0.69;
    }

    static isTouchDevice() {
        return 'ontouchstart' in document.documentElement;
    }

    static isTablet() {
        // isTouchDevice() は、あなたの既存のメソッドを再利用します
        const isTouch = this.isTouchDevice();

        // 1. タッチ非対応のデバイス（ほとんどのPC）は、タブレットではない
        if (!isTouch) {
            return false;
        }

        // 2. AppleのiPadはUser Agentで非常に確実に判定できるため、まずこれを確認する
        //    'Macintosh'を含み、かつタッチ対応のものは近年のiPadを指す
        if (/iPad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
            return true;
        }

        // 3. その他のAndroidタブレットなどを推測するロジック
        //    画面の「短辺」が特定のサイズ以上かで判断するのが一般的です。
        //    （長辺だとスマホを横向きにした際に誤判定しやすいため）
        const minDimension = Math.min(window.screen.width, window.screen.height);

        // 一般的なタブレットの最小幅の目安として768pxを採用します。
        // この閾値は、ターゲットとするデバイスによって調整可能です。
        return minDimension >= 768;
    }


    static disableScroll() {
        Util.isStopScroll = true;
        window.addEventListener('scroll', Util.preventScroll, {
            passive: false
        });
        window.addEventListener('wheel', Util.preventScroll, {
            passive: false
        });
        window.addEventListener('touchmove', Util.preventScroll, {
            passive: false
        });
    }

    static enableScroll() {
        Util.isStopScroll = false;
        window.removeEventListener('scroll', Util.preventScroll, {
            passive: false
        });
        window.removeEventListener('wheel', Util.preventScroll, {
            passive: false
        });
        window.removeEventListener('touchmove', Util.preventScroll, {
            passive: false
        });
    }

    static preventScroll(e) {
        e.preventDefault();
    }


}

export default Platform;