package com.pheonix.orchopscoreservice.service;

import com.pheonix.orchopscoreservice.assets.Available;
import com.pheonix.orchopscoreservice.assets.InvalidCredentialException;
import com.pheonix.orchopscoreservice.assets.Role;
import com.pheonix.orchopscoreservice.dto.*;
import com.pheonix.orchopscoreservice.repository.*;
import org.springframework.security.authentication.ReactiveAuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final ReactiveAuthenticationManager authenticationManager;
    private final JwtEncoder jwtEncoder;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final DeveloperRepository developerRepository;
    private final OtpService otpService;

    public UserService(UserRepository userRepository, ReactiveAuthenticationManager authenticationManager, JwtEncoder jwtEncoder, CompanyRepository companyRepository, PasswordEncoder passwordEncoder, DeveloperRepository developerRepository, OtpService otpService) {
        this.userRepository = userRepository;
        this.authenticationManager = authenticationManager;
        this.jwtEncoder = jwtEncoder;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
        this.developerRepository = developerRepository;
        this.otpService = otpService;
    }

    public Mono<String> authenticate(LoginRequest loginRequest) {
        return userRepository.findByUsername(loginRequest.username())
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found")))
                .flatMap(user -> {
                    if (!user.isEnabled()) {
                        return Mono.error(new InvalidCredentialException("Account is disabled. Contact your administrator."));
                    }
                    return authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(loginRequest.username(), loginRequest.password())
                    ).map(authentication -> {
                        otpService.generateAndSendOtp(user.getUsername(), user.getEmail());
                        return "OTP sent to email";
                    });
                });
    }
    
    public Mono<JWTToken> verifyOtpAndGenerateToken(OtpRequest otpRequest) {
        if (!otpService.validateOtp(otpRequest.username(), otpRequest.otp())) {
            return Mono.error(new InvalidCredentialException("Invalid OTP"));
        }
        
        return userRepository.findByUsername(otpRequest.username())
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found")))
                .flatMap(user -> companyRepository.findById(user.getCompanyId())
                        .map(company -> {
                            String scope = "SCOPE_ROLE_" + user.getRole().name();
                            Instant now = Instant.now();
                            JwtClaimsSet claims = JwtClaimsSet.builder()
                                    .issuer("self")
                                    .issuedAt(now)
                                    .expiresAt(now.plusSeconds(36000))
                                    .subject(user.getUsername())
                                    .claim("scope", scope)
                                    .claim("company-name", company.getCompanyName())
                                    .build();

                            String token = jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
                            return new JWTToken(token);
                        }));
    }

    public Mono<String> createEnterprise(EnterpriseCredentials enterpriseCredentials) {
        return companyRepository.existsByCompanyName(enterpriseCredentials.name())
                .flatMap(exists -> {
                    if (exists) {
                        return Mono.error(new InvalidCredentialException("Enterprise name already exists."));
                    }
                    return companyRepository.existsByOwnerName(enterpriseCredentials.adminName());
                })
                .flatMap(exists -> {
                    if (exists) {
                        return Mono.error(new InvalidCredentialException("CEO with name : " + enterpriseCredentials.adminName() + " already found."));
                    }
                    CompanyEntity companyEntity = new CompanyEntity(enterpriseCredentials.name(), enterpriseCredentials.description(), enterpriseCredentials.adminName());
                    return companyRepository.save(companyEntity).thenReturn("Enterprise created");
                });
    }

    public Mono<String> createAdmin(AdminCredentials credentials) {
        return userRepository.findByUsername(credentials.adminName())
                .flatMap(existingUser -> Mono.error(new InvalidCredentialException("Admin username already exists.")))
                .switchIfEmpty(companyRepository.findByCompanyName(credentials.companyName())
                        .switchIfEmpty(Mono.error(new InvalidCredentialException("Company not found.")))
                        .flatMap(company -> {
                            UserEntity adminEntity = new UserEntity(credentials.adminName(),
                                    passwordEncoder.encode(credentials.password()),
                                    credentials.email(), company.getId(), Role.ADMIN);
                            return userRepository.save(adminEntity).thenReturn("Admin created");
                        })
                ).cast(String.class);
    }

    public Mono<String> createManager(ManagerCredentials managerCredentials, String companyName) {
        return userRepository.findByUsernameOrEmail(managerCredentials.managerName(), managerCredentials.email())
                .flatMap(existing -> Mono.error(new InvalidCredentialException("Manager name or email already exists.")))
                .switchIfEmpty(companyRepository.findByCompanyName(companyName)
                        .switchIfEmpty(Mono.error(new InvalidCredentialException("Company not found")))
                        .flatMap(company -> {
                            UserEntity managerEntity = new UserEntity(managerCredentials.managerName(),
                                    passwordEncoder.encode(managerCredentials.password()),
                                    managerCredentials.email(), company.getId(), Role.MANAGER);
                            return userRepository.save(managerEntity).thenReturn("Manager created");
                        })
                ).cast(String.class);
    }

    @Transactional
    public Mono<String> createDevelopers(List<DeveloperCredentials> developerCredentialsList, String companyName) {
        return companyRepository.findByCompanyName(companyName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("Company not found.")))
                .flatMap(company -> Flux.fromIterable(developerCredentialsList)
                        .flatMap(developer -> developerRepository.existsByNameOrEmail(developer.name(), developer.email())
                                .flatMap(exists -> {
                                    if (exists) {
                                        return Mono.error(new InvalidCredentialException("Developer with name/email : " + developer.name() + " already found"));
                                    }
                                    DeveloperEntity developerEntity = new DeveloperEntity(developer.name(), developer.email(), Role.DEVELOPER, developer.available(), developer.skills(), developer.experience(), company.getId());
                                    return developerRepository.save(developerEntity);
                                })
                        ).then(Mono.just("Developer(s) added successfully."))
                );
    }

    public Mono<CompanyDAO> getCompanyInfo(String ownerName) {
        return companyRepository.findByOwnerName(ownerName);
    }

    public Flux<DeveloperDAO> getDevsInfo(String companyName) {
        return companyRepository.findByCompanyName(companyName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("Company not found.")))
                .flatMapMany(company -> developerRepository.findByCompanyId(company.getId()))
                .map(d -> new DeveloperDAO(d.getId(), d.getName(), d.getEmail(), d.getRole(), d.getAvailability(), d.getOverallScore(), d.getSkills(), d.getExperience()));
    }

    public Flux<ManagerDAO> getManagerInfo(String companyName) {
        return companyRepository.findByCompanyName(companyName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("Company not found.")))
                .flatMapMany(company -> userRepository.findByCompanyIdAndRole(company.getId(), Role.MANAGER)
                        .map(entity -> new ManagerDAO(entity.getId(), entity.getUsername(), entity.getEmail(), entity.getRole(), entity.getCreatedAt(), entity.isEnabled()))
                );
    }

    public Mono<String> changeDevAvailability(Long id, Available available) {
        return developerRepository.findById(id)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("Developer not found.")))
                .flatMap(developerEntity -> {
                    developerEntity.setAvailability(available);
                    return developerRepository.save(developerEntity);
                })
                .thenReturn("Status changed");
    }

    public Mono<ManagerDAO> getSelfInfo(String username) {
        return userRepository.findByUsername(username)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found")))
                .map(entity -> new ManagerDAO(entity.getId(), entity.getUsername(), entity.getEmail(), entity.getRole(), entity.getCreatedAt(), entity.isEnabled()));
    }

    public Mono<String> toggleManagerStatus(Long managerId) {
        return userRepository.findById(managerId)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("Manager not found")))
                .flatMap(user -> {
                    if (user.getRole() != Role.MANAGER) {
                        return Mono.error(new InvalidCredentialException("User is not a manager"));
                    }
                    user.setEnabled(!user.isEnabled());
                    return userRepository.save(user);
                })
                .map(user -> user.isEnabled() ? "Manager enabled" : "Manager disabled");
    }
}