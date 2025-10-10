import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { initializePreloader } from "./preloader";

gsap.registerPlugin(SplitText);

interface AnimationConfig {
  duration: number;
  ease: string;
  [key: string]: any;
}

class BackgroundImageController {
  private bgImgs: NodeListOf<HTMLImageElement>;

  constructor(bgImgs: NodeListOf<HTMLImageElement>) {
    this.bgImgs = bgImgs;
    this.initializeDefaultImage();
  }

  private initializeDefaultImage(): void {
    gsap.set(this.bgImgs[0], { opacity: 1 });
  }

  public showImageAtIndex(index: number): void {
    this.fadeOutAllImages();
    this.fadeInImageAtIndex(index + 1);
  }

  public resetToDefault(): void {
    this.fadeOutAllImages();
    this.fadeInDefaultImage();
  }

  private fadeOutAllImages(): void {
    gsap.to(this.bgImgs, {
      opacity: 0,
      duration: 0.5,
      ease: "power2.inOut",
      scale: 1,
    });
  }

  private fadeInImageAtIndex(index: number): void {
    if (!this.bgImgs[index]) return;

    gsap.to(this.bgImgs[index], {
      opacity: 1,
      scale: 1.18,
      duration: 0.5,
      ease: "power3.inOut",
    });
  }

  private fadeInDefaultImage(): void {
    gsap.to(this.bgImgs[0], {
      opacity: 1,
      duration: 0.5,
      ease: "power3.inOut",
    });
  }
}

class MenuEventHandler {
  private items: NodeListOf<HTMLElement>;
  private backgroundController: BackgroundImageController;

  constructor(
    items: NodeListOf<HTMLElement>,
    backgroundController: BackgroundImageController
  ) {
    this.items = items;
    this.backgroundController = backgroundController;
    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    this.items.forEach((item: HTMLElement, index: number) => {
      const link = item.querySelector("a");
      if (link) {
        link.style.pointerEvents = "none";
      }

      item.addEventListener("mouseenter", (e: Event) => {
        e.stopPropagation();
        this.handleMouseEnter(index);
      });

      item.addEventListener("mouseleave", (e: Event) => {
        e.stopPropagation();
        this.handleMouseLeave();
      });

      item.addEventListener("mouseover", (e: Event) => {
        e.stopPropagation();
      });
    });
  }

  private handleMouseEnter(index: number): void {
    this.backgroundController.showImageAtIndex(index);
  }

  private handleMouseLeave(): void {
    this.backgroundController.resetToDefault();
  }
}

class MenuAnimationController {
  private menuOverlay: HTMLElement;
  private pageContent: HTMLElement;
  private menuTimeline: gsap.core.Timeline;

  constructor(menuOverlay: HTMLElement, pageContent: HTMLElement) {
    this.menuOverlay = menuOverlay;
    this.pageContent = pageContent;
    this.menuTimeline = this.createMenuTimeline();
  }

  private createMenuTimeline(): gsap.core.Timeline {
    const timeline: gsap.core.Timeline = gsap.timeline({ paused: true });

    timeline
      .to(this.menuOverlay, this.getMenuOverlayAnimation(), 0)
      .to(this.pageContent, this.getPageContentAnimation(), 0)
      .to(".menu-overlay__bg-img img", this.getBackgroundZoomAnimation(), 0)
      .add(() => this.animateMenuLinks(), 0)
      .to(".toggle-line-top", this.getToggleTopAnimation(), 0.2)
      .to(".toggle-line-bottom", this.getToggleBottomAnimation(), 0.2);

    return timeline;
  }

  private getMenuOverlayAnimation(): AnimationConfig {
    return {
      clipPath: "polygon(0% 0%, 100% 0%, 100% 120%, 0% 100%)",
      duration: 0.8,
      ease: "power3.inOut",
      onStart: () => this.setMenuPointerEvents("none"),
      onComplete: () => this.completeMenuOpen(),
    };
  }

  private getPageContentAnimation(): AnimationConfig {
    return {
      yPercent: 20,
      rotation: 18,
      scale: 1.3,
      transformOrigin: "left top",
      duration: 0.8,
      ease: "power3.inOut",
    };
  }

  private getBackgroundZoomAnimation(): AnimationConfig {
    return {
      scale: 1.1,
      duration: 1,
      ease: "power3.inOut",
    };
  }

  private getToggleTopAnimation(): AnimationConfig {
    return {
      transformOrigin: "center",
      y: 4,
      scaleX: 0.8,
      rotation: 45,
      duration: 0.4,
      ease: "back.out(1.5)",
    };
  }

  private getToggleBottomAnimation(): AnimationConfig {
    return {
      transformOrigin: "center",
      y: -4,
      scaleX: 0.8,
      rotation: -45,
      duration: 0.4,
      ease: "back.out(1.5)",
    };
  }

  private setMenuPointerEvents(value: string): void {
    this.menuOverlay.style.pointerEvents = value;
  }

  private completeMenuOpen(): void {
    this.menuOverlay.style.clipPath = "none";
    this.setMenuPointerEvents("auto");
  }

  private animateMenuLinks(): void {
    const linkTexts: NodeListOf<HTMLElement> =
      document.querySelectorAll("[data-text-anim]");

    linkTexts.forEach((el: HTMLElement) => {
      gsap.set(el, { visibility: "visible" });

      const split = new SplitText(el, {
        type: "chars",
        smartWrap: true,
        mask: "chars",
      });

      split.chars.forEach((char: Element) => {
        (char as HTMLElement).style.pointerEvents = "none";
      });

      this.menuTimeline.fromTo(
        split.chars,
        { yPercent: -200 },
        { yPercent: 0, ease: "power2.inOut", duration: 0.5, stagger: 0.01 },
        0.2
      );
    });
  }

  public isMenuOpen(): boolean {
    return this.menuTimeline.progress() === 1;
  }

  public openMenu(): void {
    this.menuTimeline.play();
  }

  public closeMenu(): void {
    this.menuTimeline.reverse();
    this.menuTimeline.eventCallback("onReverseComplete", () => {
      this.setMenuPointerEvents("none");
    });
  }
}

class MenuToggleController {
  private toggleButton: HTMLElement;
  private animationController: MenuAnimationController;

  constructor(
    toggleButton: HTMLElement,
    animationController: MenuAnimationController
  ) {
    this.toggleButton = toggleButton;
    this.animationController = animationController;
    this.attachEventListener();
  }

  private attachEventListener(): void {
    this.toggleButton.addEventListener("click", () => this.handleToggle());
  }

  private handleToggle(): void {
    if (this.animationController.isMenuOpen()) {
      this.animationController.closeMenu();
      return;
    }

    this.animationController.openMenu();
  }
}

class HeroTextAnimationController {
  private heroText: NodeListOf<HTMLElement>;
  private heroSubtitle: HTMLElement | null;
  private heroButtons: HTMLElement | null;

  constructor() {
    this.heroText = document.querySelectorAll(".hidden-text");
    this.heroSubtitle = document.querySelector(".hero__subtitle");
    this.heroButtons = document.querySelector(".hero__buttons");
    this.initializeAnimation();
  }

  private initializeAnimation(): void {
    gsap.set(this.heroText, {
      y: "100%",
      opacity: 0,
    });

    if (this.heroSubtitle) {
      gsap.set(this.heroSubtitle, {
        y: 30,
        opacity: 0,
      });
    }

    if (this.heroButtons) {
      gsap.set(this.heroButtons, {
        y: 30,
        opacity: 0,
      });
    }

    const tl = gsap.timeline({
      delay: 0.5,
    });

    tl.staggerTo(
      this.heroText,
      1.5,
      {
        y: "0%",
        opacity: 1,
        ease: "power4.out",
      },
      0.15
    );

    if (this.heroSubtitle) {
      tl.to(
        this.heroSubtitle,
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
        },
        "-=0.5"
      );
    }

    if (this.heroButtons) {
      tl.to(
        this.heroButtons,
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
        },
        "-=0.3"
      );
    }
  }

  public playAnimation(): void {
    const tl = gsap.timeline();

    tl.staggerTo(
      this.heroText,
      1.5,
      {
        y: "0%",
        opacity: 1,
        ease: "power4.out",
      },
      0.15
    );

    if (this.heroSubtitle) {
      tl.to(
        this.heroSubtitle,
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
        },
        "-=0.5"
      );
    }

    if (this.heroButtons) {
      tl.to(
        this.heroButtons,
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
        },
        "-=0.3"
      );
    }
  }
}

class VideoController {
  private video: HTMLVideoElement | null;
  private controlButton: HTMLElement | null;
  private isPlaying: boolean = true;

  constructor() {
    this.video = document.querySelector(
      "#background-video"
    ) as HTMLVideoElement;
    this.controlButton = document.querySelector(
      "#video-control-btn"
    ) as HTMLElement;
    this.initializeVideoControl();
  }

  private initializeVideoControl(): void {
    if (!this.video || !this.controlButton) {
      console.warn("Vídeo ou botão de controle não encontrados");
      return;
    }

    this.updateButtonState();

    this.controlButton.addEventListener("click", () => {
      this.toggleVideo();
    });

    this.video.addEventListener("play", () => {
      this.isPlaying = true;
      this.updateButtonState();
    });

    this.video.addEventListener("pause", () => {
      this.isPlaying = false;
      this.updateButtonState();
    });
  }

  private toggleVideo(): void {
    if (!this.video) return;

    if (this.isPlaying) {
      this.pauseVideo();
    } else {
      this.playVideo();
    }
  }

  private playVideo(): void {
    if (!this.video) return;

    try {
      this.video.play();
      this.isPlaying = true;
      this.updateButtonState();
    } catch (error) {
      console.error("Erro ao reproduzir vídeo:", error);
    }
  }

  private pauseVideo(): void {
    if (!this.video) return;

    try {
      this.video.pause();
      this.isPlaying = false;
      this.updateButtonState();
    } catch (error) {
      console.error("Erro ao pausar vídeo:", error);
    }
  }

  private updateButtonState(): void {
    if (!this.controlButton) return;

    this.controlButton.classList.remove("playing", "paused");

    if (this.isPlaying) {
      this.controlButton.classList.add("playing");
      this.controlButton.setAttribute("aria-label", "Pausar vídeo de fundo");
      this.controlButton.setAttribute("title", "Pausar vídeo");
    } else {
      this.controlButton.classList.add("paused");
      this.controlButton.setAttribute(
        "aria-label",
        "Reproduzir vídeo de fundo"
      );
      this.controlButton.setAttribute("title", "Reproduzir vídeo");
    }
  }

  public getVideoState(): boolean {
    return this.isPlaying;
  }
}

class NavigationMenuApp {
  private items!: NodeListOf<HTMLElement>;
  private bgImgs!: NodeListOf<HTMLImageElement>;
  private menuOverlay!: HTMLElement;
  private pageContent!: HTMLElement;
  private toggleButton!: HTMLElement;
  private backgroundController!: BackgroundImageController;
  private menuEventHandler!: MenuEventHandler;
  private animationController!: MenuAnimationController;
  private toggleController!: MenuToggleController;
  private heroTextController!: HeroTextAnimationController;
  private videoController!: VideoController;

  constructor() {
    this.initializeElements();
    this.validateElements();
    this.initializeControllers();
    this.initializeHeroAnimation();
    this.initializeButtonLinks();
    this.initializeVideoControl();
  }

  private initializeElements(): void {
    this.items = document.querySelectorAll(".menu-overlay__main ul li");
    this.bgImgs = document.querySelectorAll(".menu-overlay__bg-img img");
    this.menuOverlay = document.querySelector(".menu-overlay") as HTMLElement;
    this.pageContent = document.querySelector(".page-content") as HTMLElement;
    this.toggleButton = document.querySelector("#menu-toggle") as HTMLElement;
  }

  private validateElements(): boolean {
    const requiredElements: Array<{ element: any; name: string }> = [
      { element: this.items, name: "menu items" },
      { element: this.bgImgs, name: "background images" },
      { element: this.menuOverlay, name: "menu overlay" },
      { element: this.pageContent, name: "page content" },
      { element: this.toggleButton, name: "toggle button" },
    ];

    for (const { element, name } of requiredElements) {
      if (!element || (element.length !== undefined && element.length === 0)) {
        console.error(`Required element not found: ${name}`);
        return false;
      }
    }

    return true;
  }

  private initializeControllers(): void {
    if (!this.validateElements()) {
      return;
    }

    this.backgroundController = new BackgroundImageController(this.bgImgs);
    this.menuEventHandler = new MenuEventHandler(
      this.items,
      this.backgroundController
    );
    this.animationController = new MenuAnimationController(
      this.menuOverlay,
      this.pageContent
    );
    this.toggleController = new MenuToggleController(
      this.toggleButton,
      this.animationController
    );
  }

  private initializeHeroAnimation(): void {
    this.heroTextController = new HeroTextAnimationController();
  }

  private initializeButtonLinks(): void {
    const buttonsWithLinks: NodeListOf<HTMLElement> =
      document.querySelectorAll("[data-link]");

    buttonsWithLinks.forEach((button: HTMLElement) => {
      button.addEventListener("click", (event: Event) => {
        this.handleButtonClick(event, button);
      });
    });
  }

  private handleButtonClick(event: Event, button: HTMLElement): void {
    event.preventDefault();

    const link = button.getAttribute("data-link");

    if (!link) {
      console.warn("Button com data-link encontrado, mas sem URL válida");
      return;
    }

    if (!link.trim()) {
      console.warn("Link vazio encontrado");
      return;
    }

    this.openExternalLink(link);
  }

  private openExternalLink(link: string): void {
    try {
      window.open(link, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Erro ao abrir link:", error);
      this.handleLinkFallback(link);
    }
  }

  private handleLinkFallback(link: string): void {
    try {
      window.location.href = link;
    } catch (fallbackError) {
      console.error("Falha completa ao abrir link:", fallbackError);
    }
  }

  private initializeVideoControl(): void {
    this.videoController = new VideoController();
  }
}

/**
 * Application initialization with preloader
 */
async function initializeApp(): Promise<void> {
  try {
    // Initialize preloader first
    await initializePreloader({
      duration: 5000,
      loadingSteps: [
        { percentage: 15, messageIndex: 0, duration: 1000 },
        { percentage: 35, messageIndex: 1, duration: 1200 },
        { percentage: 60, messageIndex: 2, duration: 1100 },
        { percentage: 85, messageIndex: 3, duration: 900 },
        { percentage: 100, messageIndex: 4, duration: 800 },
      ],
    });

    // Initialize main application after preloader completes
    new NavigationMenuApp();
  } catch (error) {
    console.error("Failed to initialize application:", error);
    // Fallback: initialize app without preloader
    new NavigationMenuApp();
  }
}

document.addEventListener("DOMContentLoaded", (): void => {
  initializeApp();
});
