const PDFDocument = require('pdfkit');
const ScanResult = require('../models/ScanResult');

const generateReport = async (req, res) => {
    try {
        const { id, format } = req.params;
        const scan = await ScanResult.findById(id);

        if (!scan) {
            return res.status(404).json({ message: 'Mission intelligence not found' });
        }

        if (format === 'json') {
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', `attachment; filename=CyberRecon_Report_${id}.json`);
            return res.send(JSON.stringify(scan, null, 2));
        }

        if (format === 'pdf') {
            const doc = new PDFDocument({ margin: 50 });

            // Set response headers
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=CyberRecon_Report_${id}.pdf`);

            doc.pipe(res);

            // --- HEADER ---
            doc.rect(0, 0, 612, 100).fill('#0f172a');
            doc.fillColor('#22d3ee').fontSize(25).font('Helvetica-Bold').text('CYBERRECON MISSION REPORT', 50, 40);
            doc.fontSize(10).font('Helvetica').text(`MISSION_ID: ${id}`, 50, 70);
            doc.text(`DATE: ${new Date(scan.createdAt).toLocaleString()}`, 400, 70);

            // --- SUMMARY ---
            doc.moveDown(4);
            doc.fillColor('#000000').fontSize(18).font('Helvetica-Bold').text('EXECUTIVE SUMMARY', 50);
            doc.rect(50, doc.y, 500, 2).fill('#22d3ee');
            doc.moveDown(1);

            doc.fontSize(12).font('Helvetica').fillColor('#334155');
            doc.text(`Target Entity: ${scan.target}`, 50);
            doc.text(`Mission Type: ${scan.scanType}`, 50);
            doc.moveDown(1);

            // RISK SCORE BOX
            const currentY = doc.y;
            doc.rect(50, currentY, 200, 80).stroke('#cbd5e1');
            doc.fontSize(10).text('FINAL RISK SCORE', 60, currentY + 15);
            doc.fontSize(35).fillColor(scan.riskScore >= 7 ? '#ef4444' : scan.riskScore >= 4 ? '#f97316' : '#22d3ee')
                .text(`${scan.riskScore}`, 60, currentY + 30);
            doc.fontSize(12).text('/ 10.0', 145, currentY + 48);

            // --- INTELLIGENCE DETAILS ---
            doc.moveDown(5);
            doc.fillColor('#000000').fontSize(14).font('Helvetica-Bold').text('RECONNAISSANCE FINDINGS', 50);
            doc.moveDown(1);

            // Subdomains
            doc.fontSize(11).font('Helvetica-Bold').text('Subdomains Detected:', 50);
            const subdomains = scan.results.subdomains || [];
            doc.fontSize(10).font('Helvetica').text(subdomains.length > 0 ? subdomains.join(', ') : 'None detected', 50);
            doc.moveDown(1);

            // Technologies
            doc.fontSize(11).font('Helvetica-Bold').text('Technology Stack:', 50);
            const techs = scan.results.technologies || [];
            const techList = Array.isArray(techs) ? techs.map(t => typeof t === 'object' ? `${t.name} ${t.version || ''}` : t).join(', ') : 'Unknown';
            doc.fontSize(10).font('Helvetica').text(techList, 50);
            doc.moveDown(1);

            // --- VULNERABILITIES ---
            doc.moveDown(1);
            doc.fontSize(14).font('Helvetica-Bold').text('VULNERABILITY AUDIT', 50);
            doc.rect(50, doc.y, 500, 1).fill('#cbd5e1');
            doc.moveDown(1);

            const vulns = scan.results.vulnerabilities || [];
            if (vulns.length === 0) {
                doc.fontSize(10).font('Helvetica').fillColor('#10b981').text('No critical vulnerabilities identified in this segment.', 50);
            } else {
                vulns.forEach(v => {
                    doc.fontSize(11).font('Helvetica-Bold').fillColor(v.severity === 'HIGH' ? '#ef4444' : '#f59e0b').text(`[${v.severity}] ${v.title}`, 50);
                    doc.fontSize(10).font('Helvetica').fillColor('#475569').text(v.description, 60);
                    doc.moveDown(0.5);
                });
            }

            // --- FOOTER ---
            const pageCount = doc.bufferedPageRange().count;
            for (let i = 0; i < pageCount; i++) {
                doc.switchToPage(i);
                doc.fontSize(8).fillColor('#94a3b8').text('CyberRecon Mission Intelligence - Proprietary Information', 50, 720, { align: 'center' });
            }

            doc.end();
        }

    } catch (error) {
        console.error('Report Generation Error:', error);
        res.status(500).json({ message: 'Error generating intelligence report', error: error.message });
    }
};

module.exports = { generateReport };
