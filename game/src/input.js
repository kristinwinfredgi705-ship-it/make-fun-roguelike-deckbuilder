// Ember Deck - mouse and keyboard input, scaled to the 1280x800 stage.
'use strict';
window.ED = window.ED || {};

ED.input = {
  bind: function (canvas, handlers) {
    const toStage = function (event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (ED.W / rect.width),
        y: (event.clientY - rect.top) * (ED.H / rect.height),
      };
    };
    canvas.addEventListener('mousemove', function (event) {
      const p = toStage(event);
      ED.ui.mouseX = p.x;
      ED.ui.mouseY = p.y;
    });
    canvas.addEventListener('mousedown', function (event) {
      ED.audio.ensure();
      const p = toStage(event);
      handlers.click(p.x, p.y);
    });
    canvas.addEventListener('touchstart', function (event) {
      ED.audio.ensure();
      const touch = event.touches[0];
      const p = toStage(touch);
      ED.ui.mouseX = p.x;
      ED.ui.mouseY = p.y;
      handlers.click(p.x, p.y);
      event.preventDefault();
    }, { passive: false });
    window.addEventListener('keydown', function (event) {
      ED.audio.ensure();
      handlers.key(event.key);
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(event.key) >= 0) {
        event.preventDefault();
      }
    });
  },
};
