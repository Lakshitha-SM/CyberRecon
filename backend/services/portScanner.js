const portscanner = require('portscanner');

const portMap = {
    21: 'FTP',
    22: 'SSH',
    23: 'Telnet',
    25: 'SMTP',
    53: 'DNS',
    80: 'HTTP',
    110: 'POP3',
    143: 'IMAP',
    443: 'HTTPS',
    3306: 'MySQL',
    3389: 'RDP',
    5432: 'PostgreSQL',
    8080: 'HTTP-Alt',
    8443: 'HTTPS-Alt'
};

const PORT_TIMEOUT_MS = 2000; // 2 seconds per port max

const scanPort = (host, port) => {
    return new Promise((resolve) => {
        // Race between the actual check and a timeout
        const timer = setTimeout(() => resolve(null), PORT_TIMEOUT_MS);

        portscanner.checkPortStatus(port, { host, timeout: PORT_TIMEOUT_MS / 1000 }, (error, status) => {
            clearTimeout(timer);
            if (status === 'open') {
                resolve({
                    port,
                    service: portMap[port] || 'Unknown',
                    status: 'OPEN'
                });
            } else {
                resolve(null);
            }
        });
    });
};

const scanPorts = async (host, ports = [21, 22, 23, 25, 53, 80, 110, 143, 443, 3306, 8080]) => {
    // Run all port checks in parallel for speed
    const results = await Promise.all(ports.map(port => scanPort(host, port)));
    return results.filter(Boolean);
};

module.exports = { scanPorts };
