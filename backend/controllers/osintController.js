const dns = require('dns').promises;
const { getDnsRecords } = require('../services/dnsService');
const { getWhoisData } = require('../services/whoisService');
const { getSubdomains } = require('../services/subdomainService');
const { detectTechnology } = require('../services/techDetector');
const ScanResult = require('../models/ScanResult');

const getOsintData = async (req, res) => {
    const { domain } = req.params;
    try {
        // Resolve IP
        let ip = 'Unknown';
        try {
            const addresses = await dns.resolve4(domain);
            ip = addresses[0] || 'Unknown';
        } catch (_) { }

        // WHOIS
        const whois = await getWhoisData(domain);

        // DNS Records
        const dnsRecords = await getDnsRecords(domain);

        // Subdomains
        const subdomains = await getSubdomains(domain);

        // Technologies
        const protocol = domain.includes('://') ? '' : 'http://';
        const techs = await detectTechnology(`${protocol}${domain}`).catch(() => []);
        const technologies = Array.isArray(techs)
            ? techs.map(t => (typeof t === 'object' ? t.name || t.raw : t)).filter(Boolean)
            : [];

        return res.json({
            domain,
            ip,
            registrar: whois?.registrar || 'Unknown',
            expiryDate: whois?.expiry || 'Unknown',
            domainStatus: whois?.status || 'Unknown',
            dnsRecords,
            subdomains: subdomains || [],
            technologies,
            scannedAt: new Date().toISOString()
        });
    } catch (error) {
        console.error('OSINT Controller Error:', error);
        res.status(500).json({ message: 'OSINT analysis failed', error: error.message });
    }
};

// Get OSINT from latest stored scan for a domain
const getStoredOsint = async (req, res) => {
    const { domain } = req.params;
    try {
        const scan = await ScanResult.findOne({ target: domain, status: 'Completed' })
            .sort({ createdAt: -1 });

        if (!scan) {
            return res.status(404).json({ message: 'No stored scan for this domain. Run a mission first.' });
        }

        const r = scan.results || {};
        const techs = Array.isArray(r.technologies)
            ? r.technologies.map(t => typeof t === 'object' ? t.name || t.raw : t).filter(Boolean)
            : [];

        return res.json({
            domain,
            ip: (r.dnsRecords?.A || [])[0] || 'Unknown',
            registrar: r.whoisData?.registrar || 'Unknown',
            expiryDate: r.whoisData?.expiry || 'Unknown',
            domainStatus: r.whoisData?.status || 'Unknown',
            dnsRecords: r.dnsRecords || {},
            subdomains: r.subdomains || [],
            technologies: techs,
            riskScore: scan.riskScore,
            scannedAt: scan.createdAt
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve stored OSINT', error: error.message });
    }
};

module.exports = { getOsintData, getStoredOsint };
