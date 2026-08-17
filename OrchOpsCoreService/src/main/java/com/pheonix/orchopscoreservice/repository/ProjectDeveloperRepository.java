package com.pheonix.orchopscoreservice.repository;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface ProjectDeveloperRepository extends ReactiveCrudRepository<ProjectDeveloperEntity, Long> {
    Flux<ProjectDeveloperEntity> findByProjectId(Long projectId);
    Flux<ProjectDeveloperEntity> findByDeveloperId(Long developerId);
    Mono<Void> deleteByProjectId(Long projectId);
}
