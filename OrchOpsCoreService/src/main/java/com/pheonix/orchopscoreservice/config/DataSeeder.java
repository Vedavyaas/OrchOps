package com.pheonix.orchopscoreservice.config;

import com.pheonix.orchopscoreservice.assets.Available;
import com.pheonix.orchopscoreservice.assets.Role;
import com.pheonix.orchopscoreservice.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DeveloperRepository developerRepository;
    private final ProjectRepository projectRepository;
    private final IntegrationRepository integrationRepository;
    private final ProjectDeveloperRepository projectDeveloperRepository;

    public DataSeeder(CompanyRepository companyRepository, UserRepository userRepository, PasswordEncoder passwordEncoder, DeveloperRepository developerRepository, ProjectRepository projectRepository, IntegrationRepository integrationRepository, ProjectDeveloperRepository projectDeveloperRepository) {
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.developerRepository = developerRepository;
        this.projectRepository = projectRepository;
        this.integrationRepository = integrationRepository;
        this.projectDeveloperRepository = projectDeveloperRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        Long companyCount = companyRepository.count().block();
        if (companyCount != null && companyCount == 0) {
            CompanyEntity company = new CompanyEntity("Sample Enterprise", "Sample for hackathon judgement", "Admin");
            CompanyEntity savedCompany = companyRepository.save(company).block();

            UserEntity user = new UserEntity("Admin", passwordEncoder.encode("123"), "admin@sample.com", savedCompany.getId(), Role.ADMIN);
            userRepository.save(user).block();

            UserEntity user1 = new UserEntity("Manager", passwordEncoder.encode("123"), "manager@sample.com", savedCompany.getId(), Role.MANAGER);
            userRepository.save(user1).block();
        }

        Long devCount = developerRepository.count().block();
        if (devCount != null && devCount == 0) {
            CompanyEntity company = companyRepository.findByCompanyName("Sample Enterprise").block();
            if (company != null) {
                DeveloperEntity developerEntity = new DeveloperEntity("Developer1", "dev1@sample.com", Role.DEVELOPER, Available.AVAILABLE, List.of("Java", "Spring Boot", "Leadership", "Mentoring"), 3.5, company.getId());
                DeveloperEntity developerEntity1 = new DeveloperEntity("Developer2", "dev2@sample.com", Role.DEVELOPER, Available.AVAILABLE, List.of("React", "Tailwind", "UI/UX Design", "Communication"), 2.0, company.getId());
                DeveloperEntity developerEntity2 = new DeveloperEntity("Developer3", "dev3@sample.com", Role.DEVELOPER, Available.AVAILABLE, List.of("Python", "Django", "Speaker", "Agile", "Problem Solving"), 5.0, company.getId());
                DeveloperEntity developerEntity3 = new DeveloperEntity("Developer4", "dev4@sample.com", Role.DEVELOPER, Available.UNAVAILABLE, List.of("Node.js", "Express", "Time Management", "Project Management"), 4.0, company.getId());
                DeveloperEntity developerEntity4 = new DeveloperEntity("Developer5", "dev5@sample.com", Role.DEVELOPER, Available.AVAILABLE, List.of("Go", "Kubernetes", "Team Player", "Critical Thinking"), 1.5, company.getId());

                developerRepository.saveAll(List.of(developerEntity, developerEntity1, developerEntity2, developerEntity3, developerEntity4)).collectList().block();
            }
        }

        Long projectCount = projectRepository.count().block();
        if (projectCount != null && projectCount == 0) {
            UserEntity manager = userRepository.findByUsername("Manager").block();
            List<DeveloperEntity> allDevs = developerRepository.findAll().collectList().block();

            if (manager != null && allDevs != null && allDevs.size() >= 5) {
                ProjectEntity project1 = new ProjectEntity(
                        "NextGen E-Commerce",
                        "NEXTGEN",
                        "A revolutionary new e-commerce platform built with React and Spring Boot.",
                        com.pheonix.orchopscoreservice.assets.ProjectStatus.ACTIVE,
                        com.pheonix.orchopscoreservice.assets.ProjectType.INTERNAL,
                        manager.getId()
                );
                project1 = projectRepository.save(project1).block();

                IntegrationEntity gitHub = new IntegrationEntity(
                        project1.getId(),
                        com.pheonix.orchopscoreservice.assets.IntegrationProvider.GITHUB,
                        "https://api.github.com/repos/sample/ecommerce",
                        null, null, null, null, "ghp_dummy_token_123", null, null, null
                );
                IntegrationEntity jira = new IntegrationEntity(
                        project1.getId(),
                        com.pheonix.orchopscoreservice.assets.IntegrationProvider.JIRA,
                        "https://sample.atlassian.net",
                        null, "admin@sample.com", null, "jira_api_token_abc", null, null, null, null
                );
                integrationRepository.saveAll(List.of(gitHub, jira)).collectList().block();
                projectDeveloperRepository.saveAll(List.of(
                        new ProjectDeveloperEntity(project1.getId(), allDevs.get(0).getId()),
                        new ProjectDeveloperEntity(project1.getId(), allDevs.get(1).getId())
                )).collectList().block();


                ProjectEntity project2 = new ProjectEntity(
                        "Financial Dashboard",
                        "FINDASH",
                        "Analytics dashboard for enterprise financial reporting.",
                        com.pheonix.orchopscoreservice.assets.ProjectStatus.ACTIVE,
                        com.pheonix.orchopscoreservice.assets.ProjectType.SOFTWARE,
                        manager.getId()
                );
                project2 = projectRepository.save(project2).block();

                IntegrationEntity googleDocs = new IntegrationEntity(
                        project2.getId(),
                        com.pheonix.orchopscoreservice.assets.IntegrationProvider.GOOGLE_DOCS,
                        null,
                        null, "client_id_xyz", "client_secret_xyz", null, null, "refresh_token_xyz", null, null
                );
                integrationRepository.save(googleDocs).block();
                projectDeveloperRepository.saveAll(List.of(
                        new ProjectDeveloperEntity(project2.getId(), allDevs.get(2).getId()),
                        new ProjectDeveloperEntity(project2.getId(), allDevs.get(4).getId())
                )).collectList().block();
            }
        }
    }
}
