interface ApiKeyConfig {
  key: string;
  name?: string;
  isActive: boolean;
  lastUsed?: Date;
  errorCount: number;
  maxErrors: number;
}

interface LoadBalancerOptions {
  maxRetries?: number;
  retryDelay?: number;
  errorThreshold?: number;
}

export class ApiKeyLoadBalancer {
  private apiKeys: ApiKeyConfig[];
  private currentIndex: number = 0;
  private options: Required<LoadBalancerOptions>;

  constructor(
    apiKeys: string[],
    options: LoadBalancerOptions = {}
  ) {
    this.options = {
      maxRetries: options.maxRetries ?? 3,
      retryDelay: options.retryDelay ?? 1000,
      errorThreshold: options.errorThreshold ?? 5,
    };

    this.apiKeys = apiKeys.map((key, index) => ({
      key,
      name: `API_KEY_${index + 1}`,
      isActive: true,
      errorCount: 0,
      maxErrors: this.options.errorThreshold,
    }));
  }

  /**
   * Get the next available API key using round-robin
   */
  private getNextKey(): ApiKeyConfig | null {
    const activeKeys = this.apiKeys.filter(key => key.isActive);
    
    if (activeKeys.length === 0) {
      return null;
    }

    const key = activeKeys[this.currentIndex % activeKeys.length];
    this.currentIndex = (this.currentIndex + 1) % activeKeys.length;
    
    return key;
  }

  /**
   * Mark a key as failed and potentially deactivate it
   */
  private markKeyFailed(keyConfig: ApiKeyConfig): void {
    keyConfig.errorCount++;
    keyConfig.lastUsed = new Date();

    if (keyConfig.errorCount >= keyConfig.maxErrors) {
      keyConfig.isActive = false;
    }
  }

  /**
   * Mark a key as successful (reset error count)
   */
  private markKeySuccess(keyConfig: ApiKeyConfig): void {
    keyConfig.errorCount = 0;
    keyConfig.lastUsed = new Date();
  }

  /**
   * Reactivate all keys (useful for periodic reset)
   */
  public reactivateAllKeys(): void {
    this.apiKeys.forEach(key => {
      key.isActive = true;
      key.errorCount = 0;
    });
  }

  /**
   * Get status of all API keys
   */
  public getStatus(): Array<{
    name: string;
    isActive: boolean;
    errorCount: number;
    lastUsed?: Date;
  }> {
    return this.apiKeys.map(key => ({
      name: key.name!,
      isActive: key.isActive,
      errorCount: key.errorCount,
      lastUsed: key.lastUsed,
    }));
  }

  /**
   * Execute a function with automatic API key rotation and retry logic
   */
  public async executeWithRetry<T>(
    apiCall: (apiKey: string) => Promise<T>
  ): Promise<T> {
    let lastError: Error | null = null;
    let attempts = 0;

    while (attempts < this.options.maxRetries) {
      const keyConfig = this.getNextKey();
      
      if (!keyConfig) {
        throw new Error('No active API keys available');
      }

      try {
        const result = await apiCall(keyConfig.key);
        this.markKeySuccess(keyConfig);
        return result;
      } catch (error) {
        lastError = error as Error;
        this.markKeyFailed(keyConfig);
        attempts++;
        
        console.warn(`API call failed with ${keyConfig.name}: ${error}`);
        
        if (attempts < this.options.maxRetries) {
          await new Promise(resolve => setTimeout(resolve, this.options.retryDelay));
        }
      }
    }

    throw new Error(`All API keys failed after ${this.options.maxRetries} attempts. Last error: ${lastError?.message}`);
  }

  /**
   * Get a single API key (for cases where you need just the key)
   */
  public getApiKey(): string {
    const keyConfig = this.getNextKey();
    if (!keyConfig) {
      throw new Error('No active API keys available');
    }
    return keyConfig.key;
  }
}

/**
 * Create a load balancer instance from environment variables
 * Expects API keys in format: GEMINI_API_KEY_1, GEMINI_API_KEY_2, etc.
 */
export function createGeminiLoadBalancer(options?: LoadBalancerOptions): ApiKeyLoadBalancer {
  const apiKeys: string[] = [];
  let index = 1;

  // Look for numbered API keys
  while (true) {
    const keyName = `GEMINI_API_KEY_${index}`;
    const key = process.env[keyName];
    
    if (key) {
      apiKeys.push(key);
      index++;
    } else {
      break;
    }
  }

  // Fallback to single API key
  if (apiKeys.length === 0) {
    const fallbackKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (fallbackKey) {
      apiKeys.push(fallbackKey);
    }
  }

  if (apiKeys.length === 0) {
    throw new Error('No Gemini API keys found in environment variables');
  }

  return new ApiKeyLoadBalancer(apiKeys, options);
}
