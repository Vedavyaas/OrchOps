package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.Role;

import java.time.Instant;

public record ManagerDAO(Long id, String username, String email, Role role, Instant createdAt, boolean enabled) {
}
