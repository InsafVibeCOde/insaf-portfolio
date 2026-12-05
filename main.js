const controls = [...document.querySelectorAll('[data-show]')];
const screens = [...document.querySelectorAll('[data-screen]')];
for (const control of controls) {
  control.addEventListener('click', () => {
    for (const button of controls) {
      button.setAttribute('aria-pressed', String(button === control));
    }
    for (const screen of screens) {
      screen.hidden = screen.dataset.screen !== control.dataset.show;
    }
  });
}
