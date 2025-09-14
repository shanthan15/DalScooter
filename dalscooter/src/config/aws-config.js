// AWS Configuration File
// Replace placeholder values with your actual credentials

const awsConfig = {
  // Lex V2 Configuration
  lex: {
    botId: process.env.REACT_APP_LEX_BOT_ID || 'your-bot-id-here',
    botAliasId: process.env.REACT_APP_LEX_BOT_ALIAS_ID || 'your-bot-alias-id-here',
    region: process.env.REACT_APP_AWS_REGION || 'us-east-1',
    localeId: 'en_US',
  },
};

export default awsConfig;