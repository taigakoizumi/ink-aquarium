import { getLanguage, Modal, Notice, Plugin } from "obsidian";
import { buildAquarium, MAX_TEXT_LENGTH } from "./aquarium.js";
import { drawFish, drawTank } from "./illustration.js";
import { formatMessage, getMessages } from "./messages.js";

class AquariumModal extends Modal {
  constructor(app, aquarium, messages, source, numberFormat, didClose) {
    super(app);
    this.aquarium = aquarium;
    this.messages = messages;
    this.source = source;
    this.numberFormat = numberFormat;
    this.didClose = didClose;
  }

  onOpen() {
    const { contentEl, modalEl, messages, aquarium, numberFormat } = this;
    const number = value => numberFormat.format(value);
    this.setTitle("Ink Aquarium");
    modalEl.addClass("ink-aquarium-modal");
    contentEl.addClass("ink-aquarium");
    contentEl.createEl("p", { cls: "iaq-source", text: this.source });

    const toolbar = contentEl.createDiv("iaq-toolbar");
    toolbar.createEl("p", {
      cls: "iaq-summary",
      text: formatMessage(messages.school, {
        shown: number(aquarium.fish.length),
        distinct: number(aquarium.distinct),
        total: number(aquarium.total),
      }),
    });
    const motion = toolbar.createEl("button", {
      text: messages.pause,
      attr: { type: "button" },
    });

    const tank = contentEl.createDiv({
      cls: "iaq-tank",
      attr: { role: "group", "aria-label": messages.tank },
    });
    const scene = tank.createEl("canvas", { cls: "iaq-scene", attr: { "aria-hidden": "true" } });
    drawTank(scene);
    for (let i = 0; i < 6; i++) {
      tank.createSpan({ cls: `iaq-bubble iaq-bubble-${i}`, attr: { "aria-hidden": "true" } });
    }

    const specimen = contentEl.createDiv({ cls: "iaq-specimen", attr: { "aria-live": "polite" } });
    const swatch = specimen.createEl("canvas", { cls: "iaq-swatch", attr: { "aria-hidden": "true" } });
    const label = specimen.createDiv("iaq-label");
    const word = label.createEl("strong", { cls: "iaq-word", attr: { dir: "auto" } });
    label.createDiv({ cls: "iaq-caption", text: messages.count });
    const count = specimen.createEl("span", { cls: "iaq-count" });
    let selected;

    const buttons = aquarium.fish.map(fish => {
      const name = formatMessage(messages.inspect, { word: fish.label, count: number(fish.count) });
      const button = tank.createEl("button", {
        cls: `iaq-fish iaq-slot-${fish.slot} iaq-size-${fish.size}`,
        attr: { type: "button", "aria-label": name, "aria-pressed": "false", title: name },
      });
      const sprite = button.createEl("canvas", {
        cls: "iaq-fish-sprite",
        attr: { "aria-hidden": "true" },
      });
      drawFish(sprite, fish);
      button.addEventListener("click", () => inspect(fish, button));
      return button;
    });

    function inspect(fish, button) {
      selected?.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      selected = button;
      word.setText(fish.label);
      count.setText(number(fish.count));
      drawFish(swatch, fish);
    }
    inspect(aquarium.fish[0], buttons[0]);

    const reduceMotion = modalEl.win.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      tank.addClass("iaq-still");
      motion.setText(messages.resume);
    };
    const reflectMotion = event => {
      if (event.matches) stop();
    };
    if (reduceMotion.matches) stop();
    reduceMotion.addEventListener("change", reflectMotion);
    this.removeMotionListener = () => reduceMotion.removeEventListener("change", reflectMotion);
    motion.addEventListener("click", () => {
      const paused = !tank.hasClass("iaq-still");
      tank.toggleClass("iaq-still", paused);
      motion.setText(paused ? messages.resume : messages.pause);
    });

    if (aquarium.truncated) {
      contentEl.createEl("p", {
        cls: "iaq-limit",
        text: formatMessage(messages.clipped, { limit: number(MAX_TEXT_LENGTH) }),
      });
    }
  }

  onClose() {
    this.removeMotionListener?.();
    this.contentEl.empty();
    this.didClose();
  }
}

export default class InkAquarium extends Plugin {
  onload() {
    const locale = getLanguage() || "en";
    const messages = getMessages(locale);
    const numberFormat = new Intl.NumberFormat(locale.replaceAll("_", "-"));

    const open = (text, source) => {
      const aquarium = buildAquarium(text);
      if (!aquarium.fish.length) {
        new Notice(messages.empty);
        return;
      }

      this.aquariumModal?.close();
      this.aquariumModal = new AquariumModal(this.app, aquarium, messages, source, numberFormat, () => {
        this.aquariumModal = undefined;
      });
      this.aquariumModal.open();
    };

    this.addCommand({
      id: "open",
      name: messages.open,
      editorCallback: editor => {
        const selection = editor.getSelection();
        open(selection || editor.getValue(), selection ? messages.selection : messages.note);
      },
    });
    this.addCommand({
      id: "demo",
      name: messages.demo,
      callback: () => open(messages.sampleText, messages.sample),
    });
  }

  onunload() {
    this.aquariumModal?.close();
  }
}
