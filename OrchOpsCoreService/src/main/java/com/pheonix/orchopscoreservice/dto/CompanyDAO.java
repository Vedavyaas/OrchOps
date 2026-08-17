package com.pheonix.orchopscoreservice.dto;

import java.time.Instant;

public record CompanyDAO(Long id, String companyName, String description, Instant createdAt, String ownerName) {
}
