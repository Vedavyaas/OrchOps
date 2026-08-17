package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.assets.Role;
import com.pheonix.orchopscoreservice.dto.ManagerDAO;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

import reactor.core.publisher.Mono;

public interface UserRepository extends ReactiveCrudRepository<UserEntity, Long> {
    Mono<UserEntity> findByUsername(String username);

    Mono<UserEntity> findByUsernameOrEmail(String username, String email);

    Flux<UserEntity> findByCompanyIdAndRole(Long companyId, Role role);
}
