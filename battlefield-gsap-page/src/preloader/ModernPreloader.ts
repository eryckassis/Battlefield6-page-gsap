import { gsap } from "gsap";
import type {
  PreloaderElements,
  PreloaderConfig,
  LoadingStep,
  AnimationTimeline,
  PreloaderStateType,
} from "../types/preloader";
import { LoadingPhase, PreloaderState } from "../types/preloader";

/**
 * Modern Preloader with pixel grid animation and progressive loading
 * Follows SOLID principles and Clean Code practices
 */
export class ModernPreloader {
  private readonly elements: PreloaderElements;
  private readonly config: PreloaderConfig;
  private readonly timelines: AnimationTimeline;
  private state: PreloaderStateType = PreloaderState.IDLE;
  private currentStep = 0;

  constructor(config?: Partial<PreloaderConfig>) {
    this.config = this.createConfig(config);
    this.elements = this.initializeElements();
    this.timelines = this.createTimelines();
    this.setupInitialStates();
  }

  public async start(): Promise<void> {
    this.validateCanStart();
    this.setState(PreloaderState.LOADING);

    await this.executeLoadingSequence();

    // Wait a bit more to ensure 100% is visible
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Now execute exit and show content
    await this.executeExitSequence();
    this.showMainContent();
    this.setState(PreloaderState.COMPLETE);
  }

  private validateCanStart(): void {
    if (this.state !== PreloaderState.IDLE) {
      throw new Error(`Cannot start preloader. Current state: ${this.state}`);
    }
  }

  private createConfig(userConfig?: Partial<PreloaderConfig>): PreloaderConfig {
    return {
      duration: 4000,
      loadingSteps: [
        {
          percentage: 20,
          messageIndex: LoadingPhase.INITIALIZING,
          duration: 1200,
        },
        {
          percentage: 40,
          messageIndex: LoadingPhase.DATA_TRANSFER,
          duration: 1400,
        },
        {
          percentage: 65,
          messageIndex: LoadingPhase.COMPILING,
          duration: 1300,
        },
        {
          percentage: 85,
          messageIndex: LoadingPhase.FINALIZING,
          duration: 1100,
        },
        { percentage: 100, messageIndex: LoadingPhase.COMPLETE, duration: 800 },
      ],
      ...userConfig,
    };
  }

  private initializeElements(): PreloaderElements {
    const getElement = (selector: string): HTMLElement => {
      const element = document.querySelector(selector) as HTMLElement;
      if (!element) {
        throw new Error(`Required element not found: ${selector}`);
      }
      return element;
    };

    const getElements = (selector: string): NodeListOf<HTMLElement> => {
      const elements = document.querySelectorAll(
        selector
      ) as NodeListOf<HTMLElement>;
      if (elements.length === 0) {
        throw new Error(`Required elements not found: ${selector}`);
      }
      return elements;
    };

    return {
      container: getElement(".preloader"),
      counter: getElement("#counter"),
      counterOutline: getElement(".counter-outline"),
      progress: getElement(".progress"),
      messages: getElements(".message"),
      pixelRows: getElements(".pixel-row"),
      pixelColumns: getElements(".pixel-column"),
      blocks: getElements(".block"),
      connectorLines: getElements(".connector-line"),
    };
  }

  private createTimelines(): AnimationTimeline {
    return {
      counter: gsap.timeline({ paused: true }),
      progress: gsap.timeline({ paused: true }),
      elements: gsap.timeline({ paused: true }),
      exit: gsap.timeline({ paused: true }),
    };
  }

  private setupInitialStates(): void {
    gsap.set([this.elements.pixelRows, this.elements.pixelColumns], {
      width: "0%",
      height: "0%",
    });

    gsap.set(this.elements.blocks, {
      scale: 0,
      rotation: 0,
    });

    gsap.set(this.elements.connectorLines, {
      scaleX: 0,
    });

    gsap.set(this.elements.progress, {
      width: "0%",
    });

    this.hideAllMessages();
  }

  private async executeLoadingSequence(): Promise<void> {
    this.createPixelGridAnimation();
    this.createBlockAnimations();

    const loadingPromises = this.config.loadingSteps.map((step, index) =>
      this.executeLoadingStep(step, index)
    );

    await Promise.all(loadingPromises);
  }

  private async executeLoadingStep(
    step: LoadingStep,
    index: number
  ): Promise<void> {
    const delay = index * (step.duration / this.config.loadingSteps.length);
    const isLastStep = step.percentage === 100;

    return new Promise<void>((resolve) => {
      gsap.delayedCall(delay / 1000, () => {
        this.updateCounter(step.percentage);
        this.updateProgress(step.percentage);
        this.updateMessage(step.messageIndex);
        this.animateConnectorLine(index);
        this.animateBlock(index);

        // Give extra time for the 100% to be visible
        const stepDuration = isLastStep ? step.duration + 200 : step.duration;
        gsap.delayedCall(stepDuration / 1000, resolve);
      });
    });
  }

  private createPixelGridAnimation(): void {
    this.timelines.elements
      .to(this.elements.pixelRows, {
        width: "100%",
        duration: 5,
        ease: "power2.out",
        stagger: 0.1,
      })
      .to(
        this.elements.pixelColumns,
        {
          height: "100%",
          duration: 5,
          ease: "power2.out",
          stagger: 0.1,
        },
        "-=1"
      );

    this.timelines.elements.play();
  }

  private createBlockAnimations(): void {
    gsap.delayedCall(0.5, () => {
      this.elements.blocks.forEach((block, index) => {
        gsap.to(block, {
          scale: 1,
          duration: 5,
          ease: "back.out(1.7)",
          delay: index * 0.15,
        });
      });
    });
  }

  private updateCounter(percentage: number): void {
    gsap.to([this.elements.counter, this.elements.counterOutline], {
      textContent: percentage,
      duration: 5,
      ease: "power1.out",
      snap: { textContent: 1 },
      onUpdate: function () {
        const value = Math.round(this.targets()[0].textContent as any);
        this.targets().forEach((target: any) => {
          target.textContent = value;
        });
      },
    });
  }

  private updateProgress(percentage: number): void {
    gsap.to(this.elements.progress, {
      width: `${percentage}%`,
      duration: 5,
      ease: "power2.out",
    });
  }

  private updateMessage(messageIndex: number): void {
    this.hideAllMessages();

    const targetMessage = this.elements.messages[messageIndex];
    if (!targetMessage) return;

    targetMessage.classList.add("active");

    gsap.fromTo(
      targetMessage,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
    );
  }

  private animateConnectorLine(index: number): void {
    const line = this.elements.connectorLines[index];
    if (!line) return;

    gsap.to(line, {
      scaleX: 1,
      duration: 5,
      ease: "power2.out",
      delay: 0.2,
    });
  }

  private animateBlock(index: number): void {
    const block = this.elements.blocks[index];
    if (!block) return;

    gsap.to(block, {
      rotation: 360,
      duration: 5,
      ease: "power2.inOut",
      delay: 0.3,
    });
  }

  private hideAllMessages(): void {
    this.elements.messages.forEach((message) => {
      message.classList.remove("active");
    });
  }

  private async executeExitSequence(): Promise<void> {
    return new Promise<void>((resolve) => {
      this.timelines.exit
        .to(this.elements.container, {
          scale: 0.95,
          duration: 5,
          ease: "power2.inOut",
        })
        .to(
          this.elements.container,
          {
            opacity: 0,
            duration: 0.4,
            ease: "power2.inOut",
          },
          "-=0.1"
        )
        .to(this.elements.container, {
          display: "none",
          duration: 0,
          onComplete: resolve,
        });

      this.timelines.exit.play();
    });
  }

  private showMainContent(): void {
    const mainContent = document.querySelector(".container") as HTMLElement;
    if (!mainContent) return;

    // Show main content with smooth animation
    mainContent.classList.add("loaded");

    gsap.fromTo(
      mainContent,
      { opacity: 0, scale: 1.05 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "power2.out",
        delay: 1,
      }
    );
  }

  private setState(newState: PreloaderStateType): void {
    this.state = newState;
  }

  public getCurrentState(): PreloaderStateType {
    return this.state;
  }

  public destroy(): void {
    Object.values(this.timelines).forEach((timeline) => {
      timeline.kill();
    });

    gsap.killTweensOf([
      this.elements.counter,
      this.elements.counterOutline,
      this.elements.progress,
      this.elements.messages,
      this.elements.pixelRows,
      this.elements.pixelColumns,
      this.elements.blocks,
      this.elements.connectorLines,
      this.elements.container,
    ]);

    this.setState(PreloaderState.HIDDEN);
  }
}
