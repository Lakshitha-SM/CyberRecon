const axios = require('axios');

const scanHeaders = async (url) => {
    try {
        const response = await axios.get(url, { timeout: 5000 });
        const headers = response.headers;
        const protocol = response.config.url.startsWith('https') ? 'https' : 'http';

        const analysis = {
            protocol,
            https: protocol === 'https',
            csp: !!headers['content-security-policy'],
            hsts: !!headers['strict-transport-security'],
            xFrame: !!headers['x-frame-options'],
            xss: !!headers['x-xss-protection'],
            securityLevel: 0
        };

        if (analysis.https) analysis.securityLevel += 20;
        if (analysis.csp) analysis.securityLevel += 20;
        if (analysis.hsts) analysis.securityLevel += 20;
        if (analysis.xFrame) analysis.securityLevel += 20;
        if (analysis.xss) analysis.securityLevel += 20;

        return analysis;
    } catch (error) {
        return { error: error.message, https: false };
    }
};

module.exports = { scanHeaders };
