package com.pheonix.orchopscoreservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface DeveloperRepository extends ReactiveCrudRepository<DeveloperEntity, Long> {
    Mono<Boolean> existsByNameOrEmail(String name, String email);

    Flux<DeveloperEntity> findByCompanyId(Long companyId);
}
