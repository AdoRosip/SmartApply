export interface ErrorWithHelp {
  title: string;
  message: string;
  actionable: string[];
}

export function getActionableError(error: unknown): ErrorWithHelp {
  const errorMessage = error instanceof Error ? error.message : String(error);
  
  // OpenAI API Key errors
  if (errorMessage.includes('API key') || errorMessage.includes('Incorrect API key')) {
    return {
      title: 'Invalid API Key',
      message: 'Your OpenAI API key is missing or invalid.',
      actionable: [
        'Check that .env.local file exists in the project root',
        'Verify your API key at: https://platform.openai.com/api-keys',
        'Make sure the key starts with "sk-"',
        'Restart the development server after updating the key',
      ],
    };
  }

  // SSL/Certificate errors
  if (errorMessage.includes('certificate') || errorMessage.includes('SELF_SIGNED_CERT')) {
    return {
      title: 'SSL Certificate Error',
      message: 'Your network is blocking the connection to OpenAI.',
      actionable: [
        'Add NODE_TLS_REJECT_UNAUTHORIZED=0 to your .env.local file',
        'Disable SSL scanning in your antivirus/firewall',
        'Try using a different network (mobile hotspot)',
        'Contact your IT department if on corporate network',
      ],
    };
  }

  // Rate limiting
  if (errorMessage.includes('429') || errorMessage.includes('rate limit')) {
    return {
      title: 'Rate Limit Exceeded',
      message: 'You\'ve made too many requests to OpenAI.',
      actionable: [
        'Wait a few minutes before trying again',
        'Check your OpenAI usage at: https://platform.openai.com/usage',
        'Consider upgrading your OpenAI plan for higher limits',
      ],
    };
  }

  // Quota/billing errors
  if (errorMessage.includes('quota') || errorMessage.includes('insufficient_quota') || errorMessage.includes('billing')) {
    return {
      title: 'Billing Issue',
      message: 'Your OpenAI account has no remaining credits.',
      actionable: [
        'Add payment method at: https://platform.openai.com/account/billing',
        'Check your usage at: https://platform.openai.com/usage',
        'Free trial credits may have expired',
      ],
    };
  }

  // Connection/network errors
  if (errorMessage.includes('Connection') || errorMessage.includes('ECONNREFUSED') || errorMessage.includes('network')) {
    return {
      title: 'Connection Error',
      message: 'Unable to reach OpenAI servers.',
      actionable: [
        'Check your internet connection',
        'Try disabling VPN if you\'re using one',
        'Check if OpenAI is down: https://status.openai.com',
        'Restart your development server',
      ],
    };
  }

  // Timeout errors
  if (errorMessage.includes('timeout') || errorMessage.includes('ETIMEDOUT')) {
    return {
      title: 'Request Timeout',
      message: 'The AI took too long to respond.',
      actionable: [
        'Try with a shorter CV or job description',
        'Check your internet connection speed',
        'Wait a moment and try again',
      ],
    };
  }

  // Model errors
  if (errorMessage.includes('model') || errorMessage.includes('does not exist')) {
    return {
      title: 'Model Error',
      message: 'The AI model is not available.',
      actionable: [
        'Check app/api/tailor/route.ts and verify the model name',
        'Ensure your API key has access to the model',
        'Try using "gpt-3.5-turbo" instead',
      ],
    };
  }

  // Generic fallback
  return {
    title: 'Something Went Wrong',
    message: errorMessage,
    actionable: [
      'Check the browser console for more details',
      'Restart the development server',
      'Verify your .env.local configuration',
      'Try again in a few moments',
    ],
  };
}
