package com.skillswap.config;

import com.skillswap.entity.Category;
import com.skillswap.entity.Role;
import com.skillswap.entity.RoleName;
import com.skillswap.entity.Skill;
import com.skillswap.entity.User;
import com.skillswap.repository.CategoryRepository;
import com.skillswap.repository.RoleRepository;
import com.skillswap.repository.SkillRepository;
import com.skillswap.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    @Value("${app.admin.email:admin@skillswap.com}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;
    private final PasswordEncoder passwordEncoder;


    @Override
    @Transactional
    public void run(String... args) {
        log.info("Initializing database seed data...");

        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                .orElseGet(() -> roleRepository.save(Role.builder().name(RoleName.ROLE_USER).build()));

        Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                .orElseGet(() -> roleRepository.save(Role.builder().name(RoleName.ROLE_ADMIN).build()));

        // Seed default system admin if not present
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .fullName("SkillSwap Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .bio("Platform Administrator Account")
                    .roles(Set.of(userRole, adminRole))
                    .isBlocked(false)
                    .isEnabled(true)
                    .build();

            userRepository.save(admin);
            log.info("Default Administrator created: {}", adminEmail);
        }

        // Seed Default Categories and Master Skills
        if (categoryRepository.count() == 0) {
            Category webDev = categoryRepository.save(Category.builder().name("Web Development").description("Frontend, Backend, and Full-Stack Web Technologies").iconName("Code2").build());
            Category dataAi = categoryRepository.save(Category.builder().name("Data Science & AI").description("Machine Learning, Python, Data Engineering, and Analytics").iconName("Cpu").build());
            Category design = categoryRepository.save(Category.builder().name("Design & Creative").description("UI/UX Design, Graphic Design, and Motion Graphics").iconName("Palette").build());
            Category languages = categoryRepository.save(Category.builder().name("Languages & Writing").description("Foreign Languages, Technical Writing, and Communication").iconName("Globe").build());
            Category music = categoryRepository.save(Category.builder().name("Music & Performing Arts").description("Musical Instruments, Vocal Training, and Audio Production").iconName("Music").build());

            skillRepository.save(Skill.builder().category(webDev).name("Java Spring Boot").description("Building enterprise microservices and REST APIs").build());
            skillRepository.save(Skill.builder().category(webDev).name("React.js").description("Building modern interactive web SPAs with React 18").build());
            skillRepository.save(Skill.builder().category(webDev).name("PostgreSQL").description("Relational database design, SQL queries, and performance indexing").build());
            skillRepository.save(Skill.builder().category(webDev).name("Tailwind CSS").description("Utility-first responsive web styling and CSS architecture").build());

            skillRepository.save(Skill.builder().category(dataAi).name("Python Programming").description("Core Python scripting, OOP, and data processing").build());
            skillRepository.save(Skill.builder().category(dataAi).name("Machine Learning").description("Supervised/unsupervised models, Scikit-learn, and PyTorch").build());

            skillRepository.save(Skill.builder().category(design).name("UI/UX Design").description("User experience research, wireframing, and interactive prototyping").build());
            skillRepository.save(Skill.builder().category(design).name("Figma").description("Modern design system creation, auto-layout, and vector graphics").build());

            skillRepository.save(Skill.builder().category(languages).name("Spanish Conversation").description("Fluent conversational Spanish practice and vocabulary").build());
            skillRepository.save(Skill.builder().category(languages).name("Japanese").description("Conversational and written Japanese language practice").build());
            skillRepository.save(Skill.builder().category(music).name("Acoustic Guitar").description("Chords, fingerpicking techniques, and rhythm guitar").build());

            log.info("Default Categories and Skills seeded successfully.");
        }

        // Ensure "Japanese" exists in Languages & Writing category
        if (!skillRepository.existsByName("Japanese")) {
            categoryRepository.findByName("Languages & Writing").ifPresent(languagesCat -> {
                skillRepository.save(Skill.builder()
                        .category(languagesCat)
                        .name("Japanese")
                        .description("Conversational and written Japanese language practice")
                        .build());
                log.info("Seeded skill: Japanese");
            });
        }
    }
}

