package com.pheonix.orchopscoreservice.controller;

import com.pheonix.orchopscoreservice.assets.InvalidCredentialException;
import com.pheonix.orchopscoreservice.dto.*;
import com.pheonix.orchopscoreservice.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/user")
public class UserDetailsController {

    private final UserService userService;

    public UserDetailsController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/create/enterprise")
    public Mono<String> createEnterprise(@RequestBody EnterpriseCredentials enterpriseCredentials) {
        return userService.createEnterprise(enterpriseCredentials);
    }

    @PostMapping("/create/admin")
    public Mono<String> createAdmin(@RequestBody AdminCredentials credentials) {
        return userService.createAdmin(credentials);
    }

    @PutMapping("/login")
    public Mono<String> login(@RequestBody LoginRequest loginRequest) {
        return userService.authenticate(loginRequest);
    }

    @PostMapping("/verify-otp")
    public Mono<JWTToken> verifyOtp(@RequestBody OtpRequest otpRequest) {
        return userService.verifyOtpAndGenerateToken(otpRequest);
    }

    @ExceptionHandler(InvalidCredentialException.class)
    public ResponseEntity<String> handle(InvalidCredentialException ex) {
        return ResponseEntity.badRequest().body(ex.getMessage());
    }
}
