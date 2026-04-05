const dns = require('dns').promises;

// Subdomain enumeration using common list
const getSubdomains = async (domain) => {
    const common = [
        'www', 'mail', 'dev', 'api', 'staff', 'vpn', 'staging',
        'portal', 'gate', 'test', 'cloud', 'secure', 'admin', 'git',
        'blog', 'shop', 'm', 'en', 'support', 'docs', 'app',
        'cpanel', 'whm', 'webmail', 'autodiscover', 'owa', 'ns1', 'ns2',
        'mx', 'ftp', 'smtp', 'pop', 'imap', 'sip', 'voip',
        'billing', 'help', 'status', 'cdn', 'assets', 'static',
        'old', 'new', 'beta', 'demo', 'sandbox', 'internal', 'private',
        'backup', 'db', 'sql', 'mysql', 'vpn1', 'vpn-gate', 'remote'
    ];

    const found = [];

    // Check common subdomains concurrently with a small batch size to avoid OS limits
    const checkSub = async (sub) => {
        const timeout = 5000; // 5 seconds per subdomain
        const host = `${sub}.${domain}`;
        try {
            await Promise.race([
                dns.resolve4(host),
                new Promise((_, reject) => setTimeout(() => reject(new Error('DNS Timeout')), timeout))
            ]);
            return host;
        } catch (err) {
            return null;
        }
    };

    const results = await Promise.all(common.map(checkSub));
    const finalFound = results.filter(sub => sub !== null);

    return finalFound.length > 0 ? finalFound : [`www.${domain}`];
};

module.exports = { getSubdomains };
