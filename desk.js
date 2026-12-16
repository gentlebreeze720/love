// 선택한 캐릭터(무음/벡사)에 맞춰 데스크탑 배경을 바꿉니다.
(function () {
  var map = { '무음': 'mu', '벡사': 've' };
  window.setDeskTheme = function (name) {
    var desk = document.querySelector('.desk');
    if (!desk) return;
    desk.classList.remove('mu', 've');
    if (map[name]) desk.classList.add(map[name]);
  };
  var saved = null;
  try { saved = localStorage.getItem('bf-character'); } catch (e) {}
  if (document.querySelector('.desk[data-theme="char"]')) window.setDeskTheme(saved || '벡사');
})();
