package com.pheonix.orchopscoreservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

public interface IntegrationRepository extends ReactiveCrudRepository<IntegrationEntity, Long> {
    Flux<IntegrationEntity> findByProjectId(Long projectId);
}
