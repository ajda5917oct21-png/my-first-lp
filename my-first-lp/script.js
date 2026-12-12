/* =========================================================
   自己紹介ページ — script.js
   ========================================================= */
(() => {
  'use strict';

  // フッターに今の年を表示する
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ヒーローのコマンドを 1 文字ずつ表示する（タイプ風）
  const typing = document.getElementById('typing');
  if (typing) {
    const text = typing.dataset.text;
    let i = 0;
    typing.textContent = '';

    const timer = setInterval(() => {
      typing.textContent += text[i];
      i += 1;
      // すべて表示したら止める
      if (i >= text.length) clearInterval(timer);
    }, 150);
  }
})();
