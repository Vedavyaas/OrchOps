package com.pheonix.orchopscoreservice.repository;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface ProjectRepository extends ReactiveCrudRepository<ProjectEntity, Long> {
    Mono<Boolean> existsByName(String name);
    Flux<ProjectEntity> findByManagerId(Long managerId);
}
