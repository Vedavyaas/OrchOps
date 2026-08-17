package com.pheonix.orchopscoreservice.dto;

import com.pheonix.orchopscoreservice.assets.ProjectStatus;
import com.pheonix.orchopscoreservice.assets.ProjectType;

public record ProjectDAO(Long id, String name, String key, String description, ProjectStatus status, ProjectType projectType) {
}
