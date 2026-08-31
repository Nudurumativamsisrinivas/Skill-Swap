package com.skillswap.repository;

import com.skillswap.entity.SwapRequest;
import com.skillswap.entity.SwapStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SwapRequestRepository extends JpaRepository<SwapRequest, Long> {

    Page<SwapRequest> findByRequesterIdOrderByCreatedAtDesc(Long requesterId, Pageable pageable);

    Page<SwapRequest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId, Pageable pageable);

    Boolean existsByRequesterIdAndReceiverIdAndStatus(Long requesterId, Long receiverId, SwapStatus status);

    long countByReceiverIdAndStatus(Long receiverId, SwapStatus status);

    long countByRequesterIdOrReceiverId(Long requesterId, Long receiverId);
}
