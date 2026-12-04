package com.tuljai.dairy.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

/** "Today" in the dairy's time zone (India by default), not the server's UTC date. */
@Service
public class ClockService {

    private final ZoneId zone;

    public ClockService(@Value("${app.timezone:Asia/Kolkata}") String timezone) {
        this.zone = ZoneId.of(timezone);
    }

    public LocalDate today() {
        return LocalDate.now(zone);
    }
}
