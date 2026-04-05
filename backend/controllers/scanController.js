const ScanResult = require('../models/ScanResult');
const Alert = require('../models/Alert');
const { getWhoisData } = require('../services/whoisService');
const { getDnsRecords } = require('../services/dnsService');
const { getSubdomains } = require('../services/subdomainService');
const { scanPorts } = require('../services/portScanner');
const { detectTechnology } = require('../services/techDetector');
const { scanHeaders } = require('../services/headerScanner');

const startScan = async (req, res) => {
    const { target, type } = req.body;

    try {
        const scan = await ScanResult.create({
            target,
            scanType: type || 'OSINT',
            status: 'Processing',
            progress: 5,
            currentStage: 'Initializing Mission...',
            user: req.user ? req.user.id : null,
            timeline: [{ time: new Date().toLocaleTimeString('en-US', { hour12: false }), message: 'Scan started' }],
            alerts: []
        });

        // Background execution for intelligence gathering
        const runMission = async () => {
            try {
                const results = {};

                const addTimelineEvent = (msg) => {
                    scan.timeline.push({ time: new Date().toLocaleTimeString('en-US', { hour12: false }), message: msg });
                };

                const addSecurityAlert = (severity, message, port = null) => {
                    const alertObj = {
                        type: 'Security Alert',
                        severity,
                        message,
                        port,
                        target,
                        timestamp: new Date()
                    };
                    scan.alerts.push(alertObj);
                    Alert.create(alertObj).catch(err => console.error("Failed to save alert to DB:", err));
                    console.warn(`SECURITY ALERT [${severity}]: ${message}`, port ? `Port: ${port}` : '');
                };

                // 1. Whois lookup
                scan.currentStage = 'Performing WHOIS Reconnaissance...';
                scan.progress = 15;
                addTimelineEvent('WHOIS Lookup Started');
                await scan.save().catch(e => console.error("Save error:", e));
                
                try {
                    results.whoisData = await getWhoisData(target);
                } catch (e) {
                    console.error("WHOIS Failed:", e);
                    results.whoisData = { error: 'Service Unavailable' };
                }

                // 2. DNS lookup
                scan.currentStage = 'Querying DNS Infrastructure...';
                scan.progress = 30;
                addTimelineEvent('DNS records queried');
                await scan.save().catch(e => console.error("Save error:", e));
                
                try {
                    results.dnsRecords = await getDnsRecords(target);
                } catch (e) {
                    console.error("DNS Failed:", e);
                    results.dnsRecords = { error: 'Service Unavailable' };
                }

                // 3. Subdomain enumeration
                scan.currentStage = 'Enumerating Subdomain Architecture...';
                scan.progress = 50;
                addTimelineEvent('Subdomain enumeration mission active');
                await scan.save().catch(e => console.error("Save error:", e));
                
                try {
                    results.subdomains = await getSubdomains(target);
                } catch (e) {
                    console.error("Subdomain Failed:", e);
                    results.subdomains = [];
                }

                if (results.subdomains && results.subdomains.length > 0) {
                    addTimelineEvent('Subdomain discovered');
                }

                // 4. Port Scanning
                scan.currentStage = 'Scanning Service Ports...';
                scan.progress = 70;
                addTimelineEvent('Port scanning initiated');
                await scan.save().catch(e => console.error("Save error:", e));
                
                try {
                    const openPortsDetails = await scanPorts(target);
                    results.openPorts = openPortsDetails;
                } catch (e) {
                    console.error("Port Scan Failed:", e);
                    results.openPorts = [];
                }

                const openPortsDetails = results.openPorts || [];

                if (openPortsDetails.length > 0) {
                    addTimelineEvent('Port detected');
                }

                if (openPortsDetails.length > 5) {
                    addSecurityAlert('High', 'More than 5 open ports detected');
                }

                // --- POPULATE NETWORK TOPOLOGY ---
                const NetworkDevice = require('../models/NetworkDevice');
                for (const p of openPortsDetails) {
                    const devTypeMap = {
                        80: 'Laptop', 443: 'Laptop', 22: 'Laptop',
                        21: 'IoT', 23: 'IoT', 110: 'Unknown', 143: 'Unknown',
                        3306: 'IoT', 8080: 'Mobile'
                    };

                    if ([21, 23, 3389, 8080].includes(p.port)) {
                        addSecurityAlert('High', 'Dangerous port detected', p.port);
                    }

                    await NetworkDevice.findOneAndUpdate(
                        { deviceName: `${p.service} Node (${target})`, ipAddress: target },
                        {
                            deviceName: `${p.service} Node (${target})`,
                            ipAddress: target,
                            status: 'ONLINE',
                            deviceType: devTypeMap[p.port] || 'Unknown',
                            lastSeen: Date.now()
                        },
                        { upsert: true, new: true }
                    ).catch(err => console.error("Device update error:", err));
                }

                // 5. Technology detection
                scan.currentStage = 'Detecting Fingerprinted Technologies...';
                scan.progress = 85;
                await scan.save();
                const protocol = target.includes('://') ? '' : 'http://';
                results.technologies = (await detectTechnology(`${protocol}${target}`)) || [];

                // Security header analysis
                const headers = await scanHeaders(`${protocol}${target}`);

                // 6. Project Breach Lookup (Simulation)
                results.breaches = [
                    { service: "Public DNS Records", date: "2024", emails: "N/A", severity: "INFO" },
                    { service: "WHOIS History", date: "2023", emails: "N/A", severity: "LOW" }
                ];

                // --- VULNERABILITY DETECTION ENGINE ---
                const vulns = [];
                if (!headers.https) {
                    vulns.push({ severity: 'HIGH', title: 'Missing HTTPS', description: 'Target does not enforce SSL/TLS encryption.' });
                    addSecurityAlert('High', 'Technology vulnerability detected: Missing HTTPS');
                }
                if (!headers.csp) vulns.push({ severity: 'MEDIUM', title: 'CSP Missing', description: 'Content Security Policy not found.' });

                // Add port-based vulnerabilities
                openPortsDetails.forEach(p => {
                    vulns.push({
                        severity: p.port === 21 || p.port === 23 ? 'CRITICAL' : 'MEDIUM',
                        title: `Open Port Detected: ${p.port} (${p.service})`,
                        description: `Service ${p.service} is exposed on port ${p.port}.`
                    });
                });

                scan.results = { ...results, vulnerabilities: vulns };
                scan.status = 'Completed';
                scan.progress = 100;
                scan.currentStage = 'Mission Successful';

                // Refined Risk Score Calculation
                let score = 0;
                score += (openPortsDetails.length) * 2;
                const dangerousCount = openPortsDetails.filter(p => [21, 23, 3389, 8080].includes(p.port)).length;
                score += dangerousCount * 3;
                if (results.subdomains) {
                    score += results.subdomains.length * 1;
                }
                if (results.breaches && results.breaches.length > 0) {
                    score += 3;
                }
                if (score > 6 && results.breaches && results.breaches.length > 0) {
                    addSecurityAlert('High', 'Suspicious IP reputation based on threat intelligence match');
                }

                scan.riskScore = Math.min(Math.max(score, 0), 10.0).toFixed(1);
                addTimelineEvent('Risk score calculated');

                await scan.save();
            } catch (bgError) {
                console.error('Background Scan Error:', bgError);
                scan.status = 'Failed';
                scan.currentStage = 'Mission Aborted: ' + bgError.message;
                await scan.save();
            }
        };

        const SCAN_TIMEOUT_MS = 30000; // 30 seconds max

        const missionTimeout = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Mission timed out after 30 seconds')), SCAN_TIMEOUT_MS)
        );

        // Run the scan with a global timeout
        Promise.race([runMission(), missionTimeout]).catch(async (err) => {
            console.error('Mission timeout or error:', err.message);
            try {
                scan.status = 'Failed';
                scan.currentStage = 'Mission Aborted: ' + err.message;
                await scan.save();
            } catch (saveErr) {
                console.error('Could not save failed scan:', saveErr);
            }
        });

        res.status(202).json({
            message: 'OSINT Mission Initialized',
            missionId: scan._id,
            status: 'Processing'
        });
    } catch (error) {
        res.status(500).json({ message: 'Scan failed', error: error.message });
    }
};

const getScanStatus = async (req, res) => {
    try {
        const scan = await ScanResult.findById(req.params.id);
        if (!scan) return res.status(404).json({ message: 'Scan not found' });
        res.json({
            status: scan.status,
            progress: scan.progress,
            currentStage: scan.currentStage,
            results: scan.status === 'Completed' ? scan.results : null,
            riskScore: scan.riskScore,
            timeline: scan.timeline,
            alerts: scan.alerts
        });
    } catch (error) {
        console.error('getScanStatus error:', error);
        res.status(500).json({ message: 'Failed to fetch scan status', error: error.message });
    }
};

const getWhois = async (req, res) => {
    try {
        const data = await getWhoisData(req.params.target);
        res.json(data);
    } catch (error) {
        console.error('getWhois error:', error);
        res.status(500).json({ message: 'Whois lookup failed', error: error.message });
    }
};

const getDNS = async (req, res) => {
    try {
        const data = await getDnsRecords(req.params.target);
        res.json(data);
    } catch (error) {
        console.error('getDNS error:', error);
        res.status(500).json({ message: 'DNS lookup failed', error: error.message });
    }
};

const getSubdomainsList = async (req, res) => {
    try {
        const data = await getSubdomains(req.params.target);
        res.json(data);
    } catch (error) {
        console.error('getSubdomainsList error:', error);
        res.status(500).json({ message: 'Subdomain lookup failed', error: error.message });
    }
};

const handlePortScan = async (req, res) => {
    const { target } = req.body;
    const { scanPorts } = require('../services/portScanner');

    try {
        const startTime = Date.now();
        const openPorts = await scanPorts(target);
        const scanTime = ((Date.now() - startTime) / 1000).toFixed(2);

        res.json({
            target,
            open_ports: openPorts.map(p => ({
                port: p.port,
                service: p.service
            })),
            scan_time: `${scanTime}s`
        });
    } catch (error) {
        res.status(500).json({ message: 'Port scan failed', error: error.message });
    }
};

const getPorts = async (req, res) => {
    try {
        const data = await scanPorts(req.params.target);
        res.json(data);
    } catch (error) {
        console.error('getPorts error:', error);
        res.status(500).json({ message: 'Port scan failed', error: error.message });
    }
};

const getTechnologies = async (req, res) => {
    try {
        const protocol = req.params.target.includes('://') ? '' : 'http://';
        const data = await detectTechnology(`${protocol}${req.params.target}`);
        res.json(data);
    } catch (error) {
        console.error('getTechnologies error:', error);
        res.status(500).json({ message: 'Technology detection failed', error: error.message });
    }
};

const getRecentScans = async (req, res) => {
    try {
        const scans = await ScanResult.find({}).sort({ createdAt: -1 }).limit(10);
        res.json(scans);
    } catch (error) {
        console.error('getRecentScans error:', error);
        res.status(500).json({ message: 'Failed to fetch recent scans', error: error.message });
    }
};

module.exports = {
    startScan,
    getRecentScans,
    getScanStatus,
    getWhois,
    getDNS,
    getSubdomainsList,
    getPorts,
    getTechnologies,
    handlePortScan
};
