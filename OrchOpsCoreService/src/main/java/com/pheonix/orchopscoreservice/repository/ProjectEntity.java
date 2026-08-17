package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.assets.ProjectStatus;
import com.pheonix.orchopscoreservice.assets.ProjectType;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;
import org.springframework.data.relational.core.mapping.Column;

import java.time.Instant;

@Table("project")
public class ProjectEntity {
    @Id
    private Long id;

    private String name;
    
    @Column("project_key")
    private String key;
    private String description;

    private ProjectStatus status;

    private ProjectType projectType;

    private Long managerId;

    private Instant createdAt;

    private Instant updatedAt;

    public ProjectEntity() {
    }

    public ProjectEntity(String name, String key, String description, ProjectStatus status, ProjectType projectType, Long managerId) {
        this.name = name;
        this.key = key;
        this.description = description;
        this.status = status;
        this.projectType = projectType;
        this.managerId = managerId;
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getKey() {
        return key;
    }

    public void setKey(String key) {
        this.key = key;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public void setStatus(ProjectStatus status) {
        this.status = status;
    }

    public ProjectType getProjectType() {
        return projectType;
    }

    public void setProjectType(ProjectType projectType) {
        this.projectType = projectType;
    }

    public Long getManagerId() {
        return managerId;
    }

    public void setManagerId(Long managerId) {
        this.managerId = managerId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }


}
