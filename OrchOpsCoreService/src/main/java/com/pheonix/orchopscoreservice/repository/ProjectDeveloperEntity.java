package com.pheonix.orchopscoreservice.repository;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table("project_developer")
public class ProjectDeveloperEntity {
    @Id
    private Long id;

    private Long projectId;
    private Long developerId;

    public ProjectDeveloperEntity() {
    }

    public ProjectDeveloperEntity(Long projectId, Long developerId) {
        this.projectId = projectId;
        this.developerId = developerId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public Long getDeveloperId() {
        return developerId;
    }

    public void setDeveloperId(Long developerId) {
        this.developerId = developerId;
    }
}
