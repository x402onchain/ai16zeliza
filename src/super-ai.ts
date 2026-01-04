/**
 * Super AI System
 * Uses OpenRouter to orchestrate multiple LLMs for consensus-based decision making.
 */

interface SuperAIConfig {
  models: string[];
  consensusThreshold: number;
  openrouterApiKey: string;
  timeout?: number;
}

interface DeliberationRequest {
  context: string;
  options: string[];
  metadata?: Record<string, any>;
}

interface ModelResponse {
  model: string;
  choice: string;
  confidence: number;
  reasoning: string;
}

interface SuperAIDecision {
  consensus: boolean;
  decision: string;
  votes: ModelResponse[];
  agreement: number;
}

export class SuperAI {
  private config: SuperAIConfig;
  private baseUrl = 'https://openrouter.ai/api/v1/chat/completions';

  constructor(config: SuperAIConfig) {
    this.config = {
      timeout: 30000,
      ...config
    };
  }

  async deliberate(request: DeliberationRequest): Promise<SuperAIDecision> {
    const votes: ModelResponse[] = [];
    
    const prompt = this.buildPrompt(request);
    
    const responses = await Promise.all(
      this.config.models.map(model => this.queryModel(model, prompt, request.options))
    );
    
    for (const response of responses) {
      if (response) {
        votes.push(response);
      }
    }
    
    return this.calculateConsensus(votes, request.options);
  }

  private buildPrompt(request: DeliberationRequest): string {
    return `You are part of a Super AI system making a collective decision.

Context: ${request.context}

Available options: ${request.options.join(', ')}

Analyze the situation and respond with:
1. Your choice from the available options
2. Your confidence level (0-1)
3. Brief reasoning

Respond in JSON format:
{
  "choice": "your_choice",
  "confidence": 0.85,
  "reasoning": "brief explanation"
}`;
  }

  private async queryModel(model: string, prompt: string, options: string[]): Promise<ModelResponse | null> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.openrouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://x402agent.tech',
          'X-Title': 'X402 Eliza Super AI'
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 500
        })
      });

      if (!response.ok) {
        console.error(`Model ${model} failed:`, response.status);
        return null;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) return null;
      
      const parsed = JSON.parse(content);
      
      return {
        model,
        choice: parsed.choice,
        confidence: parsed.confidence || 0.5,
        reasoning: parsed.reasoning || ''
      };
    } catch (error) {
      console.error(`Error querying ${model}:`, error);
      return null;
    }
  }

  private calculateConsensus(votes: ModelResponse[], options: string[]): SuperAIDecision {
    if (votes.length === 0) {
      return {
        consensus: false,
        decision: options[0],
        votes: [],
        agreement: 0
      };
    }

    const voteCounts: Record<string, { count: number; totalConfidence: number }> = {};
    
    for (const vote of votes) {
      if (!voteCounts[vote.choice]) {
        voteCounts[vote.choice] = { count: 0, totalConfidence: 0 };
      }
      voteCounts[vote.choice].count++;
      voteCounts[vote.choice].totalConfidence += vote.confidence;
    }

    let topChoice = options[0];
    let topScore = 0;
    
    for (const [choice, data] of Object.entries(voteCounts)) {
      const score = data.count + (data.totalConfidence / votes.length);
      if (score > topScore) {
        topScore = score;
        topChoice = choice;
      }
    }

    const agreement = (voteCounts[topChoice]?.count || 0) / votes.length;
    
    return {
      consensus: agreement >= this.config.consensusThreshold,
      decision: topChoice,
      votes,
      agreement
    };
  }
}

export default SuperAI;
