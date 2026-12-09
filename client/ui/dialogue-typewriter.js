/* Hiện từng cụm ký tự, giữ dấu tiếng Việt và kích thước đầy đủ của lời thoại. */
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null;

export function createDialogueTyper({ isReduced = () => false, schedule = setTimeout, unschedule = clearTimeout } = {}) {
  let active = null;

  function stop(complete = false) {
    if (!active) return false;
    const task = active;
    active = null;
    unschedule(task.timer);
    task.element.textContent = task.text;
    if (complete) task.onDone?.();
    return true;
  }

  function start(element, value, onDone) {
    stop();
    if (!element) return;
    const text = String(value ?? '');
    if (!text || isReduced()) {
      element.textContent = text;
      onDone?.();
      return;
    }
    const letters = segmenter ? [...segmenter.segment(text)].map(part => part.segment) : Array.from(text);
    const layout = element.ownerDocument.createElement('span');
    layout.className = 'hu-typewriter-layout';
    layout.textContent = text;
    const ink = element.ownerDocument.createElement('span');
    ink.className = 'hu-typewriter-ink';
    ink.setAttribute('aria-hidden', 'true');
    const wrapper = element.ownerDocument.createElement('span');
    wrapper.className = 'hu-typewriter';
    wrapper.append(layout, ink);
    element.replaceChildren(wrapper);
    const task = active = { element, text, onDone, timer: null, index: 0, visible: '' };
    const step = () => {
      if (active !== task) return;
      if (!element.isConnected) { stop(); return; }
      if (isReduced()) { stop(true); return; }
      const letter = letters[task.index++];
      task.visible += letter;
      ink.textContent = task.visible;
      if (task.index >= letters.length) { stop(true); return; }
      const delay = /[.!?…]/u.test(letter) ? 150 : /[,;:]/u.test(letter) ? 70 : /\s/u.test(letter) ? 12 : 22;
      task.timer = schedule(step, delay);
    };
    step();
  }

  return { start, finish: () => stop(true), cancel: () => stop(), get typing() { return !!active; } };
}
