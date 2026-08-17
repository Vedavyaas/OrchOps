package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.dto.CompanyDAO;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Mono;

public interface CompanyRepository extends ReactiveCrudRepository<CompanyEntity, Long> {
    Mono<Boolean> existsByCompanyName(String companyName);

    Mono<CompanyDAO> findByOwnerName(String ownerName);

    Mono<Boolean> existsByOwnerName(String ownerName);

    Mono<CompanyEntity> findByCompanyName(String companyName);
}
