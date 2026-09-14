package com.skillswap.repository;

import com.skillswap.entity.Skill;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {

    Optional<Skill> findByName(String name);

    Optional<Skill> findByNameIgnoreCase(String name);

    Boolean existsByName(String name);

    List<Skill> findByCategoryId(Long categoryId);

    @Query("SELECT s FROM Skill s WHERE " +
           "(:categoryId IS NULL OR s.category.id = :categoryId) AND " +
           "(:search IS NULL OR LOWER(s.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(s.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Skill> searchSkills(@Param("categoryId") Long categoryId,
                             @Param("search") String search,
                             Pageable pageable);
}
