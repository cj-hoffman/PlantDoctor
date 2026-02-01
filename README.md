# Plant Doctor - Setup Guide

## Environment Setup

### 1. API Key Configuration
The API key is stored in `.env` file for security:

```bash
# Your .env file should contain:
OPENAI_API_KEY=your-openai-api-key-here
```

### 2. Development Setup

#### Automatic Setup (Recommended):
```bash
# Generate config from .env file
node setup-dev.js

# Start local server
python -m http.server 8000
# or
npx serve .

# Open browser to http://localhost:8000
```

#### Manual Setup:
If you prefer not to use the setup script, you can:
1. Open browser console
2. Set API key manually: `setApiKey("your-api-key-here")`

### 3. How It Works
- **`.env`**: Contains your API key (gitignored)
- **`setup-dev.js`**: Reads .env and generates `config-generated.js`
- **`config-generated.js`**: Auto-generated file with API key (don't commit)
- **`script.js`**: Uses `getApiKey()` function to access the key securely

### 4. Production Setup
For production deployment:
- Use a backend service to handle API calls
- Never expose API keys in frontend code
- Use environment variables on the server

### 5. Security Notes
- `.env` is in `.gitignore` and won't be committed
- `config-generated.js` should also be in .gitignore
- API keys should never be exposed in frontend code in production
- Consider using a backend proxy for API calls

### 6. File Structure
```
PlantDoctor/
├── .env                    # Environment variables (gitignored)
├── .gitignore             # Git ignore file
├── setup-dev.js           # Setup script to generate config
├── config-generated.js    # Auto-generated config (gitignored)
├── config.js              # Manual config template
├── index.html             # Main HTML file
├── script.js              # Main JavaScript
├── styles.css             # Styles
└── README.md              # This file
```

### 7. Updating API Key
To update your API key:
1. Edit `.env` file
2. Run `node setup-dev.js` again
3. Refresh your browser

### 8. Troubleshooting
- **API Key not found**: Check that `.env` exists and contains `OPENAI_API_KEY=...`
- **Generated config missing**: Run `node setup-dev.js` to regenerate
- **Browser errors**: Check console for API key setup messages