#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <ArduinoJson.h>

// --- MISSION CONFIGURATION ---
const char* ssid = "Oppo";
const char* password = "lakshi31";
const char* serverUrl = "http://172.28.144.1:5000/api/device";

// Recon Timers
unsigned long lastScanTime = 0;
const unsigned long scanInterval = 60000; // Scan every 60 seconds

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n\n[MISSION_START] CyberRecon Pocket Node Initialized");
  
  // WiFi Connection
  WiFi.begin(ssid, password);
  Serial.print("[INFO] Establishing Secure Link to: ");
  Serial.println(ssid);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("\n[SUCCESS] WiFi Link Established");
  Serial.print("[INFO] IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  if (millis() - lastScanTime >= scanInterval) {
    performNetworkRecon();
    lastScanTime = millis();
  }
}

void performNetworkRecon() {
  Serial.println("\n[RECON] Starting Network Segment Scan...");
  
  // We'll scan the common subnet range (simplified for demonstration)
  IPAddress localIP = WiFi.localIP();
  localIP[3] = 0; // Set to network base
  
  String subnet = String(localIP[0]) + "." + String(localIP[1]) + "." + String(localIP[2]) + ".";
  
  for (int i = 1; i < 255; i++) {
    String targetIP = subnet + String(i);
    
    // In a real scenario, we might use ICMP Ping or check Port 80
    // For this firmware, we simulate discovery of active nodes
    if (i == 1 || i == 10 || i == 15) { // Mock discovery logic
      reportDeviceToMissionControl("ReconNode_" + String(i), targetIP, "IoT");
    }
  }
  
  Serial.println("[RECON] Scan Mission Complete.");
}

void reportDeviceToMissionControl(String name, String ip, String type) {
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;
    
    Serial.print("[DATA_UPLOAD] Reporting Node: ");
    Serial.println(name);
    
    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");
    
    // Create JSON Payload
    StaticJsonDocument<200> doc;
    doc["deviceName"] = name;
    doc["ipAddress"] = ip;
    doc["deviceType"] = type;
    doc["status"] = "ONLINE";
    
    String requestBody;
    serializeJson(doc, requestBody);
    
    int httpResponseCode = http.POST(requestBody);
    
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.print("[SUCCESS] Mission Control Response: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("[ERROR] Data Upload Failed: ");
      Serial.println(http.errorToString(httpResponseCode).c_str());
    }
    
    http.end();
  }
}
