package com.pheonix.orchopscoreservice.controller;

import com.pheonix.orchopscoreservice.dto.ProjectDAO;
import com.pheonix.orchopscoreservice.dto.ProjectDTO;
import com.pheonix.orchopscoreservice.service.ProjectService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @PostMapping("/create/project")
    public Mono<String> createProject(@RequestBody ProjectDTO projectDTO, @AuthenticationPrincipal Jwt jwt) {
        return projectService.createProject(projectDTO, jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @GetMapping("/get/project")
    public Flux<ProjectDAO> getProjects(@AuthenticationPrincipal Jwt jwt) {
        return projectService.getProjects(jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @GetMapping("/get/project/{id}")
    public Mono<com.pheonix.orchopscoreservice.dto.ProjectDetailsDAO> getProjectDetails(@org.springframework.web.bind.annotation.PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return projectService.getProjectDetails(id, jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @PutMapping("/update/project")
    public Mono<String> updateProject(@RequestBody com.pheonix.orchopscoreservice.dto.ProjectUpdateDTO updateDTO, @AuthenticationPrincipal Jwt jwt) {
        return projectService.updateProject(updateDTO, jwt.getSubject());
    }

    @PreAuthorize("hasAuthority('SCOPE_ROLE_MANAGER')")
    @PostMapping("/estimate/project")
    public Mono<String> estimateProject(@RequestBody com.pheonix.orchopscoreservice.dto.EstimationRequestDTO requestDTO, @AuthenticationPrincipal Jwt jwt) {
        // The user will implement the LLM orchestration logic here later.
        return Mono.just("Estimation input received successfully. Further processing to be implemented.");
    }
}
