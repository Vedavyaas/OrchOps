package com.pheonix.orchopscoreservice.controller;

import com.pheonix.orchopscoreservice.assets.Available;
import com.pheonix.orchopscoreservice.assets.InvalidCredentialException;
import com.pheonix.orchopscoreservice.dto.*;
import com.pheonix.orchopscoreservice.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/operations")
public class UserOperationsController {

    private final UserService userService;

    public UserOperationsController(UserService userService) {
        this.userService = userService;
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_ADMIN')")
    @GetMapping("/get/enterprise/info")
    public Mono<CompanyDAO> getCompany(@AuthenticationPrincipal Jwt jwt) {
        return userService.getCompanyInfo(jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_ADMIN')")
    @PostMapping("/create/managers")
    public Mono<String> createManagers(@RequestBody ManagerCredentials managerCredentials, @AuthenticationPrincipal Jwt jwt) {
        return userService.createManager(managerCredentials, jwt.getClaimAsString("company-name"));
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_ADMIN')")
    @GetMapping("/get/managers")
    public Flux<ManagerDAO> getManagerInfo(@AuthenticationPrincipal Jwt jwt) {
        return userService.getManagerInfo(jwt.getClaimAsString("company-name"));
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @PostMapping("/create/developers")
    public Mono<String> createDevelopers(@RequestBody List<DeveloperCredentials> developerCredentials, @AuthenticationPrincipal Jwt jwt) {
        return userService.createDevelopers(developerCredentials, jwt.getClaimAsString("company-name"));
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @GetMapping("/get/devs")
    public Flux<DeveloperDAO> getDevInfo(@AuthenticationPrincipal Jwt jwt) {
        return userService.getDevsInfo(jwt.getClaimAsString("company-name"));
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @PutMapping("/change/dev/status/{id}")
    public Mono<String> changeDevAvailability(@PathVariable Long id, @RequestParam Available available) {
        return userService.changeDevAvailability(id, available);
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @GetMapping("/get/self")
    public Mono<ManagerDAO> getSelfInfo(@AuthenticationPrincipal Jwt jwt) {
        return userService.getSelfInfo(jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_ADMIN')")
    @GetMapping("/get/admin/self")
    public Mono<ManagerDAO> getAdminSelf(@AuthenticationPrincipal Jwt jwt) {
        return userService.getSelfInfo(jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_ADMIN')")
    @PutMapping("/toggle/manager/{id}")
    public Mono<String> toggleManagerStatus(@PathVariable Long id) {
        return userService.toggleManagerStatus(id);
    }

    @ExceptionHandler(InvalidCredentialException.class)
    public ResponseEntity<String> handle(InvalidCredentialException ex) {
        return ResponseEntity.badRequest().body(ex.getMessage());
    }
}
