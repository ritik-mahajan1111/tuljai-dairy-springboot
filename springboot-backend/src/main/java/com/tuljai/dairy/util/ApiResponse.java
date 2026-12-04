package com.tuljai.dairy.util;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Small builder for the { success, message, ...data } JSON shape used by the frontend.
 */
public final class ApiResponse {

    private ApiResponse() {
    }

    public static Map<String, Object> ok() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", true);
        return body;
    }

    public static Map<String, Object> ok(String message) {
        Map<String, Object> body = ok();
        body.put("message", message);
        return body;
    }

    public static Map<String, Object> error(String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", false);
        body.put("message", message);
        return body;
    }
}
