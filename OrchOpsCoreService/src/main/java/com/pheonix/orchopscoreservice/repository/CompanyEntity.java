package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.assets.Role;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Table("company")
public class CompanyEntity {
    @Id
    private Long id;

    private String companyName;
    private String description;
    private Instant createdAt;
    private String ownerName;

    private Role role;

    public CompanyEntity() {
    }

    public CompanyEntity(String companyName, String description, String ownerName) {
        this.companyName = companyName;
        this.description = description;
        this.createdAt = Instant.now();
        this.ownerName = ownerName;
        this.role = Role.ADMIN;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public void setOwnerName(String ownerName) {
        this.ownerName = ownerName;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
