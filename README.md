# AI16Z Eliza - X402 Edition

A community-powered AI agent framework with native X402 payment protocol integration.

## Overview

ai16zeliza is not a generic fork. It's a purpose-built intelligence layer for the X402 protocol, featuring multi-LLM council capabilities via OpenRouter for enhanced decision-making.

**Contract Address (Eliza):** `wUtwjNmjCP9TTTtoc5Xn5h5sZ2cYJm5w2w44b79yr2o`

**Twitter:** [@eliza_meme1](https://x.com/eliza_meme1)

## Features

- **Super AI System**: Uses OpenRouter AI to orchestrate multiple LLMs for consensus-based decisions
- **X402 Native**: Built-in support for HTTP 402 payment flows on Solana
- **Autonomous Commerce**: Handles payment negotiation, transaction signing, and request retry automatically
- **Secure Execution**: Ed25519 cryptographic standards with localized encryption

## Installation

```bash
git clone https://github.com/x402onchain/ai16zeliza
cd ai16zeliza
npm install
```

## Configuration

Create a `.env` file:

```env
# Solana Configuration
SOLANA_RPC=https://api.mainnet-beta.solana.com
AGENT_PRIVATE_KEY=your_private_key

# OpenRouter Configuration (Multi-LLM Council)
OPENROUTER_API_KEY=your_openrouter_key

# X402 API
X402_API_KEY=your_x402_api_key
X402_API_URL=https://api.x402agent.tech
```

## Quick Start

```bash
# Start the autonomous agent loop
npm run start:x402
```

## Super AI System

ai16zeliza uses OpenRouter to query multiple LLMs simultaneously for improved decision-making:

```typescript
import { SuperAI } from './super-ai';

const superAI = new SuperAI({
  models: [
    'anthropic/claude-3-opus',
    'openai/gpt-4-turbo',
    'google/gemini-pro'
  ],
  consensusThreshold: 0.7
});

// Get consensus decision from multiple models
const decision = await superAI.deliberate({
  context: 'Should the agent pay 0.01 SOL for this API call?',
  options: ['approve', 'reject', 'negotiate']
});
```

## X402 Payment Integration

```typescript
import { X402Handler } from './x402';

const handler = new X402Handler({
  apiKey: process.env.X402_API_KEY,
  wallet: agentWallet
});

// Automatically handle 402 responses
const response = await handler.fetch('https://api.example.com/data');
if (response.status === 402) {
  await handler.executePayment(response);
  // Retry request with payment proof
}
```

## Architecture

```
ai16zeliza/
├── src/
│   ├── agent/           # Core agent logic
│   ├── super-ai/        # Super AI multi-LLM system
│   ├── x402/            # Payment protocol handlers
│   ├── wallet/          # Solana wallet management
│   └── plugins/         # Extensible plugin system
├── config/              # Configuration templates
└── examples/            # Usage examples
```

## API Reference

### Agent Class

```typescript
import { ElizaAgent } from 'ai16zeliza';

const agent = new ElizaAgent({
  name: 'MyAgent',
  wallet: walletKeypair,
  superAI: superAIConfig,
  x402: x402Config
});

// Start autonomous loop
await agent.run();
```

### Super AI System

```typescript
// Configure which models participate in decisions
const superAIConfig = {
  models: ['claude-3-opus', 'gpt-4', 'gemini-pro'],
  votingStrategy: 'majority', // or 'weighted', 'unanimous'
  timeout: 30000
};
```

## Links

- **X402 Protocol:** https://x402agent.tech
- **Documentation:** https://x402agent.tech/docs
- **GitHub:** https://github.com/x402onchain/ai16zeliza
- **Twitter:** https://x.com/eliza_meme1

## Support

For questions and support:
- Email: support@x402agent.tech
- Twitter: [@terminagent](https://x.com/terminagent)

## License

MIT
