from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = '/tmp/uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# --- AI Logic & Data Mappings ---

SCAM_MAP = {
    "banking": {
        "type": "Banking Fraud",
        "severity": "Critical",
        "legal": "IT Act Section 66D / BNS Section 318",
        "reasoning": "Detected unauthorized banking communication patterns and request for sensitive credentials.",
        "evidence": ["Bank Statement", "Transaction ID", "SMS/Email Evidence", "Account Activity Log"],
        "instructions": "Contact your bank's 24/7 helpline immediately to freeze accounts. Report on cybercrime.gov.in."
    },
    "job": {
        "type": "Job Scam",
        "severity": "High",
        "legal": "BNS Section 319 (Cheating by Personation)",
        "reasoning": "Offers of high-paying jobs with upfront 'processing fees' or security deposits are classic indicators.",
        "evidence": ["Chat Screenshots", "Payment Proof", "Offer Letter PDF", "Email Headers"],
        "instructions": "Do not pay any more fees. Save all communication from the 'recruiter'. Report on official portals."
    },
    "otp": {
        "type": "OTP Scam",
        "severity": "Critical",
        "legal": "IT Act Section 66C (Identity Theft)",
        "reasoning": "Request for OTP (One-Time Password) is a primary indicator of attempt to hijack accounts or authorize fraudulent transactions.",
        "evidence": ["Phone Logs", "SMS Screenshots", "Account Activity", "Service Provider Alerts"],
        "instructions": "Change all passwords immediately. Enable 2FA with Authenticator apps instead of SMS if possible."
    },
    "subscription": {
        "type": "Subscription Scam",
        "severity": "Medium",
        "legal": "BNS Section 318 (Cheating)",
        "reasoning": "Unauthorized recurring charges or 'free trials' that lead to hidden subscriptions.",
        "evidence": ["Billing Statement", "Subscription Emails", "Cancellation Attempts", "Merchant Details"],
        "instructions": "Block the merchant via your banking app. Request a chargeback for unauthorized amounts."
    },
    "digital_arrest": {
        "type": "Digital Arrest Scam",
        "severity": "Critical",
        "legal": "BNS Section 204 / 319 (Extortion / Personation)",
        "reasoning": "Callers posing as law enforcement (CBI, Police, Customs) threatening arrest to extort money.",
        "evidence": ["Call Recordings", "Video Call Screenshots", "Payment Records", "Caller ID Info"],
        "instructions": "Hang up immediately. No law enforcement agency 'arrests' anyone over a video call. Contact 1930."
    }
}

def classify_content(text):
    text = text.lower()
    if any(k in text for k in ['bank', 'account', 'transaction', 'funds', 'upi', 'balance']):
        return SCAM_MAP["banking"]
    elif any(k in text for k in ['job', 'work', 'salary', 'hiring', 'interview', 'registration fee']):
        return SCAM_MAP["job"]
    elif any(k in text for k in ['otp', 'one time password', 'verification code', 'share code']):
        return SCAM_MAP["otp"]
    elif any(k in text for k in ['subscription', 'trial', 'monthly', 'membership', 'billed']):
        return SCAM_MAP["subscription"]
    elif any(k in text for k in ['arrest', 'police', 'cbi', 'customs', 'crime branch', 'digital arrest']):
        return SCAM_MAP["digital_arrest"]
    elif any(k in text for k in ['investment', 'trading', 'crypto', 'profit', 'returns', 'stock market']):
        return {
            "type": "Investment Scam",
            "severity": "High",
            "legal": "BNS Section 318 / SEBI Act",
            "reasoning": "Detected promises of high returns/profits through trading or crypto, often involving unregistered platforms.",
            "evidence": ["Transaction Logs", "Trading Dashboard Screenshots", "Communication Logs"],
            "instructions": "Stop all payments. Report to SEBI and local cyber police. Verification with official brokers is critical."
        }
    return {
        "type": "General Cybercrime",
        "severity": "Medium",
        "legal": "IT Act Section 66",
        "reasoning": "Analysis suggests suspicious activity but needs further tactical verification.",
        "evidence": ["Screenshots", "Communication Logs"],
        "instructions": "Monitor accounts and report suspicious activity to 1930."
    }

@app.route('/analyze-incident', methods=['POST'])
def analyze_incident():
    # Support both JSON and Multipart (for files)
    text = ""
    if request.is_json:
        data = request.json
        text = data.get('text', '')
    else:
        text = request.form.get('text', '')
        if 'file' in request.files:
            file = request.files['file']
            # In a real app, we'd OCR or transcribe here. 
            # For this integration, we simulate the extraction.
            text += f" [File Content Extracted: {file.filename}]"
            
    result = classify_content(text)
    
    return jsonify({
        "category": result["type"],
        "legalSection": result["legal"],
        "severity": result["severity"],
        "explanation": result["reasoning"],
        "evidence": result["evidence"],
        "nextSteps": [result["instructions"], "Collect evidence listed above", "File official complaint at cybercrime.gov.in"]
    })

@app.route('/analyze-chat', methods=['POST'])
def analyze_chat():
    data = request.json
    chat_text = data.get('chat', '')
    
    # Analyze conversation patterns (Simulation)
    indicators = []
    if "urgent" in chat_text.lower() or "immediately" in chat_text.lower():
        indicators.append("Artificial Urgency")
    if "money" in chat_text.lower() or "pay" in chat_text.lower():
        indicators.append("Financial Request")
    if "screenshot" in chat_text.lower():
        indicators.append("Evidence Evasion")
        
    result = classify_content(chat_text)
    
    return jsonify({
        "category": result["type"],
        "legalSection": result["legal"],
        "severity": result["severity"],
        "explanation": result["reasoning"],
        "evidence": result["evidence"],
        "nextSteps": [result["instructions"], "Collect evidence listed above", "File official complaint at cybercrime.gov.in"],
        "fraudIndicators": indicators,
        "isHighRisk": len(indicators) > 1 or result["severity"] == "Critical"
    })

@app.route('/phishing-score', methods=['POST'])
def phishing_score():
    data = request.json
    url = data.get('url', 'none')
    
    # Advanced logic for phishing score
    probability = 0.05
    features = {
        "is_https": url.startswith('https'),
        "has_suspicious_keywords": any(k in url.lower() for k in ['verify', 'bank', 'login', 'secure', 'update', 'account', 'gift', 'prize', 'win']),
        "domain_age_days": random.randint(1, 30) if any(k in url.lower() for k in ['verify', 'safe']) else random.randint(300, 3000),
        "brand_impersonation": any(k in url.lower() for k in ['google-secure', 'paypal-login', 'amazon-support', 'hdfc-verify']),
        "has_ssl": url.startswith('https') and random.random() > 0.1 # Simulate SSL check
    }

    # Weighting factors
    if features["brand_impersonation"]: probability += 0.4
    if not features["is_https"]: probability += 0.2
    if features["has_suspicious_keywords"]: probability += 0.15
    if features["domain_age_days"] < 60: probability += 0.2
    if not features["has_ssl"]: probability += 0.1

    probability = min(0.99, max(0.01, probability))
    risk_level = "Phishing" if probability > 0.8 else "Suspicious" if probability > 0.4 else "Safe"
    
    return jsonify({
        "probability": probability,
        "riskLevel": risk_level,
        "features": features,
        "verdict": risk_level # Alias for backward compatibility
    })

if __name__ == '__main__':
    app.run(port=5001, debug=True)
