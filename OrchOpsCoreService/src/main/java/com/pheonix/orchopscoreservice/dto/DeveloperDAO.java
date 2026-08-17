package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.Available;
import com.pheonix.orchopscoreservice.assets.Role;

import java.util.List;

public record DeveloperDAO(Long id, String name, String email, Role role, Available availability, double overallScore, List<String> skills, double experience) {
}