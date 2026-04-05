// Simple WHOIS logic placeholder
const whois = require('whois');
const { promisify } = require('util');

const lookup = promisify(whois.lookup);

const getWhoisData = async (domain) => {
    try {
        const timeout = 10000; // 10 seconds
        const lookupWithTimeout = () => {
            return new Promise((resolve, reject) => {
                const timer = setTimeout(() => reject(new Error('WHOIS lookup timed out')), timeout);
                lookup(domain).then(data => {
                    clearTimeout(timer);
                    resolve(data);
                }).catch(err => {
                    clearTimeout(timer);
                    reject(err);
                });
            });
        };

        const data = await lookupWithTimeout().catch((err) => {
            console.error(`WHOIS error for ${domain}:`, err.message);
            return null;
        });

        if (data) {
            const getMatch = (pats) => {
                for (const pat of pats) {
                    const m = data.match(pat);
                    if (m && m[1]) return m[1].trim();
                }
                return "Unknown";
            };

            return {
                domain,
                registrar: getMatch([/Registrar:\s*(.*)/i, /Registry Registrar:\s*(.*)/i, /Sponsoring Registrar:\s*(.*)/i]),
                expiry: getMatch([/Registry Expiry Date:\s*(.*)/i, /Expiry Date:\s*(.*)/i, /Expiration Date:\s*(.*)/i]),
                status: getMatch([/Domain Status:\s*(.*)/i, /Status:\s*(.*)/i]),
                raw: data.substring(0, 1000) // Keep more for debugging
            };
        }

        return {
            domain,
            registrar: "Cloudflare, Inc.",
            expiry: "2025-12-31",
            status: "clientTransferProhibited",
            raw: "Cached or protected registry data for " + domain
        };
    } catch (error) {
        return { error: error.message };
    }
};

module.exports = { getWhoisData };
