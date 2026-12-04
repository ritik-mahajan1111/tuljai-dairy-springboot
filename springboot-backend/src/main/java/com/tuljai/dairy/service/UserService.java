package com.tuljai.dairy.service;

import com.tuljai.dairy.exception.ApiException;
import com.tuljai.dairy.model.Role;
import com.tuljai.dairy.model.User;
import com.tuljai.dairy.repository.UserRepository;
import com.tuljai.dairy.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

import static com.tuljai.dairy.util.Values.str;

/**
 * Registration, login, profile and password for dairy owners.
 */
@Service
@RequiredArgsConstructor
public class UserService {

    private static final Pattern MOBILE = Pattern.compile("^[0-9]{10}$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    /** Public user fields sent to the frontend (never the password). */
    public static Map<String, Object> view(User user) {
        Map<String, Object> view = new LinkedHashMap<>();
        view.put("id", user.getId());
        view.put("fullName", user.getFullName());
        view.put("dairyName", user.getDairyName());
        view.put("mobile", user.getMobile());
        view.put("email", user.getEmail());
        view.put("address", user.getAddress());
        view.put("profileImage", user.getProfileImage());
        view.put("role", user.getRole());
        return view;
    }

    @Transactional
    public User register(Map<String, Object> body) {
        String fullName = str(body, "fullName");
        String dairyName = str(body, "dairyName");
        String mobile = str(body, "mobile");
        String email = str(body, "email");
        String password = body.get("password") == null ? null : String.valueOf(body.get("password"));
        String address = str(body, "address");

        if (fullName == null || dairyName == null || mobile == null || password == null || password.isEmpty()) {
            throw ApiException.badRequest("Full Name, Dairy Name, Mobile and Password are required");
        }
        if (!MOBILE.matcher(mobile).matches()) {
            throw ApiException.badRequest("Please enter a valid 10 digit mobile number");
        }
        if (password.length() < 6) {
            throw ApiException.badRequest("Password must be at least 6 characters");
        }
        if (userRepository.findByMobile(mobile).isPresent()) {
            throw ApiException.badRequest("Mobile number already registered");
        }
        if (email != null && userRepository.findByEmail(email).isPresent()) {
            throw ApiException.badRequest("Email already registered");
        }

        User user = new User();
        user.setFullName(fullName);
        user.setDairyName(dairyName);
        user.setMobile(mobile);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setAddress(address == null ? "" : address);
        user.setRole(Role.user);
        return userRepository.save(user);
    }

    public Map<String, Object> login(Map<String, Object> body) {
        String mobile = str(body, "mobile");
        String password = body.get("password") == null ? null : String.valueOf(body.get("password"));

        if (mobile == null || password == null || password.isEmpty()) {
            throw ApiException.badRequest("Mobile and Password are required");
        }

        User user = userRepository.findByMobile(mobile)
                .orElseThrow(() -> ApiException.notFound("User not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw ApiException.unauthorized("Invalid Password");
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("token", jwtService.generateToken(user));
        result.put("user", view(user));
        return result;
    }

    public User getProfile(Long userId) {
        return userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("User Not Found"));
    }

    @Transactional
    public User updateProfile(Long userId, Map<String, Object> body) {
        String fullName = str(body, "fullName");
        String mobile = str(body, "mobile");
        String email = str(body, "email");
        String address = str(body, "address");
        String dairyName = str(body, "dairyName");

        if (fullName == null || mobile == null) {
            throw ApiException.badRequest("Name and Mobile are required");
        }
        if (!MOBILE.matcher(mobile).matches()) {
            throw ApiException.badRequest("Please enter a valid 10 digit mobile number");
        }

        User user = getProfile(userId);

        userRepository.findByMobile(mobile)
                .filter(other -> !other.getId().equals(user.getId()))
                .ifPresent(other -> {
                    throw ApiException.badRequest("Mobile number already registered");
                });

        if (email != null) {
            userRepository.findByEmail(email)
                    .filter(other -> !other.getId().equals(user.getId()))
                    .ifPresent(other -> {
                        throw ApiException.badRequest("Email already registered");
                    });
        }

        user.setFullName(fullName);
        user.setMobile(mobile);
        user.setEmail(email);
        user.setAddress(address == null ? "" : address);
        if (dairyName != null) {
            user.setDairyName(dairyName);
        }
        return userRepository.save(user);
    }

    @Transactional
    public void changePassword(Long userId, Map<String, Object> body) {
        String current = str(body, "currentPassword");
        String next = str(body, "newPassword");
        String confirm = str(body, "confirmPassword");

        if (current == null || next == null || confirm == null) {
            throw ApiException.badRequest("All password fields are required");
        }
        if (next.length() < 6) {
            throw ApiException.badRequest("New password must be at least 6 characters");
        }
        if (!next.equals(confirm)) {
            throw ApiException.badRequest("New password and confirm password do not match");
        }

        User user = getProfile(userId);
        if (!passwordEncoder.matches(current, user.getPassword())) {
            // 400 (not 401) so the frontend does not treat it as an expired session and log out.
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(next));
        userRepository.save(user);
    }
}
