package com.tuljai.dairy.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * MSG91 flow SMS. Runs in the background so a failing SMS never fails a milk / payment entry.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SmsService {

    private static final String MSG91_URL = "https://api.msg91.com/api/v5/flow/";

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    @Value("${app.sms.auth-key:}")
    private String authKey;

    @Value("${app.sms.flow-id:}")
    private String flowId;

    @Value("${app.sms.sender-id:}")
    private String senderId;

    public boolean isConfigured() {
        return !authKey.isBlank() && !flowId.isBlank() && !senderId.isBlank();
    }

    @Async
    public void sendCustomerSms(String mobile, Map<String, String> variables) {
        if (mobile == null || mobile.isBlank()) {
            log.warn("SMS skipped: customer mobile number is missing");
            return;
        }
        if (!isConfigured()) {
            log.info("SMS skipped: MSG91 is not configured");
            return;
        }

        try {
            String formatted = mobile.replaceAll("\\D", "");
            if (formatted.length() == 10) {
                formatted = "91" + formatted;
            }

            Map<String, Object> recipient = new LinkedHashMap<>();
            recipient.put("mobiles", formatted);
            recipient.putAll(variables);

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("flow_id", flowId);
            payload.put("sender", senderId);
            payload.put("recipients", List.of(recipient));

            HttpRequest request = HttpRequest.newBuilder(URI.create(MSG91_URL))
                    .timeout(Duration.ofSeconds(15))
                    .header("authkey", authKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            JsonNode body = objectMapper.readTree(response.body());

            if (response.statusCode() >= 400 || "error".equals(body.path("type").asText())) {
                log.warn("MSG91 SMS failed: {}", response.body());
            } else {
                log.info("MSG91 SMS sent: {}", response.body());
            }
        } catch (Exception e) {
            log.error("MSG91 SMS error: {}", e.getMessage());
        }
    }
}
