const ScanResult = require('../models/ScanResult');
const Alert = require('../models/Alert');

/**
 * Controller for Security Digital Twin Simulation
 * Generates simulated attack events for educational and testing purposes.
 */

const startSimulation = async (req, res) => {
    const { simulationType, target } = req.body;

    if (!simulationType || !target) {
        return res.status(400).json({ message: 'Simulation type and target are required' });
    }

    try {
        // Create a record for the simulation results
        const scan = await ScanResult.create({
            target,
            scanType: `SIMULATION: ${simulationType}`,
            status: 'Processing',
            progress: 10,
            currentStage: 'Initializing Virtual Environment...',
            user: req.user ? req.user.id : null,
            timeline: [{ time: new Date().toLocaleTimeString('en-US', { hour12: false }), message: `Simulated ${simulationType} initiated` }],
            alerts: []
        });

        // Define simulation scenarios
        const scenarios = {
            'Port Scan': [
                { stage: 'Scanning TCP Ports...', progress: 30, log: 'Multiple ports detected', delay: 2000 },
                { stage: 'Analyzing Services...', progress: 60, log: 'Exposed FTP service identified', delay: 4000 },
                { stage: 'Triggering SOC Alert...', progress: 90, log: 'Security alert triggered', delay: 6000, alert: { severity: 'Medium', message: `Simulated Port Scan detected on ${target}` } }
            ],
            'Brute Force': [
                { stage: 'Monitoring SSH Traffic...', progress: 30, log: 'Multiple failed login attempts from 192.168.1.10', delay: 2000 },
                { stage: 'Analyzing Patterns...', progress: 60, log: 'Credential stuffing pattern identified', delay: 4000 },
                { stage: 'Triggering SOC Alert...', progress: 90, log: 'Brute force alert triggered', delay: 6000, alert: { severity: 'High', message: `Simulated Brute Force attack detected on ${target}` } }
            ],
            'Malware Communication': [
                { stage: 'Intercepting Outbound Traffic...', progress: 30, log: 'Connection to known C2 server attempt', delay: 2000 },
                { stage: 'Analyzing Payload...', progress: 60, log: 'Encrypted beacon detected', delay: 4000 },
                { stage: 'Triggering SOC Alert...', progress: 90, log: 'Malware beacon alert triggered', delay: 6000, alert: { severity: 'Critical', message: `Simulated Malware communication detected on ${target}` } }
            ],
            'DDoS Traffic Spike': [
                { stage: 'Monitoring Network Volume...', progress: 30, log: 'Sudden spike in UDP traffic', delay: 2000 },
                { stage: 'Analyzing Request Rate...', progress: 60, log: '100,000+ pps detected from distributed sources', delay: 4000 },
                { stage: 'Triggering SOC Alert...', progress: 90, log: 'DDoS alert triggered', delay: 6000, alert: { severity: 'High', message: `Simulated DDoS attack detected on ${target}` } }
            ],
            'Rogue WiFi Access Point': [
                { stage: 'Scanning Wireless Spectrum...', progress: 30, log: 'Suspicious SSID "Corporate_Guest_Internal" detected', delay: 2000 },
                { stage: 'Analyzing Signal Strength...', progress: 60, log: 'Signal strength abnormally high for unauthorized AP', delay: 4000 },
                { stage: 'Triggering SOC Alert...', progress: 90, log: 'Rogue AP alert triggered', delay: 6000, alert: { severity: 'Medium', message: `Simulated Rogue WiFi detected near ${target}` } }
            ]
        };

        const sequence = scenarios[simulationType] || [];

        // Run the simulation in background
        const runSimulation = async () => {
            for (const step of sequence) {
                await new Promise(resolve => setTimeout(resolve, step.delay));
                
                scan.currentStage = step.stage;
                scan.progress = step.progress;
                scan.timeline.push({ 
                    time: new Date().toLocaleTimeString('en-US', { hour12: false }), 
                    message: step.log 
                });

                if (step.alert) {
                    const alertObj = {
                        ...step.alert,
                        type: 'Simulation Alert',
                        target,
                        timestamp: new Date()
                    };
                    scan.alerts.push(alertObj);
                    await Alert.create(alertObj).catch(e => console.error("Sim alert save error:", e));
                }

                await scan.save().catch(e => console.error("Sim save error:", e));
            }

            // Finalize
            await new Promise(resolve => setTimeout(resolve, 2000));
            scan.status = 'Completed';
            scan.progress = 100;
            scan.currentStage = 'Simulation Successful';
            scan.timeline.push({ 
                time: new Date().toLocaleTimeString('en-US', { hour12: false }), 
                message: 'Digital Twin simulation report generated' 
            });
            
            // Risk score simulation
            const riskMap = { 'Port Scan': 4.5, 'Brute Force': 7.8, 'Malware Communication': 9.2, 'DDoS Traffic Spike': 8.5, 'Rogue WiFi Access Point': 6.2 };
            scan.riskScore = riskMap[simulationType] || 5.0;

            await scan.save();
        };

        runSimulation();

        res.status(202).json({
            message: `Simulation: ${simulationType} started`,
            missionId: scan._id,
            status: 'Processing'
        });

    } catch (err) {
        console.error('Simulation start error:', err);
        res.status(500).json({ message: 'Failed to start simulation', error: err.message });
    }
};

module.exports = { startSimulation };
