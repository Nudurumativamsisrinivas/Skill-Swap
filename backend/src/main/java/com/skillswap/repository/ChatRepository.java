package com.skillswap.repository;

import com.skillswap.entity.Chat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {

    List<Chat> findByUserOneIdOrUserTwoIdOrderByCreatedAtDesc(Long userOneId, Long userTwoId);

    Optional<Chat> findBySwapRequestId(Long swapRequestId);

    Optional<Chat> findByUserOneIdAndUserTwoIdAndSwapRequestId(Long userOneId, Long userTwoId, Long swapRequestId);
}
