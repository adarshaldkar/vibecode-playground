import { useState, useEffect, useCallback } from 'react';
import { WebContainer } from '@webcontainer/api';
import { TemplateFolder } from '@/features/playground/libs/path-to-json';

interface UseWebContainerProps {
  templateData: TemplateFolder;
}

interface UseWebContainerReturn {
  serverUrl: string | null;
  isLoading: boolean;
  error: string | null;
  instance: WebContainer | null;
  bootTimeMs: number | null;          // ✨ NEW: boot time in ms
  writeFileSync: (path: string, content: string) => Promise<void>;
  destroy: () => void;
}

// Singleton promise to ensure WebContainer boots only once
let webContainerPromise: Promise<WebContainer> | null = null;

export const useWebContainer = ({ templateData }: UseWebContainerProps): UseWebContainerReturn => {
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [instance, setInstance] = useState<WebContainer | null>(null);
  const [bootTimeMs, setBootTimeMs] = useState<number | null>(null); // ✨ NEW

  useEffect(() => {
    let mounted = true;

    async function initializeWebContainer() {
      const startTime = performance.now(); // ✨ Start timer

      try {
        // Use the singleton promise
        if (!webContainerPromise) {
          webContainerPromise = WebContainer.boot();
        }
        const webcontainerInstance = await webContainerPromise;
        
        if (!mounted) return;

        const elapsed = Math.round(performance.now() - startTime); // ✨ Calculate boot time
        console.log(`⚡ WebContainer booted in ${elapsed}ms`);
        
        setInstance(webcontainerInstance);
        setBootTimeMs(elapsed); // ✨ Store boot time
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to initialize WebContainer:', err);
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to initialize WebContainer');
          setIsLoading(false);
        }
      }
    }

    initializeWebContainer();

    return () => {
      mounted = false;
      // Do not teardown the global instance on unmount
    };
  }, []);

  const writeFileSync = useCallback(async (path: string, content: string): Promise<void> => {
    if (!instance) {
      throw new Error('WebContainer instance is not available');
    }

    try {
      // Ensure the folder structure exists
      const pathParts = path.split('/');
      const folderPath = pathParts.slice(0, -1).join('/'); // Extract folder path

      if (folderPath) {
        await instance.fs.mkdir(folderPath, { recursive: true }); // Create folder structure recursively
      }

      // Write the file
      await instance.fs.writeFile(path, content);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to write file';
      console.error(`Failed to write file at ${path}:`, err);
      throw new Error(`Failed to write file at ${path}: ${errorMessage}`);
    }
  }, [instance]);

  const destroy = useCallback(() => {
    // We don't actually teardown the instance because it's a singleton
    // just reset local state
    setInstance(null);
    setServerUrl(null);
  }, []);

  return { serverUrl, isLoading, error, instance, bootTimeMs, writeFileSync, destroy };
};