package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.User;
import com.tuljai.dairy.service.UserService;
import com.tuljai.dairy.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        User user = userService.register(body);
        Map<String, Object> response = ApiResponse.ok("Dairy Owner Registered Successfully");
        response.put("user", UserService.view(user));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) {
        Map<String, Object> response = ApiResponse.ok("Login Successful");
        response.putAll(userService.login(body));
        return response;
    }
}
