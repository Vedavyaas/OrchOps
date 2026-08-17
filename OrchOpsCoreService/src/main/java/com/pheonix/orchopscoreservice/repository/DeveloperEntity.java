package com.pheonix.orchopscoreservice.repository;

import com.pheonix.orchopscoreservice.assets.Available;
import com.pheonix.orchopscoreservice.assets.Role;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.util.List;

@Table("developer")
public class DeveloperEntity {
    @Id
    private Long id;

    private String name;
    private String email;
    private Role role;

    private Available availability;

    private double overallScore;

    private double experience;

    //skills does mean everything about the tester or developer, will be changed by the agent too based on performance
    private List<String> skills;

    private Long companyId;

    public DeveloperEntity() {
    }

    public DeveloperEntity(String name, String email, Role role, Available availability, List<String> skills, double experience, Long companyId) {
        this.name = name;
        this.email = email;
        this.role = role;
        this.availability = availability;
        this.overallScore = 0.0;
        this.experience = experience;
        this.skills = skills;
        this.companyId = companyId;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Available getAvailability() {
        return availability;
    }

    public void setAvailability(Available availability) {
        this.availability = availability;
    }

    public double getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(double overallScore) {
        this.overallScore = overallScore;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public double getExperience() {
        return experience;
    }

    public void setExperience(double experience) {
        this.experience = experience;
    }

    public Long getCompanyId() {
        return companyId;
    }

    public void setCompanyId(Long companyId) {
        this.companyId = companyId;
    }
}
