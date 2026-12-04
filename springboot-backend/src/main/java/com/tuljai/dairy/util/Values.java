package com.tuljai.dairy.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Map;
import java.util.function.Function;

/**
 * Lenient readers for JSON request bodies (the frontend may send numbers as strings).
 */
public final class Values {

    private Values() {
    }

    public static String str(Map<String, Object> body, String key) {
        Object value = body.get(key);
        if (value == null) {
            return null;
        }
        String text = String.valueOf(value).trim();
        return text.isEmpty() ? null : text;
    }

    public static String strOrEmpty(Map<String, Object> body, String key) {
        String text = str(body, key);
        return text == null ? "" : text;
    }

    public static BigDecimal decimal(Map<String, Object> body, String key) {
        String text = str(body, key);
        if (text == null) {
            return null;
        }
        try {
            return new BigDecimal(text);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    public static Long id(Map<String, Object> body, String key) {
        BigDecimal value = decimal(body, key);
        return value == null ? null : value.longValue();
    }

    public static LocalDate date(Map<String, Object> body, String key) {
        String text = str(body, key);
        if (text == null) {
            return null;
        }
        try {
            return LocalDate.parse(text.length() > 10 ? text.substring(0, 10) : text);
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    public static <E extends Enum<E>> E enumValue(Map<String, Object> body, String key, Class<E> type, E fallback) {
        String text = str(body, key);
        if (text == null) {
            return fallback;
        }
        for (E constant : type.getEnumConstants()) {
            if (constant.name().equalsIgnoreCase(text)) {
                return constant;
            }
        }
        return fallback;
    }

    public static BigDecimal money(BigDecimal value) {
        return (value == null ? BigDecimal.ZERO : value).setScale(2, RoundingMode.HALF_UP);
    }

    public static boolean isPositive(BigDecimal value) {
        return value != null && value.compareTo(BigDecimal.ZERO) > 0;
    }

    public static <T> T orElse(T value, T fallback) {
        return value != null ? value : fallback;
    }

    public static <T, R> R map(T value, Function<T, R> mapper) {
        return value == null ? null : mapper.apply(value);
    }
}
