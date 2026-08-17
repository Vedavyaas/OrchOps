package com.pheonix.orchopscoreservice.service;

import com.pheonix.orchopscoreservice.assets.InvalidCredentialException;
import com.pheonix.orchopscoreservice.dto.*;
import com.pheonix.orchopscoreservice.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;

@Service
public class ProjectService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final IntegrationRepository integrationRepository;
    private final DeveloperRepository developerRepository;
    private final ProjectDeveloperRepository projectDeveloperRepository;

    public ProjectService(UserRepository userRepository, ProjectRepository projectRepository, IntegrationRepository integrationRepository, DeveloperRepository developerRepository, ProjectDeveloperRepository projectDeveloperRepository) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.integrationRepository = integrationRepository;
        this.developerRepository = developerRepository;
        this.projectDeveloperRepository = projectDeveloperRepository;
    }

    @Transactional
    public Mono<String> createProject(ProjectDTO projectDTO, String managerName) {
        return userRepository.findByUsername(managerName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found.")))
                .flatMap(user -> projectRepository.existsByName(projectDTO.name())
                        .flatMap(exists -> {
                            if (exists) {
                                return Mono.error(new InvalidCredentialException("Project name already exists."));
                            }
                            String key = projectDTO.name().replaceAll("\\s+", "-").toUpperCase();
                            ProjectEntity projectEntity = new ProjectEntity(projectDTO.name(), key, projectDTO.description(), projectDTO.projectStatus(), projectDTO.projectType(), user.getId());
                            return projectRepository.save(projectEntity);
                        })
                )
                .flatMap(savedProject -> {
                    Mono<Void> developersMono = Mono.empty();
                    if (projectDTO.developerIds() != null && !projectDTO.developerIds().isEmpty()) {
                        developersMono = Flux.fromIterable(projectDTO.developerIds())
                                .flatMap(devId -> developerRepository.findById(devId)
                                        .switchIfEmpty(Mono.error(new InvalidCredentialException("Developer not found.")))
                                        .flatMap(dev -> projectDeveloperRepository.save(new ProjectDeveloperEntity(savedProject.getId(), dev.getId())))
                                ).then();
                    }

                    Mono<Void> integrationsMono = Mono.empty();
                    if (projectDTO.integrations() != null && !projectDTO.integrations().isEmpty()) {
                        integrationsMono = Flux.fromIterable(projectDTO.integrations())
                                .flatMap(dto -> {
                                    IntegrationEntity entity = new IntegrationEntity(
                                            savedProject.getId(),
                                            dto.provider(),
                                            dto.baseUrl(),
                                            dto.authType(),
                                            dto.clientId(),
                                            dto.clientSecret(),
                                            dto.apiKey(),
                                            dto.accessToken(),
                                            dto.refreshToken(),
                                            dto.scope(),
                                            dto.config()
                                    );
                                    return integrationRepository.save(entity);
                                }).then();
                    }

                    return Mono.when(developersMono, integrationsMono).thenReturn("Project created successfully.");
                });
    }

    public Flux<ProjectDAO> getProjects(String managerName) {
        return userRepository.findByUsername(managerName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found.")))
                .flatMapMany(user -> projectRepository.findByManagerId(user.getId()))
                .map(p -> new ProjectDAO(p.getId(), p.getName(), p.getKey(), p.getDescription(), p.getStatus(), p.getProjectType()));
    }

    @Transactional
    public Mono<String> updateProject(ProjectUpdateDTO updateDTO, String managerName) {
        return userRepository.findByUsername(managerName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found.")))
                .flatMap(user -> projectRepository.findById(updateDTO.projectId())
                        .switchIfEmpty(Mono.error(new InvalidCredentialException("Project not found.")))
                        .flatMap(project -> {
                            if (!project.getManagerId().equals(user.getId())) {
                                return Mono.error(new InvalidCredentialException("Unauthorized to update this project."));
                            }

                            if (updateDTO.description() != null) project.setDescription(updateDTO.description());
                            if (updateDTO.projectStatus() != null) project.setStatus(updateDTO.projectStatus());
                            if (updateDTO.projectType() != null) project.setProjectType(updateDTO.projectType());
                            project.setUpdatedAt(Instant.now());

                            Mono<Void> updateDevsMono = Mono.empty();
                            if (updateDTO.developerIds() != null) {
                                updateDevsMono = projectDeveloperRepository.deleteByProjectId(project.getId())
                                        .thenMany(Flux.fromIterable(updateDTO.developerIds()))
                                        .flatMap(devId -> developerRepository.findById(devId)
                                                .switchIfEmpty(Mono.error(new InvalidCredentialException("Developer not found: " + devId)))
                                                .flatMap(dev -> projectDeveloperRepository.save(new ProjectDeveloperEntity(project.getId(), dev.getId())))
                                        ).then();
                            }

                            Mono<Void> updateIntegrationsMono = Mono.empty();
                            if (updateDTO.integrations() != null) {
                                updateIntegrationsMono = Flux.fromIterable(updateDTO.integrations())
                                        .flatMap(dto -> {
                                            IntegrationEntity entity = new IntegrationEntity(
                                                    project.getId(),
                                                    dto.provider(),
                                                    dto.baseUrl(),
                                                    dto.authType(),
                                                    dto.clientId(),
                                                    dto.clientSecret(),
                                                    dto.apiKey(),
                                                    dto.accessToken(),
                                                    dto.refreshToken(),
                                                    dto.scope(),
                                                    dto.config()
                                            );
                                            return integrationRepository.save(entity);
                                        }).then();
                            }

                            return Mono.when(projectRepository.save(project), updateDevsMono, updateIntegrationsMono)
                                    .thenReturn("Project updated successfully.");
                        })
                );
    }

    public Mono<ProjectDetailsDAO> getProjectDetails(Long id, String managerName) {
        return userRepository.findByUsername(managerName)
                .switchIfEmpty(Mono.error(new InvalidCredentialException("User not found.")))
                .flatMap(user -> projectRepository.findById(id)
                        .switchIfEmpty(Mono.error(new InvalidCredentialException("Project not found.")))
                        .flatMap(project -> {
                            if (!project.getManagerId().equals(user.getId())) {
                                return Mono.error(new InvalidCredentialException("Unauthorized to view this project."));
                            }

                            Mono<List<DeveloperDAO>> devsMono = projectDeveloperRepository.findByProjectId(project.getId())
                                    .flatMap(pd -> developerRepository.findById(pd.getDeveloperId()))
                                    .map(d -> new DeveloperDAO(d.getId(), d.getName(), d.getEmail(), d.getRole(), d.getAvailability(), d.getOverallScore(), d.getSkills(), d.getExperience()))
                                    .collectList();

                            Mono<List<IntegrationDTO>> intsMono = integrationRepository.findByProjectId(project.getId())
                                    .map(i -> new IntegrationDTO(i.getProvider(), i.getBaseUrl(), i.getAuthType(), i.getClientId(), i.getClientSecret(), i.getApiKey(), i.getAccessToken(), i.getRefreshToken(), i.getScopes(), i.getConfig()))
                                    .collectList();

                            return Mono.zip(devsMono, intsMono)
                                    .map(tuple -> new ProjectDetailsDAO(
                                            project.getId(),
                                            project.getName(),
                                            project.getKey(),
                                            project.getDescription(),
                                            project.getStatus(),
                                            project.getProjectType(),
                                            tuple.getT1(),
                                            tuple.getT2()
                                    ));
                        })
                );
    }
}
