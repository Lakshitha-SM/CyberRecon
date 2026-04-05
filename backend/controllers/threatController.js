const dns = require('dns').promises;
const ScanResult = require('../models/ScanResult');

// Simulated CVE database keyed by service/tech
const CVE_DB = [
    { cve: 'CVE-2021-44228', severity: 'CRITICAL', title: 'Log4Shell RCE', affects: 'Apache Log4j' },
    { cve: 'CVE-2022-22965', severity: 'HIGH', title: 'Spring4Shell RCE', affects: 'Spring Framework' },
    { cve: 'CVE-2021-26855', severity: 'HIGH', title: 'ProxyLogon SSRF', affects: 'Microsoft Exchange' },
    { cve: 'CVE-2023-23397', severity: 'HIGH', title: 'Outlook Privilege Escalation', affects: 'Microsoft Outlook' },
    { cve: 'CVE-2022-1388', severity: 'CRITICAL', title: 'F5 BIG-IP Auth Bypass', affects: 'F5 BIG-IP' },
    { cve: 'CVE-2023-44487', severity: 'HIGH', title: 'HTTP/2 Rapid Reset DDoS', affects: 'Nginx/Apache' },
    { cve: 'CVE-2021-21985', severity: 'HIGH', title: 'vCenter RCE', affects: 'VMware vCenter' },
    { cve: 'CVE-2020-1472', severity: 'CRITICAL', title: 'Zerologon', affects: 'Windows Netlogon' },
];

// Deterministic threat scoring from domain char codes
const seedScore = (domain) => {
    const sum = domain.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return sum % 100;
};

const getThreatData = async (req, res) => {
    const { domain } = req.params;
    try {
        // Check if we have a completed scan in DB
        const scan = await ScanResult.findOne({ target: domain, status: 'Completed' }).sort({ createdAt: -1 });

        let threatScore;
        let openPorts = [];
        let technologies = [];
        let storedVulns = [];

        if (scan) {
            threatScore = Math.round((parseFloat(scan.riskScore) / 10) * 100);
            openPorts = scan.results?.openPorts || [];
            technologies = (scan.results?.technologies || []).map(t => typeof t === 'object' ? t.name : t);
            storedVulns = (scan.results?.vulnerabilities || []).map(v => ({
                cve: `CVE-${new Date().getFullYear()}-${Math.floor(Math.random() * 90000) + 10000}`,
                severity: v.severity === 'CRITICAL' ? 'CRITICAL' : v.severity,
                title: v.title,
                description: v.description
            }));
        } else {
            threatScore = seedScore(domain);
        }

        // Pick CVEs from DB based on domain seed
        const seed = domain.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        const numCVEs = (seed % 3) + 1;
        const selectedCVEs = CVE_DB
            .sort((a, b) => ((seed * a.cve.charCodeAt(4)) % 7) - ((seed * b.cve.charCodeAt(4)) % 7))
            .slice(0, numCVEs);

        const knownVulnerabilities = [...storedVulns, ...selectedCVEs.map(c => ({
            cve: c.cve,
            severity: c.severity,
            title: c.title,
            description: `Affects: ${c.affects}`
        }))];

        // Blacklist status based on score
        const blacklistStatus = threatScore > 70 ? 'BLACKLISTED' : threatScore > 40 ? 'SUSPICIOUS' : 'CLEAN';
        const maliciousReports = Math.floor(threatScore / 15);

        // Port-based exposure
        const exposedServices = openPorts.map(p => ({
            port: p.port,
            service: p.service || 'Unknown',
            risk: [21, 23, 3306].includes(p.port) ? 'HIGH' : [22, 8080].includes(p.port) ? 'MEDIUM' : 'LOW'
        }));

        res.json({
            domain,
            threatScore,
            riskLevel: threatScore >= 70 ? 'HIGH' : threatScore >= 40 ? 'MEDIUM' : 'LOW',
            blacklistStatus,
            maliciousReports,
            knownVulnerabilities,
            exposedServices,
            lastChecked: new Date().toISOString()
        });
    } catch (error) {
        console.error('Threat Controller Error:', error);
        res.status(500).json({ message: 'Threat analysis failed', error: error.message });
    }
};

module.exports = { getThreatData };
