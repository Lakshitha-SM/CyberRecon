#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// CyberRecon Backend Configuration
const char* serverUrl = "http://YOUR_SERVER_IP:5000/api/iot-data";

void setup() {
  Serial.begin(115200);
  Serial.println("\nInitializing CyberRecon NodeMCU Scanner...");
  
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("\n[NodeMCU] WiFi Connected Successfully");
  Serial.print("[NodeMCU] IP Address: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[NodeMCU] Starting Regional Network Scan...");
    int n = WiFi.scanNetworks();
    Serial.print("[NodeMCU] ");
    Serial.print(n);
    Serial.println(" networks detected.");

    WiFiClient client;
    HTTPClient http;

    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");

    StaticJsonDocument<2048> doc;
    doc["device"] = "NodeMCU";
    doc["ip"] = WiFi.localIP().toString();
    doc["mac"] = WiFi.macAddress();
    doc["wifi_ssid"] = WiFi.SSID();
    doc["signal"] = WiFi.RSSI();
    doc["networks"] = n;
    doc["threat"] = "none";

    // Optionally include top SSIDs if n > 0
    if (n > 0) {
      JsonArray netArray = doc.createNestedArray("nearby_ssids");
      int limit = (n > 5) ? 5 : n; // Top 5
      for (int i = 0; i < limit; ++i) {
        netArray.add(WiFi.SSID(i));
      }
    }

    String requestBody;
    serializeJson(doc, requestBody);

    Serial.println("[NodeMCU] Sending Telemetry to Mission Control...");
    int httpResponseCode = http.POST(requestBody);

    if (httpResponseCode > 0) {
      Serial.print("[NodeMCU] Response from Mission Control: ");
      Serial.println(httpResponseCode);
      Serial.println(http.getString());
    } else {
      Serial.print("[NodeMCU] POST Failed, error: ");
      Serial.println(http.errorToString(httpResponseCode).c_str());
    }

    http.end();
  } else {
    Serial.println("[NodeMCU] Connection Lost. Reconnecting...");
    WiFi.begin(ssid, password);
  }
  
  delay(10000); // Send telemetry every 10 seconds
}
