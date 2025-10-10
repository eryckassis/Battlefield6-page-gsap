import { ModernPreloader } from "./ModernPreloader";
import type { PreloaderConfig } from "../types/preloader";

/**
 * Factory for creating and managing preloader instances
 * Implements Factory pattern for better abstraction
 */
export class PreloaderFactory {
  private static instance: ModernPreloader | null = null;

  public static create(config?: Partial<PreloaderConfig>): ModernPreloader {
    if (PreloaderFactory.instance) {
      PreloaderFactory.instance.destroy();
    }

    PreloaderFactory.instance = new ModernPreloader(config);
    return PreloaderFactory.instance;
  }

  public static getInstance(): ModernPreloader | null {
    return PreloaderFactory.instance;
  }

  public static destroy(): void {
    if (PreloaderFactory.instance) {
      PreloaderFactory.instance.destroy();
      PreloaderFactory.instance = null;
    }
  }

  public static async createAndStart(
    config?: Partial<PreloaderConfig>
  ): Promise<ModernPreloader> {
    const preloader = PreloaderFactory.create(config);
    await preloader.start();
    return preloader;
  }
}

/**
 * Utility function for quick preloader initialization
 */
export const initializePreloader = async (
  config?: Partial<PreloaderConfig>
): Promise<void> => {
  try {
    await PreloaderFactory.createAndStart(config);
  } catch (error) {
    console.error("Failed to initialize preloader:", error);
    // Fallback: show main content immediately
    const mainContent = document.querySelector(".container") as HTMLElement;
    if (mainContent) {
      mainContent.classList.add("loaded");
    }
  }
};
