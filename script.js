"use strict";

function openDialog(dialog) {
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) document.body.classList.remove("dialog-open");
  });
});

const nameLink = document.querySelector(".name-link");
const nameDialog = document.querySelector("#name-story");

if (nameLink && typeof nameDialog?.showModal === "function") {
  nameDialog.classList.add("is-modal");
  nameLink.setAttribute("aria-haspopup", "dialog");
  const showStory = () => {
    openDialog(nameDialog);
    nameDialog.querySelector(".name-story-text").scrollTop = 0;
  };
  nameLink.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showStory();
  });

  // Handle direct links from the previous inline version without jumping down the page.
  const openLinkedStory = () => {
    if (location.hash !== nameLink.hash && location.hash !== "#about-my-name") return;
    history.replaceState(history.state, "", location.href.split("#")[0]);
    showStory();
  };
  window.addEventListener("hashchange", openLinkedStory);
  openLinkedStory();
}

// Progressive enhancement: the figures are ordinary image links without JS.
const figureDialog = document.querySelector(".figure-dialog");
const enlargedFigure = document.querySelector("#enlarged-figure");
const figureCaption = document.querySelector("#figure-caption");
const figureViewport = document.querySelector("#figure-viewport");
const figureOriginal = document.querySelector("#figure-original");
const zoomButton = document.querySelector(".dialog-zoom");

if (figureDialog && typeof figureDialog.showModal === "function") {
  const setZoom = (zoomed) => {
    if (zoomed) {
      const fittedWidth = enlargedFigure.getBoundingClientRect().width;
      enlargedFigure.style.width = `${Math.max(enlargedFigure.naturalWidth, Math.round(fittedWidth * 2))}px`;
    } else {
      enlargedFigure.style.removeProperty("width");
    }
    figureDialog.classList.toggle("is-zoomed", zoomed);
    zoomButton.setAttribute("aria-pressed", String(zoomed));
    zoomButton.textContent = zoomed ? "Fit to screen" : "Zoom in";
    figureViewport.scrollTop = 0;
    figureViewport.scrollLeft = 0;
  };

  document.querySelectorAll("a[data-figure]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const thumbnail = link.querySelector("img");
      enlargedFigure.src = link.href;
      enlargedFigure.alt = link.dataset.figureAlt || thumbnail?.alt || link.dataset.caption || "Research figure";
      figureCaption.textContent = link.dataset.caption;
      figureOriginal.href = link.href;
      setZoom(false);
      openDialog(figureDialog);
    });
  });
  zoomButton.addEventListener("click", () => {
    setZoom(!figureDialog.classList.contains("is-zoomed"));
  });
  figureDialog.addEventListener("close", () => setZoom(false));
}
