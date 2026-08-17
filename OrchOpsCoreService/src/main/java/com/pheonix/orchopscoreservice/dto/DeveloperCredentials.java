package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.Available;

import java.util.List;

public record DeveloperCredentials(String name, String email, Available available, List<String> skills, double experience) {
}
