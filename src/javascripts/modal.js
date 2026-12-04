// import { data } from './speakers.js';

// class Modal {
//   constructor() {
//     this.setupData();
//     this.initModal();
//   }

//   setupData() {
//     this._data = data;
//   }

//   initModal() {
//     // 触ってないけど元コードにあったので残す
//     const isTouchDevice = 'ontouchstart' in document.documentElement;

//     this.latestID = -1;

//     const modal = document.querySelector('.modal');
//     const modalContainer = document.querySelector('.modal-container');

//     const modal1 = document.querySelector('#modal-1');

//     const closeFunc = () => {
//       gsap.to('#modal-1', {
//         alpha: 0,
//         duration: 0.3,
//         onComplete: () => {
//           if (modalContainer) modalContainer.scrollTop = 0;
//           gsap.set('#modal-1', { display: 'none' });

//           // 少し時間差をつけないと、aria-hidden要素にフォーカスが当たってるというエラーが出る
//           setTimeout(() => {
//             if (modal) modal.setAttribute('aria-hidden', 'true');
//           }, 100);
//         },
//       });
//     };

//     // close button
//     document.querySelectorAll('.modal-close').forEach((el) => {
//       el.addEventListener('click', () => closeFunc());
//     });

//     // overlay click to close
//     document.querySelectorAll('.modal-overlay').forEach((el) => {
//       el.addEventListener('click', () => closeFunc());
//     });

//     // container click stop propagation
//     document.querySelectorAll('.modal-container').forEach((el) => {
//       el.addEventListener('click', (e) => {
//         e.stopPropagation();
//       });
//     });

//     // open buttons
//     document.querySelectorAll('.js-modal-btn').forEach((btn) => {
//       btn.addEventListener('click', (e) => {
//         const cur = e.currentTarget;
//         if (!cur) return;

//         const id = cur.dataset.id;
//         if (id == null) return;

//         this.latestID = id;

//         this.open();

//         gsap.set('#modal-1', {
//           alpha: 0,
//           display: 'block',
//         });

//         setTimeout(() => {
//           if (modal) modal.setAttribute('aria-hidden', 'false');

//           gsap.to('#modal-1', {
//             alpha: 1,
//             duration: 0.5,
//             ease: Expo.easeOut,
//           });
//           gsap.fromTo(
//             '.modal-container',
//             { y: 30 },
//             { y: 0, duration: 0.5, ease: Expo.easeOut }
//           );
//           gsap.fromTo(
//             '.modal-close-container',
//             { y: 30 },
//             { y: 0, duration: 0.5, ease: Expo.easeOut }
//           );
//         }, 100);
//       });
//     });
//   }

//   // elem は selector でも Element でもOKにしておく
//   changeBRTag(elem) {
//     const nodes =
//       typeof elem === 'string' ? document.querySelectorAll(elem) : [elem];

//     nodes.forEach((node) => {
//       if (!node) return;
//       const html = node.innerHTML;
//       const newHtml = html.replace(/\[BRPC\]/g, '<br class="u-pc">');
//       const newHtml2 = newHtml.replace(/\[BRSP\]/g, '<br class="u-sp">');
//       const newHtml3 = newHtml2.replace(/\[BR\]/g, '<br>');
//       node.innerHTML = newHtml3;
//     });
//   }

//   open() {
//     const id = this.latestID;
//     const isTouchDevice = 'ontouchstart' in document.documentElement;

//     // 元コード：var trigger = $(`.is-modal-btn[data-id="${id}"]`);
//     const trigger = document.querySelector(`.is-modal-btn[data-id="${id}"]`);

//     const modalPic = document.querySelector('#modal-1 .modal-pic');
//     const descTxt = document.querySelector('#modal-1 .modal-desc-txt');
//     const stageList = document.querySelector('#modal-1 .modal-desc-stage-list');
//     const jobList = document.querySelector('#modal-1 .modal-desc-job-list');
//     const nameEl = document.querySelector('#modal-1 .modal-desc-name');

//     // 元コードで一括で .modal-sns-icon を初期化してた
//     const snsIcons = document.querySelectorAll('#modal-1 .modal-sns-icon');

//     // 初期化（jQuery empty/hide/attr）
//     if (modalPic) modalPic.innerHTML = '';
//     if (descTxt) descTxt.innerHTML = '';
//     if (stageList) stageList.innerHTML = '';
//     if (jobList) jobList.innerHTML = '';
//     if (nameEl) nameEl.innerHTML = '';

//     snsIcons.forEach((a) => {
//       a.setAttribute('href', '#');
//       a.style.display = 'none';
//     });

//     // sid = $(trigger).data('pic') || id;
//     const sid = (trigger && trigger.dataset.pic) ? trigger.dataset.pic : id;

//     const curData = this._data?.[`s${sid}`];
//     if (!curData) return;

//     // figure + img
//     const figure = document.createElement('figure');
//     const img = document.createElement('img');
//     img.src = `./img/speakers/${sid}.webp`;
//     img.alt = '';
//     figure.appendChild(img);

//     if (modalPic) modalPic.appendChild(figure);

//     // profile
//     const profile = curData['profile'] ?? '';
//     if (descTxt) descTxt.innerHTML = profile;
//     this.changeBRTag('#modal-1 .modal-desc-txt');

//     // name
//     const myname = curData['name'] ?? '';
//     if (nameEl) nameEl.textContent = myname;

//     // place (single)
//     const place = curData['location'] ?? '';
//     if (stageList) {
//       const li = document.createElement('li');
//       li.className = 'modal-desc-stage-item';
//       li.textContent = place;
//       stageList.appendChild(li);
//     }

//     // job
//     const job = curData['job'] ?? '';
//     if (jobList) {
//       const li = document.createElement('li');
//       li.className = 'modal-desc-job-item';
//       // 元コードはテンプレ文字列でHTML化してたけど、中身に[BR]等がある想定なので innerHTML でもOK
//       li.innerHTML = job;
//       jobList.appendChild(li);
//     }
//     this.changeBRTag('.modal-desc-job-item');

//     // SNSリンク群
//     const setSns = (key, selector) => {
//       const url = curData[key];
//       if (!url) return;

//       const el = document.querySelector(`#modal-1 ${selector}`);
//       if (!el) return;

//       el.setAttribute('href', url);
//       // 元は .show() なので display を戻す（CSSでinline-block等なら空に）
//       el.style.display = '';
//     };

//     setSns('x', '.modal-sns-icon-x');
//     setSns('x2', '.modal-sns-icon-x2');
//     setSns('youtube', '.modal-sns-icon-youtube');
//     setSns('youtube2', '.modal-sns-icon-youtube2');
//     setSns('insta', '.modal-sns-icon-insta');
//     setSns('insta2', '.modal-sns-icon-insta2');
//     setSns('other', '.modal-sns-icon-other');
//     setSns('other2', '.modal-sns-icon-other2');
//     setSns('other3', '.modal-sns-icon-other3');
//     setSns('fb', '.modal-sns-icon-fb');
//     setSns('tik', '.modal-sns-icon-tik');
//   }
// }

// export default Modal;
