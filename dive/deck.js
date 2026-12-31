/* The five-button controller and the mask it drives. No drawing here, so it can be tested and later run on a device.
   view: 'off' (dismissed), 'mini' (one line), 'glance' (readings), 'screen' (menu or panel).
   A screen is { id, title, body(), items: [{ label, act }] }, given by screens(id, arg). */
export const MENU = [['health', 'Diver Health'], ['pressure', 'Pressure Intelligence'], ['air', 'Oxygen and Air'], ['environment', 'Environmental Intelligence'], ['marine', 'Marine Identification'], ['navigation', 'Navigation'], ['buddy', 'Dive Buddy'], ['ask', 'Ask REMORA'], ['safety', 'Safety Information']];
export class Deck {
  constructor(screens, changed = () => {}, menu = MENU) { this.menu = menu; this.screens = screens; this.changed = changed; this.view = 'glance'; this.stack = []; this.cursor = 0; this.scroll = 0; }
  get top() { return this.stack.at(-1); }
  show(view) { this.view = view; if (view !== 'screen') this.stack = []; this.changed('view'); }
  open(id, arg) {
    const s = id === 'menu' ? { id, title: 'Dive Mode', items: this.menu.map(([k, label]) => ({ label, act: () => this.open(k) })) } : this.screens(id, arg);
    if (this.top) this.top.at = this.cursor;
    this.stack.push(s); this.view = 'screen'; this.cursor = 0; this.scroll = 0; this.changed('open');
  }
  back() {
    if (this.view === 'screen') { this.stack.pop(); if (this.top) { this.cursor = this.top.at || 0; this.scroll = 0; } else this.view = 'glance'; } else if (this.view === 'glance') this.view = 'mini';
    this.changed('back');
  }
  press(button) {
    if (button === 'dismiss') { if (this.view === 'off') { this.view = this.kept || 'glance'; this.kept = null; } else { this.kept = this.view; this.view = 'off'; } return this.changed('view'); }
    if (this.view === 'off') return; // dismissed stays dismissed
    if (button === 'back') return this.back();
    if (this.view === 'mini') { this.view = 'glance'; return this.changed('view'); }
    if (this.view === 'glance') return button === 'select' ? this.open('menu') : this.changed('none');
    const items = this.top.items || [];
    if (button === 'select') return items[this.cursor]?.act();
    const step = button === 'down' ? 1 : -1;
    if (items.length) this.cursor = (this.cursor + step + items.length) % items.length; else this.scroll = step;
    this.changed('move');
  }
}
