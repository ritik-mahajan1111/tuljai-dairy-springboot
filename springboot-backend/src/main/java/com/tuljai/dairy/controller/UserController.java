package com.tuljai.dairy.controller;

import com.tuljai.dairy.model.User;
import com.tuljai.dairy.service.UserService;
import com.tuljai.dairy.util.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public Map<String, Object> profile(@AuthenticationPrincipal User current) {
        Map<String, Object> response = ApiResponse.ok();
        response.put("user", UserService.view(userService.getProfile(current.getId())));
        return response;
    }

    @PutMapping("/profile")
    public Map<String, Object> updateProfile(@AuthenticationPrincipal User current,
                                             @RequestBody Map<String, Object> body) {
        User user = userService.updateProfile(current.getId(), body);
        Map<String, Object> response = ApiResponse.ok("Profile Updated Successfully");
        response.put("user", UserService.view(user));
        return response;
    }

    @PutMapping("/change-password")
    public Map<String, Object> changePassword(@AuthenticationPrincipal User current,
                                              @RequestBody Map<String, Object> body) {
        userService.changePassword(current.getId(), body);
        return ApiResponse.ok("Password Changed Successfully");
    }
}
