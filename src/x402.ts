/**
 * X402 Payment Protocol Handler
 * Handles HTTP 402 Payment Required responses and automates payment flow.
 */

import { Connection, PublicKey, Transaction, SystemProgram, Keypair, sendAndConfirmTransaction } from '@solana/web3.js';

interface X402Config {
  apiKey: string;
  apiUrl?: string;
  wallet: Keypair;
  rpcUrl?: string;
  maxPaymentAmount?: number;
}

interface PaymentRequirement {
  amount: number;
  recipient: string;
  memo?: string;
}

export class X402Handler {
  private config: X402Config;
  private connection: Connection;

  constructor(config: X402Config) {
    this.config = {
      apiUrl: 'https://api.x402agent.tech',
      rpcUrl: 'https://api.mainnet-beta.solana.com',
      maxPaymentAmount: 0.1,
      ...config
    };
    this.connection = new Connection(this.config.rpcUrl!);
  }

  async fetch(url: string, options?: RequestInit): Promise<Response> {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options?.headers,
        'Authorization': `Bearer ${this.config.apiKey}`
      }
    });

    if (response.status === 402) {
      const canPay = await this.handlePaymentRequired(response);
      if (canPay) {
        return this.fetch(url, options);
      }
    }

    return response;
  }

  private async handlePaymentRequired(response: Response): Promise<boolean> {
    const requirement = this.parsePaymentRequirement(response);
    
    if (!requirement) {
      console.error('Invalid 402 response: missing payment headers');
      return false;
    }

    if (requirement.amount > this.config.maxPaymentAmount!) {
      console.error(`Payment amount ${requirement.amount} exceeds max ${this.config.maxPaymentAmount}`);
      return false;
    }

    try {
      await this.executePayment(requirement);
      return true;
    } catch (error) {
      console.error('Payment failed:', error);
      return false;
    }
  }

  parsePaymentRequirement(response: Response): PaymentRequirement | null {
    const amount = parseFloat(response.headers.get('X-402-Amount') || '0');
    const recipient = response.headers.get('X-402-Recipient');
    const memo = response.headers.get('X-402-Memo') || undefined;

    if (!amount || !recipient) {
      return null;
    }

    return { amount, recipient, memo };
  }

  async executePayment(requirement: PaymentRequirement): Promise<string> {
    const recipientPubkey = new PublicKey(requirement.recipient);
    const lamports = Math.floor(requirement.amount * 1e9);

    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: this.config.wallet.publicKey,
        toPubkey: recipientPubkey,
        lamports
      })
    );

    const signature = await sendAndConfirmTransaction(
      this.connection,
      transaction,
      [this.config.wallet]
    );

    console.log(`Payment executed: ${signature}`);
    
    await this.verifyPayment(requirement, signature);
    
    return signature;
  }

  private async verifyPayment(requirement: PaymentRequirement, signature: string): Promise<void> {
    const response = await fetch(`${this.config.apiUrl}/api/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        payment: {
          amount: requirement.amount,
          recipient: requirement.recipient,
          memo: requirement.memo,
          signature
        }
      })
    });

    if (!response.ok) {
      throw new Error('Payment verification failed');
    }

    console.log('Payment verified successfully');
  }
}

export default X402Handler;
